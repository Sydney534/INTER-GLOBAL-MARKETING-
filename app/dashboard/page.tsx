import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardDrawer from "@/components/dashboard-drawer";

const opportunityLabels: Record<string, string> = {
  freelance_project: "Freelance project",
  paid_task: "Paid task",
  job: "Job",
  business_opportunity: "Business opportunity",
};

const statusLabels: Record<string, string> = {
  pending: "Awaiting review",
  reviewing: "Under review",
  accepted: "Accepted",
  rejected: "Not selected",
  withdrawn: "Withdrawn",
  completed: "Completed",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

export default async function DashboardPage() {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!configured) return <main className="min-h-screen bg-[#F5EBD0] px-6 py-20"><div className="mx-auto max-w-xl"><h1 className="text-3xl font-black text-[#30211D]">Dashboard setup</h1><p className="mt-4 leading-7 text-[#705c50]">Add the IGM Supabase environment variables to enable private member data.</p><Link href="/register" className="mt-7 inline-flex rounded-full bg-[#7F011F] px-6 py-3 font-bold text-white">Create an account</Link></div></main>;

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [
    { data: profile },
    { data: roles },
    { data: ownerRecord },
    { count: applicationsCount },
    { count: businessCount },
    { count: requestsCount },
    { count: ordersCount },
    { count: enquiriesCount },
    { count: opportunityCount },
    { count: marketplaceCount },
    { data: recentApplications },
    { data: businesses },
    { data: opportunities },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name,username,preferred_currency").eq("id", user.id).maybeSingle(),
    supabase.from("user_roles").select("role,status").eq("user_id", user.id).eq("status", "active"),
    supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("opportunity_applications").select("id", { count: "exact", head: true }).eq("applicant_user_id", user.id),
    supabase.from("businesses").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
    supabase.from("role_requests").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("marketplace_orders").select("id", { count: "exact", head: true }).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
    supabase.from("marketplace_enquiries").select("id", { count: "exact", head: true }).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).in("listing_type", ["freelance_project", "paid_task", "job", "business_opportunity"]).eq("status", "active"),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).in("listing_type", ["product", "digital_product", "service"]).eq("status", "active"),
    supabase.from("opportunity_applications").select("id,listing_id,status,created_at").eq("applicant_user_id", user.id).order("created_at", { ascending: false }).limit(4),
    supabase.from("businesses").select("id,name,verification_status,created_at").eq("owner_user_id", user.id).order("created_at", { ascending: false }).limit(4),
    supabase.from("marketplace_listings").select("id,title,summary,listing_type,price_amount,currency,created_at").in("listing_type", ["freelance_project", "paid_task", "job", "business_opportunity"]).eq("status", "active").order("created_at", { ascending: false }).limit(4),
  ]);

  const applicationListingIds = [...new Set((recentApplications ?? []).map(item => item.listing_id))];
  const { data: applicationListings } = applicationListingIds.length
    ? await supabase.from("marketplace_listings").select("id,title").in("id", applicationListingIds)
    : { data: [] as { id: string; title: string }[] };
  const listingTitles = new Map((applicationListings ?? []).map(item => [item.id, item.title]));

  const name = profile?.full_name || user.email?.split("@")[0] || "Member";
  const activeRoles = (roles ?? []).map(x => x.role.replaceAll("_", " "));
  const isAdmin = roles?.some(x => x.role === "admin") ?? false;
  const metrics = [
    { label: "Applications", value: applicationsCount ?? 0 },
    { label: "Businesses", value: businessCount ?? 0 },
    { label: "Open opportunities", value: opportunityCount ?? 0 },
    { label: "Marketplace listings", value: marketplaceCount ?? 0 },
  ];

  return <main className="min-h-screen bg-[#F5EBD0] px-4 py-5 text-[#30211D] sm:px-6 md:px-8 md:py-8">
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d8c9b2] pb-5">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#7F011F] text-sm font-black text-[#F5EBD0]">IGM</div>
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#8b705d]">Member workspace</p><p className="font-extrabold text-[#30211D]">INTER GLOBAL MARKETING</p></div>
        </Link>
        <DashboardDrawer isOwner={!!ownerRecord} isAdmin={isAdmin} />
      </header>

      <section className="relative overflow-hidden py-10 sm:py-14">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#C49A55]/40 sm:h-80 sm:w-80" />
        <div className="pointer-events-none absolute -right-2 -top-10 h-48 w-48 rounded-full border border-[#C49A55]/30 sm:h-64 sm:w-64" />
        <div className="relative max-w-3xl">
          <p className="text-[11px] font-extrabold uppercase tracking-[.22em] text-[#7F011F]">Your IGM command centre</p>
          <h1 className="mt-3 text-4xl font-black leading-[1.08] tracking-tight text-[#30211D] sm:text-5xl">Good to see you, {name}.</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#705c50] sm:text-base">A clear view of your opportunities, business activity and progress across Inter Global Marketing.</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {activeRoles.length ? activeRoles.map(role => <span key={role} className="border-l-2 border-[#C49A55] pl-2 pr-2 text-xs font-bold capitalize text-[#6f574b]">{role}</span>) : <span className="border-l-2 border-[#C49A55] pl-2 text-xs font-bold text-[#6f574b]">Individual member</span>}
            <span className="text-xs text-[#9a826e]">·</span><span className="max-w-full break-all text-xs text-[#9a826e]">{user.email}</span>
          </div>
        </div>
      </section>

      <section className="border-y border-[#d8c9b2] py-6">
        <div className="grid grid-cols-2 gap-y-7 sm:grid-cols-4 sm:gap-0">
          {metrics.map((metric, index) => <div key={metric.label} className={`min-w-0 ${index % 2 === 1 ? "border-l border-[#d8c9b2] pl-5 sm:pl-7" : "pr-4"} ${index >= 2 ? "pt-1 sm:pt-0" : ""} ${index === 2 || index === 3 ? "sm:border-l sm:border-[#d8c9b2] sm:pl-7" : ""}`}>
            <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#8b705d] sm:text-[11px]">{metric.label}</p>
            <p className="mt-2 text-4xl font-black tabular-nums tracking-tight text-[#7F011F] sm:text-5xl">{metric.value.toLocaleString()}</p>
          </div>)}
        </div>
      </section>

      <section className="grid gap-10 py-9 lg:grid-cols-[1.15fr_.85fr] lg:gap-14">
        <div>
          <div className="flex items-end justify-between gap-4 border-b border-[#d8c9b2] pb-4">
            <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Fresh opportunities</p><h2 className="mt-2 text-2xl font-black tracking-tight">Worth a look</h2></div>
            <Link href="/opportunities" className="shrink-0 text-xs font-extrabold text-[#7F011F] hover:underline">Explore all ↗</Link>
          </div>
          {opportunities?.length ? <div className="divide-y divide-[#d8c9b2]">
            {opportunities.map(item => <Link key={item.id} href={`/opportunities/${item.id}`} className="group block py-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#98784e]">{opportunityLabels[item.listing_type] ?? "Opportunity"}</span><span className="text-[11px] text-[#9a826e]">{formatDate(item.created_at)}</span></div>
              <h3 className="mt-2 text-lg font-extrabold text-[#30211D] transition group-hover:text-[#7F011F]">{item.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#806b5d]">{item.summary || "Open this opportunity to review its details and requirements."}</p>
              <span className="mt-3 inline-block text-xs font-bold text-[#7F011F]">View opportunity →</span>
            </Link>)}
          </div> : <div className="py-8"><p className="text-lg font-bold">No open opportunities just yet.</p><p className="mt-2 max-w-md text-sm leading-6 text-[#806b5d]">New paid tasks, freelance projects and jobs will appear here when publishers make them available.</p></div>}
        </div>

        <div className="space-y-10">
          <section>
            <div className="border-b border-[#d8c9b2] pb-4"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Your progress</p><h2 className="mt-2 text-2xl font-black tracking-tight">Recent applications</h2></div>
            {recentApplications?.length ? <div className="divide-y divide-[#d8c9b2]">
              {recentApplications.map(application => <div key={application.id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0"><p className="truncate text-sm font-bold text-[#30211D]">{listingTitles.get(application.listing_id) || "Opportunity application"}</p><p className="mt-1 text-xs text-[#9a826e]">{formatDate(application.created_at)}</p></div>
                <span className="shrink-0 text-right text-[11px] font-extrabold text-[#7F011F]">{statusLabels[application.status] || application.status}</span>
              </div>)}
              <Link href="/opportunities" className="inline-block pt-3 text-xs font-extrabold text-[#7F011F] hover:underline">Manage applications →</Link>
            </div> : <div className="py-5"><p className="text-sm font-semibold">You haven't applied to an opportunity yet.</p><Link href="/opportunities" className="mt-2 inline-block text-xs font-extrabold text-[#7F011F] hover:underline">Find your first opportunity →</Link></div>}
          </section>

          <section>
            <div className="flex items-end justify-between gap-3 border-b border-[#d8c9b2] pb-4"><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Business portfolio</p><h2 className="mt-2 text-2xl font-black tracking-tight">Your businesses</h2></div><Link href="/businesses" className="shrink-0 text-xs font-extrabold text-[#7F011F] hover:underline">Open portfolio ↗</Link></div>
            {businesses?.length ? <div className="divide-y divide-[#d8c9b2]">{businesses.map(business => <div key={business.id} className="flex items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="truncate text-sm font-bold">{business.name}</p><p className="mt-1 text-xs text-[#9a826e]">Added {formatDate(business.created_at)}</p></div><span className="shrink-0 text-[10px] font-extrabold uppercase tracking-wide text-[#7F011F]">{business.verification_status.replaceAll("_", " ")}</span></div>)}</div> : <div className="py-5"><p className="text-sm font-semibold">Your business portfolio is ready when you are.</p><Link href="/businesses" className="mt-2 inline-block text-xs font-extrabold text-[#7F011F] hover:underline">Set up a business →</Link></div>}
          </section>
        </div>
      </section>

      <section className="border-y border-[#d8c9b2] py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Earnings & payouts</p><h2 className="mt-1 text-xl font-black">Financial tracking is being prepared</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-[#806b5d]">Payment collection and verified payout processing are not active yet, so IGM is not displaying estimated balances as earnings.</p></div>
          <span className="w-fit border border-[#C49A55] px-3 py-2 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#76572e]">Not activated</span>
        </div>
      </section>

      {ownerRecord && <Link href="/owner" className="mt-7 flex items-center justify-between gap-4 border-y border-[#C49A55] bg-[#30211D] px-5 py-5 text-[#F5EBD0] transition hover:bg-[#402d27]"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#C49A55]">Private founder access</p><p className="mt-1 text-lg font-extrabold">IGM Owner Headquarters</p><p className="mt-1 text-sm text-[#dfcdb6]">Platform oversight and highest-level controls.</p></div><span className="text-2xl text-[#C49A55]">↗</span></Link>}
      {isAdmin && <Link href="/admin" className="mt-4 flex items-center justify-between gap-4 border-y border-[#d8c9b2] bg-[#fffaf0]/60 px-5 py-5 transition hover:bg-[#fffaf0]"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">Staff workspace</p><p className="mt-1 font-extrabold">Administrator Review Centre</p><p className="mt-1 text-sm text-[#806b5d]">Review account requests and marketplace submissions.</p></div><span className="text-xl text-[#7F011F]">↗</span></Link>}

      <footer className="mt-10 border-t border-[#d8c9b2] pt-5 text-xs text-[#806b5d]">INTER GLOBAL MARKETING · A World of Opportunities.</footer>
    </div>
  </main>;
}
