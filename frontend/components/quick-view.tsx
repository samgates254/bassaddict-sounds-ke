"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AudioLines, MessageCircle, X } from "lucide-react";
import { quoteSpecs } from "@/lib/quote-specs";
import type { ProductListItem } from "@/lib/api/types";
import { findSpec } from "@/lib/specifications";
import { displayImage } from "@/lib/product-assets";
import { stockLabel } from "@/lib/format";
import { useCart } from "@/context/cart-context";
import { CompareButton } from "@/context/compare-context";
import { FavoriteButton } from "@/components/favorite-button";
import { CANONICAL_WHATSAPP_NUMBER } from "@/lib/brand";
import { productEnquiryMessage, whatsappHref } from "@/lib/whatsapp";

export function QuickView({ product: p, whatsappNumber = CANONICAL_WHATSAPP_NUMBER }: {
  product: ProductListItem; whatsappNumber?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failedImage, setFailedImage] = useState(false);
  const { addItem } = useCart();
  const image = displayImage(p);
  const specs = (["rms", "impedance", "channels", "dimensions", "sensitivity", "frequency"] as const)
    .map(key => [key, findSpec(p.specifications, key)] as const)
    .filter(([, value]) => value !== "Unknown");

  function addToSystem() {
    dialog.current?.close();
    addItem({ slug: p.slug, name: p.name, brand: p.brand, price: p.public_price,
      image_url: image?.image_url || null, model_number: p.model_number, specs: quoteSpecs(p.specifications) });
  }

  return <>
    <button type="button" className="text-action" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Quick view</button>
    <dialog ref={dialog} className="gallery-dialog quick-view" aria-label={p.name}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="quick-view-content">
        <button type="button" className="quick-view-close" aria-label="Close quick view" onClick={() => dialog.current?.close()}><X size={20}/></button>
        <div className="quick-view-image">
          {image && !failedImage ? <img src={image.image_url} alt={image.alt_text || p.name} onError={() => setFailedImage(true)}/> :
            <AudioLines size={42} aria-label="No product photograph available"/>}
        </div>
        <p className="audio-kicker">{p.brand || p.category.name} · {p.category.name}</p>
        <h2>{p.name}</h2>
        <p className="audio-muted">{p.model_number || "Model not specified"} · {stockLabel(p.stock_status)}</p>
        {specs.length ? <dl className="quick-view-specs">{specs.map(([key, value]) =>
          <div key={key}><dt>{key === "rms" ? "RMS" : key === "frequency" ? "Frequency response" : key}</dt><dd>{value}</dd></div>)}</dl> :
          <p className="audio-muted">Technical specifications need workshop confirmation.</p>}
        <div className="audio-actions">
          <button type="button" className="audio-primary" onClick={addToSystem}>Add to system</button>
          <CompareButton product={p}/>
          <FavoriteButton slug={p.slug}/>
        </div>
        <div className="audio-actions">
          <Link className="audio-outline" href={`/products/${p.slug}`} onClick={() => dialog.current?.close()}>Full details</Link>
          <a className="audio-outline" href={whatsappHref(whatsappNumber, productEnquiryMessage(p.name))}
            target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/> Enquire on WhatsApp</a>
        </div>
      </div>
    </dialog>
  </>;
}
