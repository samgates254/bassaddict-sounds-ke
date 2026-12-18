import test from "node:test";
import assert from "node:assert/strict";
import { comparisonRows } from "./comparison-rows.ts";
import type { ProductListItem } from "./api/types.ts";

function product(slug:string, specifications:unknown):ProductListItem {
  return {id:1,slug,name:slug,brand:"Brand",model_number:slug,category:{name:"Subwoofers",slug:"subs"},public_price:null,price_type:"ON_REQUEST",stock_status:"CHECK",featured:false,primary_image:null,specifications};
}
test("comparison aligns specifications without repeating common fields",()=>{
 const rows=comparisonRows([product("a",{"RMS power":"500 W","Impedance":"4 Ω","Mounting depth":"120 mm"}),product("b",{"RMS power":"800 W","Impedance":"4 Ω"})]);
 assert.deepEqual(rows.find(r=>r.id==="rms")?.values,["500 W","800 W"]);
 assert.equal(rows.find(r=>r.id==="rms")?.differs,true);
 assert.equal(rows.find(r=>r.id==="impedance")?.differs,false);
 assert.equal(rows.some(r=>r.id==="extra:rms power"),false);
 assert.equal(rows.find(r=>r.id==="dimensions")?.differs,false);
});
test("missing values do not count as known differences",()=>{
 const rows=comparisonRows([product("a",{"Sensitivity":"90 dB"}),product("b",{})]);
 assert.deepEqual(rows.find(r=>r.id==="sensitivity")?.values,["90 dB","Unknown"]);
 assert.equal(rows.find(r=>r.id==="sensitivity")?.differs,false);
});
