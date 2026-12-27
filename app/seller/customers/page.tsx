import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SellerCustomersClient from "@/components/seller-customers-client";

export default async function SellerCustomersPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:role}=await supabase.from("user_roles").select("id").eq("user_id",user.id).eq("role","seller").eq("status","active").maybeSingle();
 if(!role)redirect("/seller");
 const [{data:orders},{data:enquiries},{data:notes}]=await Promise.all([
  supabase.from("marketplace_orders").select("id,listing_id,buyer_user_id,quantity,unit_price,total_amount,currency,status,created_at").eq("seller_user_id",user.id).order("created_at",{ascending:false}).limit(1000),
  supabase.from("marketplace_enquiries").select("id,listing_id,buyer_user_id,status,created_at").eq("seller_user_id",user.id).order("created_at",{ascending:false}).limit(1000),
  supabase.from("seller_customer_notes").select("id,customer_user_id,note,updated_at").eq("seller_user_id",user.id)
 ]);
 const customerIds=Array.from(new Set([...(orders??[]).map(x=>x.buyer_user_id),...(enquiries??[]).map(x=>x.buyer_user_id)]));
 const listingIds=Array.from(new Set([...(orders??[]).map(x=>x.listing_id),...(enquiries??[]).map(x=>x.listing_id)]));
 const [{data:profiles},{data:listings}]=await Promise.all([
  customerIds.length?supabase.from("public_member_profiles").select("id,username,full_name,avatar_url,country_code").in("id",customerIds):Promise.resolve({data:[]}),
  listingIds.length?supabase.from("marketplace_listings").select("id,title").in("id",listingIds):Promise.resolve({data:[]})
 ]);
 const listingMap=new Map((listings??[]).map(x=>[x.id,x.title]));
 const customers=(profiles??[]).map(profile=>{
  const customerOrders=(orders??[]).filter(x=>x.buyer_user_id===profile.id);
  const customerEnquiries=(enquiries??[]).filter(x=>x.buyer_user_id===profile.id);
  return {
   id:profile.id,username:profile.username,full_name:profile.full_name,avatar_url:profile.avatar_url,country_code:profile.country_code,
   total_orders:customerOrders.length,completed_orders:customerOrders.filter(x=>x.status==="completed").length,
   completed_value:customerOrders.filter(x=>x.status==="completed").reduce((sum,x)=>sum+Number(x.total_amount??0),0),
   currencies:Array.from(new Set(customerOrders.filter(x=>x.status==="completed"&&x.currency).map(x=>x.currency as string))),
   enquiry_count:customerEnquiries.length,
   orders:customerOrders.map(x=>({id:x.id,listing_title:listingMap.get(x.listing_id)||"Marketplace listing",quantity:x.quantity,total_amount:x.total_amount===null?null:Number(x.total_amount),currency:x.currency,status:x.status,created_at:x.created_at})),
   enquiries:customerEnquiries.map(x=>({id:x.id,listing_title:listingMap.get(x.listing_id)||"Marketplace listing",status:x.status,created_at:x.created_at}))
  };
 }).sort((a,b)=>b.completed_orders-a.completed_orders||b.total_orders-a.total_orders||(a.full_name??"").localeCompare(b.full_name??""));
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-6xl">
  <Link href="/seller" className="text-sm font-bold text-[#7F011F]">← Seller workspace</Link>
  <header className="mt-7"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Individual seller tools</p><h1 className="mt-2 text-4xl font-black tracking-tight text-[#30211D]">Customer management</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[#75645B]">Keep track of people who have contacted you or submitted purchase requests. Customer information comes from their public IGM profile.</p></header>
  <SellerCustomersClient customers={customers} initialNotes={(notes??[]).map(x=>({id:x.id,customer_user_id:x.customer_user_id,note:x.note,updated_at:x.updated_at}))}/>
 </div></main>;
}
