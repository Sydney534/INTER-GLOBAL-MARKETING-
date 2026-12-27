"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type RequestItem = {id:string;user_id:string;requested_role:string;note:string|null;created_at:string};
type ListingItem = {id:string;owner_user_id:string;business_id:string|null;title:string;listing_type:string;summary:string|null;description:string|null;country_code:string|null;price_amount:number|null;currency:string|null;created_at:string};
type DigitalAsset = {listing_id:string;file_name:string;file_size_bytes:number};

export default function AdminReviewClient({adminId,initialRequests,initialListings,initialDigitalAssets}:{adminId:string;initialRequests:RequestItem[];initialListings:ListingItem[];initialDigitalAssets:DigitalAsset[]}) {
 const [requests,setRequests]=useState(initialRequests);
 const [listings,setListings]=useState(initialListings);
 const assetMap=new Map(initialDigitalAssets.map(asset=>[asset.listing_id,asset]));
 const [busy,setBusy]=useState("");
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const router=useRouter();
 async function reviewRequest(item:RequestItem,approve:boolean) {
  setBusy(item.id);setError("");setNotice("");
  try {
   const supabase=createClient();
   if(approve) {
    const {error:grantError}=await supabase.from("user_roles").insert({user_id:item.user_id,role:item.requested_role as "business"|"freelancer"|"seller"|"affiliate"|"creator"|"individual",status:"active",granted_by:adminId,granted_at:new Date().toISOString()});
    if(grantError) throw grantError;
   }
   const {error:updateError}=await supabase.from("role_requests").update({status:approve?"active":"rejected",reviewed_by:adminId,reviewed_at:new Date().toISOString()}).eq("id",item.id);
   if(updateError) throw updateError;
   setRequests(old=>old.filter(x=>x.id!==item.id));setNotice(approve?"Role request approved.":"Role request rejected.");router.refresh();
  } catch(e){setError(e instanceof Error?e.message:"Unable to review this request.");}
  finally{setBusy("");}
 }
 async function reviewListing(item:ListingItem,approve:boolean) {
  setBusy(item.id);setError("");setNotice("");
  try {
   const supabase=createClient();
   const {error:updateError}=await supabase.from("marketplace_listings").update({status:approve?"active":"rejected",published_at:approve?new Date().toISOString():null}).eq("id",item.id);
   if(updateError) throw updateError;
   setListings(old=>old.filter(x=>x.id!==item.id));setNotice(approve?"Opportunity approved and published.":"Opportunity rejected.");router.refresh();
  } catch(e){setError(e instanceof Error?e.message:"Unable to review this listing.");}
  finally{setBusy("");}
 }
 return <div className="mt-9 space-y-8">
  {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
  {notice&&<p role="status" className="rounded-xl border border-[#D9C69D] bg-white p-4 text-sm text-[#30211D]">{notice}</p>}
  <section><div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-2xl font-black text-[#30211D]">Account requests</h2><p className="mt-1 text-sm text-[#75645B]">Approve access to additional account roles.</p></div><span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-[#7F011F]">{requests.length} pending</span></div>
   {requests.length===0?<div className="rounded-2xl border border-[#E7DCC4] bg-white p-6 text-sm text-[#75645B]">No account requests waiting for review.</div>:<div className="space-y-3">{requests.map(item=><article key={item.id} className="rounded-2xl border border-[#E7DCC4] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#7F011F]">{item.requested_role} request</p><p className="mt-2 break-all text-sm font-semibold text-[#30211D]">User ID: {item.user_id}</p><p className="mt-2 text-sm leading-6 text-[#75645B]">{item.note||"No additional note provided."}</p><p className="mt-2 text-xs text-[#8A7B70]">{new Date(item.created_at).toLocaleString()}</p></div><div className="flex gap-2"><button disabled={!!busy} onClick={()=>reviewRequest(item,false)} className="rounded-full border border-[#E7DCC4] px-4 py-2 text-sm font-bold text-[#7F011F] disabled:opacity-50">Reject</button><button disabled={!!busy} onClick={()=>reviewRequest(item,true)} className="rounded-full bg-[#7F011F] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busy===item.id?"Saving...":"Approve"}</button></div></div></article>)}</div>}
  </section>
  <section><div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-2xl font-black text-[#30211D]">Marketplace submissions</h2><p className="mt-1 text-sm text-[#75645B]">Review opportunities, products, digital goods and services before publishing them publicly.</p></div><span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-[#7F011F]">{listings.length} pending</span></div>
   {listings.length===0?<div className="rounded-2xl border border-[#E7DCC4] bg-white p-6 text-sm text-[#75645B]">No opportunities waiting for review.</div>:<div className="space-y-3">{listings.map(item=><article key={item.id} className="rounded-2xl border border-[#E7DCC4] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-[#7F011F]">{item.listing_type.replaceAll("_"," ")}</p><h3 className="mt-2 text-xl font-extrabold text-[#30211D]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#75645B]">{item.summary||item.description||"No description provided."}</p><p className="mt-2 break-all text-xs text-[#8A7B70]">Publisher: {item.owner_user_id}</p><p className="mt-1 text-xs text-[#8A7B70]">{item.country_code||"Country not specified"}{item.price_amount!==null?" · "+(item.currency||"")+" "+item.price_amount:" · Compensation not specified"}</p>{item.listing_type==="digital_product"&&assetMap.has(item.id)&&<a href={"/api/admin/digital-products/"+item.id+"/preview"} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-bold text-[#7F011F] underline">Preview submitted file: {assetMap.get(item.id)!.file_name} ({(assetMap.get(item.id)!.file_size_bytes/1024/1024).toFixed(2)} MB) ↗</a>}</div><div className="flex gap-2"><button disabled={!!busy} onClick={()=>reviewListing(item,false)} className="rounded-full border border-[#E7DCC4] px-4 py-2 text-sm font-bold text-[#7F011F] disabled:opacity-50">Reject</button><button disabled={!!busy} onClick={()=>reviewListing(item,true)} className="rounded-full bg-[#7F011F] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busy===item.id?"Saving...":"Publish"}</button></div></div></article>)}</div>}
  </section>
 </div>;
}
