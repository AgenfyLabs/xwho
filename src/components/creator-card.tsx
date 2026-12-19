"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, FileCheck2, Link2 } from "lucide-react";
import type { DirectoryResult } from "@/lib/data";
import { displayTime } from "@/lib/digest";
import { roleNames, tierNames, verticalNames } from "@/lib/schema";
import { Initial, XProfileLink } from "./x-identity";

export function CreatorCard({ c }: { c: DirectoryResult["items"][number] }) {
  const [expanded, setExpanded] = useState(false);
  const [featured, ...otherWorks] = c.works;
  const tags = [...c.role_tags.map(t => roleNames[t]), ...c.sub_tags];
  const profile = `/creator/${c.handle}`;
  const snapshot = c.followers_snapshot;
  const panel = `more-${c.x_user_id}`;
  return <article className="creator-card" data-expanded={expanded}>
    <h3><Link className="person" href={profile}>
      <Initial person={c} />
      <span><strong>{c.display_name}</strong><span className="handle">@{c.handle}</span></span>
    </Link></h3>
    <div className="card-edition"><span>{verticalNames[c.vertical]}</span>
      <small title="XWho 资料核验层级"><FileCheck2 size={13} aria-hidden="true" />{tierNames[c.verification_tier]}</small>
    </div>
    <div className="card-body">
      <p className="card-summary">{c.summary}</p>
      {featured && <a className="featured-work" href={featured.url} target="_blank" rel="noopener noreferrer">
        <Link2 size={15} aria-hidden="true" /><span>{featured.title}</span><ArrowUpRight size={13} aria-hidden="true" />
      </a>}
    </div>
    <div className="snapshot">
      {snapshot ? <><strong><span>粉丝 </span>{snapshot.count.toLocaleString("zh-CN")}</strong>
        <time dateTime={snapshot.as_of} title={displayTime(snapshot.as_of)}>{snapshot.as_of.slice(0, 10)}</time></> : <span>粉丝未知</span>}
    </div>
    <div className="card-actions">
      <XProfileLink handle={c.handle} />
      <button type="button" aria-expanded={expanded} aria-controls={panel} aria-label={`${expanded ? "收起" : "展开"} @${c.handle} 的更多资料`}
        title={expanded ? "收起" : "更多资料"} onClick={() => setExpanded(!expanded)}><ChevronDown size={17} aria-hidden="true" /></button>
    </div>
    <div className="card-extra" id={panel} hidden={!expanded}>
      {tags.length > 0 && <div className="tags">{tags.map((tag, i) => <span key={i}>{tag}</span>)}</div>}
      {otherWorks.map((w, i) => <a className="text-link" key={i} href={w.url} target="_blank" rel="noopener noreferrer">{w.title} <ArrowUpRight size={14} aria-hidden="true" /></a>)}
      {snapshot && <span>粉丝快照于 {displayTime(snapshot.as_of)}</span>}
      <span>{c.claimed ? c.open ? "正在接合作" : "已认领" : "未认领 · 联系方式待本人填写"}</span>
      <Link className="text-link" href={profile}>查看完整名片 →</Link>
    </div>
  </article>;
}
