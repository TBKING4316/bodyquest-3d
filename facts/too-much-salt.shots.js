// WHAT HAPPENS IF YOU EAT TOO MUCH SALT? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Sacks 2001 N Engl J Med (PMID 11136953); He 2013 BMJ (PMID 23558162);
// Strazzullo 2009 BMJ (PMID 19934192); Sonani & Al-Dhahir 2023 StatPearls (PMID 28722989);
// Shrimanker & Bhattarai 2023 StatPearls (PMID 31082167); Merck Manual Jul 2025;
// Yun 2023 Korean J Intern Med (PMID 36578134); WHO Sodium reduction fact sheet.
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

// ───────────────────────────── THE X-RAY BODY (glass torso, head, kidneys, heart, arteries, brain) ─────────────────────────────
function buildBody() {
  const scene = darkScene('#04070E');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  const headGlass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.18, emissive: '#0E4052', emissiveIntensity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.16 });
  const kidneyM = new THREE.MeshStandardMaterial({ color: '#FFB347', roughness: 0.38, emissive: '#B85C00', emissiveIntensity: 0.8 });
  const ureterM = new THREE.MeshStandardMaterial({ color: '#F2C36B', roughness: 0.45, emissive: '#7A4A00', emissiveIntensity: 0.4 });
  const bladderM = new THREE.MeshPhysicalMaterial({ color: '#E7C979', roughness: 0.4, transparent: true, opacity: 0.55, emissive: '#8A6A00', emissiveIntensity: 0.25 });
  const heartM = new THREE.MeshPhysicalMaterial({ color: '#E8485E', roughness: 0.32, clearcoat: 0.7, emissive: '#8A0F20', emissiveIntensity: 0.55 });
  const vesselM = new THREE.MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.4, emissive: '#B32020', emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
  const BRAIN0 = new THREE.Color('#E89AAC'), BRAIN_E0 = new THREE.Color('#A13A50');
  const brainM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.5, emissive: '#A13A50', emissiveIntensity: 0.22 });
  const goldM = new THREE.MeshStandardMaterial({ color: '#FFD43B', roughness: 0.25, metalness: 0.3, emissive: '#C98A00', emissiveIntensity: 1.4, transparent: true, opacity: 0.95 });
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#7FE8FF', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.6, emissive: '#1B7898', emissiveIntensity: 0.7 });

  const group = new THREE.Group(); scene.add(group);

  // glass torso + neck + head
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.66, 16, 40), glass); shell.position.y = 0.14; shell.scale.set(1.15, 1.0, 0.70); group.add(shell);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.18, 20, 1, true), headGlass); neck.position.set(0, 0.85, 0); group.add(neck);
  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.20, 32, 26), headGlass); headShell.position.set(0, 1.06, 0); headShell.scale.set(0.95, 1.08, 0.92); group.add(headShell);

  // spine, vertebrae, ribs (one dim column + full rings, never loose arcs)
  const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.80, 8, 18), bone); spine.position.set(0, 0.16, -0.17); group.add(spine);
  for (let i = 0; i < 9; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), bone); v.position.set(0, 0.53 - i * 0.092, -0.17); group.add(v); }
  for (let i = 0; i < 5; i++) {
    const y = 0.44 - i * 0.105, r = 0.185 + i * 0.016;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0068, 8, 44), bone);
    rib.position.set(0, y, -0.06); rib.rotation.set(Math.PI / 2 + 0.06, 0, 0); rib.scale.set(1.0, 0.62, 1.0); group.add(rib);
  }
  const clav = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.28, 6, 10), bone); clav.rotation.z = Math.PI / 2; clav.position.set(0, 0.62, 0.05); group.add(clav);

  // brain inside the glass head (with darker gyri grooves so the glow keeps its shape)
  const brainG = new THREE.Group(); brainG.position.set(0, 1.06, 0); group.add(brainG);
  const brain1 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 22), brainM); brain1.scale.set(0.95, 1.02, 0.85); brain1.position.set(0, 0.015, 0); brainG.add(brain1);
  const brain2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 16), brainM); brain2.position.set(0, -0.045, -0.075); brain2.scale.set(1.1, 0.75, 0.8); brainG.add(brain2);
  const brain3 = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.09, 8, 12), brainM); brain3.position.set(0, -0.10, -0.01); brainG.add(brain3);
  const gyriM = new THREE.MeshStandardMaterial({ color: '#7E3348', roughness: 0.75, emissive: '#2A0A14', emissiveIntensity: 0.18 });
  const onBrain = (lat, lon) => {
    const cl = Math.cos(lat), cx = Math.sin(lon) * cl, cy = Math.sin(lat), cz = Math.cos(lon) * cl;
    return V3(cx * 0.134, 0.015 + cy * 0.144, cz * 0.121);
  };
  for (let i = 0; i < 9; i++) {
    const lat = -0.68 + i * 0.17, pts = [];
    for (let j = 0; j <= 8; j++) {
      const lon = -1.15 + j * 0.29, wob = 0.15 * Math.sin(j * 2.1 + i * 1.7);
      pts.push(onBrain(lat + wob, lon + 0.45));
    }
    const c = new THREE.CatmullRomCurve3(pts, false);
    brainG.add(new THREE.Mesh(new THREE.TubeGeometry(c, 28, 0.0052, 6, false), gyriM));
  }
  for (const s of [-1, 1]) {
    const pts = []; for (let j = 0; j <= 8; j++) { const lat = -0.75 + j * 0.20; pts.push(onBrain(lat, s * (0.12 + 0.10 * Math.sin(j * 1.9)))); }
    const c = new THREE.CatmullRomCurve3(pts, false);
    brainG.add(new THREE.Mesh(new THREE.TubeGeometry(c, 28, 0.0052, 6, false), gyriM));
  }

  // kidneys + ureters + bladder
  const kidL = new THREE.Group(), kidR = new THREE.Group();
  for (const [g, s] of [[kidL, -1], [kidR, 1]]) {
    g.position.set(s * 0.155, -0.085, 0.0);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 18), kidneyM); k.scale.set(0.62, 1.25, 0.62); k.rotation.z = s * 0.28; g.add(k);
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
    [V3(0, 1.01, 0.01), V3(-0.075, 1.06, 0.0), V3(-0.11, 1.10, 0.0)],
    [V3(0, 1.01, 0.01), V3(0.075, 1.06, 0.0), V3(0.11, 1.10, 0.0)],
  ];
  for (const pts of art) group.add(tube(pts, 0.011, vesselM));

  // gold sodium ions travelling from the blood into the kidneys and out through the urine
  const sodiumG = new THREE.Group(); group.add(sodiumG);
  const NNa = 34;
  for (let i = 0; i < NNa; i++) sodiumG.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), goldM));

  // cyan water droplets (thirst / dehydration)
  const waterG = new THREE.Group(); group.add(waterG);
  const NWA = 30, wSeeds = [];
  for (let i = 0; i < NWA; i++) {
    waterG.add(new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), waterM));
    const a = (i / NWA) * Math.PI * 2, r = 0.06 + (i % 5) * 0.055, y = -0.25 + ((i * 13) % 60) / 60 * 0.62;
    wSeeds.push([Math.cos(a) * r + (i % 2 ? 0.07 : -0.07), y, 0.02 + Math.sin(a) * 0.04]);
  }

  const point = new THREE.PointLight('#8BEEFF', 3.0, 5, 1.8); point.position.set(0.7, 0.5, 1.3); scene.add(point);

  const api = {
    scene, group, brainG, heartG, kidL, kidR,
    setBrain(k, shrink = 0, col = '#FF4D4D') {
      k = clamp(k, 0, 1);
      const c = new THREE.Color(col);
      brainM.color.copy(BRAIN0).lerp(c, 0.62 * k); brainM.emissive.copy(BRAIN_E0).lerp(c, 0.72 * k); brainM.emissiveIntensity = 0.18 + 0.5 * k;
      brainG.scale.setScalar(1 - 0.14 * shrink * k);
    },
    setPressure(k) {
      vesselM.color.copy(new THREE.Color('#FF6B6B')).lerp(new THREE.Color('#FF2D2D'), k);
      vesselM.emissiveIntensity = 0.35 + 1.35 * k; vesselM.opacity = 0.85;
    },
    setKidneys(k) { kidL.scale.setScalar(1 + 0.17 * k); kidR.scale.setScalar(1 + 0.17 * k); kidneyM.emissiveIntensity = 0.8 + 1.0 * k; },
    setSodium(k, lt) {
      sodiumG.visible = k > 0.02; goldM.opacity = Math.min(1, 0.25 + 0.75 * k);
      sodiumG.children.forEach((m, i) => {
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
      });
    },
    setWater(k, lt, mode = 'out') {
      waterG.visible = k > 0.02;
      waterM.opacity = mode === 'out' ? 0.6 * k : 0.55 * k;
      waterG.children.forEach((m, i) => {
        const p = ((i / NWA) + lt * 0.28) % 1;
        if (mode === 'head' || mode === 'headout') {
          const inward = mode === 'head';
          const r = inward ? lerp(0.52, 0.19, p) : lerp(0.20, 0.56, p);
          const a = i * 2.399 + (inward ? p * 2.5 : p * 2.5);
          m.position.set(Math.cos(a) * r * 0.85, 1.06 + Math.sin(a) * r, 0.10 + Math.sin(a * 0.6) * 0.18);
          m.scale.setScalar(0.85 + 0.35 * Math.sin(Math.PI * p));
        } else {
          const b = wSeeds[i], s = 1 + 0.62 * p;
          m.position.set(b[0] * s, b[1] + 0.25 * p, b[2] + 0.25 * p);
          m.scale.setScalar(0.75 + 0.5 * Math.sin(Math.PI * p));
        }
      });
    },
    reset() {
      group.rotation.set(0, 0, 0); group.position.set(0, 0, 0);
      api.setBrain(0); api.setPressure(0); api.setKidneys(0); api.setSodium(0, 0); api.setWater(0, 0);
      heartG.scale.setScalar(1); brainG.scale.setScalar(1);
    },
  };
  api.reset();
  return api;
}

// ───────────────────────────── SALT PARTICLES IN THE BLOOD VESSEL (macro) ─────────────────────────────
function buildSaltVessel(VS) {
  const g = new THREE.Group(); VS.scene.add(g);
  const goldM = new THREE.MeshStandardMaterial({ color: '#FFD43B', roughness: 0.25, metalness: 0.3, emissive: '#C98A00', emissiveIntensity: 1.6 });
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#7FE8FF', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.62, emissive: '#1B7898', emissiveIntensity: 0.85 });
  const na = [], wa = [];
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), goldM); g.add(m); na.push({ m, a: i * 1.3, r: 0.55 + 0.25 * (i % 4), z0: i * 1.7, sp: 0.6 }); }
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), waterM); g.add(m); wa.push({ m, a: i * 0.9, r: 0.5 + 0.32 * (i % 5), z0: i * 1.1 + 0.4, sp: 0.55 }); }
  const heroNa = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), goldM); VS.scene.add(heroNa);
  const heroWa = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12), waterM); VS.scene.add(heroWa);
  return {
    update(lt, camZ, k = 1) {
      g.visible = k > 0.02; heroNa.visible = k > 0.02; heroWa.visible = k > 0.02;
      na.forEach((o) => { const z = camZ - 1.8 - ((o.z0 + lt * o.sp * 2) % 16); o.m.position.set(Math.cos(o.a + lt * 0.15) * o.r, Math.sin(o.a + lt * 0.15) * o.r * 0.85, z); });
      wa.forEach((o) => { const z = camZ - 2.1 - ((o.z0 + lt * o.sp * 2) % 16); o.m.position.set(Math.cos(o.a + 0.6 + lt * 0.12) * o.r, Math.sin(o.a + 0.6 + lt * 0.12) * o.r * 0.85, z); });
      heroNa.position.set(0.22, 0.13, camZ - 2.6 + 0.10 * Math.sin(lt * 1.8));
      heroWa.position.set(-0.25, -0.15, camZ - 2.3 + 0.08 * Math.sin(lt * 1.5));
    },
    heroNa, heroWa,
  };
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.011, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.52, bloomThreshold: 0.42, vignette: 0.46 };
  const VLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.55, bloomThreshold: 0.5 };

  // ───────────────────────────── live world: kitchen, hero, side table, plate, salt shaker ─────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#3E7CC9', pants: '#2B3550' });
  K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  // kitchen island counter in the foreground: plate of salty snacks, salt shaker
  const woodM = new THREE.MeshStandardMaterial({ color: '#9A6C48', roughness: 0.52 }), cabM = new THREE.MeshStandardMaterial({ color: '#5F8F7E', roughness: 0.55 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.52), woodM); top.position.set(0.10, 1.00, 0.42); top.castShadow = top.receiveShadow = true; K.scene.add(top);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.94, 0.42), cabM); base.position.set(0.10, 0.47, 0.42); base.castShadow = base.receiveShadow = true; K.scene.add(base);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.02, 32), new THREE.MeshStandardMaterial({ color: '#F4F0E8', roughness: 0.3 })); plate.position.set(0.00, 1.045, 0.36); plate.castShadow = plate.receiveShadow = true; K.scene.add(plate);
  // salty snack pile on the plate
  const snackM = new THREE.MeshStandardMaterial({ color: '#E3B24A', roughness: 0.75 });
  for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), snackM); const a = i * 2.1; f.position.set(0.00 + Math.cos(a) * (0.03 + (i % 3) * 0.014), 1.075 + (i % 3) * 0.016, 0.36 + Math.sin(a) * (0.03 + (i % 2) * 0.014)); f.scale.set(1.0, 0.55, 0.8); f.rotation.set(i * 0.5, i * 0.9, 0); f.castShadow = true; K.scene.add(f); }
  const pile = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.045, 18), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.8, emissive: '#FFFFFF', emissiveIntensity: 0.08 })); pile.position.set(0.00, 1.078, 0.36); pile.scale.set(1, 0.15, 1); K.scene.add(pile);

  // salt shaker (glass body, salt fill, metal cap)
  const shaker = new THREE.Group();
  const shBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.13, 24), new THREE.MeshPhysicalMaterial({ color: '#E8F4FF', roughness: 0.08, transparent: true, opacity: 0.36, clearcoat: 1 }));
  const shSalt = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.037, 0.075, 20), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.75, emissive: '#FFFFFF', emissiveIntensity: 0.15 }));
  const shCap = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.045, 0.032, 24), new THREE.MeshStandardMaterial({ color: '#C9CED6', roughness: 0.28, metalness: 0.85 }));
  shBody.position.y = 0.065; shSalt.position.y = 0.045; shCap.position.y = 0.146;
  const shDome = new THREE.Mesh(new THREE.SphereGeometry(0.039, 20, 12), shCap.material); shDome.scale.y = 0.45; shDome.position.y = 0.162;
  shaker.add(shBody, shSalt, shCap, shDome); K.scene.add(shaker);
  for (let i = 0; i < 6; i++) { const hole = new THREE.Mesh(new THREE.CircleGeometry(0.004, 8), new THREE.MeshBasicMaterial({ color: '#18202A' })); const a = i / 6 * Math.PI * 2; hole.position.set(Math.cos(a) * 0.02, 0.18, Math.sin(a) * 0.02); hole.rotation.x = -Math.PI / 2; shaker.add(hole); }

  // falling salt grains
  const grainM = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.95 });
  const grainG = new THREE.Group(); K.scene.add(grainG);
  for (let i = 0; i < 20; i++) grainG.add(new THREE.Mesh(new THREE.SphereGeometry(0.0048, 8, 6), grainM));
  const setGrains = (k, lt, ox, oz, topY, landY) => {
    grainG.visible = k > 0.02; grainM.opacity = 0.95 * k;
    grainG.children.forEach((m, i) => {
      const p = ((i / 20) * 0.55 + lt * 1.9) % 1, spread = 0.35 + 0.75 * p;
      m.position.set(ox + ((i % 5) - 2) * 0.013 * spread, topY - p * (topY - landY), oz + ((i % 3) - 1) * 0.014 * spread);
      m.visible = k > 0.02 && p < 0.93; m.scale.setScalar(0.75 + 0.55 * Math.sin(Math.PI * Math.min(1, p * 1.15)));
    });
  };

  const HX = -0.16, HZ = -0.45, FACE = V3(HX, 1.66, HZ + 0.11);
  const resetLive = () => {
    hero.group.visible = true; hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(HX, 0, HZ); hero.group.rotation.set(0, 0, 0);
    shaker.position.set(0.20, 1.032, 0.40); shaker.rotation.set(0, 0, 0); pile.scale.set(1, 0.15, 1); setGrains(0, 0, 0.5, 0.3, 1.2, 1.07);
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const shakerTip = () => { const p = new THREE.Vector3(0, 0.17, 0); shaker.localToWorld(p); return p; };

  // ───────────────────────────── virtual worlds ─────────────────────────────
  const BODY = buildBody();
  const VS = SETS.vessel(E);
  const SALT = buildSaltVessel(VS);

  // 1 — HOOK: a salty meal, salt pours onto the plate
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'live hook: salt pours from the shaker onto the plate, hero watches', draw(lt, d, t, blit) {
      resetLive();
      const k = eio(seg(lt, 0.05, 0.5)), pour = eob(seg(lt, 0.35, 0.6));
      hero.pose({ head: [lerp(2, -7, k), -16 * k, 0], lid: 0.14, look: [-12 * k, -14 * k], shL: [6, 0, 10], shR: [8, 0, -10], spine: [-1, 0, 0] });
      shaker.position.set(lerp(0.20, 0.13, k), lerp(1.032, 1.23, k), lerp(0.40, 0.38, k));
      shaker.rotation.z = lerp(0, 1.16, k);
      pile.scale.set(1, lerp(0.15, 1.25, eio(seg(lt, 0.5, d * 0.95))), 1);
      K.scene.updateMatrixWorld(true);
      setGrains(pour, lt, -0.02, 0.36, 1.29, 1.10);
      cam.position.copy(lerpV(V3(0.42, 1.64, 2.95), V3(0.30, 1.56, 2.55), eio(lt / d))); cam.lookAt(0.02, 1.24, -0.05);
      liveRender(cam.position.distanceTo(V3(0.02, 1.20, 0.0)), { aperture: 0.0031, bloom: 0.22 }); blit();
      pill('SALTY MEAL', 790, 140, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.86)', 50);
      const tip = shakerTip(); const [sx, sy] = screen(tip, cam);
      label('SALT', 160, 1110, sx, sy, eob(seg(lt, 0.5, 0.78)));
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'sizzle', { dur: 1.4, gain: 0.18 }); }

  // 2 — SODIUM DECIDES WHERE WATER GOES (macro vessel: gold sodium + cyan water following)
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'macro blood vessel: gold sodium ions, cyan water droplets drift with them', draw(lt, d, t, blit) {
      const cz = lerp(0.80, -0.95, eio(lt / d));
      cam.position.set(0.02 * Math.sin(lt * 0.7), 0.0, cz); cam.lookAt(0.0, 0.0, cz - 6.0);
      VS.update(t, cz, 0, 0); SALT.update(lt, cz, 1);
      E.render(VS.scene, cam, { ...VLOOK, focus: 2.6, exposure: 1.02 }); blit();
      const [nx, ny] = screen(SALT.heroNa.position, cam), [wx, wy] = screen(SALT.heroWa.position, cam);
      label('SODIUM', 810, 560, nx, ny, eob(seg(lt, 0.25, 0.5)));
      label('WATER FOLLOWS', 270, 1135, wx, wy, eob(seg(lt, 0.65, 0.9)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.6, gain: 0.55 }); }

  // 3 — KIDNEYS DUMP THE EXCESS SODIUM INTO URINE (x-ray close-up on kidneys)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'x-ray: kidneys glow amber, gold sodium ions leave through the ureters to the bladder', draw(lt, d, t, blit) {
      BODY.reset(); BODY.setKidneys(0.9 + 0.1 * Math.sin(lt * 4)); BODY.setSodium(1, lt); BODY.setPressure(0.15);
      cam.position.copy(lerpV(V3(0.42, 0.02, 1.46), V3(0.22, -0.04, 1.16), eio(lt / d))); cam.lookAt(0.04, -0.16, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.04, -0.16, 0.0)) }); blit();
      pill('KIDNEYS', 540, 250, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.86)', 62);
      const [kx, ky] = screen(V3(0.155, -0.085, 0.02), cam);
      label('FILTER THE EXCESS', 300, 640, kx, ky, eob(seg(lt, 0.35, 0.62)));
      const [ux, uy] = screen(V3(0, -0.48, 0.02), cam);
      label('URINE', 820, 1250, ux, uy, eob(seg(lt, 0.7, 0.94)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'bubbles', { dur: 1.0, gain: 0.3 }); }

  // 4 — BRAIN TURNS ON THIRST (x-ray head, brain glows warm, water rushes in)
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'x-ray head: brain switches on a warm thirst signal, cyan water droplets draw inward', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.1, 0.55));
      BODY.setBrain(0.35 + 0.45 * k + 0.08 * Math.sin(lt * 3), 0, '#FFB85C'); BODY.setWater(k, lt, 'head'); BODY.setKidneys(0.25);
      cam.position.copy(lerpV(V3(0.50, 1.18, 1.60), V3(0.26, 1.12, 1.30), eio(lt / d))); cam.lookAt(0.0, 1.03, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, bloom: 0.30, focus: cam.position.distanceTo(V3(0, 1.02, 0)) }); blit();
      pill('THIRST: ON', 540, 250, eob(seg(lt, 0.15, 0.4)), '#9BE8FF', 'rgba(8,14,20,0.86)', 60);
      const [bx, by] = screen(V3(0.08, 1.08, 0.03), cam);
      label('BRAIN SIGNAL', 790, 700, bx, by, eob(seg(lt, 0.48, 0.74)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'sparkle', { dur: 1.0, gain: 0.35 }); }

  // 5 — EXTRA WATER RAISES PRESSURE IN THE ARTERIES (x-ray heart + glowing arteries)
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'x-ray close-up: heart pounds, arteries glow red as pressure rises, gold sodium in the stream', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setPressure(0.3 + 0.7 * k); BODY.setKidneys(0.35);
      BODY.setBrain(0.2, 0, '#FFE08A'); BODY.setSodium(0.55, lt);
      BODY.heartG.scale.setScalar(1 + 0.07 * Math.sin(lt * 9) * (0.5 + 0.5 * k));
      cam.position.copy(lerpV(V3(0.52, 0.36, 1.34), V3(0.25, 0.29, 0.98), eio(lt / d))); cam.lookAt(0.03, 0.28, 0.01);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.02, bloom: 0.58, focus: cam.position.distanceTo(V3(0.04, 0.28, 0.01)) }); blit();
      pill('PRESSURE UP', 540, 250, eob(seg(lt, 0.1, 0.36)), '#FF8A8A', 'rgba(16,8,10,0.86)', 62);
      const [hx, hy] = screen(V3(0.07, 0.29, 0.06), cam);
      label('HEART', 300, 1170, hx, hy, eob(seg(lt, 0.4, 0.66)));
      const [ax, ay] = screen(V3(0.0, 0.08, 0.02), cam);
      label('ARTERIES', 800, 720, ax, ay, eob(seg(lt, 0.72, 0.95)));
    } });
    for (let b = 0.15; st + b < cut(5); b += 0.48) cue(st + b, 'heartbeat', { gain: 0.9 }); cue(st, 'whoosh'); }

  // 6 — DO IT EVERY DAY, AND THE PRESSURE STAYS HIGH (live kitchen + illustrative BP bar)
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'live: hero keeps eating, shaker on the counter, a BP bar climbs into the red', draw(lt, d, t, blit) {
      resetLive(); const k = eio(seg(lt, 0.08, 0.55));
      hero.pose({ head: [-5, 10, 0], lid: 0.12, look: [8, -2], shR: [52 * k, 0, -16 * k], elR: 86 * k, shL: [6, 0, 10], spine: [-1, 0, 0] });
      pile.scale.set(1, 1.35, 1);
      cam.position.copy(lerpV(V3(0.58, 1.62, 2.78), V3(0.36, 1.50, 2.34), eio(lt / d))); cam.lookAt(-0.02, 1.24, -0.08);
      liveRender(cam.position.distanceTo(V3(-0.02, 1.30, -0.10)), { aperture: 0.0032, bloom: 0.22 }); blit();
      pill('EVERY DAY', 830, 180, eob(seg(lt, 0.08, 0.34)), '#FFD43B', 'rgba(14,12,8,0.86)', 54);
      // illustrative blood-pressure gauge on the right
      const a = eob(seg(lt, 0.25, 0.5)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,12,16,0.82)'; ctx.beginPath(); ctx.roundRect(820, 330, 200, 610, 36); ctx.fill();
        ctx.textAlign = 'center'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('BP', 920, 392);
        ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(888, 440, 64, 380, 32); ctx.fill();
        const lvl = 0.25 + 0.7 * eio(seg(lt, 0.15, d * 0.82));
        const g = ctx.createLinearGradient(0, 820, 0, 440); g.addColorStop(0, '#57E08A'); g.addColorStop(0.55, '#FFD43B'); g.addColorStop(1, '#FF4D4D');
        ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(896, 820 - 360 * lvl, 48, 360 * lvl, 24); ctx.fill();
        ctx.fillStyle = lvl > 0.7 ? '#FF6B6B' : '#FFD43B'; ctx.font = '900 38px Inter'; ctx.fillText(lvl > 0.7 ? 'HIGH' : 'RISING', 920, 890);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 17px Inter'; ctx.fillText('ILLUSTRATIVE', 920, 922);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'heartbeat', { gain: 0.7 }); cue(st + 0.85, 'heartbeat', { gain: 0.8 }); }

  // 7 — 2001 DASH-SODIUM: cutting sodium lowered systolic pressure by almost seven points
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'x-ray torso + stat card: 2001 DASH-Sodium, -6.7 mmHg systolic (high vs low, control diet)', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setPressure(0.5 + 0.2 * k); BODY.setKidneys(0.4); BODY.setSodium(0.5, lt);
      BODY.heartG.scale.setScalar(1 + 0.05 * Math.sin(lt * 7));
      cam.position.copy(lerpV(V3(0.62, 0.42, 2.38), V3(0.33, 0.32, 1.98), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0, 0.20, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,12,0.90)'; ctx.beginPath(); ctx.roundRect(105, 255, 870, 330, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('2001  \u00b7  DASH-SODIUM TRIAL', 540, 316);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 102px Inter'; ctx.fillText('-6.7 mmHg', 540, 425);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 30px Inter'; ctx.fillText('SYSTOLIC: HIGH VS LOW SODIUM', 540, 492);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('CONTROL DIET \u00b7 412 ADULTS \u00b7 N ENGL J MED', 540, 540);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.35 }); cue(st + 0.6, 'heartbeat', { gain: 0.6 }); }

  // 8 — 2013 review of 34 trials: modest salt cut lowered systolic pressure about four points
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'x-ray torso from the other side + stat card: 2013 review of 34 trials, -4.2 mmHg', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setPressure(0.3 + 0.2 * k); BODY.setKidneys(0.55); BODY.setSodium(0.45, lt);
      cam.position.copy(lerpV(V3(-0.58, 0.40, 2.30), V3(-0.30, 0.31, 1.92), eio(lt / d))); cam.lookAt(0.0, 0.20, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0, 0.20, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,12,0.90)'; ctx.beginPath(); ctx.roundRect(105, 255, 870, 350, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('2013  \u00b7  34 RANDOMISED TRIALS', 540, 316);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 102px Inter'; ctx.fillText('-4.2 mmHg', 540, 425);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 30px Inter'; ctx.fillText('SYSTOLIC WITH A MODEST SALT CUT', 540, 492);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('4.4 G LESS SALT/DAY \u00b7 3,230 PEOPLE \u00b7 BMJ', 540, 542);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.35 }); }

  // 9 — 2009 meta-analysis: high salt linked to a 23% higher stroke risk (brain alarm)
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'x-ray head close-up: brain glows red, stat card 23% higher stroke risk', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.65)), pulse = 0.5 + 0.5 * Math.sin(lt * 6);
      BODY.setBrain(0.55 + 0.35 * k + 0.08 * pulse, 0, '#FF6B5A'); BODY.setPressure(0.45 + 0.25 * k); BODY.setSodium(0.35, lt);
      cam.position.copy(lerpV(V3(-0.52, 1.20, 1.62), V3(-0.28, 1.13, 1.32), eio(lt / d))); cam.lookAt(0.0, 1.03, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, bloom: 0.32, focus: cam.position.distanceTo(V3(0, 1.02, 0)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,7,10,0.90)'; ctx.beginPath(); ctx.roundRect(105, 230, 870, 330, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('2009  \u00b7  177,025 ADULTS  \u00b7  13 STUDIES', 540, 292);
        ctx.fillStyle = '#FF6B6B'; ctx.font = '900 108px Inter'; ctx.fillText('+23%', 540, 402);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 30px Inter'; ctx.fillText('HIGHER STROKE RISK WITH HIGH SALT', 540, 470);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('POOLED RELATIVE RISK 1.23 \u00b7 BMJ 2009', 540, 520);
        ctx.restore();
      }
      const [bx, by] = screen(V3(0.06, 1.10, 0.04), cam);
      label('BRAIN', 250, 720, bx, by, eob(seg(lt, 0.5, 0.76)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'alarm', { dur: 1.5, gain: 0.42 }); cue(st + 0.3, 'heartbeat', { gain: 0.7 }); }

  // 10 — CAN ONE SALTY MEAL KILL YOU? Blood sodium above 145 is hypernatremia
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'x-ray head: red brain, cyan water leaving the head, warning, >145 mmol/L card', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.6));
      BODY.setBrain(0.75 + 0.25 * k, 0.3, '#FF5A4D'); BODY.setWater(0.9, lt, 'headout'); BODY.setPressure(0.35);
      cam.position.copy(lerpV(V3(0.46, 1.20, 1.58), V3(0.24, 1.13, 1.28), eio(lt / d))); cam.lookAt(0.0, 1.04, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, bloom: 0.32, focus: cam.position.distanceTo(V3(0, 1.03, 0)) }); blit();
      pill('HYPERNATREMIA', 540, 245, eob(seg(lt, 0.08, 0.34)), '#FF8A8A', 'rgba(16,8,10,0.88)', 56);
      warning(890, 390, 0.66 * eob(seg(lt, 0.4, 0.65)));
      const a = eob(seg(lt, 0.38, 0.62)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,7,10,0.90)'; ctx.beginPath(); ctx.roundRect(150, 1085, 780, 235, 38); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FF6B6B'; ctx.font = '900 96px Inter'; ctx.fillText('>145', 420, 1205);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 36px Inter'; ctx.fillText('mmol/L', 690, 1178); ctx.font = '700 24px Inter'; ctx.fillStyle = '#9FB4C0'; ctx.fillText('BLOOD SODIUM', 690, 1220);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 22px Inter'; ctx.fillText('NORMAL RANGE ABOUT 135\u2013145 mmol/L', 540, 1284);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'alarm', { dur: 1.6, gain: 0.45 }); cue(st + 0.5, 'heartbeat', { gain: 0.65 }); }

  // 11 — THAT USUALLY MEANS DEHYDRATION; severe cases cause confusion, seizures, death
  { const st = cut(10), tConf = Wd('confusion', 10) - st, tSeiz = Wd('seizures', 10) - st, tDeath = Wd('death', 10) - st, tTw = tConf + 0.36;
    add({ id: 'S11', at: st, note: 'x-ray wide body losing water droplets, symptom panel builds (confusion/twitching, seizures, fatal)', draw(lt, d, t, blit) {
      BODY.reset();
      BODY.setWater(1, lt, 'out'); BODY.setBrain(0.8, 0.45); BODY.setPressure(0.2);
      cam.position.copy(lerpV(V3(0.52, 0.40, 2.55), V3(0.30, 0.33, 2.12), eio(lt / d))); cam.lookAt(0.0, 0.22, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0, 0.22, 0)) }); blit();
      pill('USUALLY DEHYDRATION', 540, 235, eob(seg(lt, 0.05, 0.3)), '#9BE8FF', 'rgba(8,14,20,0.88)', 46);
      const a = eob(seg(lt, 0.18, 0.42)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,12,0.88)'; ctx.beginPath(); ctx.roundRect(120, 300, 840, 392, 38); ctx.fill();
        ctx.textAlign = 'left'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 25px Inter'; ctx.fillText('SEVERE HYPERNATREMIA', 166, 350);
        const rows = [
          ['CONFUSION OR MUSCLE TWITCHES', tConf, '#FFD43B'],
          ['SEIZURES', tSeiz, '#FFB347'],
          ['CAN BE FATAL', tDeath, '#FF6B6B'],
        ];
        rows.forEach(([txt, tt, col], i) => {
          const rr = eob(seg(lt, tt, tt + 0.26)); if (rr <= 0) return;
          const y = 390 + i * 92;
          ctx.save(); ctx.globalAlpha = a * rr;
          ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.roundRect(160, y, 760, 74, 22); ctx.fill();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(200, y + 37, 11, 0, 7); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.font = '800 35px Inter'; ctx.fillText(txt, 232, y + 48);
          ctx.restore();
        });
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'alarm', { dur: 1.2, gain: 0.38 }); cue(st + tDeath, 'thud', { gain: 0.45 }); }

  // 12 — WHO: adults average 11 g salt/day, over double the 5-gram limit
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'live kitchen island: shaker + plate of salt, stat card 11 g vs WHO 5 g limit', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false; pile.scale.set(1, 1.0, 1);
      cam.position.copy(lerpV(V3(0.32, 1.48, 1.98), V3(0.24, 1.40, 1.72), eio(lt / d))); cam.lookAt(0.08, 1.09, 0.35);
      liveRender(cam.position.distanceTo(V3(0.08, 1.05, 0.38)), { aperture: 0.0032, bloom: 0.22 }); blit();
      const a = eob(seg(lt, 0.08, 0.32)); if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,12,0.91)'; ctx.beginPath(); ctx.roundRect(100, 270, 880, 350, 40); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('SALT PER DAY  \u00b7  WHO FACT SHEET', 540, 324);
        ctx.textAlign = 'left'; ctx.fillStyle = '#FFD43B'; ctx.font = '900 74px Inter'; ctx.fillText('11 g', 160, 410);
        ctx.textAlign = 'right'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 56px Inter'; ctx.fillText('5 g', 915, 408);
        const bw = 740; ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(160, 432, bw, 34, 17); ctx.fill();
        const kr = eio(seg(lt, 0.2, d * 0.72)); ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.roundRect(160, 432, bw * kr, 34, 17); ctx.fill();
        const kw = clamp(kr * 2); ctx.fillStyle = '#57E08A'; if (kw > 0.02) { ctx.beginPath(); ctx.roundRect(160, 470, bw * 0.455 * kw, 22, 11); ctx.fill(); }
        ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = '800 25px Inter'; ctx.fillText('AVERAGE ADULT INTAKE', 160, 524);
        ctx.textAlign = 'right'; ctx.fillStyle = '#57E08A'; ctx.font = '800 25px Inter'; ctx.fillText('WHO LIMIT  <5 g', 900, 524);
        ctx.textAlign = 'center'; ctx.fillStyle = '#8FA2AE'; ctx.font = '700 20px Inter'; ctx.fillText('4278 mg SODIUM = 11 g SALT (GLOBAL MEAN, 2021)', 540, 578);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.35 }); }

  // 13 — end card: check the label, ease off the salt, how much did you eat today?
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'end card: hero face to camera, CHECK THE LABEL then HOW MUCH TODAY?', draw(lt, d, t, blit) {
      resetLive(); hero.pose({ head: [0, 0, 0], lid: 0.08, look: [0, 0], shL: [4, 0, 9], shR: [4, 0, -9], spine: [-1, 0, 0] });
      cam.position.copy(lerpV(V3(0.01, 1.60, 1.04), V3(-0.11, 1.63, 0.70), eio(lt / d))); cam.lookAt(FACE.x, FACE.y - 0.02, FACE.z);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.003, bloom: 0.22 }); blit();
      const a = eob(seg(lt, 0.18, 0.42)); pill('CHECK THE LABEL', 540, 245, a, '#7BE3A4', 'rgba(8,16,12,0.86)', 50);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 11; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(176, 236); ctx.lineTo(200, 262); ctx.lineTo(248, 208); ctx.stroke(); ctx.restore();
      }
      pill('HOW MUCH TODAY?', 540, 1245, eob(seg(lt, 0.62, 0.86)), '#FFD43B', 'rgba(14,12,8,0.86)', 54);
    } });
    cue(st, 'whoosh'); cue(st + 0.22, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
