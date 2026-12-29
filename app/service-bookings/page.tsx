import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import IGMServiceBookingsClient from "@/components/igm-service-bookings-client";
import IGMSocialNav from "@/components/igm-social-nav";
export default async function ServiceBookingsPage(){
 const db:any=await createClient();const {data:{user},error}=await db.auth.getUser();if(error||!user)redirect("/login");
 const {data:bookings}=await db.from("igm_service_bookings").select("id,listing_id,provider_user_id,customer_user_id,requested_start_at,requested_end_at,proposed_start_at,timezone,service_mode,location_text,customer_note,status,price_amount,currency,created_at").order("created_at",{ascending:false}).limit(100);
 const rows=bookings??[];const listingIds=[...new Set(rows.map((x:any)=>x.listing_id))];const memberIds=[...new Set(rows.map((x:any)=>x.provider_user_id===user.id?x.customer_user_id:x.provider_user_id))];const bookingIds=rows.map((x:any)=>x.id);
 const [{data:listings},{data:members},{data:messages},{data:reviews}]=await Promise.all([
  listingIds.length?db.from("marketplace_listings").select("id,title").in("id",listingIds):Promise.resolve({data:[]}),
  memberIds.length?db.from("public_member_profiles").select("id,full_name,username,avatar_url").in("id",memberIds):Promise.resolve({data:[]}),
  bookingIds.length?db.from("igm_service_booking_messages").select("id,booking_id,sender_user_id,body,created_at").in("booking_id",bookingIds).order("created_at",{ascending:true}):Promise.resolve({data:[]}),
  bookingIds.length?db.from("igm_service_reviews").select("id,booking_id").in("booking_id",bookingIds):Promise.resolve({data:[]})
 ]);
 const listingMap=new Map<string,string>((listings??[]).map((x:any)=>[x.id,x.title]));const memberMap=new Map<string,any>((members??[]).map((x:any)=>[x.id,x]));const reviewMap=new Map<string,string>((reviews??[]).map((x:any)=>[x.booking_id,x.id]));const messageMap=new Map<string,any[]>();
 for(const m of (messages??[]) as any[]){const arr=messageMap.get(m.booking_id)??[];arr.push(m);messageMap.set(m.booking_id,arr);}
 const enriched=rows.map((b:any)=>{const other=memberMap.get(b.provider_user_id===user.id?b.customer_user_id:b.provider_user_id);return {...b,listing_title:listingMap.get(b.listing_id)||"Service listing",other_name:other?.full_name||other?.username||"IGM member",other_avatar:other?.avatar_url||null,messages:messageMap.get(b.id)||[],review_id:reviewMap.get(b.id)||null};});
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 pb-28 md:px-8 md:py-12"><div className="mx-auto max-w-5xl"><Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link><header className="mt-7"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">IGM · Phase 9</p><h1 className="mt-2 text-3xl font-black text-[#30211D] md:text-4xl">Service bookings</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[#75645B]">Manage appointments, respond to customers, discuss requirements and review completed services.</p><div className="mt-4 flex flex-wrap gap-2"><Link href="/marketplace?type=service" className="rounded-full bg-[#7F011F] px-5 py-2.5 text-xs font-extrabold text-white">Explore services</Link><Link href="/seller" className="rounded-full border border-[#C49A55] bg-white px-5 py-2.5 text-xs font-extrabold text-[#30211D]">Seller workspace</Link></div></header><IGMServiceBookingsClient userId={user.id} rows={enriched as never}/></div><IGMSocialNav/></main>;
}