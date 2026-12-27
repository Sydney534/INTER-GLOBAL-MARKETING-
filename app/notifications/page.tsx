import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NotificationsClient from "@/components/notifications-client";

export default async function NotificationsPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data}=await supabase.from("notifications").select("id,notification_type,title,body,target_url,is_read,created_at").order("created_at",{ascending:false}).limit(100);
 return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 md:px-8 md:py-12"><div className="mx-auto max-w-4xl">
  <Link href="/dashboard" className="text-sm font-bold text-slate-700">← Dashboard</Link>
  <header className="mt-7"><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Member updates</p><h1 className="mt-2 text-3xl font-black md:text-4xl">Notifications</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Important messages about your marketplace enquiries and purchase requests.</p></header>
  <NotificationsClient items={data??[]}/>
 </div></main>;
}
