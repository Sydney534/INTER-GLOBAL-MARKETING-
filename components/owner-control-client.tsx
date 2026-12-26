"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Profile = { id: string; full_name: string; username: string | null; created_at: string };
type Admin = { id: string; user_id: string; status: string; granted_at: string | null; full_name: string };

export default function OwnerControlClient({ ownerId, profiles, admins }: { ownerId: string; profiles: Profile[]; admins: Admin[] }) {
  const [selectedUser, setSelectedUser] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const activeAdmins = admins.filter((admin) => admin.status === "active" && admin.user_id !== ownerId);
  const eligibleUsers = profiles.filter((profile) => profile.id !== ownerId && !activeAdmins.some((admin) => admin.user_id === profile.id));

  async function grantAdmin() {
    if (!selectedUser) return;
    setBusy(selectedUser); setError(""); setNotice("");
    const supabase = createClient();
    const { error: grantError } = await supabase.from("user_roles").upsert({
      user_id: selectedUser,
      role: "admin",
      status: "active",
      granted_by: ownerId,
      granted_at: new Date().toISOString()
    }, { onConflict: "user_id,role" });
    if (grantError) setError(grantError.message);
    else { setNotice("Administrator access granted."); setSelectedUser(""); router.refresh(); }
    setBusy("");
  }

  async function revokeAdmin(admin: Admin) {
    if (!window.confirm("Revoke this administrator's access? They will lose access to the Admin Review Centre.")) return;
    setBusy(admin.id); setError(""); setNotice("");
    const supabase = createClient();
    const { error: revokeError } = await supabase.from("user_roles").update({ status: "suspended" }).eq("id", admin.id).eq("role", "admin");
    if (revokeError) setError(revokeError.message);
    else { setNotice("Administrator access revoked. The record remains in the database for accountability."); router.refresh(); }
    setBusy("");
  }

  return <div className="mt-8 space-y-7">
    <section className="rounded-3xl border border-[#E8CDBB] bg-white p-6 md:p-8">
      <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#705018]">Authority management</p><h2 className="mt-2 text-2xl font-black text-[#211608]">Administrator access</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#705018]">You can appoint or revoke administrators at any time. Administrators can review platform submissions but cannot enter this Owner Control Centre.</p></div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 rounded-xl border border-[#E8CDBB] bg-[#FFF9F1] p-3 text-sm text-[#211608]">{notice}</p>}
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
        <select value={selectedUser} onChange={(event) => setSelectedUser(event.target.value)} className="min-h-12 rounded-xl border border-[#E8CDBB] bg-white px-4 text-sm text-[#211608] outline-none focus:border-[#D99A28]">
          <option value="">Select a registered member</option>
          {eligibleUsers.map((profile) => <option key={profile.id} value={profile.id}>{profile.full_name || "IGM member"}{profile.username ? " · @" + profile.username : ""} · {profile.id.slice(0, 8)}</option>)}
        </select>
        <button onClick={grantAdmin} disabled={!selectedUser || !!busy} className="rounded-xl bg-[#D99A28] px-6 py-3 text-sm font-extrabold text-[#211608] disabled:opacity-50">{busy === selectedUser && selectedUser ? "Saving..." : "Grant administrator access"}</button>
      </div>
      <p className="mt-3 text-xs text-[#8A6B3E]">Only registered IGM accounts can be appointed. Your owner account cannot be downgraded here.</p>
    </section>

    <section className="rounded-3xl border border-[#E8CDBB] bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#705018]">Current staff access</p><h2 className="mt-2 text-2xl font-black text-[#211608]">Administrators</h2></div><span className="rounded-full bg-[#FFF3DD] px-3 py-1 text-sm font-bold text-[#705018]">{activeAdmins.length} active</span></div>
      {activeAdmins.length === 0 ? <p className="mt-5 rounded-2xl bg-[#FFF9F1] p-5 text-sm text-[#705018]">No administrators appointed. You currently operate the platform yourself.</p> : <div className="mt-5 space-y-3">
        {activeAdmins.map((admin) => <article key={admin.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8CDBB] p-4">
          <div><p className="font-bold text-[#211608]">{admin.full_name}</p><p className="mt-1 break-all text-xs text-[#8A6B3E]">{admin.user_id}</p><p className="mt-1 text-xs text-[#8A6B3E]">Granted {admin.granted_at ? new Date(admin.granted_at).toLocaleDateString() : "date unavailable"}</p></div>
          <button onClick={() => revokeAdmin(admin)} disabled={!!busy} className="rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50">{busy === admin.id ? "Revoking..." : "Revoke access"}</button>
        </article>)}
      </div>}
    </section>
  </div>;
}
