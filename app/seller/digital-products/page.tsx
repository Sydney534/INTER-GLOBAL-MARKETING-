import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DigitalProductsManager from "@/components/digital-products-manager";

export default async function DigitalProductsPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:roles}=await supabase.from("user_roles").select("role,status").eq("user_id",user.id).in("role",["seller","business"]).eq("status","active");
 if(!roles?.length)redirect("/seller");
 const [{data:listings},{data:assets},{data:categories},{data:businesses}]=await Promise.all([
  supabase.from("marketplace_listings").select("id,title,summary,description,status,price_amount,currency,created_at,category_id,business_id").eq("owner_user_id",user.id).eq("listing_type","digital_product").order("created_at",{ascending:false}).limit(100),
  supabase.from("marketplace_digital_assets").select("id,listing_id,storage_path,file_name,mime_type,file_size_bytes").eq("owner_user_id",user.id),
  supabase.from("marketplace_categories").select("id,name").eq("is_active",true).eq("listing_type","digital_product").order("sort_order").limit(100),
  supabase.from("businesses").select("id,name").eq("owner_user_id",user.id).order("name").limit(50)
 ]);
 const items=listings??[];
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-5xl">
  <Link href="/seller" className="text-sm font-bold text-[#7F011F]">← Seller workspace</Link>
  <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">IGM digital marketplace</p>
  <h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D]">Digital product centre</h1>
  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#75645B]">Publish downloadable products as an independent seller or under a business you own. Edit products, replace files and track moderation status here.</p>
  <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-[#E7DCC4] bg-white p-4"><p className="text-xs font-bold text-[#75645B]">Total products</p><p className="mt-2 text-2xl font-black text-[#30211D]">{items.length}</p></div><div className="rounded-2xl border border-[#E7DCC4] bg-white p-4"><p className="text-xs font-bold text-[#75645B]">Published</p><p className="mt-2 text-2xl font-black text-[#30211D]">{items.filter(x=>x.status==="active").length}</p></div><div className="rounded-2xl border border-[#E7DCC4] bg-white p-4"><p className="text-xs font-bold text-[#75645B]">Under review</p><p className="mt-2 text-2xl font-black text-[#30211D]">{items.filter(x=>x.status==="pending_review").length}</p></div></div>
  <div className="mt-7"><DigitalProductsManager userId={user.id} initialListings={items} initialAssets={assets??[]} categories={categories??[]} businesses={roles.some(x=>x.role==="business")?(businesses??[]):[]}/></div>
 </div></main>;
}
