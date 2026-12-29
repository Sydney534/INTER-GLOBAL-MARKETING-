import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { getIGMMessages, type IGMLanguage } from "@/lib/igm-i18n";

const supportedLocales: IGMLanguage[] = ["en", "fr", "es", "pt", "ar"];

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const preferred = cookieStore.get("igm-locale")?.value || "en";
  const locale: IGMLanguage = supportedLocales.includes(preferred as IGMLanguage)
    ? (preferred as IGMLanguage)
    : "en";

  return {
    locale,
    messages: getIGMMessages(locale)
  };
});
