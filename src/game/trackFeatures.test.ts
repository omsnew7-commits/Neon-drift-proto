import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkBarrierHit,
  checkRampHit,
  checkShortcutHit,
  generateTrackFeatures,
} from './trackFeatures.ts';

function makeLoopPath(count = 120): number[][] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [1000 + Math.cos(a) * 600, 1000 + Math.sin(a) * 600];
  });
}

test('generateTrackFeatures creates ramps, shortcuts, and barriers staying within track width', () => {
  const path = makeLoopPath();
  const features = generateTrackFeatures(path, 250, 0);
  assert.equal(features.ramps.length, 3);
  assert.equal(features.shortcuts.length, 2);
  assert.equal(features.barriers.length, 4);

  // Empty/short path safely returns empty sets
  const empty = generateTrackFeatures([[0, 0], [100, 0]], 250, 0);
  assert.equal(empty.ramps.length, 0);
  assert.equal(empty.shortcuts.length, 0);
  assert.equal(empty.barriers.length, 0);
});

test('hit checks respect altitude so airborne cars clear barriers and miss ground gates', () => {
  const path = makeLoopPath();
  const { ramps, shortcuts, barriers } = generateTrackFeatures(path, 250, 1);

  const ramp = ramps[0];
  assert.equal(checkRampHit(ramp, ramp.x, ramp.z, 0), true);
  assert.equal(checkRampHit(ramp, ramp.x, ramp.z, 40), false);
  assert.equal(checkRampHit({ ...ramp, cd: 1 }, ramp.x, ramp.z, 0), false);

  const gate = shortcuts[0];
  assert.equal(checkShortcutHit(gate, gate.x, gate.z, 0), true);
  assert.equal(checkShortcutHit(gate, gate.x, gate.z, 55), false);

  const barrier = barriers[0];
  assert.equal(checkBarrierHit(barrier, barrier.x, barrier.z, 0), true);
  assert.equal(checkBarrierHit(barrier, barrier.x, barrier.z, 35), false);
  assert.equal(checkBarrierHit({ ...barrier, broken: 2 }, barrier.x, barrier.z, 0), false);
});
