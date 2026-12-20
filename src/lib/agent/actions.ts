import type { NextRequest } from "next/server";
import { z } from "zod";
import { sameOrigin } from "../write-request";
import { readSession, SESSION_COOKIE } from "../x-oauth";
import { ChangeError } from "../identity";
import { IdSchema } from "../schema";
import { revokeGrant } from "./grants";
import { json } from "./oauth";
import { decide, setPreference } from "./requests";

const settings = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("preference"), accountId: IdSchema, enabled: z.boolean() }),
  z.strictObject({ action: z.literal("revoke"), accountId: IdSchema, id: z.uuid() }),
]);
const confirmation = z.strictObject({
  action: z.enum(["send", "cancel"]), id: z.uuid(), accountId: IdSchema,
});

export async function action(request: NextRequest, operation: "settings" | "confirm") {
  try {
    if (!sameOrigin(request)) throw new ChangeError(403, "请在 XWho 页面操作。");
    const user = readSession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!user) throw new ChangeError(401, "登录已过期，请刷新后重新登录。");
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
      throw new ChangeError(415, "请使用 JSON。");
    const raw = await request.text();
    if (raw.length > 4096) throw new ChangeError(413, "请求太长。");
    const input = (operation === "confirm" ? confirmation : settings).safeParse(JSON.parse(raw));
    if (!input.success) throw new ChangeError(400, "请核对提交的内容。");
    const data = input.data;
    if (user.id !== data.accountId) throw new ChangeError(403, "登录账号已切换，请刷新。");
    if (data.action === "revoke") {
      if (!await revokeGrant(user.id, data.id)) throw new ChangeError(404, "未找到该连接。");
    } else if (data.action === "preference") await setPreference(user.id, data.enabled);
    else return json(await decide(user, data.id, data.action === "send"));
    return json({ ok: true });
  } catch (error) {
    if (error instanceof ChangeError) return json({ error: error.message }, error.status);
    if (error instanceof SyntaxError) return json({ error: "请求格式错误。" }, 400);
    return json({ error: "当前操作暂时不可用，请重试。" }, 503);
  }
}
