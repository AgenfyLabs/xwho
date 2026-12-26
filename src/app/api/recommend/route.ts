import { localCard } from "@/lib/i18n/editorial";
import { withClaims } from "@/lib/qa/store";
import { NextRequest } from "next/server";
import { z } from "zod";
import { readDataset } from "@/lib/data";
import { englishExamples, examples, questionLimit } from "@/lib/question";
import { searchByQuestion } from "@/lib/recommend";
import { roles, verticals } from "@/lib/schema";

export const runtime = "nodejs";
const input = z.object({
  question: z.string().trim().min(1).max(questionLimit),
  lang: z.enum(["zh", "en", "all"]).optional(),
  vertical: z.enum(verticals).or(z.literal("")).optional(),
  role: z.enum(roles).or(z.literal("")).optional(),
  cooperation: z.string().max(280).optional(),
  accepting: z.boolean().optional(),
  open: z.boolean().optional(),
  deep: z.boolean().optional(),
}).strict();

async function respond(body: unknown, englishUI = false) {
  const request = input.safeParse(body);
  if (!request.success) return Response.json({ error: "请检查问题和筛选条件。" }, { status: 400 });
  const { question, accepting, ...filters } = request.data;
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const result = await searchByQuestion(await withClaims(readDataset().creators, accepting), question, filters);
    return Response.json(englishUI ? { ...result, items: result.items.map(c => localCard(c, "en")) } : result, { headers });
  } catch {
    console.error("创作者语义索引或模型暂不可用");
    return Response.json({ error: "AI 推荐暂时不可用，请稍后重试。" }, { status: 503, headers });
  }
}

// Only the built-in examples have a GET URL. Free-form questions go in the request body.
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("example");
  if (key === "licence") return respond({ question: "香港稳定币发行人牌照申请要注意什么", lang: "all" });
  const english = englishExamples.find(item => item.key === key);
  if (english) return respond({ question: english.question, lang: "en" });
  return respond({ question: examples.find(item => item.key === key)?.question });
}

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "需要 JSON 请求" }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 8192) {
    return Response.json({ error: "问题太长" }, { status: 413 });
  }
  return respond(await request.json().catch(() => null), request.nextUrl.searchParams.get("ui") === "en");
}
