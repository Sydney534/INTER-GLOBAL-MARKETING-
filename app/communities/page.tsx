import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import IGMSocialNav from "@/components/igm-social-nav";
import {Users,Plus,Compass,Handshake} from "lucide-react";

async function createCommunity(form:FormData){
 "use server";
 const db:any=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 const name=String(form.get("name")??"").trim();const description=String(form.get("description")??"").trim();const discipline=String(form.get("discipline")??"General").trim()||"General";
 const slugBase=name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,55);const slug=slugBase+"-"+crypto.randomUUID().slice(0,6);
 const {data,error}=await db.from("igm_creative_communities").insert({name,slug,description,discipline,created_by:user.id}).select("id").single();
 if(error)throw new Error(error.message);
 const {error:memberError}=await db.from("igm_community_members").insert({community_id:data.id,user_id:user.id,member_role:"owner"});
 if(memberError)throw new Error(memberError.message);
 redirect("/communities/"+slug);
}
export default async function CommunitiesPage({searchParams}:{searchParams:Promise<{q?:string}>}){
 const {q=""}=await searchParams;const db:any=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 let query=db.from("igm_creative_communities").select("id,name,slug,description,discipline,created_by,created_at").eq("is_public",true).order("created_at",{ascending:false}).limit(60);
 if(q.trim())query=query.or("name.ilike.%"+q.trim().replace(/[,%()]/g," ")+"%,description.ilike.%"+q.trim().replace(/[,%()]/g," ")+"%,discipline.ilike.%"+q.trim().replace(/[,%()]/g," ")+"%");
 const {data:communities}=await query;const ids=(communities??[]).map((c:any)=>c.id);
 const [{data:members},{data:posts},{data:profiles}]=await Promise.all([
 ids.length?db.from("igm_community_members").select("community_id,user_id").in("community_id",ids):Promise.resolve({data:[]}),
 ids.length?db.from("igm_community_posts").select("community_id").in("community_id",ids):Promise.resolve({data:[]}),
 ids.length?db.from("public_member_profiles").select("id,username,full_name").in("id",[...new Set((communities??[]).map((c:any)=>c.created_by))]):Promise.resolve({data:[]})
 ]);
 const memberCounts=new Map<string,number>();for(const m of members??[])memberCounts.set(m.community_id,(memberCounts.get(m.community_id)??0)+1);
 const postCounts=new Map<string,number>();for(const p of posts??[])postCounts.set(p.community_id,(postCounts.get(p.community_id)??0)+1);
 const mine=new Set((members??[]).filter((m:any)=>m.user_id===user.id).map((m:any)=>m.community_id));
 const owners=new Map((profiles??[]).map((p:any)=>[p.id,p]));
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 pb-28 text-[#30211D] md:px-8"><div className="mx-auto max-w-5xl">
 <Link href="/explore" className="text-sm font-bold text-[#7F011F]">← Explore</Link>
 <header className="mt-6 rounded-[2rem] bg-[#30211D] p-7 text-[#F5EBD0] md:p-9"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#C49A55]">Make things together</p><h1 className="mt-2 text-3xl font-black md:text-4xl">Creative communities</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#dfcdb6]">Find your people, share ideas and works in progress, ask questions, and team up on creative projects. Open to every IGM member.</p><div className="mt-5 flex flex-wrap gap-3"><a href="#create-community" className="inline-flex items-center gap-2 rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white"><Plus size={16}/> Create a community</a><Link href="/explore" className="inline-flex items-center gap-2 rounded-full border border-[#bda78f] px-5 py-3 text-sm font-bold"><Compass size={16}/> Discover creatives</Link></div></header>
 <form className="mt-6 flex gap-2"><input name="q" defaultValue={q} placeholder="Search communities or creative disciplines" className="min-w-0 flex-1 rounded-2xl border border-[#dfd0b8] bg-white px-4 py-3 text-sm outline-none"/><button className="rounded-2xl bg-[#7F011F] px-5 text-sm font-bold text-white">Search</button></form>
 <section className="mt-7"><div className="flex items-end justify-between"><div><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Find your circle</p><h2 className="mt-1 text-2xl font-black">Explore communities</h2></div><span className="text-sm text-[#75645B]">{communities?.length??0} communities</span></div>
 <div className="mt-4 grid gap-4 md:grid-cols-2">{(communities??[]).map((c:any)=>{const owner:any=owners.get(c.created_by);return <Link key={c.id} href={"/communities/"+c.slug} className="rounded-3xl border border-[#e3d5bf] bg-white p-5 transition hover:border-[#7F011F]"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#7F011F]">{c.discipline}</span><Users size={19} className="text-[#C49A55]"/></div><h3 className="mt-3 text-xl font-black">{c.name}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-[#75645B]">{c.description||"A space for people who enjoy creating and sharing."}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eee3d2] pt-3 text-xs text-[#75645B]"><span>{memberCounts.get(c.id)??0} members · {postCounts.get(c.id)??0} posts</span><span>By {owner?.full_name||owner?.username||"IGM member"}</span></div>{mine.has(c.id)&&<p className="mt-3 text-xs font-extrabold text-[#7F011F]">You're a member</p>}</Link>})}</div>
 {!communities?.length&&<div className="mt-4 rounded-3xl border border-dashed border-[#cdbb9f] bg-white p-10 text-center"><Users size={32} className="mx-auto text-[#C49A55]"/><h3 className="mt-3 text-xl font-black">Start the first circle</h3><p className="mt-2 text-sm text-[#75645B]">Create a community for a creative interest, discipline or project.</p></div>}</section>
 <section id="create-community" className="mt-8 rounded-3xl border border-[#e3d5bf] bg-white p-6 md:p-8"><div className="flex items-center gap-3"><Plus className="text-[#7F011F]"/><div><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Start something</p><h2 className="text-xl font-black">Create a community</h2></div></div><form action={createCommunity} className="mt-5 grid gap-3 sm:grid-cols-2"><input name="name" required minLength={3} maxLength={80} placeholder="Community name" className="rounded-xl border border-[#d8c9b2] px-4 py-3 text-sm"/><input name="discipline" maxLength={80} placeholder="Discipline (e.g. Photography)" className="rounded-xl border border-[#d8c9b2] px-4 py-3 text-sm"/><textarea name="description" required maxLength={2000} rows={3} placeholder="What brings this community together?" className="rounded-xl border border-[#d8c9b2] px-4 py-3 text-sm sm:col-span-2"/><button className="rounded-full bg-[#7F011F] px-6 py-3 text-sm font-extrabold text-white sm:col-span-2">Create community</button></form></section>
 </div><IGMSocialNav/></main>;
}
