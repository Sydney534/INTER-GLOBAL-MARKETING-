import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardDrawer from "@/components/dashboard-drawer";

const shortcuts = [
  { title: "Find opportunities", description: "Browse paid tasks, freelance projects and jobs.", href: "/opportunities", tag: "Work" },
  { title: "Explore marketplace", description: "Discover physical products, digital goods and services.", href: "/marketplace", tag: "Trade" },
  { title: "Individual seller workspace", description: "Request seller access and publish listings under your own member profile.", href: "/seller", tag: "Sell" },
  { title: "Orders and enquiries", description: "Track purchase requests and talk with buyers or sellers.", href: "/transactions", tag: "Marketplace" },
  { title: "My businesses", description: "Create and manage businesses under your IGM account.", href: "/businesses", tag: "Business" },
];

export default async function DashboardPage() {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!configured) return <main className="min-h-screen bg-[#F5EBD0] px-6 py-20"><div className="mx-auto max-w-xl rounded-3xl border border-[#dfd0b9] bg-[#fffaf0] p-8"><h1 className="text-3xl font-black text-[#30211D]">Dashboard setup</h1><p className="mt-4 leading-7 text-[#705c50]">Add the IGM Supabase environment variables to enable private member data.</p><Link href="/register" className="mt-7 inline-flex rounded-xl bg-[#7F011F] px-6 py-3 font-bold text-white">Create an account</Link></div></main>;

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: profile }, { data: roles }, { data: ownerRecord }, { count: applicationsCount }, { count: businessCount }, { count: requestsCount }, { count: ordersCount }, { count: enquiriesCount }, { count: unreadNotificationsCount }] = await Promise.all([
    supabase.from("profiles").select("full_name,username,preferred_currency").eq("id", user.id).maybeSingle(),
    supabase.from("user_roles").select("role,status").eq("user_id", user.id).eq("status", "active"),
    supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("opportunity_applications").select("id", { count: "exact", head: true }).eq("applicant_user_id", user.id),
    supabase.from("businesses").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
    supabase.from("role_requests").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("marketplace_orders").select("id", { count: "exact", head: true }).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
    supabase.from("marketplace_enquiries").select("id", { count: "exact", head: true }).or(`buyer_user_id.eq.${user.id},seller_user_id.eq.${user.id}`),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false),
  ]);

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
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#7F011F] text-sm font-black text-[#F5EBD0] shadow-sm">IGM</div>
          <div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">Member workspace</p><p className="font-extrabold text-[#30211D]">INTER GLOBAL MARKETING</p></div>
        </Link>
        <DashboardDrawer isOwner={!!ownerRecord} isAdmin={isAdmin} />
      </header>

      <section className="mt-7 overflow-hidden rounded-[2rem] bg-[#30211D] p-7 text-[#F5EBD0] shadow-sm sm:p-9 md:p-10">
        <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#C49A55]">Your dashboard</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
          <div><h1 className="text-3xl font-black sm:text-4xl">Welcome, {name}</h1><p className="mt-2 break-all text-sm text-[#dfcdb6]">{user.email}</p></div>
          <div className="flex flex-wrap gap-2">{activeRoles.length ? activeRoles.map(r => <span key={r} className="rounded-full border border-[#8e7869] px-3 py-1.5 text-xs font-bold capitalize text-[#F5EBD0]">{r}</span>) : <span className="rounded-full border border-[#8e7869] px-3 py-1.5 text-xs font-bold text-[#F5EBD0]">Individual member</span>}</div>
        </div>
        <p className="mt-6 text-sm font-semibold text-[#C49A55]">A World of Opportunities.</p>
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

      {ownerRecord && <Link href="/owner" className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#C49A55]/60 bg-[#30211D] p-5 text-[#F5EBD0] shadow-sm transition hover:border-[#C49A55]"><div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#C49A55]">Private founder access</p><p className="mt-1 text-lg font-extrabold">Open IGM Owner Headquarters</p><p className="mt-1 text-sm text-[#dfcdb6]">Platform oversight and highest-level controls.</p></div><span className="text-2xl text-[#C49A55]">→</span></Link>}
      {isAdmin && <Link href="/admin" className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-[#e1d2ba] bg-[#fffaf0] p-5 transition hover:border-[#7F011F]"><div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">Staff workspace</p><p className="mt-1 font-extrabold">Open Administrator Review Centre</p><p className="mt-1 text-sm text-[#806b5d]">Review account requests and marketplace submissions.</p></div><span className="text-xl text-[#7F011F]">→</span></Link>}

      <section className="mt-9">
        <div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#8b705d]">Get things done</p><h2 className="mt-1 text-2xl font-black text-[#30211D]">Your workspace</h2><p className="mt-1 text-sm text-[#806b5d]">Your main work areas, without account links cluttering the page.</p></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(s => <Link key={s.href} href={s.href} className="group flex min-h-[174px] flex-col rounded-2xl border border-[#e1d2ba] bg-[#fffaf0] p-5 shadow-[0_5px_18px_rgba(48,33,29,0.04)] transition hover:-translate-y-0.5 hover:border-[#7F011F] hover:shadow-md">
            <span className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#9b7952]">{s.tag}</span><h3 className="mt-3 text-lg font-extrabold text-[#30211D]">{s.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-[#806b5d]">{s.description}</p><p className="mt-4 text-sm font-bold text-[#7F011F]">Open section <span className="transition group-hover:translate-x-1">→</span></p>
          </Link>)}
        </div>
      </section>
      <footer className="mt-10 border-t border-[#d8c9b2] pt-5 text-xs text-[#806b5d]">INTER GLOBAL MARKETING · Trade · Earn · Grow · Global.</footer>
    </div>
  </main>;
}
