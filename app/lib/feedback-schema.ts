import { z } from "zod";

const score = z.number().int().min(0).max(100);
const tip = z.object({ type: z.enum(["good", "improve"]), tip: z.string().min(1).max(300) });
const category = z.object({
  score,
  tips: z.array(tip.extend({ explanation: z.string().min(1).max(1500) })).min(1).max(6),
});

export const feedbackSchema = z.object({
  overallScore: score,
  ATS: z.object({ score, tips: z.array(tip).min(1).max(6) }),
  toneAndStyle: category,
  content: category,
  structure: category,
  skills: category,
});

export const analysisRequestSchema = z.object({ text: z.string().trim().min(100).max(60_000) });
