"use client";

import { useLocale, useTranslations } from "next-intl";

export function useIGMLocale() {
  const language = useLocale();
  const t = useTranslations("Common");
  return { language, t };
}
