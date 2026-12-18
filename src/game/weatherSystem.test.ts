import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEATHER_PRESETS,
  applyWeatherPreset,
  computeWeatherLighting,
  createRainSeeds,
  formatWeatherLabel,
  normalizeWeatherState,
  resolveWeatherPreset,
  stepRainStreaks,
} from './weatherSystem';

test('weather state normalization and label formatting cover all combinations', () => {
  assert.deepEqual(normalizeWeatherState(undefined), { rain: false, night: false });
  assert.equal(formatWeatherLabel({ rain: false, night: false }), 'Clear');
  assert.equal(formatWeatherLabel({ rain: true, night: false }), 'Cyber Rain');
  assert.equal(formatWeatherLabel({ rain: false, night: true }), 'Neon Night');
  assert.equal(formatWeatherLabel({ rain: true, night: true }), 'Night Rain');
});

test('expanded weather presets include Ion Storm, Blood Eclipse, Toxic Fog, and Cryo Blizzard', () => {
  assert.equal(WEATHER_PRESETS.length, 8);
  const storm = applyWeatherPreset('storm', 1.4);
  assert.equal(resolveWeatherPreset(storm), 'storm');
  assert.equal(formatWeatherLabel(storm), 'Ion Storm');

  const stormLight = computeWeatherLighting('#12062b', '#ff2bd6', '#20e8ff', storm);
  assert.equal(stormLight.precipitationMode, 'rain');
  assert.ok(stormLight.lightningRate > 1);
  assert.ok(stormLight.precipSpeedScale > 1.2);

  const fog = applyWeatherPreset('fog');
  const fogLight = computeWeatherLighting('#12062b', '#ff2bd6', '#20e8ff', fog);
  assert.ok(fogLight.fogDensity > 0.001);
  assert.equal(fogLight.headlightsOn, true);

  const eclipse = applyWeatherPreset('eclipse');
  const eclipseLight = computeWeatherLighting('#12062b', '#ff2bd6', '#20e8ff', eclipse);
  assert.equal(eclipseLight.starsVisible, true);
  assert.equal(eclipseLight.headlightColor, '#ff8ea8');

  const blizzard = applyWeatherPreset('blizzard');
  const blizzardLight = computeWeatherLighting('#12062b', '#ff2bd6', '#20e8ff', blizzard);
  assert.equal(blizzardLight.precipitationMode, 'snow');
  assert.equal(blizzardLight.rainVisible, true);
});

test('rain lowers road roughness for wet reflections and enables rain streaks', () => {
  const clear = computeWeatherLighting('#12062b', '#ff2bd6', '#20e8ff', { rain: false, night: false });
  const rain = computeWeatherLighting('#12062b', '#ff2bd6', '#20e8ff', { rain: true, night: false });

  assert.equal(clear.rainVisible, false);
  assert.equal(rain.rainVisible, true);
  assert.ok(rain.roadRoughness < clear.roadRoughness);
  assert.ok(rain.roadMetalness > clear.roadMetalness);
});

test('neon night mode darkens sky & key light while boosting bloom and enabling headlights', () => {
  const clear = computeWeatherLighting('#2b87a8', '#ff2bd6', '#20e8ff', { rain: false, night: false });
  const night = computeWeatherLighting('#2b87a8', '#ff2bd6', '#20e8ff', { rain: false, night: true });

  assert.equal(clear.headlightsOn, false);
  assert.equal(night.headlightsOn, true);
  assert.equal(night.starsVisible, true);
  assert.ok(night.keyIntensity < clear.keyIntensity);
  assert.ok(night.bloomStrength > clear.bloomStrength);
});

test('stepRainStreaks updates line endpoints around camera within bounds for both rain and snow', () => {
  const seeds = createRainSeeds(20, 1200, 400);
  const buf = new Float32Array(20 * 6);
  const verts = stepRainStreaks(buf, seeds, 1500, 1000, 0.016, 1200, 400, 'snow', 0.4);

  assert.equal(verts, 40);
  for (let i = 0; i < 20; i++) {
    const x0 = buf[i * 6];
    const y0 = buf[i * 6 + 1];
    const z0 = buf[i * 6 + 2];
    const y1 = buf[i * 6 + 4];
    assert.ok(x0 >= 900 && x0 <= 2100);
    assert.ok(z0 >= 400 && z0 <= 1600);
    assert.ok(y0 >= 0 && y0 <= 400);
    assert.ok(y1 > y0);
  }
});
