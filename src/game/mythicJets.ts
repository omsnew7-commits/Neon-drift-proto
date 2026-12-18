import * as THREE from 'three';

export interface JetBuildContext {
  g: THREE.Group;
  root: THREE.Group;
  trim: string;
  col: string;
  paint: THREE.Material;
  dark: THREE.Material;
  glass: THREE.Material;
  chrome: THREE.Material;
  goldMat: THREE.Material;
  white: THREE.Material;
  neon: THREE.Material;
  part: (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    px: number,
    py: number,
    pz: number,
    line?: string | null
  ) => THREE.Mesh;
  H: (stations: number[][], zOffset?: number) => void;
  C: (stations: number[][]) => void;
}

/**
 * Extrudes a closed 2D silhouette with subtle beveled edges so jet wings and
 * stabilizers catch clean specular highlights without looking blocky.
 */
export function createBeveledSlabGeometry(
  pts: number[],
  depth: number,
  flip = 1,
  bevel = 0.4
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(pts[0], pts[1] * flip);
  for (let i = 2; i < pts.length; i += 2) {
    s.lineTo(pts[i], pts[i + 1] * flip);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 2,
  });
}

/**
 * Builds a faceted, aerodynamic 6-sided lofted mesh from [x, halfW, botY, topY] stations.
 */
export function createLoftedMeshGeometry(
  stations: number[][],
  zOffset = 0
): THREE.BufferGeometry {
  const verts: number[] = [];
  const ring = ([x, w, l, h]: number[]): number[][] => {
    const c = (l + h) / 2;
    return [
      [x, h, -w * 0.32],
      [x, h, w * 0.32],
      [x, c, w],
      [x, l, w * 0.55],
      [x, l, -w * 0.55],
      [x, c, -w],
    ].map(p => [p[0], p[1], p[2] + zOffset]);
  };
  const tri = (a: number[], b: number[], c: number[]) => {
    verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const rings = stations.map(ring);
  for (let k = 1; k < rings.length; k++) {
    const a = rings[k - 1];
    const b = rings[k];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      tri(a[i], a[j], b[j]);
      tri(a[i], b[j], b[i]);
    }
  }
  for (const r of [rings[0], rings[rings.length - 1]]) {
    for (let i = 1; i < 5; i++) tri(r[0], r[i], r[i + 1]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

function addJetWing(
  ctx: JetBuildContext,
  y: number,
  pts: number[],
  mat: THREE.Material,
  thickness = 1.35,
  bevel = 0.4,
  lineCol: string | null = ctx.trim,
  dihedral = 0
): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  for (const m of [-1, 1]) {
    const geo = createBeveledSlabGeometry(pts, thickness, m, bevel);
    geo.rotateX(Math.PI / 2);
    geo.translate(0, thickness * 0.5, 0);
    const mesh = ctx.part(ctx.g, geo, mat, 0, y, 0, lineCol);
    if (dihedral !== 0) {
      mesh.rotation.x = -m * dihedral;
    }
    out.push(mesh);
  }
  return out;
}

function addJetFin(
  ctx: JetBuildContext,
  z: number,
  pts: number[],
  mat: THREE.Material,
  thickness = 1.2,
  bevel = 0.35,
  lineCol: string | null = ctx.trim,
  cant = 0,
  yPivot = 18
): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  for (const q of z ? [-z, z] : [0]) {
    const geo = createBeveledSlabGeometry(pts, thickness, 1, bevel);
    geo.translate(0, -yPivot, -thickness * 0.5);
    const mesh = ctx.part(ctx.g, geo, mat, 0, yPivot, q, lineCol);
    if (cant !== 0 && q !== 0) {
      mesh.rotation.x = (q > 0 ? 1 : -1) * cant;
    }
    out.push(mesh);
  }
  return out;
}

/**
 * LEVIATHAN JET:
 * Sleek Stealth Naval Strike Jet (YF-23 / Diamond-Wing V-Tail silhouette).
 * Pure fighter jet geometry: long sharp fuselage, bubble canopy, twin intake pods,
 * diamond trapezoidal wings, wide aft stabilators, and outward-canted V-tails.
 */
export function buildLeviathanJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Sleek long stealth fuselage
  H([
    [-40, 7.0, 11.0, 19.5],
    [-18, 10.5, 9.5, 22.5],
    [10, 9.2, 10.0, 22.5],
    [34, 4.8, 12.0, 20.0],
    [58, 0.5, 15.0, 16.5],
  ]);

  // Fighter canopy
  C([
    [-4, 3.6, 22.0, 23.5],
    [12, 4.8, 21.5, 30.0],
    [30, 1.4, 18.5, 20.5],
  ]);

  // Twin side jet engine nacelles (aligned to ex.leviathan [-39, 16, ±11])
  H(
    [
      [-39, 4.0, 12.0, 20.0],
      [-12, 5.0, 11.2, 21.0],
      [16, 4.0, 12.2, 20.0],
      [24, 1.2, 14.5, 18.0],
    ],
    11
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.1, 3.8, 4.5, 6), dark, 20, 16, s * 11, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Diamond / trapezoidal stealth main wings + subtle neon wing stripe
  addJetWing(ctx, 15.5, [22, 10, 0, 44, -14, 44, -24, 10], paint, 1.4, 0.42, trim, 0.04);
  addJetWing(ctx, 16.3, [12, 12, -4, 40, -9, 40, 6, 12], neon, 0.55, 0.14, null, 0.04);

  // Aft horizontal tailplanes
  addJetWing(ctx, 14.5, [-20, 8, -32, 26, -39, 24, -34, 8], paint, 1.2, 0.35, trim, -0.05);

  // Twin outward-canted stealth V-tails
  addJetFin(ctx, 11, [-16, 19, -34, 40, -41, 38, -32, 19], paint, 1.2, 0.36, trim, 0.42, 19);
}

/**
 * CERBERUS JET:
 * Sleek Forward-Swept Stealth Dogfighter (Su-47 Berkut style).
 * Pure fighter jet geometry: broad twin-engine fuselage, angular canopy,
 * aggressive forward-swept main wings, rear tailplanes, and twin vertical fins.
 */
export function buildCerberusJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Sleek twin-engine stealth fuselage
  H([
    [-36, 9.0, 10.5, 21.0],
    [-12, 12.0, 9.5, 23.5],
    [14, 9.5, 10.2, 23.0],
    [36, 4.5, 12.2, 20.0],
    [56, 0.5, 15.0, 16.5],
  ]);

  // Fighter canopy
  C([
    [-2, 3.8, 22.5, 24.0],
    [14, 4.8, 21.8, 30.5],
    [31, 1.4, 19.0, 20.8],
  ]);

  // Twin heavy side jet nacelles (aligned to ex.cerberus [-36, 17, ±13])
  H(
    [
      [-36, 4.6, 12.2, 21.8],
      [-8, 5.6, 11.4, 22.6],
      [18, 4.4, 12.2, 21.6],
      [26, 1.4, 14.5, 19.0],
    ],
    13
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.4, 4.2, 4.8, 6), dark, 22, 17, s * 13, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Aggressive forward-swept main wings + neon trim stripe
  addJetWing(ctx, 16.0, [4, 11, 28, 43, 14, 43, -22, 11], paint, 1.4, 0.42, trim, 0.03);
  addJetWing(ctx, 16.8, [-2, 13, 24, 40, 19, 40, -8, 13], neon, 0.55, 0.14, null, 0.03);

  // Rear horizontal stabilators
  addJetWing(ctx, 15.0, [-18, 11, -30, 27, -37, 25, -32, 11], paint, 1.2, 0.34, trim, -0.04);

  // Twin vertical tail fins
  addJetFin(ctx, 12, [-14, 20, -30, 41, -38, 40, -30, 20], paint, 1.2, 0.35, trim, 0.14, 20);
}

/**
 * KITSUNE JET:
 * Sleek Cranked-Arrow Supersonic Delta Interceptor (F-16XL / Mirage style).
 * Pure fighter jet geometry: razor-sharp needle fuselage, teardrop bubble canopy,
 * twin under-wing nacelles, cranked-arrow delta wings with wingtip winglets,
 * and a single tall swept central tail fin.
 */
export function buildKitsuneJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Razor-sleek supersonic fuselage
  H([
    [-35, 7.2, 11.0, 20.5],
    [-12, 10.5, 9.5, 23.0],
    [14, 8.2, 10.2, 22.5],
    [36, 4.2, 12.2, 19.5],
    [60, 0.4, 15.0, 16.4],
  ]);

  // Teardrop bubble canopy
  C([
    [-2, 3.6, 22.5, 23.8],
    [13, 4.6, 21.8, 30.2],
    [31, 1.2, 18.8, 20.4],
  ]);

  // Twin sleek jet engine nacelles (aligned to ex.kitsune [-35, 17, ±11])
  H(
    [
      [-35, 4.0, 13.0, 21.0],
      [-10, 4.8, 12.0, 22.0],
      [14, 3.8, 13.0, 21.0],
      [22, 1.2, 15.0, 19.0],
    ],
    11
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.0, 3.6, 4.6, 6), dark, 18, 17, s * 11, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Cranked-arrow delta wings + neon leading-edge stripe + upturned wingtip winglets
  addJetWing(ctx, 15.5, [34, 6, 14, 18, -16, 44, -29, 41, -26, 9], paint, 1.35, 0.42, trim, 0.04);
  addJetWing(ctx, 16.3, [15, 12, -14, 41, -18, 41, 8, 12], neon, 0.55, 0.14, null, 0.04);
  addJetFin(ctx, 42.5, [-15, 16.5, -26, 25.5, -31, 24.5, -26, 16.5], paint, 0.95, 0.25, trim, 0.18, 16.5);

  // Single tall swept central vertical tail fin
  addJetFin(ctx, 0, [-12, 21, -29, 43, -37, 42, -30, 21], paint, 1.3, 0.36, trim, 0, 21);
}

/**
 * DRAGON JET:
 * Sleek Swept Gull-Delta Twin-Fin Interceptor.
 * Pure fighter jet geometry: sharp tapered fuselage, bubble canopy, twin nacelles,
 * forward swept canards, scimitar-swept main wings with neon stripe, and twin angled tail fins.
 */
export function buildDragonJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Sleek aggressive interceptor fuselage
  H([
    [-37, 7.6, 11.5, 21.0],
    [-12, 11.2, 9.8, 23.8],
    [14, 8.6, 10.5, 23.0],
    [36, 4.4, 12.5, 20.0],
    [60, 0.4, 15.0, 16.5],
  ]);

  // Fighter canopy
  C([
    [-3, 3.8, 22.8, 24.2],
    [13, 4.7, 22.0, 30.8],
    [31, 1.3, 19.0, 20.8],
  ]);

  // Twin side jet nacelles (aligned to ex.dragon [-37, 18, ±12])
  H(
    [
      [-37, 4.2, 13.8, 22.2],
      [-10, 5.0, 12.8, 23.0],
      [16, 4.0, 13.8, 22.0],
      [24, 1.2, 16.0, 19.8],
    ],
    12
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.2, 3.8, 4.6, 6), dark, 20, 18, s * 12, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Forward canard foreplanes
  addJetWing(ctx, 18.2, [38, 5, 25, 19, 19, 19, 24, 5], paint, 1.0, 0.28, trim, 0.05);

  // Scimitar-swept main wings + neon wing stripe
  addJetWing(ctx, 15.8, [26, 9, -6, 45, -28, 46, -34, 34, -22, 9], paint, 1.35, 0.42, trim, 0.04);
  addJetWing(ctx, 16.6, [12, 12, -16, 42, -22, 42, 4, 12], neon, 0.55, 0.14, null, 0.04);

  // Twin outward-angled swept tail fins
  addJetFin(ctx, 11, [-15, 20, -33, 42, -40, 40, -32, 20], paint, 1.2, 0.35, trim, 0.24, 20);
}

/**
 * HYDRA JET:
 * Sleek Tri-Tail Stealth Strike Jet.
 * Pure fighter jet geometry: twin-intake stealth fuselage, canopy, double-delta wings,
 * neon accent stripe, and signature triple vertical tail fins (center + twin outward fins).
 */
export function buildHydraJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Sleek stealth strike fuselage
  H([
    [-35, 8.2, 11.0, 20.5],
    [-11, 11.6, 9.6, 23.2],
    [14, 8.8, 10.4, 22.8],
    [35, 4.6, 12.2, 19.8],
    [58, 0.4, 15.0, 16.4],
  ]);

  // Fighter canopy
  C([
    [-4, 3.8, 22.2, 23.6],
    [12, 4.8, 21.6, 30.2],
    [30, 1.4, 18.8, 20.4],
  ]);

  // Twin side jet nacelles (aligned to ex.hydra [-35, 17, ±12])
  H(
    [
      [-35, 4.2, 12.8, 21.2],
      [-9, 5.0, 12.0, 22.0],
      [15, 4.0, 12.8, 21.0],
      [23, 1.2, 15.0, 18.8],
    ],
    12
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.1, 3.8, 4.6, 6), dark, 19, 17, s * 12, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Double-delta strike wings + neon wing stripe
  addJetWing(ctx, 15.5, [25, 9, 4, 24, -18, 44, -30, 39, -25, 9], paint, 1.35, 0.42, trim, 0.03);
  addJetWing(ctx, 16.3, [8, 12, -16, 40, -21, 40, 2, 12], neon, 0.55, 0.14, null, 0.03);

  // Signature triple vertical tail fins (tall center fin + twin outward tail fins)
  addJetFin(ctx, 0, [-14, 21, -30, 42, -37, 41, -30, 21], paint, 1.25, 0.34, trim, 0, 21);
  addJetFin(ctx, 12, [-14, 19, -29, 36, -36, 35, -30, 19], paint, 1.1, 0.3, trim, 0.18, 19);
}

/**
 * UNICORN JET:
 * Sleek Mach-3 Ogival Delta Interceptor.
 * Pure fighter jet geometry: elongated supersonic needle fuselage, streamlined canopy,
 * twin slim nacelles, forward Mach canards, sleek ogival delta wings, and single swept tail fin.
 */
export function buildUnicornJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Elongated supersonic needle fuselage
  H([
    [-34, 6.8, 11.2, 20.4],
    [-12, 9.8, 9.8, 22.8],
    [14, 7.8, 10.4, 22.2],
    [38, 3.6, 12.6, 19.0],
    [64, 0.35, 15.2, 16.2],
  ]);

  // Streamlined teardrop canopy
  C([
    [-3, 3.4, 22.2, 23.4],
    [12, 4.3, 21.4, 29.8],
    [30, 1.2, 18.6, 20.0],
  ]);

  // Twin slim engine nacelles (aligned to ex.unicorn [-34, 17, ±12])
  H(
    [
      [-34, 3.8, 13.0, 21.0],
      [-10, 4.6, 12.2, 21.8],
      [14, 3.6, 13.0, 21.0],
      [22, 1.1, 15.0, 18.8],
    ],
    12
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(2.9, 3.5, 4.4, 6), dark, 18, 17, s * 12, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Forward high-speed canards
  addJetWing(ctx, 17.5, [40, 4, 28, 16, 22, 16, 27, 4], paint, 0.95, 0.24, trim, 0.04);

  // Sleek long-chord ogival delta wings + neon stripe
  addJetWing(ctx, 15.4, [32, 7, 2, 22, -22, 41, -32, 37, -26, 7], paint, 1.35, 0.4, trim, 0.04);
  addJetWing(ctx, 16.2, [10, 11, -20, 38, -24, 38, 3, 11], neon, 0.55, 0.14, null, 0.04);

  // Single tall razor-swept central vertical tail fin
  addJetFin(ctx, 0, [-11, 21, -28, 44, -36, 43, -29, 21], paint, 1.25, 0.35, trim, 0, 21);
}

/**
 * GRIFFIN JET:
 * Sleek Stealth Air-Superiority Raptor Jet (F-22 Raptor style).
 * Pure fighter jet geometry: chiseled stealth fuselage, bubble canopy, twin side nacelles,
 * swept trapezoidal stealth wings, aft stabilators, and outward-canted twin tails.
 */
export function buildGriffinJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Chiseled stealth air-superiority fuselage
  H([
    [-37, 8.6, 11.0, 20.5],
    [-12, 11.4, 9.8, 23.2],
    [14, 9.2, 10.4, 22.8],
    [36, 4.8, 12.2, 20.0],
    [57, 0.5, 14.8, 16.4],
  ]);

  // Bubble fighter canopy
  C([
    [-2, 3.8, 22.2, 23.8],
    [13, 4.9, 21.6, 30.4],
    [31, 1.4, 18.8, 20.6],
  ]);

  // Twin side jet nacelles (aligned to ex.griffin [-37, 18, ±12])
  H(
    [
      [-37, 4.4, 13.6, 22.4],
      [-10, 5.2, 12.6, 23.2],
      [16, 4.2, 13.6, 22.2],
      [25, 1.2, 16.0, 19.8],
    ],
    12
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.3, 3.9, 4.6, 6), dark, 21, 18, s * 12, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Swept trapezoidal stealth main wings + neon wing stripe
  addJetWing(ctx, 15.8, [22, 10, -4, 44, -18, 44, -26, 10], paint, 1.4, 0.42, trim, 0.04);
  addJetWing(ctx, 16.6, [10, 12, -8, 41, -13, 41, 4, 12], neon, 0.55, 0.14, null, 0.04);

  // Aft horizontal stabilators
  addJetWing(ctx, 15.0, [-20, 9, -32, 27, -39, 25, -33, 9], paint, 1.2, 0.34, trim, -0.04);

  // Twin outward-canted stealth vertical tails
  addJetFin(ctx, 11.5, [-15, 20, -31, 41, -38, 40, -31, 20], paint, 1.2, 0.35, trim, 0.30, 20);
}

/**
 * SERAPHIM JET:
 * Sleek Tri-Wing Orbital Interceptor Jet.
 * Pure fighter jet geometry: streamlined supersonic fuselage, teardrop canopy,
 * twin nacelles, three clean beveled wing pairs (forward canard wings, swept main wings
 * with neon accent + wingtip winglets, and aft tailplanes), and a swept vertical tail fin.
 */
export function buildSeraphimJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Sleek orbital interceptor fuselage
  H([
    [-37, 7.2, 11.5, 21.5],
    [-12, 10.6, 10.0, 24.0],
    [14, 8.2, 10.8, 23.2],
    [36, 4.2, 12.8, 20.0],
    [60, 0.4, 15.2, 16.6],
  ]);

  // Teardrop glass fighter canopy
  C([
    [-3, 3.6, 23.0, 24.4],
    [12, 4.6, 22.2, 31.0],
    [30, 1.3, 19.2, 20.8],
  ]);

  // Twin side jet engine nacelles (aligned to ex.seraphim [-37, 19, ±12])
  H(
    [
      [-37, 4.0, 14.8, 23.2],
      [-10, 4.8, 13.8, 24.0],
      [15, 3.8, 14.8, 23.0],
      [23, 1.1, 17.0, 20.8],
    ],
    12
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.0, 3.6, 4.6, 6), dark, 19, 19, s * 12, trim);
    intake.rotation.z = Math.PI / 2;
  }

  // Tier 1: Forward swept canard wings
  addJetWing(ctx, 18.6, [39, 5, 22, 23, 14, 23, 22, 5], paint, 1.05, 0.28, trim, 0.06);

  // Tier 2: Main swept orbital wings + neon wing stripe + subtle upturned winglets
  addJetWing(ctx, 16.2, [20, 9, -8, 46, -24, 44, -22, 9], paint, 1.35, 0.42, trim, 0.04);
  addJetWing(ctx, 17.0, [8, 12, -14, 42, -19, 42, 1, 12], neon, 0.55, 0.14, null, 0.04);
  addJetFin(ctx, 44.5, [-9, 17.2, -21, 25.5, -26, 24.5, -21, 17.2], paint, 0.9, 0.22, trim, 0.2, 17.2);

  // Tier 3: Aft horizontal tailplanes (completes the 6-wing silhouette cleanly)
  addJetWing(ctx, 14.8, [-19, 8, -32, 29, -39, 27, -33, 8], paint, 1.15, 0.32, trim, -0.04);

  // Single tall swept central vertical tail fin
  addJetFin(ctx, 0, [-13, 21.5, -31, 44, -38, 43, -31, 21.5], paint, 1.3, 0.36, trim, 0, 21.5);
}

/**
 * DAEMON APEX:
 * Supreme Abyssal Scythe-Wing Twin-V-Tail Stealth Hyper-Jet.
 * Ultra-sleek fighter jet geometry: razor needle fuselage, flush fighter canopy,
 * twin armored engine nacelles with rear exhaust cowls, forward predator canards,
 * cranked scythe-swept main wings with neon energy inlays and wingtip fins,
 * dorsal stealth ridge, aft stabilators, and outward-canted twin V-tails.
 */
export function buildDaemonJet(ctx: JetBuildContext): void {
  const { g, paint, dark, neon, trim, part, H, C } = ctx;

  // Ultra-sleek razor stealth apex fuselage
  H([
    [-40, 8.2, 11.0, 20.6],
    [-14, 11.6, 9.6, 23.4],
    [14, 8.8, 10.2, 22.8],
    [38, 4.4, 12.2, 19.6],
    [64, 0.35, 15.0, 16.4],
  ]);

  // Flush dark-tinted fighter canopy
  C([
    [-5, 3.6, 22.6, 24.0],
    [13, 4.6, 21.8, 30.4],
    [33, 1.3, 18.8, 20.4],
  ]);

  // Twin heavy side jet nacelles (aligned to ex.daemon [-40, 18, ±13])
  H(
    [
      [-40, 4.4, 13.6, 22.4],
      [-10, 5.2, 12.6, 23.2],
      [17, 4.2, 13.6, 22.2],
      [26, 1.2, 16.0, 19.8],
    ],
    13
  );
  for (const s of [-1, 1]) {
    const intake = part(g, new THREE.CylinderGeometry(3.3, 4.0, 4.8, 6), dark, 22, 18, s * 13, trim);
    intake.rotation.z = Math.PI / 2;
    const nozzle = part(g, new THREE.CylinderGeometry(3.6, 3.0, 3.4, 6), dark, -40, 18, s * 13, trim);
    nozzle.rotation.z = Math.PI / 2;
  }

  // Forward swept predator canard foreplanes
  addJetWing(ctx, 18.2, [41, 4.5, 24, 22, 16, 21, 23, 4.5], paint, 1.0, 0.28, trim, 0.05);

  // Signature cranked scythe-swept main wings + glowing neon wing veins + swept wingtip fins
  addJetWing(ctx, 15.8, [26, 9, 4, 26, -10, 48, -26, 45, -24, 9], paint, 1.4, 0.42, trim, 0.04);
  addJetWing(ctx, 16.7, [14, 12, -11, 44, -17, 43, 6, 12], neon, 0.55, 0.14, null, 0.04);
  addJetFin(ctx, 46.5, [-8, 17.3, -21, 24.5, -27, 23.5, -22, 17.3], paint, 0.95, 0.25, trim, 0.26, 17.3);

  // Sleek dorsal stealth ridge behind canopy
  addJetFin(ctx, 0, [-8, 22.8, -32, 27.6, -38, 26.2, -33, 22.8], dark, 1.0, 0.24, trim, 0, 22.8);

  // Aft horizontal stabilators + twin outward-canted Demon V-tails
  addJetWing(ctx, 14.8, [-20, 8.5, -33, 30, -40, 27, -34, 8.5], paint, 1.2, 0.34, trim, -0.05);
  addJetFin(ctx, 11.8, [-14, 20, -34, 44, -41, 42, -32, 20], paint, 1.25, 0.36, trim, 0.34, 20);
}

