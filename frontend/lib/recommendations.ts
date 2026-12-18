import type { ProductListItem } from "./api/types";
import { findSpec } from "./specifications.ts";
import { storefrontProduct } from "./catalog-verification.ts";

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
export function budgetCeiling(budget:string):number|null {
  if(budget==="Under KSh 20,000")return 19999.99;
  if(budget==="KSh 20,000–50,000")return 50000;
  if(budget==="KSh 50,000–100,000")return 100000;
  if(/^KSh [1-9][0-9]{0,8}$/.test(budget))return Number(budget.slice(4));
  return null;
}

function confirmedPrice(product:ProductListItem):number|null {
  if(product.public_price_verified!==true||product.price_type!=="FIXED"||!product.public_price?.trim())return null;
  const amount=Number(product.public_price);
  return Number.isFinite(amount)&&amount>0?amount:null;
}

export function recommendEquipment(products:ProductListItem[], options:{
  goal:string;budget:string;installation:string[];verifiedSlugs:string[];
  existingEquipment?:Partial<Record<"head_unit"|"speakers"|"amplifier"|"subwoofer"|"dsp",string>>;
}) {
  const order=priorities[options.goal]||[];
  const ceiling=budgetCeiling(options.budget)??Infinity;
  const verified=new Set(options.verifiedSlugs);
  const ranked=products.map(storefrontProduct).flatMap(product=>{
    const kind=equipmentKind(product);
    const rank=order.indexOf(kind);
    if(rank<0||product.stock_status==="OUT_OF_STOCK")return [];
    const price=confirmedPrice(product);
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

export function systemBudgetStatus(products:ProductListItem[], selected:{slug:string;quantity:number}[], budget:string) {
  const ceiling=budgetCeiling(budget);
  const bySlug=new Map(products.map(p=>[p.slug,p]));
  let knownCost=0, unknownPrices=false;
  for(const item of selected){
    const product=bySlug.get(item.slug);
    const price=product?confirmedPrice(product):null;
    if(price===null||!Number.isInteger(item.quantity)||item.quantity<1){unknownPrices=true;continue;}
    knownCost+=price*item.quantity;
  }
  return {knownCost,unknownPrices,overBudget:ceiling!==null&&knownCost>ceiling,ceiling};
}

/** Preview the actual change a workshop package would make to the current brief. */
export function previewEquipmentPackage(products:ProductListItem[], slugs:string[],
  selected:{slug:string;quantity:number}[], budget:string) {
  const bySlug=new Map(products.map(p=>[p.slug,storefrontProduct(p)]));
  const included=new Set(selected.map(i=>i.slug));
  const additions:ProductListItem[]=[];
  const skipped:{slug:string;reason:string}[]=[];
  for(const slug of new Set(slugs)){
    const product=bySlug.get(slug);
    if(!product)skipped.push({slug,reason:"No longer in catalog"});
    else if(included.has(slug))skipped.push({slug,reason:"Already in your system"});
    else if(product.stock_status==="OUT_OF_STOCK")skipped.push({slug,reason:"Out of stock"});
    else {additions.push(product);included.add(slug);}
  }
  const status=systemBudgetStatus(products,[...selected,...additions.map(p=>({slug:p.slug,quantity:1}))],budget);
  return {additions,skipped,...status};
}

/** Screen a complementary shortlist against the known equipment cost of the whole brief.
 * Unpriced equipment remains eligible, with an explicit incomplete-budget warning.
 */
export function recommendSystem(products:ProductListItem[], options:Parameters<typeof recommendEquipment>[1],
  selected:{slug:string;quantity:number}[], limit=4) {
  const status=systemBudgetStatus(products,selected,options.budget);
  const bySlug=new Map(products.map(p=>[p.slug,p]));
  const selectedSlugs=new Set(selected.map(i=>i.slug));
  const selectedKinds=new Set(selected.flatMap(i=>{const p=bySlug.get(i.slug);return p?[equipmentKind(p)]:[];}));
  let {knownCost,unknownPrices}=status;
  const {ceiling,overBudget}=status;
  const suggestions:ReturnType<typeof recommendEquipment>=[];
  if(!overBudget)for(const candidate of recommendEquipment(products,options)){
    if(suggestions.length>=limit)break;
    if(selectedSlugs.has(candidate.product.slug)||selectedKinds.has(candidate.kind))continue;
    const price=confirmedPrice(candidate.product);
    if(price!==null&&ceiling!==null&&knownCost+price>ceiling)continue;
    if(price===null)unknownPrices=true;
    else knownCost+=price;
    selectedKinds.add(candidate.kind);
    suggestions.push(candidate);
  }
  return {suggestions,unknownPrices,overBudget,hasCeiling:ceiling!==null};
}
