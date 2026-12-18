"use client";

import type { ProductVideo } from "@/lib/api/types";
import { VideoPlayback } from "@/components/video-playback";

function VideoPlayer({ video }: { video: ProductVideo }) {
  return <section className="audio-panel product-video-panel">
    <p className="audio-kicker">Equipment demonstration</p>
    <h2>{video.title}</h2>
    {video.description && <p className="audio-muted">{video.description}</p>}
    <VideoPlayback source={video.source} title={video.title} captionsUrl={video.captions_url}/>
  </section>;
}

export function ProductVideos({ videos }: { videos: ProductVideo[] }) {
  return <>{videos.map((video,i)=><VideoPlayer key={video.source.url+i} video={video}/>)}</>;
}
