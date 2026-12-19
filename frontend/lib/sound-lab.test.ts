import test from "node:test";
import assert from "node:assert/strict";
import { midiFrequency, soundPresets, stepDuration } from "./sound-lab.ts";

test("sound presets have unique IDs and valid sixteen-step patterns", () => {
  assert.equal(new Set(soundPresets.map(p => p.id)).size, soundPresets.length);
  for (const preset of soundPresets) {
    assert.ok(preset.bpm > 0);
    for (const pattern of [preset.kick, preset.snare, preset.bass, preset.chords]) {
      assert.ok(pattern.every(step => Number.isInteger(step) && step >= 0 && step < 16));
    }
  }
});
test("pitch and tempo calculations use standard tuning and sixteenth notes", () => {
  assert.equal(midiFrequency(69), 440);
  assert.equal(midiFrequency(57), 220);
  assert.equal(stepDuration(120), 0.125);
});

import { soundLabPhotos } from "./sound-lab-photos.ts";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

test("every supplied gallery image has a unique, local optimized asset", () => {
  assert.equal(soundLabPhotos.length, 59);
  assert.equal(new Set(soundLabPhotos.map(photo => photo.src)).size, soundLabPhotos.length);
  assert.equal(new Set(soundLabPhotos.map(photo => photo.label)).size, soundLabPhotos.length);
  for (const photo of soundLabPhotos) {
    assert.ok(existsSync(fileURLToPath(new URL(`../public${photo.src}`, import.meta.url))), photo.src);
    assert.ok(photo.description.length > 30, photo.src);
    assert.ok(photo.alt && photo.category, photo.src);
  }
});
