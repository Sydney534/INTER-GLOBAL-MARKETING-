import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const labels:Record<string,string>={product:"Physical product",digital_product:"Digital product",service:"Service"};
export default async function MarketplacePage(){
 const supabase=await createClient();
 const {data:listings,error}=await supabase.from("marketplace_listings").select("id,title,summary,listing_type,price_amount,currency,country_code,created_at").in("listing_type",["product","digital_product","service"]).eq("status","active").order("created_at",{ascending:false}).limit(60);
 return <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-6xl">
  <Link href="/dashboard" className="text-sm font-semibold text-slate-600">← Dashboard</Link>
  <div className="mt-8"><p className="text-xs font-bold uppercase tracking-widest text-slate-500">IGM marketplace</p><h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">Explore products and services</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Discover approved physical products, digital goods and services published by businesses and independent sellers.</p></div>
  {error?<p className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Marketplace listings could not be loaded. Please try again later.</p>:!listings?.length?<div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8"><h2 className="text-xl font-bold text-slate-900">The marketplace is getting ready</h2><p className="mt-2 text-sm leading-6 text-slate-600">There are no approved product or service listings yet. New listings will appear here after review.</p></div>:<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.map(item=><article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{labels[item.listing_type]??"Marketplace listing"}</span><h2 className="mt-4 text-lg font-extrabold text-slate-950">{item.title}</h2><p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{item.summary}</p><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-xs font-semibold text-slate-500">{item.country_code}</span><span className="font-bold text-slate-900">{item.price_amount===null?"Contact for price":`${item.currency??""} ${Number(item.price_amount).toLocaleString()}`}</span></div></article>)}</div>}
  <p className="mt-8 text-xs leading-5 text-slate-500">Ordering, checkout, delivery tracking and seller payouts are separate commerce features and are not enabled yet.</p>
 </div></main>;
}
