export type WeatherPresetId =
  | 'clear'
  | 'rain'
  | 'night'
  | 'night-rain'
  | 'storm'
  | 'eclipse'
  | 'fog'
  | 'blizzard';

export type PrecipitationMode = 'none' | 'rain' | 'snow';

export interface WeatherState {
  rain: boolean;
  night: boolean;
  preset?: WeatherPresetId;
  intensity?: number;
}

export interface WeatherPresetMeta {
  id: WeatherPresetId;
  name: string;
  desc: string;
  accent: string;
  rain: boolean;
  night: boolean;
  precipitation: PrecipitationMode;
}

export const WEATHER_PRESETS: WeatherPresetMeta[] = [
  { id: 'clear', name: 'Clear Sky', desc: 'Crisp arena theme lighting', accent: '#20e8ff', rain: false, night: false, precipitation: 'none' },
  { id: 'rain', name: 'Cyber Rain', desc: 'Wet asphalt & diagonal rain [R]', accent: '#4ef2ff', rain: true, night: false, precipitation: 'rain' },
  { id: 'night', name: 'Neon Night', desc: 'Obsidian sky, stars & neon glow [N]', accent: '#a86bff', rain: false, night: true, precipitation: 'none' },
  { id: 'night-rain', name: 'Night Rain', desc: 'Midnight reflections & neon rain', accent: '#ff2bd6', rain: true, night: true, precipitation: 'rain' },
  { id: 'storm', name: 'Ion Storm', desc: 'Rapid cyan lightning & heavy squall', accent: '#00f5ff', rain: true, night: true, precipitation: 'rain' },
  { id: 'eclipse', name: 'Blood Eclipse', desc: 'Crimson moon sky, stars & ember glow', accent: '#ff3366', rain: false, night: true, precipitation: 'none' },
  { id: 'fog', name: 'Toxic Fog', desc: 'Dense neon mist & bright arena glow', accent: '#3ef7a8', rain: false, night: true, precipitation: 'none' },
  { id: 'blizzard', name: 'Cryo Blizzard', desc: 'Swirling 3D ice drift & frosted road', accent: '#b8f4ff', rain: false, night: true, precipitation: 'snow' },
];

export interface WeatherLightingProfile {
  bgColor: string;
  fogColor: string;
  fogDensity: number;
  hemiIntensity: number;
  keyIntensity: number;
  keyColor: string;
  roadRoughness: number;
  roadMetalness: number;
  groundRoughness: number;
  bloomStrength: number;
  envIntensity: number;
  rainVisible: boolean;
  precipitationMode: PrecipitationMode;
  rainColor: string;
  rainOpacity: number;
  precipSpeedScale: number;
  lightningRate: number;
  headlightsOn: boolean;
  headlightIntensity: number;
  headlightColor: string;
  starsVisible: boolean;
  ambientTint: string;
}

export function normalizeWeatherState(input?: Partial<WeatherState> | null): WeatherState {
  const out: WeatherState = {
    rain: !!input?.rain,
    night: !!input?.night,
  };
  if (input?.preset && WEATHER_PRESETS.some((p) => p.id === input.preset)) {
    out.preset = input.preset;
  }
  if (typeof input?.intensity === 'number' && Number.isFinite(input.intensity)) {
    out.intensity = Math.max(0.5, Math.min(1.5, input.intensity));
  }
  return out;
}

export function resolveWeatherPreset(weather?: Partial<WeatherState> | null): WeatherPresetId {
  const w = normalizeWeatherState(weather);
  if (w.preset) return w.preset;
  if (w.rain && w.night) return 'night-rain';
  if (w.night) return 'night';
  if (w.rain) return 'rain';
  return 'clear';
}

export function applyWeatherPreset(presetId: WeatherPresetId, intensity = 1): WeatherState {
  const meta = WEATHER_PRESETS.find((p) => p.id === presetId) || WEATHER_PRESETS[0];
  const clamped = Math.max(0.5, Math.min(1.5, Number.isFinite(intensity) ? intensity : 1));
  return {
    rain: meta.rain,
    night: meta.night,
    preset: meta.id,
    intensity: clamped,
  };
}

export function formatWeatherLabel(weather: WeatherState): string {
  const id = resolveWeatherPreset(weather);
  const found = WEATHER_PRESETS.find((p) => p.id === id);
  if (found && id !== 'clear') return found.name;
  return 'Clear';
}

/**
 * Computes scene atmosphere, fog, wet-road gloss, bloom intensity, precipitation mode,
 * and night headlights cleanly for all 8 weather presets & custom rain/night toggles.
 */
export function computeWeatherLighting(
  themeBgHex: string,
  themeNeonA: string,
  themeNeonB: string,
  weather: WeatherState,
  lightningFlash = 0
): WeatherLightingProfile {
  const flash = Math.max(0, Math.min(1, lightningFlash));
  const preset = resolveWeatherPreset(weather);
  const intensity = typeof weather?.intensity === 'number' ? Math.max(0.5, Math.min(1.5, weather.intensity)) : 1;

  if (preset === 'storm') {
    return {
      bgColor: flash > 0.05 ? '#1e3568' : '#02020d',
      fogColor: flash > 0.05 ? '#264682' : '#05051a',
      fogDensity: 0.00058 * (0.75 + 0.25 * intensity),
      hemiIntensity: 0.26 + flash * 0.95,
      keyIntensity: 0.30 + flash * 1.35,
      keyColor: flash > 0.08 ? '#c8f6ff' : '#5882e0',
      roadRoughness: 0.38,
      roadMetalness: 0.20,
      groundRoughness: 0.88,
      bloomStrength: 0.50 + flash * 0.16,
      envIntensity: 0.16,
      rainVisible: true,
      precipitationMode: 'rain',
      rainColor: '#56f5ff',
      rainOpacity: Math.min(0.95, 0.72 + 0.16 * intensity),
      precipSpeedScale: 1.28 * (0.8 + 0.2 * intensity),
      lightningRate: 1.65 * intensity,
      headlightsOn: true,
      headlightIntensity: 3.6,
      headlightColor: '#9cf6ff',
      starsVisible: false,
      ambientTint: themeNeonB || '#20e8ff',
    };
  }

  if (preset === 'eclipse') {
    return {
      bgColor: '#12020b',
      fogColor: '#1b0312',
      fogDensity: 0.00052 * (0.75 + 0.25 * intensity),
      hemiIntensity: 0.32,
      keyIntensity: 0.42,
      keyColor: '#ff5277',
      roadRoughness: 0.58,
      roadMetalness: 0.14,
      groundRoughness: 0.90,
      bloomStrength: 0.46,
      envIntensity: 0.18,
      rainVisible: false,
      precipitationMode: 'none',
      rainColor: '#ff7096',
      rainOpacity: 0,
      precipSpeedScale: 1,
      lightningRate: 0,
      headlightsOn: true,
      headlightIntensity: 3.5,
      headlightColor: '#ff8ea8',
      starsVisible: true,
      ambientTint: '#ff245b',
    };
  }

  if (preset === 'fog') {
    return {
      bgColor: '#05151a',
      fogColor: '#0a262c',
      fogDensity: 0.00125 * (0.7 + 0.3 * intensity),
      hemiIntensity: 0.38,
      keyIntensity: 0.44,
      keyColor: '#76ffe0',
      roadRoughness: 0.56,
      roadMetalness: 0.14,
      groundRoughness: 0.88,
      bloomStrength: 0.44,
      envIntensity: 0.20,
      rainVisible: false,
      precipitationMode: 'none',
      rainColor: '#66ffd8',
      rainOpacity: 0,
      precipSpeedScale: 1,
      lightningRate: 0,
      headlightsOn: true,
      headlightIntensity: 3.6,
      headlightColor: '#88ffe8',
      starsVisible: false,
      ambientTint: '#25f0b8',
    };
  }

  if (preset === 'blizzard') {
    return {
      bgColor: '#071426',
      fogColor: '#0e223d',
      fogDensity: 0.00072 * (0.75 + 0.25 * intensity),
      hemiIntensity: 0.46,
      keyIntensity: 0.56,
      keyColor: '#cceeff',
      roadRoughness: 0.46,
      roadMetalness: 0.16,
      groundRoughness: 0.84,
      bloomStrength: 0.42,
      envIntensity: 0.24,
      rainVisible: true,
      precipitationMode: 'snow',
      rainColor: '#e4f8ff',
      rainOpacity: Math.min(0.92, 0.70 + 0.14 * intensity),
      precipSpeedScale: 0.38 * (0.8 + 0.2 * intensity),
      lightningRate: 0,
      headlightsOn: true,
      headlightIntensity: 3.5,
      headlightColor: '#b8f2ff',
      starsVisible: true,
      ambientTint: '#6cd8ff',
    };
  }

  const { rain, night } = weather;

  if (night && rain) {
    return {
      bgColor: flash > 0.05 ? '#162244' : '#02010a',
      fogColor: flash > 0.05 ? '#1b2b54' : '#040310',
      fogDensity: 0.00052 * (0.8 + 0.2 * intensity),
      hemiIntensity: 0.28 + flash * 0.65,
      keyIntensity: 0.34 + flash * 1.10,
      keyColor: flash > 0.1 ? '#d8f4ff' : '#4a68b8',
      roadRoughness: 0.40,
      roadMetalness: 0.18,
      groundRoughness: 0.88,
      bloomStrength: 0.48,
      envIntensity: 0.16,
      rainVisible: true,
      precipitationMode: 'rain',
      rainColor: themeNeonB || '#4ef2ff',
      rainOpacity: Math.min(0.92, 0.62 + 0.15 * intensity),
      precipSpeedScale: intensity,
      lightningRate: 0.9 * intensity,
      headlightsOn: true,
      headlightIntensity: 3.4,
      headlightColor: '#8af4ff',
      starsVisible: true,
      ambientTint: themeNeonA,
    };
  }

  if (night) {
    return {
      bgColor: '#020108',
      fogColor: '#040210',
      fogDensity: 0.00044,
      hemiIntensity: 0.26,
      keyIntensity: 0.32,
      keyColor: '#5e76cc',
      roadRoughness: 0.62,
      roadMetalness: 0.12,
      groundRoughness: 0.90,
      bloomStrength: 0.46,
      envIntensity: 0.18,
      rainVisible: false,
      precipitationMode: 'none',
      rainColor: '#88d8ff',
      rainOpacity: 0,
      precipSpeedScale: 1,
      lightningRate: 0,
      headlightsOn: true,
      headlightIntensity: 3.3,
      headlightColor: '#8af4ff',
      starsVisible: true,
      ambientTint: themeNeonA,
    };
  }

  if (rain) {
    return {
      bgColor: flash > 0.05 ? '#203258' : '#0a1428',
      fogColor: flash > 0.05 ? '#283f6a' : '#0d1a33',
      fogDensity: 0.00048 * (0.8 + 0.2 * intensity),
      hemiIntensity: 0.60 + flash * 0.65,
      keyIntensity: 0.78 + flash * 1.10,
      keyColor: flash > 0.1 ? '#e2f6ff' : '#a8c6eb',
      roadRoughness: 0.44,
      roadMetalness: 0.16,
      groundRoughness: 0.80,
      bloomStrength: 0.36,
      envIntensity: 0.34,
      rainVisible: true,
      precipitationMode: 'rain',
      rainColor: '#9ce6ff',
      rainOpacity: Math.min(0.9, 0.56 + 0.15 * intensity),
      precipSpeedScale: intensity,
      lightningRate: 0.75 * intensity,
      headlightsOn: false,
      headlightIntensity: 0,
      headlightColor: '#8af4ff',
      starsVisible: false,
      ambientTint: themeNeonB,
    };
  }

  return {
    bgColor: themeBgHex,
    fogColor: themeBgHex,
    fogDensity: 0.00038,
    hemiIntensity: 0.78,
    keyIntensity: 1.15,
    keyColor: '#fff2e0',
    roadRoughness: 0.86,
    roadMetalness: 0.04,
    groundRoughness: 0.94,
    bloomStrength: 0.30,
    envIntensity: 0.58,
    rainVisible: false,
    precipitationMode: 'none',
    rainColor: '#9ce6ff',
    rainOpacity: 0,
    precipSpeedScale: 1,
    lightningRate: 0,
    headlightsOn: false,
    headlightIntensity: 0,
    headlightColor: '#8af4ff',
    starsVisible: false,
    ambientTint: themeNeonA,
  };
}

export interface RainDropSeed {
  x: number;
  y: number;
  z: number;
  len: number;
  speedMul: number;
}

export function createRainSeeds(count: number, boxSpan = 1600, maxHeight = 520, seed = 1337): RainDropSeed[] {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    x: rnd() * boxSpan,
    y: rnd() * maxHeight,
    z: rnd() * boxSpan,
    len: 20 + rnd() * 18,
    speedMul: 0.82 + rnd() * 0.36,
  }));
}

/**
 * Updates diagonal 3D rain or blizzard snow streaks in-place inside a pre-allocated Float32Array.
 * Wraps smoothly around `(camX, camZ)` so precipitation fills the view anywhere on the circuit.
 */
export function stepRainStreaks(
  outPositions: Float32Array,
  seeds: RainDropSeed[],
  camX: number,
  camZ: number,
  dt: number,
  boxSpan = 1600,
  maxHeight = 520,
  mode: PrecipitationMode = 'rain',
  speedScale = 1
): number {
  const wrap = (v: number, m: number) => ((v % m) + m) % m;
  const half = boxSpan * 0.5;
  const minX = camX - half;
  const minZ = camZ - half;
  const isSnow = mode === 'snow';
  const scale = Math.max(0.25, speedScale);
  const windX = (isSnow ? -165 : -115) * scale;
  const windZ = (isSnow ? 92 : 55) * scale;
  const fallSpeed = (isSnow ? 210 : 760) * scale;

  let written = 0;
  for (let i = 0; i < seeds.length; i++) {
    const base = i * 6;
    if (base + 5 >= outPositions.length) break;
    const d = seeds[i];
    const gust = isSnow ? Math.sin(d.y * 0.045 + i) * 55 : 0;
    d.x += (windX + gust) * d.speedMul * dt;
    d.z += windZ * d.speedMul * dt;
    d.y = wrap(d.y - fallSpeed * d.speedMul * dt, maxHeight);

    const wx = minX + wrap(d.x - minX, boxSpan);
    const wy = d.y;
    const wz = minZ + wrap(d.z - minZ, boxSpan);

    const streakLen = isSnow ? d.len * 0.28 : d.len;
    const sx = ((windX + gust) / fallSpeed) * streakLen;
    const sz = (windZ / fallSpeed) * streakLen;

    outPositions[base] = wx;
    outPositions[base + 1] = wy;
    outPositions[base + 2] = wz;
    outPositions[base + 3] = wx - sx;
    outPositions[base + 4] = wy + streakLen;
    outPositions[base + 5] = wz - sz;
    written++;
  }
  return written * 2;
}
