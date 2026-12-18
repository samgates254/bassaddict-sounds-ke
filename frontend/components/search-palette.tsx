"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
type Results={products:{slug:string;name:string;brand:string}[];categories:{slug:string;name:string}[]};
export function SearchPalette({close}:{close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [query,setQuery]=useState("");
 const [results,setResults]=useState<Results>({products:[],categories:[]});
 const [recent,setRecent]=useState<string[]>([]);
 useEffect(()=>{dialog.current?.showModal();try{setRecent(JSON.parse(localStorage.getItem("bassaddict_recent_search")||"[]"));}catch{}},[]);
 useEffect(()=>{
  const controller=new AbortController();
  const timer=setTimeout(()=>{if(query.trim().length<2){setResults({products:[],categories:[]});return;}
   fetch("/api/search?q="+encodeURIComponent(query),{signal:controller.signal}).then(r=>r.json()).then(setResults).catch(()=>{});
  },250);
  return()=>{clearTimeout(timer);controller.abort();};
 },[query]);
 function remember(){if(!query.trim())return;try{localStorage.setItem("bassaddict_recent_search",JSON.stringify([query.trim(),...recent.filter(x=>x!==query.trim())].slice(0,5)));}catch{}}
 return <dialog ref={dialog} className="gallery-dialog search-palette" onClose={close} aria-label="Search equipment">
 <button className="dialog-close" aria-label="Close search" onClick={()=>dialog.current?.close()}><X/></button>
 <form action="/products" onSubmit={remember} className="audio-actions"><Search/><input autoFocus name="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search equipment, brands or models" aria-label="Search equipment"/><button className="audio-primary">Search</button></form>
 {query.length<2&&recent.map(q=><button key={q} className="text-action" onClick={()=>setQuery(q)}>{q}</button>)}
 {results.products.map(p=><Link className="search-result" key={p.slug} href={`/products/${p.slug}`} onClick={()=>{remember();close();}}>{p.name} · {p.brand}</Link>)}
 {results.categories.map(c=><Link className="search-result" key={c.slug} href={`/products?category=${c.slug}`} onClick={close}>{c.name} · Category</Link>)}
 <div className="audio-actions"><Link href="/tools" onClick={close}>Technical tools</Link><Link href="/fitment" onClick={close}>Fitment guide</Link></div>
 </dialog>;
}
