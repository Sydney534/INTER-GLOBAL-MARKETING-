import {redirect} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import {ArrowLeft,AtSign,ShieldCheck} from "lucide-react";
export default async function EmailPreferencesPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 text-[#30211D]"><div className="mx-auto max-w-2xl">
 <Link href="/account/preferences" className="inline-flex items-center gap-2 text-sm font-bold text-[#7F011F]"><ArrowLeft size={16}/> Account preferences</Link>
 <section className="mt-7 rounded-[28px] border border-[#e4d6bf] bg-[#fffdf8] p-6 sm:p-8">
 <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#7F011F] text-[#F5EBD0]"><AtSign size={22}/></span>
 <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-[#98784e]">Sign-in details</p><h1 className="mt-2 text-3xl font-black">Email address</h1>
 <p className="mt-3 text-sm leading-6 text-[#75645B]">This is the email currently connected to your IGM account.</p>
 <div className="mt-6 rounded-2xl border border-[#e4d6bf] bg-[#fffaf0] p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#806b5d]">Current email</p><p className="mt-2 break-all font-bold">{user.email??"No email address available"}</p></div>
 <div className="mt-5 flex gap-3 rounded-2xl bg-[#f4eee3] p-4 text-sm leading-6 text-[#75645B]"><ShieldCheck className="mt-1 shrink-0 text-[#7F011F]" size={18}/><p>Email changes are not enabled here yet. They must be completed through a verified authentication flow so your account cannot be taken over.</p></div>
 </section></div></main>;
}