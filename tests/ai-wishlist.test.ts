import { existsSync } from "node:fs";
import { i18n } from "../src/lib/i18n/shared";
import * as language from "../src/lib/i18n/server";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import WishlistPage from "../src/app/ai-wishlist/page";
import { wishlistEntries } from "../src/app/ai-wishlist/products";
import { filterWishes, wishIntent } from "../src/app/ai-wishlist/wishes";
import * as data from "../src/lib/data";
import { creator } from "./fixtures";

afterEach(() => { vi.restoreAllMocks(); });

const associations = [
  ["1953337039510003712", ["Codex", "ChatGPT"]],
  ["159337660", ["Claude Code"]],
  ["206546319", ["Gemini App"]],
  ["284333988", ["Google AI Studio", "Gemini API"]],
  ["1086145626633494528", ["Antigravity"]],
  ["1902919415928328192", ["MiniMax Code"]],
  ["1896810733423493120", ["GLM"]],
  ["1730196507758886912", ["StepFun"]],
  ["72390247", ["Mistral Vibe"]],
  ["44196397", ["Grok"]],
] as const;
const people = associations.map(([x_user_id], index) => creator({
  x_user_id, handle: `Maker_${index}`, display_name: `Person ${index}`, language: "en",
}));
const entries = wishlistEntries(people);

it("只为名单中的 10 名公开创作者生成 12 个独立产品入口，保持原始 ID 精度", () => {
  const others = [creator(), creator({ x_user_id: "1953337039510003713", handle: "Other" })];
  expect(wishlistEntries(others)).toEqual([]);
  expect(entries).toHaveLength(12);
  expect(new Set(entries.map(item => item.name)).size).toBe(12);
  associations.forEach(([, products], index) => {
    expect(entries.filter(item => item.handle === people[index].handle).map(item => item.name)).toEqual(products);
  });
  for (const entry of entries) {
    expect(existsSync(`public/ai-products/${entry.icon}.svg`)).toBe(true);
    expect(entry).not.toHaveProperty("x_user_id");
    expect(entry).not.toHaveProperty("service_board");
  }
});

it("按产品、公司别名、账号和建议方向搜索，可与分类组合", () => {
  const names = (q: string) => filterWishes(entries, q, "全部").map(item => item.name);
  expect(names("  ｃｌＡｕＤｅ-code  ")).toEqual(["Claude Code"]);
  expect(names("智谱")).toEqual(["GLM"]);
  expect(names("智谱GLM")).toEqual(["GLM"]);
  expect(names("谷歌 api")).toEqual(["Gemini API"]);
  expect(names("@MAKER_3")).toEqual(["Google AI Studio", "Gemini API"]);
  expect(names("Person 1")).toEqual(["Claude Code"]);
  expect(names("usage limits")).toEqual(["Codex"]);
  expect(names("用量限制")).toEqual(["Codex"]);
  expect(filterWishes(entries, "Gemini", "AI 助手").map(item => item.name)).toEqual(["Gemini App"]);
  expect(filterWishes(entries, "Gemini", "模型与 API").map(item => item.name)).toEqual(["Gemini API"]);
  expect(filterWishes(entries, "Codex", "AI 助手")).toEqual([]);
});

it("中英文草稿都只提及当前账号和所选产品，打开 X 编辑器", () => {
  for (const entry of entries) {
    for (const language of ["zh", "en"] as const) {
      const url = new URL(wishIntent(entry, language));
      expect(url.origin + url.pathname).toBe("https://x.com/intent/tweet");
      expect([...url.searchParams.keys()]).toEqual(["text"]);
      const text = url.searchParams.get("text")!;
      expect(text.startsWith(`@${entry.handle} `)).toBe(true);
      expect(text.match(/@/g)).toHaveLength(1);
      expect(text).toContain(entry.name);
      expect(text).toContain(language === "zh" ? "希望" : "love to see");
      expect(text).not.toContain(entry.name === "Codex" ? "ChatGPT" : "Codex");
    }
  }
});

it("改名后名片、预填账号和结构化数据同步更新，隐藏时全部撤下", async () => {
  const visible = { ...people[0], handle: "Renamed_X", display_name: "New Name" };
  const hidden = { ...people[3], claim_status: "hidden" as const };
  vi.spyOn(data, "readDataset").mockReturnValue({ creators: [visible, hidden], milestones: [] });
  vi.spyOn(language, "getI18n").mockResolvedValue(i18n("en"));
  const html = renderToStaticMarkup(await WishlistPage());
  expect(html).toContain("AI product wishlist");
  expect(html).toContain('href="/creator/Renamed_X"');
  expect(html).toContain("https://xwho.org/creator/Renamed_X");
  expect(html).toContain('"numberOfItems":2');
  expect(html.match(/https:\/\/x\.com\/intent\/tweet\?text=%40Renamed_X/g)).toHaveLength(2);
  expect(html).not.toContain(people[0].handle);
  for (const value of [hidden.x_user_id, hidden.handle, hidden.display_name, "Google AI Studio", "Gemini API"]) {
    expect(html).not.toContain(value);
  }
});
