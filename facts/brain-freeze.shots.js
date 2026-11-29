// WHAT HAPPENS INSIDE WHEN YOU GET A BRAIN FREEZE? : shot list (Deep Dive 3D).
// Hook: the brain has no pain receptors, so the pain is not coming from the brain.
// Worlds: table macro (ice cream + hologram brain) -> head cutaway (palate, ICA/ACA junction,
// brain + meninges) -> x-ray figure (forehead pain, referred pain) -> prevalence crowd ->
// palate relief (warm tongue) -> brain at 37 C.
// Sources: ICHD-3 4.5.2; Wake Forest Baptist (ScienceDaily, 2013-05-22); Hensel 2019 Front Neurol;
// Kraya 2020 Cephalalgia; Zierz 2016 J Neurol.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eio, eob, bigText } from './core/lib.js';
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

/** a sphere with soft folds (brain gyri when f is high, scooped ice cream when it is low) */
function folded(r, amp, f, seed = 0) {
  const g = new THREE.SphereGeometry(r, 76, 50);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const th = Math.atan2(n.z, n.x), ph = Math.asin(clamp(n.y, -1, 1));
    const g1 = Math.sin(th * 6 * f + ph * 2 + seed) * Math.sin(ph * 5 * f - th * 1.4);
    const g2 = Math.sin(th * 12 * f - ph * 4 + seed * 2) * Math.sin(ph * 8 * f + th * 2.2);
    v.multiplyScalar(1 + amp * (0.66 * g1 + 0.34 * g2));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
function brainGeo(r = 0.34) { return folded(r, 0.105, 1.2, 0.4); }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const PULL = 1.45;   // portrait 30 deg: visible width ~ 0.301 * distance
  const aim = (target, from, k = PULL) => { cam.position.copy(target.clone().add(from.clone().sub(target).multiplyScalar(k))); cam.lookAt(target); };
  const TLOOK = { aperture: 0.005, maxblur: 0.016, bloom: 0.32, bloomThreshold: 0.55, vignette: 0.6, warm: 0.02 };
  const BLOOK = { aperture: 0.0026, maxblur: 0.013, bloom: 0.48, bloomThreshold: 0.4, vignette: 0.52, warm: -0.02 };
  const XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 };

  // ── world A · table macro (ice cream, cold light) ─────────────────────
  const A = (() => {
    const scene = new THREE.Scene();
    scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1016'); gr.addColorStop(0.6, '#171016'); gr.addColorStop(1, '#2A1A16'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.fog = new THREE.FogExp2('#161016', 0.16);
    scene.add(new THREE.HemisphereLight('#CFE9FF', '#150A0C', 0.7));
    const key = new THREE.DirectionalLight('#FFE9CC', 2.6); key.position.set(1.8, 2.4, 1.6); scene.add(key);
    const rim = new THREE.DirectionalLight('#7FD8FF', 2.2); rim.position.set(-1.8, 1.2, -1.5); scene.add(rim);
    const fill = new THREE.DirectionalLight('#FFD9B0', 0.4); fill.position.set(-1.2, 1.0, 1.8); scene.add(fill);

    const woodTex = canvasTex(1024, 1024, (g, w, h) => {
      for (let i = 0; i < 6; i++) { const l = 54 + (i * 23) % 22; g.fillStyle = `rgb(${l + 24},${l - 8},${l - 22})`; g.fillRect(0, i * h / 6, w, h / 6); g.fillStyle = 'rgba(18,8,4,0.55)'; g.fillRect(0, i * h / 6, w, 4); }
      for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(255,190,130,${0.02 + Math.random() * 0.04})`; g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 220, 2 + Math.random() * 3); }
    }, [2, 2]);
    const backGlow = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, w * 0.55); gr.addColorStop(0, 'rgba(90,150,190,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
    backGlow.position.set(0.1, 0.9, -1.6); scene.add(backGlow);
    const table = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.66, map: woodTex }));
    table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);

    const slate = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.035, 0.92), new THREE.MeshStandardMaterial({ color: '#33363E', roughness: 0.42 }));
    slate.position.set(0.02, 0.018, -0.04); slate.receiveShadow = true; scene.add(slate);

    const bowl = new THREE.Group();
    const bowlMat = new THREE.MeshPhysicalMaterial({ color: '#F3EEE2', roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.19, 0.2, 48, 1, true), bowlMat); shell.position.y = 0.1; bowl.add(shell);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.19, 40), bowlMat); bottom.rotation.x = Math.PI / 2; bottom.position.y = 0.004; bowl.add(bottom);
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.308, 0.012, 10, 56), bowlMat); rimRing.rotation.x = Math.PI / 2; rimRing.position.y = 0.2; bowl.add(rimRing);
    bowl.position.set(-0.18, 0.03, -0.05); scene.add(bowl);

    const creamMat = new THREE.MeshPhysicalMaterial({ color: '#F6E6C8', roughness: 0.62, sheen: 0.85, sheenColor: new THREE.Color('#FFF6E4'), clearcoat: 0.25, clearcoatRoughness: 0.5 });
    const scoop = new THREE.Mesh(folded(0.235, 0.115, 0.55, 1.7), creamMat);
    scoop.scale.set(1.06, 0.94, 1.02); scoop.position.set(-0.18, 0.35, -0.05); scene.add(scoop);
    const scoop2 = new THREE.Mesh(folded(0.155, 0.11, 0.6, 4.1), creamMat);
    scoop2.scale.set(1.05, 0.92, 1.0); scoop2.position.set(-0.01, 0.46, 0.04); scene.add(scoop2);

    const chocMat = new THREE.MeshPhysicalMaterial({ color: '#3A1E12', roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.25 });
    const drizzle = [];
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.5, d = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.055 + R(i) * 0.05, 6, 10), chocMat);
      d.position.set(-0.18 + Math.cos(a) * 0.2, 0.5, -0.05 + Math.sin(a) * 0.2); d.rotation.z = Math.cos(a) * 0.35; scene.add(d); drizzle.push(d);
    }
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 20), chocMat);
    drip.scale.set(1.05, 0.3, 1.05); drip.position.set(-0.18, 0.55, -0.05); scene.add(drip);
    const sauce2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), chocMat);
    sauce2.scale.set(1.1, 0.3, 1.1); sauce2.position.set(-0.01, 0.585, 0.04); scene.add(sauce2);

    const metal = new THREE.MeshStandardMaterial({ color: '#D8DDE4', roughness: 0.2, metalness: 0.92 });
    const spoon = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.34, 6, 12), metal); handle.rotation.z = 0.55; handle.position.set(0.11, 0.02, 0); spoon.add(handle);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 22, 16), metal); head.scale.set(1, 0.26, 1.35); head.position.set(-0.07, 0.1, 0); spoon.add(head);
    spoon.position.set(-0.06, 0.56, 0.12); spoon.rotation.set(0.1, 0.5, 1.15); scene.add(spoon);

    const waffle = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#C98B45'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8A5322'; g.lineWidth = 12;
      for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + h, 0); g.stroke(); }
    }, [2, 2]);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.34, 26, 6, true), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78, map: waffle }));
    cone.position.set(0.33, 0.24, 0.12); cone.rotation.set(0.3, 0.4, 0.42); scene.add(cone);

    const frost = [];
    for (let i = 0; i < 22; i++) {
      const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.005 + R(i) * 0.005), new THREE.MeshBasicMaterial({ color: '#DFF6FF', transparent: true, opacity: 0.4 }));
      f.position.set(-0.4 + R(i * 2.3) * 0.7, 0.28 + R(i * 4.1) * 0.36, -0.3 + R(i * 5.7) * 0.5);
      f.rotation.set(R(i) * 3, R(i * 2) * 3, 0); scene.add(f); frost.push(f);
    }

    // hologram brain above the bowl (the hook)
    const holo = new THREE.Group();
    for (const sx of [-1, 1]) {
      const hg = brainGeo(0.2);
      const w = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: '#7FE8FF', wireframe: true, transparent: true, opacity: 0.38 }));
      const sol = new THREE.Mesh(hg, new THREE.MeshPhysicalMaterial({ color: '#2FA8C8', emissive: '#2FA8C8', emissiveIntensity: 0.6, transparent: true, opacity: 0.16, roughness: 0.4, depthWrite: false }));
      w.scale.set(0.56, 0.86, 1.16); sol.scale.set(0.56, 0.86, 1.16);
      w.position.x = sx * 0.165; sol.position.x = sx * 0.165; holo.add(w, sol);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 10, 60), new THREE.MeshBasicMaterial({ color: '#7FE8FF', transparent: true, opacity: 0.5 }));
    ring.rotation.x = Math.PI / 2; holo.add(ring);
    holo.position.set(0.0, 0.95, -0.02); holo.scale.setScalar(0.95); holo.visible = false; scene.add(holo);

    return { scene, bowl, scoop, scoop2, drizzle, drip, spoon, cone, frost, holo };
  })();
  const aRender = (lookAt, extra = {}) => E.render(A.scene, cam, { ...TLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const aReset = () => {
    A.bowl.visible = true; A.scoop.visible = true; A.scoop2.visible = true;
    A.drizzle.forEach((d) => (d.visible = true)); A.drip.visible = true;
    A.spoon.visible = true; A.cone.visible = true; A.holo.visible = false;
    A.spoon.position.set(-0.06, 0.56, 0.12); A.spoon.rotation.set(0.1, 0.5, 1.15);
  };

  // ── world C · head cutaway (palate -> ICA/ACA junction -> brain) ─────
  const C = (() => {
    const scene = new THREE.Scene();
    scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1B0810'); gr.addColorStop(0.55, '#12040A'); gr.addColorStop(1, '#070204'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    scene.fog = new THREE.FogExp2('#1A070E', 0.12);
    scene.add(new THREE.HemisphereLight('#FFB6C4', '#120306', 0.6));
    const key = new THREE.DirectionalLight('#FFE2E8', 1.7); key.position.set(1.6, 2.2, 2.0); scene.add(key);
    const rim = new THREE.DirectionalLight('#7FD8FF', 1.9); rim.position.set(-1.8, 1.6, -1.7); scene.add(rim);
    const under = new THREE.DirectionalLight('#FF7A8A', 1.1); under.position.set(0.2, -1.4, 1.4); scene.add(under);

    const mouthG = new THREE.Group(); mouthG.visible = false; scene.add(mouthG);
    const roofG = new THREE.Group(); scene.add(roofG);
    const roofMat = new THREE.MeshPhysicalMaterial({ color: '#C4586C', roughness: 0.4, clearcoat: 0.85, clearcoatRoughness: 0.25, side: THREE.DoubleSide, emissive: '#5E1420', emissiveIntensity: 0.35 });
    const roofMesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.32), roofMat);
    roofMesh.scale.set(1.0, 0.55, 1.0); roofMesh.position.set(0, 0.55, 0); roofG.add(roofMesh);
    const roofRidges = [];
    for (let i = 0; i < 6; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.3 + i * 0.13, 0.012, 8, 48, Math.PI * 2), new THREE.MeshStandardMaterial({ color: '#D2737F', roughness: 0.5, emissive: '#6E1E2E', emissiveIntensity: 0.3 }));
      r.rotation.x = Math.PI / 2; r.position.set(0, 0.55 - i * 0.03, 0); roofG.add(r); roofRidges.push(r);
    }
    const roofFrost = [];
    for (let i = 0; i < 34; i++) {
      const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.014 + R(i) * 0.008), new THREE.MeshBasicMaterial({ color: '#E8FBFF' }));
      const a = R(i * 2.1) * 6.28, r = 0.15 + R(i * 3.7) * 0.85;
      f.position.set(Math.cos(a) * r, 0.55 - 0.06 - R(i * 5.3) * 0.12, Math.sin(a) * r * 0.9);
      f.visible = false; roofG.add(f); roofFrost.push(f);
    }
    const roofCold = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#BFEFFF', transparent: true, opacity: 0.34, roughness: 0.05, clearcoat: 1, emissive: '#7FD8FF', emissiveIntensity: 0.8, depthWrite: false }));
    roofCold.scale.set(1.0, 0.4, 1.0); roofCold.position.set(0, 0.62, 0); roofCold.visible = false; roofG.add(roofCold);
    const bigTongue = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), new THREE.MeshPhysicalMaterial({ color: '#D2637A', roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.2, emissive: '#5E1420', emissiveIntensity: 0.25 }));
    bigTongue.scale.set(0.32, 0.09, 0.4); bigTongue.position.set(0, 0.1, 0.12); roofG.add(bigTongue);
    roofG.visible = false;

    // roof of the mouth: a dome, open side down
    const palateMat = new THREE.MeshPhysicalMaterial({
      color: '#C4586C', roughness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.22, side: THREE.DoubleSide, emissive: '#5E1420', emissiveIntensity: 0.3,
      bumpMap: canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 7; i++) { g.strokeStyle = i % 2 ? '#B0B0B0' : '#565656'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, -h * 0.1 + i * 62, 120 + i * 30, 0.35, Math.PI - 0.35); g.stroke(); }
      }), bumpScale: 0.02,
    });
    const palate = new THREE.Mesh(new THREE.SphereGeometry(0.62, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.44), palateMat);
    palate.scale.set(1.0, 0.55, 1.05); palate.position.set(0, 0.1, 0.04); mouthG.add(palate);

    // soft ridges under the dome
    const ridgeMat = new THREE.MeshStandardMaterial({ color: '#D2737F', roughness: 0.5, emissive: '#6E1E2E', emissiveIntensity: 0.22 });
    const ridges = [];
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.17 + i * 0.09, 0.011, 8, 40, Math.PI * 1.25), ridgeMat);
      r.rotation.set(Math.PI / 2, 0, -Math.PI * 0.62); r.position.set(0, 0.25 - i * 0.028, 0.06 + i * 0.02);
      r.scale.set(1, 1, 0.6); mouthG.add(r); ridges.push(r);
    }

    // upper teeth
    const toothMat = new THREE.MeshPhysicalMaterial({ color: '#F6F1E6', roughness: 0.28, clearcoat: 0.8 });
    const teeth = [];
    for (let i = 0; i < 9; i++) {
      const a = -0.86 + i * 0.215, t = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.062, 0.03), toothMat);
      t.position.set(Math.sin(a) * 0.34, 0.185, Math.cos(a) * 0.34 + 0.06); t.rotation.y = a; mouthG.add(t); teeth.push(t);
    }

    const tongueMat = new THREE.MeshPhysicalMaterial({ color: '#D2637A', roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.2, emissive: '#5E1420', emissiveIntensity: 0.25 });
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), tongueMat);
    tongue.scale.set(0.23, 0.07, 0.29); tongue.position.set(0, -0.17, 0.1); mouthG.add(tongue);

    const uvula = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.09, 8, 14), tongueMat);
    uvula.position.set(0, 0.09, -0.34); uvula.rotation.x = 0.2; mouthG.add(uvula);

    const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.8, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: '#7A2434', roughness: 0.55, side: THREE.BackSide, emissive: '#3A0A12', emissiveIntensity: 0.4 }));
    throat.position.set(0, -0.4, -0.33); throat.rotation.x = -0.22; mouthG.add(throat);

    // the cold: a pale wave + frost crystals on the palate
    const cold = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#BFEFFF', transparent: true, opacity: 0.34, roughness: 0.05, clearcoat: 1, emissive: '#7FD8FF', emissiveIntensity: 0.8, depthWrite: false }));
    cold.scale.set(1.2, 0.34, 1.2); cold.position.set(0, 0.34, 0.06); cold.visible = false; mouthG.add(cold);
    const frost = [];
    for (let i = 0; i < 30; i++) {
      const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.012 + R(i) * 0.008), new THREE.MeshBasicMaterial({ color: '#E8FBFF' }));
      const a = R(i * 2.1) * 6.28, r = R(i * 3.7) * 0.42;
      f.position.set(Math.cos(a) * r, 0.16 + R(i * 5.3) * 0.16, Math.sin(a) * r * 1.05 + 0.04);
      f.rotation.set(R(i) * 3, R(i * 2.3) * 3, 0); f.visible = false; mouthG.add(f); frost.push(f);
    }
    mouthG.scale.setScalar(0.62); mouthG.position.y = 0.06;

    // the brain
    const brain = new THREE.Group();
    const bmat = new THREE.MeshPhysicalMaterial({ color: '#D8A9B6', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.38, sheen: 0.7, sheenColor: new THREE.Color('#FFD8E4'), emissive: '#4A1020', emissiveIntensity: 0.3 });
    const bg = brainGeo(0.34);
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(bg, bmat); h.scale.set(0.56, 0.86, 1.16); h.position.set(s * 0.165, 0, 0); brain.add(h);
      const cb = new THREE.Mesh(folded(0.13, 0.06, 1.9, 2.2 + s), bmat); cb.scale.set(1, 0.74, 0.92); cb.position.set(s * 0.085, -0.17, -0.24); brain.add(cb);
    }
    const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.2, 8, 16), bmat);
    stem.position.set(0, -0.34, -0.08); stem.rotation.x = -0.22; brain.add(stem);
    brain.position.set(0, 1.06, -0.02); scene.add(brain);

    const menMat = new THREE.MeshPhysicalMaterial({ color: '#BFE9FF', emissive: '#5FD8FF', emissiveIntensity: 0.35, transparent: true, opacity: 0.14, roughness: 0.1, clearcoat: 1, depthWrite: false, side: THREE.FrontSide });
    const men = brain.clone(true);
    men.traverse((o) => { if (o.isMesh) o.material = menMat; });
    men.scale.setScalar(1.055); men.position.copy(brain.position); scene.add(men);

    // the arteries: internal carotid up, anterior cerebral forward over the brain
    const J = V3(0.0, 0.60, -0.02);
    const icaPts = [V3(0.17, -0.95, 0.02), V3(0.17, -0.55, 0.03), V3(0.13, -0.12, 0.05), V3(0.06, 0.28, 0.03), V3(0.02, 0.5, 0.0), J];
    const acaPts = [J, V3(-0.02, 0.72, 0.06), V3(0.02, 0.82, 0.16), V3(0.06, 0.9, 0.3), V3(0.04, 0.96, 0.42)];
    const mcaPts = [J, V3(0.14, 0.68, 0.08), V3(0.24, 0.74, 0.16), V3(0.3, 0.78, 0.24)];
    const artMat = new THREE.MeshPhysicalMaterial({ color: '#C8203A', emissive: '#8A0A18', emissiveIntensity: 1.0, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.18 });
    const glowMat = new THREE.MeshBasicMaterial({ color: '#FF5A6E', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false });
    const makeArt = (pts, rad) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 72, rad, 14, false); geo.translate(-J.x, -J.y, -J.z);
      const g2 = new THREE.TubeGeometry(curve, 72, rad * 1.5, 12, false); g2.translate(-J.x, -J.y, -J.z);
      const m = new THREE.Mesh(geo, artMat); const gl = new THREE.Mesh(g2, glowMat);
      const grp = new THREE.Group(); grp.position.copy(J); grp.add(m, gl); scene.add(grp);
      return { grp, curve, m, gl };
    };
    const ica = makeArt(icaPts, 0.05), aca = makeArt(acaPts, 0.042), mca = makeArt(mcaPts, 0.032);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.058, 24, 18), artMat); node.position.copy(J); scene.add(node);
    const nodeGlow = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), glowMat); nodeGlow.position.copy(J); scene.add(nodeGlow);

    // blood cells running up the carotid and into the brain
    const flow = [];
    const flowMat = new THREE.MeshStandardMaterial({ color: '#FF6A7A', emissive: '#FF2A44', emissiveIntensity: 1.1, roughness: 0.3 });
    for (let i = 0; i < 22; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 9), flowMat);
      b.scale.set(1, 1, 0.55); scene.add(b); flow.push(b);
    }

    const arts = (on) => { ica.grp.visible = on; aca.grp.visible = on; mca.grp.visible = on; node.visible = on; nodeGlow.visible = on; flow.forEach((b) => (b.visible = on)); men.visible = on; };
    const roof = (on) => { roofG.visible = on; };
    const mouth = (on) => { mouthG.visible = on; };
    return { scene, mouthG, roofG, roof, roofCold, roofFrost, bigTongue, palate, ridges, teeth, tongue, uvula, throat, cold, frost, brain, men, menMat, ica, aca, mca, node, nodeGlow, flow, J, arts, roof, mouth };
  })();
  const cRender = (lookAt, extra = {}) => E.render(C.scene, cam, { ...BLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const cReset = (lt = 0, flowSpeed = 1, pulse = 0) => {
    C.ica.grp.scale.setScalar(1 + 0.16 * pulse); C.aca.grp.scale.setScalar(1 + 0.16 * pulse);
    C.mca.grp.scale.setScalar(1 + 0.16 * pulse); C.nodeGlow.scale.setScalar(1 + 0.5 * Math.max(0, pulse));
    C.men.scale.setScalar(1.055 + 0.035 * Math.max(0, pulse));
    C.menMat.opacity = 0.14 + 0.16 * Math.max(0, pulse);
    C.brain.position.y = 1.06 + 0.006 * Math.sin(lt * 2.2);
    C.flow.forEach((b, i) => {
      const k = ((lt * flowSpeed * 0.32 + i / C.flow.length) % 1);
      const p = k < 0.62 ? C.ica.curve.getPointAt(k / 0.62) : C.aca.curve.getPointAt((k - 0.62) / 0.38);
      b.position.copy(p); b.rotation.set(k * 6, k * 4, 0);
    });
  };

  const arts = (on) => { C.ica.grp.visible = on; C.aca.grp.visible = on; C.mca.grp.visible = on; C.node.visible = on; C.nodeGlow.visible = on; C.flow.forEach((b) => (b.visible = on)); C.men.visible = on; };
  const roof = (on) => { C.roofG.visible = on; };
  const mouth = (on) => { C.mouthG.visible = on; };

  // ── world D · x-ray figure + crowd ──────────────────────────────────
  const X = SETS.xrayStage(E), xh = new Human({ face: false }), xmat = SETS.xrayMaterial(); xh.setAllMaterial(xmat);
  X.scene.add(xh.group);
  const fglow = new THREE.PointLight('#FF3A4A', 0, 1.2, 2); fglow.position.set(0, 1.64, 0.12); X.scene.add(fglow);
  const xRender = (lookAt, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(lookAt), ...extra });
  const xReset = () => {
    xh.group.visible = true;
    xh.pose({ spine: [2, 0, 0], head: [0, 0, 0], lid: 0.35, shL: [6, 0, 5], shR: [6, 0, 5], elL: 14, elR: 14 });
    fglow.intensity = 0;
  };

  const crowd = new THREE.Group(); X.scene.add(crowd);
  const litMat = new THREE.MeshStandardMaterial({ color: '#4FE8FF', emissive: '#1FA8C8', emissiveIntensity: 0.65, roughness: 0.3, transparent: true, opacity: 0.95 });
  const dimMat = new THREE.MeshStandardMaterial({ color: '#1C3A4A', emissive: '#0E2230', emissiveIntensity: 0.45, roughness: 0.6, transparent: true, opacity: 0.7 });
  const bodies = [];
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 14), dimMat); body.position.y = 0.32;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 14), dimMat); head.position.y = 0.49;
    g.add(body, head); g.scale.setScalar(1.15);
    g.position.set((i % 4 - 1.5) * 0.19, 0, i < 4 ? 0.12 : -0.12);
    crowd.add(g); bodies.push({ g, body, head });
  }
  crowd.visible = false;
  const crowdLit = (n) => bodies.forEach((b, i) => { const m = i < n ? litMat : dimMat; b.body.material = m; b.head.material = m; });

  const reset = () => { aReset(); cReset(0, 1, 0); xReset(); C.cold.visible = false; C.frost.forEach((f) => (f.visible = false)); C.roofCold.visible = false; C.roofFrost.forEach((f) => (f.visible = false)); C.roofG.visible = false; C.mouthG.visible = false; C.arts(false); crowd.visible = false; crowdLit(0); };

  // ─────────────────────────────────────────────────────────── shots ───
  // 1 · HOOK: ice cream on the table, hologram brain rises, PAIN: 0
  { const st = cut(0), pain = Wd('pain', 0) - st, rec = Wd('receptors', 0) - st;
    add({ id: 'S01', at: st, note: 'table macro: ice cream + hologram brain, PAIN: 0', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      const rise = eio(clamp(seg(lt, Math.max(0.1, pain - 0.5), Math.max(0.7, rec))));
      A.holo.visible = rise > 0.01;
      A.holo.position.set(0.0, lerp(0.78, 1.02, rise), -0.02);
      A.holo.scale.setScalar(0.5 + 0.4 * rise);
      A.holo.rotation.y = 0.3 + lt * 0.35;
      A.frost.forEach((f, i) => { f.position.y = 0.3 + ((R(i * 4.1) * 0.42 + lt * 0.05) % 0.42); });
      aim(V3(-0.04, 0.46, 0.0), lerpV(V3(0.3, 0.88, 2.3), V3(0.2, 0.82, 2.1), eio(lt / d)));
      aRender(V3(-0.04, 0.46, 0.0)); blit();
      pill('PAIN: 0', 300, 300, eob(seg(lt, Math.max(0.25, pain + 0.15), pain + 0.55)), '#7FE8FF');
      label('YOUR BRAIN', 810, 640, ...screen(V3(0.02, 1.0, 0.0), cam), eob(seg(lt, Math.max(0.3, rec - 0.2), rec + 0.4)));
    } });
    cue(Math.max(st + 0.2, pain), 'sparkle', { gain: 0.4 }); }

  // 2 · the brain itself feels nothing
  { const st = cut(1), hurting = Wd('hurting', 1) - st;
    add({ id: 'S02', at: st, note: 'brain macro: brain alone, no pain signal inside', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      cReset(lt, 1.1, 0);
      aim(V3(0, 1.06, -0.02), lerpV(V3(0.62, 1.3, 1.75), V3(0.42, 1.2, 1.5), eio(lt / d)));
      cRender(V3(0, 1.06, -0.02)); blit();
      const [hx, hy] = screen(V3(0, 1.06, 0), cam);
      ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = '#7FE8FF'; ctx.lineWidth = 5; ctx.setLineDash([14, 14]);
      ctx.beginPath(); ctx.arc(hx, hy, 300, 0, 7); ctx.stroke(); ctx.restore();
      pill('NO PAIN INSIDE', 540, 1330, eob(seg(lt, Math.max(0.25, hurting - 0.15), hurting + 0.45)), '#7FE8FF');
    } });
    cue(Math.max(st + 0.2, hurting), 'tock', { gain: 0.35 }); }

  // 3 · it starts on the roof of the mouth
  { const st = cut(2), roofW = Wd('roof', 2) - st;
    add({ id: 'S03', at: st, note: 'palate macro: roof of the mouth, push up under the dome', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(true);
      aim(V3(0, 0.5, 0.0), lerpV(V3(0.05, -0.35, 1.2), V3(0.0, -0.2, 0.95), eio(lt / d)));
      cRender(V3(0, 0.5, 0.0)); blit();
      label('YOUR PALATE', 800, 500, ...screen(V3(0.12, 0.55, 0.2), cam), eob(seg(lt, Math.max(0.2, roofW), roofW + 0.45)));
    } });
    cue(Math.max(st + 0.2, roofW), 'whoosh', { gain: 0.3 }); }

  // 4 · ice cream hits the palate: the cold wave + frost
  { const st = cut(3), palateW = Wd('palate', 3) - st;
    add({ id: 'S04', at: st, note: 'palate macro: cold wave floods the palate, frost crystals appear', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(true);
      const k = eio(clamp(seg(lt, 0.05, Math.max(0.55, palateW + 0.45))));
      C.roofCold.visible = true;
      C.roofCold.position.set(0, lerp(0.7, 0.5, k), 0);
      C.roofCold.scale.set(1.0 - 0.05 * k, 0.4 + 0.3 * k, 1.0 - 0.05 * k);
      C.roofCold.material.opacity = 0.42 * (1 - 0.4 * k);
      C.roofFrost.forEach((f, i) => { f.visible = i / C.roofFrost.length < k; if (f.visible) f.scale.setScalar(0.7 + 0.5 * Math.sin(lt * 3 + i)); });
      aim(V3(0, 0.5, 0.0), lerpV(V3(0.05, -0.3, 1.1), V3(0.0, -0.15, 0.85), eio(lt / d)));
      cRender(V3(0, 0.5, 0.0), { bloom: 0.7, bloomThreshold: 0.35 }); blit();
      pill('COLD HITS THE PALATE', 540, 1330, eob(seg(lt, Math.max(0.2, palateW - 0.2), palateW + 0.4)), '#7FE8FF');
    } });
    cue(Math.max(st + 0.15, palateW - 0.3), 'sizzle', { dur: 0.9, gain: 0.3 }); }

  // 5 · at the back of the throat, two arteries meet
  { const st = cut(4), art = Wd('arteries', 4) - st, meet = Wd('meet', 4) - st;
    add({ id: 'S05', at: st, note: 'head cutaway: carotid rises, anterior cerebral branches off, junction node', draw(lt, d, t, blit) {
      reset(); C.arts(true); C.roof(false);
      C.mouth(false);
      cReset(lt, 1.0, 0);
      aim(V3(0.02, 0.58, 0.0), lerpV(V3(0.5, 0.42, 1.6), V3(0.3, 0.5, 1.32), eio(lt / d)));
      cRender(V3(0.02, 0.58, 0.0), { bloom: 0.6, bloomThreshold: 0.4 }); blit();
      label('TWO ARTERIES', 800, 470, ...screen(C.J, cam), eob(seg(lt, Math.max(0.2, art), art + 0.4)));
      pill('THEY MEET HERE', 540, 1330, eob(seg(lt, Math.max(0.25, meet - 0.15), meet + 0.4)), '#FF8A8A');
    } });
    cue(Math.max(st + 0.2, art), 'tock', { gain: 0.4 }); }

  // 6 · cold makes them squeeze, then flood open
  { const st = cut(5), sq = Wd('squeeze', 5) - st, fl = Wd('flood', 5) - st;
    add({ id: 'S06', at: st, note: 'artery macro: the vessel pinches shut, then floods wide open', draw(lt, d, t, blit) {
      reset(); C.arts(true); C.roof(false);
      C.mouth(false);
      const pinch = eio(clamp(seg(lt, 0.1, Math.max(0.5, sq + 0.15))));
      const open = eio(clamp(seg(lt, Math.max(0.4, fl - 0.1), fl + 0.45)));
      const pulse = -0.28 * pinch + 0.34 * open;
      cReset(lt, 1.0, pulse);
      aim(C.J, lerpV(V3(0.2, 0.66, 0.82), V3(0.1, 0.62, 0.68), eio(lt / d)));
      cRender(C.J, { bloom: 0.75, bloomThreshold: 0.34 }); blit();
      pill('SQUEEZE', 540, 1180, eob(seg(lt, Math.max(0.2, sq), sq + 0.3)), '#7FE8FF');
      pill('THEN FLOOD', 540, 1330, eob(seg(lt, Math.max(0.25, fl), fl + 0.4)), '#FF8A8A');
    } });
    cue(Math.max(st + 0.2, sq), 'thud', { gain: 0.4 }); cue(Math.max(st + 0.3, fl), 'whoosh', { gain: 0.4 }); }

  // 7 · blood flow to the brain jumps
  { const st = cut(6), jump = Wd('jumps', 6) - st;
    add({ id: 'S07', at: st, note: 'artery macro: blood cells race up the carotid toward the brain', draw(lt, d, t, blit) {
      reset(); C.arts(true); C.roof(false);
      C.mouth(false);
      cReset(lt, 1.0 + 3.2 * eio(clamp(seg(lt, 0.05, Math.max(0.5, jump + 0.4)))), 0.12);
      aim(V3(0.02, 0.72, 0.0), lerpV(V3(0.06, 0.24, 0.6), V3(0.0, 0.42, 0.46), eio(lt / d)));
      cRender(V3(0.02, 0.72, 0.0), { bloom: 0.8, bloomThreshold: 0.3 }); blit();
      pill('BLOOD FLOW', 540, 1180, eob(seg(lt, 0.15, 0.45)), '#FF8A8A');
      pill('JUMPS', 540, 1330, eob(seg(lt, Math.max(0.2, jump - 0.1), jump + 0.35)), '#FFD43B');
    } });
    cue(Math.max(st + 0.2, jump), 'whoosh', { gain: 0.45 }); }

  // 8 · the meninges feel that stretch
  { const st = cut(7), men = Wd('meninges', 7) - st, str = Wd('stretch', 7) - st;
    add({ id: 'S08', at: st, note: 'brain macro: the meninges glow and stretch, pain rings radiate', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false); C.men.visible = true;
      const k = eio(clamp(seg(lt, Math.max(0.1, str - 0.35), Math.max(0.6, str + 0.5))));
      cReset(lt, 1.4, 0.55 * k);
      aim(V3(0, 1.06, -0.02), lerpV(V3(0.75, 1.35, 1.85), V3(0.5, 1.2, 1.55), eio(lt / d)));
      cRender(V3(0, 1.06, -0.02), { bloom: 0.7, bloomThreshold: 0.35 }); blit();
      const [hx, hy] = screen(V3(0, 1.06, 0), cam);
      ctx.save(); ctx.globalAlpha = 0.55 * k;
      for (let i = 0; i < 3; i++) { const r = 260 + i * 90 + 40 * Math.sin(lt * 3 + i); ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.strokeStyle = '#FF8A8A'; ctx.lineWidth = 5 - i; ctx.stroke(); }
      ctx.restore();
      label('MENINGES', 800, 480, ...screen(V3(0.1, 1.2, 0.1), cam), eob(seg(lt, Math.max(0.15, men), men + 0.4)));
      pill('STRETCH = PAIN', 540, 1330, eob(seg(lt, Math.max(0.25, str), str + 0.4)), '#FF8A8A');
    } });
    cue(Math.max(st + 0.2, str), 'alarm', { dur: 0.7, gain: 0.32 }); }

  // 9 · the pain lands in the forehead (x-ray figure)
  { const st = cut(8), fore = Wd('forehead', 8) - st;
    add({ id: 'S09', at: st, note: 'x-ray: figure grips its head, red glow on the forehead', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      const k = eio(clamp(seg(lt, 0.1, Math.max(0.6, fore + 0.35))));
      xh.pose({ spine: [4 + 6 * k, 0, 0], head: [-6 * k, 0, 0], lid: 0.55, shL: [58, 0, 34], shR: [58, 0, 34], elL: 118, elR: 118 });
      fglow.intensity = 2.2 * k;
      aim(V3(0, 1.4, 0), lerpV(V3(0.62, 1.6, 2.0), V3(0.4, 1.5, 1.7), eio(lt / d)), 1.22);
      xRender(V3(0, 1.4, 0), { bloom: 0.7, bloomThreshold: 0.36 }); blit();
      const [hx, hy] = screen(V3(0, 1.66, 0.1), cam);
      const gr = ctx.createRadialGradient(hx, hy, 8, hx, hy, 200);
      gr.addColorStop(0, `rgba(255,70,84,${0.8 * k})`); gr.addColorStop(1, 'rgba(255,70,84,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hx, hy, 200, 0, 7); ctx.fill();
      warning(275, 330, 0.55 * k);
      pill('PAIN LANDS HERE', 540, 1330, eob(seg(lt, Math.max(0.2, fore - 0.15), fore + 0.4)), '#FF8A8A');
    } });
    cue(Math.max(st + 0.2, fore), 'alarm', { dur: 0.9, gain: 0.4 }); }

  // 10 · that's referred pain: a line from the palate to the forehead
  { const st = cut(9), ref = Wd('referred', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray: dashed line from palate to forehead, REFERRED PAIN', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      const k = eio(clamp(seg(lt, Math.max(0.1, ref - 0.3), Math.max(0.55, ref + 0.5))));
      xh.pose({ spine: [4, 0, 0], head: [0, 0, 0], lid: 0.4, shL: [40, 0, 26], shR: [40, 0, 26], elL: 96, elR: 96 });
      fglow.intensity = 1.6;
      aim(V3(0, 1.32, 0), lerpV(V3(0.5, 1.55, 2.05), V3(0.34, 1.46, 1.78), eio(lt / d)), 1.22);
      xRender(V3(0, 1.32, 0)); blit();
      const [ax, ay] = screen(V3(0, 1.44, 0.09), cam);
      const [bx, by] = screen(V3(0, 1.66, 0.1), cam);
      ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#FF8A8A'; ctx.lineWidth = 7; ctx.setLineDash([20, 16]); ctx.lineDashOffset = -lt * 90;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.arc(ax, ay, 12, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(bx, by, 12, 0, 7); ctx.fill();
      ctx.restore();
      pill('REFERRED PAIN', 540, 1330, eob(seg(lt, Math.max(0.2, ref), ref + 0.4)), '#FFD43B');
    } });
    cue(Math.max(st + 0.2, ref), 'tock', { gain: 0.4 }); }

  // 11 · it usually lasts under thirty seconds
  { const st = cut(10), thirty = Wd('thirty', 10) - st;
    add({ id: 'S11', at: st, note: 'brain macro: a 30 second ring drains fast', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      cReset(lt, 1.2, 0.06);
      aim(V3(0, 1.06, -0.02), lerpV(V3(-0.7, 1.3, 1.75), V3(-0.5, 1.2, 1.55), eio(lt / d)));
      cRender(V3(0, 1.06, -0.02)); blit();
      const k = clamp(seg(lt, Math.max(0.15, thirty - 0.55), Math.max(0.8, thirty + 0.75)));
      ctx.save(); ctx.translate(800, 520);
      ctx.beginPath(); ctx.arc(0, 0, 104, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 16; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 104, -Math.PI / 2, -Math.PI / 2 + (1 - k) * Math.PI * 2); ctx.strokeStyle = '#7FE8FF'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
      bigText(`${Math.max(0, Math.round(30 * (1 - k)))}s`, 800, 520, 76, '#FFFFFF');
      pill('USUALLY UNDER 30s', 540, 1330, eob(seg(lt, Math.max(0.2, thirty - 0.2), thirty + 0.4)), '#7FE8FF');
    } });
    cue(Math.max(st + 0.2, thirty), 'tock', { gain: 0.3 }); }

  // 12 · about half of adults get it
  { const st = cut(11), half = Wd('half', 11) - st;
    add({ id: 'S12', at: st, note: 'x-ray stage: 5 of 10 figures lit, 51% of adults', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      crowd.visible = true; xh.group.visible = false;
      const k = eio(clamp(seg(lt, Math.max(0.05, half - 0.55), Math.max(0.5, half + 0.35))));
      crowdLit(Math.round(5 * k));
      aim(V3(0, 0.34, 0), lerpV(V3(0.12, 0.6, 2.6), V3(0.04, 0.55, 2.4), eio(lt / d)));
      xRender(V3(0, 0.36, 0)); blit();
      pill('51% OF ADULTS', 540, 1330, eob(seg(lt, Math.max(0.2, half), half + 0.4)), '#7FE8FF');
    } });
    cue(Math.max(st + 0.2, half), 'pop', { gain: 0.4 }); }

  // 13 · kids get it even more
  { const st = cut(12), kids = Wd('kids', 12) - st;
    add({ id: 'S13', at: st, note: 'x-ray stage: 6 of 10 figures lit, 62% of kids', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      crowd.visible = true; xh.group.visible = false;
      const k = eio(clamp(seg(lt, Math.max(0.05, kids - 0.4), Math.max(0.45, kids + 0.35))));
      crowdLit(5 + Math.round(k));
      aim(V3(0, 0.34, 0), lerpV(V3(-0.1, 0.58, 2.55), V3(0, 0.54, 2.35), eio(lt / d)));
      xRender(V3(0, 0.36, 0)); blit();
      pill('62% OF KIDS', 540, 1330, eob(seg(lt, Math.max(0.2, kids), kids + 0.4)), '#FFD43B');
    } });
    cue(Math.max(st + 0.2, kids), 'pop', { gain: 0.4 }); }

  // 14 · press your warm tongue to your palate
  { const st = cut(13), tongueW = Wd('tongue', 13) - st;
    add({ id: 'S14', at: st, note: 'palate macro: the tongue presses up, frost melts, cold turns warm', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(true);
      const k = eio(clamp(seg(lt, 0.1, Math.max(0.7, tongueW + 0.45))));
      C.bigTongue.position.y = lerp(0.1, 0.42, k);
      C.bigTongue.scale.set(0.32, 0.09 + 0.04 * k, 0.4);
      C.roofCold.visible = k < 0.6; C.roofCold.material.opacity = 0.3 * (1 - k);
      C.roofFrost.forEach((f, i) => { f.visible = i / C.roofFrost.length > k * 0.9; });
      C.roofRidges && C.roofRidges.forEach((r) => (r.material.emissiveIntensity = 0.3 + 0.3 * k));
      aim(V3(0, 0.3, 0.1), lerpV(V3(0.1, -0.3, 1.4), V3(0.0, -0.15, 1.05), eio(lt / d)));
      cRender(V3(0, 0.3, 0.1), { warm: 0.06, bloom: 0.5, bloomThreshold: 0.45 }); blit();
      pill('WARM TONGUE', 540, 1180, eob(seg(lt, Math.max(0.2, tongueW - 0.2), tongueW + 0.4)), '#FFD43B');
      pill('ON THE PALATE', 540, 1330, eob(seg(lt, Math.max(0.3, tongueW + 0.4), tongueW + 0.8)), '#FFD43B');
    } });
    cue(Math.max(st + 0.2, tongueW), 'bubbles', { dur: 0.8, gain: 0.3 }); }

  // 15 · your brain was never freezing (37.0 C, pull out)
  { const st = cut(14), frz = Wd('freezing', 14) - st;
    add({ id: 'S15', at: st, note: 'brain macro: 37.0 C steady, pull back, end on the brain', draw(lt, d, t, blit) {
      reset(); C.arts(false); C.roof(false);
      cReset(lt, 1.0, 0.04);
      aim(V3(0, 1.06, -0.02), lerpV(V3(0.35, 1.28, 1.95), V3(0.15, 1.16, 2.45), eio(lt / d)));
      cRender(V3(0, 1.06, -0.02)); blit();
      pill('37.0 °C', 540, 1180, eob(seg(lt, 0.12, 0.42)), '#7CF29A');
      pill('NEVER FREEZING', 540, 1330, eob(seg(lt, Math.max(0.2, frz - 0.2), frz + 0.45)), '#7CF29A');
    } });
    cue(Math.max(st + 0.2, frz), 'sparkle', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
