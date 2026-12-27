import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OwnerAffiliateReviewClient from "@/components/owner-affiliate-review-client";
export default async function OwnerAffiliatesPage(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 const {data:owner}=await db.from("platform_owners").select("user_id").eq("user_id",user.id).maybeSingle();if(!owner)redirect("/owner");
 const {data:campaigns}=await db.from("affiliate_campaigns").select("id,business_id,title,description,destination_url,commission_type,commission_value,currency,created_at").eq("status","pending_review").order("created_at",{ascending:true});
 const businessIds=[...new Set((campaigns??[]).map(c=>c.business_id))];
 const {data:businesses}=businessIds.length?await db.from("businesses").select("id,name").in("id",businessIds):{data:[]};
 const items=(campaigns??[]).map(c=>({...c,business_name:businesses?.find(b=>b.id===c.business_id)?.name??"Business"}));
 return <main className="min-h-screen bg-slate-50 px-5 py-10 md:px-8"><div className="mx-auto max-w-5xl"><Link href="/owner" className="text-sm font-bold text-[#7F011F]">← Owner Headquarters</Link><h1 className="mt-7 text-4xl font-black text-[#30211D]">Affiliate campaign review</h1><p className="mt-2 text-sm leading-6 text-[#75645B]">Inspect campaign terms and destination pages before publishing them to the affiliate marketplace.</p><OwnerAffiliateReviewClient initial={items}/></div></main>;
}
