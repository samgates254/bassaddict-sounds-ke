import test from "node:test";
import assert from "node:assert/strict";
import { emptyVehicle,vehicleFromParams,vehicleQuery,fitmentMatch } from "./vehicle-context.ts";
const record={make:"Toyota",model:"Axio",year:2016,variant:"X"};
test("fitment requires exact make, model and year and distinguishes trim uncertainty",()=>{
 const vehicle={make:" toyota ",model:"Axio",year:"2016",variant:"x"};
 assert.equal(fitmentMatch(record,vehicle),"exact");
 assert.equal(fitmentMatch(record,{...vehicle,variant:""}),"variant-review");
 assert.equal(fitmentMatch(record,{...vehicle,variant:"G"}),null);
 assert.equal(fitmentMatch(record,{...vehicle,year:"20"}),null);
 assert.equal(fitmentMatch(record,{...vehicle,model:"Axi"}),null);
});
test("vehicle links round trip and reject malformed years",()=>{
 const vehicle={make:"Toyota",model:"Axio",year:"2016",variant:"G / X"};
 assert.deepEqual(vehicleFromParams(Object.fromEntries(new URLSearchParams(vehicleQuery(vehicle)))),vehicle);
 assert.equal(vehicleFromParams({year:"20xx"}).year,"");
 assert.equal(vehicleFromParams({year:"20160"}).year,"");
 assert.deepEqual(vehicleFromParams({}),emptyVehicle);
});
