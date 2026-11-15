import { expect, test } from "@playwright/test";

const resumeLines = [
  "Alex Taylor",
  "alex@example.com | +1 415 555 0123",
  "Experience",
  "- Built a reporting tool serving 200 users.",
  "- Led a team and reduced processing time by 30%.",
  "- Delivered a migration and improved reliability.",
  "Education",
  "Bachelor of Science, Example University",
  "Skills",
  "Data analysis, project management, Python, SQL",
];
const resume = resumeLines.join("\n");

function createPdf(lines: string[]) {
  const stream = `BT /F1 12 Tf 50 750 Td 16 TL ${lines.map((line) => `(${line.replace(/[\\()]/g, "\\$&")}) Tj T*`).join(" ")} ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf);
}

test("anonymous text upload shows feedback, supports removal and a fresh analysis", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Analyse resume", exact: true })).toBeDisabled();
  await page.locator('input[type="file"]').setInputFiles({ name: "resume.txt", mimeType: "text/plain", buffer: Buffer.from(resume) });
  await page.getByRole("button", { name: "Remove file" }).click();
  await expect(page.getByRole("button", { name: "Analyse resume", exact: true })).toBeDisabled();
  await page.locator('input[type="file"]').setInputFiles({ name: "resume.txt", mimeType: "text/plain", buffer: Buffer.from(resume) });
  await page.getByRole("button", { name: "Analyse resume", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your feedback" })).toBeVisible();
  await expect(page.getByText("Automated text checks:", { exact: false })).toBeVisible();
  await expect(page.getByText("Uses action verbs", { exact: false })).toBeVisible();
  await page.getByText("Content", { exact: true }).last().click();
  await expect(page.getByText("Includes measurable outcomes", { exact: false })).toBeVisible();
  await expect(page).toHaveURL("/");
  await page.getByRole("button", { name: "Analyse another resume" }).click();
  await expect(page.getByRole("heading", { name: "Your feedback" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("PDF worker extracts text and displays feedback without sign-in", async ({ page }) => {
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: createPdf(resumeLines) });
  await page.getByRole("button", { name: "Analyse resume", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your feedback" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "ATS text checks — 100/100" })).toBeVisible();
});

test("unreadable file errors allow retrying with a valid file", async ({ page }) => {
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles({ name: "scan.txt", mimeType: "text/plain", buffer: Buffer.from("Unreadable") });
  await page.getByRole("button", { name: "Analyse resume", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("couldn't read enough");
  await expect(page.getByRole("button", { name: "Analyse resume", exact: true })).toBeEnabled();
  await page.locator('input[type="file"]').setInputFiles({ name: "resume.txt", mimeType: "text/plain", buffer: Buffer.from(resume) });
  await page.getByRole("button", { name: "Analyse resume", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your feedback" })).toBeVisible();
});

test("mobile upload fits the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles({ name: "resume.txt", mimeType: "text/plain", buffer: Buffer.from(resume) });
  await page.getByRole("button", { name: "Analyse resume", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your feedback" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("analysis API is anonymous and validates malformed and oversized requests", async ({ request }) => {
  const valid = await request.post("/api/analyze", { data: { text: resume } });
  expect(valid.status()).toBe(200);
  expect(valid.headers()["cache-control"]).toBe("no-store");
  expect((await valid.json()).mode).toBe("checks");
  const invalid = await request.post("/api/analyze", { data: { text: "short" } });
  expect(invalid.status()).toBe(400);
  const malformed = await request.post("/api/analyze", { data: "{" });
  expect(malformed.status()).toBe(400);
  const oversized = await request.post("/api/analyze", { data: "a".repeat(300_001) });
  expect(oversized.status()).toBe(413);
});
