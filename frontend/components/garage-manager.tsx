"use client";
import { useState } from "react";
import Link from "next/link";
import type { GarageVehicle } from "@/lib/api/garage";
import { changePrivateRecord } from "@/lib/garage-actions";
import { changeGaragePhoto } from "@/lib/garage-photo-actions";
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
  {v.photo_present?<img className="garage-photo" src={`/api/garage-photo/${v.id}`} alt={`${v.make} ${v.model}`}/>:v.photo_url?<img className="garage-photo" src={v.photo_url} alt={`${v.make} ${v.model}`} referrerPolicy="no-referrer"/>:null}
  <VehiclePhotoControl id={v.id} present={v.photo_present}/>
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

function VehiclePhotoControl({id,present}:{id:number;present:boolean}) {
 const [file,setFile]=useState<File|null>(null);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 async function change(remove=false) {
   if(remove&&!window.confirm("Remove this private vehicle photo?"))return;
   if(!remove&&!file)return;
   const data=new FormData();
   if(file)data.set("photo",file);
   setBusy(true);
   const result=await changeGaragePhoto(id,remove?null:data);
   setBusy(false);
   if(result.ok)window.location.reload();
   else setStatus(result.error||"Unable to update photo.");
 }
 return <div className="my-4 space-y-2">
   <label className="audio-label">{present?"Replace private photo":"Add private vehicle photo"}
     <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);setStatus("");}}/>
   </label>
   <p className="audio-muted">JPEG, PNG or WebP up to 5 MB. Image metadata is removed.</p>
   <div className="audio-actions"><button type="button" className="audio-outline" disabled={busy||!file} onClick={()=>change()}>{busy?"Updating…":"Upload photo"}</button>
   {present&&<button type="button" className="audio-outline" disabled={busy} onClick={()=>change(true)}>Remove photo</button>}</div>
   <p role="status">{status}</p>
 </div>;
}
