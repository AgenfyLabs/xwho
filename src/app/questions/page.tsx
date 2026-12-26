import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import { ChevronRight, Inbox, LockKeyhole, RefreshCw, Send } from "lucide-react";
import { qaSession, QuestionGate } from "@/components/qa-page";
import { readDataset } from "@/lib/data";
import { displayTime } from "@/lib/digest";
import { qaStore } from "@/lib/qa/store";
import { privateMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { t, locale } = await getI18n();
  return privateMetadata(t("我的问答"), t("查看你提出和收到的站内问题与回答。"), locale);
}

export default async function Questions({ searchParams }: {
  searchParams: Promise<{ box?: string; page?: string }>;
}) {
  const { t } = await getI18n();
  const { user, available } = await qaSession();
  const params = await searchParams;
  const received = params.box === "received";
  const base = received ? "/questions?box=received" : "/questions";
  if (!user || !available) return <QuestionGate next={base} available={available} />;
  const n = Number(params.page);
  const page = Number.isSafeInteger(n) && n > 0 && n <= 100000 ? n : 1;
  const pagePath = (p: number) => p <= 1 ? base : base + (received ? "&" : "?") + "page=" + p;
  const { creators } = readDataset();
  const handles = new Map(creators.filter(c => c.claim_status !== "hidden").map(c => [c.x_user_id, c.handle]));
  const store = qaStore(creators);
  const result = await store.inbox(user, received, page).catch(() => null);
  if (!result) return <QuestionGate next={pagePath(page)} available retry />;
  const claims = received ? await store.claims().catch(() => null) : null;
  const accepting = claims?.[user.id];
  return <div className="reading qa-list">
    <header className="page-intro">
      <div className="section-head">
        <h1>{t("我的问答")}</h1>
        <a href={pagePath(page)} className="btn small"><RefreshCw size={14} />{t("刷新")}</a>
      </div>
      <p className="qa-private"><LockKeyhole size={15} />@{user.username}{t(" · 普通问答仅双方可见，AI 提问的回答经同意后可由授权客户端查收")}</p>
    </header>
    <nav className="qa-tabs" aria-label={t("问答分类")}>
      <Link href="/questions" prefetch={false} aria-current={!received ? "page" : undefined}><Send />{t("我提出的")}</Link>
      <Link href="/questions?box=received" prefetch={false} aria-current={received ? "page" : undefined}><Inbox />{t("收到的")}</Link>
    </nav>
    {received && claims && accepting !== undefined && <div className="section-head qa-setting">
      <span>{accepting ? t("正在接收站内提问") : t("已暂停接收新问题")}</span>
      <Link className="text-link" href="/dashboard">{t("管理名片")}</Link>
    </div>}
    {result.items.length > 0 ? <ol className="qa-rows">{result.items.map(item => {
      const done = item.answer !== null;
      return <li key={item.id}>
        <Link prefetch={false} href={(received ? "/q/" : "/questions/") + item.id}>
          <div className="section-head">
            <strong>{received ? "@" + item.askerHandle + t(" 问你") : t("你问 @") + handles.get(item.expertId)}{item.agent && <span className="agent-origin">{t("来自 ")}{item.agent}</span>}</strong>
            <span className="qa-badge" data-done={done}>{done ? t("已回答") : received ? t("待回答") : t("等待回答")}</span>
          </div>
          <p>{item.question}</p>
          <div className="section-head">
            <time dateTime={item.createdAt}>{displayTime(item.createdAt)}</time>
            <span className="text-link">{done ? t("查看回答") : received ? t("去回答") : t("查看问题")}<ChevronRight size={15} /></span>
          </div>
        </Link>
      </li>;
    })}</ol> : <section className="qa-panel">
      <h2>{page > 1 ? t("这一页没有问题") : received ? t("还没收到提问") : t("还没有提问")}</h2>
      {page === 1 && (received ? accepting === undefined && claims ? <>
        <p>{t("使用与公开名片一致的 X 账号认领后，就可以接收问题并在这里回答。")}</p>
        <Link className="btn primary" href="/dashboard">{t("认领 X 名片")}</Link>
      </> : <p>{t("发给你的站内问题会显示在这里。对方能在「我提出的」中看到你的回答。")}</p> : <>
        <p>{t("从名片上选择「可站内提问」的创作者，发送问题后可以在这里查看进展。")}</p>
        <Link className="btn primary" href="/">{t("找创作者")}</Link>
      </>)}
    </section>}
    {(page > 1 || result.hasMore) && <nav aria-label={t("问答翻页")} className="actions">
      {page > 1 && <Link className="btn" href={pagePath(page - 1)}>{t("上一页")}</Link>}
      {result.hasMore && <Link className="btn" href={pagePath(page + 1)}>{t("下一页")}</Link>}
    </nav>}
  </div>;
}
