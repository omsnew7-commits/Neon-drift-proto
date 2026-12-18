import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAR_QUICK_SWATCHES,
  FLAME_PLASMA_PRESETS,
  RGB_PRESETS,
  applySingleCarChannel,
  applySingleCarFlamePlasma,
  applySingleCarPreset,
  copyStyleToAllCars,
  getCustomizedCarCount,
  resetSingleCarStyle,
} from './carStylePresets';

test('single-car channel update affects only the target car without mutating others', () => {
  const initial = applySingleCarChannel({}, 'coupe', 'plasma', '#00f0ff');
  const next = applySingleCarChannel(initial, 'seraphim', 'flame', '#ff1e56');

  assert.equal(next.coupe.plasma, '#00f0ff');
  assert.equal(next.coupe.flame, undefined);
  assert.equal(next.seraphim.enabled, true);
  assert.equal(next.seraphim.flame, '#ff1e56');
  assert.equal(getCustomizedCarCount(next), 2);
});

test('flame & plasma preset preserves existing underglow and trim overrides on a single car', () => {
  let map = applySingleCarChannel({}, 'kitsune', 'underglow', '#39ff14');
  map = applySingleCarChannel(map, 'kitsune', 'trim', '#ffffff');
  map = applySingleCarFlamePlasma(map, 'kitsune', '#ff5a1f', '#ffd34d');

  assert.equal(map.kitsune.underglow, '#39ff14');
  assert.equal(map.kitsune.trim, '#ffffff');
  assert.equal(map.kitsune.flame, '#ff5a1f');
  assert.equal(map.kitsune.plasma, '#ffd34d');
});

test('full preset and reset operate cleanly per car', () => {
  const map = applySingleCarPreset({}, 'dragon', RGB_PRESETS[0]);
  const withOther = applySingleCarPreset(map, 'phoenix', RGB_PRESETS[2]);
  const afterReset = resetSingleCarStyle(withOther, 'dragon');

  assert.equal(afterReset.dragon, undefined);
  assert.equal(afterReset.phoenix.plasma, RGB_PRESETS[2].plasma);
  assert.equal(getCustomizedCarCount(afterReset), 1);
});

test('quick swatches and presets provide curated unique entries and copyToAll populates roster', () => {
  assert.equal(CAR_QUICK_SWATCHES.length, 12);
  assert.ok(FLAME_PLASMA_PRESETS.length >= 9);
  const synced = copyStyleToAllCars({}, ['coupe', 'seraphim', 'kitsune'], RGB_PRESETS[1]);
  assert.equal(getCustomizedCarCount(synced), 3);
  assert.equal(synced.kitsune.plasma, RGB_PRESETS[1].plasma);
});
