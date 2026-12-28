"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";
import EntityMediaManager from "@/components/entity-media-manager";

type BusinessOption={id:string;name:string};
export default function B2BRFQForm({businesses,userId}:{businesses:BusinessOption[];userId:string}) {
 const [businessId,setBusinessId]=useState(businesses[0]?.id??"");
 const [unit,setUnit]=useState("units");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [created,setCreated]=useState("");
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");setNotice("");
  const data=new FormData(event.currentTarget);
  const supabase:any=createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setError("Please sign in again.");setBusy(false);return;}
  const {data:createdRFQ,error:insertError}=await supabase.from("b2b_rfqs").insert({
   buyer_business_id:businessId,created_by:user.id,title:String(data.get("title")??"").trim(),
   description:String(data.get("description")??"").trim(),category:String(data.get("category")??"").trim()||null,
   quantity:Number(data.get("quantity")),unit,target_price:data.get("target_price")?Number(data.get("target_price")):null,
   currency:String(data.get("currency")??"USD").toUpperCase().slice(0,3),
   delivery_country:String(data.get("delivery_country")??"").toUpperCase().slice(0,2)||null,
   delivery_city:String(data.get("delivery_city")??"").trim()||null,
   required_by:String(data.get("required_by")??"")||null,status:"published"
  }).select("id").single();
  if(insertError){setError(insertError.message);setBusy(false);return;}
  setNotice("Your request for quotation has been published. Add reference photos or specifications below.");
  setCreated(createdRFQ.id);
  setBusy(false);
 }
 if(created)return <section className="mt-6 rounded-3xl border border-[#E7DCC4] bg-white p-5 md:p-7"><h2 className="text-xl font-black text-[#30211D]">Your RFQ is published</h2><p className="mt-2 text-sm text-[#75645B]">Add up to 10 product reference photos so suppliers understand your requirements.</p><EntityMediaManager entityType="b2b_rfq" entityId={created} ownerUserId={userId} label="RFQ reference"/><a href={"/b2b/rfqs/"+created} className="mt-5 inline-flex rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">View published RFQ →</a></section>;
 return <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border border-[#E7DCC4] bg-white p-5 md:p-7">
  <div><label className="mb-2 block text-sm font-bold text-[#30211D]">Buying business</label><IGMSelect value={businessId} onChange={setBusinessId} options={businesses.map(b=>({value:b.id,label:b.name}))} placeholder="Choose a business" /></div>
  <div><label className="mb-2 block text-sm font-bold text-[#30211D]">What do you need?</label><input name="title" required minLength={3} maxLength={180} placeholder="e.g. Bulk cotton fabric supply" className="auth-input w-full"/></div>
  <div><label className="mb-2 block text-sm font-bold text-[#30211D]">Specifications and requirements</label><textarea name="description" required minLength={10} maxLength={8000} rows={5} placeholder="Describe the product, quality, packaging, standards and other requirements." className="auth-input w-full"/></div>
  <div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Category</label><input name="category" maxLength={80} placeholder="e.g. Textiles" className="auth-input w-full"/></div><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Quantity</label><input name="quantity" type="number" min="0.01" step="0.01" required placeholder="1000" className="auth-input w-full"/></div></div>
  <div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Unit</label><IGMSelect value={unit} onChange={setUnit} options={["units","pieces","cartons","boxes","kilograms","tonnes","litres","metres","pairs","sets"].map(x=>({value:x,label:x[0].toUpperCase()+x.slice(1)}))}/><input type="hidden" name="unit" value={unit}/></div><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Target unit price (optional)</label><input name="target_price" type="number" min="0" step="0.01" placeholder="Your target price" className="auth-input w-full"/></div></div>
  <div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Currency</label><input name="currency" defaultValue="USD" maxLength={3} className="auth-input w-full"/></div><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Required by (optional)</label><input name="required_by" type="date" className="auth-input w-full"/></div></div>
  <div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Delivery city</label><input name="delivery_city" maxLength={100} placeholder="City" className="auth-input w-full"/></div><div><label className="mb-2 block text-sm font-bold text-[#30211D]">Delivery country code</label><input name="delivery_country" maxLength={2} placeholder="e.g. NG" className="auth-input w-full"/></div></div>
  {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="text-sm font-bold text-[#7F011F]">{notice}</p>}
  <button disabled={busy||!businessId} className="w-full rounded-full bg-[#7F011F] px-6 py-3.5 text-sm font-extrabold text-white disabled:opacity-50">{busy?"Publishing...":"Publish request for quotation"}</button>
  <p className="text-xs leading-5 text-[#75645B]">Publishing an RFQ does not create a purchase or payment. Suppliers will respond with offers for your review.</p>
 </form>;
}
