import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import FreelancerProfileEditor from "@/components/freelancer-profile-editor";
export default async function FreelancerWorkspacePage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const [{data:profile},{data:items},{data:member},{data:role}]=await Promise.all([
  supabase.from("freelancer_profiles").select("*").eq("user_id",user.id).maybeSingle(),
  supabase.from("freelancer_portfolio_items").select("id,title,description,category,project_url,completed_at,is_public").eq("freelancer_user_id",user.id).order("display_order").order("created_at",{ascending:false}),
  supabase.from("public_member_profiles").select("username").eq("id",user.id).maybeSingle(),
  supabase.from("user_roles").select("status").eq("user_id",user.id).eq("role","seller").eq("status","active").maybeSingle()
 ]);
 return <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-4xl">
  <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link>
  <div className="mt-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Freelancer workspace</p><h1 className="mt-2 text-4xl font-black text-[#30211D]">Build your professional presence.</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[#75645B]">Create a public freelancer profile, showcase work samples and make your services easier for clients to discover.</p></div>
  {member?.username&&profile?.is_published&&<Link href={"/freelancers/"+member.username} className="mt-5 inline-flex rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-bold text-[#7F011F]">View public freelancer profile →</Link>}
  <FreelancerProfileEditor userId={user.id} initial={profile??null} items={items??[]}/>
  <section className="mt-7 rounded-3xl border border-[#E7DCC4] bg-white p-6"><h2 className="text-xl font-black text-[#30211D]">Publish services for clients</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">Service listings are published through your individual seller workspace. Once seller access is active, create a service listing and add Basic, Standard and Premium packages.</p><Link href="/seller" className="mt-4 inline-flex rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">{role?"Open seller workspace":"Request seller access"} →</Link></section>
  <section className="mt-5 rounded-3xl border border-[#E7DCC4] bg-white p-6"><h2 className="text-xl font-black text-[#30211D]">Your projects</h2><p className="mt-2 text-sm text-[#75645B]">Review client requests, project conversations and delivery progress.</p><Link href="/projects" className="mt-4 inline-flex text-sm font-bold text-[#7F011F] underline">Open project workspace →</Link></section>
 </div></main>;
}