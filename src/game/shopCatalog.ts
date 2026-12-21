export type VehicleCategory = 'car' | 'bike' | 'flier' | 'mythic';

export const STARTER_VEHICLE_TYPES = ['coupe', 'plane', 'pegasus'] as const;

export const MAX_UPGRADE_LEVEL = 8;

export interface CareerStats {
  runs: number;
  wins: number;
  mythicWins: number;
  bestDrift: number;
  totalCashEarned: number;
  winStars: number;
}

export interface UnlockRequirement {
  runs?: number;
  wins?: number;
  mythicWins?: number;
  bestDrift?: number;
  label: string;
}

export interface VehiclePriceSpec {
  type: string;
  price: number;
  starCost?: number;
  category: VehicleCategory;
  isBike?: boolean;
  isFlier?: boolean;
  isMythic?: boolean;
  req?: UnlockRequirement;
}

export const VEHICLE_SHOP_CATALOG: Record<string, VehiclePriceSpec> = {
  // Starters (Free — 1 car, 1 flier, 1 flying mythic)
  coupe: { type: 'coupe', price: 0, starCost: 0, category: 'car' },
  plane: { type: 'plane', price: 0, starCost: 0, category: 'flier', isFlier: true },
  pegasus: { type: 'pegasus', price: 0, starCost: 0, category: 'mythic', isFlier: true, isMythic: true },

  // Tier 1: Street, Muscle & Rally (Credits Only or Win Stars)
  truck: { type: 'truck', price: 900, starCost: 1, category: 'car' },
  pod: { type: 'pod', price: 1250, starCost: 1, category: 'car' },
  muscle: { type: 'muscle', price: 1600, starCost: 2, category: 'car' },
  bike: { type: 'bike', price: 2100, starCost: 2, category: 'bike', isBike: true },
  rally: { type: 'rally', price: 2600, starCost: 2, category: 'car' },

  // Tier 2: Pro Cars & Early Fliers (Higher prices + early career milestones, or Win Stars)
  ship: {
    type: 'ship',
    price: 3200,
    starCost: 3,
    category: 'car',
    req: { runs: 2, label: '2 Completed Runs' }
  },
  super: {
    type: 'super',
    price: 4000,
    starCost: 3,
    category: 'car',
    req: { wins: 1, label: '1 Race Win' }
  },
  warp: {
    type: 'warp',
    price: 4800,
    starCost: 4,
    category: 'car',
    req: { wins: 2, label: '2 Race Wins' }
  },
  dragster: {
    type: 'dragster',
    price: 5600,
    starCost: 4,
    category: 'car',
    req: { wins: 2, label: '2 Race Wins' }
  },
  jet: {
    type: 'jet',
    price: 6200,
    starCost: 5,
    category: 'flier',
    isFlier: true,
    req: { wins: 3, label: '3 Race Wins' }
  },
  titan: {
    type: 'titan',
    price: 6800,
    starCost: 5,
    category: 'car',
    req: { wins: 3, label: '3 Race Wins' }
  },

  // Tier 3: Apex Machines & Advanced Fliers (Challenging milestones + steep cost, or Win Stars)
  chrono: {
    type: 'chrono',
    price: 7800,
    starCost: 6,
    category: 'car',
    req: { wins: 4, label: '4 Race Wins' }
  },
  ufo: {
    type: 'ufo',
    price: 8600,
    starCost: 6,
    category: 'flier',
    isFlier: true,
    req: { wins: 4, label: '4 Race Wins' }
  },
  stealth: {
    type: 'stealth',
    price: 9600,
    starCost: 7,
    category: 'flier',
    isFlier: true,
    req: { wins: 5, label: '5 Race Wins' }
  },
  f1: {
    type: 'f1',
    price: 10800,
    starCost: 8,
    category: 'car',
    req: { wins: 5, label: '5 Race Wins' }
  },
  phase: {
    type: 'phase',
    price: 11800,
    starCost: 8,
    category: 'car',
    req: { wins: 6, label: '6 Race Wins' }
  },
  storm: {
    type: 'storm',
    price: 12800,
    starCost: 9,
    category: 'bike',
    isBike: true,
    req: { wins: 6, label: '6 Race Wins' }
  },
  skyblade: {
    type: 'skyblade',
    price: 13800,
    starCost: 10,
    category: 'flier',
    isFlier: true,
    req: { wins: 7, label: '7 Race Wins' }
  },
  singularity: {
    type: 'singularity',
    price: 15000,
    starCost: 11,
    category: 'car',
    req: { wins: 7, bestDrift: 2500, label: '7 Wins & 2,500 Drift Score' }
  },

  // Tier 4: Mythics (High-prestige gates + steep Mythic pricing, or Win Stars)
  kraken: {
    type: 'kraken',
    price: 18000,
    starCost: 12,
    category: 'mythic',
    isMythic: true,
    req: { mythicWins: 2, label: '2 Mythic Wins' }
  },
  hydra: {
    type: 'hydra',
    price: 20500,
    starCost: 13,
    category: 'mythic',
    isMythic: true,
    req: { mythicWins: 3, label: '3 Mythic Wins' }
  },
  unicorn: {
    type: 'unicorn',
    price: 22500,
    starCost: 14,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { mythicWins: 3, label: '3 Mythic Wins' }
  },
  dragon: {
    type: 'dragon',
    price: 25000,
    starCost: 15,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { mythicWins: 4, label: '4 Mythic Wins' }
  },
  leviathan: {
    type: 'leviathan',
    price: 27500,
    starCost: 16,
    category: 'mythic',
    isMythic: true,
    req: { mythicWins: 5, label: '5 Mythic Wins' }
  },
  cerberus: {
    type: 'cerberus',
    price: 30000,
    starCost: 17,
    category: 'mythic',
    isMythic: true,
    req: { mythicWins: 6, label: '6 Mythic Wins' }
  },
  griffin: {
    type: 'griffin',
    price: 33000,
    starCost: 18,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { mythicWins: 7, label: '7 Mythic Wins' }
  },
  kitsune: {
    type: 'kitsune',
    price: 36000,
    starCost: 19,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { mythicWins: 8, label: '8 Mythic Wins' }
  },
  phoenix: {
    type: 'phoenix',
    price: 39000,
    starCost: 20,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { mythicWins: 9, label: '9 Mythic Wins' }
  },
  fenrir: {
    type: 'fenrir',
    price: 42000,
    starCost: 22,
    category: 'mythic',
    isBike: true,
    isMythic: true,
    req: { wins: 10, mythicWins: 6, label: '10 Wins & 6 Mythic Wins' }
  },
  chimera: {
    type: 'chimera',
    price: 46000,
    starCost: 24,
    category: 'mythic',
    isMythic: true,
    req: { wins: 12, mythicWins: 8, label: '12 Wins & 8 Mythic Wins' }
  },
  seraphim: {
    type: 'seraphim',
    price: 50000,
    starCost: 26,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { wins: 15, mythicWins: 10, label: '15 Wins & 10 Mythic Wins' }
  },
  daemon: {
    type: 'daemon',
    price: 65000,
    starCost: 30,
    category: 'mythic',
    isFlier: true,
    isMythic: true,
    req: { wins: 18, mythicWins: 12, label: '18 Wins & 12 Mythic Wins' }
  }
};

export interface UpgradeSpec {
  key: 'speed' | 'accel' | 'handling' | 'power' | 'boost' | 'bounty';
  name: string;
  desc: string;
  prices: number[];
}

export const SHOP_UPGRADES: UpgradeSpec[] = [
  { key: 'speed', name: 'Turbo Core', desc: '+5% Top Speed per tier', prices: [220, 480, 920, 1600, 2600, 4000, 5800, 8200] },
  { key: 'accel', name: 'Thruster Coils', desc: '+7% Acceleration & Launch per tier', prices: [190, 420, 820, 1450, 2350, 3600, 5200, 7400] },
  { key: 'handling', name: 'Drift Suspension', desc: '+6% Cornering & Drift Control per tier', prices: [200, 440, 860, 1500, 2450, 3800, 5500, 7800] },
  { key: 'power', name: 'Mythic Capacitor', desc: '+8% Power Duration, -6% Cooldown per tier', prices: [260, 560, 1080, 1850, 2950, 4500, 6500, 9200] },
  { key: 'boost', name: 'Nitro Injector', desc: '+9% Nitro Surge & Boost Speed per tier', prices: [240, 520, 980, 1700, 2750, 4200, 6100, 8600] },
  { key: 'bounty', name: 'Credit Magnet', desc: '+14% Coin, Star & Finish Payouts per tier', prices: [280, 600, 1150, 1950, 3100, 4800, 6900, 9800] }
];

export interface BoosterSpec {
  id: 'headstart' | 'bounty' | 'shield' | 'overdrive';
  name: string;
  desc: string;
  price: number;
  maxStack: number;
}

export const SHOP_BOOSTERS: BoosterSpec[] = [
  {
    id: 'headstart',
    name: 'Nitro Headstart',
    desc: 'Launch off the grid with a 2.6s supersonic boost surge',
    price: 180,
    maxStack: 5
  },
  {
    id: 'bounty',
    name: '2x Credit Pass',
    desc: 'Double all coin, star, drift & finish payouts next run',
    price: 350,
    maxStack: 5
  },
  {
    id: 'shield',
    name: 'Titan Shield Plate',
    desc: 'Absorb 3 crashes without losing combo & halve Survival hits',
    price: 220,
    maxStack: 5
  },
  {
    id: 'overdrive',
    name: 'Overdrive Core',
    desc: 'Power [E] starts ready with +35% active duration next run',
    price: 280,
    maxStack: 5
  }
];

export type UpgradeState = Record<UpgradeSpec['key'], number>;
export type BoosterInventory = Record<BoosterSpec['id'], number>;
export type ArmedBoosters = Record<BoosterSpec['id'], boolean>;

export const STAT_CAPS = {
  runs: 1_000_000,
  wins: 1_000_000,
  mythicWins: 1_000_000,
  bestDrift: 100_000_000,
  totalCashEarned: 1_000_000_000,
  winStars: 1_000_000,
} as const;

export function normalizeStats(raw?: unknown): CareerStats {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const clampStat = (v: unknown, max: number) => {
    const n = Math.floor(Number(v));
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(max, n);
  };
  return {
    runs: clampStat(obj.runs, STAT_CAPS.runs),
    wins: clampStat(obj.wins, STAT_CAPS.wins),
    mythicWins: clampStat(obj.mythicWins, STAT_CAPS.mythicWins),
    bestDrift: clampStat(obj.bestDrift, STAT_CAPS.bestDrift),
    totalCashEarned: clampStat(obj.totalCashEarned, STAT_CAPS.totalCashEarned),
    winStars: clampStat(obj.winStars, STAT_CAPS.winStars),
  };
}

export function normalizeUnlockedCars(raw?: unknown): string[] {
  const validKeys = new Set(Object.keys(VEHICLE_SHOP_CATALOG));
  const out = new Set<string>(STARTER_VEHICLE_TYPES);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && validKeys.has(item)) {
        out.add(item);
      }
    }
  }
  return Array.from(out);
}

export function normalizeUpgrades(raw?: unknown): UpgradeState {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const clamp = (v: unknown) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.max(0, Math.min(MAX_UPGRADE_LEVEL, n)) : 0;
  };
  return {
    speed: clamp(obj.speed),
    accel: clamp(obj.accel),
    handling: clamp(obj.handling),
    power: clamp(obj.power),
    boost: clamp(obj.boost),
    bounty: clamp(obj.bounty)
  };
}

export function normalizeBoosters(raw?: unknown): BoosterInventory {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const clamp = (v: unknown, max: number) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
  };
  return {
    headstart: clamp(obj.headstart, 5),
    bounty: clamp(obj.bounty, 5),
    shield: clamp(obj.shield, 5),
    overdrive: clamp(obj.overdrive, 5)
  };
}

export function normalizeArmedBoosters(rawArmed: unknown, inventory: BoosterInventory): ArmedBoosters {
  const obj = rawArmed && typeof rawArmed === 'object' ? (rawArmed as Record<string, unknown>) : {};
  return {
    headstart: Boolean(obj.headstart) && inventory.headstart > 0,
    bounty: Boolean(obj.bounty) && inventory.bounty > 0,
    shield: Boolean(obj.shield) && inventory.shield > 0,
    overdrive: Boolean(obj.overdrive) && inventory.overdrive > 0
  };
}

export function isCarUnlocked(unlockedCars: string[], carType: string): boolean {
  return unlockedCars.includes(carType) || (STARTER_VEHICLE_TYPES as readonly string[]).includes(carType);
}

export function getCarPrice(carType: string): number {
  return VEHICLE_SHOP_CATALOG[carType]?.price ?? 2500;
}

export function getCarStarCost(carType: string): number {
  const spec = VEHICLE_SHOP_CATALOG[carType];
  if (!spec) return 3;
  if (typeof spec.starCost === 'number') return Math.max(0, Math.floor(spec.starCost));
  if (spec.price <= 0) return 0;
  return Math.max(1, Math.round(spec.price / 1500));
}

export function getCarCategory(carType: string): VehicleCategory {
  return VEHICLE_SHOP_CATALOG[carType]?.category ?? 'car';
}

export function getCarRequirement(carType: string): UnlockRequirement | null {
  return VEHICLE_SHOP_CATALOG[carType]?.req ?? null;
}

export function checkCarRequirement(
  carType: string,
  stats?: Partial<CareerStats>
): { met: boolean; req: UnlockRequirement | null; missing: string[] } {
  const req = getCarRequirement(carType);
  if (!req) return { met: true, req: null, missing: [] };
  const s = normalizeStats(stats);
  const missing: string[] = [];
  if (req.runs && s.runs < req.runs) missing.push(`${s.runs}/${req.runs} Runs`);
  if (req.wins && s.wins < req.wins) missing.push(`${s.wins}/${req.wins} Wins`);
  if (req.mythicWins && s.mythicWins < req.mythicWins) missing.push(`${s.mythicWins}/${req.mythicWins} Mythic Wins`);
  if (req.bestDrift && s.bestDrift < req.bestDrift) missing.push(`${s.bestDrift.toLocaleString()}/${req.bestDrift.toLocaleString()} Drift`);
  return { met: missing.length === 0, req, missing };
}

export function purchaseVehicle(
  cash: number,
  unlockedCars: string[],
  carType: string,
  stats?: Partial<CareerStats>
): { ok: boolean; cash: number; unlockedCars: string[]; reason?: string } {
  const spec = VEHICLE_SHOP_CATALOG[carType];
  if (!spec) return { ok: false, cash, unlockedCars, reason: 'unknown' };
  const base = normalizeUnlockedCars(unlockedCars);
  if (base.includes(carType)) return { ok: false, cash, unlockedCars: base, reason: 'owned' };
  const reqCheck = checkCarRequirement(carType, stats);
  if (!reqCheck.met) return { ok: false, cash, unlockedCars: base, reason: 'requirement' };
  if (cash < spec.price) return { ok: false, cash, unlockedCars: base, reason: 'funds' };
  return {
    ok: true,
    cash: cash - spec.price,
    unlockedCars: [...base, carType]
  };
}

export function purchaseVehicleWithWinStars(
  winStars: number,
  unlockedCars: string[],
  carType: string
): { ok: boolean; winStars: number; unlockedCars: string[]; spent: number; reason?: string } {
  const spec = VEHICLE_SHOP_CATALOG[carType];
  const avail = Math.max(0, Math.floor(Number(winStars) || 0));
  if (!spec) return { ok: false, winStars: avail, unlockedCars, spent: 0, reason: 'unknown' };
  const base = normalizeUnlockedCars(unlockedCars);
  if (base.includes(carType)) return { ok: false, winStars: avail, unlockedCars: base, spent: 0, reason: 'owned' };
  const cost = getCarStarCost(carType);
  if (avail < cost) return { ok: false, winStars: avail, unlockedCars: base, spent: 0, reason: 'stars' };
  return {
    ok: true,
    winStars: avail - cost,
    unlockedCars: [...base, carType],
    spent: cost,
  };
}

export function purchaseUpgrade(
  cash: number,
  upgrades: UpgradeState,
  key: UpgradeSpec['key']
): { ok: boolean; cash: number; upgrades: UpgradeState; reason?: string } {
  const spec = SHOP_UPGRADES.find(u => u.key === key);
  if (!spec) return { ok: false, cash, upgrades, reason: 'unknown' };
  const curLvl = upgrades[key] || 0;
  if (curLvl >= MAX_UPGRADE_LEVEL) return { ok: false, cash, upgrades, reason: 'maxed' };
  const price = spec.prices[curLvl];
  if (cash < price) return { ok: false, cash, upgrades, reason: 'funds' };
  return {
    ok: true,
    cash: cash - price,
    upgrades: { ...upgrades, [key]: curLvl + 1 }
  };
}

export function purchaseBooster(
  cash: number,
  boosters: BoosterInventory,
  armed: ArmedBoosters,
  id: BoosterSpec['id']
): { ok: boolean; cash: number; boosters: BoosterInventory; armed: ArmedBoosters; reason?: string } {
  const spec = SHOP_BOOSTERS.find(b => b.id === id);
  if (!spec) return { ok: false, cash, boosters, armed, reason: 'unknown' };
  const cur = boosters[id] || 0;
  if (cur >= spec.maxStack) return { ok: false, cash, boosters, armed, reason: 'maxed' };
  if (cash < spec.price) return { ok: false, cash, boosters, armed, reason: 'funds' };
  const nextBoosters = { ...boosters, [id]: cur + 1 };
  const nextArmed = { ...armed, [id]: true };
  return { ok: true, cash: cash - spec.price, boosters: nextBoosters, armed: nextArmed };
}

export function toggleArmedBooster(
  boosters: BoosterInventory,
  armed: ArmedBoosters,
  id: BoosterSpec['id']
): ArmedBoosters {
  if ((boosters[id] || 0) <= 0) return { ...armed, [id]: false };
  return { ...armed, [id]: !armed[id] };
}

export function consumeArmedBoosters(
  boosters: BoosterInventory,
  armed: ArmedBoosters
): { active: ArmedBoosters; boosters: BoosterInventory; armed: ArmedBoosters } {
  const active: ArmedBoosters = {
    headstart: false,
    bounty: false,
    shield: false,
    overdrive: false
  };
  const nextBoosters = { ...boosters };
  const nextArmed = { ...armed };

  for (const spec of SHOP_BOOSTERS) {
    const id = spec.id;
    if (armed[id] && (nextBoosters[id] || 0) > 0) {
      active[id] = true;
      nextBoosters[id] -= 1;
      if (nextBoosters[id] <= 0) {
        nextBoosters[id] = 0;
        nextArmed[id] = false;
      }
    } else {
      nextArmed[id] = false;
    }
  }
  return { active, boosters: nextBoosters, armed: nextArmed };
}
