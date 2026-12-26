import { editorial } from "@/lib/i18n/editorial";
import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RankingArticle } from "@/components/ranking";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { readDataset } from "@/lib/data";
import {
  breadcrumbJsonLd, categoryCrumbs, categoryDescription, categoryJsonLd, categoryPath, creatorsInVertical, isVertical,
} from "@/lib/discovery";
import { verticalRanking } from "@/lib/rankings";
import { creatorPath, indexableMetadata } from "@/lib/seo";
import { tierNames, verticalNames, verticals } from "@/lib/schema";

export function generateStaticParams() {
  return verticals.map(vertical => ({ vertical }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ vertical: string }> }) {
  const { label, locale } = await getI18n();
  const { vertical } = await params;
  if (!isVertical(vertical)) notFound();
  const creators = readDataset().creators;
  const ranking = verticalRanking(creators, vertical);
  if (ranking) return indexableMetadata({ title: ranking.title, description: ranking.description, path: ranking.path }, locale);
  const count = creatorsInVertical(creators, vertical).length;
  return indexableMetadata({
    title: label(verticalNames[vertical]),
    description: categoryDescription(vertical, count),
    path: categoryPath(vertical),
  }, locale);
}

export default async function TrackPage({ params }: { params: Promise<{ vertical: string }> }) {
  const { label, t, en, locale } = await getI18n();
  const { vertical } = await params;
  if (!isVertical(vertical)) notFound();
  const creators = readDataset().creators;
  const ranking = verticalRanking(creators, vertical);
  if (ranking) return <RankingArticle ranking={ranking} crumbs={categoryCrumbs(vertical)} />;
  const people = creatorsInVertical(creators, vertical);
  const name = label(verticalNames[vertical]);
  const description = en ? "Chinese-language creators on X in this category: " + people.length : categoryDescription(vertical, people.length);
  const crumbs = categoryCrumbs(vertical);
  return <div className="page-body">
    <JsonLd data={categoryJsonLd(vertical, creators, locale)} />
    <JsonLd data={breadcrumbJsonLd(crumbs, locale)} />
    <header className="page-intro">
      <Breadcrumb items={crumbs} />
      <h1>{name}</h1>
      <p>{description}</p>
    </header>
    {people.length ? <ul className="entries">{people.map(creator => <li key={creator.x_user_id}>
      <Link className="text-link" href={creatorPath(creator)}>{creator.display_name}</Link>
      <span className="handle"> @{creator.handle}</span>
      <span className="meta"> · {label(tierNames[creator.verification_tier])}</span>
      <p>{editorial(creator.summary, locale)}</p>
    </li>)}</ul> : <p className="muted">{t("这个赛道还没有公开创作者。")}</p>}
  </div>;
}
