import type { ProductListItem } from "./api/types";
import { findSpec } from "./specifications.ts";

const priorities: Record<string, string[]> = {
  "Daily Driver": ["speaker", "head unit"],
  "Deep Bass": ["subwoofer", "amplifier", "enclosure"],
  "Sound Quality": ["component", "processor", "speaker", "amplifier"],
  "High Output": ["amplifier", "subwoofer", "speaker"],
  "Balanced System": ["speaker", "subwoofer", "amplifier", "head unit"],
  "Competition-Oriented Build": ["subwoofer", "amplifier", "component", "processor", "enclosure"],
  "Premium Custom Build": ["component", "subwoofer", "processor", "amplifier", "enclosure"],
};
const kinds: [string, RegExp][] = [
  ["subwoofer", /subwoofer|sub[- ]?woofer|bass driver/i],
  ["amplifier", /amplifier|mono amp|power amp|\bamp\b/i],
  ["component", /component/i],
  ["processor", /\bdsp\b|processor|crossover|equalizer/i],
  ["enclosure", /enclosure|sub box/i],
  ["head unit", /head unit|car radio|receiver|car stereo/i],
  ["speaker", /speaker|coaxial|midrange|tweeter/i],
  ["wiring", /wiring kit|cable kit|power kit/i],
];
export function equipmentKind(p:ProductListItem) {
  if (/\b(?:subwoofer|mono|power|[1-9][ -]channel)\s+amplifier\b/i.test(p.name)) return "amplifier";
  return kinds.find(([,pattern])=>pattern.test(p.name))?.[0]
    || kinds.find(([,pattern])=>pattern.test(p.category.name))?.[0] || "";
}
export function recommendEquipment(products:ProductListItem[], options:{
  goal:string;budget:string;installation:string[];verifiedSlugs:string[];
  existingEquipment?:Partial<Record<"head_unit"|"speakers"|"amplifier"|"subwoofer"|"dsp",string>>;
}) {
  const order=priorities[options.goal]||[];
  const ceiling=options.budget==="Under KSh 20,000"?20000:options.budget==="KSh 20,000–50,000"?50000:options.budget==="KSh 50,000–100,000"?100000:/^KSh [1-9][0-9]{0,8}$/.test(options.budget)?Number(options.budget.slice(4)):Infinity;
  const verified=new Set(options.verifiedSlugs);
  const ranked=products.flatMap(product=>{
    const kind=equipmentKind(product);
    const rank=order.indexOf(kind);
    if(rank<0||product.stock_status==="OUT_OF_STOCK")return [];
    const price=product.price_type==="FIXED"&&product.public_price!==null?Number(product.public_price):null;
    if(price!==null&&Number.isFinite(price)&&price>ceiling)return [];
    const reasons=[`${kind[0].toUpperCase()+kind.slice(1)} for ${options.goal}`];
    const existingKey=({ "head unit":"head_unit",speaker:"speakers",component:"speakers",amplifier:"amplifier",subwoofer:"subwoofer",processor:"dsp" } as Record<string,keyof NonNullable<typeof options.existingEquipment>>)[kind];
    const alreadyInstalled=Boolean(existingKey&&options.existingEquipment?.[existingKey]?.trim());
    if(alreadyInstalled)reasons.push("Review whether your existing equipment can be retained");
    if(verified.has(product.slug))reasons.push("Verified vehicle fitment record");
    if(price!==null&&Number.isFinite(price)&&Number.isFinite(ceiling))reasons.push("Item within stated budget ceiling");
    else if(price===null)reasons.push("Price needs a quote");
    if(product.stock_status==="CHECK"||product.stock_status==="ON_ORDER")reasons.push("Confirm availability");
    if(findSpec(product.specifications,"rms")==="Unknown"||findSpec(product.specifications,"impedance")==="Unknown")reasons.push("RMS or impedance needs confirmation");
    if(options.installation.includes("Custom enclosure")&&kind==="subwoofer")reasons.push("Review enclosure design with installer");
    if(options.installation.includes("DSP tuning")&&kind==="processor")reasons.push("Relevant to requested DSP tuning");
    return [{product,kind,reasons,rank:rank*10+Number(alreadyInstalled)*4-Number(verified.has(product.slug))*3-Number(product.stock_status==="IN_STOCK")-Number(findSpec(product.specifications,"rms")!=="Unknown")}];
  }).sort((a,b)=>a.rank-b.rank);
  // Show complementary equipment before additional alternatives of the same type.
  const groups=order.map(kind=>ranked.filter(r=>r.kind===kind));
  const diversified=Array.from({length:Math.max(0,...groups.map(g=>g.length))},(_,i)=>groups.flatMap(g=>g[i]?[g[i]]:[])).flat();
  return diversified.map(({product,kind,reasons})=>({product,kind,reasons}));
}
