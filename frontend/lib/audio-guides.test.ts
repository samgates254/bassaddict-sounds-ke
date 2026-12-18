import test from "node:test";
import assert from "node:assert/strict";
import { audioGuides,findAudioGuide } from "./audio-guides.ts";
test("guides have unique URL-safe slugs, content and working internal destinations",()=>{
 const slugs=audioGuides.map(g=>g.slug);
 assert.equal(new Set(slugs).size,slugs.length);
 for(const g of audioGuides){
  assert.match(g.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(g.summary&&g.sections.length>=2);
  assert.equal(findAudioGuide(g.slug),g);
  if(g.tool)assert.match(g.tool.href,/^\/(tools|build|services|installation)(#|\?|$)/);
  for(const ref of g.references||[])assert.match(ref.href,/^https:\/\//);
 }
 assert.equal(findAudioGuide("missing"),undefined);
});
