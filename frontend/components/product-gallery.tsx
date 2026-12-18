"use client";

import { useEffect, useRef, useState } from "react";
import { Expand, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import type { ProductImage } from "@/lib/api/types";

export function ProductGallery({images,name}:{images:ProductImage[];name:string}) {
  const [active,setActive]=useState(0);
  const [zoom,setZoom]=useState(false);
  const [loadedUrl,setLoadedUrl]=useState("");
  const [failedUrl,setFailedUrl]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const touch=useRef<number|null>(null);
  const image=images[active];
  const failed=!!image&&failedUrl===image.image_url;
  function move(delta:number){setActive(i=>(i+delta+images.length)%images.length);setZoom(false);}
  useEffect(()=>{setActive(0);},[images]);
  if(!image)return <EmptyState title="No photo"><p>The workshop has not added a photograph for this product.</p></EmptyState>;
  function onTouchEnd(e:React.TouchEvent){if(touch.current===null)return;const delta=e.changedTouches[0].clientX-touch.current;if(Math.abs(delta)>45&&images.length>1)move(delta<0?1:-1);touch.current=null;}
  return <div className="product-viewer" onKeyDown={e=>{if(e.key==="ArrowRight"&&images.length>1){e.preventDefault();move(1);}if(e.key==="ArrowLeft"&&images.length>1){e.preventDefault();move(-1);}}}>
    <button ref={trigger} type="button" className="product-viewer-main" aria-label={`Open full screen photo of ${name}`} onClick={()=>{if(!failed){setZoom(false);dialog.current?.showModal();}}} onTouchStart={e=>{touch.current=e.touches[0].clientX;}} onTouchEnd={onTouchEnd}>
      {failed?<span className="gallery-fallback">Image unavailable</span>:<>
      {loadedUrl!==image.image_url&&<span className="gallery-loading" aria-hidden="true"/>}
      <img key={image.image_url} src={image.image_url} alt={image.alt_text||name} decoding="async" onLoad={()=>setLoadedUrl(image.image_url)} onError={()=>setFailedUrl(image.image_url)}/>
      <span><Expand size={18}/> Expand</span></>}
    </button>
    <p className="audio-muted">{image.kind==="DIAGRAM"?"Verified wiring diagram · ":""}{image.alt_text||`Image ${active+1} of ${images.length}`}</p>
    {images.length>1&&<div className="product-thumbs" aria-label="Product photos">{images.map((p,i)=><button key={p.image_url+i} aria-label={`Show photo ${i+1}`} aria-pressed={i===active} onClick={()=>{setActive(i);setZoom(false);}}><img src={p.image_url} alt="" loading="lazy" onError={e=>{e.currentTarget.style.visibility="hidden";}}/></button>)}</div>}
    <dialog ref={dialog} className="gallery-dialog product-dialog" onClose={()=>{setZoom(false);trigger.current?.focus();}}>
      <button className="dialog-close" aria-label="Close photo viewer" onClick={()=>dialog.current?.close()}><X/></button>
      <div className={`zoom-stage ${zoom?"is-zoomed":""}`}><img src={image.image_url} alt={image.alt_text||name}/></div>
      <div className="audio-actions"><button className="audio-outline" onClick={()=>setZoom(z=>!z)}>{zoom?<ZoomOut size={17}/>:<ZoomIn size={17}/>} {zoom?"Zoom out":"Zoom in"}</button>
        {images.length>1&&<><button className="audio-outline" onClick={()=>move(-1)} aria-label="Previous photo"><ChevronLeft/></button><span>{active+1} / {images.length}</span><button className="audio-outline" onClick={()=>move(1)} aria-label="Next photo"><ChevronRight/></button></>}</div>
    </dialog>
  </div>;
}
