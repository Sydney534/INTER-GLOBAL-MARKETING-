"use client";

import {useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import {ImagePlus,Send,X,Video} from "lucide-react";
import IGMSelect from "@/components/igm-select";

type SelectedMedia={file:File;preview:string;kind:"image"|"video"};

const ACCEPTED_TYPES=["image/jpeg","image/png","image/webp","video/mp4","video/webm","video/quicktime"];
const MAX_IMAGE_SIZE=10*1024*1024;
const MAX_VIDEO_SIZE=100*1024*1024;
const MAX_ATTACHMENTS=6;
const MAX_VIDEOS=2;

export default function IGMCreatePostForm({userId,profile}:{userId:string;profile:any}){
 const [content,setContent]=useState("");
 const [visibility,setVisibility]=useState("public");
 const [media,setMedia]=useState<SelectedMedia[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const inputRef=useRef<HTMLInputElement>(null);
 const router=useRouter();

 function choose(e:React.ChangeEvent<HTMLInputElement>){
  const selected=Array.from(e.target.files??[]);
  const videoCount=media.filter(item=>item.kind==="video").length;
  if(media.length+selected.length>MAX_ATTACHMENTS){
   setError("You can add up to 6 photos and videos to one post.");
   e.target.value="";
   return;
  }
  if(videoCount+selected.filter(file=>file.type.startsWith("video/")).length>MAX_VIDEOS){
   setError("You can add up to 2 videos to one post.");
   e.target.value="";
   return;
  }
  const invalid=selected.find(file=>!ACCEPTED_TYPES.includes(file.type)||(file.type.startsWith("video/")?file.size>MAX_VIDEO_SIZE:file.size>MAX_IMAGE_SIZE));
  if(invalid){
   setError(invalid.type.startsWith("video/")?"Choose MP4, WEBM or MOV videos up to 100 MB each.":"Choose JPG, PNG or WEBP photos up to 10 MB each.");
   e.target.value="";
   return;
  }
  setError("");
  setMedia(old=>[...old,...selected.map(file=>({file,preview:URL.createObjectURL(file),kind:file.type.startsWith("video/")?"video" as const:"image" as const}))]);
  e.target.value="";
 }

 function removeMedia(index:number){
  setMedia(old=>{
   const item=old[index];
   if(item)URL.revokeObjectURL(item.preview);
   return old.filter((_,i)=>i!==index);
  });
 }

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  const body=content.trim();
  if(!body&&!media.length)return;
  setBusy(true);
  setError("");
  const db:any=createClient();
  let postId:string|undefined;
  const uploaded:string[]=[];
  try{
   const {data:post,error:insertError}=await db.from("igm_posts").insert({author_user_id:userId,post_type:"update",content:body,visibility}).select("id").single();
   if(insertError)throw insertError;
   postId=post.id;
   for(let i=0;i<media.length;i++){
    const item=media[i];
    const file=item.file;
    const ext=file.name.split(".").pop()?.toLowerCase()|| (file.type==="image/png"?"png":file.type==="image/webp"?"webp":file.type==="video/webm"?"webm":file.type==="video/quicktime"?"mov":file.type==="video/mp4"?"mp4":"jpg");
    const path=userId+"/"+postId+"/"+crypto.randomUUID()+"."+ext;
    const {error:uploadError}=await db.storage.from("igm-social-media").upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError)throw uploadError;
    uploaded.push(path);
    const {error:mediaError}=await db.from("igm_post_media").insert({post_id:postId,owner_user_id:userId,media_url:null,storage_path:path,media_type:item.kind,alt_text:"",sort_order:i});
    if(mediaError)throw mediaError;
   }
   media.forEach(item=>URL.revokeObjectURL(item.preview));
   router.push("/home");
   router.refresh();
  }catch(err){
   if(uploaded.length)await db.storage.from("igm-social-media").remove(uploaded);
   if(postId)await db.from("igm_posts").delete().eq("id",postId);
   setError(err instanceof Error?err.message:"Unable to publish your post.");
   setBusy(false);
  }
 }

 const name=profile?.full_name||profile?.username||"You";
 const videoCount=media.filter(item=>item.kind==="video").length;
 const photoCount=media.length-videoCount;

 return <form onSubmit={submit} className="mt-6 overflow-hidden rounded-3xl border border-[#dfd0b8] bg-white shadow-[0_12px_32px_rgba(48,33,29,.07)]">
  <div className="flex items-center gap-3 border-b border-[#eee3d2] bg-[#fffaf0] px-5 py-4">
   <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F5EBD0] font-black text-[#7F011F]">{profile?.avatar_url?<img src={profile.avatar_url} alt="" className="h-full w-full object-cover"/>:name.slice(0,1).toUpperCase()}</div>
   <div className="min-w-0"><p className="truncate text-sm font-extrabold">{name}</p><div className="mt-1 max-w-[190px]"><IGMSelect value={visibility} onChange={setVisibility} ariaLabel="Who can see this post?" options={[{value:"public",label:"Everyone"},{value:"followers",label:"Followers"},{value:"private",label:"Only me"}]}/></div></div>
  </div>
  <div className="p-5">
   <label htmlFor="post-content" className="sr-only">Write your post</label>
   <textarea id="post-content" value={content} onChange={e=>setContent(e.target.value)} maxLength={5000} rows={8} placeholder="Share an update, artwork, photo, video, tutorial or idea with the IGM community..." className="min-h-[180px] w-full resize-y border-0 bg-transparent text-base leading-7 text-[#30211D] outline-none placeholder:text-[#aa9a88] focus:ring-0"/>
   {media.length>0&&<div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{media.map((item,index)=><div key={item.preview} className="relative aspect-square overflow-hidden rounded-xl bg-[#F5EBD0]">{item.kind==="video"?<video src={item.preview} muted playsInline className="h-full w-full object-cover"/>:<img src={item.preview} alt={"Selected photo "+(index+1)} className="h-full w-full object-cover"/>}<span className="absolute bottom-2 left-2 rounded-full bg-[#30211D]/85 px-2 py-1 text-[10px] font-bold text-white">{item.kind==="video"?"VIDEO":"PHOTO"}</span><button type="button" onClick={()=>removeMedia(index)} aria-label="Remove attachment" className="absolute right-2 top-2 rounded-full bg-[#30211D]/85 p-1.5 text-white"><X size={15}/></button></div>)}</div>}
   <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9a8876]"><span>Community post · Photos and videos · No business account required</span><span>{content.length}/5000</span></div>
  </div>
  {error&&<p role="alert" className="mx-5 mb-3 rounded-xl border border-[#e5c9c9] bg-[#fff6f6] px-3 py-2 text-xs text-[#7F011F]">{error}</p>}
  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee3d2] bg-[#fffdf8] px-5 py-4">
   <div className="flex flex-wrap items-center gap-3">
    <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(",")} multiple onChange={choose} className="hidden"/>
    <button type="button" onClick={()=>inputRef.current?.click()} disabled={busy||media.length>=MAX_ATTACHMENTS} className="inline-flex items-center gap-2 rounded-full border border-[#d8c9b2] px-4 py-2.5 text-xs font-bold text-[#30211D] disabled:opacity-50"><ImagePlus size={16}/> Add photos or videos ({media.length}/{MAX_ATTACHMENTS})</button>
    <span className="hidden text-[11px] text-[#806b5d] sm:inline">{photoCount} photos · {videoCount}/{MAX_VIDEOS} videos</span>
   </div>
   <button type="submit" disabled={busy||(!content.trim()&&!media.length)} className="inline-flex items-center gap-2 rounded-full bg-[#7F011F] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#610018] disabled:cursor-not-allowed disabled:opacity-50">{busy?"Posting...":"Post"}<Send size={14}/></button>
  </div>
  <p className="px-5 pb-4 text-[10px] text-[#9a8876]">Photos: JPG, PNG or WEBP up to 10 MB. Videos: MP4, WEBM or MOV up to 100 MB. Up to 6 attachments, including 2 videos.</p>
 </form>;
}
