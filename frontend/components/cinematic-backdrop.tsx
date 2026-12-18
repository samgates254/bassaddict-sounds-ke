"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

export function CinematicBackdrop() {
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => {
      if (motion.matches || connection?.saveData) { setEnabled(false); setPlaying(false); }
      else setEnabled(true);
    };
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (enabled && video.current) video.current.play().catch(() => setPlaying(false));
  }, [enabled]);
  async function togglePlay() {
    if (!video.current) return;
    if (!video.current.paused) video.current.pause();
    else try { await video.current.play(); } catch { setPlaying(false); }
  }
  function toggleMute() {
    if (video.current) { video.current.muted = !video.current.muted; setMuted(video.current.muted); }
  }
  return <>
    <div className="cinematic-backdrop" aria-hidden="true">
      {enabled && <video ref={video} muted={muted} loop playsInline preload="metadata"
        poster="/images/hero/candidate-1-hero-bg.webp"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setEnabled(false); setPlaying(false); }}>
        <source src="/videos/hero-sound.webm" type="video/webm" />
        <source src="/videos/hero-sound.mp4" type="video/mp4" />
      </video>}
    </div>
    {enabled && <div className="cinematic-controls" aria-label="Opening video controls">
      <button type="button" onClick={togglePlay} aria-label={playing ? "Pause opening video" : "Play opening video"}>{playing ? <Pause size={17}/> : <Play size={17}/>}</button>
      <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute opening video" : "Mute opening video"}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button>
    </div>}
  </>;
}
