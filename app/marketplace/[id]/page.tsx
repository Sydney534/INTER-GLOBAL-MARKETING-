import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MarketplaceActionsClient from "@/components/marketplace-actions-client";
import FreelanceServiceOrder from "@/components/freelance-service-order";
import IGMServiceBookingForm from "@/components/igm-service-booking-form";
import ListingImageGallery from "@/components/listing-image-gallery";
import {B2BReportButton} from "@/components/b2b-actions";
import IGMMessageMemberButton from "@/components/igm-message-member-button";
import IGMSocialNav from "@/components/igm-social-nav";

const labels: Record<string,string> = {
  product: "Physical product",
  digital_product: "Digital product",
  service: "Service",
};

export default async function MarketplaceListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase:any = await createClient();
  const [{ data: listing, error }, { data: { user } }] = await Promise.all([
    supabase.from("marketplace_listings")
      .select("id,title,summary,description,listing_type,price_amount,currency,country_code,created_at,owner_user_id,track_inventory,stock_quantity,low_stock_threshold,is_wholesale,minimum_order_quantity,wholesale_price,wholesale_unit,lead_time_days,business_id")
      .eq("id", id).eq("status", "active").maybeSingle(),
    supabase.auth.getUser()
  ]);

  if (error || !listing) notFound();
  const {data:galleryRows}=await supabase.from("igm_listing_images").select("id,storage_path,alt_text,is_cover").eq("listing_id",listing.id).order("sort_order",{ascending:true}).order("created_at",{ascending:true});
  const galleryImages=(galleryRows??[]).map((photo:any)=>({...photo,url:supabase.storage.from("igm-listing-images").getPublicUrl(photo.storage_path).data.publicUrl}));
  const {data:promotion}=await supabase.from("seller_promotions").select("name,discount_type,discount_value,starts_at,ends_at").eq("listing_id",listing.id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).maybeSingle();
  const basePrice=listing.price_amount===null?null:Number(listing.price_amount);
  const discount=promotion&&basePrice!==null?(promotion.discount_type==="percentage"?basePrice*Number(promotion.discount_value)/100:Number(promotion.discount_value)):0;
  const currentPrice=basePrice===null?null:Math.max(0,basePrice-discount);
  const [{data:seller},{data:freelancer},{data:packages}]=await Promise.all([supabase.from("public_member_profiles").select("username,full_name,avatar_url").eq("id",listing.owner_user_id).maybeSingle(),supabase.from("freelancer_profiles").select("is_published").eq("user_id",listing.owner_user_id).eq("is_published",true).maybeSingle(),listing.listing_type==="service"?supabase.from("freelance_service_packages").select("id,tier,package_name,description,price_amount,currency,delivery_days,revisions,features").eq("listing_id",listing.id).eq("is_active",true).order("tier"):Promise.resolve({data:[]})]);
  const servicePackages=packages??[];const {data:serviceReviews}=listing.listing_type==="service"?await supabase.from("igm_service_reviews").select("id,customer_user_id,rating,review_text,created_at").eq("listing_id",listing.id).order("created_at",{ascending:false}).limit(12):{data:[]};const serviceReviewerIds=[...new Set((serviceReviews??[]).map((x:any)=>x.customer_user_id))];const {data:serviceReviewers}=serviceReviewerIds.length?await supabase.from("public_member_profiles").select("id,username,full_name,avatar_url").in("id",serviceReviewerIds):{data:[]};const serviceReviewerMap=new Map<string,any>((serviceReviewers??[]).map((x:any)=>[x.id,x]));const {data:viewerProfile}=user?await supabase.from("profiles").select("username").eq("id",user.id).maybeSingle():{data:null};
  const {data:reviews}=await supabase.from("marketplace_reviews").select("id,buyer_user_id,rating,review_text,created_at").eq("seller_user_id",listing.owner_user_id).order("created_at",{ascending:false}).limit(20);
  const reviewerIds=[...new Set((reviews??[]).map((review:any)=>review.buyer_user_id))];
  const {data:reviewers}=reviewerIds.length?await supabase.from("public_member_profiles").select("id,username,full_name,avatar_url").in("id",reviewerIds):{data:[]};
  const reviewerMap=new Map<string,any>((reviewers??[]).map((person:any)=>[person.id,person]));
  const reviewCount=reviews?.length??0;
  const averageRating=reviewCount?reviews!.reduce((sum: number,item: any)=>sum+Number(item.rating),0)/reviewCount:0;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 md:px-8 md:py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/marketplace" className="text-sm font-bold text-slate-700 hover:text-[#7F011F]">← Back to marketplace</Link>
        <article className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{labels[listing.listing_type] ?? "Marketplace listing"}</span>
          <h1 className="mt-5 text-3xl font-black leading-tight md:text-5xl">{listing.title}</h1>
          {listing.summary && <p className="mt-4 text-lg leading-8 text-slate-600">{listing.summary}</p>}
          <ListingImageGallery images={galleryImages} title={listing.title}/>
          <div className="mt-7 flex flex-wrap gap-3 border-y border-slate-200 py-4 text-sm text-slate-600">
            <span>{listing.country_code || "Location not specified"}</span><span>·</span><span>Listed {new Date(listing.created_at).toLocaleDateString()}</span>
          </div>
          {seller&&<Link href={"/members/"+seller.username} className="mt-5 flex w-fit items-center gap-3 rounded-2xl border border-slate-200 px-3 py-2"><div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F5EBD0] font-black text-[#7F011F]">{seller.avatar_url?<img src={seller.avatar_url} alt="" className="h-full w-full object-cover"/>:(seller.full_name||seller.username||"M").slice(0,1).toUpperCase()}</div><span><span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Published by</span><span className="block text-sm font-extrabold text-[#30211D]">{seller.full_name||seller.username}</span></span></Link>}
          {freelancer&&seller?.username&&<Link href={"/freelancers/"+seller.username} className="mt-4 inline-flex text-sm font-bold text-[#7F011F] underline">View freelancer profile →</Link>}
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm"><span className="font-extrabold text-[#7F011F]">{reviewCount?`${averageRating.toFixed(1)} / 5 ★`:"No seller ratings yet"}</span><span className="text-slate-500">{reviewCount} verified review{reviewCount===1?"":"s"}</span></div>
          {listing.is_wholesale&&<section className="mt-6 rounded-2xl border border-[#E7DCC4] bg-[#FAF6ED] p-5"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Wholesale supply terms</p><div className="mt-3 grid gap-3 text-sm sm:grid-cols-3"><p><b>Minimum order:</b> {listing.minimum_order_quantity} {listing.wholesale_unit||"units"}</p><p><b>Wholesale price:</b> {listing.currency} {Number(listing.wholesale_price).toLocaleString()} / {listing.wholesale_unit||"unit"}</p><p><b>Lead time:</b> {listing.lead_time_days===null?"To be agreed":listing.lead_time_days+" days"}</p></div><B2BReportButton listingId={listing.id}/></section>}<div className="mt-7"><h2 className="text-lg font-extrabold">About this listing</h2><p className="mt-3 whitespace-pre-wrap leading-8 text-slate-700">{listing.description || listing.summary || "The publisher has not added further details."}</p></div>
          {listing.listing_type==="service"&&listing.owner_user_id!==user?.id&&<IGMServiceBookingForm listingId={listing.id} isSignedIn={!!user} priceAmount={basePrice} currency={listing.currency}/>}\n          {listing.listing_type==="digital_product"&&<section className="mt-6 rounded-2xl border border-[#C49A55] bg-[#FFFDF8] p-5"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Digital product preview</p><h2 className="mt-2 text-lg font-black text-[#30211D]">What you will receive</h2><p className="mt-2 text-sm leading-7 text-[#75645B]">{listing.summary||"A downloadable digital resource."}</p><p className="mt-3 text-xs leading-5 text-[#75645B]">The seller’s original file is kept private. Eligible completed orders receive a secure download through your Digital Library.</p></section>}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Availability</p><p className={`mt-2 text-sm font-extrabold ${listing.listing_type==="product"&&listing.track_inventory&&listing.stock_quantity===0?"text-red-700":"text-[#30211D]"}`}>{listing.listing_type==="product"&&listing.track_inventory?(listing.stock_quantity===0?"Out of stock":`${listing.stock_quantity} available`):"Availability confirmed with seller"}</p></div>
          <div className="mt-9 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{promotion?"Limited-time promotion":"Listed price"}</p>
            {promotion&&<p className="mt-2 inline-flex rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-extrabold text-[#7F011F]">{promotion.name} · {promotion.discount_type==="percentage"?Number(promotion.discount_value)+"% off":"Special discount"}</p>}
            <p className="mt-3 flex flex-wrap items-baseline gap-3">{currentPrice===null?<span className="text-base font-bold text-slate-900">Contact the publisher for pricing</span>:<><span className="text-xl font-black text-[#7F011F]">{listing.currency??""} {currentPrice.toLocaleString(undefined,{maximumFractionDigits:2})}</span>{promotion&&<span className="text-sm text-slate-500 line-through">{listing.currency??""} {basePrice!.toLocaleString()}</span>}</>}</p>
            {promotion&&<p className="mt-2 text-xs text-slate-500">Offer ends {new Date(promotion.ends_at).toLocaleString()}.</p>}
          </div>
          {listing.listing_type==="service"&&<section className="mt-9 border-t border-slate-200 pt-7"><h2 className="text-xl font-black text-[#30211D]">Service reviews</h2>{!serviceReviews?.length?<p className="mt-3 text-sm text-slate-500">No completed-service reviews yet.</p>:<div className="mt-4 grid gap-3">{serviceReviews.map((review:any)=>{const person=serviceReviewerMap.get(review.customer_user_id);return <article key={review.id} className="rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-4"><div className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2">{person?.avatar_url?<img src={person.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover"/>:<span className="grid h-9 w-9 place-items-center rounded-full bg-[#F5EBD0] text-xs font-bold text-[#7F011F]">{(person?.full_name||person?.username||"M").slice(0,1).toUpperCase()}</span>}<span className="truncate text-xs font-bold text-[#30211D]">{person?.full_name||person?.username||"IGM member"}</span></div><span className="shrink-0 text-sm font-extrabold text-[#7F011F]">{review.rating} / 5 ★</span></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#55433B]">{review.review_text}</p><time className="mt-2 block text-[10px] text-[#806b5d]">{new Date(review.created_at).toLocaleDateString()}</time></article>})}</div>}</section>}
          <section className="mt-9 border-t border-slate-200 pt-7"><h2 className="text-xl font-black text-slate-950">Recent buyer reviews for this seller</h2>{!reviews?.length?<p className="mt-3 text-sm text-slate-500">This seller has not received a verified review yet.</p>:<div className="mt-4 grid gap-3">{reviews.map((review:any)=><article key={review.id} className="rounded-2xl border border-[#E7DCC4] bg-[#FFFDF9] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F5EBD0] text-xs font-black text-[#7F011F]">{reviewerMap.get(review.buyer_user_id)?.avatar_url?<img src={reviewerMap.get(review.buyer_user_id)?.avatar_url??""} alt="" className="h-full w-full object-cover"/>:(reviewerMap.get(review.buyer_user_id)?.full_name||reviewerMap.get(review.buyer_user_id)?.username||"M").slice(0,1).toUpperCase()}</div><div><p className="text-xs font-bold text-[#30211D]">{reviewerMap.get(review.buyer_user_id)?.full_name||reviewerMap.get(review.buyer_user_id)?.username||"Verified buyer"}</p><p className="font-extrabold text-[#7F011F]">{review.rating} / 5 ★</p></div></div><time className="text-xs text-[#75645B]">{new Date(review.created_at).toLocaleDateString()}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#30211D]">{review.review_text}</p><p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-[#75645B]">Verified completed order</p></article>)}</div>}</section>
          {listing.owner_user_id===user?.id ? <div className="mt-7 rounded-2xl border border-[#E7DCC4] bg-[#F5EBD0] p-5 text-sm font-semibold text-[#30211D]">This is your listing. Buyer enquiries and purchase requests will appear in your transactions workspace.</div> : <>{listing.listing_type==="service"&&servicePackages.length>0&&<FreelanceServiceOrder packages={servicePackages} isSignedIn={!!user}/>}<MarketplaceActionsClient listingId={listing.id} listingType={listing.listing_type} isSignedIn={!!user} trackInventory={listing.track_inventory} stockQuantity={listing.stock_quantity} enableOrder={listing.listing_type!=="service"}/></>}
        </article>
      </div>
      <IGMSocialNav profileUsername={viewerProfile?.username??null}/>
    </main>
  );
}
