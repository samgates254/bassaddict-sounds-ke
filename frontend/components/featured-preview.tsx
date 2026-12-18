"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { ProductListItem } from "@/lib/api/types";
import { findSpec } from "@/lib/specifications";
import { stockLabel } from "@/lib/format";
import { quoteSpecs } from "@/lib/quote-specs";
import { CompareButton } from "@/context/compare-context";
import { useCart } from "@/context/cart-context";

export function FeaturedPreview({product,index,total,previous,next}:{
  product:ProductListItem;index:number;total:number;previous:()=>void;next:()=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const {addItem,openCart}=useCart();
  const rms=findSpec(product.specifications,"rms");
  function quote(){
    addItem({slug:product.slug,name:product.name,brand:product.brand,price:product.public_price,
      image_url:product.primary_image?.image_url||null,model_number:product.model_number,specs:quoteSpecs(product.specifications)},1,false);
    dialog.current?.close();openCart();
  }
  return <section className="hero-preview" aria-label="Featured equipment showcase">
    <button ref={trigger} type="button" className="hero-preview-open" onClick={()=>dialog.current?.showModal()} aria-label={`Preview ${product.name}`}>
      {product.primary_image&&<img src={product.primary_image.image_url} alt=""/>}
      <span aria-live="polite"><small>Featured equipment</small><strong>{product.name}</strong>
        <em>{product.brand} · {product.category.name}</em></span><Expand className="preview-expand" size={17}/>
    </button>
    {total>1&&<div className="hero-preview-controls">
      <button type="button" aria-label="Previous featured product" onClick={previous}><ChevronLeft size={17}/></button>
      <span aria-label={`Product ${index+1} of ${total}`}>{String(index+1).padStart(2,"0")} / {String(total).padStart(2,"0")}</span>
      <button type="button" aria-label="Next featured product" onClick={next}><ChevronRight size={17}/></button>
    </div>}
    <dialog ref={dialog} className="gallery-dialog featured-dialog" aria-label="Featured equipment preview" onClose={()=>trigger.current?.focus()}>
      <button className="dialog-close" aria-label="Close equipment preview" onClick={()=>dialog.current?.close()}><X/></button>
      {product.primary_image&&<img src={product.primary_image.image_url} alt={product.name}/>}
      <p className="audio-kicker">{product.brand} · {product.category.name}</p><h2>{product.name}</h2>
      <p>{product.model_number||"Model not specified"} · {stockLabel(product.stock_status)}</p>
      <p>RMS: {rms} · Impedance: {findSpec(product.specifications,"impedance")}</p>
      <div className="audio-actions">
        <Link className="audio-primary" href={"/products/"+product.slug} onClick={()=>dialog.current?.close()}>View details <ArrowRight size={16}/></Link>
        <CompareButton product={product}/>
        <button className="audio-outline" onClick={quote}>Add to quote</button>
        {total>1&&<button className="audio-outline" onClick={next}>Next product</button>}
      </div>
    </dialog>
  </section>;
}
