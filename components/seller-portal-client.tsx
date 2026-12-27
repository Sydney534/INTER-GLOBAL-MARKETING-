"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";

export default function SellerPortalClient({ userId, username, requestStatus, initialListings }: {
  userId:string; username:string|null; requestStatus:string|null;
  initialListings:{id:string;title:string;listing_type:string;status:string;created_at:string}[];
}) {
  const router=useRouter();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [title,setTitle]=useState("");
  const [type,setType]=useState<"product"|"digital_product"|"service">("product");
  const [summary,setSummary]=useState("");
  const [description,setDescription]=useState("");
  const [price,setPrice]=useState("");
  const [currency,setCurrency]=useState("NGN");
  const [country,setCountry]=useState("NG");

  async function requestAccess(){
    setBusy(true);setError("");setNotice("");
    try{
      const supabase=createClient();
      const {error}=await supabase.from("role_requests").insert({user_id:userId,requested_role:"seller",status:"pending",note:"Requesting individual seller marketplace access."});
      if(error)throw error;
      setNotice("Your individual seller access request has been submitted for review.");
      router.refresh();
    }catch(e){setError(e instanceof Error?e.message:"Unable to submit your request.");}
    finally{setBusy(false);}
  }

  async function publishListing(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setError("");setNotice("");
    try{
      if(!username)throw new Error("Add a unique username in Account settings before publishing your public seller storefront.");
      const supabase=createClient();
      const base=title.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"listing";
      const {error}=await supabase.from("marketplace_listings").insert({
        owner_user_id:userId,business_id:null,listing_type:type,title:title.trim(),
        slug:base+"-"+crypto.randomUUID().slice(0,8),summary:summary.trim(),
        description:description.trim(),price_amount:price?Number(price):null,
        currency:price?currency:null,country_code:country.toUpperCase(),status:"pending_review"
      });
      if(error)throw error;
      setTitle("");setSummary("");setDescription("");setPrice("");
      setNotice("Your listing has been submitted for review. It will appear in the marketplace after approval.");
      router.refresh();
    }catch(e){setError(e instanceof Error?e.message:"Unable to submit this listing.");}
    finally{setBusy(false);}
  }

  if(requestStatus!=="active")return <section className="mt-8 rounded-3xl border border-[#E7DCC4] bg-white p-7">
    <p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Individual seller access</p>
    <h2 className="mt-3 text-2xl font-black text-[#30211D]">{requestStatus==="pending"?"Your request is under review":"Start selling as an individual"}</h2>
    <p className="mt-3 text-sm leading-7 text-[#75645B]">You do not need to register a company or create a business account. Request seller access using your individual IGM account, then publish products, digital goods or services under your own profile.</p>
    {requestStatus!=="pending"&&<button onClick={requestAccess} disabled={busy} className="mt-6 rounded-full bg-[#7F011F] px-6 py-3 font-extrabold text-white disabled:opacity-60">{busy?"Submitting...":"Request seller access"}</button>}
    {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {notice&&<p role="status" className="mt-4 rounded-xl bg-[#F5EBD0] p-3 text-sm text-[#30211D]">{notice}</p>}
  </section>;

  return <div className="mt-8 space-y-6">
    <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Your individual storefront</p>
      <h2 className="mt-2 text-2xl font-black text-[#30211D]">Sell under your own name</h2>
      <p className="mt-2 text-sm leading-6 text-[#75645B]">Your seller page is connected to your individual member profile, not a company profile.</p>
      {username?<Link href={`/members/${username}`} className="mt-4 inline-flex font-bold text-[#7F011F] underline">View your public storefront →</Link>:<p className="mt-4 text-sm font-semibold text-[#7F011F]">Set a username in <Link href="/account" className="underline">Account settings</Link> to activate your public storefront.</p>}
    </section>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {notice&&<p role="status" className="rounded-xl border border-[#E7DCC4] bg-white p-4 text-sm text-[#30211D]">{notice}</p>}
    <form onSubmit={publishListing} className="rounded-3xl border border-[#E7DCC4] bg-white p-7 md:p-9">
      <h2 className="text-2xl font-black text-[#30211D]">Create a marketplace listing</h2>
      <p className="mt-2 text-sm leading-6 text-[#75645B]">Listings are checked before publication. Keep product details, pricing and claims accurate.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-bold sm:col-span-2">Listing title<input required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} className="auth-input mt-2"/></label>
        <label className="text-sm font-bold">Listing type<div className="mt-2"><IGMSelect ariaLabel="Listing type" value={type} onChange={v=>setType(v as typeof type)} options={[{value:"product",label:"Physical product",description:"Goods you can deliver or arrange collection for."},{value:"digital_product",label:"Digital product",description:"Downloads, templates, guides and other digital goods."},{value:"service",label:"Service",description:"A service you personally provide."}]}/></div></label>
        <label className="text-sm font-bold">Country code<input required minLength={2} maxLength={2} value={country} onChange={e=>setCountry(e.target.value.toUpperCase())} className="auth-input mt-2"/></label>
        <label className="text-sm font-bold">Price (optional)<input type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} className="auth-input mt-2" placeholder="Leave blank for contact pricing"/></label>
        <label className="text-sm font-bold">Currency<div className="mt-2"><IGMSelect ariaLabel="Currency" value={currency} onChange={setCurrency} options={[{value:"NGN",label:"NGN — Nigerian Naira"},{value:"USD",label:"USD — US Dollar"},{value:"GBP",label:"GBP — British Pound"},{value:"EUR",label:"EUR — Euro"},{value:"GHS",label:"GHS — Ghanaian Cedi"},{value:"KES",label:"KES — Kenyan Shilling"},{value:"ZAR",label:"ZAR — South African Rand"}]}/></div></label>
        <label className="text-sm font-bold sm:col-span-2">Short summary<input required maxLength={240} value={summary} onChange={e=>setSummary(e.target.value)} className="auth-input mt-2"/></label>
        <label className="text-sm font-bold sm:col-span-2">Full description<textarea required maxLength={5000} rows={5} value={description} onChange={e=>setDescription(e.target.value)} className="auth-input mt-2"/></label>
      </div>
      <button disabled={busy} className="mt-7 rounded-full bg-[#7F011F] px-6 py-3.5 font-extrabold text-white disabled:opacity-60">{busy?"Submitting...":"Submit listing for review"}</button>
    </form>
    <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6"><h2 className="text-xl font-black text-[#30211D]">Your listings</h2>{!initialListings.length?<p className="mt-3 text-sm text-[#75645B]">You have not submitted any listings yet.</p>:<div className="mt-4 divide-y divide-[#EFE5D3]">{initialListings.map(x=><div key={x.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-bold text-[#30211D]">{x.title}</p><p className="text-xs text-[#75645B]">{x.listing_type.replaceAll("_"," ")}</p></div><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold capitalize text-[#7F011F]">{x.status.replaceAll("_"," ")}</span></div>)}</div>}</section>
  </div>;
}
