import { publicCreators } from "@/lib/data";
import type { Creator } from "@/lib/schema";
import type { Product, WishEntry } from "./wishes";

// Keep the associations on the server. Handles and public visibility come from the directory.
const codex = "1953337039510003712";
const studio = "284333988";
const langChain = "2728439146";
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
    topics: "命令行编程、模型切换、开发体验", aliases: "Mistral AI CLI", formerName: "Le Chat" },
  { name: "Gemini API", icon: "gemini", category: "模型与 API", ownerId: studio,
    topics: "模型调用、接口兼容、实时语音", aliases: "Google 谷歌 Gemini Live SDK" },
  { name: "Grok", icon: "grok", category: "AI 助手", ownerId: "44196397",
    topics: "对话体验、搜索、复杂任务处理", aliases: "xAI 马斯克 埃隆" },
  { name: "OpenClaw", icon: "openclaw", category: "AI 助手", ownerId: "25401953",
    topics: "聊天应用接入、本地运行、技能", aliases: "Clawdbot Moltbot 龙虾 小龙虾" },
  { name: "Dify", icon: "dify", category: "编程工具", ownerId: "14046502",
    topics: "工作流编排、知识库、插件市场", aliases: "Dify Cloud 社区版" },
  { name: "LobeHub", icon: "lobehub", category: "AI 助手", ownerId: "811160412901117952",
    topics: "智能体协作、记忆管理、桌面端", aliases: "LobeChat Lobe Chat" },
  { name: "Perplexity", icon: "perplexity", category: "AI 助手", ownerId: "759894532649545732",
    topics: "搜索结果、来源引用、多智能体任务", aliases: "Perplexity Computer AI 搜索" },
  { name: "Replit", icon: "replit", category: "编程工具", ownerId: "166138615",
    topics: "浏览器编程、智能体任务、应用部署", aliases: "Replit Agent 在线编程" },
  { name: "T3 Code", icon: "t3code", category: "编程工具", ownerId: "786375418685165568",
    topics: "并行编程、会话切换、代码差异", aliases: "T3Code" },
  { name: "LangChain", icon: "langchain", category: "编程工具", ownerId: langChain,
    topics: "智能体开发、工具调用、模型集成", aliases: "LangGraph Python JavaScript" },
  { name: "LangSmith", icon: "langsmith", category: "编程工具", ownerId: langChain,
    topics: "运行追踪、评测、沙箱文件", aliases: "LangSmith Sandboxes" },
  { name: "Unsloth", icon: "unsloth", category: "模型与 API", ownerId: "717359704226172928",
    topics: "模型微调、显存占用、模型导出", aliases: "GGUF 微调" },
  { name: "llama.cpp", icon: "llamacpp", category: "模型与 API", ownerId: "3300401027",
    topics: "本地推理、量化、硬件兼容", aliases: "GGML GGUF llamacpp" },
  { name: "LlamaIndex", icon: "llamaindex", category: "模型与 API", ownerId: "369777416",
    topics: "文档解析、表格提取、检索", aliases: "LlamaParse OCR PDF RAG" },
  { name: "LocalAI", icon: "localai", category: "模型与 API", ownerId: "4823778449",
    topics: "本地部署、语音处理、接口兼容", aliases: "Local AI 自托管" },
  { name: "Open Notebook", icon: "opennotebook", category: "AI 助手", ownerId: "7016592",
    topics: "资料整理、模型选择、自托管", aliases: "OpenNotebook 研究笔记" },
  { name: "AnythingLLM", icon: "anythingllm", category: "AI 助手", ownerId: "1064372126227066880",
    topics: "桌面应用、文档对话、本地模型", aliases: "Mintplex Labs 本地知识库" },
  { name: "MagicPath", icon: "magicpath", category: "AI 助手", ownerId: "73105934",
    topics: "交互设计、原型、设计评估", aliases: "Juice 设计工具" },
  { name: "FASHN AI", icon: "fashn", category: "模型与 API", ownerId: "1284436941803606016",
    topics: "虚拟试衣、服装图像、节点集成", aliases: "FASHN ComfyUI VTON 时尚" },
  { name: "You.com", icon: "youcom", category: "模型与 API", ownerId: "1442906958",
    topics: "网页搜索、内容提取、研究接口", aliases: "You.com Search API" },
  { name: "Pi", icon: "pi", category: "编程工具", ownerId: "189876762",
    topics: "终端编程、工具扩展、上下文管理", aliases: "pi-coding-agent Earendil" },
  { name: "Instructor", icon: "instructor", category: "编程工具", ownerId: "17203692",
    topics: "结构化输出、字段校验、失败重试", aliases: "Pydantic Python" },
  { name: "Claude", icon: "claude", category: "AI 助手", ownerId: "874126509245476864",
    topics: "长文分析、文件问答、交互式内容", aliases: "Anthropic 克劳德 Artifacts" },
  { name: "Cohere Command", icon: "cohere", category: "模型与 API", ownerId: "610552974",
    topics: "多语言生成、检索、来源引用", aliases: "Cohere Command A RAG" },
  { name: "Transformers", icon: "huggingface", category: "编程工具", ownerId: "246939962",
    topics: "加载模型、分词器、模型微调", aliases: "Hugging Face Transformers HF" },
  { name: "RubyLLM", icon: "rubyllm", category: "编程工具", ownerId: "85328138",
    topics: "Rails 集成、工具调用、智能体评测", aliases: "Ruby LLM Ruby on Rails" },
];

export function wishlistEntries(creators: Creator[]): WishEntry[] {
  const byId = new Map(publicCreators(creators).map(person => [person.x_user_id, person]));
  return products.flatMap(({ ownerId, ...product }) => {
    const person = byId.get(ownerId);
    return person ? [{ ...product, handle: person.handle, displayName: person.display_name }] : [];
  });
}
