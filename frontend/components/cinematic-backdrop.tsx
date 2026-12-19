"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

type Playback = "checking" | "poster" | "loading" | "playing" | "paused" | "error";
type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

const openingClips = {
  tuning: {
    label: "Workshop tuning",
    poster: "/images/hero/tuning-video-poster.jpg",
    sources: [{ src: "/videos/bassaddict-tuning-preview.mp4", type: "video/mp4" }],
    hasAudio: true,
  },
  workshop: {
    label: "Workshop reel",
    poster: "/images/hero/opening-reel-poster.webp",
    sources: [
      { src: "/videos/hero-sound.webm", type: "video/webm" },
      { src: "/videos/hero-sound.mp4", type: "video/mp4" },
    ],
    hasAudio: false,
  },
  unboxing: {
    label: "Amplifier unboxing",
    poster: "/images/sound-lab/unboxing-poster.webp",
    sources: [{ src: "/videos/sound-lab/amplifier-unboxing.mp4", type: "video/mp4" }],
    hasAudio: true,
  },
} as const;

type OpeningClip = keyof typeof openingClips;

export function CinematicBackdrop() {
  const [clip, setClip] = useState<OpeningClip>("tuning");
  return <>
    <OpeningReelPlayer key={clip} clip={clip}/>
    <label className="cinematic-clip-select">
      <span className="sr-only">Opening reel</span>
      <select value={clip} onChange={e => setClip(e.target.value as OpeningClip)}>
        {Object.entries(openingClips).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
      </select>
    </label>
  </>;
}

function OpeningReelPlayer({ clip }: { clip: OpeningClip }) {
  const { poster, sources, hasAudio } = openingClips[clip];
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [playback, setPlayback] = useState<Playback>("checking");
  const [muted, setMuted] = useState(true);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    let suppressed: boolean | undefined;
    function update() {
      const shouldSuppress = motion.matches || !!connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType || "");
      if (suppressed === shouldSuppress) return;
      suppressed = shouldSuppress;
      if (shouldSuppress) {
        setEnabled(false);
        setFrameReady(false);
        setPlayback("poster");
      } else {
        setPlayback("loading");
        setEnabled(true);
      }
    }
    update();
    motion.addEventListener("change", update);
    connection?.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (enabled && video.current) {
      const current = video.current;
      current.play().catch(() => { if (video.current === current) setPlayback("paused"); });
    }
  }, [enabled]);

  useEffect(() => {
    if (playback !== "loading") return;
    const timeout = window.setTimeout(() => {
      setEnabled(false);
      setFrameReady(false);
      setPlayback("error");
    }, 12000);
    return () => window.clearTimeout(timeout);
  }, [playback]);

  function play() {
    if (playback === "loading") {
      setEnabled(false);
      setFrameReady(false);
      setPlayback("poster");
      return;
    }
    if (!enabled) {
      setPlayback("loading");
      setEnabled(true);
      return;
    }
    const current = video.current;
    if (!current) return;
    if (!current.paused) current.pause();
    else current.play().catch(() => setPlayback("paused"));
  }

  function toggleMute() {
    if (video.current) {
      video.current.muted = !video.current.muted;
      setMuted(video.current.muted);
    }
  }

  return <>
    <div className={`cinematic-backdrop ${clip !== "workshop" ? "cinematic-portrait" : ""}`} style={{ backgroundImage: `url("${poster}")` }}>
      {enabled && <video ref={video} muted={muted} loop playsInline preload="none"
        aria-label={`Bassaddict opening video · ${openingClips[clip].label}`}
        poster={poster}
        className={frameReady ? "is-ready" : ""}
        onLoadedData={() => setFrameReady(true)}
        onPlaying={() => setPlayback("playing")}
        onWaiting={() => setPlayback("loading")}
        onPause={() => setPlayback("paused")}
        onError={() => { setEnabled(false); setFrameReady(false); setPlayback("error"); }}>
        {sources.map(source => <source key={source.src} src={source.src} type={source.type}/>)}
      </video>}
    </div>
    {playback !== "checking" && <div className="cinematic-controls" role="group" aria-label="Opening video controls">
      <button type="button" onClick={play}
        aria-label={playback === "error" ? "Retry opening video" : playback === "loading" ? "Cancel opening video loading" : playback === "playing" ? "Pause opening video" : "Play opening video"}>
        {playback === "error" ? <RotateCcw size={17}/> : playback === "playing" || playback === "loading" ? <Pause size={17}/> : <Play size={17}/>}
      </button>
      <button type="button" onClick={toggleMute} disabled={!hasAudio || !enabled}
        title={!hasAudio ? "This reel has no audio track" : undefined}
        aria-label={!hasAudio ? "Opening video has no audio" : muted ? "Unmute opening video" : "Mute opening video"}>
        {muted || !hasAudio ? <VolumeX size={17}/> : <Volume2 size={17}/>}
      </button>
    </div>}
    {(playback === "loading" || playback === "error" || playback === "poster") &&
      <span className="cinematic-status" role="status">
        {playback === "loading" ? "Loading workshop reel" : playback === "error" ? "Video unavailable · Retry" : "Workshop reel · Play on request"}
      </span>}
  </>;
}
