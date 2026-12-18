export type CarColorChannel = 'underglow' | 'trim' | 'flame' | 'plasma';

export interface CarCustomColorEntry {
  enabled?: boolean;
  underglow?: string;
  trim?: string;
  flame?: string;
  plasma?: string;
}

export type CarColorMap = Record<string, CarCustomColorEntry>;

export interface QuickColorSwatch {
  name: string;
  hex: string;
}

export interface FullRidePreset {
  name: string;
  underglow: string;
  trim: string;
  flame: string;
  plasma: string;
}

export interface FlamePlasmaPreset {
  name: string;
  flame: string;
  plasma: string;
}

export const CAR_QUICK_SWATCHES: QuickColorSwatch[] = [
  { name: 'Neon Pink', hex: '#ff2bd6' },
  { name: 'Hyper Cyan', hex: '#00f0ff' },
  { name: 'Solar Orange', hex: '#ff5a1f' },
  { name: 'Volt Gold', hex: '#ffd34d' },
  { name: 'Toxic Lime', hex: '#39ff14' },
  { name: 'Matrix Green', hex: '#00ff88' },
  { name: 'Crimson Red', hex: '#ff1e56' },
  { name: 'Ultraviolet', hex: '#a84bff' },
  { name: 'Cobalt Blue', hex: '#1f8bff' },
  { name: 'Sakura Rose', hex: '#ff5ca8' },
  { name: 'Arctic Mint', hex: '#7dffe0' },
  { name: 'Pure White', hex: '#ffffff' },
];

export const RGB_PRESETS: FullRidePreset[] = [
  { name: 'Synthwave', underglow: '#ff2bd6', trim: '#20e8ff', flame: '#ff2bd6', plasma: '#20e8ff' },
  { name: 'Cyber Mint', underglow: '#39ff14', trim: '#00f5d4', flame: '#39ff14', plasma: '#00f5d4' },
  { name: 'Solar Flare', underglow: '#ff5a1f', trim: '#ffd34d', flame: '#ff5a1f', plasma: '#ffd34d' },
  { name: 'Plasma Ice', underglow: '#00d9ff', trim: '#ffffff', flame: '#00d9ff', plasma: '#9bf2ff' },
  { name: 'Blood Sport', underglow: '#ff1e56', trim: '#ff9f1c', flame: '#ff1e56', plasma: '#ff9f1c' },
  { name: 'Ultraviolet', underglow: '#a84bff', trim: '#ff70e8', flame: '#a84bff', plasma: '#ff70e8' },
  { name: 'Volt Gold', underglow: '#ffd34d', trim: '#b6ff2a', flame: '#ffd34d', plasma: '#b6ff2a' },
  { name: 'Arctic Halo', underglow: '#7dffe0', trim: '#b78bff', flame: '#7dffe0', plasma: '#b78bff' },
  { name: 'Sakura Neon', underglow: '#ff5ca8', trim: '#ffd86b', flame: '#ff429d', plasma: '#ffe6f2' },
  { name: 'Emerald Code', underglow: '#00ff88', trim: '#b8ff2a', flame: '#00ff77', plasma: '#d4ff66' },
  { name: 'Abyssal Reef', underglow: '#00f5d4', trim: '#ff4da6', flame: '#00e6c3', plasma: '#85b6ff' },
  { name: 'Obsidian Rose', underglow: '#ff2e7e', trim: '#ffd34d', flame: '#ff1a75', plasma: '#ffe070' },
];

export const FLAME_PLASMA_PRESETS: FlamePlasmaPreset[] = [
  { name: 'Purple Ion', flame: '#b429ff', plasma: '#ff42ec' },
  { name: 'Solar Jet', flame: '#ff5a1f', plasma: '#ffd34d' },
  { name: 'Hyper Cyan', flame: '#00d9ff', plasma: '#b8ffff' },
  { name: 'Toxic Afterburn', flame: '#56f28a', plasma: '#d4ff2a' },
  { name: 'Crimson Core', flame: '#ff1e56', plasma: '#ff8a1f' },
  { name: 'Astral White', flame: '#8a6bff', plasma: '#ffffff' },
  { name: 'Sakura Flame', flame: '#ff429d', plasma: '#ffd86b' },
  { name: 'Cobalt Arc', flame: '#0099ff', plasma: '#9df4ff' },
  { name: 'Emerald Torch', flame: '#00ff88', plasma: '#d4ff33' },
];

export function applySingleCarChannel(
  carColors: CarColorMap,
  carType: string,
  channel: CarColorChannel,
  hex: string
): CarColorMap {
  if (!carType) return carColors;
  const prev = carColors[carType] || {};
  return {
    ...carColors,
    [carType]: {
      ...prev,
      enabled: true,
      [channel]: hex,
    },
  };
}

export function applySingleCarFlamePlasma(
  carColors: CarColorMap,
  carType: string,
  flame: string,
  plasma: string
): CarColorMap {
  if (!carType) return carColors;
  const prev = carColors[carType] || {};
  return {
    ...carColors,
    [carType]: {
      ...prev,
      enabled: true,
      flame,
      plasma,
    },
  };
}

export function applySingleCarPreset(
  carColors: CarColorMap,
  carType: string,
  preset: FullRidePreset
): CarColorMap {
  if (!carType) return carColors;
  return {
    ...carColors,
    [carType]: {
      enabled: true,
      underglow: preset.underglow,
      trim: preset.trim,
      flame: preset.flame,
      plasma: preset.plasma,
    },
  };
}

export function resetSingleCarStyle(carColors: CarColorMap, carType: string): CarColorMap {
  if (!carType || !carColors[carType]) return carColors;
  const next = { ...carColors };
  delete next[carType];
  return next;
}

export function copyStyleToAllCars(
  carColors: CarColorMap,
  carTypes: string[],
  channels: { underglow: string; trim: string; flame: string; plasma: string }
): CarColorMap {
  const next: CarColorMap = { ...carColors };
  for (const t of carTypes) {
    if (!t) continue;
    next[t] = {
      enabled: true,
      underglow: channels.underglow,
      trim: channels.trim,
      flame: channels.flame,
      plasma: channels.plasma,
    };
  }
  return next;
}

export function getCustomizedCarCount(carColors: CarColorMap): number {
  return Object.values(carColors).filter((v) => !!v?.enabled).length;
}
