"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";
import ListingImageManager from "@/components/listing-image-manager";
import EntityMediaManager from "@/components/entity-media-manager";

type BusinessInfo = { id: string; name: string; verificationStatus: string } | null;

export default function BusinessPortalClient({ userId, roleActive, requestStatus, business: initialBusiness }: {
  userId: string; roleActive: boolean; requestStatus: string | null; business: BusinessInfo;
}) {
  const router = useRouter();
  const [business, setBusiness] = useState<BusinessInfo>(initialBusiness);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("Company");
  const [country, setCountry] = useState("NG");
  const [website, setWebsite] = useState("");
  const [title, setTitle] = useState("");
  const [listingType, setListingType] = useState<"freelance_project" | "paid_task" | "job" | "business_opportunity">("freelance_project");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [deadline, setDeadline] = useState("");
  const [workMode, setWorkMode] = useState("remote");
  const [experienceLevel, setExperienceLevel] = useState("any");
  const [compensationType, setCompensationType] = useState("unspecified");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [lastListingId, setLastListingId] = useState<string | null>(null);

  async function requestAccess() {
    setBusy(true); setError(""); setNotice("");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("role_requests").insert({
        user_id: userId, requested_role: "business", status: "pending",
        note: "Requesting business publishing access."
      });
      if (error) throw error;
      setNotice("Your business access request has been submitted for review.");
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to submit request."); }
    finally { setBusy(false); }
  }

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const supabase = createClient();
      const base = businessName.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "business";
      const { data, error } = await supabase.from("businesses").insert({
        owner_user_id: userId, name: businessName.trim(),
        slug: base + "-" + crypto.randomUUID().slice(0, 8),
        business_type: businessType, country_code: country.toUpperCase(),
        website_url: website.trim() || null, verification_status: "unverified"
      }).select("id,name,verification_status").single();
      if (error) throw error;
      setBusiness({ id: data.id, name: data.name, verificationStatus: data.verification_status });
      setNotice("Business profile created. You can now submit an opportunity for review.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to create business profile."); }
    finally { setBusy(false); }
  }

  async function submitOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if (!business) throw new Error("Create your business profile first.");
      const supabase = createClient();
      const base = title.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "opportunity";
      const { data: createdListing, error } = await supabase.from("marketplace_listings").insert({
        owner_user_id: userId, business_id: business.id, listing_type: listingType,
        title: title.trim(), slug: base + "-" + crypto.randomUUID().slice(0, 8),
        summary: summary.trim(), description: description.trim(),
        price_amount: amount ? Number(amount) : null, currency: amount ? currency : null,
        country_code: country.toUpperCase(), status: "pending_review",
        application_deadline: deadline ? new Date(deadline + "T23:59:59").toISOString() : null,
        work_mode: workMode, experience_level: experienceLevel,
        compensation_type: compensationType,
        required_skills: [...new Set(requiredSkills.split(",").map(x => x.trim()).filter(Boolean).map(x => x.slice(0,50)))].slice(0,20)
      }).select("id").single();
      if (error) throw error;
      setLastListingId(createdListing.id);
      setTitle(""); setSummary(""); setDescription(""); setAmount("");
      setNotice("Opportunity submitted for review. It will appear publicly after approval.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to submit opportunity."); }
    finally { setBusy(false); }
  }

  if (!roleActive) return (
    <section className="mt-10 rounded-3xl border border-[#E7DCC4] bg-white p-7 md:p-9">
      <span className="rounded-full bg-[#F5EBD0] px-3 py-1.5 text-xs font-bold text-[#7F011F]">Business access</span>
      <h2 className="mt-5 text-2xl font-black text-[#30211D]">{requestStatus === "pending" ? "Your request is under review" : "Request a business account"}</h2>
      <p className="mt-3 max-w-xl text-sm leading-7 text-[#75645B]">{requestStatus === "pending" ? "Your request has been received. Publishing tools will unlock after approval." : "Your current account is an Individual Member account. Request business access to create a business profile and submit opportunities."}</p>
      {requestStatus !== "pending" && requestStatus !== "rejected" && <button onClick={requestAccess} disabled={busy} className="mt-6 rounded-full bg-[#7F011F] px-6 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? "Submitting..." : "Request business access"}</button>}
      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 rounded-xl bg-[#F5EBD0] p-3 text-sm text-[#30211D]">{notice}</p>}
    </section>
  );

  return <div className="mt-10 space-y-6">
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl border border-[#E7DCC4] bg-white p-4 text-sm text-[#30211D]">{notice}</p>}
    {!business ? <form onSubmit={createBusiness} className="rounded-3xl border border-[#E7DCC4] bg-white p-7 md:p-9">
      <h2 className="text-2xl font-black text-[#30211D]">Set up your business profile</h2>
      <p className="mt-2 text-sm leading-6 text-[#75645B]">Your business profile identifies the organisation publishing opportunities. Verification may be required before listings are approved.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-bold">Business name<input required maxLength={100} value={businessName} onChange={e=>setBusinessName(e.target.value)} className="auth-input mt-2" /></label>
        <label className="text-sm font-bold">Business type<div className="mt-2"><IGMSelect ariaLabel="Business type" value={businessType} onChange={setBusinessType} options={[{value:"Company",label:"Company"},{value:"Small business",label:"Small business"},{value:"Startup",label:"Startup"},{value:"Non-profit",label:"Non-profit"},{value:"Independent organisation",label:"Independent organisation"}]}/></div></label>
        <label className="text-sm font-bold">Country code<input required minLength={2} maxLength={2} value={country} onChange={e=>setCountry(e.target.value.toUpperCase())} className="auth-input mt-2" /></label>
        <label className="text-sm font-bold">Website (optional)<input type="url" value={website} onChange={e=>setWebsite(e.target.value)} className="auth-input mt-2" placeholder="https://example.com" /></label>
      </div>
      <button disabled={busy} className="mt-7 rounded-full bg-[#7F011F] px-6 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? "Creating..." : "Create business profile"}</button>
    </form> : <>
      <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#7F011F]">Business profile</p><h2 className="mt-2 text-2xl font-black text-[#30211D]">{business.name}</h2><p className="mt-2 text-sm text-[#75645B]">Verification status: <strong className="capitalize">{business.verificationStatus}</strong></p><EntityMediaManager entityType="business_profile" entityId={business.id} ownerUserId={userId} label="Business profile"/></section>
      <form onSubmit={submitOpportunity} className="rounded-3xl border border-[#E7DCC4] bg-white p-7 md:p-9">
        <h2 className="text-2xl font-black text-[#30211D]">Create an opportunity</h2>
        <p className="mt-2 text-sm leading-6 text-[#75645B]">Every submission enters review before becoming visible to members.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-bold sm:col-span-2">Opportunity title<input required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} className="auth-input mt-2" /></label>
          <label className="text-sm font-bold">Opportunity type<div className="mt-2"><IGMSelect ariaLabel="Opportunity type" value={listingType} onChange={value=>setListingType(value as typeof listingType)} options={[{value:"freelance_project",label:"Freelance project"},{value:"paid_task",label:"Paid task"},{value:"job",label:"Job"},{value:"business_opportunity",label:"Business opportunity"}]}/></div></label>
          <label className="text-sm font-bold">Country code<input required minLength={2} maxLength={2} value={country} onChange={e=>setCountry(e.target.value.toUpperCase())} className="auth-input mt-2" /></label>
          <label className="text-sm font-bold">Compensation (optional)<input type="number" min="0" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} className="auth-input mt-2" placeholder="Amount" /></label>
          <label className="text-sm font-bold">Currency<div className="mt-2"><IGMSelect ariaLabel="Compensation currency" value={currency} onChange={setCurrency} options={[{value:"NGN",label:"NGN — Nigerian Naira"},{value:"USD",label:"USD — US Dollar"},{value:"GBP",label:"GBP — British Pound"},{value:"EUR",label:"EUR — Euro"},{value:"GHS",label:"GHS — Ghanaian Cedi"},{value:"KES",label:"KES — Kenyan Shilling"},{value:"ZAR",label:"ZAR — South African Rand"}]}/></div></label>
          <label className="text-sm font-bold">Work arrangement<div className="mt-2"><IGMSelect ariaLabel="Work arrangement" value={workMode} onChange={setWorkMode} options={[{value:"remote",label:"Remote"},{value:"hybrid",label:"Hybrid"},{value:"on_site",label:"On-site"},{value:"flexible",label:"Flexible"}]}/></div></label>
          <label className="text-sm font-bold">Experience level<div className="mt-2"><IGMSelect ariaLabel="Experience level" value={experienceLevel} onChange={setExperienceLevel} options={[{value:"any",label:"Any level"},{value:"entry",label:"Entry level"},{value:"intermediate",label:"Intermediate"},{value:"experienced",label:"Experienced"}]}/></div></label>
          <label className="text-sm font-bold">Compensation type<div className="mt-2"><IGMSelect ariaLabel="Compensation type" value={compensationType} onChange={setCompensationType} options={[{value:"unspecified",label:"Not specified"},{value:"fixed",label:"Fixed amount"},{value:"hourly",label:"Hourly"},{value:"negotiable",label:"Negotiable"},{value:"commission",label:"Commission-based"},{value:"unpaid",label:"Unpaid"}]}/></div></label>
          <label className="text-sm font-bold">Application deadline<input type="date" value={deadline} onChange={e=>setDeadline(e.target.value)} className="auth-input mt-2"/></label>
          <label className="text-sm font-bold sm:col-span-2">Required skills (comma-separated)<input value={requiredSkills} onChange={e=>setRequiredSkills(e.target.value)} maxLength={1000} className="auth-input mt-2" placeholder="Research, communication, spreadsheets"/></label>
          <label className="text-sm font-bold sm:col-span-2">Short summary<textarea required maxLength={300} rows={3} value={summary} onChange={e=>setSummary(e.target.value)} className="auth-input mt-2" /></label>
          <label className="text-sm font-bold sm:col-span-2">Full details<textarea required maxLength={8000} rows={7} value={description} onChange={e=>setDescription(e.target.value)} className="auth-input mt-2" placeholder="Include requirements, deliverables, timeline and selection criteria." /></label>
        </div>
        <button disabled={busy} className="mt-7 rounded-full bg-[#7F011F] px-6 py-3.5 font-extrabold text-white disabled:opacity-60">{busy ? "Submitting..." : "Submit for review"}</button>
      </form>
      {lastListingId && <section className="rounded-3xl border border-[#E7DCC4] bg-white p-6"><h3 className="text-lg font-extrabold text-[#30211D]">Add photos to your opportunity</h3><p className="mt-1 text-sm text-[#75645B]">Show applicants the work, product or opportunity you are describing.</p><ListingImageManager listingId={lastListingId} ownerUserId={userId}/></section>}
    </>}
  </div>;
}
