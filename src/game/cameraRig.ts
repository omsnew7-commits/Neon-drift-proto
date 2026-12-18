export type CameraMode = 'isoFollow' | 'isoFixed';

export interface CameraInput {
  mode: CameraMode;
  px: number;
  py: number;
  alt: number;
  vx: number;
  vy: number;
  headingRad: number;
  slipRatio: number;
  driftDir: number;
  steer: number;
  isPowerActive: boolean;
  isBoosting: boolean;
  isPortrait: boolean;
  dt: number;
}

export interface CameraRigState {
  camA: number;
  yawOffset: number;
  tilt: number;
  dist: number;
  fov: number;
  posX: number;
  posY: number;
  posZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
}

export function createCameraRigState(initialHeading = 0, px = 1500, py = 1000): CameraRigState {
  return {
    camA: initialHeading,
    yawOffset: 0,
    tilt: 0,
    dist: 280,
    fov: 32,
    posX: px - Math.cos(initialHeading) * 280,
    posY: 250,
    posZ: py - Math.sin(initialHeading) * 280,
    lookX: px,
    lookY: 10,
    lookZ: py,
  };
}

function wrapAngleDiff(target: number, current: number): number {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

/**
 * Computes dynamic isometric camera zoom (distance + FOV) and rotation (yaw orbit + roll tilt)
 * driven smoothly by car speed, drifting slip angle, steering, and boost/power surges.
 * Mutates `state` in-place for zero GC pressure during 60fps render loops.
 */
export function updateDynamicIsoCamera(input: CameraInput, state: CameraRigState): CameraRigState {
  const dt = Math.max(0.001, Math.min(0.1, input.dt || 0.016));
  const speed = Math.hypot(input.vx, input.vy);
  const speedNorm = Math.max(0, Math.min(1.6, speed / 14));
  const slip = Math.max(0, Math.min(1, input.slipRatio || 0));
  const drift = Math.max(-1, Math.min(1, input.driftDir || 0));
  const steer = Math.max(-1, Math.min(1, input.steer || 0));

  // Dynamic zoom-in at low speed / launch, smooth zoom-out at high speed & wide drifts
  const baseDist = input.isPortrait ? 335 : 272;
  const speedPullback = speedNorm * 68;
  const driftPullback = slip * 44;
  const surgePullback = input.isPowerActive ? 24 : input.isBoosting ? 16 : 0;
  const targetDist = baseDist + speedPullback + driftPullback + surgePullback;

  // Dynamic FOV scaling with speed, drift angle, and nitro/power surge
  const targetFov =
    31.5 +
    Math.min(14.5, speedNorm * 7.2 + slip * 4.2 + (input.isPowerActive ? 3.8 : input.isBoosting ? 2.6 : 0));

  // Dynamic yaw rotation: Follow tracks heading + drift counter-swing; Fixed orbits subtly with drift/speed
  const targetYawOffset =
    input.mode === 'isoFollow'
      ? -drift * (0.28 * slip + 0.07 * Math.min(1, speedNorm)) + steer * 0.06 * Math.min(1, speedNorm)
      : drift * (0.22 * slip + 0.06) + steer * 0.075 * Math.min(1, speedNorm);

  // Camera roll tilt leaning smoothly into drifts & high-speed turns
  const targetTilt = drift * 0.165 + steer * 0.028 * Math.min(1, speedNorm);

  const followDamp = 1 - Math.exp(-8.5 * dt);
  const zoomDamp = 1 - Math.exp(-6.5 * dt);
  const posDamp = 1 - Math.exp(-10.5 * dt);

  state.dist += (targetDist - state.dist) * zoomDamp;
  state.fov += (targetFov - state.fov) * zoomDamp;
  state.yawOffset += (targetYawOffset - state.yawOffset) * followDamp;
  state.tilt += (targetTilt - state.tilt) * followDamp;

  let viewAngle: number;
  let pitchRatio: number;
  if (input.mode === 'isoFollow') {
    state.camA += wrapAngleDiff(input.headingRad, state.camA) * followDamp;
    viewAngle = state.camA + state.yawOffset;
    // Lower elevation slightly at top speed for dramatic velocity framing
    pitchRatio = Math.max(0.72, 0.90 - Math.min(0.14, speedNorm * 0.10));
  } else {
    // Base diagonal isometric direction: (-0.72, +0.72) => angle 3*PI/4 in (fx, fz) behind vector
    viewAngle = -Math.PI * 0.25 + state.yawOffset;
    pitchRatio = Math.max(0.76, 0.92 - Math.min(0.12, speedNorm * 0.08));
  }

  const fx = Math.cos(viewAngle);
  const fz = Math.sin(viewAngle);
  const targetPosX = input.px - fx * state.dist;
  const targetPosY = state.dist * pitchRatio + input.alt * 0.85;
  const targetPosZ = input.py - fz * state.dist;

  const leadScale = 9 + Math.min(20, speed * 1.45) + slip * 4.5;
  const targetLookX = input.px + input.vx * leadScale;
  const targetLookY = 10 + input.alt * 0.65;
  const targetLookZ = input.py + input.vy * leadScale;

  state.posX += (targetPosX - state.posX) * posDamp;
  state.posY += (targetPosY - state.posY) * posDamp;
  state.posZ += (targetPosZ - state.posZ) * posDamp;

  const lookDamp = Math.min(1, posDamp * 1.2);
  state.lookX += (targetLookX - state.lookX) * lookDamp;
  state.lookY += (targetLookY - state.lookY) * lookDamp;
  state.lookZ += (targetLookZ - state.lookZ) * lookDamp;

  return state;
}
