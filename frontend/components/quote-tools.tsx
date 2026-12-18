"use client";
import { useEffect, useState } from "react";
import { useCart, type CartItem } from "@/context/cart-context";
import { quoteBriefMessage } from "@/lib/whatsapp";
import { hasQuoteBrief } from "@/lib/whatsapp";
import { getQuoteBriefForEdit, saveQuoteBrief } from "@/lib/quote-brief-actions";
import { quoteSpecs } from "@/lib/quote-specs";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function QuoteTools({editExisting=false}:{editExisting?:boolean}){
  const cart=useCart();
  const router=useRouter();
  const [status,setStatus]=useState("");
  const [name,setName]=useState("My quote brief");
  const [saving,setSaving]=useState(false);
  const [signIn,setSignIn]=useState(false);
  const [editingId,setEditingId]=useState<number|null>(null);
  useEffect(()=>{
    if(editingId!==null&&cart.privateDraftId!==editingId){
      setEditingId(null);setName("My quote brief");router.replace("/cart");
    }
  },[editingId,cart.privateDraftId,router]);
  useEffect(()=>{
    if(!editExisting||!cart.ready)return;
    const raw=new URLSearchParams(window.location.search).get("brief");
    if(!raw||!/^\d+$/.test(raw))return;
    let active=true;
    const id=Number(raw);
    void getQuoteBriefForEdit(id).then(value=>{
      if(!active)return;
      if(value){
        if(cart.privateDraftId!==id){
          if(hasQuoteBrief(cart.items,cart.quote,cart.notes)&&!window.confirm("Replace the current quote brief on this device?")){
            setStatus("Current brief kept.");return;
          }
          const bySlug=new Map(value.products.map(p=>[p.slug,p]));
          const items=value.record.items.flatMap(i=>{
            const p=bySlug.get(i.slug);
            return p?[{slug:p.slug,name:p.name,brand:p.brand,model_number:p.model_number,price:p.public_price,
              image_url:p.primary_image?.image_url||null,specs:quoteSpecs(p.specifications),quantity:i.quantity}]:[];
          });
          cart.markPrivateDraft(id);cart.replaceItems(items);cart.setQuote(value.record.context);cart.setNotes(value.record.notes);
          if(items.length!==value.record.items.length)setStatus("Some products are no longer in the catalog and were omitted.");
        }
        setName(value.record.name);setEditingId(id);
      }
      else setStatus("This saved brief could not be opened for editing.");
    });
    return()=>{active=false;};
    // Restore once after the local cart has initialized.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[editExisting,cart.ready]);
  async function saveAccount(update=false){
    setSaving(true);setSignIn(false);setStatus("");
    try{
      const result=await saveQuoteBrief({name:name.trim(),items:cart.items.map(({slug,quantity})=>({slug,quantity})),context:cart.quote,notes:cart.notes},update&&editingId?editingId:undefined);
      setSignIn(!!result.signIn);
      setStatus(result.ok?(update?"Saved quote brief updated.":"Quote brief saved to your account."):result.error||"Unable to save this brief.");
    }catch{setStatus("Unable to save this brief.");}
    finally{setSaving(false);}
  }
  function save(){try{localStorage.setItem("bassaddict_saved_quote",JSON.stringify({items:cart.items,notes:cart.notes,quote:cart.quote}));setStatus("Quote brief saved on this device.");}catch{setStatus("Unable to save on this device.");}}
  function restore(){try{const data=JSON.parse(localStorage.getItem("bassaddict_saved_quote")||"null");if(!data||!Array.isArray(data.items)||typeof data.notes!=="string")throw new Error();cart.replaceItems(data.items as CartItem[]);cart.setNotes(data.notes.slice(0,5000));
  cart.setQuote({vehicle:"",goal:"",budget:"",installation:"",...Object.fromEntries(Object.entries(data.quote||{}).filter(([k,v])=>["vehicle","goal","budget","installation"].includes(k)&&typeof v==="string").map(([k,v])=>[k,String(v).slice(0,1000)]))});setStatus("Saved quote brief restored.");}catch{setStatus("No valid saved quote brief found.");}}
  async function copy(){try{await navigator.clipboard.writeText(quoteBriefMessage(cart.items, cart.quote, cart.notes, window.location.origin));setStatus("Quote brief copied.");}catch{setStatus("Copy unavailable. Use the WhatsApp preview or edit the notes.");}}
  return <div className="quote-tools">
    <div className="audio-actions"><button className="audio-outline" disabled={cart.privateDraft} onClick={save}>Save brief on this device</button><button className="audio-outline" onClick={restore}>Restore</button><button className="audio-outline" onClick={copy}>Copy</button></div>
    {cart.privateDraft&&<p className="audio-muted">Private account brief. Changes stay in this session until you update the saved brief.</p>}
    <div className="audio-actions"><label className="audio-label">Account brief name<input maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
      <button className="audio-outline" disabled={saving||!name.trim()||!hasQuoteBrief(cart.items,cart.quote,cart.notes)} onClick={()=>void saveAccount(!!editingId)}>{saving?"Saving…":editingId?"Update saved brief":"Save to account"}</button>
      {editingId&&<button className="audio-outline" disabled={saving||!name.trim()} onClick={()=>void saveAccount()}>Save as new brief</button>}
      {editingId&&<button className="audio-outline" onClick={()=>{setEditingId(null);setName("My quote brief");router.replace("/cart");}}>Stop editing saved brief</button>}
      <Link className="text-action" href="/account/quotes">Saved account briefs</Link></div>
    <p className="audio-muted" role="status">{status} {signIn&&<Link className="text-action" href="/login?next=%2Fcart">Sign in</Link>}</p>
  </div>;
}
