import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import IGMGlobeMark from "@/components/igm-globe-mark";
import Link from "next/link";
import IGMSocialNav from "@/components/igm-social-nav";
import IGMCreatePostForm from "@/components/igm-create-post-form";

export default async function CreatePage(){
 const db:any=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user) redirect("/login");
 const {data:profile}=await db.from("profiles").select("full_name,username,avatar_url").eq("id",user.id).maybeSingle();
 return <main className="min-h-screen bg-[#F5EBD0] px-4 pb-28 text-[#30211D] sm:px-6">
  <div className="mx-auto max-w-3xl">
   <header className="flex items-center justify-between border-b border-[#d8c9b2] py-4">
    <Link href="/home" className="flex items-center gap-3"><IGMGlobeMark size={40}/><span className="text-sm font-black">INTER GLOBAL MARKETING</span></Link>
    <Link href="/home" className="text-sm font-bold text-[#7F011F]">Back to Home</Link>
   </header>
   <section className="mx-auto mt-8 max-w-2xl">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#98784e]">Create a post</p>
    <h1 className="mt-2 text-3xl font-black">Share what's on your mind.</h1>
    <p className="mt-2 text-sm leading-6 text-[#806b5d]">Not every post has to be about business. Share a thought, an update, an idea or something you'd like the community to discuss.</p>
    <IGMCreatePostForm userId={user.id} profile={profile}/>
   </section>
  </div>
  <IGMSocialNav profileUsername={profile?.username??null}/>
 </main>;
}
