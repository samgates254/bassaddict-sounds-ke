"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { ProductListItem } from "@/lib/api/types";
import { stockLabel } from "@/lib/format";

export function ComparisonReplacement({target,catalog,selected,fallback,onClose,onSelect}:{
  target:ProductListItem;catalog:ProductListItem[];selected:ProductListItem[];fallback:boolean;
  onClose:()=>void;onSelect:(p:ProductListItem)=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [query,setQuery]=useState("");
  const [sameCategory,setSameCategory]=useState(true);
  const excluded=new Set(selected.map(p=>p.slug));
  const matches=catalog.filter(p=>!excluded.has(p.slug)&&(!sameCategory||p.category.slug===target.category.slug)&&
    [p.name,p.brand,p.model_number,p.slug,p.category.name].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} className="gallery-dialog replacement-dialog" aria-labelledby="replacement-title" onClose={onClose}>
    <button className="dialog-close" aria-label="Close replacement picker" onClick={()=>dialog.current?.close()}><X size={18}/></button>
    <p className="audio-kicker">Comparison studio</p><h2 id="replacement-title">Replace {target.name}</h2>
    <label className="audio-label">Search replacement equipment
      <input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, brand or model"/>
    </label>
    <label className="comparison-toggle"><input type="checkbox" checked={sameCategory} onChange={e=>setSameCategory(e.target.checked)}/> Same category only</label>
    {fallback&&<p className="catalog-notice">Local catalog snapshot. Confirm availability with the workshop.</p>}
    <p className="audio-muted" role="status">{matches.length} matching {matches.length===1?"item":"items"}{matches.length>20?" · Refine your search to see more":""}</p>
    <div className="replacement-results">{matches.slice(0,20).map(p=><button type="button" key={p.slug} onClick={()=>onSelect(p)}>
      {p.primary_image?<img src={p.primary_image.image_url} alt="" loading="lazy"/>:<span className="image-placeholder">Audio</span>}
      <span><strong>{p.name}</strong><small>{p.brand} · {p.category.name} · {stockLabel(p.stock_status)}</small></span>
    </button>)}</div>
    {!matches.length&&<p>Try another search or turn off the category filter.</p>}
  </dialog>;
}
