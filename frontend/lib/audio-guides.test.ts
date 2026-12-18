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

import { filterAudioGuides, guideChecklist, guideTopic, guideTopics, relatedAudioGuides } from "./audio-guides.ts";
test("guide topics, search, related reading and checklists stay connected",()=>{
 for(const guide of audioGuides){
  assert.ok(guideTopics.includes(guideTopic(guide.slug)));
  assert.equal(guideChecklist(guide.slug).length,3);
  assert.ok(relatedAudioGuides(guide).every(g=>g.slug!==guide.slug));
 }
 assert.ok(filterAudioGuides("impedance","Audio fundamentals").some(g=>g.slug==="understanding-impedance"));
 assert.deepEqual(filterAudioGuides("unfindable phrase",""),[]);
 assert.ok(filterAudioGuides("","Installation & tuning").every(g=>guideTopic(g.slug)==="Installation & tuning"));
});
