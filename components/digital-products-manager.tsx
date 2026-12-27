"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const allowedTypes = new Set([
 "application/pdf","application/zip","application/x-zip-compressed",
 "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
 "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
 "application/vnd.openxmlformats-officedocument.presentationml.presentation",
 "application/msword","application/vnd.ms-excel","application/vnd.ms-powerpoint",
 "image/jpeg","image/png","image/webp","text/plain"
]);
type Listing={id:string;title:string;status:string;price_amount:number|null;currency:string|null;created_at:string};
export default function DigitalProductsManager({userId,initialListings}:{userId:string;initialListings:Listing[]}){
 const router=useRouter();
 const [title,setTitle]=useState("");const [summary,setSummary]=useState("");const [description,setDescription]=useState("");const [price,setPrice]=useState("");const [currency,setCurrency]=useState("NGN");const [file,setFile]=useState<File|null>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [notice,setNotice]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  let listingId:string|null=null;let storagePath:string|null=null;
  try{
   if(!file)throw new Error("Choose the digital file customers will receive.");
   if(!allowedTypes.has(file.type))throw new Error("This file type is not supported. Use PDF, Office documents, ZIP, JPG, PNG, WEBP or TXT.");
   if(file.size<=0||file.size>104857600)throw new Error("The file must be smaller than 100 MB.");
   const supabase=createClient();
   const slug=title.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"digital-product";
   const {data:listing,error:listingError}=await supabase.from("marketplace_listings").insert({
    owner_user_id:userId,business_id:null,listing_type:"digital_product",title:title.trim(),
    slug:slug+"-"+crypto.randomUUID().slice(0,8),summary:summary.trim(),description:description.trim(),
    price_amount:price?Number(price):null,currency:price?currency:null,country_code:"NG",status:"pending_review"
   }).select("id").single();
   if(listingError)throw listingError;listingId=listing.id;
   const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-180);
   storagePath=userId+"/"+listing.id+"/"+crypto.randomUUID()+"-"+safeName;
   const {error:uploadError}=await supabase.storage.from("igm-digital-products").upload(storagePath,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;
   const {error:assetError}=await supabase.from("marketplace_digital_assets").insert({
    listing_id:listing.id,owner_user_id:userId,storage_path:storagePath,file_name:file.name,
    mime_type:file.type,file_size_bytes:file.size
   });
   if(assetError)throw assetError;
   setTitle("");setSummary("");setDescription("");setPrice("");setFile(null);
   const input=document.getElementById("digital-product-file") as HTMLInputElement|null;if(input)input.value="";
   setNotice("Digital product submitted for review. Its file is stored privately and will only be downloadable after an eligible completed order.");
   router.refresh();
  }catch(err){
   if(storagePath){try{await createClient().storage.from("igm-digital-products").remove([storagePath]);}catch{}}
   if(listingId){try{await createClient().from("marketplace_listings").delete().eq("id",listingId).eq("owner_user_id",userId);}catch{}}
   setError(err instanceof Error?err.message:"Unable to submit the digital product.");
  }finally{setBusy(false);}
 }
 return <div className="space-y-6">
  {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
  {notice&&<p role="status" className="rounded-xl border border-[#C49A55] bg-white p-4 text-sm text-[#30211D]">{notice}</p>}
  <form onSubmit={submit} className="rounded-3xl border border-[#E7DCC4] bg-white p-6 md:p-8">
   <p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Publish a digital product</p>
   <h2 className="mt-2 text-2xl font-black text-[#30211D]">Create your downloadable product</h2>
   <p className="mt-2 text-sm leading-6 text-[#75645B]">Upload the actual customer file. IGM keeps it in private storage and sends it for moderation before it appears in the marketplace.</p>
   <div className="mt-6 grid gap-4 sm:grid-cols-2">
    <label className="text-sm font-bold sm:col-span-2">Product title<input required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} className="auth-input mt-2" placeholder="e.g. Small Business Invoice Kit"/></label>
    <label className="text-sm font-bold sm:col-span-2">Short summary<input required maxLength={240} value={summary} onChange={e=>setSummary(e.target.value)} className="auth-input mt-2" placeholder="What does the buyer receive?"/></label>
    <label className="text-sm font-bold sm:col-span-2">Product description<textarea required rows={4} maxLength={5000} value={description} onChange={e=>setDescription(e.target.value)} className="auth-input mt-2" placeholder="Explain what's included, format and intended use."/></label>
    <label className="text-sm font-bold">Price (optional)<input type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} className="auth-input mt-2" placeholder="Leave blank for contact pricing"/></label>
    <label className="text-sm font-bold">Currency<select value={currency} onChange={e=>setCurrency(e.target.value)} className="auth-input mt-2"><option value="NGN">NGN — Nigerian Naira</option><option value="USD">USD — US Dollar</option><option value="GBP">GBP — British Pound</option><option value="EUR">EUR — Euro</option><option value="GHS">GHS — Ghanaian Cedi</option><option value="KES">KES — Kenyan Shilling</option><option value="ZAR">ZAR — South African Rand</option></select></label>
    <label className="text-sm font-bold sm:col-span-2">Download file (maximum 100 MB)<input id="digital-product-file" required type="file" accept=".pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.txt" onChange={e=>setFile(e.target.files?.[0]??null)} className="auth-input mt-2 file:mr-3 file:rounded-full file:border-0 file:bg-[#F5EBD0] file:px-4 file:py-2 file:text-xs file:font-bold"/></label>
    {file&&<p className="text-xs text-[#75645B] sm:col-span-2">Selected: {file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}
   </div>
   <button disabled={busy} className="mt-6 rounded-full bg-[#7F011F] px-6 py-3.5 text-sm font-extrabold text-white disabled:opacity-60">{busy?"Uploading and submitting...":"Submit digital product for review"}</button>
  </form>
  <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6">
   <h2 className="text-xl font-black text-[#30211D]">Your digital products</h2>
   {!initialListings.length?<p className="mt-3 text-sm text-[#75645B]">You have not submitted a digital product yet.</p>:<div className="mt-4 divide-y divide-[#EFE5D3]">{initialListings.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold text-[#30211D]">{item.title}</p><p className="mt-1 text-xs capitalize text-[#75645B]">{item.status.replaceAll("_"," ")} · {item.price_amount===null?"Contact for price":(item.currency??"")+" "+Number(item.price_amount).toLocaleString()}</p></div><a href={"/marketplace/"+item.id} className="text-sm font-bold text-[#7F011F] underline">Open listing</a></article>)}</div>}
  </section>
 </div>;
}
