import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Directory } from "../src/components/directory";
import { directory, directoryParams, publicCreators, readDataset } from "../src/lib/data";
import { defaults, queryFor, readFilters } from "../src/lib/directory-filters";
import { i18n, parseLocale } from "../src/lib/i18n/shared";
import { editorial, localDirectory, localProfile } from "../src/lib/i18n/editorial";
import { creatorProfileJsonLd, indexableMetadata, privateMetadata, websiteJsonLd } from "../src/lib/seo";
import { creator } from "./fixtures";

it("defaults to English, keeps the Chinese API default and honors explicit language filters", () => {
  expect([undefined, "", "zh", "en", "other"].map(parseLocale)).toEqual(["en", "en", "zh", "en", "en"]);
  const params = new URLSearchParams(queryFor({ ...defaults, q: "AI", page: 2 }, true));
  expect(readFilters(params, [], "en")).toMatchObject({ lang: "zh", q: "AI", page: 2 });
  expect(readFilters(new URLSearchParams(), [], "en").lang).toBe("en");
  expect(directoryParams(new URLSearchParams()).lang).toBe("zh");
  expect(readFilters(new URLSearchParams("lang=all"), [], "zh").lang).toBe("all");
});

it("renders English UI, preserves exact IDs and original posts and excludes hidden profiles", () => {
  const person = creator({ language: "en", handle: "publicDev", x_user_id: "9007199254740993999", summary: "An original description." });
  const people = [person, creator({ handle: "privateDev", claim_status: "hidden", language: "en" })];
  const initial = localDirectory(directory(people, { lang: "en" }), "en");
  const html = renderToStaticMarkup(createElement(Directory, { initial }));
  for (const phrase of ["What are you working on?", "Ask @publicDev", "An original description.", "Posting language", "How do I evaluate an LLM?"]) {
    expect(html).toContain(phrase);
  }
  expect(html).not.toContain("privateDev");
  expect(html).not.toContain("intent/tweet");
  expect(creatorProfileJsonLd(person, "en").mainEntity.identifier.value).toBe(person.x_user_id);
  expect(localProfile(person, "zh")).toBe(person);
  expect(editorial("constructor", "en")).toBe("constructor");
});

it("translates the existing English edition without altering profile sources, names or links", () => {
  const people = publicCreators(readDataset().creators, "en");
  for (const person of people) {
    const translated = localProfile(person, "en");
    expect(translated.display_name).toBe(person.display_name);
    expect(translated.verified_works.map(w => w.url)).toEqual(person.verified_works.map(w => w.url));
    expect(translated.followers_snapshot).toEqual(person.followers_snapshot);
    expect(translated.x_user_id).toBe(person.x_user_id);
  }
  expect(i18n("en").label("独立开发者")).toBe("Indie developer");
  expect(i18n("zh").label("独立开发者")).toBe("独立开发者");
});

it("keeps canonical paths and noindex across locales", () => {
  expect(websiteJsonLd("en").inLanguage).toBe("en");
  expect(websiteJsonLd("zh").inLanguage).toBe("zh-CN");
  expect(indexableMetadata({ path: "/" }, "en").openGraph).toMatchObject({ locale: "en_US", url: "/" });
  expect(privateMetadata("Questions", "My Q&A", "en").robots).toEqual({ index: false });
});

it("keeps quoted bios intact when translating a directory introduction", () => {
  const original = "AI / 开发方向的中文 X 创作者（工具分享）。本人 X 简介要点：「我的原文」";
  expect(editorial(original, "en")).toBe("Posts in Chinese about AI and development (Tools). X bio excerpt “我的原文”");
  expect(editorial(original, "zh")).toBe(original);
});
