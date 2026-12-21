import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  inMemoryPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  normalizeGarageSave,
  type GarageSaveShape,
} from '../game/saveSync';

export type GarageSaveData = GarageSaveShape;

export interface CloudGarageLoadResult {
  data: GarageSaveData;
  updatedAtMs: number | null;
}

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

let persistenceReadyPromise: Promise<void> | null = null;
let inFlightSignIn: Promise<User> | null = null;

async function ensureAuthPersistence(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!persistenceReadyPromise) {
    persistenceReadyPromise = (async () => {
      for (const mode of [browserLocalPersistence, browserSessionPersistence, inMemoryPersistence]) {
        try {
          await setPersistence(auth, mode);
          return;
        } catch {
          // Try next persistence fallback for restricted/sandboxed contexts
        }
      }
    })();
  }
  await persistenceReadyPromise;
}

if (typeof window !== 'undefined') {
  void ensureAuthPersistence().then(() =>
    getRedirectResult(auth).catch((err) => {
      console.warn('Redirect sign-in check failed:', err);
    })
  );
}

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

export function describeAuthError(error: unknown): { code: string; message: string } {
  const code =
    error && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code) : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this host';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return { code, message: 'Sign-in cancelled' };
  }
  if (code === 'auth/popup-blocked') {
    return { code, message: 'Popup blocked — allow popups for this site and retry' };
  }
  if (code === 'auth/unauthorized-domain') {
    return {
      code,
      message: `Sign-in blocked: "${host}" is not in Firebase Authorized Domains`,
    };
  }
  if (code === 'auth/operation-not-allowed') {
    return { code, message: 'Google Sign-In is not enabled in Firebase Auth' };
  }
  if (code === 'auth/network-request-failed') {
    return { code, message: 'Network error reaching Google Sign-In — check connection' };
  }
  if (code === 'auth/operation-not-supported-in-this-environment') {
    return {
      code,
      message: 'Browser storage blocked — open app in a full tab or enable cookies',
    };
  }
  if (code === 'auth/internal-error') {
    return {
      code,
      message: 'Google sign-in popup error — allow popups/third-party cookies or open in new tab',
    };
  }
  const detail = code || (error instanceof Error ? error.message : '');
  return {
    code,
    message: detail ? `Google sign-in failed (${detail})` : 'Google sign-in failed — try again',
  };
}

const existingProfiles = new Set<string>();
const writeQueues = new Map<string, Promise<void>>();

function buildCloudFields(uid: string, displayName: string, data: GarageSaveData) {
  const clean = normalizeGarageSave(data);
  return {
    uid,
    displayName: (displayName || 'Racer').slice(0, 80),
    cash: clean.cash,
    unlockedCars: clean.unlockedCars,
    upgrades: clean.upgrades,
    boosters: clean.boosters,
    armedBoosters: clean.armedBoosters,
    unlockedSkins: clean.unlockedSkins,
    equippedSkin: clean.equippedSkin,
    carColors: clean.carColors,
    currencyLogo: clean.currencyLogo,
    musicOn: clean.musicOn,
    musicProg: clean.musicProg,
    weather: {
      rain: Boolean(clean.weather.rain),
      night: Boolean(clean.weather.night),
      intensity: clean.weather.intensity ?? 1,
    },
    laps: clean.laps,
    best: clean.best,
    stats: clean.stats,
  };
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  if (inFlightSignIn) return inFlightSignIn;
  inFlightSignIn = (async () => {
    await ensureAuthPersistence();
    const cred = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    return cred.user;
  })();
  try {
    return await inFlightSignIn;
  } finally {
    inFlightSignIn = null;
  }
}

export async function signOutGoogle(): Promise<void> {
  existingProfiles.clear();
  await signOut(auth);
}

export async function loadCloudGarage(uid: string): Promise<CloudGarageLoadResult | null> {
  if (auth.currentUser && auth.currentUser.uid === uid && !auth.currentUser.emailVerified) {
    throw new Error('Google account email must be verified for cloud sync');
  }
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      existingProfiles.delete(uid);
      return null;
    }
    existingProfiles.add(uid);
    const d = snap.data() as Record<string, unknown>;
    const rawUpdatedAt = d.updatedAt as { toMillis?: () => number } | undefined;
    const updatedAtMs =
      rawUpdatedAt && typeof rawUpdatedAt.toMillis === 'function' ? rawUpdatedAt.toMillis() : null;
    return {
      data: normalizeGarageSave(d as Partial<GarageSaveData>),
      updatedAtMs,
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
      if (!auth.currentUser.emailVerified) {
        throw new Error('Google account email must be verified for cloud sync');
      }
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
