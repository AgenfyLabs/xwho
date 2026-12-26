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

export const englishTopics: Record<string, string> = {
  "代码修改、任务执行、用量限制": "Code edits, tasks, usage limits",
  "终端操作、工具权限、代码审查": "Terminal, permissions, code review",
  "移动端体验、语音对话、每日简报": "Mobile, voice chat, daily briefings",
  "对话体验、文件处理、记忆功能": "Chat, files, memory",
  "提示词调试、原型搭建、应用预览": "Prompts, prototypes, app previews",
  "编辑器、远程智能体、多模型协作": "Editor, remote agents, model coordination",
  "编程智能体、交互界面、插件": "Coding agents, interface, plugins",
  "智谱模型、推理强度、接口调用": "GLM models, reasoning effort, API calls",
  "阶跃星辰、模型接入、用量管理": "Model access, plans, usage tracking",
  "命令行编程、模型切换、开发体验": "CLI, switching models, developer experience",
  "模型调用、接口兼容、实时语音": "Compatibility, API calls, live audio",
  "对话体验、搜索、复杂任务处理": "Chat, search, complex tasks"
};

export const englishCategories: Record<Category, string> = {
  "全部": "All", "编程工具": "Coding", "AI 助手": "Assistants", "模型与 API": "Models & APIs",
};

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s@._-]/g, "");
}

export function filterWishes(entries: WishEntry[], query: string, category: Category) {
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  return entries.filter(entry => {
    if (category !== "全部" && category !== entry.category) return false;
    const fields = [entry.name, entry.aliases, entry.topics, englishTopics[entry.topics] ?? "", entry.displayName, entry.handle].map(normalize);
    return terms.every(term => fields.some(field => field.includes(term)));
  });
}

export function wishIntent(entry: WishEntry, language: "zh" | "en") {
  const intro = language === "zh"
    ? `我想给 ${entry.name} 提个建议，希望能`
    : `One thing I’d love to see in ${entry.name} is`;
  return xComposer(questionText(entry.handle, intro) + " ");
}
