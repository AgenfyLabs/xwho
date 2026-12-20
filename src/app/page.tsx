import Link from "next/link";
import { Directory } from "@/components/directory";
import { JsonLd } from "@/components/json-ld";
import { directory, readDataset, verticalCounts } from "@/lib/data";
import { categoryPath, organizationJsonLd } from "@/lib/discovery";
import { publishedRankings, rankingsPath } from "@/lib/rankings";
import { indexableMetadata, websiteJsonLd } from "@/lib/seo";
import { verticalNames, verticals } from "@/lib/schema";

export const metadata = indexableMetadata({ path: "/" });

export default function Home() {
  const creators = readDataset().creators;
  const initial = directory(creators);
  return <>
    <JsonLd data={websiteJsonLd()} />
    <JsonLd data={organizationJsonLd()} />
    <Directory initial={initial} counts={{ zh: initial.counts, en: verticalCounts(creators, "en"), all: verticalCounts(creators, "all") }} />
    <div className="browse-links">
      <nav className="track-nav" aria-label="按赛道查看全部创作者">
        <Link href="/tracks">中文赛道</Link>
        {verticals.map(v => <Link key={v} href={categoryPath(v)}>{verticalNames[v]}<span>{initial.counts[v]}</span></Link>)}
      </nav>
      <nav className="track-nav" aria-label="排行榜">
        <Link href={rankingsPath}>中文排行榜</Link>
        {publishedRankings(creators).filter(ranking => ranking.kind === "board").map(ranking =>
          <Link key={ranking.id} href={ranking.path}>{ranking.navLabel}<span>{ranking.creators.length}</span></Link>)}
      </nav>
    </div>
  </>;
}
