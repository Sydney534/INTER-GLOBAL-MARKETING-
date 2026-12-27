import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const labels: Record<string,string> = {
  product: "Physical product",
  digital_product: "Digital product",
  service: "Service",
};

export default async function MarketplaceListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: listing, error } = await supabase
    .from("marketplace_listings")
    .select("id,title,summary,description,listing_type,price_amount,currency,country_code,created_at")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();

  if (error || !listing) notFound();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 md:px-8 md:py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/marketplace" className="text-sm font-bold text-slate-700 hover:text-[#7F1D3A]">← Back to marketplace</Link>
        <article className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{labels[listing.listing_type] ?? "Marketplace listing"}</span>
          <h1 className="mt-5 text-3xl font-black leading-tight md:text-5xl">{listing.title}</h1>
          {listing.summary && <p className="mt-4 text-lg leading-8 text-slate-600">{listing.summary}</p>}
          <div className="mt-7 flex flex-wrap gap-3 border-y border-slate-200 py-4 text-sm text-slate-600">
            <span>{listing.country_code || "Location not specified"}</span>
            <span>·</span>
            <span>Listed {new Date(listing.created_at).toLocaleDateString()}</span>
          </div>
          <div className="mt-7">
            <h2 className="text-lg font-extrabold">About this listing</h2>
            <p className="mt-3 whitespace-pre-wrap leading-8 text-slate-700">{listing.description || listing.summary || "The publisher has not added further details."}</p>
          </div>
          <div className="mt-9 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Listed price</p>
            <p className="mt-3"><span className="text-base font-bold text-slate-900">{listing.price_amount === null ? "Contact the publisher for pricing" : `${listing.currency ?? ""} ${Number(listing.price_amount).toLocaleString()}`}</span></p>
          </div>
          <p className="mt-6 text-sm leading-6 text-slate-500">IGM is currently displaying approved listings. Secure checkout, messaging and order management will be enabled as the transaction system is built.</p>
        </article>
      </div>
    </main>
  );
}
