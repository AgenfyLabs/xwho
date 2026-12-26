"use client";

import { useI18n } from "@/components/locale";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, FileCheck2, Link2 } from "lucide-react";
import type { DirectoryResult } from "@/lib/data";
import { displayTime } from "@/lib/digest";
import { roleNames, tierNames, verticalNames } from "@/lib/schema";
import { useQA } from "./qa-status";
import { claimPath } from "@/lib/qa/shared";
import { AskButton } from "./ask-button";
import { Initial, XProfileLink } from "./x-identity";

export function CreatorCard({ c, question, reason, relatedWork = true }: {
  c: DirectoryResult["items"][number]; question?: string; reason?: string; relatedWork?: boolean;
}) {
  const { label, t, en } = useI18n();
  const qa = useQA();
  const accepting = qa?.claims[c.x_user_id];
  const claimed = c.claimed || accepting !== undefined;
  const [expanded, setExpanded] = useState(false);
  const [featured, ...otherWorks] = c.works;
  const tags = [...c.role_tags.map(t => label(roleNames[t])), ...c.sub_tags];
  const profile = `/creator/${c.handle}`;
  const snapshot = c.followers_snapshot;
  const panel = `more-${c.x_user_id}`;
  return <article className="creator-card" data-expanded={expanded} data-recommendation={question ? true : undefined}>
    <h3><Link className="person" href={profile}>
      <Initial person={c} />
      <span><strong>{c.display_name}</strong><span className="handle">@{c.handle}</span></span>
    </Link></h3>
    <div className="card-edition"><span>{label(verticalNames[c.vertical])}{c.language === "en" && " · EN"}</span>
      <small title={t("XWho 资料核验层级")}><FileCheck2 size={13} aria-hidden="true" />{label(tierNames[c.verification_tier])}</small>
      {accepting && <small className="qa-available">{t("可站内提问")}</small>}
    </div>
    <div className="card-body">
      {reason && <p className="match-reason">{reason}</p>}
      <p className="card-summary">{c.summary}</p>
      {featured && relatedWork && <a className="featured-work" href={featured.url} target="_blank" rel="noopener noreferrer">
        <Link2 size={15} aria-hidden="true" /><span>{featured.title}</span><ArrowUpRight size={13} aria-hidden="true" />
      </a>}
    </div>
    <div className="snapshot">
      {snapshot ? <><strong><span>{t("粉丝 ")}</span>{snapshot.count.toLocaleString("zh-CN")}</strong>
        <time dateTime={snapshot.as_of} title={displayTime(snapshot.as_of)}>{snapshot.as_of.slice(0, 10)}</time></> : <span>{t("粉丝未知")}</span>}
    </div>
    <div className="card-actions">
      <AskButton person={c} question={question} />
      <button type="button" aria-expanded={expanded} aria-controls={panel} aria-label={(en ? `${expanded ? "Collapse" : "Expand"} @${c.handle} details` : `${expanded ? "收起" : "展开"} @${c.handle} 的更多资料`)}
        title={expanded ? t("收起") : t("更多资料")} onClick={() => setExpanded(!expanded)}><ChevronDown size={17} aria-hidden="true" /></button>
    </div>
    <div className="card-extra" id={panel} hidden={!expanded}>
      {tags.length > 0 && <div className="tags">{tags.map((tag, i) => <span key={i}>{tag}</span>)}</div>}
      {(relatedWork ? otherWorks : c.works).map((w, i) => <a className="text-link" key={i} href={w.url} target="_blank" rel="noopener noreferrer">{w.title} <ArrowUpRight size={14} aria-hidden="true" /></a>)}
      {snapshot && <span>{t("粉丝快照于 ")}{displayTime(snapshot.as_of)}</span>}
      <span>{claimed ? c.open ? t("正在接合作") : t("已认领") : t("未认领 · 联系方式待本人填写")}</span>
      {!claimed && <Link className="text-link" href={claimPath(c.x_user_id)}>{t("认领 X 名片")}</Link>}
      <XProfileLink handle={c.handle} />
      <Link className="text-link" href={profile}>{t("查看完整名片 →")}</Link>
    </div>
  </article>;
}
