import { localDirectory } from "@/lib/i18n/editorial";
import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import { Directory } from "@/components/directory";
import { JsonLd } from "@/components/json-ld";
import { directory, readDataset, verticalCounts } from "@/lib/data";
import { categoryPath, organizationJsonLd } from "@/lib/discovery";
import { publishedRankings, rankingsPath } from "@/lib/rankings";
import { indexableMetadata, websiteJsonLd } from "@/lib/seo";
import { verticalNames, verticals } from "@/lib/schema";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return indexableMetadata({ path: "/" }, locale);
}

export default async function Home() {
  const { t, label, locale } = await getI18n();
  const creators = readDataset().creators;
  const initial = directory(creators, { lang: locale });
  const zh = verticalCounts(creators, "zh");
  return <>
    <JsonLd data={websiteJsonLd(locale)} />
    <JsonLd data={organizationJsonLd(locale)} />
    <Directory initial={localDirectory(initial, locale)} counts={{ zh, en: verticalCounts(creators, "en"), all: verticalCounts(creators, "all") }} />
    <div className="browse-links">
      <nav className="track-nav" aria-label={t("按赛道查看全部创作者")}>
        <Link href="/tracks">{t("中文赛道")}</Link>
        {verticals.map(v => <Link key={v} href={categoryPath(v)}>{label(verticalNames[v])}<span>{zh[v]}</span></Link>)}
      </nav>
      <nav className="track-nav" aria-label={t("排行榜")}>
        <Link href={rankingsPath}>{t("中文排行榜")}</Link>
        {publishedRankings(creators).filter(ranking => ranking.kind === "board").map(ranking =>
          <Link key={ranking.id} href={ranking.path}>{label(ranking.navLabel)}<span>{ranking.creators.length}</span></Link>)}
      </nav>
    </div>
  </>;
}
