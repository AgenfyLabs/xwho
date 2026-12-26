import { publicCreators } from "@/lib/data";
import type { Creator } from "@/lib/schema";
import type { Product, WishEntry } from "./wishes";

// Keep the associations on the server. Handles and public visibility come from the directory.
const codex = "1953337039510003712";
const studio = "284333988";
const products: (Product & { ownerId: string })[] = [
  { name: "Codex", icon: "codex", category: "编程工具", ownerId: codex,
    topics: "代码修改、任务执行、用量限制", aliases: "OpenAI Thibault Sottiaux" },
  { name: "Claude Code", icon: "claude", category: "编程工具", ownerId: "159337660",
    topics: "终端操作、工具权限、代码审查", aliases: "Anthropic 克劳德" },
  { name: "Gemini App", icon: "gemini", category: "AI 助手", ownerId: "206546319",
    topics: "移动端体验、语音对话、每日简报", aliases: "Google 谷歌 Gemini 双子座 Gemini Live" },
  { name: "ChatGPT", icon: "openai", category: "AI 助手", ownerId: codex,
    topics: "对话体验、文件处理、记忆功能", aliases: "OpenAI Thibault Sottiaux" },
  { name: "Google AI Studio", icon: "aistudio", category: "编程工具", ownerId: studio,
    topics: "提示词调试、原型搭建、应用预览", aliases: "谷歌 AI 工作室 Gemini Build" },
  { name: "Antigravity", icon: "antigravity", category: "编程工具", ownerId: "1086145626633494528",
    topics: "编辑器、远程智能体、多模型协作", aliases: "Google 谷歌 DeepMind 反重力" },
  { name: "MiniMax Code", icon: "minimax", category: "编程工具", ownerId: "1902919415928328192",
    topics: "编程智能体、交互界面、插件", aliases: "稀宇科技 Living UI" },
  { name: "GLM", icon: "zhipu", category: "模型与 API", ownerId: "1896810733423493120",
    topics: "智谱模型、推理强度、接口调用", aliases: "智谱 GLM 智谱清言 Zhipu Z.ai API" },
  { name: "StepFun", icon: "stepfun", category: "模型与 API", ownerId: "1730196507758886912",
    topics: "阶跃星辰、模型接入、用量管理", aliases: "阶跃星辰 StepFun Step 5 Step Plan API" },
  { name: "Mistral Vibe", icon: "mistral", category: "编程工具", ownerId: "72390247",
    topics: "命令行编程、模型切换、开发体验", aliases: "Mistral AI CLI" },
  { name: "Gemini API", icon: "gemini", category: "模型与 API", ownerId: studio,
    topics: "模型调用、接口兼容、实时语音", aliases: "Google 谷歌 Gemini Live SDK" },
  { name: "Grok", icon: "grok", category: "AI 助手", ownerId: "44196397",
    topics: "对话体验、搜索、复杂任务处理", aliases: "xAI 马斯克 埃隆" },
];

export function wishlistEntries(creators: Creator[]): WishEntry[] {
  const byId = new Map(publicCreators(creators).map(person => [person.x_user_id, person]));
  return products.flatMap(({ ownerId, ...product }) => {
    const person = byId.get(ownerId);
    return person ? [{ ...product, handle: person.handle, displayName: person.display_name }] : [];
  });
}
