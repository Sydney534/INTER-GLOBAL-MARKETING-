"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function OpportunitySaveButton({ listingId }: { listingId: string }) {
  const [saved,setSaved]=useState(false);
  const [busy,setBusy]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>{let live=true;(async()=>{const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){if(live)setReady(true);return;}const {data}=await supabase.from("saved_opportunities").select("id").eq("user_id",user.id).eq("listing_id",listingId).maybeSingle();if(live){setSaved(!!data);setReady(true);}})();return()=>{live=false};},[listingId]);
  async function toggle(){setBusy(true);try{const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){window.location.href="/login";return;}if(saved){const {error}=await supabase.from("saved_opportunities").delete().eq("user_id",user.id).eq("listing_id",listingId);if(error)throw error;setSaved(false);}else{const {error}=await supabase.from("saved_opportunities").insert({user_id:user.id,listing_id:listingId});if(error)throw error;setSaved(true);}}catch(e){window.alert(e instanceof Error?e.message:"Unable to update saved opportunities.");}finally{setBusy(false);}}
  return <button type="button" onClick={toggle} disabled={!ready||busy} aria-pressed={saved} className="rounded-full border border-[#d8c9b2] bg-[#fffaf0] px-4 py-2.5 text-sm font-bold text-[#7F011F] disabled:opacity-50">{busy?"Saving…":saved?"Saved ✓":"☆ Save"}</button>;
}