import { messages } from "./messages";

export type Locale = "en" | "zh";
export const localeCookie = "xwho-ui";
export const parseLocale = (value?: string): Locale => value === "zh" ? "zh" : "en";

const terms: Record<string, string> = {
  "AI 开发者": "AI & Dev", "媒体人": "Media", "币圈": "Crypto", "财经投资": "Finance", "创业与观察": "Startups",
  "独立开发者": "Indie developer", "创始人": "Founder", "开源作者": "Open-source author", "前大厂": "Ex–Big Tech",
  "AI 高管": "AI executive", "大厂高管": "Tech executive", "投资人": "Investor", "媒体/编辑": "Journalist / editor",
  "研究员": "Researcher", "机构/品牌号": "Organization", "深度核验": "Work verified", "接口核验": "API checked",
  "产品发布": "Launch", "开源里程碑": "Open source", "长文复盘": "Writing", "办会演讲": "Talks",
  "重要节点": "Milestone", "其他": "Other", "首页": "Home", "按赛道浏览": "Chinese creators by category",
  "中文 X 排行榜": "Chinese X rankings", "总榜": "Overall", "身份": "Role", "主题": "Topic",
  "出海": "Global expansion", "美股": "US stocks", "中文 X 创作者排行": "All Chinese creators",
  "AI 领域 X 博主排行": "AI & development", "GEO 赛道 X 创作者排行": "Generative engine optimization",
  "媒体人 X 博主排行": "Media", "加密货币 KOL 排行": "Crypto", "财经投资 X 博主排行": "Finance & investing",
  "创业与观察 X 创作者排行": "Startups & commentary", "创始人 X 账号排行": "Founders", "独立开发者 X 排行": "Indie developers",
  "开源作者 X 排行": "Open-source authors", "投资人 X 账号排行": "Investors", "前大厂 X 创作者排行": "Former Big Tech employees",
  "出海方向 X 创作者排行": "Global expansion", "美股方向 X 创作者排行": "US stocks", "AI Agent 方向 X 创作者排行": "AI agents",
  "用 Python 怎么开发 MCP 服务？": "How do I build a Python MCP server?", "如何做 LLM 评测？": "How do I evaluate an LLM?",
  "怎么把英文论文翻译成中文？": "How can I translate a paper into Chinese?", "如何把网页打包成桌面应用？": "How do I turn a site into a desktop app?",
  "怎样让 ChatGPT 推荐我的品牌？": "How do I get my brand into ChatGPT?",
  "公开资料仅部分相关，尚无足够作品覆盖整个问题。": "These profiles cover part of your question. Check the sources for details.",
  "当前范围没有同时符合所问条件的牌照相关资料，无法据此推荐申请经验人选。": "No public evidence here confirms relevant licensing experience.",
  "当前范围内没有找到能用公开资料佐证的人选。": "We couldn’t verify a match in this selection.",
  "有直接相关的公开作品，可查看原文核对具体做法。": "See the original work for first-hand details.",
};

function translate(text: string): string {
  if (Object.hasOwn(terms, text)) return terms[text];
  if (Object.hasOwn(messages, text)) return messages[text as keyof typeof messages];
  if (text.startsWith("英文 · ")) return "English · " + translate(text.slice(5));
  return text.replace(/^第 (\d+) 页$/, "Page $1").replace(/ · 第 (\d+) 页$/, " · Page $1");
}

function createLocale(locale: Locale) {
  const en = locale === "en";
  const t = (text: keyof typeof messages) => en ? messages[text] : text;
  const label = (text: string): string => en ? translate(text) : text;
  return { locale, en, t, label };
}

const locales = { en: createLocale("en"), zh: createLocale("zh") };
export function i18n(locale: Locale) { return locales[locale]; }

export const englishBasis = "We use the latest recorded follower count (UTC+8), sorted from highest to lowest. Counts can change between snapshots. We do not track growth. Ties favor profiles with verified work, then alphabetical order by handle. Hidden profiles are excluded.";
