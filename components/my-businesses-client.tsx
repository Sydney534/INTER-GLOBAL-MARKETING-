"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import B2BBusinessProfileEditor from "@/components/b2b-business-profile-editor";

type Business = { id: string; name: string; slug: string; business_type: string | null; country_code: string | null; verification_status: string; website_url: string | null; industry?:string|null; city?:string|null; region?:string|null; business_address?:string|null; description?:string|null };

export default function MyBusinessesClient({ businesses, maxBusinesses, isOwner }: { businesses: Business[]; maxBusinesses: number | null; isOwner: boolean }) {
  const router = useRouter();
  const canCreate = maxBusinesses === null || businesses.length < maxBusinesses;
  const [open, setOpen] = useState(businesses.length === 0 && canCreate);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("Company");
  const [country, setCountry] = useState("NG");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [description, setDescription] = useState("");

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, business_type: type, country_code: country.toUpperCase(), website_url: website || null, description: description || null, industry, city, region })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to create business.");
      router.push(`/business?business=${result.business.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create business.");
    } finally { setBusy(false); }
  }

  return <div className="mt-8 space-y-6">
    {businesses.length > 0 ? <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Your organisations</p><h2 className="mt-1 text-2xl font-black text-[#30211D]">Business portfolio</h2></div><p className="text-sm text-[#75645B]">{businesses.length} business{businesses.length === 1 ? "" : "es"}{maxBusinesses === null ? " · Unlimited" : ` · ${maxBusinesses} allowed`}</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        {businesses.map(b => <article key={b.id} className="rounded-2xl border border-[#E7DCC4] bg-white p-6 transition hover:border-[#C49A55] hover:shadow-md"><Link href={`/business?business=${b.id}`} className="block">
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-xl font-black text-[#30211D]">{b.name}</h3><p className="mt-1 text-sm text-[#75645B]">{b.business_type || "Business"} · {b.country_code || "Country not set"}</p></div><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold capitalize text-[#7F011F]">{b.verification_status}</span></div>
          {b.website_url && <p className="mt-3 truncate text-sm text-[#7F011F]">{b.website_url}</p>}
          <p className="mt-5 text-sm font-extrabold text-[#7F011F]">Open business workspace →</p></Link><B2BBusinessProfileEditor business={b}/>
        </article>)}
      </div>
    </section> : <section className="rounded-3xl border border-[#E7DCC4] bg-white p-7"><h2 className="text-xl font-black text-[#30211D]">No businesses added yet</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">Add a business you own or are authorised to manage. Each business gets its own profile and workspace.</p></section>}

    {canCreate ? <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Business setup</p><h2 className="mt-1 text-2xl font-black text-[#30211D]">Add a business</h2><p className="mt-2 text-sm text-[#75645B]">{isOwner ? "Your platform-owner account has unlimited business workspaces." : `Your account can manage up to ${maxBusinesses} business${maxBusinesses === 1 ? "" : "es"}.`}</p></div><button type="button" onClick={() => setOpen(!open)} className="rounded-full border border-[#C49A55] px-4 py-2 text-sm font-bold text-[#7F011F]">{open ? "Close form" : "Add business +"}</button></div>
      {open && <form onSubmit={createBusiness} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold text-[#30211D] sm:col-span-2">Business name<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} className="auth-input mt-2" placeholder="e.g. StockPilot" /></label>
        <label className="text-sm font-bold text-[#30211D]">Business type<input required maxLength={60} value={type} onChange={e=>setType(e.target.value)} className="auth-input mt-2" /></label>
        <label className="text-sm font-bold text-[#30211D]">Country code<input required minLength={2} maxLength={2} value={country} onChange={e=>setCountry(e.target.value.toUpperCase())} className="auth-input mt-2" /></label>
        <label className="text-sm font-bold text-[#30211D]">Industry<input maxLength={100} value={industry} onChange={e=>setIndustry(e.target.value)} className="auth-input mt-2" placeholder="e.g. Manufacturing" /></label>
        <label className="text-sm font-bold text-[#30211D]">City<input maxLength={100} value={city} onChange={e=>setCity(e.target.value)} className="auth-input mt-2" placeholder="City" /></label>
        <label className="text-sm font-bold text-[#30211D]">State / Region<input maxLength={100} value={region} onChange={e=>setRegion(e.target.value)} className="auth-input mt-2" placeholder="Region" /></label>
        <label className="text-sm font-bold text-[#30211D] sm:col-span-2">Website (optional)<input type="url" value={website} onChange={e=>setWebsite(e.target.value)} className="auth-input mt-2" placeholder="https://..." /></label>
        <label className="text-sm font-bold text-[#30211D] sm:col-span-2">Description (optional)<textarea rows={4} maxLength={2000} value={description} onChange={e=>setDescription(e.target.value)} className="auth-input mt-2" placeholder="What does this business do?" /></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{error}</p>}
        <div className="sm:col-span-2"><button disabled={busy} className="rounded-full bg-[#7F011F] px-6 py-3 font-extrabold text-white disabled:opacity-60">{busy ? "Creating..." : "Create business workspace"}</button></div>
      </form>}
    </section> : <section className="rounded-2xl border border-[#E7DCC4] bg-white p-6"><h2 className="font-bold text-[#30211D]">Business limit reached</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">Your current plan allows {maxBusinesses} business. Upgrade your IGM plan when subscriptions become available to add more. Your existing business and its workspace remain available.</p></section>}
  </div>;
}
