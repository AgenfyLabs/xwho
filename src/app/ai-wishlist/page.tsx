import { JsonLd } from "@/components/json-ld";
import { readDataset } from "@/lib/data";
import { creatorPath, indexableMetadata, siteOrigin } from "@/lib/seo";
import { WishList } from "./list";
import { wishlistEntries } from "./products";
import styles from "./wishlist.module.css";

const title = "AI 产品许愿名单";
const description = "按 AI 产品找人，查看相关创作者的公开名片，一键打开带有产品名和对方账号的 X 建议草稿。";
const path = "/ai-wishlist";
export const metadata = indexableMetadata({ title, description, path });

export default function WishlistPage() {
  const entries = wishlistEntries(readDataset().creators);
  return <div className={styles.page}>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "CollectionPage", name: title,
      url: siteOrigin + path, description, inLanguage: "zh-CN",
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
