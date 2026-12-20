import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { indexableMetadata, siteOrigin } from "@/lib/seo";
import { questionLimit } from "@/lib/question";
import { verticals } from "@/lib/schema";

export const metadata = indexableMetadata({
  title: "MCP 接入", path: "/developers",
  description: "在 Claude 或 Grok 里找实战者，确认发送问题，再回到原对话查看真人回答。也可以只搜索公开名片。",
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
      <h1>在 AI 对话里问真人</h1>
      <p>让 Claude 或 Grok 找到做过这件事的人。你确认后，问题才会送进对方的 XWho 收件箱。稍后回到原对话查收回答。</p>
      <pre><code>{endpoint}/ask</code></pre>
      <p className="meta">Remote MCP · Streamable HTTP · OAuth · XWho 免费提问</p>
    </header>
    <section className="chapter">
      <h2>连接 XWho</h2>
      <p><b>Claude</b>　在连接器页面添加自定义连接器，粘贴上方地址。选择 OAuth 和 Automatic registration (DCR)，添加后点击 Connect。<a className="text-link" href="https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp">查看 Claude 说明 ↗</a></p>
      <p><b>Grok</b>　在 <a className="text-link" href="https://grok.com/connectors">Connectors ↗</a> 选择 New Connector → Custom，粘贴上方地址，按提示完成 OAuth 授权。<a className="text-link" href="https://docs.grok.com/grok/connectors">查看 Grok 说明 ↗</a></p>
      <details>
        <summary>Grok 要求手动填写 Client ID？</summary>
        <p>使用公开客户端 ID <code>xwho-grok</code>，Client Secret 留空。认证方式选 <code>none</code>，保留 PKCE S256。若没有自动填充，可按下列地址填写。</p>
        <pre><code>{["Authorize    " + siteOrigin + "/oauth/authorize", "Token        " + siteOrigin + "/oauth/token", "Scopes       questions:prepare answers:read"].join("\n")}</code></pre>
      </details>
      <p>用 X 账号登录 XWho，核对客户端和回调域名后再允许连接。无需在聊天里填写密钥。客户端是否提供自定义连接器取决于账号和工作区设置。</p>
    </section>
    <section className="chapter">
      <h2>从找人到收到回答</h2>
      <p>可以先在对话里这样问。</p>
      <pre>用 XWho 帮我找一位做过 Python MCP 服务的人。我想问，怎样验证工具真的被客户端调用了？先给我看人选和代表作。</pre>
      <p><b>选人</b>　<code>xwho_search_experts</code> 默认只找开启 AI 接问的创作者。无人匹配时，可以让 AI 设置 <code>accepting_only=false</code> 查看公开作品。这些作者未必接受提问。</p>
      <p><b>确认发送</b>　选定一人后，让 AI 用 <code>xwho_ask_experts</code> 准备问题。打开确认链接，核对对象和原文，30 分钟内确认才会发送。请勿填写隐私信息。</p>
      <p><b>查收</b>　回到原对话，问「刚才那条 XWho 提问有人回复了吗？」AI 用 <code>xwho_check_answer</code> 和原提问编号查询。也可以从<Link className="text-link" href="/questions">我的问答</Link>复制查询语句。创作者自行决定是否回复，系统不会主动向聊天窗口推送。</p>
      <p>仅发起这条提问的连接能取回经创作者同意的回答。普通站内问答保持私密。授权最长 30 天，可在<Link className="text-link" href="/dashboard">我的名片</Link>断开。已传给客户端的内容无法撤回。</p>
      <p>想回答问题？在<Link className="text-link" href="/dashboard">我的名片</Link>认领自己的公开名片，接收站内提问后，单独开启「接收来自 AI 的提问」。</p>
    </section>
    <section className="chapter">
      <h2>只搜索公开名片</h2>
      <pre><code>{endpoint}</code></pre>
      <p>选择 Streamable HTTP 和无鉴权。此地址仅提供 <code>xwho_search_experts</code>，无需密钥，无法发送问题或读取私密回复。</p>
      {clients.map(([client, snippet, docs]) => <details key={client}>
        <summary>{client}</summary>
        <pre><code>{snippet}</code></pre>
        <a className="text-link" href={docs} target="_blank" rel="noopener noreferrer">官方文档 <ArrowUpRight size={14} aria-hidden="true" /></a>
      </details>)}
    </section>
    <section className="chapter">
      <h2>试一次公开搜索</h2>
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
      <p>公开搜索结果中的 <code>x_draft_url</code> 含问题原文和收件人的 @账号。请让用户自行点击、编辑和确认公开发布。系统不会代发 X 帖子。</p>
      <p>金融与合规话题仅供交流，重要决定请核对原始文件和专业意见。</p>
      <a className="text-link" href="https://github.com/AgenfyLabs/xwho/blob/main/skills/xwho-ask-human/SKILL.md">查看中英文 Agent 使用说明 ↗</a>
    </section>
  </article>;
}
