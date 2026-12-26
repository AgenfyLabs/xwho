import type { Metadata } from "next";
import { LocaleProvider } from "@/components/locale";
import { QAProvider } from "@/components/qa-status";
import { Footer, Header, SiteAnalytics } from "@/components/site";
import { getI18n } from "@/lib/i18n/server";
import { siteCopy, siteOrigin } from "@/lib/seo";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const { title: name, description, og } = siteCopy(locale);
  const title = { default: name, template: "%s · XWho" };
  return {
    metadataBase: new URL(siteOrigin),
    title, description,
    openGraph: { type: "website", locale: og, siteName: "XWho", title, description },
    twitter: { card: "summary", title, description },
    other: { "applicable-device": "pc,mobile" },
  };
}

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale, en, t } = await getI18n();
  return <html lang={en ? "en" : "zh-CN"}><body><a className="skip" href="#main">{t("跳至正文")}</a>
    <LocaleProvider locale={locale}>
      <QAProvider><Header /><main id="main" className="shell">{children}</main><Footer /></QAProvider>
    </LocaleProvider>
    <SiteAnalytics />
  </body></html>;
}
