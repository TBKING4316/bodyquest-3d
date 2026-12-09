// WHAT HAPPENS IF YOU SNEEZE WITH YOUR EYES OPEN? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Sangha 2022 World Neurosurg (PMID 34990839); Mahan 2026 StatPearls orbit (PMID 36256772);
// Shah 2025 StatPearls enophthalmos (PMID 33085447); Koenen 2023 StatPearls orbital floor (PMID 30521246);
// Marfatia 2025 Indian J Otolaryngol (PMID 40321402); Ornek 2026 Clin Exp Optom (PMID 42680168).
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
function capsuleBetween(a, b, r, mat) {
  const dir = b.clone().sub(a), len = dir.length();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, len), 8, 16), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize());
  return m;
}
function tube(points, r, mat, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, closed ? 128 : 64, r, 10, closed), mat);
}
function darkScene(bg = '#050A12') {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bg);
  s.fog = new THREE.Fog(bg, 3.4, 8.5);
  s.add(new THREE.HemisphereLight('#9FD9FF', '#04070D', 0.45));
  const key = new THREE.DirectionalLight('#DFF6FF', 1.35); key.position.set(1.6, 2.2, 2.6); s.add(key);
  const rim = new THREE.DirectionalLight('#4FD1E8', 0.8); rim.position.set(-2.2, 0.6, -2.0); s.add(rim);
  return s;
}

// ═════════════════════════ THE ORBIT (eyeball, fat, six muscles, paper-thin medial wall) ═════════════════════════
function buildOrbit() {
  const scene = darkScene();
  const bone = new THREE.MeshStandardMaterial({ color: '#7FB8C8', roughness: 0.62, emissive: '#1F5E70', emissiveIntensity: 0.14, side: THREE.DoubleSide });
  const boneThin = new THREE.MeshPhysicalMaterial({ color: '#3F7F92', roughness: 0.45, transparent: true, opacity: 0.20, emissive: '#124A5A', emissiveIntensity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  const sclera = new THREE.MeshPhysicalMaterial({ color: '#D8CFBB', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  const irisM = new THREE.MeshStandardMaterial({ color: '#1F557E', roughness: 0.42, emissive: '#0A2438', emissiveIntensity: 0.18 });
  const pupilM = new THREE.MeshBasicMaterial({ color: '#08080A' });
  const cornea = new THREE.MeshPhysicalMaterial({ color: '#CFF0FF', roughness: 0.02, transparent: true, opacity: 0.08, clearcoat: 1, clearcoatRoughness: 0 });
  const muscle = new THREE.MeshPhysicalMaterial({ color: '#C0392B', roughness: 0.55, clearcoat: 0.4, emissive: '#5A0A12', emissiveIntensity: 0.4 });
  const fatM = new THREE.MeshPhysicalMaterial({ color: '#D9A93A', roughness: 0.55, transparent: true, opacity: 0.38, clearcoat: 0.35, emissive: '#6A4A08', emissiveIntensity: 0.15, depthWrite: false });
  const nerveM = new THREE.MeshStandardMaterial({ color: '#FFD34A', roughness: 0.4, emissive: '#A97B00', emissiveIntensity: 0.8 });
  const sinusM = new THREE.MeshPhysicalMaterial({ color: '#6FE3FF', roughness: 0.2, transparent: true, opacity: 0.16, emissive: '#2BC4E8', emissiveIntensity: 0.7, depthWrite: false, side: THREE.DoubleSide });

  const group = new THREE.Group(); scene.add(group);

  // back of the bony socket (a bowl opening toward the lens)
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.66, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.58), boneThin);
  bowl.rotation.x = -Math.PI / 2; bowl.position.z = -0.16; group.add(bowl);
  // orbital rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 18, 72), bone);
  rim.position.z = 0.16; group.add(rim);
  for (const [x, y, z, sx, sy, sz, rz] of [[0.00, 0.56, 0.05, 0.62, 0.16, 0.22, 0], [0.00, -0.55, 0.05, 0.62, 0.15, 0.22, 0], [-0.55, 0.00, 0.05, 0.16, 0.62, 0.22, 0], [0.55, 0.00, 0.05, 0.16, 0.62, 0.22, 0]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), boneThin); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.rotation.z = rz; group.add(b);
  }

  // the globe
  const eye = new THREE.Group(); eye.position.set(0, 0, 0.06); group.add(eye);
  eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.248, 64, 48), sclera));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.100, 48), irisM); iris.position.z = 0.2475; eye.add(iris);
  const limbus = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.006, 10, 48), new THREE.MeshBasicMaterial({ color: '#16344C' })); limbus.position.z = 0.2485; eye.add(limbus);
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.046, 32), pupilM); pupil.position.z = 0.2495; eye.add(pupil);
  const glint = new THREE.Mesh(new THREE.CircleGeometry(0.012, 20), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  glint.position.set(0.034, 0.034, 0.251); eye.add(glint);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.251, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.42), cornea);
  dome.rotation.x = Math.PI / 2; dome.position.z = 0.02; eye.add(dome);

  // optic nerve, down and back
  const nerve = capsuleBetween(V3(0, -0.01, -0.18), V3(-0.02, -0.06, -0.82), 0.040, nerveM); group.add(nerve);

  // six extraocular muscles, from the apex to the globe
  const apex = V3(0, -0.02, -0.55);
  const att = [[0, 0.224, 0.06], [0, -0.224, 0.06], [-0.224, 0.02, 0.06], [0.224, 0.02, 0.06], [-0.15, 0.14, 0.12], [0.15, 0.14, 0.12]];
  const muscles = att.map(([x, y, z]) => { const m = capsuleBetween(apex, V3(x, y, z), 0.030, muscle); group.add(m); return m; });

  // orbital fat, packed around the globe
  const fat = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, r = 0.385;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.085 + (i % 2) * 0.015, 20, 16), fatM);
    f.position.set(Math.cos(a) * r, Math.sin(a) * 0.335, -0.26);
    f.scale.set(1.4, 0.85, 1.0); group.add(f); fat.push(f);
  }

  // the paper-thin medial wall, and the ethmoid sinus behind it
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.66, 0.56), boneThin);
  wall.position.set(0.565, 0, -0.02); group.add(wall);
  // bright front + top edges so the plate reads as a thin sheet of bone
  const wallEdgeMat = new THREE.MeshBasicMaterial({ color: '#CFF6FF' });
  const wallEdge = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.66, 0.008), wallEdgeMat); wallEdge.position.set(0.565, 0, 0.262); group.add(wallEdge);
  const wallCap = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.008, 0.56), wallEdgeMat); wallCap.position.set(0.565, 0.332, -0.02); group.add(wallCap);
  const wallEdgeB = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.66, 0.006), new THREE.MeshBasicMaterial({ color: '#5FA8BC', transparent: true, opacity: 0.6 })); wallEdgeB.position.set(0.565, 0, -0.302); group.add(wallEdgeB);
  const sinus = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.52), sinusM);
  sinus.position.set(0.705, 0, -0.02); group.add(sinus);
  const sinusAir = new THREE.Group(); group.add(sinusAir);
  const airSeeds = [];
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + (i % 5) * 0.004, 10, 8), new THREE.MeshBasicMaterial({ color: '#8BEEFF', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
    sinusAir.add(m); airSeeds.push([0.66 + (i % 4) * 0.030, -0.25 + (i % 9) * 0.062, -0.25 + ((i * 7) % 9) * 0.058, (i % 7) / 7]);
  }

  // the crack in the wall + air that jets through it
  const crack = new THREE.Group(); crack.position.set(0.556, 0.02, 0.06); crack.scale.y = 0.001; group.add(crack);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.26, 0.018), new THREE.MeshBasicMaterial({ color: '#081018' })); crack.add(seam);
  const shardA = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.18, 0.018), bone); shardA.position.set(-0.02, 0.09, 0.01); shardA.rotation.z = 0.35; crack.add(shardA);
  const shardB = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.19, 0.018), bone); shardB.position.set(0.02, -0.09, 0.01); shardB.rotation.z = -0.3; crack.add(shardB);
  const jet = new THREE.Group(); group.add(jet);
  const jetSeeds = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.010 + (i % 4) * 0.004, 10, 8), new THREE.MeshBasicMaterial({ color: '#A9F2FF', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
    jet.add(m); jetSeeds.push([(i % 9) / 9, -0.20 + ((i * 5) % 11) * 0.04, -0.22 + ((i * 3) % 11) * 0.04]);
  }

  // air bubbles that sit inside the orbit after the leak
  const bubbles = new THREE.Group(); group.add(bubbles);
  const bubbleSeeds = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.020 + (i % 5) * 0.008, 12, 10), new THREE.MeshPhysicalMaterial({ color: '#9FEFFF', roughness: 0.05, transparent: true, opacity: 0.0, emissive: '#2BC4E8', emissiveIntensity: 0.9, depthWrite: false }));
    bubbles.add(m); bubbleSeeds.push([0.02 + ((i * 7) % 12) * 0.038, -0.26 + ((i * 5) % 12) * 0.045, -0.08 + ((i * 3) % 10) * 0.042, (i % 6) / 6]);
  }


  const point = new THREE.PointLight('#6FE3FF', 5, 5, 1.8); point.position.set(0.9, 0.3, 1.1); scene.add(point);
  return {
    scene, group, eye, iris, pupil, rim, wall, sinus, crack, jet, bubbles, sinusAir, point,
    setOpen(k) { crack.scale.y = Math.max(0.001, k); },
    updateAir(k, lt) { sinusAir.children.forEach((m, i) => { const s = airSeeds[i]; m.position.set(s[0], s[1] + 0.03 * Math.sin(lt * 1.3 + i), s[2]); m.material.opacity = 0.55 * k * (0.6 + 0.4 * Math.sin(lt * 3 + i)); }); },
    updateJet(k, lt) { jet.children.forEach((m, i) => { const s = jetSeeds[i], p = (s[0] + lt * 0.75) % 1; m.position.set(lerp(0.66, 0.20, p), s[1] + 0.05 * Math.sin(i + lt * 2), s[2]); m.material.opacity = k * Math.sin(Math.PI * p) * 0.95; m.scale.setScalar(0.7 + 0.6 * Math.sin(Math.PI * p)); }); },
    updateBubbles(k, lt) { bubbles.children.forEach((m, i) => { const s = bubbleSeeds[i]; m.position.set(s[0] + 0.012 * Math.sin(lt * 0.8 + i), s[1] + 0.010 * Math.cos(lt * 1.1 + i), s[2]); m.material.opacity = 0.55 * k; m.scale.setScalar(0.75 + 0.3 * Math.sin(lt * 2 + i)); }); },
  };
}

// ═════════════════════════ THE HEAD, SAGITTAL SECTION (sinuses, brainstem, sneeze nerve) ═════════════════════════
function buildHead() {
  const scene = darkScene('#04080F');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.22, emissive: '#0E4A5E', emissiveIntensity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#CFEFF8', roughness: 0.5, emissive: '#2A7C96', emissiveIntensity: 0.22 });
  const sinusM = new THREE.MeshPhysicalMaterial({ color: '#4FD1E8', roughness: 0.25, transparent: true, opacity: 0.16, emissive: '#1F8FAA', emissiveIntensity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const brainstemM = new THREE.MeshStandardMaterial({ color: '#FFD34A', roughness: 0.4, emissive: '#A97B00', emissiveIntensity: 0.9 });
  const nerveM = new THREE.MeshStandardMaterial({ color: '#FFE28A', roughness: 0.4, emissive: '#B8860B', emissiveIntensity: 0.8 });
  const sclera = new THREE.MeshPhysicalMaterial({ color: '#C9C0AE', roughness: 0.4, clearcoat: 0.5 });
  const irisM = new THREE.MeshStandardMaterial({ color: '#2A5F86', roughness: 0.4, emissive: '#0A2438', emissiveIntensity: 0.2 });

  const group = new THREE.Group(); scene.add(group);

  // the sagittal silhouette: forehead, brow, nose, lips, chin, jaw (nose to the right)
  const sh = new THREE.Shape();
  sh.moveTo(-0.15, 0.54);
  sh.splineThru([
    new THREE.Vector2(0.14, 0.56), new THREE.Vector2(0.24, 0.50), new THREE.Vector2(0.285, 0.40), new THREE.Vector2(0.275, 0.32),
    new THREE.Vector2(0.30, 0.24), new THREE.Vector2(0.335, 0.17), new THREE.Vector2(0.395, 0.10), new THREE.Vector2(0.40, 0.055),
    new THREE.Vector2(0.345, 0.025), new THREE.Vector2(0.355, -0.02), new THREE.Vector2(0.335, -0.055),
    new THREE.Vector2(0.345, -0.10), new THREE.Vector2(0.315, -0.15), new THREE.Vector2(0.325, -0.20),
    new THREE.Vector2(0.28, -0.28), new THREE.Vector2(0.17, -0.36), new THREE.Vector2(0.03, -0.40),
    new THREE.Vector2(-0.13, -0.38), new THREE.Vector2(-0.24, -0.30), new THREE.Vector2(-0.30, -0.15),
    new THREE.Vector2(-0.32, 0.05), new THREE.Vector2(-0.30, 0.25), new THREE.Vector2(-0.26, 0.42),
  ]);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.30, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2, curveSegments: 28 });
  geo.translate(0, 0, -0.15);
  const slab = new THREE.Mesh(geo, glass); group.add(slab);
  const backfill = new THREE.Mesh(new THREE.ShapeGeometry(sh, 28), new THREE.MeshBasicMaterial({ color: '#071018', transparent: true, opacity: 0.94, side: THREE.DoubleSide }));
  backfill.position.z = -0.155; group.add(backfill);

  // bright silhouette, drawn as a tube so it stays readable at 1080
  const pts = sh.getPoints(28).map((p) => V3(p.x, p.y, 0.170));
  const outlineMat = new THREE.MeshBasicMaterial({ color: '#8BEEFF' });
  const outline = tube(pts, 0.008, outlineMat, true); group.add(outline);
  const back = tube(pts.map((p) => V3(p.x, p.y, -0.170)), 0.004, new THREE.MeshBasicMaterial({ color: '#2A7C96', transparent: true, opacity: 0.55 }), true);
  group.add(back);

  // neck + shoulder shelf, so the head reads as a head
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.26), glass); neck.position.set(-0.06, -0.59, 0); group.add(neck);
  const neckEdge = new THREE.MeshBasicMaterial({ color: '#7FD4E8', transparent: true, opacity: 0.5 });
  for (const sgn of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.44, 0.008), neckEdge); e.position.set(-0.06 + sgn * 0.12, -0.59, 0.13); group.add(e); }
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.10, 0.24), glass); shoulder.position.set(0.0, -0.83, 0); group.add(shoulder);

  // the orbital floor, the plate that cracks in the 2026 case
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.24), bone); shelf.position.set(0.235, 0.035, 0.02); group.add(shelf);

  // eye, in section at the front edge
  const eye = new THREE.Group(); eye.position.set(0.262, 0.160, 0.04); group.add(eye);
  eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.080, 32, 24), sclera));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.034, 32), irisM); iris.position.z = 0.079; eye.add(iris);
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.015, 20), new THREE.MeshBasicMaterial({ color: '#08080A' })); pupil.position.z = 0.081; eye.add(pupil);

  // sinus cavities
  const sinus = {};
  const addSinus = (name, pos, sc, op = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), sinusM.clone()); m.position.set(...pos); m.scale.set(...sc); m.material.opacity = 0.20 * op; group.add(m); sinus[name] = m; return m; };
  addSinus('frontal', [0.185, 0.355, 0.02], [0.095, 0.070, 0.070]);
  addSinus('ethmoid', [0.235, 0.15, 0.02], [0.070, 0.065, 0.060]);
  addSinus('maxillary', [0.200, -0.150, 0.02], [0.100, 0.098, 0.085]);
  addSinus('sphenoid', [-0.015, 0.055, 0.02], [0.080, 0.055, 0.050]);

  // brainstem + the sneeze nerve running from the nose
  const brainstem = new THREE.Mesh(new THREE.CapsuleGeometry(0.040, 0.20, 8, 20), brainstemM);
  brainstem.position.set(-0.165, -0.115, 0.02); brainstem.rotation.z = -0.35; group.add(brainstem);
  const nerve = tube([V3(0.355, 0.03, 0.10), V3(0.31, 0.09, 0.09), V3(0.12, 0.06, 0.06), V3(-0.06, 0.02, 0.03), V3(-0.145, -0.055, 0.02)], 0.009, nerveM);
  group.add(nerve);

  // the blast out of the nose
  const blast = new THREE.Group(); group.add(blast);
  const blastSeeds = [];
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.010 + (i % 4) * 0.004, 10, 8), new THREE.MeshBasicMaterial({ color: '#D8F8FF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    blast.add(m); blastSeeds.push([(i % 11) / 11, -0.16 + ((i * 7) % 13) * 0.026, -0.18 + ((i * 5) % 13) * 0.028]);
  }
  const puff = null;

  // a fracture line on the orbital floor (shown in the 2026 case)
  const frac = new THREE.Group(); frac.position.set(0.225, 0.040, 0.142); frac.visible = false; group.add(frac);
  const fmat = new THREE.MeshBasicMaterial({ color: '#FF5A5A' });
  const fpts = [V3(0, 0, 0), V3(0.038, -0.008, 0), V3(0.022, -0.022, 0), V3(0.064, -0.032, 0), V3(0.044, -0.048, 0)];
  frac.add(tube(fpts, 0.0048, fmat));
  frac.add(tube([V3(0.022, -0.022, 0), V3(-0.016, -0.034, 0)], 0.0036, fmat));

  const point = new THREE.PointLight('#8BEEFF', 4, 4, 1.8); point.position.set(0.6, 0.4, 1.4); scene.add(point);
  return {
    scene, group, eye, sinus, brainstem, nerve, blast, puff, frac,
    updateBlast(k, lt) {
      blast.children.forEach((m, i) => { const s = blastSeeds[i], p = (s[0] + lt * 1.1) % 1; m.position.set(0.47 + 0.72 * p, -0.02 + s[1] * (0.3 + p), 0.02 + s[2] * (0.3 + p)); m.material.opacity = k * (1 - p) * 0.9; m.scale.setScalar(0.6 + 0.8 * p); });
    },
    setAir(k) { Object.values(sinus).forEach((m) => { m.material.emissiveIntensity = 0.35 + 0.95 * k; m.material.opacity = 0.10 + 0.30 * k; }); },
  };
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.5, bloomThreshold: 0.42, vignette: 0.45 };
  const FLOOK = { aperture: 0.0022, maxblur: 0.012, bloom: 0.35, bloomThreshold: 0.5 };
  const ALOOK = { aperture: 0.002, bloom: 0.28, bloomThreshold: 0.78, vignette: 0.5 };

  // -- the live world ------------------------------------------------------------------------------
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#3E7CC9', pants: '#2B3550' });
  hero.group.position.set(0.1, 0, -0.15); K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  // a tissue and a sneeze mist (live shots)
  const tissue = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.02), new THREE.MeshStandardMaterial({ color: '#F7F4EC', roughness: 0.92 }));
  tissue.position.set(0.17, 1.50, 0.16); tissue.rotation.set(0.3, -0.2, 0.2); tissue.visible = false; K.scene.add(tissue);
  const mist = new THREE.Group(), mistSeeds = [];
  for (let i = 0; i < 30; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.0035 + (i % 4) * 0.0015, 8, 6), new THREE.MeshBasicMaterial({ color: '#E8FBFF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    mist.add(m); mistSeeds.push([(i % 7) / 7, -0.04 + ((i * 5) % 9) * 0.012, -0.05 + ((i * 3) % 9) * 0.013]);
  }
  K.scene.add(mist);
  const resetLive = () => {
    hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(0.1, 0, -0.15);
    tissue.visible = false; mist.children.forEach((m) => (m.material.opacity = 0));
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.66, 0.02);

  // 1 - HOOK: eyes wide open, the pressure already building
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'hook: extreme close-up of the face, eyes forced open, a pressure meter climbs', draw(lt, d, t, blit) {
      resetLive(); hero.pose({ head: [1, 0, 0], lid: -0.32, look: [0, 0], shL: [2, 0, 8], shR: [2, 0, -8], elL: 8, elR: 8 });
      cam.position.copy(lerpV(V3(0.13, 1.70, 0.82), V3(0.11, 1.69, 0.66), eio(lt / d))); cam.lookAt(FACE);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.0025, bloom: 0.3 }); blit();
      pill('EYES OPEN', 540, 250, eob(seg(lt, 0.12, 0.4)), '#FFD43B', 'rgba(12,14,20,0.84)', 58);
      // a small pressure gauge, right edge
      const k = eio(seg(lt, 0.1, d * 0.95)), a = eob(seg(lt, 0.1, 0.35));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(10,13,18,0.78)'; ctx.beginPath(); ctx.roundRect(900, 780, 54, 330, 27); ctx.fill();
        ctx.fillStyle = '#FF8A5A'; ctx.beginPath(); ctx.roundRect(906, 1080 - 288 * k, 42, 288 * k + 24, 21); ctx.fill();
        ctx.font = '800 26px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.fillText('PRESSURE', 927, 760);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud', { gain: 0.3 }); }

  // 2 - the eyelids slam shut before the blast
  { const st = cut(1), close = Wd('slam', 1) - st;
    add({ id: 'S02', at: st, note: 'the eyelids slam shut, close-up on the eyes', draw(lt, d, t, blit) {
      resetLive(); const k = eio(seg(lt, Math.max(0.05, close - 0.12), close + 0.18));
      hero.pose({ head: [2, 0, 0], lid: lerp(-0.30, 0.98, k), look: [0, 0], shL: [3, 0, 8], shR: [3, 0, -8] });
      cam.position.copy(lerpV(V3(0.05, 1.73, 0.62), V3(0.16, 1.72, 0.50), eio(lt / d))); cam.lookAt(V3(0.1, 1.71, 0.02));
      liveRender(cam.position.distanceTo(V3(0.1, 1.71, 0.02)), { aperture: 0.002, bloom: 0.32 }); blit();
      if (lt < close + 0.05) { const [sx, sy] = screen(V3(0.06, 1.70, 0.06), cam); label('EYELIDS', 300, 470, sx, sy, eob(seg(lt, 0.08, 0.3))); }
      pill('REFLEX', 540, 250, eob(seg(lt, close + 0.02, close + 0.28)), '#FF8A8A', 'rgba(12,14,20,0.84)', 58);
    } });
    cue(st, 'whoosh'); cue(st + close, 'thud', { gain: 0.5 }); }

  // -- the anatomy worlds --------------------------------------------------------------------------
  const HEAD = buildHead();
  const ORB = buildOrbit();

  // 3 - the sneeze sequence is wired into the brainstem
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'head section: the sneeze nerve runs from the nose to the brainstem', draw(lt, d, t, blit) {
      HEAD.setAir(0.25); HEAD.updateBlast(0, lt); HEAD.frac.visible = false;
      cam.position.copy(lerpV(V3(0.06, 0.03, 3.45), V3(0.0, 0.07, 3.05), eio(lt / d))); cam.lookAt(0.03, 0.04, 0);
      E.render(HEAD.scene, cam, { ...ALOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.03, 0.04, 0)) }); blit();
      pill('SNEEZE CENTER', 540, 240, eob(seg(lt, 0.1, 0.38)), '#9BE8FF', 'rgba(8,14,22,0.86)', 56);
      const [sx, sy] = screen(V3(-0.16, -0.10, 0.04), cam);
      label('BRAINSTEM', 290, 560, sx, sy, eob(seg(lt, 0.55, 0.8)));
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'pop', { gain: 0.35 }); }

  // 4a - the reflex is still poorly understood: the hero shrugs
  { const st = cut(3);
    add({ id: 'S04a', at: st, note: 'live: the hero shrugs, the reflex is still poorly understood', draw(lt, d, t, blit) {
      resetLive(); const k = eio(seg(lt, 0.1, 0.5));
      hero.pose({ head: [1, 0, 6], lid: 0.16, look: [0, 0], shL: [lerp(4, 18, k), 0, lerp(8, 30, k)], elL: lerp(10, 66, k), shR: [lerp(4, 18, k), 0, lerp(-8, -30, k)], elR: lerp(10, 66, k), spine: [-2, 0, 0] });
      cam.position.copy(lerpV(V3(0.42, 1.52, 2.85), V3(0.30, 1.48, 2.55), eio(lt / d))); cam.lookAt(0.10, 1.36, -0.10);
      liveRender(cam.position.distanceTo(V3(0.10, 1.36, -0.10)), { aperture: 0.0028, bloom: 0.26 }); blit();
      pill('STILL UNCLEAR', 540, 240, eob(seg(lt, 0.15, 0.45)), '#C9D6DD', 'rgba(10,14,20,0.86)', 52);
    } });
    cue(st, 'whoosh'); }

  // 4b - but that closure is not what holds your eyes in
  { const st = Wd('but', 3) - 0.02;
    add({ id: 'S04', at: st, note: 'orbit macro: the bony socket, not the eyelids, holds the eye', draw(lt, d, t, blit) {
      ORB.setOpen(0.001); ORB.updateAir(0.25, lt); ORB.updateJet(0, lt); ORB.updateBubbles(0, lt);
      cam.position.copy(lerpV(V3(-1.15, 0.50, 3.95), V3(-0.95, 0.38, 3.55), eio(lt / d))); cam.lookAt(0.05, 0, 0.05);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0.05, 0, 0.05)) }); blit();
      pill('NOT THE LIDS', 540, 240, eob(seg(lt, 0.1, 0.36)), '#FFD43B', 'rgba(12,14,20,0.86)', 56);
      const [rx, ry] = screen(V3(-0.48, 0.10, 0.10), cam); label('BONY SOCKET', 800, 620, rx, ry, eob(seg(lt, 0.45, 0.7)));
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.3 }); }

  // 5 - the eye sits in a cone of bone, packed in fat, held by six muscles
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'orbit macro: the globe in its cone, packed in fat, held by six muscles', draw(lt, d, t, blit) {
      ORB.setOpen(0.001); ORB.updateAir(0.15, lt); ORB.updateJet(0, lt); ORB.updateBubbles(0, lt);
      cam.position.copy(lerpV(V3(-0.80, 0.28, 3.55), V3(-0.62, 0.20, 3.20), eio(lt / d))); cam.lookAt(0.02, 0.0, 0.05);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0, 0, 0.05)) }); blit();
      pill('ANCHORED', 540, 240, eob(seg(lt, 0.1, 0.36)), '#7BE3A4', 'rgba(8,16,12,0.86)', 58);
      const [mx, my] = screen(V3(-0.28, 0.22, 0.02), cam); label('SIX MUSCLES', 300, 560, mx, my, eob(seg(lt, 0.75, 1.0)));
      const [fx, fy] = screen(V3(-0.36, -0.22, 0.10), cam); label('ORBITAL FAT', 250, 1180, fx, fy, eob(seg(lt, 1.55, 1.85)));
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.3 }); }

  // 5b - the socket is built to hold it: pressure hits the rim and deflects
  { const st = cut(5);
    add({ id: 'S05b', at: st, note: 'orbit macro: pressure arrows hit the orbital rim and deflect, the globe stays put', draw(lt, d, t, blit) {
      ORB.setOpen(0.001); ORB.updateAir(0.15, lt); ORB.updateJet(0, lt); ORB.updateBubbles(0, lt);
      const k = eio(seg(lt, 0.1, d * 0.82));
      cam.position.copy(lerpV(V3(-0.80, 0.28, 3.55), V3(-0.62, 0.20, 3.20), eio(lt / d))); cam.lookAt(0.02, 0.0, 0.05);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0, 0, 0.05)) }); blit();
      // three pressure arrows sweep in from the sinus side and bend along the rim
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const q = (a, b, c2, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c2;
      [[1090, 600, 930, 322, 0.00], [1090, 720, 918, 705, 0.10], [1090, 850, 942, 1082, 0.20]].forEach(([x0, y0, x1, y1, dl]) => {
        const cx = 1042, cy = y0 + (y1 - y0) * 0.28;
        const p = eio(seg(lt, 0.16 + dl, 0.82 + dl));
        if (p <= 0) return;
        const pts = []; for (let i = 0; i <= 26; i++) pts.push([q(x0, cx, x1, i / 26 * p), q(y0, cy, y1, i / 26 * p)]);
        ctx.strokeStyle = 'rgba(191,244,255,0.9)'; ctx.lineWidth = 11; ctx.shadowColor = 'rgba(90,220,255,0.8)'; ctx.shadowBlur = 22;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const [px, py] of pts) ctx.lineTo(px, py); ctx.stroke();
        if (p > 0.82) {
          const [ex, ey] = pts[pts.length - 1], [bx, by] = pts[pts.length - 4];
          const ang = Math.atan2(ey - by, ex - bx);
          ctx.fillStyle = '#DBFAFF'; ctx.shadowBlur = 14; ctx.beginPath();
          ctx.moveTo(ex, ey); ctx.lineTo(ex - 30 * Math.cos(ang - 0.42), ey - 30 * Math.sin(ang - 0.42)); ctx.lineTo(ex - 30 * Math.cos(ang + 0.42), ey - 30 * Math.sin(ang + 0.42)); ctx.closePath(); ctx.fill();
        }
      });
      ctx.restore();
      pill('DEFLECTED', 540, 240, eob(seg(lt, 0.3, 0.6)), '#FFD43B', 'rgba(12,14,20,0.86)', 58);
      const [sx, sy] = screen(V3(-0.20, 0.48, 0.10), cam); if (k < 0.7) label('ORBITAL RIM', 800, 470, sx, sy, eob(seg(lt, 0.05, 0.25)) * (1 - seg(k, 0.5, 0.8)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slide', { dur: 0.7, gain: 0.35 }); }


  // 6 - the pressure goes into the sinuses
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'head section: air fills the frontal, ethmoid and maxillary sinuses', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.05, d * 0.85)); HEAD.setAir(0.15 + 0.85 * k); HEAD.updateBlast(0, lt); HEAD.frac.visible = false;
      cam.position.copy(lerpV(V3(0.04, 0.07, 3.15), V3(-0.02, 0.09, 2.84), eio(lt / d))); cam.lookAt(0.04, 0.02, 0);
      E.render(HEAD.scene, cam, { ...ALOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.04, 0.02, 0)) }); blit();
      pill('SINUSES', 540, 240, eob(seg(lt, 0.1, 0.36)), '#9BE8FF', 'rgba(8,14,22,0.86)', 58);
      const [sx, sy] = screen(V3(0.215, -0.155, 0.08), cam); label('MAXILLARY SINUS', 335, 560, sx, sy, eob(seg(lt, 0.55, 0.8)));
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'sizzle', { dur: 1.2, gain: 0.25 }); }

  // 7 - the thinnest wall in the orbit
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'orbit macro: the paper-thin medial wall between eye and ethmoid sinus', draw(lt, d, t, blit) {
      ORB.setOpen(0.001); ORB.updateAir(0.45 + 0.3 * eio(seg(lt, 0.1, d * 0.8)), lt); ORB.updateJet(0, lt); ORB.updateBubbles(0, lt);
      cam.position.copy(lerpV(V3(0.02, 0.18, 3.50), V3(0.18, 0.10, 3.10), eio(lt / d))); cam.lookAt(0.56, 0.0, 0.05);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.56, 0, 0.05)) }); blit();
      pill('PAPER-THIN', 540, 240, eob(seg(lt, 0.1, 0.36)), '#FFD43B', 'rgba(12,14,20,0.86)', 58);
      const [sx, sy] = screen(V3(0.60, 0.02, 0.10), cam); label('MEDIAL WALL', 300, 700, sx, sy, eob(seg(lt, 0.5, 0.75)));
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.3 }); }

  // 8 - air forces through a crack in the bone
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'orbit macro: a crack opens, air jets from the sinus into the orbit', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.12, 0.55));
      ORB.setOpen(0.001 + k); ORB.updateAir(0.8, lt); ORB.updateJet(k, lt); ORB.updateBubbles(0.15 * k, lt);
      cam.position.copy(lerpV(V3(0.18, 0.12, 2.80), V3(0.32, 0.08, 2.50), eio(lt / d))); cam.lookAt(0.52, 0.06, 0.06);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.52, 0.06, 0.06)) }); blit();
      pill('AIR LEAK', 540, 240, eob(seg(lt, 0.25, 0.5)), '#FF8A8A', 'rgba(12,14,20,0.86)', 58);
      const [sx, sy] = screen(V3(0.60, 0.10, 0.12), cam); label('CRACK', 300, 760, sx, sy, eob(seg(lt, 0.45, 0.7)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sizzle', { dur: 1.6, gain: 0.35 }); }

  // 9 - doctors have reported air in the eye socket
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'orbit macro: air bubbles around the globe, case card', draw(lt, d, t, blit) {
      ORB.setOpen(1); ORB.updateAir(0.8, lt); ORB.updateJet(0.25, lt); ORB.updateBubbles(eio(seg(lt, 0.1, 0.5)), lt);
      cam.position.copy(lerpV(V3(-0.95, 0.35, 3.55), V3(-0.75, 0.25, 3.20), eio(lt / d))); cam.lookAt(0.08, 0.0, 0.05);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.08, 0, 0.05)) }); blit();
      pill('AIR IN THE ORBIT', 540, 240, eob(seg(lt, 0.1, 0.36)), '#9BE8FF', 'rgba(8,14,22,0.86)', 54);
      const a = eob(seg(lt, 0.55, 0.85));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,11,16,0.86)';
        ctx.beginPath(); ctx.roundRect(130, 300, 820, 206, 36); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 46px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('ORBITAL EMPHYSEMA', 540, 366);
        ctx.font = '800 30px Inter'; ctx.fillStyle = '#C9D6DD'; ctx.fillText('REPORTED AFTER A SNEEZE \u00b7 2025', 540, 430);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.55, 'slam', { gain: 0.4 }); }

  // 10 - the 2026 case: an orbital fracture after a sneeze
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'head section: a fracture line at the orbital floor, 2026 case card', draw(lt, d, t, blit) {
      HEAD.setAir(0.55); HEAD.updateBlast(0, lt); HEAD.frac.visible = true;
      const k = eio(seg(lt, 0.15, 0.5));
      HEAD.frac.scale.setScalar(0.4 + 0.6 * k);
      cam.position.copy(lerpV(V3(0.20, 0.12, 3.45), V3(0.14, 0.07, 3.10), eio(lt / d))); cam.lookAt(0.18, 0.04, 0);
      E.render(HEAD.scene, cam, { ...ALOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.18, 0.04, 0)) }); blit();
      const a = eob(seg(lt, 0.5, 0.8));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(12,8,10,0.88)';
        ctx.beginPath(); ctx.roundRect(120, 290, 840, 232, 36); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 58px Inter'; ctx.fillStyle = '#FF6B6B'; ctx.fillText('2026 CASE', 540, 356);
        ctx.font = '800 30px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('ORBITAL FRACTURE AFTER A SNEEZE', 540, 424);
        ctx.font = '700 24px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('CLIN EXP OPTOM \u00b7 PMID 42680168', 540, 470);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slam', { gain: 0.45 }); }

  // 11 - usually settles, sometimes it threatens vision
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'orbit macro: the air fades, then a red ring around the optic nerve', draw(lt, d, t, blit) {
      const fade = 1 - eio(seg(lt, 0.15, 0.55)), alarm = eio(seg(lt, 0.6, 0.9));
      ORB.setOpen(0.4); ORB.updateAir(0.5 * fade, lt); ORB.updateJet(0, lt); ORB.updateBubbles(0.75 * fade, lt);
      cam.position.copy(lerpV(V3(-0.75, 0.22, 3.25), V3(-0.58, 0.14, 2.95), eio(lt / d))); cam.lookAt(0.05, 0.0, 0.05);
      E.render(ORB.scene, cam, { ...ALOOK, exposure: 0.95 + 0.15 * alarm, focus: cam.position.distanceTo(V3(0.05, 0, 0.05)) }); blit();
      if (alarm > 0) { const g = ctx.createRadialGradient(540, 820, 60, 540, 880, 520); g.addColorStop(0, 'rgba(255,60,60,0)'); g.addColorStop(1, `rgba(180,20,30,${0.5 * alarm})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      const a = eob(seg(lt, 0.05, 0.3)), b = eob(seg(lt, 0.58, 0.82));
      if (a > 0 && b < 0.6) {
        ctx.save(); ctx.globalAlpha = a * (1 - b); ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(365, 380); ctx.lineTo(425, 445); ctx.lineTo(560, 300); ctx.stroke(); ctx.restore();
        pill('USUALLY SETTLES', 540, 240, a * (1 - b), '#7BE3A4', 'rgba(8,16,12,0.86)', 52);
      }
      if (b > 0) { warning(540, 300, b); pill('CAN THREATEN VISION', 540, 470, b, '#FF8A8A', 'rgba(16,8,10,0.88)', 48); }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.3 }); cue(st + 0.65, 'thud', { gain: 0.4 }); }

  // 12 - sneeze into a tissue or your elbow
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'live: hero sneezes into a tissue at the elbow, green check', draw(lt, d, t, blit) {
      resetLive();
      const k = eio(seg(lt, 0.05, 0.45));
      hero.pose({ head: [lerp(0, 44, k), 20, 0], lid: 0.6, look: [0, 0], spine: [10, 0, 0], shL: [8, 0, 8], elL: 12, shR: [lerp(2, 112, k), 0, lerp(-8, -14, k)], elR: lerp(8, 118, k) });
      tissue.visible = false;
      mist.children.forEach((m, i) => { const s = mistSeeds[i], p = (s[0] + lt * 1.6) % 1; m.position.set(0.01 + s[1] * 0.7, 1.54 + s[2] * 0.7 - 0.08 * p, 0.10 + 0.16 * p); m.material.opacity = 0.34 * Math.sin(Math.PI * p) * k; m.scale.setScalar(0.5 + 0.5 * p); });
      cam.position.copy(lerpV(V3(1.05, 1.56, 2.15), V3(0.86, 1.50, 1.92), eio(lt / d))); cam.lookAt(0.12, 1.31, 0.0);
      liveRender(cam.position.distanceTo(V3(0.12, 1.31, 0.0)), { aperture: 0.0025, bloom: 0.28 }); blit();
      const a = eob(seg(lt, 0.5, 0.75));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(420, 1270); ctx.lineTo(480, 1330); ctx.lineTo(610, 1200); ctx.stroke(); ctx.restore(); }
      pill('TISSUE OR ELBOW', 540, 240, a, '#7BE3A4', 'rgba(8,16,12,0.86)', 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sizzle', { dur: 0.5, gain: 0.25 }); cue(st + 0.5, 'pop', { gain: 0.35 }); }

  // 13 - end card: face to camera
  { const st = cut(13);
    add({ id: 'S14', at: st, note: 'end card: face to camera, the last line', draw(lt, d, t, blit) {
      resetLive(); hero.pose({ head: [-2, 0, 0], lid: 0.08, look: [0, 0], shL: [2, 0, 7], shR: [2, 0, -7], elL: 8, elR: 8 });
      cam.position.copy(lerpV(V3(0.03, 1.53, 1.35), V3(0.10, 1.55, 1.15), eio(lt / d))); cam.lookAt(0.1, 1.50, -0.15);
      liveRender(cam.position.distanceTo(V3(0.1, 1.50, -0.15)), { aperture: 0.003 }); blit();
      pill('YOUR SINUSES', 540, 1240, eob(seg(lt, 0.25, 0.55)) * 0.95, '#FF8A8A', 'rgba(16,8,10,0.84)', 52);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slam', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
