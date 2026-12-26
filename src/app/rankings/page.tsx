import { getI18n } from "@/lib/i18n/server";
import { englishBasis } from "@/lib/i18n/shared";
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

export async function generateMetadata() {
  const { locale } = await getI18n();
  return indexableMetadata({ title: rankingsTitle, description: rankingsDescription, path: rankingsPath }, locale);
}

export default async function RankingsPage() {
  const { t, en, label, locale } = await getI18n();
  const rankings = publishedRankings(readDataset().creators);
  const crumbs = rankingsCrumbs();
  return <div className="page-body">
    <JsonLd data={rankingsIndexJsonLd(rankings, locale)} />
    <JsonLd data={breadcrumbJsonLd(crumbs, locale)} />
    <header className="page-intro">
      <Breadcrumb items={crumbs} />
      <h1>{label(rankingsTitle)}</h1>
      <p>{t("按赛道、身份或主题找人。每个榜单按粉丝快照降序排列。")}</p>
      <details className="method"><summary>{t("收录和排名规则")}</summary><p>{en ? "Only public Chinese profiles count. Lists require at least 10 people. Categories use each creator’s main category. Role and topic lists use the corresponding tags." : rankingsIntro}</p><p>{en ? englishBasis : rankingBasis}</p></details>
    </header>
    {rankingGroups.map(group => {
      const items = rankings.filter(ranking => ranking.group === group.id);
      if (!items.length) return null;
      return <section key={group.id} className="board-group"><h2>{label(group.title)}</h2>
        <ul className="board-links">{items.map(ranking => {
          const pages = rankingPageCount(ranking.creators.length);
          return <li key={ranking.id}>
            <Link href={ranking.path}>
              <strong>{label(ranking.title)}</strong><ArrowUpRight size={17} aria-hidden="true" />
              <span className="meta">{ranking.creators.length}{t(" 人")}{pages > 1 ? (en ? ` · ${pages} pages` : ` · ${pages} 页`) : ""}</span>
            </Link>
          </li>;
        })}</ul>
      </section>;
    })}
  </div>;
}
