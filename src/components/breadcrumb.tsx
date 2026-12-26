import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import type { Crumb } from "@/lib/discovery";

export async function Breadcrumb({ items }: { items: Crumb[] }) {
  const { t, label } = await getI18n();
  return <nav className="breadcrumb" aria-label={t("面包屑")}><ol>
    {items.map((item, index) => {
      const name = item.path.startsWith("/creator/") ? item.name : label(item.name);
      const last = index === items.length - 1;
      return <li key={item.path}>
        {last ? <span aria-current="page">{name}</span> : <Link href={item.path}>{name}</Link>}
        {last ? null : <span className="crumb-sep" aria-hidden="true">&gt;</span>}
      </li>;
    })}
  </ol></nav>;
}
