import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { readDataset } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/discovery";
import {
  publishedRankings, rankingBasis, rankingGroups, rankingPageCount, rankingsCrumbs, rankingsDescription, rankingsIndexJsonLd,
  rankingsIntro, rankingsPath, rankingsTitle,
} from "@/lib/rankings";
import { indexableMetadata } from "@/lib/seo";

export const metadata = indexableMetadata({ title: rankingsTitle, description: rankingsDescription, path: rankingsPath });

export default function RankingsPage() {
  const rankings = publishedRankings(readDataset().creators);
  const crumbs = rankingsCrumbs();
  return <div className="page-body">
    <JsonLd data={rankingsIndexJsonLd(rankings)} />
    <JsonLd data={breadcrumbJsonLd(crumbs)} />
    <header className="page-intro">
      <Breadcrumb items={crumbs} />
      <h1>{rankingsTitle}</h1>
      <p>按赛道、身份或主题找人。每个榜单按粉丝快照降序排列。</p>
      <details className="method"><summary>收录和排名规则</summary><p>{rankingsIntro}</p><p>{rankingBasis}</p></details>
    </header>
    {rankingGroups.map(group => {
      const items = rankings.filter(ranking => ranking.group === group.id);
      if (!items.length) return null;
      return <section key={group.id} className="board-group"><h2>{group.title}</h2>
        <ul className="board-links">{items.map(ranking => {
          const pages = rankingPageCount(ranking.creators.length);
          return <li key={ranking.id}>
            <Link href={ranking.path}>
              <strong>{ranking.title}</strong><ArrowUpRight size={17} aria-hidden="true" />
              <span className="meta">{ranking.creators.length} 人{pages > 1 ? ` · ${pages} 页` : ""}</span>
            </Link>
          </li>;
        })}</ul>
      </section>;
    })}
  </div>;
}
