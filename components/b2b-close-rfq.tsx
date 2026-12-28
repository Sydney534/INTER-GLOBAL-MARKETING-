"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export default function B2BCloseRFQ({rfqId}:{rfqId:string}){const [busy,setBusy]=useState(false);const [error,setError]=useState("");const router=useRouter();async function close(){if(!window.confirm("Close this request for quotation? Suppliers will no longer be able to submit offers."))return;setBusy(true);setError("");const s:any=createClient();const {error}=await s.rpc("b2b_close_rfq",{p_rfq_id:rfqId});if(error){setError(error.message);setBusy(false);return;}router.refresh();setBusy(false);}return <div className="mt-4"><button disabled={busy} onClick={()=>void close()} className="text-xs font-bold text-red-700 underline">{busy?"Closing...":"Close this RFQ"}</button>{error&&<p className="mt-2 text-xs text-red-700">{error}</p>}</div>}
