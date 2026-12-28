import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import IGMMessageMemberButton from "@/components/igm-message-member-button";

const types:Record<string,string>={product:"Physical product",digital_product:"Digital product",service:"Service"};
export default async function PublicMemberPage({params}:{params:Promise<{username:string}>}){
 const {username}=await params;
 const supabase=await createClient();
 const {data:profile}=await supabase.from("public_member_profiles").select("id,username,full_name,avatar_url,country_code,bio,created_at").eq("username",username.toLowerCase()).maybeSingle();
 if(!profile)notFound();
 const [{data:items},{data:reviews},{data:store},{data:freelancer}]=await Promise.all([
  supabase.from("marketplace_listings").select("id,title,summary,listing_type,price_amount,currency,country_code,created_at").eq("owner_user_id",profile.id).eq("status","active").order("created_at",{ascending:false}).limit(60),
  supabase.from("marketplace_reviews").select("id,buyer_user_id,rating,review_text,created_at").eq("seller_user_id",profile.id).order("created_at",{ascending:false}).limit(20),
  supabase.from("public_seller_storefronts").select("display_name,tagline,announcement").eq("user_id",profile.id).maybeSingle(),
  supabase.from("freelancer_profiles").select("is_published").eq("user_id",profile.id).eq("is_published",true).maybeSingle()
 ]);
 const {data:promotions}=await supabase.from("seller_promotions").select("listing_id,discount_type,discount_value,starts_at,ends_at").eq("seller_user_id",profile.id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString());
 const promoByListing=new Map((promotions??[]).map(p=>[p.listing_id,p]));
 const reviewerIds=[...new Set((reviews??[]).map(r=>r.buyer_user_id))];
 const {data:reviewers}=reviewerIds.length?await supabase.from("public_member_profiles").select("id,username,full_name,avatar_url").in("id",reviewerIds):{data:[]};
 const reviewerMap=new Map((reviewers??[]).map(p=>[p.id,p]));
 const count=reviews?.length??0;
 const average=count?reviews!.reduce((sum,r)=>sum+r.rating,0)/count:0;
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-5xl">
  <Link href="/marketplace" className="text-sm font-bold text-[#7F011F]">← Marketplace</Link>
  <section className="mt-7 rounded-3xl border border-[#E7DCC4] bg-white p-7 md:p-10">
   <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#7F011F]">Individual member storefront</p>
   <div className="mt-4 flex flex-wrap items-center gap-5">{profile.avatar_url?<img src={profile.avatar_url} alt="" className="h-20 w-20 rounded-full object-cover"/>:<div className="grid h-20 w-20 place-items-center rounded-full bg-[#F5EBD0] text-2xl font-black text-[#7F011F]">{(profile.full_name||profile.username||"M").slice(0,1).toUpperCase()}</div>}
    <div><h1 className="text-3xl font-black text-[#30211D]">{store?.display_name||profile.full_name||"IGM Member"}</h1><p className="mt-1 text-sm text-[#75645B]">@{profile.username}{profile.country_code? " · "+profile.country_code:""}</p>{store?.tagline&&<p className="mt-2 text-sm font-semibold text-[#7F011F]">{store.tagline}</p>}{freelancer&&<Link href={"/freelancers/"+profile.username} className="mt-2 inline-flex text-sm font-bold text-[#7F011F] underline">View freelancer profile →</Link>}<p className="mt-2 font-bold text-[#7F011F]">{count?average.toFixed(1)+" / 5 ★":"No seller ratings yet"} <span className="font-normal text-[#75645B]">({count} verified reviews)</span></p><IGMMessageMemberButton memberId={profile.id}/></div>
   </div>
   {profile.bio&&<p className="mt-6 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-[#55433B]">{profile.bio}</p>}{store?.announcement&&<div className="mt-5 rounded-2xl bg-[#F5EBD0] p-4"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Store announcement</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#30211D]">{store.announcement}</p></div>}
  </section>
  <section className="mt-8"><div className="flex items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Storefront catalogue</p><h2 className="mt-1 text-2xl font-black text-[#30211D]">Listings by @{profile.username}</h2></div><span className="text-sm text-[#75645B]">{items?.length??0} listings</span></div>
   {!items?.length?<div className="mt-4 rounded-2xl border border-[#E7DCC4] bg-white p-7 text-sm text-[#75645B]">This member has no active marketplace listings yet.</div>:<div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(item=><Link key={item.id} href={`/marketplace/${item.id}`} className="rounded-2xl border border-[#E7DCC4] bg-white p-5 transition hover:border-[#7F011F] hover:shadow-md"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold text-[#7F011F]">{types[item.listing_type]??"Listing"}</span><h3 className="mt-4 text-lg font-extrabold text-[#30211D]">{item.title}</h3><p className="mt-2 min-h-10 text-sm leading-6 text-[#75645B]">{item.summary}</p><div className="mt-4 border-t border-[#EFE5D3] pt-3 text-sm font-bold text-[#30211D]">{item.price_amount===null?"Contact for price":(()=>{const p=promoByListing.get(item.id);const base=Number(item.price_amount);const discount=p?(p.discount_type==="percentage"?base*Number(p.discount_value)/100:Number(p.discount_value)):0;return <span className="flex flex-wrap items-baseline gap-2">{p&&<span className="rounded-full bg-[#F5EBD0] px-2 py-1 text-[10px] font-extrabold text-[#7F011F]">{p.discount_type==="percentage"?p.discount_value+"% OFF":"OFFER"}</span>}<span className={p?"text-[#7F011F]":"text-[#30211D]"}>{item.currency??""} {Math.max(0,base-discount).toLocaleString(undefined,{maximumFractionDigits:2})}</span>{p&&<span className="text-xs text-[#75645B] line-through">{item.currency??""} {base.toLocaleString()}</span>}</span>})()}</div></Link>)}</div>}
  </section>
  <section className="mt-8 rounded-3xl border border-[#E7DCC4] bg-white p-6"><h2 className="text-xl font-black text-[#30211D]">Buyer reviews</h2>{!reviews?.length?<p className="mt-3 text-sm text-[#75645B]">No verified reviews yet.</p>:<div className="mt-4 grid gap-3">{reviews.map(r=><article key={r.id} className="rounded-2xl border border-[#EFE5D3] p-4"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F5EBD0] text-xs font-black text-[#7F011F]">{reviewerMap.get(r.buyer_user_id)?.avatar_url?<img src={reviewerMap.get(r.buyer_user_id)?.avatar_url??""} alt="" className="h-full w-full object-cover"/>:(reviewerMap.get(r.buyer_user_id)?.full_name||reviewerMap.get(r.buyer_user_id)?.username||"M").slice(0,1).toUpperCase()}</div><div><p className="text-xs font-bold text-[#30211D]">{reviewerMap.get(r.buyer_user_id)?.full_name||reviewerMap.get(r.buyer_user_id)?.username||"Verified buyer"}</p><strong className="text-[#7F011F]">{r.rating} / 5 ★</strong></div></div><time className="text-xs text-[#75645B]">{new Date(r.created_at).toLocaleDateString()}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#30211D]">{r.review_text}</p><p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-[#75645B]">Verified completed order</p></article>)}</div>}</section>
 </div></main>;
}
