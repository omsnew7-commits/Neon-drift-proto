export const STEERING_CONFIG = {
  /** Global multiplier on per-car turn rate (reduced from 1.14 for controlled, non-twitchy handling). */
  baseTurnScale: 0.72,
  /** Handbrake turn-rate boost (reduced from 1.32). */
  handbrakeTurnMul: 1.22,
  /** Airborne turn-rate boost (reduced from 1.24). */
  airTurnMul: 1.12,
  /** Max extra steering boost from upcoming track bend (reduced from 0.28). */
  cornerSteerMax: 0.20,
  /** Bend-to-cornerSteer slope (reduced from 0.15). */
  cornerSteerSlope: 0.12,
  /** Dampen handling-upgrade rotation scaling so upgraded cars stay planted. */
  upgradeTurnScale: 0.45,
  upgradeTurnCap: 0.22,
  /** Keyboard/touch steering ramp speed (units/sec) when turning in. */
  keyAttackRate: 5.5,
  /** Keyboard/touch steering return speed (units/sec) when centering or counter-steering. */
  keyReleaseRate: 10.5,
  /** Mouse steering smoothing speed (exponential rate / sec). */
  mouseSmoothRate: 12.0,
  /** Mouse steering deadzone (fraction of half-width normalized range). */
  mouseDeadzone: 0.08,
  /** Fraction of viewport width from center to reach full mouse steering lock. */
  mouseHalfSpan: 0.48,
  /** Nonlinearity exponent for gentle fine control near center. */
  mouseCurveExp: 1.65,
} as const;

export function mapMousePointerToSteer(clientX: number, viewportWidth: number): number {
  const width = Math.max(1, viewportWidth || 1);
  const raw = (clientX - width / 2) / (width * STEERING_CONFIG.mouseHalfSpan);
  const clamped = Math.max(-1, Math.min(1, raw));
  const abs = Math.abs(clamped);
  if (abs <= STEERING_CONFIG.mouseDeadzone) return 0;
  const normalized = (abs - STEERING_CONFIG.mouseDeadzone) / (1 - STEERING_CONFIG.mouseDeadzone);
  return Math.sign(clamped) * Math.pow(normalized, STEERING_CONFIG.mouseCurveExp);
}

export function smoothSteeringInput(
  current: number,
  target: number,
  dt: number,
  isMouse: boolean
): number {
  const safeDt = Math.max(0, Math.min(0.1, dt || 0));
  const clampedTarget = Math.max(-1, Math.min(1, target || 0));
  if (safeDt === 0) return current;

  if (isMouse) {
    const alpha = 1 - Math.exp(-STEERING_CONFIG.mouseSmoothRate * safeDt);
    const next = current + (clampedTarget - current) * alpha;
    return Math.abs(next) < 0.002 && clampedTarget === 0 ? 0 : next;
  }

  const returningOrReversing =
    clampedTarget === 0 || (current !== 0 && Math.sign(clampedTarget) !== Math.sign(current));
  const rate = returningOrReversing
    ? STEERING_CONFIG.keyReleaseRate
    : STEERING_CONFIG.keyAttackRate;
  const maxStep = rate * safeDt;
  const diff = clampedTarget - current;
  if (Math.abs(diff) <= maxStep) return clampedTarget;
  return current + Math.sign(diff) * maxStep;
}

export function computeEffectiveTurnRate(params: {
  carTurnRate: number;
  upgradeTurnMul: number;
  powerTurnMul: number;
  bend: number;
  isFlying: boolean;
  isHandbrake: boolean;
  forwardSpeed: number;
}): number {
  const speedAuthority = Math.max(0.45, Math.min(1.0, Math.abs(params.forwardSpeed) / 2.6));
  const cornerSteer = 1 + Math.min(STEERING_CONFIG.cornerSteerMax, Math.max(0, params.bend) * STEERING_CONFIG.cornerSteerSlope);
  const upgExtra = Math.max(0, (params.upgradeTurnMul || 1) - 1);
  const dampedUpgTurn = 1 + Math.min(STEERING_CONFIG.upgradeTurnCap, upgExtra * STEERING_CONFIG.upgradeTurnScale);
  const airMul = params.isFlying ? STEERING_CONFIG.airTurnMul : 1.0;
  const handMul = params.isHandbrake ? STEERING_CONFIG.handbrakeTurnMul : 1.0;
  const speedStability = Math.max(0.88, Math.min(1.0, 1.0 - Math.max(0, Math.abs(params.forwardSpeed) - 9) * 0.015));

  return (
    params.carTurnRate *
    STEERING_CONFIG.baseTurnScale *
    dampedUpgTurn *
    (params.powerTurnMul || 1) *
    airMul *
    cornerSteer *
    handMul *
    speedAuthority *
    speedStability
  );
}
