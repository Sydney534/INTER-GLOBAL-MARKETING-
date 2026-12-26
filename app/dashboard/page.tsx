import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/sign-out-button";

export default async function DashboardPage() {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!configured) {
    return (
      <main className="min-h-screen bg-[#f7fbfe] px-6 py-20">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#e0edf4] bg-white p-8">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#397da8]">Member area</p>
          <h1 className="mt-3 text-3xl font-black">Dashboard foundation</h1>
          <p className="mt-4 leading-7 text-[#718493]">The dashboard route is ready. Add the IGM Supabase environment variables to your hosting environment to enable accounts and private member data.</p>
          <Link href="/register" className="mt-7 inline-flex rounded-full bg-[#d8b86a] px-6 py-3 font-extrabold text-[#243746]">Create an account</Link>
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("full_name, username, preferred_currency").eq("id", user.id).maybeSingle(),
    supabase.from("user_roles").select("role, status").eq("user_id", user.id).eq("status", "active")
  ]);

  const displayName = profile?.full_name || user.email?.split("@")[0] || "Member";
  const activeRoles = (roles ?? []).map((item) => item.role.replaceAll("_", " "));

  return (
    <main className="min-h-screen bg-[#f7fbfe] px-6 py-12 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#397da8]">IGM member area</p>
            <h1 className="mt-3 text-3xl font-black md:text-4xl">Welcome, {displayName}</h1>
            <p className="mt-2 text-sm text-[#718493]">{user.email}</p>
          </div>
          <SignOutButton />
        </div>

        <section className="mt-10 rounded-3xl border border-[#e0edf4] bg-white p-7 md:p-9">
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#397da8]">Your account</p>
          <h2 className="mt-3 text-xl font-extrabold">Your IGM account is connected</h2>
          <p className="mt-2 leading-7 text-[#718493]">Your profile and approved account roles are being read from the IGM database.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {activeRoles.length ? activeRoles.map((role) => (
              <span key={role} className="rounded-full bg-[#eaf6fd] px-4 py-2 text-sm font-bold capitalize text-[#526d7c]">{role}</span>
            )) : <span className="rounded-full bg-[#eaf6fd] px-4 py-2 text-sm font-bold text-[#526d7c]">Individual member</span>}
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Discover opportunities", "Explore tasks, freelance projects and jobs.", "/opportunities"],
            ["Marketplace", "Find products, digital goods and services.", "/marketplace"],
            ["Complete your profile", "Add your public details and preferences.", "/account"]
          ].map(([title, description, href]) => (
            <Link key={title} href={href} className="rounded-2xl border border-[#e0edf4] bg-white p-6 transition hover:border-[#d8b86a]">
              <h3 className="font-extrabold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#718493]">{description}</p>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
