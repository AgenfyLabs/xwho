import { expect, it } from "vitest";
import { directory, directoryParams, publicCreatorByHandle, publicCreators, verticalCounts } from "../src/lib/data";
import { defaults, queryFor, readFilters } from "../src/lib/directory-filters";
import { creatorCrumbs, creatorsInVertical, similarCreators, llmsText } from "../src/lib/discovery";
import { publishedRankings } from "../src/lib/rankings";
import { creator } from "./fixtures";

const en = creator({ language: "en", x_user_id: "22", handle: "FastExample", sub_tags: ["FastMCP"] });
const hidden = creator({ ...en, x_user_id: "23", handle: "Hidden", claim_status: "hidden" });
const zh = Array.from({ length: 10 }, (_, n) => creator({ handle: "test" + n, x_user_id: String(n + 1) }));
const people = [...zh, en, hidden];

it("旧档案留在中文目录，英文和全部语言可以单独搜索、翻页和还原", () => {
  expect(directory(people).total).toBe(10);
  expect(directory(people, { q: "@FastExample" }).total).toBe(0);
  for (const lang of ["en", "all"]) {
    const data = { ...defaults, q: "FastMCP", lang, page: 2 };
    const params = new URLSearchParams(queryFor(data));
    expect(readFilters(params, [])).toEqual(data);
    const result = directory(people, directoryParams(params));
    expect(result.items.map(c => c.handle)).toEqual(["FastExample"]);
    expect(result.counts.all).toBe(lang === "en" ? 1 : 11);
  }
  const bad = new URLSearchParams("lang=unknown");
  expect(readFilters(bad, [])).toEqual(defaults);
  expect(directory(people, directoryParams(bad)).total).toBe(10);
});

it("英文名片可直达且不进入中文赛道、中文榜单和相关人物", () => {
  expect(publicCreatorByHandle(people, "fastexample")).toEqual(en);
  expect(publicCreators(people)).toHaveLength(11);
  expect(verticalCounts(people).media).toBe(10);
  expect(creatorsInVertical(people, "media")).toHaveLength(10);
  expect(publishedRankings(people).find(r => r.id === "followers")?.creators).toHaveLength(10);
  expect(similarCreators(people, en)).toEqual([]);
  expect(creatorCrumbs(en)[1].path).toBe("/?lang=en&vertical=media");
  expect(llmsText(people)).not.toContain("@FastExample");
});
