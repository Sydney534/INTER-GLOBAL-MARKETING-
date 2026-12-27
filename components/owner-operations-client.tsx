"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Member = { id: string; full_name: string | null; username: string | null; country_code: string | null; created_at: string };
type Business = { id: string; name: string; owner_user_id: string; country_code: string | null; verification_status: string; created_at: string };
type Listing = { id: string; title: string; listing_type: string; status: string; country_code: string | null; owner_user_id: string; created_at: string };
type Application = { id: string; listing_id: string; applicant_user_id: string; status: string; created_at: string };
type RoleRequest = { id: string; user_id: string; requested_role: string; status: string; note?: string | null; created_at: string };

function date(value: string) {
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
function shortId(value: string) { return value.slice(0, 8); }

export default function OwnerOperationsClient({ members, businesses, listings, applications, requests }:{
  members: Member[]; businesses: Business[]; listings: Listing[]; applications: Application[]; requests: RoleRequest[];
}) {
  const [roleRequests, setRoleRequests] = useState(requests);
  const [busyRequest, setBusyRequest] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const router = useRouter();
  const [memberQuery, setMemberQuery] = useState("");
  const [listingStatus, setListingStatus] = useState("all");
  const [businessStatus, setBusinessStatus] = useState("all");

  async function reviewRoleRequest(item: RoleRequest, approve: boolean) {
    setBusyRequest(item.id); setRequestMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session has expired. Please sign in again.");
      if (approve) {
        const { error: grantError } = await supabase.from("user_roles").insert({
          user_id: item.user_id,
          role: item.requested_role as "individual" | "freelancer" | "seller" | "affiliate" | "business" | "creator",
          status: "active",
          granted_by: user.id,
          granted_at: new Date().toISOString()
        });
        if (grantError) throw grantError;
      }
      const { error } = await supabase.from("role_requests").update({
        status: approve ? "active" : "rejected",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString()
      }).eq("id", item.id).eq("status", "pending");
      if (error) throw error;
      setRoleRequests(old => old.filter(x => x.id !== item.id));
      setRequestMessage(approve ? "Role approved successfully." : "Role request rejected.");
      router.refresh();
    } catch (e) {
      setRequestMessage(e instanceof Error ? e.message : "Unable to process this role request.");
    } finally { setBusyRequest(""); }
  }

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return members.filter(m => !q || [m.full_name, m.username, m.id, m.country_code].some(v => (v ?? "").toLowerCase().includes(q)));
  }, [members, memberQuery]);
  const filteredListings = useMemo(() => listings.filter(x => listingStatus === "all" || x.status === listingStatus), [listings, listingStatus]);
  const filteredBusinesses = useMemo(() => businesses.filter(x => businessStatus === "all" || x.verification_status === businessStatus), [businesses, businessStatus]);

  const nav = [
    ["overview","Overview"],["members","Members"],["businesses","Businesses"],["listings","Marketplace"],["applications","Applications"],["requests","Role requests"]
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
          ["Listings in latest view", listings.length, "Marketplace submissions"],
          ["Applications in latest view", applications.length, "Opportunity applications"]
        ].map(([label,value,sub]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{sub}</p></article>)}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Listings awaiting review</p><p className="mt-2 text-2xl font-black text-slate-950">{listings.filter(x=>x.status==="pending_review").length}</p></article>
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
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Organisations</p><h2 className="mt-1 text-2xl font-black text-slate-950">Business oversight</h2><p className="mt-1 text-sm text-slate-500">Latest 100 business profiles and their verification states.</p></div><select value={businessStatus} onChange={e=>setBusinessStatus(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800"><option value="all">All statuses</option><option value="unverified">Unverified</option><option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select></div>
      <div className="mt-4 space-y-2">{filteredBusinesses.map(b=><article key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-bold text-slate-900">{b.name}</p><p className="mt-1 text-xs text-slate-500">{b.country_code} · Owner {shortId(b.owner_user_id)} · Created {date(b.created_at)}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">{b.verification_status.replaceAll("_"," ")}</span></article>)}{filteredBusinesses.length===0 && <p className="py-5 text-sm text-slate-500">No businesses match this filter in the latest 100 profiles.</p>}</div>
    </section>

    <section id="listings" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Commerce and opportunities</p><h2 className="mt-1 text-2xl font-black text-slate-950">Marketplace control</h2><p className="mt-1 text-sm text-slate-500">Latest 100 listings across products, services, tasks, projects and jobs.</p></div><select value={listingStatus} onChange={e=>setListingStatus(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800"><option value="all">All statuses</option><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="active">Active</option><option value="paused">Paused</option><option value="closed">Closed</option><option value="rejected">Rejected</option></select></div>
      <div className="mt-4 space-y-2">{filteredListings.map(x=><article key={x.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-bold text-slate-900">{x.title}</p><p className="mt-1 text-xs text-slate-500">{x.listing_type.replaceAll("_"," ")} · {x.country_code} · Publisher {shortId(x.owner_user_id)} · {date(x.created_at)}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">{x.status.replaceAll("_"," ")}</span></article>)}{filteredListings.length===0 && <p className="py-5 text-sm text-slate-500">No listings match this filter in the latest 100 records.</p>}</div>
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
