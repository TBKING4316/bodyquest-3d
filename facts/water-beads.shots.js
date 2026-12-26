// WHAT HAPPENS IF YOU SWALLOW A WATER BEAD? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Makele 2026 Pediatr Surg Int (PMID 43077095); Tirado & Hendrickson 2026 Clin Toxicol (PMID 41355788);
// Haugen 2025 Pediatrics (PMID 39870106); Dong 2025 Am J Emerg Med (PMID 39689629);
// Joynes 2024 Am J Emerg Med (PMID 39096713); Pasman 2024 J Pediatr Gastroenterol Nutr (PMID 39045753);
// Bollettini 2025 J Paediatr Child Health (PMID 39644294); Schuh 2025 Children (PMID 40868493);
// Lei 2026 BMC Pediatr (PMID 41526860).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function tube(points, r, mat) {
  const curve = new THREE.CatmullRomCurve3(points, false);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 64, r, 10, false), mat);
}
function darkScene(bg = '#07080F') {
  const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.fog = new THREE.Fog(bg, 4.0, 10.0);
  s.add(new THREE.HemisphereLight('#FFE9C8', '#05060C', 0.34));
  const key = new THREE.DirectionalLight('#FFF2DC', 0.9); key.position.set(1.6, 2.2, 2.6); s.add(key);
  const rim = new THREE.DirectionalLight('#FFB347', 0.55); rim.position.set(-2.2, 0.6, -2.0); s.add(rim);
  return s;
}

// ------------------------------------------------ GEL BEADS (translucent hydrogel spheres) ------------------------------------------------
const BEAD_COLS = ['#4FD9EE', '#FF7A9A', '#FFD43B', '#7BE495', '#B197FC', '#FF9F43'];
const gelMat = (col = '#4FD9EE', opacity = 0.84) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity, emissive: col, emissiveIntensity: 0.22 });
function makeBead(r, col) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), gelMat(col));
  m.scale.setScalar(r);
  return m;
}

// ------------------------------------------------ THE X-RAY BODY (glass torso + organs + gut loops + gel beads) ------------------------------------------------
const BLOCK_P = V3(0.016, -0.036, 0.094);
function buildTorso() {
  const scene = darkScene('#05060D');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const headGlass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.18, emissive: '#0E4052', emissiveIntensity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.05 });
  const brainM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.5, emissive: '#A13A50', emissiveIntensity: 0.10 });
  const stomachM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.4, emissive: '#8A3A50', emissiveIntensity: 0.10 });
  const GUT0 = new THREE.Color('#F2A0A8'), GUTX = new THREE.Color('#FF3048'), CYAN = new THREE.Color('#7DE8FF');
  const gutM = new THREE.MeshPhysicalMaterial({ color: '#F2A0A8', roughness: 0.4, clearcoat: 0.6, emissive: '#7A2038', emissiveIntensity: 0.16, transparent: true, opacity: 0.95 });
  const duoM = new THREE.MeshPhysicalMaterial({ color: '#F2B0A8', roughness: 0.4, clearcoat: 0.6, emissive: '#7A2038', emissiveIntensity: 0.16, transparent: true, opacity: 0.95 });

  const group = new THREE.Group(); scene.add(group);

  // glass torso + neck + head
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.66, 16, 40), glass); shell.position.y = 0.14; shell.scale.set(1.15, 1.0, 0.70); group.add(shell);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.18, 20, 1, true), headGlass); neck.position.set(0, 0.85, 0); group.add(neck);
  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.20, 32, 26), headGlass); headShell.position.set(0, 1.06, 0); headShell.scale.set(0.95, 1.08, 0.92); group.add(headShell);

  // spine, vertebrae, ribs, clavicle
  const spineM = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.80, 8, 18), bone); spineM.position.set(0, 0.16, -0.17); group.add(spineM);
  for (let i = 0; i < 9; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), bone); v.position.set(0, 0.53 - i * 0.092, -0.17); group.add(v); }
  for (let i = 0; i < 5; i++) {
    const y = 0.44 - i * 0.105, r = 0.185 + i * 0.016;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0068, 8, 44), bone);
    rib.position.set(0, y, -0.06); rib.rotation.set(Math.PI / 2 + 0.06, 0, 0); rib.scale.set(1.0, 0.62, 1.0); group.add(rib);
  }
  const clav = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.28, 6, 10), bone); clav.rotation.z = Math.PI / 2; clav.position.set(0, 0.62, 0.05); group.add(clav);

  // brain in the glass head
  const brainG = new THREE.Group(); brainG.position.set(0, 1.06, 0); group.add(brainG);
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 22), brainM); brain.scale.set(0.95, 1.02, 0.85); brain.position.set(0, 0.015, 0); brainG.add(brain);

  // stomach
  const stomachG = new THREE.Group(); stomachG.position.set(0.085, 0.115, 0.03); group.add(stomachG);
  const st1 = new THREE.Mesh(new THREE.SphereGeometry(0.058, 22, 16), stomachM); st1.scale.set(1.05, 1.15, 0.75); st1.rotation.z = -0.3; stomachG.add(st1);

  // duodenum C-loop from pylorus to jejunum
  const duo = tube([V3(0.040, 0.078, 0.058), V3(0.004, 0.090, 0.078), V3(-0.046, 0.066, 0.084), V3(-0.062, 0.030, 0.084), V3(-0.036, -0.004, 0.080), V3(0.004, 0.002, 0.074), V3(0.034, 0.030, 0.070)], 0.016, duoM); group.add(duo);

  // large intestine frame
  const colon = tube([
    V3(-0.155, -0.150, 0.030), V3(-0.152, -0.050, 0.045), V3(-0.142, 0.060, 0.050), V3(-0.120, 0.140, 0.045),
    V3(-0.060, 0.180, 0.040), V3(0.020, 0.188, 0.040), V3(0.085, 0.170, 0.040), V3(0.128, 0.100, 0.045), V3(0.142, 0.000, 0.050),
    V3(0.136, -0.100, 0.045), V3(0.090, -0.170, 0.040), V3(0.030, -0.188, 0.040), V3(-0.020, -0.162, 0.040),
  ], 0.021, gutM); group.add(colon);
  // small intestine loops (3 wavy rows)
  for (let r = 0; r < 3; r++) {
    const pts = [], y0 = 0.072 - r * 0.054;
    for (let k = 0; k <= 12; k++) {
      const x = -0.092 + k * 0.0155;
      pts.push(V3(x, y0 + 0.020 * Math.sin(k * 1.62 + r * 2.1), 0.060 + 0.018 * Math.cos(k * 1.30 + r * 1.7)));
    }
    group.add(tube(pts, 0.0125, gutM));
  }

  // the gel bead (radius is set by the API) + its glow
  const bead = makeBead(0.01, '#4FD9EE'); bead.visible = false; group.add(bead);
  const beadLight = new THREE.PointLight('#5FE0FF', 0, 1.2, 2.0); scene.add(beadLight);
  const ringM = new THREE.MeshBasicMaterial({ color: '#7DE8FF', transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 10, 48), ringM); ring.visible = false; group.add(ring);

  // cluster of beads in the lowest small-bowel loop
  const cluster = new THREE.Group(); group.add(cluster);
  const cpos = [[-0.036, -0.030, 0.080], [-0.008, -0.026, 0.086], [0.020, -0.040, 0.082], [0.048, -0.028, 0.080], [0.004, -0.052, 0.078], [-0.022, -0.050, 0.078], [0.036, -0.052, 0.078]];
  cpos.forEach((p, i) => { const b = makeBead(0.020, BEAD_COLS[i % BEAD_COLS.length]); b.position.set(p[0], p[1], p[2]); cluster.add(b); });

  // blockage marker ring + light
  const blockM = new THREE.MeshBasicMaterial({ color: '#FF4D5A', transparent: true, opacity: 0, depthWrite: false });
  const blockRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.006, 10, 44), blockM); blockRing.position.copy(BLOCK_P); group.add(blockRing);
  const blockRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.004, 10, 44), new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0, depthWrite: false })); blockRing2.position.copy(BLOCK_P); group.add(blockRing2);
  const blockLight = new THREE.PointLight('#FF4D5A', 0, 1.0, 2.0); blockLight.position.set(BLOCK_P.x, BLOCK_P.y, BLOCK_P.z + 0.12); scene.add(blockLight);

  const api = {
    scene, group, BLOCK: BLOCK_P,
    setBead(k, r, p, col) {
      k = clamp(k, 0, 1);
      bead.visible = k > 0.02;
      if (p) bead.position.set(p[0], p[1], p[2]);
      if (col) { bead.material.color.set(col); bead.material.emissive.set(col); }
      bead.scale.setScalar(Math.max(0.001, r)); bead.material.opacity = 0.84 * k; bead.material.emissiveIntensity = 0.16 + 0.20 * k;
      beadLight.position.set(bead.position.x, bead.position.y, bead.position.z + 0.14); beadLight.intensity = 0.55 * k;
      ring.position.copy(bead.position);
    },
    setSoak(k, lt = 0) {
      k = clamp(k, 0, 1); ring.visible = k > 0.02;
      const ph = (lt * 0.9) % 1; ring.scale.setScalar(Math.max(0.01, bead.scale.x) * (1.1 + 0.9 * ph)); ringM.opacity = 0.55 * k * (1 - ph);
    },
    setStomach(k, lt = 0) {
      k = clamp(k, 0, 1); stomachG.scale.setScalar(1 + 0.17 * k * (1 + 0.02 * Math.sin(lt * 5))); stomachM.emissiveIntensity = 0.10 + 0.45 * k;
      stomachM.color.set('#E89AAC').lerp(new THREE.Color('#FF7A8A'), 0.45 * k);
    },
    setDuo(k) { k = clamp(k, 0, 1); duoM.emissiveIntensity = 0.16 + 0.7 * k; duoM.color.set('#F2B0A8').lerp(CYAN, 0.35 * k); },
    setGut(k) { k = clamp(k, 0, 1); gutM.color.copy(GUT0).lerp(GUTX, k); gutM.emissiveIntensity = 0.16 + 0.55 * k; },
    setCluster(k, grow = 0) {
      k = clamp(k, 0, 1); cluster.visible = k > 0.02;
      cluster.children.forEach((b, i) => {
        const s = (0.86 + 0.22 * Math.sin(i * 2.3 + 1)) * (1 + grow * (0.50 + 0.22 * (i % 3)));
        b.scale.setScalar(0.020 * s * k); b.material.emissiveIntensity = 0.22 + 0.35 * grow;
      });
    },
    setBlock(k, lt = 0) {
      k = clamp(k, 0, 1);
      blockRing.visible = blockRing2.visible = k > 0.02;
      blockRing.scale.setScalar(0.72 + 0.36 * k + 0.06 * Math.sin(lt * 7)); blockM.opacity = (0.45 + 0.25 * Math.sin(lt * 8)) * k;
      blockRing2.scale.setScalar(0.9 + 0.62 * k + 0.07 * Math.sin(lt * 6 + 1)); blockRing2.material.opacity = 0.32 * k;
      blockLight.intensity = 0.9 * k * (0.85 + 0.15 * Math.sin(lt * 8));
    },
    setBrain(k, lt = 0) {
      k = clamp(k, 0, 1);
      brainM.color.set('#E89AAC').lerp(new THREE.Color('#FF3B4B'), 0.75 * k);
      brainM.emissive.set('#A13A50').lerp(new THREE.Color('#FF2030'), 0.85 * k);
      brainM.emissiveIntensity = 0.10 + 0.85 * k;
      brainG.scale.setScalar(1 + 0.05 * k * (0.6 + 0.4 * Math.sin(lt * 6)));
    },
    reset() {
      bead.material.color.set('#4FD9EE'); bead.material.emissive.set('#4FD9EE');
      api.setBead(0, 0.012, [0.078, 0.112, 0.090]); api.setSoak(0, 0);
      api.setStomach(0, 0); api.setDuo(0); api.setGut(0); api.setCluster(0, 0); api.setBlock(0, 0); api.setBrain(0, 0);
    },
  };
  api.reset();
  return api;
}

// ------------------------------------------------ INSIDE THE GUT LUMEN (macro: a bead swells until it plugs the tube) ------------------------------------------------
function buildLumen() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A0710'); scene.fog = new THREE.FogExp2('#2A0710', 0.11);
  scene.add(new THREE.HemisphereLight('#FFC0C0', '#2A0308', 0.5));
  const key = new THREE.DirectionalLight('#FFE6D8', 1.15); key.position.set(1.2, 2.2, 3.0); scene.add(key);
  const rim = new THREE.DirectionalLight('#4FD1E8', 0.6); rim.position.set(-2.4, -1.0, 1.2); scene.add(rim);

  const geo = new THREE.CylinderGeometry(0.30, 0.30, 6.0, 72, 160, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x);
    const n = 1 + 0.035 * Math.sin(y * 4.2 + a * 4) + 0.015 * Math.sin(y * 11 + a * 9 + 1.3);
    pos.setXYZ(i, x * n, y, z * n);
  }
  geo.computeVertexNormals();
  const wallM = new THREE.MeshPhysicalMaterial({ color: '#C24A62', roughness: 0.30, clearcoat: 1, clearcoatRoughness: 0.22, emissive: '#5E162C', emissiveIntensity: 0.34, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  const wall = new THREE.Mesh(geo, wallM); wall.rotation.z = Math.PI / 2; scene.add(wall);
  const ribM = new THREE.MeshBasicMaterial({ color: '#FF7A8A', transparent: true, opacity: 0.10, depthWrite: false });
  for (let i = -7; i <= 7; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.012, 8, 48), ribM); t.position.x = i * 0.40; t.rotation.y = Math.PI / 2; scene.add(t); }

  const bead = makeBead(0.08, '#4FD9EE'); scene.add(bead);
  const beadLight = new THREE.PointLight('#5FE0FF', 1.1, 2.2, 2.0); beadLight.position.set(0, 0, 0.45); scene.add(beadLight);
  const wrM = new THREE.MeshBasicMaterial({ color: '#FF4D5A', transparent: true, opacity: 0, depthWrite: false });
  const wr = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.014, 10, 64), wrM); wr.rotation.y = Math.PI / 2; scene.add(wr);
  const wr2M = new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0, depthWrite: false });
  const wr2 = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.008, 10, 64), wr2M); wr2.rotation.y = Math.PI / 2; scene.add(wr2);

  const N = 46;
  const dropM = new THREE.MeshStandardMaterial({ color: '#FFE2B8', roughness: 0.4, emissive: '#C88A4A', emissiveIntensity: 0.35 });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 12, 10), dropM, N); scene.add(drops);
  const seeds = []; const rr = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < N; i++) seeds.push([rr(i * 3 + 1) * 5.0, 0.32 + rr(i * 3 + 2) * 1.2, rr(i * 3 + 3) * Math.PI * 2, 0.45 + rr(i * 5 + 4) * 0.4]);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const st = { r: 0.08, block: 0 };

  const api = {
    scene, st,
    set(r, block) { st.r = r; st.block = clamp(block, 0, 1); },
    apply(lt = 0) {
      const r = st.r, bk = st.block;
      bead.scale.setScalar(r);
      beadLight.intensity = 0.75 + 0.35 * bk;
      wr.visible = wr2.visible = bk > 0.02;
      wrM.opacity = 0.8 * bk * (0.7 + 0.3 * Math.sin(lt * 9)); wr2M.opacity = 0.5 * bk * (0.6 + 0.4 * Math.sin(lt * 6 + 1));
      wr.scale.setScalar(0.96 + 0.08 * Math.sin(lt * 7)); wr2.scale.setScalar(1.02 + 0.14 * Math.sin(lt * 5 + 1));
      const stopX = -r - 0.05;
      for (let i = 0; i < N; i++) {
        const [x0, a0, ph, s0] = seeds[i];
        let x = -3.0 + ((x0 + lt * (1.5 - 0.9 * bk)) % 6.0);
        if (bk > 0.55 && x > stopX) x = stopX - 0.03 * (i % 8) - 0.012 * (i % 3);
        const rad = 0.20 + 0.03 * Math.sin(lt * 2 + i);
        v.set(x, Math.cos(a0 + lt * 0.2) * rad * 0.88, Math.sin(a0 + lt * 0.2) * rad * 0.72);
        const inside = Math.abs(x) < r + 0.015 ? 0 : 1;
        sc.setScalar(s0 * inside);
        m4.compose(v, q, sc); drops.setMatrixAt(i, m4);
      }
      drops.instanceMatrix.needsUpdate = true;
      wallM.emissiveIntensity = 0.30 + 0.22 * bk;
      wallM.color.set('#C24A62').lerp(new THREE.Color('#FF3B52'), 0.45 * bk);
    },
  };
  api.apply(0);
  return api;
}

// ------------------------------------------------ LAB BENCH: two beakers of simulant (stomach pH 2.0 vs duodenum pH 6.0) ------------------------------------------------
function buildBeakers() {
  const scene = darkScene('#070B12');
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.10, 1.4), new THREE.MeshStandardMaterial({ color: '#1B2530', roughness: 0.35, metalness: 0.2 })); bench.position.set(0, -0.05, 0); scene.add(bench);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#DFF6FF', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide, depthWrite: false, emissive: '#2A4A5A', emissiveIntensity: 0.12 });
  const mk = (x, liqCol, beadCol) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g);
    const R = 0.24;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.05, 48, 1, true), glassM); wall.position.y = 0.525; g.add(wall);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.035, 48), glassM.clone()); base.material.opacity = 0.36; base.position.y = 0.018; g.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.013, 10, 56), new THREE.MeshPhysicalMaterial({ color: '#DFF6FF', roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 1.05; g.add(rim);
    const liqM = new THREE.MeshPhysicalMaterial({ color: liqCol, roughness: 0.15, transparent: true, opacity: 0.34, emissive: liqCol, emissiveIntensity: 0.16, depthWrite: false });
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.012, R - 0.012, 0.80, 48), liqM); liq.position.y = 0.455; g.add(liq);
    const top = new THREE.Mesh(new THREE.CircleGeometry(R - 0.012, 48), new THREE.MeshBasicMaterial({ color: liqCol, transparent: true, opacity: 0.32, side: THREE.DoubleSide })); top.rotation.x = -Math.PI / 2; top.position.y = 0.856; g.add(top);
    const bubM = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.38 });
    const bubs = [];
    for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.008 + (i % 3) * 0.004, 10, 8), bubM); g.add(b); bubs.push(b); }
    const bead = makeBead(0.07, beadCol); bead.position.set(0, 0.21, 0); g.add(bead);
    const glow = new THREE.PointLight(beadCol, 0.7, 1.4, 2.0); glow.position.set(x, 0.40, 0.35); scene.add(glow);
    return { g, bead, bubs, glow, x };
  };
  const A = mk(-0.36, '#E8A33A', '#FFC24D');
  const B = mk(0.36, '#35C9B8', '#4FD9EE');
  const api = {
    scene, A, B,
    apply(lt, rA, rB) {
      A.bead.scale.setScalar(rA); B.bead.scale.setScalar(rB);
      A.glow.intensity = 0.55 + 0.2 * Math.sin(lt * 5); B.glow.intensity = 0.75 + 0.25 * Math.sin(lt * 6 + 1);
      [A, B].forEach((k, j) => {
        k.bubs.forEach((b, i) => {
          const ph = ((i * 0.37 + lt * 0.22) % 1);
          b.position.set(Math.cos(i * 1.9 + lt * 0.4 + j) * (0.05 + (i % 4) * 0.035), 0.10 + ph * 0.70, Math.sin(i * 1.9 + lt * 0.4 + j) * (0.05 + (i % 4) * 0.035));
        });
      });
    },
  };
  return api;
}

// ------------------------------------------------ IMAGING PANELS: plain X-ray (misses a radiolucent bead) vs ultrasound/CT (bright bead) ------------------------------------------------
function xrayTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#05070C'; g.fillRect(0, 0, 512, 640);
  const gr = g.createRadialGradient(256, 320, 40, 256, 320, 330); gr.addColorStop(0, 'rgba(140,160,180,0.20)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  g.fillStyle = 'rgba(225,235,245,0.85)'; for (let i = 0; i < 11; i++) { g.beginPath(); g.roundRect(234, 84 + i * 44, 44, 34, 8); g.fill(); }
  g.strokeStyle = 'rgba(220,235,245,0.75)'; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const y = 120 + i * 40, w = 150 - i * 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 26, y); g.quadraticCurveTo(256 + s * (w + 30), y + 4, 256 + s * (w - 20), y + 54); g.stroke(); } }
  g.beginPath(); g.ellipse(160, 548, 70, 46, 0.15, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(352, 548, 70, 46, -0.15, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(90,110,120,0.20)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(170 + (i * 53) % 190, 300 + (i * 41) % 170, 34, 20, i, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = 'rgba(220,235,245,0.65)'; g.font = '700 22px Inter'; g.fillText('X-RAY', 24, 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function usTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#06090C'; g.fillRect(0, 0, 512, 640);
  g.save(); g.beginPath(); g.moveTo(256, 12); g.arc(256, 12, 640, Math.PI * 0.34, Math.PI * 0.66); g.closePath(); g.clip();
  const img = g.createImageData(512, 640);
  for (let i = 0; i < img.data.length; i += 4) { const v = 16 + Math.random() * 34; img.data[i] = v * 0.90; img.data[i + 1] = v; img.data[i + 2] = v * 0.95; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(200,210,215,0.25)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(256, 520, 120 + i * 46, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(234, 330, 66, 170);
  const bg = g.createRadialGradient(264, 296, 4, 264, 296, 46); bg.addColorStop(0, 'rgba(255,255,255,1)'); bg.addColorStop(0.7, 'rgba(240,248,255,0.95)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = bg; g.beginPath(); g.arc(264, 296, 48, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(160,230,240,0.9)'; g.lineWidth = 5; g.beginPath(); g.arc(264, 296, 56, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#9FE8F0'; g.font = '700 24px Inter'; g.fillText('ULTRASOUND', 24, 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function buildImaging() {
  const scene = darkScene('#06080E');
  const mkPanel = (x, tex, ry, frameCol) => {
    const g = new THREE.Group(); g.position.set(x, 0.95, 0); g.rotation.y = ry; scene.add(g);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.80, 1.00, 0.05), new THREE.MeshStandardMaterial({ color: '#101720', roughness: 0.5, metalness: 0.3 })); g.add(back);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.90), new THREE.MeshBasicMaterial({ map: tex })); face.position.z = 0.031; g.add(face);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.08), new THREE.MeshStandardMaterial({ color: frameCol, emissive: frameCol, emissiveIntensity: 0.9, roughness: 0.3 })); bar.position.set(0, -0.515, 0.02); g.add(bar);
    return g;
  };
  const left = mkPanel(-0.62, xrayTex(), 0.30, '#7DE8FF');
  const right = mkPanel(0.62, usTex(), -0.30, '#FFD43B');
  return { scene, left, right };
}

// ------------------------------------------------ BAR CHART: U.S. emergency visits 2021 (55) -> 2022 (127), +131% ------------------------------------------------
function buildChart() {
  const scene = darkScene('#060810');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: '#0B1220', roughness: 0.6, metalness: 0.2 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const grid = new THREE.GridHelper(8, 24, '#1F6F88', '#123A4A'); grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.y = 0.002; scene.add(grid);
  const mkBar = (x, col) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g);
    const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, metalness: 0.1, clearcoat: 0.8, emissive: col, emissiveIntensity: 0.35, transparent: true, opacity: 0.94 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 0.42), m); g.add(bar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.44), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.85 })); g.add(cap);
    const glow = new THREE.PointLight(col, 0.9, 2.4, 2.0); glow.position.set(x, 0.6, 0.5); scene.add(glow);
    return { g, bar, cap, m, glow };
  };
  const A = mkBar(-0.46, '#4FD1E9'), B = mkBar(0.48, '#FF4D5A');
  const api = {
    scene, A, B,
    set(hA, hB, lt = 0) {
      A.bar.scale.y = Math.max(0.001, hA); A.bar.position.y = hA / 2; A.cap.position.y = hA + 0.001; A.glow.position.set(-0.46, hA + 0.25, 0.5);
      B.bar.scale.y = Math.max(0.001, hB); B.bar.position.y = hB / 2; B.cap.position.y = hB + 0.001; B.glow.position.set(0.48, hB + 0.25, 0.5);
      A.m.emissiveIntensity = 0.30 + 0.10 * Math.sin(lt * 5); B.m.emissiveIntensity = 0.42 + 0.16 * Math.sin(lt * 7);
    },
  };
  return api;
}

// 2D helpers
function fpill(text, x, y, a, col = '#FFD43B', bg = 'rgba(14,10,8,0.88)', size = 52) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); pill(text, x, y, 1, col, bg, size); ctx.restore();
}
function card(a, x, y, w, h, bg = 'rgba(14,9,10,0.985)') {
  if (a <= 0) return false;
  ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill();
  return true;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.011, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.26, bloomThreshold: 0.72, vignette: 0.5 };
  const MLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.15, bloomThreshold: 0.86 };

  // ---- live world: kitchen, hero, play island with a glass bowl of hydrated water beads ----
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#2E7D8C', pants: '#2B3550' });
  K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  const woodM = new THREE.MeshStandardMaterial({ color: '#8E6A4A', roughness: 0.52 }), cabM = new THREE.MeshStandardMaterial({ color: '#6B7F9E', roughness: 0.55 });
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.06, 0.56), woodM); islandTop.position.set(0.10, 1.00, 0.42); islandTop.castShadow = islandTop.receiveShadow = true; K.scene.add(islandTop);
  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.94, 0.46), cabM); islandBase.position.set(0.10, 0.47, 0.42); islandBase.castShadow = islandBase.receiveShadow = true; K.scene.add(islandBase);

  const bowl = new THREE.Group(); bowl.position.set(0.06, 1.03, 0.46); K.scene.add(bowl);
  const glassB = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.24, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const bowlMesh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 36, 20, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), glassB); bowlMesh.position.y = 0.17; bowl.add(bowlMesh);
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.007, 10, 48), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 })); bowlRim.rotation.x = Math.PI / 2; bowlRim.position.y = 0.17; bowl.add(bowlRim);
  const beadMats = BEAD_COLS.map((c) => gelMat(c, 0.88));
  const beadsG = new THREE.Group(); bowl.add(beadsG);
  for (let i = 0; i < 26; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.019, 20, 16), beadMats[i % beadMats.length]);
    const r = 0.025 + 0.100 * Math.sqrt(((i * 37) % 26) / 26), a = i * 2.399963;
    b.position.set(Math.cos(a) * r, 0.036 + 0.020 * ((i * 7) % 5), Math.sin(a) * r);
    b.castShadow = true; beadsG.add(b);
  }
  const spill = new THREE.Group(); K.scene.add(spill);
  const spillPos = [[-0.11, 1.035, 0.34], [0.22, 1.035, 0.40], [0.27, 1.035, 0.33], [-0.03, 1.035, 0.26], [0.16, 1.035, 0.27], [-0.02, 1.035, 0.30], [0.31, 1.035, 0.43]];
  spillPos.forEach((p, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.019, 20, 16), beadMats[(i * 2 + 1) % beadMats.length]); b.position.set(p[0], p[1], p[2]); b.castShadow = true; spill.add(b); });

  const HX = -0.16, HZ = -0.45, FACE = V3(HX, 1.66, HZ + 0.11);
  const resetLive = () => {
    hero.group.visible = true; hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(HX, 0, HZ); hero.group.rotation.set(0, 0, 0);
    bowl.visible = true; bowl.position.set(0.06, 1.03, 0.46); bowl.rotation.set(0, 0, 0); beadsG.rotation.y = 0;
    spill.visible = true;
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ---- virtual worlds ----
  const BODY = buildTorso();
  const LUM = buildLumen();
  const BK = buildBeakers();
  const IMG = buildImaging();
  const CH = buildChart();

  // 1 - HOOK: x-ray torso; a dry bead drops into the stomach, swells, slips past the stomach and blocks the gut
  { const st = cut(0), tBead = Wd('bead', 0) - st, tSwallow = Wd('swallowed', 0) - st, tSwell = Wd('swell', 0) - st, tGut = Wd('gut', 0) - st, tBlock = Wd('block', 0) - st, tComp = Wd('completely', 0) - st;
    add({ id: 'S01', at: st, note: 'HOOK x-ray torso: dry bead drops down the oesophagus into the stomach, swells, slips into the duodenum and blocks the gut (red ring + gut glow); pills SWALLOWED / BLOCKS THE GUT', draw(lt, d, t, blit) {
      BODY.reset();
      const fall = eio(seg(lt, 0.05, tSwallow + 0.05));
      const A = V3(0.0, 0.60, 0.05), B = V3(0.0, 0.20, 0.06), C = V3(0.078, 0.112, 0.090);
      const u = 1 - fall;
      const px = u * u * A.x + 2 * u * fall * B.x + fall * fall * C.x, py = u * u * A.y + 2 * u * fall * B.y + fall * fall * C.y, pz = u * u * A.z + 2 * u * fall * B.z + fall * fall * C.z;
      const grow = eio(seg(lt, tSwell, tGut + 0.15));
      const go = eio(seg(lt, tGut, tGut + 0.30));
      const block = eio(seg(lt, tBlock - 0.05, tBlock + 0.26));
      const bx = lerp(px, BODY.BLOCK.x, go), by = lerp(py, BODY.BLOCK.y, go), bz = lerp(pz, BODY.BLOCK.z, go);
      const r = lerp(0.014, 0.048, grow) + 0.032 * block;
      BODY.setBead(1, r, [bx, by, bz]);
      BODY.setStomach(grow * (1 - 0.6 * go), lt);
      BODY.setDuo(0.25 + 0.75 * go);
      BODY.setGut(0.15 * grow + 0.55 * block);
      BODY.setBlock(block, lt);
      const shake = block * 0.006 * Math.sin(lt * 38);
      cam.position.copy(lerpV(V3(0.44 + shake, 0.40, 1.86), V3(0.12 + shake, 0.22, 1.40), eio(lt / d))); cam.lookAt(0.0, 0.06, 0.03);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.94, focus: cam.position.distanceTo(V3(0.01, 0.05, 0.09)) }); blit();
      const pt = screen(V3(0.04, 0.30, 0.07), cam);
      label('WATER BEAD', 300, 520, pt[0], pt[1], eob(seg(lt, tBead - 0.02, tBead + 0.22)) * (1 - eio(seg(lt, tGut - 0.2, tGut))));
      fpill('SWALLOWED', 540, 1180, eob(seg(lt, tSwallow - 0.08, tSwallow + 0.16)) * (1 - eio(seg(lt, tBlock - 0.25, tBlock - 0.05))), '#FFD43B', 'rgba(14,10,8,0.9)', 52);
      fpill('BLOCKS THE GUT', 540, 1230, eob(seg(lt, tBlock - 0.04, tBlock + 0.18)), '#FF8A8A', 'rgba(26,8,10,0.92)', 54);
      warning(898, 330, 0.40 * eob(seg(lt, tBlock - 0.05, tBlock + 0.16)));
    } });
    cue(st, 'whoosh'); cue(st + tSwallow, 'gulp', { gain: 0.5 }); cue(st + tSwell, 'bubbles', { dur: 0.7, gain: 0.25 }); cue(st + tBlock, 'slam', { gain: 0.3 }); cue(st + tBlock, 'alarm', { dur: 1.0, gain: 0.3 }); }

  // 2 - THE CULPRIT: live macro on the play island: a glass bowl of colourful hydrated water beads
  { const st = cut(1), tSuper = Wd('superabsorbent', 1) - st, tPoly = Wd('polymer', 1) - st, tBalls = Wd('balls', 1) - st, tSensory = Wd('sensory', 1) - st, tToys = Wd('toys', 1) - st;
    add({ id: 'S02', at: st, note: 'live macro on the play island: glass bowl full of colourful hydrated water beads + spilled beads; pills SUPERABSORBENT POLYMER BALLS then SOLD AS SENSORY TOYS', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false;
      beadsG.rotation.y = Math.sin(lt * 0.7) * 0.08;
      spill.children.forEach((b, i) => { b.position.y = 1.035 + 0.002 * Math.sin(lt * 2 + i * 1.7); });
      cam.position.copy(lerpV(V3(0.36, 1.37, 1.36), V3(0.20, 1.27, 1.10), eio(lt / d))); cam.lookAt(0.06, 1.105, 0.46);
      liveRender(cam.position.distanceTo(V3(0.06, 1.10, 0.46)), { aperture: 0.0034, bloom: 0.16, bloomThreshold: 0.80 }); blit();
      fpill('SUPERABSORBENT POLYMER BALLS', 540, 200, eob(seg(lt, tSuper - 0.05, tSuper + 0.18)), '#FFD43B', 'rgba(14,10,8,0.88)', 42);
      fpill('SOLD AS SENSORY TOYS', 540, 1160, eob(seg(lt, tSensory - 0.05, tSensory + 0.18)), '#FF8A8A', 'rgba(24,8,10,0.88)', 48);
    } });
    cue(st, 'whoosh'); cue(st + tSuper, 'pop', { gain: 0.4 }); cue(st + tBalls, 'bubbles', { dur: 0.5, gain: 0.2 }); cue(st + tSensory, 'pop', { gain: 0.35 }); }

  // 3 - DRY AND TINY: x-ray torso; a tiny dry bead (smaller than a pea) drops into the stomach, unnoticed
  { const st = cut(2), tDry = Wd('dry', 2) - st, tSmall = Wd('smaller', 2) - st, tPea = Wd('pea', 2) - st, tToddler = Wd('toddler', 2) - st, tSwallow = Wd('swallows', 2) - st, tUnnot = Wd('unnoticed', 2) - st;
    add({ id: 'S03', at: st, note: 'x-ray torso: a tiny dry bead (smaller than a pea) drops down the oesophagus into the stomach on "swallows" and sits there on "unnoticed"; pill DRY: SMALLER THAN A PEA; labels WATER BEAD and EASY TO MISS', draw(lt, d, t, blit) {
      BODY.reset();
      const k = eio(seg(lt, 0.22, tSwallow + 0.32));
      const A = V3(0.0, 0.60, 0.05), B = V3(0.0, 0.20, 0.06), C = V3(0.078, 0.112, 0.090);
      const u = 1 - k;
      const px = u * u * A.x + 2 * u * k * B.x + k * k * C.x, py = u * u * A.y + 2 * u * k * B.y + k * k * C.y, pz = u * u * A.z + 2 * u * k * B.z + k * k * C.z;
      const landed = eio(seg(lt, tSwallow + 0.32, tSwallow + 0.6));
      BODY.setBead(1, 0.016, [px, py, pz], '#FFD43B');
      BODY.setStomach(0.15 + 0.20 * landed, lt);
      BODY.setDuo(0); BODY.setGut(0.05);
      cam.position.copy(lerpV(V3(0.42, 0.36, 1.76), V3(0.16, 0.24, 1.44), eio(lt / d))); cam.lookAt(0.01, 0.07, 0.04);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.93, focus: cam.position.distanceTo(V3(0.03, 0.10, 0.09)) }); blit();
      fpill('DRY: SMALLER THAN A PEA', 540, 205, eob(seg(lt, tSmall - 0.06, tSmall + 0.18)) * (1 - eio(seg(lt, tUnnot - 0.35, tUnnot - 0.15))), '#FFD43B', 'rgba(14,10,8,0.9)', 46);
      const bs = screen(V3(0.078, 0.112, 0.10), cam);
      label('WATER BEAD', 800, 600, bs[0], bs[1], eob(seg(lt, tUnnot - 0.05, tUnnot + 0.18)));
      fpill('EASY TO MISS', 540, 1265, eob(seg(lt, tUnnot - 0.04, tUnnot + 0.16)), '#FF8A8A', 'rgba(24,8,10,0.9)', 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.22, 'pop', { gain: 0.3 }); cue(st + tSwallow + 0.25, 'gulp', { gain: 0.45 }); cue(st + tSwallow + 0.55, 'plop', { gain: 0.4 }); cue(st + tUnnot, 'tock', { gain: 0.3 }); }

  // 4 - SOAKS AND SWELLS: x-ray torso close-up: the bead drinks fluid and swells to over 100x its volume inside the stomach
  { const st = cut(3), tSoak = Wd('soaks', 3) - st, tFluid = Wd('fluid', 3) - st, tSwell = Wd('swells', 3) - st, tHund = Wd('hundred', 3) - st, tTimes = Wd('times', 3) - st, tVol = Wd('volume', 3) - st;
    add({ id: 'S04', at: st, note: 'x-ray torso close-up: the gold bead in the stomach soaks (pulsing ring) and swells from tiny to filling the stomach; counter x1 -> x100 then OVER x100 ITS VOLUME; label STOMACH', draw(lt, d, t, blit) {
      BODY.reset();
      const grow = eio(seg(lt, tSoak, tTimes + 0.15));
      const r = lerp(0.016, 0.062, grow);
      BODY.setBead(1, r, [0.078, 0.112 + 0.008 * grow, 0.094], '#FFD43B');
      BODY.setStomach(0.25 + 0.65 * grow, lt); BODY.setDuo(0); BODY.setGut(0.06 + 0.08 * grow);
      BODY.setSoak(0.9 * eob(seg(lt, tSoak - 0.05, tSoak + 0.18)), lt);
      cam.position.copy(lerpV(V3(0.32, 0.27, 1.34), V3(0.14, 0.17, 1.00), eio(lt / d))); cam.lookAt(0.06, 0.105, 0.06);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.078, 0.11, 0.09)) }); blit();
      const n = Math.max(1, Math.round(1 + 99 * eio(seg(lt, tSoak, tTimes + 0.15))));
      if (lt < tHund) fpill('\u00d7' + n + ' VOLUME', 540, 215, eob(seg(lt, tSoak - 0.05, tSoak + 0.15)), '#FFD43B', 'rgba(14,10,8,0.9)', 64);
      else fpill('OVER \u00d7100 ITS VOLUME', 540, 215, eob(seg(lt, tHund - 0.04, tHund + 0.16)), '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      const bs = screen(V3(0.078, 0.112, 0.10), cam);
      label('STOMACH', 250, 560, bs[0], bs[1] - 30, eob(seg(lt, 0.25, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + tSoak, 'bubbles', { dur: 1.3, gain: 0.3 }); cue(st + tHund, 'pop', { gain: 0.45 }); cue(st + tVol, 'sparkle', { gain: 0.35 }); }

  // 5 - 2026 LAB TEST: two beakers of simulant; the duodenal bead (pH 6.0) outgrows the gastric one (pH 2.0): 14.6 mm vs 33.2 mm at 6 h
  { const st = cut(4), t2026 = Wd('2026', 4) - st, tLab = Wd('lab', 4) - st, tBeads = Wd('beads', 4) - st, tSwelled = Wd('swelled', 4) - st, tPast = Wd('past', 4) - st, tStom = Wd('stomach', 4) - st, t33 = Wd('33', 4) - st, tMm = Wd('millimeters', 4) - st, tSix = Wd('six', 4) - st, tHours = Wd('hours', 4) - st;
    add({ id: 'S05', at: st, note: 'lab bench: two glass beakers - STOMACH pH 2.0 (amber) and DUODENUM pH 6.0 (teal); beads swell for 6 h: gastric 14.6 mm vs duodenal 33.2 mm; pills 2026 LAB TEST, 6 HOURS; source CLIN TOXICOL 2026 PMID 41355788', draw(lt, d, t, blit) {
      const gA = eio(seg(lt, tBeads - 0.15, tHours + 0.05));
      const gB = eio(seg(lt, tBeads - 0.30, tSix + 0.15));
      const rA = lerp(0.060, 0.075, gA), rB = lerp(0.060, 0.170, gB);
      BK.apply(lt, rA, rB);
      cam.position.copy(lerpV(V3(-0.07, 0.80, 4.30), V3(0.14, 0.72, 3.95), eio(lt / d))); cam.lookAt(0.04, 0.55, 0);
      E.render(BK.scene, cam, { ...XLOOK, aperture: 0.0024, exposure: 1.0, vignette: 0.42, focus: cam.position.distanceTo(V3(0.10, 0.30, 0.1)) }); blit();
      fpill('2026 LAB TEST', 540, 190, eob(seg(lt, tLab - 0.05, tLab + 0.18)), '#7DE8FF', 'rgba(8,14,20,0.9)', 48);
      fpill('6 HOURS', 540, 282, eob(seg(lt, tSix - 0.05, tSix + 0.16)), '#FFD43B', 'rgba(14,10,8,0.9)', 44);
      const aL = screen(V3(-0.36, 1.07, 0), cam), aR = screen(V3(0.36, 1.07, 0), cam);
      label('STOMACH pH 2', 255, 475, aL[0], aL[1], eob(seg(lt, 0.18, 0.42)));
      label('DUODENUM pH 6', 822, 475, aR[0], aR[1], eob(seg(lt, tPast - 0.05, tPast + 0.18)));
      const mmA = (rA / 0.075 * 14.6).toFixed(1) + ' mm', mmB = (rB / 0.170 * 33.2).toFixed(1) + ' mm';
      fpill(mmA, 215, 1052, eob(seg(lt, 0.30, 0.55)), '#FFC24D', 'rgba(20,12,4,0.9)', 46);
      fpill(mmB, 850, 990, eob(seg(lt, tSwelled - 0.05, tSwelled + 0.16)), '#7DE8FF', 'rgba(6,16,20,0.9)', 46);
      fpill('CLIN TOXICOL 2026  -  PMID 41355788', 540, 1335, eob(seg(lt, 0.35, 0.60)), '#9FB4C0', 'rgba(10,12,16,0.86)', 24);
    } });
    cue(st, 'whoosh'); cue(st + t2026, 'pop', { gain: 0.35 }); cue(st + tBeads, 'bubbles', { dur: 2.2, gain: 0.28 }); cue(st + tPast, 'tock', { gain: 0.35 }); cue(st + tMm, 'pop', { gain: 0.4 }); cue(st + tSix, 'tock', { gain: 0.3 }); }

  // 6 - WIDER THAN THE SMALL INTESTINE: gut lumen macro; the bead swells to fill the tube and blocks the flow
  { const st = cut(5), tWider = Wd('wider', 5) - st, tYoung = Wd('young', 5) - st, tSmall = Wd('small', 5) - st, tIntes = Wd('intestine', 5) - st, tSo = Wd('so', 5) - st, tPlug = Wd('plug', 5) - st, tPass = Wd('passage', 5) - st;
    add({ id: 'S06', at: st, note: 'gut lumen macro: a translucent bowel tube with luminal droplets flowing left to right; the gel bead swells until it fills the lumen, droplets pile up behind it and red/yellow warning rings pulse; pills WIDER THAN A SMALL INTESTINE, PLUGS THE PASSAGE; label 33 mm WIDE', draw(lt, d, t, blit) {
      const r = lerp(0.085, 0.225, eio(seg(lt, 0.05, tSo - 0.02)));
      const block = eio(seg(lt, tPlug - 0.38, tPlug + 0.10));
      LUM.set(r, block); LUM.apply(lt);
      cam.position.copy(lerpV(V3(-0.25, 0.32, 2.75), V3(0.14, 0.20, 2.40), eio(lt / d))); cam.lookAt(0.0, 0.0, 0.0);
      E.render(LUM.scene, cam, { ...MLOOK, exposure: 0.99, focus: cam.position.distanceTo(V3(0, 0, 0.05)) }); blit();
      fpill('WIDER THAN A SMALL INTESTINE', 540, 205, eob(seg(lt, tWider - 0.04, tWider + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 42);
      fpill('PLUGS THE PASSAGE', 540, 1235, eob(seg(lt, tPlug - 0.04, tPlug + 0.16)), '#FF8A8A', 'rgba(26,8,10,0.92)', 52);
      const be = screen(V3(0.20, 0.05, 0.0), cam);
      label('33 mm WIDE', 832, 610, be[0], be[1], eob(seg(lt, tIntes - 0.04, tIntes + 0.18)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: 1.6, gain: 0.25 }); cue(st + tWider, 'pop', { gain: 0.35 }); cue(st + tIntes, 'tock', { gain: 0.3 }); cue(st + tPlug, 'slam', { gain: 0.25 }); cue(st + tPlug, 'alarm', { dur: 0.9, gain: 0.28 }); }

  // 7 - 2026 REVIEW: 79% under 18 months, 86% needed surgery (Makele 2026, 107 cases, 62 known-age)
  { const st = cut(6), t2026 = Wd('2026', 6) - st, tReview = Wd('review', 6) - st, t79 = Wd('79', 6) - st, tChildren = Wd('children', 6) - st, t18 = Wd('18', 6) - st, tMonths = Wd('months', 6) - st, t86 = Wd('86', 6) - st, tSurg = Wd('surgery', 6) - st;
    add({ id: 'S07', at: st, note: 'x-ray torso dim behind two stat cards: 79% UNDER 18 MONTHS (49/62 known-age) and 86% NEEDED SURGERY (53/62); header 2026 REVIEW - 107 PEDIATRIC CASES; footer PEDIATR SURG INT 2026 PMID 43077095', draw(lt, d, t, blit) {
      BODY.reset();
      const k = eio(seg(lt, 0.05, 0.8));
      BODY.setCluster(0.9, 0.25 + 0.2 * k); BODY.setBlock(0.55 + 0.25 * k, lt); BODY.setGut(0.32 + 0.2 * k);
      cam.position.copy(lerpV(V3(0.40, 0.50, 2.22), V3(0.20, 0.40, 1.86), eio(lt / d))); cam.lookAt(0.0, 0.24, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.92, focus: cam.position.distanceTo(V3(0.0, 0.10, 0.09)) }); blit();
      fpill('2026 REVIEW  -  107 PEDIATRIC CASES', 540, 196, eob(seg(lt, tReview - 0.05, tReview + 0.18)), '#7DE8FF', 'rgba(8,14,20,0.92)', 42);
      const aL = eob(seg(lt, t79 - 0.16, t79 + 0.04));
      if (card(aL, 55, 290, 462, 470, 'rgba(12,10,14,0.975)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('KNOWN-AGE CHILDREN', 286, 350);
        const v = 79 * eio(seg(lt, t79 - 0.05, t79 + 0.30));
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 146px Inter'; ctx.fillText(Math.round(v) + '%', 286, 490);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 36px Inter'; ctx.fillText('UNDER 18 MONTHS', 286, 570);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 24px Inter'; ctx.fillText('49 OF 62 KNOWN-AGE', 286, 630);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('EXPLORATORY REVIEW', 286, 704);
        ctx.restore();
      }
      const aR = eob(seg(lt, t86 - 0.16, t86 + 0.04));
      if (card(aR, 563, 290, 462, 470, 'rgba(12,10,14,0.975)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('KNOWN-AGE CHILDREN', 794, 350);
        const v = 86 * eio(seg(lt, t86 - 0.05, t86 + 0.30));
        ctx.fillStyle = '#FF8A8A'; ctx.font = '900 146px Inter'; ctx.fillText(Math.round(v) + '%', 794, 490);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 36px Inter'; ctx.fillText('NEEDED SURGERY', 794, 570);
        ctx.fillStyle = '#FFB52E'; ctx.font = '800 24px Inter'; ctx.fillText('53 OF 62 KNOWN-AGE', 794, 630);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('ANY PROCEDURE: 92%', 794, 704);
        ctx.restore();
      }
      fpill('PEDIATR SURG INT 2026  -  PMID 43077095', 540, 842, eob(seg(lt, 0.12, 0.36)), '#9FB4C0', 'rgba(10,12,16,0.86)', 24);
    } });
    cue(st, 'whoosh'); cue(st + tReview, 'pop', { gain: 0.35 }); cue(st + t79, 'tock', { gain: 0.4 }); cue(st + t86, 'tock', { gain: 0.4 }); cue(st + tSurg, 'alarm', { dur: 0.8, gain: 0.24 }); }

  // 8 - BALANCE: not every swallowed bead blocks; U.S. poison center: 217 cases, 0 bowel obstructions (Dong 2025)
  { const st = cut(7), tNot = Wd('not', 7) - st, tBead = Wd('bead', 7) - st, tCauses = Wd('causes', 7) - st, tBlock = Wd('blockage', 7) - st, tUS = Wd('U.S.', 7) - st, tPoison = Wd('poison', 7) - st, tTracked = Wd('tracked', 7) - st, t217 = Wd('217', 7) - st, tCases = Wd('cases', 7) - st, tFound = Wd('found', 7) - st, tNone = Wd('none', 7) - st;
    add({ id: 'S08', at: st, note: 'x-ray torso dim behind balance pills: NOT EVERY BEAD BLOCKS; then a card U.S. POISON CENTER 2002-2023: 217 CASES TRACKED -> 0 BOWEL BLOCKAGES (83% monitored at home); Am J Emerg Med 2025 PMID 39689629', draw(lt, d, t, blit) {
      BODY.reset();
      const k = eio(seg(lt, 0.05, 0.8));
      BODY.setBead(1, 0.040, [0.016, -0.036, 0.092], '#7BE495'); BODY.setGut(0.08 + 0.06 * k);
      cam.position.copy(lerpV(V3(0.44, 0.46, 2.12), V3(0.22, 0.36, 1.78), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.90, focus: cam.position.distanceTo(V3(0.02, -0.02, 0.09)) }); blit();
      fpill('NOT EVERY BEAD BLOCKS', 540, 200, eob(seg(lt, tNot - 0.04, tNot + 0.18)) * (1 - eio(seg(lt, tUS - 0.30, tUS - 0.08))), '#FFD43B', 'rgba(14,10,8,0.9)', 48);
      const aC = eob(seg(lt, tUS - 0.12, tUS + 0.08));
      if (card(aC, 70, 270, 940, 540, 'rgba(12,10,14,0.975)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#7DE8FF'; ctx.font = '900 38px Inter'; ctx.fillText('U.S. POISON CENTER  -  2002-2023', 540, 336);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(540, 390); ctx.lineTo(540, 640); ctx.stroke();
        const n = Math.round(217 * eio(seg(lt, tUS + 0.12, t217 + 0.25)));
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 138px Inter'; ctx.fillText(String(n), 310, 520);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('CASES', 310, 598);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 24px Inter'; ctx.fillText('TRACKED', 310, 640);
        const a0 = eob(seg(lt, tNone - 0.10, tNone + 0.10));
        ctx.save(); ctx.globalAlpha = Math.min(1, a0);
        ctx.fillStyle = '#7BE495'; ctx.font = '900 150px Inter'; ctx.fillText('0', 770, 520);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('BOWEL BLOCKAGES', 770, 598);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 24px Inter'; ctx.fillText('FOUND IN THESE CASES', 770, 640);
        ctx.restore();
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('83% MONITORED AT HOME  -  NO MAJOR EFFECTS OR DEATHS', 540, 720);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('AM J EMERG MED 2025  -  PMID 39689629', 540, 768);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + tNot, 'pop', { gain: 0.35 }); cue(st + t217, 'tock', { gain: 0.35 }); cue(st + tNone, 'pop', { gain: 0.45 }); }

  // 9 - IMAGING: X-ray misses a radiolucent water bead; ultrasound/CT find it
  { const st = cut(8), tXray = Wd('X-rays', 8) - st, tMiss = Wd('miss', 8) - st, tWater = Wd('water', 8) - st, tBeads = Wd('beads', 8) - st, tRadio = Wd('radiolucent', 8) - st, tUS = Wd('Ultrasound', 8) - st, tCT = Wd('CT', 8) - st, tFind = Wd('find', 8) - st;
    add({ id: 'S09', at: st, note: 'two floating imaging panels: plain X-ray (no bead visible) on the left, ultrasound with a bright bead + shadow on the right; camera pans from X-ray to ultrasound on "Ultrasound"; pills X-RAYS MISS THEM / RADIOLUCENT / ULTRASOUND + CT; NOT SEEN ON X-RAY then FOUND', draw(lt, d, t, blit) {
      const p = eio(seg(lt, tUS - 0.22, tUS + 0.34));
      IMG.left.position.y = 0.95 + 0.015 * Math.sin(lt * 2.2); IMG.right.position.y = 0.95 + 0.015 * Math.sin(lt * 2.2 + 1);
      cam.position.copy(lerpV(V3(-0.56, 1.00, 3.62), V3(0.58, 0.98, 3.50), p));
      cam.lookAt(lerp(-0.58, 0.58, p), 0.95, 0);
      const fx = lerp(-0.62, 0.62, p);
      E.render(IMG.scene, cam, { ...XLOOK, aperture: 0.0022, exposure: 1.0, vignette: 0.4, focus: cam.position.distanceTo(V3(fx, 0.95, 0.03)) }); blit();
      fpill('X-RAYS MISS THEM', 540, 200, eob(seg(lt, tXray - 0.02, tXray + 0.2)) * (1 - eio(seg(lt, tUS - 0.42, tUS - 0.22))), '#7DE8FF', 'rgba(8,14,20,0.9)', 52);
      fpill('RADIOLUCENT', 540, 300, eob(seg(lt, tRadio - 0.06, tRadio + 0.16)) * (1 - eio(seg(lt, tUS - 0.42, tUS - 0.22))), '#FFD43B', 'rgba(14,10,8,0.9)', 52);
      fpill('ULTRASOUND + CT', 540, 200, eob(seg(lt, tUS - 0.05, tUS + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      fpill('NOT SEEN ON X-RAY', 540, 1320, eob(seg(lt, tMiss - 0.04, tMiss + 0.16)) * (1 - eio(seg(lt, tUS - 0.42, tUS - 0.22))), '#FF8A8A', 'rgba(26,8,10,0.92)', 48);
      fpill('FOUND', 540, 1320, eob(seg(lt, tFind - 0.06, tFind + 0.16)), '#7BE495', 'rgba(8,22,12,0.92)', 54);
    } });
    cue(st, 'whoosh'); cue(st + tMiss, 'tock', { gain: 0.3 }); cue(st + tRadio, 'tock', { gain: 0.35 }); cue(st + Math.max(0, tUS - 0.2), 'whoosh'); cue(st + tFind, 'pop', { gain: 0.45 }); }

  // 10 - SECOND OPERATION: x-ray torso on the small bowel: a cluster of missed beads keeps swelling
  { const st = cut(9), tSome = Wd('some', 9) - st, tSecond = Wd('second', 9) - st, tOp = Wd('operation', 9) - st, tBecause = Wd('because', 9) - st, tMissed = Wd('missed', 9) - st, tBeads = Wd('beads', 9) - st, tKeep = Wd('keep', 9) - st, tSwell = Wd('swelling', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray torso close-up on the small bowel: cluster of 7 colourful beads + one gel bead swelling in the loop; blockage ring pulses; pills A SECOND OPERATION, MISSED BEADS KEEP SWELLING; source CHILDREN 2025 PMID 40868493', draw(lt, d, t, blit) {
      BODY.reset();
      const grow = eio(seg(lt, tMissed - 0.05, tSwell + 0.22));
      BODY.setCluster(1, 0.25 + 0.75 * grow);
      BODY.setBead(1, lerp(0.034, 0.062, grow), [BODY.BLOCK.x, BODY.BLOCK.y, BODY.BLOCK.z], '#4FD9EE');
      BODY.setBlock(0.35 + 0.55 * grow, lt); BODY.setGut(0.30 + 0.25 * grow); BODY.setStomach(0.1, lt); BODY.setDuo(0.1);
      cam.position.copy(lerpV(V3(0.34, 0.24, 1.66), V3(0.16, 0.10, 1.36), eio(lt / d))); cam.lookAt(0.01, 0.035, 0.06);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.99, focus: cam.position.distanceTo(V3(0.02, 0.0, 0.10)) }); blit();
      fpill('SOME NEED A SECOND OPERATION', 540, 200, eob(seg(lt, tSecond - 0.05, tSecond + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 44);
      fpill('MISSED BEADS KEEP SWELLING', 540, 1285, eob(seg(lt, tMissed - 0.04, tMissed + 0.16)), '#FF8A8A', 'rgba(26,8,10,0.92)', 44);
      fpill('CHILDREN 2025  -  PMID 40868493', 540, 1345, eob(seg(lt, 0.30, 0.55)), '#9FB4C0', 'rgba(10,12,16,0.86)', 24);
      const bs = screen(V3(BODY.BLOCK.x, BODY.BLOCK.y, BODY.BLOCK.z), cam);
      label('SMALL BOWEL', 815, 560, bs[0], bs[1], eob(seg(lt, 0.30, 0.55)));
    } });
    cue(st, 'whoosh'); cue(st + tSecond, 'tock', { gain: 0.4 }); cue(st + tMissed, 'pop', { gain: 0.35 }); cue(st + tSwell, 'alarm', { dur: 0.9, gain: 0.26 }); }

  // 11 - ACRYLAMIDE: x-ray torso framing head + chest; the brain glows red on "toxic to nerves"
  { const st = cut(10), tBeads = Wd('beads', 10) - st, tMade = Wd('made', 10) - st, tAcryl = Wd('acrylamide', 10) - st, tWhich = Wd('which', 10) - st, tToxic = Wd('toxic', 10) - st, tNerves = Wd('nerves', 10) - st, tHigh = Wd('high', 10) - st, tLevels = Wd('levels', 10) - st;
    add({ id: 'S11', at: st, note: 'x-ray torso framing head + chest: gel bead in the stomach; brain glows RED on "toxic to nerves"; pills ACRYLAMIDE, CAN BE TOXIC TO NERVES; label AFFECTS NERVES -> brain; source PEDIATRICS 2025 PMID 39870106', draw(lt, d, t, blit) {
      BODY.reset();
      const tb = eio(seg(lt, tToxic - 0.10, tNerves + 0.28));
      BODY.setBead(1, 0.040, [0.078, 0.112, 0.092], '#4FD9EE'); BODY.setGut(0.12 + 0.12 * tb); BODY.setStomach(0.25, lt); BODY.setBrain(0.15 + 0.85 * tb, lt);
      BODY.group.traverse((o) => { if (o.isMesh && o.material && o.material.transparent && o.material.opacity < 0.25) { o.material.opacity = 0.46; } });
      cam.position.copy(lerpV(V3(0.42, 1.06, 2.62), V3(0.20, 0.98, 2.26), eio(lt / d))); cam.lookAt(0.0, 0.70, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.0, 0.90, 0.05)) }); blit();
      fpill('ACRYLAMIDE', 540, 200, eob(seg(lt, tAcryl - 0.05, tAcryl + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      fpill('CAN BE TOXIC TO NERVES', 540, 1180, eob(seg(lt, tToxic - 0.05, tToxic + 0.16)), '#FF8A8A', 'rgba(26,8,10,0.92)', 48);
      fpill('PEDIATRICS 2025  -  PMID 39870106', 540, 1252, eob(seg(lt, 0.30, 0.55)), '#9FB4C0', 'rgba(10,12,16,0.86)', 24);
      const bs = screen(V3(0.0, 1.10, 0.05), cam);
      label('AFFECTS NERVES', 800, 640, bs[0], bs[1], eob(seg(lt, tNerves - 0.04, tNerves + 0.18)));
    } });
    cue(st, 'whoosh'); cue(st + tAcryl, 'pop', { gain: 0.4 }); cue(st + tToxic, 'alarm', { dur: 1.2, gain: 0.26 }); cue(st + tNerves, 'sizzle', { dur: 0.7, gain: 0.22 }); }

  // 12 - U.S. EMERGENCY VISITS: 3D bar chart, 2021 = 55 -> 2022 = 127 (NEISS), +131%
  { const st = cut(11), tUS = Wd('U.S.', 11) - st, tEm = Wd('emergency', 11) - st, tVisits = Wd('visits', 11) - st, tWater = Wd('water', 11) - st, tBeads = Wd('beads', 11) - st, tJumped = Wd('jumped', 11) - st, t131 = Wd('131', 11) - st, tPercent = Wd('percent', 11) - st, tFrom = Wd('from', 11) - st, t2021 = Wd('2021', 11) - st, tTo = Wd('to', 11) - st, t2022 = Wd('2022', 11) - st;
    add({ id: 'S12', at: st, note: 'dark 3D bar chart: 2021 bar (55) grows, then 2022 bar (127) towers over it; +131%; pills U.S. EMERGENCY VISITS, +131%, 55, 127, 2021, 2022; source NEISS 2007-2022, 8,159 ED VISITS, PMID 39096713', draw(lt, d, t, blit) {
      const hA = lerp(0.03, 0.41, eio(seg(lt, t2021 - 0.08, t2021 + 0.50)));
      const hB = lerp(0.03, 0.95, eio(seg(lt, t2022 - 0.05, t2022 + 0.58)));
      CH.set(hA, hB, lt);
      const q = eio(lt / d);
      cam.position.copy(lerpV(V3(-0.30, 0.82, 5.25), V3(0.30, 0.92, 5.30), q)); cam.lookAt(0.0, lerp(0.50, 0.58, q), 0);
      E.render(CH.scene, cam, { ...XLOOK, aperture: 0.0024, exposure: 1.0, vignette: 0.42, focus: cam.position.distanceTo(V3(0, 0.45, 0.2)) }); blit();
      fpill('U.S. EMERGENCY VISITS', 540, 196, eob(seg(lt, tEm - 0.05, tEm + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 46);
      fpill('+131%', 540, 300, eob(seg(lt, t131 - 0.05, t131 + 0.16)), '#FF8A8A', 'rgba(26,8,10,0.92)', 66);
      const pA = screen(V3(-0.46, hA + 0.10, 0.0), cam), pB = screen(V3(0.48, hB + 0.10, 0.0), cam);
      const xA = clamp(pA[0], 120, 380), xB = clamp(pB[0], 720, 950), yA = clamp(pA[1], 700, 1120), yB = clamp(pB[1], 540, 860);
      fpill('55', xA, yA, eob(seg(lt, t2021 + 0.10, t2021 + 0.30)), '#7DE8FF', 'rgba(6,16,20,0.9)', 54);
      fpill('127', xB, yB, eob(seg(lt, t2022 + 0.14, t2022 + 0.34)), '#FF8A8A', 'rgba(26,8,10,0.92)', 54);
      fpill('2021', xA, yA + 86, eob(seg(lt, t2021 - 0.05, t2021 + 0.15)), '#FFFFFF', 'rgba(12,14,20,0.86)', 40);
      fpill('2022', xB, yB + 86, eob(seg(lt, t2022 - 0.05, t2022 + 0.15)), '#FFFFFF', 'rgba(12,14,20,0.86)', 40);
      fpill('NEISS 2007-2022  -  8,159 ED VISITS  -  PMID 39096713', 540, 1265, eob(seg(lt, 0.35, 0.60)), '#9FB4C0', 'rgba(10,12,16,0.86)', 22);
    } });
    cue(st, 'whoosh'); cue(st + tEm, 'pop', { gain: 0.35 }); cue(st + t131, 'alarm', { dur: 0.9, gain: 0.28 }); cue(st + t2021, 'tock', { gain: 0.35 }); cue(st + t2022, 'tock', { gain: 0.4 }); cue(st + t2022 + 0.2, 'sparkle', { gain: 0.3 }); }

  // 13 - END CARD: hero behind the play island looking into the lens, bowl of water beads in the foreground
  { const st = cut(12), tChild = Wd('child', 12) - st, tSwallow = Wd('swallowed', 12) - st, tWater = Wd('water', 12) - st, tBead = Wd('bead', 12) - st, tWould = Wd('would', 12) - st, tRecog = Wd('recognize', 12) - st, tWarn = Wd('warning', 12) - st, tSigns = Wd('signs', 12) - st;
    add({ id: 'S13', at: st, note: 'end card: hero behind the play island looking into the lens, glass bowl of water beads in the foreground; pills SWALLOWED A WATER BEAD? then WOULD YOU RECOGNIZE THE WARNING SIGNS? + warning triangle', draw(lt, d, t, blit) {
      resetLive();
      hero.pose({ head: [0, 0, 0], lid: 0.08, look: [0, 0], shL: [4, 0, 9], shR: [4, 0, -9], spine: [-1, 0, 0] });
      hero.group.position.set(HX, Math.sin(lt * 3) * 0.002, HZ);
      beadsG.rotation.y = Math.sin(lt * 0.6) * 0.08;
      cam.position.copy(lerpV(V3(0.18, 1.64, 2.64), V3(0.06, 1.58, 2.34), eio(lt / d))); cam.lookAt(-0.02, 1.32, -0.06);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.0032, bloom: 0.20 }); blit();
      fpill('SWALLOWED A WATER BEAD?', 540, 150, eob(seg(lt, tWater - 0.06, tWater + 0.16)), '#FFD43B', 'rgba(14,10,8,0.9)', 50);
      const w = eob(seg(lt, tWarn - 0.08, tWarn + 0.16));
      fpill('WOULD YOU RECOGNIZE THE WARNING SIGNS?', 540, 258, w, '#FF8A8A', 'rgba(26,8,10,0.92)', 34);
      warning(905, 400, 0.34 * w);
    } });
    cue(st, 'whoosh'); cue(st + tWater, 'pop', { gain: 0.35 }); cue(st + tWarn, 'alarm', { dur: 0.9, gain: 0.26 }); }

  return { shots: S, cues: CUES };
}
