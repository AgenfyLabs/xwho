"use client";

import { useI18n } from "@/components/locale";
import Link from "next/link";
import { localeCookie } from "@/lib/i18n/shared";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Globe2, IdCard, Menu, X } from "lucide-react";
import { useState, useTransition } from "react";
import { Analytics } from "@vercel/analytics/next";
import { useQA } from "./qa-status";
import { XMark } from "./x-identity";

const repo = "https://github.com/AgenfyLabs/xwho";

const isPrivate = (path: string) => /^\/(?:questions|q|dashboard|connect|oauth)(?:\/|$)/.test(path);

export function SiteAnalytics() {
  return <Analytics beforeSend={event => isPrivate(new URL(event.url, window.location.origin).pathname) ? null : event} />;
}

export function Header() {
  const { t, en } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  function switchLanguage() {
    close();
    document.cookie = localeCookie + "=" + (en ? "zh" : "en") + "; Path=/; Max-Age=31536000; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
    startTransition(() => router.refresh());
  }
  const pages = [["/", t("找创作者")], ["/ai-wishlist", en ? "AI wishlist" : "AI 许愿"], ["/tracks", en ? "Categories" : t("赛道")], ["/rankings", t("排行榜")], ["/events", t("今日大事件")], ["/questions", t("我的问答")]] as const;
  const qa = useQA();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="site-header" onKeyDown={event => {
    if (open && event.key === "Escape") { close(); document.getElementById("menu-toggle")?.focus(); }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <div className="shell header-inner">
      <Link href="/" className="brand" aria-label={t("XWho 首页")} onClick={close}><XMark size={30} />Who</Link>
      <button type="button" className="menu-toggle" id="menu-toggle" aria-label={open ? t("关闭导航") : t("展开导航")}
        aria-controls="main-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav id="main-nav" aria-label={t("主导航")} className={open ? "main-nav open" : "main-nav"}>
        {pages.map(([href, label]) => {
          const active = href === "/" ? path === "/" || path.startsWith("/creator/") : path === href || path.startsWith(href + "/") || (href === "/questions" && path.startsWith("/q/"));
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={close}>{label}</Link>;
        })}
      </nav>
      <a className="github-nav" href={repo} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
      <button type="button" className="ui-language" onClick={switchLanguage} disabled={pending}
        lang={en ? "zh-CN" : "en"} aria-label={en ? "切换到中文" : "Switch to English"}>
        <Globe2 size={16} aria-hidden="true" />{en ? "中文" : "English"}
      </button>
      <Link className="btn primary profile-nav" href="/dashboard" aria-current={path === "/dashboard" ? "page" : undefined} onClick={close}>
        <IdCard size={16} aria-hidden="true" />{isPrivate(path) || qa?.accountId ? t("我的名片") : t("认领 X 名片")}
      </Link>
    </div>
  </header>;
}

export function Footer() {
  const { t } = useI18n();
  return <footer className="shell site-footer">
    <Link href="/" className="brand" aria-label={t("XWho 首页")}><XMark size={22} />Who</Link>
    <Link href="/developers">{t("MCP 接入")}</Link>
    <Link href="/dashboard">{t("认领或申请名片")}</Link>
    <a href={repo}>{t("开源仓库 ")}<ArrowUpRight size={14} aria-hidden="true" /></a>
  </footer>;
}
