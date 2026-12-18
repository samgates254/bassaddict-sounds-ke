import type { ProductListItem } from "./api/types.ts";
import { calculateMatch } from "./audio-engineering.ts";
import { findSpec, specEntries } from "./specifications.ts";

type Wiring = "series" | "parallel";

// Accept explicit continuous watt values only. Peak ratings and ranges are excluded.
function watts(value:string):number|null {
  const match=value.trim().match(/^(\d+(?:\.\d+)?)\s*W(?:atts?)?(?:\s*(?:RMS|NOM|continuous))?(?:\s*[x×]\s*\d+\s*(?:channels?)?)?\s*$/i);
  const n=match?Number(match[1]):0;
  return n>0&&Number.isFinite(n)?n:null;
}
export function subwooferCoils(specifications:unknown):{coils:number;ohms:number}|null {
  for(const [key,value] of specEntries(specifications)){
    if(!/voice coil|impedance/i.test(key))continue;
    const match=value.match(/\b(single|dual)\s+(\d+(?:\.\d+)?)\s*(?:ohms?|Ω)/i)
      || value.match(/(\d+(?:\.\d+)?)\s*(?:ohms?|Ω)\s*(SVC|DVC)\b/i);
    if(!match)continue;
    const first=/^(single|dual)$/i.test(match[1]);
    const count=first?match[1]:match[2];
    const ohms=Number(first?match[2]:match[1]);
    if(ohms>0&&Number.isFinite(ohms))return {coils:/dual|dvc/i.test(count)?2:1,ohms};
  }
  return null;
}
export function amplifierRmsAtLoad(specifications:unknown,load:number|null):number|null {
  if(load===null||!Number.isFinite(load)||load<=0)return null;
  for(const [key,value] of specEntries(specifications)){
    if(!/rms|continuous/i.test(key)||/bridg|peak|max|current/i.test(key))continue;
    const rating=key.match(/\(\s*(\d+(?:\.\d+)?)\s*(?:ohms?|Ω)\s*\)/i);
    if(rating&&Math.abs(Number(rating[1])-load)<0.0001){
      const power=watts(value);
      if(power!==null)return power;
    }
  }
  return null;
}
export function systemMatch(sub:ProductListItem,amp:ProductListItem,quantity:number,coilWiring:Wiring,subWiring:Wiring){
  if(/\bactive\b|\bpowered\b|underseat/i.test(sub.name))return null;
  const coils=subwooferCoils(sub.specifications);
  const speakerRms=watts(findSpec(sub.specifications,"rms"));
  if(!coils||!Number.isInteger(quantity)||quantity<1||quantity>16)return null;
  const base={coilOhms:coils.ohms,coils:coils.coils,subs:quantity,coilWiring,subWiring,speakerRms,ampRms:null,minOhms:null};
  const load=calculateMatch(base).load;
  const ampRms=amplifierRmsAtLoad(amp.specifications,load);
  const result=calculateMatch({...base,ampRms});
  return {...result,ampRms,coils:coils.coils,coilOhms:coils.ohms};
}

export function replaceCompatibilityNote(notes:string,estimate:string):string {
  const remaining=notes.split("\n").filter(line=>!line.startsWith("Compatibility estimate:")).join("\n").trim();
  return [remaining.slice(0,Math.max(0,4998-estimate.length)),estimate].filter(Boolean).join("\n\n").slice(0,5000);
}
