"use client";
import {useEffect,useState,type ReactNode} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
type Msg={id:string;booking_id:string;sender_user_id:string;body:string;created_at:string};
type Booking={id:string;listing_id:string;provider_user_id:string;customer_user_id:string;requested_start_at:string;requested_end_at:string;proposed_start_at:string|null;timezone:string;service_mode:string;location_text:string|null;customer_note:string;status:string;price_amount:number|null;currency:string|null;created_at:string;listing_title:string;other_name:string;other_avatar:string|null;messages:Msg[];review_id:string|null};
export default function IGMServiceBookingsClient({userId,rows}:{userId:string;rows:Booking[]}){
 const router=useRouter();const [busy,setBusy]=useState<string|null>(null);const [drafts,setDrafts]=useState<Record<string,string>>({});const [proposals,setProposals]=useState<Record<string,string>>({});const [ratings,setRatings]=useState<Record<string,number>>({});const [reviews,setReviews]=useState<Record<string,string>>({});const [error,setError]=useState("");
 useEffect(()=>{const db:any=createClient();const channel=db.channel("igm-service-bookings-live").on("postgres_changes",{event:"*",schema:"public",table:"igm_service_bookings"},()=>router.refresh()).on("postgres_changes",{event:"INSERT",schema:"public",table:"igm_service_booking_messages"},()=>router.refresh()).subscribe();return()=>{db.removeChannel(channel)}},[router]);
 async function action(id:string,act:string){
  setBusy(id);setError("");
  try{
   let p:string|null=null;
   if(act==="propose_reschedule"){
    const d=new Date(proposals[id]);
    if(Number.isNaN(d.getTime())||d.getTime()<=Date.now()){setError("Choose a future proposed time.");return;}
    p=d.toISOString();
   }
   const db:any=createClient();
   const {error:e}=await db.rpc("update_igm_service_booking",{p_booking_id:id,p_action:act,p_proposed_start_at:p});
   if(e)throw e;
   setProposals(v=>({...v,[id]:""}));router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Could not update this booking. Please try again.");}
  finally{setBusy(null);}
 }
 async function sendMessage(id:string){
  const body=(drafts[id]||"").trim();if(!body)return;
  setBusy(id);setError("");
  try{
   const db:any=createClient();
   const {error:e}=await db.from("igm_service_booking_messages").insert({booking_id:id,sender_user_id:userId,body});
   if(e)throw e;
   setDrafts(v=>({...v,[id]:""}));router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Message could not be sent. Please try again.");}
  finally{setBusy(null);}
 }
 async function submitReview(b:Booking){
  const text=(reviews[b.id]||"").trim();
  if(text.length<5){setError("Write at least 5 characters for your review.");return;}
  setBusy(b.id);setError("");
  try{
   const db:any=createClient();
   const {error:e}=await db.from("igm_service_reviews").insert({booking_id:b.id,listing_id:b.listing_id,provider_user_id:b.provider_user_id,customer_user_id:userId,rating:ratings[b.id]||5,review_text:text});
   if(e)throw e;
   router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Review could not be submitted. Please try again.");}
  finally{setBusy(null);}
 }
 const statusLabel:Record<string,string>={pending:"Awaiting provider",accepted:"Confirmed",declined:"Declined",reschedule_proposed:"New time proposed",completed:"Completed",cancelled:"Cancelled"};
 return <div className="mt-6 space-y-4">{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{rows.length===0?<div className="rounded-2xl border border-[#E7DCC4] bg-white p-8"><h2 className="text-xl font-extrabold text-[#30211D]">No service bookings yet</h2><p className="mt-2 text-sm text-[#75645B]">Bookings you request or receive will appear here.</p><Link href="/marketplace?type=service" className="mt-4 inline-flex rounded-full bg-[#7F011F] px-5 py-2.5 text-sm font-bold text-white">Explore services</Link></div>:rows.map(b=>{const provider=b.provider_user_id===userId;const start=new Date(b.requested_start_at);return <article key={b.id} className="rounded-2xl border border-[#E7DCC4] bg-white p-5 shadow-sm">
 <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-widest text-[#7F011F]">{provider?"Incoming booking":"Your appointment"}</p><h2 className="mt-1 text-lg font-black text-[#30211D]">{b.listing_title}</h2><div className="mt-2 flex items-center gap-2">{b.other_avatar?<img src={b.other_avatar} alt="" className="h-8 w-8 rounded-full object-cover"/>:<span className="grid h-8 w-8 place-items-center rounded-full bg-[#F5EBD0] text-xs font-bold text-[#7F011F]">{b.other_name.slice(0,1)}</span>}<span className="text-xs font-bold text-[#75645B]">{provider?"Customer: ":"Provider: "}{b.other_name}</span></div></div><span className="rounded-full bg-[#F5EBD0] px-3 py-1.5 text-xs font-extrabold text-[#7F011F]">{statusLabel[b.status]||b.status}</span></div>
 <div className="mt-4 grid gap-3 rounded-xl bg-[#FAF6ED] p-4 text-sm sm:grid-cols-2"><p><span className="block text-[10px] font-bold uppercase text-[#806b5d]">Requested appointment</span><b>{start.toLocaleString([], {dateStyle:"medium",timeStyle:"short"})} – {new Date(b.requested_end_at).toLocaleTimeString([], {timeStyle:"short"})}</b><span className="block text-xs text-[#806b5d]">{b.timezone}</span></p><p><span className="block text-[10px] font-bold uppercase text-[#806b5d]">Format</span><b>{b.service_mode==="remote"?"Online / Remote":b.service_mode==="onsite"?"At provider's location":"At customer's location"}</b>{b.location_text&&<span className="block text-xs text-[#806b5d]">{b.location_text}</span>}</p>{b.price_amount!==null&&<p><span className="block text-[10px] font-bold uppercase text-[#806b5d]">Listed price</span><b>{b.currency||""} {Number(b.price_amount).toLocaleString()}</b></p>}</div>
 {b.customer_note&&<p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#55433B]">Customer note: {b.customer_note}</p>}
 {b.proposed_start_at&&b.status==="reschedule_proposed"&&<div className="mt-3 rounded-xl border border-[#C49A55] bg-[#FFF9E9] p-3 text-sm"><b>Proposed new time:</b> {new Date(b.proposed_start_at).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}{!provider&&<button onClick={()=>action(b.id,"accept_reschedule")} disabled={busy===b.id} className="ml-3 rounded-full bg-[#7F011F] px-4 py-2 text-xs font-bold text-white">Accept new time</button>}</div>}
 <div className="mt-4 border-t border-[#EFE5D3] pt-4"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Booking conversation</p><div className="mt-3 max-h-56 space-y-2 overflow-y-auto">{b.messages.map(m=><div key={m.id} className={m.sender_user_id===userId?"ml-auto max-w-[90%] rounded-xl bg-[#F5EBD0] p-3":"max-w-[90%] rounded-xl bg-[#F7F4EE] p-3"}><p className="whitespace-pre-wrap text-sm text-[#30211D]">{m.body}</p><p className="mt-1 text-right text-[10px] text-[#806b5d]">{new Date(m.created_at).toLocaleString()}</p></div>)}</div>{!["declined","cancelled"].includes(b.status)&&<div className="mt-3 flex gap-2"><input value={drafts[b.id]||""} onChange={e=>setDrafts(v=>({...v,[b.id]:e.target.value}))} maxLength={3000} className="auth-input min-w-0 flex-1" placeholder="Message about this booking…"/><button onClick={()=>sendMessage(b.id)} disabled={busy===b.id||!(drafts[b.id]||"").trim()} className="rounded-xl bg-[#7F011F] px-4 text-xs font-bold text-white disabled:opacity-50">Send</button></div>}</div>
 <div className="mt-4 flex flex-wrap gap-2">{provider&&b.status==="pending"&&<><Action onClick={()=>action(b.id,"accept")} disabled={busy===b.id}>Accept</Action><Action secondary onClick={()=>action(b.id,"decline")} disabled={busy===b.id}>Decline</Action></>}{provider&&["pending","accepted"].includes(b.status)&&<><input type="datetime-local" value={proposals[b.id]||""} onChange={e=>setProposals(v=>({...v,[b.id]:e.target.value}))} className="auth-input max-w-[220px]"/><Action secondary onClick={()=>action(b.id,"propose_reschedule")} disabled={busy===b.id||!proposals[b.id]}>Propose new time</Action></>}{provider&&b.status==="accepted"&&<Action onClick={()=>action(b.id,"complete")} disabled={busy===b.id}>Mark completed</Action>}{["pending","accepted","reschedule_proposed"].includes(b.status)&&<Action secondary onClick={()=>action(b.id,"cancel")} disabled={busy===b.id}>Cancel booking</Action>}</div>
 {!provider&&b.status==="completed"&&!b.review_id&&<div className="mt-4 rounded-xl border border-[#C49A55] p-4"><p className="font-extrabold text-[#30211D]">Review this service</p><div className="mt-2 flex gap-2">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setRatings(v=>({...v,[b.id]:n}))} className={(ratings[b.id]||5)>=n?"text-[#7F011F]":"text-slate-300"}>{n} ★</button>)}</div><textarea rows={2} maxLength={2000} value={reviews[b.id]||""} onChange={e=>setReviews(v=>({...v,[b.id]:e.target.value}))} className="auth-input mt-2" placeholder="How was your experience?"/><button onClick={()=>submitReview(b)} disabled={busy===b.id} className="mt-2 rounded-full bg-[#7F011F] px-4 py-2 text-xs font-bold text-white">Submit review</button></div>}
 {b.review_id&&<p className="mt-3 text-xs font-bold text-green-700">Review submitted.</p>}
 </article>})}</div>;
}
function Action({children,onClick,disabled,secondary=false}:{children:ReactNode;onClick:()=>void;disabled:boolean;secondary?:boolean}){return <button type="button" onClick={onClick} disabled={disabled} className={secondary?"rounded-full border border-[#D8C9B2] px-4 py-2 text-xs font-extrabold text-[#7F011F] disabled:opacity-50":"rounded-full bg-[#7F011F] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50"}>{children}</button>}
