import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import BusinessPortalClient from "@/components/business-portal-client";

type BusinessSummary = { id: string; name: string; verification_status: string };

export default async function BusinessPortalPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: role }, { data: request }, { data: ownerRecord }] = await Promise.all([
    supabase.from("user_roles").select("status").eq("user_id", user.id).eq("role", "business").eq("status", "active").maybeSingle(),
    supabase.from("role_requests").select("status, created_at").eq("user_id", user.id).eq("requested_role", "business").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle()
  ]);

  const { data: ownedBusinesses } = await supabase.from("businesses")
    .select("id, name, verification_status")
    .eq("owner_user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  let business: BusinessSummary | null = null;
  if (params.business) {
    business = (ownedBusinesses ?? []).find(item => item.id === params.business) ?? null;
    if (!business) redirect("/businesses");
  } else if ((ownedBusinesses ?? []).length === 1) {
    business = (ownedBusinesses ?? [])[0] ?? null;
  } else if ((ownedBusinesses ?? []).length > 1) {
    redirect("/businesses");
  }

  const canManageBusiness = Boolean(role || ownerRecord || business);
  return (
    <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/businesses" className="text-sm font-bold text-[#7F011F]">← My businesses</Link>
        <div className="mt-8 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Business workspace</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D]">{business?.name ?? "Set up your business."}</h1>
          <p className="mt-4 text-base leading-7 text-[#75645B]">Manage this organisation on IGM, publish opportunities and build business relationships.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-2"><Link href="/business/opportunities" className="inline-flex rounded-full border border-[#d8c9b2] bg-white px-5 py-3 text-sm font-bold text-[#7F011F]">Manage opportunities and applications →</Link><Link href="/business/affiliates" className="inline-flex rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">Affiliate campaign centre →</Link></div>
        <BusinessPortalClient
          userId={user.id}
          roleActive={canManageBusiness}
          requestStatus={request?.status ?? null}
          business={business ? { id: business.id, name: business.name, verificationStatus: business.verification_status } : null}
        />
      </div>
    </main>
  );
}
