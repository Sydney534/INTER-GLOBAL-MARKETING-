import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import B2BThread from "@/components/b2b-thread";
import {B2BDealActions} from "@/components/b2b-actions";
export default async function B2BDealPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const s:any=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:d}=await s.from("b2b_deals").select("id,buyer_business_id,supplier_business_id,quantity,unit,unit_price,currency,delivery_terms,notes,status,created_at").eq("id",id).maybeSingle();if(!d)notFound();
 const [{data:businesses},{data:messages}]=await Promise.all([s.from("businesses").select("id,name").in("id",[d.buyer_business_id,d.supplier_business_id]),s.from("b2b_deal_messages").select("id,sender_user_id,message,created_at").eq("deal_id",id).order("created_at")]);
 const map=new Map<string,string>((businesses??[]).map((b:any)=>[b.id,b.name] as [string,string]));const {data:own}=await s.from("businesses").select("id").eq("owner_user_id",user.id).eq("id",d.buyer_business_id).maybeSingle();const {data:member}=await s.from("business_members").select("business_id").eq("user_id",user.id).eq("business_id",d.buyer_business_id).maybeSingle();
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8"><div className="mx-auto max-w-3xl"><Link href="/b2b/workspace" className="text-sm font-bold text-[#7F011F]">← B2B workspace</Link><section className="mt-6 rounded-3xl bg-white p-6"><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Negotiated deal · {d.status}</p><h1 className="mt-2 text-3xl font-black text-[#30211D]">{d.currency} {Number(d.unit_price).toLocaleString()} / {d.unit}</h1><div className="mt-5 grid gap-3 rounded-xl bg-[#FAF6ED] p-4 text-sm sm:grid-cols-2"><p><b>Quantity:</b> {d.quantity} {d.unit}</p><p><b>Buyer:</b> {map.get(d.buyer_business_id)}</p><p><b>Supplier:</b> {map.get(d.supplier_business_id)}</p><p><b>Delivery terms:</b> {d.delivery_terms||"To be agreed"}</p></div><B2BDealActions dealId={id} canCreateOrder={!!own||!!member} status={d.status}/><B2BThread table="b2b_deal_messages" id={id} initialMessages={messages??[]}/></section></div></main>;
}
