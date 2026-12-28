"use client";
import { useState } from "react";

type Photo={id:string;url:string;alt_text:string;is_cover:boolean};
export default function ListingImageGallery({images,title}:{images:Photo[];title:string}){
 const [active,setActive]=useState(0);
 if(!images.length)return null;
 const selected=images[active]??images[0];
 return <section className="mt-6" aria-label={title+" photo gallery"}>
  <div className="overflow-hidden rounded-2xl border border-[#E7DCC4] bg-[#F5EBD0]">
   <div className="relative aspect-[4/3] w-full">
    <img src={selected.url} alt={selected.alt_text||title} className="h-full w-full object-contain"/>
   </div>
  </div>
  {images.length>1&&<div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">{images.map((photo,index)=><button key={photo.id} type="button" onClick={()=>setActive(index)} aria-label={"View photo "+(index+1)+" of "+images.length} aria-pressed={active===index} className={"overflow-hidden rounded-xl border-2 "+(active===index?"border-[#7F011F]":"border-transparent")}><img src={photo.url} alt={photo.alt_text||title+" photo "+(index+1)} className="aspect-square w-full object-cover"/></button>)}</div>}
  <p className="mt-2 text-xs text-[#75645B]">{active+1} of {images.length} photos</p>
 </section>;
}
