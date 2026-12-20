import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { NextRequest, NextResponse } from "next/server";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import * as data from "../src/lib/data";
import { documentText, embed } from "../src/lib/embeddings";
import * as database from "../src/lib/qa/database";
import { qaStore } from "../src/lib/qa/store";
import { safeReturn } from "../src/lib/qa/shared";
import { POST as claim } from "../src/app/api/qa/claim/route";
import { POST as answer } from "../src/app/api/questions/[id]/answer/route";
import { POST as confirm } from "../src/app/api/agent/confirm/route";
import { POST as settings } from "../src/app/api/agent/settings/route";
import { GET as start, POST as authorize } from "../src/app/oauth/authorize/route";
import { POST as register } from "../src/app/oauth/register/route";
import { POST as token } from "../src/app/oauth/token/route";
import { GET as discovery } from "../src/app/.well-known/oauth-protected-resource/api/mcp/ask/route";
import { GET as info } from "../src/app/.well-known/oauth-authorization-server/route";
import { POST as mcp } from "../src/app/api/mcp/ask/route";
import * as requests from "../src/lib/agent/requests";
import { consentCookie, opaque, hash, scope, resource } from "../src/lib/agent/oauth";
import { grants } from "../src/lib/agent/grants";
import { sessionCookie, SESSION_COOKIE } from "../src/lib/x-oauth";
import { creator, owner, work } from "./fixtures";

const site = "https://xwho.example";
const reader = { id: "9007199254740993123", username: "reader", name: "提问者" };
const expert = { ...owner, id: "9007199254740993124" };
const person = creator({ x_user_id: expert.id, handle: expert.username, vertical: "ai-dev",
  summary: "用 Python 构建 MCP 服务。", sub_tags: ["FastMCP", "Python"],
  verified_works: [{ ...work, title: "FastMCP Apps", description: "Python MCP 服务开发实践" }] });
const question = "用 Python 怎么开发 MCP 服务？";
const claude = "https://claude.ai/api/mcp/auth_callback";
const grok = "https://grok.com/connectors-oauth-exchange-code/";
const webhook = (user: typeof owner, body: object, origin = site) => new NextRequest(site + "/api/agent", {
  method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", origin,
    cookie: SESSION_COOKIE + "=" + sessionCookie(user) },
});
const form = (values: Record<string, string>, cookie = "") => new NextRequest(site + "/oauth", {
  method: "POST", body: new URLSearchParams(values), headers: { cookie, origin: site },
});
const access = (value: string) => ({ authorization: "Bearer " + value });
const reg = (uri: string, method = "none") => register(new Request(site + "/oauth/register", {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ redirect_uris: [uri], token_endpoint_auth_method: method, client_name: "untrusted label" }),
}));
let pg: PGlite;
const clients: Client[] = [];
const search = requests.findForAgent;

beforeAll(async () => {
  pg = await PGlite.create();
  for (const file of ["001-questions", "002-agent-questions"]) {
    const sql = readFileSync("db/" + file + ".sql", "utf8");
    await pg.exec(sql);
    await pg.exec(sql);
  }
}, 15000);
beforeEach(async () => {
  await pg.exec("TRUNCATE xwho.agent_requests,xwho.agent_grants,xwho.agent_preferences,xwho.answers,xwho.questions,xwho.claims");
  vi.stubEnv("SESSION_SECRET", opaque());
  vi.stubEnv("X_CLIENT_ID", "test");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", site);
  vi.stubEnv("DATABASE_URL", "local-only");
  vi.spyOn(data, "readDataset").mockReturnValue({ creators: [person], milestones: [] });
  vi.spyOn(database, "query").mockImplementation(async (sql, params) => (await pg.query(sql, params)).rows);
  const index = new Map([[expert.id, await embed(documentText(person), "profile")]]);
  vi.spyOn(requests, "findForAgent").mockImplementation((g, input) => search(g, input, index));
});
afterEach(async () => {
  await Promise.all(clients.splice(0).map(client => client.close()));
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});
afterAll(async () => { await pg.close(); });

async function consent(uri = claude, method = "none") {
  const registered = method === "manual"
    ? Response.json({ client_id: "xwho-grok" }, { status: 201 }) : await reg(uri, method);
  expect(registered.status).toBe(201);
  const { client_id, client_secret } = await registered.json();
  const verifier = opaque(), state = opaque();
  const params = new URLSearchParams({ client_id, redirect_uri: uri, state, response_type: "code", resource: resource(),
    scope, code_challenge_method: "S256", code_challenge: hash(verifier) });
  const res = start(new NextRequest(site + "/oauth/authorize?" + params));
  expect(res.status).toBe(303);
  const path = new URL(res.headers.get("location")!).pathname;
  expect(safeReturn(path)).toBe(path);
  const id = path.split("/").pop()!;
  if (!(res instanceof NextResponse)) throw new Error("Missing consent redirect");
  const cookie = consentCookie + "=" + res.cookies.get(consentCookie)!.value + "; " + SESSION_COOKIE + "=" + sessionCookie(reader);
  const fields = { id, account: reader.id, action: "approve" };
  const response = await authorize(form(fields, cookie));
  const target = new URL(response.headers.get("location")!);
  expect(target.origin + target.pathname).toBe(uri);
  expect(target.searchParams.get("state")).toBe(state);
  const code = target.searchParams.get("code")!;
  return { params, fields, cookie, data: { code, grant_type: "authorization_code", client_id,
    redirect_uri: uri, code_verifier: verifier, resource: resource(), ...(client_secret ? { client_secret } : {}) } };
}
async function connection(uri = claude) {
  const { data: exchange } = await consent(uri, uri === grok ? "manual" : "none");
  const r = await token(form(exchange));
  expect(r.status).toBe(200);
  const { access_token } = await r.json();
  const client = new Client({ name: "integration-test", version: "1" });
  clients.push(client);
  const transport = new StreamableHTTPClientTransport(new URL(resource()), {
    requestInit: { headers: access(access_token) },
    fetch: async (url, init) => mcp(new Request(url, init)),
  });
  await client.connect(transport);
  return client;
}
const content = (result: unknown) => CallToolResultSchema.parse(result);
const prepare = async (client: Client, text = question) => content(await client.callTool({
  name: "xwho_ask_experts", arguments: { expert_id: expert.id, question: text },
}));
const poll = async (client: Client, id: string) => content(await client.callTool({
  name: "xwho_check_answer", arguments: { question_id: id },
}));
const toggle = (enabled: boolean) => settings(webhook(expert, { accountId: expert.id, action: "preference", enabled }));
async function optIn() {
  expect((await claim(webhook(expert, { expertId: expert.id, action: "claim" }))).status).toBe(200);
  expect((await toggle(true)).status).toBe(200);
}

it("发现授权入口，拒绝无令牌、站内 Cookie、跨站来源、任意回调和多余权限", async () => {
  const unauthorized = await mcp(webhook(reader, {}));
  expect(unauthorized.status).toBe(401);
  expect(unauthorized.headers.get("www-authenticate")).toContain("/.well-known/oauth-protected-resource/api/mcp/ask");
  expect(await discovery().json()).toMatchObject({ resource: resource(), authorization_servers: [site] });
  expect(await info().json()).toMatchObject({ issuer: site, code_challenge_methods_supported: ["S256"] });
  expect((await mcp(webhook(reader, {}, "https://wrong.example"))).status).toBe(403);
  for (const uri of ["https://claude.ai.attacker.example/api/mcp/auth_callback", "https://grok.com@bad.example/callback",
    "https://untrusted.grok.com/connectors-oauth-exchange-code/", "https://grok.com/unrelated/callback", "http://grok.com/callback", claude + "?next=other", "https://other.example/callback"])
    expect((await reg(uri)).status).toBe(400);
  const { params, cookie, fields } = await consent();
  const invalid = new URLSearchParams(params);
  invalid.set("client_id", "xwho-grok");
  expect(start(new NextRequest(site + "/oauth/authorize?" + invalid)).status).toBe(400);
  const { data } = await consent(grok);
  expect((await token(form(data))).status).toBe(200);
  for (const [k, v] of [["redirect_uri", grok], ["resource", site + "/api/mcp"], ["scope", "admin"], ["code_challenge_method", "plain"]]) {
    const wrong = new URLSearchParams(params); wrong.set(k, v);
    expect(start(new NextRequest(site + "/oauth/authorize?" + wrong)).status).toBe(400);
  }
  expect((await authorize(form(fields, cookie))).status).toBe(403);
  expect((await authorize(form({ ...fields, account: expert.id }, cookie))).status).toBe(403);
});

it("授权码一次有效，PKCE、客户端、资源和轮换后的刷新令牌均受校验", async () => {
  const { data: body } = await consent(claude, "client_secret_post");
  for (const patch of [{ code_verifier: opaque() }, { redirect_uri: grok }, { client_secret: opaque() }, { resource: site }])
    expect((await token(form({ ...body, ...patch }))).status).toBeGreaterThanOrEqual(400);
  const first = await token(form(body));
  expect(first.status).toBe(200);
  expect((await token(form(body))).status).toBe(400);
  const firstTokens = await first.json();
  const rotate = { grant_type: "refresh_token", client_id: body.client_id, client_secret: body.client_secret,
    refresh_token: firstTokens.refresh_token };
  const next = await token(form(rotate));
  expect(next.status).toBe(200);
  expect((await token(form(rotate))).status).toBe(400);
  expect((await mcp(new Request(resource(), { headers: access(firstTokens.access_token) }))).status).toBe(401);
  const g = (await grants(reader.id))[0];
  expect((await settings(webhook(expert, { accountId: expert.id, id: g.id, action: "revoke" }))).status).toBe(404);
  expect((await settings(webhook(reader, { accountId: reader.id, id: g.id, action: "revoke" }))).status).toBe(200);
  expect((await mcp(new Request(resource(), { headers: access((await next.json()).access_token) }))).status).toBe(401);
});

it.each([[claude, "Claude"], [grok, "Grok"]])("%s 接入协议演练，找人、本人确认、真人回答、同一连接回读", async (uri, label) => {
  const client = await connection(uri);
  expect((await client.listTools()).tools.map(t => t.name)).toEqual(["xwho_search_experts", "xwho_ask_experts", "xwho_check_answer"]);
  const find = () => client.callTool({ name: "xwho_search_experts", arguments: { question } });
  expect((await find()).structuredContent).toMatchObject({ experts: [], availability: "no_matching_recipient" });
  const research = await client.callTool({ name: "xwho_search_experts", arguments: { question, accepting_only: false } });
  expect(research.structuredContent).toMatchObject({ experts: [{ accepts_async_questions: false }] });
  expect(JSON.stringify(research)).not.toMatch(/x_draft_url|service_board|contact_channels|question_text/);
  expect((await prepare(client)).isError).toBe(true);
  expect((await toggle(true)).status).toBe(409);
  expect((await settings(webhook(reader, { accountId: expert.id, action: "preference", enabled: true }))).status).toBe(403);
  await optIn();
  const result = await find();
  expect(result.structuredContent).toMatchObject({ experts: [{ x_user_id: expert.id, accepts_async_questions: true }] });
  expect(JSON.stringify(result)).not.toContain("x_draft_url");
  expect((await prepare(client, "x".repeat(241))).isError).toBe(true);
  expect((await client.callTool({ name: "xwho_ask_experts", arguments: {
    question, expert_id: expert.id, auto_send: true,
  } })).isError).toBe(true);
  const draft = await prepare(client);
  expect(draft.isError).not.toBe(true);
  const id = draft.structuredContent?.question_id as string;
  expect(draft.structuredContent).toMatchObject({ status: "awaiting_confirmation", confirmation_url: site + "/questions/confirm/" + id });
  expect((await prepare(client)).structuredContent?.question_id).toBe(id);
  const db = qaStore();
  expect((await db.inbox(expert, true, 1)).items).toHaveLength(0);
  expect(await requests.review(reader.id, id)).toMatchObject({ draft: question, label });
  const send = { accountId: reader.id, id, action: "send" };
  expect((await confirm(webhook(reader, send, "https://other.example"))).status).toBe(403);
  expect((await confirm(webhook(expert, send))).status).toBe(403);
  expect((await confirm(webhook(expert, { ...send, accountId: expert.id }))).status).toBe(404);
  await toggle(false);
  expect((await confirm(webhook(reader, send))).status).toBe(409);
  await toggle(true);
  const [sent, duplicate] = await Promise.all([confirm(webhook(reader, send)), confirm(webhook(reader, send))]);
  expect(sent.status).toBe(200);
  const { questionId } = await sent.json();
  expect(await duplicate.json()).toEqual({ questionId });
  expect(await (await confirm(webhook(reader, send))).json()).toEqual({ questionId });
  expect((await poll(client, id)).structuredContent).toMatchObject({ status: "waiting_for_answer" });
  expect((await prepare(client)).structuredContent).toMatchObject({ question_id: id, status: "waiting_for_answer" });
  expect((await db.inbox(expert, true, 1)).items).toMatchObject([{ id: questionId, agent: label, question }]);
  expect(await db.detail(reader, questionId, false)).toMatchObject({ receipt: id, agentActive: true });
  expect(await db.detail(expert, questionId, true)).toMatchObject({ receipt: null, agentActive: true });
  const reply = { accountId: expert.id, text: "先验证客户端和服务端能正常初始化，再挂载工具。" };
  const params = Promise.resolve({ id: questionId });
  expect((await answer(webhook(expert, reply), { params })).status).toBe(404);
  expect((await answer(webhook(expert, { ...reply, shareWithAgent: true }), { params })).status).toBe(200);
  expect((await poll(client, id)).structuredContent).toMatchObject({ status: "answered", answer: reply.text,
    expert: "@" + expert.username, source_url: site + "/questions/" + questionId });
  const newConnection = await connection(uri);
  expect((await poll(newConnection, id)).isError).toBe(true);
  const other = await connection(uri === claude ? grok : claude);
  expect((await poll(other, id)).isError).toBe(true);
  expect((await poll(client, questionId)).isError).toBe(true);
  const regular = await db.ask(reader, { expertId: expert.id, accountId: reader.id, text: "仅站内", requestId: crypto.randomUUID() });
  expect((await poll(client, regular.id)).isError).toBe(true);
  vi.mocked(data.readDataset).mockReturnValue({ creators: [{ ...person, claim_status: "hidden" }], milestones: [] });
  expect((await poll(client, id)).isError).toBe(true);
}, 20000);

it("同一用户的新连接无法读取旧回执，准备后撤销授权会阻止投递", async () => {
  const client = await connection();
  await optIn();
  const id = (await prepare(client)).structuredContent?.question_id as string;
  const [ownerGrant] = await grants(reader.id);
  const detached = await connection();
  expect((await poll(detached, id)).isError).toBe(true);
  expect((await settings(webhook(reader, { accountId: reader.id, action: "revoke", id: ownerGrant.id }))).status).toBe(200);
  expect((await confirm(webhook(reader, { id, accountId: reader.id, action: "send" }))).status).toBe(404);
  expect((await qaStore().inbox(expert, true, 1)).items).toHaveLength(0);
});

it("提问后断开，客户端失去访问权，后续站内回答不会被标记为授权回传", async () => {
  const client = await connection();
  await optIn();
  const id = (await prepare(client)).structuredContent?.question_id as string;
  const { questionId } = await (await confirm(webhook(reader, { id, accountId: reader.id, action: "send" }))).json();
  const grant = (await grants(reader.id))[0];
  expect((await settings(webhook(reader, { accountId: reader.id, id: grant.id, action: "revoke" }))).status).toBe(200);
  expect(await qaStore().detail(reader, questionId, false)).toMatchObject({ receipt: null, agentActive: false });
  await expect(requests.check({ ...grant, owner: reader.id }, id)).rejects.toMatchObject({ status: 404 });
  const params = Promise.resolve({ id: questionId });
  const body = { accountId: expert.id, text: "只有站内可见的回复" };
  expect((await answer(webhook(expert, body), { params })).status).toBe(200);
  expect((await pg.query("SELECT shared_at FROM xwho.agent_requests WHERE id=$1", [id])).rows).toEqual([{ shared_at: null }]);
  expect(await qaStore().detail(reader, questionId, false)).toMatchObject({ answer: body.text });
});

it("草稿取消、到期和暂停接问均不投递", async () => {
  const client = await connection();
  await optIn();
  const id = (await prepare(client)).structuredContent?.question_id as string;
  expect((await confirm(webhook(reader, { id, accountId: reader.id, action: "cancel" }))).status).toBe(200);
  expect((await poll(client, id)).structuredContent?.status).toBe("cancelled");
  const retry = (await prepare(client)).structuredContent?.question_id as string;
  await pg.exec("UPDATE xwho.agent_requests SET created_at=now()-interval '31 minutes'");
  expect((await poll(client, retry)).structuredContent?.status).toBe("expired");
  expect((await confirm(webhook(reader, { id: retry, accountId: reader.id, action: "send" }))).status).toBe(409);
  expect((await prepare(client)).structuredContent?.question_id).not.toBe(retry);
  expect((await pg.query("SELECT draft FROM xwho.agent_requests WHERE id=$1", [retry])).rows).toEqual([{ draft: null }]);
  await qaStore().claim(expert, { action: "pause", expertId: expert.id });
  expect((await prepare(client, "暂停中")).isError).toBe(true);
  expect((await qaStore().inbox(expert, true, 1)).items).toHaveLength(0);
});
