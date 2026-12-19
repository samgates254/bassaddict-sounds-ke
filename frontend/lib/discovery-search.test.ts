import test from "node:test";
import assert from "node:assert/strict";
import { searchDiscovery } from "./discovery-search.ts";

const category={name:"Subwoofers",slug:"subwoofers"};
const products=[
  {slug:"sub",name:"Champion subwoofer",brand:"Pioneer",model_number:"TS-W312D4",category,specifications:{"RMS power":"500 W"}},
  {slug:"other",name:"Other subwoofer",brand:"Other",model_number:"A1",category},
];

test("discovery finds model numbers, brands and categories with useful links",()=>{
  const model=searchDiscovery(products,[category],"ts w312d4");
  assert.equal(model.equipment[0].href,"/products/sub");
  const brand=searchDiscovery(products,[category],"Pioneer");
  assert.equal(brand.brands[0].href,"/products?brand=Pioneer");
  assert.equal(searchDiscovery(products,[category],"subwoofer").categories[0].href,"/products?category=subwoofers");
  assert.equal(searchDiscovery(products,[category],"500 w").equipment[0].href,"/products/sub");
});

test("discovery connects technical queries to guides and calculators",()=>{
  const result=searchDiscovery([],[],"impedance");
  assert.ok(result.tools.some(t=>t.href==="/tools#matcher-heading"));
  assert.ok(result.guides.some(g=>g.href==="/learn/understanding-impedance"));
  assert.equal(searchDiscovery(products,[category],"x").equipment.length,0);
  assert.equal(searchDiscovery(products,[category],"no such model").equipment.length,0);
});
