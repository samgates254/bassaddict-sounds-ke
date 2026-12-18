"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { VideoSource } from "@/lib/api/types";

export function VideoPlayback({ source, title, captionsUrl }: {
  source: VideoSource; title: string; captionsUrl?: string;
}) {
  const [opened, setOpened] = useState(false);
  if (source.kind === "file") return <video className="gallery-video" controls playsInline preload="none"
    crossOrigin={captionsUrl ? "anonymous" : undefined} aria-label={title} src={source.url}>
    {captionsUrl && <track kind="captions" src={captionsUrl} srcLang="en" label="English" default/>}
  </video>;
  return opened ? <iframe className="gallery-video" title={title} src={source.url + "?autoplay=1"}
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/> :
    <button type="button" className="audio-outline" onClick={()=>setOpened(true)}><Play size={17}/> Play video from YouTube</button>;
}
