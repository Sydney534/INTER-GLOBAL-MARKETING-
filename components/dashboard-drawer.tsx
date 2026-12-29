"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Bell, Menu, X, Settings, UserCog, CreditCard, ShieldCheck, CircleHelp, FileText, LogOut, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import SignOutButton from "@/components/sign-out-button";
import { useIGMLocale } from "@/components/use-igm-locale";

export default function DashboardDrawer({ isOwner = false, isAdmin = false }: { isOwner?: boolean; isAdmin?: boolean }) {
  const {t} = useIGMLocale();
  const accountItems = [
    { label: t("settings"), href: "/settings", Icon: Settings },
    { label: t("accountPreferences"), href: "/account", Icon: UserCog },
    { label: t("billing"), href: "/pricing", Icon: CreditCard },
    { label: t("privacy"), href: "/account/verification", Icon: ShieldCheck },
    { label: t("help"), href: "/account", Icon: CircleHelp },
    { label: t("terms"), href: "/account", Icon: FileText },
  ];
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let active = true;
    const db: any = createClient();
    async function refresh() {
      const { data: { user } } = await db.auth.getUser();
      if (!user || !active) return;
      const { data } = await db.from("notifications").select("id").eq("user_id", user.id).eq("is_read", false).limit(99);
      if (active) setUnread(data?.length ?? 0);
    }
    refresh();
    const timer = setInterval(refresh, 20000);
    return () => { active = false; clearInterval(timer); };
  }, []);

  return <>
    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
      <Link href="/explore" aria-label={t("search")} title={t("search")} className="relative grid h-10 w-10 place-items-center rounded-full border border-[#d8c9b2] bg-[#fffaf0] text-[#30211D] transition hover:border-[#7F011F] hover:text-[#7F011F]">
        <Search size={19} />
      </Link>
      <Link href="/notifications" aria-label={t("notifications")} title={t("notifications")} className="relative grid h-10 w-10 place-items-center rounded-full border border-[#d8c9b2] bg-[#fffaf0] text-[#30211D] transition hover:border-[#7F011F] hover:text-[#7F011F]">
        <Bell size={19} />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#7F011F] px-1 text-[9px] font-black text-white">{unread > 9 ? "9+" : unread}</span>}
      </Link>
      <button type="button" aria-label={t("accountMenu")} onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-[#d8c9b2] bg-[#fffaf0] text-[#30211D] transition hover:border-[#7F011F] hover:text-[#7F011F]">
        <Menu size={21} />
      </button>
    </div>
    {open && <div className="fixed inset-0 z-[100]">
      <button aria-label={t("closeMenu")} onClick={() => setOpen(false)} className="absolute inset-0 h-full w-full bg-[#160f0d]/70 backdrop-blur-sm" />
      <aside role="dialog" aria-modal="true" aria-label={t("accountMenu")} className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#5a4840] bg-[#211714] p-5 text-[#F5EBD0] shadow-2xl sm:p-7">
        <div className="mb-6 flex items-center justify-between border-b border-[#57443E] pb-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#C49A55]">INTER GLOBAL MARKETING</p>
            <h2 className="mt-2 text-2xl font-black">{t("accountMenu")}</h2>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full border border-[#6b574c] text-[#F5EBD0] transition hover:bg-white/10"><X size={20}/></button>
        </div>
        <nav className="overflow-hidden rounded-[26px] border border-[#493a34] bg-[#1b1311]">
          {accountItems.map(({ label, href, Icon }) => <Link key={label} href={href} onClick={() => setOpen(false)} className="group flex min-h-[76px] items-center gap-4 px-5 py-4 transition hover:bg-white/[0.06]">
            <Icon size={22} strokeWidth={1.9} className="shrink-0 text-[#F5EBD0]"/>
            <span className="flex-1 text-[15px] font-semibold text-[#F5EBD0]">{label}</span>
            <ChevronRight size={20} className="text-[#a9978d] transition group-hover:translate-x-0.5 group-hover:text-[#C49A55]"/>
          </Link>)}
          <div className="mx-5 border-t border-[#493a34]"/>
          <div className="flex min-h-[76px] items-center gap-4 px-5 py-4">
            <LogOut size={22} className="shrink-0 text-[#F5EBD0]"/>
            <div className="flex-1"><SignOutButton /></div>
            <ChevronRight size={20} className="text-[#a9978d]"/>
          </div>
        </nav>
        {(isOwner || isAdmin) && <section className="mt-6">
          <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[.18em] text-[#C49A55]">{t("restricted")}</p>
          <div className="space-y-2">
            {isOwner && <Link href="/owner" onClick={() => setOpen(false)} className="block rounded-2xl border border-[#8f7143] bg-[#30211D] px-4 py-3"><span className="block font-bold">{t("ownerHeadquarters")}</span><span className="mt-1 block text-xs text-[#d9c6a7]">{t("ownerDescription")}</span></Link>}
            {isAdmin && <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-2xl border border-[#57443E] bg-[#30211D] px-4 py-3"><span className="block font-bold">{t("adminCentre")}</span><span className="mt-1 block text-xs text-[#d9c6a7]">{t("adminDescription")}</span></Link>}
          </div>
        </section>}
      </aside>
    </div>}
  </>;
}
