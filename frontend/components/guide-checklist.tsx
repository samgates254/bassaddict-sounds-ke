"use client";
import { useState } from "react";

export function GuideChecklist({items}:{items:string[]}) {
  const [checked,setChecked]=useState<number[]>([]);
  if(!items.length)return null;
  return <section className="audio-panel guide-checklist">
    <p className="audio-kicker">Workshop preparation</p><h2>Before you enquire</h2>
    <p className="audio-muted" role="status">{checked.length} of {items.length} checks completed</p>
    {items.map((item,i)=><label key={item}><input type="checkbox" checked={checked.includes(i)}
      onChange={e=>setChecked(old=>e.target.checked?[...old,i]:old.filter(n=>n!==i))}/><span>{item}</span></label>)}
    <button className="audio-outline" disabled={!checked.length} onClick={()=>setChecked([])}>Reset checklist</button>
  </section>;
}
