import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import FreelancerProfileEditor from "@/components/freelancer-profile-editor";
import FreelancerServicePublisher from "@/components/freelancer-service-publisher";

export default async function FreelancerWorkspacePage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 const [{data:profile},{data:items},{data:member},{data:role},{data:request},{data:listings}] = await Promise.all([
  supabase.from("freelancer_profiles").select("*").eq("user_id",user.id).maybeSingle(),
  supabase.from("freelancer_portfolio_items").select("id,title,description,category,project_url,completed_at,is_public").eq("freelancer_user_id",user.id).order("display_order").order("created_at",{ascending:false}),
  supabase.from("public_member_profiles").select("username").eq("id",user.id).maybeSingle(),
  supabase.from("user_roles").select("status").eq("user_id",user.id).eq("role","freelancer").eq("status","active").maybeSingle(),
  supabase.from("role_requests").select("status,created_at").eq("user_id",user.id).eq("requested_role","freelancer").order("created_at",{ascending:false}).limit(1).maybeSingle(),
  supabase.from("marketplace_listings").select("id,title,status,summary,created_at").eq("owner_user_id",user.id).eq("listing_type","service").order("created_at",{ascending:false}).limit(30)
 ]);
 const activeRole=!!role;
 const status=activeRole?"Active freelancer":request?.status==="pending"?"Application under review":request?.status==="rejected"?"Application not approved":"Freelancer access not active";
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 text-[#30211D] md:px-8 md:py-12"><div className="mx-auto max-w-6xl">
  <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Member dashboard</Link>
  <header className="mt-7 overflow-hidden rounded-[2rem] bg-[#30211D] p-7 text-[#F5EBD0] shadow-sm md:p-10">
   <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#C49A55]">IGM department · Freelance & projects</p>
   <div className="mt-3 flex flex-wrap items-end justify-between gap-5"><div className="max-w-2xl"><h1 className="text-3xl font-black md:text-4xl">Freelance control centre</h1><p className="mt-3 text-sm leading-7 text-[#dfcdb6]">Manage your professional profile, services, client work and projects from one workspace.</p></div><span className="rounded-full border border-[#9c846e] px-4 py-2 text-xs font-bold text-[#F5EBD0]">{status}</span></div>
  </header>
  <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
   <Link href="#profile" className="rounded-2xl border border-[#C49A55] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#98784e]">01 · Your presence</p><h2 className="mt-2 text-lg font-black">Profile & portfolio</h2><p className="mt-1 text-sm leading-6 text-[#75645B]">Build your profile and showcase completed work.</p><span className="mt-3 inline-block text-sm font-bold text-[#7F011F]">Manage profile ↓</span></Link>
   <Link href="#services" className="rounded-2xl border border-[#E7DCC4] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#98784e]">02 · What you offer</p><h2 className="mt-2 text-lg font-black">Services & packages</h2><p className="mt-1 text-sm leading-6 text-[#75645B]">Publish and manage the services clients can request.</p><span className="mt-3 inline-block text-sm font-bold text-[#7F011F]">Manage services ↓</span></Link>
   <Link href="/projects" className="rounded-2xl border border-[#E7DCC4] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#98784e]">03 · Client delivery</p><h2 className="mt-2 text-lg font-black">Projects & workroom</h2><p className="mt-1 text-sm leading-6 text-[#75645B]">Track requests, client conversations and delivery progress.</p><span className="mt-3 inline-block text-sm font-bold text-[#7F011F]">Open projects →</span></Link>
  </section>
  <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7DCC4] bg-[#fffaf0] p-5"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#98784e]">IGM talent network</p><h2 className="mt-1 text-lg font-black">Discover other professionals</h2><p className="mt-1 text-sm text-[#75645B]">Browse freelancer profiles when you need to hire or collaborate.</p></div><Link href="/freelancers" className="rounded-full bg-[#7F011F] px-5 py-3 text-sm font-extrabold text-white">Browse talent →</Link></section>
  {member?.username&&profile?.is_published&&<div className="mt-5"><Link href={"/freelancers/"+member.username} className="text-sm font-bold text-[#7F011F] underline">View your public freelancer profile ↗</Link></div>}
  <section id="profile" className="mt-10 scroll-mt-6"><div className="mb-4 border-b border-[#d8c9b2] pb-3"><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#7F011F]">01 · Your professional presence</p><h2 className="mt-1 text-2xl font-black">Profile & portfolio</h2></div><FreelancerProfileEditor userId={user.id} initial={profile??null} items={items??[]}/></section>
  <section id="services" className="mt-10 scroll-mt-6"><div className="mb-4 border-b border-[#d8c9b2] pb-3"><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#7F011F]">02 · Your offerings</p><h2 className="mt-1 text-2xl font-black">Services & packages</h2><p className="mt-1 text-sm text-[#75645B]">Create and maintain the services clients can discover.</p></div><FreelancerServicePublisher userId={user.id} username={member?.username??null} roleActive={activeRole} requestStatus={request?.status??null} listings={listings??[]}/></section>
 </div></main>;
}
