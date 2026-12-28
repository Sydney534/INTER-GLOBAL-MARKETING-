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
    { data: membership },
    { count: applicationsCount },
    { count: businessCount },
    { count: requestsCount },
    { count: ordersCount },
    { count: enquiriesCount },
    { count: unreadNotificationsCount },
    { count: opportunityCount },
    { count: marketplaceCount },
    { data: recentApplications },
    { data: businesses },
    { data: opportunities },
    { data: marketplaceListings },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name,username,avatar_url,preferred_currency").eq("id", user.id).maybeSingle(),
    supabase.from("user_roles").select("role,status").eq("user_id", user.id).eq("status", "active"),
    supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("user_memberships").select("plan,status,billing_interval,current_period_end").eq("user_id", user.id).maybeSingle(),
    supabase.from("opportunity_applications").select("id", { count: "exact", head: true }).eq("applicant_user_id", user.id),
    supabase.from("businesses").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
    supabase.from("role_requests").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("marketplace_orders").select("id", { count: "exact", head: true }).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
    supabase.from("marketplace_enquiries").select("id", { count: "exact", head: true }).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).in("listing_type", ["freelance_project", "paid_task", "job", "business_opportunity"]).eq("status", "active").or("application_deadline.is.null,application_deadline.gte."+new Date().toISOString()),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).in("listing_type", ["product", "digital_product", "service"]).eq("status", "active"),
    supabase.from("opportunity_applications").select("id,listing_id,status,created_at").eq("applicant_user_id", user.id).order("created_at", { ascending: false }).limit(4),
    supabase.from("businesses").select("id,name,verification_status,created_at").eq("owner_user_id", user.id).order("created_at", { ascending: false }).limit(4),
    supabase.from("marketplace_listings").select("id,title,summary,listing_type,price_amount,currency,created_at").in("listing_type", ["freelance_project", "paid_task", "job", "business_opportunity"]).eq("status", "active").or("application_deadline.is.null,application_deadline.gte."+new Date().toISOString()).order("created_at", { ascending: false }).limit(4),
    supabase.from("marketplace_listings").select("id,title,summary,listing_type,price_amount,currency,created_at").in("listing_type", ["product", "digital_product", "service"]).eq("status", "active").order("created_at", { ascending: false }).limit(4),
  ]);

  const applicationListingIds = [...new Set((recentApplications ?? []).map(item => item.listing_id))];
  const { data: applicationListings } = applicationListingIds.length
    ? await supabase.from("marketplace_listings").select("id,title").in("id", applicationListingIds)
    : { data: [] as { id: string; title: string }[] };
  const listingTitles = new Map((applicationListings ?? []).map(item => [item.id, item.title]));

  const name = profile?.full_name || user.email?.split("@")[0] || "Member";
  const activeRoles = (roles ?? []).map(x => x.role.replaceAll("_", " "));
  const isAdmin = roles?.some(x => x.role === "admin") ?? false;
  const stats = [
    { label: "Applications submitted", value: applicationsCount ?? 0, mark: "01" },
    { label: "Your businesses", value: businessCount ?? 0, mark: "02" },
    { label: "Role requests", value: requestsCount ?? 0, mark: "03" },
    { label: "Marketplace orders", value: ordersCount ?? 0, mark: "04" },
    { label: "Enquiries", value: enquiriesCount ?? 0, mark: "05" },
    { label: "Unread notifications", value: unreadNotificationsCount ?? 0, mark: "06" },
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

      <section className="mt-7 overflow-hidden rounded-[2rem] bg-[#30211D] p-7 text-[#F5EBD0] shadow-sm sm:p-9 md:p-10">
        <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#C49A55]">Your dashboard</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
          <div className="flex items-center gap-4">{profile?.avatar_url?<img src={profile.avatar_url} alt="" className="h-16 w-16 shrink-0 rounded-full border-2 border-[#C49A55] object-cover"/>:<div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[#C49A55] bg-[#F5EBD0] text-2xl font-black text-[#7F011F]">{name.slice(0,1).toUpperCase()}</div>}<div><h1 className="text-3xl font-black sm:text-4xl">Welcome, {name}</h1><p className="mt-2 break-all text-sm text-[#dfcdb6]">{user.email}</p></div></div>
          <div className="flex flex-wrap gap-2">{activeRoles.length ? activeRoles.map(r => <span key={r} className="rounded-full border border-[#8e7869] px-3 py-1.5 text-xs font-bold capitalize text-[#F5EBD0]">{r}</span>) : <span className="rounded-full border border-[#8e7869] px-3 py-1.5 text-xs font-bold text-[#F5EBD0]">Individual member</span>}</div>
        </div>
        <p className="mt-6 text-sm font-semibold text-[#C49A55]">A World of Opportunities.</p>
      </section>

      <section className="mt-6 rounded-2xl border border-[#C49A55]/60 bg-[#fffaf0] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#98784e]">Your membership</p><h2 className="mt-1 text-xl font-black capitalize">{ownerRecord ? "Platform owner" : (membership?.plan ?? "Free") + " plan"}</h2><p className="mt-1 text-sm text-[#75645B]">{ownerRecord ? "Unlimited platform-owner access." : (membership?.plan ?? "free") === "free" ? "One active earning role and one business workspace." : "Your paid membership entitlements are active while your membership remains valid."}</p></div>
          <Link href="/pricing" className="rounded-full bg-[#7F011F] px-5 py-3 text-sm font-extrabold text-white">View membership plans →</Link>
        </div>
        {(membership?.status === "past_due" || membership?.status === "expired" || membership?.status === "cancelled") && <p className="mt-3 text-xs font-semibold text-[#7F011F]">Your paid membership is not currently active. Free plan limits apply.</p>}
      </section>

      <section className="mt-6">
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">At a glance</p><h2 className="mt-1 text-2xl font-black text-[#30211D]">Your activity</h2></div><span className="text-xs font-semibold text-[#806b5d]">Account overview</span></div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {stats.map(item => <article key={item.mark} className="relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-2xl border border-[#e1d2ba] bg-[#fffaf0] p-4 shadow-[0_5px_18px_rgba(48,33,29,0.05)] transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-[145px] sm:p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#C49A55]" />
            <div className="flex items-start justify-between gap-2"><p className="max-w-[12rem] text-xs font-semibold leading-5 text-[#806b5d] sm:text-sm">{item.label}</p><span className="text-[10px] font-extrabold tracking-widest text-[#b49a79]">{item.mark}</span></div>
            <p className="mt-4 text-3xl font-black tabular-nums text-[#7F011F] sm:text-4xl">{item.value}</p>
          </article>)}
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
            <div className="flex items-end justify-between gap-3 border-b border-[#d8c9b2] pb-4"><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Marketplace discovery</p><h2 className="mt-2 text-2xl font-black tracking-tight">Latest listings</h2></div><Link href="/marketplace" className="shrink-0 text-xs font-extrabold text-[#7F011F] hover:underline">Browse all ↗</Link></div>
            {marketplaceListings?.length ? <div className="divide-y divide-[#d8c9b2]">
              {marketplaceListings.map(item => <Link key={item.id} href={"/marketplace/" + item.id} className="group block py-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#98784e]">{item.listing_type.replaceAll("_", " ")}</span><span className="text-[11px] text-[#9a826e]">{formatDate(item.created_at)}</span></div>
                <h3 className="mt-2 text-sm font-extrabold text-[#30211D] transition group-hover:text-[#7F011F]">{item.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#806b5d]">{item.summary || "Open this listing to view its details."}</p>
                {item.price_amount !== null && item.price_amount !== undefined && <p className="mt-2 text-xs font-extrabold text-[#7F011F]">{item.currency || ""} {Number(item.price_amount).toLocaleString()}</p>}
              </Link>)}
            </div> : <div className="py-5"><p className="text-sm font-semibold">No marketplace listings are available yet.</p><Link href="/marketplace" className="mt-2 inline-block text-xs font-extrabold text-[#7F011F] hover:underline">Explore the marketplace →</Link></div>}
          </section>

          <section>
            <div className="border-b border-[#d8c9b2] pb-4"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Your progress</p><h2 className="mt-2 text-2xl font-black tracking-tight">Recent applications</h2></div>
            {recentApplications?.length ? <div className="divide-y divide-[#d8c9b2]">
              {recentApplications.map(application => <div key={application.id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0"><p className="truncate text-sm font-bold text-[#30211D]">{listingTitles.get(application.listing_id) || "Opportunity application"}</p><p className="mt-1 text-xs text-[#9a826e]">{formatDate(application.created_at)}</p></div>
                <span className="shrink-0 text-right text-[11px] font-extrabold text-[#7F011F]">{statusLabels[application.status] || application.status}</span>
              </div>)}
              <Link href="/opportunities/applications" className="inline-block pt-3 text-xs font-extrabold text-[#7F011F] hover:underline">Manage applications →</Link>
            </div> : <div className="py-5"><p className="text-sm font-semibold">You haven't applied to an opportunity yet.</p><Link href="/opportunities" className="mt-2 inline-block text-xs font-extrabold text-[#7F011F] hover:underline">Find your first opportunity →</Link></div>}
          </section>

          <section>
            <div className="flex items-end justify-between gap-3 border-b border-[#d8c9b2] pb-4"><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">Business portfolio</p><h2 className="mt-2 text-2xl font-black tracking-tight">Your businesses</h2></div><Link href="/businesses" className="shrink-0 text-xs font-extrabold text-[#7F011F] hover:underline">Open portfolio ↗</Link></div>
            {businesses?.length ? <div className="mt-4 grid gap-3">{businesses.map(business => {
              const isVerified = business.verification_status === "verified";
              return <article key={business.id} className={isVerified ? "rounded-2xl border-2 border-[#C49A55] bg-[#fffaf0] p-4 shadow-[0_6px_20px_rgba(196,154,85,0.16)] sm:p-5" : "rounded-2xl border border-[#d8c9b2] bg-[#fffaf0]/70 p-4 sm:p-5"}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0"><p className="break-words text-base font-extrabold text-[#30211D] sm:text-lg">{business.name}</p><p className="mt-1 text-xs text-[#9a826e]">Added {formatDate(business.created_at)}</p></div>
                  {isVerified ? <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C49A55] bg-[#F5EBD0] px-3 py-2 text-sm font-black text-[#76572e] sm:text-base">
                    <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className="h-8 w-8 shrink-0 drop-shadow-[0_2px_2px_rgba(48,33,29,0.25)] sm:h-9 sm:w-9">
                      <defs><linearGradient id="igm-cap-gold" x1="5" y1="3" x2="31" y2="34" gradientUnits="userSpaceOnUse"><stop stopColor="#F8E5A9"/><stop offset=".42" stopColor="#C49A55"/><stop offset=".72" stopColor="#A97832"/><stop offset="1" stopColor="#E7C77E"/></linearGradient></defs>
                      <polygon points="18.00,1.00 20.98,2.99 24.51,2.29 26.50,5.28 30.02,5.98 30.72,9.50 33.71,11.49 33.01,15.02 35.00,18.00 33.01,20.98 33.71,24.51 30.72,26.50 30.02,30.02 26.50,30.72 24.51,33.71 20.98,33.01 18.00,35.00 15.02,33.01 11.49,33.71 9.50,30.72 5.98,30.02 5.28,26.50 2.29,24.51 2.99,20.98 1.00,18.00 2.99,15.02 2.29,11.49 5.28,9.50 5.98,5.98 9.50,5.28 11.49,2.29 15.02,2.99" fill="url(#igm-cap-gold)" stroke="#8E642E" strokeWidth="1.1"/>
                      <circle cx="18" cy="18" r="11.8" fill="#F5EBD0" stroke="#8E642E" strokeWidth="1.1"/>
                      <circle cx="18" cy="18" r="9.5" stroke="#D5AD68" strokeWidth=".8"/>
                      <path d="m12.7 18.2 3.5 3.4 7.2-7.4" stroke="#76572E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Verified
                  </span> : <span className="shrink-0 rounded-full border border-[#d8c9b2] bg-[#F5EBD0] px-3 py-1.5 text-xs font-extrabold capitalize text-[#7F011F]">{business.verification_status.replaceAll("_", " ")}</span>}
                </div>
                {isVerified && <p className="mt-3 text-sm font-semibold text-[#76572e]">This business is verified by INTER GLOBAL MARKETING.</p>}
              </article>;
            })}</div> : <div className="py-5"><p className="text-sm font-semibold">Your business portfolio is ready when you are.</p><Link href="/businesses" className="mt-2 inline-block text-xs font-extrabold text-[#7F011F] hover:underline">Set up a business →</Link></div>}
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
