import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeResume } from "../app/lib/analysis.ts";
import { readResume, MAX_FILE_SIZE } from "../app/lib/resume-text.ts";
import { feedbackSchema } from "../app/lib/feedback-schema.ts";

const resume = `Alex Taylor
alex@example.com | +1 (415) 555-0123
Experience
- Built a reporting tool serving 200 users.
- Led a team and reduced processing time by 30%.
- Delivered a migration and improved reliability.
Education
Bachelor of Science, Example University
Skills
Data analysis, project management, Python, SQL
${"Additional relevant experience and examples of responsibilities. ".repeat(40)}`;

test("feedback responds to resume evidence and conforms to the displayed schema", () => {
  const strong = feedbackSchema.parse(analyzeResume(resume));
  const weak = feedbackSchema.parse(analyzeResume("I am a hard-working go-getter. ".repeat(15)));
  assert.ok(strong.overallScore > weak.overallScore);
  assert.ok(strong.ATS.score > weak.ATS.score);
  assert.equal(strong.structure.score, 100);
  assert.ok(weak.content.tips.some((tip) => tip.type === "improve" && /measurable/.test(tip.tip)));
});

test("students can show projects without employment experience", () => {
  const result = analyzeResume(resume.replace("Experience", "Academic Projects"));
  assert.ok(result.content.tips.some((tip) => tip.type === "good" && /projects/.test(tip.tip)));
});

test("plain text extraction keeps sections and normalizes Windows line endings", async () => {
  const file = new File([resume.replace(/\n/g, "\r\n")], "resume.txt", { type: "text/plain" });
  const text = await readResume(file);
  assert.equal(text, resume.trim());
  assert.equal(analyzeResume(text).structure.score, 100);
});

test("empty, short, oversized, and unsupported files have actionable errors", async () => {
  await assert.rejects(readResume(new File([], "empty.txt")), /empty/);
  await assert.rejects(readResume(new File(["too short"], "short.txt")), /couldn't read enough/);
  await assert.rejects(readResume(new File([" ".repeat(MAX_FILE_SIZE + 1)], "large.txt")), /20 MB/);
  await assert.rejects(readResume(new File([resume], "resume.docx")), /PDF or plain text/);
  await assert.rejects(readResume(new File(["a".repeat(60_001)], "long.txt")), /too much text/);
});
