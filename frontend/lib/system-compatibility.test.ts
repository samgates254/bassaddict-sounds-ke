import test from "node:test";
import assert from "node:assert/strict";
import { subwooferCoils,amplifierRmsAtLoad,systemMatch,replaceCompatibilityNote } from "./system-compatibility.ts";
import type { ProductListItem } from "./api/types.ts";
function p(name:string,specifications:unknown):ProductListItem{
 return {id:1,name,slug:name,brand:"",model_number:"",category:{name:"Audio",slug:"audio"},public_price:null,price_type:"ON_REQUEST",stock_status:"CHECK",featured:false,primary_image:null,specifications};
}
test("only explicit voice coil counts are used",()=>{
 assert.deepEqual(subwooferCoils({"Voice Coil":"Dual 4 Ohm (4Ω DVC)"}),{coils:2,ohms:4});
 assert.deepEqual(subwooferCoils({"Impedance":"Single 4 Ohm (4Ω SVC)"}),{coils:1,ohms:4});
 assert.equal(subwooferCoils({"Impedance":"4 Ohm"}),null);
});
test("amplifier rating must match the load and excludes bridged or peak ratings",()=>{
 const specs={"RMS Power (4 Ohm)":"70W x 4 channels","Bridged RMS (2 Ohm)":"200W x 2 channels","Max Power (2 Ohm)":"1000W"};
 assert.equal(amplifierRmsAtLoad(specs,4),70);
 assert.equal(amplifierRmsAtLoad(specs,2),null);
 assert.equal(amplifierRmsAtLoad(specs,1),null);
});
test("system match uses selected quantity and wiring without certifying stability",()=>{
 const sub=p("Passive subwoofer",{"Voice Coil":"Dual 4 Ohm","RMS Power":"500W NOM"});
 const amp=p("Amplifier",{"RMS Power (4 Ohm)":"400W x 1 channel"});
 const result=systemMatch(sub,amp,2,"series","parallel");
 assert.equal(result?.load,4);assert.equal(result?.totalRms,1000);assert.equal(result?.ampRms,400);
 assert.equal(result?.loadStatus,"missing");
 assert.equal(systemMatch(p("Active subwoofer",sub.specifications),amp,1,"series","parallel"),null);
});

test("updating an estimate preserves other quote notes",()=>{
 assert.equal(replaceCompatibilityNote("Call first\n\nCompatibility estimate: old","Compatibility estimate: new"),"Call first\n\nCompatibility estimate: new");
});
