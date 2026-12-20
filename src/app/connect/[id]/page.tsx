import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, LockKeyhole, MessageCircleQuestion, UserRoundCheck } from "lucide-react";
import { consentCookie, readConsent } from "@/lib/agent/oauth";
import { qaSession } from "@/components/qa-page";
import { loginUrl } from "@/lib/qa/shared";
import { privateMetadata } from "@/lib/seo";

export const metadata = privateMetadata("连接 AI 客户端", "核对连接对象和提问权限。");

export default async function Connect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, available } = await qaSession();
  const flow = available && readConsent((await cookies()).get(consentCookie)?.value, id);
  if (!flow) return <section className="reading page-intro">
    <h1>连接请求已失效</h1>
    <p>请回到发起连接的 AI 客户端重新连接 XWho。</p>
    <Link className="btn" href="/developers">查看接入步骤</Link>
  </section>;
  return <div className="reading agent-review">
    <div className="agent-route"><strong>{flow.label}</strong><ArrowRight size={17} /> XWho</div>
    <h1>允许 {flow.label} 帮你向真人提问？</h1>
    <p className="meta">回到 <b>{new URL(flow.redirect).host}</b> · 如果不是你发起的连接，请关闭此页。</p>
    <section className="qa-panel">
      <h2><MessageCircleQuestion />找人和准备问题</h2>
      <p>搜索公开作品，向开放 AI 接问的创作者准备免费提问。每次发送前，都需要你回到 XWho 确认。</p>
      <h2><LockKeyhole />只读回这次连接发起的问答</h2>
      <p>回答将交给 {flow.label} 处理。它无法读取普通站内问答、其他连接的问答，也不能修改名片或代你发帖。</p>
      <h2><UserRoundCheck />你可以随时断开</h2>
      <p>授权最多 30 天。你可以在「我的名片」里撤销，已传给客户端的内容无法撤回。</p>
    </section>
    {user ? <form method="post" action="/oauth/authorize">
      <input type="hidden" name="id" value={id} /><input type="hidden" name="account" value={user.id} />
      <div className="section-head"><b>@{user.username}</b><div className="actions">
        <button className="btn" name="action" value="deny">拒绝</button>
        <button className="btn primary" name="action" value="approve">允许连接</button>
      </div></div>
    </form> : <a className="btn primary" href={loginUrl("/connect/" + id)}>用 X 登录后确认</a>}
  </div>;
}
