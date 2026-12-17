import test from "node:test";
import assert from "node:assert/strict";
import { estimatedLoad } from "./studio-load.ts";

test("equal coils in series and parallel", () => {
  assert.equal(estimatedLoad(4, 2, 1, "series"), 8);
  assert.equal(estimatedLoad(4, 2, 1, "parallel"), 2);
  assert.equal(estimatedLoad(4, 2, 2, "parallel"), 1);
});
test("invalid inputs are rejected", () => {
  assert.equal(estimatedLoad(0, 2, 1, "series"), null);
  assert.equal(estimatedLoad(4, 1.5, 1, "parallel"), null);
});
