"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import type { ShopPhoto } from "@/lib/gallery";

const frames:Record<ShopPhoto["frame"],string>={
  hero:"md:col-span-8 md:row-span-6",tall:"md:col-span-4 md:row-span-6",
  wide:"min-h-64 md:col-span-8 md:row-span-4",mid:"md:col-span-6 md:row-span-4",sm:"md:col-span-4 md:row-span-4"
};

export function ShopPhotoGallery({photos}:{photos:ShopPhoto[]}) {
  const [index,setIndex]=useState(0);
  const [zoom,setZoom]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement|null>(null);
  const touch=useRef<number|null>(null);
  const photo=photos[index];
  function move(delta:number){setIndex(i=>(i+delta+photos.length)%photos.length);setZoom(false);}
  if(!photo)return null;
  return <>
    <ul className="shop-photo-grid">{photos.map((p,i)=><li key={p.src} className={frames[p.frame]}>
      <button type="button" className="shop-photo-card" aria-label={`Open photo ${i+1}: ${p.alt}`}
        onClick={e=>{trigger.current=e.currentTarget;setIndex(i);setZoom(false);dialog.current?.showModal();}}>
        <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="shop-photo-image"/>
        <span className="shop-photo-caption">{p.caption}</span><span className="shop-photo-expand"><Expand size={18}/></span>
      </button>
    </li>)}</ul>
    <dialog ref={dialog} className="gallery-dialog product-dialog" aria-labelledby="shop-photo-title"
      onClose={()=>{setZoom(false);trigger.current?.focus();}}
      onKeyDown={e=>{if(e.key==="ArrowRight"){e.preventDefault();move(1);}if(e.key==="ArrowLeft"){e.preventDefault();move(-1);}}}>
      <button className="dialog-close" aria-label="Close photo viewer" onClick={()=>dialog.current?.close()}><X/></button>
      <h2 id="shop-photo-title">Equipment photographs</h2>
      <div className={`zoom-stage ${zoom?"is-zoomed":""}`}
        onTouchStart={e=>{touch.current=e.touches[0].clientX;}}
        onTouchEnd={e=>{if(touch.current!==null&&!zoom){const delta=e.changedTouches[0].clientX-touch.current;if(Math.abs(delta)>45)move(delta<0?1:-1);}touch.current=null;}}>
        <img src={photo.src} alt={photo.alt}/>
      </div>
      <p aria-live="polite">{photo.caption}</p>
      <div className="audio-actions">
        <button className="audio-outline" onClick={()=>setZoom(z=>!z)}>{zoom?<ZoomOut size={17}/>:<ZoomIn size={17}/>} {zoom?"Zoom out":"Zoom in"}</button>
        <button className="audio-outline" onClick={()=>move(-1)} aria-label="Previous photo"><ChevronLeft/></button>
        <span>{index+1} / {photos.length}</span>
        <button className="audio-outline" onClick={()=>move(1)} aria-label="Next photo"><ChevronRight/></button>
      </div>
    </dialog>
  </>;
}
