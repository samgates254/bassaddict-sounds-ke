import test from "node:test";
import assert from "node:assert/strict";
import { technicalToolFromParam, calculateTechnical } from "./technical-calculations.ts";
test("technical tools calculate ideal loads, dimensions and current",()=>{
 assert.equal(calculateTechnical(0,["4,4"],"series"),"8.00 Ω");
 assert.equal(calculateTechnical(0,["4,4"],"parallel"),"2.00 Ω");
 assert.equal(calculateTechnical(1,["254"],"series"),"10.00 inches");
 assert.equal(calculateTechnical(1,["10"],"series","in"),"254.00 mm");
 assert.equal(calculateTechnical(1,["0"],"series","in"),"");
 assert.equal(calculateTechnical(2,["50","40","30","5"],"series"),"55.00 litres");
 assert.equal(calculateTechnical(3,["500","12","80"],"series"),"52.08 A");
});
test("technical tools reject missing, non-finite and impossible inputs",()=>{
 for(const [tool,values] of [[0,["4,"]],[1,["Infinity"]],[2,["10","10","10","2"]],[3,["500","12","101"]]] as const){
  assert.equal(calculateTechnical(tool,[...values],"series"),"");
 }
});

test("calculator deep links select only supported tools",()=>{
 assert.equal(technicalToolFromParam("enclosure"),2);
 assert.equal(technicalToolFromParam("current"),3);
 assert.equal(technicalToolFromParam("constructor"),0);
 assert.equal(technicalToolFromParam(["enclosure"]),0);
});
