import { NextRequest,NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const orderId=request.nextUrl.searchParams.get("orderId");
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.redirect(new URL("/login",request.url));
 if(!orderId)return NextResponse.json({error:"A completed purchase is required."},{status:400});
 const {data:order}=await supabase.from("marketplace_orders").select("id,listing_id").eq("id",orderId).eq("listing_id",id).eq("buyer_user_id",user.id).eq("status","completed").maybeSingle();
 if(!order)return NextResponse.json({error:"This download is available only to the buyer after a completed order."},{status:403});
 const {data:listing}=await supabase.from("marketplace_listings").select("id,status,listing_type").eq("id",id).eq("status","active").eq("listing_type","digital_product").maybeSingle();
 if(!listing)return NextResponse.json({error:"This digital product is no longer available."},{status:404});
 const {data:asset}=await supabase.from("marketplace_digital_assets").select("storage_path").eq("listing_id",id).maybeSingle();
 if(!asset)return NextResponse.json({error:"The seller has not attached a downloadable file."},{status:404});
 const {data:signed,error}=await supabase.storage.from("igm-digital-products").createSignedUrl(asset.storage_path,60,{download:true});
 if(error||!signed?.signedUrl)return NextResponse.json({error:"Unable to create a secure download link."},{status:500});
 return NextResponse.redirect(signed.signedUrl);
}
