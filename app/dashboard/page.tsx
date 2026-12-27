import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/sign-out-button";

const shortcuts=[
 {title:"Find opportunities",description:"Browse paid tasks, freelance projects and jobs.",href:"/opportunities",tag:"Work"},
 {title:"Explore marketplace",description:"Discover physical products, digital goods and services.",href:"/marketplace",tag:"Trade"},
 {title:"Individual seller workspace",description:"Request seller access and publish listings under your own member profile.",href:"/seller",tag:"Sell"},
 {title:"Orders and enquiries",description:"Track purchase requests and talk with buyers or sellers.",href:"/transactions",tag:"Marketplace"},
 {title:"Notifications",description:"See new messages and marketplace order updates.",href:"/notifications",tag:"Updates"},
 {title:"My businesses",description:"Create and manage businesses under your IGM account.",href:"/businesses",tag:"Business"},
 {title:"Your profile",description:"Update your public details and preferences.",href:"/account",tag:"Account"},
 {title:"Pricing and plans",description:"Compare memberships, commissions, boosts and advertising.",href:"/pricing",tag:"IGM plans"}
];

export default async function DashboardPage(){
 const configured=process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!configured)return <main className="min-h-screen bg-slate-50 px-6 py-20"><div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8"><h1 className="text-3xl font-black text-slate-950">Dashboard setup</h1><p className="mt-4 leading-7 text-slate-600">Add the IGM Supabase environment variables to enable private member data.</p><Link href="/register" className="mt-7 inline-flex rounded-xl bg-slate-950 px-6 py-3 font-bold text-white">Create an account</Link></div></main>;
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const [{data:profile},{data:roles},{data:ownerRecord},{count:applicationsCount},{count:businessCount},{count:requestsCount},{count:ordersCount},{count:enquiriesCount},{count:unreadNotificationsCount}]=await Promise.all([
  supabase.from("profiles").select("full_name,username,preferred_currency").eq("id",user.id).maybeSingle(),
  supabase.from("user_roles").select("role,status").eq("user_id",user.id).eq("status","active"),
  supabase.from("platform_owners").select("user_id").eq("user_id",user.id).maybeSingle(),
  supabase.from("opportunity_applications").select("id",{count:"exact",head:true}).eq("applicant_user_id",user.id),
  supabase.from("businesses").select("id",{count:"exact",head:true}).eq("owner_user_id",user.id),
  supabase.from("role_requests").select("id",{count:"exact",head:true}).eq("user_id",user.id),
  supabase.from("marketplace_orders").select("id",{count:"exact",head:true}).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
  supabase.from("marketplace_enquiries").select("id",{count:"exact",head:true}).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
  supabase.from("notifications").select("id",{count:"exact",head:true}).eq("is_read",false)
 ]);
 const name=profile?.full_name||user.email?.split("@")[0]||"Member";
 const activeRoles=(roles??[]).map(x=>x.role.replaceAll("_"," "));
 const isAdmin=roles?.some(x=>x.role==="admin");
 return <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-950 md:px-8 md:py-10"><div className="mx-auto max-w-7xl">
  <header className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-950 text-sm font-black text-white">IGM</div><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Member workspace</p><p className="font-extrabold">INTER GLOBAL MARKETING</p></div></div><SignOutButton/></header>
  <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10"><p className="text-xs font-bold uppercase tracking-widest text-slate-300">Your dashboard</p><h1 className="mt-3 text-3xl font-black md:text-4xl">Welcome, {name}</h1><p className="mt-2 break-all text-sm text-slate-300">{user.email}</p><div className="mt-5 flex flex-wrap gap-2">{activeRoles.length?activeRoles.map(r=><span key={r} className="rounded-full border border-slate-600 px-3 py-1.5 text-xs font-bold capitalize text-slate-100">{r}</span>):<span className="rounded-full border border-slate-600 px-3 py-1.5 text-xs font-bold text-slate-100">Individual member</span>}</div></section>
  <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Applications submitted</p><p className="mt-2 text-3xl font-black">{applicationsCount??0}</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Your businesses</p><p className="mt-2 text-3xl font-black">{businessCount??0}</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Role requests</p><p className="mt-2 text-3xl font-black">{requestsCount??0}</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Marketplace orders</p><p className="mt-2 text-3xl font-black">{ordersCount??0}</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Enquiries</p><p className="mt-2 text-3xl font-black">{enquiriesCount??0}</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Unread notifications</p><p className="mt-2 text-3xl font-black">{unreadNotificationsCount??0}</p><Link href="/notifications" className="mt-2 inline-block text-xs font-bold text-[#7F011F] underline">View updates</Link></article></section>
  {ownerRecord&&<Link href="/owner" className="mt-5 flex items-center justify-between rounded-2xl border border-slate-300 bg-white p-5 shadow-sm hover:border-slate-500"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Private founder access</p><p className="mt-1 text-lg font-extrabold">Open IGM Owner Headquarters</p><p className="mt-1 text-sm text-slate-600">Platform oversight and highest-level controls.</p></div><span className="text-2xl">→</span></Link>}
  {isAdmin&&<Link href="/admin" className="mt-3 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Staff workspace</p><p className="mt-1 font-extrabold">Open Administrator Review Centre</p><p className="mt-1 text-sm text-slate-600">Review account requests and marketplace submissions.</p></div><span className="text-xl">→</span></Link>}
  <section className="mt-8"><div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Get things done</p><h2 className="mt-1 text-2xl font-black">Your workspace</h2></div><Link href="/account" className="text-sm font-bold text-slate-700 underline">Edit profile</Link></div><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shortcuts.map(s=><Link key={s.href} href={s.href} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-400"><span className="text-xs font-bold uppercase tracking-widest text-slate-500">{s.tag}</span><h3 className="mt-3 text-lg font-extrabold">{s.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{s.description}</p><p className="mt-5 text-sm font-bold text-slate-800">Open section →</p></Link>)}</div></section>
  <footer className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500">A World of Opportunities.</footer>
 </div></main>;
}
