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

export function RankingLinks({ links }: { links: RankingLink[] }) {
  const items = [...links, { path: rankingsPath, title: "全部排行榜" }];
  const unique = items.filter((item, index) => items.findIndex(other => other.path === item.path) === index);
  return <nav className="track-nav" aria-label="相关排行">{unique.map(item =>
    <Link key={item.path} href={item.path}>{item.title}</Link>)}</nav>;
}

export function RankingList({ creators, start = 1 }: { creators: Creator[]; start?: number }) {
  return <ol className="ranking" start={start}>{creators.map((creator, index) => {
    const snapshot = creator.followers_snapshot;
    return <li key={creator.x_user_id}>
      <span className="place" aria-label={`第 ${start + index} 名`}>{start + index}</span>
      <Link className="person" href={creatorPath(creator)}>
        <Initial person={creator} />
        <span><strong>{creator.display_name}</strong><span className="handle">@{creator.handle}</span></span>
      </Link>
      <div className="rank-summary"><span className="meta">{verticalNames[creator.vertical]} · {tierNames[creator.verification_tier]}</span>
        <p>{creator.summary}</p></div>
      <div className="snapshot">
        {snapshot ? <><strong>粉丝 {snapshot.count.toLocaleString("zh-CN")}</strong>
          <time dateTime={snapshot.as_of}>快照 {snapshot.as_of.slice(0, 10)}</time></> : "粉丝未知"}
      </div>
      <XProfileLink handle={creator.handle} />
    </li>;
  })}</ol>;
}

export function RankingPager({ path, page, pages }: { path: string; page: number; pages: number }) {
  if (pages <= 1) return null;
  return <nav className="pager" aria-label="排行分页">
    {page > 1 ? <Link href={rankingPagePath(path, page - 1)}>上一页</Link> : null}
    {Array.from({ length: pages }, (_, index) => {
      const number = index + 1;
      return number === page
        ? <span key={number} aria-current="page">{number}</span>
        : <Link key={number} href={rankingPagePath(path, number)}>{number}</Link>;
    })}
    {page < pages ? <Link href={rankingPagePath(path, page + 1)}>下一页</Link> : null}
  </nav>;
}

export function RankingArticle({ ranking, crumbs, page = 1 }: { ranking: PublishedRanking; crumbs: Crumb[]; page?: number }) {
  const slice = sliceRanking(ranking.creators, page);
  if (!slice) return null;
  return <div className="page-body">
    <JsonLd data={rankingJsonLd(ranking, page)} />
    <JsonLd data={breadcrumbJsonLd(crumbs)} />
    <header className="page-intro">
      <Breadcrumb items={crumbs} />
      <h1>{rankingPageTitle(ranking, page)}</h1>
      <p>第 {slice.from}–{slice.to} 名，共 {slice.total} 人。按最近一次粉丝快照降序排列。</p>
      <details className="method"><summary>收录和排名规则</summary><p>{ranking.intro}</p><p>{ranking.basis}</p></details>
      <RankingLinks links={ranking.seeAlso} />
      <RankingPager path={ranking.path} page={page} pages={rankingPageCount(ranking.creators.length)} />
    </header>
    <RankingList creators={slice.items} start={slice.from} />
    <RankingPager path={ranking.path} page={page} pages={rankingPageCount(ranking.creators.length)} />
  </div>;
}
