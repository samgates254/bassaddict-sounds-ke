"use client";
import { useEffect, useRef, useState } from "react";

const videos=[
  {id:"bassaddict-tuning-preview",title:"Workshop tuning preview"},
  {id:"pioneer-radio-teaser",title:"Pioneer radio presentation"},
  {id:"pioneer-radio-unboxing",title:"Pioneer radio unboxing"},
  {id:"workshop-dsp-tuning-demo",title:"DSP tuning presentation"},
];

export function WorkshopVideoLibrary(){
  const [active,setActive]=useState(0);
  const player=useRef<HTMLVideoElement>(null);
  const shouldPlay=useRef(false);
  useEffect(()=>{
    if(shouldPlay.current){player.current?.play().catch(()=>{});shouldPlay.current=false;}
  },[active]);
  function select(i:number){
    if(i===active){player.current?.play().catch(()=>{});return;}
    shouldPlay.current=true;setActive(i);
  }
  const current=videos[active];
  return <section id="workshop-videos" className="audio-container audio-section video-library">
    <p className="audio-kicker">Workshop media</p><h2>Video library</h2>
    <h3>{current.title}</h3>
    <video key={current.id} ref={player} className="gallery-video" controls playsInline preload="none"
      poster={`/images/video-posters/${current.id}.webp`} src={`/videos/${current.id}.mp4`} aria-label={current.title}/>
    <div className="video-library-list">{videos.map((v,i)=><button key={v.id} type="button" aria-pressed={active===i} onClick={()=>select(i)}>
      {/* Posters are frames from the corresponding supplied video. */}
      <img src={`/images/video-posters/${v.id}.webp`} alt="" loading="lazy"/><span>{v.title}</span>
    </button>)}</div>
  </section>;
}
