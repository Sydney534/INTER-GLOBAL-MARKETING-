import {useId} from "react";
export default function IGMFounderBadge({size=34}:{size?:number}) {
 const uid=useId().replace(/:/g,"");
 return <span role="img" aria-label="IGM platform founder" title="IGM platform founder" className="pointer-events-none absolute -bottom-2.5 -right-3 z-10 grid place-items-center drop-shadow-[0_3px_3px_rgba(48,33,29,.35)]" style={{width:size,height:size}}>
  <svg viewBox="0 0 48 48" width={size} height={size} fill="none" aria-hidden="true">
   <defs><linearGradient id={`igm-cap-gold-${uid}`} x1="8" y1="4" x2="39" y2="45" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF0B5"/><stop offset=".35" stopColor="#D7AE52"/><stop offset=".72" stopColor="#B57B22"/><stop offset="1" stopColor="#F4D982"/></linearGradient><linearGradient id={`igm-cap-inner-${uid}`} x1="13" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse"><stop stopColor="#FBE9A4"/><stop offset="1" stopColor="#C28B2F"/></linearGradient></defs>
   <path d="M24 2.8 28.8 6.1 34.5 5.8 37.4 10.7 42.5 13.1 41.8 19 45.1 24 41.8 29 42.5 34.9 37.4 37.3 34.5 42.2 28.8 41.9 24 45.2 19.2 41.9 13.5 42.2 10.6 37.3 5.5 34.9 6.2 29 2.9 24 6.2 19 5.5 13.1 10.6 10.7 13.5 5.8 19.2 6.1Z" fill={`url(#igm-cap-gold-${uid})`} stroke="#80551B" strokeWidth="1.8" strokeLinejoin="round"/>
   <circle cx="24" cy="24" r="15.3" fill={`url(#igm-cap-inner-${uid})`} stroke="#8A5C1D" strokeWidth="1.5"/>
   <circle cx="24" cy="24" r="12.3" stroke="#F9E7A5" strokeWidth="1.1" opacity=".9"/>
   <path d="m16.8 24.4 4.7 4.6 10-10.2" stroke="#30211D" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
 </span>;
}