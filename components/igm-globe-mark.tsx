import Link from "next/link";
export default function IGMGlobeMark({size=38,className=""}:{size?:number;className?:string}) {
 return <Link href="/home" aria-label="IGM Home" title="IGM Home" className={`relative z-0 inline-flex shrink-0 self-center items-center justify-center rounded-full [animation:none] ${className}`} style={{width:size,height:size,flexShrink:0,position:"relative",transform:"none",animation:"none"}}>
  <svg viewBox="0 0 48 48" width={size} height={size} fill="none" aria-hidden="true">
   <circle cx="24" cy="24" r="19.2" stroke="#30211D" strokeWidth="2.2"/>
   <path d="M5.6 24h36.8M24 4.8c5.2 5.1 8 11.6 8 19.2s-2.8 14.1-8 19.2M24 4.8c-5.2 5.1-8 11.6-8 19.2s2.8 14.1 8 19.2M8.8 14.5c4.2 2.7 9.3 4.1 15.2 4.1s11-1.4 15.2-4.1M8.8 33.5c4.2-2.7 9.3-4.1 15.2-4.1s11 1.4 15.2 4.1" stroke="#C49A55" strokeWidth="1.65" strokeLinecap="round"/>
   <path d="M24 4.8v38.4" stroke="#7F011F" strokeWidth="1.2" strokeLinecap="round" opacity=".8"/>
  </svg>
 </Link>;
}