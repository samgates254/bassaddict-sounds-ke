import { audioGuides, guideTopic } from "./audio-guides.ts";

type SearchProduct = {slug:string;name:string;brand:string;model_number:string;category:{name:string;slug:string};specifications?:unknown};
type SearchCategory = {slug:string;name:string};
export type DiscoveryResult = {label:string;detail:string;href:string};
export type DiscoveryResults = {equipment:DiscoveryResult[];brands:DiscoveryResult[];categories:DiscoveryResult[];tools:DiscoveryResult[];guides:DiscoveryResult[]};
export const emptyDiscovery:DiscoveryResults={equipment:[],brands:[],categories:[],tools:[],guides:[]};

const tools:DiscoveryResult[]=[
  {label:"RMS and impedance matcher",detail:"Amplifier load and subwoofer wiring",href:"/tools#matcher-heading"},
  {label:"Series and parallel calculator",detail:"Speaker impedance",href:"/tools?calculator=impedance#calculators"},
  {label:"Speaker size conversion",detail:"Millimetres and inches",href:"/tools?calculator=speaker#calculators"},
  {label:"Enclosure volume calculator",detail:"Subwoofer box volume",href:"/tools?calculator=enclosure#calculators"},
  {label:"Electrical current estimator",detail:"Amplifier electrical supply",href:"/tools?calculator=current#calculators"},
  {label:"Vehicle fitment guide",detail:"Verified installation records",href:"/fitment"},
  {label:"Audio System Builder",detail:"Plan a sound system",href:"/build"},
  {label:"Installation requests",detail:"Request workshop installation",href:"/installation"},
];

function normalized(value:string){return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function rank<T>(rows:T[],query:string,fields:(row:T)=>string[],limit:number):T[]{
  const phrase=normalized(query);
  const words=phrase.split(" ").filter(Boolean);
  if(!words.length)return [];
  return rows.map(row=>{
    const values=fields(row).map(normalized);
    const combined=values.join(" ");
    if(!words.every(word=>combined.includes(word)))return null;
    const score=values.reduce((best,v,i)=>Math.min(best,v===phrase?i*2:v.startsWith(phrase)?10+i*2:v.includes(phrase)?20+i*2:40+i*2),Infinity);
    return {row,score};
  }).filter((x):x is {row:T;score:number}=>x!==null)
    .sort((a,b)=>a.score-b.score||fields(a.row)[0].localeCompare(fields(b.row)[0]))
    .slice(0,limit).map(x=>x.row);
}

export function searchDiscovery(products:SearchProduct[],categories:SearchCategory[],query:string):DiscoveryResults {
  const q=query.trim().slice(0,100);
  if(q.length<2)return emptyDiscovery;
  const brands=[...new Set(products.map(p=>p.brand.trim()).filter(Boolean))];
  return {
    equipment:rank(products,q,p=>[p.name,p.model_number,p.brand,p.category.name,JSON.stringify(p.specifications||{})],6)
      .map(p=>({label:p.name,detail:[p.brand,p.model_number,p.category.name].filter(Boolean).join(" · "),href:"/products/"+encodeURIComponent(p.slug)})),
    brands:rank(brands,q,b=>[b],4).map(b=>({label:b,detail:"Brand",href:"/products?brand="+encodeURIComponent(b)})),
    categories:rank(categories,q,c=>[c.name,c.slug],4).map(c=>({label:c.name,detail:"Category",href:"/products?category="+encodeURIComponent(c.slug)})),
    tools:rank(tools,q,t=>[t.label,t.detail],4),
    guides:rank(audioGuides,q,g=>[g.title,g.summary,guideTopic(g.slug)],4)
      .map(g=>({label:g.title,detail:guideTopic(g.slug),href:"/learn/"+encodeURIComponent(g.slug)})),
  };
}
