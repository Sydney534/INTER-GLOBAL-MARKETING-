import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TransactionsClient from "@/components/transactions-client";

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params=await searchParams;
  const supabase=await createClient();
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user) redirect("/login");

  const [{data:enquiries},{data:orders}] = await Promise.all([
    supabase.from("marketplace_enquiries").select("id,listing_id,buyer_user_id,seller_user_id,status,created_at").order("created_at",{ascending:false}).limit(100),
    supabase.from("marketplace_orders").select("id,listing_id,buyer_user_id,seller_user_id,quantity,unit_price,total_amount,currency,buyer_note,status,created_at,shipping_carrier,tracking_number,tracking_url,shipped_at,delivered_at,delivery_note").order("created_at",{ascending:false}).limit(100)
  ]);
  const listingIds=Array.from(new Set([...(enquiries??[]).map(x=>x.listing_id),...(orders??[]).map(x=>x.listing_id)]));
  const orderIds=(orders??[]).map(x=>x.id);
  const reviews=orderIds.length?(await supabase.from("marketplace_reviews").select("order_id").in("order_id",orderIds)).data??[]:[];
  const reviewedOrders=new Set(reviews.map(x=>x.order_id));
  const enquiryIds=(enquiries??[]).map(x=>x.id);
  const listings=listingIds.length ? (await supabase.from("marketplace_listings").select("id,title,listing_type").in("id",listingIds)).data ?? [] : [];
  const messages=enquiryIds.length ? (await supabase.from("marketplace_enquiry_messages").select("id,enquiry_id,sender_user_id,message,created_at").in("enquiry_id",enquiryIds).order("created_at",{ascending:true})).data ?? [] : [];
  const listingMap=new Map((listings??[]).map(x=>[x.id,x.title]));
  const listingTypeMap=new Map((listings??[]).map(x=>[x.id,x.listing_type]));
  const messageMap=new Map<string,Array<{id:string;sender_user_id:string;message:string;created_at:string}>>();
  for(const m of messages??[]){const list=messageMap.get(m.enquiry_id)??[];list.push({id:m.id,sender_user_id:m.sender_user_id,message:m.message,created_at:m.created_at});messageMap.set(m.enquiry_id,list);}
  const participantIds=[...new Set([...(enquiries??[]).flatMap(x=>[x.buyer_user_id,x.seller_user_id]),...(orders??[]).flatMap(x=>[x.buyer_user_id,x.seller_user_id]),...(messages??[]).map(x=>x.sender_user_id)])];\n  const {data:members}=participantIds.length?await supabase.from("public_member_profiles").select("id,username,full_name,avatar_url").in("id",participantIds):{data:[]};\n  const memberMap=Object.fromEntries((members??[]).map(m=>[m.id,{username:m.username,full_name:m.full_name,avatar_url:m.avatar_url}]));\n  const enquiryRows=(enquiries??[]).map(x=>({...x,listing_title:listingMap.get(x.listing_id)||"Marketplace listing",messages:messageMap.get(x.id)||[]}));
  const orderRows=(orders??[]).map(x=>({...x,listing_title:listingMap.get(x.listing_id)||"Marketplace listing",listing_type:listingTypeMap.get(x.listing_id)||"product",has_review:reviewedOrders.has(x.id)}));

  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 md:px-8 md:py-12"><div className="mx-auto max-w-5xl">
    <Link href="/dashboard" className="text-sm font-bold text-slate-700">← Dashboard</Link>
    <header className="mt-7"><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Marketplace workspace</p><h1 className="mt-2 text-3xl font-black md:text-4xl">Orders and enquiries</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Manage purchase requests and communicate with buyers or sellers. Payment collection is not enabled yet.</p></header>
    <TransactionsClient userId={user.id} enquiries={enquiryRows} orders={orderRows} members={memberMap} initialTab={params.tab==="enquiries"?"enquiries":"orders"}/>
  </div></main>;
}
