import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountForm from "@/components/account-form";
import AvatarUploader from "@/components/avatar-uploader";

export default async function AccountPage(){
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)redirect("/login");
  const {data:profile}=await supabase.from("profiles").select("full_name,username,avatar_url,country_code,preferred_currency,preferred_language,bio").eq("id",user.id).maybeSingle();
  return <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-3xl">
    <Link href="/dashboard" className="text-sm font-semibold text-slate-600">← Dashboard</Link>
    <p className="mt-8 text-xs font-bold uppercase tracking-widest text-slate-500">Account settings</p>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-black text-slate-950">Your profile</h1><Link href={profile?.username?"/members/"+profile.username:"/members/"+user.id} className="rounded-full bg-[#30211D] px-4 py-2 text-xs font-bold text-[#F5EBD0]">View public profile →</Link></div>
    <p className="mt-2 text-sm leading-6 text-slate-600">Manage the public details and regional preferences attached to your IGM account.</p>
    <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Login email</p><p className="mt-1 break-all font-semibold text-slate-900">{user.email}</p><p className="mt-2 text-xs text-slate-500">Email changes and password security are managed separately.</p></div>
    <div className="mt-5"><Link href="/account/creative" className="inline-flex rounded-full border border-[#7F011F] px-5 py-3 text-sm font-bold text-[#7F011F]">Creative profile & portfolio →</Link></div>
    <div className="mt-5"><Link href="/account/verification" className="inline-flex rounded-full border border-[#C49A55] bg-[#30211D] px-5 py-3 text-sm font-bold text-[#F5EBD0]">Request profile verification →</Link></div><AvatarUploader userId={user.id} initialUrl={profile?.avatar_url??null} displayName={profile?.full_name??profile?.username??user.email??"Member"}/><AccountForm userId={user.id} initial={profile??{full_name:null,username:null,country_code:null,preferred_currency:"USD",preferred_language:"en",bio:null}}/>
  </div></main>;
}
