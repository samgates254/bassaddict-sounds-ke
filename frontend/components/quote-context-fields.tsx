"use client";
import { useCart, type QuoteContext } from "@/context/cart-context";
export function QuoteContextFields(){
 const {quote,setQuote}=useCart();
 const fields:[keyof QuoteContext,string][]=[["vehicle","Vehicle"],["goal","Sound goal"],["budget","Budget (KSh)"],["installation","Installation preferences"]];
 return <div className="audio-fields">{fields.map(([key,label])=><label key={key}>{label}
 <input maxLength={1000} value={quote[key]} onChange={e=>setQuote({...quote,[key]:e.target.value})}/></label>)}</div>;
}
