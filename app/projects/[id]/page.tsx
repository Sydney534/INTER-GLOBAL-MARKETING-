import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import FreelanceProjectWorkspace from "@/components/freelance-project-workspace";
import IGMMessageMemberButton from "@/components/igm-message-member-button";
import IGMSocialNav from "@/components/igm-social-nav";
export default async function ProjectDetailPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:order}=await supabase.from("marketplace_orders").select("id,listing_id,buyer_user_id,seller_user_id,quantity,unit_price,total_amount,currency,buyer_note,status,created_at,service_package_id").eq("id",id).maybeSingle();
 if(!order||![order.buyer_user_id,order.seller_user_id].includes(user.id))notFound();
 const [{data:listing},{data:updates},{data:buyer},{data:seller},{data:pkg}]=await Promise.all([
  supabase.from("marketplace_listings").select("id,title,listing_type").eq("id",order.listing_id).maybeSingle(),
  supabase.from("freelance_project_updates").select("id,sender_user_id,update_type,content,attachment_url,created_at").eq("order_id",id).order("created_at",{ascending:true}),
  supabase.from("public_member_profiles").select("full_name,username").eq("id",order.buyer_user_id).maybeSingle(),
  supabase.from("public_member_profiles").select("full_name,username").eq("id",order.seller_user_id).maybeSingle(),
  order.service_package_id?supabase.from("freelance_service_packages").select("package_name,tier,delivery_days,revisions").eq("id",order.service_package_id).maybeSingle():Promise.resolve({data:null})
 ]);
 if(listing?.listing_type!=="service")notFound();const name=(p:{full_name:string|null;username:string|null}|null)=>p?.full_name||p?.username||"IGM member";
 return <main className="min-h-screen bg-[#F5EBD0] px-5 py-12 md:px-8"><div className="mx-auto max-w-4xl"><Link href="/projects" className="text-sm font-bold text-[#7F011F]">← All projects</Link><p className="mt-8 text-xs font-extrabold uppercase tracking-widest text-[#7F011F]">Private project room</p><h1 className="mt-2 text-3xl font-black text-[#30211D]">{listing.title}</h1><div className="mt-4 rounded-2xl border border-[#E7DCC4] bg-white p-5"><div className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase text-[#806b5d]">Client</p><p className="mt-1 font-extrabold text-[#30211D]">{name(buyer??null)}{order.buyer_user_id===user.id?" (you)":""}</p></div><div><p className="text-xs font-bold uppercase text-[#806b5d]">Freelancer</p><p className="mt-1 font-extrabold text-[#30211D]">{name(seller??null)}{order.seller_user_id===user.id?" (you)":""}</p></div></div><div className="mt-4 border-t border-[#EFE5D3] pt-4 text-sm text-[#75645B]">{pkg?pkg.package_name+" · "+pkg.delivery_days+" day delivery · "+pkg.revisions+" revisions":"Service request"} · {order.currency??""} {order.total_amount===null?"Price pending":Number(order.total_amount).toLocaleString()}</div>{order.buyer_note&&<div className="mt-4 rounded-xl bg-[#FAF6ED] p-4"><p className="text-xs font-extrabold uppercase text-[#7F011F]">Original project brief</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#30211D]">{order.buyer_note}</p></div>}</div>
 <IGMMessageMemberButton memberId={order.buyer_user_id===user.id?order.seller_user_id:order.buyer_user_id}/><FreelanceProjectWorkspace orderId={order.id} userId={user.id} buyerId={order.buyer_user_id} sellerId={order.seller_user_id} status={order.status} updates={updates??[]}/>
 </div><IGMSocialNav/></main>;
}