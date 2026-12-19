"use client";
import { useState } from "react";
import { calculateTechnical, type TechnicalTool, type SpeakerSizeUnit } from "@/lib/technical-calculations";
import { AttachSavedCalculation, type SystemChoiceProps } from "@/components/attach-saved-calculation";
import { useCart } from "@/context/cart-context";
const tools=[
 ["Impedance network",["Impedances (Ω), comma separated"]],
 ["Speaker size conversion",["Millimetres"]],
 ["Enclosure volume",["Internal length (cm)","Internal width (cm)","Internal height (cm)","Displacement (litres)"]],
 ["Electrical current estimate",["Amplifier output (W RMS)","Supply voltage (V)","Efficiency (%)"]],
] as const;
export function TechnicalCalculators({initialTool=0,...props}:SystemChoiceProps & {initialTool?:TechnicalTool}){
 const [tool,setTool]=useState<number>(initialTool);
 const [values,setValues]=useState<string[]>([]);
 const [mode,setMode]=useState<"series"|"parallel">("series");
 const [sizeUnit,setSizeUnit]=useState<SpeakerSizeUnit>("mm");
 const {attachNote,openCart}=useCart();
 const result=calculateTechnical(tool as TechnicalTool,values,mode,sizeUnit);
 const summary=tools[tool][1].map((label,i)=>(tool===1?"Speaker size ("+sizeUnit+")":label)+": "+(values[i]||"unknown")).join("; ")+(tool===0?"; "+mode:"")+" = "+result;
 const kind=tools[tool][0] as "Impedance network"|"Speaker size conversion"|"Enclosure volume"|"Electrical current estimate";
 return <section className="audio-panel" id="calculators"><p className="audio-kicker">Technical tools</p><h2>Audio calculators</h2>
 <label className="audio-label">Calculator<select aria-label="Calculator" value={tool} onChange={e=>{setTool(Number(e.target.value));setValues([]);}}>{tools.map(([name],i)=><option value={i} key={name}>{name}</option>)}</select></label>
 {tool===0&&<label className="audio-label">Connection<select aria-label="Connection" value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="series">Series</option><option value="parallel">Parallel</option></select></label>}
 {tool===1&&<label className="audio-label">Convert from<select aria-label="Speaker size input unit" value={sizeUnit} onChange={e=>{setSizeUnit(e.target.value as SpeakerSizeUnit);setValues([]);}}><option value="mm">Millimetres</option><option value="in">Inches</option></select></label>}
 <div className="audio-fields">{tools[tool][1].map((label,i)=><label key={label}>{tool===1?(sizeUnit==="mm"?"Millimetres":"Inches"):label}<input value={values[i]||""} inputMode="decimal" maxLength={500} onChange={e=>setValues(old=>{const next=[...old];next[i]=e.target.value;return next;})}/></label>)}</div>
 <div className="audio-result" aria-live="polite"><strong>{result||"Enter valid values"}</strong><p>{["Assumes ideal resistive loads. Loudspeaker impedance varies with frequency.","Nominal sizes may differ from actual mounting dimensions.","Rectangular internal dimensions only. Subtract driver, bracing and port displacement.","Estimated DC input current at the entered efficiency and output. Actual draw varies."][tool]} Have an installer verify the design.</p></div>
 <button className="audio-outline" disabled={!result} onClick={()=>{attachNote(kind+": "+summary+" (estimate)");openCart();}}>Attach to quote brief</button><AttachSavedCalculation {...props} entry={{kind,summary:summary.slice(0,1500)}} disabled={!result}/></section>;
}
