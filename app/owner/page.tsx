import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OwnerControlClient from "@/components/owner-control-client";

export default async function OwnerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: owner } = await supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!owner) {
    return <main className="min-h-screen bg-[#FFE2D4] px-5 py-16"><div className="mx-auto max-w-xl rounded-3xl bg-white p-8"><Link href="/dashboard" className="text-sm font-bold text-[#705018]">← Dashboard</Link><h1 className="mt-6 text-3xl font-black text-[#211608]">Owner access required</h1><p className="mt-3 leading-7 text-[#705018]">This control centre is restricted to the registered platform owner.</p></div></main>;
  }

  const [profilesResult, rolesResult, usersCount, businessesCount, listingsCount, pendingListingsCount, pendingRequestsCount, applicationsCount] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,created_at").order("created_at", { ascending: true }),
    supabase.from("user_roles").select("id,user_id,role,status,granted_at").eq("role", "admin").order("created_at", { ascending: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("businesses").select("id", { count: "exact", head: true }),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("role_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("opportunity_applications").select("id", { count: "exact", head: true })
  ]);

  const profiles = profilesResult.data ?? [];
  const admins = (rolesResult.data ?? []).map((role) => ({
    id: role.id,
    user_id: role.user_id,
    status: role.status,
    granted_at: role.granted_at,
    full_name: profiles.find((profile) => profile.id === role.user_id)?.full_name ?? "IGM member"
  }));

  return <main className="min-h-screen bg-[#FFE2D4] px-5 py-8 md:px-8 md:py-12">
    <div className="mx-auto max-w-6xl">
      <Link href="/dashboard" className="text-sm font-bold text-[#705018]">← Member dashboard</Link>
      <div className="mt-8 rounded-[2rem] bg-[#211608] p-7 text-white md:p-10">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#F3CE7D]">INTER GLOBAL MARKETING · FOUNDER ACCESS</p>
        <h1 className="mt-3 text-3xl font-black md:text-5xl">Owner Control Centre</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[#FFE2D4]">The highest platform authority. Manage administrator access and monitor the operating marketplace from one private workspace.</p>
        <div className="mt-6 inline-flex rounded-full border border-[#705018] px-4 py-2 text-xs font-bold text-[#F3CE7D]">Signed in as platform owner</div>
      </div>
      <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Registered members", usersCount.count ?? 0],
          ["Business profiles", businessesCount.count ?? 0],
          ["Marketplace listings", listingsCount.count ?? 0],
          ["Opportunity applications", applicationsCount.count ?? 0],
          ["Listings awaiting review", pendingListingsCount.count ?? 0],
          ["Role requests awaiting review", pendingRequestsCount.count ?? 0]
        ].map(([label, value]) => <article key={label} className="rounded-2xl border border-[#E8CDBB] bg-white p-5"><p className="text-sm font-semibold text-[#705018]">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-[#211608]">{value}</p></article>)}
      </section>
      <OwnerControlClient ownerId={user.id} profiles={profiles} admins={admins} />
      <p className="mt-8 text-xs leading-5 text-[#705018]">Owner privileges are checked on the server and enforced by database row-level security. Administrator accounts do not receive owner access.</p>
    </div>
  </main>;
}
