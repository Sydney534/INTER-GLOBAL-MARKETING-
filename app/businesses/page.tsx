import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MyBusinessesClient from "@/components/my-businesses-client";

export default async function MyBusinessesPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  const [{ data: owner }, { data: entitlement }, { data: businesses }] = await Promise.all([
    supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("user_business_entitlements").select("max_businesses,status").eq("user_id", user.id).eq("status", "active").maybeSingle(),
    supabase.from("businesses").select("id,name,slug,business_type,country_code,verification_status,website_url,industry,city,region,business_address,description").eq("owner_user_id", user.id).order("created_at", { ascending: false }).limit(50)
  ]);
  const isOwner = Boolean(owner);
  const maxBusinesses = isOwner ? null : entitlement?.max_businesses ?? 1;
  return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-5xl">
    <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Member dashboard</Link>
    <header className="mt-8 max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Your business portfolio</p><h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D]">My Businesses</h1><p className="mt-4 text-base leading-7 text-[#75645B]">Operate the businesses you own or are authorised to manage through one IGM account. Each organisation has a separate profile and workspace.</p></header>
    <MyBusinessesClient businesses={businesses ?? []} maxBusinesses={maxBusinesses} isOwner={isOwner} />
  </div></main>;
}
