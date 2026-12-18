"use client";

import Link from "next/link";
import { emptyVehicle, type VehicleContext } from "@/lib/vehicle-context";
import { saveInstallationRequest } from "@/lib/enquiries/actions";
import { useState } from "react";
import type { GarageVehicle } from "@/lib/api/garage";
import type { Service } from "@/lib/api/types";
import { whatsappHref } from "@/lib/whatsapp";

export function InstallationRequest({services,number,signedIn,vehicles,initialVehicle=emptyVehicle,assessment=false}:{services:Service[];number:string;signedIn:boolean;vehicles:GarageVehicle[];initialVehicle?:VehicleContext;assessment?:boolean}) {
  const [data,setData]=useState({...initialVehicle,service:assessment?"Workshop assessment":"",date:"",alternative:"",time:"",equipment:"",newEquipment:"",notes:""});
  const [garageId,setGarageId]=useState<number|undefined>();
  const [review,setReview]=useState(false);
  const [error,setError]=useState("");
  const [saved,setSaved]=useState(false);
  const [saving,setSaving]=useState(false);
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Africa/Nairobi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const update=(key:keyof typeof data,value:string)=>setData(d=>({...d,[key]:value}));
  const message=["Hello Bassaddict Sounds KE, I would like to request installation.",
    `Vehicle: ${[data.make,data.model,data.year,data.variant].filter(Boolean).join(" ")}`,
    `Service: ${data.service}`,`Preferred date: ${data.date}`,`Alternative date: ${data.alternative||"Flexible"}`,
    `Preferred time: ${data.time||"Flexible"}`,`Existing equipment: ${data.equipment||"To discuss"}`,`New equipment: ${data.newEquipment||"To discuss"}`,`Notes: ${data.notes||"None"}`,"Please confirm appointment availability."].join("\n");
  async function saveRequest(){
    setSaving(true);
    const result=await saveInstallationRequest({garageVehicle:garageId,vehicle:[data.make,data.model,data.year,data.variant].filter(Boolean).join(" "),service:data.service,date:data.date,alternative:data.alternative,equipment:[data.equipment,data.newEquipment].filter(Boolean).join(" / "),notes:[data.time?"Preferred time: "+data.time:"",data.notes].filter(Boolean).join("\n")});
    setSaving(false);if(result.ok){setSaved(true);setError("");}else setError(result.error||"Unable to save.");
  }
  function submit(e:React.FormEvent){e.preventDefault();
    if(!/^\d{4}$/.test(data.year)||Number(data.year)<1900||Number(data.year)>Number(today.slice(0,4))+1){setError("Enter a valid vehicle year.");return;}
    if(data.date<today||(data.alternative&&data.alternative<today)){setError("Choose dates from today onward.");return;}
    if(data.alternative&&data.alternative===data.date){setError("Choose a different alternative date.");return;}
    setError("");setSaved(false);setReview(true);
  }
  return <div className="audio-container audio-section"><p className="audio-kicker">Workshop appointments</p><h1 className="audio-title">Request installation</h1>
    <p className="audio-muted">Share your vehicle and preferred dates. The workshop confirms the appointment on WhatsApp.</p>
    <section className="audio-panel request-panel"><div className="request-progress"><span aria-current={!review?"step":undefined}>01 · Request details</span><span aria-current={review?"step":undefined}>02 · Review</span></div>
    {review?<><h2>Review your request</h2><textarea className="brief-preview" readOnly value={message} aria-label="Installation request preview"/>
      <div className="audio-actions"><button className="audio-outline" onClick={()=>setReview(false)}>Edit details</button><a className="audio-primary" target="_blank" rel="noopener noreferrer" href={whatsappHref(number,message)}>Continue to WhatsApp</a>
      {signedIn&&!saved&&<button className="audio-outline" disabled={saving} onClick={saveRequest}>{saving?"Saving…":"Save request to account"}</button>}</div>
      {saved&&<p role="status">Request saved for workshop review. <Link className="text-action" href="/account/installations">View requests</Link></p>}
      {error&&<p role="alert" data-tone="red">{error}</p>}</>:<form onSubmit={submit}>
      {vehicles.length>0&&<label className="audio-label">Registered vehicle<select value={garageId||""} onChange={e=>{
        const v=vehicles.find(v=>v.id===Number(e.target.value));setGarageId(v?.id);if(v)setData(d=>({...d,make:v.make,model:v.model,year:String(v.year),variant:v.variant,equipment:[v.head_unit,v.speakers,v.amplifier,v.subwoofer,v.dsp].filter(Boolean).join(", ")}));
      }}><option value="">Enter a new vehicle</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.make} {v.model} {v.year}</option>)}</select></label>}
      <div className="audio-fields">{(["make","model","year","variant"] as const).map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}{k==="variant"?" (optional)":""}
        <input required={k!=="variant"} maxLength={k==="year"?4:100} inputMode={k==="year"?"numeric":undefined} value={data[k]} onChange={e=>{setGarageId(undefined);update(k,e.target.value);}}/></label>)}
        <label>Requested service<select required value={data.service} onChange={e=>update("service",e.target.value)}><option value="">Select service</option>{services.map(s=><option key={s.slug}>{s.name}</option>)}<option>Workshop assessment</option></select></label>
        <label>Preferred date<input type="date" required min={today} value={data.date} onChange={e=>update("date",e.target.value)}/></label>
        <label>Alternative date (optional)<input type="date" min={today} value={data.alternative} onChange={e=>update("alternative",e.target.value)}/></label>
        <label>Preferred time (optional)<input type="time" value={data.time} onChange={e=>update("time",e.target.value)}/></label>
        <label>Existing equipment<textarea value={data.equipment} maxLength={1000} onChange={e=>update("equipment",e.target.value)}/></label>
        <label>New equipment<textarea maxLength={1000} value={data.newEquipment} onChange={e=>update("newEquipment",e.target.value)}/></label>
      </div><label className="audio-label">Additional notes<textarea value={data.notes} maxLength={1500} onChange={e=>update("notes",e.target.value)}/></label>
      {error&&<p role="alert" data-tone="red">{error}</p>}<button className="audio-primary" type="submit">Review request</button>
    </form>}</section>
  </div>;
}
