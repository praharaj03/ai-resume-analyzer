type Check = { passed: boolean; good: string; improve: string; explanation: string };

function category(checks: Check[]): Feedback["content"] {
  return {
    score: Math.round(100 * checks.filter((check) => check.passed).length / checks.length),
    tips: checks.map((check) => ({
      type: check.passed ? "good" : "improve",
      tip: check.passed ? check.good : check.improve,
      explanation: check.explanation,
    })),
  };
}

// Transparent text checks, not a prediction of hiring or ATS outcomes.
export function analyzeResume(text: string): Feedback {
  const words = text.trim().split(/\s+/).length;
  const experience = /(?:^|\n)\s*(?:(?:professional|work|relevant)\s+)?(?:experience|employment|work history)\b/im.test(text);
  const education = /(?:^|\n)\s*(?:education|qualifications|academic background)\b/im.test(text);
  const skills = /(?:^|\n)\s*(?:(?:technical|core|key|professional)\s+)?(?:skills|competencies|expertise)\b/im.test(text);
  const projects = /(?:^|\n)\s*(?:(?:personal|selected|academic)\s+)?projects\b/im.test(text);
  const email = /\b[^\s@]+@[^\s@]+\.[a-z]{2,}\b/i.test(text);
  const phone = /(?:\+?\d[\d ().-]{7,}\d)/.test(text);
  const actions = text.match(/\b(?:built|led|created|designed|developed|delivered|improved|reduced|increased|managed|launched|implemented|achieved|organized|trained|resolved|coordinated|supported|analysed|analyzed)\b/gi) ?? [];
  const metrics = /\b\d+(?:\.\d+)?\s*(?:%|percent\b|users\b|customers\b|clients\b|projects\b|hours\b|days\b|team members\b)|[$£€₹]\s*\d+/i.test(text);
  const bullets = /(?:^|\n)\s*[-•●▪*]\s*\S/m.test(text);
  const vague = /\b(?:hard[ -]working|go-getter|synergy|think outside the box|results[ -]driven)\b/i.test(text);

  const toneAndStyle = category([
    { passed: actions.length >= 3, good: "Uses action verbs", improve: "Lead bullets with action verbs", explanation: `Found ${actions.length} action verbs. Start achievements with specific verbs such as built, led, delivered, or improved.` },
    { passed: !vague, good: "Avoids common vague phrases", improve: "Replace vague claims with evidence", explanation: vague ? "Replace phrases such as hard-working or results-driven with an example of what you accomplished." : "No common filler phrases were detected. Keep descriptions specific and evidence based." },
    { passed: bullets, good: "Uses readable bullet points", improve: "Use bullets for achievements", explanation: "Short achievement bullets are easier to scan than dense paragraphs. PDF extraction can sometimes omit bullet characters." },
  ]);
  const content = category([
    { passed: metrics, good: "Includes measurable outcomes", improve: "Add measurable outcomes", explanation: metrics ? "Found a measurable indicator. Connect each number to your contribution and its outcome." : "Where accurate, add evidence such as a percentage improvement, time saved, customers supported, or project scale." },
    { passed: experience || projects, good: "Includes experience or projects", improve: "Add experience or projects", explanation: "Use a clear Experience or Projects heading and describe your contribution, the approach, and the result." },
    { passed: words >= 250 && words <= 900, good: "Text length is easy to review", improve: words < 250 ? "Add more relevant detail" : "Tighten lengthy descriptions", explanation: `Extracted ${words} words. About 250–900 words is a general starting point; suitable length depends on your career and field.` },
  ]);
  const structure = category([
    { passed: email && phone, good: "Includes contact details", improve: "Check your contact details", explanation: `${email ? "Email detected." : "No email address detected."} ${phone ? "Phone number detected." : "No phone number detected."} Confirm that these details are current.` },
    { passed: education, good: "Has an education heading", improve: "Use a clear education heading", explanation: "Label education or qualifications clearly so readers can quickly find your background." },
    { passed: experience || projects, good: "Has a work or project heading", improve: "Make experience easy to find", explanation: "Standard headings help readers locate relevant work. Students can use Projects to show applied experience." },
  ]);
  const skillsCategory = category([
    { passed: skills, good: "Has a dedicated skills section", improve: "Add a clear skills section", explanation: "Group relevant tools, methods, languages, or professional skills under a Skills heading. List only skills you can demonstrate." },
    { passed: skills && actions.length >= 3, good: "Skills and action language are present", improve: "Show skills in context", explanation: "Use experience or project bullets to show how you applied your skills. This text check cannot judge proficiency or relevance to a specific role." },
  ]);
  const ats = category([
    { passed: email, good: "Email is readable as text", improve: "Add a readable email address", explanation: "Keep contact information in selectable text." },
    { passed: experience || projects, good: "Standard experience or project heading found", improve: "Use standard experience or project headings", explanation: "Use clear section labels." },
    { passed: education, good: "Standard education heading found", improve: "Label education clearly", explanation: "Use clear section labels." },
    { passed: skills, good: "Standard skills heading found", improve: "Label your skills section clearly", explanation: "Use clear section labels." },
  ]);

  return {
    overallScore: Math.round((toneAndStyle.score + content.score + structure.score + skillsCategory.score) / 4),
    ATS: { score: ats.score, tips: ats.tips.map(({ type, tip }) => ({ type, tip })) },
    toneAndStyle, content, structure, skills: skillsCategory,
  };
}
