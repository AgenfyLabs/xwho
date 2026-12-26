import { questionText, xComposer } from "@/lib/question";

export const categories = ["全部", "编程工具", "AI 助手", "模型与 API"] as const;
export type Category = (typeof categories)[number];

export type Product = {
  name: string;
  icon: string;
  category: Exclude<Category, "全部">;
  topics: string;
  aliases: string;
};
export type WishEntry = Product & { handle: string; displayName: string };

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s@._-]/g, "");
}

export function filterWishes(entries: WishEntry[], query: string, category: Category) {
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  return entries.filter(entry => {
    if (category !== "全部" && category !== entry.category) return false;
    const fields = [entry.name, entry.aliases, entry.topics, entry.displayName, entry.handle].map(normalize);
    return terms.every(term => fields.some(field => field.includes(term)));
  });
}

export function wishIntent(entry: WishEntry, language: "zh" | "en") {
  const intro = language === "zh"
    ? `我想给 ${entry.name} 提个建议，希望能`
    : `One thing I’d love to see in ${entry.name} is`;
  return xComposer(questionText(entry.handle, intro) + " ");
}
