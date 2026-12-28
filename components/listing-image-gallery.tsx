"use client";
import { useState } from "react";

type Photo={id:string;url:string;alt_text:string;is_cover:boolean};
export default function ListingImageGallery({images,title}:{images:Photo[];title:string}){
 const [active,setActive]=useState(0);const [expanded,setExpanded]=useState(false);const [touchStart,setTouchStart]=useState<number|null>(null);
 if(!images.length)return null;
 const selected=images[active]??images[0];
 function swipeEnd(x:number){if(touchStart===null)return;const delta=touchStart-x;if(Math.abs(delta)>45)setActive(current=>delta>0?(current+1)%images.length:(current+images.length-1)%images.length);setTouchStart(null);}
 return <section className="mt-6" aria-label={title+" photo gallery"}>
  <button type="button" onClick={()=>setExpanded(true)} className="block w-full overflow-hidden rounded-2xl border border-[#E7DCC4] bg-[#F5EBD0]" aria-label="Enlarge product photos">
   <div className="relative aspect-[4/3] w-full"><img src={selected.url} alt={selected.alt_text||title} className="h-full w-full object-contain"/><span className="absolute bottom-3 right-3 rounded-full bg-[#30211D]/85 px-3 py-1.5 text-xs font-bold text-white">Tap to enlarge</span></div>
  </button>
  {images.length>1&&<div className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-6">{images.map((photo,index)=><button key={photo.id} type="button" onClick={()=>setActive(index)} aria-label={"View photo "+(index+1)+" of "+images.length} aria-pressed={active===index} className={"w-20 shrink-0 snap-start overflow-hidden rounded-xl border-2 sm:w-auto "+(active===index?"border-[#7F011F]":"border-transparent")}><img src={photo.url} alt={photo.alt_text||title+" photo "+(index+1)} className="aspect-square w-full object-cover"/></button>)}</div>}
  <p className="mt-2 text-xs text-[#75645B]">{active+1} of {images.length} photos · tap the main photo to enlarge</p>
  {expanded&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-8" onTouchStart={e=>setTouchStart(e.touches[0]?.clientX??null)} onTouchEnd={e=>swipeEnd(e.changedTouches[0]?.clientX??0)}><button type="button" onClick={()=>setExpanded(false)} aria-label="Close image viewer" className="absolute right-4 top-4 z-10 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#30211D]">Close ×</button><button type="button" onClick={()=>setActive((active+images.length-1)%images.length)} aria-label="Previous photo" className="absolute left-2 z-10 rounded-full bg-white/90 px-3 py-3 text-xl font-bold text-[#30211D] sm:left-6">‹</button><img src={selected.url} alt={selected.alt_text||title} className="max-h-[88vh] max-w-[88vw] rounded-xl object-contain"/><button type="button" onClick={()=>setActive((active+1)%images.length)} aria-label="Next photo" className="absolute right-2 z-10 rounded-full bg-white/90 px-3 py-3 text-xl font-bold text-[#30211D] sm:right-6">›</button><span className="absolute bottom-4 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-[#30211D]">{active+1} / {images.length} · swipe to navigate</span></div>}
 </section>;
}
