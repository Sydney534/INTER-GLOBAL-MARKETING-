"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, PlusSquare, MessageCircle, LayoutGrid } from "lucide-react";
import { useIGMLocale } from "@/components/use-igm-locale";

export default function IGMSocialNav(_props: { profileUsername?: string | null; profileId?: string | null } = {}) {
  const path = usePathname();
  const {t} = useIGMLocale();
  const items = [
    { href: "/home", label: t("home"), Icon: Home },
    { href: "/explore", label: t("explore"), Icon: Compass },
    { href: "/create", label: t("create"), Icon: PlusSquare },
    { href: "/chats", label: t("chats"), Icon: MessageCircle },
    { href: "/more", label: t("more"), Icon: LayoutGrid },
  ];
  return <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#dfd0b8] bg-[#fffaf0]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-8px_30px_rgba(48,33,29,0.08)] backdrop-blur">
    <div className="mx-auto flex w-full max-w-4xl items-center justify-around md:justify-center md:gap-12">
      {items.map(({ href, label, Icon }) => {
        const active = path === href || path.startsWith(href + "/");
        return <Link key={href} href={href} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-bold transition-colors md:flex-row md:gap-2 md:px-5 md:py-3 md:text-sm ${active ? "text-[#7F011F]" : "text-[#806b5d]"}`}>
          <Icon size={21} strokeWidth={active ? 2.5 : 1.8}/>
          <span>{label}</span>
        </Link>;
      })}
    </div>
  </nav>;
}
