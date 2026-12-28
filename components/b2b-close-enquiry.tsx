"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export default function B2BCloseEnquiry({enquiryId,status}:{enquiryId:string;status:string}){const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();if(status==="closed")return null;async function close(){setBusy(true);setError("");const s:any=createClient();const {error}=await s.rpc("b2b_close_enquiry",{p_enquiry_id:enquiryId});if(error){setError(error.message);setBusy(false);return;}router.refresh();setBusy(false);}return <div className="mt-4"><button disabled={busy} onClick={()=>void close()} className="text-xs font-bold text-[#7F011F] underline">{busy?"Closing...":"Close this enquiry"}</button>{error&&<p className="mt-2 text-xs text-red-700">{error}</p>}</div>}
