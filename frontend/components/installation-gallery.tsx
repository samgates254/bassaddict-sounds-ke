"use client";

import { useEffect, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { InstallationProject } from "@/lib/api/workshop";
import { whatsappHref } from "@/lib/whatsapp";

export function InstallationGallery({projects,number}:{projects:InstallationProject[];number:string}) {
  const [category,setCategory]=useState("");
  const [index,setIndex]=useState<number|null>(null);
  const [before,setBefore]=useState(false);
  const [split,setSplit]=useState(50);
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLElement|null>(null);
  const visible=projects.filter(p=>!category||p.category===category);
  const categories=[...new Map(projects.map(p=>[p.category,p.category_label])).entries()];
  const active=index===null?null:visible[index];
  useEffect(()=>{const d=dialog.current;if(index!==null && !d?.open)d?.showModal();if(index===null && d?.open){d.close();trigger.current?.focus();}},[index]);
  function move(delta:number){if(index!==null&&visible.length){setIndex((index+delta+visible.length)%visible.length);setBefore(false);}}
  return <section className="audio-container audio-section">
    <p className="audio-kicker">Workshop portfolio</p><h1 className="audio-title">Installation gallery</h1>
    <p className="audio-muted">Published projects and installation details from the workshop.</p>
    {projects.length ? <>
      <div className="brand-chips"><button aria-pressed={!category} onClick={()=>setCategory("")}>All projects</button>{categories.map(([k,v])=><button key={k} aria-pressed={category===k} onClick={()=>setCategory(k)}>{v}</button>)}</div>
      <div className="gallery-cards">{visible.map((p,i)=><article className="audio-panel" key={p.id}>
        <button className="gallery-image" onClick={e=>{trigger.current=e.currentTarget;setBefore(false);setIndex(i);}}><img src={p.image_url} alt={p.title} loading="lazy"/></button>
        <p className="audio-kicker">{p.category_label}</p><h2>{p.title}</h2><p className="audio-muted">{p.vehicle}</p><p>{p.description}</p><a className="text-action" href={`/gallery/${p.id}`}>Project details</a>
        {p.services?.map(s=><a className="text-action" href="/services" key={s}>Service details · {s}</a>)}
        {p.equipment.length>0&&<p className="audio-muted">Equipment: {p.equipment.map((s,i)=><a className="text-action" href={`/products/${s}`} key={s}>{i?", ":""}{s}</a>)}</p>}
        <a className="audio-outline" href={whatsappHref(number,`Hello Bassaddict Sounds KE, I would like a similar installation to ${p.title}. Please confirm options for my vehicle.`)} target="_blank" rel="noopener noreferrer">Request similar installation</a>
      </article>)}</div>
    </>:<div className="audio-panel"><h2>No published projects yet</h2><p>Ask the workshop for recent installation photographs.</p><a className="audio-outline" href={whatsappHref(number,"Hello Bassaddict Sounds KE, could you share recent installation photos?")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></div>}
    <dialog ref={dialog} className="gallery-dialog" onCancel={()=>setIndex(null)} onClose={()=>setIndex(null)} onKeyDown={e=>{if(e.key==="ArrowRight")move(1);if(e.key==="ArrowLeft")move(-1);}}>
      {active&&<><button className="dialog-close" onClick={()=>setIndex(null)} aria-label="Close gallery"><X/></button>{active.before_image_url?<div className="image-compare">
        <img src={active.image_url} alt={active.title+" after"}/>
        <img src={active.before_image_url} alt={active.title+" before"} style={{clipPath:`inset(0 ${100-split}% 0 0)`}}/>
        <input type="range" min="0" max="100" value={split} aria-label="Before and after image divider" onChange={e=>setSplit(Number(e.target.value))}/>
      </div>:<img src={active.image_url} alt={active.title}/>}
      {active.video_url&&<video controls preload="none" src={active.video_url} className="gallery-video"/>}
        <div className="audio-actions"><button className="audio-outline" onClick={()=>move(-1)} aria-label="Previous"><ChevronLeft/></button><strong>{active.title}</strong><button className="audio-outline" onClick={()=>move(1)} aria-label="Next"><ChevronRight/></button>
        </div>
        <div className="gallery-thumbs">{visible.map((p,i)=><button key={p.id} aria-label={p.title} aria-pressed={i===index} onClick={()=>{setIndex(i);setBefore(false);}}><img src={p.image_url} alt=""/></button>)}</div></>}
    </dialog>
  </section>;
}
