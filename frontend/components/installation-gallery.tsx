"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { InstallationProject } from "@/lib/api/workshop";
import { whatsappHref } from "@/lib/whatsapp";
import { BeforeAfterViewer } from "@/components/before-after-viewer";
import { VideoPlayback } from "@/components/video-playback";

export function PortfolioImage({ src, title, eager = false }: { src: string; title: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed || !src ? <span className="portfolio-image-fallback">Photo unavailable</span> :
    <img src={src} alt={title} loading={eager ? "eager" : "lazy"} onError={()=>setFailed(true)}/>;
}

export function InstallationGallery({ projects, number }: { projects: InstallationProject[]; number: string }) {
  const [category, setCategory] = useState("");
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const visible = projects.filter(p=>!category || p.category===category);
  const categories = [...new Map(projects.map(p=>[p.category,p.category_label])).entries()];
  const active = index===null ? null : visible[index];
  useEffect(()=>{
    const d=dialog.current;
    if(index!==null && !d?.open) d?.showModal();
    if(index===null && d?.open) { d.close(); trigger.current?.focus(); }
  },[index]);
  function move(delta: number) {
    if(index!==null && visible.length>1) setIndex((index+delta+visible.length)%visible.length);
  }
  return <section className="audio-container audio-section portfolio">
    <p className="audio-kicker">Workshop portfolio</p><h1 className="audio-title">Installation gallery</h1>
    <p className="audio-muted">Explore published workshop projects, equipment and installation details.</p>
    {projects.length ? <>
      <div className="brand-chips" aria-label="Filter projects">
        <button aria-pressed={!category} onClick={()=>setCategory("")}>All projects</button>
        {categories.map(([k,v])=><button key={k} aria-pressed={category===k} onClick={()=>setCategory(k)}>{v}</button>)}
      </div>
      <p className="audio-muted" role="status">{visible.length} {visible.length===1?"project":"projects"}</p>
      <div className="portfolio-grid">{visible.map((p,i)=><article className="portfolio-card" key={p.id}>
        <button className="portfolio-image" aria-label={`Open gallery for ${p.title}`} onClick={e=>{trigger.current=e.currentTarget;setIndex(i);}}>
          <PortfolioImage key={p.image_url} src={p.image_url} title={p.title} eager={i===0}/>
          <span className="portfolio-image-label">View project media <ArrowUpRight size={16}/></span>
        </button>
        <div className="portfolio-card-copy">
          <p className="audio-kicker">{p.category_label}</p><h2>{p.title}</h2>
          {p.vehicle&&<p className="audio-muted">{p.vehicle}</p>}
          {p.description&&<p>{p.description}</p>}
          <div className="audio-actions"><a className="text-action" href={`/gallery/${p.id}`}>Project details <ArrowUpRight size={16}/></a>
            <a className="audio-outline" href={whatsappHref(number,`Hello Bassaddict Sounds KE, I would like a similar installation to ${p.title}. Please confirm options for my vehicle.`)} target="_blank" rel="noopener noreferrer">Request similar installation</a>
          </div>
        </div>
      </article>)}</div>
    </>:<div className="audio-panel"><h2>No published projects yet</h2><p>Ask the workshop for recent installation photographs.</p>
      <a className="audio-outline" href={whatsappHref(number,"Hello Bassaddict Sounds KE, could you share recent installation photos?")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></div>}
    <dialog ref={dialog} className="gallery-dialog" aria-label="Installation image gallery"
      onCancel={()=>setIndex(null)} onClose={()=>setIndex(null)} onKeyDown={e=>{
        if(e.target instanceof HTMLInputElement || e.target instanceof HTMLVideoElement) return;
        if(e.key==="ArrowRight") {e.preventDefault();move(1);}
        if(e.key==="ArrowLeft") {e.preventDefault();move(-1);}
      }}>
      {active&&<>
        <button className="dialog-close" onClick={()=>setIndex(null)} aria-label="Close gallery"><X/></button>
        {active.before_image_url ? <BeforeAfterViewer key={active.id} before={active.before_image_url} after={active.image_url} title={active.title}/> :
          <PortfolioImage key={active.image_url} src={active.image_url} title={active.title} eager/>}
        {active.video_source&&<VideoPlayback key={active.id} source={active.video_source} title={active.title}/>}
        {!active.video_source&&active.video_url?.startsWith("https://")&&<a className="text-action" href={active.video_url} target="_blank" rel="noopener noreferrer">Open workshop video ↗</a>}
        <div className="audio-actions"><button className="audio-outline" disabled={visible.length<2} onClick={()=>move(-1)} aria-label="Previous"><ChevronLeft/></button>
          <strong>{active.title}</strong><button className="audio-outline" disabled={visible.length<2} onClick={()=>move(1)} aria-label="Next"><ChevronRight/></button></div>
        <div className="gallery-thumbs">{visible.map((p,i)=><button key={p.id} aria-label={p.title} aria-pressed={i===index} onClick={()=>setIndex(i)}><img src={p.image_url} alt=""/></button>)}</div>
      </>}
    </dialog>
  </section>;
}
