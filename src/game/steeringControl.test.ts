import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mapMousePointerToSteer,
  smoothSteeringInput,
  computeEffectiveTurnRate,
} from './steeringControl';

test('mapMousePointerToSteer applies wider deadzone and progressive center precision', () => {
  assert.equal(mapMousePointerToSteer(500, 1000), 0);
  // Small offset inside deadzone remains zero
  assert.equal(mapMousePointerToSteer(535, 1000), 0);

  // Moderate movement near center should produce noticeably gentler steering than linear
  const gentle = mapMousePointerToSteer(640, 1000);
  assert.ok(gentle > 0 && gentle < 0.2, `expected gentle steer near center, got ${gentle}`);

  // Near screen edge reaches full lock smoothly
  assert.equal(mapMousePointerToSteer(990, 1000), 1);
  assert.equal(mapMousePointerToSteer(10, 1000), -1);
});

test('smoothSteeringInput ramps keyboard steering gently and centers faster', () => {
  const afterTap = smoothSteeringInput(0, 1, 1 / 60, false);
  assert.ok(afterTap > 0 && afterTap < 0.15, `expected gentle initial tap, got ${afterTap}`);

  // Full lock reached within ~0.2s
  let cur = 0;
  for (let i = 0; i < 12; i++) {
    cur = smoothSteeringInput(cur, 1, 1 / 60, false);
  }
  assert.ok(cur >= 0.99, `expected near full lock after 0.2s, got ${cur}`);

  // Releasing returns faster than ramp-in
  const releaseDelta = Math.abs(smoothSteeringInput(1, 0, 1 / 60, false) - 1);
  assert.ok(releaseDelta > afterTap, `expected faster release (${releaseDelta}) than attack (${afterTap})`);
});

test('computeEffectiveTurnRate lowers twitchiness and caps handling upgrade amplification', () => {
  const baseOld = 0.05 * 1.14;
  const baseNew = computeEffectiveTurnRate({
    carTurnRate: 0.05,
    upgradeTurnMul: 1,
    powerTurnMul: 1,
    bend: 0,
    isFlying: false,
    isHandbrake: false,
    forwardSpeed: 8,
  });
  assert.ok(baseNew < baseOld * 0.72, `expected noticeably calmer turn rate: ${baseNew} vs ${baseOld}`);

  const maxedNew = computeEffectiveTurnRate({
    carTurnRate: 0.068,
    upgradeTurnMul: 1.48,
    powerTurnMul: 1,
    bend: 1.5,
    isFlying: false,
    isHandbrake: true,
    forwardSpeed: 14,
  });
  const maxedOld = 0.068 * 1.14 * 1.48 * (1 + Math.min(0.28, 1.5 * 0.15)) * 1.32;
  assert.ok(maxedNew < maxedOld * 0.65, `expected maxed car turn rate heavily tamed: ${maxedNew} vs ${maxedOld}`);
});
