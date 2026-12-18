import test from "node:test";
import assert from "node:assert/strict";
import { calculateMatch } from "./audio-engineering.ts";

test("series within each dual coil sub and parallel between subs", () => {
  const result = calculateMatch({ coilOhms: 4, coils: 2, subs: 2, coilWiring: "series", subWiring: "parallel", speakerRms: 500, ampRms: 900, minOhms: 2 });
  assert.equal(result.load, 4);
  assert.equal(result.totalRms, 1000);
  assert.equal(result.loadStatus, "within");
  assert.equal(result.powerStatus, "within");
});
test("missing ratings and unsafe loads are explicit", () => {
  const result = calculateMatch({ coilOhms: 4, coils: 2, subs: 2, coilWiring: "parallel", subWiring: "parallel", speakerRms: null, ampRms: null, minOhms: 2 });
  assert.equal(result.load, 1);
  assert.equal(result.loadStatus, "below");
  assert.equal(result.powerStatus, "missing");
});
test("invalid values do not produce a load", () => {
  assert.equal(calculateMatch({ coilOhms: 0, coils: 2, subs: 1, coilWiring: "series", subWiring: "series", speakerRms: 100, ampRms: 200, minOhms: 2 }).load, null);
});
