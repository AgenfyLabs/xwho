import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { POST as logout } from "../src/app/api/auth/logout/route";
import { POST as claim } from "../src/app/api/qa/claim/route";
import { GET as status } from "../src/app/api/qa/status/route";
import { POST as ask } from "../src/app/api/questions/route";
import { POST as answer } from "../src/app/api/questions/[id]/answer/route";
import { GET as directory } from "../src/app/api/directory/route";
import * as data from "../src/lib/data";
import * as database from "../src/lib/qa/database";
import { qaStore, withClaims } from "../src/lib/qa/store";
import { askPath, claimPath, safeReturn } from "../src/lib/qa/shared";
import { beginOAuth, sessionCookie, SESSION_COOKIE, verifyFlow } from "../src/lib/x-oauth";
import { creator, owner } from "./fixtures";

const expert = { ...owner, id: "9007199254740993123" };
const reader = { id: "9007199254740993124", username: "reader", name: "提问者" };
const other = { ...owner, id: "9007199254740993125" };
const person = creator({ x_user_id: expert.id, handle: "OldHandle" });
const active = { expertId: expert.id, action: "claim" } as const;
const question = () => ({ accountId: reader.id, expertId: expert.id, text: "如何开始？", requestId: crypto.randomUUID() });
const reply = { accountId: expert.id, text: "第一步\n第二步" };
const origin = "https://xwho.example";
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const req = (user?: typeof owner, body?: unknown, from = origin) => new NextRequest(origin + "/api/qa", {
  method: body ? "POST" : "GET", body: JSON.stringify(body),
  headers: { origin: from, "content-type": "application/json",
    cookie: user ? SESSION_COOKIE + "=" + sessionCookie(user) : "" },
});

let pg: PGlite;
beforeAll(async () => {
  pg = await PGlite.create();
  const sql = readFileSync("db/001-questions.sql", "utf8");
  const agent = readFileSync("db/002-agent-questions.sql", "utf8");
  await pg.exec(sql + agent);
  await pg.exec(sql + agent);
}, 20000);
beforeEach(async () => {
  await pg.exec("TRUNCATE xwho.agent_requests, xwho.agent_preferences, xwho.agent_grants, xwho.answers, xwho.questions, xwho.claims");
  vi.stubEnv("SESSION_SECRET", "s".repeat(40));
  vi.stubEnv("X_CLIENT_ID", "test");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", origin);
  vi.stubEnv("DATABASE_URL", "local-fixture");
  vi.stubEnv("GITHUB_WRITE_MODE", "preview");
  vi.spyOn(data, "readDataset").mockReturnValue({ creators: [person], milestones: [] });
  vi.spyOn(database, "query").mockImplementation(async (sql, args) => (await pg.query(sql, args)).rows);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });
afterAll(async () => { await pg.close(); });

it("只认 OAuth 数字 ID，改名不影响认领，用户名相同和切换账号均不能代领或代发", async () => {
  expect((await claim(req(other, active))).status).toBe(403);
  expect((await ask(req(reader, question()))).status).toBe(409);
  expect((await claim(req(expert, active))).status).toBe(200);
  expect((await claim(req(expert, active))).status).toBe(200);
  expect((await ask(req(other, question()))).status).toBe(403);
  expect((await ask(req(expert, { ...question(), accountId: expert.id }))).status).toBe(400);
  expect(await qaStore().claims()).toEqual({ [expert.id]: true });
  expect((await withClaims([person]))[0]).toMatchObject({ claim_status: "claimed", service_board: null });
  expect(person.claim_status).toBe("unclaimed");
});

it("站内提问、收件、回答、回看分别只允许双方对应的身份，重复发送和并发回答只保存一次", async () => {
  await claim(req(expert, active));
  const input = question();
  const sent = await ask(req(reader, input));
  expect(sent.status).toBe(201);
  expect(sent.headers.get("cache-control")).toContain("no-store");
  const { id } = await sent.json();
  expect(await (await ask(req(reader, input))).json()).toEqual({ id });
  expect((await ask(req(reader, { ...input, text: "另一件事" }))).status).toBe(409);
  const db = qaStore();
  expect((await db.inbox(expert, true, 1)).items).toEqual([expect.objectContaining({
    id, expertId: expert.id, askerHandle: reader.username, question: input.text, answer: null,
  })]);
  expect((await db.inbox(other, false, 1)).items).toEqual([]);
  expect(await db.detail(reader, id, true)).toBeNull();
  expect(await db.detail(expert, id, false)).toBeNull();
  expect(await db.detail(other, id, true)).toBeNull();
  expect(await db.detail(other, "bad", false)).toBeNull();
  expect((await answer(req(other, reply), params(id))).status).toBe(403);
  expect((await answer(req(other, { ...reply, accountId: other.id }), params(id))).status).toBe(404);
  const results = await Promise.all([reply, reply].map(body => answer(req(expert, body), params(id))));
  expect(results.map(r => r.status).sort()).toEqual([200, 409]);
  const received = await db.detail(expert, id, true);
  expect(received).toMatchObject({ answer: reply.text, answeredAt: expect.any(String) });
  expect(await db.detail(reader, id, false)).toEqual(received);
  expect((await db.inbox(reader, false, 1)).items).toEqual([received]);
  const publicStatus = await status(req());
  expect(publicStatus.headers.get("cache-control")).toContain("private");
  expect(await publicStatus.json()).toEqual({ available: true, claims: { [expert.id]: true }, accountId: null });
  const list = await (await directory(new NextRequest(origin + "/api/directory?accepting=1"))).json();
  expect(list.items).toEqual([expect.objectContaining({ claimed: true })]);
  expect(JSON.stringify(list)).not.toContain(input.text);
  expect(JSON.stringify(list)).not.toContain(reply.text);
});

it("暂停阻止新问题，旧请求重放不能开启接问，已有问题仍能回答，恢复后重新可见", async () => {
  const db = qaStore();
  await expect(db.claim(expert, { ...active, action: "resume" })).rejects.toMatchObject({ status: 409 });
  await db.claim(expert, active);
  const { id } = await db.ask(reader, question());
  await db.claim(expert, { ...active, action: "pause" });
  await db.claim(expert, active);
  expect(await db.claims()).toEqual({ [expert.id]: false });
  expect(await withClaims([person], true)).toEqual([]);
  await expect(db.ask(reader, question())).rejects.toMatchObject({ status: 409 });
  await db.answer(expert, id, reply);
  await db.claim(expert, { ...active, action: "resume" });
  expect(await withClaims([person], true)).toHaveLength(1);
  expect(await db.ask(reader, question())).toHaveProperty("id");
});

it("隐藏任一方都不会通过状态、收件箱、详情或回答泄露问题", async () => {
  const db = qaStore();
  await db.claim(expert, active);
  const { id } = await db.ask(reader, question());
  const hidden = qaStore([{ ...person, claim_status: "hidden" }]);
  expect(await hidden.claims()).toEqual({});
  await expect(hidden.claim(expert, active)).rejects.toMatchObject({ status: 404 });
  const hiddenReader = qaStore([person, creator({ x_user_id: reader.id, claim_status: "hidden" })]);
  for (const store of [hidden, hiddenReader]) {
    expect((await store.inbox(expert, true, 1)).items).toEqual([]);
    expect(await store.detail(reader, id, false)).toBeNull();
    expect(await store.detail(expert, id, true)).toBeNull();
    await expect(store.answer(expert, id, reply)).rejects.toMatchObject({ status: 404 });
    await expect(store.ask(reader, question())).rejects.toMatchObject({ status: 404 });
  }
});

it("拒绝跨站、未登录、越界或伪造字段的写入，均不会连接数据库", async () => {
  expect((await claim(req(expert, active, "https://other.example"))).status).toBe(403);
  expect((await claim(req(undefined, active))).status).toBe(401);
  expect((await claim(req(expert, { ...active, handle: "another" }))).status).toBe(400);
  for (const text of [" ", "\u0000", "长".repeat(241)]) {
    expect((await ask(req(reader, { ...question(), text }))).status).toBe(400);
  }
  expect((await answer(req(expert, { ...reply, text: "长".repeat(5001) }), params(crypto.randomUUID()))).status).toBe(400);
  expect(database.query).not.toHaveBeenCalled();
});

it("无库或故障时保留找人，不能静默把站内问题公开", async () => {
  vi.stubEnv("DATABASE_URL", "");
  expect(await (await status(req())).json()).toMatchObject({ available: false, claims: {} });
  expect(await withClaims([person], true)).toEqual([]);
  expect(await withClaims([person])).toEqual([person]);
  vi.stubEnv("DATABASE_URL", "local-fixture");
  vi.mocked(database.query).mockRejectedValue(new Error("fixture-sensitive"));
  const res = await ask(req(reader, question()));
  expect(res.status).toBe(503);
  expect(await res.text()).not.toContain("fixture-sensitive");
  expect((await status(req())).status).toBe(503);
  expect(await withClaims([person])).toEqual([person]);
});

it("只把允许的站内路径放入签名登录流程，不把问题、任意回跳或申请混入授权网址", () => {
  for (const next of [askPath(expert.id), claimPath(expert.id), "/questions?box=received", "/q/" + crypto.randomUUID()]) {
    const flow = beginOAuth(1000, null, next);
    expect(verifyFlow(flow.cookie, flow.url.searchParams.get("state"), 1001).next).toBe(next);
    expect(flow.url.searchParams.has("next")).toBe(false);
  }
  for (const path of ["//external.example", "/dashboard?claim=4&to=7", "/questions/new?to=123&text=question", "/q/invalid", "/api/qa/claim"])
    expect(safeReturn(path)).toBeUndefined();
  const application = beginOAuth(1000, crypto.randomUUID(), "/questions");
  expect(verifyFlow(application.cookie, application.url.searchParams.get("state"), 1001).next).toBeUndefined();
});

it("退出后仍使用 OAuth 配置的同一主机，避免 127.0.0.1 被改成 localhost 导致下一次回调失败", () => {
  const app = "http://127.0.0.1:39177";
  vi.stubEnv("NEXT_PUBLIC_APP_URL", app);
  const response = logout(new NextRequest(app + "/api/auth/logout", { method: "POST", headers: { origin: app } }));
  expect(response.headers.get("location")).toBe(app + "/dashboard");
  expect(response.cookies.get(SESSION_COOKIE)?.value).toBe("");
});
