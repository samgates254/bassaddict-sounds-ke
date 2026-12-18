"use client";
import { useRef } from "react";
import Link from "next/link";
import { Expand, ChevronRight, X } from "lucide-react";
import type { ProductListItem } from "@/lib/api/types";
import { findSpec } from "@/lib/specifications";
import { stockLabel } from "@/lib/format";

export function FeaturedPreview({product,next,hasNext}:{product:ProductListItem;next:()=>void;hasNext:boolean}){
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 return <div className="hero-preview">
   <button ref={trigger} type="button" className="hero-preview-open" onClick={()=>dialog.current?.showModal()} aria-label={`Preview ${product.name}`}>
     {product.primary_image&&<img src={product.primary_image.image_url} alt=""/>}
     <span><small>Featured equipment</small><strong>{product.name}</strong></span><Expand size={16}/>
   </button>
   {hasNext&&<button type="button" aria-label="Next featured product" onClick={next}><ChevronRight size={18}/></button>}
   <dialog ref={dialog} className="gallery-dialog featured-dialog" aria-label="Featured equipment preview" onClose={()=>trigger.current?.focus()}>
     <button className="dialog-close" aria-label="Close equipment preview" onClick={()=>dialog.current?.close()}><X/></button>
     {product.primary_image&&<img src={product.primary_image.image_url} alt={product.name}/>}
     <p className="audio-kicker">{product.brand} · {product.category.name}</p><h2>{product.name}</h2>
     <p>{product.model_number||"Model not specified"} · {stockLabel(product.stock_status)}</p>
     <p>RMS {findSpec(product.specifications,"rms")} · Impedance {findSpec(product.specifications,"impedance")}</p>
     <div className="audio-actions"><Link className="audio-primary" href={"/products/"+product.slug} onClick={()=>dialog.current?.close()}>View details</Link>
     {hasNext&&<button className="audio-outline" onClick={next}>Next product</button>}</div>
   </dialog>
 </div>;
}
