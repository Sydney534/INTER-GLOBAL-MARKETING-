"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";
import ListingImageManager from "@/components/listing-image-manager";

const allowedTypes = new Set([
 "application/pdf","application/zip","application/x-zip-compressed",
 "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
 "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
 "application/vnd.openxmlformats-officedocument.presentationml.presentation",
 "application/msword","application/vnd.ms-excel","application/vnd.ms-powerpoint",
 "image/jpeg","image/png","image/webp","text/plain"
]);
type Listing={id:string;title:string;summary:string|null;description:string|null;status:string;price_amount:number|null;currency:string|null;created_at:string;category_id:string|null;business_id:string|null};
type Asset={id:string;listing_id:string;storage_path:string;file_name:string;mime_type:string;file_size_bytes:number};
type Option={id:string;name:string};
export default function DigitalProductsManager({userId,initialListings,initialAssets,categories,businesses}:{userId:string;initialListings:Listing[];initialAssets:Asset[];categories:Option[];businesses:Option[]}){
 const router=useRouter(); const [editing,setEditing]=useState<Listing|null>(null);
 const [title,setTitle]=useState("");const [summary,setSummary]=useState("");const [description,setDescription]=useState("");const [price,setPrice]=useState("");const [currency,setCurrency]=useState("NGN");const [categoryId,setCategoryId]=useState("");const [businessId,setBusinessId]=useState("");const [file,setFile]=useState<File|null>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [notice,setNotice]=useState("");
 function startEdit(item:Listing){setEditing(item);setTitle(item.title);setSummary(item.summary??"");setDescription(item.description??"");setPrice(item.price_amount===null?"":String(item.price_amount));setCurrency(item.currency??"NGN");setCategoryId(item.category_id??"");setBusinessId(item.business_id??"");setFile(null);setError("");setNotice("");}
 function reset(){setEditing(null);setTitle("");setSummary("");setDescription("");setPrice("");setCurrency("NGN");setCategoryId("");setBusinessId("");setFile(null);const input=document.getElementById("digital-product-file") as HTMLInputElement|null;if(input)input.value="";}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");setNotice("");let newPath:string|null=null;let createdListingId:string|null=null;
  try{
   if(!editing&&!file)throw new Error("Choose the digital file customers will receive.");
   if(file&&(!allowedTypes.has(file.type)||file.size<=0||file.size>104857600))throw new Error("Use a supported PDF, Office, ZIP, JPG, PNG, WEBP or TXT file under 100 MB.");
   const supabase=createClient();
   const slug=title.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"digital-product";
   if(editing){
    const {error}=await supabase.from("marketplace_listings").update({title:title.trim(),slug:slug+"-"+editing.id.slice(0,8),summary:summary.trim(),description:description.trim(),price_amount:price?Number(price):null,currency:price?currency:null,category_id:categoryId||null,business_id:businessId||null,status:"pending_review"}).eq("id",editing.id).eq("owner_user_id",userId);
    if(error)throw error;
    if(file){
     const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-180);
     newPath=userId+"/"+editing.id+"/"+crypto.randomUUID()+"-"+safeName;
     const {error:uploadError}=await supabase.storage.from("igm-digital-products").upload(newPath,file,{contentType:file.type,upsert:false});
     if(uploadError)throw uploadError;
    }
    if(file&&newPath){
     const asset=initialAssets.find(x=>x.listing_id===editing.id);
     if(asset){
      const {error:assetError}=await supabase.from("marketplace_digital_assets").update({storage_path:newPath,file_name:file.name,mime_type:file.type,file_size_bytes:file.size}).eq("id",asset.id);
      if(assetError)throw assetError;
      await supabase.storage.from("igm-digital-products").remove([asset.storage_path]);
     }else{
      const {error:assetError}=await supabase.from("marketplace_digital_assets").insert({listing_id:editing.id,owner_user_id:userId,storage_path:newPath,file_name:file.name,mime_type:file.type,file_size_bytes:file.size});
      if(assetError)throw assetError;
     }
    }
    setNotice("Product updated and sent back for review. Changes will appear publicly after approval.");
   }else{
    const {data:listing,error}=await supabase.from("marketplace_listings").insert({owner_user_id:userId,business_id:businessId||null,listing_type:"digital_product",category_id:categoryId||null,title:title.trim(),slug:slug+"-"+crypto.randomUUID().slice(0,8),summary:summary.trim(),description:description.trim(),price_amount:price?Number(price):null,currency:price?currency:null,country_code:"NG",status:"pending_review"}).select("id").single();
    if(error)throw error;createdListingId=listing.id;
    const safeName=file!.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-180);newPath=userId+"/"+listing.id+"/"+crypto.randomUUID()+"-"+safeName;
    const {error:uploadError}=await supabase.storage.from("igm-digital-products").upload(newPath,file!,{contentType:file!.type,upsert:false});
    if(uploadError)throw uploadError;
    const {error:assetError}=await supabase.from("marketplace_digital_assets").insert({listing_id:listing.id,owner_user_id:userId,storage_path:newPath,file_name:file!.name,mime_type:file!.type,file_size_bytes:file!.size});
    if(assetError)throw assetError;
    setNotice("Digital product submitted for review.");
   }
   reset();router.refresh();
  }catch(err){
   if(newPath){try{await createClient().storage.from("igm-digital-products").remove([newPath]);}catch{}}
   if(createdListingId){try{await createClient().from("marketplace_listings").delete().eq("id",createdListingId).eq("owner_user_id",userId);}catch{}}
   setError(err instanceof Error?err.message:"Unable to save the digital product.");
  }finally{setBusy(false);}
 }
 return <div className="space-y-6">
  {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
  {notice&&<p role="status" className="rounded-xl border border-[#C49A55] bg-white p-4 text-sm text-[#30211D]">{notice}</p>}
  <form onSubmit={submit} className="rounded-3xl border border-[#E7DCC4] bg-white p-6 md:p-8">
   <p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">{editing?"Edit product":"Publish a digital product"}</p>
   <h2 className="mt-2 text-2xl font-black text-[#30211D]">{editing?"Update your downloadable product":"Create your downloadable product"}</h2>
   {editing&&<p className="mt-2 text-xs text-[#75645B]">Saving edits sends the product back through moderation. Replace the download file only when needed.</p>}
   <div className="mt-6 grid gap-4 sm:grid-cols-2">
    <label className="text-sm font-bold sm:col-span-2">Product title<input required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} className="auth-input mt-2"/></label>
    <label className="text-sm font-bold sm:col-span-2">Short summary<input required maxLength={240} value={summary} onChange={e=>setSummary(e.target.value)} className="auth-input mt-2"/></label>
    <label className="text-sm font-bold sm:col-span-2">Product description<textarea required rows={5} maxLength={5000} value={description} onChange={e=>setDescription(e.target.value)} className="auth-input mt-2" placeholder="Explain what's included, file formats, compatibility and intended use."/></label>
    <label className="text-sm font-bold">Category<div className="mt-2"><IGMSelect ariaLabel="Product category" value={categoryId} onChange={setCategoryId} placeholder="Choose category" options={categories.map(x=>({value:x.id,label:x.name}))}/></div></label>
    {businesses.length>0&&<label className="text-sm font-bold">Publish under business<div className="mt-2"><IGMSelect ariaLabel="Publish under business" value={businessId} onChange={setBusinessId} options={[{value:"",label:"Personal seller account"},...businesses.map(x=>({value:x.id,label:x.name}))]}/></div></label>}
    <label className="text-sm font-bold">Price (optional)<input type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} className="auth-input mt-2" placeholder="Leave blank for contact pricing"/></label>
    <label className="text-sm font-bold">Currency<div className="mt-2"><IGMSelect ariaLabel="Currency" value={currency} onChange={setCurrency} options={[{value:"NGN",label:"NGN — Nigerian Naira"},{value:"USD",label:"USD — US Dollar"},{value:"GBP",label:"GBP — British Pound"},{value:"EUR",label:"EUR — Euro"},{value:"GHS",label:"GHS — Ghanaian Cedi"},{value:"KES",label:"KES — Kenyan Shilling"},{value:"ZAR",label:"ZAR — South African Rand"}]}/></div></label>
    <label className="text-sm font-bold sm:col-span-2">{editing?"Replace download file (optional)":"Download file (maximum 100 MB)"}<input id="digital-product-file" required={!editing} type="file" accept=".pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.txt" onChange={e=>setFile(e.target.files?.[0]??null)} className="auth-input mt-2 file:mr-3 file:rounded-full file:border-0 file:bg-[#F5EBD0] file:px-4 file:py-2 file:text-xs file:font-bold"/></label>
    {file&&<p className="text-xs text-[#75645B] sm:col-span-2">Selected: {file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}
   </div>
   <div className="mt-6 flex flex-wrap gap-3"><button disabled={busy} className="rounded-full bg-[#7F011F] px-6 py-3.5 text-sm font-extrabold text-white disabled:opacity-60">{busy?"Saving...":editing?"Save changes":"Submit for review"}</button>{editing&&<button type="button" onClick={reset} className="rounded-full border border-[#D8C9B2] px-6 py-3.5 text-sm font-bold text-[#30211D]">Cancel edit</button>}</div>
  </form>
  <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6">
   <h2 className="text-xl font-black text-[#30211D]">Your digital products</h2>
   {!initialListings.length?<p className="mt-3 text-sm text-[#75645B]">You have not submitted a digital product yet.</p>:<div className="mt-4 divide-y divide-[#EFE5D3]">{initialListings.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="font-bold text-[#30211D]">{item.title}</p><p className="mt-1 text-xs capitalize text-[#75645B]">{item.status.replaceAll("_"," ")} · {item.price_amount===null?"Contact for price":(item.currency??"")+" "+Number(item.price_amount).toLocaleString()}</p><p className="mt-1 text-xs text-[#75645B]">{initialAssets.find(a=>a.listing_id===item.id)?.file_name??"No file attached"}</p></div><div className="flex gap-3"><a href={"/marketplace/"+item.id} className="text-sm font-bold text-[#7F011F] underline">Open</a><button type="button" onClick={()=>startEdit(item)} className="text-sm font-bold text-[#7F011F] underline">Edit</button></div><div className="w-full"><ListingImageManager listingId={item.id} ownerUserId={userId}/></div></article>)}</div>}
  </section>
 </div>;
}
