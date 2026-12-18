"use client";
import { quoteSpecs } from "@/lib/quote-specs";

import Link from "next/link";
import { useState } from "react";
import { useCompare } from "@/context/compare-context";
import { useCart } from "@/context/cart-context";
import { specEntries, findSpec } from "@/lib/specifications";
import { stockLabel } from "@/lib/format";
import { whatsappHref, cartEnquiryMessage } from "@/lib/whatsapp";

export function CompareView({whatsappNumber}:{whatsappNumber:string}) {
  const {products,toggle,clear}=useCompare();
  const [notice,setNotice]=useState("");
  function save(){try{localStorage.setItem("bassaddict_comparison",JSON.stringify(products));setNotice("Comparison saved on this device.");}catch{setNotice("Unable to save comparison.");}}
  function restore(){try{const data=JSON.parse(localStorage.getItem("bassaddict_comparison")||"[]");if(!Array.isArray(data)||!data.length)throw new Error();clear();for(const p of data.slice(0,3))toggle(p);setNotice("Comparison restored.");}catch{setNotice("No saved comparison found.");}}
  const {addItem}=useCart();
  const otherKeys=[...new Set(products.flatMap(p=>specEntries(p.specifications).map(([key])=>key)))];
  const rows = [
    ["Brand", (p:typeof products[number])=>p.brand || "Unknown"],
    ["Model", (p:typeof products[number])=>p.model_number || "Unknown"],
    ["Category", (p:typeof products[number])=>p.category.name],
    ...(["rms","impedance","channels","dimensions","sensitivity","frequency"] as const).map((k,i)=>[["RMS power","Impedance","Channels","Dimensions","Sensitivity","Frequency response"][i],(p:typeof products[number])=>findSpec(p.specifications,k)] as const),
    ...otherKeys.map(key=>[key,(p:typeof products[number])=>specEntries(p.specifications).find(([k])=>k===key)?.[1]||"Unknown"] as const),
    ["Availability",(p:typeof products[number])=>stockLabel(p.stock_status)],
  ] as const;
  return <><p className="audio-kicker">Equipment workshop</p><h1 className="audio-title">Compare equipment</h1>
    {products.length ? <>
      <p className="audio-muted">Compare up to three catalog items. Unknown values need workshop confirmation.</p>
      <div className="compare-scroll"><table className="compare-table"><thead><tr><th>Equipment</th>{products.map(p=><th key={p.slug}>
        {p.primary_image && <img src={p.primary_image.image_url} alt="" loading="lazy"/>}
        <Link href={`/products/${p.slug}`}>{p.name}</Link>
        <div className="audio-actions"><button className="audio-outline" onClick={()=>toggle(p)}>Remove</button>
        <button className="audio-primary" onClick={()=>addItem({slug:p.slug,name:p.name,brand:p.brand,price:p.public_price,image_url:p.primary_image?.image_url || null,model_number:p.model_number,specs:quoteSpecs(p.specifications)})}>Add to system</button></div>
      </th>)}</tr></thead><tbody>{rows.map(([label,fn])=><tr key={label} className={new Set(products.map(fn)).size>1?"comparison-difference":undefined}><th>{label}</th>{products.map(p=><td key={p.slug}>{fn(p)}</td>)}</tr>)}</tbody></table></div>
      <div className="audio-actions"><button className="audio-outline" onClick={clear}>Clear comparison</button><button className="audio-outline" onClick={save}>Save comparison</button><a className="audio-primary" target="_blank" rel="noopener noreferrer" href={whatsappHref(whatsappNumber,cartEnquiryMessage(products.map(p=>({...p,quantity:1}))))}>Request quotation</a></div>
    </> : <div className="audio-panel"><p>No products selected yet.</p><Link className="audio-primary" href="/products">Browse equipment</Link><button className="audio-outline" onClick={restore}>Restore saved comparison</button></div>}
  <p role="status">{notice}</p></>;
}
