import test from "node:test";
import assert from "node:assert/strict";
import { quoteContextMessage } from "./whatsapp.ts";
test("quote context includes only supplied fields",()=>{
  assert.equal(quoteContextMessage({vehicle:" Toyota Axio ",goal:"Deep Bass",budget:"",installation:"DSP tuning"}),
    "Vehicle: Toyota Axio\nSound goal: Deep Bass\nInstallation: DSP tuning");
});
import { quoteSpecs } from "./quote-specs.ts";
import { cartEnquiryMessage } from "./whatsapp.ts";
test("quote includes verified specifications without treating peak as RMS",()=>{
 const specs=quoteSpecs({"Peak power":"2000 W","RMS":"500 W","Impedance":"4 Ω"});
 assert.deepEqual(specs,{rms:"500 W",impedance:"4 Ω"});
 const message=cartEnquiryMessage([{name:"Subwoofer",brand:"Acme",model_number:"A1",quantity:2,specs}]);
 assert.ok(message.includes("Acme")&&message.includes("500 W")&&message.includes("4 Ω"));
 assert.ok(!message.includes("2000 W"));
});

import { quoteBriefMessage, hasQuoteBrief } from "./whatsapp.ts";
const empty = { vehicle: "", goal: "", budget: "", installation: "" };
test("a workshop brief can be sent without selecting equipment", () => {
  const context = { ...empty, vehicle: "Toyota Axio", installation: "DSP tuning" };
  assert.equal(hasQuoteBrief([], context, ""), true);
  assert.equal(hasQuoteBrief([], empty, "  "), false);
  const message = quoteBriefMessage([], context, "Please assess my wiring");
  assert.match(message, /Vehicle: Toyota Axio/);
  assert.match(message, /Installation: DSP tuning/);
  assert.match(message, /Additional notes: Please assess my wiring/);
  assert.equal(message.match(/Hello Bassaddict/g)?.length, 1);
});
test("equipment and context share the same quotation message", () => {
  const message = quoteBriefMessage([{ name: "Subwoofer", quantity: 2 }], { ...empty, goal: "Deep Bass" }, "Call first");
  assert.match(message, /2x Subwoofer/);
  assert.match(message, /Sound goal: Deep Bass/);
  assert.match(message, /Additional notes: Call first/);
});
