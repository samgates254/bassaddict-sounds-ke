"use client";

import { useState } from "react";
import { Gauge, MessageCircle } from "lucide-react";
import { WiringDiagram } from "@/components/wiring-diagram";
import { calculateMatch } from "@/lib/audio-engineering";
import { AttachSavedCalculation, type SystemChoiceProps } from "@/components/attach-saved-calculation";
import { useCart } from "@/context/cart-context";

export function AudioMatcher(props:SystemChoiceProps) {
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
      <p className="audio-muted">These are equivalent-load schematics. Each Z represents one coil or one complete subwoofer, as labelled. Confirm terminal polarity and wiring with the installer.</p>
      <div className="wiring-diagrams">
        <WiringDiagram count={Number(coils)} connection={coilWire} label="Voice coils per subwoofer"/>
        <WiringDiagram count={Number(subs)} connection={subWire} label="Complete subwoofers"/>
      </div>
    </details>
    <div className="audio-result" aria-live="polite">
      <strong>{load} Ω estimated load</strong>
      <p data-tone={result.loadStatus === "below" ? "red" : result.loadStatus === "within" ? "green" : "amber"}>{result.loadStatus === "below" ? "Load below amplifier limit. Do not use this wiring." : result.loadStatus === "within" ? "Load within entered amplifier limit." : "Enter the amplifier minimum load."}</p>
      <p data-tone={result.powerStatus === "exceeds" ? "amber" : "neutral"}>Combined speaker RMS {result.totalRms ?? "unknown"} W. {result.powerStatus === "exceeds" ? "Amplifier rating exceeds speaker rating." : result.powerStatus === "within" ? "Amplifier rating is within the combined speaker rating." : "Enter both RMS ratings."}</p>
      <p>Installer review required for wiring, gain and actual amplifier ratings.</p>
    </div>
    <button className="studio-secondary mt-4" type="button" onClick={()=>{attachNote(summary);openCart();}}><MessageCircle size={17}/> Attach to quote brief</button>
    <AttachSavedCalculation {...props} entry={{kind:"RMS and impedance",summary}} disabled={result.load===null}/>
  </section>;
}
