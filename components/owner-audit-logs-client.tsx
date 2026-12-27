"use client";

import { useMemo, useState } from "react";
import IGMSelect from "@/components/igm-select";

type AuditLog = {
  id: string;
  actor_user_id: string | null;
  action: string;
  entity_table: string;
  entity_id: string;
  changed_fields: string[];
  created_at: string;
};

const labels: Record<string,string> = {
  user_roles: "Staff permissions",
  role_requests: "Role requests",
  marketplace_listings: "Marketplace listings",
  businesses: "Business profiles",
  marketplace_orders: "Marketplace orders",
  marketplace_enquiries: "Marketplace enquiries"
};

function shortId(value: string) { return value.length > 12 ? value.slice(0,8) + "…" : value; }

export default function OwnerAuditLogsClient({ logs }: { logs: AuditLog[] }) {
  const [entity, setEntity] = useState("all");
  const [action, setAction] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter(log =>
      (entity === "all" || log.entity_table === entity) &&
      (action === "all" || log.action === action) &&
      (!q || [log.entity_id, log.actor_user_id ?? "", log.entity_table, ...(log.changed_fields ?? [])].some(value => value.toLowerCase().includes(q)))
    );
  }, [logs, entity, action, search]);

  return <section id="audit-logs" className="mt-8 scroll-mt-24 rounded-3xl border border-[#E7DCC5] bg-white p-5 shadow-sm md:p-7">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Security and accountability</p>
        <h2 className="mt-1 text-2xl font-black text-[#30211D]">Platform Audit Logs</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#75665C]">A read-only record of changes to staff permissions, role requests, listings, businesses, orders and enquiries.</p>
      </div>
      <span className="rounded-full border border-[#E7DCC5] px-3 py-1 text-xs font-bold text-[#66564D]">{logs.length} recent events loaded</span>
    </div>

    <div className="mt-5 grid gap-3 md:grid-cols-3">
      <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search reference, actor or field..." className="w-full rounded-xl border border-[#E7DCC5] px-4 py-3 text-sm text-[#30211D] outline-none focus:border-[#7F011F]"/>
      <IGMSelect ariaLabel="Filter audit entity" value={entity} onChange={setEntity} options={[{value:"all",label:"All activity"},...Object.entries(labels).map(([value,label])=>({value,label}))]}/>
      <IGMSelect ariaLabel="Filter audit action" value={action} onChange={setAction} options={[{value:"all",label:"All actions"},{value:"INSERT",label:"Created"},{value:"UPDATE",label:"Updated"},{value:"DELETE",label:"Deleted"}]}/>
    </div>

    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-[#F8F2E5] text-xs uppercase tracking-wide text-[#75665C]">
          <tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Area</th><th className="px-4 py-3">Record</th><th className="px-4 py-3">Actor account</th><th className="px-4 py-3">Changed fields</th><th className="px-4 py-3">Time</th></tr>
        </thead>
        <tbody>
          {filtered.map(log => <tr key={log.id} className="border-t border-[#F0E9DC] align-top">
            <td className="px-4 py-3"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold text-[#66564D]">{log.action}</span></td>
            <td className="px-4 py-3 font-semibold text-[#30211D]">{labels[log.entity_table] ?? log.entity_table}</td>
            <td className="px-4 py-3 font-mono text-xs text-[#66564D]">{shortId(log.entity_id)}</td>
            <td className="px-4 py-3 font-mono text-xs text-[#66564D]">{log.actor_user_id ? shortId(log.actor_user_id) : "System / unknown"}</td>
            <td className="max-w-[260px] px-4 py-3 text-xs leading-5 text-[#75665C]">{(log.changed_fields ?? []).slice(0,8).join(", ") || "No field details"}{log.changed_fields.length > 8 ? "…" : ""}</td>
            <td className="whitespace-nowrap px-4 py-3 text-xs text-[#75665C]">{new Date(log.created_at).toLocaleString()}</td>
          </tr>)}
        </tbody>
      </table>
      {filtered.length === 0 && <p className="p-8 text-center text-sm text-[#8A7B70]">No audit events match these filters.</p>}
    </div>
    <p className="mt-4 text-xs leading-5 text-[#8A7B70]">Audit history stores action metadata and changed field names, not full before-and-after record contents. The log is append-only for application users and visible only to the platform owner.</p>
  </section>;
}
