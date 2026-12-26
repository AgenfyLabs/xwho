import { cookies } from "next/headers";
import { cache } from "react";
import { i18n, localeCookie, parseLocale } from "./shared";

export const getI18n = cache(async () => i18n(parseLocale((await cookies()).get(localeCookie)?.value)));
