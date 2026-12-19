"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, AudioLines, ChevronLeft, ChevronRight, Expand, Pause, Play, RotateCcw, SlidersHorizontal, Volume2, X } from "lucide-react";
import { SoundLabEngine } from "@/lib/sound-lab-engine";
import { soundPresets } from "@/lib/sound-lab";
import { soundLabPhotos } from "@/lib/sound-lab-photos";
import type { ProductListItem } from "@/lib/api/types";
import { findSpec } from "@/lib/specifications";

type Recommendation = { product: ProductListItem; kind: string; reasons: string[] };
type Props = { initialStyle?: string; recommendations: Record<string, Recommendation[]>; catalogFallback: boolean };
const featuredPhotos = [
  { src: "/images/sound-lab/subwoofer.webp", alt: "Showroom subwoofer driver", label: "Subwoofer driver", category: "Subwoofers" },
  { src: "/images/sound-lab/enclosure.webp", alt: "Subwoofer fitted in a showroom enclosure", label: "Subwoofer enclosure", category: "Subwoofers" },
  { src: "/images/sound-lab/taramps-amplifier.webp", alt: "Silver Taramps amplifier on its box", label: "Taramps amplifier", category: "Amplifiers" },
  { src: "/images/sound-lab/amplifier.webp", alt: "Dark amplifier on a showroom table", label: "Amplifier detail", category: "Amplifiers" },
  { src: "/images/sound-lab/head-unit.webp", alt: "Pioneer head unit packaging", label: "Head unit packaging", category: "Head units" },
  { src: "/images/sound-lab/kenwood-box.webp", alt: "Kenwood amplifier packaging", label: "Kenwood packaging", category: "Amplifiers" },
  { src: "/images/sound-lab/accessory.webp", alt: "Audio accessory displayed in a clear case", label: "Audio accessory", category: "Accessories" },
  { src: "/images/sound-lab/wiring.webp", alt: "Showroom audio wiring distribution blocks", label: "Wiring distribution", category: "Wiring" },
];
const photos = [...featuredPhotos, ...soundLabPhotos.slice(featuredPhotos.length).map((photo, i) => ({
  ...photo, label: `${photo.label} · angle ${i + 1}`, alt: `${photo.alt}, alternate view`,
}))];
const categories = ["All photos", "Subwoofers", "Amplifiers", "Head units", "Accessories", "Wiring"];

function Spectrum({ engine }: { engine: SoundLabEngine | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const data = engine ? new Uint8Array(engine.analyser.frequencyBinCount) : null;
    let frame = 0;
    const draw = () => {
      const width = el.width, height = el.height;
      ctx.clearRect(0, 0, width, height);
      if (engine && data) engine.analyser.getByteFrequencyData(data);
      for (let i = 0; i < 48; i++) {
        const value = engine && data && !reduced.matches ? data[Math.floor(i * 1.5)] / 255 : 0;
        const barHeight = Math.max(3, value * height * 1.5);
        ctx.fillStyle = engine ? "#c2fa38" : "#657057";
        ctx.fillRect(i * width / 48, (height - barHeight) / 2, width / 48 * 0.55, barHeight);
      }
      if (engine && !reduced.matches) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [engine]);
  return <canvas ref={canvas} width={480} height={70} className="lab-spectrum" aria-hidden="true"/>;
}

export function SoundLab({ initialStyle, recommendations, catalogFallback }: Props) {
  const [index, setIndex] = useState(() => Math.max(0, soundPresets.findIndex(p => p.id === initialStyle)));
  const [eq, setEq] = useState<number[]>(() => [...soundPresets[index].eq]);
  const [volume, setVolume] = useState(45);
  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [engine, setEngine] = useState<SoundLabEngine | null>(null);
  const engineRef = useRef<SoundLabEngine | null>(null);
  const mounted = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [category, setCategory] = useState("All photos");
  const [visibleCount, setVisibleCount] = useState(12);
  const filteredPhotos = photos.map((photo, i) => ({ photo, i })).filter(({ photo }) => category === "All photos" || photo.category === category);
  const preset = soundPresets[index];

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; engineRef.current?.dispose(); engineRef.current = null; };
  }, []);
  useEffect(() => { engineRef.current?.setMix(eq, volume); }, [eq, volume]);

  function stop() {
    engineRef.current?.dispose();
    engineRef.current = null;
    setEngine(null);
    setPlaying(false);
    setStarting(false);
  }
  async function togglePlayback() {
    if (playing || starting) { stop(); return; }
    setError("");
    video.current?.pause();
    let next: SoundLabEngine | null = null;
    try {
      next = new SoundLabEngine(preset);
      engineRef.current = next;
      next.setMix(eq, volume);
      setStarting(true);
      await next.start();
      if (!mounted.current || engineRef.current !== next) { next.dispose(); return; }
      setEngine(next);
      setPlaying(true);
      setStarting(false);
    } catch {
      next?.dispose();
      if (engineRef.current !== next) return;
      engineRef.current = null;
      if (mounted.current) {
        setStarting(false);
        setPlaying(false);
        setError("Audio playback is unavailable in this browser. Check your audio settings and try again.");
      }
    }
  }
  function selectPreset(i: number) {
    setIndex(i);
    setEq([...soundPresets[i].eq]);
    engineRef.current?.setPreset(soundPresets[i]);
  }
  function openPhoto(i: number) { setPhotoIndex(i); dialog.current?.showModal(); }
  function shiftPhoto(delta: number) {
    setPhotoIndex(i => {
      const position = filteredPhotos.findIndex(item => item.i === i);
      return filteredPhotos[(position + delta + filteredPhotos.length) % filteredPhotos.length]?.i ?? i;
    });
  }

  return <main className="lab-page">
    <div className="audio-container">
      <div className="lab-intro">
        <p className="audio-kicker"><span className="audio-indicator"/> Bassaddict listening experience</p>
        <h1>Sound <span>Lab.</span></h1>
        <p>Explore four listening styles, shape the mix and discover equipment for your next car audio build.</p>
      </div>
      <section className="lab-workbench" aria-label="Interactive sound simulator">
        <div className="lab-stage">
          <div className="lab-stage-image" style={{ backgroundImage: `url("${preset.image}")` }} role="img" aria-label={preset.imageAlt}/>
          <div className="lab-stage-copy">
            <p className="audio-kicker">Listening preset · 0{index + 1}</p>
            <h2>{preset.name}</h2>
            <p>{preset.description}</p>
            <div className="lab-meta"><span>{preset.style}</span><span>{preset.bpm} BPM</span></div>
          </div>
          <div className="lab-transport">
            <button className="lab-play" onClick={togglePlayback} aria-label={playing || starting ? "Stop preview" : "Play preview"}>
              {playing || starting ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}
            </button>
            <Spectrum engine={engine}/>
            <span className="lab-transport-label">{starting ? "Starting" : playing ? "Playing" : "Preview"}</span>
          </div>
          {error && <p role="alert" className="lab-error">{error}</p>}
        </div>
        <div className="lab-controls">
          <div className="lab-control-title"><SlidersHorizontal size={19}/><h3>Mix controls</h3></div>
          <p>Adjust the tone of the preview.</p>
          {(["Bass", "Mid", "Treble"] as const).map((label, i) => <label className="lab-slider" key={label}>
            <span>{label}<b>{eq[i] > 0 ? "+" : ""}{eq[i]} dB</b></span>
            <input type="range" min="-12" max="12" step="1" value={eq[i]} onChange={e => setEq(old => old.map((v, j) => i === j ? Number(e.target.value) : v))}/>
          </label>)}
          <label className="lab-slider"><span><Volume2 size={15}/> Volume<b>{volume}%</b></span>
            <input type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))}/>
          </label>
          <button className="lab-reset" onClick={() => { setEq([...preset.eq]); setVolume(45); }}><RotateCcw size={15}/> Reset mix</button>
        </div>
      </section>
      <p className="lab-disclaimer" role="status">Original synthesized rhythm previews. Playback depends on your device and does not simulate a specific product or vehicle. Start at a comfortable volume.</p>
      <section className="lab-section">
        <div className="section-heading"><div><p className="audio-kicker">Choose a groove</p><h2>Listening presets</h2></div></div>
        <div className="lab-preset-grid">
          {soundPresets.map((p, i) => <button className="lab-preset" key={p.id} aria-pressed={i === index} onClick={() => selectPreset(i)}>
            <AudioLines size={22}/><span><small>{p.style}</small><strong>{p.name}</strong></span><span className="lab-preset-number">0{i + 1}</span>
          </button>)}
        </div>
      </section>
      <section className="lab-section">
        <div className="section-heading"><div><p className="audio-kicker">From listening to planning</p><h2>Equipment to explore</h2></div>
          <Link href={`/build?goal=${encodeURIComponent(preset.goal)}`} className="text-action">Build this system <ArrowRight size={17}/></Link>
        </div>
        <p className="audio-muted">Suggestions for {preset.goal.toLowerCase()}. Confirm specifications, availability and fitment with the workshop.{catalogFallback ? " Showing the local catalog snapshot." : ""}</p>
        <div className="lab-recommendations">
          {(recommendations[preset.id] || []).map(({ product, reasons }) => <Link href={`/products/${encodeURIComponent(product.slug)}`} className="lab-recommendation" key={product.slug}>
            <div className="lab-recommendation-image">{product.primary_image ? <img src={product.primary_image.image_url} alt="" loading="lazy"/> : <AudioLines size={35}/>}</div>
            <div><small>{product.brand} · {product.model_number || product.category.name}</small><strong>{product.name}</strong>
              <span>{reasons.slice(0, 2).join(" · ")}</span>
              {findSpec(product.specifications, "rms") !== "Unknown" && <span>RMS {findSpec(product.specifications, "rms")}</span>}
            </div><ArrowRight size={18}/>
          </Link>)}
        </div>
        {!(recommendations[preset.id] || []).length && <p className="audio-muted">No matching catalog items are available to show. <Link href="/build">Ask the workshop for advice.</Link></p>}
      </section>
      <section className="lab-section">
        <div className="section-heading"><div><p className="audio-kicker">Inside the showroom</p><h2>Amplifier unboxing</h2></div></div>
        <div className="lab-video-layout">
          <video ref={video} onPlay={stop} controls playsInline preload="none" poster="/images/sound-lab/unboxing-poster.webp" aria-label="Taramps amplifier unboxing video">
            <source src="/videos/sound-lab/amplifier-unboxing.mp4" type="video/mp4"/>
            Your browser does not support video playback.
          </video>
          <div><p className="audio-kicker">Showroom video</p><h3>Equipment in hand</h3>
            <p>See the amplifier unpacked and view its controls up close. Explore more equipment photos below.</p>
            <Link className="text-action" href="/products">Browse equipment <ArrowRight size={17}/></Link>
          </div>
        </div>
      </section>
      <section className="lab-section">
        <div className="section-heading"><div><p className="audio-kicker">Equipment gallery</p><h2>Showroom close-ups</h2></div></div>
        <div className="lab-gallery-filters" aria-label="Filter showroom photos">
          {categories.map(item => <button key={item} aria-pressed={item === category} onClick={() => { setCategory(item); setVisibleCount(12); }}>{item}</button>)}
        </div>
        <div className="lab-photo-grid">{filteredPhotos.slice(0, visibleCount).map(({ photo, i }) => <button key={photo.src} onClick={() => openPhoto(i)} className="lab-photo">
          <div><img src={photo.src} alt={photo.alt} loading="lazy"/><Expand size={17}/></div><strong>{photo.label}</strong>
        </button>)}</div>
        {visibleCount < filteredPhotos.length && <button className="lab-more-photos" onClick={() => setVisibleCount(n => n + 12)}>Show more photos ({filteredPhotos.length - visibleCount} remaining)</button>}
      </section>
    </div>
    <dialog aria-label="Showroom photo gallery" className="lab-dialog" ref={dialog} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      onKeyDown={e => { if (e.key === "ArrowLeft") shiftPhoto(-1); if (e.key === "ArrowRight") shiftPhoto(1); }}>
      <div className="lab-dialog-content">
        <button className="lab-dialog-close" aria-label="Close photo gallery" onClick={() => dialog.current?.close()}><X size={22}/></button>
        <img src={photos[photoIndex].src} alt={photos[photoIndex].alt}/>
        <div className="lab-dialog-nav"><button aria-label="Previous photo" onClick={() => shiftPhoto(-1)}><ChevronLeft/></button>
          <span>{photos[photoIndex].label} · {filteredPhotos.findIndex(item => item.i === photoIndex) + 1} / {filteredPhotos.length}</span>
          <button aria-label="Next photo" onClick={() => shiftPhoto(1)}><ChevronRight/></button></div>
      </div>
    </dialog>
  </main>;
}
