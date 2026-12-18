export type PowerVfxKind =
  | 'smoke'
  | 'nitro'
  | 'launch'
  | 'ram'
  | 'wheelie'
  | 'hover'
  | 'missile'
  | 'sky'
  | 'wave'
  | 'warp'
  | 'phoenix'
  | 'titan'
  | 'phase'
  | 'chrono'
  | 'storm'
  | 'singularity'
  | 'dragon'
  | 'pegasus'
  | 'kraken'
  | 'hydra'
  | 'unicorn'
  | 'griffin'
  | 'f1'
  | 'ufo'
  | 'leviathan'
  | 'cerberus'
  | 'seraphim'
  | 'kitsune'
  | 'rally'
  | 'dragster'
  | 'stealth'
  | 'skyblade'
  | 'fenrir'
  | 'chimera'
  | 'daemon';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PowerSpec {
  id: string;
  vfxKind: PowerVfxKind;
  name: string;
  desc: string;
  duration: number;
  cooldown: number;
  topSpeedMul: number;
  accelMul: number;
  turnMul: number;
  crashImmune: boolean;
  ghost: boolean;
  ram: boolean;
  driftMul: number;
  pulseInterval: number;
}

export const POWER_SPECS: Record<string, PowerSpec> = {
  coupe: {
    id: 'coupe',
    vfxKind: 'smoke',
    name: 'Smoke screen',
    desc: 'Billow blinding neon smoke behind you, spin chasers & 2.5x drift pts',
    duration: 5.8,
    cooldown: 10.5,
    topSpeedMul: 1.34,
    accelMul: 1.65,
    turnMul: 1.15,
    crashImmune: false,
    ghost: false,
    ram: false,
    driftMul: 2.5,
    pulseInterval: 0.22,
  },
  muscle: {
    id: 'muscle',
    vfxKind: 'nitro',
    name: 'Nitro',
    desc: 'Instant afterburner blast, massive speed surge & kinetic ramming',
    duration: 4.2,
    cooldown: 9.5,
    topSpeedMul: 1.76,
    accelMul: 2.75,
    turnMul: 1.12,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1,
    pulseInterval: 0.45,
  },
  super: {
    id: 'super',
    vfxKind: 'launch',
    name: 'Launch control',
    desc: 'Instant snap-launch, Mach slipstream cone & razor apex lock',
    duration: 4.8,
    cooldown: 11,
    topSpeedMul: 1.84,
    accelMul: 2.6,
    turnMul: 1.38,
    crashImmune: true,
    ghost: false,
    ram: false,
    driftMul: 1.25,
    pulseInterval: 0.6,
  },
  truck: {
    id: 'truck',
    vfxKind: 'ram',
    name: 'Battering ram',
    desc: 'Kinetic ram shield wrecks rivals & traffic with zero slowdown',
    duration: 6.4,
    cooldown: 11,
    topSpeedMul: 1.44,
    accelMul: 2.0,
    turnMul: 1.1,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1,
    pulseInterval: 0.5,
  },
  bike: {
    id: 'bike',
    vfxKind: 'wheelie',
    name: 'Wheelie',
    desc: 'High-torque wheelie surge, slipstream stun & 1.5x drift pts',
    duration: 4.8,
    cooldown: 9.0,
    topSpeedMul: 1.72,
    accelMul: 2.65,
    turnMul: 1.48,
    crashImmune: false,
    ghost: false,
    ram: false,
    driftMul: 1.5,
    pulseInterval: 0.35,
  },
  pod: {
    id: 'pod',
    vfxKind: 'hover',
    name: 'Hover jump',
    desc: 'High repulsor leap + 360° shockwave slam on launch & landing',
    duration: 3.4,
    cooldown: 8.0,
    topSpeedMul: 1.65,
    accelMul: 2.15,
    turnMul: 1.25,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.2,
    pulseInterval: 0.8,
  },
  jet: {
    id: 'jet',
    vfxKind: 'missile',
    name: 'Missile strike',
    desc: 'Supersonic flight + 6 homing explosion missiles with sky pillars',
    duration: 5.4,
    cooldown: 10.5,
    topSpeedMul: 1.88,
    accelMul: 2.6,
    turnMul: 1.34,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.2,
    pulseInterval: 0.65,
  },
  plane: {
    id: 'plane',
    vfxKind: 'sky',
    name: 'Take off',
    desc: 'Aerobatic flight, downdraft gusts, 1.5x air drift & wide sky rings',
    duration: 6.8,
    cooldown: 11,
    topSpeedMul: 1.78,
    accelMul: 2.45,
    turnMul: 1.36,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.5,
    pulseInterval: 0.6,
  },
  ship: {
    id: 'ship',
    vfxKind: 'wave',
    name: 'Tidal wave',
    desc: 'Surf a 5-crest tidal wave that sweeps rivals & traffic aside',
    duration: 5.0,
    cooldown: 10.5,
    topSpeedMul: 1.76,
    accelMul: 2.65,
    turnMul: 1.24,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.2,
    pulseInterval: 0.45,
  },
  warp: {
    id: 'warp',
    vfxKind: 'warp',
    name: 'Teleport',
    desc: 'Portal-blink past 1st place with sky pillar blast & warp surge',
    duration: 2.6,
    cooldown: 14.5,
    topSpeedMul: 1.78,
    accelMul: 2.4,
    turnMul: 1.2,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.2,
    pulseInterval: 0.5,
  },
  f1: {
    id: 'f1',
    vfxKind: 'f1',
    name: 'Hyperdrive DRS',
    desc: 'Mach-speed rail surge, sonic boom rings & plasma slipstream ramming',
    duration: 5.0,
    cooldown: 10.0,
    topSpeedMul: 2.02,
    accelMul: 2.85,
    turnMul: 1.46,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.5,
    pulseInterval: 0.58,
  },
  ufo: {
    id: 'ufo',
    vfxKind: 'ufo',
    name: 'Abduction beam',
    desc: 'Soar projecting a 3D tractor beam that vacuums loot & lifts rivals',
    duration: 6.2,
    cooldown: 10.5,
    topSpeedMul: 1.88,
    accelMul: 2.65,
    turnMul: 1.5,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.5,
    pulseInterval: 0.45,
  },
  phoenix: {
    id: 'phoenix',
    vfxKind: 'phoenix',
    name: 'Rebirth Inferno',
    desc: 'Blazing wing flight, solar firebombs, +40 HP rebirth & sky pillars',
    duration: 6.4,
    cooldown: 9.5,
    topSpeedMul: 2.22,
    accelMul: 2.8,
    turnMul: 1.38,
    crashImmune: true,
    ghost: true,
    ram: true,
    driftMul: 1.35,
    pulseInterval: 0.65,
  },
  titan: {
    id: 'titan',
    vfxKind: 'titan',
    name: 'Meteor slam',
    desc: 'Double cataclysmic quake & meteor sky pillars smashing the entire track',
    duration: 5.0,
    cooldown: 10.5,
    topSpeedMul: 1.62,
    accelMul: 2.35,
    turnMul: 1.12,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1,
    pulseInterval: 1.5,
  },
  phase: {
    id: 'phase',
    vfxKind: 'phase',
    name: 'Ghost protocol',
    desc: 'Phase through everything & siphon massive speed bursts from rivals',
    duration: 6.8,
    cooldown: 10.0,
    topSpeedMul: 1.96,
    accelMul: 2.45,
    turnMul: 1.44,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.35,
    pulseInterval: 0.35,
  },
  chrono: {
    id: 'chrono',
    vfxKind: 'chrono',
    name: 'Time freeze',
    desc: '4.8s stasis freezing rivals, traffic & elimination clock as you surge',
    duration: 4.8,
    cooldown: 11.5,
    topSpeedMul: 2.02,
    accelMul: 2.55,
    turnMul: 1.34,
    crashImmune: true,
    ghost: false,
    ram: false,
    driftMul: 1.25,
    pulseInterval: 0.5,
  },
  storm: {
    id: 'storm',
    vfxKind: 'storm',
    name: 'Thunder volley',
    desc: '6-bolt chain-lightning barrage + sky thunder pillars zapping rivals',
    duration: 5.4,
    cooldown: 9.0,
    topSpeedMul: 2.04,
    accelMul: 2.75,
    turnMul: 1.45,
    crashImmune: true,
    ghost: false,
    ram: false,
    driftMul: 1.25,
    pulseInterval: 0.95,
  },
  singularity: {
    id: 'singularity',
    vfxKind: 'singularity',
    name: 'Black hole',
    desc: 'Massive gravity vortex dragging rivals & traffic into event horizon',
    duration: 5.8,
    cooldown: 11.0,
    topSpeedMul: 1.88,
    accelMul: 2.5,
    turnMul: 1.28,
    crashImmune: true,
    ghost: false,
    ram: false,
    driftMul: 1.2,
    pulseInterval: 0.35,
  },
  dragon: {
    id: 'dragon',
    vfxKind: 'dragon',
    name: 'Dragonfire',
    desc: 'Soar & incinerate rivals ahead with roaring 3D Dragonfire breath',
    duration: 5.6,
    cooldown: 10.5,
    topSpeedMul: 1.94,
    accelMul: 2.8,
    turnMul: 1.36,
    crashImmune: true,
    ghost: true,
    ram: true,
    driftMul: 1.2,
    pulseInterval: 0.4,
  },
  pegasus: {
    id: 'pegasus',
    vfxKind: 'pegasus',
    name: 'Celestial flight',
    desc: 'High-sky flight raining celestial starbeams & sky pillars below',
    duration: 6.8,
    cooldown: 11.5,
    topSpeedMul: 1.92,
    accelMul: 2.7,
    turnMul: 1.48,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.35,
    pulseInterval: 0.5,
  },
  kraken: {
    id: 'kraken',
    vfxKind: 'kraken',
    name: 'Abyssal tentacles',
    desc: '6 giant energy tentacles lash out to snare & crush rivals backward',
    duration: 5.8,
    cooldown: 11.5,
    topSpeedMul: 1.82,
    accelMul: 2.5,
    turnMul: 1.28,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.2,
    pulseInterval: 0.45,
  },
  hydra: {
    id: 'hydra',
    vfxKind: 'hydra',
    name: 'Hydra frenzy',
    desc: 'Triple staggered forward energy crescents smashing the entire pack',
    duration: 6.0,
    cooldown: 11.5,
    topSpeedMul: 1.86,
    accelMul: 2.75,
    turnMul: 1.38,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.2,
    pulseInterval: 1.65,
  },
  unicorn: {
    id: 'unicorn',
    vfxKind: 'unicorn',
    name: 'Prismatic aegis',
    desc: 'Rainbow flight dome, +25 HP heal, 2.2x drift & radial knockback',
    duration: 6.8,
    cooldown: 11.5,
    topSpeedMul: 1.84,
    accelMul: 2.6,
    turnMul: 1.5,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 2.2,
    pulseInterval: 0.65,
  },
  griffin: {
    id: 'griffin',
    vfxKind: 'griffin',
    name: 'Skyfall strike',
    desc: 'Talon dive flight with aerial pulses + massive landing shockwave',
    duration: 5.8,
    cooldown: 10.5,
    topSpeedMul: 1.92,
    accelMul: 2.75,
    turnMul: 1.42,
    crashImmune: true,
    ghost: true,
    ram: true,
    driftMul: 1.2,
    pulseInterval: 0.55,
  },
  leviathan: {
    id: 'leviathan',
    vfxKind: 'leviathan',
    name: 'Maelstrom surge',
    desc: 'Giant 5-crest wave + abyssal whirlpool dragging all rivals backward',
    duration: 6.2,
    cooldown: 10.5,
    topSpeedMul: 2.02,
    accelMul: 2.8,
    turnMul: 1.4,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.4,
    pulseInterval: 0.68,
  },
  cerberus: {
    id: 'cerberus',
    vfxKind: 'cerberus',
    name: 'Hellhound triple bite',
    desc: '3D hellfire breath + 2 waves of homing fire-fang missiles & rampage',
    duration: 5.8,
    cooldown: 10.0,
    topSpeedMul: 2.06,
    accelMul: 2.88,
    turnMul: 1.4,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.3,
    pulseInterval: 1.7,
  },
  seraphim: {
    id: 'seraphim',
    vfxKind: 'seraphim',
    name: 'Orbital judgment',
    desc: '6-wing celestial flight, +35 HP heal & vertical orbital laser pillars',
    duration: 6.6,
    cooldown: 10.5,
    topSpeedMul: 2.2,
    accelMul: 2.85,
    turnMul: 1.5,
    crashImmune: true,
    ghost: true,
    ram: true,
    driftMul: 1.5,
    pulseInterval: 0.62,
  },
  kitsune: {
    id: 'kitsune',
    vfxKind: 'kitsune',
    name: 'Nine-tail mirage',
    desc: '9 orbiting spirit orbs, foxfire decoy mines, ghosting & 3.0x drift',
    duration: 6.5,
    cooldown: 10.0,
    topSpeedMul: 2.1,
    accelMul: 2.88,
    turnMul: 1.56,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 3.0,
    pulseInterval: 0.55,
  },
  rally: {
    id: 'rally',
    vfxKind: 'rally',
    name: 'Apex surge',
    desc: 'AWD gravel-bite boost, radial shockwaves & 2.2x drift multiplier',
    duration: 5.2,
    cooldown: 10.0,
    topSpeedMul: 1.72,
    accelMul: 2.55,
    turnMul: 1.48,
    crashImmune: true,
    ghost: false,
    ram: false,
    driftMul: 2.2,
    pulseInterval: 0.45,
  },
  dragster: {
    id: 'dragster',
    vfxKind: 'dragster',
    name: 'Top fuel igniter',
    desc: 'Twin-blower straight-line rocket launch + sonic shockwaves',
    duration: 3.8,
    cooldown: 9.5,
    topSpeedMul: 2.15,
    accelMul: 3.1,
    turnMul: 1.08,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 1.0,
    pulseInterval: 0.42,
  },
  stealth: {
    id: 'stealth',
    vfxKind: 'stealth',
    name: 'Carpet pulse',
    desc: 'Stealth flight dropping plasma pulse mines across rivals below',
    duration: 6.2,
    cooldown: 10.5,
    topSpeedMul: 1.94,
    accelMul: 2.6,
    turnMul: 1.42,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.45,
    pulseInterval: 0.52,
  },
  skyblade: {
    id: 'skyblade',
    vfxKind: 'skyblade',
    name: 'Cyclone vortex',
    desc: 'Twin-rotor aerial sprint whipping up tearing cyclone vortices',
    duration: 6.4,
    cooldown: 10.5,
    topSpeedMul: 1.96,
    accelMul: 2.7,
    turnMul: 1.5,
    crashImmune: true,
    ghost: true,
    ram: false,
    driftMul: 1.5,
    pulseInterval: 0.55,
  },
  fenrir: {
    id: 'fenrir',
    vfxKind: 'fenrir',
    name: 'Ragnarok wheelie',
    desc: 'Mythic bike wheelie surge, frost-lightning fangs & 2.4x drift',
    duration: 6.4,
    cooldown: 9.5,
    topSpeedMul: 2.24,
    accelMul: 2.95,
    turnMul: 1.58,
    crashImmune: true,
    ghost: true,
    ram: true,
    driftMul: 2.4,
    pulseInterval: 0.58,
  },
  chimera: {
    id: 'chimera',
    vfxKind: 'chimera',
    name: 'Chimera overdrive',
    desc: 'Mythic hypercar tri-core blast, speed siphon, ram & 2.5x drift',
    duration: 6.6,
    cooldown: 9.5,
    topSpeedMul: 2.28,
    accelMul: 2.96,
    turnMul: 1.52,
    crashImmune: true,
    ghost: false,
    ram: true,
    driftMul: 2.5,
    pulseInterval: 0.55,
  },
  daemon: {
    id: 'daemon',
    vfxKind: 'daemon',
    name: 'Hellfire Apocalypse',
    desc: 'Supreme apex flight: 6x missiles, 7-bolt chain doom, gravity siphon, +50 HP & 3.5x drift',
    duration: 7.5,
    cooldown: 8.0,
    topSpeedMul: 2.45,
    accelMul: 3.25,
    turnMul: 1.62,
    crashImmune: true,
    ghost: true,
    ram: true,
    driftMul: 3.5,
    pulseInterval: 0.45,
  },
};

export function getPowerSpec(carType: string): PowerSpec {
  return POWER_SPECS[carType] || POWER_SPECS.muscle;
}

/**
 * Checks whether a target lies inside a forward directional cone (e.g. Dragonfire breath,
 * Hydra crescent barrage, or Griffin strike).
 */
export function isTargetInForwardCone(
  origin: Vec2,
  headingRad: number,
  target: Vec2,
  minForward: number,
  maxForward: number,
  halfWidthAtFar: number
): { hit: boolean; forward: number; lateral: number } {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const cos = Math.cos(headingRad);
  const sin = Math.sin(headingRad);
  const forward = dx * cos + dy * sin;
  const lateral = Math.abs(-dx * sin + dy * cos);
  if (forward < minForward || forward > maxForward) {
    return { hit: false, forward, lateral };
  }
  const t = Math.max(0, Math.min(1, (forward - Math.max(0, minForward)) / Math.max(1, maxForward)));
  const coneHalfW = 36 + t * Math.max(0, halfWidthAtFar - 36);
  return {
    hit: lateral <= coneHalfW,
    forward,
    lateral,
  };
}

/**
 * Computes gravitational or tentacle drag factor for Black Hole / Kraken powers.
 */
export function computeRadialPull(
  origin: Vec2,
  target: Vec2,
  maxRadius: number,
  maxProgDrainPerSec: number,
  dt: number
): { active: boolean; distance: number; speedMul: number; progDrain: number; stunPulse: boolean } {
  const dist = Math.hypot(target.x - origin.x, target.y - origin.y);
  if (!Number.isFinite(dist) || dist >= maxRadius) {
    return { active: false, distance: dist, speedMul: 1, progDrain: 0, stunPulse: false };
  }
  const falloff = 1 - dist / maxRadius;
  const speedMul = Math.max(0.76, 1 - (0.06 + falloff * 0.14) * Math.min(2, dt * 60));
  const progDrain = maxProgDrainPerSec * (0.35 + falloff * 0.65) * dt;
  return {
    active: true,
    distance: dist,
    speedMul,
    progDrain,
    stunPulse: falloff > 0.65,
  };
}

/**
 * Generates deterministic 3D jagged lightning bolt coordinates connecting start -> end
 * into a flat array of XYZ triples (or pre-allocated Float32Array).
 */
export function fillLightningBoltPoints(
  out: Float32Array,
  start: Vec3,
  end: Vec3,
  timeSec: number,
  seed: number,
  segments = 12,
  jitter = 18
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dz = end.z - start.z;
  const len2d = Math.hypot(dx, dz) || 1;
  const px = -dz / len2d;
  const pz = dx / len2d;
  const flick = Math.floor(timeSec * 22) * 1.73 + seed * 3.17;
  const maxVerts = Math.min(segments + 1, Math.floor(out.length / 3));

  for (let i = 0; i < maxVerts; i++) {
    const t = maxVerts > 1 ? i / (maxVerts - 1) : 0;
    const envelope = Math.sin(t * Math.PI);
    const waveA = Math.sin(t * 17.3 + flick) * Math.cos(t * 9.1 - flick * 0.6);
    const waveB = Math.cos(t * 13.7 + flick * 1.3);
    const latOff = waveA * jitter * envelope;
    const upOff = (Math.abs(waveB) * 0.8 + 0.2) * jitter * 0.7 * envelope;
    out[i * 3] = start.x + dx * t + px * latOff;
    out[i * 3 + 1] = start.y + dy * t + upOff;
    out[i * 3 + 2] = start.z + dz * t + pz * latOff;
  }
  return maxVerts;
}

/**
 * Generates undulating 3D Kraken energy tentacle points curving from vehicle toward a target
 * (or lashing outward when idle).
 */
export function fillTentaclePoints(
  out: Float32Array,
  origin: Vec3,
  target: Vec3,
  timeSec: number,
  index: number,
  segments = 12
): number {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dz = target.z - origin.z;
  const len2d = Math.hypot(dx, dz) || 1;
  const px = -dz / len2d;
  const pz = dx / len2d;
  const maxVerts = Math.min(segments + 1, Math.floor(out.length / 3));

  for (let i = 0; i < maxVerts; i++) {
    const t = maxVerts > 1 ? i / (maxVerts - 1) : 0;
    const whip = Math.sin(t * 7.5 - timeSec * 11 + index * 1.25) * (1 - t * 0.35) * 24 * Math.sin(t * Math.PI);
    const arcY = Math.sin(t * Math.PI) * (28 + (index % 2) * 14);
    out[i * 3] = origin.x + dx * t + px * whip;
    out[i * 3 + 1] = origin.y + dy * t + arcY;
    out[i * 3 + 2] = origin.z + dz * t + pz * whip;
  }
  return maxVerts;
}

/**
 * Computes whether a Smoke Screen cloud affects a nearby rival/traffic coordinate.
 */
export function isInsideSmokeCloud(
  cloud: Vec2,
  target: Vec2,
  cloudRadius = 64
): boolean {
  const dx = target.x - cloud.x;
  const dy = target.y - cloud.y;
  return dx * dx + dy * dy <= cloudRadius * cloudRadius;
}
