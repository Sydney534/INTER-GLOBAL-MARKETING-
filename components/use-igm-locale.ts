"use client";
import { useEffect, useState } from "react";
import { igmText } from "@/lib/igm-i18n";

export function useIGMLocale() {
  const [language,setLanguage] = useState("en");
  useEffect(() => {
    const read = () => {
      try { const value = JSON.parse(localStorage.getItem("igm-settings-v1") || "{}"); setLanguage(value.language || "en"); }
      catch { setLanguage("en"); }
    };
    read();
    window.addEventListener("igm-settings-change",read);
    window.addEventListener("storage",read);
    return () => { window.removeEventListener("igm-settings-change",read); window.removeEventListener("storage",read); };
  },[]);
  return {language,t:(key:string)=>igmText(language,key)};
}
