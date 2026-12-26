import { editorial, localProfile, topic } from "@/lib/i18n/editorial";
import { getI18n } from "@/lib/i18n/server";
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Breadcrumb } from "@/components/breadcrumb";
import { ClaimNotice } from "@/components/qa-status";
import { AskButton } from "@/components/ask-button";
import { Initial, XProfileLink } from "@/components/x-identity";
import { JsonLd } from "@/components/json-ld";
import { publicCreatorByHandle, publicCreators, readDataset } from "@/lib/data";
import { breadcrumbJsonLd, creatorCategoryPath, creatorCrumbs, similarCreators } from "@/lib/discovery";
import { rankingsForCreator } from "@/lib/rankings";
import { displayTime, groupEvents, publicEvents } from "@/lib/digest";
import { eventNames, HttpUrlSchema, roleNames, tierNames, verticalNames } from "@/lib/schema";
import { creatorDescription, creatorPath, creatorProfileJsonLd, creatorTitle, indexableMetadata } from "@/lib/seo";

const loadCreatorPage = cache((handle: string) => {
  const { creators, milestones } = readDataset();
  return { creators, creator: publicCreatorByHandle(creators, handle), milestones };
});

export const revalidate = 3600;

export function generateStaticParams() {
  return publicCreators(readDataset().creators).map(creator => ({ handle: creator.handle }));
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { locale } = await getI18n();
  const { creator } = loadCreatorPage((await params).handle);
  if (!creator) notFound();
  return indexableMetadata({
    title: creatorTitle(creator, locale),
    description: creatorDescription(localProfile(creator, locale), locale),
    path: creatorPath(creator),
    type: "profile",
    username: creator.handle,
  }, locale);
}

export default async function CreatorPage({ params }: { params: Promise<{ handle: string }> }) {
  const { t, label, locale } = await getI18n();
  const { creators, creator: original, milestones } = loadCreatorPage((await params).handle);
  if (!original) notFound();
  const c = localProfile(original, locale);
  const groups = groupEvents(publicEvents([c], milestones));
  const board = c.claim_status === "claimed" ? c.service_board : null;
  const crumbs = creatorCrumbs(c);
  const similar = similarCreators(creators, c);
  const rankings = rankingsForCreator(creators, c);
  return <div className="profile-page">
    <JsonLd data={creatorProfileJsonLd({ ...c, sub_tags: c.sub_tags.map(tag => topic(tag, locale)) }, locale)} />
    <JsonLd data={breadcrumbJsonLd(crumbs, locale)} />
    <Breadcrumb items={crumbs} />
    <header className="profile-head">
      <Initial person={c} />
      <div className="profile-identity">
        <h1>{c.display_name}</h1>
        <div className="badges"><span className="handle">@{c.handle}</span>{c.language === "en" && <span>{t("英文创作者")}</span>}
          <span className="badge">{label(tierNames[c.verification_tier])}</span>
          <Link href={creatorCategoryPath(c)}>{label(verticalNames[c.vertical])}</Link>
        </div>
      </div>
      <div className="actions"><XProfileLink handle={c.handle} /><AskButton person={{ x_user_id: c.x_user_id, handle: c.handle, display_name: c.display_name }} /></div>
    </header>
    <div className="profile-layout">
      <div>
        <p className="lede">{c.summary}</p>
        <div className="tags">
          {c.role_tags.map(tag => <Link key={tag} href={{ pathname: "/", query: { lang: c.language ?? "zh", role: tag } }}>{label(roleNames[tag])}</Link>)}
          {c.sub_tags.map((tag, i) => <Link key={i} href={{ pathname: "/", query: { lang: c.language ?? "zh", q: tag } }}>#{topic(tag, locale)}</Link>)}
        </div>
        {c.followers_snapshot && <p className="meta">{t("粉丝 ")}{c.followers_snapshot.count.toLocaleString("zh-CN")}{t(" · 快照于 ")}{displayTime(c.followers_snapshot.as_of)}</p>}
        <section className="chapter"><h2>{t("代表作")}</h2>{c.verified_works.length ? <ul className="entries">{c.verified_works.map((w, i) =>
          <li key={i}><a className="text-link" href={w.url} target="_blank" rel="noopener noreferrer">{w.title} <ExternalLink size={14} /></a>{w.description && <p>{w.description}</p>}</li>)}</ul>
          : <p className="muted">{t("暂无已核验的代表作。")}</p>}</section>
        {c.quote && <section className="chapter"><h2>{t("原帖金句")}</h2><blockquote>{c.quote.text}</blockquote>
          <a className="text-link" href={c.quote.source_url} target="_blank" rel="noopener noreferrer">{t("查看原帖 · ")}{c.quote.published_at.slice(0, 10)}</a></section>}
        <section className="chapter"><h2>{t("近期大事件")}</h2>{groups.length ? <ul className="entries">{groups.slice(0, 7).flatMap(g => g.events.map(e =>
          <li key={e.id}><span className="meta">{g.day} · {label(eventNames[e.event_type])}</span><p>{editorial(e.summary, locale)} <a className="text-link" href={e.source_url} target="_blank" rel="noopener noreferrer">{t("原始出处")}</a></p></li>))}</ul> : <p className="muted">{t("暂无收录事件。")}</p>}</section>
        {rankings.length > 0 && <section className="chapter"><h2>{t("收录排行")}</h2>
          <ul className="entries">{rankings.map(({ ranking, place, path }) => <li key={ranking.id}>
            <Link className="text-link" href={path}>{label(ranking.title)}</Link>
            <span className="meta">{t(" · 第 ")}{place}{t(" 名 / ")}{ranking.creators.length}{t(" 人")}</span>
          </li>)}</ul>
        </section>}
      </div>
      <aside>
        <section className="board chapter"><h2>{t("合作与联系")}</h2>
          {c.claim_status === "unclaimed" ? <ClaimNotice id={c.x_user_id} claimed={false} />
            : board ? <><p>{board.open_for_collab ? t("正在接合作") : t("暂不接合作")}</p><div className="tags">{board.cooperation_tags.map((t, i) => <span key={i}>{t}</span>)}</div>
              {board.pitch && <p className="multiline">{board.pitch}</p>}<dl>{board.contact_channels.map((ch, i) => <div key={i}><dt>{ch.label}</dt>
                <dd>{HttpUrlSchema.safeParse(ch.value).success ? <a className="text-link" href={ch.value}>{ch.value}</a> : ch.value}</dd></div>)}</dl>
              <small>{t("本人更新于 ")}{displayTime(board.updated_at)}</small></> : <ClaimNotice id={c.x_user_id} claimed />}
        </section>
        {similar.length > 0 && <section className="chapter"><h2>{t("相似创作者")}</h2>
          <ul className="similar">{similar.map(creator => <li key={creator.x_user_id}>
            <Link className="text-link" href={creatorPath(creator)}>{creator.display_name}</Link>
            <span className="handle"> @{creator.handle}</span>
            <span className="meta"> · {label(verticalNames[creator.vertical])}</span>
            <p>{editorial(creator.summary, locale)}</p>
          </li>)}</ul>
          <Link className="text-link" href={creatorCategoryPath(c)}>{t("查看全部")}{label(verticalNames[c.vertical])}</Link>
        </section>}
      </aside>
    </div>
  </div>;
}
