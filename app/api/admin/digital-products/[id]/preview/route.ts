import { NextRequest,NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.redirect(new URL("/login",request.url));
 const [{data:admin},{data:owner}]=await Promise.all([
  supabase.from("user_roles").select("id").eq("user_id",user.id).eq("role","admin").eq("status","active").maybeSingle(),
  supabase.from("platform_owners").select("user_id").eq("user_id",user.id).maybeSingle()
 ]);
 if(!admin&&!owner)return NextResponse.json({error:"Reviewer access required."},{status:403});
 const {data:asset}=await supabase.from("marketplace_digital_assets").select("storage_path").eq("listing_id",id).maybeSingle();
 if(!asset)return NextResponse.json({error:"No digital file is attached to this listing."},{status:404});
 const {data:signed,error}=await supabase.storage.from("igm-digital-products").createSignedUrl(asset.storage_path,60,{download:false});
 if(error||!signed?.signedUrl)return NextResponse.json({error:"Unable to create a secure preview link."},{status:500});
 return NextResponse.redirect(signed.signedUrl);
}
