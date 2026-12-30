import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, UserRound, AtSign, BriefcaseBusiness, MessagesSquare, CalendarDays, Database, ShieldCheck, ChevronRight, Globe2 } from "lucide-react";

const groups = [
  { title: "Personal information", description: "Update your name, username, profile photo and public introduction.", icon: UserRound, href: "/account", action: "Manage profile" },
  { title: "Email address", description: "Review the email currently connected to your IGM sign-in.", icon: AtSign, href: "/account/preferences/email", action: "View email details" },
  { title: "Account type", description: "Explore the business, freelancer and seller tools available on IGM.", icon: BriefcaseBusiness, href: "/businesses", action: "Explore business tools" },
  { title: "Communication preferences", description: "Choose the account updates and notifications you receive.", icon: MessagesSquare, href: "/settings#notifications", action: "Manage notifications" },
  { title: "Regional preferences", description: "Country and currency are currently edited from your profile details.", icon: Globe2, action: "Available in profile editor" },
  { title: "Date of birth", description: "Date-of-birth controls will be provided here once the account verification flow is connected.", icon: CalendarDays, action: "Not available yet" },
  { title: "Your data", description: "Data access and export controls will be added with the secure account-data workflow.", icon: Database, action: "Not available yet" },
  { title: "Account management", description: "Deactivation and permanent deletion require a protected confirmation flow.", icon: ShieldCheck, action: "Not available yet" },
];

export default async function AccountPreferencesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name,username").eq("id", user.id).maybeSingle();
  const displayName = profile?.full_name || profile?.username || "IGM member";
  return <main className="min-h-screen bg-[#F5EBD0] px-4 pb-24 text-[#30211D] sm:px-6">
    <div className="mx-auto max-w-5xl">
      <header className="flex items-center justify-between gap-3 border-b border-[#d8c9b2] py-4">
        <Link href="/more" className="inline-flex items-center gap-2 text-sm font-bold text-[#7F011F]"><ArrowLeft size={17}/> More</Link>
        <span className="text-xs font-extrabold uppercase tracking-[.16em] text-[#806b5d]">Account centre</span>
      </header>
      <section className="relative mt-7 overflow-hidden rounded-[30px] bg-[#30211D] p-6 text-[#F5EBD0] sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#C49A55]/25"/>
        <p className="relative text-[10px] font-black uppercase tracking-[.22em] text-[#D7B77E]">Your account · {displayName}</p>
        <h1 className="relative mt-3 text-3xl font-black sm:text-4xl">Account preferences</h1>
        <p className="relative mt-3 max-w-2xl text-sm leading-7 text-[#e0d1bc]">Manage your identity, contact details, account configuration and personal data across IGM.</p>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold">Signed in</span>
          <span className="rounded-full border border-[#C49A55]/40 bg-[#C49A55]/10 px-3 py-2 text-xs font-semibold text-[#E8D1A7]">English interface</span>
        </div>
      </section>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {groups.map(({title,description,icon:Icon,href,action}) => <section key={title} className="flex min-h-[178px] flex-col rounded-[24px] border border-[#e4d6bf] bg-[#fffdf8] p-5 shadow-[0_8px_28px_rgba(48,33,29,.045)]">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#7F011F] text-[#F5EBD0]"><Icon size={20}/></span>
            <div className="min-w-0 flex-1"><h2 className="font-black text-[#30211D]">{title}</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">{description}</p></div>
          </div>
          <div className="mt-auto pt-5">
            {href ? <Link href={href} className="inline-flex items-center gap-2 text-sm font-extrabold text-[#7F011F] hover:underline">{action}<ChevronRight size={16}/></Link> : <span className="text-xs font-bold text-[#8b7969]">{action}</span>}
          </div>
        </section>)}
      </div>
      <p className="mt-6 rounded-2xl border border-[#e4d6bf] bg-[#fffaf0] p-4 text-xs leading-6 text-[#75645B]">Security-sensitive actions such as changing your sign-in details, exporting account records, or deleting your account must use verified flows. These controls will not be simulated with local-only switches.</p>
    </div>
  </main>;
}
