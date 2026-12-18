"use client";
import { normalizeComparison } from "@/lib/comparison";
import { quoteSpecs } from "@/lib/quote-specs";
import { saveComparisonAction } from "@/lib/comparisons/actions";
import type { SavedComparison } from "@/lib/api/comparisons";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useCompare } from "@/context/compare-context";
import { useCart } from "@/context/cart-context";
import { comparisonRows } from "@/lib/comparison-rows";
import { whatsappHref, cartEnquiryMessage } from "@/lib/whatsapp";

export function CompareView({whatsappNumber,signedIn=false,accountComparisons=[],restoredComparison,restoreFailed=false}:{
  whatsappNumber:string;signedIn?:boolean;accountComparisons?:SavedComparison[];restoredComparison?:SavedComparison;restoreFailed?:boolean;
}) {
  const {products,ready,toggle,clear,replaceAll,startReplace}=useCompare();
  const [notice,setNotice]=useState("");
  const [differencesOnly,setDifferencesOnly]=useState(false);
  const [history,setHistory]=useState<typeof products[]>([]);
  const [accountHistory,setAccountHistory]=useState(accountComparisons);
  const [name,setName]=useState("My equipment comparison");
  const [saving,setSaving]=useState(false);
  const restored=useRef(false);
  useEffect(()=>{
    if(!ready||restored.current)return;
    restored.current=true;
    if(restoredComparison){
      replaceAll(restoredComparison.products);
      setName(restoredComparison.name);
      setNotice(restoredComparison.products.length<restoredComparison.slugs.length
        ?"Some saved equipment is no longer listed.":"Comparison restored.");
    }else if(restoreFailed)setNotice("This saved comparison could not be opened.");
  },[ready,restoredComparison,restoreFailed,replaceAll]);
  useEffect(()=>{try{
    const saved=JSON.parse(localStorage.getItem("bassaddict_comparison_history")||"[]");
    if(Array.isArray(saved))setHistory(saved.filter(Array.isArray).map(normalizeComparison).filter(h=>h.length>0).slice(0,5));
  }catch{}},[]);
  async function save(){
    if(signedIn){
      setSaving(true);
      const result=await saveComparisonAction(name,products.map(p=>p.slug));
      setSaving(false);
      if(result.ok&&result.record){setAccountHistory(old=>[result.record!,...old]);setNotice("Comparison saved to your account.");}
      else setNotice(result.error||"Unable to save comparison.");
      return;
    }
    try{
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
      {signedIn&&<label className="audio-label">Comparison name<input value={name} maxLength={100} onChange={e=>setName(e.target.value)}/></label>}
      <div className="audio-actions"><button className="audio-outline" onClick={clear}>Clear comparison</button><button className="audio-outline" disabled={saving||signedIn&&!name.trim()} onClick={save}>{saving?"Saving…":"Save comparison"}</button><a className="audio-primary" target="_blank" rel="noopener noreferrer" href={whatsappHref(whatsappNumber,cartEnquiryMessage(products.map(p=>({...p,quantity:1,specs:quoteSpecs(p.specifications)}))))}>Request quotation</a></div>
      {!signedIn&&<p className="audio-muted">Guest comparisons save on this device. <Link href="/login?next=/compare">Sign in to save to your account</Link>.</p>}
    </> : <div className="audio-panel"><p>No products selected yet.</p><Link className="audio-primary" href="/products">Browse equipment</Link><button className="audio-outline" onClick={()=>restore()}>Restore saved comparison</button></div>}
  {signedIn&&accountHistory.length>0&&<section className="audio-panel"><h2>Account comparisons</h2>
    {accountHistory.map(record=><div className="audio-actions" key={record.id}><span>{record.name}</span>
      <button className="audio-outline" disabled={!record.products.length} onClick={()=>restore(record.products)}>Restore</button>
    </div>)}
    <Link className="text-action" href="/account/comparisons">Manage saved comparisons</Link>
  </section>}
  {!signedIn&&history.length>0&&<section className="audio-panel"><h2>Saved comparisons</h2>
    {history.map((items,i)=><div className="audio-actions" key={i}><span>{items.map(p=>p.name).join(" · ")}</span>
      <button className="audio-outline" onClick={()=>restore(items)}>Restore</button></div>)}
  </section>}
  <p role="status">{notice}</p></>;
}
