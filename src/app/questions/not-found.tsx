import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";

export default async function QuestionNotFound() {
  const { t } = await getI18n();
  return <section className="reading page-intro"><h1>{t("无法查看此问题")}</h1>
    <p>{t("问题不存在，或当前账号没有查看权限。请检查登录的 X 账号。")}</p>
    <Link className="btn" href="/questions">{t("返回我的问答")}</Link>
  </section>;
}
