export interface AerialTrackVisibility {
  visible: boolean;
  opacity: number;
  scale: number;
}

export interface HoverBobState {
  yOffset: number;
  pitchOffset: number;
  rollOffset: number;
}

export interface TurbineState {
  spinSpeed: number;
  flameLength: number;
  flameRadius: number;
  flicker: number;
}

export interface UnderglowState {
  outerOpacity: number;
  innerOpacity: number;
  scalePulse: number;
  contactOpacity: number;
}

export interface ThemeFirePalette {
  outer: string;
  mid: string;
  core: string;
  ring: string;
  plasma: string;
  nitro: string;
  sparks: [string, string, string, string];
}

export interface CustomCarColors {
  enabled?: boolean;
  underglow?: string;
  trim?: string;
  flame?: string;
  plasma?: string;
}

export interface ResolvedCarColors {
  underglow: string;
  trim: string;
  flame: string;
  plasma: string;
}

export const AERIAL_MIN_ALT = 8;
export const AERIAL_FULL_ALT = 38;

function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '#a820ff').replace('#', '').trim();
  const norm =
    clean.length === 3
      ? clean.replace(/(.)/g, '$1$1')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(norm, 16);
  if (!Number.isFinite(n)) return { r: 168, g: 32, b: 255 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHexRgb(r: number, g: number, b: number): string {
  const c = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  const w = Math.max(0, Math.min(1, t));
  return toHexRgb(
    a.r + (b.r - a.r) * w,
    a.g + (b.g - a.g) * w,
    a.b + (b.b - a.b) * w
  );
}

function normalizeHex(hex: string | undefined, fallback: string): string {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    return ('#' + clean.slice(1).replace(/(.)/g, '$1$1')).toLowerCase();
  }
  return fallback;
}

/**
 * Resolves the four effective color channels (underglow, trim, flame, exhaust plasma)
 * for a vehicle from a base skin/theme palette (with optional skin-specific flame &
 * plasma colors) and optional per-car overrides.
 */
export function resolveCarColorChannels(
  custom: CustomCarColors | null | undefined,
  basePrimaryHex: string,
  baseSecondaryHex: string,
  baseFlameHex?: string,
  basePlasmaHex?: string
): ResolvedCarColors {
  const baseGlow = normalizeHex(basePrimaryHex, '#ff2bd6');
  const baseTrim = normalizeHex(baseSecondaryHex, '#20e8ff');
  const defaultFlame = normalizeHex(baseFlameHex, baseGlow);
  const defaultPlasma = normalizeHex(basePlasmaHex, baseTrim);
  if (!custom || !custom.enabled) {
    return { underglow: baseGlow, trim: baseTrim, flame: defaultFlame, plasma: defaultPlasma };
  }
  const underglow = normalizeHex(custom.underglow, baseGlow);
  const trim = normalizeHex(custom.trim, baseTrim);
  const flame = normalizeHex(custom.flame, custom.underglow ? underglow : defaultFlame);
  const plasma = normalizeHex(custom.plasma, custom.trim ? trim : defaultPlasma);
  return { underglow, trim, flame, plasma };
}

/**
 * Derives a vibrant multi-layer thruster fire, exhaust plasma, and nitro palette from
 * the active theme/skin colors and optional custom flame/plasma overrides.
 */
export function computeThemeFirePalette(
  primaryHex: string,
  secondaryHex: string,
  hullHex?: string,
  customFlameHex?: string,
  customPlasmaHex?: string,
  customNitroHex?: string
): ThemeFirePalette {
  const flameBase = normalizeHex(customFlameHex, normalizeHex(primaryHex, '#ff2bd6'));
  const plasmaBase = normalizeHex(customPlasmaHex, normalizeHex(secondaryHex, '#20e8ff'));
  const hasCustomFlame = Boolean(customFlameHex);
  const hasCustomPlasma = Boolean(customPlasmaHex);

  const baseOuter = hasCustomFlame
    ? mixHex(flameBase, '#24053a', 0.16)
    : hullHex
      ? mixHex(flameBase, hullHex, 0.35)
      : mixHex(flameBase, '#4a008a', 0.3);
  const outer = mixHex(baseOuter, flameBase, hasCustomFlame ? 0.45 : 0.25);
  const mid = mixHex(flameBase, hasCustomFlame ? '#ffffff' : plasmaBase, hasCustomFlame ? 0.14 : 0.2);
  const core = mixHex(mixHex(flameBase, plasmaBase, 0.35), '#ffffff', 0.72);
  const ring = mixHex(plasmaBase, flameBase, hasCustomFlame || hasCustomPlasma ? 0.12 : 0.25);
  const nitro = normalizeHex(customNitroHex, mixHex(flameBase, plasmaBase, 0.35));

  return {
    outer,
    mid,
    core,
    ring,
    plasma: plasmaBase,
    nitro,
    sparks: [outer, flameBase, plasmaBase, core],
  };
}

/**
 * Computes whether the aerial track (sky torches, sky boost rings, sky stars)
 * should be visible. It is completely hidden when on the ground or in the menu,
 * and fades/scales in smoothly once airborne above AERIAL_MIN_ALT.
 */
export function computeAerialTrackVisibility(
  isRunning: boolean,
  altitude: number
): AerialTrackVisibility {
  if (!isRunning || !Number.isFinite(altitude) || altitude <= AERIAL_MIN_ALT) {
    return { visible: false, opacity: 0, scale: 0 };
  }
  const t = Math.max(
    0,
    Math.min(1, (altitude - AERIAL_MIN_ALT) / (AERIAL_FULL_ALT - AERIAL_MIN_ALT))
  );
  const eased = t * t * (3 - 2 * t);
  return {
    visible: eased > 0.01,
    opacity: eased,
    scale: 0.35 + 0.65 * eased,
  };
}

/**
 * Computes a gentle hover bob and subtle attitude float for wheel-less hover vehicles.
 */
export function computeHoverBob(
  timeSec: number,
  baseHeight = 8.5,
  phase = 0
): HoverBobState {
  const waveA = Math.sin(timeSec * 3.8 + phase);
  const waveB = Math.cos(timeSec * 2.3 + phase * 0.7);
  return {
    yOffset: baseHeight + waveA * 2.2 + waveB * 0.8,
    pitchOffset: Math.sin(timeSec * 2.7 + phase) * 0.018,
    rollOffset: Math.cos(timeSec * 3.1 + phase) * 0.02,
  };
}

/**
 * Computes spinning turbine angular speed and thruster fire flame sizing.
 */
export function computeTurbineState(
  timeSec: number,
  speedNorm: number,
  throttle: boolean,
  boost: boolean,
  power: boolean,
  phase = 0
): TurbineState {
  const clampedSpd = Math.max(0, Math.min(1.5, speedNorm));
  const flicker =
    0.88 +
    Math.sin(timeSec * 42 + phase) * 0.09 +
    Math.cos(timeSec * 67 + phase * 1.3) * 0.07;

  const spinSpeed =
    15 +
    clampedSpd * 18 +
    (throttle ? 8 : 0) +
    (boost ? 14 : 0) +
    (power ? 18 : 0);

  const baseLen =
    (0.78 + clampedSpd * 0.45 + (throttle ? 0.34 : 0) + (boost ? 0.55 : 0) + (power ? 0.72 : 0)) *
    flicker;

  const baseRad =
    (0.86 + clampedSpd * 0.16 + (throttle ? 0.14 : 0) + (boost || power ? 0.24 : 0)) *
    (0.95 + (flicker - 0.88) * 0.4);

  return {
    spinSpeed,
    flameLength: baseLen,
    flameRadius: baseRad,
    flicker,
  };
}

/**
 * Computes soft radial underglow pulsing and ground contact shadow fade with altitude.
 */
export function computeUnderglowState(
  timeSec: number,
  altitude: number,
  boost: boolean,
  power: boolean,
  phase = 0
): UnderglowState {
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + phase);
  const altFade = Math.max(0, 1 - Math.max(0, altitude) / 140);
  const boostLift = power ? 0.2 : boost ? 0.14 : 0;

  return {
    outerOpacity: (0.46 + pulse * 0.08 + boostLift * 0.7) * (0.32 + 0.68 * altFade),
    innerOpacity: (0.24 + pulse * 0.06 + boostLift * 0.5) * (0.28 + 0.72 * altFade),
    scalePulse: 0.97 + pulse * 0.06 + (power ? 0.1 : boost ? 0.06 : 0),
    contactOpacity: 0.48 * Math.max(0, 1 - Math.max(0, altitude) / 90),
  };
}
