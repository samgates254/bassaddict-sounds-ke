"use client";

import React, { useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, ShieldCheck, Film } from "lucide-react";
import type { ProductVideo } from "@/lib/product-videos";

interface ProductVideoSectionProps {
  video: ProductVideo;
  productName: string;
}

export function ProductVideoSection({ video, productName }: ProductVideoSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-[#0A0D0A] p-5 sm:p-6" aria-labelledby="product-video-heading">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <Film className="size-4 text-[#A8FF00]" aria-hidden="true" />
          <h2 id="product-video-heading" className="text-sm font-bold uppercase tracking-wider text-white">
            Genuine Product Demonstration
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {video.genuineAudio ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A8FF00]/30 bg-[#A8FF00]/10 px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider text-[#A8FF00]">
              <Volume2 className="size-3" aria-hidden="true" />
              Live Sound Included
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[0.68rem] font-semibold text-stone-400">
              Visual Demonstration
            </span>
          )}
          <span className="rounded bg-black/60 px-2 py-0.5 text-[0.68rem] font-mono text-stone-300">
            {video.duration}
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-black">
        <div className="relative mx-auto max-h-[520px] w-full flex justify-center bg-black">
          <video
            ref={videoRef}
            src={video.videoUrl}
            poster={video.posterUrl}
            playsInline
            controls
            muted={isMuted}
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="max-h-[520px] w-full object-contain"
          />
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs leading-relaxed text-stone-300">
        <p className="font-medium text-white">{video.title}</p>
        <p className="text-stone-400">{video.description}</p>
        <div className="flex items-center gap-2 pt-1 text-[0.7rem] text-stone-500">
          <ShieldCheck className="size-3.5 text-[#A8FF00]" aria-hidden="true" />
          <span>Authentic workshop &amp; showroom video recording. Zero fabricated specifications or simulated playback.</span>
        </div>
      </div>
    </section>
  );
}
