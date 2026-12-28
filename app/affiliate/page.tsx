import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AffiliateHubClient from "@/components/affiliate-hub-client";
export default async function AffiliatePage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 const [{data:roles},{data:request},{data:campaigns},{data:applications},{data:links},{data:clicks},{data:conversions}]=await Promise.all([
  db.from("user_roles").select("role").eq("user_id",user.id).eq("role","affiliate").eq("status","active").maybeSingle(),
  db.from("role_requests").select("status").eq("user_id",user.id).eq("requested_role","affiliate").order("created_at",{ascending:false}).limit(1).maybeSingle(),
  db.from("affiliate_campaigns").select("id,business_id,title,description,destination_url,commission_type,commission_value,currency,attribution_window_days").eq("status","active").order("created_at",{ascending:false}).limit(100),
  db.from("affiliate_applications").select("id,campaign_id,status,created_at").eq("affiliate_user_id",user.id).order("created_at",{ascending:false}).limit(100),
  db.from("affiliate_links").select("id,campaign_id,code,created_at").eq("affiliate_user_id",user.id).order("created_at",{ascending:false}).limit(100),
  db.from("affiliate_clicks").select("link_id"),
  db.from("affiliate_conversions").select("id,campaign_id,sale_amount,currency,commission_amount,status,created_at").order("created_at",{ascending:false}).limit(100)
 ]);
 const campaignIds=(campaigns??[]).map(c=>c.id);const {data:campaignMedia}=campaignIds.length?await db.from("igm_media_assets").select("id,entity_id,storage_path,alt_text,sort_order").eq("entity_type","affiliate_campaign").in("entity_id",campaignIds).order("sort_order"): {data:[]};const campaignPhotos=(campaignMedia??[]).map(photo=>({...photo,url:db.storage.from("igm-listing-images").getPublicUrl(photo.storage_path).data.publicUrl}));
 return <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link><header className="mt-8 max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Phase 5 · Affiliate marketplace</p><h1 className="mt-3 text-4xl font-black tracking-tight text-[#30211D] md:text-5xl">Promote. Refer. Grow.</h1><p className="mt-4 text-base leading-7 text-[#75645B]">Discover business campaigns, apply to promote offers and manage your unique referral links from one place.</p></header><AffiliateHubClient userId={user.id} campaigns={(campaigns??[]).map(c=>({...c,images:campaignPhotos.filter(photo=>photo.entity_id===c.id)}))} applications={applications??[]} links={(links??[]).map(link=>({...link,clicks:(clicks??[]).filter(click=>click.link_id===link.id).length}))} conversions={conversions??[]} hasAffiliateRole={!!roles} roleRequestStatus={request?.status??null}/></div></main>;
}
