"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, AudioLines } from "lucide-react";
import type { ProductListItem } from "@/lib/api/types";

const logos:Record<string,string>={
 pioneer:"pioneer-white.svg",kenwood:"kenwood-white.svg",sony:"sony.png",jbl:"jbl.png",
 alpine:"alpine.png",rockfordfosgate:"rockford-fosgate.png",kicker:"kicker.png",
 focal:"focal.png",nakamichi:"nakamichi.png",audiobank:"audiobank.png",boschmann:"boschmann.png",
 nrdaudio:"nrd-audio.png",jlaudio:"jl-audio.png",hertz:"hertz.png",infinity:"infinity.png",
 jvc:"jvc.png","skaraudio":"skar-audio.png",stv:"stv.png",procar:"procar.png"
};
function logoFor(brand:string){
  const key=brand.toLowerCase().replace(/[^a-z0-9]/g,"");
  const file=Object.prototype.hasOwnProperty.call(logos,key)?logos[key]:null;
  return file?"/images/brands/"+file:null;
}

export function BrandShowcase({products}:{products:ProductListItem[]}){
 const [expanded,setExpanded]=useState(false);
 const grouped=new Map<string,ProductListItem[]>();
 for(const p of products){
  const brand=p.brand?.trim();if(!brand)continue;
  grouped.set(brand,[...(grouped.get(brand)||[]),p]);
 }
 const brands=[...grouped.entries()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
 if(!brands.length)return <p className="audio-muted">Brand information is currently unavailable.</p>;
 return <>
  <div className="brand-showcase">{(expanded?brands:brands.slice(0,8)).map(([brand,items])=>{
   const logo=logoFor(brand);const photo=items.find(p=>p.primary_image)?.primary_image;
   return <Link key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="brand-showcase-card">
    <div className="brand-showcase-visual">
     {photo?<img className="brand-product-image" src={photo.image_url} alt="" loading="lazy"/>:<AudioLines size={32} aria-hidden="true"/>}
    </div>
    <div className="brand-showcase-info">
     {logo?<img className="brand-logo-image" src={logo} alt=""/>:<strong>{brand}</strong>}
     <span>{brand} · {items.length} catalog {items.length===1?"item":"items"}</span>
    </div><ArrowRight size={17} className="brand-showcase-arrow" aria-hidden="true"/>
   </Link>;
  })}</div>
  {brands.length>8&&<button className="audio-outline brand-showcase-more" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>{expanded?"Show fewer brands":"Show all brands"}</button>}
 </>;
}
