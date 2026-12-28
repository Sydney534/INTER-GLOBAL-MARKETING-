import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BusinessAffiliateClient from "@/components/business-affiliate-client";
export default async function BusinessAffiliatesPage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 const [{data:role},{data:owner},{data:businesses}]=await Promise.all([
  db.from("user_roles").select("id").eq("user_id",user.id).eq("role","business").eq("status","active").maybeSingle(),
  db.from("platform_owners").select("user_id").eq("user_id",user.id).maybeSingle(),
  db.from("businesses").select("id,name").eq("owner_user_id",user.id).order("created_at",{ascending:false})
 ]);
 if(!role&&!owner) return <main className="min-h-screen bg-[#F5EBD0] px-5 py-16"><div className="mx-auto max-w-xl rounded-3xl bg-white p-8"><Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link><h1 className="mt-5 text-3xl font-black text-[#30211D]">Business access required</h1><p className="mt-3 text-sm leading-6 text-[#75645B]">An active Business role is required to manage affiliate campaigns.</p></div></main>;
 const ids=(businesses??[]).map(b=>b.id);
 const {data:campaigns}=ids.length?await db.from("affiliate_campaigns").select("id,business_id,title,status,commission_type,commission_value,currency,created_at").in("business_id",ids).order("created_at",{ascending:false}):{data:[]};
 const campaignIds=(campaigns??[]).map(c=>c.id);
 const applicationsResult=campaignIds.length?await db.from("affiliate_applications").select("id,campaign_id,affiliate_user_id,message,status,created_at").in("campaign_id",campaignIds).order("created_at",{ascending:false}):null;
 const linksResult=campaignIds.length?await db.from("affiliate_links").select("id,campaign_id,affiliate_user_id,code").in("campaign_id",campaignIds):null;
 const conversionsResult=campaignIds.length?await db.from("affiliate_conversions").select("id,link_id,campaign_id,sale_amount,currency,commission_amount,status,created_at").in("campaign_id",campaignIds).order("created_at",{ascending:false}):null;
 const applications=applicationsResult?.data??[];const affiliateIds=[...new Set(applications.map(a=>a.affiliate_user_id))];const {data:affiliateProfiles}=affiliateIds.length?await db.from("public_member_profiles").select("id,username,full_name,avatar_url").in("id",affiliateIds):{data:[]};const affiliateMap=Object.fromEntries((affiliateProfiles??[]).map(p=>[p.id,{username:p.username,full_name:p.full_name,avatar_url:p.avatar_url}]));const links=linksResult?.data??[];const conversions=conversionsResult?.data??[];
 return <main className="min-h-screen bg-[#F5EBD0] px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-6xl"><Link href="/business" className="text-sm font-bold text-[#7F011F]">← Business workspace</Link><header className="mt-8 max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Business growth tools</p><h1 className="mt-3 text-4xl font-black text-[#30211D]">Affiliate campaign centre</h1><p className="mt-4 leading-7 text-[#75645B]">Launch campaigns, define commission terms and approve affiliates who want to promote your offers.</p></header><BusinessAffiliateClient userId={user.id} businesses={businesses??[]} campaigns={campaigns??[]} applications={applications??[]} affiliateProfiles={affiliateMap} links={links??[]} conversions={conversions??[]}/></div></main>;
}
