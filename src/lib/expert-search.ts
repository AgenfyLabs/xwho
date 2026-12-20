import { withClaims } from "./qa/store";
import { z } from "zod";
import { readDataset } from "./data";
import { questionLimit, questionText, xComposer } from "./question";
import { searchByQuestion } from "./recommend";
import { verticals, type Creator } from "./schema";
import { creatorPath, siteOrigin } from "./seo";

export const expertInput = z.strictObject({
  question: z.string().trim().min(1).max(questionLimit).describe("A public, non-sensitive question in Chinese or English"),
  vertical: z.enum(verticals).optional(),
  limit: z.number().int().min(1).max(5).default(5),
  lang: z.enum(["zh", "en", "all"]).default("all").describe("Language of the expert's public content"),
});

export async function searchExperts(input: z.output<typeof expertInput>, creators?: Creator[],
  profiles?: Map<string, Float32Array>) {
  const { question, limit, vertical, lang } = input;
  const { coverage, coverage_reason, items } = await searchByQuestion(creators ?? await withClaims(readDataset().creators), question, { vertical, lang }, limit, profiles);
  // Explicit allowlist for agents. A claim alone never implies consent to receive a question.
  const experts = items.map(c => ({
    x_user_id: c.x_user_id,
    handle: c.handle,
    attribution: `@${c.handle}`,
    display_name: c.display_name,
    language: c.language,
    vertical: c.vertical,
    verification_tier: c.verification_tier,
    claim_status: c.claimed ? "claimed" : "unclaimed",
    summary: c.summary,
    reason: c.reason,
    profile_url: siteOrigin + creatorPath(c),
    x_url: `https://x.com/${c.handle}`,
    verified_works: c.works.map(({ title, url }) => ({ title, url })),
    public_answers: [],
    accepts_async_questions: false,
    median_response_seconds: null,
    x_draft_url: xComposer(questionText(c.handle, question)),
  }));
  return { coverage, coverage_reason, experts };
}
