"use client";
import { normalizeComparison } from "@/lib/comparison";
import { quoteSpecs } from "@/lib/quote-specs";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCompare } from "@/context/compare-context";
import { useCart } from "@/context/cart-context";
import { comparisonRows } from "@/lib/comparison-rows";
import { whatsappHref, cartEnquiryMessage } from "@/lib/whatsapp";

export function CompareView({whatsappNumber}:{whatsappNumber:string}) {
  const {products,toggle,clear,replaceAll,startReplace}=useCompare();
  const [notice,setNotice]=useState("");
  const [differencesOnly,setDifferencesOnly]=useState(false);
  const [history,setHistory]=useState<typeof products[]>([]);
  useEffect(()=>{try{
    const saved=JSON.parse(localStorage.getItem("bassaddict_comparison_history")||"[]");
    if(Array.isArray(saved))setHistory(saved.filter(Array.isArray).map(normalizeComparison).filter(h=>h.length>0).slice(0,5));
  }catch{}},[]);
  function save(){try{
    const key=products.map(p=>p.slug).join("|");
    const next=[products,...history.filter(h=>h.map(p=>p.slug).join("|")!==key)].slice(0,5);
    localStorage.setItem("bassaddict_comparison_history",JSON.stringify(next));
    setHistory(next);setNotice("Comparison saved on this device.");
  }catch{setNotice("Unable to save comparison.");}}
  function restore(items?:typeof products){try{
    const data=items||history[0]||JSON.parse(localStorage.getItem("bassaddict_comparison")||"[]");
    if(!Array.isArray(data)||!data.length)throw new Error();
    replaceAll(data);setNotice("Comparison restored.");
  }catch{setNotice("No saved comparison found.");}}
  const {addItem}=useCart();
  const rows = comparisonRows(products);
  const visibleRows = differencesOnly ? rows.filter(row=>row.differs) : rows;
  return <><p className="audio-kicker">Equipment workshop</p><h1 className="audio-title">Compare equipment</h1>
    {products.length ? <>
      <p className="audio-muted">Compare up to three catalog items. Unknown values need workshop confirmation.</p>
      <label className="comparison-toggle"><input type="checkbox" checked={differencesOnly} onChange={e=>setDifferencesOnly(e.target.checked)}/> Show known differences only</label>
      {differencesOnly && !visibleRows.length && <p className="audio-muted" role="status">No differences between known values. Turn off the filter to see missing information.</p>}
      <div className="compare-scroll"><table className="compare-table"><thead><tr><th>Equipment</th>{products.map(p=><th key={p.slug}>
        {p.primary_image && <img src={p.primary_image.image_url} alt="" loading="lazy"/>}
        <Link href={`/products/${p.slug}`}>{p.name}</Link>
        <div className="audio-actions"><button className="audio-outline" onClick={()=>toggle(p)}>Remove</button>
        <Link className="audio-outline" href="/products" onClick={()=>startReplace(p.slug)}>Replace</Link>
        <button className="audio-primary" onClick={()=>addItem({slug:p.slug,name:p.name,brand:p.brand,price:p.public_price,image_url:p.primary_image?.image_url || null,model_number:p.model_number,specs:quoteSpecs(p.specifications)})}>Add to system</button></div>
      </th>)}</tr></thead><tbody>{visibleRows.map(row=><tr key={row.id} className={row.differs?"comparison-difference":undefined}><th scope="row">{row.label}</th>{products.map((p,i)=><td key={p.slug}>{row.values[i]}</td>)}</tr>)}</tbody></table></div>
      <div className="audio-actions"><button className="audio-outline" onClick={clear}>Clear comparison</button><button className="audio-outline" onClick={save}>Save comparison</button><a className="audio-primary" target="_blank" rel="noopener noreferrer" href={whatsappHref(whatsappNumber,cartEnquiryMessage(products.map(p=>({...p,quantity:1,specs:quoteSpecs(p.specifications)}))))}>Request quotation</a></div>
    </> : <div className="audio-panel"><p>No products selected yet.</p><Link className="audio-primary" href="/products">Browse equipment</Link><button className="audio-outline" onClick={()=>restore()}>Restore saved comparison</button></div>}
  {history.length>0&&<section className="audio-panel"><h2>Saved comparisons</h2>
    {history.map((items,i)=><div className="audio-actions" key={i}><span>{items.map(p=>p.name).join(" · ")}</span>
      <button className="audio-outline" onClick={()=>restore(items)}>Restore</button></div>)}
  </section>}
  <p role="status">{notice}</p></>;
}
