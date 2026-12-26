import { getI18n } from "@/lib/i18n/server";
import { JsonLd } from "@/components/json-ld";
import { readDataset } from "@/lib/data";
import { creatorPath, indexableMetadata, siteOrigin } from "@/lib/seo";
import { WishList } from "./list";
import { wishlistEntries } from "./products";
import styles from "./wishlist.module.css";

const titleZh = "AI 产品许愿名单";
const descriptionZh = "按 AI 产品找人，查看相关创作者的公开名片，一键打开带有产品名和对方账号的 X 建议草稿。";
const path = "/ai-wishlist";
async function pageCopy() {
  const { locale, en } = await getI18n();
  const title = en ? "AI product wishlist" : titleZh;
  const description = en ? "Find the people behind AI products and draft a suggestion on X with the product name and their handle." : descriptionZh;
  return { title, description, locale, en };
}

export async function generateMetadata() {
  const { title, description, locale } = await pageCopy();
  return indexableMetadata({ title, description, path }, locale);
}

export default async function WishlistPage() {
  const { title, description, en } = await pageCopy();
  const entries = wishlistEntries(readDataset().creators);
  return <div className={styles.page}>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "CollectionPage", name: title,
      url: siteOrigin + path, description, inLanguage: en ? "en" : "zh-CN",
      mainEntity: {
        "@type": "ItemList", numberOfItems: entries.length,
        itemListElement: entries.map((entry, index) => ({
          "@type": "ListItem", position: index + 1, name: `${entry.name} · ${entry.displayName}`,
          url: siteOrigin + creatorPath(entry),
        })),
      },
    }} />
    <WishList title={title} entries={entries} />
  </div>;
}
