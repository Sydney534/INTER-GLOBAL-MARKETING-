import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import FreelancerProfileEditor from "@/components/freelancer-profile-editor";
import FreelancerServicePublisher from "@/components/freelancer-service-publisher";
export default async function FreelancerWorkspacePage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const [{data:profile},{data:items},{data:member},{data:role},{data:request},{data:listings}]=await Promise.all([
  supabase.from("freelancer_profiles").select("*").eq("user_id",user.id).maybeSingle(),
  supabase.from("freelancer_portfolio_items").select("id,title,description,category,project_url,completed_at,is_public").eq("freelancer_user_id",user.id).order("display_order").order("created_at",{ascending:false}),
  supabase.from("public_member_profiles").select("username").eq("id",user.id).maybeSingle(),
  supabase.from("user_roles").select("status").eq("user_id",user.id).eq("role","freelancer").eq("status","active").maybeSingle(),
  supabase.from("role_requests").select("status,created_at").eq("user_id",user.id).eq("requested_role","freelancer").order("created_at",{ascending:false}).limit(1).maybeSingle(),
  supabase.from("marketplace_listings").select("id,title,status,summary,created_at").eq("owner_user_id",user.id).eq("listing_type","service").order("created_at",{ascending:false}).limit(30)
 ]);
 return <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-4xl">
  <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link>
  <div className="mt-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Freelancer workspace</p><h1 className="mt-2 text-4xl font-black text-[#30211D]">Build your professional presence.</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[#75645B]">Create a public freelancer profile, showcase work samples and make your services easier for clients to discover.</p></div>
  <section className="mt-7 grid gap-3 sm:grid-cols-2"><Link href="/freelancers" className="rounded-2xl border border-[#C49A55] bg-white p-5 transition hover:shadow-md"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Talent directory</p><h2 className="mt-2 text-lg font-black text-[#30211D]">Discover freelancers</h2><p className="mt-1 text-sm leading-6 text-[#75645B]">Find professionals by skills, services and availability.</p><span className="mt-3 inline-block text-sm font-bold text-[#7F011F]">Browse talent →</span></Link><Link href="/projects" className="rounded-2xl border border-[#C49A55] bg-white p-5 transition hover:shadow-md"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Project workroom</p><h2 className="mt-2 text-lg font-black text-[#30211D]">Manage freelance projects</h2><p className="mt-1 text-sm leading-6 text-[#75645B]">Track client requests, conversations and delivery progress.</p><span className="mt-3 inline-block text-sm font-bold text-[#7F011F]">Open projects →</span></Link></section>
  {member?.username&&profile?.is_published&&<Link href={"/freelancers/"+member.username} className="mt-5 inline-flex rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-bold text-[#7F011F]">View public freelancer profile →</Link>}
  <FreelancerProfileEditor userId={user.id} initial={profile??null} items={items??[]}/>
  <FreelancerServicePublisher userId={user.id} username={member?.username??null} roleActive={!!role} requestStatus={request?.status??null} listings={listings??[]}/>
  <section className="mt-5 rounded-3xl border border-[#E7DCC4] bg-white p-6"><h2 className="text-xl font-black text-[#30211D]">Your projects</h2><p className="mt-2 text-sm text-[#75645B]">Review client requests, project conversations and delivery progress.</p><Link href="/projects" className="mt-4 inline-flex text-sm font-bold text-[#7F011F] underline">Open project workspace →</Link></section>
 </div></main>;
}