import test from "node:test";
import assert from "node:assert/strict";
import { normalizeComparison } from "./comparison.ts";
test("restored comparisons are bounded and deduplicated",()=>{
 const p=(slug:string)=>({slug,name:slug,category:{name:"Speakers"}});
 assert.deepEqual(normalizeComparison([null,p("a"),p("a"),p("b"),p("c"),p("d")]).map(p=>p.slug),["a","b","c"]);
 assert.deepEqual(normalizeComparison({}),[]);
});
