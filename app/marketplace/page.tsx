import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const labels:Record<string,string>={product:"Physical product",digital_product:"Digital product",service:"Service"};
const types=[{value:"all",label:"All listings"},{value:"product",label:"Physical products"},{value:"digital_product",label:"Digital products"},{value:"service",label:"Services"}];
export default async function MarketplacePage({searchParams}:{searchParams:Promise<{q?:string;type?:string;category?:string}>}){
 const params=await searchParams;
 const query=(params.q??"").trim().slice(0,80);
 const selectedType=(types.some(x=>x.value===params.type)?params.type!:"all") as "all"|"product"|"digital_product"|"service";
 const categoryId=params.category??"";
 const supabase=await createClient();
 let listingQuery=supabase.from("marketplace_listings").select("id,title,summary,listing_type,price_amount,currency,country_code,created_at,category_id").in("listing_type",["product","digital_product","service"]).eq("status","active").order("created_at",{ascending:false}).limit(60);
 if(selectedType!=="all") listingQuery=listingQuery.eq("listing_type",selectedType);
 if(categoryId) listingQuery=listingQuery.eq("category_id",categoryId);
 if(query) listingQuery=listingQuery.ilike("title","%"+query.replace(/[%_,()]/g," ").trim()+"%");
 const [{data:listings,error},{data:categories}]=await Promise.all([
  listingQuery,
  supabase.from("marketplace_categories").select("id,name,listing_type").eq("is_active",true).order("sort_order").limit(80)
 ]);
 const categoryOptions=(categories??[]).filter(x=>selectedType==="all"||x.listing_type===selectedType);
 function filterUrl(typeValue:string,categoryValue:string){const p=new URLSearchParams();if(query)p.set("q",query);if(typeValue!=="all")p.set("type",typeValue);if(categoryValue)p.set("category",categoryValue);return "/marketplace"+(p.size?"?"+p.toString():"");}
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-6xl">
  <Link href="/dashboard" className="text-sm font-semibold text-[#7F011F]">← Dashboard</Link>
  <div className="mt-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">IGM marketplace</p><h1 className="mt-2 text-3xl font-black text-[#30211D] md:text-4xl">Explore products and services</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[#75645B]">Discover approved physical products, digital goods and services published by businesses and independent sellers.</p></div><Link href="/freelancers" className="rounded-full bg-[#7F011F] px-5 py-3 text-sm font-extrabold text-white">Find freelancers →</Link></div>
  <form action="/marketplace" className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#E7DCC4] bg-white p-4 sm:flex-row"><input name="q" defaultValue={query} maxLength={80} placeholder="Search products by name..." className="auth-input min-w-0 flex-1"/>{selectedType!=="all"&&<input type="hidden" name="type" value={selectedType}/>}<button className="rounded-xl bg-[#7F011F] px-6 py-3 text-sm font-extrabold text-white">Search marketplace</button></form>
  <div className="mt-5 flex flex-wrap gap-2">{types.map(item=><Link key={item.value} href={filterUrl(item.value,"")} className={`rounded-full border px-4 py-2 text-xs font-extrabold ${selectedType===item.value?"border-[#7F011F] bg-[#7F011F] text-white":"border-[#D8C9B2] bg-white text-[#30211D]"}`}>{item.label}</Link>)}</div>
  {categoryOptions.length>0&&<div className="mt-4 flex flex-wrap gap-2"><Link href={filterUrl(selectedType,"")} className={`rounded-lg px-3 py-2 text-xs font-bold ${!categoryId?"bg-[#30211D] text-white":"bg-white text-[#30211D]"}`}>All categories</Link>{categoryOptions.map(category=><Link key={category.id} href={filterUrl(selectedType,category.id)} className={`rounded-lg px-3 py-2 text-xs font-bold ${categoryId===category.id?"bg-[#30211D] text-white":"bg-white text-[#30211D]"}`}>{category.name}</Link>)}</div>}
  {error?<p className="mt-8 rounded-xl border border-[#E7DCC4] bg-white p-4 text-sm text-[#7F011F]">Marketplace listings could not be loaded. Please try again later.</p>:!listings?.length?<div className="mt-8 rounded-2xl border border-[#E7DCC4] bg-white p-8"><h2 className="text-xl font-bold text-[#30211D]">No matching listings</h2><p className="mt-2 text-sm leading-6 text-[#75645B]">Try another search or category. New listings appear here after review.</p><Link href="/marketplace" className="mt-4 inline-flex text-sm font-extrabold text-[#7F011F] underline">Clear filters</Link></div>:<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.map(item=><Link key={item.id} href={`/marketplace/${item.id}`} className="block rounded-2xl border border-[#E7DCC4] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#7F011F] hover:shadow-lg"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold text-[#7F011F]">{labels[item.listing_type]??"Marketplace listing"}</span><h2 className="mt-4 text-lg font-extrabold text-[#30211D]">{item.title}</h2><p className="mt-2 min-h-12 text-sm leading-6 text-[#75645B]">{item.summary}</p><div className="mt-5 flex items-center justify-between border-t border-[#EFE5D3] pt-4"><span className="text-xs font-semibold text-[#75645B]">{item.country_code}</span><span className="text-sm font-bold text-[#30211D]">{item.price_amount===null?"Contact for price":`${item.currency??""} ${Number(item.price_amount).toLocaleString()}`}</span></div></Link>)}</div>}
  <p className="mt-8 text-xs leading-5 text-[#75645B]">Purchase requests are not payment confirmations. Payment collection and seller payouts remain disabled.</p>
 </div></main>;
}
