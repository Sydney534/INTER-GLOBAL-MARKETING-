import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ApplicationForm from "@/components/application-form";
import OpportunitySaveButton from "@/components/opportunity-save-button";

const labels: Record<string, string> = {
  freelance_project: "Freelance project",
  paid_task: "Paid task",
  job: "Job",
  business_opportunity: "Business opportunity"
};

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: listing } = await supabase
    .from("marketplace_listings")
    .select("id,title,summary,description,listing_type,price_amount,currency,country_code,created_at,application_deadline,work_mode,experience_level,required_skills,compensation_type")
    .eq("id", id)
    .eq("status", "active")
    .or("application_deadline.is.null,application_deadline.gte." + new Date().toISOString())
    .in("listing_type", ["freelance_project", "paid_task", "job", "business_opportunity"])
    .maybeSingle();

  if (!listing) notFound();

  return (
    <main className="min-h-screen bg-[#F5EBD0] px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/opportunities" className="text-sm font-bold text-[#7F011F]">← All opportunities</Link>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <article className="rounded-3xl border border-[#E7DCC4] bg-white p-7 md:p-9">
            <span className="rounded-full bg-[#F5EBD0] px-3 py-1.5 text-xs font-bold text-[#7F011F]">{labels[listing.listing_type] ?? "Opportunity"}</span>
            <h1 className="mt-5 text-3xl font-black tracking-tight text-[#30211D] md:text-4xl">{listing.title}</h1>
            <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-[#75645B]">
              {listing.country_code && <span>{listing.country_code}</span>}
              {listing.work_mode && <span className="capitalize">{listing.work_mode.replaceAll("_", " ")}</span>}
              {listing.experience_level && <span className="capitalize">{listing.experience_level.replaceAll("_", " ")} level</span>}
              {listing.compensation_type && listing.compensation_type !== "unspecified" && <span className="capitalize">{listing.compensation_type.replaceAll("_", " ")} compensation</span>}
              {listing.application_deadline && <span>Apply by {new Date(listing.application_deadline).toLocaleDateString("en",{day:"numeric",month:"short",year:"numeric"})}</span>}
              {listing.price_amount !== null && <span className="text-sm font-semibold text-[#75645B]">{listing.currency ?? ""} {Number(listing.price_amount).toLocaleString()}</span>}
            </div>
            {listing.summary && <p className="mt-7 text-lg leading-8 text-[#57443E]">{listing.summary}</p>}
            {listing.required_skills?.length > 0 && <div className="mt-7"><h2 className="text-sm font-extrabold text-[#30211D]">Skills and requirements</h2><div className="mt-3 flex flex-wrap gap-2">{listing.required_skills.map(skill => <span key={skill} className="rounded-full bg-[#F5EBD0] px-3 py-1.5 text-xs font-bold text-[#7F011F]">{skill}</span>)}</div></div>}
            <div className="mt-6 whitespace-pre-wrap text-sm leading-7 text-[#75645B]">{listing.description || "The publisher has not added further details yet."}</div>
          </article>
          <div className="space-y-4"><div className="flex justify-end"><OpportunitySaveButton listingId={listing.id} /></div><ApplicationForm listingId={listing.id} /></div>
        </div>
      </div>
    </main>
  );
}
