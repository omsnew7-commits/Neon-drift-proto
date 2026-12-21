import {
  STAT_CAPS,
  normalizeArmedBoosters,
  normalizeBoosters,
  normalizeStats,
  normalizeUnlockedCars,
  normalizeUpgrades,
  type ArmedBoosters,
  type BoosterInventory,
  type CareerStats,
  type UpgradeState,
} from './shopCatalog.ts';

export interface GarageSaveShape {
  cash: number;
  unlockedCars: string[];
  upgrades: UpgradeState;
  boosters: BoosterInventory;
  armedBoosters: ArmedBoosters;
  unlockedSkins: string[];
  equippedSkin: string;
  carColors: Record<string, unknown>;
  currencyLogo: 'crest' | 'volt' | 'wheel';
  musicOn: boolean;
  musicProg: string;
  weather: { rain: boolean; night: boolean; intensity?: number; preset?: string };
  laps: number;
  best: Record<string, number>;
  stats: CareerStats;
}

export interface LocalSyncMeta {
  ownerUid: string | null;
  updatedAtMs: number;
  pendingCloudSync: boolean;
}

export const MAX_CASH = 100_000_000;
const VALID_ID_RE = /^[a-zA-Z0-9_\-]+$/;
const VALID_LOGOS = new Set(['crest', 'volt', 'wheel']);

export function createDefaultGarageSave(): GarageSaveShape {
  const boosters = normalizeBoosters({});
  return {
    cash: 0,
    unlockedCars: normalizeUnlockedCars([]),
    upgrades: normalizeUpgrades({}),
    boosters,
    armedBoosters: normalizeArmedBoosters({}, boosters),
    unlockedSkins: ['theme'],
    equippedSkin: 'theme',
    carColors: {},
    currencyLogo: 'crest',
    musicOn: true,
    musicProg: 'nightcall',
    weather: { rain: false, night: false, intensity: 1 },
    laps: 3,
    best: {},
    stats: normalizeStats({}),
  };
}

export function createDefaultSyncMeta(): LocalSyncMeta {
  return {
    ownerUid: null,
    updatedAtMs: 0,
    pendingCloudSync: false,
  };
}

export function isLowerBetterRecordKey(key: string): boolean {
  return (
    key.startsWith('tt_') ||
    key.startsWith('ttl_') ||
    key.startsWith('elim_') ||
    key.startsWith('ms_') ||
    key.startsWith('cup_') ||
    /^r[A-Z]/.test(key)
  );
}

export function mergeBestRecords(
  localBest: Record<string, number> | undefined,
  cloudBest: Record<string, number> | undefined
): Record<string, number> {
  const out: Record<string, number> = {};
  const addEntry = (key: string, rawVal: unknown) => {
    if (typeof key !== 'string' || !key || key.length > 64) return;
    const val = Number(rawVal);
    if (!Number.isFinite(val) || val < 0) return;
    if (isLowerBetterRecordKey(key)) {
      if (val <= 0) return;
      if (!(key in out) || val < out[key]) out[key] = val;
    } else {
      if (!(key in out) || val > out[key]) out[key] = val;
    }
  };

  for (const [k, v] of Object.entries(cloudBest || {})) addEntry(k, v);
  for (const [k, v] of Object.entries(localBest || {})) addEntry(k, v);

  // Enforce Firestore rules cap of 80 entries
  const entries = Object.entries(out);
  if (entries.length <= 80) return out;
  return Object.fromEntries(entries.slice(0, 80));
}

function sanitizeId(raw: unknown, fallback: string, maxLen = 32): string {
  if (typeof raw === 'string' && raw.length >= 1 && raw.length <= maxLen && VALID_ID_RE.test(raw)) {
    return raw;
  }
  return fallback;
}

function sanitizeUnlockedSkins(raw: unknown): string[] {
  const out = new Set<string>(['theme']);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && item.length >= 1 && item.length <= 32 && VALID_ID_RE.test(item)) {
        out.add(item);
        if (out.size >= 24) break;
      }
    }
  }
  return Array.from(out);
}

function sanitizeCarColors(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, unknown> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 40) break;
    if (typeof k !== 'string' || !VALID_ID_RE.test(k) || !v || typeof v !== 'object') continue;
    const src = v as Record<string, unknown>;
    const clean: Record<string, unknown> = { enabled: Boolean(src.enabled) };
    for (const ch of ['underglow', 'trim', 'flame', 'plasma']) {
      if (typeof src[ch] === 'string' && /^#[0-9a-fA-F]{6}$/.test(src[ch] as string)) {
        clean[ch] = (src[ch] as string).toLowerCase();
      }
    }
    out[k] = clean;
    count++;
  }
  return out;
}

export function normalizeGarageSave(raw?: Partial<GarageSaveShape> | null): GarageSaveShape {
  const def = createDefaultGarageSave();
  if (!raw || typeof raw !== 'object') return def;
  const rawCash = Math.floor(Number(raw.cash) || 0);
  const cash = Math.max(0, Math.min(MAX_CASH, Number.isFinite(rawCash) ? rawCash : 0));
  const boosters = normalizeBoosters(raw.boosters);
  const unlockedSkins = sanitizeUnlockedSkins(raw.unlockedSkins);
  const equippedRaw = sanitizeId(raw.equippedSkin, 'theme', 32);
  const equippedSkin = unlockedSkins.includes(equippedRaw) ? equippedRaw : 'theme';
  const rawIntensity = Number(raw.weather?.intensity ?? 1);
  const intensity = Number.isFinite(rawIntensity) ? Math.max(0.5, Math.min(1.5, rawIntensity)) : 1;
  const rawLaps = Math.round(Number(raw.laps ?? 3));
  const laps = Math.max(1, Math.min(10, Number.isFinite(rawLaps) ? rawLaps : 3));

  return {
    cash,
    unlockedCars: normalizeUnlockedCars(raw.unlockedCars).slice(0, 40),
    upgrades: normalizeUpgrades(raw.upgrades),
    boosters,
    armedBoosters: normalizeArmedBoosters(raw.armedBoosters, boosters),
    unlockedSkins,
    equippedSkin,
    carColors: sanitizeCarColors(raw.carColors),
    currencyLogo: VALID_LOGOS.has(String(raw.currencyLogo)) ? (raw.currencyLogo as 'crest' | 'volt' | 'wheel') : 'crest',
    musicOn: raw.musicOn !== false,
    musicProg: sanitizeId(raw.musicProg, 'nightcall', 32),
    weather: {
      rain: Boolean(raw.weather?.rain),
      night: Boolean(raw.weather?.night),
      intensity,
    },
    laps,
    best: mergeBestRecords(raw.best, undefined),
    stats: normalizeStats(raw.stats),
  };
}

export function hasGarageProgress(save: GarageSaveShape): boolean {
  const s = normalizeGarageSave(save);
  return (
    s.cash > 0 ||
    s.unlockedCars.length > 3 ||
    s.unlockedSkins.length > 1 ||
    Object.values(s.upgrades).some(v => v > 0) ||
    Object.values(s.boosters).some(v => v > 0) ||
    Object.keys(s.best).length > 0 ||
    s.stats.runs > 0 ||
    s.stats.totalCashEarned > 0
  );
}

export interface MergeResult {
  merged: GarageSaveShape;
  shouldPushToCloud: boolean;
}

export function mergeLocalAndCloudSave(params: {
  localSave: GarageSaveShape;
  cloudSave: Partial<GarageSaveShape> | null;
  cloudUpdatedAtMs?: number | null;
  meta: LocalSyncMeta;
  uid: string;
}): MergeResult {
  const local = normalizeGarageSave(params.localSave);
  const { meta, uid } = params;

  // Different signed-in user's cached local save must never leak into this account
  if (meta.ownerUid && meta.ownerUid !== uid) {
    if (params.cloudSave) {
      return {
        merged: normalizeGarageSave(params.cloudSave),
        shouldPushToCloud: false,
      };
    }
    return {
      merged: createDefaultGarageSave(),
      shouldPushToCloud: true,
    };
  }

  // No cloud save exists yet for this account: keep local (guest or pending) save and upload it
  if (!params.cloudSave) {
    return {
      merged: local,
      shouldPushToCloud: true,
    };
  }

  const cloud = normalizeGarageSave(params.cloudSave);
  const cloudTs = params.cloudUpdatedAtMs ?? 0;
  const sameOwner = meta.ownerUid === uid;
  const localIsNewer =
    sameOwner && (meta.pendingCloudSync || (meta.updatedAtMs > 0 && cloudTs > 0 && meta.updatedAtMs > cloudTs));
  const guestHasProgress = meta.ownerUid === null && hasGarageProgress(local);

  const unlockedCars = Array.from(new Set([...cloud.unlockedCars, ...local.unlockedCars])).slice(0, 40);
  const unlockedSkins = Array.from(new Set(['theme', ...cloud.unlockedSkins, ...local.unlockedSkins])).slice(0, 24);

  const upgrades: UpgradeState = {
    speed: Math.max(cloud.upgrades.speed, local.upgrades.speed),
    accel: Math.max(cloud.upgrades.accel, local.upgrades.accel),
    handling: Math.max(cloud.upgrades.handling, local.upgrades.handling),
    power: Math.max(cloud.upgrades.power, local.upgrades.power),
    boost: Math.max(cloud.upgrades.boost, local.upgrades.boost),
    bounty: Math.max(cloud.upgrades.bounty, local.upgrades.bounty),
  };

  let winStars = cloud.stats.winStars;
  if (localIsNewer) {
    winStars = local.stats.winStars;
  } else if (guestHasProgress) {
    winStars = Math.min(STAT_CAPS.winStars, Math.max(cloud.stats.winStars, local.stats.winStars));
  }

  const stats: CareerStats = normalizeStats({
    runs: Math.max(cloud.stats.runs, local.stats.runs),
    wins: Math.max(cloud.stats.wins, local.stats.wins),
    mythicWins: Math.max(cloud.stats.mythicWins, local.stats.mythicWins),
    bestDrift: Math.max(cloud.stats.bestDrift, local.stats.bestDrift),
    totalCashEarned: Math.max(cloud.stats.totalCashEarned, local.stats.totalCashEarned),
    winStars,
  });

  const best = mergeBestRecords(local.best, cloud.best);

  const carColorsRaw = localIsNewer
    ? { ...cloud.carColors, ...local.carColors }
    : { ...local.carColors, ...cloud.carColors };
  const carColors = sanitizeCarColors(carColorsRaw);

  let cash = cloud.cash;
  if (localIsNewer) {
    cash = local.cash;
  } else if (guestHasProgress) {
    cash = Math.min(MAX_CASH, Math.max(cloud.cash, local.cash));
  }

  let boosters = cloud.boosters;
  if (localIsNewer) {
    boosters = local.boosters;
  } else if (guestHasProgress) {
    boosters = normalizeBoosters({
      headstart: Math.max(cloud.boosters.headstart, local.boosters.headstart),
      bounty: Math.max(cloud.boosters.bounty, local.boosters.bounty),
      shield: Math.max(cloud.boosters.shield, local.boosters.shield),
      overdrive: Math.max(cloud.boosters.overdrive, local.boosters.overdrive),
    });
  }

  const prefSource = localIsNewer ? local : cloud;
  const equippedSkin = unlockedSkins.includes(prefSource.equippedSkin) ? prefSource.equippedSkin : 'theme';
  const armedBoosters = normalizeArmedBoosters(prefSource.armedBoosters, boosters);

  const merged: GarageSaveShape = {
    cash,
    unlockedCars,
    upgrades,
    boosters,
    armedBoosters,
    unlockedSkins,
    equippedSkin,
    carColors,
    currencyLogo: prefSource.currencyLogo,
    musicOn: prefSource.musicOn,
    musicProg: prefSource.musicProg,
    weather: prefSource.weather,
    laps: prefSource.laps,
    best,
    stats,
  };

  const shouldPushToCloud =
    Boolean(meta.pendingCloudSync) ||
    localIsNewer ||
    JSON.stringify(merged) !== JSON.stringify(cloud);

  return {
    merged,
    shouldPushToCloud,
  };
}
