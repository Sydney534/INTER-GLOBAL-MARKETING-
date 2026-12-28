"use client";

import { useState } from "react";
import Link from "next/link";
import SignOutButton from "@/components/sign-out-button";

const groups = [
  {
    title: "Social & discover",
    items: [
      { label: "Home feed", href: "/home", detail: "Community updates and showcases" },
      { label: "Explore IGM", href: "/explore", detail: "Find people, businesses and content" },
      { label: "Chats", href: "/chats", detail: "Private messages and workroom conversations" },
      { label: "Opportunities", href: "/opportunities", detail: "Tasks, jobs, applications and saved opportunities" },
      { label: "Marketplace", href: "/marketplace", detail: "Products, digital goods and services" },
      { label: "B2B marketplace", href: "/b2b", detail: "Verified businesses, suppliers, wholesale and RFQs" },
      { label: "Affiliate campaigns", href: "/affiliate", detail: "Discover campaigns and manage referral links" },
      { label: "Creator marketplace", href: "/creators", detail: "Discover creators and brand collaboration campaigns" },
    ],
  },
  {
    title: "Your workspaces",
    items: [
      { label: "Freelance & projects", href: "/freelancer", detail: "Freelancer profile, services, clients and project work" },
      { label: "Creator workspace", href: "/creator", detail: "Creator profile, portfolio and campaign applications" },
      { label: "Creator campaign centre", href: "/business/creators", detail: "Publish and manage brand collaborations" },
      { label: "Business workspace", href: "/businesses", detail: "Your business profiles and workspaces" },
      { label: "B2B activity centre", href: "/b2b/workspace", detail: "Supplier enquiries, quotations, negotiations and orders" },
      { label: "Seller workspace", href: "/seller", detail: "Storefront, listings, inventory and sales" },
      { label: "Orders & enquiries", href: "/transactions", detail: "Purchases, service requests and conversations" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "My profile", href: "/account", detail: "Personal details and preferences" },
      { label: "Digital library", href: "/library", detail: "Your purchased downloads" },
      { label: "Notifications", href: "/notifications", detail: "Messages and account updates" },
      { label: "Pricing & membership", href: "/pricing", detail: "Plans, commissions and promotions" },
    ],
  },
];

export default function DashboardDrawer({ isOwner = false, isAdmin = false }: { isOwner?: boolean; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" aria-label="Open workspace menu" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-[#d8c9b2] bg-[#fffaf0] px-4 py-2.5 text-sm font-bold text-[#30211D] shadow-sm transition hover:border-[#7F011F]">
      <span className="text-lg leading-none">☰</span><span>Workspace menu</span>
    </button>
    {open && <div className="fixed inset-0 z-50">
      <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 h-full w-full bg-[#211714]/55 backdrop-blur-[2px]" />
      <aside role="dialog" aria-modal="true" aria-label="Workspace navigation" className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#e7d9c4] bg-[#F5EBD0] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#d8c9b2] pb-5">
          <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7F011F]">IGM navigation</p><h2 className="mt-2 text-2xl font-black text-[#30211D]">Your workspace</h2><p className="mt-1 text-sm text-[#705c50]">Explore and manage IGM from one organised menu.</p></div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#d8c9b2] text-xl text-[#30211D] hover:bg-white">×</button>
        </div>
        <nav className="flex-1 py-5">
          {groups.map(group => <section key={group.title} className="mb-6">
            <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">{group.title}</p>
            <div className="space-y-2">{group.items.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="block rounded-2xl border border-[#e2d2ba] bg-[#fffaf0] px-4 py-3 transition hover:border-[#7F011F] hover:shadow-sm"><span className="block font-bold text-[#30211D]">{item.label}</span><span className="mt-0.5 block text-xs text-[#806b5d]">{item.detail}</span></Link>)}</div>
          </section>)}
          {(isOwner || isAdmin) && <section className="mb-6"><p className="mb-3 text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">Restricted access</p><div className="space-y-2">
            {isOwner && <Link href="/owner" onClick={() => setOpen(false)} className="block rounded-2xl border border-[#C49A55]/60 bg-[#30211D] px-4 py-3 text-[#F5EBD0]"><span className="block font-bold">Owner Headquarters</span><span className="mt-0.5 block text-xs text-[#e4cfaa]">Platform-wide controls</span></Link>}
            {isAdmin && <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-2xl border border-[#e2d2ba] bg-[#fffaf0] px-4 py-3"><span className="block font-bold text-[#30211D]">Administrator Review Centre</span><span className="mt-0.5 block text-xs text-[#806b5d]">Reviews and moderation</span></Link>}
          </div></section>}
        </nav>
        <div className="border-t border-[#d8c9b2] pt-5"><SignOutButton /></div>
      </aside>
    </div>}
  </>;
}
