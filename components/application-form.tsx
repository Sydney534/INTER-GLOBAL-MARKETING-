"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import IGMSelect from "@/components/igm-select";

export default function ApplicationForm({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [existingStatus, setExistingStatus] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => { let active = true; (async () => { const supabase = createClient(); const { data: { user } } = await supabase.auth.getUser(); if (user) { const { data } = await supabase.from("opportunity_applications").select("status").eq("applicant_user_id", user.id).eq("listing_id", listingId).maybeSingle(); if (active && data) setExistingStatus(data.status); } if (active) setChecking(false); })(); return () => { active = false; }; }, [listingId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        router.push("/login");
        return;
      }
      if (amount && (!Number.isFinite(Number(amount)) || Number(amount) < 0)) throw new Error("Enter a valid proposed amount.");
      const { error: insertError } = await supabase.from("opportunity_applications").insert({
        listing_id: listingId,
        applicant_user_id: user.id,
        message: message.trim(),
        proposed_amount: amount ? Number(amount) : null,
        currency: amount ? currency : null
      });
      if (insertError) throw insertError;
      setExistingStatus("pending");
      setNotice("Your application has been submitted.");
      setMessage("");
      setAmount("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't submit your application.");
    } finally {
      setBusy(false);
    }
  }

  if (checking) return <div className="rounded-3xl border border-[#E7DCC4] bg-white p-6 text-sm text-[#75645B]">Checking your application status…</div>;
  if (existingStatus) return <div className="rounded-3xl border border-[#E7DCC4] bg-white p-6"><h2 className="text-xl font-extrabold text-[#30211D]">You have already applied</h2><p className="mt-2 text-sm text-[#75645B]">Current status: <strong className="capitalize">{existingStatus.replaceAll("_"," ")}</strong></p><Link href="/opportunities/applications" className="mt-4 inline-flex text-sm font-bold text-[#7F011F]">Track your application →</Link></div>;

  return (
    <form onSubmit={submit} className="rounded-3xl border border-[#E7DCC4] bg-white p-6 shadow-sm">
      <h2 className="text-xl font-extrabold text-[#30211D]">Apply for this opportunity</h2>
      <p className="mt-2 text-sm leading-6 text-[#75645B]">Introduce yourself and explain why you're suitable. Keep personal contact details out of your public application.</p>
      <label htmlFor="application-message" className="mt-5 block text-sm font-bold text-[#30211D]">Your application</label>
      <textarea id="application-message" required minLength={20} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-2 min-h-36 w-full rounded-2xl border border-[#E7DCC4] bg-[#FFFDF8] p-4 text-sm text-[#30211D] outline-none focus:border-[#C49A55] focus:ring-4 focus:ring-[#C49A55]/15" placeholder="Describe your relevant skills or experience..." />
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_120px]">
        <div>
          <label htmlFor="proposed-amount" className="block text-sm font-bold text-[#30211D]">Proposed amount (optional)</label>
          <input id="proposed-amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E7DCC4] bg-white px-4 py-3 text-sm outline-none focus:border-[#C49A55]" placeholder="e.g. 150" />
        </div>
        <div>
          <label htmlFor="currency" className="block text-sm font-bold text-[#30211D]">Currency</label>
          <div className={!amount ? "pointer-events-none opacity-50 mt-2" : "mt-2"}><IGMSelect ariaLabel="Currency" value={currency} onChange={setCurrency} options={[{value:"USD",label:"US Dollar (USD)"},{value:"NGN",label:"Nigerian Naira (NGN)"},{value:"GBP",label:"British Pound (GBP)"},{value:"EUR",label:"Euro (EUR)"}]} /></div>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-[#F5EBD0] p-3 text-sm font-semibold text-[#30211D]">{notice}</p>}
      <button disabled={busy} className="mt-5 w-full rounded-full bg-[#7F011F] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#650018] disabled:opacity-60">{busy ? "Submitting..." : "Submit application"}</button>
    </form>
  );
}
