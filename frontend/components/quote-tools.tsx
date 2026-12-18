"use client";
import { useState } from "react";
import { useCart, type CartItem } from "@/context/cart-context";
import { cartEnquiryMessage, quoteContextMessage } from "@/lib/whatsapp";

export function QuoteTools(){
  const cart=useCart();
  const [status,setStatus]=useState("");
  function save(){try{localStorage.setItem("bassaddict_saved_quote",JSON.stringify({items:cart.items,notes:cart.notes,quote:cart.quote}));setStatus("Quote brief saved on this device.");}catch{setStatus("Unable to save on this device.");}}
  function restore(){try{const data=JSON.parse(localStorage.getItem("bassaddict_saved_quote")||"null");if(!data||!Array.isArray(data.items)||typeof data.notes!=="string")throw new Error();cart.replaceItems(data.items as CartItem[]);cart.setNotes(data.notes.slice(0,5000));
  cart.setQuote({vehicle:"",goal:"",budget:"",installation:"",...Object.fromEntries(Object.entries(data.quote||{}).filter(([k,v])=>["vehicle","goal","budget","installation"].includes(k)&&typeof v==="string").map(([k,v])=>[k,String(v).slice(0,1000)]))});setStatus("Saved quote brief restored.");}catch{setStatus("No valid saved quote brief found.");}}
  async function copy(){try{await navigator.clipboard.writeText([cartEnquiryMessage(cart.items),quoteContextMessage(cart.quote),cart.notes].filter(Boolean).join("\n\n"));setStatus("Quote brief copied.");}catch{setStatus("Copy unavailable. Use the WhatsApp preview or edit the notes.");}}
  return <div className="quote-tools"><div className="audio-actions"><button className="audio-outline" onClick={save}>Save brief</button><button className="audio-outline" onClick={restore}>Restore</button><button className="audio-outline" onClick={copy}>Copy</button></div><p className="audio-muted" role="status">{status}</p></div>;
}
