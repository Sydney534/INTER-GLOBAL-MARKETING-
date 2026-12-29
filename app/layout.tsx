import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import "./globals.css";
import SettingsRuntime from "@/components/settings-runtime";

export const metadata: Metadata = {
  title: "INTER GLOBAL MARKETING | A World of Opportunities",
  description: "Discover opportunities to trade, earn, grow and connect with businesses around the world.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} dir="ltr">
      <body>
        <NextIntlClientProvider>
          <SettingsRuntime />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
