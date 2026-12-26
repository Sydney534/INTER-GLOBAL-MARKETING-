import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const types: ("product" | "digital_product" | "service" | "freelance_project" | "paid_task" | "job" | "business_opportunity")[] = ["freelance_project", "paid_task", "job", "business_opportunity"];

const labels: Record<string, string> = {
  freelance_project: "Freelance project",
  paid_task: "Paid task",
  job: "Job",
  business_opportunity: "Business opportunity"
};

export default async function OpportunitiesPage() {
  const supabase = await createClient();
  const { data: listings, error } = await supabase
    .from("marketplace_listings")
    .select("id,title,summary,listing_type,price_amount,currency,country_code,created_at")
    .in("listing_type", types)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <main className="min-h-screen bg-[#F5EBD0] px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm font-bold text-[#7F011F]">← IGM home</Link>
        <div className="mt-8 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Work and opportunity</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D] md:text-5xl">Find your next opportunity.</h1>
          <p className="mt-4 text-base leading-7 text-[#75645B]">Explore published freelance projects, paid tasks, jobs and business opportunities from across the marketplace.</p>
        </div>

        {error ? (
          <div className="mt-10 rounded-2xl border border-[#E7DCC4] bg-white p-6 text-sm text-[#75645B]">We couldn't load opportunities right now. Please refresh and try again.</div>
        ) : listings?.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {listings.map((listing) => (
              <article key={listing.id} className="rounded-3xl border border-[#E7DCC4] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F5EBD0] px-3 py-1.5 text-xs font-bold text-[#7F011F]">{labels[listing.listing_type] ?? "Opportunity"}</span>
                  {listing.country_code && <span className="text-xs font-semibold text-[#75645B]">{listing.country_code}</span>}
                </div>
                <h2 className="mt-5 text-xl font-extrabold text-[#30211D]">{listing.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#75645B]">{listing.summary || "Open this opportunity to read the full details and application requirements."}</p>
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E7DCC4] pt-4">
                  <span className="text-sm font-bold text-[#30211D]">{listing.price_amount !== null ? `${listing.currency ?? ""} ${Number(listing.price_amount).toLocaleString()}` : "Compensation details inside"}</span>
                  <Link href={`/opportunities/${listing.id}`} className="rounded-full bg-[#7F011F] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#650018]">View opportunity</Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[#E7DCC4] bg-white px-6 py-12 text-center">
            <h2 className="text-xl font-extrabold text-[#30211D]">No opportunities published yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#75645B]">New opportunities will appear here when verified publishers make them available.</p>
          </div>
        )}
      </div>
    </main>
  );
}
