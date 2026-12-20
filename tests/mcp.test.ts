import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterEach, expect, it, vi } from "vitest";
import { GET, POST, DELETE } from "../src/app/api/mcp/route";
import * as search from "../src/lib/expert-search";
import { documentText, embed } from "../src/lib/embeddings";
import { searchByQuestion } from "../src/lib/recommend";
import { questionLimit } from "../src/lib/question";
import { creator, work, board } from "./fixtures";

const url = new URL("https://xwho.org/api/mcp");
const name = "xwho_search_experts";
const person = creator({
  handle: "builder", language: "en", x_user_id: "900719925474099312345", vertical: "ai-dev",
  summary: "用 Python 构建 MCP 服务。", sub_tags: ["FastMCP", "Python"],
  quote: { source_url: "https://example.org/post", text: "private-quote", published_at: "2025-01-01" },
  verified_works: [{ ...work, title: "FastMCP Apps", description: "Python MCP 服务开发实践" }],
});
const hidden = creator({ ...person, x_user_id: "2", handle: "hidden", claim_status: "hidden" });
const claimed = creator({ ...person, x_user_id: "3", handle: "owner", claim_status: "claimed", service_board: board });
const question = "Who built FastMCP apps with Python?";
const searchExperts = search.searchExperts;
afterEach(() => { vi.restoreAllMocks(); });

it("官方客户端可初始化、列出唯一只读工具并发起检索，只传公开字段", async () => {
  // Only inject profile fixtures and their matching vectors. Exercise the HTTP transport and ranking code.
  const people = [person, hidden, claimed];
  const vector = await embed(documentText(person), "profile");
  const index = new Map(people.map(c => [c.x_user_id, vector]));
  vi.spyOn(search, "searchExperts").mockImplementation(input => searchExperts(input, people, index));
  const client = new Client({ name: "xwho-test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(url, { fetch: async (input, init) => {
    const request = new Request(input, init);
    const response = await (request.method === "GET" ? GET : POST)(request);
    expect(response.headers.get("cache-control")).toContain("no-store");
    return response;
  } });
  try {
    await client.connect(transport);
    const list = await client.listTools();
    expect(list.tools.map(tool => tool.name)).toEqual([name]);
    expect(list.tools[0].annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    const response = await client.callTool({ name, arguments: { question } });
    const result = response.structuredContent as Awaited<ReturnType<typeof searchExperts>>;
    expect(result.coverage).toBe("sufficient");
    expect(result.experts).toHaveLength(2);
    expect(result.experts[0]).toMatchObject({
      x_user_id: person.x_user_id, handle: "builder", attribution: "@builder",
      profile_url: "https://xwho.org/creator/builder", x_url: "https://x.com/builder",
      verified_works: [{ title: "FastMCP Apps", url: work.url }],
      public_answers: [], accepts_async_questions: false, median_response_seconds: null,
    });
    expect(new URL(result.experts[0].x_draft_url).searchParams.get("text")).toBe("@builder " + question);
    for (const forbidden of ["hidden", "private-quote", "service_board", "contact_channels", "fixture@example.invalid",
      "isolated-test", "lead_sources", "followers_snapshot", "Python MCP 服务开发实践", board.pitch]) {
      expect(JSON.stringify(response)).not.toContain(forbidden);
    }
    for (const invalid of [{ limit: 0 }, { limit: 6 }, { lang: "fr" }, { vertical: "other" }, { question: "  " },
      { question: "x".repeat(questionLimit + 1) }, { includeHidden: true }]) {
      expect((await client.callTool({ name, arguments: { question, ...invalid } })).isError).toBe(true);
    }
    expect((await client.callTool({ name: "xwho_ask_experts", arguments: {} })).isError).toBe(true);
    expect((await client.callTool({ name, arguments: { question, lang: "zh" } })).structuredContent)
      .toMatchObject({ coverage: "insufficient", experts: [] });
    const limited = await client.callTool({ name, arguments: { question, limit: 1 } });
    expect(limited.structuredContent).toMatchObject({ experts: [expect.objectContaining({ handle: "builder" })] });
  } finally {
    await client.close();
  }
}, 15000);

it("限制来源和请求体大小，拒绝订阅和删除会话", async () => {
  for (const method of [GET, DELETE]) {
    expect(method(new Request(url)).status).toBe(405);
    expect(method(new Request(url, { headers: { origin: "null" } })).status).toBe(403);
  }
  const headers = { accept: "application/json, text/event-stream", "content-type": "application/json" };
  expect((await POST(new Request(url, { method: "POST", headers: { ...headers, origin: "https://other.example" } }))).status).toBe(403);
  expect((await POST(new Request(url, { method: "POST", headers, body: " ".repeat(17000) }))).status).toBe(413);
});

it("香港、稳定币和牌照必须有共同依据，不能因稳定、发行或英文虚词而匹配", async () => {
  const topic = "香港稳定币发行人牌照申请要注意什么？";
  const unrelated = creator({ summary: "在香港分析稳定币与债券发行，市场稳定。", verified_works: [{ ...work, title: "Who is it for?" }] });
  const vector = await embed(topic, "question");
  const index = new Map([[unrelated.x_user_id, vector]]);
  for (const q of [topic, "What should I know about applying for a stablecoin issuer licence in Hong Kong?",
    "Who can help with a FastMCP server?", "如何申请稳定币发行牌照？"]) {
    expect((await searchByQuestion([unrelated], q, {}, 5, index)).coverage).toBe("insufficient");
  }
  const related = creator({ summary: "曾整理香港稳定币发行人牌照申请材料。" });
  expect((await searchByQuestion([related], topic, {}, 5, index)).coverage).toBe("partial");
});

it("泛主页不能当作推荐证据，不能把两篇各讲一半的作品拼成直接出处", async () => {
  const profile = creator({ ...person, verified_works: [
    { ...work, title: "FastMCP", description: "本人 X 资料中公开的外链（个人站 / 项目站）" },
    { ...work, title: "LLM" }, { ...work, title: "评测" },
  ] });
  expect(documentText({ ...profile, sub_tags: [] })).not.toContain("FastMCP");
  const index = new Map([[profile.x_user_id, await embed(documentText(profile), "profile")]]);
  for (const q of ["FastMCP", "如何做 LLM 评测？"]) {
    const result = await searchByQuestion([profile], q, { lang: "en" }, 5, index);
    expect(result.coverage).toBe("partial");
    expect(result.items[0].works).toEqual([]);
  }
});
