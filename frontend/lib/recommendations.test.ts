import test from "node:test";
import assert from "node:assert/strict";
import { recommendEquipment, recommendSystem, systemBudgetStatus, budgetCeiling, previewEquipmentPackage } from "./recommendations.ts";
import type { ProductListItem } from "./api/types.ts";

function product(slug:string, name:string, category:string, extra:Partial<ProductListItem>={}):ProductListItem {
  return {id:1,slug,name,brand:"",model_number:"",category:{name:category,slug:category},public_price:null,price_type:"ON_REQUEST",stock_status:"CHECK",featured:false,primary_image:null,...extra};
}
test("deep bass includes complementary equipment and explains unknowns",()=>{
  const p=[product("sub","Subwoofer","Speakers"),product("amp","Mono amplifier","Amplifiers"),product("radio","Radio","Head units")];
  const result=recommendEquipment(p,{goal:"Deep Bass",budget:"KSh 20,000–50,000",installation:["Custom enclosure"],verifiedSlugs:[]});
  assert.deepEqual(result.map(r=>r.product.slug),["sub","amp"]);
  assert.ok(result[0].reasons.some(r=>r.includes("quote")));
});
test("excludes unavailable and over-budget items, prioritizes verified fitment",()=>{
  const p=[product("a","Sub A","Subwoofers",{stock_status:"OUT_OF_STOCK",availability_verified:true}),product("b","Sub B","Subwoofers",{price_type:"FIXED",public_price_verified:true,public_price:"55000"}),product("c","Sub C","Subwoofers"),product("d","Sub D","Subwoofers")];
  const result=recommendEquipment(p,{goal:"Deep Bass",budget:"KSh 20,000–50,000",installation:[],verifiedSlugs:["d"]});
  assert.deepEqual(result.map(r=>r.product.slug),["d","c"]);
  assert.ok(result[0].reasons.includes("Verified vehicle fitment record"));
});
test("accounts for existing equipment and custom budget",()=>{
  const p=[product("sub","Subwoofer","Subwoofers",{price_type:"FIXED",public_price_verified:true,public_price:"12000"}),
    product("amp","Mono amplifier","Amplifiers",{price_type:"FIXED",public_price_verified:true,public_price:"25000"})];
  const result=recommendEquipment(p,{goal:"Deep Bass",budget:"KSh 20000",installation:[],verifiedSlugs:[],existingEquipment:{subwoofer:"Existing sub"}});
  assert.deepEqual(result.map(r=>r.product.slug),["sub"]);
  assert.ok(result[0].reasons.some(r=>r.includes("existing equipment")));
});

test("system suggestions respect the combined budget and quantities",()=>{
  const products=[
    product("sub","Subwoofer","Subwoofers",{price_type:"FIXED",public_price_verified:true,public_price:"8000"}),
    product("amp","Amplifier","Amplifiers",{price_type:"FIXED",public_price_verified:true,public_price:"7000"}),
    product("box","Enclosure","Enclosures",{price_type:"FIXED",public_price_verified:true,public_price:"2000"}),
  ];
  const options={goal:"Deep Bass",budget:"KSh 20000",installation:[],verifiedSlugs:[]};
  const plan=recommendSystem(products,options,[{slug:"sub",quantity:2}]);
  assert.deepEqual(plan.suggestions.map(p=>p.product.slug),["box"]);
  assert.equal(plan.overBudget,false);
  assert.equal(systemBudgetStatus(products,[{slug:"sub",quantity:3}],options.budget).overBudget,true);
  assert.equal(recommendSystem(products,options,[{slug:"sub",quantity:3}]).suggestions.length,0);
});
test("unverified prices, stock and specifications cannot drive budget or availability claims",()=>{
  const p=product("sub","Subwoofer","Subwoofers",{price_type:"FIXED",public_price:"90000",stock_status:"OUT_OF_STOCK",specifications:{"RMS power":"500 W"}});
  const plan=recommendSystem([p],{goal:"Deep Bass",budget:"KSh 20000",installation:[],verifiedSlugs:[]},[]);
  assert.equal(plan.suggestions.length,1);
  assert.equal(plan.unknownPrices,true);
  assert.ok(plan.suggestions[0].reasons.includes("Confirm availability"));
  assert.ok(plan.suggestions[0].reasons.includes("RMS or impedance needs confirmation"));
  assert.equal(systemBudgetStatus([p],[{slug:"sub",quantity:2}],"KSh 20000").knownCost,0);
  assert.equal(budgetCeiling("Need Expert Advice"),null);
});

test("package previews account for current quantities, missing items and verified stock",()=>{
  const products=[
    product("sub","Subwoofer","Subwoofers",{price_type:"FIXED",public_price_verified:true,public_price:"8000"}),
    product("amp","Amplifier","Amplifiers",{price_type:"FIXED",public_price_verified:true,public_price:"7000"}),
    product("sold","Speaker","Speakers",{stock_status:"OUT_OF_STOCK",availability_verified:true}),
    product("quote","Enclosure","Enclosures"),
  ];
  const plan=previewEquipmentPackage(products,["sub","amp","amp","sold","missing","quote"],[{slug:"sub",quantity:2}],"KSh 20000");
  assert.deepEqual(plan.additions.map(p=>p.slug),["amp","quote"]);
  assert.deepEqual(plan.skipped.map(p=>p.reason),["Already in your system","Out of stock","No longer in catalog"]);
  assert.equal(plan.knownCost,23000);
  assert.equal(plan.overBudget,true);
  assert.equal(plan.unknownPrices,true);
});
