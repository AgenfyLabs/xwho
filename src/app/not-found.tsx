import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";

export default async function NotFound() {
  const { t } = await getI18n();
  return <section className="page-intro"><h1>{t("档案未找到")}</h1><p>{t("当前没有可展示的公开档案。")}</p><Link className="btn" href="/">{t("返回搜索")}</Link></section>;
}
