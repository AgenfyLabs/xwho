import { LocaleContext } from "../src/components/locale";
import { NextRequest } from "next/server";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { GET, POST } from "../src/app/api/recommend/route";
import { Directory } from "../src/components/directory";
import { directory } from "../src/lib/data";
import { dimension, documentText, embed } from "../src/lib/embeddings";
import { examples, isQuestion, questionLimit, questionText, xComposer } from "../src/lib/question";
import { recommend } from "../src/lib/recommend";
import { board, creator, work } from "./fixtures";

const publicProfile = creator({
  x_user_id: "9007199254740993123", handle: "translator", claim_status: "claimed", service_board: board,
  verified_works: [work, { ...work, title: "英文论文翻译工具" }], summary: "开发英文论文翻译工具。",
});
const hidden = creator({ ...publicProfile, x_user_id: "22", claim_status: "hidden", handle: "hidden", service_board: null });
const unrelated = creator({ handle: "other", summary: "记录相机评测和摄影技巧。", followers_snapshot: {
  count: 1000000, as_of: "2026-02-01T10:00:00+08:00",
} });
const people = [unrelated, hidden, publicProfile];

it("区分问题、名字、作品关键词与 X 链接", () => {
  for (const value of [...examples.map(e => e.question), "@test 怎样做出海推广", "想问摄影布光", "想做海外收款", "该找哪位", "求教 MCP", "想了解税务", "如何做独立开发", "How can I find investors?"]) {
    expect(isQuestion(value)).toBe(true);
  }
  for (const value of ["", "Tw93", "@name", "Pake", "独立开发", "AI Agent", "https://x.com/test/status/123?s=20", "x.com/test"]) {
    expect(isQuestion(value)).toBe(false);
  }
});

it("只给公开名片提供提问按钮，未打开草稿时不生成发帖链接", () => {
  const html = renderToStaticMarkup(createElement(LocaleContext.Provider, { value: "zh" }, createElement(Directory, { initial: directory(people) })));
  expect(html).toContain('placeholder="输入问题，帮你找到最合适的人"');
  expect(html).toContain("认领 X 名片");
  expect(html.match(/向他\/她提问 · @/g)).toHaveLength(2);
  expect(html).toContain("向他/她提问 · @translator");
  expect(html).not.toContain("@hidden");
  expect(html).not.toContain("intent/tweet");
});

it("X 编辑链接只带一个完整的 text 参数，保留 @、中文和特殊字符", () => {
  const draft = questionText("test", "  中英文 & #翻译？\nA+B=1 &url=abc  ");
  const intent = new URL(xComposer(draft));
  expect(intent.origin + intent.pathname).toBe("https://x.com/intent/tweet");
  expect([...intent.searchParams]).toEqual([["text", "@test 中英文 & #翻译？\nA+B=1 &url=abc"]]);
});

it("用真实模型匹配作品，保留完整数字 ID，排除隐藏名片以及合作与联系字段", async () => {
  const question = "怎么把英文论文翻译成中文？";
  const text = documentText(publicProfile);
  expect(text).not.toContain(board.pitch);
  expect(text).not.toContain("fixture@example.invalid");
  const vector = await embed(text, "profile");
  expect(vector.length).toBe(dimension);
  expect(Math.hypot(...vector)).toBeCloseTo(1);
  // Even a stale index containing the hidden record must not surface it.
  const profiles = new Map(people.map(c => [c.x_user_id, vector] as const));
  const result = await recommend(people, question, {}, profiles);
  expect(result.map(r => r.x_user_id)).toEqual([publicProfile.x_user_id]);
  expect(result[0].works[0].title).toBe("英文论文翻译工具");
  expect(result[0].reason).toContain("翻译");
  expect(result[0].relatedWork).toBe(true);
  expect(JSON.stringify(result)).not.toContain("fixture@example.invalid");
  expect(await recommend(people, question, { vertical: "geo" }, profiles)).toEqual([]);
  expect(await recommend(people, question, { deep: true }, profiles)).toEqual([]);
  expect(await recommend(people, "空调不制冷怎么修？", {}, profiles)).toEqual([]);
  expect(await recommend(people, question, {}, new Map())).toEqual([]);
  const many = Array.from({ length: 9 }, (_, i) => creator({ ...publicProfile, x_user_id: String(i), handle: "user" + i }));
  const matches = await recommend(many, question, {}, new Map(many.map(c => [c.x_user_id, vector] as const)));
  expect(matches).toHaveLength(5);
}, 15000);

it("不接受任意 GET 问题、无效筛选、空白、超长输入和非 JSON 表单", async () => {
  const api = "https://example.org/api/recommend";
  expect((await GET(new NextRequest(api + "?question=test"))).status).toBe(400);
  for (const input of [{question: " "}, {question: "x".repeat(questionLimit + 1)}, {question: "test", vertical: "unknown"},
    {question: "test", includeHidden: true}, {question: "test", deep: "false"}]) {
    const res = await POST(new NextRequest(api, {method: "POST", body: JSON.stringify(input), headers: {"Content-Type":"application/json"}}));
    expect(res.status).toBe(400);
  }
  expect((await POST(new NextRequest(api, {method: "POST", body:"question=test"}))).status).toBe(415);
});
