// WHAT HAPPENS IF YOU EAT TOO MUCH NUTMEG? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Duarte 2019 Acta Med Port (PMID 31962059); Johnson-Arbor 2021 Clin Toxicol (PMID 33191804);
// Imtiaz 2024 Cureus (PMID 39850188); Ichibayashi 2024 Cureus (PMID 39559662); Casale 2023 Cureus (PMID 37915877);
// Flam 2015 Clin Toxicol (PMID 26294051); Usui 2023 J Pharm Biomed Anal (PMID 37453146); LactMed 2026 (PMID 30000898).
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
  s.add(new THREE.HemisphereLight('#FFE9C8', '#05060C', 0.5));
  const key = new THREE.DirectionalLight('#FFF2DC', 1.25); key.position.set(1.6, 2.2, 2.6); s.add(key);
  const rim = new THREE.DirectionalLight('#FFB347', 0.85); rim.position.set(-2.2, 0.6, -2.0); s.add(rim);
  return s;
}

// ───────────────────────────── THE X-RAY BODY (glass torso, head, brain, heart, liver, stomach, arteries) ─────────────────────────────
function buildBody() {
  const scene = darkScene('#05060D');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  const headGlass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.18, emissive: '#0E4052', emissiveIntensity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.16 });
  const liverM = new THREE.MeshStandardMaterial({ color: '#C97B3A', roughness: 0.45, emissive: '#7A3A0E', emissiveIntensity: 0.55 });
  const stomachM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.4, emissive: '#8A3A50', emissiveIntensity: 0.25 });
  const heartM = new THREE.MeshPhysicalMaterial({ color: '#E8485E', roughness: 0.32, clearcoat: 0.7, emissive: '#8A0F20', emissiveIntensity: 0.55 });
  const vesselM = new THREE.MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.4, emissive: '#B32020', emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
  const BRAIN0 = new THREE.Color('#E89AAC'), BRAIN_E0 = new THREE.Color('#A13A50');
  const brainM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.5, emissive: '#A13A50', emissiveIntensity: 0.22 });
  const myrM = new THREE.MeshStandardMaterial({ color: '#FFB52E', roughness: 0.25, metalness: 0.25, emissive: '#D97A00', emissiveIntensity: 1.5, transparent: true, opacity: 0.95 });
  const achM = new THREE.MeshStandardMaterial({ color: '#4FD1E8', roughness: 0.3, emissive: '#1B8CA8', emissiveIntensity: 1.3, transparent: true, opacity: 0.95 });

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

  // brain inside the glass head
  const brainG = new THREE.Group(); brainG.position.set(0, 1.06, 0); group.add(brainG);
  const brain1 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 22), brainM); brain1.scale.set(0.95, 1.02, 0.85); brain1.position.set(0, 0.015, 0); brainG.add(brain1);
  const gyriM = new THREE.MeshStandardMaterial({ color: '#7E3348', roughness: 0.75, emissive: '#2A0A14', emissiveIntensity: 0.18 });
  for (let i = 0; i < 7; i++) {
    const lat = -0.6 + i * 0.2, pts = [];
    for (let j = 0; j <= 6; j++) { const lon = -1.0 + j * 0.33, cl = Math.cos(lat + 0.1 * Math.sin(j * 2 + i)), cx = Math.sin(lon) * cl, cy = Math.sin(lat + 0.1 * Math.sin(j * 2 + i)), cz = Math.cos(lon) * cl; pts.push(V3(cx * 0.128, 0.015 + cy * 0.138, cz * 0.115)); }
    brainG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false), 24, 0.005, 6, false), gyriM));
  }

  // liver (right upper abdomen) + stomach + a hint of gut
  const liverG = new THREE.Group(); liverG.position.set(-0.12, 0.10, 0.02); group.add(liverG);
  const lv1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 18), liverM); lv1.scale.set(1.35, 0.72, 0.72); lv1.rotation.z = 0.18; liverG.add(lv1);
  const lv2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 16), liverM); lv2.scale.set(1.0, 0.8, 0.75); lv2.position.set(0.085, 0.02, 0); liverG.add(lv2);
  const stomachG = new THREE.Group(); stomachG.position.set(0.10, 0.04, 0.03); group.add(stomachG);
  const st1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 22, 16), stomachM); st1.scale.set(0.95, 1.25, 0.75); st1.rotation.z = -0.25; stomachG.add(st1);
  const gut = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 12, 30), stomachM); gut.position.set(0.0, -0.14, 0.02); gut.rotation.x = Math.PI / 2; gut.scale.set(1.05, 0.85, 0.55); group.add(gut);

  // heart
  const heartG = new THREE.Group(); heartG.position.set(0.06, 0.30, 0.04); heartG.rotation.z = -0.25; group.add(heartG);
  const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 24, 18), heartM); h1.scale.set(0.9, 1.1, 0.8); heartG.add(h1);
  const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), heartM); h2.position.set(0.04, 0.035, 0.01); heartG.add(h2);
  const h3 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), heartM); h3.position.set(-0.035, 0.02, 0); heartG.add(h3);

  // arteries: arch, descending aorta, carotid/cerebral branches
  const art = [
    [V3(0.06, 0.31, 0.05), V3(0.03, 0.50, 0.04), V3(0, 0.63, 0.02)],
    [V3(0.06, 0.27, 0.03), V3(0.03, 0.10, 0.03), V3(0, -0.08, 0.02), V3(0, -0.42, 0.01)],
    [V3(0, 0.65, 0.01), V3(0.015, 0.84, 0.0), V3(0, 1.01, 0.01)],
    [V3(-0.13, 0.10, 0.03), V3(-0.05, 0.26, 0.03), V3(0.02, 0.42, 0.03)],
  ];
  for (const pts of art) group.add(tube(pts, 0.011, vesselM));

  // particle pools: amber myristicin + cyan acetylcholine
  const myrG = new THREE.Group(); group.add(myrG);
  const NMYR = 30;
  for (let i = 0; i < NMYR; i++) myrG.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), myrM));
  const achG = new THREE.Group(); group.add(achG);
  const NACH = 22;
  for (let i = 0; i < NACH; i++) achG.add(new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), achM));

  const point = new THREE.PointLight('#FFD08A', 3.0, 5, 1.8); point.position.set(0.7, 0.5, 1.3); scene.add(point);
  const C_LIV0 = new THREE.Color('#C97B3A'), C_LIVX = new THREE.Color('#FF9D2E');

  const api = {
    scene, group, brainG, heartG, liverG, stomachG,
    setBrain(k, col = '#FF4D4D') {
      k = clamp(k, 0, 1); const c = new THREE.Color(col);
      brainM.color.copy(BRAIN0).lerp(c, 0.62 * k); brainM.emissive.copy(BRAIN_E0).lerp(c, 0.72 * k); brainM.emissiveIntensity = 0.18 + 0.55 * k;
    },
    setHeart(k) {
      k = clamp(k, 0, 1); heartM.emissiveIntensity = 0.55 + 1.2 * k;
      heartM.color.set('#E8485E').lerp(new THREE.Color('#FF2D2D'), 0.5 * k);
    },
    setLiver(k) {
      k = clamp(k, 0, 1);
      liverM.color.copy(C_LIV0).lerp(C_LIVX, k); liverM.emissiveIntensity = 0.55 + 1.0 * k;
      liverG.scale.setScalar(1 + 0.10 * k);
    },
    // amber myristicin: 'liver' = stomach -> liver, 'brain' = liver -> brain, 'swirl' = circling the brain
    setMyr(k, lt, mode = 'liver') {
      myrG.visible = k > 0.02; myrM.opacity = Math.min(1, 0.2 + 0.8 * k);
      myrG.children.forEach((m, i) => {
        const p = ((i / NMYR) + lt * 0.28) % 1;
        if (mode === 'liver') {
          const q = eo(p);
          const x = lerp(0.10, -0.12, q) + 0.03 * Math.sin(i * 1.7 + lt * 3);
          const y = lerp(0.04, 0.10, q) + 0.025 * Math.sin(i + q * 5);
          m.position.set(x, y, 0.05 + 0.02 * Math.sin(i * 2));
        } else if (mode === 'brain') {
          const q = eo(p);
          const x = lerp(-0.12, 0.0, q) + 0.035 * Math.sin(i + lt * 2.5) * (1 - q);
          const y = lerp(0.10, 1.06, q) + 0.02 * Math.sin(i * 2 + q * 8);
          m.position.set(x, y, 0.05 + 0.03 * Math.sin(i * 1.3 + q * 3));
        } else {
          const a = i * 2.399 + lt * 1.5, r = 0.14 + 0.035 * ((i % 3) / 2);
          m.position.set(Math.cos(a) * r, 1.07 + Math.sin(a) * r * 0.9, 0.05 + 0.06 * Math.sin(a * 1.4 + i));
        }
        m.scale.setScalar(0.75 + 0.35 * Math.sin(Math.PI * p));
      });
    },
    // cyan acetylcholine: approaches receptors around the heart and gets blocked (bounces back)
    setAch(k, lt, mode = 'block') {
      achG.visible = k > 0.02; achM.opacity = Math.min(1, 0.2 + 0.8 * k);
      achG.children.forEach((m, i) => {
        const p = ((i / NACH) + lt * 0.35) % 1;
        const a = i * 2.1;
        if (mode === 'block') {
          const q = p < 0.5 ? p / 0.5 : 1 - (p - 0.5) / 0.5 * 0.45;
          const r = lerp(0.26, 0.15, eo(q));
          m.position.set(0.06 + Math.cos(a) * r, 0.30 + Math.sin(a) * r * 0.8, 0.06 + 0.03 * Math.sin(a + lt));
        } else {
          const r = 0.08 + 0.12 * p;
          m.position.set(0.06 + Math.cos(a + lt) * r, 0.30 + Math.sin(a + lt) * r * 0.8, 0.07);
        }
      });
    },
    reset() {
      group.rotation.set(0, 0, 0); group.position.set(0, 0, 0);
      api.setBrain(0); api.setHeart(0); api.setLiver(0); api.setMyr(0, 0, 'liver'); api.setAch(0, 0, 'block');
      heartG.scale.setScalar(1); liverG.scale.setScalar(1); brainG.scale.setScalar(1);
    },
  };
  api.reset();
  return api;
}

// ───────────────────────────── 2D HELPERS: wave strip (seizure), shock bolt, pills ─────────────────────────────
function wavePath(g, x, y, w, h, cycles, wob = 0, phase = 0) {
  const n = Math.max(80, Math.floor(w / 3));
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const u = i / n, xa = x + u * w;
    const b = u * cycles + phase;
    let v = Math.sin(b * Math.PI * 2) * 0.35;
    if (wob > 0) v = v * (1 - 0.4 * wob) + wob * (Math.sin(b * 7.3) * 0.45 + Math.sin(b * 13.1 + 1.7) * 0.3 + Math.sin(b * 23.7) * 0.18);
    const spike = Math.max(0, Math.sin(b * 2.0 + 0.4)) ** 14;
    v += spike * (0.55 + 0.45 * wob);
    const px = xa, py = y + h * 0.55 - v * h * 0.42;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
}
function wavePanel(lt, a, x, y, w, h, cycles, wob, col = '#4FE08A', labelTxt = '') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = 'rgba(8,10,16,0.90)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 34); ctx.fill();
  ctx.strokeStyle = 'rgba(79,224,138,0.18)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { const gy = y + h * i / 4; ctx.beginPath(); ctx.moveTo(x + 26, gy); ctx.lineTo(x + w - 26, gy); ctx.stroke(); }
  ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 28); ctx.clip();
  wavePath(ctx, x + 16, y + 6, w - 32, h - 12, cycles, wob, lt * 0.85);
  ctx.stroke(); ctx.restore();
  if (labelTxt) { ctx.font = '900 24px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const lw = ctx.measureText(labelTxt).width + 44; ctx.fillStyle = 'rgba(8,10,16,0.86)'; ctx.beginPath(); ctx.roundRect(x + 22, y - 26, lw, 46, 23); ctx.fill(); ctx.fillStyle = col; ctx.fillText(labelTxt, x + 44, y - 2); }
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
function card(a, x, y, w, h, bg = 'rgba(14,8,10,0.985)') {
  if (a <= 0) return false;
  ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill();
  return true;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.011, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.52, bloomThreshold: 0.42, vignette: 0.46 };

  // ───────────────────────────── live world: kitchen, hero, island, plate of nutmeg seeds + spoon of powder ─────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#B5543E', pants: '#2B3550' });
  K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  const woodM = new THREE.MeshStandardMaterial({ color: '#8E6A4A', roughness: 0.52 }), cabM = new THREE.MeshStandardMaterial({ color: '#6B7F9E', roughness: 0.55 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.52), woodM); top.position.set(0.10, 1.00, 0.42); top.castShadow = top.receiveShadow = true; K.scene.add(top);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.42), cabM); base.position.set(0.10, 0.47, 0.42); base.castShadow = base.receiveShadow = true; K.scene.add(base);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.02, 32), new THREE.MeshStandardMaterial({ color: '#F4F0E8', roughness: 0.3 })); plate.position.set(-0.02, 1.045, 0.36); plate.castShadow = plate.receiveShadow = true; K.scene.add(plate);

  // whole nutmeg seeds on the plate (brown ovals with a lighter seam)
  const seedM = new THREE.MeshStandardMaterial({ color: '#7A4E2A', roughness: 0.72 });
  const seamM = new THREE.MeshStandardMaterial({ color: '#B98552', roughness: 0.65 });
  const seedG = new THREE.Group(); K.scene.add(seedG);
  const seeds = [];
  const seedDefs = [
    [-0.085, 1.078, 0.35, 0.15, 0.5, 1.0], [0.02, 1.080, 0.40, -0.55, -0.2, 0.92], [-0.02, 1.076, 0.31, 0.9, 0.3, 1.05],
    [0.075, 1.078, 0.34, 0.2, -0.4, 0.95], [-0.05, 1.105, 0.37, -0.3, 0.15, 0.9],
  ];
  seedDefs.forEach(([x, y, z, ry, rz, sc]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0.25, ry, rz); g.scale.setScalar(sc);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.026, 18, 14), seedM); body.scale.set(0.82, 1.0, 1.25); body.castShadow = true; g.add(body);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0035, 6, 20, Math.PI), seamM); seam.rotation.set(0, Math.PI / 2, 0.2); seam.position.x = 0.004; g.add(seam);
    seedG.add(g); seeds.push(g);
  });

  // a small grater + bowl of amber nutmeg powder
  const steelM = new THREE.MeshStandardMaterial({ color: '#C9CED6', roughness: 0.3, metalness: 0.75 });
  const graterG = new THREE.Group(); graterG.position.set(0.24, 1.05, 0.31); graterG.rotation.set(0.1, -0.5, 0.06); K.scene.add(graterG);
  const gbox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.03), steelM); gbox.castShadow = true; graterG.add(gbox);
  const ghandle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.09, 12), steelM); ghandle.position.set(0, 0.12, 0); ghandle.rotation.z = 0.0; graterG.add(ghandle);
  const powderM = new THREE.MeshStandardMaterial({ color: '#B4763A', roughness: 0.85 });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.035, 24), new THREE.MeshStandardMaterial({ color: '#E9E2D4', roughness: 0.35 })); bowl.position.set(0.09, 1.06, 0.39); bowl.castShadow = bowl.receiveShadow = true; K.scene.add(bowl);
  const powder = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), powderM); powder.position.set(0.09, 1.075, 0.39); powder.scale.set(1, 0.55, 1); powder.castShadow = true; K.scene.add(powder);

  // the spoon with a heaped mound of nutmeg powder (hero lifts it in the hook)
  const spoonG = new THREE.Group(); K.scene.add(spoonG);
  const spoonM = new THREE.MeshStandardMaterial({ color: '#D8DDE4', roughness: 0.28, metalness: 0.8 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.22, 10), spoonM); handle.rotation.z = Math.PI / 2; handle.position.set(-0.11, 0, 0); spoonG.add(handle);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.038, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), spoonM); scoop.scale.set(1.0, 0.55, 0.85); scoop.position.set(0.02, 0.0, 0); spoonG.add(scoop);
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), powderM); heap.scale.set(1.0, 0.75, 0.85); heap.position.set(0.02, 0.012, 0); spoonG.add(heap);
  const spoonDef = { p: [0.02, 1.06, 0.32], r: [0, 0.2, 0] };

  // amber myristicin sparkles lifting off the powder (macro shot)
  const sparkM = new THREE.MeshBasicMaterial({ color: '#FFB52E', transparent: true, opacity: 0.95 });
  const sparkG = new THREE.Group(); K.scene.add(sparkG);
  for (let i = 0; i < 20; i++) sparkG.add(new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), sparkM));
  const setSpark = (k, lt, cx, cy, cz) => {
    sparkG.visible = k > 0.02; sparkM.opacity = 0.95 * k;
    sparkG.children.forEach((m, i) => {
      const p = ((i / 20) + lt * 0.35) % 1, a = i * 2.399 + lt * 0.6;
      m.position.set(cx + Math.cos(a) * (0.03 + 0.06 * p), cy + p * 0.17 + ((i % 3) * 0.012), cz + Math.sin(a) * (0.02 + 0.05 * p));
      m.scale.setScalar((1 - p * 0.55) * (0.75 + 0.35 * Math.sin(lt * 7 + i)));
    });
  };

  const HX = -0.16, HZ = -0.45, FACE = V3(HX, 1.66, HZ + 0.11);
  const resetLive = () => {
    hero.group.visible = true; hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(HX, 0, HZ); hero.group.rotation.set(0, 0, 0);
    seedDefs.forEach(([x, y, z, ry, rz], i) => { seeds[i].position.set(x, y, z); seeds[i].rotation.set(0.25, ry, rz); });
    spoonG.position.set(...spoonDef.p); spoonG.rotation.set(...spoonDef.r); setSpark(0, 0, 0.02, 1.08, 0.36);
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ───────────────────────────── virtual world: x-ray body ─────────────────────────────
  const BODY = buildBody();

  // 1 — HOOK: hero lifts a spoonful of nutmeg powder over the island; warning pill
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'live hook: hero behind the island holding a spoon heaped with nutmeg powder over a plate of seeds; label A FEW SPOONFULS, pill NUTMEG + warning HALLUCINATIONS', draw(lt, d, t, blit) {
      resetLive();
      const k = eio(seg(lt, 0.05, 0.6));
      hero.pose({ head: [-6 * k, 14 * k, 0], lid: 0.13, look: [10 * k, -12 * k], shR: [58 * k, 0, -18 * k], elR: 70 * k, shL: [6, 0, 10], spine: [-1, 0, 0] });
      spoonG.position.set(lerp(0.02, 0.03, k), lerp(1.06, 1.32, k), lerp(0.32, 0.20, k));
      spoonG.rotation.set(0.1 * k, 0.2, 0.35 * k);
      cam.position.copy(lerpV(V3(0.46, 1.60, 2.86), V3(0.30, 1.52, 2.42), eio(lt / d))); cam.lookAt(0.02, 1.20, -0.08);
      liveRender(cam.position.distanceTo(V3(0.00, 1.18, 0.02)), { aperture: 0.0031, bloom: 0.22 }); blit();
      pill('NUTMEG', 545, 168, eob(seg(lt, 0.08, 0.32)), '#FFB52E', 'rgba(14,10,8,0.86)', 54);
      const [fx, fy] = screen(V3(0.03, 1.34, 0.20), cam);
      label('A FEW SPOONFULS', 300, 1090, fx, fy, eob(seg(lt, 0.42, 0.68)));
      const w = eob(seg(lt, 0.52, 0.76)); warning(925, 660, 0.62 * w);
      pill('HALLUCINATIONS?', 545, 1270, eob(seg(lt, 0.72, 0.96)), '#FF6B6B', 'rgba(24,8,10,0.88)', 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'heartbeat', { gain: 0.7 }); cue(st + 0.9, 'alarm', { dur: 1.0, gain: 0.25 }); }

  // 2 — THE CULPRIT: macro on the nutmeg seeds and powder, amber myristicin sparkles rise
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'live macro: whole nutmeg seeds + powder bowl, amber myristicin sparkles rise, label + pill', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false;
      const k = eio(seg(lt, 0.05, 0.6));
      seedDefs.forEach(([x, y, z, ry, rz], i) => { seeds[i].position.set(x, y, z); seeds[i].rotation.set(0.25, ry, rz + 0.10 * Math.sin(lt * 1.5 + i)); });
      setSpark(0.4 + 0.6 * k, lt, 0.09, 1.10, 0.39);
      cam.position.copy(lerpV(V3(0.16, 1.30, 0.98), V3(0.06, 1.22, 0.80), eio(lt / d))); cam.lookAt(0.04, 1.11, 0.36);
      liveRender(cam.position.distanceTo(V3(0.04, 1.11, 0.36)), { aperture: 0.0034, bloom: 0.4, bloomThreshold: 0.35, exposure: 1.02 }); blit();
      pill('THE CULPRIT', 540, 250, eob(seg(lt, 0.08, 0.32)), '#FFB52E', 'rgba(14,10,8,0.86)', 58);
      const [sx, sy] = screen(V3(0.09, 1.105, 0.39), cam);
      label('MYRISTICIN', 560, 850, sx, sy, eob(seg(lt, 0.4, 0.68)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'sparkle', { dur: 1.3, gain: 0.4 }); }

  // 3 — YOUR BODY MAY TURN IT INTO MMDA: amber myristicin flows from stomach into the liver; MAO slowed
  { const st = cut(2), tMMDA = Wd('mmda', 2) - st, tMAO = Wd('slowing', 2) - st;
    add({ id: 'S03', at: st, note: 'x-ray torso close-up: amber myristicin flows from stomach into the liver; labels LIVER + MYRISTICIN, pills TURN INTO MMDA + MAO SLOWED', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.08, 0.6));
      BODY.setLiver(0.5 + 0.5 * k); BODY.setMyr(0.45 + 0.55 * k, lt, 'liver');
      cam.position.copy(lerpV(V3(0.40, 0.16, 1.34), V3(0.20, 0.08, 1.06), eio(lt / d))); cam.lookAt(-0.04, 0.07, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(-0.04, 0.07, 0.02)) }); blit();
      pill('TURN INTO MMDA', 540, 250, eob(seg(lt, tMMDA - 0.15, tMMDA + 0.12)), '#FFD43B', 'rgba(14,10,8,0.88)', 52);
      const [lx, ly] = screen(V3(-0.12, 0.10, 0.06), cam);
      label('LIVER', 760, 720, lx, ly, eob(seg(lt, 0.30, 0.56)));
      const [mx, my] = screen(V3(-0.05, 0.05, 0.06), cam);
      label('MYRISTICIN', 250, 900, mx, my, eob(seg(lt, 0.14, 0.38)));
      pill('MAO SLOWED', 540, 1215, eob(seg(lt, tMAO, tMAO + 0.24)), '#FF8A8A', 'rgba(16,8,10,0.88)', 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'bubbles', { dur: 1.0, gain: 0.3 }); cue(st + tMMDA, 'pop', { gain: 0.35 }); }

  // 4 — BLOCKS ACETYLCHOLINE: mouth dries, heart races (cyan dots bounce off receptors around a pounding heart)
  { const st = cut(3), tMouth = Wd('mouth', 3) - st, tHeart = Wd('heart', 3) - st;
    add({ id: 'S04', at: st, note: 'x-ray torso: cyan acetylcholine dots bounce off receptors around the racing heart; pill ACETYLCHOLINE BLOCKED, labels DRY MOUTH + HEART RACES', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.5));
      const kh = eio(seg(lt, tHeart - 0.2, tHeart + 0.4));
      BODY.setHeart(0.4 + 0.6 * kh); BODY.setAch(0.5 + 0.5 * k, lt, 'block');
      BODY.heartG.scale.setScalar(1 + 0.10 * Math.sin(lt * lerp(7, 15, kh)) * (0.4 + 0.6 * kh));
      cam.position.copy(lerpV(V3(-0.46, 0.44, 1.64), V3(-0.24, 0.36, 1.26), eio(lt / d))); cam.lookAt(0.02, 0.32, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.54, focus: cam.position.distanceTo(V3(0.04, 0.32, 0.04)) }); blit();
      pill('ACETYLCHOLINE BLOCKED', 540, 250, eob(seg(lt, 0.08, 0.32)), '#9BE8FF', 'rgba(8,14,20,0.88)', 44);
      const [hx, hy] = screen(V3(0.06, 0.30, 0.08), cam);
      label('HEART RACES', 780, 700, hx, hy, eob(seg(lt, tHeart, tHeart + 0.24)));
      fpill('MOUTH DRY', 540, 1215, Math.min(eob(seg(lt, tMouth, tMouth + 0.22)), 1 - eio(seg(lt, tHeart - 0.05, tHeart + 0.15))), '#9BE8FF', 'rgba(8,14,20,0.88)', 48);
      fpill('HEART RACING', 540, 1215, eob(seg(lt, tHeart, tHeart + 0.22)), '#FF8A8A', 'rgba(16,8,10,0.88)', 48);
    } });
    cue(st, 'whoosh'); for (let b = 0.2; st + b < cut(4); b += 0.42) cue(st + b, 'heartbeat', { gain: 0.85 }); }

  // 5 — DELAY: symptoms start 3 to 6 hours later and can last 48 hours (live: hero + wall clock overlay)
  { const st = cut(4), t6 = Wd('six', 4) - st, t48 = Wd('forty-eight', 4) - st;
    add({ id: 'S05', at: st, note: 'live kitchen: hero waits beside the island; clock dial sweeps 3-6 HOURS; pill DELAYED, pill 48 HOURS', draw(lt, d, t, blit) {
      resetLive();
      hero.pose({ head: [-4, -10, 0], lid: 0.12, look: [-8, -4], shR: [18, 0, -10], elR: 30, shL: [8, 0, 12], spine: [-1, 0, 0] });
      cam.position.copy(lerpV(V3(-0.34, 1.58, 2.52), V3(-0.12, 1.50, 2.06), eio(lt / d))); cam.lookAt(0.02, 1.18, -0.05);
      liveRender(cam.position.distanceTo(V3(-0.02, 1.20, 0.02)), { aperture: 0.003, bloom: 0.22 }); blit();
      pill('DELAYED', 540, 180, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.86)', 54);
      const a = eob(seg(lt, 0.22, 0.46)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; const cx = 540, cy = 420, r = 128;
        ctx.fillStyle = 'rgba(10,12,16,0.86)'; ctx.beginPath(); ctx.arc(cx, cy, r + 18, 0, 7); ctx.fill();
        ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
        for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2; ctx.strokeStyle = i % 3 === 0 ? '#FFFFFF' : '#8FA2AE'; ctx.lineWidth = i % 3 === 0 ? 8 : 5; ctx.beginPath(); ctx.moveTo(cx + Math.sin(ang) * (r - 24), cy - Math.cos(ang) * (r - 24)); ctx.lineTo(cx + Math.sin(ang) * (r - 8), cy - Math.cos(ang) * (r - 8)); ctx.stroke(); }
        const hrs = lerp(0, 6, eio(seg(lt, 0.3, t6 + 0.5)));
        const ang = hrs / 12 * Math.PI * 2;
        ctx.strokeStyle = '#FFB52E'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ang) * (r - 44), cy - Math.cos(ang) * (r - 44)); ctx.stroke();
        ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 7); ctx.fill();
        ctx.restore();
      }
      pill('3-6 HOURS', 540, 630, eob(seg(lt, t6 - 0.1, t6 + 0.14)), '#FFB52E', 'rgba(14,10,8,0.88)', 50);
      pill('UP TO 48 HOURS', 540, 1240, eob(seg(lt, t48, t48 + 0.22)), '#FF8A8A', 'rgba(16,8,10,0.88)', 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'tock', { gain: 0.4 }); cue(st + t6, 'pop', { gain: 0.35 }); }

  // 6 — 2019 CASE: 18-28 grams, severe psychotic episode
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'x-ray torso + case card: 2019, man ate 18-28 g nutmeg, severe psychotic episode (disorganized speech, agitation, delusions)', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setBrain(0.55 + 0.35 * k, '#FFB52E'); BODY.setHeart(0.45); BODY.setLiver(0.7);
      BODY.setMyr(0.6, lt, 'brain');
      cam.position.copy(lerpV(V3(0.60, 0.42, 2.34), V3(0.32, 0.34, 1.94), eio(lt / d))); cam.lookAt(0.0, 0.30, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0, 0.30, 0)) }); blit();
      if (card(eob(seg(lt, 0.08, 0.32)), 80, 236, 920, 400, 'rgba(14,9,10,0.985)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('2019  \u00b7  MAN  \u00b7  18-28 GRAMS OF NUTMEG', 540, 296);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 72px Inter'; ctx.fillText('SEVERE PSYCHOTIC', 540, 388);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 72px Inter'; ctx.fillText('EPISODE', 540, 466);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 26px Inter'; ctx.fillText('DISORGANIZED SPEECH \u00b7 AGITATION \u00b7 DELUSIONS', 540, 528);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('ACTA MED PORT 2019  \u00b7  PMID 31962059', 540, 580);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.35 }); cue(st + 0.6, 'heartbeat', { gain: 0.6 }); }

  // 7 — 2023 CASE: young adult, severe agitation, intubated in intensive care
  { const st = cut(6), tInt = Wd('intubated', 6) - st;
    add({ id: 'S07', at: st, note: 'x-ray torso from the other side + case card: 2023, young adult, severe agitation, intubated in intensive care', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setBrain(0.5 + 0.3 * k, '#FF6B6B'); BODY.setHeart(0.7); BODY.setLiver(0.6);
      BODY.setMyr(0.5, lt, 'brain'); BODY.setAch(0.6, lt, 'block');
      BODY.heartG.scale.setScalar(1 + 0.07 * Math.sin(lt * 12));
      cam.position.copy(lerpV(V3(-0.58, 0.40, 2.28), V3(-0.30, 0.31, 1.90), eio(lt / d))); cam.lookAt(0.0, 0.26, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0, 0.26, 0)) }); blit();
      if (card(eob(seg(lt, 0.08, 0.32)), 80, 236, 920, 380, 'rgba(14,9,10,0.985)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('2023  \u00b7  YOUNG ADULT  \u00b7  NUTMEG INTOXICATION', 540, 296);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 80px Inter'; ctx.fillText('SEVERE AGITATION', 540, 392);
        ctx.fillStyle = '#FF6B6B'; ctx.font = '900 62px Inter'; ctx.fillText('INTUBATED \u00b7 ICU', 540, 478);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('CUREUS 2023  \u00b7  PMID 37915877', 540, 548);
        ctx.restore();
      }
      pill('BREATHING TUBE', 540, 1240, eob(seg(lt, tInt, tInt + 0.24)), '#FF8A8A', 'rgba(16,8,10,0.88)', 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'alarm', { dur: 1.2, gain: 0.3 }); }

  // 8 — 2024 WOMAN CASE: accidental toxic amount while cooking; tremors, dizziness, anxiety
  { const st = cut(7), tTrem = Wd('tremors', 7) - st;
    add({ id: 'S08', at: st, note: 'live kitchen + case card: 2024, 33-year-old woman accidentally used a toxic amount while cooking; tremors, dizziness, anxiety; resolved <24 h', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false;
      cam.position.copy(lerpV(V3(0.12, 1.30, 1.06), V3(0.04, 1.22, 0.86), eio(lt / d))); cam.lookAt(0.06, 1.10, 0.36);
      liveRender(cam.position.distanceTo(V3(0.06, 1.10, 0.36)), { aperture: 0.0034, bloom: 0.3 }); blit();
      const a = eob(seg(lt, 0.08, 0.32));
      if (card(a, 70, 220, 940, 560, 'rgba(14,9,10,0.985)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('2024  \u00b7  33-YEAR-OLD WOMAN', 540, 284);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 66px Inter'; ctx.fillText('ACCIDENTAL', 540, 372);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 66px Inter'; ctx.fillText('TOXIC AMOUNT', 540, 448);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 28px Inter'; ctx.fillText('WHILE COOKING', 540, 506);
        ctx.fillStyle = '#FF8A8A'; ctx.font = '800 27px Inter'; ctx.fillText('DRY MOUTH \u00b7 TREMORS \u00b7 DIZZINESS', 540, 574);
        ctx.fillStyle = '#FF8A8A'; ctx.font = '800 27px Inter'; ctx.fillText('ANXIETY \u00b7 ELECTROLYTE IMBALANCE', 540, 618);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('CUREUS 2024  \u00b7  PMID 39559662', 540, 694);
        ctx.fillStyle = '#7BE3A4'; ctx.font = '800 24px Inter'; ctx.fillText('SYMPTOMS RESOLVED WITHIN 24 HOURS', 540, 742);
        ctx.restore();
      }
      const w = eob(seg(lt, tTrem, tTrem + 0.24));
      if (w > 0) { ctx.save(); ctx.globalAlpha = w * 0.85; ctx.strokeStyle = '#FFB52E'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); const yy = 1030 + i * 46; for (let x = 0; x <= 240; x += 8) { const yv = yy + Math.sin(x * 0.12 + lt * 22 + i) * 10; if (x === 0) ctx.moveTo(420 + x, yv); else ctx.lineTo(420 + x, yv); } ctx.stroke(); } ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'tock', { gain: 0.4 }); }

  // 9 — 2024 CHILD MACE CASE: six pieces of mace -> reversible coma
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'x-ray head close-up + case card: 2024, 6-year-old ate 6 pieces of mace, reversible coma, respiratory acidosis, discharged 36 h', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.6));
      BODY.setBrain(0.35 + 0.35 * k, '#FFB52E'); BODY.setLiver(0.6); BODY.setMyr(0.45, lt, 'brain');
      cam.position.copy(lerpV(V3(-0.40, 1.18, 1.42), V3(-0.18, 1.10, 1.06), eio(lt / d))); cam.lookAt(0, 1.05, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.52, focus: cam.position.distanceTo(V3(0, 1.05, 0.03)) }); blit();
      if (card(eob(seg(lt, 0.08, 0.32)), 70, 230, 940, 440, 'rgba(14,9,10,0.985)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('2024  \u00b7  6-YEAR-OLD  \u00b7  MACE (SEED COVERING)', 540, 296);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 74px Inter'; ctx.fillText('REVERSIBLE', 540, 390);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 74px Inter'; ctx.fillText('COMA', 540, 468);
        ctx.fillStyle = '#FF8A8A'; ctx.font = '800 28px Inter'; ctx.fillText('RESPIRATORY ACIDOSIS', 540, 536);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('CUREUS 2024  \u00b7  PMID 39850188', 540, 592);
        ctx.fillStyle = '#7BE3A4'; ctx.font = '800 24px Inter'; ctx.fillText('DISCHARGED 36 HOURS AFTER INGESTION', 540, 638);
        ctx.restore();
      }
      pill('SIX PIECES OF MACE', 540, 1240, eob(seg(lt, 0.4, 0.66)), '#FFB52E', 'rgba(14,10,8,0.88)', 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'alarm', { dur: 1.0, gain: 0.28 }); }

  // 10 — SEIZURES: brain close-up with chaotic seizure wave panel and lightning
  { const st = cut(9), tSz = Wd('seizures', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray head close-up: brain flashes red, chaotic seizure wave panel, lightning bolts; pill SEIZURES, card 2015', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.5));
      BODY.setBrain(0.6 + 0.4 * k, '#FF3B3B'); BODY.setLiver(0.5); BODY.setMyr(0.5, lt, 'swirl');
      BODY.brainG.scale.setScalar(1 + 0.05 * Math.sin(lt * 16 + Math.sin(lt * 8) * 2));
      cam.position.copy(lerpV(V3(0.44, 1.20, 1.36), V3(0.24, 1.11, 1.02), eio(lt / d))); cam.lookAt(0, 1.05, 0.03);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.02, bloom: 0.6, bloomThreshold: 0.38, vignette: 0.5, focus: cam.position.distanceTo(V3(0, 1.05, 0.03)) }); blit();
      const sh = Math.max(0, Math.sin(lt * 13)) * (0.4 + 0.6 * k);
      ctx.save(); ctx.globalAlpha = 0.08 + 0.14 * sh; ctx.fillStyle = '#FF2D2D'; ctx.fillRect(0, 0, W, H); ctx.restore();
      pill('SEIZURES', 540, 240, eob(seg(lt, tSz - 0.12, tSz + 0.14)), '#FF6B6B', 'rgba(24,8,10,0.9)', 60);
      if (card(eob(seg(lt, 0.08, 0.3)), 90, 320, 900, 170, 'rgba(14,9,10,0.985)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 25px Inter'; ctx.fillText('2015  \u00b7  INTENTIONAL SEVERE NUTMEG INTOXICATION', 540, 382);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 44px Inter'; ctx.fillText('SEIZURES REPORTED', 540, 446);
        ctx.restore();
      }
      const [bx, by] = screen(V3(0.09, 1.10, 0.08), cam);
      const ph = (lt * 2.1) % 1;
      if (lt > 0.2) { shockBolt(bx + 150, by - 150, 0.7, (1 - ph) * 0.9, 0.25); shockBolt(bx - 150, by - 130, 0.55, ph * 0.75 * (ph < 0.6 ? 1 : 0), -0.3); }
      wavePanel(lt, eob(seg(lt, 0.25, 0.48)), 90, 1040, 900, 240, 2.2, 0.95, '#FF6B6B', 'SEIZURE ACTIVITY');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'alarm', { dur: 1.6, gain: 0.45 }); for (let b = 0.3; st + b < cut(10) - 0.2; b += 0.5) cue(st + b, 'zip', { gain: 0.5 }); }

  // 11 — TREATMENT IS SUPPORTIVE: fluids, monitoring, breathing tube
  { const st = cut(10), tFlu = Wd('fluids', 10) - st, tTube = Wd('breathing', 10) - st;
    add({ id: 'S11', at: st, note: 'x-ray torso: cyan IV fluids flow in, heart steadies; pills SUPPORTIVE CARE, FLUIDS/MONITORING, BREATHING TUBE', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.8));
      BODY.setBrain(0.5 * (1 - 0.8 * k), '#FFB52E'); BODY.setHeart(0.6 * (1 - 0.5 * k)); BODY.setLiver(0.5 * (1 - 0.4 * k));
      BODY.setAch(0.6, lt, 'flow'); BODY.setMyr(0.35 * (1 - 0.5 * k), lt, 'brain');
      BODY.heartG.scale.setScalar(1 + 0.05 * Math.sin(lt * 5.4));
      cam.position.copy(lerpV(V3(-0.50, 0.42, 2.16), V3(-0.27, 0.33, 1.80), eio(lt / d))); cam.lookAt(0.02, 0.26, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.48, focus: cam.position.distanceTo(V3(0.02, 0.26, 0)) }); blit();
      fpill('SUPPORTIVE CARE', 540, 214, Math.min(eob(seg(lt, 0.05, 0.28)), 1 - eio(seg(lt, tFlu - 0.2, tFlu))), '#FFD43B', 'rgba(14,12,8,0.88)', 52);
      fpill('FLUIDS \u00b7 MONITORING', 540, 214, Math.min(eob(seg(lt, tFlu, tFlu + 0.22)), 1 - eio(seg(lt, tTube - 0.15, tTube + 0.05))), '#9BE8FF', 'rgba(8,14,20,0.9)', 50);
      const iv = eob(seg(lt, tFlu - 0.2, tFlu + 0.2)); if (iv > 0) { ctx.save(); ctx.globalAlpha = iv * 0.9; ctx.strokeStyle = '#9BE8FF'; ctx.lineWidth = 7; ctx.setLineDash([16, 22]); ctx.lineDashOffset = -lt * 150; ctx.beginPath(); ctx.moveTo(1040, 690); ctx.quadraticCurveTo(880, 700, 770, 760); ctx.stroke(); ctx.restore(); }
      pill('BREATHING TUBE', 540, 1240, eob(seg(lt, tTube, tTube + 0.22)), '#FF8A8A', 'rgba(16,8,10,0.88)', 44);
    } });
    cue(st, 'whoosh'); cue(st + tFlu, 'bubbles', { dur: 1.1, gain: 0.35 }); cue(st + tTube, 'pop', { gain: 0.3 }); }

  // 12 — MOST PEOPLE RECOVER WITHIN 24 TO 48 HOURS
  { const st = cut(11), t24 = Wd('24', 11) - st;
    add({ id: 'S12', at: st, note: 'x-ray torso calm: brain and heart settle, green check RECOVERY; pill 24-48 HOURS', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setBrain(0.25 * (1 - k), '#FFB52E'); BODY.setHeart(0.3 * (1 - 0.6 * k)); BODY.setLiver(0.35 * (1 - 0.5 * k));
      BODY.setAch(0.7, lt, 'flow');
      BODY.heartG.scale.setScalar(1 + 0.045 * Math.sin(lt * 5.2));
      cam.position.copy(lerpV(V3(0.52, 0.44, 2.20), V3(0.28, 0.34, 1.84), eio(lt / d))); cam.lookAt(0.0, 0.26, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, bloom: 0.48, focus: cam.position.distanceTo(V3(0, 0.26, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.3)); pill('RECOVERY', 540, 214, a, '#7BE3A4', 'rgba(8,16,12,0.9)', 54);
      pill('24-48 HOURS', 540, 1240, eob(seg(lt, t24, t24 + 0.22)), '#FFD43B', 'rgba(14,12,8,0.88)', 50);
      const [hx, hy] = screen(V3(0.06, 0.30, 0.08), cam);
      label('SYMPTOMS CLEAR', 320, 720, hx, hy, eob(seg(lt, 0.55, 0.8)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 1.2, gain: 0.35 }); cue(st + t24, 'pop', { gain: 0.35 }); }

  // 13 — end card: hero face to camera, CHECK THE DOSE, COULD ONE SPOONFUL BE TOO MANY?
  { const st = cut(12), tFew = Wd('few', 12) - st;
    add({ id: 'S13', at: st, note: 'end card: hero face to camera, green check CHECK THE DOSE, pill A FEW SPOONFULS TOO MANY? synced to spoken question', draw(lt, d, t, blit) {
      resetLive(); hero.pose({ head: [0, 0, 0], lid: 0.08, look: [0, 0], shL: [4, 0, 9], shR: [4, 0, -9], spine: [-1, 0, 0] });
      cam.position.copy(lerpV(V3(0.01, 1.60, 1.04), V3(-0.11, 1.63, 0.70), eio(lt / d))); cam.lookAt(FACE.x, FACE.y - 0.02, FACE.z);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.003, bloom: 0.22 }); blit();
      const a = eob(seg(lt, 0.18, 0.42)); pill('CHECK THE DOSE', 540, 245, a, '#7BE3A4', 'rgba(8,16,12,0.86)', 52);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(176, 236); ctx.lineTo(200, 262); ctx.lineTo(248, 208); ctx.stroke(); ctx.restore();
      }
      pill('A FEW SPOONFULS TOO MANY?', 540, 1245, eob(seg(lt, tFew, tFew + 0.25)), '#FFD43B', 'rgba(14,12,8,0.86)', 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.22, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
