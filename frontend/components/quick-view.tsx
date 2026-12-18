"use client";
import { quoteSpecs } from "@/lib/quote-specs";
import { useRef } from "react";
import Link from "next/link";
import type { ProductListItem } from "@/lib/api/types";
import { findSpec } from "@/lib/specifications";
import { useCart } from "@/context/cart-context";
import { stockLabel } from "@/lib/format";
export function QuickView({product:p}:{product:ProductListItem}){
 const dialog=useRef<HTMLDialogElement>(null);
 const {addItem}=useCart();
 return <><button className="text-action" onClick={()=>dialog.current?.showModal()}>Quick view</button>
 <dialog ref={dialog} className="gallery-dialog quick-view" aria-label={p.name}>
 {p.primary_image&&<img src={p.primary_image.image_url} alt={p.name}/>}
 <p className="audio-kicker">{p.brand}</p><h2>{p.name}</h2>
 <p>{p.model_number||"Model unknown"} · {stockLabel(p.stock_status)}</p>
 <p>RMS {findSpec(p.specifications,"rms")} · Impedance {findSpec(p.specifications,"impedance")}</p>
 <div className="audio-actions"><Link className="audio-outline" href={`/products/${p.slug}`}>Details</Link>
 <button className="audio-primary" onClick={()=>{addItem({slug:p.slug,name:p.name,brand:p.brand,price:p.public_price,image_url:p.primary_image?.image_url||null,model_number:p.model_number,specs:quoteSpecs(p.specifications)});dialog.current?.close();}}>Add to system</button>
 <button className="audio-outline" onClick={()=>dialog.current?.close()}>Close</button></div></dialog></>;
}
