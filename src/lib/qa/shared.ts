import { z } from "zod";
import { IdSchema } from "../schema";
import { questionLimit } from "../question";

export const questionDraftKey = "xwho:question:draft";
export const answerLimit = 5000;
export const pageSize = 20;
export const claimInput = z.strictObject({
  expertId: IdSchema, action: z.enum(["claim", "pause", "resume"]),
});
const bodyText = (limit: number) => z.string().trim().min(1).max(limit).refine(t => !t.includes("\0"));
export const askInput = z.strictObject({
  accountId: IdSchema, expertId: IdSchema, requestId: z.uuid(), text: bodyText(questionLimit),
});
export const answerInput = z.strictObject({ accountId: IdSchema, text: bodyText(answerLimit), shareWithAgent: z.literal(true).optional() });
export type PublicClaims = Record<string, boolean>;
export type Question = {
  id: string; expertId: string; agent: string | null; agentActive: boolean; receipt: string | null; askerHandle: string; question: string; createdAt: string;
  answer: string | null; answeredAt: string | null;
};
export function loginUrl(next: string) {
  return "/api/auth/x/login?" + new URLSearchParams({ next });
}
export const askPath = (id: string) => "/questions/new?to=" + id;
export const claimPath = (id: string) => "/dashboard?claim=" + id;

export function safeReturn(value?: string | null) {
  if (!value || value.length > 100) return undefined;
  if (/^\/(?:questions(?:\?box=received)?|dashboard\?claim=\d+|questions\/new\?to=\d+)$/.test(value)) return value;
  const id = value.match(/^\/(?:q|questions|questions\/confirm|connect)\/([a-f\d-]{36})$/i)?.[1];
  return id && z.uuid().safeParse(id).success ? value : undefined;
}
