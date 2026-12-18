import test from "node:test";
import assert from "node:assert/strict";
import { matchesRmsRange, rmsRange, verifiedRmsWatts } from "./catalog-spec-filters.ts";

const product = (specifications: unknown, specifications_verified = true) => ({ specifications, specifications_verified });

test("RMS ranges use only verified single watt ratings", () => {
  assert.equal(verifiedRmsWatts(product({ "RMS power": "500 W", "Maximum input power": "1600 W" })), 500);
  assert.equal(verifiedRmsWatts(product({ "RMS power": "60 W x 4 channels" })), null);
  assert.equal(verifiedRmsWatts(product({ "Peak power": "1600 W" })), null);
  assert.equal(verifiedRmsWatts(product({ "RMS power": "500 W" }, false)), null);
  assert.equal(matchesRmsRange(product({ "RMS power": "500 W" }), rmsRange("500", "600")), true);
  assert.equal(matchesRmsRange(product({ "RMS power": "500 W" }), rmsRange("", "499")), false);
  assert.equal(matchesRmsRange(product({}), rmsRange("100", "")), false);
});

test("invalid ranges never match", () => {
  for (const [min, max] of [["600", "500"], ["-1", ""], ["Infinity", ""], ["", "1000001"]]) {
    assert.equal(rmsRange(min, max).valid, false);
    assert.equal(matchesRmsRange(product({ "RMS power": "500 W" }), rmsRange(min, max)), false);
  }
  assert.equal(matchesRmsRange(product({}), rmsRange("", "")), true);
});
