export interface TrackRamp {
  kind: 'ramp';
  x: number;
  z: number;
  ang: number;
  len: number;
  width: number;
  launchVz: number;
  speedBoost: number;
  cd: number;
}

export interface TrackShortcutGate {
  kind: 'shortcut';
  x: number;
  z: number;
  ang: number;
  width: number;
  radius: number;
  speedMul: number;
  cashBonus: number;
  cd: number;
}

export interface TrackBarrier {
  kind: 'barrier';
  x: number;
  z: number;
  ang: number;
  halfWidth: number;
  hitRadius: number;
  phase: number;
  broken: number;
}

export interface TrackFeatureSet {
  ramps: TrackRamp[];
  shortcuts: TrackShortcutGate[];
  barriers: TrackBarrier[];
}

function sampleTrackPoint(path: ReadonlyArray<ReadonlyArray<number>>, frac: number, latOffset: number) {
  const n = path.length;
  if (n < 2) return { x: 0, z: 0, ang: 0 };
  const idx = ((Math.floor(frac * n) % n) + n) % n;
  const a = path[idx];
  const b = path[(idx + 1) % n];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = -Math.sin(ang);
  const nz = Math.cos(ang);
  return {
    x: a[0] + nx * latOffset,
    z: a[1] + nz * latOffset,
    ang,
  };
}

export function generateTrackFeatures(
  path: ReadonlyArray<ReadonlyArray<number>>,
  trackWidth: number,
  trackIdx = 0
): TrackFeatureSet {
  if (path.length < 16) return { ramps: [], shortcuts: [], barriers: [] };
  const sideFlip = trackIdx % 2 === 0 ? 1 : -1;
  const maxLat = Math.max(40, trackWidth * 0.34);

  const rampFracs = [0.12, 0.48, 0.78];
  const ramps: TrackRamp[] = rampFracs.map((f, i) => {
    const lat = (i % 2 === 0 ? 1 : -1) * sideFlip * Math.min(54, maxLat * 0.65);
    const pt = sampleTrackPoint(path, f, lat);
    return {
      kind: 'ramp',
      x: pt.x,
      z: pt.z,
      ang: pt.ang,
      len: 78,
      width: 56,
      launchVz: 195 + (i % 2) * 20,
      speedBoost: 1.32,
      cd: 0,
    };
  });

  const shortcutFracs = [0.30, 0.64];
  const shortcuts: TrackShortcutGate[] = shortcutFracs.map((f, i) => {
    const lat = (i % 2 === 0 ? -1 : 1) * sideFlip * Math.min(78, maxLat * 0.92);
    const pt = sampleTrackPoint(path, f, lat);
    return {
      kind: 'shortcut',
      x: pt.x,
      z: pt.z,
      ang: pt.ang,
      width: 62,
      radius: 42,
      speedMul: 1.62,
      cashBonus: 35,
      cd: 0,
    };
  });

  const barrierFracs = [0.24, 0.38, 0.58, 0.86];
  const barriers: TrackBarrier[] = barrierFracs.map((f, i) => {
    const pattern = [0, 0.68, -0.68, 0.35][i % 4];
    const lat = pattern * sideFlip * Math.min(68, maxLat * 0.85);
    const pt = sampleTrackPoint(path, f, lat);
    return {
      kind: 'barrier',
      x: pt.x,
      z: pt.z,
      ang: pt.ang,
      halfWidth: 26,
      hitRadius: 28,
      phase: i * 1.55 + trackIdx * 0.4,
      broken: 0,
    };
  });

  return { ramps, shortcuts, barriers };
}

export function checkRampHit(ramp: TrackRamp, px: number, py: number, alt: number): boolean {
  if (ramp.cd > 0 || alt > 18) return false;
  const dx = px - ramp.x;
  const dz = py - ramp.z;
  const cos = Math.cos(-ramp.ang);
  const sin = Math.sin(-ramp.ang);
  const localFwd = dx * cos - dz * sin;
  const localLat = dx * sin + dz * cos;
  return Math.abs(localFwd) < ramp.len * 0.52 && Math.abs(localLat) < ramp.width * 0.58;
}

export function checkShortcutHit(gate: TrackShortcutGate, px: number, py: number, alt: number): boolean {
  if (gate.cd > 0 || alt > 28) return false;
  return Math.hypot(px - gate.x, py - gate.z) < gate.radius;
}

export function checkBarrierHit(barrier: TrackBarrier, px: number, py: number, alt: number): boolean {
  if (barrier.broken > 0 || alt > 22) return false;
  return Math.hypot(px - barrier.x, py - barrier.z) < barrier.hitRadius;
}
