"use client";
import { useState } from "react";
import { useCart } from "@/context/cart-context";
const tools=[
 ["Impedance network",["Impedances (Ω), comma separated"]],
 ["Speaker size conversion",["Millimetres"]],
 ["Enclosure volume",["Internal length (cm)","Internal width (cm)","Internal height (cm)","Displacement (litres)"]],
 ["Electrical current estimate",["Amplifier output (W RMS)","Supply voltage (V)","Efficiency (%)"]],
] as const;
export function TechnicalCalculators(){
 const [tool,setTool]=useState(0);
 const [values,setValues]=useState<string[]>([]);
 const [mode,setMode]=useState<"series"|"parallel">("series");
 const {attachNote,openCart}=useCart();
 const nums=values.map(Number);
 let result="";
 if(tool===0){const z=(values[0]||"").split(",").map(s=>Number(s.trim()));if(z.length&&z.every(n=>Number.isFinite(n)&&n>0))result=(mode==="series"?z.reduce((a,b)=>a+b,0):1/z.reduce((a,b)=>a+1/b,0)).toFixed(2)+" Ω";}
 if(tool===1&&nums[0]>0)result=(nums[0]/25.4).toFixed(2)+" inches";
 if(tool===2&&nums.length===4&&nums.slice(0,3).every(n=>n>0)&&values[3]!==""&&nums[3]>=0){const v=nums[0]*nums[1]*nums[2]/1000-nums[3];if(v>0)result=v.toFixed(2)+" litres";}
 if(tool===3&&nums.length===3&&nums.every(n=>n>0)&&nums[2]<=100)result=(nums[0]/(nums[1]*nums[2]/100)).toFixed(2)+" A";
 return <section className="audio-panel"><p className="audio-kicker">Technical tools</p><h2>Audio calculators</h2>
 <label className="audio-label">Calculator<select value={tool} onChange={e=>{setTool(Number(e.target.value));setValues([]);}}>{tools.map(([name],i)=><option value={i} key={name}>{name}</option>)}</select></label>
 {tool===0&&<label className="audio-label">Connection<select value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="series">Series</option><option value="parallel">Parallel</option></select></label>}
 <div className="audio-fields">{tools[tool][1].map((label,i)=><label key={label}>{label}<input value={values[i]||""} inputMode="decimal" onChange={e=>setValues(old=>{const next=[...old];next[i]=e.target.value;return next;})}/></label>)}</div>
 <div className="audio-result" aria-live="polite"><strong>{result||"Enter valid values"}</strong><p>{["Assumes ideal resistive loads. Loudspeaker impedance varies with frequency.","Nominal sizes may differ from actual mounting dimensions.","Rectangular internal dimensions only. Subtract driver, bracing and port displacement.","Estimated DC input current at the entered efficiency and output. Actual draw varies."][tool]} Have an installer verify the design.</p></div>
 <button className="audio-outline" disabled={!result} onClick={()=>{attachNote(tools[tool][0]+": "+values.join(", ")+" — "+result+" (estimate)");openCart();}}>Attach to quote brief</button></section>;
}
