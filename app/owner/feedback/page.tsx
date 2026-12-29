import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function OwnerFeedbackPage() {
  const db:any = await createClient();
  const {data:{user}} = await db.auth.getUser();
  if (!user) redirect("/login");
  const {data:owner} = await db.from("platform_owners").select("user_id").eq("user_id",user.id).maybeSingle();
  if (!owner) redirect("/dashboard");
  const {data,error} = await db.from("igm_app_feedback").select("id,user_id,rating,feedback_type,feedback,created_at").order("created_at",{ascending:false}).limit(250);
  const rows: any[] = data ?? [];
  const ids = [...new Set(rows.map((r:any)=>r.user_id))];
  const {data:profiles} = ids.length ? await db.from("profiles").select("id,full_name,username").in("id",ids) : {data:[]};
  const names = new Map<string, string>((profiles ?? []).map((p: any): [string, string] => [p.id, p.full_name || p.username || "IGM member"]));
  return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 text-[#30211D] md:px-8"><div className="mx-auto max-w-5xl">
    <Link href="/owner" className="text-sm font-bold text-[#7F011F]">← Owner Headquarters</Link>
    <header className="mt-6 rounded-3xl bg-[#30211D] p-7 text-[#F5EBD0]"><p className="text-xs font-bold uppercase tracking-widest text-[#C49A55]">Member experience</p><h1 className="mt-2 text-3xl font-black">App feedback</h1><p className="mt-2 text-sm text-[#e0d1bc]">Feedback submitted through Settings.</p></header>
    {Boolean(error) && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">Feedback could not be loaded.</p>}
    <div className="mt-6 grid gap-4">{rows.length ? rows.map((r:any)=><article key={r.id} className="rounded-2xl border border-[#e3d5bf] bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-extrabold">{names.get(r.user_id)??"IGM member"}</p><time className="text-xs text-[#75645B]">{new Date(r.created_at).toLocaleString()}</time></div><div className="mt-2 flex items-center gap-3 text-xs font-bold text-[#7F011F]"><span>{r.rating}/5 stars</span><span className="capitalize">{r.feedback_type}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#57443E]">{r.feedback}</p></article>) : <div className="rounded-2xl border border-dashed border-[#C49A55] bg-white p-8 text-center text-sm text-[#75645B]">No feedback has been submitted yet.</div>}</div>
  </div></main>;
}
