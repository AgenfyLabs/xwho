import { getI18n } from "@/lib/i18n/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, LockKeyhole } from "lucide-react";
import { ReturnToAgent } from "./agent-actions";
import { AnswerForm } from "./qa-forms";
import { XMark } from "./x-identity";
import { readDataset } from "@/lib/data";
import { displayTime } from "@/lib/digest";
import { configured } from "@/lib/qa/database";
import { loginUrl } from "@/lib/qa/shared";
import { qaStore } from "@/lib/qa/store";
import { missingOAuth, readSession, SESSION_COOKIE } from "@/lib/x-oauth";

export async function qaSession() {
  const user = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  return { user, available: configured() && !missingOAuth().length };
}

export async function QuestionGate({ next, available, retry }: { next: string; available: boolean; retry?: boolean }) {
  const { t } = await getI18n();
  return <div className="reading">
    <header className="page-intro"><h1>{t("我的问答")}</h1><p>{t("在这里查看你提出的问题和收到的回答。认领名片后，还能接收和回答发给你的问题。")}</p></header>
    <section className="qa-panel">
      <h2><LockKeyhole />{retry ? t("暂时无法读取问答") : available ? t("使用 X 账号登录") : t("站内问答暂未开放")}</h2>
      <p>{retry ? t("请稍后刷新，已提交的内容无需重复发送。") : available
        ? t("请使用提问或收件时的账号。AI 提问的回复会回传给提问者授权的客户端。")
        : t("仍可从创作者名片打开 X 公开提问草稿，由你自行决定是否发布。")}</p>
      {retry ? <a className="btn" href={next}>{t("重新加载")}</a> : available
        ? <a className="btn primary" href={loginUrl(next)}><XMark />{t("用 X 账号登录")}</a>
        : <Link className="btn primary" href="/">{t("找创作者")}</Link>}
    </section>
  </div>;
}

export async function Disclaimer({ vertical }: { vertical: string }) {
  const { t } = await getI18n();
  return ["finance", "crypto"].includes(vertical) ? <p className="meta qa-disclaimer">{t("实操经验分享，不构成法律、合规或投资建议。")}</p> : null;
}

export async function ThreadPage({ id, received }: { id: string; received: boolean }) {
  const { t } = await getI18n();
  const { user, available } = await qaSession();
  const next = (received ? "/q/" : "/questions/") + id;
  if (!user || !available) return <QuestionGate next={next} available={available} />;
  const { creators } = readDataset();
  const row = await qaStore(creators).detail(user, id, received).catch(() => undefined);
  if (row === undefined) return <QuestionGate next={next} available retry />;
  if (!row) notFound();
  const expert = creators.find(c => c.x_user_id === row.expertId && c.claim_status !== "hidden");
  if (!expert) notFound();
  const answered = row.answer !== null;
  return <div className="reading qa-thread">
    <Link className="text-link" href={received ? "/questions?box=received" : "/questions"}><ChevronLeft size={16} />{t("我的问答")}</Link>
    <header className="page-intro">
      <div className="section-head"><h1>{received ? t("收到的提问") : t("我的提问")}</h1>
        <span className="qa-badge" data-done={answered}>{answered ? t("已回答") : received ? t("待回答") : t("等待回答")}</span></div>
      <p className="qa-private"><LockKeyhole size={15} />{row.agent ? t("来自 ") + row.agent + (row.agentActive
        ? t(" · 回答将提供给提问者授权的 AI 客户端") : t(" · 连接已失效，无法再查收回答，已共享的内容无法撤回"))
        : t("仅你与 @") + (received ? row.askerHandle : expert.handle) + t(" 可见")}</p>
    </header>
    <section className="qa-letter">
      <div className="section-head"><strong>{received ? "@" + row.askerHandle + t(" 问你") : t("你问 @") + expert.handle}</strong>
        <time dateTime={row.createdAt}>{displayTime(row.createdAt)}</time></div>
      <p>{row.question}</p>
    </section>
    {answered && row.answeredAt ? <section className="qa-letter">
      <div className="section-head"><strong>{received ? t("你的回答") : "@" + expert.handle + t(" 的回答")}</strong>
        <time dateTime={row.answeredAt}>{displayTime(row.answeredAt)}</time></div>
      <p>{row.answer}</p>
    </section> : received ? <AnswerForm accountId={user.id} id={id} agent={row.agentActive ? row.agent : null} /> :
      <div className="qa-pending">{t("已送达对方的站内收件箱。你可以稍后回到「我的问答」查看回复。 ")}<a className="text-link" href={next}>{t("刷新状态")}</a></div>}
    {!received && row.receipt && row.agent && <ReturnToAgent id={row.receipt} client={row.agent} />}
    <Disclaimer vertical={expert.vertical} />
  </div>;
}
