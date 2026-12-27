import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DigitalProductsManager from "@/components/digital-products-manager";

export default async function DigitalProductsPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:role}=await supabase.from("user_roles").select("status").eq("user_id",user.id).eq("role","seller").eq("status","active").maybeSingle();
 if(!role)redirect("/seller");
 const {data:listings}=await supabase.from("marketplace_listings").select("id,title,status,price_amount,currency,created_at").eq("owner_user_id",user.id).eq("listing_type","digital_product").order("created_at",{ascending:false}).limit(100);
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-5xl">
  <Link href="/seller" className="text-sm font-bold text-[#7F011F]">← Seller workspace</Link>
  <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">IGM digital marketplace</p>
  <h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D]">Digital product centre</h1>
  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#75645B]">Publish downloadable products, manage their review status and prepare your digital catalogue for buyers.</p>
  <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-[#E7DCC4] bg-white p-4"><p className="text-xs font-bold text-[#75645B]">Total products</p><p className="mt-2 text-2xl font-black text-[#30211D]">{listings?.length??0}</p></div><div className="rounded-2xl border border-[#E7DCC4] bg-white p-4"><p className="text-xs font-bold text-[#75645B]">Published</p><p className="mt-2 text-2xl font-black text-[#30211D]">{(listings??[]).filter(x=>x.status==="active").length}</p></div><div className="rounded-2xl border border-[#E7DCC4] bg-white p-4"><p className="text-xs font-bold text-[#75645B]">Under review</p><p className="mt-2 text-2xl font-black text-[#30211D]">{(listings??[]).filter(x=>x.status==="pending_review").length}</p></div></div>
  <div className="mt-7"><DigitalProductsManager userId={user.id} initialListings={listings??[]}/></div>
 </div></main>;
}
