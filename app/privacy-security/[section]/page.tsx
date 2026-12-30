import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PrivacySectionClient from "@/components/privacy-section-client";
const allowed=["privacy","security","permissions","messaging","data","blocked","recovery","activity"];
export default async function PrivacySectionPage({params}:{params:Promise<{section:string}>}){
 const {section}=await params;if(!allowed.includes(section))notFound();
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("privacy_settings").eq("id",user.id).maybeSingle();
 return <PrivacySectionClient section={section} initialSettings={(profile?.privacy_settings||{}) as Record<string,unknown>} email={user.email||""} emailConfirmed={Boolean(user.email_confirmed_at)} lastSignIn={user.last_sign_in_at||null}/>;
}