"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";

type Member = { id: string; full_name: string | null; username: string | null; country_code: string | null; created_at: string };
type Business = { id: string; name: string; owner_user_id: string; country_code: string | null; verification_status: string; verification_badge_tier?: string; created_at: string; description?: string | null; website_url?: string | null; business_type?: string | null };
type VerificationReview = { id: string; business_id: string; actor_user_id: string; action: string; previous_status: string; new_status: string; reason: string | null; created_at: string };
type Listing = { id: string; title: string; listing_type: string; status: string; country_code: string | null; owner_user_id: string; created_at: string; summary?: string | null; description?: string | null; price_amount?: number | null; currency?: string | null };
type Application = { id: string; listing_id: string; applicant_user_id: string; status: string; created_at: string };
type RoleRequest = { id: string; user_id: string; requested_role: string; status: string; note?: string | null; created_at: string };
type DigitalAsset = { id: string; listing_id: string; file_name: string; file_size_bytes: number };

function date(value: string) {
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
function shortId(value: string) { return value.slice(0, 8); }

export default function OwnerOperationsClient({ members, businesses, listings, applications, requests, verificationHistory, digitalAssets }:{
  members: Member[]; businesses: Business[]; listings: Listing[]; applications: Application[]; requests: RoleRequest[]; verificationHistory: VerificationReview[]; digitalAssets: DigitalAsset[];
}) {
  const [roleRequests, setRoleRequests] = useState(requests);
  const [busyRequest, setBusyRequest] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [listingStatus, setListingStatus] = useState("pending_review");
  const [marketplaceListings, setMarketplaceListings] = useState(listings);
  const [busyListing, setBusyListing] = useState("");
  const [listingMessage, setListingMessage] = useState("");
  const [businessStatus, setBusinessStatus] = useState("all");
  const reviews = verificationHistory;
  const [reviewReasons, setReviewReasons] = useState<Record<string,string>>({});
  const [busyBusiness, setBusyBusiness] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");

  async function reviewBusiness(business: Business, action: "verify" | "reject" | "revoke") {
    const reason = (reviewReasons[business.id] ?? "").trim();
    if (action === "reject" && !reason) {
      setVerificationMessage("Enter a reason before rejecting a business.");
      return;
    }
    const labels = { verify: "verify", reject: "reject", revoke: "revoke verification for" };
    if (!window.confirm(`Are you sure you want to ${labels[action]} ${business.name}?`)) return;
    setBusyBusiness(business.id);
    setVerificationMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("owner_review_business_verification", {
        p_business_id: business.id,
        p_action: action,
        p_reason: reason || null
      });
      if (error) throw error;
      setVerificationMessage(action === "verify" ? `${business.name} is now verified.` : action === "reject" ? `${business.name} verification was rejected.` : `${business.name} verification was revoked.`);
      window.location.reload();
    } catch (e) {
      setVerificationMessage(e instanceof Error ? e.message : "Unable to update business verification.");
    } finally {
      setBusyBusiness("");
    }
  }

  async function reviewMarketplaceListing(item: Listing, approve: boolean) {
    const action = approve ? "approve" : "reject";
    if (!window.confirm("Are you sure you want to " + action + " “" + item.title + "”?")) return;
    setBusyListing(item.id);
    setListingMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("owner_review_marketplace_listing", { p_listing_id: item.id, p_action: action });
      if (error) throw error;
      setMarketplaceListings(old => old.map(listing => listing.id === item.id ? { ...listing, status: approve ? "active" : "rejected" } : listing));
      setListingMessage(approve ? "Listing approved and published." : "Listing rejected.");
    } catch (e) {
      setListingMessage(e instanceof Error ? e.message : "Unable to review this marketplace listing.");
    } finally { setBusyListing(""); }
  }

  async function reviewRoleRequest(item: RoleRequest, approve: boolean) {
    setBusyRequest(item.id); setRequestMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("owner_review_role_request", {
        p_request_id: item.id,
        p_approve: approve
      });
      if (error) throw error;
      setRoleRequests(old => old.filter(x => x.id !== item.id));
      setRequestMessage(approve ? "Role approved successfully." : "Role request rejected.");
    } catch (e) {
      setRequestMessage(e instanceof Error ? e.message : "Unable to process this role request.");
    } finally { setBusyRequest(""); }
  }

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return members.filter(m => !q || [m.full_name, m.username, m.id, m.country_code].some(v => (v ?? "").toLowerCase().includes(q)));
  }, [members, memberQuery]);
  const filteredListings = useMemo(() => marketplaceListings.filter(x => listingStatus === "all" || x.status === listingStatus), [marketplaceListings, listingStatus]);
  const filteredBusinesses = useMemo(() => businesses.filter(x => businessStatus === "all" || x.verification_status === businessStatus), [businesses, businessStatus]);

  const nav = [
    ["analytics","Analytics"],["overview","Overview"],["members","Members"],["businesses","Businesses"],["listings","Marketplace"],["applications","Applications"],["requests","Role requests"]
  ];

  return <div className="mt-8 space-y-8">
    <nav aria-label="Owner sections" className="sticky top-2 z-20 flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-sm backdrop-blur">
      {nav.map(([id,label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">{label}</a>)}
    </nav>

    <section id="overview" className="scroll-mt-24">
      <div className="mb-4"><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Operations snapshot</p><h2 className="mt-1 text-2xl font-black text-slate-950">Platform activity</h2></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Members in latest view", members.length, "Newest registered accounts"],
          ["Businesses in latest view", businesses.length, "Business profiles"],
          ["Listings in latest view", marketplaceListings.length, "Marketplace submissions"],
          ["Applications in latest view", applications.length, "Opportunity applications"]
        ].map(([label,value,sub]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{sub}</p></article>)}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Listings awaiting review</p><p className="mt-2 text-2xl font-black text-slate-950">{marketplaceListings.filter(x=>x.status==="pending_review").length}</p></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Unverified businesses</p><p className="mt-2 text-2xl font-black text-slate-950">{businesses.filter(x=>x.verification_status==="unverified").length}</p></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Pending role requests</p><p className="mt-2 text-2xl font-black text-slate-950">{roleRequests.filter(x=>x.status==="pending").length}</p></article>
      </div>
    </section>

    <section id="members" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">People</p><h2 className="mt-1 text-2xl font-black text-slate-950">Member directory</h2><p className="mt-1 text-sm text-slate-500">Latest 100 registered profiles. Search by name, username, country or account ID.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">{members.length} loaded</span></div>
      <input value={memberQuery} onChange={e=>setMemberQuery(e.target.value)} placeholder="Search members..." className="mt-5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-600"/>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="pb-3">Member</th><th className="pb-3">Country</th><th className="pb-3">Joined</th><th className="pb-3">Account ref</th></tr></thead><tbody>{filteredMembers.map(m=><tr key={m.id} className="border-t border-slate-100"><td className="py-3"><p className="font-bold text-slate-900">{m.full_name || "IGM member"}</p><p className="text-xs text-slate-500">{m.username ? "@"+m.username : "No username set"}</p></td><td className="py-3 text-slate-700">{m.country_code || "—"}</td><td className="py-3 text-slate-700">{date(m.created_at)}</td><td className="py-3 font-mono text-xs text-slate-500">{shortId(m.id)}</td></tr>)}</tbody></table>{filteredMembers.length===0 && <p className="py-6 text-sm text-slate-500">No matching members in the latest 100 profiles.</p>}</div>
    </section>

    <section id="businesses" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Organisations</p><h2 className="mt-1 text-2xl font-black text-slate-950">Business verification and oversight</h2><p className="mt-1 text-sm text-slate-500">Owner-only verification decisions. Every decision is recorded in the verification history and platform audit log.</p></div><div className="w-full sm:w-64"><IGMSelect ariaLabel="Business verification status" value={businessStatus} onChange={setBusinessStatus} options={[{value:"all",label:"All statuses"},{value:"unverified",label:"Unverified"},{value:"pending",label:"Pending"},{value:"verified",label:"Verified"},{value:"rejected",label:"Rejected"}]}/></div></div>
      {verificationMessage && <p role="status" className="mt-4 rounded-xl border border-[#D9C69D] bg-[#F5EBD0] p-3 text-sm text-[#30211D]">{verificationMessage}</p>}
      <div className="mt-5 space-y-3">{filteredBusinesses.map(b=><article key={b.id} className="rounded-2xl border border-slate-200 p-4 md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="font-bold text-slate-950">{b.name}</p><p className="mt-1 text-xs text-slate-500">{b.business_type || "Business"} · {b.country_code || "Country not provided"} · Owner {shortId(b.owner_user_id)} · Created {date(b.created_at)}</p>{b.website_url && <a className="mt-2 inline-block break-all text-sm font-semibold text-[#7F011F] underline" href={b.website_url} target="_blank" rel="noreferrer">{b.website_url}</a>}{b.description && <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-slate-600">{b.description}</p>}</div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">{b.verification_status.replaceAll("_"," ")}</span>{b.verification_status==="verified"&&<><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold text-[#30211D]">{b.verification_badge_tier==="gold"?"Gold badge":"Espresso badge"}</span><button disabled={!!busyBusiness} onClick={async()=>{setBusyBusiness(b.id);const client=createClient();const next=b.verification_badge_tier==="gold"?"espresso":"gold";const {error}=await client.rpc("owner_set_business_badge_tier",{p_business_id:b.id,p_badge_tier:next});if(error)setVerificationMessage(error.message);else window.location.reload();setBusyBusiness("");}} className="rounded-full border border-[#C49A55] px-3 py-1.5 text-xs font-bold text-[#7F011F] disabled:opacity-50">{b.verification_badge_tier==="gold"?"Remove gold badge":"Grant gold badge"}</button></>}</div></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]"><input value={reviewReasons[b.id] ?? ""} onChange={e=>setReviewReasons(old=>({...old,[b.id]:e.target.value}))} maxLength={300} placeholder={b.verification_status==="verified" ? "Optional reason for revoking verification" : "Review note (required when rejecting)"} className="min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#7F011F]"/><div className="flex flex-wrap gap-2">
          {b.verification_status!=="verified" && <button disabled={!!busyBusiness} onClick={()=>reviewBusiness(b,"verify")} className="rounded-xl bg-[#7F011F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyBusiness===b.id?"Saving...":"Verify business"}</button>}
          {b.verification_status!=="rejected" && <button disabled={!!busyBusiness} onClick={()=>reviewBusiness(b,"reject")} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 disabled:opacity-50">Reject</button>}
          {b.verification_status==="verified" && <button disabled={!!busyBusiness} onClick={()=>reviewBusiness(b,"revoke")} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-50">Revoke verification</button>}
        </div></div>
      </article>)}{filteredBusinesses.length===0 && <p className="py-5 text-sm text-slate-500">No businesses match this filter in the latest 100 profiles.</p>}</div>
      <div className="mt-8 border-t border-slate-200 pt-6"><h3 className="text-lg font-black text-slate-950">Verification history</h3><p className="mt-1 text-sm text-slate-500">Most recent owner decisions, including the previous and resulting status.</p><div className="mt-3 space-y-2">{reviews.slice(0,50).map(r=><article key={r.id} className="rounded-xl bg-slate-50 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold capitalize text-slate-900">{r.action} · {businesses.find(b=>b.id===r.business_id)?.name ?? "Business record"}</p><span className="text-xs text-slate-500">{date(r.created_at)}</span></div><p className="mt-1 text-xs text-slate-600">{r.previous_status} → {r.new_status} · Owner {shortId(r.actor_user_id)}</p>{r.reason && <p className="mt-2 text-sm text-slate-600">{r.reason}</p>}</article>)}{reviews.length===0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No verification decisions have been recorded yet.</p>}</div></div>
    </section>

    <section id="listings" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Commerce and opportunities</p><h2 className="mt-1 text-2xl font-black text-slate-950">Marketplace control</h2><p className="mt-1 text-sm text-slate-500">Review submitted marketplace products, services, tasks, projects and jobs. Pending submissions remain here until you approve or reject them.</p></div><div className="w-full sm:w-64"><IGMSelect ariaLabel="Marketplace listing status" value={listingStatus} onChange={setListingStatus} options={[{value:"all",label:"All statuses"},{value:"draft",label:"Draft"},{value:"pending_review",label:"Pending review"},{value:"active",label:"Active"},{value:"paused",label:"Paused"},{value:"closed",label:"Closed"},{value:"rejected",label:"Rejected"}]}/></div></div>
      {listingMessage && <p role="status" className="mt-4 rounded-xl border border-[#D9C69D] bg-[#F5EBD0] p-3 text-sm text-[#30211D]">{listingMessage}</p>}
      <div className="mt-4 space-y-3">{filteredListings.map(x=><article key={x.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><p className="font-bold text-slate-900">{x.title}</p><p className="mt-1 text-xs capitalize text-slate-500">{x.listing_type.replaceAll("_"," ")} · {x.country_code || "Country not provided"} · Publisher {shortId(x.owner_user_id)} · {date(x.created_at)}</p>{x.price_amount !== null && x.price_amount !== undefined && <p className="mt-1 text-sm font-semibold text-slate-700">{x.currency || ""} {x.price_amount}</p>}<p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{x.summary || x.description || "No description provided."}</p>{x.listing_type === "digital_product" && digitalAssets.find(asset => asset.listing_id === x.id) && <div className="mt-3 rounded-xl bg-[#F5EBD0] p-3"><p className="text-xs font-bold text-[#30211D]">Attached digital file</p><p className="mt-1 text-sm text-[#30211D]">{digitalAssets.find(asset => asset.listing_id === x.id)?.file_name} · {((digitalAssets.find(asset => asset.listing_id === x.id)?.file_size_bytes ?? 0) / 1024 / 1024).toFixed(2)} MB</p><a href={"/api/admin/digital-products/" + x.id + "/preview"} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-sm font-extrabold text-[#7F011F] underline">Preview file</a></div>}</div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">{x.status.replaceAll("_"," ")}</span></div>{x.status === "pending_review" && <div className="mt-4 flex flex-wrap justify-end gap-2"><button disabled={!!busyListing} onClick={()=>reviewMarketplaceListing(x,false)} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 disabled:opacity-50">Reject</button><button disabled={!!busyListing} onClick={()=>reviewMarketplaceListing(x,true)} className="rounded-xl bg-[#7F011F] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyListing===x.id ? "Saving..." : "Approve & publish"}</button></div>}</article>)}{filteredListings.length===0 && <p className="py-5 text-sm text-slate-500">No listings match this filter in the latest 100 records.</p>}</div>
    </section>

    <section id="applications" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Opportunity pipeline</p><h2 className="mt-1 text-2xl font-black text-slate-950">Applications</h2><p className="mt-1 text-sm text-slate-500">Latest 100 applications. Applicant and listing references are shortened for safer display.</p>
      <div className="mt-4 space-y-2">{applications.map(a=><article key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-mono text-xs text-slate-600">Applicant {shortId(a.applicant_user_id)}</p><p className="mt-1 text-xs text-slate-500">Listing {shortId(a.listing_id)} · {date(a.created_at)}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">{a.status}</span></article>)}{applications.length===0 && <p className="py-5 text-sm text-slate-500">No applications have been recorded yet.</p>}</div>
    </section>

    <section id="requests" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Account permissions</p><h2 className="mt-1 text-2xl font-black text-slate-950">Role requests</h2><p className="mt-1 text-sm text-slate-500">Latest 100 requests for additional platform roles.</p>
      {requestMessage && <p role="status" className="mt-4 rounded-xl border border-[#D9C69D] bg-[#F5EBD0] p-3 text-sm text-[#30211D]">{requestMessage}</p>}
      <div className="mt-4 space-y-3">{roleRequests.map(r=><article key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white p-4"><div><p className="font-bold capitalize text-slate-900">{r.requested_role.replaceAll("_"," ")}</p><p className="mt-1 text-xs text-slate-500">Member {shortId(r.user_id)} · {date(r.created_at)}</p>{r.note && <p className="mt-2 max-w-xl text-sm text-slate-600">{r.note}</p>}<span className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-bold capitalize text-amber-800">{r.status}</span></div>{r.status==="pending" && <div className="flex gap-2"><button disabled={!!busyRequest} onClick={()=>reviewRoleRequest(r,false)} className="rounded-full border border-[#7F011F]/20 px-4 py-2 text-sm font-bold text-[#7F011F] disabled:opacity-50">Reject</button><button disabled={!!busyRequest} onClick={()=>reviewRoleRequest(r,true)} className="rounded-full bg-[#7F011F] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busyRequest===r.id?"Saving...":"Approve"}</button></div>}</article>)}{roleRequests.length===0 && <p className="py-5 text-sm text-slate-500">No role requests have been submitted.</p>}</div>
    </section>
  </div>;
}
