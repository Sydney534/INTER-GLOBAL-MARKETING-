"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, PlusSquare, MessageCircle, UserRound } from "lucide-react";
const items=[{href:"/home",label:"Home",Icon:Home},{href:"/explore",label:"Explore",Icon:Compass},{href:"/create",label:"Create",Icon:PlusSquare},{href:"/chats",label:"Chats",Icon:MessageCircle},{href:profileUsername?"/members/"+profileUsername:"/account",label:"Profile",Icon:UserRound}];
export default function IGMSocialNav({profileUsername}:{profileUsername:string|null}){const path=usePathname();return <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#dfd0b8] bg-[#fffaf0]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur md:hidden"><div className="mx-auto flex max-w-xl items-center justify-around">{items.map(({href,label,Icon})=>{const active=path===href||path.startsWith(href+"/");return <Link key={href} href={href} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-bold ${active?"text-[#7F011F]":"text-[#806b5d]"}`}><Icon size={21} strokeWidth={active?2.5:1.8}/><span>{label}</span></Link>})}</div></nav>}
