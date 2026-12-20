export const questionLimit = 240;

export function questionText(handle: string, question: string) {
  return `@${handle} ${question.trim()}`;
}

export function xComposer(text: string) {
  const url = new URL("https://x.com/intent/tweet");
  url.searchParams.set("text", text);
  return url.toString();
}

export const examples = [
  { key: "translation", question: "怎么把英文论文翻译成中文？" },
  { key: "desktop", question: "如何把网页打包成桌面应用？" },
  { key: "geo", question: "怎样让 ChatGPT 推荐我的品牌？" },
];

export const englishExamples = [
  { key: "mcp", question: "用 Python 怎么开发 MCP 服务？" },
  { key: "evals", question: "如何做 LLM 评测？" },
  { key: "context", question: "How do I manage agent context?" },
];

export function isQuestion(input: string) {
  const text = input.trim();
  if (!text || /^@[a-z0-9_]{1,15}$/i.test(text) || /^(?:https?:\/\/|(?:www\.|mobile\.)?(?:x|twitter)\.com\/)\S+$/i.test(text)) return false;
  return /[？?]|怎么|如何|为什么|能否|怎样|哪些|谁|哪位|哪家|哪种|请教|请问|有没有|求教|想做|想找|想学|想了解|该不该|哪儿|想要|想问|我想|我要|哪里|怎么做|求推荐|找人|帮我|求助|建议|怎么办|可不可以|是否|吗$|^(who|how|where|can|what|why)\b/i.test(text)
    || (text.match(/\p{Script=Han}/gu)?.length ?? 0) >= 9;
}
