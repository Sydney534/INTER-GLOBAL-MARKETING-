import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import BusinessPortalClient from "@/components/business-portal-client";

export default async function BusinessPortalPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: role }, { data: request }, { data: business }] = await Promise.all([
    supabase.from("user_roles").select("status").eq("user_id", user.id).eq("role", "business").eq("status", "active").maybeSingle(),
    supabase.from("role_requests").select("status, created_at").eq("user_id", user.id).eq("requested_role", "business").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("businesses").select("id, name, verification_status").eq("owner_user_id", user.id).maybeSingle()
  ]);

  return (
    <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Member dashboard</Link>
        <div className="mt-8 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Business workspace</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D]">Publish opportunities.</h1>
          <p className="mt-4 text-base leading-7 text-[#75645B]">Create your business profile and submit genuine work opportunities for review. Approved listings can then be discovered by members across IGM.</p>
        </div>
        <BusinessPortalClient
          userId={user.id}
          roleActive={Boolean(role)}
          requestStatus={request?.status ?? null}
          business={business ? { id: business.id, name: business.name, verificationStatus: business.verification_status } : null}
        />
      </div>
    </main>
  );
}
