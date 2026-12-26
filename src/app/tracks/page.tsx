import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { readDataset, verticalCounts } from "@/lib/data";
import { breadcrumbJsonLd, categoryPath, tracksCrumbs, tracksDescription, tracksJsonLd, tracksTitle } from "@/lib/discovery";
import { publishedRankings, rankingsPath } from "@/lib/rankings";
import { indexableMetadata } from "@/lib/seo";
import { verticalNames, verticals } from "@/lib/schema";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return indexableMetadata({ title: tracksTitle, description: tracksDescription, path: "/tracks" }, locale);
}

export default async function TracksPage() {
  const { t, label, en, locale } = await getI18n();
  const creators = readDataset().creators;
  const counts = verticalCounts(creators);
  const boards = publishedRankings(creators).filter(ranking => ranking.kind === "board");
  const crumbs = tracksCrumbs();
  return <div className="page-body">
    <JsonLd data={tracksJsonLd(locale)} />
    <JsonLd data={breadcrumbJsonLd(crumbs, locale)} />
    <header className="page-intro">
      <Breadcrumb items={crumbs} />
      <h1>{label(tracksTitle)}</h1>
      <p>{en ? "Browse public profiles of Chinese-language creators on X across six categories." : tracksDescription}</p>
      <p>{t("满 10 人的赛道页按粉丝快照排列。身份和主题榜见")}<Link className="text-link" href={rankingsPath}>{t("全部排行榜")}</Link>{en ? "." : "。"}</p>
    </header>
    <ul className="board-links">{verticals.map(vertical => <li key={vertical}>
      <Link href={categoryPath(vertical)}>
        <strong>{label(verticalNames[vertical])}</strong><ArrowUpRight size={17} aria-hidden="true" />
        <span className="meta">{counts[vertical]}{t(" 人")}</span>
      </Link>
    </li>)}</ul>
    {boards.length > 0 && <nav className="track-nav" aria-label={t("排行榜")}><span>{t("排行榜")}</span>
      <Link href={rankingsPath}>{t("全部")}</Link>
      {boards.map(ranking => <Link key={ranking.id} href={ranking.path}>{label(ranking.navLabel)}<span>{ranking.creators.length}</span></Link>)}
    </nav>}
  </div>;
}
