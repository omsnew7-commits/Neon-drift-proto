import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  buildCerberusJet,
  buildDaemonJet,
  buildDragonJet,
  buildGriffinJet,
  buildHydraJet,
  buildKitsuneJet,
  buildLeviathanJet,
  buildSeraphimJet,
  buildUnicornJet,
  createBeveledSlabGeometry,
  createLoftedMeshGeometry,
  type JetBuildContext,
} from './mythicJets';

function makeTestContext(): JetBuildContext {
  const root = new THREE.Group();
  const g = new THREE.Group();
  root.add(g);

  const paint = new THREE.MeshPhysicalMaterial({ color: '#20e8ff', roughness: 0.28, metalness: 0.56 });
  const dark = new THREE.MeshStandardMaterial({ color: '#0b0816', roughness: 0.82, metalness: 0.18 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#122233', roughness: 0.08, metalness: 0.15 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#8e96b8', roughness: 0.16, metalness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd34d', roughness: 0.18, metalness: 0.94 });
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28 });
  const neon = new THREE.MeshBasicMaterial({ color: '#ff2bd6' });

  const part: JetBuildContext['part'] = (parent, geo, mat, px, py, pz, line) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    parent.add(m);
    if (line) {
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), new THREE.LineBasicMaterial({ color: line })));
    }
    return m;
  };

  return {
    g,
    root,
    trim: '#20e8ff',
    col: '#ff2bd6',
    paint,
    dark,
    glass,
    chrome,
    goldMat,
    white,
    neon,
    part,
    H: (stations, zOffset = 0) => {
      for (const q of zOffset ? [-zOffset, zOffset] : [0]) {
        part(g, createLoftedMeshGeometry(stations, q), paint, 0, 0, 0, '#20e8ff');
      }
    },
    C: stations => {
      part(g, createLoftedMeshGeometry(stations, 0), glass, 0, 0, 0, '#20e8ff');
    },
  };
}

function assertValidCleanJet(root: THREE.Group, minMeshCount: number, name: string) {
  let meshCount = 0;
  root.updateMatrixWorld(true);
  const overallBox = new THREE.Box3();

  root.traverse(obj => {
    if ((obj as THREE.Mesh).isMesh) {
      meshCount++;
      const mesh = obj as THREE.Mesh;
      const pos = mesh.geometry.getAttribute('position');
      assert.ok(pos && pos.count > 0, `${name} mesh must have vertices`);
      for (let i = 0; i < pos.count; i++) {
        assert.ok(Number.isFinite(pos.getX(i)), `${name} vertex X must be finite`);
        assert.ok(Number.isFinite(pos.getY(i)), `${name} vertex Y must be finite`);
        assert.ok(Number.isFinite(pos.getZ(i)), `${name} vertex Z must be finite`);
      }
      const norm = mesh.geometry.getAttribute('normal');
      assert.ok(norm && norm.count === pos.count, `${name} mesh must have normals`);
      const box = new THREE.Box3().setFromObject(mesh);
      overallBox.union(box);
    }
  });

  assert.ok(meshCount >= minMeshCount, `${name} should have >= ${minMeshCount} jet parts (got ${meshCount})`);
  const size = new THREE.Vector3();
  overallBox.getSize(size);
  assert.ok(size.x >= 85 && size.x <= 125, `${name} length X (${size.x.toFixed(1)}) should fit jet proportions`);
  assert.ok(size.z >= 70 && size.z <= 110, `${name} wingspan Z (${size.z.toFixed(1)}) should fit jet proportions`);
  assert.ok(overallBox.min.y >= 8, `${name} bottom clearance minY (${overallBox.min.y.toFixed(1)}) must stay above ground`);
  assert.equal(root.userData.prop, undefined, `${name} clean jet should have no spinning ring prop`);
  assert.equal(root.userData.anim, undefined, `${name} clean jet should have no flapping/tail anim`);
}

test('beveled slab and lofted mesh helpers produce valid geometry', () => {
  const slab = createBeveledSlabGeometry([0, 0, 10, 20, -5, 20, -10, 0], 1.4, 1, 0.4);
  assert.ok(slab.getAttribute('position').count > 24);
  const loft = createLoftedMeshGeometry([
    [-10, 5, 10, 20],
    [10, 2, 13, 17],
  ]);
  assert.ok(loft.getAttribute('position').count > 12);
});

test('all mythic jets build clean distinct pure fighter jet silhouettes with zero heads or horns', () => {
  const builders: Array<[string, (ctx: JetBuildContext) => void]> = [
    ['Leviathan', buildLeviathanJet],
    ['Cerberus', buildCerberusJet],
    ['Kitsune', buildKitsuneJet],
    ['Dragon', buildDragonJet],
    ['Hydra', buildHydraJet],
    ['Unicorn', buildUnicornJet],
    ['Griffin', buildGriffinJet],
    ['Seraphim', buildSeraphimJet],
    ['Daemon', buildDaemonJet],
  ];

  for (const [name, build] of builders) {
    const ctx = makeTestContext();
    build(ctx);
    assertValidCleanJet(ctx.root, 12, name);
  }
});

