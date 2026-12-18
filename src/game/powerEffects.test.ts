import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POWER_SPECS,
  computeRadialPull,
  fillLightningBoltPoints,
  fillTentaclePoints,
  getPowerSpec,
  isInsideSmokeCloud,
  isTargetInForwardCone,
} from './powerEffects';

const ALL_35_CAR_TYPES = [
  'coupe',
  'muscle',
  'super',
  'truck',
  'bike',
  'rally',
  'pod',
  'jet',
  'plane',
  'ship',
  'warp',
  'dragster',
  'f1',
  'ufo',
  'stealth',
  'skyblade',
  'phoenix',
  'titan',
  'phase',
  'chrono',
  'storm',
  'singularity',
  'dragon',
  'pegasus',
  'kraken',
  'hydra',
  'unicorn',
  'griffin',
  'leviathan',
  'cerberus',
  'fenrir',
  'chimera',
  'seraphim',
  'kitsune',
  'daemon',
];

test('every one of the 35 vehicles has a distinct power spec with valid multipliers and Daemon is supreme', () => {
  const seenKinds = new Set<string>();
  for (const type of ALL_35_CAR_TYPES) {
    const spec = getPowerSpec(type);
    assert.equal(spec.id, type);
    assert.ok(spec.duration >= 2, `${type} should have impactful duration >= 2s`);
    assert.ok(spec.cooldown >= 8);
    assert.ok(spec.topSpeedMul > 1.2);
    assert.ok(spec.accelMul >= 1.5);
    assert.ok(!seenKinds.has(spec.vfxKind), `duplicate vfxKind for ${type}`);
    seenKinds.add(spec.vfxKind);
  }
  assert.equal(Object.keys(POWER_SPECS).length, 35);

  const daemon = getPowerSpec('daemon');
  for (const [k, s] of Object.entries(POWER_SPECS)) {
    if (k === 'daemon') continue;
    assert.ok(daemon.topSpeedMul > s.topSpeedMul, `daemon topSpeedMul must beat ${k}`);
    assert.ok(daemon.accelMul > s.accelMul, `daemon accelMul must beat ${k}`);
    assert.ok(daemon.duration > s.duration, `daemon duration must beat ${k}`);
    assert.ok(daemon.driftMul > s.driftMul, `daemon driftMul must beat ${k}`);
  }
  assert.equal(daemon.crashImmune, true);
  assert.equal(daemon.ghost, true);
  assert.equal(daemon.ram, true);
});

test('forward cone detects targets ahead within Dragonfire / Hydra / Griffin arc', () => {
  const hit = isTargetInForwardCone({ x: 100, y: 100 }, 0, { x: 420, y: 150 }, -20, 600, 180);
  assert.equal(hit.hit, true);

  const behind = isTargetInForwardCone({ x: 100, y: 100 }, 0, { x: 20, y: 100 }, -20, 600, 180);
  assert.equal(behind.hit, false);

  const tooWide = isTargetInForwardCone({ x: 100, y: 100 }, 0, { x: 200, y: 400 }, -20, 600, 180);
  assert.equal(tooWide.hit, false);
});

test('radial pull weakens smoothly with distance and stops outside radius', () => {
  const near = computeRadialPull({ x: 0, y: 0 }, { x: 120, y: 0 }, 1000, 1.5, 0.016);
  const far = computeRadialPull({ x: 0, y: 0 }, { x: 820, y: 0 }, 1000, 1.5, 0.016);
  const out = computeRadialPull({ x: 0, y: 0 }, { x: 1100, y: 0 }, 1000, 1.5, 0.016);

  assert.equal(near.active, true);
  assert.equal(near.stunPulse, true);
  assert.equal(far.active, true);
  assert.ok(near.progDrain > far.progDrain);
  assert.ok(near.speedMul < far.speedMul);
  assert.equal(out.active, false);
  assert.equal(out.progDrain, 0);
});

test('lightning bolt and tentacle point generators preserve endpoints with intermediate wave motion', () => {
  const bolt = new Float32Array(13 * 3);
  const count = fillLightningBoltPoints(
    bolt,
    { x: 10, y: 20, z: 30 },
    { x: 210, y: 25, z: 130 },
    1.25,
    2,
    12,
    22
  );
  assert.equal(count, 13);
  assert.equal(bolt[0], 10);
  assert.equal(bolt[1], 20);
  assert.equal(bolt[2], 30);
  assert.equal(bolt[36], 210);
  assert.equal(bolt[37], 25);
  assert.equal(bolt[38], 130);
  assert.notEqual(bolt[19], 22.5);

  const tentacle = new Float32Array(13 * 3);
  const tCount = fillTentaclePoints(
    tentacle,
    { x: 0, y: 12, z: 0 },
    { x: 300, y: 14, z: -120 },
    0.8,
    1,
    12
  );
  assert.equal(tCount, 13);
  assert.equal(tentacle[0], 0);
  assert.equal(tentacle[1], 12);
  assert.equal(tentacle[36], 300);
  assert.ok(tentacle[19] > 20);
});

test('smoke cloud hit detection triggers inside cloud radius and ignores outside targets', () => {
  assert.equal(isInsideSmokeCloud({ x: 500, y: 500 }, { x: 530, y: 525 }, 64), true);
  assert.equal(isInsideSmokeCloud({ x: 500, y: 500 }, { x: 590, y: 500 }, 64), false);
});
