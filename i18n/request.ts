import { getRequestConfig } from "next-intl/server";
import { getIGMMessages } from "@/lib/igm-i18n";

export default getRequestConfig(async () => ({
  locale: "en",
  messages: getIGMMessages("en")
}));
