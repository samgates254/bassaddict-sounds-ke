"use client";
import { quoteSpecs } from "@/lib/quote-specs";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, AudioLines, MessageCircle, Plus } from "lucide-react";
import type { ProductListItem } from "@/lib/api/types";
import { displayImage } from "@/lib/product-assets";
import { stockLabel } from "@/lib/format";
import { useCart } from "@/context/cart-context";
import { QuickView } from "@/components/quick-view";
import { FavoriteButton } from "@/components/favorite-button";
import { CompareButton } from "@/context/compare-context";
import { whatsappHref, productEnquiryMessage } from "@/lib/whatsapp";
import { CANONICAL_WHATSAPP_NUMBER } from "@/lib/brand";
import { findSpec } from "@/lib/specifications";

export function ProductCard({product, whatsappNumber = CANONICAL_WHATSAPP_NUMBER}: {product:ProductListItem;large?:boolean;whatsappNumber?:string}) {
  const {addItem}=useCart();
  const image=displayImage(product);
  const [imageFailed,setImageFailed]=useState(false);
  return <article className="premium-card">
    <Link href={`/products/${product.slug}`} className="premium-card-image" aria-label={`View ${product.name}`}>
      {image && !imageFailed ? <img onError={()=>setImageFailed(true)} src={image.image_url} alt={image.alt_text || product.name} loading="lazy" decoding="async"/> : <AudioLines size={48}/>}
      <span className="card-category">{product.category.name}</span>
    </Link>
    <div className="premium-card-body">
      <p className="audio-kicker">{product.brand || product.category.name}</p>
      <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
      <p className="card-model">{product.model_number || "Model not specified"}</p>
      <div className="card-meta"><span>{stockLabel(product.stock_status)}</span><span>{findSpec(product.specifications,"rms") === "Unknown" ? "RMS unknown" : "RMS " + findSpec(product.specifications,"rms")}</span><span>Impedance {findSpec(product.specifications,"impedance")}</span></div>
      {product.warranty_summary&&<p className="card-model">Warranty information available</p>}
      <div className="card-actions">
        <button type="button" className="audio-primary" onClick={()=>addItem({slug:product.slug,name:product.name,brand:product.brand,price:product.public_price,image_url:image?.image_url || null,model_number:product.model_number,specs:quoteSpecs(product.specifications)})}><Plus size={16}/> Add to system</button>
        <CompareButton product={product}/>
        <FavoriteButton slug={product.slug}/>
      </div>
      <div className="card-links"><QuickView product={product} whatsappNumber={whatsappNumber}/><Link href={`/products/${product.slug}`}>Details <ArrowUpRight size={15}/></Link><a href={whatsappHref(whatsappNumber,productEnquiryMessage(product.name))} target="_blank" rel="noopener noreferrer"><MessageCircle size={15}/> Enquire</a></div>
    </div>
  </article>;
}
