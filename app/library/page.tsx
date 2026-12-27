import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DigitalLibraryPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:orders}=await supabase.from("marketplace_orders").select("id,listing_id,created_at").eq("buyer_user_id",user.id).eq("status","completed").order("created_at",{ascending:false}).limit(100);
 const ids=(orders??[]).map(x=>x.listing_id);
 const [{data:listings},{data:assets}]=ids.length?await Promise.all([
  supabase.from("marketplace_listings").select("id,title,summary").in("id",ids).eq("listing_type","digital_product").eq("status","active"),
  supabase.from("marketplace_digital_assets").select("id,listing_id,file_name,file_size_bytes").in("listing_id",ids)
 ]):[{data:[]},{data:[]}];
 const listingMap=new Map((listings??[]).map(x=>[x.id,x]));
 const orderMap=new Map((orders??[]).map(x=>[x.listing_id,x]));
 const items=(assets??[]).filter(x=>listingMap.has(x.listing_id));
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-4xl">
  <Link href="/dashboard" className="text-sm font-bold text-[#7F011F]">← Dashboard</Link>
  <p className="mt-8 text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Your purchases</p>
  <h1 className="mt-3 text-4xl font-black text-[#30211D]">Digital library</h1>
  <p className="mt-3 text-sm leading-7 text-[#75645B]">Your completed digital purchases and secure downloads appear here.</p>
  {!items.length?<section className="mt-8 rounded-3xl border border-[#E7DCC4] bg-white p-8"><h2 className="text-xl font-black text-[#30211D]">Your library is empty</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">Digital products will appear here after an eligible order is marked completed.</p><Link href="/marketplace?type=digital_product" className="mt-5 inline-flex rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">Explore digital products</Link></section>:<div className="mt-7 space-y-3">{items.map(asset=>{const listing=listingMap.get(asset.listing_id)!;const order=orderMap.get(asset.listing_id);return <article key={asset.id} className="rounded-2xl border border-[#E7DCC4] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-extrabold text-[#30211D]">{listing.title}</h2><p className="mt-1 text-xs text-[#75645B]">{asset.file_name} · {(asset.file_size_bytes/1024/1024).toFixed(2)} MB</p><p className="mt-2 text-xs text-[#75645B]">Purchased {order?new Date(order.created_at).toLocaleDateString():""}</p></div><a href={"/api/digital-products/"+asset.listing_id+"/download?orderId="+order?.id} className="rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">Download file ↓</a></div></article>})}</div>}
 </div></main>;
}
