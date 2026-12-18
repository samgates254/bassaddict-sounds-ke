"use client";
import { replaceCompatibilityNote } from "@/lib/system-compatibility";
import { emptyVehicle, fitmentMatch, vehicleQuery, type VehicleContext } from "@/lib/vehicle-context";
import { SystemCompatibilityPanel } from "@/components/system-compatibility-panel";
import { quoteSpecs } from "@/lib/quote-specs";

import { useEffect, useState } from "react";
import { saveSystemAction } from "@/lib/systems/actions";
import type { GarageVehicle } from "@/lib/api/garage";
import type { SavedSystemRecord, SavedCalculation } from "@/lib/api/systems";
import { findSpec } from "@/lib/specifications";
import { budgetCeiling, equipmentKind, previewEquipmentPackage, recommendSystem, systemBudgetStatus } from "@/lib/recommendations";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ClipboardCopy, MessageCircle, RotateCcw, Save } from "lucide-react";
import { useCart, type CartItem } from "@/context/cart-context";
import { CompareButton } from "@/context/compare-context";
import type { ProductListItem } from "@/lib/api/types";
import type { EquipmentPackage } from "@/lib/api/workshop";
import type { Fitment } from "@/lib/api/workshop";
import { stockLabel } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";

const goals = ["Daily Driver","Deep Bass","Sound Quality","High Output","Balanced System","Premium Custom Build","Competition-Oriented Build"];
const goalDescriptions:Record<string,string>={
  "Daily Driver":"Clear vocals and everyday balance","Deep Bass":"Low-frequency impact",
  "Sound Quality":"Detail and accurate imaging","High Output":"Loud listening with headroom",
  "Balanced System":"Versatile sound across frequencies","Premium Custom Build":"Workshop-designed installation",
  "Competition-Oriented Build":"Specialist output planning and measurement"
};
const budgets = ["Under KSh 20,000","KSh 20,000–50,000","KSh 50,000–100,000","Above KSh 100,000","Need Expert Advice"];
const installs = ["Equipment only","Professional installation","Custom enclosure","Sound deadening","DSP tuning","Vehicle fitment assessment","Head unit integration"];
const stages = ["Vehicle","Sound & budget","Equipment","Installation","Review"];
const key = "bassaddict_system_v2";
const equipmentFields=["head_unit","speakers","amplifier","subwoofer","dsp"] as const;
type ExistingEquipment=Record<typeof equipmentFields[number],string>;
const emptyEquipment:ExistingEquipment={head_unit:"",speakers:"",amplifier:"",subwoofer:"",dsp:""};
function garageEquipment(v?:GarageVehicle):ExistingEquipment {
  return v?{head_unit:v.head_unit,speakers:v.speakers,amplifier:v.amplifier,subwoofer:v.subwoofer,dsp:v.dsp}: {...emptyEquipment};
}
function validBudget(value:unknown):value is string {
  return typeof value==="string"&&(budgets.includes(value)||/^KSh [1-9][0-9]{0,8}$/.test(value));
}

export function SystemBuilder({products,whatsappNumber,packages=[],garageVehicles=[],initialGarage,initialVehicle=emptyVehicle,initialGoal="",fitments=[],restoreOnLoad=false,signedIn=false,initialSystem,systemUnavailable=false}:{packages?:EquipmentPackage[];garageVehicles?:GarageVehicle[];initialGarage?:GarageVehicle;initialVehicle?:VehicleContext;products:ProductListItem[];whatsappNumber:string;initialGoal?:string;fitments?:Fitment[];restoreOnLoad?:boolean;signedIn?:boolean;initialSystem?:SavedSystemRecord;systemUnavailable?:boolean}) {
  const cart=useCart();
  const [step,setStep]=useState(0);
  const [garageId,setGarageId]=useState<number|undefined>(initialGarage?.id);
  const [manualBudget,setManualBudget]=useState("");
  const [existing,setExisting]=useState<ExistingEquipment>(garageEquipment(initialGarage));
  const [space,setSpace]=useState("");
  const [vehicle,setVehicle]=useState({make:initialGarage?.make||initialVehicle.make,model:initialGarage?.model||initialVehicle.model,year:initialGarage?String(initialGarage.year):initialVehicle.year,variant:initialGarage?.variant||initialVehicle.variant});
  const [goal,setGoal]=useState(goals.includes(initialGoal)?initialGoal:goals[0]);
  const [budget,setBudget]=useState(budgets[4]);
  const [installation,setInstallation]=useState<string[]>([installs[1]]);
  const [notes,setNotes]=useState("");
  const [calculations,setCalculations]=useState<SavedCalculation[]>([]);
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("");
  const [notice,setNotice]=useState(systemUnavailable?"This saved system could not be opened.":"");
  const [systemName,setSystemName]=useState(initialSystem?.name||"My audio system");
  const [systemId,setSystemId]=useState<number|undefined>(initialSystem?.id);
  const [saving,setSaving]=useState(false);
  const [replace,setReplace]=useState<string|null>(null);
  const [summaryOpen,setSummaryOpen]=useState(false);

  const vehicleOptions={
    make: [...new Set(fitments.map(f=>f.make))],
    model: [...new Set(fitments.filter(f=>!vehicle.make||f.make.toLowerCase()===vehicle.make.trim().toLowerCase()).map(f=>f.model))],
    year: [...new Set(fitments.filter(f=>(!vehicle.make||f.make.toLowerCase()===vehicle.make.trim().toLowerCase())&&(!vehicle.model||f.model.toLowerCase()===vehicle.model.trim().toLowerCase())).map(f=>String(f.year)))],
    variant: [...new Set(fitments.filter(f=>(!vehicle.make||f.make.toLowerCase()===vehicle.make.trim().toLowerCase())&&(!vehicle.model||f.model.toLowerCase()===vehicle.model.trim().toLowerCase())&&(!vehicle.year||String(f.year)===vehicle.year)).map(f=>f.variant).filter(Boolean))],
  };
  const categories=[...new Set(products.map(p=>p.category.name))].sort();
  const matches=products.filter(p=>(!category||p.category.name===category)&&[p.name,p.brand,p.model_number,p.category.name,JSON.stringify(p.specifications||{})].join(" ").toLowerCase().includes(search.toLowerCase()));
  const matchedFitments=fitments.filter(f=>fitmentMatch(f,vehicle)==="exact");
  const recommendation=recommendSystem(products,{goal,budget,installation,verifiedSlugs:matchedFitments.flatMap(f=>f.equipment),existingEquipment:existing},cart.items);
  const suggested=recommendation.suggestions;
  useEffect(()=>{
    if(initialSystem){
      setGarageId(initialSystem.garage_vehicle||undefined);
      setExisting({...emptyEquipment,...initialSystem.existing_equipment});setSpace(initialSystem.installation_space||"");
      setManualBudget(/^KSh [0-9]+$/.test(initialSystem.budget)?initialSystem.budget.slice(4):"");setVehicle(initialSystem.vehicle);setGoal(initialSystem.goal);setBudget(initialSystem.budget);
      setInstallation(initialSystem.installation);setNotes(initialSystem.notes);setCalculations(initialSystem.calculations||[]);
      const restored=initialSystem.items.flatMap(i=>{
        const p=products.find(p=>p.slug===i.slug);
        return p?[{slug:p.slug,name:p.name,brand:p.brand,price:p.public_price,image_url:p.primary_image?.image_url||null,model_number:p.model_number,specs:quoteSpecs(p.specifications),quantity:i.quantity}]:[];
      });
      cart.replaceItems(restored);cart.setNotes("");
      setNotice(restored.length===initialSystem.items.length?"Saved system restored.":"Some saved equipment is no longer in the catalog.");
    } else if(restoreOnLoad&&!signedIn)restore();
    // Restore only when entering the builder.
  },[]);
  async function saveAccount(asCopy=false){
    setSaving(true);
    const result=await saveSystemAction({name:(asCopy?(systemName.trim().slice(0,95)+" copy"):(systemName.trim()||"My audio system")),garage_vehicle:garageId||null,existing_equipment:existing,installation_space:space,vehicle,goal,budget,installation,
      calculations,items:cart.items.map(i=>({slug:i.slug,quantity:i.quantity})),notes:[notes,cart.notes].filter(Boolean).join("\n").slice(0,5000)},asCopy?undefined:systemId);
    if(result.ok&&result.record){setSystemId(result.record.id);setSystemName(result.record.name);setNotice(asCopy?"System duplicated.":"System saved to your account.");}
    else setNotice(result.error||"Unable to save.");
    setSaving(false);
  }
  function replaceItem(p:ProductListItem){
    if(!replace)return;
    const old=cart.items.find(i=>i.slug===replace);
    if(old){cart.removeItem(old.slug);cart.addItem({slug:p.slug,name:p.name,brand:p.brand,price:p.public_price,image_url:p.primary_image?.image_url||null,model_number:p.model_number,specs:quoteSpecs(p.specifications)},old.quantity,false);}
    setReplace(null);setNotice("Equipment replaced.");
  }
  function add(p:ProductListItem) {cart.addItem({slug:p.slug,name:p.name,brand:p.brand,price:p.public_price,image_url:p.primary_image?.image_url||null,model_number:p.model_number,specs:quoteSpecs(p.specifications)},1,false);setNotice(`${p.name} added to your system.`);}
  function save() {try {localStorage.setItem(key,JSON.stringify({vehicle,existing_equipment:existing,installation_space:space,goal,budget,installation,notes,calculations,items:cart.items,quoteNotes:cart.notes}));setNotice("System saved on this device.");}catch{setNotice("Unable to save on this device.");}}
  function restore() {try {
    const data=JSON.parse(localStorage.getItem(key)||"null");
    if(!data || !data.vehicle || !goals.includes(data.goal)||!validBudget(data.budget)||!Array.isArray(data.items)||!Array.isArray(data.installation)) throw new Error();
    setVehicle({make:String(data.vehicle.make||"").slice(0,100),model:String(data.vehicle.model||"").slice(0,100),year:String(data.vehicle.year||"").slice(0,4),variant:String(data.vehicle.variant||"").slice(0,100)});
    setGarageId(undefined);
    setExisting(Object.fromEntries(equipmentFields.map(k=>[k,typeof data.existing_equipment?.[k]==="string"?data.existing_equipment[k].slice(0,200):""])) as ExistingEquipment);
    setSpace(typeof data.installation_space==="string"?data.installation_space.slice(0,1000):"");
    setManualBudget(/^KSh [0-9]+$/.test(data.budget)?data.budget.slice(4):"");
    setCalculations(Array.isArray(data.calculations)?data.calculations.filter((c:SavedCalculation)=>c&&typeof c.kind==="string"&&typeof c.summary==="string").slice(0,20):[]);
    setGoal(data.goal);setBudget(data.budget);setInstallation(data.installation.filter((x:string)=>installs.includes(x)));setNotes(String(data.notes||"").slice(0,1500));
    cart.replaceItems(data.items as CartItem[]);cart.setNotes(String(data.quoteNotes||"").slice(0,5000));setNotice("System restored. Confirm current availability with the workshop.");setStep(0);
  }catch{setNotice("No valid saved system found on this device.");}}
  function clear(){setCalculations([]);setExisting({...emptyEquipment});setSpace("");setManualBudget("");setGarageId(undefined);setSystemId(undefined);setSystemName("My audio system");setReplace(null);setVehicle({make:"",model:"",year:"",variant:""});setGoal(goals[0]);setBudget(budgets[4]);setInstallation([installs[1]]);setNotes("");cart.clearCart();setStep(0);setNotice("System cleared.");}
  const priced=cart.items.map(i=>({quantity:i.quantity,product:products.find(p=>p.slug===i.slug)}));
  const budgetStatus=systemBudgetStatus(products,cart.items,budget);
  const knownTotal=budgetStatus.knownCost;
  const unknownPrices=budgetStatus.unknownPrices;
  const selectedKinds=new Set(priced.flatMap(i=>i.product?[equipmentKind(i.product)]:[]));
  const reviewItems=goal==="Deep Bass"?["subwoofer","amplifier"]:goal==="Sound Quality"?["component","amplifier"]:["speaker","head unit"];
  const existingKinds=new Set([
    ...(existing.head_unit?["head unit"]:[]),
    ...(existing.speakers?["speaker"]:[]),
    ...(existing.amplifier?["amplifier"]:[]),
    ...(existing.subwoofer?["subwoofer"]:[]),
    ...(existing.dsp?["processor"]:[]),
  ]);
  const missing=reviewItems.filter(k=>!selectedKinds.has(k)&&!existingKinds.has(k));
  const brief=[ "Hello Bassaddict Sounds KE, please quote my audio system.",
    `Vehicle: ${[vehicle.make,vehicle.model,vehicle.year,vehicle.variant].filter(Boolean).join(" ")||"Workshop assessment"}`,
    `Current equipment: ${equipmentFields.filter(k=>existing[k]).map(k=>k.replaceAll("_"," ")+": "+existing[k]).join(", ")||"Not recorded"}`,
    space?`Installation space: ${space}`:"",`Sound goal: ${goal}`,`Budget: ${budget}`,`Installation: ${installation.join(", ")||"To discuss"}`,
    "Equipment:",...cart.items.map(i=>{
      const p=products.find(p=>p.slug===i.slug);
      const specs=quoteSpecs(p?.specifications);
      return `${i.quantity} × ${[i.brand,i.name].filter(Boolean).join(" ")}${i.model_number ? ` [${i.model_number}]`:""}${specs.rms?" · RMS "+specs.rms:""}${specs.impedance?" · "+specs.impedance:""}`;
    }),
    cart.items.length?"":"Please recommend equipment.", ...calculations.map(c=>c.kind+": "+c.summary+" (estimate)"), notes ? `Notes: ${notes}`:"", cart.notes,
    "Please confirm fitment, availability and final pricing."].filter(Boolean).join("\n");
  function openQuote(){
    cart.setQuote({vehicle:Object.values(vehicle).filter(Boolean).join(" "),goal,budget,installation:installation.join(", ")});
    cart.setNotes([equipmentFields.filter(k=>existing[k]).map(k=>k.replaceAll("_"," ")+": "+existing[k]).join(", "),space?"Installation space: "+space:"",notes,cart.notes].filter(Boolean).join("\n").slice(0,5000));
    cart.openCart();
  }
  async function copy(){try{await navigator.clipboard.writeText(brief);setNotice("Quotation brief copied.");}catch{setNotice("Copy unavailable. Select the review text to copy it.");}}
  function toggleInstall(s:string){setInstallation(old=>s==="Equipment only" ? (old.includes(s)?[]:[s]) : old.includes(s)?old.filter(x=>x!==s):[...old.filter(x=>x!=="Equipment only"),s]);}
  return <div className="audio-container audio-section builder">
    <p className="audio-kicker">Bassaddict Audio Studio</p><h1 className="audio-title">Build your sound system</h1>
    <p className="audio-muted">Plan your vehicle setup and prepare a workshop quotation brief.</p>
    <nav className="builder-steps" aria-label="System builder steps">{stages.map((s,i)=><button key={s} type="button" aria-current={step===i?"step":undefined} onClick={()=>setStep(i)}><span>{String(i+1).padStart(2,"0")}</span>{s}</button>)}</nav>
    <div className="builder-layout"><section className="audio-panel">
      <p className="audio-kicker">Step {step+1} of {stages.length}</p><h2>{stages[step]}</h2>
      {step===0 && <>{garageVehicles.length>0&&<label className="audio-label">Garage vehicle<select value={garageId||""} onChange={e=>{
          const v=garageVehicles.find(v=>v.id===Number(e.target.value));setGarageId(v?.id);
          if(v){setVehicle({make:v.make,model:v.model,year:String(v.year),variant:v.variant});setExisting(garageEquipment(v));}else setExisting({...emptyEquipment});
        }}><option value="">Enter a new vehicle</option>{garageVehicles.map(v=><option key={v.id} value={v.id}>{v.make} {v.model} {v.year} {v.variant}</option>)}</select></label>}
        <p className="audio-muted">Enter your exact vehicle details for a fitment review.</p><div className="audio-fields">{(["make","model","year","variant"] as const).map(f=><label key={f}>{f[0].toUpperCase()+f.slice(1)}{f==="variant"?" (optional)":""}<input list={vehicleOptions[f].length?"vehicle-"+f:undefined} value={vehicle[f]} maxLength={f==="year"?4:100} inputMode={f==="year"?"numeric":undefined} onChange={e=>{setGarageId(undefined);setVehicle(v=>({...v,[f]:f==="year"?e.target.value.replace(/\D/g,"").slice(0,4):e.target.value}));}} placeholder={{make:"Toyota",model:"Axio",year:"2016",variant:"Trim or body style"}[f]}/><datalist id={"vehicle-"+f}>{vehicleOptions[f].map(v=><option key={v} value={v}/>)}</datalist></label>)}</div>
        <details className="audio-panel"><summary>Current audio equipment and space</summary>
          <div className="audio-fields">{equipmentFields.map(k=><label key={k}>{k.replaceAll("_"," ")}<input maxLength={200} value={existing[k]} onChange={e=>setExisting(old=>({...old,[k]:e.target.value}))}/></label>)}</div>
          <label className="audio-label">Available installation space<textarea maxLength={1000} value={space} onChange={e=>setSpace(e.target.value)} placeholder="Measurements or space constraints, if known"/></label>
        </details>
        <Link className="text-action" href={`/fitment?${vehicleQuery(vehicle)}`}>Check verified fitment <ArrowRight size={16}/></Link></>}
      {step===1 && <><div className="choice-grid">{goals.map(g=><button type="button" aria-pressed={goal===g} key={g} onClick={()=>setGoal(g)}><strong>{g}</strong><small>{goalDescriptions[g]}</small></button>)}</div><h3>Equipment budget</h3><div className="choice-grid">{budgets.map(b=><button type="button" aria-pressed={budget===b} key={b} onClick={()=>{setBudget(b);setManualBudget("");}}>{b}</button>)}</div>
        <label className="audio-label">Custom budget (KSh)<input type="number" min="1" max="999999999" step="1" value={manualBudget} onChange={e=>{
          const value=e.target.value;
          if(value&&!/^[1-9][0-9]{0,8}$/.test(value))return;
          setManualBudget(value);setBudget(value?"KSh "+value:budgets[4]);
        }}/></label>
        <label className="audio-label budget-slider">Adjust exact budget
          <span className="audio-muted">{manualBudget ? "KSh "+Number(manualBudget).toLocaleString("en-KE") : "Move the slider to choose an exact amount"}</span>
          <input aria-label="Adjust budget in Kenyan shillings" type="range" min="1000" max="500000" step="1000"
            value={Math.max(1000,Math.min(500000,Math.round((Number(manualBudget)||budgetCeiling(budget)||50000)/1000)*1000))}
            aria-valuetext={`KSh ${Math.max(1000,Math.min(500000,Math.round((Number(manualBudget)||budgetCeiling(budget)||50000)/1000)*1000)).toLocaleString("en-KE")}`}
            onChange={e=>{setManualBudget(e.target.value);setBudget("KSh "+e.target.value);}}/>
          <small>Slider range KSh 1,000–500,000. Enter any exact amount above to go outside this range.</small>
        </label>
        </>}
      {step===2 && <><div className="audio-fields"><label>Search equipment<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Brand, model or specification"/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
        {packages.filter(p=>p.sound_goal===goal).map(p=>{
          const plan=previewEquipmentPackage(products,p.equipment,cart.items,budget);
          return <article className="suggestion-note" key={p.id}><h3>{p.title}</h3><p>{p.description}</p>
            {plan.additions.length>0&&<ul>{plan.additions.map(item=><li key={item.slug}>{item.name}</li>)}</ul>}
            {plan.skipped.length>0&&<ul className="audio-muted">{plan.skipped.map(item=><li key={item.slug}>{products.find(x=>x.slug===item.slug)?.name||item.slug} · {item.reason}</li>)}</ul>}
            {plan.knownCost>0&&<p>Verified equipment subtotal with this package · KSh {plan.knownCost.toLocaleString("en-KE")}</p>}
            {plan.unknownPrices&&<p>Some prices need a workshop quote.</p>}
            {plan.overBudget&&<p role="status">This package exceeds your stated budget based on verified prices.</p>}
            <button className="audio-outline" disabled={!plan.additions.length} onClick={()=>{
              plan.additions.forEach(item=>add(item));setNotice(`${plan.additions.length} package items added to your system.`);
            }}>Add {plan.additions.length} available items</button>
          </article>;
        })}
        {!search&&!category&&suggested.length>0&&<div className="suggestion-note"><strong>Suggested equipment for {goal}</strong><p>The shortlist accounts for selected equipment and verified prices. {recommendation.unknownPrices?"Some prices need a quote, so the full budget remains unconfirmed.":"The workshop confirms the final quote and installation costs."}</p><div className="suggestion-grid">{suggested.map(({product:p,reasons})=><article key={p.slug}>
          {p.primary_image&&<img src={p.primary_image.image_url} alt="" loading="lazy"/>}<div><strong>{p.name}</strong><ul>{reasons.map(r=><li key={r}>{r}</li>)}</ul></div>
          <button className="audio-outline" onClick={()=>add(p)}>Add suggestion</button>
        </article>)}</div></div>}
        {step===2&&recommendation.overBudget&&<p className="suggestion-note" role="status">Selected equipment with verified prices exceeds your budget. Review your selections or adjust the budget.</p>}
        {goal==="Premium Custom Build"&&<p className="audio-muted">Custom builds need workshop design. Include enclosure and installation preferences in your brief.</p>}
        {replace&&<div className="suggestion-note">Choose a replacement for {cart.items.find(i=>i.slug===replace)?.name}.<button className="audio-outline" onClick={()=>setReplace(null)}>Cancel replacement</button></div>}
        <div className="builder-products">{matches.length?matches.map(p=><article key={p.slug}>
          {p.primary_image?<img src={p.primary_image.image_url} alt="" loading="lazy"/>:<span className="image-placeholder">Audio</span>}
          <div><Link href={`/products/${p.slug}`}>{p.name}</Link><small>{p.brand} · {stockLabel(p.stock_status)}</small></div>
          <div className="builder-product-actions"><button className="audio-primary" onClick={()=>replace?replaceItem(p):add(p)}>{replace?"Replace":"Add"}</button><CompareButton product={p}/></div>
        </article>):<p>No matches. Clear your search or ask the workshop.</p>}</div></>}
      {step===3 && <><div className="choice-grid">{installs.map(s=><button key={s} aria-pressed={installation.includes(s)} onClick={()=>toggleInstall(s)}>{s}</button>)}</div><label className="audio-label">Additional notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={1500} placeholder="Space constraints, existing equipment or other requests"/></label></>}
      {step===4 && <><p className="audio-muted">Review and edit your brief before opening WhatsApp.</p><label className="audio-label">Quotation notes<textarea value={notes} maxLength={1500} onChange={e=>setNotes(e.target.value)} placeholder="Add or edit notes for the workshop"/></label>
        {calculations.length>0&&<section className="audio-panel"><h3>Saved calculations</h3>
          {calculations.map((c,i)=><article key={i}><strong>{c.kind}</strong><p>{c.summary}</p>
            <button className="audio-outline" onClick={()=>setCalculations(old=>old.filter((_,index)=>index!==i))}>Remove calculation</button></article>)}
          <p className="audio-muted">These estimates require installer review.</p></section>}
        <SystemCompatibilityPanel key={cart.items.map(i=>i.slug+":"+i.quantity).join("|")} products={products} items={cart.items} onAttach={note=>{cart.setNotes(replaceCompatibilityNote(cart.notes,note));setNotice("Compatibility estimate attached to the quote brief.");}}/>
        <textarea className="brief-preview" aria-label="Quotation brief preview" readOnly value={brief}/>
        <div className="audio-actions"><button className="audio-outline" onClick={copy}><ClipboardCopy size={17}/> Copy brief</button><button className="audio-outline" onClick={openQuote}>Edit in quote workspace</button><a className="audio-primary" href={whatsappHref(whatsappNumber,brief)} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Request WhatsApp quote</a></div></>}
      <div className="step-actions"><button className="audio-outline" disabled={step===0} onClick={()=>setStep(s=>s-1)}><ArrowLeft size={17}/> Back</button>{step<4&&<button className="audio-primary" onClick={()=>{if(step===0&&vehicle.year&&(!/^\d{4}$/.test(vehicle.year)||Number(vehicle.year)<1900||Number(vehicle.year)>new Date().getFullYear()+1)){setNotice("Enter a valid vehicle year.");return;}setNotice("");setStep(s=>s+1);}}>Continue <ArrowRight size={17}/></button>}</div>
    </section>
    <aside className="audio-panel builder-summary"><p className="audio-kicker">Live summary</p><h2>Your system</h2>
      <button className="audio-outline mobile-summary-toggle" aria-expanded={summaryOpen} onClick={()=>setSummaryOpen(!summaryOpen)}>{summaryOpen?"Hide summary":`Show summary · ${cart.itemCount} items`}</button>
      <div className={`summary-content ${summaryOpen?"is-open":""}`}>
      <dl>{[["Vehicle",Object.values(vehicle).filter(Boolean).join(" ")||"To confirm"],["Sound goal",goal],["Budget",budget],["Installation",installation.join(", ")||"To discuss"]].map(([label,value])=><div key={label}><dt>{label} <button className="summary-edit" onClick={()=>setStep(label==="Vehicle"?0:label==="Installation"?3:1)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
      {cart.items.length ? <ul>{cart.items.map(i=>{
        const product=products.find(p=>p.slug===i.slug);
        const rms=findSpec(product?.specifications,"rms"), impedance=findSpec(product?.specifications,"impedance");
        const verified=matchedFitments.some(f=>f.equipment.includes(i.slug));
        return <li className="summary-product" key={i.slug}>
          {i.image_url?<img src={i.image_url} alt="" loading="lazy"/>:<span className="image-placeholder">Audio</span>}
          <div><Link href={`/products/${i.slug}`}>{i.name}</Link>
            <small>RMS: {rms} · Impedance: {impedance}</small>
            <small>{verified?"Verified vehicle record":"Fitment and amplifier matching need review"}</small>
            <div className="summary-item-actions"><button onClick={()=>cart.updateQuantity(i.slug,i.quantity-1)} aria-label={`Decrease ${i.name}`}>−</button> {i.quantity} <button onClick={()=>cart.updateQuantity(i.slug,i.quantity+1)} aria-label={`Increase ${i.name}`}>+</button>
            <button onClick={()=>{setReplace(i.slug);setStep(2);}}>Replace</button><button onClick={()=>cart.removeItem(i.slug)}>Remove</button></div>
          </div>
        </li>;
      })}</ul>:<p className="audio-muted">No equipment selected.</p>}
      </div>
      {equipmentFields.some(k=>existing[k])&&<p className="audio-muted">Existing equipment: {equipmentFields.filter(k=>existing[k]).map(k=>existing[k]).join(", ")}</p>}
      {space&&<p className="audio-muted">Space notes: {space}</p>}
      {budgetStatus.overBudget&&<p className="suggestion-note" role="status">Verified equipment costs exceed the selected budget.</p>}
      {knownTotal>0&&<p>Known equipment subtotal · KSh {knownTotal.toLocaleString("en-KE")}{unknownPrices?" + items on request":""}</p>}
      {missing.length>0&&<p className="audio-muted">Review whether your existing system covers {missing.join(", ")}.</p>}
      <p className="audio-muted">Fitment, installation costs and final pricing require workshop confirmation.</p>
      <div className="audio-actions"><Link className="text-action" href="/tools">RMS &amp; impedance matcher <ArrowRight size={16}/></Link><Link className="text-action" href={`/installation?from=system&${vehicleQuery(vehicle)}`}>Request installation <ArrowRight size={16}/></Link></div>
      {signedIn ? <><label className="audio-label">System name<input value={systemName} maxLength={100} onChange={e=>setSystemName(e.target.value)}/></label>
        <div className="audio-actions"><button className="audio-outline" disabled={saving} onClick={()=>saveAccount()}><Save size={16}/> {saving?"Saving…":"Save to account"}</button>{systemId&&<button className="audio-outline" disabled={saving} onClick={()=>saveAccount(true)}>Save a copy</button>}<Link className="audio-outline" href="/account/systems">Saved systems</Link><button className="audio-outline" onClick={clear}>Clear</button></div></> :
        <div className="audio-actions"><button className="audio-outline" onClick={save}><Save size={16}/> Save on device</button><button className="audio-outline" onClick={restore}><RotateCcw size={16}/> Restore</button><button className="audio-outline" onClick={clear}>Clear</button><Link className="text-action" href="/login?next=/build">Sign in to save to account</Link></div>}
      <p role="status" className="audio-muted">{notice}</p>
    </aside></div>
  </div>;
}
