"use client";
import { useState } from "react";
import Link from "next/link";
import type { GarageVehicle } from "@/lib/api/garage";
import { changePrivateRecord } from "@/lib/garage-actions";
const blank={make:"",model:"",year:"",variant:"",head_unit:"",speakers:"",amplifier:"",subwoofer:"",dsp:"",sound_profile:"",photo_url:"",primary:false};
export function GarageManager({vehicles}:{vehicles:GarageVehicle[]}){
 const [draft,setDraft]=useState(blank);
 const [editing,setEditing]=useState<number|undefined>();
 const [open,setOpen]=useState(false);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function change(method:"POST"|"PATCH"|"DELETE",body:unknown,id?:number){
  setBusy(true);const r=await changePrivateRecord("garage",method,body,id);setBusy(false);
  if(r.ok)window.location.reload();else setMessage(r.error||"Unable to save.");
 }
 return <><p className="audio-muted">Manage vehicles and their current audio equipment privately.</p>
 <div className="gallery-cards">{vehicles.map(v=><article className="audio-panel" key={v.id}>
  <p className="audio-kicker">{v.primary?"Primary vehicle":"Garage vehicle"}</p><h2>{v.make} {v.model} {v.year}</h2><p>{v.variant}</p>
  {v.photo_url&&<img className="garage-photo" src={v.photo_url} alt="Vehicle"/>}
  <dl>{(["head_unit","speakers","amplifier","subwoofer","dsp","sound_profile"] as const).map(k=>v[k]?<div key={k}><dt>{k.replaceAll("_"," ")}</dt><dd>{v[k]}</dd></div>:null)}</dl>
  <div className="audio-actions"><button className="audio-outline" onClick={()=>{setDraft({...v,year:String(v.year)});setEditing(v.id);setOpen(true);}}>Edit</button>
  {!v.primary&&<button disabled={busy} className="audio-outline" onClick={()=>change("PATCH",{primary:true},v.id)}>Make primary</button>}
  <Link className="audio-primary" href={`/build?vehicle=${v.id}`}>Plan upgrade</Link>
  <Link className="audio-outline" href={`/account/installations?vehicle=${v.id}`}>Installation history</Link>
  <button disabled={busy} className="audio-outline" onClick={()=>{if(window.confirm("Delete this vehicle?"))change("DELETE",{},v.id);}}>Delete</button></div>
 </article>)}</div>
 <button className="audio-primary mt-4" onClick={()=>{setDraft(blank);setEditing(undefined);setOpen(true);}}>Add vehicle</button>
 {open&&<form className="audio-panel mt-4" onSubmit={e=>{e.preventDefault();change(editing?"PATCH":"POST",{...draft,year:Number(draft.year)},editing);}}>
 <h2>{editing?"Edit vehicle":"Add vehicle"}</h2><div className="audio-fields">
 {(["make","model","year","variant","head_unit","speakers","amplifier","subwoofer","dsp","sound_profile","photo_url"] as const).map(k=><label key={k}>{k.replaceAll("_"," ")}<input required={["make","model","year"].includes(k)} type={k==="year"?"number":k==="photo_url"?"url":"text"} value={draft[k]} onChange={e=>setDraft(d=>({...d,[k]:e.target.value}))}/></label>)}
 <label><input type="checkbox" checked={draft.primary} onChange={e=>setDraft(d=>({...d,primary:e.target.checked}))}/> Primary vehicle</label></div>
 <div className="audio-actions"><button disabled={busy} className="audio-primary">Save vehicle</button><button type="button" className="audio-outline" onClick={()=>setOpen(false)}>Cancel</button></div></form>}
 <p role="alert">{message}</p></>;
}
