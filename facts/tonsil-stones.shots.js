// THE STONES GROWING IN THE BACK OF YOUR THROAT : shot list (Deep Dive 3D).
// Hook: you can grow stones in your throat. Worlds: x-ray head (tonsils glow) -> mouth cutaway
// (throat + tonsils with crypts, debris falling in) -> macro tonsil crypt (biofilm, minerals,
// stone growing) -> macro stone (sulfur gas, smell) -> x-ray figure (something stuck) ->
// prevalence -> payoff (most need nothing, surgery fixes recurring ones, direct question).
// Sources: Mahajan 2026 Case Rep Otolaryngol (mineralised concretions in palatine tonsil crypts;
// small/asymptomatic; foreign body + halitosis; surgery for permanent cure); Rasat 2026 Med Princ
// Pract (29.6% of 416 CBCT scans); Choi 2018 Clin Exp Otorhinolaryngol (H2S / methyl mercaptan /
// dimethyl sulfide fall after tonsillectomy); Yellamma Bai 2015 (tonsillolith = polymicrobial biofilm).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const R = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
/** lumpy sphere: organic blob (tonsil) when amp is small, crumbly stone when f is high */
function lumpy(r, amp, f, seed = 0, seg1 = 64, seg2 = 44) {
  const g = new THREE.SphereGeometry(r, seg1, seg2);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const th = Math.atan2(n.z, n.x), ph = Math.asin(clamp(n.y, -1, 1));
    const a = Math.sin(th * 5 * f + seed) * Math.sin(ph * 7 * f - th * 1.7);
    const b = Math.sin(th * 11 * f - ph * 5 + seed * 2.1) * Math.sin(ph * 9 * f + th * 2.4);
    const c = Math.sin(th * 21 * f + ph * 13 + seed * 3.3);
    v.multiplyScalar(1 + amp * (0.5 * a + 0.3 * b + 0.2 * c));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
const crumbTex = (base) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) {
    const v = 130 + Math.random() * 90;
    g.fillStyle = `rgba(${v},${v - 8},${v - 30},${0.12 + Math.random() * 0.25})`;
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 6, 0, 7); g.fill();
  }
}, [2, 2]);
/** mineral crust colour map: pale beige with dark pits and bright salt flecks */
const stoneTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#CEC3A0'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3400; i++) {
    const t = Math.random();
    g.fillStyle = t < 0.5 ? `rgba(146,133,100,${0.14 + Math.random() * 0.3})`
      : t < 0.84 ? `rgba(244,236,210,${0.12 + Math.random() * 0.32})`
        : `rgba(92,80,54,${0.1 + Math.random() * 0.26})`;
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 5, 0, 7); g.fill();
  }
}, [3, 3]);
/** tonsillolith: a rounded lump with a fine pitted crust - NOT a spiky crumpled sheet */
function stoneShape(r, seed = 0, seg1 = 128, seg2 = 84) {
  const g = new THREE.SphereGeometry(r, seg1, seg2);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const th = Math.atan2(n.z, n.x), ph = Math.asin(clamp(n.y, -1, 1));
    const big = Math.sin(th * 2.1 + seed) * Math.sin(ph * 2.9 - th * 0.7) * 0.55
      + Math.sin(th * 3.3 - ph * 2.4 + seed * 1.7) * 0.3
      + Math.sin(ph * 4.4 + seed * 2.3) * 0.15;
    const fine = Math.sin(th * 15 + ph * 11 + seed) * 0.5
      + Math.sin(th * 26 - ph * 19 + seed * 2.1) * 0.3
      + Math.sin(ph * 33 + th * 9) * 0.2;
    const dimple = Math.pow(Math.max(0, Math.sin(th * 6.3 + seed * 3.1) * Math.sin(ph * 7.1 - seed * 1.3)), 8);
    v.multiplyScalar(1 + 0.085 * big + 0.016 * fine - 0.045 * dimple);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const PULL = 1.45;
  const aim = (target, from, k = PULL) => { cam.position.copy(target.clone().add(from.clone().sub(target).multiplyScalar(k))); cam.lookAt(target); };
  const XLOOK = { aperture: 0, bloom: 0.26, bloomThreshold: 0.80, vignette: 0.45 };  // DOF off in x-ray: bright emissive tonsils + bokeh = white splats
  const MLOOK = { aperture: 0.003, maxblur: 0.012, bloom: 0.42, bloomThreshold: 0.45, vignette: 0.55 };
  const KLOOK = { aperture: 0.0032, maxblur: 0.014, bloom: 0.38, bloomThreshold: 0.5, vignette: 0.58, warm: 0.03 };
  const SLOOK = { aperture: 0.0035, maxblur: 0.015, bloom: 0.24, bloomThreshold: 0.70, vignette: 0.6, warm: 0.04 };

  // â”€â”€ world X : x-ray head + figure â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const X = SETS.xrayStage(E), xh = new Human({ face: false }), xmat = SETS.xrayMaterial();
  xh.setAllMaterial(xmat);
  X.scene.add(xh.group);
  const tonsilMat = new THREE.MeshStandardMaterial({ color: '#FFB0C0', emissive: '#FF5A78', emissiveIntensity: 0.55, roughness: 0.45 });
  const tonsils = [];
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(lumpy(0.026, 0.14, 1.6, s * 2.3, 32, 22), tonsilMat);
    t.position.set(s * 0.043, 1.472, 0.052); t.scale.setScalar(0.001); xh.group.add(t); tonsils.push(t);
  }
  const xStone = new THREE.Mesh(lumpy(0.012, 0.2, 3.1, 5.1, 28, 20), new THREE.MeshStandardMaterial({ color: '#FFF3D8', emissive: '#FFE2A0', emissiveIntensity: 0.5, roughness: 0.6 }));
  xStone.position.set(0.043, 1.472, 0.062); xStone.scale.setScalar(0.001); xh.group.add(xStone);
  const xGlow = new THREE.PointLight('#FF5A78', 0, 0.9, 2); xGlow.position.set(0, 1.47, 0.09); X.scene.add(xGlow);
  const xRender = (lookAt, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const xReset = () => {
    xh.group.visible = true;
    xh.pose({ spine: [2, 0, 0], head: [0, 0, 0], lid: 0.35, shL: [6, 0, 5], shR: [6, 0, 5], elL: 14, elR: 14 });
    xGlow.intensity = 0; tonsils.forEach((t) => t.scale.setScalar(0.001)); xStone.scale.setScalar(0.001);
  };

  // â”€â”€ world M : mouth cutaway (throat + tonsils) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const M = (() => {
    const scene = new THREE.Scene();
    scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A0812'); gr.addColorStop(0.6, '#17040A'); gr.addColorStop(1, '#070203'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.fog = new THREE.FogExp2('#1A060C', 0.1);
    scene.add(new THREE.HemisphereLight('#FFC2CE', '#120306', 0.65));
    const key = new THREE.DirectionalLight('#FFE6EC', 1.9); key.position.set(1.4, 2.2, 1.6); scene.add(key);
    const rim = new THREE.DirectionalLight('#8FE0FF', 1.5); rim.position.set(-1.8, 1.2, -1.4); scene.add(rim);
    const under = new THREE.DirectionalLight('#FF7A8A', 0.9); under.position.set(0.1, -1.2, 1.2); scene.add(under);

    const cavityMat = new THREE.MeshPhysicalMaterial({ color: '#8E2C3E', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.35, side: THREE.BackSide, emissive: '#3A0A14', emissiveIntensity: 0.4 });
    const cavity = new THREE.Mesh(new THREE.SphereGeometry(2.2, 56, 36), cavityMat);
    cavity.position.set(0, 0.5, 0); scene.add(cavity);

    // teeth: two arcs
    const toothMat = new THREE.MeshPhysicalMaterial({ color: '#F7F2E6', roughness: 0.26, clearcoat: 0.85 });
    const teeth = [];
    for (const row of [{ y: 0.98, n: 9, r: 0.86, tilt: 0.1 }, { y: 0.12, n: 8, r: 0.8, tilt: -0.1 }]) {
      for (let i = 0; i < row.n; i++) {
        const a = -0.95 + i * (1.9 / (row.n - 1));
        const t = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.12), toothMat);
        t.position.set(Math.sin(a) * row.r, row.y, Math.cos(a) * row.r + 0.12); t.rotation.set(row.tilt, a, 0);
        scene.add(t); teeth.push(t);
      }
    }
    const fleshMat = new THREE.MeshPhysicalMaterial({ color: '#C4586C', roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: '#5E1420', emissiveIntensity: 0.28 });
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), fleshMat);
    tongue.scale.set(0.55, 0.16, 0.72); tongue.position.set(0, 0.16, 0.42); scene.add(tongue);

    const throatMat = new THREE.MeshPhysicalMaterial({ color: '#5E1622', roughness: 0.55, side: THREE.BackSide, emissive: '#2A060C', emissiveIntensity: 0.5 });
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.44, 1.8, 36, 1, true), throatMat);
    throat.position.set(0, 0.12, -1.25); throat.rotation.x = -0.28; scene.add(throat);

    const tonsilMat2 = new THREE.MeshPhysicalMaterial({ color: '#E8859A', roughness: 0.44, clearcoat: 0.75, clearcoatRoughness: 0.3, emissive: '#6A1A28', emissiveIntensity: 0.45, bumpMap: crumbTex('#808080'), bumpScale: 0.03 });
    const tonsilM = [];
    for (const s of [-1, 1]) {
      const t = new THREE.Mesh(lumpy(0.27, 0.16, 1.5, s * 3.1), tonsilMat2);
      t.position.set(s * 0.44, 0.44, -0.96); t.rotation.z = s * 0.18; scene.add(t); tonsilM.push(t);
      // crypt openings: small dark dimples on the tonsil face
      for (let i = 0; i < 3; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 12), new THREE.MeshStandardMaterial({ color: '#4A0E18', roughness: 0.8, emissive: '#2A060C', emissiveIntensity: 0.5 }));
        d.scale.set(1, 1.25, 0.55); d.position.set(s * 0.44 + (i - 1) * 0.085, 0.5 - (i % 2) * 0.08, -0.72); scene.add(d);
      }
    }
    // debris: crumbs, dead cells, bacteria drifting toward the crypts
    const debrisMat = [new THREE.MeshStandardMaterial({ color: '#E8B45A', roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: '#B98A4A', roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: '#EFD9A8', roughness: 0.6 })];
    const germMat = new THREE.MeshStandardMaterial({ color: '#4FE8B0', emissive: '#2FBF80', emissiveIntensity: 0.7, roughness: 0.35 });
    const debris = [];
    for (let i = 0; i < 14; i++) {
      const g = i % 4 === 0 ? new THREE.SphereGeometry(0.028, 12, 10) : new THREE.BoxGeometry(0.045 + R(i) * 0.03, 0.03, 0.035);
      const m = new THREE.Mesh(g, i % 4 === 0 ? germMat : debrisMat[i % 3]);
      m.position.set((R(i * 2.1) - 0.5) * 0.9, 0.55 + (R(i * 3.3) - 0.5) * 0.5, -0.35 - R(i * 5.1) * 0.5);
      m.rotation.set(R(i) * 3, R(i * 2) * 3, R(i * 3) * 3); m.scale.setScalar(0.001); scene.add(m); debris.push(m);
    }
    const mGlow = new THREE.PointLight('#FF7A96', 0.8, 2.2, 2); mGlow.position.set(0, 0.45, -0.6); scene.add(mGlow);
    return { scene, cavity, teeth, tongue, throat, tonsilM, debris, mGlow };
  })();
  const mRender = (lookAt, extra = {}) => E.render(M.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const mReset = () => { M.debris.forEach((d) => d.scale.setScalar(0.001)); M.mGlow.intensity = 0.8; };

  // â”€â”€ world K : macro tonsil crypt â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const K = (() => {
    const scene = new THREE.Scene();
    scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2B0A12'); gr.addColorStop(0.6, '#180409'); gr.addColorStop(1, '#080203'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.fog = new THREE.FogExp2('#1C070D', 0.12);
    scene.add(new THREE.HemisphereLight('#FFC8D2', '#140407', 0.7));
    const key = new THREE.DirectionalLight('#FFF0E4', 1.8); key.position.set(1.2, 1.8, 1.8); scene.add(key);
    const rim = new THREE.DirectionalLight('#7FE0FF', 1.3); rim.position.set(-1.6, 0.9, -1.2); scene.add(rim);

    const wallMat = new THREE.MeshPhysicalMaterial({ color: '#B8465C', roughness: 0.52, clearcoat: 0.6, clearcoatRoughness: 0.35, side: THREE.BackSide, emissive: '#4A0E18', emissiveIntensity: 0.4, bumpMap: crumbTex('#808080'), bumpScale: 0.04 });
    const wall = new THREE.Mesh(new THREE.SphereGeometry(2.0, 56, 36), wallMat);
    scene.add(wall);
    // crypt mouth: a fleshy ring the camera looks through
    const ringMat = new THREE.MeshPhysicalMaterial({ color: '#D06A7E', roughness: 0.44, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: '#5E1420', emissiveIntensity: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.16, 18, 56), ringMat);
    ring.position.set(0, 0.02, 0.62); scene.add(ring);
    // the pocket floor
    const floor = new THREE.Mesh(new THREE.SphereGeometry(0.95, 40, 26), new THREE.MeshPhysicalMaterial({ color: '#8E2C3E', roughness: 0.6, emissive: '#3A0A12', emissiveIntensity: 0.35 }));
    floor.scale.set(1, 0.34, 0.9); floor.position.set(0, -0.42, 0.12); scene.add(floor);

    // debris
    const dMat = [new THREE.MeshStandardMaterial({ color: '#E8B45A', roughness: 0.72 }), new THREE.MeshStandardMaterial({ color: '#B9873F', roughness: 0.82 }), new THREE.MeshStandardMaterial({ color: '#F0DCAC', roughness: 0.6 })];
    const bits = [];
    for (let i = 0; i < 16; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06 + R(i) * 0.05, 0.04, 0.05), dMat[i % 3]);
      b.position.set((R(i * 2.3) - 0.5) * 0.7, -0.3 + R(i * 3.7) * 0.35, 0.3 + R(i * 4.9) * 0.3);
      b.rotation.set(R(i) * 3, R(i * 2.7) * 3, R(i * 3.9) * 3); b.scale.setScalar(0.001); scene.add(b); bits.push(b);
    }
    // bacteria
    const germMat = new THREE.MeshStandardMaterial({ color: '#4FE8B0', emissive: '#2FBF80', emissiveIntensity: 0.8, roughness: 0.3 });
    const germs = [];
    for (let i = 0; i < 18; i++) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), germMat);
      g.position.set((R(i * 1.7) - 0.5) * 0.62, -0.28 + R(i * 2.9) * 0.36, 0.34 + R(i * 4.3) * 0.26);
      g.scale.setScalar(0.001); scene.add(g); germs.push(g);
    }
    // biofilm: a sticky translucent sheet over the debris
    const filmMat = new THREE.MeshPhysicalMaterial({ color: '#8FF2C8', emissive: '#3FD8A0', emissiveIntensity: 0.35, transparent: true, opacity: 0, roughness: 0.12, clearcoat: 1, depthWrite: false });
    const film = new THREE.Mesh(new THREE.SphereGeometry(0.44, 40, 26), filmMat);
    film.scale.set(1.15, 0.5, 0.9); film.position.set(0, -0.14, 0.44); scene.add(film);
    // mineral crystals
    const crystMat = new THREE.MeshPhysicalMaterial({ color: '#FFF6E0', emissive: '#FFE9B0', emissiveIntensity: 0.55, roughness: 0.2, clearcoat: 1, metalness: 0.1 });
    const cryst = [];
    for (let i = 0; i < 22; i++) {
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.024 + R(i) * 0.02), crystMat);
      c.position.set((R(i * 2.1) - 0.5) * 0.6, -0.24 + R(i * 3.3) * 0.34, 0.4 + R(i * 5.7) * 0.22);
      c.rotation.set(R(i) * 3, R(i * 2.5) * 3, 0); c.scale.setScalar(0.001); scene.add(c); cryst.push(c);
    }
    // the stone
    const stoneMat = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', map: stoneTex(), roughness: 0.66, clearcoat: 0.22, clearcoatRoughness: 0.6, bumpMap: crumbTex('#8A8A8A'), bumpScale: 0.035, emissive: '#5A5030', emissiveIntensity: 0.1 });
    const stone = new THREE.Mesh(stoneShape(0.26, 7.7), stoneMat);
    stone.position.set(0, -0.1, 0.46); stone.scale.setScalar(0.001); scene.add(stone);
    const crumbs = [];
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.022 + R(i) * 0.014), stoneMat);
      c.position.set((R(i * 2.7) - 0.5) * 0.5, -0.16 + R(i * 4.1) * 0.3, 0.5 + R(i * 6.1) * 0.16);
      c.scale.setScalar(0.001); scene.add(c); crumbs.push(c);
    }
    const kGlow = new THREE.PointLight('#FFD9A0', 0.6, 2.0, 2); kGlow.position.set(0.2, 0.2, 1.0); scene.add(kGlow);
    return { scene, wall, ring, floor, bits, germs, film, filmMat, cryst, stone, crumbs, kGlow };
  })();
  const kRender = (lookAt, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const kReset = () => {
    K.bits.forEach((b) => b.scale.setScalar(0.001)); K.germs.forEach((g) => g.scale.setScalar(0.001));
    K.cryst.forEach((c) => c.scale.setScalar(0.001)); K.crumbs.forEach((c) => c.scale.setScalar(0.001));
    K.filmMat.opacity = 0; K.stone.scale.setScalar(0.001); K.stone.rotation.set(0, 0, 0); K.kGlow.intensity = 0.6;
  };

  // â”€â”€ world S : macro stone + sulfur gas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const SG = (() => {
    const scene = new THREE.Scene();
    scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1A0A06'); gr.addColorStop(0.6, '#0E0503'); gr.addColorStop(1, '#050202'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.fog = new THREE.FogExp2('#150805', 0.16);
    scene.add(new THREE.HemisphereLight('#E8D8A0', '#0A0402', 0.55));
    const key = new THREE.DirectionalLight('#FFF0C8', 2.1); key.position.set(1.3, 1.9, 1.5); scene.add(key);
    const rim = new THREE.DirectionalLight('#9FE8C0', 1.5); rim.position.set(-1.6, 0.8, -1.3); scene.add(rim);
    const stoneMat = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', map: stoneTex(), roughness: 0.66, clearcoat: 0.28, clearcoatRoughness: 0.55, bumpMap: crumbTex('#8A8A8A'), bumpScale: 0.04, emissive: '#5A5030', emissiveIntensity: 0.12 });
    const stone = new THREE.Mesh(stoneShape(0.5, 2.9), stoneMat);
    scene.add(stone);
    const pitMat = new THREE.MeshStandardMaterial({ color: '#8A7A50', roughness: 0.9 });
    for (let i = 0; i < 9; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.055 + R(i) * 0.03, 14, 10), pitMat);
      const th = R(i * 2.3) * 6.28, ph = (R(i * 3.1) - 0.5) * 2.2;
      p.position.set(Math.cos(th) * Math.cos(ph) * 0.47, Math.sin(ph) * 0.47, Math.sin(th) * Math.cos(ph) * 0.47);
      p.scale.set(1, 0.6, 1); scene.add(p);
    }
    // sulfur gas: pale green-yellow wisps rising off the stone
    const gasMat = new THREE.MeshStandardMaterial({ color: '#D8F08A', emissive: '#A8D83A', emissiveIntensity: 0.45, transparent: true, opacity: 0.75, roughness: 0.4 });
    const gas = [];
    for (let i = 0; i < 30; i++) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.03 + R(i) * 0.045, 14, 10), gasMat);
      g.scale.setScalar(0.001); scene.add(g); gas.push(g);
    }
    const hazeMat = new THREE.MeshBasicMaterial({ color: '#B8D860', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const haze = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), hazeMat);
    scene.add(haze);
    const sGlow = new THREE.PointLight('#C8E860', 0, 2.4, 2); sGlow.position.set(0, 0.6, 0.5); scene.add(sGlow);
    return { scene, stone, gas, haze, hazeMat, sGlow, gasMat };
  })();
  const sRender = (lookAt, extra = {}) => E.render(SG.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const sReset = () => { SG.gas.forEach((g) => g.scale.setScalar(0.001)); SG.hazeMat.opacity = 0; SG.sGlow.intensity = 0; SG.gasMat.opacity = 0.75; SG.stone.rotation.set(0, 0, 0); };

  const reset = () => {
    xReset(); mReset(); kReset(); sReset();
    M.debris.forEach((d) => (d.scale.setScalar(0.001)));
    tonsils.forEach((t) => t.scale.setScalar(0.001)); xStone.scale.setScalar(0.001); xGlow.intensity = 0;
  };

  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• shots
  // 1 Â· HOOK: x-ray head, the tonsils light up, "STONES?" pill
  { const st = cut(0), stonesW = Wd('stones', 0) - st, throatW = Wd('throat', 0) - st;
    add({ id: 'S01', at: st, note: 'x-ray head: the tonsils glow at the back of the throat', draw(lt, d, t, blit) {
      reset();
      const k = eio(clamp(seg(lt, Math.max(0.05, stonesW - 0.35), Math.max(0.6, throatW))));
      // the tonsils light up as the hook lands on the word "stones"
      tonsils.forEach((tn) => tn.scale.setScalar(1));
      xGlow.intensity = 0.3 + 0.7 * k;
      xStone.scale.setScalar(lerp(0.001, 0.55, k));
      aim(V3(0, 1.47, 0.03), lerpV(V3(0.42, 1.62, 1.05), V3(0.3, 1.56, 0.82), eio(lt / d)));
      xRender(V3(0, 1.47, 0.03)); blit();
      pill('STONES?', 540, 400, eob(seg(lt, Math.max(0.2, stonesW + 0.1), stonesW + 0.5)), '#FF8AA0');
      label('YOUR THROAT', 250, 1120, ...screen(V3(0, 1.4, 0.06), cam), eob(seg(lt, Math.max(0.3, throatW - 0.2), throatW + 0.35)));
    } });
    cue(Math.max(st + 0.2, stonesW), 'sparkle', { gain: 0.35 }); }

  // 2 Â· not kidney stones: the stone forms inside the tonsil
  { const st = cut(1), tonsilW = Wd('tonsil', 1) - st;
    add({ id: 'S02', at: st, note: 'x-ray head close: a pale stone sits inside the tonsil', draw(lt, d, t, blit) {
      reset();
      tonsils.forEach((tn) => tn.scale.setScalar(1));
      const k = eio(clamp(seg(lt, 0.1, Math.max(0.7, tonsilW + 0.4))));
      xStone.scale.setScalar(lerp(0.001, 1, k)); xGlow.intensity = 0.9 + 0.4 * k;
      aim(V3(0.04, 1.472, 0.05), lerpV(V3(0.24, 1.52, 0.5), V3(0.16, 1.49, 0.34), eio(lt / d)));
      xRender(V3(0.04, 1.472, 0.05)); blit();
      pill('TONSIL STONE', 540, 1330, eob(seg(lt, Math.max(0.2, tonsilW), tonsilW + 0.45)), '#FFE9B0');
    } });
    cue(Math.max(st + 0.25, tonsilW), 'tock', { gain: 0.3 }); }

  // 3 Â· the tonsils and their crypts (mouth cutaway)
  { const st = cut(2), pocketW = Wd('pockets', 2) - st;
    add({ id: 'S03', at: st, note: 'mouth cutaway: two tonsils with crypt pockets at the back of the throat', draw(lt, d, t, blit) {
      reset();
      aim(V3(0, 0.44, -0.6), lerpV(V3(0, 0.62, 1.55), V3(0, 0.5, 1.2), eio(lt / d)));
      mRender(V3(0, 0.44, -0.6)); blit();
      label('TONSILS', 780, 520, ...screen(V3(0.44, 0.52, -0.72), cam), eob(seg(lt, 0.1, 0.5)));
      pill('CRYPTS', 540, 1250, eob(seg(lt, Math.max(0.25, pocketW - 0.3), pocketW + 0.35)), '#FFB0C0');
    } });
    cue(st + 0.25, 'whoosh', { gain: 0.28 }); }

  // 4 Â· debris falls into the pockets
  { const st = cut(3), stuckW = Wd('stuck', 3) - st;
    add({ id: 'S04', at: st, note: 'mouth cutaway: food, dead cells and bacteria drift into the crypts', draw(lt, d, t, blit) {
      reset();
      M.debris.forEach((b, i) => {
        const k = eio(clamp(seg(lt, 0.1 + i * 0.05, Math.max(0.8, stuckW + 0.3))));
        b.scale.setScalar(lerp(0.001, 1, k));
        b.position.y += Math.sin(lt * 2 + i) * 0.0012;
        b.rotation.y += 0.01;
      });
      aim(V3(0, 0.44, -0.62), lerpV(V3(0.1, 0.58, 1.45), V3(0, 0.46, 1.15), eio(lt / d)));
      mRender(V3(0, 0.44, -0.62)); blit();
      pill('TRAPPED', 540, 1250, eob(seg(lt, Math.max(0.25, stuckW - 0.15), stuckW + 0.4)), '#FFD43B');
    } });
    cue(Math.max(st + 0.3, stuckW), 'whoosh', { gain: 0.3 }); }

  // 5 Â· the biofilm
  { const st = cut(4), filmW = Wd('biofilm', 4) - st;
    add({ id: 'S05', at: st, note: 'macro crypt: debris + bacteria, a sticky biofilm spreads over them', draw(lt, d, t, blit) {
      reset();
      K.bits.forEach((b, i) => b.scale.setScalar(eio(clamp(seg(lt, 0.05 + i * 0.02, 0.5 + i * 0.02)))));
      K.germs.forEach((g, i) => g.scale.setScalar(eio(clamp(seg(lt, 0.15 + i * 0.02, 0.6 + i * 0.02)))));
      K.filmMat.opacity = 0.42 * eio(clamp(seg(lt, Math.max(0.2, filmW - 0.5), Math.max(0.8, filmW + 0.3))));
      aim(V3(0, -0.1, 0.42), lerpV(V3(0.12, 0.06, 1.5), V3(0.05, 0.0, 1.25), eio(lt / d)));
      kRender(V3(0, -0.1, 0.42)); blit();
      pill('BIOFILM', 540, 400, eob(seg(lt, Math.max(0.25, filmW - 0.1), filmW + 0.35)), '#8FF2C8');
    } });
    cue(Math.max(st + 0.3, filmW), 'sparkle', { gain: 0.3 }); }

  // 6 Â· minerals harden
  { const st = cut(5), hardW = Wd('harden', 5) - st;
    add({ id: 'S06', at: st, note: 'macro crypt: mineral crystals appear and lock the debris together', draw(lt, d, t, blit) {
      reset();
      K.bits.forEach((b) => b.scale.setScalar(1));
      K.germs.forEach((g) => g.scale.setScalar(1));
      K.filmMat.opacity = 0.42;
      K.cryst.forEach((c, i) => {
        const k = eio(clamp(seg(lt, 0.05 + i * 0.03, 0.55 + i * 0.03)));
        c.scale.setScalar(k); c.rotation.y += 0.01; c.rotation.x += 0.006;
      });
      aim(V3(0, -0.1, 0.42), lerpV(V3(-0.14, 0.02, 1.45), V3(-0.05, 0.0, 1.2), eio(lt / d)));
      kRender(V3(0, -0.1, 0.42)); blit();
      pill('MINERALS', 540, 400, eob(seg(lt, Math.max(0.2, hardW - 0.2), hardW + 0.35)), '#FFF6E0');
    } });
    cue(Math.max(st + 0.3, hardW), 'tock', { gain: 0.25 }); }

  // 7 Â· the stone forms
  { const st = cut(6), stoneW = Wd('stone', 6) - st;
    add({ id: 'S07', at: st, note: 'macro crypt: the pale crumbly stone grows in the pocket', draw(lt, d, t, blit) {
      reset();
      K.bits.forEach((b) => b.scale.setScalar(1));
      K.germs.forEach((g) => g.scale.setScalar(1));
      K.cryst.forEach((c) => c.scale.setScalar(1));
      const k = eio(clamp(seg(lt, 0.05, Math.max(0.8, stoneW + 0.7))));
      K.stone.scale.setScalar(lerp(0.001, 1, k));
      K.stone.rotation.set(0.1 * lt, 0.25 + 0.25 * lt, 0);
      K.crumbs.forEach((c, i) => c.scale.setScalar(eio(clamp(seg(lt, 0.4 + i * 0.04, 0.9 + i * 0.04)))));
      K.filmMat.opacity = 0.3;
      aim(V3(0, -0.08, 0.44), lerpV(V3(0.1, 0.04, 1.42), V3(0.04, -0.02, 1.18), eio(lt / d)));
      kRender(V3(0, -0.08, 0.44)); blit();
      pill('TONSIL STONE', 540, 400, eob(seg(lt, Math.max(0.25, stoneW), stoneW + 0.4)), '#FFE9B0');
    } });
    cue(Math.max(st + 0.35, stoneW), 'tock', { gain: 0.32 }); }

  // 8 Â· most stay tiny
  { const st = cut(7), noticeW = Wd('notice', 7) - st;
    add({ id: 'S08', at: st, note: 'macro crypt calm: the stone is small and quiet', draw(lt, d, t, blit) {
      reset();
      K.bits.forEach((b) => b.scale.setScalar(1));
      K.cryst.forEach((c) => c.scale.setScalar(1));
      K.stone.scale.setScalar(0.42); K.stone.rotation.y = 0.4 + lt * 0.1;
      aim(V3(0, -0.06, 0.44), lerpV(V3(0.0, 0.02, 1.5), V3(0.0, 0.0, 1.3), eio(lt / d)));
      kRender(V3(0, -0.06, 0.44)); blit();
      pill('USUALLY TINY', 540, 400, eob(seg(lt, Math.max(0.2, noticeW - 0.4), noticeW + 0.3)), '#EAF6FB');
    } });
    cue(Math.max(st + 0.3, noticeW), 'tock', { gain: 0.2 }); }

  // 9 Â· something stuck (x-ray figure)
  { const st = cut(8), stuckW = Wd('stuck', 8) - st;
    add({ id: 'S09', at: st, note: 'x-ray figure: a stone at the throat reads as something stuck', draw(lt, d, t, blit) {
      reset();
      tonsils.forEach((tn) => tn.scale.setScalar(1));
      xStone.scale.setScalar(1);
      xGlow.intensity = 0.95 + 0.25 * Math.sin(lt * 4);
      aim(V3(0, 1.4, 0.02), lerpV(V3(0.5, 1.5, 2.3), V3(0.32, 1.46, 1.95), eio(lt / d)));
      xRender(V3(0, 1.4, 0.02)); blit();
      const [gx, gy] = screen(V3(0.043, 1.472, 0.07), cam);
      ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#FF8AA0'; ctx.lineWidth = 5; ctx.setLineDash([14, 14]);
      ctx.beginPath(); ctx.arc(gx, gy, 90, 0, 7); ctx.stroke(); ctx.restore();
      pill('SOMETHING STUCK', 540, 1150, eob(seg(lt, Math.max(0.2, stuckW - 0.5), stuckW + 0.2)), '#FF8AA0');
    } });
    cue(Math.max(st + 0.3, stuckW), 'tock', { gain: 0.3 }); }

  // 10 Â· then the smell starts
  { const st = cut(9), smellW = Wd('smell', 9) - st;
    add({ id: 'S10', at: st, note: 'macro stone: the stone sits in the dark, smell beat starts', draw(lt, d, t, blit) {
      reset();
      aim(V3(0, 0.02, 0), lerpV(V3(0.5, 0.42, 2.1), V3(0.36, 0.3, 1.85), eio(lt / d)));
      sRender(V3(0, 0.02, 0)); blit();
      pill('THEN THE SMELL', 540, 400, eob(seg(lt, Math.max(0.2, smellW - 0.1), smellW + 0.3)), '#D8F08A');
    } });
    cue(Math.max(st + 0.3, smellW), 'tock', { gain: 0.35 }); }

  // 11 Â· sulfur gases rise
  { const st = cut(10), gasW = Wd('gases', 10) - st;
    add({ id: 'S11', at: st, note: 'macro stone: sulfur gas particles stream off the stone', draw(lt, d, t, blit) {
      reset();
      SG.gas.forEach((g, i) => {
        const k = eio(clamp(seg(lt, 0.05 + i * 0.02, 0.6 + i * 0.02)));
        const ph = (lt * 0.32 + R(i * 2.3)) % 1;
        const a = R(i * 4.1) * 6.28 + lt * 0.5;
        const rr = 0.34 + ph * 0.7;
        g.scale.setScalar(lerp(0.001, 1, k) * (0.6 + ph * 0.9));
        g.position.set(Math.cos(a) * rr * 0.7, -0.15 + ph * 1.5, Math.sin(a) * rr * 0.5 + 0.2);
      });
      SG.gasMat.opacity = 0.75;
      SG.hazeMat.opacity = 0.055 * eio(clamp(seg(lt, 0.1, 1.2)));
      SG.sGlow.intensity = 0.5;
      aim(V3(0, 0.22, 0), lerpV(V3(0.46, 0.5, 2.15), V3(0.34, 0.4, 1.95), eio(lt / d)));
      sRender(V3(0, 0.22, 0)); blit();
      pill('SULFUR GAS', 540, 400, eob(seg(lt, Math.max(0.2, gasW - 0.3), gasW + 0.3)), '#D8F08A');
    } });
    cue(Math.max(st + 0.3, gasW), 'whoosh', { gain: 0.3 }); }

  // 12 Â· hydrogen sulfide / methyl mercaptan
  { const st = cut(11), hW = Wd('sulfide', 11) - st, mW = Wd('methyl', 11) - st;
    add({ id: 'S12', at: st, note: 'macro stone: the two named sulfur compounds', draw(lt, d, t, blit) {
      reset();
      SG.gas.forEach((g, i) => {
        const ph = (lt * 0.28 + R(i * 2.3)) % 1, a = R(i * 4.1) * 6.28 + lt * 0.45, rr = 0.34 + ph * 0.7;
        g.scale.setScalar((0.6 + ph * 0.9));
        g.position.set(Math.cos(a) * rr * 0.7, -0.15 + ph * 1.5, Math.sin(a) * rr * 0.5 + 0.2);
      });
      SG.hazeMat.opacity = 0.07; SG.sGlow.intensity = 0.55;
      aim(V3(0, 0.18, 0), lerpV(V3(-0.42, 0.44, 2.0), V3(-0.3, 0.34, 1.85), eio(lt / d)));
      sRender(V3(0, 0.18, 0)); blit();
      pill('HYDROGEN SULFIDE', 540, 380, eob(seg(lt, Math.max(0.2, hW - 0.1), hW + 0.3)), '#D8F08A');
      pill('METHYL MERCAPTAN', 540, 520, eob(seg(lt, Math.max(0.3, mW), mW + 0.3)), '#EAF6FB');
    } });
    cue(Math.max(st + 0.25, hW), 'tock', { gain: 0.25 });
    cue(Math.max(st + 0.5, mW), 'tock', { gain: 0.25 }); }

  // 13 Â· the breath turns foul
  { const st = cut(12), foulW = Wd('foul', 12) - st;
    add({ id: 'S13', at: st, note: 'macro stone: gas haze thickens, foul-breath pill', draw(lt, d, t, blit) {
      reset();
      SG.gas.forEach((g, i) => {
        const ph = (lt * 0.3 + R(i * 2.3)) % 1, a = R(i * 4.1) * 6.28 + lt * 0.6, rr = 0.34 + ph * 0.8;
        g.scale.setScalar((0.7 + ph * 1.0));
        g.position.set(Math.cos(a) * rr * 0.7, -0.15 + ph * 1.6, Math.sin(a) * rr * 0.5 + 0.2);
      });
      SG.hazeMat.opacity = 0.11 * eio(clamp(seg(lt, 0.05, 1.0)));
      SG.sGlow.intensity = 0.7;
      aim(V3(0, 0.2, 0), lerpV(V3(0.34, 0.44, 2.0), V3(0.22, 0.34, 1.8), eio(lt / d)));
      sRender(V3(0, 0.2, 0)); blit();
      pill('FOUL BREATH', 540, 400, eob(seg(lt, Math.max(0.2, foulW - 0.2), foulW + 0.3)), '#D8F08A');
    } });
    cue(Math.max(st + 0.3, foulW), 'tock', { gain: 0.3 }); }

  // 14 Â· prevalence (x-ray backdrop + 2D bars)
  { const st = cut(13), scanW = Wd('scans', 13) - st;
    add({ id: 'S14', at: st, note: 'x-ray backdrop + prevalence bars: 3 in 10', draw(lt, d, t, blit) {
      reset();
      aim(V3(0, 1.3, 0.02), lerpV(V3(0.42, 1.42, 2.4), V3(0.3, 1.38, 2.1), eio(lt / d)));
      xRender(V3(0, 1.3, 0.02), { exposure: 0.6, bloom: 0.2 }); blit();
      const k = eio(clamp(seg(lt, 0.1, Math.max(0.9, scanW))));
      for (let i = 0; i < 10; i++) {
        const on = i < 3, x = 120 + i * 84, rise = eio(clamp(seg(lt, 0.08 + i * 0.03, 0.4 + i * 0.03)));
        ctx.save(); ctx.globalAlpha = on ? 1 : 0.5;
        ctx.fillStyle = on ? '#4FE8FF' : 'rgba(79,232,255,0.14)';
        ctx.beginPath(); ctx.roundRect(x, 700 + (1 - rise) * 60, 62, 120 * rise, 12); ctx.fill();
        ctx.restore();
      }
      pill('29.6% OF SCANS', 540, 960, eob(seg(lt, Math.max(0.3, scanW - 0.9), scanW - 0.4)), '#4FE8FF');
      pill('3 IN 10', 540, 1100, eob(seg(lt, Math.max(0.5, scanW - 0.5), scanW)), '#EAF6FB');
    } });
    cue(Math.max(st + 0.4, scanW - 0.8), 'tock', { gain: 0.3 }); }

  // 15 Â· most need nothing
  { const st = cut(14), nothingW = Wd('nothing', 14) - st;
    add({ id: 'S15', at: st, note: 'macro crypt calm: most stones need nothing at all', draw(lt, d, t, blit) {
      reset();
      K.bits.forEach((b) => b.scale.setScalar(0.9));
      K.cryst.forEach((c) => c.scale.setScalar(0.7));
      K.stone.scale.setScalar(0.36); K.stone.rotation.y = 0.2 + lt * 0.08;
      aim(V3(0, -0.04, 0.44), lerpV(V3(0.08, 0.02, 1.55), V3(0.0, 0.0, 1.35), eio(lt / d)));
      kRender(V3(0, -0.04, 0.44), { bloom: 0.3 }); blit();
      pill('MOST NEED NOTHING', 540, 400, eob(seg(lt, Math.max(0.2, nothingW - 0.2), nothingW + 0.3)), '#EAF6FB');
    } });
    cue(Math.max(st + 0.3, nothingW), 'tock', { gain: 0.2 }); }

  // 16 Â· recurring ones: surgery is the permanent fix
  { const st = cut(15), surgW = Wd('surgery', 15) - st;
    add({ id: 'S16', at: st, note: 'mouth cutaway: the stone is out, surgery is the permanent fix', draw(lt, d, t, blit) {
      reset();
      const k = eio(clamp(seg(lt, 0.05, Math.max(0.8, surgW + 0.5))));
      M.debris.forEach((b, i) => b.scale.setScalar(0.001));
      aim(V3(0, 0.44, -0.62), lerpV(V3(0, 0.56, 1.4), V3(0, 0.46, 1.15), eio(lt / d)));
      mRender(V3(0, 0.44, -0.62)); blit();
      warning(880, 470, 0.55 * eob(seg(lt, Math.max(0.2, surgW - 0.4), surgW)));
      pill('ENT: PERMANENT FIX', 540, 400, eob(seg(lt, Math.max(0.2, surgW - 0.2), surgW + 0.3)), '#FFD43B');
    } });
    cue(Math.max(st + 0.3, surgW), 'tock', { gain: 0.3 }); }

  // 17 Â· direct question to the viewer
  { const st = cut(16), outW = Wd('out', 16) - st;
    add({ id: 'S17', at: st, note: 'x-ray head: direct question, comment bait', draw(lt, d, t, blit) {
      reset();
      tonsils.forEach((tn) => tn.scale.setScalar(1)); xGlow.intensity = 0.9;
      aim(V3(0, 1.47, 0.03), lerpV(V3(0.26, 1.55, 0.9), V3(0.18, 1.5, 0.78), eio(lt / d)));
      xRender(V3(0, 1.47, 0.03)); blit();
      pill('EVER COUGHED ONE OUT?', 540, 400, eob(seg(lt, Math.max(0.15, outW - 0.35), outW + 0.15)), '#FF8AA0');
    } });
    cue(st + 0.2, 'tock', { gain: 0.2 }); }

  return { shots: S, cues: CUES };
}

