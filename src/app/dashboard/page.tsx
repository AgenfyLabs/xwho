import { cookies } from "next/headers";
import Link from "next/link";
import { XMark } from "@/components/x-identity";
import { CreatorCard } from "@/components/creator-card";
import { AgentControls } from "@/components/agent-actions";
import { grants } from "@/lib/agent/grants";
import { preference } from "@/lib/agent/requests";
import { ClaimPanel } from "@/components/qa-forms";
import { ApplicationForm, ProfileForm, SignedIn } from "@/components/dashboard";
import { directory, readDataset } from "@/lib/data";
import { githubWriteMode, repoUrl } from "@/lib/github-writer";
import { dashboardDescription, dashboardTitle, privateMetadata } from "@/lib/seo";
import { missingOAuth, readSession, SESSION_COOKIE } from "@/lib/x-oauth";
import { configured } from "@/lib/qa/database";
import { claimPath, loginUrl } from "@/lib/qa/shared";
import { qaStore } from "@/lib/qa/store";

export const metadata = privateMetadata(dashboardTitle, dashboardDescription);
const authMessages: Record<string, string> = {
  configuration: "现在可以先填写申请，预览一下你的资料。",
  failed: "这次没能登录。点下方按钮，再用 X 账号试一次。",
  scope: "还没能读取你的账号资料。你可以再试一次，也可以先填写下面的申请。",
};
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ auth?: string; application?: string; claim?: string }> }) {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  const { auth, application, claim } = await searchParams;
  const creators = readDataset().creators;
  const profile = owner ? creators.find(c => c.x_user_id === owner.id) : undefined;
  const target = claim && creators.find(c => c.x_user_id === claim && c.claim_status !== "hidden");
  const mismatch = owner && claim && claim !== owner.id;
  const examples = owner ? [] : directory(creators).items.slice(0, 4);
  const oauth = missingOAuth();
  const online = configured() && !oauth.length;
  const claims = online && profile && !mismatch ? await qaStore(creators).claims().catch(() => null) : null;
  const agent = owner && online && profile?.claim_status !== "hidden" && !mismatch ? await Promise.all([
    grants(owner.id), claims?.[owner.id] !== undefined ? preference(owner.id) : undefined,
  ]).catch(() => null) : undefined;
  const canWrite = githubWriteMode() !== "preview";
  const missing = [...oauth, ...(!process.env.GITHUB_TOKEN && process.env.GITHUB_WRITE_MODE !== "preview" ? ["GITHUB_TOKEN"] : [])];
  return <div className={owner ? "reading" : "dashboard-guest"}>
    <header className="page-intro dashboard-intro"><div className="section-head"><h1>我的名片</h1>
      <Link className="text-link" href="/questions">我的问答 →</Link></div>
      {!owner && <p>{target ? "使用 @" + target.handle + " 对应的 X 账号登录。"
        : "使用 X 账号核对你的名片。还没有名片？可以凭一件公开作品申请加入。"}
        {online ? "认领后可接收站内问题。只想提问，登录即可。" : "站内问答暂未开放，仍可在 X 上公开提问和回复。"}</p>}
    </header>
    {auth && Object.hasOwn(authMessages, auth) && <p className="notice" role="status">{authMessages[auth]}</p>}
    {owner ? <>
      <SignedIn owner={owner} />
      {mismatch ? <p className="notice" role="alert">当前账号与这张名片不匹配。请退出后使用本人账号登录，或
        <Link className="text-link" href="/dashboard">查看自己的名片</Link>。</p>
        : profile && profile.claim_status !== "hidden" && (claims
          ? <ClaimPanel expertId={profile.x_user_id} handle={profile.handle} accepting={claims[profile.x_user_id]} />
          : <p className="notice">{online ? "暂时无法读取接问状态，请稍后刷新。" : "站内认领与问答暂未开放，可先在 X 上回复。"}</p>)}
      {agent ? <AgentControls accountId={owner.id} enabled={agent[1]} connections={agent[0]} />
        : agent === null && <p className="notice">暂时无法加载 AI 连接，请稍后刷新。</p>}
    </> : <section className="login-box guest-login" aria-label="登录 XWho"><p>使用 X 只读登录，本站不会代发帖子。</p>
      {oauth.length ? <button className="btn primary" disabled>X 登录暂未开放</button>
        : <a className="btn primary" href={target ? loginUrl(claimPath(target.x_user_id)) : "/api/auth/x/login"}><XMark />用 X 账号登录</a>}</section>}
    {!mismatch && <>
      {(!canWrite || oauth.length > 0) && <aside className="notice"><h3>公开资料仅可预览</h3>
        <p>修改名片资料、联系方式或申请入库只会生成草稿。{online && "普通问答仅双方可见。AI 提问在你同意后才会回传回答。"}</p>
        {missing.length > 0 && <details><summary>站点配置说明</summary><p>待配置 <code>{missing.join("、")}</code>。<a className="text-link" href={repoUrl()}>查看项目仓库</a></p></details>}</aside>}
      {owner ? profile ? <ProfileForm c={profile} canWrite={canWrite} /> : <ApplicationForm key={owner.id}
        owner={owner} canWrite={canWrite} attempt={application} authFailed={Boolean(auth)} />
        : (!canWrite || missing.length > 0 || auth === "scope") && <ApplicationForm />}
    </>}
    {examples.length > 0 && <section className="card-examples" aria-labelledby="examples-heading">
      <div className="section-head"><h2 id="examples-heading">看看大家的名片</h2><Link className="text-link" href="/">浏览全部创作者</Link></div>
      <div className="card-grid">{examples.map(c => <CreatorCard key={c.x_user_id} c={c} />)}</div>
    </section>}
  </div>;
}
