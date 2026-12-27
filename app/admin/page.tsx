import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdminReviewClient from "@/components/admin-review-client";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: adminRole } = await supabase.from("user_roles").select("id").eq("user_id", user.id).eq("role", "admin").eq("status", "active").maybeSingle();
  if (!adminRole) return <main className="min-h-screen bg-[#F5EBD0] px-5 py-16"><div className="mx-auto max-w-2xl rounded-3xl border border-[#E7DCC4] bg-white p-8"><Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link><h1 className="mt-6 text-3xl font-black text-[#30211D]">Administrator access required</h1><p className="mt-3 leading-7 text-[#75645B]">This area is restricted to approved IGM administrators. Your current account does not have that role.</p></div></main>;
  const [{ data: requests }, { data: listings }] = await Promise.all([
    supabase.from("role_requests").select("id,user_id,requested_role,note,created_at").eq("status","pending").order("created_at",{ascending:true}),
    supabase.from("marketplace_listings").select("id,owner_user_id,business_id,title,listing_type,summary,description,country_code,price_amount,currency,created_at").eq("status","pending_review").order("created_at",{ascending:true})
  ]);
  const digitalIds=(listings??[]).filter(x=>x.listing_type==="digital_product").map(x=>x.id);
  const {data:digitalAssets}=digitalIds.length?await supabase.from("marketplace_digital_assets").select("listing_id,file_name,file_size_bytes").in("listing_id",digitalIds):{data:[]};
  return <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Member dashboard</Link><div className="mt-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">IGM control centre</p><h1 className="mt-2 text-4xl font-black text-[#30211D]">Admin review</h1><p className="mt-3 max-w-2xl leading-7 text-[#75645B]">Review account-role requests and marketplace submissions. Approvals are recorded against your administrator account.</p></div><AdminReviewClient adminId={user.id} initialRequests={requests ?? []} initialListings={listings ?? []} initialDigitalAssets={digitalAssets ?? []}/></div></main>;
}
