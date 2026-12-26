import { editorial } from "@/lib/i18n/editorial";
import { getI18n } from "@/lib/i18n/server";
import { Events } from "@/components/events";
import { JsonLd } from "@/components/json-ld";
import { readDataset } from "@/lib/data";
import { publicEvents } from "@/lib/digest";
import { eventsDescription, eventsJsonLd, eventsTitle, indexableMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return indexableMetadata({ title: eventsTitle, description: eventsDescription, path: "/events" }, locale);
}
export default async function EventsPage() {
  const { t, locale } = await getI18n();
  const { creators, milestones } = readDataset();
  return <div className="page-body"><JsonLd data={eventsJsonLd(locale)} /><header className="page-intro"><h1>{t("中推今日大事件")}</h1>
    <p>{t("按北京时间（UTC+8）逐日查阅创作者动态、核对原始出处，或复制当日推文草稿。")}</p></header>
    <Events entries={publicEvents(creators, milestones).map(e => ({ ...e, summary: editorial(e.summary, locale) }))} /></div>;
}
