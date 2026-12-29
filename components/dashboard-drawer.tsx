"use client";

import { useState } from "react";
import Link from "next/link";
import SignOutButton from "@/components/sign-out-button";

const groups = [
  { title: "Discover", items: [
    { label: "Home feed", href: "/home", detail: "Your IGM community" },
    { label: "Learning & Skills Centre", href: "/learning", detail: "Courses, guided paths and tutorial collections" },
    { label: "Explore", href: "/explore", detail: "People, businesses and content" },
    { label: "Chats", href: "/chats", detail: "Messages and workroom conversations" },
    { label: "Opportunities", href: "/opportunities", detail: "Find work and earning opportunities" },
    { label: "Marketplace", href: "/marketplace", detail: "Products, services and digital goods" },
    { label: "B2B marketplace", href: "/b2b", detail: "Suppliers, wholesale and RFQs" },
  ]},
  { title: "Workspaces", items: [
    { label: "Freelance workspace", href: "/freelancer", detail: "Services, clients and projects" },
    { label: "Service bookings", href: "/service-bookings", detail: "Appointments, requests and reviews" },
    { label: "Creator workspace", href: "/creator", detail: "Portfolio and collaborations" },
    { label: "Business workspace", href: "/businesses", detail: "Your business profiles and campaigns" },
    { label: "Seller workspace", href: "/seller", detail: "Storefront, listings and sales" },
    { label: "Affiliate centre", href: "/affiliate", detail: "Campaigns and referral links" },
    { label: "B2B activity", href: "/b2b/workspace", detail: "Enquiries, offers and orders" },
  ]},
  { title: "Account", items: [
    { label: "My profile", href: "/account", detail: "Profile and public presence" },
    { label: "Digital library", href: "/library", detail: "Your purchased downloads" },
    { label: "Notifications", href: "/notifications", detail: "Messages and account updates" },
    { label: "Pricing & membership", href: "/pricing", detail: "Plans and platform fees" },
  ]},
];

export default function DashboardDrawer({ isOwner = false, isAdmin = false }: { isOwner?: boolean; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false); const [expanded,setExpanded]=useState("Discover");
  return <>
    <button type="button" aria-label="Open workspace menu" onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#d8c9b2] bg-[#fffaf0] px-3 py-2 text-xs font-bold text-[#30211D] shadow-sm transition hover:border-[#7F011F] sm:px-4 sm:py-2.5 sm:text-sm">
      <span className="text-lg leading-none">☰</span><span className="hidden sm:inline">Workspace menu</span><span className="sm:hidden">Workspace</span>
    </button>
    {open && <div className="fixed inset-0 z-50">
      <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 h-full w-full bg-[#211714]/55 backdrop-blur-[2px]" />
      <aside role="dialog" aria-modal="true" aria-label="Workspace navigation" className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#e7d9c4] bg-[#F5EBD0] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#d8c9b2] pb-5">
          <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7F011F]">IGM navigation</p><h2 className="mt-2 text-2xl font-black text-[#30211D]">Your workspace</h2><p className="mt-1 text-sm text-[#705c50]">Explore and manage IGM from one organised menu.</p></div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#d8c9b2] text-xl text-[#30211D] hover:bg-white">×</button>
        </div>
        <nav className="flex-1 py-5">
          {groups.map(group => <section key={group.title} className="mb-3 overflow-hidden rounded-2xl border border-[#dfceb2] bg-[#fffaf0]"><button type="button" onClick={()=>setExpanded(expanded===group.title?"":group.title)} aria-expanded={expanded===group.title} className="flex w-full items-center justify-between px-4 py-4 text-left"><span className="text-sm font-extrabold text-[#30211D]">{group.title}</span><span className="text-lg text-[#7F011F]">{expanded===group.title?"−":"+"}</span></button>{expanded===group.title&&<div className="space-y-1 border-t border-[#eadfcf] p-2">{group.items.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 transition hover:bg-[#F5EBD0]"><span className="block text-sm font-bold text-[#30211D]">{item.label}</span><span className="mt-0.5 block text-xs text-[#806b5d]">{item.detail}</span></Link>)}</div>}</section>)}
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
