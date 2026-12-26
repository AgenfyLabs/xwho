"use client";

import { errorText } from "@/lib/i18n/errors";
import { useI18n } from "@/components/locale";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Inbox, LockKeyhole, Send } from "lucide-react";
import { answerLimit, askPath, loginUrl, questionDraftKey as draftKey } from "@/lib/qa/shared";
import { questionLimit } from "@/lib/question";
import { useInteractive } from "./qa-status";
import { XMark } from "./x-identity";

function useSubmit() {
  const { t, locale } = useI18n();
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(path: string, data: unknown, done: (receipt: { id?: string }) => void) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(path, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      });
      const receipt = await response.json();
      if (response.ok) { done(receipt); return; }
      setError(receipt.error || t("提交失败，请重试。"));
    } catch { setError(t("没有收到确认，请检查网络后重试。")); }
    locked.current = false;
    setBusy(false);
  }
  return { busy, error: errorText(error, locale), submit };
}

export function ClaimPanel({ expertId, handle, accepting }: {
  expertId: string; handle: string; accepting?: boolean;
}) {
  const { t } = useI18n();
  const { busy, error, submit } = useSubmit();
  const interactive = useInteractive();
  const action = accepting === undefined ? "claim" : accepting ? "pause" : "resume";
  return <section className="qa-panel" aria-label={t("名片认领与收件箱")}>
    <h2>{accepting === undefined ? <Inbox /> : <CheckCircle2 />}
      {accepting === undefined ? t("认领 @") + handle + t(" 的名片") : t("名片已认领")}</h2>
    <p>{accepting === undefined ? t("已核对 X 账号。认领后会在名片上显示接问状态，登录用户可以向你发送站内问题。不会公开联系方式。") :
      accepting ? t("正在接收站内问题。你可以随时暂停，已有问题仍可回答。") : t("已暂停接收新问题。已有问题仍可回答。")}</p>
    <div className="actions">
      {accepting !== undefined && <Link href="/questions?box=received" className="btn primary">{t("打开收件箱")}</Link>}
      <button type="button" className={accepting === undefined ? "btn primary" : "btn"} disabled={!interactive || busy}
        onClick={() => submit("/api/qa/claim", { expertId, action }, () => window.location.assign(
          action === "claim" ? "/questions?box=received" : "/dashboard"))}>
        {busy ? t("正在保存…") : accepting === undefined ? t("认领并接收站内提问") : accepting ? t("暂停接问") : t("恢复接问")}
      </button>
    </div>
    {error && <p role="alert">{error}</p>}
  </section>;
}

export function SendQuestion({ accountId, expertId, draft }: {
  accountId: string | null; expertId: string; draft: string;
}) {
  const { t, en } = useI18n();
  const { busy, error, submit } = useSubmit();
  const request = useRef<{ id: string; text: string } | null>(null);
  const [lost, setLost] = useState(false);
  function login() {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ expertId, draft, until: Date.now() + 600000 }));
    } catch { setLost(true); return; }
    window.location.assign(loginUrl(askPath(expertId)));
  }
  function send() {
    if (!accountId || !draft.trim()) return;
    if (request.current?.text !== draft) request.current = { text: draft, id: crypto.randomUUID() };
    void submit("/api/questions", { accountId, expertId, text: draft, requestId: request.current.id },
      receipt => window.location.replace("/questions/" + receipt.id));
  }
  return <>
    <p className="qa-private"><LockKeyhole size={15} />{t("仅你和收件人可见，免费提问。请勿填写敏感信息。")}</p>
    {!accountId && <p className="meta">{t("登录后可检查草稿，再确认发送。")}</p>}
    <div className="actions">
      {accountId ? <button type="button" className="btn primary" disabled={busy || !draft.trim()} onClick={send}>
        <Send size={16} />{busy ? t("正在发送…") : t("发送站内提问")}
      </button> : <button type="button" className="btn primary" onClick={login}><XMark />{t("用 X 登录后提问")}</button>}
    </div>
    {lost && <p role="alert">{t("浏览器无法保存草稿。请先复制问题，再")}<a className="text-link" href={loginUrl(askPath(expertId))}>{t("登录")}</a>{en ? "." : "。"}</p>}
    {error && <p role="alert">{error}</p>}
  </>;
}

export function ReviewQuestion({ accountId, expertId }: { accountId: string; expertId: string }) {
  const { t } = useI18n();
  const interactive = useInteractive();
  const [text, setText] = useState("");
  useEffect(() => {
    try {
      const item = JSON.parse(sessionStorage.getItem(draftKey) || "null");
      if (item?.expertId !== expertId) return;
      sessionStorage.removeItem(draftKey);
      if (item.until > Date.now() && typeof item.draft === "string") setText(item.draft.slice(0, questionLimit));
    } catch { /* A blank form is still usable without browser storage. */ }
  }, [expertId]);
  return <div className="qa-form">
    <label>{t("你的问题")}<textarea disabled={!interactive} value={text} onChange={e => setText(e.target.value)} maxLength={questionLimit} rows={5}
      placeholder={t("说明你的情况和最想请教的事…")} /></label>
    <span className="draft-length">{text.length} / {questionLimit}</span>
    <SendQuestion accountId={accountId} expertId={expertId} draft={text} />
  </div>;
}

export function AnswerForm({ accountId, id, agent }: { accountId: string; id: string; agent: string | null }) {
  const { t } = useI18n();
  const interactive = useInteractive();
  const [text, setText] = useState("");
  const { busy, error, submit } = useSubmit();
  const router = useRouter();
  return <form className="qa-form" onSubmit={e => {
    e.preventDefault();
    if (text.trim()) void submit("/api/questions/" + id + "/answer", { accountId, text, ...(agent ? { shareWithAgent: true } : {}) }, () => router.refresh());
  }}>
    <label>{t("你的回答")}<textarea required value={text} disabled={!interactive || busy} onChange={e => setText(e.target.value)}
      rows={7} maxLength={answerLimit} placeholder={t("分享你的实际做法、适用条件或可核对的出处…")} /></label>
    <span className="draft-length">{text.length} / {answerLimit}</span>
    <p className="qa-private"><LockKeyhole size={15} />{agent ? t("提交后，提问者和其授权的 ") + agent + t(" 均可读取这条回答。请勿填写敏感信息。") : t("只发给提问者。")}{t("每个问题可回答一次，提交后无法修改。")}</p>
    {error && <p role="alert">{error}</p>}
    <div className="actions"><button className="btn primary" type="submit" disabled={busy || !text.trim()}><Send size={16} />
      {busy ? t("正在提交…") : agent ? t("同意回传并提交回答") : t("提交回答")}</button></div>
  </form>;
}
