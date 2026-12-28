"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import {ImagePlus, Send, X} from "lucide-react";

export default function IGMCreatePostForm({userId,profile}:{userId:string;profile:any}){
 const [content,setContent]=useState("");
 const [visibility,setVisibility]=useState("public");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const router=useRouter();
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();const body=content.trim();if(!body)return;
  setBusy(true);setError("");
  const db:any=createClient();
  const {error:insertError}=await db.from("igm_posts").insert({author_user_id:userId,post_type:"update",content:body,visibility});
  if(insertError){setError(insertError.message);setBusy(false);return;}
  router.push("/home");router.refresh();
 }
 const name=profile?.full_name||profile?.username||"You";
 return <form onSubmit={submit} className="mt-6 overflow-hidden rounded-3xl border border-[#dfd0b8] bg-white shadow-[0_12px_32px_rgba(48,33,29,.07)]">
  <div className="flex items-center gap-3 border-b border-[#eee3d2] bg-[#fffaf0] px-5 py-4">
   <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F5EBD0] font-black text-[#7F011F]">{profile?.avatar_url?<img src={profile.avatar_url} alt="" className="h-full w-full object-cover"/>:name.slice(0,1).toUpperCase()}</div>
   <div className="min-w-0"><p className="truncate text-sm font-extrabold">{name}</p><label htmlFor="post-visibility" className="sr-only">Who can see this post?</label><select id="post-visibility" value={visibility} onChange={e=>setVisibility(e.target.value)} className="mt-1 rounded-full border border-[#e3d5bf] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#806b5d]"><option value="public">Everyone</option><option value="followers">Followers</option><option value="private">Only me</option></select></div>
  </div>
  <div className="p-5">
   <label htmlFor="post-content" className="sr-only">Write your post</label>
   <textarea id="post-content" value={content} onChange={e=>setContent(e.target.value)} maxLength={5000} rows={8} placeholder="What would you like to share with the IGM community?" className="min-h-[220px] w-full resize-y border-0 bg-transparent text-base leading-7 text-[#30211D] outline-none placeholder:text-[#aa9a88] focus:ring-0"/>
   <div className="mt-2 flex items-center justify-between text-[11px] text-[#9a8876]"><span>Text post · No business listing required</span><span>{content.length}/5000</span></div>
  </div>
  {error&&<p role="alert" className="mx-5 mb-3 rounded-xl border border-[#e5c9c9] bg-[#fff6f6] px-3 py-2 text-xs text-[#7F011F]">{error}</p>}
  <div className="flex items-center justify-between border-t border-[#eee3d2] bg-[#fffdf8] px-5 py-4">
   <p className="text-xs text-[#806b5d]">Share a thought, not a sales pitch.</p>
   <button type="submit" disabled={busy||!content.trim()} className="inline-flex items-center gap-2 rounded-full bg-[#7F011F] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#610018] disabled:cursor-not-allowed disabled:opacity-50">{busy?"Posting...": "Post"}<Send size={14}/></button>
  </div>
 </form>;
}
