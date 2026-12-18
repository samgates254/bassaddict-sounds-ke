"use client";

import { useState } from "react";
import { Gauge, MessageCircle } from "lucide-react";
import { calculateMatch } from "@/lib/audio-engineering";
import { useCart } from "@/context/cart-context";

export function AudioMatcher() {
  const [coil, setCoil] = useState("4");
  const [coils, setCoils] = useState("2");
  const [subs, setSubs] = useState("1");
  const [coilWire, setCoilWire] = useState<"series" | "parallel">("series");
  const [subWire, setSubWire] = useState<"series" | "parallel">("parallel");
  const [speaker, setSpeaker] = useState("");
  const [amp, setAmp] = useState("");
  const [minimum, setMinimum] = useState("");
  const { attachNote, openCart } = useCart();
  const number = (s: string) => s.trim() ? Number(s) : null;
  const result = calculateMatch({ coilOhms: number(coil), coils: Number(coils), subs: Number(subs), coilWiring: coilWire, subWiring: subWire, speakerRms: number(speaker), ampRms: number(amp), minOhms: number(minimum) });
  const load = result.load?.toFixed(2) ?? "Unknown";
  const summary = `Audio load estimate: ${subs} sub(s), ${coils} coil(s) each at ${coil} Ω, coils in ${coilWire}, subs in ${subWire}. Estimated load: ${load} Ω. Combined RMS: ${result.totalRms ?? "unknown"} W. Amp RMS at load: ${amp || "unknown"} W. Amp minimum: ${minimum || "unknown"} Ω. Installer review required.`;
  return <section className="audio-panel" aria-labelledby="matcher-heading">
    <p className="audio-kicker">Engineering tools</p>
    <h2 id="matcher-heading"><Gauge size={22}/> RMS &amp; impedance matcher</h2>
    <p className="audio-muted">Estimate the load for identical subwoofers on one amplifier channel. Enter continuous RMS ratings at the final load.</p>
    <div className="audio-fields">
      <label>Voice coil impedance (Ω)<select value={coil} onChange={e=>setCoil(e.target.value)}>{[1,2,4,8].map(n=><option key={n}>{n}</option>)}</select></label>
      <label>Coils per sub<select value={coils} onChange={e=>setCoils(e.target.value)}><option>1</option><option>2</option></select></label>
      <label>Identical subwoofers<select value={subs} onChange={e=>setSubs(e.target.value)}>{Array.from({length:16},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
      <label>Coil wiring<select value={coilWire} onChange={e=>setCoilWire(e.target.value as typeof coilWire)}><option value="series">Series</option><option value="parallel">Parallel</option></select></label>
      <label>Subwoofer wiring<select value={subWire} onChange={e=>setSubWire(e.target.value as typeof subWire)}><option value="series">Series</option><option value="parallel">Parallel</option></select></label>
      <label>RMS per sub (W)<input type="number" min="1" value={speaker} onChange={e=>setSpeaker(e.target.value)} placeholder="Enter rating"/></label>
      <label>Amp RMS at final load (W)<input type="number" min="1" value={amp} onChange={e=>setAmp(e.target.value)} placeholder="Enter rating"/></label>
      <label>Amp minimum stable load (Ω)<input type="number" min="0.1" step="any" value={minimum} onChange={e=>setMinimum(e.target.value)} placeholder="Enter rating"/></label>
    </div>
    <details className="wiring-guide">
      <summary>Understand series and parallel wiring</summary>
      <div className="wiring-diagrams">
        <figure><svg viewBox="0 0 240 90" role="img" aria-label="Series circuit with two loads connected in a single path">
          <g fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 45V15H55 M95 15H145 M185 15H225V75H15V45"/><rect x="55" y="5" width="40" height="20" rx="3"/><rect x="145" y="5" width="40" height="20" rx="3"/></g>
          <g fill="currentColor" fontSize="11" textAnchor="middle"><text x="75" y="19">Z1</text><text x="165" y="19">Z2</text><text x="120" y="69">Return</text></g>
        </svg><figcaption>Series adds impedances.</figcaption></figure>
        <figure><svg viewBox="0 0 240 90" role="img" aria-label="Parallel circuit with two loads on separate paths">
          <g fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 45H45V15H95 M145 15H195V75H145 M95 75H45V45 M195 45H225"/><rect x="95" y="5" width="50" height="20" rx="3"/><rect x="95" y="65" width="50" height="20" rx="3"/></g>
          <g fill="currentColor" fontSize="11" textAnchor="middle"><text x="120" y="19">Z1</text><text x="120" y="79">Z2</text></g>
        </svg><figcaption>Equal parallel loads divide impedance by their count.</figcaption></figure>
      </div>
    </details>
    <div className="audio-result" aria-live="polite">
      <strong>{load} Ω estimated load</strong>
      <p data-tone={result.loadStatus === "below" ? "red" : result.loadStatus === "within" ? "green" : "amber"}>{result.loadStatus === "below" ? "Load below amplifier limit. Do not use this wiring." : result.loadStatus === "within" ? "Load within entered amplifier limit." : "Enter the amplifier minimum load."}</p>
      <p data-tone={result.powerStatus === "exceeds" ? "amber" : "neutral"}>Combined speaker RMS {result.totalRms ?? "unknown"} W. {result.powerStatus === "exceeds" ? "Amplifier rating exceeds speaker rating." : result.powerStatus === "within" ? "Amplifier rating is within the combined speaker rating." : "Enter both RMS ratings."}</p>
      <p>Installer review required for wiring, gain and actual amplifier ratings.</p>
    </div>
    <button className="studio-secondary mt-4" type="button" onClick={()=>{attachNote(summary);openCart();}}><MessageCircle size={17}/> Attach to quote brief</button>
  </section>;
}
