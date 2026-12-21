export type GhostFrame = [
  t: number,
  x: number,
  y: number,
  a: number,
  alt: number,
  prog: number,
];

export interface GhostLapRecord {
  trackName: string;
  carType: string;
  lapTime: number;
  recordedAt: number;
  frames: GhostFrame[];
}

export type GhostStore = Record<string, GhostLapRecord>;

export interface SampledGhostPose {
  x: number;
  y: number;
  a: number;
  alt: number;
  prog: number;
  finished: boolean;
  progressRatio: number;
}

export interface GhostDeltaInfo {
  deltaSec: number;
  ahead: boolean;
  label: string;
}

export const GHOST_STORAGE_KEY = 'neondrift_ghosts_v1';
export const GHOST_SAMPLE_INTERVAL = 0.08;
export const GHOST_MAX_FRAMES = 900;

function round(val: number, digits: number): number {
  const mul = Math.pow(10, digits);
  return Math.round(val * mul) / mul;
}

export function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(a: number, b: number, t: number): number {
  const diff = normalizeAngle(b - a);
  return a + diff * t;
}

export function makeGhostFrame(
  t: number,
  x: number,
  y: number,
  a: number,
  alt: number,
  prog: number,
): GhostFrame {
  return [
    round(Math.max(0, t), 2),
    round(x, 1),
    round(y, 1),
    round(a, 3),
    round(alt, 1),
    round(prog, 1),
  ];
}

export interface GhostRecorder {
  startLap(trackName: string, carType: string): void;
  record(lapTime: number, x: number, y: number, a: number, alt: number, prog: number): void;
  finishLap(
    lapTime: number,
    x: number,
    y: number,
    a: number,
    alt: number,
    prog: number,
    recordedAt?: number,
  ): GhostLapRecord | null;
  reset(): void;
  getFrameCount(): number;
}

export function createGhostRecorder(
  sampleInterval: number = GHOST_SAMPLE_INTERVAL,
  maxFrames: number = GHOST_MAX_FRAMES,
): GhostRecorder {
  let active = false;
  let trackName = '';
  let carType = '';
  let frames: GhostFrame[] = [];
  let lastT = -Infinity;

  const reset = () => {
    active = false;
    trackName = '';
    carType = '';
    frames = [];
    lastT = -Infinity;
  };

  const startLap = (nextTrack: string, nextCarType: string) => {
    active = true;
    trackName = String(nextTrack || '').trim();
    carType = String(nextCarType || 'coupe').trim() || 'coupe';
    frames = [];
    lastT = -Infinity;
  };

  const record = (lapTime: number, x: number, y: number, a: number, alt: number, prog: number) => {
    if (!active || !Number.isFinite(lapTime) || lapTime < 0) return;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(a)) return;
    if (frames.length >= maxFrames) return;
    if (frames.length > 0 && lapTime - lastT < sampleInterval) return;
    if (frames.length > 0 && lapTime <= frames[frames.length - 1][0]) return;
    frames.push(makeGhostFrame(lapTime, x, y, a, Number.isFinite(alt) ? alt : 0, Number.isFinite(prog) ? prog : 0));
    lastT = lapTime;
  };

  const finishLap = (
    lapTime: number,
    x: number,
    y: number,
    a: number,
    alt: number,
    prog: number,
    recordedAt: number = Date.now(),
  ): GhostLapRecord | null => {
    if (!active || !Number.isFinite(lapTime) || lapTime <= 0 || !trackName) {
      reset();
      return null;
    }
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(a)) {
      const last = frames[frames.length - 1];
      const finalFrame = makeGhostFrame(lapTime, x, y, a, Number.isFinite(alt) ? alt : 0, Number.isFinite(prog) ? prog : 0);
      if (!last || finalFrame[0] > last[0]) {
        if (frames.length < maxFrames) {
          frames.push(finalFrame);
        } else {
          frames[frames.length - 1] = finalFrame;
        }
      }
    }
    const result: GhostLapRecord | null = frames.length >= 2
      ? {
          trackName,
          carType,
          lapTime: round(lapTime, 2),
          recordedAt,
          frames: frames.slice(),
        }
      : null;
    reset();
    return result;
  };

  return {
    startLap,
    record,
    finishLap,
    reset,
    getFrameCount: () => frames.length,
  };
}

export function isValidGhostRecord(rec: unknown): rec is GhostLapRecord {
  if (!rec || typeof rec !== 'object') return false;
  const r = rec as Partial<GhostLapRecord>;
  if (typeof r.trackName !== 'string' || !r.trackName.trim()) return false;
  if (typeof r.carType !== 'string' || !r.carType.trim()) return false;
  if (typeof r.lapTime !== 'number' || !Number.isFinite(r.lapTime) || r.lapTime <= 0) return false;
  if (!Array.isArray(r.frames) || r.frames.length < 2) return false;
  for (let i = 0; i < r.frames.length; i++) {
    const f = r.frames[i];
    if (!Array.isArray(f) || f.length < 6) return false;
    if (!Number.isFinite(f[0]) || !Number.isFinite(f[1]) || !Number.isFinite(f[2]) || !Number.isFinite(f[3])) {
      return false;
    }
  }
  return true;
}

export function shouldReplaceGhost(
  existing: GhostLapRecord | null | undefined,
  candidate: GhostLapRecord | null | undefined,
): boolean {
  if (!isValidGhostRecord(candidate)) return false;
  if (!isValidGhostRecord(existing)) return true;
  return candidate.lapTime < existing.lapTime;
}

export function sampleGhostFrame(
  record: GhostLapRecord | null | undefined,
  lapTime: number,
  opts?: { loop?: boolean },
): SampledGhostPose | null {
  if (!isValidGhostRecord(record) || !Number.isFinite(lapTime)) return null;
  const frames = record.frames;
  const first = frames[0];
  const last = frames[frames.length - 1];
  const duration = Math.max(0.01, last[0] - first[0]);

  let queryT = lapTime;
  let finished = false;
  if (opts?.loop) {
    queryT = first[0] + ((((lapTime - first[0]) % duration) + duration) % duration);
  } else if (queryT >= last[0]) {
    queryT = last[0];
    finished = true;
  } else if (queryT <= first[0]) {
    return {
      x: first[1],
      y: first[2],
      a: first[3],
      alt: first[4] || 0,
      prog: first[5] || 0,
      finished: false,
      progressRatio: 0,
    };
  }

  // Binary search for largest index lo where frames[lo][0] <= queryT
  let lo = 0;
  let hi = frames.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid][0] <= queryT) lo = mid;
    else hi = mid;
  }

  const f0 = frames[lo];
  const f1 = frames[hi];
  const span = Math.max(0.0001, f1[0] - f0[0]);
  const alpha = Math.max(0, Math.min(1, (queryT - f0[0]) / span));

  return {
    x: f0[1] + (f1[1] - f0[1]) * alpha,
    y: f0[2] + (f1[2] - f0[2]) * alpha,
    a: lerpAngle(f0[3], f1[3], alpha),
    alt: (f0[4] || 0) + ((f1[4] || 0) - (f0[4] || 0)) * alpha,
    prog: (f0[5] || 0) + ((f1[5] || 0) - (f0[5] || 0)) * alpha,
    finished,
    progressRatio: Math.max(0, Math.min(1, (queryT - first[0]) / duration)),
  };
}

export function findGhostTimeAtProgress(
  record: GhostLapRecord | null | undefined,
  lapProg: number,
): number | null {
  if (!isValidGhostRecord(record) || !Number.isFinite(lapProg)) return null;
  const frames = record.frames;
  if (lapProg <= frames[0][5]) return frames[0][0];
  const last = frames[frames.length - 1];
  if (lapProg >= last[5]) return last[0];
  for (let i = 1; i < frames.length; i++) {
    const p0 = frames[i - 1][5];
    const p1 = frames[i][5];
    if (p1 >= lapProg) {
      const span = Math.max(0.0001, p1 - p0);
      const u = Math.max(0, Math.min(1, (lapProg - p0) / span));
      return frames[i - 1][0] + (frames[i][0] - frames[i - 1][0]) * u;
    }
  }
  return last[0];
}

export function computeGhostDelta(
  record: GhostLapRecord | null | undefined,
  playerLapTime: number,
  playerLapProg: number,
): GhostDeltaInfo | null {
  if (!isValidGhostRecord(record) || !Number.isFinite(playerLapTime) || playerLapProg <= 1) {
    return null;
  }
  const ghostT = findGhostTimeAtProgress(record, playerLapProg);
  if (ghostT === null) return null;
  const deltaSec = playerLapTime - ghostT;
  const ahead = deltaSec <= 0;
  const sign = ahead ? '-' : '+';
  return {
    deltaSec,
    ahead,
    label: `${sign}${Math.abs(deltaSec).toFixed(2)}s`,
  };
}

export function parseGhostStore(raw: string | null | undefined): GhostStore {
  if (!raw || typeof raw !== 'string') return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: GhostStore = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (isValidGhostRecord(v)) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function serializeGhostStore(store: GhostStore): string {
  const clean: GhostStore = {};
  for (const [k, v] of Object.entries(store || {})) {
    if (isValidGhostRecord(v)) clean[k] = v;
  }
  return JSON.stringify(clean);
}
