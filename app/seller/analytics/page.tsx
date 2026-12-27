import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SellerAnalyticsClient from "@/components/seller-analytics-client";

export default async function SellerAnalyticsPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:role}=await supabase.from("user_roles").select("id").eq("user_id",user.id).eq("role","seller").eq("status","active").maybeSingle();
 if(!role)redirect("/seller");
 const [{data:orders},{data:enquiries},{data:listings},{data:reviews}]=await Promise.all([
  supabase.from("marketplace_orders").select("id,listing_id,buyer_user_id,quantity,total_amount,currency,status,created_at").eq("seller_user_id",user.id).order("created_at",{ascending:false}).limit(1000),
  supabase.from("marketplace_enquiries").select("id,buyer_user_id,created_at,status").eq("seller_user_id",user.id).order("created_at",{ascending:false}).limit(1000),
  supabase.from("marketplace_listings").select("id,title,listing_type,status,track_inventory,stock_quantity,low_stock_threshold").eq("owner_user_id",user.id).is("business_id",null).order("created_at",{ascending:false}).limit(500),
  supabase.from("marketplace_reviews").select("id,rating,created_at").eq("seller_user_id",user.id).order("created_at",{ascending:false}).limit(500)
 ]);
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-6xl"><Link href="/seller" className="text-sm font-bold text-[#7F011F]">← Individual seller workspace</Link><SellerAnalyticsClient orders={orders??[]} enquiries={enquiries??[]} listings={listings??[]} reviews={reviews??[]}/></div></main>;
}
