import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { interfaceMessageKey } from "@/lib/igm-i18n";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import IGMGlobeMark from "@/components/igm-globe-mark";
import DashboardDrawer from "@/components/dashboard-drawer";
import IGMSocialNav from "@/components/igm-social-nav";
import {
  BriefcaseBusiness, Laptop2, GraduationCap, Store, Building2, Palette,
  ShoppingBag, CalendarCheck, Handshake, Users, Wallet, LibraryBig,
  ArrowUpRight, Sparkles, UserRound
} from "lucide-react";

const features = [
  { title: "Freelance", eyebrow: "Work & earn", description: "Offer your skills, manage services, connect with clients and deliver projects.", href: "/freelancer", Icon: Laptop2, tone: "wine" },
  { title: "Skills & Learning", eyebrow: "Learn & develop", description: "Explore courses, guided learning paths and practical knowledge from the community.", href: "/learning", Icon: GraduationCap, tone: "gold" },
  { title: "Business", eyebrow: "Build & manage", description: "Manage your business presence, discover partnerships and grow your reach.", href: "/businesses", Icon: Building2, tone: "espresso" },
  { title: "Seller Centre", eyebrow: "Sell on IGM", description: "Manage your storefront, products, digital goods, customers and promotions.", href: "/seller", Icon: Store, tone: "wine" },
  { title: "Creator Network", eyebrow: "Create & collaborate", description: "Build your creator presence and discover brand collaborations.", href: "/creator", Icon: Palette, tone: "gold" },
  { title: "Marketplace", eyebrow: "Discover & trade", description: "Browse products, digital goods and services from IGM sellers.", href: "/marketplace", Icon: ShoppingBag, tone: "espresso" },
  { title: "Service Bookings", eyebrow: "Appointments", description: "Manage service appointments, booking requests and customer reviews.", href: "/service-bookings", Icon: CalendarCheck, tone: "wine" },
  { title: "Business Network", eyebrow: "B2B connections", description: "Connect with suppliers, explore wholesale and manage business enquiries.", href: "/b2b", Icon: Handshake, tone: "gold" },
  { title: "Opportunities", eyebrow: "Find your next move", description: "Discover projects, roles and other ways to put your skills to work.", href: "/opportunities", Icon: BriefcaseBusiness, tone: "espresso" },
  { title: "Affiliate Centre", eyebrow: "Promote & refer", description: "Explore affiliate campaigns and manage your referral activity.", href: "/affiliate", Icon: Users, tone: "wine" },
  { title: "Digital Library", eyebrow: "Your purchases", description: "Access digital products and files you have purchased on IGM.", href: "/library", Icon: LibraryBig, tone: "gold" },
  { title: "Transactions", eyebrow: "Account activity", description: "Review your purchases, sales and transaction history.", href: "/transactions", Icon: Wallet, tone: "espresso" },
];

const toneClasses: Record<string, string> = {
  wine: "bg-[#7F011F] text-white",
  gold: "bg-[#C49A55] text-[#30211D]",
  espresso: "bg-[#30211D] text-[#F5EBD0]",
};

export default async function MorePage() {
  const t = await getTranslations("Interface");
  const tx = (source: string) => t(interfaceMessageKey(source));
  const db: any = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { data: owner }, { data: roles }] = await Promise.all([
    db.from("profiles").select("full_name,username,avatar_url").eq("id", user.id).maybeSingle(),
    db.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle(),
    db.from("user_roles").select("role,status").eq("user_id", user.id).eq("status", "active"),
  ]);
  const profileHref = profile?.username ? "/members/" + profile.username : "/account";
  const displayName = profile?.full_name || profile?.username || tx("Your profile");

  return <main className="min-h-screen bg-[#F5EBD0] px-4 pb-28 text-[#30211D] sm:px-6">
    <div className="mx-auto max-w-6xl">
      <header className="flex min-w-0 items-center justify-between gap-3 border-b border-[#d8c9b2] py-4">
        <Link href="/home" className="flex min-w-0 items-center gap-2 sm:gap-3">
          <IGMGlobeMark size={42} className="rounded-xl bg-[#F5EBD0]"/>
          <span><b className="block text-sm">INTER GLOBAL MARKETING</b><small className="text-[10px] uppercase tracking-widest text-[#806b5d]">A World of Opportunities</small></span>
        </Link>
        <DashboardDrawer isOwner={!!owner} isAdmin={roles?.some((role: any) => role.role === "admin") ?? false}/>
      </header>

      <section className="relative mt-7 overflow-hidden rounded-[30px] bg-[#30211D] p-6 text-[#F5EBD0] shadow-xl shadow-[#30211D]/10 sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#C49A55]/25"/>
        <div className="pointer-events-none absolute -right-2 -bottom-28 h-64 w-64 rounded-full border border-[#C49A55]/20"/>
        <div className="relative">
          <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.22em] text-[#D7B77E]"><Sparkles size={14}/> {tx("Your IGM directory")}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{tx("More to explore.")}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#e0d1bc]">{tx("Your tools, workspaces and opportunities — all in one place. Choose an area to get started.")}</p>
        </div>
      </section>

      <Link href={profileHref} className="group mt-5 flex items-center gap-4 rounded-[24px] border border-[#d9c8aa] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#C49A55] hover:shadow-lg sm:p-5">
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#C49A55] bg-[#F5EBD0] text-[#7F011F]">
          {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover"/> : <UserRound size={25}/>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#98784e]">{tx("Your account")}</p>
          <h2 className="mt-1 truncate text-lg font-black">{displayName}</h2>
          <p className="mt-0.5 text-xs text-[#75645B]">{(owner ? tx("Founder") + " · " : "") + tx("View and manage your public profile")}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[#7F011F] sm:text-sm">{tx("View profile")} <ArrowUpRight size={16}/></span>
      </Link>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#7F011F]">{tx("IGM departments")}</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">{tx("Explore features")}</h2></div>
          <span className="rounded-full border border-[#d8c9b2] bg-[#fffaf0] px-3 py-1.5 text-xs font-bold text-[#705c50]">{features.length} {tx("areas")}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {features.map(({ title, eyebrow, description, href, Icon, tone }, index) => <Link key={href} href={href} className="group relative isolate min-h-[220px] overflow-hidden rounded-[26px] border border-[#e2d3bd] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#C49A55] hover:shadow-xl hover:shadow-[#30211D]/10 sm:p-6">
            <div className="pointer-events-none absolute -right-9 -top-10 -z-10 h-36 w-36 rounded-full bg-[#F5EBD0] opacity-70 transition duration-300 group-hover:scale-125"/>
            <div className="flex items-start justify-between gap-3">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl shadow-sm ${toneClasses[tone]}`}><Icon size={23} strokeWidth={1.9}/></span>
              <span className="rounded-full bg-[#F7F0E3] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[.12em] text-[#806b5d]">{String(index + 1).padStart(2, "0")}</span>
            </div>
            <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#98784e]">{tx(eyebrow)}</p>
            <h3 className="mt-1 text-xl font-black tracking-tight">{tx(title)}</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#75645B]">{tx(description)}</p>
            <div className="mt-5 flex items-center justify-between border-t border-[#eee5d8] pt-3 text-sm font-extrabold text-[#7F011F]">
              <span>{tx("Open")} {tx(title)}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-[#F5EBD0] transition group-hover:translate-x-1 group-hover:bg-[#7F011F] group-hover:text-white"><ArrowUpRight size={17}/></span>
            </div>
          </Link>)}
        </div>
      </section>
    </div>
    <IGMSocialNav/>
  </main>;
}
