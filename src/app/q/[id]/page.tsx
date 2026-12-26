import { getI18n } from "@/lib/i18n/server";
import { ThreadPage } from "@/components/qa-page";
import { privateMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { t, locale } = await getI18n();
  return privateMetadata(t("收到的提问"), t("仅提问者和收件人可见。"), locale);
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ThreadPage id={(await params).id} received={true} />;
}
