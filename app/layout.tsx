import type { Metadata } from "next";
import "./globals.css";
import SettingsRuntime from "@/components/settings-runtime";

export const metadata: Metadata = {
  title: "INTER GLOBAL MARKETING | A World of Opportunities",
  description: "Discover opportunities to trade, earn, grow and connect with businesses around the world.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <SettingsRuntime />
        {children}
      </body>
    </html>
  );
}
