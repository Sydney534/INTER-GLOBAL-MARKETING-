import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function GET(_request:Request,{params}:{params:Promise<{code:string}>}){
 const {code}=await params;
 if(!/^[a-f0-9]{20}$/.test(code))return NextResponse.redirect(new URL("/affiliate?ref=invalid",process.env.NEXT_PUBLIC_SITE_URL??"https://inter-global-marketing.onrender.com"));
 const db=await createClient();const {data,error}=await db.rpc("record_affiliate_click",{p_code:code});
 if(error||!data)return NextResponse.redirect(new URL("/affiliate?ref=unavailable",process.env.NEXT_PUBLIC_SITE_URL??"https://inter-global-marketing.onrender.com"));
 try{const destination=new URL(data);if(!["http:","https:"].includes(destination.protocol))throw new Error("Invalid destination");return NextResponse.redirect(destination,302);}catch{return NextResponse.redirect(new URL("/affiliate?ref=invalid",process.env.NEXT_PUBLIC_SITE_URL??"https://inter-global-marketing.onrender.com"));}
}
