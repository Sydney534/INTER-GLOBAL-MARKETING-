"use client";

import { useMemo, useState } from "react";
import IGMSelect from "@/components/igm-select";

type Member = { id: string; created_at: string };
type Order = { id: string; buyer_user_id: string; seller_user_id: string; listing_id: string; quantity: number; total_amount: number | null; currency: string | null; status: string; created_at: string };
type Enquiry = { id: string; buyer_user_id: string; created_at: string };
type Listing = { id: string; title: string };

function dateKey(value: string) { return new Date(value).toISOString().slice(0, 10); }
function monthKey(value: string) { return new Date(value).toISOString().slice(0, 7); }
function money(value: number, currency: string) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(value); }
  catch { return value.toLocaleString() + " " + currency; }
}
function shortId(value: string) { return value.slice(0, 8); }

export default function OwnerAnalyticsClient({ members, orders, enquiries, listings }: {
  members: Member[]; orders: Order[]; enquiries: Enquiry[]; listings: Listing[];
}) {
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const [orderFilter, setOrderFilter] = useState("all");
  const now = new Date();
  const today = dateKey(now.toISOString());
  const thisMonth = monthKey(now.toISOString());
  const buyerActivity = useMemo(() => {
    const map = new Map<string, number>();
    [...orders.map(o => ({ id: o.buyer_user_id, created_at: o.created_at })), ...enquiries.map(e => ({ id: e.buyer_user_id, created_at: e.created_at }))].forEach(x => {
      if (x.id) map.set(x.id, (map.get(x.id) ?? 0) + 1);
    });
    return map;
  }, [orders, enquiries]);
  const activeToday = new Set([...orders.filter(o => dateKey(o.created_at) === today).map(o => o.buyer_user_id), ...enquiries.filter(e => dateKey(e.created_at) === today).map(e => e.buyer_user_id)]).size;
  const activeMonth = new Set([...orders.filter(o => monthKey(o.created_at) === thisMonth).map(o => o.buyer_user_id), ...enquiries.filter(e => monthKey(e.created_at) === thisMonth).map(e => e.buyer_user_id)]).size;
  const newToday = members.filter(m => dateKey(m.created_at) === today).length;
  const newMonth = members.filter(m => monthKey(m.created_at) === thisMonth).length;
  const returningBuyers = [...buyerActivity.values()].filter(count => count > 1).length;

  const chart = useMemo(() => {
    if (period === "daily") {
      return Array.from({ length: 7 }, (_, index) => {
        const d = new Date(now); d.setDate(d.getDate() - (6 - index));
        const key = dateKey(d.toISOString());
        const value = members.filter(m => dateKey(m.created_at) === key).length;
        return { label: d.toLocaleDateString(undefined, { weekday: "short" }), value };
      });
    }
    return Array.from({ length: 12 }, (_, index) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
      const key = monthKey(d.toISOString());
      const value = members.filter(m => monthKey(m.created_at) === key).length;
      return { label: d.toLocaleDateString(undefined, { month: "short" }), value };
    });
  }, [members, period]);
  const max = Math.max(1, ...chart.map(x => x.value));
  const listingNames = useMemo(() => new Map(listings.map(x => [x.id, x.title])), [listings]);
  const filteredOrders = orders.filter(o => orderFilter === "all" || o.status === orderFilter);
  const totalRequested = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
  const confirmedOrders = orders.filter(o => o.status === "completed").length;

  return <section id="analytics" className="mt-8 scroll-mt-24 space-y-6">
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Private owner reporting</p>
      <h2 className="mt-1 text-2xl font-black text-[#30211D] md:text-3xl">Analytics & Revenue Centre</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[#66564D]">Customer activity, platform growth and every recorded marketplace purchase request in one place.</p>
    </div>

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[
        ["Active customers today", activeToday, "Buyers who placed an order request or sent an enquiry today"],
        ["Active customers this month", activeMonth, "Unique buyers with marketplace activity this month"],
        ["New members today", newToday, "Newly created member profiles"],
        ["New members this month", newMonth, "Newly created member profiles"]
      ].map(([label, value, detail]) => <article key={String(label)} className="rounded-2xl border border-[#E7DCC5] bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-[#75665C]">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-[#30211D]">{value}</p><p className="mt-2 text-xs leading-5 text-[#8A7B70]">{detail}</p></article>)}
    </div>

    <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
      <article className="rounded-2xl border border-[#E7DCC5] bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-widest text-[#8A7B70]">Growth</p><h3 className="mt-1 text-xl font-black text-[#30211D]">New member registrations</h3></div>
          <div className="flex rounded-full border border-[#E7DCC5] p-1">
            <button onClick={() => setPeriod("daily")} className={`rounded-full px-3 py-2 text-xs font-bold ${period === "daily" ? "bg-[#7F011F] text-white" : "text-[#66564D]"}`}>7 days</button>
            <button onClick={() => setPeriod("monthly")} className={`rounded-full px-3 py-2 text-xs font-bold ${period === "monthly" ? "bg-[#7F011F] text-white" : "text-[#66564D]"}`}>12 months</button>
          </div>
        </div>
        <div className="mt-7 flex h-52 items-end gap-3 border-b border-[#E7DCC5] pb-2">
          {chart.map(item => <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <span className="text-xs font-bold tabular-nums text-[#30211D]">{item.value}</span>
            <div className="flex w-full flex-1 items-end"><div title={`${item.value} new members`} className="w-full rounded-t-lg bg-[#7F011F]" style={{ height: `${Math.max(3, item.value / max * 100)}%` }} /></div>
            <span className="text-[11px] font-semibold text-[#8A7B70]">{item.label}</span>
          </div>)}
        </div>
        <p className="mt-3 text-xs text-[#8A7B70]">Counts are based on profile creation dates.</p>
      </article>

      <article className="rounded-2xl border border-[#E7DCC5] bg-white p-5 shadow-sm md:p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#8A7B70]">Customer insights</p>
        <h3 className="mt-1 text-xl font-black text-[#30211D]">Buyer activity</h3>
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0E9DC] pb-3"><span className="text-sm text-[#66564D]">Unique active buyers this month</span><strong className="text-xl tabular-nums text-[#30211D]">{activeMonth}</strong></div>
          <div className="flex items-center justify-between border-b border-[#F0E9DC] pb-3"><span className="text-sm text-[#66564D]">Returning buyers in loaded activity</span><strong className="text-xl tabular-nums text-[#30211D]">{returningBuyers}</strong></div>
          <div className="flex items-center justify-between"><span className="text-sm text-[#66564D]">Purchase requests recorded</span><strong className="text-xl tabular-nums text-[#30211D]">{orders.length}</strong></div>
        </div>
        <p className="mt-4 rounded-xl bg-[#F5EBD0] p-3 text-xs leading-5 text-[#66564D]">“Active customer” currently means a buyer who made a marketplace purchase request or enquiry. Passive visits and browsing are not tracked yet.</p>
      </article>
    </div>

    <div className="grid gap-4 lg:grid-cols-3">
      <article className="rounded-2xl border border-[#E7DCC5] bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-[#75665C]">Confirmed IGM revenue · this month</p><p className="mt-2 text-2xl font-black text-[#30211D]">₦0.00 recorded</p><p className="mt-2 text-xs leading-5 text-[#8A7B70]">No verified payment or settlement records are connected yet.</p></article>
      <article className="rounded-2xl border border-[#E7DCC5] bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-[#75665C]">Confirmed IGM revenue · this year</p><p className="mt-2 text-2xl font-black text-[#30211D]">₦0.00 recorded</p><p className="mt-2 text-xs leading-5 text-[#8A7B70]">Subscription income and platform fees are not yet recorded in a payment ledger.</p></article>
      <article className="rounded-2xl border border-[#E7DCC5] bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-[#75665C]">Purchase-request value · all currencies</p><p className="mt-2 text-2xl font-black text-[#30211D]">{totalRequested.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p><p className="mt-2 text-xs leading-5 text-[#8A7B70]">Requested order amounts only—not IGM revenue or collected payments. {confirmedOrders} marked completed by the seller.</p></article>
    </div>

    <article className="rounded-2xl border border-[#DCC89F] bg-[#FBF6EA] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Revenue tracking status</p><h3 className="mt-1 text-xl font-black text-[#30211D]">Payment connection required</h3></div>
        <span className="rounded-full border border-[#DCC89F] px-3 py-1 text-xs font-bold text-[#7F011F]">Not connected</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-[#66564D]">IGM currently stores purchase requests and seller order statuses. A seller marking an order completed does not prove that IGM received money. Once a payment provider and verified payment webhooks are integrated, this centre can report gross sales, IGM commission, seller payout, subscription receipts, refunds and net platform revenue per transaction.</p>
    </article>

    <article className="overflow-hidden rounded-2xl border border-[#E7DCC5] bg-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3 p-5 md:p-6">
        <div><p className="text-xs font-bold uppercase tracking-widest text-[#8A7B70]">Purchase-level visibility</p><h3 className="mt-1 text-xl font-black text-[#30211D]">Marketplace purchase records</h3><p className="mt-1 text-sm text-[#75665C]">Each request, buyer, seller, value and current status.</p></div>
        <div className="w-full sm:w-56">
          <label className="mb-1 block text-xs font-semibold text-[#75665C]">Filter by status</label>
          <IGMSelect ariaLabel="Filter purchase records by status" value={orderFilter} onChange={setOrderFilter} options={[{value:"all",label:"All statuses"},{value:"requested",label:"Requested"},{value:"accepted",label:"Accepted"},{value:"processing",label:"Processing"},{value:"completed",label:"Completed"},{value:"declined",label:"Declined"},{value:"cancelled",label:"Cancelled"}]}/>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#F8F2E5] text-xs uppercase tracking-wide text-[#75665C]"><tr><th className="px-5 py-3">Purchase ref</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Seller</th><th className="px-5 py-3">Item</th><th className="px-5 py-3">Requested value</th><th className="px-5 py-3">IGM earnings</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th></tr></thead>
          <tbody>{filteredOrders.slice(0, 50).map(o => <tr key={o.id} className="border-t border-[#F0E9DC]">
            <td className="px-5 py-3 font-mono text-xs">{shortId(o.id)}</td><td className="px-5 py-3 font-mono text-xs">{shortId(o.buyer_user_id)}</td><td className="px-5 py-3 font-mono text-xs">{shortId(o.seller_user_id)}</td><td className="px-5 py-3 font-semibold">{listingNames.get(o.listing_id) ?? "Listing"}</td><td className="px-5 py-3 tabular-nums">{o.total_amount == null ? "—" : money(Number(o.total_amount), o.currency?.trim() || "NGN")}</td><td className="px-5 py-3 text-xs text-[#8A7B70]">Not recorded</td><td className="px-5 py-3"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold capitalize text-[#66564D]">{o.status}</span></td><td className="px-5 py-3 text-xs text-[#75665C]">{new Date(o.created_at).toLocaleDateString()}</td>
          </tr>)}</tbody>
        </table>
        {filteredOrders.length === 0 && <p className="p-8 text-center text-sm text-[#8A7B70]">No purchase requests match this filter.</p>}
      </div>
      {filteredOrders.length > 50 && <p className="p-4 text-xs text-[#8A7B70]">Showing the latest 50 matching purchase requests.</p>}
    </article>
  </section>;
}
