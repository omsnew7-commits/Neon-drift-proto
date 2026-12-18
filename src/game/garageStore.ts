export const STARTER_CAR_TYPES = ['coupe', 'plane', 'pegasus'] as const;

export const CAR_PRICES: Record<string, number> = {
  coupe: 0,
  plane: 0,
  pegasus: 0,
  truck: 180,
  pod: 240,
  muscle: 280,
  bike: 340,
  ship: 420,
  warp: 520,
  super: 600,
  titan: 680,
  ufo: 760,
  jet: 850,
  chrono: 920,
  phase: 1050,
  storm: 1180,
  singularity: 1280,
  f1: 1400,
  unicorn: 1600,
  kraken: 1750,
  hydra: 1900,
  dragon: 2100,
  leviathan: 2300,
  griffin: 2500,
  cerberus: 2700,
  kitsune: 2900,
  phoenix: 3100,
  seraphim: 3500,
};

export interface UpgradeDef {
  key: 'speed' | 'accel' | 'handling' | 'power' | 'magnet' | 'payout' | 'armor' | 'nitroTank';
  category: 'chassis' | 'tech';
  name: string;
  desc: string;
  prices: readonly [number, number, number, number, number];
}

export const ALL_UPGRADES: readonly UpgradeDef[] = [
  { key: 'speed', category: 'chassis', name: 'Turbo Core', desc: '+6% Top Speed per tier', prices: [120, 260, 480, 780, 1200] },
  { key: 'accel', category: 'chassis', name: 'Thruster Coils', desc: '+8% Acceleration & Launch per tier', prices: [100, 220, 420, 700, 1100] },
  { key: 'handling', category: 'chassis', name: 'Drift Suspension', desc: '+7% Cornering & Drift Control per tier', prices: [110, 240, 450, 740, 1150] },
  { key: 'power', category: 'chassis', name: 'Mythic Capacitor', desc: '+10% Power Duration, -8% Cooldown per tier', prices: [140, 300, 540, 860, 1300] },
  { key: 'magnet', category: 'tech', name: 'Star Magnet Coil', desc: '+22% Coin & Star pickup radius per tier', prices: [90, 190, 340, 560, 880] },
  { key: 'payout', category: 'tech', name: 'Drift Bounty Chip', desc: '+12% Credits from drifts, coins & finishes per tier', prices: [150, 320, 580, 920, 1450] },
  { key: 'armor', category: 'tech', name: 'Titanium Chassis', desc: '+18 Max Armor HP & +20% Survival regen per tier', prices: [110, 230, 420, 700, 1080] },
  { key: 'nitroTank', category: 'tech', name: 'Overdrive Nitro Cell', desc: '+10% Boost Pad & Sky Ring speed surge per tier', prices: [130, 270, 490, 800, 1250] },
];

export interface BoosterDef {
  key: 'headStart' | 'doubleCash' | 'shieldCharge' | 'powerPack';
  name: string;
  badge: string;
  price: number;
  maxStack: number;
  desc: string;
}

export const RUN_BOOSTERS: readonly BoosterDef[] = [
  { key: 'headStart', name: 'Rocket Launch Boost', badge: 'START SURGE', price: 75, maxStack: 5, desc: '3.2s supercharged nitro launch right off the start line' },
  { key: 'doubleCash', name: '2× Cash Contract', badge: '2× CREDITS', price: 140, maxStack: 5, desc: 'Doubles all credits earned throughout your next run' },
  { key: 'shieldCharge', name: 'Aegis Crash Shield', badge: '2× SHIELD', price: 90, maxStack: 5, desc: 'Absorbs 2 crashes with zero combo loss or HP damage' },
  { key: 'powerPack', name: 'Overcharge Core', badge: '-40% CD', price: 100, maxStack: 5, desc: '40% faster [E] power recharge for your entire next run' },
];

export interface TrailFxDef {
  id: 'standard' | 'holo' | 'stardust' | 'hellfire';
  name: string;
  price: number;
  colors: readonly [string, string, string];
  desc: string;
}

export const TRAIL_FX_PACKS: readonly TrailFxDef[] = [
  { id: 'standard', name: 'Standard Neon', price: 0, colors: ['#20e8ff', '#ff2bd6', '#ffffff'], desc: 'Classic theme-matched exhaust & drift sparks' },
  { id: 'holo', name: 'Holo Lightning', price: 260, colors: ['#36f5ff', '#ffd34d', '#ffffff'], desc: 'Electric cyan-gold arc sparks during drifts' },
  { id: 'stardust', name: 'Astral Stardust', price: 420, colors: ['#c84bff', '#7dffe0', '#ffe875'], desc: 'Prism starlight ember wake on throttle & flight' },
  { id: 'hellfire', name: 'Apex Aftershock', price: 650, colors: ['#ff3b18', '#ffd34d', '#00ffc8'], desc: 'High-density plasma aftershock flames & drift flare' },
];

export type UpgradeMap = Record<UpgradeDef['key'], number>;
export type BoosterMap = Record<BoosterDef['key'], number>;

export interface ActiveRunBoosters {
  headStart: boolean;
  doubleCash: boolean;
  shieldCharges: number;
  powerPack: boolean;
}

export function getCarPrice(type: string): number {
  return CAR_PRICES[type] ?? 0;
}

export function normalizeUnlockedCars(raw: unknown): string[] {
  const valid = new Set(Object.keys(CAR_PRICES));
  const out = new Set<string>(STARTER_CAR_TYPES);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && valid.has(item)) out.add(item);
    }
  }
  return Array.from(out);
}

export function isCarUnlocked(unlockedCars: readonly string[], type: string): boolean {
  return STARTER_CAR_TYPES.includes(type as (typeof STARTER_CAR_TYPES)[number]) || unlockedCars.includes(type);
}

export function normalizeUpgrades(raw: unknown): UpgradeMap {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const clamp = (v: unknown) => {
    const n = Math.floor(Number(v) || 0);
    return Math.max(0, Math.min(5, n));
  };
  return {
    speed: clamp(src.speed),
    accel: clamp(src.accel),
    handling: clamp(src.handling),
    power: clamp(src.power),
    magnet: clamp(src.magnet),
    payout: clamp(src.payout),
    armor: clamp(src.armor),
    nitroTank: clamp(src.nitroTank),
  };
}

export function normalizeBoosters(raw: unknown): BoosterMap {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const clamp = (v: unknown) => {
    const n = Math.floor(Number(v) || 0);
    return Math.max(0, Math.min(5, n));
  };
  return {
    headStart: clamp(src.headStart),
    doubleCash: clamp(src.doubleCash),
    shieldCharge: clamp(src.shieldCharge),
    powerPack: clamp(src.powerPack),
  };
}

export function normalizeUnlockedTrailFx(raw: unknown): string[] {
  const valid = new Set<string>(TRAIL_FX_PACKS.map(p => p.id));
  const out = new Set<string>(['standard']);
  if (Array.isArray(raw)) {
    for (const id of raw) {
      if (typeof id === 'string' && valid.has(id)) out.add(id);
    }
  }
  return Array.from(out);
}

export function purchaseCar(
  cash: number,
  unlockedCars: readonly string[],
  type: string
): { ok: boolean; cash: number; unlockedCars: string[]; reason?: 'owned' | 'funds' | 'invalid' } {
  if (!(type in CAR_PRICES)) {
    return { ok: false, cash, unlockedCars: normalizeUnlockedCars(unlockedCars), reason: 'invalid' };
  }
  const normalized = normalizeUnlockedCars(unlockedCars);
  if (isCarUnlocked(normalized, type)) {
    return { ok: false, cash, unlockedCars: normalized, reason: 'owned' };
  }
  const price = getCarPrice(type);
  if (cash < price) {
    return { ok: false, cash, unlockedCars: normalized, reason: 'funds' };
  }
  return {
    ok: true,
    cash: cash - price,
    unlockedCars: [...normalized, type],
  };
}

export function purchaseUpgrade(
  cash: number,
  upgrades: UpgradeMap,
  key: UpgradeDef['key']
): { ok: boolean; cash: number; upgrades: UpgradeMap; reason?: 'maxed' | 'funds' | 'invalid' } {
  const def = ALL_UPGRADES.find(u => u.key === key);
  if (!def) return { ok: false, cash, upgrades, reason: 'invalid' };
  const lvl = upgrades[key] || 0;
  if (lvl >= 5) return { ok: false, cash, upgrades, reason: 'maxed' };
  const price = def.prices[lvl];
  if (cash < price) return { ok: false, cash, upgrades, reason: 'funds' };
  return {
    ok: true,
    cash: cash - price,
    upgrades: { ...upgrades, [key]: lvl + 1 },
  };
}

export function purchaseBooster(
  cash: number,
  boosters: BoosterMap,
  key: BoosterDef['key']
): { ok: boolean; cash: number; boosters: BoosterMap; reason?: 'full' | 'funds' | 'invalid' } {
  const def = RUN_BOOSTERS.find(b => b.key === key);
  if (!def) return { ok: false, cash, boosters, reason: 'invalid' };
  const count = boosters[key] || 0;
  if (count >= def.maxStack) return { ok: false, cash, boosters, reason: 'full' };
  if (cash < def.price) return { ok: false, cash, boosters, reason: 'funds' };
  return {
    ok: true,
    cash: cash - def.price,
    boosters: { ...boosters, [key]: count + 1 },
  };
}

export function purchaseOrEquipTrailFx(
  cash: number,
  unlockedFx: readonly string[],
  equippedFx: string,
  id: TrailFxDef['id']
): { ok: boolean; cash: number; unlockedFx: string[]; equippedFx: string; reason?: 'funds' | 'invalid' } {
  const def = TRAIL_FX_PACKS.find(p => p.id === id);
  if (!def) return { ok: false, cash, unlockedFx: normalizeUnlockedTrailFx(unlockedFx), equippedFx, reason: 'invalid' };
  const owned = normalizeUnlockedTrailFx(unlockedFx);
  if (owned.includes(id)) {
    return { ok: true, cash, unlockedFx: owned, equippedFx: id };
  }
  if (cash < def.price) {
    return { ok: false, cash, unlockedFx: owned, equippedFx, reason: 'funds' };
  }
  return {
    ok: true,
    cash: cash - def.price,
    unlockedFx: [...owned, id],
    equippedFx: id,
  };
}

export function consumeBoostersForRun(boosters: BoosterMap): {
  active: ActiveRunBoosters;
  nextBoosters: BoosterMap;
} {
  const nextBoosters: BoosterMap = { ...boosters };
  const take = (key: BoosterDef['key']) => {
    if ((nextBoosters[key] || 0) > 0) {
      nextBoosters[key] -= 1;
      return true;
    }
    return false;
  };
  const headStart = take('headStart');
  const doubleCash = take('doubleCash');
  const shieldCharges = take('shieldCharge') ? 2 : 0;
  const powerPack = take('powerPack');
  return {
    active: { headStart, doubleCash, shieldCharges, powerPack },
    nextBoosters,
  };
}

export function computeCashReward(
  baseCash: number,
  payoutLevel: number,
  doubleCashActive: boolean
): number {
  const safeBase = Math.max(0, Number(baseCash) || 0);
  const mult = (1 + Math.max(0, Math.min(5, payoutLevel)) * 0.12) * (doubleCashActive ? 2 : 1);
  return Math.round(safeBase * mult);
}

export function computeRunUpgrades(upgrades: UpgradeMap, active?: Partial<ActiveRunBoosters>) {
  const cdBase = Math.max(0.55, 1 - upgrades.power * 0.08);
  return {
    speed: 1 + upgrades.speed * 0.06,
    accel: 1 + upgrades.accel * 0.08,
    turn: 1 + upgrades.handling * 0.07,
    dur: 1 + upgrades.power * 0.10,
    cd: active?.powerPack ? cdBase * 0.6 : cdBase,
    magnetMul: 1 + upgrades.magnet * 0.22,
    payoutLevel: upgrades.payout,
    maxHp: 100 + upgrades.armor * 18,
    regenMul: 1 + upgrades.armor * 0.20,
    nitroMul: 1 + upgrades.nitroTank * 0.10,
  };
}
