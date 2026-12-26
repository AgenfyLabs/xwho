"use client";

import { useI18n } from "@/components/locale";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, MessageCircle, X } from "lucide-react";
import { SendQuestion } from "./qa-forms";
import { useQA } from "./qa-status";
import { XMark } from "./x-identity";
import { questionLimit, questionText, xComposer } from "@/lib/question";

type Recipient = { x_user_id: string; handle: string; display_name: string };

export function AskButton({ person, question = "" }: { person: Recipient; question?: string }) {
  const { en, t } = useI18n();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <button ref={trigger} type="button" className="btn primary ask" aria-haspopup="dialog"
      aria-label={(en ? `Ask @${person.handle}` : `向他/她提问 · @${person.handle}`)} onClick={() => setOpen(true)}>
      <MessageCircle size={15} aria-hidden="true" />{t("向他/她提问")}
    </button>
    {open && <QuestionDraft key={person.handle} person={person} initial={question} close={() => {
      setOpen(false);
      trigger.current?.focus();
    }} />}
  </>;
}

function QuestionDraft({ person, initial, close }: {
  person: Recipient; initial: string; close: () => void;
}) {
  const { en, t } = useI18n();
  // Wait for a first status, then freeze it. A focus refresh must not turn a private draft into a public one.
  const live = useQA();
  const [snapshot, setSnapshot] = useState(live);
  useEffect(() => { if (!snapshot && live) setSnapshot(live); }, [live, snapshot]);
  const accountId = snapshot?.accountId ?? null;
  const accepts = snapshot?.claims[person.x_user_id] === true && accountId !== person.x_user_id;
  const [usePublicDraft, setPublicDraft] = useState(false);
  const privateMode = accepts && !usePublicDraft;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(initial);
  const [copied, setCopied] = useState<"ready" | "done" | "manual">("ready");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    input.current?.focus();
    return () => el.close();
  }, []);
  const text = questionText(person.handle, draft);
  function dismiss() {
    dialog.current?.close();
    close();
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied("done"); }
    catch { setCopied("manual"); input.current?.select(); }
  }
  return <dialog ref={dialog} className="ask-dialog" aria-label={(en ? `Ask @${person.handle}` : `向 @${person.handle} 提问`)}
    onCancel={dismiss} onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
    <div className="ask-content">
      <div className="section-head">
        <h2>{t("向 ")}{person.display_name}{t(" 提问")}</h2>
        <button type="button" aria-label={t("关闭提问")} className="clear-search" onClick={dismiss}><X size={19} /></button>
      </div>
      <p className="handle">@{person.handle}</p>
      {accepts ? <div className="qa-tabs" role="group" aria-label={t("提问方式")}>
        <button type="button" aria-pressed={privateMode} onClick={() => setPublicDraft(false)}>{t("站内私密提问")}</button>
        <button type="button" aria-pressed={!privateMode} onClick={() => setPublicDraft(true)}>{t("在 X 公开提问")}</button>
      </div> : snapshot?.available && <p className="meta">{person.x_user_id === accountId ? t("这是你的名片。") : t("对方暂未开放站内提问，可在 X 上公开提问。")}</p>}
      <label>{t("你的问题")}<textarea ref={input} maxLength={questionLimit} value={draft}
        onChange={event => { setDraft(event.target.value); setCopied("ready"); }}
        placeholder={t("说说你的情况和最想请教的事…")} /></label>
      <span className="draft-length">{draft.length} / {questionLimit}</span>
      {!snapshot ? <p role="status">{t("正在确认接问状态…")}</p> : privateMode ? <SendQuestion expertId={person.x_user_id} accountId={accountId} draft={draft} /> : <>
      <p className="meta">{t("去 X 编辑会打开一条提及 @")}{person.handle}{t(" 的公开帖子草稿。请勿填写隐私信息。由你确认发布，对方可直接在 X 回复。")}</p>
      {copied === "manual" && <p role="status">{t("已选中问题，请手动复制。")}</p>}
      <div className="actions">
        <button type="button" className="btn" disabled={!draft.trim()} onClick={copy}>
          {copied === "done" ? <><Check size={16} />{t("已复制")}</> : <><Copy size={16} />{t("复制问题")}</>}
        </button>
        {draft.trim() ? <a className="btn primary" href={xComposer(text)} target="_blank" rel="noopener noreferrer">
          <XMark />{t("去 X 编辑 ")}<ArrowUpRight size={15} aria-hidden="true" />
        </a> : <button className="btn primary" disabled><XMark />{t("去 X 编辑 ")}<ArrowUpRight size={15} /></button>}
      </div>
      </>}
    </div>
  </dialog>;
}
