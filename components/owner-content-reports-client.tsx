"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AlertTriangle, CheckCircle2, Clock3, Eye, ShieldCheck, Trash2 } from "lucide-react";

type Report = {
  id: string; reporter_user_id: string; target_type: "post" | "account"; target_id: string;
  reason: string; details: string | null; status: string; created_at: string;
  reporter_name: string; target_name: string; post_content: string | null;
};

export default function OwnerContentReportsClient({ reports: initialReports }: { reports: Report[] }) {
  const [reports, setReports] = useState(initialReports);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function updateReport(report: Report, status: "under_review" | "dismissed" | "resolved") {
    setBusy(report.id); setNotice("");
    const db: any = createClient();
    const { error } = await db.from("igm_content_reports").update({
      status, reviewed_at: new Date().toISOString(), action_taken: status,
      resolution_note: status === "dismissed" ? "Reviewed by the platform owner; no removal action taken." : null
    }).eq("id", report.id);
    if (error) setNotice("Unable to update this report: " + error.message);
    else {
      setReports(current => current.map(item => item.id === report.id ? { ...item, status } : item));
      setNotice("Report status updated.");
    }
    setBusy(null);
  }

  async function removePost(report: Report) {
    if (!window.confirm("Remove this post permanently from IGM? It will no longer be available in feeds, profiles or search.")) return;
    setBusy(report.id); setNotice("");
    const db: any = createClient();
    const { error } = await db.rpc("igm_owner_remove_reported_post", {
      p_report_id: report.id,
      p_resolution_note: "Post removed following owner moderation review."
    });
    if (error) setNotice("The post could not be removed: " + error.message);
    else {
      setReports(current => current.map(item => item.id === report.id ? { ...item, status: "resolved", post_content: "[This post has been removed by the platform owner.]" } : item));
      setNotice("Post removed and report resolved.");
    }
    setBusy(null);
  }

  return <section className="rounded-3xl border border-[#dfd0b8] bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-[11px] font-black uppercase tracking-[.2em] text-[#98784e]">Trust and safety</p><h2 className="mt-2 text-2xl font-black text-[#30211D]">Content and account reports</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">Review member complaints, inspect the reported material and record an appropriate moderation decision.</p></div>
      <div className="rounded-2xl bg-[#F5EBD0] px-4 py-3 text-sm font-bold text-[#7F011F]">{reports.filter(r => r.status === "pending").length} awaiting review</div>
    </div>
    {notice && <p role="status" className="mt-4 rounded-xl border border-[#C49A55]/50 bg-[#fffaf0] px-4 py-3 text-sm font-semibold text-[#7F011F]">{notice}</p>}
    {!reports.length ? <div className="mt-6 rounded-2xl border border-dashed border-[#d8c9b2] px-5 py-10 text-center"><ShieldCheck className="mx-auto text-[#C49A55]" size={30}/><p className="mt-3 font-bold text-[#30211D]">No reports have been submitted.</p><p className="mt-1 text-sm text-[#75645B]">New member reports will appear here for review.</p></div> :
      <div className="mt-6 divide-y divide-[#eee3d2]">{reports.map(report => <article key={report.id} className="py-5 first:pt-0 last:pb-0">
        <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-[11px] font-black uppercase tracking-wide text-[#7F011F]">{report.target_type} report</span><span className="rounded-full border border-[#e5dac7] px-3 py-1 text-[11px] font-bold text-[#6c5b50]">{report.status.replaceAll("_"," ")}</span><span className="ml-auto text-xs text-[#8b796b]">{new Date(report.created_at).toLocaleString()}</span></div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2"><div><p className="text-[11px] font-bold uppercase tracking-wider text-[#98784e]">Submitted by</p><p className="mt-1 text-sm font-bold text-[#30211D]">{report.reporter_name}</p></div><div><p className="text-[11px] font-bold uppercase tracking-wider text-[#98784e]">Reported {report.target_type}</p><p className="mt-1 text-sm font-bold text-[#30211D]">{report.target_name}</p></div></div>
        <div className="mt-3 rounded-xl bg-[#fffaf0] p-4"><p className="text-[11px] font-black uppercase tracking-wider text-[#98784e]">Reason: {report.reason.replaceAll("_"," ")}</p>{report.post_content && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#30211D]">{report.post_content}</p>}<p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#57443E]">{report.details || "No additional explanation was provided."}</p></div>
        <div className="mt-4 flex flex-wrap gap-2">
          {report.status === "pending" && <button disabled={busy===report.id} onClick={()=>updateReport(report,"under_review")} className="inline-flex items-center gap-2 rounded-full border border-[#d8c9b2] px-4 py-2.5 text-xs font-bold text-[#30211D] disabled:opacity-50"><Eye size={14}/> Mark under review</button>}
          {report.target_type === "post" && report.status !== "resolved" && <button disabled={busy===report.id} onClick={()=>removePost(report)} className="inline-flex items-center gap-2 rounded-full bg-[#7F011F] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"><Trash2 size={14}/> Remove post permanently</button>}
          {report.status !== "dismissed" && report.status !== "resolved" && <button disabled={busy===report.id} onClick={()=>updateReport(report,"dismissed")} className="inline-flex items-center gap-2 rounded-full border border-[#d8c9b2] px-4 py-2.5 text-xs font-bold text-[#6c5b50] disabled:opacity-50"><CheckCircle2 size={14}/> Dismiss report</button>}
          {busy===report.id && <span className="inline-flex items-center gap-2 px-2 text-xs font-semibold text-[#806b5d]"><Clock3 size={14}/> Processing…</span>}
        </div>
      </article>)}</div>}
  </section>;
}
