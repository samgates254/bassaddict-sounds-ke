"use client";

import { useState } from "react";
import Link from "next/link";
import { emptyVehicle, fitmentMatch, vehicleQuery, type VehicleContext } from "@/lib/vehicle-context";
import type { Fitment } from "@/lib/api/workshop";
import { whatsappHref } from "@/lib/whatsapp";

export function FitmentGuide({records,number,initialVehicle=emptyVehicle}:{records:Fitment[];number:string;initialVehicle?:VehicleContext}) {
  const [vehicle,setVehicle]=useState<VehicleContext>(initialVehicle);
  const matches=records.filter(r=>fitmentMatch(r,vehicle)!==null);
  const query=vehicleQuery(vehicle);
  const complete=Boolean(vehicle.make.trim()&&vehicle.model.trim()&&/^\d{4}$/.test(vehicle.year)&&Number(vehicle.year)>=1900&&Number(vehicle.year)<=new Date().getFullYear()+1);
  const message=`Hello Bassaddict Sounds KE, please assess audio fitment for my vehicle.\nMake: ${vehicle.make||"Not specified"}\nModel: ${vehicle.model||"Not specified"}\nYear: ${vehicle.year||"Not specified"}\nVariant: ${vehicle.variant||"Not specified"}\nPlease confirm mounting and integration requirements.`;
  return <div className="audio-container audio-section"><p className="audio-kicker">Vehicle integration</p><h1 className="audio-title">Fitment guide</h1>
    <p className="audio-muted">Search workshop-verified vehicle records. Trim and factory audio options can affect installation.</p>
    <section className="audio-panel"><div className="audio-fields">{(["make","model","year","variant"] as const).map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}<input value={vehicle[k]} list={`fit-${k}`} maxLength={k==="year"?4:k==="variant"?120:100} inputMode={k==="year"?"numeric":undefined} onChange={e=>{const value=k==="year"?e.target.value.replace(/\D/g,""):e.target.value;setVehicle(v=>({...v,[k]:value,...(k==="make"?{model:"",year:"",variant:""}:k==="model"?{year:"",variant:""}:k==="year"?{variant:""}:{})}));}}/><datalist id={`fit-${k}`}>{[...new Set(records.filter(r=>(k==="make"||!vehicle.make||r.make.toLowerCase()===vehicle.make.trim().toLowerCase())&&(k==="make"||k==="model"||!vehicle.model||r.model.toLowerCase()===vehicle.model.trim().toLowerCase())&&(k!=="variant"||!vehicle.year||String(r.year)===vehicle.year)).map(r=>String(r[k])).filter(Boolean))].map(v=><option key={v} value={v}/>)}</datalist></label>)}</div></section>
    {complete&&matches.length>0?<div className="fitment-results">{matches.map(r=><article className="audio-panel" key={r.id}>
      <p className="audio-kicker">Verified record</p><h2>{r.make} {r.model} {r.year} {r.variant}</h2>
      {fitmentMatch(r,vehicle)==="variant-review"&&<p className="audio-muted">Trim coverage needs workshop confirmation.</p>}
      <dl>{([["Speaker sizes",r.speaker_sizes],["Mounting",r.mounting],["Head unit integration",r.head_unit],["Adapters",r.adapters],["Enclosure",r.enclosure],["Limitations",r.limitations]]).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||"Workshop confirmation required"}</dd></div>)}</dl>
      {r.equipment.map(s=><Link className="text-action" key={s} href={`/products/${s}`}>{s} →</Link>)}
    </article>)}</div>:<div className="audio-panel"><h2>{complete?"Workshop assessment required":"Enter your vehicle"}</h2><p className="audio-muted">{complete?"No verified record matches these details. Ask the workshop to assess your vehicle.":"Enter make, model and a valid four-digit year to find verified records."}</p></div>}
    <div className="audio-actions">
      <Link className="audio-outline" href={`/build?${query}`}>Plan system for this vehicle</Link>
      <Link className="audio-outline" href={`/installation?${query?query+"&":""}assessment=1`}>Request installation assessment</Link>
      <a className="audio-primary" href={whatsappHref(number,message)} target="_blank" rel="noopener noreferrer">Request workshop assessment</a><button className="audio-outline" onClick={()=>setVehicle({...emptyVehicle})}>Clear search</button></div>
  </div>;
}
