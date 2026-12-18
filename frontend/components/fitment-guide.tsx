"use client";

import { useState } from "react";
import Link from "next/link";
import type { Fitment } from "@/lib/api/workshop";
import { whatsappHref } from "@/lib/whatsapp";

export function FitmentGuide({records,number}:{records:Fitment[];number:string}) {
  const [vehicle,setVehicle]=useState({make:"",model:"",year:"",variant:""});
  const matches=records.filter(r=>(Object.keys(vehicle) as (keyof typeof vehicle)[]).every(k=>!vehicle[k] || String(r[k]).toLowerCase().includes(vehicle[k].trim().toLowerCase())));
  const complete=Boolean(vehicle.make.trim()&&vehicle.model.trim()&&vehicle.year.trim());
  const message=`Hello Bassaddict Sounds KE, please assess audio fitment for my vehicle.\nMake: ${vehicle.make||"Not specified"}\nModel: ${vehicle.model||"Not specified"}\nYear: ${vehicle.year||"Not specified"}\nVariant: ${vehicle.variant||"Not specified"}\nPlease confirm mounting and integration requirements.`;
  return <div className="audio-container audio-section"><p className="audio-kicker">Vehicle integration</p><h1 className="audio-title">Fitment guide</h1>
    <p className="audio-muted">Search workshop-verified vehicle records. Trim and factory audio options can affect installation.</p>
    <section className="audio-panel"><div className="audio-fields">{(["make","model","year","variant"] as const).map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}<input value={vehicle[k]} list={`fit-${k}`} maxLength={100} onChange={e=>setVehicle(v=>({...v,[k]:e.target.value}))}/><datalist id={`fit-${k}`}>{[...new Set(records.map(r=>String(r[k])).filter(Boolean))].map(v=><option key={v} value={v}/>)}</datalist></label>)}</div></section>
    {complete&&matches.length>0?<div className="fitment-results">{matches.map(r=><article className="audio-panel" key={r.id}>
      <p className="audio-kicker">Verified record</p><h2>{r.make} {r.model} {r.year} {r.variant}</h2>
      {!vehicle.variant&&r.variant&&<p className="audio-muted">Variant-specific record. Confirm your trim.</p>}
      <dl>{([["Speaker sizes",r.speaker_sizes],["Mounting",r.mounting],["Head unit integration",r.head_unit],["Adapters",r.adapters],["Enclosure",r.enclosure],["Limitations",r.limitations]]).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||"Workshop confirmation required"}</dd></div>)}</dl>
      {r.equipment.map(s=><Link className="text-action" key={s} href={`/products/${s}`}>{s} →</Link>)}
    </article>)}</div>:<div className="audio-panel"><h2>{complete?"Workshop assessment required":"Enter your vehicle"}</h2><p className="audio-muted">{complete?"No verified record matches these details. Ask the workshop to assess your vehicle.":"Enter make, model and year to find verified records."}</p></div>}
    <div className="audio-actions"><a className="audio-primary" href={whatsappHref(number,message)} target="_blank" rel="noopener noreferrer">Request workshop assessment</a><button className="audio-outline" onClick={()=>setVehicle({make:"",model:"",year:"",variant:""})}>Clear search</button></div>
  </div>;
}
