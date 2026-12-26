"use client";

import { useI18n } from "@/components/locale";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { claimPath, type PublicClaims } from "@/lib/qa/shared";

type Status = { available: boolean; claims: PublicClaims; accountId: string | null };
const unavailable: Status = { available: false, claims: {}, accountId: null };
const QAContext = createContext<Status | null>(null);
export function QAProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status | null>(null);
  const path = usePathname();
  useEffect(() => {
    if (path !== "/" && !path.startsWith("/creator/") && path !== "/dashboard") return;
    let controller: AbortController | undefined;
    async function load() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch("/api/qa/status", { cache: "no-store", signal });
        const next = response.ok ? await response.json() as Status : unavailable;
        if (!signal.aborted) setStatus(next);
      } catch { if (!signal.aborted) setStatus(unavailable); }
    }
    void load();
    window.addEventListener("focus", load);
    return () => { controller?.abort(); window.removeEventListener("focus", load); };
  }, [path]);
  return <QAContext.Provider value={status}>{children}</QAContext.Provider>;
}

export const useQA = () => useContext(QAContext);

// Avoid accepting clicks on server-rendered controls until React has attached the handlers.
const noopSubscribe = () => () => {};
export const useInteractive = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

export function ClaimNotice({ id, claimed }: { id: string; claimed: boolean }) {
  const { t } = useI18n();
  const status = useQA();
  const active = status?.claims[id];
  if (active !== undefined || claimed) return <p>{active ? t("本人已认领，可以在站内提问。") :
    active === false ? t("本人已认领，当前暂停接收新问题。") : t("已认领，暂无公开合作信息。")}</p>;
  return <><p>{status?.available ? t("这张名片还没认领。本人登录后可接收站内问题。") : t("联系方式由创作者自己填写。")}</p>
    <Link className="btn" href={claimPath(id)}>{t("认领 X 名片")}</Link></>;
}
