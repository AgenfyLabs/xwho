import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { ConfirmAgent } from "@/components/agent-actions";
import { qaSession, QuestionGate } from "@/components/qa-page";
import { review } from "@/lib/agent/requests";
import { ChangeError } from "@/lib/identity";
import { privateMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { t, locale } = await getI18n();
  return privateMetadata(t("确认真人提问"), t("核对问题和接收方，由你决定是否发送。"), locale);
}

export default async function Confirm({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getI18n();
  const { id } = await params;
  const { user, available } = await qaSession();
  const next = "/questions/confirm/" + id;
  if (!available || !user) return <QuestionGate next={next} available={available} />;
  const row = await review(user.id, id).catch(err => {
    if (err instanceof ChangeError && err.status === 404) notFound();
    return null;
  });
  if (!row) return <QuestionGate next={next} available retry />;
  if (row.question) redirect("/questions/" + row.question);
  if (!row.draft) return <div className="reading page-intro"><h1>{row.expired ? t("草稿已过期") : t("已取消提问")}</h1>
    <p>{t("问题没有发送。需要重新提问时，请回到原来的 AI 对话。")}</p>
    <Link className="btn" href="/questions">{t("我的问答")}</Link></div>;
  return <div className="reading agent-review">
    <div className="agent-route">{row.label}<ArrowRight size={17} /> XWho <ArrowRight size={17} /> @{row.handle}</div>
    <h1>{t("向 ")}{row.displayName}{t(" 提问")}</h1>
    <p className="meta">{t("你将以 @")}{user.username}{t(" 的身份发送。免费提问，回复时间由对方决定。")}</p>
    <section className="qa-letter">
      <div className="section-head"><strong>{t("请核对问题原文")}</strong><span className="qa-badge">{t("尚未发送")}</span></div>
      <p>{row.draft}</p>
    </section>
    <p className="qa-private"><LockKeyhole size={15} />{t("答案将回传给你授权的 ")}{row.label}{t("。请移除敏感信息，如需改写请取消后在原对话中重新准备。")}</p>
    <ConfirmAgent id={id} accountId={user.id} handle={row.handle} />
  </div>;
}
