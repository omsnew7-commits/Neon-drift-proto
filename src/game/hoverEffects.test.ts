import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AERIAL_FULL_ALT,
  AERIAL_MIN_ALT,
  computeAerialTrackVisibility,
  computeHoverBob,
  computeThemeFirePalette,
  computeTurbineState,
  computeUnderglowState,
  resolveCarColorChannels,
} from './hoverEffects';

test('aerial track is completely hidden when not running or on the ground', () => {
  assert.deepEqual(computeAerialTrackVisibility(false, 0), {
    visible: false,
    opacity: 0,
    scale: 0,
  });
  assert.deepEqual(computeAerialTrackVisibility(false, 180), {
    visible: false,
    opacity: 0,
    scale: 0,
  });
  assert.deepEqual(computeAerialTrackVisibility(true, 0), {
    visible: false,
    opacity: 0,
    scale: 0,
  });
  assert.deepEqual(computeAerialTrackVisibility(true, AERIAL_MIN_ALT), {
    visible: false,
    opacity: 0,
    scale: 0,
  });
});

test('aerial track fades in smoothly once airborne above threshold', () => {
  const mid = computeAerialTrackVisibility(true, (AERIAL_MIN_ALT + AERIAL_FULL_ALT) / 2);
  assert.equal(mid.visible, true);
  assert.ok(mid.opacity > 0.4 && mid.opacity < 0.6);
  assert.ok(mid.scale > 0.6 && mid.scale < 0.8);

  const high = computeAerialTrackVisibility(true, 170);
  assert.equal(high.visible, true);
  assert.equal(high.opacity, 1);
  assert.equal(high.scale, 1);
});

test('hover bob stays gentle and centered around base height', () => {
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < 60; i++) {
    const b = computeHoverBob(i * 0.1, 8.5, 0.4);
    minY = Math.min(minY, b.yOffset);
    maxY = Math.max(maxY, b.yOffset);
    assert.ok(Math.abs(b.pitchOffset) <= 0.025);
    assert.ok(Math.abs(b.rollOffset) <= 0.025);
  }
  assert.ok(minY >= 5.0 && maxY <= 12.0);
});

test('turbine spin speed and thruster flame grow with throttle, boost, and power', () => {
  const idle = computeTurbineState(1.0, 0, false, false, false);
  const cruise = computeTurbineState(1.0, 0.7, true, false, false);
  const power = computeTurbineState(1.0, 1.0, true, true, true);

  assert.ok(cruise.spinSpeed > idle.spinSpeed);
  assert.ok(power.spinSpeed > cruise.spinSpeed);
  assert.ok(cruise.flameLength > idle.flameLength);
  assert.ok(power.flameLength > cruise.flameLength);
  assert.ok(power.flameRadius > idle.flameRadius);
});

test('soft underglow pulses smoothly and contact shadow fades when airborne', () => {
  const ground = computeUnderglowState(0.5, 0, false, false);
  const boosted = computeUnderglowState(0.5, 0, true, true);
  const high = computeUnderglowState(0.5, 160, false, false);

  assert.ok(ground.outerOpacity > 0.45 && ground.outerOpacity < 0.85);
  assert.ok(boosted.outerOpacity > ground.outerOpacity);
  assert.ok(ground.contactOpacity > 0.35);
  assert.equal(high.contactOpacity, 0);
});

test('theme fire palette adapts to active theme and produces purple synthwave fire by default', () => {
  const synth = computeThemeFirePalette('#ff00e6', '#00f0ff', '#5b0e99');
  assert.match(synth.outer, /^#[0-9a-f]{6}$/);
  assert.match(synth.mid, /^#[0-9a-f]{6}$/);
  assert.match(synth.core, /^#[0-9a-f]{6}$/);
  assert.equal(synth.sparks.length, 4);

  const toxic = computeThemeFirePalette('#39ff14', '#f8ff00', '#136b08');
  assert.notEqual(toxic.outer, synth.outer);
  assert.notEqual(toxic.mid, synth.mid);
});

test('resolveCarColorChannels inherits theme defaults, supports legacy saves, and isolates flame/plasma overrides', () => {
  const def = resolveCarColorChannels(undefined, '#FF2BD6', '#20E8FF');
  assert.deepEqual(def, {
    underglow: '#ff2bd6',
    trim: '#20e8ff',
    flame: '#ff2bd6',
    plasma: '#20e8ff',
  });

  // Legacy saves without explicit flame/plasma inherit from custom underglow/trim
  const legacy = resolveCarColorChannels(
    { enabled: true, underglow: '#39ff14', trim: '#00f5d4' },
    '#ff2bd6',
    '#20e8ff'
  );
  assert.deepEqual(legacy, {
    underglow: '#39ff14',
    trim: '#00f5d4',
    flame: '#39ff14',
    plasma: '#00f5d4',
  });

  // Independent flame + exhaust plasma customization leaves underglow & trim untouched
  const customFire = resolveCarColorChannels(
    { enabled: true, flame: '#ff6a00', plasma: '#56f28a' },
    '#ff2bd6',
    '#20e8ff'
  );
  assert.deepEqual(customFire, {
    underglow: '#ff2bd6',
    trim: '#20e8ff',
    flame: '#ff6a00',
    plasma: '#56f28a',
  });
});

test('computeThemeFirePalette honors custom flame and exhaust plasma tint overrides', () => {
  const base = computeThemeFirePalette('#ff2bd6', '#20e8ff', '#5b0e99');
  const custom = computeThemeFirePalette('#ff2bd6', '#20e8ff', '#5b0e99', '#ff5a1f', '#39ff14');

  assert.notEqual(custom.outer, base.outer);
  assert.notEqual(custom.mid, base.mid);
  assert.equal(custom.plasma, '#39ff14');
  assert.equal(custom.sparks[1], '#ff5a1f');
  assert.equal(custom.sparks[2], '#39ff14');
});

test('resolveCarColorChannels and computeThemeFirePalette inherit bought skin flame, plasma, and nitro defaults', () => {
  const goldSkin = resolveCarColorChannels(undefined, '#ffd34d', '#fff0a8', '#ff9d1c', '#fff088');
  assert.deepEqual(goldSkin, {
    underglow: '#ffd34d',
    trim: '#fff0a8',
    flame: '#ff9d1c',
    plasma: '#fff088',
  });

  const fire = computeThemeFirePalette('#ffd34d', '#fff0a8', '#b36b00', goldSkin.flame, goldSkin.plasma, '#ffd34d');
  assert.equal(fire.plasma, '#fff088');
  assert.equal(fire.nitro, '#ffd34d');
  assert.equal(fire.sparks[1], '#ff9d1c');
});

