"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, X, ArrowRight } from "lucide-react";

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

export function WorkshopSpotlight() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [eligible, setEligible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    let visible = false;
    const update = () => setEligible(visible && !motion.matches && !connection?.saveData &&
      !["slow-2g", "2g"].includes(connection?.effectiveType || ""));
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { rootMargin: "100px" });
    if (poster.current) observer.observe(poster.current);
    motion.addEventListener("change", update);
    connection?.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const video = preview.current;
    if (!video) return;
    if (paused || open) video.pause();
    else void video.play().catch(() => setFailed(true));
  }, [eligible, paused, open, failed]);

  return <section className="audio-container audio-section workshop-spotlight">
    <div className="spotlight-poster" ref={poster}>
      <img src="/images/video-posters/bassaddict-tuning-preview.webp" alt="" loading="lazy"/>
      {eligible && !failed && <video ref={preview} className="spotlight-inline" muted loop playsInline
        preload="none" aria-hidden="true" src="/videos/bassaddict-tuning-preview.mp4" onError={() => setFailed(true)}/>}
      <button ref={trigger} className="spotlight-play" type="button" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        <Play size={20} fill="currentColor"/> Play workshop preview
      </button>
      {eligible && !failed && <button className="spotlight-pause" type="button" onClick={() => setPaused(v => !v)}
        aria-label={paused ? "Resume silent workshop preview" : "Pause silent workshop preview"}>
        {paused ? <Play size={18}/> : <Pause size={18}/>}
      </button>}
    </div>
    <div className="spotlight-copy"><p className="audio-kicker">Inside the workshop</p><h2>See the tuning bench</h2>
      <p>Watch the Bassaddict tuning preview and explore the workshop’s installation and audio demonstration videos.</p>
      <Link className="text-action" href="/gallery#workshop-videos">Explore the video library <ArrowRight size={17}/></Link>
    </div>
    <dialog ref={dialog} className="gallery-dialog product-dialog" aria-labelledby="spotlight-title"
      onClose={() => { setOpen(false); trigger.current?.focus(); }}>
      <button className="dialog-close" aria-label="Close workshop video" onClick={() => dialog.current?.close()}><X/></button>
      <h2 id="spotlight-title">Workshop tuning preview</h2>
      {open && <video className="gallery-video spotlight-video" src="/videos/bassaddict-tuning-preview.mp4" controls autoPlay playsInline/>}
    </dialog>
  </section>;
}
