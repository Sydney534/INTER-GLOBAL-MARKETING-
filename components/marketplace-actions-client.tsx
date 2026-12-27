"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Props = { listingId: string; isSignedIn: boolean; listingType: string; trackInventory:boolean; stockQuantity:number|null; enableOrder?:boolean; };

export default function MarketplaceActionsClient({ listingId, isSignedIn, listingType, trackInventory, stockQuantity, enableOrder=true }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"enquiry" | "order" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setSuccess(""); setBusy("enquiry");
    const supabase = createClient();
    const { data, error: requestError } = await supabase.rpc("create_marketplace_enquiry", {
      p_listing_id: listingId, p_message: message.trim()
    });
    setBusy(null);
    if (requestError) { setError(requestError.message); return; }
    setMessage("");
    setSuccess("Your enquiry has been sent.");
    router.push(`/transactions?tab=enquiries&focus=${data}`);
    router.refresh();
  }

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setSuccess(""); setBusy("order");
    const supabase = createClient();
    const { data, error: requestError } = await supabase.rpc("create_marketplace_order", {
      p_listing_id: listingId,
      p_quantity: Number(quantity),
      p_buyer_note: note.trim() || null
    });
    setBusy(null);
    if (requestError) { setError(requestError.message); return; }
    router.push(`/transactions?tab=orders&focus=${data}`);
    router.refresh();
  }

  return <section className="mt-7 grid gap-4 md:grid-cols-2">
    <form onSubmit={submitEnquiry} className="rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-5">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Talk to the seller</p>
      <h2 className="mt-2 text-xl font-black text-[#30211D]">Ask a question</h2>
      <p className="mt-2 text-sm leading-6 text-[#75645B]">Clarify availability, delivery, specifications or service details before proceeding.</p>
      {isSignedIn ? <>
        <label className="mt-4 block text-sm font-bold text-[#30211D]" htmlFor="seller-enquiry">Your message</label>
        <textarea id="seller-enquiry" required maxLength={4000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write your question..." className="auth-input mt-2 resize-y" />
        <button disabled={busy!==null} className="mt-4 w-full rounded-xl bg-[#7F011F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60">{busy==="enquiry"?"Sending...":"Send enquiry"}</button>
      </> : <Link href="/login" className="mt-4 inline-flex rounded-xl bg-[#7F011F] px-4 py-3 text-sm font-bold text-white">Sign in to contact seller</Link>}
    </form>

    {!enableOrder?null:trackInventory&&listingType==="product"&&stockQuantity===0?<div className="rounded-2xl border border-red-200 bg-red-50 p-5"><p className="font-extrabold text-red-800">Currently out of stock</p><p className="mt-2 text-sm text-red-700">The seller needs to restock this item before new purchase requests can be submitted.</p></div>:<form onSubmit={submitOrder} className="rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-5">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Purchase request</p>
      <h2 className="mt-2 text-xl font-black text-[#30211D]">Request this {listingType==="service"?"service":"item"}</h2>
      <p className="mt-2 text-sm leading-6 text-[#75645B]">This sends a request to the seller. It does not charge you or confirm payment.</p>{trackInventory&&listingType==="product"&&stockQuantity!==null&&<p className="mt-2 text-xs font-bold text-[#7F011F]">{stockQuantity} unit(s) currently available. Stock is checked again when the seller processes your request.</p>}
      {isSignedIn ? <>
        {listingType!=="service"&&<><label className="mt-4 block text-sm font-bold text-[#30211D]" htmlFor="order-quantity">Quantity</label><input id="order-quantity" className="auth-input mt-2" type="number" min="1" max="10000" required value={quantity} onChange={e=>setQuantity(e.target.value)} /></>}
        <label className="mt-3 block text-sm font-bold text-[#30211D]" htmlFor="order-note">Note to seller (optional)</label>
        <textarea id="order-note" className="auth-input mt-2 resize-y" rows={3} maxLength={2000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Add any useful details..." />
        <button disabled={busy!==null} className="mt-4 w-full rounded-xl border border-[#7F011F] bg-[#7F011F] px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60">{busy==="order"?"Submitting...":"Submit purchase request"}</button>
      </> : <Link href="/login" className="mt-4 inline-flex rounded-xl bg-[#7F011F] px-4 py-3 text-sm font-bold text-white">Sign in to request</Link>}
    </form>}
    {(error||success)&&<p role="status" className={`md:col-span-2 rounded-xl p-3 text-sm ${error?"bg-red-50 text-red-800":"bg-green-50 text-green-800"}`}>{error||success}</p>}
  </section>;
}
