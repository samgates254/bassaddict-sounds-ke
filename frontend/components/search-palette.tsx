"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { DiscoveryResults } from "@/lib/discovery-search";
const emptyDiscovery:DiscoveryResults={equipment:[],brands:[],categories:[],tools:[],guides:[]};

const groups:[keyof DiscoveryResults,string][]=[
  ["equipment","Equipment"],["brands","Brands"],["categories","Categories"],["tools","Tools"],["guides","Audio guides"],
];
const shortcuts=[
  ["Technical tools","/tools"],["Fitment guide","/fitment"],["Audio guides","/learn"],["System builder","/build"],
];

export function SearchPalette({close}:{close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState("");
  const [results,setResults]=useState<DiscoveryResults>(emptyDiscovery);
  const [recent,setRecent]=useState<string[]>([]);
  const [state,setState]=useState<"idle"|"loading"|"ready"|"error"|"fallback">("idle");

  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    dialog.current?.showModal();
    input.current?.focus();
    try{
      const stored=JSON.parse(localStorage.getItem("bassaddict_recent_search")||"[]");
      if(Array.isArray(stored))setRecent(stored.filter((v):v is string=>typeof v==="string").slice(0,5));
    }catch{}
    return()=>{previous?.focus();};
  },[]);

  useEffect(()=>{
    const q=query.trim();
    if(q.length<2)return;
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      try{
        const response=await fetch("/api/search?q="+encodeURIComponent(q),{signal:controller.signal});
        if(!response.ok)throw new Error();
        const data=await response.json();
        if(controller.signal.aborted)return;
        setResults(data);setState(data.fallback?"fallback":"ready");
      }catch{if(!controller.signal.aborted)setState("error");}
    },250);
    return()=>{clearTimeout(timer);controller.abort();};
  },[query]);

  function change(value:string){
    setQuery(value);setResults(emptyDiscovery);setState(value.trim().length<2?"idle":"loading");
  }
  function remember(){
    const q=query.trim().slice(0,100);
    if(!q)return;
    const next=[q,...recent.filter(x=>x!==q)].slice(0,5);
    setRecent(next);
    try{localStorage.setItem("bassaddict_recent_search",JSON.stringify(next));}catch{}
  }
  function navigateResults(e:React.KeyboardEvent){
    if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;
    const links=Array.from(dialog.current?.querySelectorAll<HTMLElement>("[data-search-result]")||[]);
    if(!links.length)return;
    const index=links.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    if(e.key==="ArrowDown")links[(index+1)%links.length]?.focus();
    else if(index<=0)input.current?.focus();
    else links[index-1]?.focus();
  }
  const count=groups.reduce((n,[key])=>n+(results[key]?.length||0),0);
  return <dialog ref={dialog} className="gallery-dialog search-palette" onClose={close}
    onKeyDown={navigateResults} aria-label="Search Bassaddict">
    <button className="dialog-close" aria-label="Close search" onClick={()=>dialog.current?.close()}><X/></button>
    <p className="audio-kicker">Bassaddict discovery</p><h2>Search the showroom</h2>
    <form action="/products" onSubmit={remember} className="audio-actions">
      <Search aria-hidden="true"/><input ref={input} name="search" value={query} maxLength={100}
        onChange={e=>change(e.target.value)} placeholder="Equipment, brands, tools or guides" aria-label="Search equipment"/>
      <button className="audio-primary">Search</button>
    </form>
    <div className="search-palette-content">
      {state==="idle"&&<>
        {recent.length>0&&<section><div className="search-section-heading"><h3>Recent searches</h3>
          <button className="text-action" onClick={()=>{setRecent([]);try{localStorage.removeItem("bassaddict_recent_search");}catch{}}}>Clear</button></div>
          <div className="brand-chips">{recent.map(q=><button key={q} onClick={()=>change(q)}>{q}</button>)}</div></section>}
        <section><h3>Quick links</h3><div className="search-result-grid">{shortcuts.map(([label,href])=>
          <a data-search-result key={href} href={href} onClick={close}>{label}</a>)}</div></section>
      </>}
      {state==="loading"&&<p role="status">Searching the showroom…</p>}
      {state==="error"&&<p role="alert">Search is unavailable. Try again or search the equipment catalog.</p>}
      {state==="fallback"&&<p role="status">Catalog connection is limited. Confirm equipment with the workshop.</p>}
      {(state==="ready"||state==="fallback")&&<>
        <p className="audio-muted" role="status">{count?`${count} suggestions`:"No suggestions found. Try a model number, brand or tool name."}</p>
        {groups.map(([key,label])=>results[key]?.length>0&&<section key={key}><h3>{label}</h3>
          {results[key].map(result=><a data-search-result className="search-result" key={result.href} href={result.href}
            onClick={()=>{remember();close();}}><strong>{result.label}</strong><small>{result.detail}</small></a>)}</section>)}
      </>}
    </div>
  </dialog>;
}
