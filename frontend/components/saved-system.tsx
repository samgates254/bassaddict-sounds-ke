"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export function SavedSystem(){
  const [saved,setSaved]=useState<{goal:string;budget:string;vehicle:{make?:string;model?:string;year?:string};items:unknown[]}|null>(null);
  useEffect(()=>{try{const d=JSON.parse(localStorage.getItem("bassaddict_system_v2")||"null");if(d&&Array.isArray(d.items)&&d.vehicle&&typeof d.goal==="string")setSaved(d);}catch{}},[]);
  return <section><p className="audio-kicker">This device</p><h1 className="audio-title">Saved system</h1>
    <p className="audio-muted">System drafts are stored in this browser.</p>
    {saved?<div className="audio-panel"><h2>{saved.goal}</h2><p>{[saved.vehicle.make,saved.vehicle.model,saved.vehicle.year].filter(Boolean).join(" ")||"Vehicle to confirm"}</p><p>{saved.budget} · {saved.items.length} equipment items</p>
      <div className="audio-actions"><Link className="audio-primary" href="/build?restore=1">Restore in builder</Link><button className="audio-outline" onClick={()=>{localStorage.removeItem("bassaddict_system_v2");setSaved(null);}}>Delete saved draft</button></div></div>:
      <div className="audio-panel"><p>No system saved on this device.</p><Link className="audio-primary" href="/build">Open builder</Link></div>}
  </section>
}
