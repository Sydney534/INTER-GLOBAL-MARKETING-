import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INTER GLOBAL MARKETING | A World of Opportunities",
  description: "Discover opportunities to trade, earn, grow and connect with businesses around the world.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
