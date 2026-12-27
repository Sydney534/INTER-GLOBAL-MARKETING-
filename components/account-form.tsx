"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";

export default function AccountForm({ userId, initial }:{userId:string;initial:{full_name:string|null;username:string|null;country_code:string|null;preferred_currency:string|null;preferred_language:string|null;bio:string|null}}) {
  const [fullName,setFullName]=useState(initial.full_name??"");
  const [username,setUsername]=useState(initial.username??"");
  const [country,setCountry]=useState(initial.country_code??"");
  const [currency,setCurrency]=useState(initial.preferred_currency??"USD");
  const [language,setLanguage]=useState(initial.preferred_language??"en");
  const [bio,setBio]=useState(initial.bio??"");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  async function save(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setMessage("");setError("");
    const supabase=createClient();
    const {error}=await supabase.from("profiles").update({
      full_name:fullName.trim(),
      username:username.trim().replace(/^@/,"").toLowerCase()||null,
      country_code:country.trim().toUpperCase()||null,
      preferred_currency:currency,
      preferred_language:language,
      bio:bio.trim()||null
    }).eq("id",userId);
    if(error)setError(error.message);else setMessage("Your profile has been updated.");
    setBusy(false);
  }
  return <form onSubmit={save} className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-semibold text-slate-700">Full name<input value={fullName} onChange={e=>setFullName(e.target.value)} maxLength={100} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-slate-600"/></label>
      <label className="text-sm font-semibold text-slate-700">Username<input value={username} onChange={e=>setUsername(e.target.value)} maxLength={30} placeholder="yourusername" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-slate-600"/></label>
      <label className="text-sm font-semibold text-slate-700">Country code<input value={country} onChange={e=>setCountry(e.target.value.toUpperCase())} minLength={2} maxLength={2} placeholder="NG" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-slate-600"/></label>
      <label className="text-sm font-semibold text-slate-700">Preferred currency<div className="mt-2"><IGMSelect ariaLabel="Preferred currency" value={currency} onChange={setCurrency} options={[{value:"USD",label:"USD — US Dollar"},{value:"NGN",label:"NGN — Nigerian Naira"},{value:"GBP",label:"GBP — British Pound"},{value:"EUR",label:"EUR — Euro"},{value:"GHS",label:"GHS — Ghanaian Cedi"},{value:"KES",label:"KES — Kenyan Shilling"},{value:"ZAR",label:"ZAR — South African Rand"}]}/></div></label>
      <label className="text-sm font-semibold text-slate-700">Preferred language<div className="mt-2"><IGMSelect ariaLabel="Preferred language" value={language} onChange={setLanguage} options={[{value:"en",label:"English"},{value:"fr",label:"French"},{value:"es",label:"Spanish"},{value:"pt",label:"Portuguese"},{value:"ar",label:"Arabic"}]}/></div></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">About you<textarea value={bio} onChange={e=>setBio(e.target.value)} maxLength={500} rows={4} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-slate-600" placeholder="A short introduction..."/></label>
    </div>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    <button disabled={busy} className="rounded-xl bg-slate-950 px-6 py-3 font-bold text-white disabled:opacity-50">{busy?"Saving...":"Save profile"}</button>
  </form>;
}
