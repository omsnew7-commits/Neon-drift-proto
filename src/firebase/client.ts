import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  normalizeUnlockedCars,
  normalizeUpgrades,
  normalizeBoosters,
  normalizeArmedBoosters,
  normalizeStats,
  type CareerStats,
  type UpgradeState,
  type BoosterInventory,
  type ArmedBoosters,
} from '../game/shopCatalog';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

export interface GarageSaveData {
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

const VALID_ID_RE = /^[a-zA-Z0-9_\-]+$/;
const VALID_LOGOS = new Set(['crest', 'volt', 'wheel']);
const existingProfiles = new Set<string>();
const writeQueues = new Map<string, Promise<void>>();

function sanitizeId(raw: unknown, fallback: string, maxLen = 32): string {
  if (typeof raw === 'string' && raw.length >= 1 && raw.length <= maxLen && VALID_ID_RE.test(raw)) {
    return raw;
  }
  return fallback;
}

function sanitizeBestMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 80) break;
    if (typeof k !== 'string' || !k || k.length > 64) continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) {
      out[k] = n;
      count++;
    }
  }
  return out;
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

function buildCloudFields(uid: string, displayName: string, data: GarageSaveData) {
  const boosters = normalizeBoosters(data.boosters);
  const armedBoosters = normalizeArmedBoosters(data.armedBoosters, boosters);
  const rawCash = Math.floor(Number(data.cash) || 0);
  const cash = Math.max(0, Math.min(100000000, Number.isFinite(rawCash) ? rawCash : 0));
  const rawIntensity = Number(data.weather?.intensity ?? 1);
  const intensity = Number.isFinite(rawIntensity) ? Math.max(0.5, Math.min(1.5, rawIntensity)) : 1;
  const rawLaps = Math.round(Number(data.laps) || 3);
  const laps = Math.max(1, Math.min(10, Number.isFinite(rawLaps) ? rawLaps : 3));
  const logo = VALID_LOGOS.has(data.currencyLogo) ? data.currencyLogo : 'crest';

  return {
    uid,
    displayName: (displayName || 'Racer').slice(0, 80),
    cash,
    unlockedCars: normalizeUnlockedCars(data.unlockedCars).slice(0, 40),
    upgrades: normalizeUpgrades(data.upgrades),
    boosters,
    armedBoosters,
    unlockedSkins: sanitizeUnlockedSkins(data.unlockedSkins),
    equippedSkin: sanitizeId(data.equippedSkin, 'theme', 32),
    carColors: sanitizeCarColors(data.carColors),
    currencyLogo: logo,
    musicOn: data.musicOn !== false,
    musicProg: sanitizeId(data.musicProg, 'nightcall', 32),
    weather: {
      rain: Boolean(data.weather?.rain),
      night: Boolean(data.weather?.night),
      intensity,
    },
    laps,
    best: sanitizeBestMap(data.best),
    stats: normalizeStats(data.stats),
  };
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutGoogle(): Promise<void> {
  existingProfiles.clear();
  await signOut(auth);
}

export async function loadCloudGarage(uid: string): Promise<Partial<GarageSaveData> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      existingProfiles.delete(uid);
      return null;
    }
    existingProfiles.add(uid);
    const d = snap.data() as Record<string, unknown>;
    const boosters = normalizeBoosters(d.boosters);
    return {
      cash: Math.max(0, Math.floor(Number(d.cash) || 0)),
      unlockedCars: normalizeUnlockedCars(d.unlockedCars),
      upgrades: normalizeUpgrades(d.upgrades),
      boosters,
      armedBoosters: normalizeArmedBoosters(d.armedBoosters, boosters),
      unlockedSkins: sanitizeUnlockedSkins(d.unlockedSkins),
      equippedSkin: sanitizeId(d.equippedSkin, 'theme', 32),
      carColors: sanitizeCarColors(d.carColors),
      currencyLogo: VALID_LOGOS.has(String(d.currencyLogo)) ? (d.currencyLogo as 'crest' | 'volt' | 'wheel') : 'crest',
      musicOn: d.musicOn !== false,
      musicProg: sanitizeId(d.musicProg, 'nightcall', 32),
      weather: {
        rain: Boolean((d.weather as Record<string, unknown> | undefined)?.rain),
        night: Boolean((d.weather as Record<string, unknown> | undefined)?.night),
        intensity: Number((d.weather as Record<string, unknown> | undefined)?.intensity ?? 1) || 1,
      },
      laps: Math.max(1, Math.min(10, Math.round(Number(d.laps) || 3))),
      best: sanitizeBestMap(d.best),
      stats: normalizeStats(d.stats),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function saveCloudGarage(
  uid: string,
  displayName: string,
  data: GarageSaveData
): Promise<void> {
  const prev = writeQueues.get(uid) || Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(async () => {
      if (!auth.currentUser || auth.currentUser.uid !== uid) return;
      const path = `users/${uid}`;
      const ref = doc(db, 'users', uid);
      const fields = buildCloudFields(uid, displayName, data);

      try {
        if (!existingProfiles.has(uid)) {
          const snap = await getDoc(ref);
          if (snap.exists()) existingProfiles.add(uid);
        }

        if (existingProfiles.has(uid)) {
          const { uid: _omitUid, ...mutableFields } = fields;
          await updateDoc(ref, {
            ...mutableFields,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ...fields,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          existingProfiles.add(uid);
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existingProfiles.has(uid) ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    });
  writeQueues.set(uid, next);
  return next;
}
