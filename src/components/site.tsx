"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, IdCard, Menu, X } from "lucide-react";
import { useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { useQA } from "./qa-status";
import { XMark } from "./x-identity";

const pages = [["/", "找创作者"], ["/ai-wishlist", "AI 许愿"], ["/tracks", "赛道"], ["/rankings", "排行榜"], ["/events", "今日大事件"], ["/questions", "我的问答"]] as const;
const repo = "https://github.com/AgenfyLabs/xwho";

const isPrivate = (path: string) => /^\/(?:questions|q|dashboard|connect|oauth)(?:\/|$)/.test(path);

export function SiteAnalytics() {
  return <Analytics beforeSend={event => isPrivate(new URL(event.url, window.location.origin).pathname) ? null : event} />;
}

export function Header() {
  const qa = useQA();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="site-header" onKeyDown={event => {
    if (open && event.key === "Escape") { close(); document.getElementById("menu-toggle")?.focus(); }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <div className="shell header-inner">
      <Link href="/" className="brand" aria-label="XWho 首页" onClick={close}><XMark size={30} />Who</Link>
      <button type="button" className="menu-toggle" id="menu-toggle" aria-label={open ? "关闭导航" : "展开导航"}
        aria-controls="main-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav id="main-nav" aria-label="主导航" className={open ? "main-nav open" : "main-nav"}>
        {pages.map(([href, label]) => {
          const active = href === "/" ? path === "/" || path.startsWith("/creator/") : path === href || path.startsWith(href + "/") || (href === "/questions" && path.startsWith("/q/"));
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={close}>{label}</Link>;
        })}
      </nav>
      <a className="github-nav" href={repo} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
      <Link className="btn primary profile-nav" href="/dashboard" aria-current={path === "/dashboard" ? "page" : undefined} onClick={close}>
        <IdCard size={16} aria-hidden="true" />{isPrivate(path) || qa?.accountId ? "我的名片" : "认领 X 名片"}
      </Link>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="shell site-footer">
    <Link href="/" className="brand" aria-label="XWho 首页"><XMark size={22} />Who</Link>
    <Link href="/developers">MCP 接入</Link>
    <Link href="/dashboard">认领或申请名片</Link>
    <a href={repo}>开源仓库 <ArrowUpRight size={14} aria-hidden="true" /></a>
  </footer>;
}
