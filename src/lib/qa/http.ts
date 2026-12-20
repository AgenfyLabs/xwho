import type { NextRequest } from "next/server";
import { ChangeError } from "../identity";
import { sameOrigin } from "../write-request";
import { readSession, SESSION_COOKIE } from "../x-oauth";
import { qaStore } from "./store";
import { answerInput, askInput, claimInput } from "./shared";

export const privateHeaders = {
  "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
};

export async function mutate(request: NextRequest, operation: "ask" | "answer" | "claim", questionId?: string) {
  const respond = (value: object, status = 200) => Response.json(value, { status, headers: privateHeaders });
  try {
    if (!sameOrigin(request)) throw new ChangeError(403, "请求来源不匹配。");
    const owner = readSession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!owner) throw new ChangeError(401, "请先使用 X 登录。");
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
      throw new ChangeError(415, "请提交 JSON。");
    const max = 32768;
    if (Number(request.headers.get("content-length")) > max) throw new ChangeError(413, "内容太长。");
    const raw = await request.text();
    if (Buffer.byteLength(raw) > max) throw new ChangeError(413, "内容太长。");
    let body: unknown;
    try { body = JSON.parse(raw); } catch { throw new ChangeError(400, "提交内容格式有误。"); }
    if (operation === "claim") {
      const input = claimInput.safeParse(body);
      if (!input.success) throw new ChangeError(400, "请核对名片与认领操作。");
      await qaStore().claim(owner, input.data);
    } else if (operation === "answer") {
      const input = answerInput.safeParse(body);
      if (!input.success) throw new ChangeError(400, "请检查回答内容及长度。");
      await qaStore().answer(owner, questionId ?? "", input.data);
    } else {
      const input = askInput.safeParse(body);
      if (!input.success) throw new ChangeError(400, "请检查提问内容及长度。");
      return respond(await qaStore().ask(owner, input.data), 201);
    }
    return respond({ ok: true });
  } catch (error) {
    if (error instanceof ChangeError) return respond({ error: error.message }, error.status);
    return respond({ error: "站内问答暂时不可用，请稍后重试。" }, 503);
  }
}
