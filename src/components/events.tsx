"use client";

import { useI18n } from "@/components/locale";
import { useState } from "react";
import Link from "next/link";
import { Clipboard, ExternalLink } from "lucide-react";
import { formatDraft, groupEvents, type DigestEntry } from "@/lib/digest";
import { eventNames, eventTypes, verticalNames, verticals, type EventType, type Vertical } from "@/lib/schema";
import { Empty } from "./empty";

function CopyDraft({ day, events }: { day: string; events: DigestEntry[] }) {
  const { t, en } = useI18n();
  const [state, setState] = useState<"ready" | "done" | "manual">("ready");
  const draft = formatDraft(day, events, en ? "en" : "zh");
  async function copy() {
    try { await navigator.clipboard.writeText(draft); setState("done"); }
    catch { setState("manual"); }
  }
  return <div className="copy-draft"><button className="btn small" onClick={copy}><Clipboard size={14} />
    {state === "done" ? t("已复制草稿") : t("复制今日推文草稿")}</button>
    {state === "manual" && <label>{t("请选中并复制草稿")}<textarea aria-label={t("推文草稿")} readOnly value={draft} onFocus={e => e.target.select()} /></label>}</div>;
}
export function Events({ entries }: { entries: DigestEntry[] }) {
  const { t, label } = useI18n();
  const [vertical, setVertical] = useState<Vertical | "">("");
  const [type, setType] = useState<EventType | "">("");
  const groups = groupEvents(entries, vertical || undefined, type || undefined);
  return <>
    <div className="event-filters"><label>{t("主赛道")}<select value={vertical} onChange={e => setVertical(e.target.value as Vertical | "")}>
      <option value="">{t("全部赛道")}</option>{verticals.map(v => <option key={v} value={v}>{label(verticalNames[v])}</option>)}</select></label>
      <label>{t("事件类型")}<select value={type} onChange={e => setType(e.target.value as EventType | "")}><option value="">{t("全部事件")}</option>
        {eventTypes.map(t => <option key={t} value={t}>{label(eventNames[t])}</option>)}</select></label>
      {(type || vertical) && <button type="button" className="btn" onClick={() => { setVertical(""); setType(""); }}>{t("重置筛选")}</button>}
    </div>
    {groups.length ? groups.map(({ day, events }, index) => <section className={`event-day ${index === 0 ? "latest" : ""}`} key={day}>
      <div className="section-head"><h2><time dateTime={day}>{day}</time>{index === 0 && <small>{t("最近一期")}</small>}</h2>
        <CopyDraft key={events.map(e => e.id).join(",")} day={day} events={events} /></div>
      <ul className="entries">{events.map(e => <li key={e.id}><span className="badge">{label(eventNames[e.event_type])}</span> <Link href={`/creator/${e.handle}`}>{e.display_name} <span className="handle">@{e.handle}</span></Link>
        <p>{e.summary}</p><a className="text-link" href={e.source_url} target="_blank" rel="noopener noreferrer">{t("原始出处 ")}<ExternalLink size={13} /></a></li>)}</ul>
    </section>) : <Empty kind="calendar" title={entries.length ? t("没有匹配的事件") : t("首期大事件待收录")}>
      {entries.length ? t("可以切换赛道或事件类型，查看其他动态。") : t("经核验的产品发布、开源进展与创作动态将在此按日更新，每条都附原始出处。")}</Empty>}
  </>;
}
