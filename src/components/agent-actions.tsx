"use client";

import { errorText } from "@/lib/i18n/errors";
import { useI18n } from "@/components/locale";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInteractive } from "./qa-status";
import { useState, useTransition } from "react";
import { Link2, MessageCircleQuestion, Send } from "lucide-react";
import { displayTime } from "@/lib/digest";

function useAction(accountId: string) {
  const { t, locale } = useI18n();
  const [sending, setBusy] = useState(false);
  const [refreshing, refresh] = useTransition();
  const interactive = useInteractive();
  const busy = !interactive || sending || refreshing;
  const [error, setError] = useState("");
  const router = useRouter();
  async function submit(data: { action: "revoke" | "send" | "cancel"; id: string } |
    { action: "preference"; enabled: boolean }) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const confirm = data.action === "send" || data.action === "cancel";
      const response = await fetch(confirm ? "/api/agent/confirm" : "/api/agent/settings", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, accountId }),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error || t("操作未完成，请刷新。"));
      else if (result.questionId) window.location.replace("/questions/" + result.questionId);
      else refresh(() => router.refresh());
    } catch { setError(t("暂时无法确认操作结果，请刷新页面。")); }
    finally { setBusy(false); }
  }
  return { submit, busy, alert: error && <p role="alert">{errorText(error, locale)}</p> };
}

export function ConfirmAgent({ id, accountId, handle }: { id: string; accountId: string; handle: string }) {
  const { t } = useI18n();
  const { submit, busy, alert } = useAction(accountId);
  return <div className="agent-decision">
    <div className="actions">
      <button className="btn" disabled={busy} onClick={() => submit({ action: "cancel", id })}>{t("取消提问")}</button>
      <button className="btn primary" disabled={busy} onClick={() => submit({ action: "send", id })}>
        <Send size={16} />{t("确认发送给 @")}{handle}
      </button>
    </div>
    {alert}
  </div>;
}

export function ReturnToAgent({ id, client }: { id: string; client: string }) {
  const { t } = useI18n();
  const [state, setState] = useState<"copy" | "ok" | "manual">("copy");
  const interactive = useInteractive();
  const prompt = t("请用 XWho 查看真人回复，提问编号是 ") + id + t("。请注明回答者，区分原话和你的分析。");
  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setState("ok"); }
    catch { setState("manual"); }
  }
  return <section className="qa-panel">
    <h2><MessageCircleQuestion />{t("回到 ")}{client}{t(" 查收")}</h2>
    <p>{t("回到原对话，问「刚才的真人提问有回复了吗？」如果问过多人，可以复制带提问编号的查询语句。")}</p>
    <button className="btn" disabled={!interactive} onClick={copy}>{state === "ok" ? t("已复制，粘贴到原对话") : t("复制查询语句")}</button>
    {state === "manual" && <p role="status" style={{ overflowWrap: "anywhere" }}>{prompt}</p>}
  </section>;
}

type Access = { id: string; label: string; created: string };
export function AgentControls({ accountId, enabled, connections }: {
  accountId: string; enabled?: boolean; connections: Access[];
}) {
  const { t } = useI18n();
  const [confirm, setConfirm] = useState("");
  const [switching, setSwitching] = useState(false);
  const { submit, busy, alert } = useAction(accountId);
  return <>
    {enabled !== undefined && <section className="qa-panel agent-option">
      <h2><MessageCircleQuestion />{t("接收来自 AI 的提问")}</h2>
      <p>{t("开启后，使用 Claude 或 Grok 的人可以向你提问。你提交的这类回答会回传到对方授权的 AI 客户端。暂停站内接问时，也会暂停 AI 接问。普通站内问答仍只在站内显示。")}</p>
      <div className="section-head">
        <span className="qa-badge" data-done={enabled}>{enabled ? t("已开启") : t("未开启")}</span>
        <button type="button" className="btn" disabled={busy} onClick={() => { setSwitching(true); void submit({ action: "preference", enabled: !enabled }); }}>
          {enabled ? t("关闭 AI 接问") : t("同意并开启 AI 接问")}
        </button>
      </div>
      {switching && alert}
    </section>}
    <section className="qa-panel">
      <div className="section-head"><h2><Link2 />{t("我的 AI 连接")}</h2>
        <Link className="text-link" href="/developers">{t("接入指南 →")}</Link></div>
      {connections.length ? <><p>{t("断开后，该连接无法继续查看回复。已发送的问题仍保留在「我的问答」。")}</p>
        {connections.map(c => <div className="section-head agent-access" key={c.id}>
          <div><b>{c.label}</b><div className="meta">{displayTime(c.created)}{t(" 连接")}</div></div>
          {confirm === c.id ? <div className="actions">
            <button className="btn small" disabled={busy} onClick={() => setConfirm("")}>{t("保留")}</button>
            <button className="btn small primary" disabled={busy} onClick={() => { setSwitching(false); void submit({ action: "revoke", id: c.id }); }}>{t("确认断开")}</button>
          </div> : <button className="btn small" disabled={busy} onClick={() => setConfirm(c.id)}>{t("断开连接")}</button>}
        </div>)}
      </> : <p>{t("还没有连接。接入后，可以在 AI 对话里找人、准备问题和查看真人回复。")}</p>}
      {!switching && alert}
    </section>
  </>;
}
