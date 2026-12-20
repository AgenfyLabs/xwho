import { readFileSync } from "node:fs";
import { card, matchingCreators, type DirectoryQuery } from "./data";
import { dimension, embed, indexPath, isEvidence, profileSummary } from "./embeddings";
import { roleNames, verticalNames, type Creator } from "./schema";

const segmenter = new Intl.Segmenter("zh-CN", { granularity: "word" });
const stop = new Set("什么 如何 怎么 怎样 为什么 哪位 谁能 哪些 哪里 有没有 有没有人 请问 想问 想要 请教 希望 建议 适合 了解 推荐 回答 问题 我们 自己 我想 可以 能够 这个 那个 一个 一些 这样 现在 比较 更好 需要 帮忙 怎么办 给出 哪个 经验 相关 做的 做到 有人 最好 擅长 是否 请帮 实现 开始 解决 具体 提高 提升 经常 第一 一批 方面 过程 比如 中的 发挥 进行 有效 觉得 还有 一下 对于 建立 很多 基于 中文 创作者 用户 方向 简介 公开 我的 你的 大家 你们 他的 东西 一点 事情 应该 遇到 提到 有没有人 什么样 你能 真的 看看 各位 现在 一款 随机 近来 一种 我家 一名 怎么样 之间 觉得 求助 谁会 方案 注意 找到 做过 有什么 the what how why who which where whose does do did to of for an as has have had will can should could may would shall be is am are was were been there any need about know like me you your we my it this that some when or in on by from with into and at if use using building build built get getting help want find best work working please tell looking advice".split(" "));

// Expand the question, never the person's credentials. Every displayed term must occur in the profile.
type Concept = [RegExp, string[]];
const license = /牌照|发牌|發牌|持牌|licen[cs](?:e[sd]?|ing)\b/i;
const stablecoin = /稳定币|穩定幣|\bstable[ -]?coins?\b/i;
const hongKong = /香港|金管局|\b(?:hk|hkma|hong\s*kong)\b/i;
const evaluation = /评测|評測|评估|测评|\b(?:evals?|evaluat\w*|llm.as.judge)\b/i;
// A jurisdiction, licence, or named tool cannot be inferred from a broad sector.
const requiredConcepts: Concept[] = [
  [license, ["牌照", "发牌", "發牌", "持牌", "licence", "license", "licensing"]],
  [hongKong, ["香港", "Hong Kong", "HKMA", "金管局", "HK"]],
  [/支付|\bpayments?\b/i, ["支付", "Payments", "Payment"]],
  [stablecoin, ["稳定币", "穩定幣", "stablecoin", "stable coin", "stable-coin"]],
  [/\bfastmcp\b/i, ["FastMCP"]],
  [/\bmcp\b|model context protocol|模型上下文协议/i, ["MCP", "FastMCP", "Model Context Protocol", "模型上下文协议"]],
  [/\bdspy\b/i, ["DSPy"]],
  [/claude\s*code/i, ["Claude Code", "ClaudeCode"]],
  [/\b(?:llms?|large language models?)\b|大模型|语言模型/i, ["LLM", "LLMs", "大模型", "语言模型", "language model"]],
  [evaluation, ["评测", "评估", "测评", "Evals", "Evaluation", "Evaluate", "Evaluating", "LLM-as-Judge"]],
  [/上下文|\bcontext\b/i, ["上下文", "Context"]],
];
const concepts: Concept[] = [
  [/生成式引擎|生成式搜索|ai\s*搜索|\bgeo\b|(?:chatgpt|大模型|ai).{0,15}(?:收录|引用|提到|曝光|推荐品牌|推荐我|可见度)/i, ["GEO", "AI Search", "生成式引擎优化"]],
  [/独立开发|独立做产品|独立程序员|一个人.{0,5}(?:做|开发).{0,3}(?:应用|产品)/, ["独立开发"]],
  [/出海|海外(?:市场|用户|推广|获客|增长)|国际化|国外(?:市场|用户)/, ["出海", "海外市场"]],
  [/智能体|\bagents?\b/i, ["智能体", "AI Agent", "Agent"]],
  [/比特币|\bbtc\b/i, ["比特币", "BTC"]],
  [/储备金|储备证明/, ["储备金", "储备证明"]],
  [/链上安全|区块链安全|钱包安全|钱包.{0,10}(?:被盗|防盗)|web3\s*安全/i, ["Web3 安全", "链上安全", "钱包安全", "区块链安全"]],
  [/可视化|可视图表/, ["可视化"]],
  [/开源|open source/i, ["开源", "open source"]],
  [/量化|回测/, ["量化", "回测"]],
  [/被盗|防盗/, ["被盗", "攻击溯源", "防盗"]],
  [/工作流|workflow/i, ["工作流", "Workflow"]],
  [/获客|找客户|找.{0,5}用户|拉新/, ["获客", "冷启动", "用户增长", "出海增长"]],
  [/小程序/, ["小程序"]],
  [/微信支付/, ["微信支付"]],
  [/播客|podcast/i, ["播客", "podcast"]],
  [/提示词|提示語|\bprompts?\b/i, ["提示词", "Prompt"]],
  [/桌面应用|desktop app/i, ["桌面应用", "桌面", "Desktop"]],
  [/翻译|译成|翻成中文|translate|translation/i, ["翻译", "Translation", "Translate"]],
];

const normalize = (text: string) => text.normalize("NFKC").toLowerCase();
function termsFor(question: string) {
  const matches = (rules: Concept[]) => rules.filter(([pattern]) => pattern.test(question)).map(([, values]) => values);
  const required = matches(requiredConcepts);
  const groups = [...required, ...matches(concepts)];
  const words = new Set(Array.from(segmenter.segment(normalize(question)))
    .filter(part => part.isWordLike && part.segment.length >= 2 && !stop.has(part.segment))
    .map(part => part.segment));
  for (const word of words) {
    if (!groups.some(group => group.some(term => normalize(term).includes(word)))) groups.push([word]);
  }
  return { groups: groups.slice(0, 24), required: required.length };
}

let index: Map<string, Float32Array> | undefined;
function vectors() {
  if (index) return index;
  const rows: Record<string, string> = JSON.parse(readFileSync(indexPath, "utf8"));
  const next = new Map<string, Float32Array>();
  for (const [id, base64] of Object.entries(rows)) {
    const row = new Float32Array(Uint8Array.from(Buffer.from(base64, "base64")).buffer);
    if (row.length !== dimension) throw new Error("语义索引与模型维度不一致");
    next.set(id, row);
  }
  return index = next;
}

function findTerm(text: string, aliases: string[]) {
  const value = normalize(text);
  for (const term of aliases) {
    const needle = normalize(term);
    for (let start = value.indexOf(needle); start >= 0; start = value.indexOf(needle, start + 1)) {
      // Skip embedded abbreviations (e.g. "AI" in "email") and keep looking for later occurrences.
      if (/^[a-z]+$/.test(needle)) {
        if (/[a-z]/.test(value[start - 1] ?? "")) continue;
        const tail = value.slice(start + needle.length);
        if (/^[a-z]/.test(tail) && !/^s(?:[^a-z]|$)/.test(tail)) continue;
      }
      const excerpt = text.slice(start, start + term.length);
      if (normalize(excerpt) === needle) return excerpt;
    }
  }
}

function worksText(work: Creator["verified_works"][number]) {
  return isEvidence(work) ? [work.title, work.description].join(" ") : "";
}

function evidence(c: Creator, groups: string[][]) {
  const tags = [verticalNames[c.vertical], ...c.sub_tags, ...c.role_tags.map(t => roleNames[t])].join(" ");
  const works = c.verified_works.map(w => isEvidence(w) ? w.title : "");
  const bio = profileSummary(c);
  const matches = groups.map(aliases => {
    const tag = findTerm(tags, aliases);
    const work = works.findIndex(w => findTerm(w, aliases));
    const summary = findTerm(bio, aliases);
    const description = c.verified_works.findIndex(w => isEvidence(w) && findTerm(w.description, aliases));
    const term = tag || (work >= 0 && findTerm(works[work], aliases)) || summary
      || (description >= 0 && findTerm(c.verified_works[description].description, aliases));
    return { term, tag, title: work >= 0, summary, work: work >= 0 ? work : description };
  });
  return { c, matches };
}

export async function recommend(creators: Creator[], question: string, filters: DirectoryQuery = {}, profiles = vectors()) {
  const { groups, required } = termsFor(question);
  const eligible = matchingCreators(creators, { ...filters, q: undefined });
  if (!groups.length || !eligible.length) return [];
  const candidates = eligible.map(c => evidence(c, groups))
    .filter(row => row.matches.slice(0, required).every(m => m.term));
  if (!candidates.length) return [];
  const expansions = groups.filter(group => group.length > 1 && !normalize(question).includes(normalize(group[0])));
  const vector = await embed([question, ...expansions.map(group => group[0])].join(" "), "question");
  const weights = groups.map((_, i) => {
    const count = candidates.filter(row => row.matches[i].term).length;
    return count ? Math.min(5, 1 + Math.log((eligible.length + 1) / (count + 1))) : 0;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const scored = candidates.flatMap(({ c, matches }) => {
    const profile = profiles.get(c.x_user_id);
    if (!profile) return [];
    const similarity = profile.reduce((sum, x, i) => sum + x * vector[i], 0);
    let overlap = 0;
    matches.forEach(({ term, tag, title, summary }, i) => {
      if (!term) return;
      overlap += weights[i] * (title ? 1 : tag ? .95 : summary ? .8 : .36);
    });
    const terms = matches.flatMap(m => m.term ? [m.term] : []).slice(0, 4);
    const anchored = required > 0 || matches.some(m => m.title || m.tag || m.work >= 0 && m.summary);
    if (!overlap || (!anchored && terms.length < 2 && similarity < .46)) return [];
    if (groups.length >= 3 && terms.length === 1 && !anchored && total > overlap * 2) return [];
    // Check each work independently. Never stitch a location from a bio to an unrelated article.
    const best = c.verified_works.flatMap(work => {
      const text = worksText(work);
      if (!text) return [];
      const hits = groups.map(group => findTerm(text, group));
      if (!hits.slice(0, required).every(Boolean)) return [];
      const words = hits.filter((hit): hit is string => !!hit);
      const matched = words.length;
      if (!matched || (!required && matched === 1 && groups.length > 2 && !findTerm(work.title, words))) return [];
      return [{ work, matched, weight: hits.reduce((sum, hit, i) => sum + (hit ? weights[i] : 0), 0) }];
    }).sort((a, b) => b.weight - a.weight)[0];
    const coverage = overlap / Math.max(total, 1);
    if (similarity < .30 && !anchored) return [];
    const score = similarity * .56 + coverage * .44 + (best ? .08 : 0)
      + (c.verification_tier === "deep-verified" ? .025 : 0);
    const reason = (best ? "作品与档案涉及 " : "公开档案涉及 ") + terms.join("、");
    const item = card({ ...c, verified_works: best ? [best.work] : [] });
    const direct = !!best && best.matched * 2 >= groups.length && !license.test(question);
    return [{ item, reason, relatedWork: !!best, direct, score }];
  });
  scored.sort((a, b) => b.score - a.score || a.item.handle.localeCompare(b.item.handle));
  const threshold = Math.max(.38, (scored[0]?.score ?? 0) - .16);
  return scored.filter(row => row.score >= threshold).slice(0, 5)
    .map(({ item, reason, relatedWork, direct }) => ({ ...item, reason, relatedWork, direct }));
}

export type Recommendation = Awaited<ReturnType<typeof recommend>>[number];
export type Coverage = "sufficient" | "partial" | "insufficient";

export async function searchByQuestion(creators: Creator[], question: string, filters: DirectoryQuery,
  limit = 5, profiles?: Map<string, Float32Array>) {
  const items = (await recommend(creators, question, filters, profiles)).slice(0, limit);
  const coverage: Coverage = !items.length ? "insufficient" : items.some(item => item.direct) ? "sufficient" : "partial";
  const coverage_reason = coverage === "sufficient" ? "有直接相关的公开作品，可查看原文核对具体做法。"
    : coverage === "partial" ? "公开资料仅部分相关，尚无足够作品覆盖整个问题。"
    : license.test(question) ? "当前范围没有同时符合所问条件的牌照相关资料，无法据此推荐申请经验人选。"
    : "当前范围内没有找到能用公开资料佐证的人选。";
  return { coverage, coverage_reason, items };
}
