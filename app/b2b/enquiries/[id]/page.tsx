import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import B2BThread from "@/components/b2b-thread";
import B2BCloseEnquiry from "@/components/b2b-close-enquiry";import IGMMessageMemberButton from "@/components/igm-message-member-button";import IGMSocialNav from "@/components/igm-social-nav";
export default async function B2BEnquiryPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const s:any=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:item}=await s.from("b2b_enquiries").select("id,business_id,sender_business_id,sender_user_id,subject,message,status,created_at").eq("id",id).maybeSingle();if(!item)notFound();
 const [{data:messages},{data:businesses}]=await Promise.all([s.from("b2b_enquiry_messages").select("id,sender_user_id,message,created_at").eq("enquiry_id",id).order("created_at"),s.from("businesses").select("id,name").in("id",[item.business_id,item.sender_business_id])]);
 const {data:targetBusiness}=await s.from("businesses").select("owner_user_id").eq("id",item.business_id).maybeSingle();const otherMemberId=user.id===item.sender_user_id?targetBusiness?.owner_user_id:item.sender_user_id;const map=new Map<string,string>((businesses??[]).map((b:any)=>[b.id,b.name] as [string,string]));
 return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8"><div className="mx-auto max-w-3xl"><Link href="/b2b/workspace" className="text-sm font-bold text-[#7F011F]">← B2B workspace</Link><section className="mt-6 rounded-3xl bg-white p-6"><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Business enquiry · {item.status}</p><h1 className="mt-2 text-2xl font-black text-[#30211D]">{item.subject}</h1><p className="mt-2 text-xs text-[#75645B]">{map.get(item.sender_business_id)||"Buyer"} → {map.get(item.business_id)||"Supplier"}</p>{otherMemberId&&otherMemberId!==user.id&&<IGMMessageMemberButton memberId={otherMemberId}/>}<p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#75645B]">{item.message}</p><B2BThread table="b2b_enquiry_messages" id={id} initialMessages={messages??[]}/><B2BCloseEnquiry enquiryId={id} status={item.status}/></section></div><IGMSocialNav/></main>;
}
