import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SellerPortalClient from "@/components/seller-portal-client";

export default async function SellerPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const [{data:role},{data:request},{data:profile},{data:listings},{data:settings}]=await Promise.all([
  supabase.from("user_roles").select("status").eq("user_id",user.id).eq("role","seller").eq("status","active").maybeSingle(),
  supabase.from("role_requests").select("status,created_at").eq("user_id",user.id).eq("requested_role","seller").order("created_at",{ascending:false}).limit(1).maybeSingle(),
  supabase.from("profiles").select("username").eq("id",user.id).maybeSingle(),
  supabase.from("marketplace_listings").select("id,title,listing_type,status,created_at,summary,description,price_amount,currency,country_code,sku,track_inventory,stock_quantity,low_stock_threshold").eq("owner_user_id",user.id).is("business_id",null).order("created_at",{ascending:false}).limit(50),
  supabase.from("seller_storefront_settings").select("display_name,tagline,announcement").eq("user_id",user.id).maybeSingle()
 ]);
 const listingIds=(listings??[]).map(x=>x.id);
 const {data:movements}=listingIds.length?await supabase.from("inventory_movements").select("id,listing_id,movement_type,quantity_change,quantity_after,note,created_at").in("listing_id",listingIds).order("created_at",{ascending:false}).limit(100):{data:[]};
 const status=role?"active":request?.status??null;
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-5xl">
  <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Member dashboard</Link>
  <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Individual seller workspace</p>
  <h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D]">Your own marketplace storefront.</h1>
  <p className="mt-4 max-w-2xl text-base leading-7 text-[#75645B]">Sell as an individual member. A registered business account is not required.</p>
  {status==="active"&&<div className="mt-6 flex flex-wrap gap-3"><Link href="/freelancer" className="inline-flex items-center gap-2 rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-extrabold text-[#7F011F]">Freelancer profile →</Link><Link href="/projects" className="inline-flex items-center gap-2 rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-extrabold text-[#7F011F]">Project workspace →</Link><Link href="/seller/customers" className="inline-flex items-center gap-2 rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-extrabold text-[#7F011F]">Manage customers →</Link><Link href="/seller/promotions" className="inline-flex items-center gap-2 rounded-full bg-[#7F011F] px-5 py-3 text-sm font-extrabold text-white">Manage promotions →</Link><Link href="/seller/analytics" className="inline-flex items-center gap-2 rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-extrabold text-[#7F011F]">View sales analytics <span aria-hidden="true">→</span></Link></div>}
  <SellerPortalClient userId={user.id} username={profile?.username??null} requestStatus={status} initialListings={listings??[]} initialSettings={settings??null} initialMovements={movements??[]}/>
 </div></main>;
}
