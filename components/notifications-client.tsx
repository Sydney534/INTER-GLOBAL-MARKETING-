"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Notification={id:string;notification_type:string;title:string;body:string;target_url:string;is_read:boolean;created_at:string};
export default function NotificationsClient({items}:{items:Notification[]}){
 const [busy,setBusy]=useState<string|null>(null);\n const [prefs,setPrefs]=useState({messageNotifications:true,bookingNotifications:true,marketingNotifications:false});\n useEffect(()=>{const read=()=>{try{const p=JSON.parse(localStorage.getItem("igm-settings-v1")||"{}");setPrefs({messageNotifications:p.messageNotifications!==false,bookingNotifications:p.bookingNotifications!==false,marketingNotifications:p.marketingNotifications===true});}catch{}};read();window.addEventListener("igm-settings-change",read);window.addEventListener("storage",read);return()=>{window.removeEventListener("igm-settings-change",read);window.removeEventListener("storage",read)}},[]);
 const [error,setError]=useState("");
 const router=useRouter();
 async function markRead(id:string){
  setBusy(id);setError("");
  const supabase=createClient();
  const {error:e}=await supabase.from("notifications").update({is_read:true}).eq("id",id);
  setBusy(null);if(e){setError(e.message);return;}router.refresh();
 }
 async function openNotification(n:Notification){
  if(!n.is_read){
   setBusy(n.id);setError("");
   const supabase=createClient();
   const {error:e}=await supabase.from("notifications").update({is_read:true}).eq("id",n.id);
   setBusy(null);if(e){setError(e.message);return;}
  }
  router.push(n.target_url);
 }
 async function markAll(){
  setBusy("all");setError("");
  const supabase=createClient();
  const {error:e}=await supabase.from("notifications").update({is_read:true}).eq("is_read",false);
  setBusy(null);if(e){setError(e.message);return;}router.refresh();
 }
 const visibleItems=items.filter(n=>{const t=(n.notification_type||"").toLowerCase();if(/message|chat/.test(t))return prefs.messageNotifications;if(/booking|service/.test(t))return prefs.bookingNotifications;if(/market|promotion|campaign|product_news/.test(t))return prefs.marketingNotifications;return true;});\n const unread=visibleItems.filter(x=>!x.is_read).length;
 return <section className="mt-7">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-600">{unread} unread notification{unread===1?"":"s"}</p></div><button onClick={markAll} disabled={!unread||busy!==null} className="rounded-xl border border-[#E7DCC4] bg-white px-4 py-2.5 text-sm font-bold text-[#30211D] disabled:opacity-50">{busy==="all"?"Updating...":"Mark all as read"}</button></div>
  {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
  <div className="mt-4 grid gap-3">{visibleItems.length===0?<div className="rounded-2xl border border-dashed border-[#C49A55] bg-[#FFFDF9] p-8"><h2 className="text-lg font-black text-[#30211D]">You're all caught up</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">New opportunity, marketplace and account updates will appear here.</p></div>:visibleItems.map(n=><article key={n.id} className={`rounded-2xl border p-5 ${n.is_read?"border-[#E7DCC4] bg-white":"border-[#C49A55] bg-[#FFFDF9]"}`}>
   <div className="flex items-start gap-3"><span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${n.is_read?"bg-slate-300":"bg-[#7F011F]"}`}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold text-[#30211D]">{n.title}</h2><time className="text-xs text-[#75645B]">{new Date(n.created_at).toLocaleString()}</time></div><p className="mt-2 text-sm leading-6 text-[#75645B]">{n.body}</p><div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={()=>openNotification(n)} disabled={busy!==null} className="text-sm font-extrabold text-[#7F011F] underline underline-offset-4 disabled:opacity-50">Open related activity</button>{!n.is_read&&<button disabled={busy!==null} onClick={()=>markRead(n.id)} className="text-sm font-bold text-[#30211D] underline underline-offset-4 disabled:opacity-50">{busy===n.id?"Updating...":"Mark as read"}</button>}</div></div></div>
  </article>)}</div>
 </section>;
}
