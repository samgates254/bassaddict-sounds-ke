"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, AudioLines, Car, Check, ClipboardCopy, Gauge, MessageCircle, RotateCcw, SlidersHorizontal, Volume2 } from "lucide-react";
import type { ProductListItem } from "@/lib/api/types";
import { estimatedLoad } from "@/lib/studio-load";
import { whatsappHref } from "@/lib/whatsapp";
import { stockLabel } from "@/lib/format";

export function StudioHero({ products }: { products: ProductListItem[] }) {
  const featured = products.find(p => p.featured && p.primary_image) || products.find(p => p.primary_image);
  return (
    <section className="studio-hero">
      <div className="site studio-hero-grid">
        <div className="studio-hero-copy">
          <p className="studio-eyebrow"><span className="studio-dot" /> Nairobi · Car audio specialists</p>
          <h1>Find your sound.<br /><span>Build your system.</span></h1>
          <p className="studio-lede">Explore car audio equipment, plan your setup and get a tailored installation quote from Bassaddict Sounds.</p>
          <div className="studio-actions">
            <a className="studio-primary" href="#build-section">Build your system <ArrowRight size={18} /></a>
            <a className="studio-secondary" href="#catalogue">Browse equipment <ArrowDown size={18} /></a>
          </div>
          <div className="studio-hero-note"><AudioLines size={18} /> Equipment · System planning · Installation</div>
        </div>
        <div className="studio-hero-visual">
          {featured?.primary_image ? (
            <>
              {/* Catalog image URLs are supplied by the owner. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={featured.primary_image.image_url} alt={featured.primary_image.alt_text || featured.name} />
              <div className="studio-feature-caption">
                <div><p className="studio-eyebrow">Featured equipment</p><strong>{featured.name}</strong></div>
                <Link href={`/products/${featured.slug}`} aria-label={`View ${featured.name}`}><ArrowRight size={20} /></Link>
              </div>
            </>
          ) : <div className="studio-empty-visual"><AudioLines size={64} /><p>Explore the system builder</p></div>}
        </div>
      </div>
    </section>
  );
}

const goals = ["Daily driving", "Deep bass", "Sound quality", "High output"] as const;
const budgets = ["Under KSh 20,000", "KSh 20,000–50,000", "KSh 50,000–100,000", "Over KSh 100,000", "Need advice"];
type Brief = { vehicle: string; goal: string; budget: string; items: string[]; install: boolean };
const initial: Brief = { vehicle: "", goal: goals[0], budget: budgets[4], items: [], install: true };
const storageKey = "bassaddict-studio-brief-v1";

export function AudioStudio({ products, whatsappNumber }: { products: ProductListItem[]; whatsappNumber: string }) {
  const [brief, setBrief] = useState<Brief>(initial);
  const [compare, setCompare] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [rms, setRms] = useState("");
  const [ampRms, setAmpRms] = useState("");
  const [load, setLoad] = useState("4");
  const [minLoad, setMinLoad] = useState("2");
  const [wiring, setWiring] = useState("single");
  const [coils, setCoils] = useState("1");
  const [subs, setSubs] = useState("1");
  const [specs, setSpecs] = useState<Record<string, unknown>>({});
  const [preferredDate, setPreferredDate] = useState("");
  const [service, setService] = useState("Installation");
  const [restoreAvailable, setRestoreAvailable] = useState(false);
  useEffect(() => {
    try { setRestoreAvailable(Boolean(localStorage.getItem(storageKey))); } catch { /* Storage may be unavailable. */ }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    compare.forEach(async slug => {
      try {
        const response = await fetch(`/api/studio-products/${encodeURIComponent(slug)}`, { signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json();
        setSpecs(previous => ({ ...previous, [slug]: data.specifications }));
      } catch { /* Leave unavailable specifications unverified. */ }
    });
    return () => controller.abort();
  }, [compare]);
  const visible = useMemo(() => products.filter(p => [p.name, p.brand, p.category?.name, p.model_number].join(" ").toLowerCase().includes(search.toLowerCase().trim())), [products, search]);
  const suggestions = useMemo(() => {
    const patterns: Record<string, RegExp> = {
      "Daily driving": /speaker|coaxial|head unit/i,
      "Deep bass": /subwoofer|bass/i,
      "Sound quality": /component|speaker|processor|dsp/i,
      "High output": /amplifier|midrange|tweeter/i,
    };
    return products.filter(p => patterns[brief.goal]?.test(p.category?.name || "")).slice(0, 4);
  }, [products, brief.goal]);
  const selected = brief.items.map(slug => products.find(p => p.slug === slug)).filter((p): p is ProductListItem => Boolean(p));
  const compared = compare.map(slug => products.find(p => p.slug === slug)).filter((p): p is ProductListItem => Boolean(p));
  const change = <K extends keyof Brief>(key: K, value: Brief[K]) => setBrief(b => ({ ...b, [key]: value }));
  const toggleItem = (slug: string) => change("items", brief.items.includes(slug) ? brief.items.filter(s => s !== slug) : [...brief.items, slug]);
  const toggleCompare = (slug: string) => {
    if (compare.includes(slug)) setCompare(compare.filter(s => s !== slug));
    else if (compare.length < 3) setCompare([...compare, slug]);
    else setNotice("Compare up to three products at a time.");
  };
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(brief)); setRestoreAvailable(true); setNotice("Build brief saved on this device."); }
    catch { setNotice("Unable to save on this device."); }
  };
  const restore = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      const data = raw ? JSON.parse(raw) : null;
      if (!data || typeof data.vehicle !== "string" || !goals.includes(data.goal) || !budgets.includes(data.budget) || !Array.isArray(data.items) || !data.items.every((s: unknown) => typeof s === "string") || typeof data.install !== "boolean") throw new Error();
      setBrief(data); setNotice("Saved brief restored. Check equipment availability before sending.");
    } catch { setNotice("The saved brief could not be restored."); }
  };
  const message = ["Hello Bassaddict Sounds, please quote my audio setup.", `Vehicle: ${brief.vehicle || "To confirm"}`, `Sound goal: ${brief.goal}`, `Budget: ${brief.budget}`, `Installation: ${brief.install ? "Please include" : "Equipment only"}`, `Equipment: ${selected.map(p => p.name).join(", ") || "Please recommend"}`, "Please confirm compatibility, availability and final pricing."].join("\n");
  const validPower = Number(rms) > 0 && Number(ampRms) > 0;
  const impedance = estimatedLoad(Number(load), Number(coils), Number(subs), wiring === "series" ? "series" : "parallel") ?? 0;
  const compatibleLoad = impedance >= Number(minLoad);
  return (
    <section id="build-section" className="studio-section site">
      <div className="studio-heading"><p className="studio-eyebrow">Audio studio</p><h2>Plan your system</h2><p>Choose your goals and equipment, compare options and send a complete brief to the workshop.</p></div>
      <div className="studio-workspace">
        <div className="studio-panel">
          <h3><Car size={21} /> Your vehicle and goals</h3>
          <label className="studio-field">Vehicle make, model and year
            <input value={brief.vehicle} onChange={e => change("vehicle", e.target.value)} placeholder="e.g. Toyota Axio 2016" maxLength={120} />
          </label>
          <fieldset className="studio-field"><legend>Sound goal</legend>
            <div className="studio-goals">{goals.map(goal => <button type="button" key={goal} aria-pressed={brief.goal === goal} onClick={() => change("goal", goal)}>{goal}</button>)}</div>
          </fieldset>
          <label className="studio-field">Budget
            <select value={brief.budget} onChange={e => change("budget", e.target.value)}>{budgets.map(b => <option key={b}>{b}</option>)}</select>
          </label>
          {suggestions.length > 0 && <div className="studio-suggestions">
            <h4>Explore for your goal</h4>
            <p className="studio-muted">Category suggestions. The workshop confirms fitment and budget.</p>
            {suggestions.map(p => <button type="button" key={p.slug} onClick={() => toggleItem(p.slug)}>{brief.items.includes(p.slug) ? "✓ " : "+ "}{p.name}</button>)}
          </div>}
          <label className="studio-check"><input type="checkbox" checked={brief.install} onChange={e => change("install", e.target.checked)} /> Include installation in my quote</label>
        </div>
        <div className="studio-panel">
          <h3><SlidersHorizontal size={21} /> Equipment and comparison</h3>
          <label className="studio-field">Search the catalog<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Brand, model or category" /></label>
          <div className="studio-product-list">{visible.length ? visible.map(p => (
            <div className="studio-product-row" key={p.slug}>
              <div><Link href={`/products/${p.slug}`}>{p.name}</Link><small>{p.category?.name} · {stockLabel(p.stock_status)}</small></div>
              <div className="studio-row-actions">
                <button type="button" aria-pressed={brief.items.includes(p.slug)} onClick={() => toggleItem(p.slug)}>{brief.items.includes(p.slug) ? "Added" : "Add"}</button>
                <button type="button" aria-pressed={compare.includes(p.slug)} onClick={() => toggleCompare(p.slug)}>{compare.includes(p.slug) ? "Selected" : "Compare"}</button>
              </div>
            </div>
          )) : <p className="studio-muted">No matching equipment available.</p>}</div>
          {compared.length > 0 && <div className="studio-comparison">
            <h4>Compare equipment</h4>
            <div className="studio-table-scroll"><table><thead><tr><th>Details</th>{compared.map(p => <th key={p.slug}>{p.name}</th>)}</tr></thead>
              <tbody>
                <tr><th>Brand</th>{compared.map(p => <td key={p.slug}>{p.brand || "Unknown"}</td>)}</tr>
                <tr><th>Category</th>{compared.map(p => <td key={p.slug}>{p.category?.name || "Unknown"}</td>)}</tr>
                <tr><th>Model</th>{compared.map(p => <td key={p.slug}>{p.model_number || "Unknown"}</td>)}</tr>
                <tr><th>Availability</th>{compared.map(p => <td key={p.slug}>{stockLabel(p.stock_status)}</td>)}</tr>
                <tr><th>Specifications</th>{compared.map(p => <td key={p.slug}>{renderSpecs(specs[p.slug])}</td>)}</tr>
              </tbody></table></div>
            <button type="button" className="studio-text-button" onClick={() => setCompare([])}>Clear comparison</button>
          </div>}
        </div>
        <div className="studio-panel studio-summary">
          <h3><ClipboardCopy size={21} /> Quote brief</h3>
          <p className="studio-muted">{brief.goal} · {brief.budget}</p>
          {selected.length ? <ul>{selected.map(p => <li key={p.slug}><span>{p.name}</span><button type="button" onClick={() => toggleItem(p.slug)} aria-label={`Remove ${p.name}`}>Remove</button></li>)}</ul> : <p className="studio-muted">Add equipment above or ask the workshop to recommend a setup.</p>}
          <div className="studio-actions">
            <a className="studio-primary" href={whatsappHref(whatsappNumber, message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Request quote</a>
            <button type="button" className="studio-secondary" onClick={save}>Save brief</button>
            {restoreAvailable && <button type="button" className="studio-secondary" onClick={restore}><RotateCcw size={16} /> Restore</button>}
          </div>
          <p className="studio-muted" role="status">{notice}</p>
        </div>
        <details className="studio-panel studio-checker">
          <summary><Gauge size={21} /> RMS and impedance calculator</summary>
          <p className="studio-muted">Enter verified ratings for one amplifier channel. This estimates electrical load and compares continuous power ratings. Have an installer verify wiring, stability and gain settings.</p>
          <div className="studio-input-grid">
            <label className="studio-field">Total speaker RMS (W)<input type="number" min="1" value={rms} onChange={e => setRms(e.target.value)} /></label>
            <label className="studio-field">Amp RMS at final load (W)<input type="number" min="1" value={ampRms} onChange={e => setAmpRms(e.target.value)} /></label>
            <label className="studio-field">Coil impedance (Ω)<select value={load} onChange={e => setLoad(e.target.value)}>{["1","2","4","8"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="studio-field">Amp minimum load (Ω)<select value={minLoad} onChange={e => setMinLoad(e.target.value)}>{["1","2","4","8"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="studio-field">Identical coils per sub<select value={coils} onChange={e => setCoils(e.target.value)}>{["1","2","4"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="studio-field">Identical subs<select value={subs} onChange={e => setSubs(e.target.value)}>{["1","2","3","4"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="studio-field">All coils wired<select value={wiring} onChange={e => setWiring(e.target.value)}><option value="single">Parallel</option><option value="series">Series</option></select></label>
          </div>
          <div className="studio-result"><strong>Estimated load {Number(impedance.toFixed(2))} Ω</strong><p>{compatibleLoad ? "At or above the entered minimum load." : "Below the entered minimum load. Do not use this wiring."}</p>
            {validPower && <p>{Number(ampRms) > Number(rms) ? "Amplifier rating exceeds the combined speaker rating. Limit output and verify gain." : "Amplifier rating is within the combined speaker rating. Verify clean output and gain."}</p>}
          </div>
        </details>
      </div>
      <section className="studio-gallery">
        <div><p className="studio-eyebrow">Workshop gallery</p><h3>Installation and tuning</h3></div>
        <div className="studio-gallery-grid">
          {[
            ["/images/hero/candidate-1-hero-bg.webp", "Boot installation"],
            ["/images/hero/authentic-bassaddict-tuning.webp", "In-vehicle tuning"],
            ["/images/gallery/workshop-audio-01.jpg", "Enclosure fabrication"],
          ].map(([src, title]) => <figure key={src}><a href={src} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={title} /></a><figcaption>{title}</figcaption></figure>)}
        </div>
      </section>
      <div className="studio-extra-grid">
        <section className="studio-panel">
          <p className="studio-eyebrow">Workshop visit</p>
          <h3>Request an installation slot</h3>
          <div className="studio-input-grid">
            <label className="studio-field">Service<select value={service} onChange={e => setService(e.target.value)}>{["Installation", "System tuning", "Custom enclosure", "Fitment assessment"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="studio-field">Preferred date<input type="date" value={preferredDate} onChange={e => setPreferredDate(e.target.value)} /></label>
          </div>
          <p className="studio-muted">The workshop confirms availability on WhatsApp. Your preferred date is a request.</p>
          <div className="studio-actions"><a className="studio-primary" href={whatsappHref(whatsappNumber, `Hello Bassaddict Sounds, I would like to request ${service}.\nVehicle: ${brief.vehicle || "To confirm"}\nPreferred date: ${preferredDate || "Flexible"}\nPlease confirm availability.`)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Request a slot</a></div>
        </section>
        <section className="studio-panel">
          <p className="studio-eyebrow">Workshop</p>
          <h3>Explore installation services</h3>
          <p className="studio-muted">View the workshop services and discuss your vehicle with the installation team.</p>
          <div className="studio-actions"><Link href="/services" className="studio-secondary">View services <ArrowRight size={16} /></Link></div>
        </section>
      </div>
      <div className="studio-fitment"><Volume2 size={22} /><div><h3>Vehicle fitment and installation</h3><p>Speaker mounting, enclosure space and factory integration vary by vehicle. Include your exact model and year in the quote for a workshop fitment review. <Link href="/fitment" className="text-[#A8FF00] underline">Search verified fitments</Link></p></div><Check size={18} /></div>
    </section>
  );
}

function renderSpecs(value: unknown) {
  if (!value || typeof value !== "object") return <span>Ask workshop</span>;
  const entries: [string, unknown][] = Array.isArray(value)
    ? value.filter(v => v && typeof v === "object" && "label" in v && "value" in v).map((v): [string, unknown] => [String(v.label), v.value])
    : Object.entries(value);
  if (!entries.length) return <span>Ask workshop</span>;
  return <dl>{entries.map(([key, val], i) => <div key={i}><dt>{key}</dt><dd>{typeof val === "object" ? JSON.stringify(val) : String(val ?? "Unknown")}</dd></div>)}</dl>;
}
