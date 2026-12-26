import { editorial } from "@/lib/i18n/editorial";
import { getI18n } from "@/lib/i18n/server";
import { englishBasis } from "@/lib/i18n/shared";
import Link from "next/link";
import { Initial, XProfileLink } from "@/components/x-identity";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, type Crumb } from "@/lib/discovery";
import {
  rankingJsonLd, rankingPageCount, rankingPagePath, rankingPageTitle, rankingsPath,
  sliceRanking, type PublishedRanking, type RankingLink,
} from "@/lib/rankings";
import { tierNames, verticalNames, type Creator } from "@/lib/schema";
import { creatorPath } from "@/lib/seo";

export async function RankingLinks({ links }: { links: RankingLink[] }) {
  const { t, label } = await getI18n();
  const items = [...links, { path: rankingsPath, title: t("全部排行榜") }];
  const unique = items.filter((item, index) => items.findIndex(other => other.path === item.path) === index);
  return <nav className="track-nav" aria-label={t("相关排行")}>{unique.map(item =>
    <Link key={item.path} href={item.path}>{label(item.title)}</Link>)}</nav>;
}

export async function RankingList({ creators, start = 1 }: { creators: Creator[]; start?: number }) {
  const { en, label, t, locale } = await getI18n();
  return <ol className="ranking" start={start}>{creators.map((creator, index) => {
    const snapshot = creator.followers_snapshot;
    return <li key={creator.x_user_id}>
      <span className="place" aria-label={(en ? `Rank ${start + index}` : `第 ${start + index} 名`)}>{start + index}</span>
      <Link className="person" href={creatorPath(creator)}>
        <Initial person={creator} />
        <span><strong>{creator.display_name}</strong><span className="handle">@{creator.handle}</span></span>
      </Link>
      <div className="rank-summary"><span className="meta">{label(verticalNames[creator.vertical])} · {label(tierNames[creator.verification_tier])}</span>
        <p>{editorial(creator.summary, locale)}</p></div>
      <div className="snapshot">
        {snapshot ? <><strong>{t("粉丝 ")}{snapshot.count.toLocaleString("zh-CN")}</strong>
          <time dateTime={snapshot.as_of}>{t("快照 ")}{snapshot.as_of.slice(0, 10)}</time></> : t("粉丝未知")}
      </div>
      <XProfileLink handle={creator.handle} />
    </li>;
  })}</ol>;
}

export async function RankingPager({ path, page, pages }: { path: string; page: number; pages: number }) {
  const { t } = await getI18n();
  if (pages <= 1) return null;
  return <nav className="pager" aria-label={t("排行分页")}>
    {page > 1 ? <Link href={rankingPagePath(path, page - 1)}>{t("上一页")}</Link> : null}
    {Array.from({ length: pages }, (_, index) => {
      const number = index + 1;
      return number === page
        ? <span key={number} aria-current="page">{number}</span>
        : <Link key={number} href={rankingPagePath(path, number)}>{number}</Link>;
    })}
    {page < pages ? <Link href={rankingPagePath(path, page + 1)}>{t("下一页")}</Link> : null}
  </nav>;
}

export async function RankingArticle({ ranking, crumbs, page = 1 }: { ranking: PublishedRanking; crumbs: Crumb[]; page?: number }) {
  const { t, label, en, locale } = await getI18n();
  const slice = sliceRanking(ranking.creators, page);
  if (!slice) return null;
  return <div className="page-body">
    <JsonLd data={rankingJsonLd(ranking, page, locale)} />
    <JsonLd data={breadcrumbJsonLd(crumbs, locale)} />
    <header className="page-intro">
      <Breadcrumb items={crumbs} />
      <h1>{en ? label(ranking.title) + " · Chinese X" + (page > 1 ? " · Page " + page : "") : rankingPageTitle(ranking, page)}</h1>
      <p>{t("第 ")}{slice.from}–{slice.to}{t(" 名，共 ")}{slice.total}{t(" 人。按最近一次粉丝快照降序排列。")}</p>
      <details className="method"><summary>{t("收录和排名规则")}</summary><p>{en ? "This list covers public Chinese profiles" + (ranking.group === "overall" ? " across all categories." : " with the matching " + (ranking.kind === "vertical" ? "main category" : ranking.group + " tag") + ".") : ranking.intro}</p><p>{en ? englishBasis : ranking.basis}</p></details>
      <RankingLinks links={ranking.seeAlso} />
      <RankingPager path={ranking.path} page={page} pages={rankingPageCount(ranking.creators.length)} />
    </header>
    <RankingList creators={slice.items} start={slice.from} />
    <RankingPager path={ranking.path} page={page} pages={rankingPageCount(ranking.creators.length)} />
  </div>;
}
