"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import type { SavedQuoteBrief } from "@/lib/api/quote-briefs";
import type { ProductListItem } from "@/lib/api/types";
import { changeQuoteBrief } from "@/lib/quote-brief-actions";
import { quoteSpecs } from "@/lib/quote-specs";
import { hasQuoteBrief } from "@/lib/whatsapp";

export function QuoteBriefList({ records, products, catalogAvailable }: {
  records: SavedQuoteBrief[]; products: ProductListItem[]; catalogAvailable: boolean;
}) {
  const cart=useCart();
  const router=useRouter();
  const [entries,setEntries]=useState(records);
  const [editing,setEditing]=useState<number|null>(null);
  const [name,setName]=useState("");
  const [deleting,setDeleting]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const bySlug=new Map(products.map(p=>[p.slug,p]));
  function restore(record:SavedQuoteBrief){
    if(hasQuoteBrief(cart.items,cart.quote,cart.notes)&&!window.confirm("Replace the current quote brief on this device?"))return;
    const items=record.items.flatMap(i=>{
      const p=bySlug.get(i.slug);
      return p?[{slug:p.slug,name:p.name,brand:p.brand,model_number:p.model_number,price:p.public_price,
        image_url:p.primary_image?.image_url||null,specs:quoteSpecs(p.specifications),quantity:i.quantity}]:[];
    });
    cart.markPrivateDraft(record.id);cart.replaceItems(items);cart.setQuote(record.context);cart.setNotes(record.notes);
    router.push(`/cart?brief=${record.id}`);
  }
  async function change(id:number, nextName?:string){
    setBusy(true);setMessage("");
    try{
      if(!await changeQuoteBrief(id,nextName)){setMessage("The brief could not be updated.");return;}
      if(nextName===undefined){setEntries(old=>old.filter(r=>r.id!==id));setDeleting(null);setMessage("Brief deleted.");}
      else {setEntries(old=>old.map(r=>r.id===id?{...r,name:nextName}:r));setEditing(null);setMessage("Brief renamed.");}
    }catch{setMessage("The brief could not be updated.");}
    finally{setBusy(false);}
  }
  return <>
    {message&&<p role="status">{message}</p>}
    {!catalogAvailable&&<p role="alert">The current catalog is unavailable. Try again before restoring equipment.</p>}
    <div className="gallery-cards">{entries.map(record=>{
      const missing=record.items.filter(i=>!bySlug.has(i.slug)).length;
      return <article className="audio-panel" key={record.id}>
        <p className="audio-kicker">Private quote brief</p><h2>{record.name}</h2>
        <p className="audio-muted">{record.items.length} equipment lines · {record.context.vehicle||"Vehicle to confirm"}</p>
        {catalogAvailable&&missing>0&&<p>Some products are no longer in the catalog and will be omitted on restore.</p>}
        {editing===record.id?<form onSubmit={e=>{e.preventDefault();void change(record.id,name.trim());}}>
          <label className="audio-label">Brief name<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
          <div className="audio-actions"><button className="audio-outline" disabled={busy||!name.trim()}>Save name</button>
          <button type="button" className="audio-outline" onClick={()=>setEditing(null)}>Cancel</button></div>
        </form>:<div className="audio-actions">
          <button className="audio-primary" disabled={!catalogAvailable} onClick={()=>restore(record)}>Restore brief</button>
          <button className="audio-outline" onClick={()=>{setName(record.name);setEditing(record.id);}}>Rename</button>
          {deleting===record.id?<><button className="audio-outline" disabled={busy} onClick={()=>void change(record.id)}>Confirm deletion</button>
            <button className="audio-outline" onClick={()=>setDeleting(null)}>Cancel</button></>:
            <button className="audio-outline" onClick={()=>setDeleting(record.id)}>Delete brief</button>}
        </div>}
      </article>;
    })}</div>
  </>;
}
