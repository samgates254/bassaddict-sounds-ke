"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { ProductVideo } from "@/lib/api/types";

function VideoPlayer({ video }: { video: ProductVideo }) {
  const [opened, setOpened] = useState(false);
  return <section className="audio-panel product-video-panel">
    <p className="audio-kicker">Equipment demonstration</p>
    <h2>{video.title}</h2>
    {video.description && <p className="audio-muted">{video.description}</p>}
    {video.source.kind === "file" ? <video className="gallery-video" controls playsInline preload="none" crossOrigin={video.captions_url ? "anonymous" : undefined} aria-label={video.title} src={video.source.url}>
      {video.captions_url && <track kind="captions" src={video.captions_url} srcLang="en" label="English" default/>}
    </video> : opened ? <iframe className="gallery-video" title={video.title}
      src={video.source.url + "?autoplay=1"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/> :
      <button type="button" className="audio-outline" onClick={()=>setOpened(true)}><Play size={17}/> Play video from YouTube</button>}
  </section>;
}

export function ProductVideos({ videos }: { videos: ProductVideo[] }) {
  return <>{videos.map((video,i)=><VideoPlayer key={video.source.url+i} video={video}/>)}</>;
}
