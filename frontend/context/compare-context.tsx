"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ProductListItem } from "@/lib/api/types";
import Link from "next/link";
import { X } from "lucide-react";

type CompareState = { products: ProductListItem[]; toggle: (p: ProductListItem) => void; clear: () => void };
const Context = createContext<CompareState | null>(null);
export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("bassaddict_compare") || "[]");
      if (Array.isArray(saved)) setProducts(saved.filter(p => p && typeof p.slug === "string" && typeof p.name === "string" && p.category).slice(0,3));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("bassaddict_compare", JSON.stringify(products)); } catch {} }, [products, ready]);
  function toggle(p: ProductListItem) {
    if (products.some(x => x.slug === p.slug)) setProducts(old => old.filter(x => x.slug !== p.slug));
    else if (products.length < 3) { setProducts(old => [...old, p]); setNotice(""); }
    else { setNotice("Compare up to three products."); setTimeout(()=>setNotice(""),3000); }
  }
  return <Context.Provider value={{products,toggle,clear:()=>setProducts([])}}>{children}
    {products.length > 0 && <aside className="compare-tray" aria-label="Comparison tray">
      <span>{notice || `Compare · ${products.length}/3`}</span>
      <Link href="/compare">View comparison</Link>
      <button type="button" onClick={()=>setProducts([])} aria-label="Clear comparison"><X size={17}/></button>
    </aside>}
  </Context.Provider>;
}
export function useCompare() { const ctx = useContext(Context); if (!ctx) throw new Error("CompareProvider required"); return ctx; }
export function CompareButton({ product }: { product: ProductListItem }) {
  const { products, toggle } = useCompare();
  const active = products.some(p=>p.slug===product.slug);
  return <button type="button" className="audio-outline" aria-pressed={active} onClick={()=>toggle(product)}>{active ? "Compared" : "Compare"}</button>;
}
