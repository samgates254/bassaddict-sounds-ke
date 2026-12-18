"use client";

import { normalizeComparison } from "@/lib/comparison";
import { createContext, useContext, useEffect, useState } from "react";
import type { ProductListItem } from "@/lib/api/types";
import Link from "next/link";
import { X } from "lucide-react";

type CompareState = {
  products:ProductListItem[];ready:boolean;toggle:(p:ProductListItem)=>void;clear:()=>void;
  replaceAll:(items:ProductListItem[])=>void;replacing:string|null;
  startReplace:(slug:string|null)=>void;replaceProduct:(slug:string,product:ProductListItem)=>boolean;
};
const Context = createContext<CompareState | null>(null);
export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [replacing,setReplacing]=useState<string|null>(null);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("bassaddict_compare") || "[]");
      setProducts(normalizeComparison(saved));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("bassaddict_compare", JSON.stringify(products)); } catch {} }, [products, ready]);
  function replaceAll(items:ProductListItem[]){
    setProducts(normalizeComparison(items));
    setReplacing(null);
  }
  function replaceProduct(slug:string, product:ProductListItem) {
    if(!products.some(p=>p.slug===slug)||products.some(p=>p.slug===product.slug))return false;
    setProducts(old=>old.map(p=>p.slug===slug?product:p));
    setReplacing(null);setNotice("");return true;
  }
  function toggle(p: ProductListItem) {
    if(replacing){
      setProducts(old=>{
        if(old.some(x=>x.slug===p.slug))return old;
        return old.map(x=>x.slug===replacing?p:x);
      });
      setReplacing(null);setNotice("");return;
    }
    if (products.some(x => x.slug === p.slug)) setProducts(old => old.filter(x => x.slug !== p.slug));
    else if (products.length < 3) { setProducts(old => [...old, p]); setNotice(""); }
    else { setNotice("Compare up to three products."); setTimeout(()=>setNotice(""),3000); }
  }
  return <Context.Provider value={{products,ready,toggle,replaceAll,replacing,replaceProduct,startReplace:setReplacing,clear:()=>{setProducts([]);setReplacing(null);}}}>{children}
    {products.length > 0 && <aside className="compare-tray" aria-label="Comparison tray">
      <span>{replacing?"Choose a replacement":notice || `Compare · ${products.length}/3`}</span>
      {replacing&&<button type="button" onClick={()=>setReplacing(null)}>Cancel</button>}
      <Link href="/compare">View comparison</Link>
      <button type="button" onClick={()=>setProducts([])} aria-label="Clear comparison"><X size={17}/></button>
    </aside>}
  </Context.Provider>;
}
export function useCompare() { const ctx = useContext(Context); if (!ctx) throw new Error("CompareProvider required"); return ctx; }
export function CompareButton({ product }: { product: ProductListItem }) {
  const { products, toggle, replacing } = useCompare();
  const active = products.some(p=>p.slug===product.slug);
  return <button type="button" className="audio-outline" aria-pressed={active} onClick={()=>toggle(product)}>{replacing&&!active?"Replace in comparison":active ? "Compared" : "Compare"}</button>;
}
