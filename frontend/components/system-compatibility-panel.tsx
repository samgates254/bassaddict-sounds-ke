"use client";
import { useState } from "react";
import Link from "next/link";
import type { ProductListItem } from "@/lib/api/types";
import type { CartItem } from "@/context/cart-context";
import { equipmentKind } from "@/lib/recommendations";
import { systemMatch } from "@/lib/system-compatibility";

type Wiring="series"|"parallel";
export function SystemCompatibilityPanel({products,items,onAttach}:{products:ProductListItem[];items:CartItem[];onAttach:(note:string)=>void}) {
  const [subSlug,setSubSlug]=useState("");
  const [ampSlug,setAmpSlug]=useState("");
  const [coilWiring,setCoilWiring]=useState<Wiring>("series");
  const [subWiring,setSubWiring]=useState<Wiring>("parallel");
  const selected=items.flatMap(item=>{const product=products.find(p=>p.slug===item.slug);return product?[{product,quantity:item.quantity}]:[];});
  const subs=selected.filter(({product})=>equipmentKind(product)==="subwoofer");
  const amps=selected.filter(({product})=>equipmentKind(product)==="amplifier");
  const sub=subs.find(s=>s.product.slug===subSlug)||subs[0];
  const amp=amps.find(a=>a.product.slug===ampSlug)||amps[0];
  const result=sub&&amp?systemMatch(sub.product,amp.product,sub.quantity,coilWiring,subWiring):null;
  const [attached,setAttached]=useState(false);
  function attach(){
    if(!result||!sub||!amp)return;
    onAttach(`Compatibility estimate: ${sub.quantity} × ${sub.product.name} with ${amp.product.name}. Coils in ${coilWiring}, subwoofers in ${subWiring}; estimated load ${result.load?.toFixed(2)} Ω. Combined speaker RMS: ${result.totalRms??"unknown"} W. Amp RMS at this load: ${result.ampRms??"unknown"} W. Installer must confirm minimum stable load, channel assignment and gain.`);
    setAttached(true);
  }
  if(!subs.length||!amps.length)return <p className="audio-muted">For a load estimate, select a passive subwoofer and amplifier. Check the <Link className="text-action" href="/tools">RMS and impedance tool</Link> for manual inputs.</p>;
  return <section className="audio-panel system-match-panel">
    <h3>Check selected subwoofer and amplifier</h3>
    <p className="audio-muted">Estimate identical subwoofers on one amplifier channel. This does not confirm stability or installation suitability.</p>
    <div className="audio-fields">
      <label>Subwoofer<select value={sub?.product.slug||""} onChange={e=>{setSubSlug(e.target.value);setAttached(false);}}>{subs.map(({product,quantity})=><option key={product.slug} value={product.slug}>{quantity} × {product.name}</option>)}</select></label>
      <label>Amplifier<select value={amp?.product.slug||""} onChange={e=>{setAmpSlug(e.target.value);setAttached(false);}}>{amps.map(({product})=><option key={product.slug} value={product.slug}>{product.name}</option>)}</select></label>
      <label>Coil wiring<select value={coilWiring} onChange={e=>{setCoilWiring(e.target.value as Wiring);setAttached(false);}}><option value="series">Series</option><option value="parallel">Parallel</option></select></label>
      <label>Subwoofer wiring<select value={subWiring} onChange={e=>{setSubWiring(e.target.value as Wiring);setAttached(false);}}><option value="parallel">Parallel</option><option value="series">Series</option></select></label>
    </div>
    {result?<div className="audio-result" aria-live="polite">
      <strong>{result.load?.toFixed(2)} Ω estimated load</strong>
      <p>Combined speaker RMS: {result.totalRms===null?"Unknown":result.totalRms+" W"}</p>
      <p>Amplifier RMS at this load: {result.ampRms===null?"Unknown":result.ampRms+" W per channel"}</p>
      <p data-tone="amber">{result.powerStatus==="exceeds"?"Amplifier rating exceeds combined speaker RMS. Review gain and protection.":result.powerStatus==="within"?"Compare ratings with the installer. Actual output depends on setup.":"A power comparison requires documented RMS ratings at this load."}</p>
      <p>Confirm the amplifier’s minimum stable load and channel configuration with the workshop.</p>
      <button className="audio-outline" onClick={attach} disabled={attached}>{attached?"Attached to brief":"Attach estimate to brief"}</button>
    </div>:<p className="audio-muted" role="status">The catalog does not establish a passive coil configuration for this selection. Use the <Link className="text-action" href="/tools">manual matcher</Link> with manufacturer specifications.</p>}
  </section>;
}
