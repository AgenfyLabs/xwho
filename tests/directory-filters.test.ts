import { LocaleContext } from "../src/components/locale";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Directory } from "../src/components/directory";
import { directory, directoryParams } from "../src/lib/data";
import { defaults, queryFor, readFilters, xHandleFromLink } from "../src/lib/directory-filters";
import { board, creator, work } from "./fixtures";

const people = [
  creator({ handle: "Test", verified_works: [work] }),
  creator({ handle: "TestLab", x_user_id: "2", display_name: "Test", claim_status: "claimed", service_board: board }),
  creator({ handle: "Private", x_user_id: "3", display_name: "隐藏档案", claim_status: "hidden" }),
];

it("X 主页与原帖链接只匹配公开作者，保留普通关键词、作品和 @ 搜索", () => {
  for (const q of ["https://x.com/test/", "x.com/TEST", " https://www.twitter.com/TEST/status/123?s=20#text "]) {
    const params = new URLSearchParams(queryFor({ ...defaults, q }));
    expect(params.get("q")).toBe("https://x.com/" + xHandleFromLink(q));
    expect(directory(people, directoryParams(params)).items.map(c => c.handle)).toEqual(["Test"]);
  }
  expect(directory(people, { q: "https://x.com/private/status/123" }).total).toBe(0);
  expect(directory(people, { q: "@test" }).total).toBe(2);
  expect(directory(people, { q: work.title }).total).toBe(1);
  expect(directory(people, { q: "x.com/Test", vertical: "geo" }).total).toBe(0);
});

it("只识别 X 用户和帖子路径，不把相似域名或功能页当作用户名", () => {
  for (const value of ["https://x.com.example.org/test", "https://x.com@other.org/test", "x.com/search?q=test", "x.com/i/status/123",
    "x.com/Test/likes", "x.com/Test/status/xx", "x.com/abcdefghijklmnop", "foo.x.com/Test", "Test"]) {
    expect(xHandleFromLink(value)).toBeNull();
  }
});

it("返回搜索页可还原筛选和页码，丢弃无效筛选", () => {
  const filters = { ...defaults, q: "AI & X", page: 4, role: "founder", vertical: "ai-dev", sort: "active",
    cooperation: "测试合作", claimedFirst: true, deep: true, open: true };
  expect(readFilters(new URLSearchParams(queryFor(filters)), ["测试合作"])).toEqual(filters);
  expect(queryFor(defaults)).toBe("");
  expect(readFilters(new URLSearchParams("page=-1&role=unknown&vertical=all&sort=invalid&open=true&cooperation=fake"), [])).toEqual(defaults);
});

it("首屏提供标语、公开作品、X 主页和筛选入口，不展示隐藏档案或联系资料", () => {
  const html = renderToStaticMarkup(createElement(LocaleContext.Provider, { value: "zh" }, createElement(Directory, { initial: directory(people) })));
  expect(html.replace(/<[^>]+>/g, "")).toContain("AI 解决一半的问题，另一半，得问对人。");
  for (const text of ["输入问题，帮你找到最合适的人", "按名字、作品或 X 链接搜索", "按赛道筛选", "列表视图", "卡片视图", 'href="/creator/Test"', 'href="https://x.com/Test"', work.title]) {
    expect(html).toContain(text);
  }
  for (const text of ["隐藏档案", "x.com/Private", "fixture@example.invalid"]) expect(html).not.toContain(text);
});
