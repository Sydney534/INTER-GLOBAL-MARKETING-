import {useId} from "react";
export default function IGMMemberBadge({tier="espresso",size=32}:{tier?:string;size?:number}) {
 const uid=useId().replace(/:/g,"");
 const espresso=tier.toLowerCase()==="espresso";
 const outer=espresso?"#4A3027":"#D7AE52";
 const inner=espresso?"#30211D":"#FBE9A4";
 const light=espresso?"#A98770":"#FFF0B5";
 const check=espresso?"#F5EBD0":"#30211D";
 return <span role="img" aria-label={"IGM "+tier+" verification badge"} title={"IGM "+tier+" badge"} className="pointer-events-none absolute -bottom-2.5 -right-3 z-10 grid place-items-center drop-shadow-[0_3px_3px_rgba(48,33,29,.35)]" style={{width:size,height:size}}>
  <svg viewBox="0 0 48 48" width={size} height={size} fill="none" aria-hidden="true">
   <defs><linearGradient id={"igm-member-cap-"+uid} x1="8" y1="4" x2="39" y2="45" gradientUnits="userSpaceOnUse"><stop stopColor={light}/><stop offset=".38" stopColor={outer}/><stop offset=".75" stopColor={espresso?"#241813":"#B57B22"}/><stop offset="1" stopColor={light}/></linearGradient><linearGradient id={"igm-member-inner-"+uid} x1="13" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse"><stop stopColor={espresso?"#765342":"#FBE9A4"}/><stop offset="1" stopColor={inner}/></linearGradient></defs>
   <path d="M24 2.8 28.8 6.1 34.5 5.8 37.4 10.7 42.5 13.1 41.8 19 45.1 24 41.8 29 42.5 34.9 37.4 37.3 34.5 42.2 28.8 41.9 24 45.2 19.2 41.9 13.5 42.2 10.6 37.3 5.5 34.9 6.2 29 2.9 24 6.2 19 5.5 13.1 10.6 10.7 13.5 5.8 19.2 6.1Z" fill={"url(#igm-member-cap-"+uid+")"} stroke={espresso?"#1B120E":"#80551B"} strokeWidth="1.8" strokeLinejoin="round"/>
   <circle cx="24" cy="24" r="15.3" fill={"url(#igm-member-inner-"+uid+")"} stroke={espresso?"#B99A84":"#8A5C1D"} strokeWidth="1.5"/>
   <circle cx="24" cy="24" r="12.3" stroke={espresso?"#C9AD99":"#F9E7A5"} strokeWidth="1.1" opacity=".9"/>
   <path d="m16.8 24.4 4.7 4.6 10-10.2" stroke={check} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
 </span>;
}
