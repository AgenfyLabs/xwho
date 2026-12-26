"use client";

import { ArrowUpRight, ChevronRight, Search, SearchX, X } from "lucide-react";
import { useI18n } from "@/components/locale";
import Link from "next/link";
import { useRef, useState } from "react";
import { creatorPath } from "@/lib/seo";
import { categories, englishCategories, englishTopics, filterWishes, wishIntent, type Category, type WishEntry } from "./wishes";
import styles from "./wishlist.module.css";

export function WishList({ title, entries }: { title: string; entries: WishEntry[] }) {
  const { en, locale, t } = useI18n();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("全部");
  const [draftLanguage, setLanguage] = useState<"zh" | "en">();
  const language = draftLanguage ?? locale;
  const input = useRef<HTMLInputElement>(null);
  const results = filterWishes(entries, query, category);
  const people = new Set(results.map(entry => entry.handle)).size;

  function clearSearch() {
    setQuery("");
    input.current?.focus();
  }

  return <>
    <header className={styles.hero}>
      <h1>{title}</h1>
      <p>{en ? "Pick a product to suggest a change on X. Your draft includes the product name and the creator’s handle." : "选好产品去 X 提建议，草稿已填好产品名和对方的 @账号。"}</p>
      <div className={styles.search} role="search">
        <Search size={21} aria-hidden="true" />
        <input type="search" ref={input} value={query} onChange={event => setQuery(event.target.value)}
          aria-label={en ? "Search products, companies or people" : "搜索产品、公司或人名"} placeholder={en ? "Product, company or name" : "搜产品、公司或人名"} autoComplete="off" />
        {query && <button type="button" className="clear-search" onClick={clearSearch} aria-label={t("清空搜索")}>
          <X size={17} aria-hidden="true" />
        </button>}
      </div>
    </header>
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label={en ? "Product categories" : "产品分类"}>
        {categories.map(item => <button key={item} type="button"
          aria-pressed={category === item} onClick={() => setCategory(item)}>
          {en ? englishCategories[item] : item === "全部" ? "全部产品" : item}
        </button>)}
      </div>
      <div className={styles.options}>
        <span role="status">{en ? `${results.length} ${results.length === 1 ? "product" : "products"} · ${people} ${people === 1 ? "creator" : "creators"}` : `${results.length} 款产品 · ${people} 人`}</span>
        <div className={styles.language} role="group" aria-label={en ? "Draft language" : "草稿语言"}>
          {en ? "Draft" : "草稿语言"}
          <div>
            <button type="button" aria-pressed={language === "zh"} onClick={() => setLanguage("zh")} lang="zh-CN">中文</button>
            <button type="button" lang="en" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
          </div>
        </div>
      </div>
    </div>
    {results.length > 0 ? <ul aria-label={en ? "Browse by product" : "按产品找人"} className={styles.grid}>
      {results.map(entry => <li key={entry.name} className={styles.card}>
        <div className={styles.product}>
          <img src={`/ai-products/${entry.icon}.svg`} width="42" height="42" alt="" />
          <div>
            <h2>{entry.name}</h2>
            <p>{en ? englishTopics[entry.topics] ?? entry.topics : entry.topics}</p>
          </div>
        </div>
        <div className={styles.contact}>
          <Link className={styles.person} href={creatorPath(entry)} aria-label={en ? `View ${entry.displayName} on XWho` : `查看 ${entry.displayName} 的 XWho 名片`}>
            <strong>{entry.displayName}<ChevronRight size={14} aria-hidden="true" /></strong>
            <span>@{entry.handle}</span>
          </Link>
          <a className="btn primary small" href={wishIntent(entry, language)} rel="noopener noreferrer nofollow" target="_blank"
            aria-label={en ? `Suggest a change to ${entry.name} on X for @${entry.handle} (new window)` : `去 X 提建议，向 @${entry.handle} 反馈 ${entry.name}（新窗口）`}>
            {en ? "Suggest on X" : "去 X 提建议"} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </li>)}
    </ul> : <div className={styles.empty}>
      <SearchX size={30} aria-hidden="true" />
      <h2>{en ? (entries.length ? "No matching products" : "No products available") : entries.length ? "没找到匹配的产品" : "暂时没有可展示的产品"}</h2>
      {!!entries.length && <button className="btn" type="button" onClick={() => {
        setCategory("全部");
        clearSearch();
      }}>{en ? "Show all products" : "查看全部产品"}</button>}
    </div>}
    <p className={styles.note}>{en ? "These connections are based on public information. Replies are optional. You can edit and review your draft on X before publishing." : "名单根据公开资料整理，对方不一定会回复。你可以在 X 编辑草稿，确认后再公开发布。"}</p>
  </>;
}
