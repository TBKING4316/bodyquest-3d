// WHAT HAPPENS IF YOU EAT TOO MUCH BLACK LICORICE? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Omar 2012 Ther Adv Endocrinol Metab (PMID 23185686); Sabbadin 2019 Front Endocrinol (PMID 31379750);
// Nazari 2017 Phytother Res (PMID 28833680); Penninkilampi 2017 J Hum Hypertens (PMID 28660884);
// Hautaniemi 2017 Sci Rep (PMID 28887501); Smedegaard 2019 Endocrinol Diabetes Metab Case Rep (PMID 31829973);
// Han & Park 2023 J Korean Med Sci (PMID 36974404); Kwon 2020 Medicine (PMID 32791684);
// Je 2025 Clin Case Rep (PMID 39807221); Benge 2020 Cureus (PMID 33391895); Erkus 2016 Turk Kardiyol Dern Ars (PMID 27138313).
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
function darkScene(bg = '#050A12') {
  const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.fog = new THREE.Fog(bg, 4.0, 10.0);
  s.add(new THREE.HemisphereLight('#9FD9FF', '#04070D', 0.5));
  const key = new THREE.DirectionalLight('#DFF6FF', 1.25); key.position.set(1.6, 2.2, 2.6); s.add(key);
  const rim = new THREE.DirectionalLight('#4FD1E8', 0.85); rim.position.set(-2.2, 0.6, -2.0); s.add(rim);
  return s;
}

// ───────────────────────────── THE X-RAY BODY (glass torso, head, kidneys, adrenals, heart, arteries) ─────────────────────────────
function buildBody() {
  const scene = darkScene('#04070E');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  const headGlass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.18, emissive: '#0E4052', emissiveIntensity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.16 });
  const kidneyM = new THREE.MeshStandardMaterial({ color: '#FFB347', roughness: 0.38, emissive: '#B85C00', emissiveIntensity: 0.8 });
  const adrenalM = new THREE.MeshStandardMaterial({ color: '#FF9D2E', roughness: 0.4, emissive: '#C26000', emissiveIntensity: 0.9 });
  const ureterM = new THREE.MeshStandardMaterial({ color: '#F2C36B', roughness: 0.45, emissive: '#7A4A00', emissiveIntensity: 0.4 });
  const bladderM = new THREE.MeshPhysicalMaterial({ color: '#E7C979', roughness: 0.4, transparent: true, opacity: 0.55, emissive: '#8A6A00', emissiveIntensity: 0.25 });
  const heartM = new THREE.MeshPhysicalMaterial({ color: '#E8485E', roughness: 0.32, clearcoat: 0.7, emissive: '#8A0F20', emissiveIntensity: 0.55 });
  const vesselM = new THREE.MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.4, emissive: '#B32020', emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
  const BRAIN0 = new THREE.Color('#E89AAC'), BRAIN_E0 = new THREE.Color('#A13A50');
  const brainM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.5, emissive: '#A13A50', emissiveIntensity: 0.22 });
  const goldM = new THREE.MeshStandardMaterial({ color: '#FFD43B', roughness: 0.25, metalness: 0.3, emissive: '#C98A00', emissiveIntensity: 1.4, transparent: true, opacity: 0.95 });
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#7FE8FF', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.6, emissive: '#1B7898', emissiveIntensity: 0.7 });
  const cortM = new THREE.MeshStandardMaterial({ color: '#FF9A3D', roughness: 0.3, emissive: '#D86400', emissiveIntensity: 1.5, transparent: true, opacity: 0.95 });
  const potM = new THREE.MeshStandardMaterial({ color: '#5BE08A', roughness: 0.3, emissive: '#1E9A52', emissiveIntensity: 1.4, transparent: true, opacity: 0.95 });
  const enzM = new THREE.MeshStandardMaterial({ color: '#4FD1E8', roughness: 0.3, emissive: '#1B8CA8', emissiveIntensity: 1.2, transparent: true, opacity: 0.95 });

  const group = new THREE.Group(); scene.add(group);

  // glass torso + neck + head
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.66, 16, 40), glass); shell.position.y = 0.14; shell.scale.set(1.15, 1.0, 0.70); group.add(shell);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.18, 20, 1, true), headGlass); neck.position.set(0, 0.85, 0); group.add(neck);
  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.20, 32, 26), headGlass); headShell.position.set(0, 1.06, 0); headShell.scale.set(0.95, 1.08, 0.92); group.add(headShell);

  // spine, vertebrae, ribs
  const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.80, 8, 18), bone); spine.position.set(0, 0.16, -0.17); group.add(spine);
  for (let i = 0; i < 9; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), bone); v.position.set(0, 0.53 - i * 0.092, -0.17); group.add(v); }
  for (let i = 0; i < 5; i++) {
    const y = 0.44 - i * 0.105, r = 0.185 + i * 0.016;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0068, 8, 44), bone);
    rib.position.set(0, y, -0.06); rib.rotation.set(Math.PI / 2 + 0.06, 0, 0); rib.scale.set(1.0, 0.62, 1.0); group.add(rib);
  }
  const clav = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.28, 6, 10), bone); clav.rotation.z = Math.PI / 2; clav.position.set(0, 0.62, 0.05); group.add(clav);

  // simple brain inside the glass head
  const brainG = new THREE.Group(); brainG.position.set(0, 1.06, 0); group.add(brainG);
  const brain1 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 22), brainM); brain1.scale.set(0.95, 1.02, 0.85); brain1.position.set(0, 0.015, 0); brainG.add(brain1);
  const gyriM = new THREE.MeshStandardMaterial({ color: '#7E3348', roughness: 0.75, emissive: '#2A0A14', emissiveIntensity: 0.18 });
  for (let i = 0; i < 7; i++) {
    const lat = -0.6 + i * 0.2, pts = [];
    for (let j = 0; j <= 6; j++) { const lon = -1.0 + j * 0.33, cl = Math.cos(lat + 0.1 * Math.sin(j * 2 + i)), cx = Math.sin(lon) * cl, cy = Math.sin(lat + 0.1 * Math.sin(j * 2 + i)), cz = Math.cos(lon) * cl; pts.push(V3(cx * 0.128, 0.015 + cy * 0.138, cz * 0.115)); }
    brainG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false), 24, 0.005, 6, false), gyriM));
  }

  // kidneys + adrenal glands + ureters + bladder
  const kidL = new THREE.Group(), kidR = new THREE.Group();
  const enz = [];
  for (const [g, s] of [[kidL, -1], [kidR, 1]]) {
    g.position.set(s * 0.155, -0.085, 0.0);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 18), kidneyM); k.scale.set(0.62, 1.25, 0.62); k.rotation.z = s * 0.28; g.add(k);
    const ad = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), adrenalM); ad.scale.set(1.0, 0.7, 0.9); ad.position.set(s * 0.045, 0.088, 0.0); g.add(ad);
    // enzyme chips on the kidney surface: cyan when active, red when blocked
    for (let i = 0; i < 3; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), enzM); e.position.set((i - 1) * 0.03, 0.02 + (i % 2) * 0.04, 0.036); g.add(e); enz.push(e); }
    group.add(g);
  }
  group.add(tube([V3(-0.13, -0.145, 0.0), V3(-0.07, -0.32, 0.01), V3(-0.025, -0.455, 0.02)], 0.008, ureterM));
  group.add(tube([V3(0.13, -0.145, 0.0), V3(0.07, -0.32, 0.01), V3(0.025, -0.455, 0.02)], 0.008, ureterM));
  const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 16), bladderM); bladder.position.set(0, -0.48, 0.02); bladder.scale.set(1, 0.85, 0.85); group.add(bladder);

  // heart
  const heartG = new THREE.Group(); heartG.position.set(0.07, 0.29, 0.04); heartG.rotation.z = -0.25; group.add(heartG);
  const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 24, 18), heartM); h1.scale.set(0.9, 1.1, 0.8); heartG.add(h1);
  const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), heartM); h2.position.set(0.04, 0.035, 0.01); heartG.add(h2);
  const h3 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), heartM); h3.position.set(-0.035, 0.02, 0); heartG.add(h3);

  // arteries: arch, descending aorta, renal branches, carotid/cerebral branches
  const art = [
    [V3(0.07, 0.30, 0.05), V3(0.03, 0.49, 0.04), V3(0, 0.63, 0.02)],
    [V3(0.07, 0.26, 0.03), V3(0.03, 0.10, 0.03), V3(0, -0.08, 0.02), V3(0, -0.42, 0.01)],
    [V3(0, -0.09, 0.02), V3(-0.08, -0.075, 0.015), V3(-0.135, -0.085, 0.01)],
    [V3(0, -0.09, 0.02), V3(0.08, -0.075, 0.015), V3(0.135, -0.085, 0.01)],
    [V3(0, 0.65, 0.01), V3(0.015, 0.84, 0.0), V3(0, 1.01, 0.01)],
  ];
  for (const pts of art) group.add(tube(pts, 0.011, vesselM));

  // particle pools
  const sodiumG = new THREE.Group(); group.add(sodiumG);
  const NNa = 34;
  for (let i = 0; i < NNa; i++) sodiumG.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), goldM));
  const cortG = new THREE.Group(); group.add(cortG);
  const NCO = 22;
  for (let i = 0; i < NCO; i++) cortG.add(new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), cortM));
  const potG = new THREE.Group(); group.add(potG);
  const NPO = 18;
  for (let i = 0; i < NPO; i++) potG.add(new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), potM));
  const waterG = new THREE.Group(); group.add(waterG);
  const NWA = 30, wSeeds = [];
  for (let i = 0; i < NWA; i++) {
    waterG.add(new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), waterM));
    const a = (i / NWA) * Math.PI * 2, r = 0.06 + (i % 5) * 0.055, y = -0.25 + ((i * 13) % 60) / 60 * 0.62;
    wSeeds.push([Math.cos(a) * r + (i % 2 ? 0.07 : -0.07), y, 0.02 + Math.sin(a) * 0.04]);
  }

  const point = new THREE.PointLight('#8BEEFF', 3.0, 5, 1.8); point.position.set(0.7, 0.5, 1.3); scene.add(point);
  const C_ENZ0 = new THREE.Color('#4FD1E8'), C_ENZX = new THREE.Color('#FF3B3B');

  const api = {
    scene, group, brainG, heartG, kidL, kidR,
    setBrain(k, col = '#FF4D4D') {
      k = clamp(k, 0, 1); const c = new THREE.Color(col);
      brainM.color.copy(BRAIN0).lerp(c, 0.62 * k); brainM.emissive.copy(BRAIN_E0).lerp(c, 0.72 * k); brainM.emissiveIntensity = 0.18 + 0.5 * k;
    },
    setPressure(k) {
      vesselM.color.copy(new THREE.Color('#FF6B6B')).lerp(new THREE.Color('#FF2D2D'), k);
      vesselM.emissiveIntensity = 0.35 + 1.35 * k; vesselM.opacity = 0.85;
    },
    setKidneys(k) { kidL.scale.setScalar(1 + 0.17 * k); kidR.scale.setScalar(1 + 0.17 * k); kidneyM.emissiveIntensity = 0.8 + 1.0 * k; },
    setEnzymes(k) {
      const c = C_ENZ0.clone().lerp(C_ENZX, clamp(k, 0, 1));
      enzM.color.copy(c); enzM.emissive.copy(c).multiplyScalar(0.55); enzM.emissiveIntensity = 0.9 + 0.9 * k;
      enz.forEach((e, i) => { const s = 1 + 0.3 * k * (0.6 + 0.4 * Math.sin(i)); e.scale.setScalar(s); });
    },
    // gold sodium ions: mode 'route' = through kidneys to urine (salt); 'hold' = clustered in the bloodstream
    setSodium(k, lt, mode = 'route') {
      sodiumG.visible = k > 0.02; goldM.opacity = Math.min(1, 0.25 + 0.75 * k);
      sodiumG.children.forEach((m, i) => {
        if (mode === 'hold') {
          const y = 0.38 - ((i / NNa) * 0.72 + lt * 0.05) % 0.72, side = i % 2 ? 1 : -1;
          m.position.set(side * (0.035 + 0.055 * ((i * 7) % 5) / 5) + 0.02 * Math.sin(lt * 2 + i), y, 0.045 + 0.018 * Math.sin(i * 1.7));
        } else {
          const p = ((i / NNa) + lt * 0.22) % 1, side = i % 2 ? 1 : -1;
          let x, y, z;
          if (p < 0.62) {
            const q = p / 0.62;
            x = lerp(0.05, side * 0.155, q) + 0.028 * Math.sin(i + lt * 3);
            y = lerp(0.27, -0.08, q) + 0.02 * Math.sin(i * 2 + q * 6);
            z = 0.045 + 0.02 * Math.sin(i);
          } else {
            const q = (p - 0.62) / 0.38;
            x = lerp(side * 0.155, side * 0.015, q); y = lerp(-0.10, -0.46, q); z = 0.02 + 0.008 * Math.sin(i);
          }
          m.position.set(x, y, z);
        }
      });
    },
    // orange cortisol: from adrenal glands down into the kidney receptors; 'flood' = swirling around both kidneys
    setCortisol(k, lt, mode = 'flow') {
      cortG.visible = k > 0.02; cortM.opacity = Math.min(1, 0.2 + 0.8 * k);
      cortG.children.forEach((m, i) => {
        const side = i % 2 ? 1 : -1;
        if (mode === 'flood') {
          const a = i * 2.399 + lt * 1.6, r = 0.055 + 0.035 * ((i % 3) / 2);
          m.position.set(side * 0.155 + Math.cos(a) * r, -0.085 + Math.sin(a) * r * 1.2, 0.03 + 0.03 * Math.sin(a * 1.3 + i));
        } else {
          const p = ((i / NCO) + lt * 0.3) % 1;
          const x0 = side * 0.20, y0 = 0.005, x1 = side * 0.155, y1 = -0.085;
          const q = eo(p);
          m.position.set(lerp(x0, x1, q) + 0.02 * Math.sin(i + lt * 2), lerp(y0, y1, q), 0.05 + 0.015 * Math.sin(i * 2 + lt));
        }
      });
    },
    // green potassium ions: leave the blood through the kidneys and down the ureters; mode 'in' = infusion arriving into the blood
    setPotassium(k, lt, mode = 'out') {
      potG.visible = k > 0.02; potM.opacity = Math.min(1, 0.2 + 0.8 * k);
      potG.children.forEach((m, i) => {
        const side = i % 2 ? 1 : -1;
        if (mode === 'in') {
          const p = ((i / NPO) + lt * 0.35) % 1;
          // from right side IV line into the arm/chest bloodstream
          const x = lerp(0.36, 0.10, eo(p)) + 0.025 * Math.sin(i + lt * 2), y = lerp(0.05, 0.30, eo(p)) + 0.03 * Math.sin(i * 1.3 + p * 5), z = 0.06 + 0.02 * Math.sin(i);
          m.position.set(x, y, z);
        } else {
          const p = ((i / NPO) + lt * 0.26) % 1;
          let x, y, z;
          if (p < 0.55) {
            const q = p / 0.55;
            x = lerp(side * 0.03, side * 0.155, q) + 0.02 * Math.sin(i + lt * 3);
            y = lerp(0.05, -0.085, q) + 0.015 * Math.sin(i * 2 + q * 5);
            z = 0.05 + 0.015 * Math.sin(i);
          } else {
            const q = (p - 0.55) / 0.45;
            x = lerp(side * 0.155, side * 0.015, q); y = lerp(-0.11, -0.46, q); z = 0.025 + 0.008 * Math.sin(i);
          }
          m.position.set(x, y, z);
        }
      });
    },
    setWater(k, lt, mode = 'in') {
      waterG.visible = k > 0.02;
      waterM.opacity = 0.55 * k;
      waterG.children.forEach((m, i) => {
        const p = ((i / NWA) + lt * 0.26) % 1;
        if (mode === 'in') {
          // droplets drawn from outside into the torso: blood volume expands
          const b = wSeeds[i], s = 1.55 - 0.62 * eo(p);
          m.position.set(b[0] * s, b[1] + 0.22 * (1 - p), b[2] + 0.2 * (1 - p));
          m.scale.setScalar(0.75 + 0.5 * Math.sin(Math.PI * p));
        } else {
          const b = wSeeds[i], s = 1 + 0.62 * p;
          m.position.set(b[0] * s, b[1] + 0.25 * p, b[2] + 0.25 * p);
          m.scale.setScalar(0.75 + 0.5 * Math.sin(Math.PI * p));
        }
      });
    },
    reset() {
      group.rotation.set(0, 0, 0); group.position.set(0, 0, 0);
      api.setBrain(0); api.setPressure(0); api.setKidneys(0); api.setEnzymes(0);
      api.setSodium(0, 0); api.setCortisol(0, 0); api.setPotassium(0, 0); api.setWater(0, 0);
      heartG.scale.setScalar(1);
    },
  };
  api.reset();
  return api;
}

// ───────────────────────────── 2D HELPERS: ECG strip + shock bolt ─────────────────────────────
// beat: 0..1 phase inside one beat; qt: 0.28 normal .. 0.62 very long; wob: irregularity 0..1
function ecgPath(g, x, y, w, h, beats, qt, wob = 0, phase = 0) {
  const n = Math.max(60, Math.floor(w / 3));
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const u = i / n, xa = x + u * w;
    const b = u * beats + phase, bi = Math.floor(b), bp = b - bi;
    const jit = wob * Math.sin(bi * 2.7 + 0.6) * 0.5 + wob * Math.sin(b * 9.0) * 0.22;
    let v = 0;
    const P = 0.10, QRS = 0.16, T0 = 0.18 + qt * 0.5;
    if (bp < P) v = Math.sin(bp / P * Math.PI) * 0.14;
    else if (bp < P + QRS) { const q = (bp - P) / QRS; v = q < 0.35 ? -0.16 * (q / 0.35) : q < 0.65 ? lerp(-0.16, 1.0, (q - 0.35) / 0.3) : lerp(1.0, -0.28, (q - 0.65) / 0.35); }
    else if (bp > T0 && bp < T0 + 0.30) { const q = (bp - T0) / 0.30; v = Math.sin(q * Math.PI) * (0.34 + wob * 0.25 * Math.sin(b * 5.0)); }
    v = v * (1 - wob * 0.3 * Math.sin(b * 13.0)) + jit * 0.35 * wob;
    const px = xa, py = y + h * 0.58 - v * h * 0.42;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
}
function ecgPanel(lt, a, x, y, w, h, beats, qt, wob, col = '#4FE08A', labelTxt = '') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = 'rgba(8,12,18,0.90)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 34); ctx.fill();
  ctx.strokeStyle = 'rgba(79,224,138,0.22)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { const gy = y + h * i / 4; ctx.beginPath(); ctx.moveTo(x + 26, gy); ctx.lineTo(x + w - 26, gy); ctx.stroke(); }
  ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.08, col); g.addColorStop(0.92, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  // clip to panel interior so the trace never crosses the rounded edge
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 28); ctx.clip();
  ecgPath(ctx, x + 16, y + 6, w - 32, h - 12, beats, qt, wob, lt * 0.85);
  ctx.stroke(); ctx.restore();
  if (labelTxt) { ctx.font = '900 24px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const lw = ctx.measureText(labelTxt).width + 44; ctx.fillStyle = 'rgba(8,12,18,0.86)'; ctx.beginPath(); ctx.roundRect(x + 22, y - 26, lw, 46, 23); ctx.fill(); ctx.fillStyle = col; ctx.fillText(labelTxt, x + 44, y - 2); }
  ctx.restore();
}
function fpill(text, x, y, a, col, bg, size) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); pill(text, x, y, 1, col, bg, size); ctx.restore();
}
function shockBolt(x, y, s, a, rot = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.shadowColor = '#FFE45C'; ctx.shadowBlur = 40; ctx.fillStyle = '#FFE45C';
  ctx.beginPath(); ctx.moveTo(-26, -120); ctx.lineTo(44, -120); ctx.lineTo(10, -18); ctx.lineTo(64, -18); ctx.lineTo(-40, 130); ctx.lineTo(-10, 22); ctx.lineTo(-62, 22); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.011, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.52, bloomThreshold: 0.42, vignette: 0.46 };

  // ───────────────────────────── live world: kitchen, hero, island, plate of black licorice twists ─────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#3E7CC9', pants: '#2B3550' });
  K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  const woodM = new THREE.MeshStandardMaterial({ color: '#9A6C48', roughness: 0.52 }), cabM = new THREE.MeshStandardMaterial({ color: '#5F8F7E', roughness: 0.55 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.52), woodM); top.position.set(0.10, 1.00, 0.42); top.castShadow = top.receiveShadow = true; K.scene.add(top);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.42), cabM); base.position.set(0.10, 0.47, 0.42); base.castShadow = base.receiveShadow = true; K.scene.add(base);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.02, 32), new THREE.MeshStandardMaterial({ color: '#F4F0E8', roughness: 0.3 })); plate.position.set(-0.02, 1.045, 0.36); plate.castShadow = plate.receiveShadow = true; K.scene.add(plate);

  // black licorice twists on the plate (glossy ridged capsules)
  const licM = new THREE.MeshPhysicalMaterial({ color: '#16161D', roughness: 0.34, metalness: 0.08, clearcoat: 0.75, clearcoatRoughness: 0.25 });
  const ridgeM = new THREE.MeshStandardMaterial({ color: '#2A2A36', roughness: 0.45 });
  const candyG = new THREE.Group(); K.scene.add(candyG);
  const twists = [];
  const twistDefs = [
    [-0.075, 1.072, 0.34, 0.15, 0.9], [0.035, 1.076, 0.39, -0.55, 0.4], [-0.02, 1.074, 0.31, 0.9, -0.5],
    [0.055, 1.074, 0.33, 0.2, 1.2], [-0.06, 1.099, 0.36, -0.4, 0.15],
  ];
  twistDefs.forEach(([x, y, z, ry, rz]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, rz);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.021, 0.15, 10, 16), licM); body.rotation.z = Math.PI / 2; body.castShadow = true; g.add(body);
    for (let k = -3; k <= 3; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0225, 0.0045, 6, 16), ridgeM); ring.rotation.y = Math.PI / 2; ring.position.x = k * 0.024; g.add(ring); }
    candyG.add(g); twists.push(g);
  });
  const pouchM = new THREE.MeshStandardMaterial({ color: '#B8322A', roughness: 0.5 }), pouchG = new THREE.Group(); pouchG.position.set(0.25, 1.15, 0.30); pouchG.rotation.y = -0.35; pouchG.rotation.x = -0.12;
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.055), pouchM); pouch.castShadow = true; pouchG.add(pouch);
  const pouchBand = new THREE.Mesh(new THREE.BoxGeometry(0.153, 0.062, 0.059), new THREE.MeshStandardMaterial({ color: '#F3D25B', roughness: 0.45 })); pouchBand.position.y = 0.01; pouchG.add(pouchBand);
  const pouchTwist = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.09, 8, 12), licM); pouchTwist.rotation.z = 0.7; pouchTwist.position.set(0, 0.01, 0.034); pouchG.add(pouchTwist);
  K.scene.add(pouchG);

  // gold glycyrrhizic-acid sparkles lifting off the candy (visible in the macro shot)
  const sparkM = new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0.95 });
  const sparkG = new THREE.Group(); K.scene.add(sparkG);
  for (let i = 0; i < 18; i++) sparkG.add(new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 6), sparkM));
  const setSpark = (k, lt, cx, cy, cz) => {
    sparkG.visible = k > 0.02; sparkM.opacity = 0.95 * k;
    sparkG.children.forEach((m, i) => {
      const p = ((i / 18) + lt * 0.35) % 1, a = i * 2.399 + lt * 0.6;
      m.position.set(cx + Math.cos(a) * (0.03 + 0.06 * p), cy + p * 0.16 + ((i % 3) * 0.012), cz + Math.sin(a) * (0.02 + 0.05 * p));
      m.scale.setScalar((1 - p * 0.55) * (0.75 + 0.35 * Math.sin(lt * 7 + i)));
    });
  };

  const HX = -0.16, HZ = -0.45, FACE = V3(HX, 1.66, HZ + 0.11);
  const resetLive = () => {
    hero.group.visible = true; hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(HX, 0, HZ); hero.group.rotation.set(0, 0, 0);
    twistDefs.forEach(([x, y, z, ry, rz], i) => { twists[i].position.set(x, y, z); twists[i].rotation.set(0, ry, rz); });
    pouchG.position.set(0.25, 1.15, 0.30); pouchG.rotation.set(-0.12, -0.35, 0); setSpark(0, 0, -0.02, 1.08, 0.36);
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ───────────────────────────── virtual world: x-ray body ─────────────────────────────
  const BODY = buildBody();

  // 1 — HOOK: black licorice on the kitchen island, blood-pressure gauge climbs
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'live hook: hero behind the island with a plate of black licorice twists; illustrative BP gauge climbs', draw(lt, d, t, blit) {
      resetLive();
      const k = eio(seg(lt, 0.05, 0.55));
      hero.pose({ head: [-6 * k, 14 * k, 0], lid: 0.13, look: [10 * k, -12 * k], shR: [58 * k, 0, -18 * k], elR: 70 * k, shL: [6, 0, 10], spine: [-1, 0, 0] });
      twists[4].position.set(lerp(-0.06, -0.03, k), lerp(1.099, 1.34, k), lerp(0.36, 0.16, k)); twists[4].rotation.set(0.4 * k, -0.4, 0.15 + 0.7 * k);
      cam.position.copy(lerpV(V3(0.46, 1.60, 2.86), V3(0.30, 1.52, 2.42), eio(lt / d))); cam.lookAt(0.02, 1.20, -0.08);
      liveRender(cam.position.distanceTo(V3(0.00, 1.18, 0.02)), { aperture: 0.0031, bloom: 0.22 }); blit();
      pill('BLACK LICORICE', 545, 168, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.86)', 50);
      const [fx, fy] = screen(V3(-0.02, 1.09, 0.36), cam);
      label('LICORICE TWISTS', 300, 1090, fx, fy, eob(seg(lt, 0.45, 0.72)));
      const a = eob(seg(lt, 0.3, 0.55)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,12,16,0.82)'; ctx.beginPath(); ctx.roundRect(820, 330, 200, 610, 36); ctx.fill();
        ctx.textAlign = 'center'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('BP', 920, 392);
        ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(888, 440, 64, 380, 32); ctx.fill();
        const lvl = 0.22 + 0.72 * eio(seg(lt, 0.1, d * 0.85));
        const g = ctx.createLinearGradient(0, 820, 0, 440); g.addColorStop(0, '#57E08A'); g.addColorStop(0.55, '#FFD43B'); g.addColorStop(1, '#FF4D4D');
        ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(896, 820 - 360 * lvl, 48, 360 * lvl, 24); ctx.fill();
        ctx.fillStyle = lvl > 0.7 ? '#FF6B6B' : '#FFD43B'; ctx.font = '900 38px Inter'; ctx.fillText(lvl > 0.7 ? 'HIGH' : 'RISING', 920, 890);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 17px Inter'; ctx.fillText('ILLUSTRATIVE', 920, 922);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'heartbeat', { gain: 0.7 }); cue(st + 0.9, 'heartbeat', { gain: 0.75 }); }

  // 2 — THE CULPRIT: macro on the licorice twist, golden glycyrrhizic-acid sparkles lift off
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'live macro: glossy black licorice twists on the plate, gold glycyrrhizic-acid sparkles rise, label + pill', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false;
      const k = eio(seg(lt, 0.05, 0.6));
      twistDefs.forEach(([x, y, z, ry, rz], i) => { twists[i].position.set(x, y, z); twists[i].rotation.set(0, ry, rz + 0.12 * Math.sin(lt * 1.5 + i)); });
      setSpark(0.4 + 0.6 * k, lt, 0.0, 1.10, 0.36);
      cam.position.copy(lerpV(V3(0.16, 1.30, 0.98), V3(0.06, 1.22, 0.80), eio(lt / d))); cam.lookAt(-0.01, 1.11, 0.35);
      liveRender(cam.position.distanceTo(V3(-0.01, 1.11, 0.35)), { aperture: 0.0034, bloom: 0.4, bloomThreshold: 0.35, exposure: 1.02 }); blit();
      pill('THE CULPRIT', 540, 250, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.86)', 58);
      const [sx, sy] = screen(V3(-0.01, 1.105, 0.35), cam);
      label('GLYCYRRHIZIC ACID', 560, 850, sx, sy, eob(seg(lt, 0.4, 0.68)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'sparkle', { dur: 1.3, gain: 0.4 }); }

  // 3 — IN YOUR KIDNEYS: enzyme 11-beta-HSD2 switches off (cyan -> red)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'x-ray kidneys close-up: enzyme chips on the kidneys flip cyan to red as the block lands', draw(lt, d, t, blit) {
      BODY.reset();
      const k = eio(seg(lt, 0.12, 0.62));
      BODY.setKidneys(0.9 + 0.1 * Math.sin(lt * 4)); BODY.setEnzymes(k); BODY.setSodium(0.28, lt, 'hold');
      cam.position.copy(lerpV(V3(0.42, 0.02, 1.46), V3(0.22, -0.05, 1.14), eio(lt / d))); cam.lookAt(0.04, -0.11, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.04, -0.11, 0.0)) }); blit();
      pill('KIDNEYS', 540, 250, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.86)', 62);
      const [kx, ky] = screen(V3(0.155, -0.085, 0.04), cam);
      label('11\u03b2-HSD2 BLOCKED', 720, 700, kx, ky, eob(seg(lt, 0.38, 0.66)));
      const a = eob(seg(lt, 0.5, 0.74)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(250, 640); ctx.scale(0.9, 0.9);
        ctx.fillStyle = 'rgba(14,8,10,0.88)'; ctx.beginPath(); ctx.roundRect(-110, -80, 220, 170, 34); ctx.fill();
        ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -30, 44, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#FF6B6B'; ctx.beginPath(); ctx.roundRect(-62, -32, 124, 96, 20); ctx.fill();
        ctx.fillStyle = '#2A0A0C'; ctx.beginPath(); ctx.arc(0, 14, 15, 0, 7); ctx.fill(); ctx.fillRect(-6, 14, 12, 30);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'bubbles', { dur: 1.0, gain: 0.3 }); cue(st + 0.55, 'zip', { gain: 0.3 }); }

  // 4 — ENZYME BLOCKED: cortisol leaves the adrenal glands and reaches the kidneys
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'x-ray torso: orange cortisol leaves the adrenal glands and reaches the kidneys; enzyme gate is red', draw(lt, d, t, blit) {
      BODY.reset(); BODY.setKidneys(0.55); BODY.setEnzymes(1); BODY.setCortisol(1, lt, 'flow'); BODY.setPressure(0.15);
      cam.position.copy(lerpV(V3(-0.52, 0.10, 1.78), V3(-0.28, 0.02, 1.46), eio(lt / d))); cam.lookAt(0.02, 0.04, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.02, 0.02, 0.0)) }); blit();
      pill('ENZYME BLOCKED', 540, 250, eob(seg(lt, 0.08, 0.32)), '#FF8A8A', 'rgba(16,8,10,0.86)', 58);
      const [cx, cy] = screen(V3(0.20, 0.0, 0.04), cam);
      label('CORTISOL', 250, 720, cx, cy, eob(seg(lt, 0.25, 0.5)));
      const [kx, ky] = screen(V3(-0.155, -0.085, 0.04), cam);
      label('KIDNEY RECEPTOR', 760, 1020, kx, ky, eob(seg(lt, 0.62, 0.88)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.3 }); }

  // 5 — CORTISOL FLOODS THE RECEPTORS: kidneys ordered to hold sodium
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'x-ray torso, kidneys: orange cortisol swarms both kidneys as gold sodium is held in the blood, pill HOLD SODIUM', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.6));
      BODY.setKidneys(0.75 + 0.25 * k); BODY.setEnzymes(1); BODY.setCortisol(0.75 + 0.25 * k, lt, 'flood');
      BODY.setSodium(0.45 + 0.5 * k, lt, 'hold'); BODY.setPressure(0.25 + 0.3 * k);
      cam.position.copy(lerpV(V3(0.56, 0.16, 1.72), V3(0.30, 0.06, 1.38), eio(lt / d))); cam.lookAt(0.0, 0.02, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0, 0.02, 0.0)) }); blit();
      pill('HOLD SODIUM', 540, 250, eob(seg(lt, 0.55, 0.8)), '#FFD43B', 'rgba(14,12,8,0.88)', 60);
      const [kx, ky] = screen(V3(0.155, -0.085, 0.05), cam);
      label('CORTISOL FLOOD', 780, 700, kx, ky, eob(seg(lt, 0.2, 0.46)));
      const [sx, sy] = screen(V3(0.0, 0.16, 0.05), cam);
      label('SODIUM KEPT', 250, 1130, sx, sy, eob(seg(lt, 0.66, 0.92)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'heartbeat', { gain: 0.8 }); cue(st + 0.9, 'heartbeat', { gain: 0.85 }); }

  // 6 — KEEP SODIUM, LOSE POTASSIUM, WATER FOLLOWS, BLOOD VOLUME RISES
  { const st = cut(5), tPot = Wd('loses', 5) - st, tWater = Wd('water', 5) - st, tVol = Wd('volume', 5) - st;
    add({ id: 'S06', at: st, note: 'x-ray torso: gold sodium held in the vessels, green potassium drains via ureters, cyan water rushes in, vessels redden', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      const kW = eio(seg(lt, tWater, tWater + 0.8)), kV = eio(seg(lt, tVol, tVol + 0.7));
      BODY.setKidneys(0.7); BODY.setEnzymes(1); BODY.setCortisol(0.5, lt, 'flood');
      BODY.setSodium(0.85, lt, 'hold'); BODY.setPotassium(eio(seg(lt, tPot, tPot + 0.5)), lt, 'out'); BODY.setWater(0.35 + 0.65 * kW, lt, 'in');
      BODY.setPressure(0.3 + 0.7 * kV); BODY.heartG.scale.setScalar(1 + 0.07 * Math.sin(lt * 8) * (0.4 + 0.6 * kV));
      cam.position.copy(lerpV(V3(-0.60, 0.42, 2.44), V3(-0.30, 0.32, 2.00), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.5, focus: cam.position.distanceTo(V3(0, 0.20, 0)) }); blit();
      const wA = (t0, t1, fin = 0.24, fout = 0.22) => Math.min(eob(seg(lt, t0, t0 + fin)), 1 - eio(seg(lt, t1, t1 + fout)));
      fpill('SODIUM STAYS', 540, 214, wA(0.05, tPot - 0.05), '#FFD43B', 'rgba(14,12,8,0.86)', 50);
      fpill('POTASSIUM LEAVES', 540, 1215, wA(tPot, tWater - 0.05), '#7BE3A4', 'rgba(8,16,12,0.88)', 50);
      fpill('WATER FOLLOWS', 540, 214, wA(tWater, tVol - 0.05), '#9BE8FF', 'rgba(8,14,20,0.88)', 50);
      fpill('VOLUME UP', 540, 1215, eob(seg(lt, tVol, tVol + 0.24)), '#FF8A8A', 'rgba(16,8,10,0.88)', 50);
    } });
    cue(st, 'whoosh'); for (let b = 0.2; st + b < cut(6); b += 0.46) cue(st + b, 'heartbeat', { gain: 0.85 }); cue(st + tWater, 'bubbles', { dur: 1.0, gain: 0.35 }); }

  // 7 — 2017 REVIEW OF 18 STUDIES: daily licorice raised systolic pressure about 5.5 points
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'x-ray torso + stat card: 2017 review, 18 studies, +5.5 mmHg systolic on daily licorice', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setPressure(0.4 + 0.2 * k); BODY.setKidneys(0.45); BODY.setEnzymes(1); BODY.setCortisol(0.35, lt, 'flow');
      BODY.setSodium(0.65, lt, 'hold'); BODY.heartG.scale.setScalar(1 + 0.05 * Math.sin(lt * 7));
      cam.position.copy(lerpV(V3(0.62, 0.42, 2.38), V3(0.33, 0.32, 1.98), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0, 0.20, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,12,0.90)'; ctx.beginPath(); ctx.roundRect(90, 240, 900, 366, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('2017  \u00b7  18 STUDIES  \u00b7  337 PEOPLE', 540, 302);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 104px Inter'; ctx.fillText('+5.5 mmHg', 540, 412);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 30px Inter'; ctx.fillText('SYSTOLIC ON DAILY LICORICE', 540, 478);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('\u2265100 mg GLYCYRRHIZIC ACID/DAY \u00b7 J HUM HYPERTENS', 540, 524);
        ctx.fillStyle = '#7BE3A4'; ctx.font = '800 24px Inter'; ctx.fillText('POTASSIUM ALSO FELL  \u22120.33 mmol/L', 540, 566);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.35 }); cue(st + 0.6, 'heartbeat', { gain: 0.6 }); }

  // 8 — TWO WEEKS, 22 HEALTHY VOLUNTEERS: BP, fluid volume and vascular resistance all rose
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'x-ray torso from the other side + stat card: 2 weeks, 22 healthy volunteers, fluid volume and BP up', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setPressure(0.35 + 0.35 * k); BODY.setKidneys(0.6); BODY.setEnzymes(1); BODY.setCortisol(0.45, lt, 'flow');
      BODY.setSodium(0.7, lt, 'hold'); BODY.setWater(0.55 + 0.35 * k, lt, 'in'); BODY.heartG.scale.setScalar(1 + 0.05 * Math.sin(lt * 7));
      cam.position.copy(lerpV(V3(-0.58, 0.40, 2.30), V3(-0.30, 0.31, 1.92), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0, 0.20, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,12,0.90)'; ctx.beginPath(); ctx.roundRect(90, 240, 900, 330, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('2017  \u00b7  22 HEALTHY VOLUNTEERS', 540, 302);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 104px Inter'; ctx.fillText('2 WEEKS', 540, 412);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 30px Inter'; ctx.fillText('LICORICE RAISED BLOOD PRESSURE', 540, 478);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('\u2191 FLUID VOLUME  \u00b7  \u2191 VASCULAR RESISTANCE  \u00b7  SCI REP', 540, 524);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.35 }); cue(st + 0.5, 'bubbles', { dur: 1.1, gain: 0.3 }); }

  // 9 — LOW POTASSIUM: heart rhythm stretches out (long QT on the ECG strip)
  { const st = cut(8), tStretch = Wd('stretches', 8) - st, tMuscle = Wd('muscles', 8) - st;
    add({ id: 'S09', at: st, note: 'x-ray torso: green potassium drains, heart beats unevenly, ECG panel stretches into a long QT', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      const ks = eio(seg(lt, tStretch - 0.3, tStretch + 0.5));
      BODY.setKidneys(0.65); BODY.setEnzymes(1); BODY.setCortisol(0.4, lt, 'flow');
      BODY.setPotassium(0.85, lt, 'out'); BODY.setSodium(0.6, lt, 'hold'); BODY.setPressure(0.35);
      BODY.heartG.scale.setScalar(1 + 0.075 * Math.sin(lt * 7.2 + 0.9 * Math.sin(lt * 2.3)));
      cam.position.copy(lerpV(V3(0.52, 0.34, 1.42), V3(0.26, 0.27, 1.04), eio(lt / d))); cam.lookAt(0.04, 0.27, 0.01);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.56, focus: cam.position.distanceTo(V3(0.05, 0.28, 0.02)) }); blit();
      pill('LOW POTASSIUM', 540, 240, eob(seg(lt, 0.08, 0.32)), '#7BE3A4', 'rgba(8,16,12,0.88)', 58);
      const [hx, hy] = screen(V3(0.07, 0.29, 0.06), cam);
      label('HEART', 270, 690, hx, hy, eob(seg(lt, tMuscle, tMuscle + 0.26)));
      // ECG strip: QT lengthens as the word lands
      ecgPanel(lt, eob(seg(lt, 0.15, 0.4)), 90, 1055, 900, 240, 2.2, lerp(0.30, 0.66, ks), 0.08 + 0.14 * ks, ks > 0.4 ? '#FF6B6B' : '#4FE08A', ks > 0.5 ? 'LONG QT' : 'ECG');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'heartbeat', { gain: 0.8 }); cue(st + tStretch, 'alarm', { dur: 1.2, gain: 0.32 }); }

  // 10 — 2023 CASE: 89-year-old woman, potassium 1.5 mmol/L, QTc 686 ms
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'x-ray torso + case card: 2023, 89-year-old woman on licorice herb, potassium 1.5 mmol/L, QTc 686 ms; warning + long ECG', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setKidneys(0.8); BODY.setEnzymes(1); BODY.setCortisol(0.5, lt, 'flood');
      BODY.setPotassium(0.8, lt, 'out'); BODY.setSodium(0.75, lt, 'hold'); BODY.setPressure(0.35 + 0.2 * k);
      BODY.heartG.scale.setScalar(1 + 0.08 * Math.sin(lt * 6.4 + Math.sin(lt * 3.1) * 1.2));
      cam.position.copy(lerpV(V3(0.48, 0.36, 2.48), V3(0.26, 0.30, 2.06), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0, 0.20, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,7,10,0.90)'; ctx.beginPath(); ctx.roundRect(80, 232, 920, 372, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('2023  \u00b7  89-YEAR-OLD WOMAN  \u00b7  2 MONTHS LICORICE HERB', 540, 294);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 84px Inter'; ctx.fillText('K\u207a 1.5 mmol/L', 540, 392);
        ctx.fillStyle = '#FF6B6B'; ctx.font = '900 84px Inter'; ctx.fillText('QTc 686 ms', 540, 482);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('J KOREAN MED SCI  \u00b7  NORMAL QTc UNDER ABOUT 450 ms', 540, 546);
        ctx.restore();
      }
      const w = eob(seg(lt, 0.5, 0.74)); warning(925, 720, 0.55 * w);
      ecgPanel(lt, eob(seg(lt, 0.35, 0.58)), 90, 1045, 900, 235, 2.0, 0.70, 0.12, '#FF6B6B', 'QTc 686 ms');
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'alarm', { dur: 1.5, gain: 0.4 }); cue(st + 0.5, 'heartbeat', { gain: 0.7 }); }

  // 11 — LETHAL RHYTHM: recurrent polymorphic VT, more than 30 defibrillations in 10 hours
  { const st = cut(10), t30 = Wd('thirty', 10) - st;
    add({ id: 'S11', at: st, note: 'x-ray heart close-up: chaotic ECG, shock bolts flash, shock counter climbs past 30, alarm pill', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.6));
      BODY.setPressure(0.35); BODY.setPotassium(0.9, lt, 'out');
      BODY.setKidneys(0.7); BODY.setEnzymes(1); BODY.setCortisol(0.4, lt, 'flood');
      BODY.heartG.scale.setScalar(1 + 0.13 * Math.sin(lt * 14 + Math.sin(lt * 7.3) * 2.2));
      BODY.heartG.rotation.z = -0.25 + 0.12 * Math.sin(lt * 11);
      cam.position.copy(lerpV(V3(0.50, 0.36, 1.24), V3(0.28, 0.29, 0.94), eio(lt / d))); cam.lookAt(0.07, 0.29, 0.04);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.02, bloom: 0.62, bloomThreshold: 0.38, vignette: 0.5, focus: cam.position.distanceTo(V3(0.07, 0.29, 0.05)) }); blit();
      // red alert wash pulsing with each shock
      const sh = Math.max(0, Math.sin(lt * 13)) * (0.4 + 0.6 * k);
      ctx.save(); ctx.globalAlpha = 0.10 + 0.16 * sh; ctx.fillStyle = '#FF2D2D'; ctx.fillRect(0, 0, W, H); ctx.restore();
      const nShock = Math.min(31, Math.floor(seg(lt, 0.25, d - 0.55) * 32));
      const nTxt = nShock >= 31 ? '30+' : String(nShock);
      pill('DEFIBRILLATIONS', 540, 230, eob(seg(lt, 0.08, 0.3)), '#FFFFFF', 'rgba(24,8,10,0.88)', 46);
      const a = eob(seg(lt, 0.1, 0.32));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = nShock >= 30 ? '#FF6B6B' : '#FFD43B'; ctx.font = '900 150px Inter'; ctx.fillText(nTxt, 280, 470);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 30px Inter'; ctx.fillText('SHOCKS IN 10 HOURS', 280, 520); ctx.restore();
      }
      // lightning bolts striking the heart
      const [hx, hy] = screen(V3(0.07, 0.29, 0.09), cam);
      const ph = (lt * 2.1) % 1;
      if (lt > 0.2) { shockBolt(hx + 150, hy - 210, 0.9, (1 - ph) * 0.95, 0.25); shockBolt(hx - 160, hy - 180, 0.7, ph * 0.8 * (ph < 0.6 ? 1 : 0), -0.3); }
      ecgPanel(lt, eob(seg(lt, 0.25, 0.48)), 90, 1040, 900, 240, 3.6, 0.55, 0.95, '#FF6B6B', 'LETHAL RHYTHM');
      pill('30+ SHOCKS', 540, 1318, eob(seg(lt, t30, t30 + 0.24)), '#FF6B6B', 'rgba(24,8,10,0.9)', 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'alarm', { dur: 1.8, gain: 0.5 });
    for (let b = 0.3; st + b < cut(11) - 0.2; b += 0.52) cue(st + b, 'zip', { gain: 0.55 }); }

  // 12 — STOP THE LICORICE, REPLACE THE POTASSIUM: rhythm returns to normal
  { const st = cut(11), tRep = Wd('replace', 11) - st, tNorm = Wd('normal', 11) - st;
    add({ id: 'S12', at: st, note: 'x-ray torso: green potassium infusion flows in, heart steadies, ECG shortens from long QT to a normal rhythm', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, tRep, tRep + 0.9));
      const kd = eio(seg(lt, tNorm - 0.4, tNorm + 0.5));
      BODY.setKidneys(0.5); BODY.setEnzymes(0.35); BODY.setCortisol(0.25, lt, 'flow');
      BODY.setPotassium(0.35 + 0.65 * k, lt, 'in');
      BODY.setSodium(0.45 * (1 - 0.5 * kd), lt, 'hold'); BODY.setWater(0.55 * (1 - kd), lt, 'in');
      BODY.setPressure(0.3 - 0.15 * kd);
      BODY.heartG.scale.setScalar(1 + 0.06 * Math.sin(lt * 5.2));
      cam.position.copy(lerpV(V3(-0.50, 0.40, 2.18), V3(-0.27, 0.31, 1.82), eio(lt / d))); cam.lookAt(0.02, 0.22, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.48, focus: cam.position.distanceTo(V3(0.02, 0.22, 0)) }); blit();
      fpill('STOP THE LICORICE', 540, 214, Math.min(eob(seg(lt, 0.05, 0.28)), 1 - eio(seg(lt, tRep - 0.2, tRep))), '#FFD43B', 'rgba(14,12,8,0.88)', 52);
      fpill('POTASSIUM REPLACED', 540, 214, eob(seg(lt, tRep, tRep + 0.24)), '#7BE3A4', 'rgba(8,16,12,0.9)', 52);
      // IV line hint: green droplets running in from the right edge
      const iv = eob(seg(lt, tRep - 0.2, tRep + 0.2)); if (iv > 0) { ctx.save(); ctx.globalAlpha = iv * 0.9; ctx.strokeStyle = '#7BE3A4'; ctx.lineWidth = 7; ctx.setLineDash([16, 22]); ctx.lineDashOffset = -lt * 150; ctx.beginPath(); ctx.moveTo(1040, 690); ctx.quadraticCurveTo(880, 700, 770, 760); ctx.stroke(); ctx.restore(); }
      const qt = lerp(0.66, 0.28, kd);
      ecgPanel(lt, eob(seg(lt, 0.2, 0.44)), 90, 1045, 900, 235, lerp(2.0, 2.8, kd), qt, lerp(0.35, 0.0, kd), kd > 0.55 ? '#4FE08A' : '#FFD43B', kd > 0.55 ? 'NORMAL RHYTHM' : 'ECG');
      pill('K\u207a 3.9  \u00b7  QTc 500 ms', 540, 1318, eob(seg(lt, tNorm + 0.1, tNorm + 0.34)), '#FFFFFF', 'rgba(10,12,16,0.88)', 42);
    } });
    cue(st, 'whoosh'); cue(st + tRep, 'sparkle', { dur: 1.2, gain: 0.35 }); cue(st + tNorm, 'pop', { gain: 0.35 }); }

  // 13 — end card: check the label for glycyrrhizic acid, how much did you eat today?
  { const st = cut(12), tHow = Wd('how', 12) - st;
    add({ id: 'S13', at: st, note: 'end card: hero face to camera, green check CHECK THE LABEL, HOW MUCH TODAY?', draw(lt, d, t, blit) {
      resetLive(); hero.pose({ head: [0, 0, 0], lid: 0.08, look: [0, 0], shL: [4, 0, 9], shR: [4, 0, -9], spine: [-1, 0, 0] });
      cam.position.copy(lerpV(V3(0.01, 1.60, 1.04), V3(-0.11, 1.63, 0.70), eio(lt / d))); cam.lookAt(FACE.x, FACE.y - 0.02, FACE.z);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.003, bloom: 0.22 }); blit();
      const a = eob(seg(lt, 0.18, 0.42)); pill('CHECK THE LABEL', 540, 245, a, '#7BE3A4', 'rgba(8,16,12,0.86)', 50);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(176, 236); ctx.lineTo(200, 262); ctx.lineTo(248, 208); ctx.stroke(); ctx.restore();
      }
      pill('HOW MUCH TODAY?', 540, 1245, eob(seg(lt, tHow, tHow + 0.25)), '#FFD43B', 'rgba(14,12,8,0.86)', 54);
    } });
    cue(st, 'whoosh'); cue(st + 0.22, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
