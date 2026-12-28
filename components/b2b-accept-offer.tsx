"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export default function B2BAcceptOfferButton({offerId}:{offerId:string}){const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();async function accept(){setBusy(true);setError("");const s:any=createClient();const {data,error}=await s.rpc("b2b_accept_offer",{p_offer_id:offerId});if(error){setError(error.message);setBusy(false);return;}window.location.assign("/b2b/deals/"+data);}return <div className="mt-3"><button disabled={busy} onClick={()=>void accept()} className="rounded-full bg-[#7F011F] px-4 py-2 text-xs font-bold text-white">{busy?"Creating deal...":"Accept offer and open negotiation"}</button>{error&&<p className="mt-2 text-xs text-red-700">{error}</p>}</div>}
