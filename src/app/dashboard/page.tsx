import { cookies } from "next/headers";
import Link from "next/link";
import { XMark } from "@/components/x-identity";
import { CreatorCard } from "@/components/creator-card";
import { ApplicationForm, ProfileForm, SignedIn } from "@/components/dashboard";
import { directory, readDataset } from "@/lib/data";
import { githubWriteMode, repoUrl } from "@/lib/github-writer";
import { dashboardDescription, dashboardTitle, privateMetadata } from "@/lib/seo";
import { missingOAuth, readSession, SESSION_COOKIE } from "@/lib/x-oauth";

export const metadata = privateMetadata(dashboardTitle, dashboardDescription);
const authMessages: Record<string, string> = {
  configuration: "现在可以先填写申请，预览一下你的资料。",
  failed: "这次没能登录。点下方按钮，再用 X 账号试一次。",
  scope: "还没能读取你的账号资料。你可以再试一次，也可以先填写下面的申请。",
};
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ auth?: string; application?: string }> }) {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  const creators = readDataset().creators;
  const profile = owner ? creators.find(c => c.x_user_id === owner.id) : undefined;
  const examples = owner ? [] : directory(creators).items.slice(0, 4);
  const oauth = missingOAuth();
  const canWrite = githubWriteMode() !== "preview";
  const missing = [...oauth, ...(!process.env.GITHUB_TOKEN && process.env.GITHUB_WRITE_MODE !== "preview" ? ["GITHUB_TOKEN"] : [])];
  const { auth, application } = await searchParams;
  return <div className={owner ? "reading" : "dashboard-guest"}><header className="page-intro dashboard-intro"><h1>我的名片</h1>
    {!owner && <p>有人公开提问时，会在 X 上 @ 你。你可以直接在 X 回复，无需先认领。登录后可核对自己的名片，或凭一件公开作品申请加入。</p>}</header>
    {auth && Object.hasOwn(authMessages, auth) && <p className="notice" role="status">{authMessages[auth]}</p>}
    {(!canWrite || oauth.length > 0) && <aside className="notice"><h3>目前只开放草稿预览</h3><p>可以放心试写。草稿只在当前标签页里可见。</p>
      {missing.length > 0 && <details><summary>站点配置说明</summary><p>待配置 <code>{missing.join("、")}</code>。<a className="text-link" href={repoUrl()}>查看项目仓库</a></p></details>}</aside>}
    {owner ? <><SignedIn owner={owner} />{profile ? <ProfileForm c={profile} canWrite={canWrite} /> : <ApplicationForm key={owner.id}
      owner={owner} canWrite={canWrite} attempt={application} authFailed={Boolean(auth)} />}</>
      : <><section className="login-box guest-login" aria-label="登录 XWho"><p>登录后可从 X 导入公开简介和置顶帖，再挑选代表作。</p>
        {oauth.length ? <button className="btn primary" disabled>X 登录暂未开放</button> : <a className="btn primary" href="/api/auth/x/login"><XMark />用 X 账号登录</a>}</section>
        {(!canWrite || missing.length > 0 || auth === "scope") && <ApplicationForm />}
        {examples.length > 0 && <section className="card-examples" aria-labelledby="examples-heading">
          <div className="section-head"><h2 id="examples-heading">看看大家的名片</h2><Link className="text-link" href="/">浏览全部创作者</Link></div>
          <div className="card-grid">{examples.map(c => <CreatorCard key={c.x_user_id} c={c} />)}</div>
        </section>}</>}
  </div>;
}
