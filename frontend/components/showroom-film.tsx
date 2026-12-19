"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Play, X } from "lucide-react";

export function ShowroomFilm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  function open() {
    dialog.current?.showModal();
    void video.current?.play().catch(() => {});
  }
  function close() { dialog.current?.close(); }
  function reset() {
    if (video.current) { video.current.pause(); video.current.currentTime = 0; }
  }
  return <section className="audio-container home-lab-feature" aria-label="Bassaddict Sound Lab">
    <button className="home-lab-film" onClick={open} aria-label="Play amplifier unboxing video">
      <img src="/images/sound-lab/unboxing-poster.webp" alt="" loading="lazy"/>
      <span><Play size={22} fill="currentColor"/></span>
    </button>
    <div className="home-lab-copy">
      <p className="audio-kicker"><span className="audio-indicator"/> Introducing Sound Lab</p>
      <h2>Hear the difference.</h2>
      <p>Explore reggae, deep bass, Afrobeat and Wahala rhythms, shape the mix and find equipment for your system.</p>
      <Link className="audio-primary" href="/sound-lab">Explore Sound Lab <ArrowRight size={18}/></Link>
    </div>
    <dialog aria-label="Amplifier unboxing video" ref={dialog} className="lab-film-dialog" onClose={reset} onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <button onClick={close} aria-label="Close video" className="lab-film-close"><X size={22}/></button>
      <video ref={video} controls playsInline preload="none" poster="/images/sound-lab/unboxing-poster.webp" aria-label="Amplifier unboxing video">
        <source src="/videos/sound-lab/amplifier-unboxing.mp4" type="video/mp4"/>
      </video>
    </dialog>
  </section>;
}
