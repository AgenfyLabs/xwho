import { roles, verticals } from "./schema";

export const defaults = { lang: "zh", q: "", vertical: "", role: "", cooperation: "", accepting: false, open: false, deep: false, claimedFirst: false, sort: "tier", page: 1 };
export type Filters = typeof defaults;

export function xHandleFromLink(input: string) {
  const match = input.trim().match(/^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})(?:\/status\/\d+)?\/?(?:[?#].*)?$/i);
  if (!match || /^(i|home|intent|search|explore|notifications|messages|settings|compose|login|signup|share)$/i.test(match[1])) return null;
  return match[1];
}

export function queryFor(filters: Filters, explicitLanguage = false) {
  const query = new URLSearchParams();
  const handle = xHandleFromLink(filters.q);
  for (const key of Object.keys(defaults) as (keyof Filters)[]) {
    const value = key === "q" && handle ? `https://x.com/${handle}` : filters[key];
    if (value !== defaults[key] || (explicitLanguage && key === "lang")) query.set(key, value === true ? "1" : String(value));
  }
  return query.toString();
}

export function readFilters(params: URLSearchParams, cooperationTags: string[], fallbackLanguage: "en" | "zh" = "zh"): Filters {
  const pick = (key: string, choices: readonly string[], fallback = "") =>
    choices.find(value => value === params.get(key)) ?? fallback;
  const page = Number(params.get("page"));
  return {
    lang: pick("lang", ["zh", "en", "all"], fallbackLanguage), q: params.get("q") ?? "", vertical: pick("vertical", verticals), role: pick("role", roles),
    cooperation: pick("cooperation", cooperationTags), claimedFirst: params.get("claimedFirst") === "1",
    accepting: params.get("accepting") === "1", open: params.get("open") === "1", deep: params.get("deep") === "1", sort: pick("sort", ["active", "followers"], "tier"),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}
