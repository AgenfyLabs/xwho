import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewQuestion } from "@/components/qa-forms";
import { Disclaimer, qaSession, QuestionGate } from "@/components/qa-page";
import { readDataset } from "@/lib/data";
import { askPath } from "@/lib/qa/shared";
import { qaStore } from "@/lib/qa/store";
import { privateMetadata } from "@/lib/seo";

export const metadata = privateMetadata("确认提问", "核对收件人和问题后发送站内提问。");

export default async function NewQuestion({ searchParams }: { searchParams: Promise<{ to?: string }> }) {
  const { to } = await searchParams;
  const { creators } = readDataset();
  const profile = creators.find(c => c.x_user_id === to && c.claim_status !== "hidden");
  if (!profile) notFound();
  const next = askPath(profile.x_user_id);
  const { user, available } = await qaSession();
  if (!user || !available) return <QuestionGate next={next} available={available} />;
  const claims = await qaStore(creators).claims().catch(() => null);
  if (!claims) return <QuestionGate next={next} available retry />;
  const self = user.id === profile.x_user_id;
  return <div className="reading">
    <header className="page-intro"><h1>确认提问</h1>
      <p>以 @{user.username} 的身份向 {profile.display_name}（@{profile.handle}）提问</p></header>
    {!self && claims[profile.x_user_id] ? <ReviewQuestion accountId={user.id} expertId={profile.x_user_id} />
      : <section className="qa-panel"><h2>{self ? "不能向自己提问" : "对方暂未开放站内提问"}</h2>
        <p>问题没有发送。</p><Link className="btn" href="/">返回找人</Link></section>}
    <Disclaimer vertical={profile.vertical} />
  </div>;
}
