"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Play, X, ArrowRight } from "lucide-react";

export function WorkshopSpotlight(){
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 return <section className="audio-container audio-section workshop-spotlight">
  <div className="spotlight-poster">
   <img src="/images/video-posters/bassaddict-tuning-preview.webp" alt="" loading="lazy"/>
   <button ref={trigger} className="spotlight-play" type="button" onClick={()=>{setOpen(true);dialog.current?.showModal();}}><Play size={20} fill="currentColor"/> Play workshop preview</button>
  </div>
  <div className="spotlight-copy"><p className="audio-kicker">Inside the workshop</p><h2>See the tuning bench</h2>
   <p>Watch the Bassaddict tuning preview and explore the workshop’s installation and audio demonstration videos.</p>
   <Link className="text-action" href="/gallery#workshop-videos">Explore the video library <ArrowRight size={17}/></Link>
  </div>
  <dialog ref={dialog} className="gallery-dialog product-dialog" aria-labelledby="spotlight-title" onClose={()=>{setOpen(false);trigger.current?.focus();}}>
   <button className="dialog-close" aria-label="Close workshop video" onClick={()=>dialog.current?.close()}><X/></button>
   <h2 id="spotlight-title">Workshop tuning preview</h2>
   {open&&<video className="gallery-video spotlight-video" src="/videos/bassaddict-tuning-preview.mp4" controls autoPlay playsInline/>}
  </dialog>
 </section>;
}
