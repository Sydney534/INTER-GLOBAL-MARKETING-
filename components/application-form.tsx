"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ApplicationForm({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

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
      const { error: insertError } = await supabase.from("opportunity_applications").insert({
        listing_id: listingId,
        applicant_user_id: user.id,
        message: message.trim(),
        proposed_amount: amount ? Number(amount) : null,
        currency: amount ? currency : null
      });
      if (insertError) throw insertError;
      setNotice("Your application has been submitted.");
      setMessage("");
      setAmount("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't submit your application.");
    } finally {
      setBusy(false);
    }
  }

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
          <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} disabled={!amount} className="mt-2 w-full rounded-xl border border-[#E7DCC4] bg-white px-3 py-3 text-sm outline-none focus:border-[#C49A55] disabled:opacity-50">
            <option value="USD">USD</option><option value="NGN">NGN</option><option value="GBP">GBP</option><option value="EUR">EUR</option>
          </select>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-[#F5EBD0] p-3 text-sm font-semibold text-[#30211D]">{notice}</p>}
      <button disabled={busy} className="mt-5 w-full rounded-full bg-[#7F011F] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#650018] disabled:opacity-60">{busy ? "Submitting..." : "Submit application"}</button>
    </form>
  );
}
