"use client";

import { createContext, useContext } from "react";
import { i18n, type Locale } from "@/lib/i18n/shared";

export const LocaleContext = createContext<Locale>("en");
export const useI18n = () => i18n(useContext(LocaleContext));

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}
