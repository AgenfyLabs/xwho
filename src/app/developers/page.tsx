import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { indexableMetadata, siteOrigin } from "@/lib/seo";
import { questionLimit } from "@/lib/question";
import { verticals } from "@/lib/schema";

export const metadata = indexableMetadata({
  title: "MCP 接入", path: "/developers",
  description: "用只读工具搜索中英文 X 创作者，核对匹配依据与原作，再由用户决定是否在 X 上公开提问。",
});

const endpoint = siteOrigin + "/api/mcp";
const example = { question: "用 Python 怎么开发 MCP 服务？", lang: "all", limit: 3 };
const clients = [
  ["Claude Code", "claude mcp add --transport http xwho " + endpoint, "https://code.claude.com/docs/en/mcp"],
  ["Cursor", JSON.stringify({ mcpServers: { xwho: { url: endpoint } } }, null, 2), "https://cursor.com/docs/context/mcp"],
  ["OpenAI Responses API", JSON.stringify({ type: "mcp", server_label: "xwho", server_url: endpoint, allowed_tools: ["xwho_search_experts"] }, null, 2), "https://developers.openai.com/api/docs/guides/tools-connectors-mcp/"],
  ["Grok · xAI SDK", `mcp(server_url="${endpoint}", server_label="xwho")`, "https://docs.x.ai/developers/tools/remote-mcp"],
];

export default function Developers() {
  return <article className="page-body developer-guide">
    <header className="page-intro">
      <h1>用 MCP 找到该问的人</h1>
      <p>让 Agent 搜索中英文公开名片，返回创作者、匹配依据和原作链接。只读，无需密钥。</p>
      <pre><code>{endpoint}</code></pre>
      <p className="meta">Streamable HTTP · POST · 只提供 xwho_search_experts</p>
    </header>
    <section className="chapter">
      <h2>连接客户端</h2>
      <p>在支持远程 MCP 的客户端中添加上面的地址，选择 Streamable HTTP 和无鉴权。也可以按客户端查看配置。</p>
      {clients.map(([client, snippet, docs]) => <details key={client}>
        <summary>{client}</summary>
        <pre><code>{snippet}</code></pre>
        <a className="text-link" href={docs} target="_blank" rel="noopener noreferrer">官方文档 <ArrowUpRight size={14} aria-hidden="true" /></a>
      </details>)}
    </section>
    <section className="chapter">
      <h2>试一次搜索</h2>
      <p>调用 <code>xwho_search_experts</code>，在工具参数里填写一个可以公开的问题，最多 {questionLimit} 个字符。请先移除私人信息。</p>
      <pre><code>{JSON.stringify(example, null, 2)}</code></pre>
      <p><code>lang</code> 按创作者的内容语言筛选，默认 all，可选 zh 或 en。<code>limit</code> 取 1 到 5，默认 5。</p>
      <p><code>vertical</code> 可省略，支持 {verticals.join("、")}。</p>
      <Link className="text-link" href="/?lang=all">在网站上找人 →</Link>
    </section>
    <section className="chapter">
      <h2>如何判断推荐是否可靠</h2>
      <p><code>coverage</code> 描述公开资料对问题的覆盖程度，<code>coverage_reason</code> 给出依据。</p>
      <dl>
        <dt>sufficient</dt><dd>有相关原作。打开核对后，引用原文并标注 @handle。</dd>
        <dt>partial</dt><dd>只覆盖部分问题。说明还缺哪些经验，避免替创作者下结论。</dd>
        <dt>insufficient</dt><dd>没有足够依据。请补充条件或调整筛选。</dd>
      </dl>
      <p><code>x_draft_url</code> 含问题原文和收件人的 @账号。请让用户自行点击、编辑和确认公开发布。系统不代发、不派单、不扣费，也不保证回复。</p>
      <p>金融与合规话题仅供交流，重要决定请核对原始文件和专业意见。</p>
      <a className="text-link" href="https://github.com/AgenfyLabs/xwho/blob/main/skills/xwho-ask-human/SKILL.md">查看中英文 Agent 使用说明 ↗</a>
    </section>
  </article>;
}
