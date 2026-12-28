import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import B2BRFQForm from "@/components/b2b-rfq-form";
export default async function NewB2BRFQPage(){
 const supabase:any=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const [{data:owned},{data:members}]=await Promise.all([
  supabase.from("businesses").select("id,name").eq("owner_user_id",user.id).limit(50),
  supabase.from("business_members").select("business_id").eq("user_id",user.id).limit(100)
 ]);
 const ids=(members??[]).map((x:any)=>x.business_id);
 const {data:memberBusinesses}=ids.length?await supabase.from("businesses").select("id,name").in("id",ids):{data:[]};
 const map=new Map<string,{id:string;name:string}>();for(const b of [...(owned??[]),...(memberBusinesses??[])])map.set(b.id,b);
 const businesses=Array.from(map.values());
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-3xl"><Link href="/b2b/rfqs" className="text-sm font-bold text-[#7F011F]">← RFQ board</Link><header className="mt-8"><p className="text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Buyer workspace</p><h1 className="mt-2 text-3xl font-black text-[#30211D]">Create a request for quotation</h1><p className="mt-3 text-sm leading-7 text-[#75645B]">Tell suppliers exactly what your business needs. They can submit prices, quantities and delivery terms.</p></header>{businesses.length?<B2BRFQForm businesses={businesses} userId={user.id}/>:<div className="mt-6 rounded-2xl border border-[#E7DCC4] bg-white p-6"><h2 className="font-bold text-[#30211D]">A business workspace is required</h2><p className="mt-2 text-sm text-[#75645B]">Create a business profile or ask its owner to add you as a team member before publishing an RFQ.</p><Link href="/businesses" className="mt-4 inline-flex rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">Open my businesses →</Link></div>}</div></main>;
}
