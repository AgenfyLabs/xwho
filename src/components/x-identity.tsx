"use client";

import { useI18n } from "@/components/locale";
import { ArrowUpRight } from "lucide-react";
import type { Creator } from "@/lib/schema";

export function XMark({ size = 16 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M1.3 2h6.5l5.25 7.1L19.25 2h2.5l-7.53 8.67L22.65 22h-6.5l-5.6-7.55L4 22H1.45l7.92-9.1L1.3 2ZM5 3.8l12.05 16.4H19L6.93 3.8Z" />
  </svg>;
}

export function XProfileLink({ handle, label }: { handle: string; label?: string }) {
  const { en } = useI18n();
  return <a className={label ? "btn primary" : "x-link"} href={`https://x.com/${handle}`} target="_blank" rel="noopener noreferrer"
    aria-label={(en ? `View @${handle} on X (new window)` : `在 X 上查看 @${handle}（新窗口）`)} title={(en ? `View @${handle} on X` : `在 X 上查看 @${handle}`)}>
    <XMark />{label}<ArrowUpRight size={13} aria-hidden="true" />
  </a>;
}

export function Initial({ person }: { person: Pick<Creator, "display_name" | "x_user_id"> }) {
  // A stable monogram, independent of the creator's handle and verification status.
  const tone = Number(person.x_user_id.slice(-3)) % 6;
  return <span className={`initial tone-${tone}`} aria-hidden="true">{Array.from(person.display_name)[0].toUpperCase()}</span>;
}
