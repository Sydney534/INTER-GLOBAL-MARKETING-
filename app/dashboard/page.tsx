import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!configured) return <main className="min-h-screen bg-[#fffaf5] px-6 py-20"><div className="mx-auto max-w-xl rounded-3xl border border-[#eadcc9] bg-white p-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#80540e]">Member area</p><h1 className="mt-3 text-3xl font-black">Dashboard foundation</h1><p className="mt-4 leading-7 text-[#806e57]">The dashboard route is ready. Connect IGM to its own Supabase project to enable verified accounts and private member data.</p><Link href="/register" className="mt-7 inline-flex rounded-full bg-[#D99A28] px-6 py-3 font-extrabold text-[#211608]">Create an account</Link></div></main>;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  const claims = data.claims as Record<string, unknown>;
  const email = typeof claims.email === "string" ? claims.email : "Member";

  return <main className="min-h-screen bg-[#fffaf5] px-6 py-20"><div className="mx-auto max-w-4xl"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#80540e]">IGM member area</p><h1 className="mt-3 text-4xl font-black">Welcome to your dashboard</h1><p className="mt-3 text-[#806e57]">Signed in as {email}</p><div className="mt-10 rounded-3xl border border-[#eadcc9] bg-white p-8"><h2 className="text-xl font-extrabold">Your account is connected</h2><p className="mt-3 leading-7 text-[#806e57]">This is the secure starting point. Member tools, opportunities, orders and account settings will be added in their respective modules.</p></div></div></main>;
}
