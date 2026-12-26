import { i18n, type Locale } from "./i18n/shared";
import type { Metadata } from "next";
import { roleNames, verticalNames, type Creator } from "./schema";

export const siteOrigin = "https://xwho.org";
export const siteTitle = "XWho · 中文 X 创作者搜索";
export const siteDescription = "按赛道查找中文 X 创作者的可核验作品，阅读附原始出处的每日动态。";
export const eventsTitle = "中推今日大事件";
export const eventsDescription = "按北京时间（UTC+8）逐日查阅中文 X 创作者的可核验动态，并核对每条记录的原始出处。";
export const dashboardTitle = "我的名片";
export const dashboardDescription = "使用 X 账号登录，认领或申请你的 XWho 名片。";
export function siteCopy(locale: Locale) {
  return locale === "en"
    ? { title: "XWho · Find creators on X", description: "Find people on X by question, topic or work. Check original sources and ask creators about their experience.", og: "en_US", lang: "en" }
    : { title: siteTitle, description: siteDescription, og: "zh_CN", lang: "zh-CN" };
}

export function collectionCopy(title: string, description: string, path: string, locale: Locale) {
  if (locale === "zh") return { title, description };
  const { label } = i18n(locale);
  if (path === "/events") return { title: label(eventsTitle), description: "Follow daily highlights from Chinese-language X creators and check original sources. Dates use UTC+8." };
  if (path === "/tracks") return { title: label(title), description: "Browse public profiles of Chinese-language creators on X across six categories." };
  if (path === "/rankings") return { title: label(title), description: "Explore Chinese-language creators by category, role and topic, ordered by recorded follower count." };
  if (/^\/(tracks|rankings)\//.test(path)) {
    const name = label(title.replace(/ · 第 (\d+) 页$/, ""));
    const page = title.match(/ · 第 (\d+) 页$/)?.[1];
    const heading = name + " · Chinese X" + (page ? " · Page " + page : "");
    return { title: heading, description: heading + ". Browse public profiles, selected work and recorded follower counts (UTC+8)." };
  }
  return { title, description };
}

const descriptionLimit = 160;

type IndexablePage = {
  title?: string;
  description?: string;
  path: string;
  type?: "website" | "profile";
  username?: string;
};

function categoryLabel(creator: Pick<Creator, "vertical" | "role_tags">, separator: string, locale: Locale) {
  const { label, en } = i18n(locale);
  const track = label(verticalNames[creator.vertical]);
  const roles = creator.role_tags.map(role => label(roleNames[role]));
  return roles.length ? `${track}${separator}${roles.join(en ? ", " : "、")}` : track;
}

export function clipText(text: string, max = descriptionLimit) {
  const chars = Array.from(text);
  if (chars.length <= max) return chars.join("");
  return `${chars.slice(0, max - 1).join("")}…`;
}

export function creatorTitle(creator: Pick<Creator, "display_name" | "handle" | "vertical" | "role_tags">, locale: Locale = "zh") {
  if (locale === "en") return `${creator.display_name} (@${creator.handle}) · ${categoryLabel(creator, " · ", locale)}`;
  return `${creator.display_name}（@${creator.handle}）· ${categoryLabel(creator, " · ", locale)}`;
}

export function creatorDescription(creator: Pick<Creator, "display_name" | "handle" | "vertical" | "role_tags" | "summary">, locale: Locale = "zh") {
  const summary = creator.summary.replace(/\s+/g, " ").trim();
  if (locale === "en") return clipText(creatorTitle(creator, locale) + ". " + summary);
  return clipText(`${creator.display_name}（@${creator.handle}），${categoryLabel(creator, "，", locale)}。${summary}`);
}

export function creatorPath(creator: Pick<Creator, "handle">) {
  return `/creator/${creator.handle}`;
}

function socialGraph(page: IndexablePage, description: string, locale: Locale): Metadata["openGraph"] {
  const shared = {
    locale: siteCopy(locale).og,
    siteName: "XWho",
    description,
    url: page.path,
    title: page.title ?? { absolute: siteCopy(locale).title },
  };
  if (page.type === "profile") return { ...shared, type: "profile", username: page.username };
  return { ...shared, type: "website" };
}

export function indexableMetadata(page: IndexablePage, locale: Locale = "zh"): Metadata {
  const fallback = siteCopy(locale).description;
  if (page.title) page = { ...page, ...collectionCopy(page.title, page.description ?? fallback, page.path, locale) };
  const description = page.description ?? fallback;
  return {
    ...(page.title ? { title: page.title } : {}),
    description,
    alternates: { canonical: page.path },
    openGraph: socialGraph(page, description, locale),
    twitter: { card: "summary", description, title: page.title ?? { absolute: siteCopy(locale).title } },
  };
}

export function privateMetadata(title: string, description: string, locale: Locale = "zh"): Metadata {
  if (locale === "en" && title === dashboardTitle) {
    title = "My profile";
    description = "Sign in with X to claim or apply for an XWho profile.";
  }
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { type: "website", locale: siteCopy(locale).og, siteName: "XWho", title, description },
    twitter: { card: "summary", title, description },
  };
}

const websiteRef = { "@type": "WebSite", name: siteTitle, url: siteOrigin };

export function websiteJsonLd(locale: Locale = "zh") {
  return {
    "@context": "https://schema.org",
    ...websiteRef,
    name: siteCopy(locale).title,
    description: siteCopy(locale).description,
    inLanguage: siteCopy(locale).lang,
  };
}

export function eventsJsonLd(locale: Locale = "zh") {
  const { title, description } = collectionCopy(eventsTitle, eventsDescription, "/events", locale);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    url: `${siteOrigin}/events`,
    description,
    inLanguage: siteCopy(locale).lang,
    isPartOf: { ...websiteRef, name: siteCopy(locale).title },
  };
}

export function creatorProfileJsonLd(creator: Creator, locale: Locale = "zh") {
  const url = `${siteOrigin}${creatorPath(creator)}`;
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: creatorTitle(creator, locale),
    url,
    description: creatorDescription(creator, locale),
    inLanguage: siteCopy(locale).lang,
    isPartOf: { ...websiteRef, name: siteCopy(locale).title },
    mainEntity: {
      "@type": "Person",
      name: creator.display_name,
      alternateName: `@${creator.handle}`,
      identifier: { "@type": "PropertyValue", propertyID: "x_user_id", value: creator.x_user_id },
      description: creator.summary.replace(/\s+/g, " ").trim(),
      url,
      sameAs: [`https://x.com/${creator.handle}`],
      ...(creator.sub_tags.length ? { knowsAbout: creator.sub_tags } : {}),
    },
  };
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
