"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import IGMSelect from "@/components/igm-select";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft, Sun, Moon, Monitor, Globe2, Accessibility, Bell, Volume2,
  Newspaper, Smartphone, Star, Check, RotateCcw, Eye, Type, Keyboard,
  Captions, Image as ImageIcon, ShieldCheck, ChevronDown
} from "lucide-react";

type Preferences = {
  theme: string; language: string; region: string; dateFormat: string;
  currency: string; textSize: string; contrast: string; reduceMotion: boolean;
  captions: boolean; screenReaderHints: boolean; emailNotifications: boolean;
  pushNotifications: boolean; messageNotifications: boolean; bookingNotifications: boolean;
  marketingNotifications: boolean; soundEffects: boolean; videoAutoplay: boolean;
  mutedVideos: boolean; imageQuality: string; feedMode: string; showSuggested: boolean;
  showSensitive: boolean; saveData: boolean; compactLayout: boolean;
};
const defaults: Preferences = {
  theme:"system",language:"en",region:"NG",dateFormat:"DD/MM/YYYY",currency:"NGN",
  textSize:"medium",contrast:"normal",reduceMotion:false,captions:true,screenReaderHints:true,
  emailNotifications:true,pushNotifications:true,messageNotifications:true,bookingNotifications:true,
  marketingNotifications:false,soundEffects:true,videoAutoplay:false,mutedVideos:true,imageQuality:"standard",
  feedMode:"balanced",showSuggested:true,showSensitive:false,saveData:false,compactLayout:false
};
const storageKey="igm-settings-v1";
const regions=[{value:"NG",label:"Nigeria"},{value:"GH",label:"Ghana"},{value:"KE",label:"Kenya"},{value:"ZA",label:"South Africa"},{value:"GB",label:"United Kingdom"},{value:"US",label:"United States"},{value:"CA",label:"Canada"},{value:"IN",label:"India"},{value:"AE",label:"United Arab Emirates"},{value:"OTHER",label:"Other / International"}];
const languages=[{value:"en",label:"English"},{value:"fr",label:"French"},{value:"es",label:"Spanish"},{value:"pt",label:"Portuguese"},{value:"ar",label:"Arabic"}];
const currencies=[{value:"NGN",label:"Nigerian Naira (NGN)"},{value:"USD",label:"US Dollar (USD)"},{value:"GBP",label:"British Pound (GBP)"},{value:"EUR",label:"Euro (EUR)"},{value:"GHS",label:"Ghanaian Cedi (GHS)"},{value:"KES",label:"Kenyan Shilling (KES)"},{value:"ZAR",label:"South African Rand (ZAR)"}];
const dates=[{value:"DD/MM/YYYY",label:"DD/MM/YYYY"},{value:"MM/DD/YYYY",label:"MM/DD/YYYY"},{value:"YYYY-MM-DD",label:"YYYY-MM-DD"}];
const sizes=[{value:"medium",label:"Medium"},{value:"large",label:"Large"},{value:"extra-large",label:"Extra large"}];
const contrasts=[{value:"normal",label:"Standard"},{value:"high",label:"High contrast"}];
const qualities=[{value:"low",label:"Data saver"},{value:"standard",label:"Standard"},{value:"high",label:"High quality"}];
const feeds=[{value:"balanced",label:"For you — balanced mix",description:"A mix of followed accounts and recommended discoveries."},{value:"following",label:"Following first",description:"Prioritise people and pages you follow."},{value:"latest",label:"Latest first",description:"Prioritise newer posts in your feed."}];

function Section({id,number,title,description,icon:Icon,children}:{id:string;number:string;title:string;description:string;icon:any;children:React.ReactNode}){
 return <section id={id} className="scroll-mt-24 rounded-[26px] border border-[#e4d6bf] bg-[#fffdf8] p-5 shadow-[0_8px_28px_rgba(48,33,29,.045)] sm:p-7">
  <div className="mb-6 flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#7F011F] text-[#F5EBD0]"><Icon size={22}/></span><div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#98784e]">SETTINGS · {number}</p><h2 className="mt-1 text-xl font-black text-[#30211D]">{title}</h2><p className="mt-1 text-sm leading-6 text-[#75645B]">{description}</p></div></div>
  <div className="grid gap-5">{children}</div>
 </section>
}
function Choice({label,help,value,onChange,options}:{label:string;help?:string;value:string;onChange:(v:string)=>void;options:{value:string;label:string;description?:string}[]}){
 return <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(190px,260px)] sm:items-center"><div><p className="text-sm font-bold text-[#30211D]">{label}</p>{help&&<p className="mt-1 text-xs leading-5 text-[#75645B]">{help}</p>}</div><IGMSelect value={value} onChange={onChange} options={options} ariaLabel={label}/></div>
}
function Toggle({label,help,checked,onChange}:{label:string;help?:string;checked:boolean;onChange:(v:boolean)=>void}){
 return <div className="flex items-center justify-between gap-4"><div className="min-w-0"><p className="text-sm font-bold text-[#30211D]">{label}</p>{help&&<p className="mt-1 text-xs leading-5 text-[#75645B]">{help}</p>}</div><button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={()=>onChange(!checked)} className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition ${checked?"bg-[#7F011F]":"bg-[#cbbda8]"}`}><span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked?"translate-x-5":"translate-x-0"}`}/></button></div>
}
export default function SettingsClient(){
 const router = useRouter();
 const previousLanguage = useRef("en");
 const [p,setP]=useState<Preferences>(defaults);const [ready,setReady]=useState(false);const [saved,setSaved]=useState(false);
 const [rating,setRating]=useState(0);const [feedback,setFeedback]=useState("");const [feedbackType,setFeedbackType]=useState("suggestion");const [feedbackSaved,setFeedbackSaved]=useState(false);const [feedbackError,setFeedbackError]=useState("");const [feedbackBusy,setFeedbackBusy]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(storageKey);if(raw){const restored={...defaults,...JSON.parse(raw)};if(restored.textSize==="default")restored.textSize="medium";if(restored.textSize==="larger")restored.textSize="extra-large";previousLanguage.current=restored.language || "en";setP(restored)}}catch{}setReady(true)},[]);
 useEffect(()=>{if(!ready)return;localStorage.setItem(storageKey,JSON.stringify(p));const cookieLocale=document.cookie.split("; ").find(part=>part.startsWith("igm-locale="))?.split("=")[1]||"en";document.cookie=`igm-locale=${p.language}; Path=/; Max-Age=31536000; SameSite=Lax`;window.dispatchEvent(new Event("igm-settings-change"));if(previousLanguage.current!==p.language||cookieLocale!==p.language){previousLanguage.current=p.language;router.refresh();}setSaved(true);const timer=window.setTimeout(()=>setSaved(false),1400);return()=>window.clearTimeout(timer)},[p,ready]);
 const update=<K extends keyof Preferences>(key:K,value:Preferences[K])=>setP(old=>({...old,[key]:value}));
 async function updatePushPreference(enabled:boolean){if(enabled&&"Notification" in window&&Notification.permission==="default"){try{await Notification.requestPermission()}catch{}}update("pushNotifications",enabled);}
 async function saveFeedback(){if(!rating||feedback.trim().length<8||feedbackBusy)return;setFeedbackBusy(true);setFeedbackError("");const db:any=createClient();const {data:{user}}=await db.auth.getUser();if(!user){setFeedbackBusy(false);setFeedbackError("Please sign in again before sending feedback.");return;}const {error}=await db.from("igm_app_feedback").insert({user_id:user.id,rating,feedback:feedback.trim(),feedback_type:feedbackType});setFeedbackBusy(false);if(error){setFeedbackError("Feedback could not be sent. Please try again.");setFeedbackSaved(false);return;}setFeedbackSaved(true);setFeedback("");setRating(0)}
 function reset(){setP(defaults);setRating(0);setFeedback("");}
 return <main className="min-h-screen bg-[#F5EBD0] px-4 pb-28 text-[#30211D] sm:px-6">
  <div className="mx-auto max-w-5xl">
   <header className="flex items-center justify-between gap-3 border-b border-[#d8c9b2] py-4"><Link href="/more" className="inline-flex items-center gap-2 text-sm font-bold text-[#7F011F]"><ArrowLeft size={17}/> More</Link><span className="text-xs font-extrabold uppercase tracking-[.16em] text-[#806b5d]">IGM preferences</span></header>
   <div className="relative mt-7 overflow-hidden rounded-[30px] bg-[#30211D] p-6 text-[#F5EBD0] sm:p-9"><div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#C49A55]/25"/><p className="relative text-[10px] font-black uppercase tracking-[.22em] text-[#D7B77E]">Make IGM yours</p><h1 className="relative mt-3 text-3xl font-black sm:text-4xl">Settings</h1><p className="relative mt-3 max-w-2xl text-sm leading-7 text-[#e0d1bc]">Control how IGM looks, sounds and works across your experience.</p><div className="relative mt-5 flex flex-wrap items-center gap-3"><span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold">{saved?"✓ Preferences saved":"Changes save automatically on this device"}</span><button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-[#C49A55]/50 px-3 py-2 text-xs font-bold text-[#F5EBD0]"><RotateCcw size={13}/> Reset settings</button></div></div>
   <nav aria-label="Settings sections" className="my-5 flex gap-2 overflow-x-auto pb-2">{[{id:"appearance",name:"Appearance"},{id:"language",name:"Language"},{id:"accessibility",name:"Accessibility"},{id:"notifications",name:"Notifications"},{id:"sound",name:"Sound & media"},{id:"feed",name:"Feed"},{id:"experience",name:"App experience"}].map(x=><a key={x.id} href={"#"+x.id} className="shrink-0 rounded-full border border-[#ddceb6] bg-[#fffaf0] px-4 py-2 text-xs font-bold text-[#5c463d] hover:border-[#C49A55]">{x.name}</a>)}</nav>
   <div className="grid gap-5">
    <Section id="appearance" number="01" title="Appearance" description="Choose the visual style and reading size used across IGM on this device." icon={Sun}>
     <Choice label="Theme" help="Choose a theme or follow your device setting." value={p.theme} onChange={v=>update("theme",v)} options={[{value:"system",label:"Use device setting",description:"Match your phone or computer."},{value:"light",label:"Light theme"},{value:"dark",label:"Dark theme"}]}/>
     <Choice label="Text size" value={p.textSize} onChange={v=>update("textSize",v)} options={sizes}/>
     <Choice label="Contrast" help="High contrast makes interface boundaries and text more distinct." value={p.contrast} onChange={v=>update("contrast",v)} options={contrasts}/>
     <div className="rounded-2xl border border-[#eee3d1] bg-[#faf5ea] p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#98784e]">Preview</p><p className="mt-2 text-lg font-black">A World of Opportunities</p><p className="mt-1 text-sm text-[#75645B]">Your IGM experience, your way.</p></div>
    </Section>
    <Section id="language" number="02" title="Language & region" description="Set the language and regional formats used for dates and currency display." icon={Globe2}>
     <Choice label="Display language" value={p.language} onChange={v=>update("language",v)} options={languages}/>
     <Choice label="Country or region" value={p.region} onChange={v=>update("region",v)} options={regions}/>
     <Choice label="Date format" value={p.dateFormat} onChange={v=>update("dateFormat",v)} options={dates}/>
     <Choice label="Preferred currency display" help="This changes your preferred display choice, not actual payment or settlement currency." value={p.currency} onChange={v=>update("currency",v)} options={currencies}/>
     <p className="rounded-xl bg-[#f7f0e3] p-3 text-xs leading-5 text-[#75645B]">Your language selection sets IGM’s document language and reading direction. Translated interface coverage is being added across the platform; user-generated posts and messages remain in their original language.</p>
    </Section>
    <Section id="accessibility" number="03" title="Accessibility" description="Adjust motion, captions and assistive interface hints." icon={Accessibility}>
     <Toggle label="Reduce motion" help="Limit decorative movement and transitions where supported." checked={p.reduceMotion} onChange={v=>update("reduceMotion",v)}/>
     <Toggle label="Captions by default" help="Prefer captions when video captions are available." checked={p.captions} onChange={v=>update("captions",v)}/>
     <Toggle label="Screen-reader hints" help="Keep additional labels and descriptions on supported controls." checked={p.screenReaderHints} onChange={v=>update("screenReaderHints",v)}/>
     <Choice label="Text size" value={p.textSize} onChange={v=>update("textSize",v)} options={sizes}/>
     <Choice label="Contrast" value={p.contrast} onChange={v=>update("contrast",v)} options={contrasts}/>
    </Section>
    <Section id="notifications" number="04" title="Notification settings" description="Choose which updates you want IGM to surface. Choose which notification types IGM should show you." icon={Bell}>
     <Toggle label="Push notifications" help="Master preference for browser notifications. Your browser may ask for permission; device-level delivery also depends on browser support." checked={p.pushNotifications} onChange={updatePushPreference}/>
     <Toggle label="Email notifications" checked={p.emailNotifications} onChange={v=>update("emailNotifications",v)}/>
     <div className="border-t border-[#eee3d1] pt-4"><p className="mb-4 text-xs font-black uppercase tracking-wider text-[#98784e]">Notification types</p><div className="grid gap-4"><Toggle label="Messages" checked={p.messageNotifications} onChange={v=>update("messageNotifications",v)}/><Toggle label="Bookings and service updates" checked={p.bookingNotifications} onChange={v=>update("bookingNotifications",v)}/><Toggle label="Product news and promotions" checked={p.marketingNotifications} onChange={v=>update("marketingNotifications",v)}/></div></div>
    </Section>
    <Section id="sound" number="05" title="Sound & media" description="Set media playback and data preferences for your browsing experience." icon={Volume2}>
     <Toggle label="Interface sound effects" help="Play supported interaction sounds." checked={p.soundEffects} onChange={v=>update("soundEffects",v)}/>
     <Toggle label="Autoplay videos" help="Videos will wait for you to press play when turned off." checked={p.videoAutoplay} onChange={v=>update("videoAutoplay",v)}/>
     <Toggle label="Mute videos by default" checked={p.mutedVideos} onChange={v=>update("mutedVideos",v)}/>
     <Choice label="Media quality preference" value={p.imageQuality} onChange={v=>update("imageQuality",v)} options={qualities}/>
     <Toggle label="Data saver" help="Preference for lower data usage where supported." checked={p.saveData} onChange={v=>update("saveData",v)}/>
    </Section>
    <Section id="feed" number="06" title="Feed preferences" description="Set the kind of content you want to see more often." icon={Newspaper}>
     <Choice label="Feed order" value={p.feedMode} onChange={v=>update("feedMode",v)} options={feeds}/>
     <Toggle label="Include suggested posts" help="Allow recommendations beyond accounts you follow." checked={p.showSuggested} onChange={v=>update("showSuggested",v)}/>
     <Toggle label="Show sensitive-content warnings" help="Keep warning screens for content marked as sensitive." checked={!p.showSensitive} onChange={v=>update("showSensitive",!v)}/>
     <Toggle label="Compact feed layout" help="Use a denser layout where supported." checked={p.compactLayout} onChange={v=>update("compactLayout",v)}/>
     <p className="rounded-xl bg-[#f7f0e3] p-3 text-xs leading-5 text-[#75645B]">These preferences are applied to the IGM home feed. Suggested listings and verified business highlights are treated as recommendations.</p>
    </Section>
    <Section id="experience" number="07" title="App experience" description="Tell us what is working and what should improve." icon={Smartphone}>
     <div className="rounded-2xl border border-[#eadcc5] bg-[#faf5ea] p-4 sm:p-5"><p className="font-black">Rate your IGM experience</p><p className="mt-1 text-xs text-[#75645B]">Choose a rating and leave a suggestion or report an issue.</p><div className="mt-4 flex gap-2" role="group" aria-label="Rate IGM from one to five stars">{[1,2,3,4,5].map(n=><button key={n} type="button" onClick={()=>setRating(n)} aria-label={n+" stars"} className={`grid h-11 w-11 place-items-center rounded-xl border ${rating>=n?"border-[#C49A55] bg-[#C49A55] text-[#30211D]":"border-[#dfd0b8] bg-white text-[#9a8872]"}`}><Star size={20} fill={rating>=n?"currentColor":"none"}/></button>)}</div><p className="mt-2 text-xs text-[#75645B]">{rating?["","Needs improvement","Could be better","It’s okay","Very good","Excellent"][rating]:"Select a star rating"}</p>
      <div className="mt-4 grid gap-3"><IGMSelect value={feedbackType} onChange={setFeedbackType} ariaLabel="Feedback type" options={[{value:"suggestion",label:"Suggestion"},{value:"problem",label:"Report a problem"},{value:"praise",label:"What I like"},{value:"other",label:"Other feedback"}]}/><textarea value={feedback} onChange={e=>{setFeedback(e.target.value);setFeedbackSaved(false)}} maxLength={1500} rows={4} placeholder="Tell us what you think could be better..." className="w-full resize-y rounded-2xl border border-[#dfd0b8] bg-white p-4 text-sm text-[#30211D] outline-none focus:border-[#7F011F]"/><div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-[#75645B]">{feedback.length}/1500 characters</span><button type="button" disabled={!rating||feedback.trim().length<8||feedbackBusy} onClick={saveFeedback} className="rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{feedbackBusy?"Sending...":"Send feedback to IGM"}</button></div>{feedbackSaved&&<p role="status" className="rounded-xl bg-[#e9f1e7] p-3 text-xs font-semibold text-[#315b35]">Feedback sent to IGM. Thank you for helping improve the platform.</p>}{feedbackError&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-800">{feedbackError}</p>}</div>
     </div>
     <div className="rounded-2xl border border-[#eadcc5] p-4"><p className="font-bold">App information</p><p className="mt-1 text-xs leading-5 text-[#75645B]">INTER GLOBAL MARKETING · A World of Opportunities</p><p className="mt-2 text-xs text-[#75645B]">If you want to share feedback with the IGM team, use Help & Support when that section is available.</p></div>
    </Section>
   </div>
   <footer className="py-8 text-center text-xs text-[#806b5d]">Your appearance and playback preferences are saved on this device. Clearing browser data may reset them.</footer>
  </div>
 </main>
}
