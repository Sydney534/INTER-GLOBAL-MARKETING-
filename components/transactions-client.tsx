"use client";
import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Message = { id:string; sender_user_id:string; message:string; created_at:string };
type Enquiry = { id:string; listing_id:string; buyer_user_id:string; seller_user_id:string; status:string; created_at:string; listing_title:string; messages:Message[] };
type Order = { id:string; listing_id:string; buyer_user_id:string; seller_user_id:string; quantity:number; unit_price:number|null; total_amount:number|null; currency:string|null; buyer_note:string|null; status:string; created_at:string; listing_title:string; listing_type:string; has_review:boolean };
type Props = { userId:string; enquiries:Enquiry[]; orders:Order[]; initialTab?:"enquiries"|"orders"; };

const statusLabel:Record<string,string>={requested:"Awaiting seller",accepted:"Accepted",declined:"Declined",processing:"Processing",completed:"Completed",cancelled:"Cancelled"};
const pill:Record<string,string>={requested:"bg-[#F5EBD0] text-[#7F011F]",accepted:"bg-blue-50 text-blue-800",declined:"bg-red-50 text-red-800",processing:"bg-amber-50 text-amber-800",completed:"bg-green-50 text-green-800",cancelled:"bg-slate-100 text-slate-700"};

export default function TransactionsClient({userId,enquiries,orders,initialTab="orders"}:Props) {
  const [tab,setTab]=useState<"enquiries"|"orders">(initialTab);
  const [reply,setReply]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<string|null>(null);
  const [error,setError]=useState("");
  const [reviewRatings,setReviewRatings]=useState<Record<string,number>>({});
  const [reviewTexts,setReviewTexts]=useState<Record<string,string>>({});
  const router=useRouter();

  async function sendReply(id:string) {
    const message=(reply[id]||"").trim(); if(!message) return;
    setBusy(id); setError("");
    const supabase=createClient();
    const {error:sendError}=await supabase.from("marketplace_enquiry_messages").insert({enquiry_id:id,sender_user_id:userId,message});
    setBusy(null);
    if(sendError){setError(sendError.message);return;}
    setReply(old=>({...old,[id]:""})); router.refresh();
  }

  async function submitReview(orderId:string) {
    const rating=reviewRatings[orderId]||5;
    const reviewText=(reviewTexts[orderId]||"").trim();
    if(reviewText.length<5){setError("Please write at least 5 characters for your review.");return;}
    setBusy(orderId);setError("");
    const supabase=createClient();
    const {error:reviewError}=await supabase.rpc("create_marketplace_review",{p_order_id:orderId,p_rating:rating,p_review_text:reviewText});
    setBusy(null);
    if(reviewError){setError(reviewError.message);return;}
    router.refresh();
  }

  async function orderAction(id:string,action:string) {
    setBusy(id);setError("");
    const supabase=createClient();
    const {error:actionError}=await supabase.rpc("update_marketplace_order_status",{p_order_id:id,p_action:action});
    setBusy(null);
    if(actionError){setError(actionError.message);return;}
    router.refresh();
  }

  return <div className="mt-7">
    <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-2">
      <button onClick={()=>setTab("orders")} className={`rounded-xl px-5 py-3 text-sm font-extrabold ${tab==="orders"?"bg-[#7F011F] text-white":"text-[#30211D]"}`}>Orders ({orders.length})</button>
      <button onClick={()=>setTab("enquiries")} className={`rounded-xl px-5 py-3 text-sm font-extrabold ${tab==="enquiries"?"bg-[#7F011F] text-white":"text-[#30211D]"}`}>Enquiries ({enquiries.length})</button>
    </div>
    {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {tab==="orders" ? <div className="mt-4 grid gap-4">{orders.length===0?<Empty title="No orders yet" copy="Purchase requests you send and orders you receive will appear here."/>:orders.map(order=>{
      const isSeller=order.seller_user_id===userId;
      return <article key={order.id} className="rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#75645B]">{isSeller?"Incoming order":"Your purchase request"}</p><h2 className="mt-2 text-lg font-black text-[#30211D]">{order.listing_title}</h2><p className="mt-1 text-xs text-[#75645B]">Order {order.id.slice(0,8).toUpperCase()} · {new Date(order.created_at).toLocaleString()}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${pill[order.status]||"bg-slate-100 text-slate-700"}`}>{statusLabel[order.status]||order.status}</span></div>
        <div className="mt-4 grid gap-2 rounded-xl bg-[#F5EBD0] p-4 text-sm sm:grid-cols-3"><p><span className="block text-xs text-[#75645B]">Quantity</span><b>{order.quantity}</b></p><p><span className="block text-xs text-[#75645B]">Unit price</span><b>{order.unit_price===null?"To be agreed":`${order.currency||""} ${Number(order.unit_price).toLocaleString()}`}</b></p><p><span className="block text-xs text-[#75645B]">Request total</span><b>{order.total_amount===null?"To be agreed":`${order.currency||""} ${Number(order.total_amount).toLocaleString()}`}</b></p></div>
        {order.buyer_note&&<p className="mt-3 text-sm leading-6 text-[#75645B]">Buyer note: {order.buyer_note}</p>}
        <p className="mt-3 text-xs leading-5 text-[#75645B]">No payment has been collected through IGM. This is an order request and status record only.</p>
        {!isSeller&&order.status==="completed"&&(order.has_review?<p className="mt-4 rounded-xl bg-green-50 p-3 text-sm font-bold text-green-800">Review submitted. Thank you for sharing your experience.</p>:<div className="mt-5 rounded-2xl border border-[#C49A55] bg-[#FFFDF9] p-4">
          <h3 className="font-extrabold text-[#30211D]">Rate this experience</h3>
          <p className="mt-1 text-xs text-[#75645B]">Only buyers with completed orders can leave a verified review.</p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a rating">{[1,2,3,4,5].map(n=><button type="button" key={n} onClick={()=>setReviewRatings(old=>({...old,[order.id]:n}))} aria-pressed={(reviewRatings[order.id]||5)===n} className={`rounded-lg border px-3 py-2 text-sm font-extrabold ${(reviewRatings[order.id]||5)>=n?"border-[#C49A55] bg-[#F5EBD0] text-[#7F011F]":"border-slate-200 bg-white text-slate-400"}`}>{n} ★</button>)}</div>
          <label htmlFor={`review-${order.id}`} className="mt-3 block text-sm font-bold text-[#30211D]">Your review</label>
          <textarea id={`review-${order.id}`} rows={3} maxLength={2000} value={reviewTexts[order.id]||""} onChange={e=>setReviewTexts(old=>({...old,[order.id]:e.target.value}))} className="auth-input mt-2 resize-y" placeholder="Describe your experience with this seller..."/>
          <button type="button" onClick={()=>submitReview(order.id)} disabled={busy===order.id||!(reviewTexts[order.id]||"").trim()} className="mt-3 rounded-xl bg-[#7F011F] px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">{busy===order.id?"Submitting...":"Submit verified review"}</button>
        </div>)}
        <div className="mt-4 flex flex-wrap gap-2">{order.listing_type==="service"&&<Link href={"/projects/"+order.id} className="rounded-full border border-[#C49A55] px-4 py-2 text-xs font-extrabold text-[#7F011F]">Open project room →</Link>}
          {isSeller&&order.status==="requested"&&<><Action label="Accept" onClick={()=>orderAction(order.id,"accept")} disabled={busy===order.id}/><Action label="Decline" onClick={()=>orderAction(order.id,"decline")} disabled={busy===order.id} secondary/></>}
          {isSeller&&order.status==="accepted"&&<Action label="Mark processing" onClick={()=>orderAction(order.id,"processing")} disabled={busy===order.id}/>}
          {isSeller&&order.status==="processing"&&<Action label="Mark completed" onClick={()=>orderAction(order.id,"complete")} disabled={busy===order.id}/>}
          {!isSeller&&["requested","accepted"].includes(order.status)&&<Action label="Cancel request" onClick={()=>orderAction(order.id,"cancel")} disabled={busy===order.id} secondary/>}
        </div>
      </article>;
    })}</div> : <div className="mt-4 grid gap-4">{enquiries.length===0?<Empty title="No enquiries yet" copy="Questions you send and messages from interested buyers will appear here."/>:enquiries.map(enquiry=>{
      const isSeller=enquiry.seller_user_id===userId;
      return <article key={enquiry.id} className="rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#75645B]">{isSeller?"Buyer enquiry":"Your enquiry"}</p><h2 className="mt-2 text-lg font-black text-[#30211D]">{enquiry.listing_title}</h2><p className="mt-1 text-xs text-[#75645B]">Conversation {enquiry.id.slice(0,8).toUpperCase()}</p></div><span className="rounded-full bg-[#F5EBD0] px-3 py-1.5 text-xs font-extrabold text-[#7F011F]">{enquiry.status==="open"?"Open":"Closed"}</span></div>
        <div className="mt-4 grid gap-2">{enquiry.messages.map(m=><div key={m.id} className={`max-w-[92%] rounded-xl p-3 ${m.sender_user_id===userId?"ml-auto bg-[#F5EBD0]":"bg-[#F1EDE5]"}`}><p className="text-xs font-extrabold text-[#7F011F]">{m.sender_user_id===userId?"You":isSeller?"Buyer":"Seller"}</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#30211D]">{m.message}</p><p className="mt-1 text-right text-[10px] text-[#75645B]">{new Date(m.created_at).toLocaleString()}</p></div>)}</div>
        {enquiry.status==="open"&&<div className="mt-4"><label className="block text-sm font-bold text-[#30211D]" htmlFor={`reply-${enquiry.id}`}>Reply</label><textarea id={`reply-${enquiry.id}`} rows={2} maxLength={4000} value={reply[enquiry.id]||""} onChange={e=>setReply(old=>({...old,[enquiry.id]:e.target.value}))} className="auth-input mt-2 resize-y" placeholder="Write a reply..."/><button onClick={()=>sendReply(enquiry.id)} disabled={busy===enquiry.id||!(reply[enquiry.id]||"").trim()} className="mt-2 rounded-xl bg-[#7F011F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy===enquiry.id?"Sending...":"Send reply"}</button></div>}
      </article>;
    })}</div>}
  </div>;
}

function Action({label,onClick,disabled,secondary=false}:{label:string;onClick:()=>void;disabled:boolean;secondary?:boolean}) {
  return <button onClick={onClick} disabled={disabled} className={`rounded-xl px-4 py-2.5 text-sm font-extrabold disabled:opacity-50 ${secondary?"border border-[#E7DCC4] bg-white text-[#30211D]":"bg-[#7F011F] text-white"}`}>{label}</button>;
}
function Empty({title,copy}:{title:string;copy:string}) {
  return <div className="rounded-2xl border border-dashed border-[#C49A55] bg-[#FFFDF9] p-8"><h2 className="text-lg font-black text-[#30211D]">{title}</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">{copy}</p></div>;
}
