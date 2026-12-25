// WHAT HAPPENS IF YOU SWALLOW TWO MAGNETS? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Alansari 2024 Sci Rep (PMID 38403623); Kelaidi 2025 J Clin Med (PMID 40943994);
// Lai 2025 BMC Pediatr (PMID 41239316); Han 2020 J Pediatr Surg (PMID 31937446);
// Seguier-Lipszyc 2022 J Paediatr Child Health (PMID 35841278); Altokhais 2021 Front Pediatr (PMID 34422734);
// Chen 2025 J Laparoendosc Adv Surg Tech A (PMID 39761080); Nezhentsev 2026 J Pediatr Surg (PMID 42580657).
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

// ───────────────────────────── NEODYMIUM BALL MAGNETS (shiny chrome spheres) ─────────────────────────────
const BALL_M = new THREE.MeshStandardMaterial({ color: '#DDE4EC', metalness: 0.94, roughness: 0.14, emissive: '#2A3442', emissiveIntensity: 0.18 });
const BALL_RIM_M = new THREE.MeshStandardMaterial({ color: '#8C97A5', metalness: 0.85, roughness: 0.28 });
function makeBall(r = 0.036) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 26), BALL_M); s.castShadow = s.receiveShadow = true; g.add(s);
  // equatorial seam so the sphere reads as a neodymium magnet ball, not a bead
  const seam = new THREE.Mesh(new THREE.TorusGeometry(r * 0.995, r * 0.045, 8, 48), BALL_RIM_M); seam.rotation.x = Math.PI / 2; g.add(seam);
  return g;
}

// ───────────────────────────── MAGNETIC BUILDING TILES (toy set) ─────────────────────────────
function tileLabelTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#F4EEDF'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#E8604C'; g.fillRect(0, 0, 512, 92);
  g.fillStyle = '#FFF6E8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 56px Inter'; g.fillText('MAGNET TILES', 256, 50);
  const cols = ['#3BB7D6', '#F2C230', '#E8604C', '#6BCB77'];
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(100 + i * 104, 188 + (i % 2 ? 16 : -8)); g.rotate((i - 1.5) * 0.07);
    g.fillStyle = '#FFFFFF'; g.fillRect(-46, -46, 92, 92);
    g.fillStyle = cols[i]; g.fillRect(-37, -37, 74, 74);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-30, -30, 24, 24);
    g.restore();
  }
  g.fillStyle = '#3A2C22'; g.font = '800 32px Inter'; g.fillText('3+  ·  MAGNETIC BUILDING', 256, 296);
  g.fillStyle = '#8A6E5A'; g.font = '800 25px Inter'; g.fillText('SMALL MAGNETS INSIDE', 256, 340);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let TILE_TEX = null;
function makeTileBox() {
  const g = new THREE.Group();
  const card = new THREE.MeshStandardMaterial({ color: '#E9B44C', roughness: 0.62 });
  const face = new THREE.MeshStandardMaterial({ map: TILE_TEX || (TILE_TEX = tileLabelTex()), roughness: 0.55, emissive: '#3A2A12', emissiveIntensity: 0.16 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.125, 0.15), [card, card, card, card, face, card]);
  box.castShadow = box.receiveShadow = true; g.add(box);
  return g;
}
function makeTile(size, color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(size, 0.013, size), new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.5, transparent: true, opacity: 0.94, emissive: color, emissiveIntensity: 0.03 }));
  body.castShadow = body.receiveShadow = true; g.add(body);
  const rimM = new THREE.MeshStandardMaterial({ color: '#EFEBE2', roughness: 0.6 });
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(size + 0.004, 0.012, 0.007), rimM); a.position.z = s * (size / 2 - 0.003); a.castShadow = true; g.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.012, size + 0.004), rimM); b.position.x = s * (size / 2 - 0.003); b.castShadow = true; g.add(b);
  }
  return g;
}

// ───────────────────────────── THE X-RAY BODY (glass torso + organs + gut loops + magnets) ─────────────────────────────
function buildBody() {
  const scene = darkScene('#05060D');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const headGlass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.18, emissive: '#0E4052', emissiveIntensity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.05 });
  const heartM = new THREE.MeshPhysicalMaterial({ color: '#E8485E', roughness: 0.32, clearcoat: 0.7, emissive: '#8A0F20', emissiveIntensity: 0.30 });
  const brainM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.5, emissive: '#A13A50', emissiveIntensity: 0.10 });
  const lungM = new THREE.MeshPhysicalMaterial({ color: '#F2A3AE', roughness: 0.6, transparent: true, opacity: 0.16, emissive: '#7A3040', emissiveIntensity: 0.10, depthWrite: false });
  const stomachM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.4, emissive: '#8A3A50', emissiveIntensity: 0.10 });
  const GUT0 = new THREE.Color('#F2A0A8'), GUTX = new THREE.Color('#FF3048');
  const gutM = new THREE.MeshPhysicalMaterial({ color: '#F2A0A8', roughness: 0.4, clearcoat: 0.6, emissive: '#7A2038', emissiveIntensity: 0.16, transparent: true, opacity: 0.95 });

  const group = new THREE.Group(); scene.add(group);

  // glass torso + neck + head
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.66, 16, 40), glass); shell.position.y = 0.14; shell.scale.set(1.15, 1.0, 0.70); group.add(shell);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.18, 20, 1, true), headGlass); neck.position.set(0, 0.85, 0); group.add(neck);
  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.20, 32, 26), headGlass); headShell.position.set(0, 1.06, 0); headShell.scale.set(0.95, 1.08, 0.92); group.add(headShell);

  // spine, vertebrae, ribs, clavicle
  const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.80, 8, 18), bone); spine.position.set(0, 0.16, -0.17); group.add(spine);
  for (let i = 0; i < 9; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), bone); v.position.set(0, 0.53 - i * 0.092, -0.17); group.add(v); }
  for (let i = 0; i < 5; i++) {
    const y = 0.44 - i * 0.105, r = 0.185 + i * 0.016;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0068, 8, 44), bone);
    rib.position.set(0, y, -0.06); rib.rotation.set(Math.PI / 2 + 0.06, 0, 0); rib.scale.set(1.0, 0.62, 1.0); group.add(rib);
  }
  const clav = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.28, 6, 10), bone); clav.rotation.z = Math.PI / 2; clav.position.set(0, 0.62, 0.05); group.add(clav);

  // brain in the glass head
  const brainG = new THREE.Group(); brainG.position.set(0, 1.06, 0); group.add(brainG);
  const brain1 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 22), brainM); brain1.scale.set(0.95, 1.02, 0.85); brain1.position.set(0, 0.015, 0); brainG.add(brain1);

  // lungs (soft pink glass)
  for (const s of [-1, 1]) { const lung = new THREE.Mesh(new THREE.SphereGeometry(0.10, 24, 18), lungM); lung.scale.set(0.9, 1.6, 0.55); lung.position.set(s * 0.11, 0.36, 0.02); group.add(lung); }

  // heart
  const heartG = new THREE.Group(); heartG.position.set(0.06, 0.30, 0.04); heartG.rotation.z = -0.25; group.add(heartG);
  const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 24, 18), heartM); h1.scale.set(0.9, 1.1, 0.8); heartG.add(h1);
  const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), heartM); h2.position.set(0.04, 0.035, 0.01); heartG.add(h2);
  const h3 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), heartM); h3.position.set(-0.035, 0.02, 0); heartG.add(h3);

  // stomach
  const stomachG = new THREE.Group(); stomachG.position.set(0.085, 0.115, 0.03); group.add(stomachG);
  const st1 = new THREE.Mesh(new THREE.SphereGeometry(0.058, 22, 16), stomachM); st1.scale.set(1.05, 1.15, 0.75); st1.rotation.z = -0.3; stomachG.add(st1);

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

  // single magnet in the stomach (warm gold)
  const oneM = new THREE.MeshStandardMaterial({ color: '#FFE08A', metalness: 0.85, roughness: 0.2, emissive: '#C8901A', emissiveIntensity: 0.5 });
  const magOne = new THREE.Mesh(new THREE.SphereGeometry(0.030, 26, 20), oneM); magOne.position.set(0.088, 0.108, 0.092); group.add(magOne);

  // two magnets in TWO DIFFERENT loops, attracting across the walls (cyan-white, red when pinching)
  const pairM = new THREE.MeshStandardMaterial({ color: '#E6EEF5', metalness: 0.9, roughness: 0.18, emissive: '#4FD1E8', emissiveIntensity: 0.5 });
  const magA = new THREE.Mesh(new THREE.SphereGeometry(0.029, 26, 20), pairM); magA.position.set(-0.042, 0.074, 0.092); group.add(magA);
  const magB = new THREE.Mesh(new THREE.SphereGeometry(0.029, 26, 20), pairM); magB.position.set(0.030, 0.010, 0.092); group.add(magB);

  // pinched patch between them + pressure ring
  const PINCH = V3(-0.006, 0.042, 0.094);
  const pinchPatch = new THREE.Mesh(new THREE.SphereGeometry(0.030, 22, 16), new THREE.MeshPhysicalMaterial({ color: '#F2A0A8', roughness: 0.35, clearcoat: 0.5, emissive: '#7A2038', emissiveIntensity: 0.3 }));
  pinchPatch.position.copy(PINCH); pinchPatch.scale.set(1.15, 0.55, 0.55); group.add(pinchPatch);
  const pinchRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.005, 10, 44), new THREE.MeshBasicMaterial({ color: '#FF5A4D', transparent: true, opacity: 0, depthWrite: false }));
  pinchRing.position.set(PINCH.x, PINCH.y, PINCH.z + 0.028); group.add(pinchRing);
  const pinchRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0035, 10, 44), new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0, depthWrite: false }));
  pinchRing2.position.set(PINCH.x, PINCH.y, PINCH.z + 0.026); group.add(pinchRing2);

  const pairLight = new THREE.PointLight('#5FE0FF', 0, 1.5, 2.0); pairLight.position.set(PINCH.x, PINCH.y, 0.20); scene.add(pairLight);

  const api = {
    scene, group, brainG, heartG, stomachG, heartM, magOne, magA, magB, PINCH,
    setBrain(k, col = '#FF4D4D') {
      k = clamp(k, 0, 1);
      brainM.color.set('#E89AAC').lerp(new THREE.Color(col), 0.6 * k); brainM.emissive.set('#A13A50').lerp(new THREE.Color(col), 0.7 * k); brainM.emissiveIntensity = 0.10 + 0.35 * k;
    },
    setSingle(k) {
      k = clamp(k, 0, 1); magOne.visible = k > 0.02;
      oneM.emissiveIntensity = 0.15 + 0.95 * k; magOne.scale.setScalar(0.82 + 0.26 * k);
    },
    setPairGlow(k, red = 0) {
      k = clamp(k, 0, 1); red = clamp(red, 0, 1);
      pairM.emissive.set('#4FD1E8').lerp(new THREE.Color('#FF3B4B'), red); pairM.emissiveIntensity = 0.25 + 1.05 * k;
      pairLight.color.set('#5FE0FF').lerp(new THREE.Color('#FF4B5A'), red); pairLight.intensity = 0.75 * k;
    },
    setGut(k) { k = clamp(k, 0, 1); gutM.color.copy(GUT0).lerp(GUTX, k); gutM.emissiveIntensity = 0.16 + 0.55 * k; },
    setPinch(k, lt = 0, red = 1) {
      k = clamp(k, 0, 1); red = clamp(red, 0, 1);
      pinchPatch.visible = pinchRing.visible = pinchRing2.visible = k > 0.02;
      const s = 0.72 + 0.42 * k; pinchPatch.scale.set(1.15 * s, 0.55 * s, 0.55 * s);
      pinchPatch.material.color.set('#F2A0A8').lerp(new THREE.Color('#FF4B5A'), 0.65 * red * k);
      pinchPatch.material.emissive.copy(pinchPatch.material.color).multiplyScalar(0.35);
      pinchPatch.material.emissiveIntensity = 0.18 + 0.34 * Math.sin(lt * 8) * 0.4 + 0.3 * k;
      pinchRing.scale.setScalar(0.72 + 0.52 * k + 0.05 * Math.sin(lt * 7)); pinchRing.material.opacity = (0.42 + 0.24 * Math.sin(lt * 8)) * k;
      pinchRing2.scale.setScalar(0.9 + 0.72 * k + 0.06 * Math.sin(lt * 6 + 1)); pinchRing2.material.opacity = 0.30 * k;
    },
    reset() {
      group.rotation.set(0, 0, 0); group.position.set(0, 0, 0);
      heartG.scale.setScalar(1); brainG.scale.setScalar(1);
      api.setBrain(0); api.setSingle(0); api.setPairGlow(0.25, 0); api.setGut(0); api.setPinch(0, 0, 1);
      heartM.emissiveIntensity = 0.30;
    },
  };
  api.reset();
  return api;
}

// ───────────────────────────── INSIDE THE GUT (macro: two wet bowel loops, one magnet in each, clamped wall) ─────────────────────────────
function buildGutMacro() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#230508'); scene.fog = new THREE.FogExp2('#230508', 0.15);
  scene.add(new THREE.HemisphereLight('#FFB6B0', '#2A0308', 0.42));
  const key = new THREE.DirectionalLight('#FFE2D0', 0.95); key.position.set(1.4, 1.9, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight('#4FD1E8', 0.55); rim.position.set(-2.2, -0.8, 1.4); scene.add(rim);

  // wobbly wet bowel tube, axis along x, radius 0.30
  function gutGeo() {
    const geo = new THREE.CylinderGeometry(0.30, 0.30, 5.2, 72, 160, true);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x);
      const n = 1 + 0.035 * Math.sin(y * 5.0 + a * 4) + 0.015 * Math.sin(y * 13 + a * 9 + 1.3);
      pos.setXYZ(i, x * n, y, z * n);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const tubeM = new THREE.MeshPhysicalMaterial({ color: '#C24A62', roughness: 0.30, clearcoat: 1, clearcoatRoughness: 0.22, emissive: '#5E162C', emissiveIntensity: 0.34, transparent: true, opacity: 0.74, depthWrite: false });
  const vesselM = new THREE.MeshBasicMaterial({ color: '#FF3344', transparent: true, opacity: 0.9, depthWrite: false });
  const magM = new THREE.MeshStandardMaterial({ color: '#D6E3EE', metalness: 0.40, roughness: 0.22, emissive: '#3E97B2', emissiveIntensity: 0.45 });

  const upG = new THREE.Group(), loG = new THREE.Group(); scene.add(upG, loG);
  const mkTube = (g, sgn) => {
    const m = new THREE.Mesh(gutGeo(), tubeM); m.rotation.z = Math.PI / 2; g.add(m);
    // four surface vessels on the wall facing the contact zone (they fade when the squeeze cuts blood flow)
    for (let v = 0; v < 4; v++) {
      const off = sgn * (-0.065 - v * 0.056), pts = [];
      for (let k = 0; k <= 16; k++) {
        const x = -2.6 + k * 0.325;
        const yy = off + 0.022 * Math.sin(x * 2.1 + v * 1.7 + sgn);
        const zz = Math.sqrt(Math.max(0.01, 0.09 - yy * yy)) + 0.016;
        pts.push(V3(x, yy, zz));
      }
      g.add(tube(pts, 0.0125, vesselM));
    }
    // the magnet, pressed against the wall that faces the other loop
    const mag = new THREE.Mesh(new THREE.SphereGeometry(0.092, 36, 26), magM); mag.position.set(0, -sgn * 0.205, 0.06); g.add(mag);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.0915, 0.008, 8, 40), new THREE.MeshBasicMaterial({ color: '#5E7184' })); seam.position.copy(mag.position); g.add(seam);
    const lt = new THREE.PointLight('#6FDCFF', 0.5, 1.6, 2.0); lt.position.set(0, -sgn * 0.205, 0.28); g.add(lt);
    return { mag, lt };
  };
  const U = mkTube(upG, 1), Lw = mkTube(loG, -1);

  // the pinched wall patch sitting in the crease between the two loops
  const patchM = new THREE.MeshPhysicalMaterial({ color: '#E07386', roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3, emissive: '#5E162C', emissiveIntensity: 0.3, transparent: true, opacity: 0.98 });
  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.30, 40, 26), patchM); patch.position.set(0, 0, 0.255); patch.scale.set(0.40, 0.21, 0.26); scene.add(patch);

  // the hole (dark disc with a burning rim) + the fistula tunnel between the loops
  const holeM = new THREE.MeshBasicMaterial({ color: '#150306', transparent: true, opacity: 0, depthWrite: false });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.075, 40), holeM); hole.position.set(0, 0, 0.336); scene.add(hole);
  const rimM = new THREE.MeshBasicMaterial({ color: '#FF7A4D', transparent: true, opacity: 0, depthWrite: false });
  const rimH = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.012, 12, 48), rimM); rimH.position.set(0, 0, 0.338); scene.add(rimH);
  const rim2M = new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0, depthWrite: false });
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.005, 10, 48), rim2M); rim2.position.set(0, 0, 0.340); scene.add(rim2);
  const tunnelM = new THREE.MeshBasicMaterial({ color: '#FF4D5A', transparent: true, opacity: 0, depthWrite: false });
  const tunnel = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.20, 10, 24), tunnelM); tunnel.position.set(0, 0, 0.342); tunnel.scale.set(0.9, 1, 1); scene.add(tunnel);
  const tunnelGlow = new THREE.PointLight('#FF4D5A', 0, 1.4, 2.0); tunnelGlow.position.set(0, 0, 0.45); scene.add(tunnelGlow);

  const st = { sep: 0.40, patch: 0, pale: 0, dark: 0, hole: 0, tunnel: 0, perfuse: 1, glow: 0.8 };
  const C_PINK = new THREE.Color('#E07386'), C_PALE = new THREE.Color('#FFE7DC'), C_DARK = new THREE.Color('#2A070C');
  const tmpC = new THREE.Color();
  const api = {
    scene, st, upG, loG,
    apply(lt) {
      upG.position.y = st.sep; loG.position.y = -st.sep;
      // patch tone: pink -> pale (blood cut off) -> dark (dead)
      const k = clamp(st.patch, 0, 1);
      tmpC.copy(C_PINK).lerp(C_PALE, clamp(st.pale, 0, 1)).lerp(C_DARK, clamp(st.dark, 0, 1));
      patchM.color.copy(tmpC); patchM.emissive.copy(tmpC).multiplyScalar(0.22); patchM.emissiveIntensity = 0.18 + 0.30 * k;
      patchM.opacity = 0.98 * k; patch.visible = k > 0.02;
      patch.scale.set(0.40 * (0.80 + 0.20 * k), 0.21 * (0.80 + 0.20 * k), 0.26);
      patch.position.set(0.008 * Math.sin(lt * 1.1), 0, 0.255);

      const hk = clamp(st.hole, 0, 1);
      holeM.opacity = 0.96 * hk; hole.visible = hk > 0.02; hole.scale.set(1.42 * (0.4 + 0.6 * hk), 0.56 * (0.4 + 0.6 * hk), 1);
      rimM.opacity = 0.85 * hk * (0.75 + 0.25 * Math.sin(lt * 9)); rim2M.opacity = 0.6 * hk; rimH.visible = rim2.visible = hk > 0.02;
      rimH.scale.set(1.50 * hk, 0.60 * hk, 1); rim2.scale.set(1.50 * hk, 0.60 * hk, 1);

      const tk = clamp(st.tunnel, 0, 1);
      tunnelM.opacity = 0.92 * tk; tunnel.visible = tk > 0.02; tunnel.scale.set(0.92 + 0.08 * tk, 0.45 + 0.55 * tk, 1); tunnelGlow.intensity = 0.9 * tk;

      const pk = clamp(st.perfuse, 0, 1);
      vesselM.opacity = 0.12 + 0.78 * pk; vesselM.color.set('#5A3A40').lerp(new THREE.Color('#FF3344'), pk);

      const g = clamp(st.glow, 0, 1);
      magM.emissiveIntensity = 0.12 + 0.42 * g * (0.84 + 0.16 * Math.sin(lt * 6));
      U.lt.intensity = Lw.lt.intensity = 0.5 * g;
      tubeM.emissiveIntensity = 0.26 + 0.08 * g;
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
function fieldArc(x1, y1, x2, y2, a, lt, bend = 1, seed = 1, col = '#7DE8FF') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a);
  ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 22; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  for (let s = 0; s < 2; s++) {
    const b = (s === 0 ? 1 : -1) * bend * (0.22 + 0.06 * Math.sin(lt * 5 + seed + s));
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, w = Math.sin(u * Math.PI) * len * b * 0.5 + Math.sin(u * Math.PI * 3 + lt * 6 + seed) * 4;
      const x = lerp(x1, x2, u) + nx * w, y = lerp(y1, y2, u) + ny * w;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function bracket(x1, y1, x2, y2, k, labelTxt, lt, col = '#FFD43B') {
  if (k <= 0.02) return;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len, off = 66;
  const ax = x1 + nx * off, ay = y1 + ny * off, bx = x2 + nx * off, by = y2 + ny * off;
  ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1 + nx * 14, y1 + ny * 14); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2 + nx * 14, y2 + ny * 14); ctx.lineTo(bx, by); ctx.stroke();
  const kk = eio(seg(k, 0, 1));
  ctx.beginPath(); ctx.moveTo(lerp(ax, mx, 1 - kk), lerp(ay, my, 1 - kk)); ctx.lineTo(mx, my); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(lerp(bx, mx, 1 - kk), lerp(by, my, 1 - kk)); ctx.stroke();
  ctx.restore();
  return [mx + nx * 52, my + ny * 52];
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.011, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.26, bloomThreshold: 0.72, vignette: 0.5 };
  const MLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.15, bloomThreshold: 0.86 };

  // ───────────────────────────── live world: kitchen, hero, island, magnet tile toy, ball magnets ─────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#2E7D8C', pants: '#2B3550' });
  K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  const woodM = new THREE.MeshStandardMaterial({ color: '#8E6A4A', roughness: 0.52 }), cabM = new THREE.MeshStandardMaterial({ color: '#6B7F9E', roughness: 0.55 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.52), woodM); top.position.set(0.10, 1.00, 0.42); top.castShadow = top.receiveShadow = true; K.scene.add(top);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.42), cabM); base.position.set(0.10, 0.47, 0.42); base.castShadow = base.receiveShadow = true; K.scene.add(base);

  // magnetic tile toy box
  const tileBox = makeTileBox(); K.scene.add(tileBox);
  // loose magnetic tiles stacked on the island
  const tileStack = new THREE.Group(); K.scene.add(tileStack);
  const t1 = makeTile(0.105, '#3BB7D6'), t2 = makeTile(0.105, '#F2C230'), t3 = makeTile(0.105, '#E8604C');
  t1.position.y = 0.006; t2.position.y = 0.020; t3.position.y = 0.034; tileStack.add(t1, t2, t3);
  // two loose neodymium ball magnets on the island
  const ballA = makeBall(0.038), ballB = makeBall(0.038); K.scene.add(ballA, ballB);

  // the hero's big pair of neodymium balls (shown on the island in the macro shots, in the hand in the hook)
  const heroBalls = new THREE.Group(); heroBalls.visible = false; K.scene.add(heroBalls);
  const hb1 = makeBall(0.046), hb2 = makeBall(0.046); hb1.position.x = -0.049; hb2.position.x = 0.049; heroBalls.add(hb1, hb2);

  const HX = -0.16, HZ = -0.45, FACE = V3(HX, 1.66, HZ + 0.11);
  const resetLive = () => {
    hero.group.visible = true; hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(HX, 0, HZ); hero.group.rotation.set(0, 0, 0);
    tileBox.visible = true; tileBox.position.set(0.255, 1.03 + 0.062, 0.42); tileBox.rotation.set(0, -0.42, 0);
    tileStack.visible = true; tileStack.position.set(0.035, 1.03, 0.355); tileStack.rotation.set(0, 0.10, 0);
    t1.rotation.y = 0.16; t2.rotation.y = 0.30; t3.rotation.y = 0.06;
    ballA.visible = ballB.visible = true; ballA.position.set(0.125, 1.068, 0.255); ballB.position.set(0.215, 1.068, 0.215);
    ballA.rotation.set(0, 0, 0); ballB.rotation.set(0, 0, 0);
    heroBalls.visible = false; heroBalls.position.set(0.035, 1.35, 0.17); heroBalls.rotation.set(0, 0, 0.2); hb2.position.x = 0.049; hb1.position.x = -0.049;
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ───────────────────────────── virtual worlds ─────────────────────────────
  const BODY = buildBody();
  const GUT = buildGutMacro();

  // 1 — HOOK: hero lifts two shiny neodymium balls; magnet tile toy on the island; warning + LOCK TOGETHER / TISSUE DIES
  { const st = cut(0), tLock = Wd('lock', 0) - st, tDies = Wd('dies', 0) - st;
    add({ id: 'S01', at: st, note: 'live hook: hero lifts two shiny neodymium ball magnets beside the magnetic tile toy box and tile stack; label NEODYMIUM MAGNETS, warning + pills LOCK TOGETHER, TISSUE DIES', draw(lt, d, t, blit) {
      resetLive();
      const k = eio(seg(lt, 0.05, 0.62));
      hero.pose({ head: [-6 * k, 14 * k, 0], lid: 0.12, look: [10 * k, -12 * k], shR: [58 * k, 0, -18 * k], elR: 70 * k, shL: [6, 0, 10], spine: [-1, 0, 0] });
      heroBalls.visible = true;
      heroBalls.position.set(lerp(0.02, 0.035, k), lerp(1.10, 1.35, k), lerp(0.30, 0.17, k));
      heroBalls.rotation.set(0.1, 0.35, lerp(-0.5, 0.15, k) + 0.05 * Math.sin(lt * 1.7));
      const snap = 0.004 * Math.sin(lt * 6);
      hb1.position.x = -0.049 + snap; hb2.position.x = 0.049 - snap;
      cam.position.copy(lerpV(V3(0.48, 1.62, 2.86), V3(0.30, 1.54, 2.40), eio(lt / d))); cam.lookAt(0.02, 1.22, -0.06);
      liveRender(cam.position.distanceTo(V3(0.035, 1.33, 0.17)), { aperture: 0.0032, bloom: 0.22 }); blit();
      const cs = screen(V3(0.035, 1.31, 0.17), cam);
      label('NEODYMIUM MAGNETS', 360, 720, cs[0], cs[1], eob(seg(lt, 0.30, 0.62)));
      const w = eob(seg(lt, tLock - 0.10, tLock + 0.16)); warning(900, 330, 0.50 * w);
      fpill('LOCK TOGETHER', 540, 1205, eob(seg(lt, tLock - 0.05, tLock + 0.20)), '#FFD43B', 'rgba(14,10,8,0.90)', 50);
      fpill('TISSUE DIES', 540, 1310, eob(seg(lt, tDies - 0.05, tDies + 0.15)), '#FF8A8A', 'rgba(24,8,10,0.90)', 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.45, 'pop', { gain: 0.4 }); cue(st + tLock, 'tock', { gain: 0.35 }); cue(st + tDies, 'alarm', { dur: 1.0, gain: 0.28 }); }

  // 2 — THE CULPRIT: live macro on the magnetic tile toy, tile stack and loose neodymium balls (they snap together on "magnetic")
  { const st = cut(1), tNeo = Wd('neodymium', 1) - st, tToys = Wd('toys', 1) - st, tMag = Wd('magnetic', 1) - st;
    add({ id: 'S02', at: st, note: 'live macro on the island: MAGNET TILES toy box, loose magnetic tiles, two chrome neodymium ball magnets that snap together on "magnetic"; pills NEODYMIUM MAGNETS, TOYS & MAGNET SETS; labels MAGNETIC TILES + LOOSE MAGNETS', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false;
      tileBox.position.set(0.295, 1.03 + 0.062, 0.43); tileBox.rotation.y = -0.34;
      tileStack.position.set(0.02, 1.03, 0.48); tileStack.rotation.y = 0.12;
      ballA.position.set(0.150, 1.068, 0.575); ballA.rotation.y = lt * 0.5;
      const snap = eio(seg(lt, tMag - 0.12, tMag + 0.10));
      ballB.position.set(lerp(0.245, 0.207, snap), 1.068, lerp(0.615, 0.575, snap)); ballB.rotation.y = lt * 0.6;
      cam.position.copy(lerpV(V3(0.19, 1.70, 2.22), V3(0.14, 1.56, 1.98), eio(lt / d))); cam.lookAt(0.15, 1.09, 0.47);
      liveRender(cam.position.distanceTo(V3(0.11, 1.09, 0.48)), { aperture: 0.0034, bloom: 0.16, bloomThreshold: 0.80 }); blit();
      fpill('NEODYMIUM MAGNETS', 540, 200, eob(seg(lt, tNeo - 0.05, tNeo + 0.22)), '#FFD43B', 'rgba(14,10,8,0.88)', 52);
      const [bx, by] = screen(V3(0.19, 1.075, 0.58), cam);
      label('LOOSE MAGNETS', 790, 680, bx, by, eob(seg(lt, 0.18, 0.42)));
      const [tx, ty] = screen(V3(0.03, 1.07, 0.48), cam);
      label('MAGNETIC TILES', 285, 770, tx, ty, eob(seg(lt, tToys - 0.04, tToys + 0.18)));
      fpill('TOYS & MAGNET SETS', 540, 1295, eob(seg(lt, tToys - 0.05, tToys + 0.18)), '#FF8A8A', 'rgba(24,8,10,0.88)', 46);
    } });
    cue(st, 'whoosh'); cue(st + tNeo, 'pop', { gain: 0.4 }); cue(st + tMag, 'tock', { gain: 0.35 }); }

  // 3 — ONE MAGNET vs TWO: x-ray torso, one magnet in the stomach (gold), two magnets in different gut loops (cyan, attracting)
  { const st = cut(2), tOne = Wd('one', 2) - st, tPass = Wd('passes', 2) - st, tDanger = Wd('danger', 2) - st, tTwo = Wd('two', 2) - st;
    add({ id: 'S03', at: st, note: 'x-ray torso close-up: one gold magnet in the stomach that drifts down and fades, two cyan magnets locked on each other in separate gut loops with field arcs; pills ONE MAGNET: OFTEN PASSES then DANGER: TWO; labels STOMACH + TWO MAGNETS', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.6));
      BODY.setSingle(0.8 + 0.2 * k); BODY.setGut(0.10 + 0.18 * k); BODY.setPairGlow(0.45 + 0.55 * k, 0.25); BODY.setPinch(0.25 + 0.25 * k, lt, 1);
      BODY.magOne.position.set(0.088 - 0.02 * eio(seg(lt, 0.3, 1.6)), 0.108 - 0.035 * eio(seg(lt, 0.3, 1.6)), 0.092);
      BODY.heartM.emissiveIntensity = 0.5 + 0.15 * Math.sin(lt * 7);
      cam.position.copy(lerpV(V3(0.40, 0.44, 1.72), V3(0.20, 0.32, 1.34), eio(lt / d))); cam.lookAt(0.012, 0.085, 0.04);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.07, 0.09)) }); blit();
      const oneS = screen(V3(0.088, 0.108, 0.095), cam), aS = screen(BODY.magA.position, cam), bS = screen(BODY.magB.position, cam), pS = screen(BODY.PINCH, cam);
      const arcOn = seg(lt, 0.10, 0.30) * (0.75 + 0.25 * Math.sin(lt * 16));
      fieldArc(aS[0], aS[1], bS[0], bS[1], arcOn, lt, 0.9, 1);
      if (arcOn > 0.05) { ctx.save(); ctx.globalAlpha = 0.45 * arcOn; const g = ctx.createRadialGradient(pS[0], pS[1], 8, pS[0], pS[1], 150); g.addColorStop(0, 'rgba(79,209,232,0.75)'); g.addColorStop(1, 'rgba(79,209,232,0)'); ctx.fillStyle = g; ctx.fillRect(pS[0] - 170, pS[1] - 170, 340, 340); ctx.restore(); }
      label('STOMACH', 250, 700, oneS[0], oneS[1], eob(seg(lt, 0.10, 0.34)) * (1 - eio(seg(lt, tTwo - 0.20, tTwo - 0.02))));
      label('TWO MAGNETS', 820, 660, pS[0], pS[1], eob(seg(lt, tDanger - 0.04, tDanger + 0.16)));
      const a1 = eob(seg(lt, tOne - 0.05, tOne + 0.18)) * (1 - eio(seg(lt, tDanger - 0.22, tDanger - 0.04)));
      fpill('ONE MAGNET: OFTEN PASSES', 540, 210, a1, '#FFD43B', 'rgba(14,10,8,0.9)', 46);
      fpill('DANGER: TWO', 540, 210, eob(seg(lt, tDanger - 0.05, tDanger + 0.16)), '#FF8A8A', 'rgba(24,8,10,0.9)', 56);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.3 }); cue(st + tDanger, 'alarm', { dur: 0.9, gain: 0.28 }); cue(st + tTwo, 'tock', { gain: 0.35 }); }

  // 4 — DIFFERENT LOOPS: gut macro, two wet loops, one glowing magnet inside each, separated
  { const st = cut(3), tDiff = Wd('different', 3) - st, tSmall = Wd('small', 3) - st;
    add({ id: 'S04', at: st, note: 'macro inside the gut: two wet pink bowel loops, one glowing chrome neodymium ball inside each, still apart; pills DIFFERENT LOOPS + SMALL INTESTINE, labels LOOP 1 + LOOP 2', draw(lt, d, t, blit) {
      Object.assign(GUT.st, { sep: 0.41, patch: 0, pale: 0, dark: 0, hole: 0, tunnel: 0, perfuse: 1, glow: 0.75 });
      GUT.apply(lt);
      cam.position.copy(lerpV(V3(0.54, 0.30, 2.62), V3(0.24, 0.10, 2.22), eio(lt / d))); cam.lookAt(0, 0, 0.0);
      E.render(GUT.scene, cam, { ...MLOOK, exposure: 0.96, focus: cam.position.distanceTo(V3(0, 0, 0.2)) }); blit();
      const l1 = screen(V3(-0.24, 0.44, 0.28), cam), l2 = screen(V3(0.24, -0.38, 0.28), cam);
      label('LOOP 1', 280, 650, l1[0], l1[1], eob(seg(lt, 0.12, 0.36)));
      label('LOOP 2', 800, 950, l2[0], l2[1], eob(seg(lt, 0.22, 0.46)));
      fpill('SWALLOWED SEPARATELY', 540, 205, eob(seg(lt, 0.05, 0.25)) * (1 - eio(seg(lt, tDiff - 0.25, tDiff - 0.05))), '#FFD43B', 'rgba(14,10,8,0.9)', 48);
      fpill('DIFFERENT LOOPS', 540, 205, eob(seg(lt, tDiff - 0.05, tDiff + 0.18)) * (1 - eio(seg(lt, tSmall - 0.25, tSmall - 0.06))), '#FFD43B', 'rgba(14,10,8,0.9)', 52);
      fpill('SMALL INTESTINE', 540, 205, eob(seg(lt, tSmall - 0.05, tSmall + 0.16)), '#7DE8FF', 'rgba(8,14,20,0.9)', 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'bubbles', { dur: 1.6, gain: 0.3 }); cue(st + tDiff, 'pop', { gain: 0.35 }); }

  // 5 — FIND EACH OTHER / CLAMP: the two loops drift together; the magnets pull the walls into a clamp
  { const st = cut(4), tFind = Wd('find', 4) - st, tClamp = Wd('clamp', 4) - st, tTogether = Wd('together', 4) - st;
    add({ id: 'S05', at: st, note: 'gut macro: the two bowel loops drift together, the two glowing magnets pull the walls into a tight clamp on "clamp"; pills FIND EACH OTHER + CLAMP THE TWO WALLS', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.05, tClamp + 0.22));
      const sep = lerp(0.425, 0.312, k);
      Object.assign(GUT.st, { sep, patch: clamp((0.365 - sep) / 0.04, 0, 1), pale: 0, dark: 0, hole: 0, tunnel: 0, perfuse: 1, glow: 0.75 + 0.45 * k });
      GUT.apply(lt);
      cam.position.copy(lerpV(V3(0.28, 0.06, 2.34), V3(0.02, 0.0, 1.98), eio(lt / d))); cam.lookAt(0, 0, 0.04);
      E.render(GUT.scene, cam, { ...MLOOK, exposure: 0.96, focus: cam.position.distanceTo(V3(0, 0, 0.24)) }); blit();
      const pS = screen(V3(0, 0, 0.34), cam);
      fpill('FIND EACH OTHER', 540, 200, eob(seg(lt, tFind - 0.05, tFind + 0.18)) * (1 - eio(seg(lt, tClamp - 0.25, tClamp - 0.06))), '#7DE8FF', 'rgba(8,14,20,0.9)', 52);
      fpill('CLAMP THE TWO WALLS', 540, 200, eob(seg(lt, tClamp - 0.06, tClamp + 0.16)), '#FF8A8A', 'rgba(24,8,10,0.9)', 48);
      label('MAGNETS', 280, 850, pS[0], pS[1], eob(seg(lt, 0.16, 0.40)));
      fpill('TOGETHER', 540, 1290, eob(seg(lt, tTogether - 0.05, tTogether + 0.15)), '#FFD43B', 'rgba(14,10,8,0.9)', 46);
      const v = 0.05 * k; ctx.save(); ctx.globalAlpha = clamp(v, 0, 1); ctx.fillStyle = '#FF5A4D'; ctx.fillRect(0, 0, W, H); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st + tFind, 'pop', { gain: 0.35 }); cue(st + tClamp, 'tock', { gain: 0.4 }); cue(st + tClamp + 0.08, 'sizzle', { dur: 0.8, gain: 0.22 }); }

  // 6 — SQUEEZE / CUTS OFF BLOOD FLOW / TURNS PALE / DIES: close on the clamped wall
  { const st = cut(5), tSqueeze = Wd('squeeze', 5) - st, tBlood = Wd('blood', 5) - st, tPinched = Wd('pinched', 5) - st, tPale = Wd('pale', 5) - st, tDies = Wd('dies', 5) - st;
    add({ id: 'S06', at: st, note: 'gut macro close-up: the wall pinched between the two magnets loses its blood vessels, blanches pink -> pale, then starts to darken on "dies"; labels PINCHED WALL, pills CUTS OFF BLOOD FLOW, TURNS PALE, TISSUE DIES', draw(lt, d, t, blit) {
      const perf = 1 - eio(seg(lt, tBlood - 0.12, tBlood + 0.55));
      const pale = eio(seg(lt, tPale - 0.18, tPale + 0.32));
      const dark = eio(seg(lt, tDies - 0.28, tDies + 0.30));
      Object.assign(GUT.st, { sep: 0.312, patch: 1, pale, dark, hole: 0, tunnel: 0, perfuse: perf, glow: 1.0 + 0.15 * Math.sin(lt * 5) });
      GUT.apply(lt);
      cam.position.copy(lerpV(V3(0.42, 0.16, 1.98), V3(0.20, 0.02, 1.58), eio(lt / d))); cam.lookAt(0, 0, 0.16);
      E.render(GUT.scene, cam, { ...MLOOK, exposure: 0.96, focus: cam.position.distanceTo(V3(0, 0, 0.30)) }); blit();
      const pS = screen(V3(0, 0, 0.34), cam);
      label('PINCHED WALL', 280, 900, pS[0], pS[1], eob(seg(lt, tPinched - 0.05, tPinched + 0.18)));
      fpill('CUTS OFF BLOOD FLOW', 540, 200, eob(seg(lt, tBlood - 0.06, tBlood + 0.18)) * (1 - eio(seg(lt, tPale - 0.28, tPale - 0.08))), '#FF8A8A', 'rgba(24,8,10,0.9)', 48);
      fpill('TURNS PALE', 540, 200, eob(seg(lt, tPale - 0.05, tPale + 0.16)), '#FFE7DC', 'rgba(24,8,10,0.9)', 54);
      fpill('TISSUE DIES', 540, 1295, eob(seg(lt, tDies - 0.06, tDies + 0.16)), '#FF5A5A', 'rgba(24,6,8,0.94)', 52);
      const v = 0.05 + 0.05 * Math.sin(lt * 9) * pale; ctx.save(); ctx.globalAlpha = clamp(v, 0, 1); ctx.fillStyle = '#FFDFD6'; ctx.fillRect(0, 0, W, H); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st + tSqueeze, 'tock', { gain: 0.35 }); cue(st + tBlood, 'heartbeat', { gain: 0.55 }); cue(st + tPale, 'tock', { gain: 0.3 }); cue(st + tDies, 'alarm', { dur: 1.0, gain: 0.28 }); }

  // 7 — PRESSURE NECROSIS: hole + fistula tunnel between the loops
  { const st = cut(6), tPres = Wd('pressure', 6) - st, tHole = Wd('hole', 6) - st, tTun = Wd('tunnel', 6) - st, tLoops = Wd('loops', 6) - st;
    add({ id: 'S07', at: st, note: 'gut macro: the pinched wall darkens, a black hole with a burning rim opens on "hole", then a glowing red FISTULA TUNNEL connects the two loops on "tunnel"; pills PRESSURE NECROSIS, BURNS A HOLE, FISTULA = TUNNEL', draw(lt, d, t, blit) {
      const dark = eio(seg(lt, 0.04, tHole + 0.15));
      const hole = eio(seg(lt, tHole - 0.22, tHole + 0.32));
      const tunnel = eio(seg(lt, tTun - 0.22, tTun + 0.35));
      Object.assign(GUT.st, { sep: 0.312, patch: 1, pale: 0.65 - 0.35 * dark, dark, hole, tunnel, perfuse: 0, glow: 0.9 + 0.2 * Math.sin(lt * 6) });
      GUT.apply(lt);
      cam.position.copy(lerpV(V3(0.18, 0.08, 1.96), V3(-0.16, -0.02, 1.60), eio(lt / d))); cam.lookAt(0, 0, 0.14);
      E.render(GUT.scene, cam, { ...MLOOK, exposure: 0.96, focus: cam.position.distanceTo(V3(0, 0, 0.34)) }); blit();
      const pS = screen(V3(0, 0, 0.35), cam);
      fpill('PRESSURE NECROSIS', 540, 200, eob(seg(lt, tPres - 0.05, tPres + 0.18)) * (1 - eio(seg(lt, tHole - 0.28, tHole - 0.08))), '#FF8A8A', 'rgba(24,8,10,0.9)', 50);
      fpill('BURNS A HOLE', 540, 200, eob(seg(lt, tHole - 0.06, tHole + 0.16)), '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      label('HOLE', 260, 780, pS[0], pS[1], eob(seg(lt, 0.12, 0.36)) * (1 - eio(seg(lt, tTun - 0.22, tTun - 0.04))));
      fpill('FISTULA = TUNNEL', 540, 1295, eob(seg(lt, tTun - 0.07, tTun + 0.16)), '#7DE8FF', 'rgba(8,14,20,0.92)', 50);
      label('TUNNEL', 820, 820, pS[0], pS[1] + 28, eob(seg(lt, tTun - 0.02, tTun + 0.20)) * (tLoops > 0 ? 1 : 1));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sizzle', { dur: 1.3, gain: 0.28 }); cue(st + tHole, 'pop', { gain: 0.35 }); cue(st + tTun, 'sparkle', { dur: 0.8, gain: 0.3 }); }

  // 8 — 2024: 189 CHILDREN (Alansari 2024, Sci Rep)
  { const st = cut(7), t189 = Wd('189', 7) - st, tMag = Wd('magnets', 7) - st;
    add({ id: 'S08', at: st, note: 'x-ray torso behind a case card: 2024 · doctors compared · 189 CHILDREN who swallowed magnets (88 = 46.6% multiple); Sci Rep 2024 PMID 38403623', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setPairGlow(0.55 + 0.25 * k, 0.2); BODY.setPinch(0.30 + 0.30 * k, lt, 1); BODY.setGut(0.15);
      cam.position.copy(lerpV(V3(-0.48, 0.50, 2.02), V3(-0.24, 0.38, 1.64), eio(lt / d))); cam.lookAt(0.0, 0.085, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.08, 0.08)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32));
      if (card(a, 80, 235, 920, 650, 'rgba(14,9,10,0.975)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 28px Inter'; ctx.fillText('2024  ·  DOCTORS COMPARED  ·  5 COUNTRIES', 540, 304);
        const n = Math.round(189 * eio(seg(lt, t189 - 0.1, t189 + 0.28)));
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 196px Inter'; ctx.fillText(String(n), 540, 490);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 60px Inter'; ctx.fillText('CHILDREN', 540, 602);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 30px Inter'; ctx.fillText('SWALLOWED MAGNETS', 540, 668);
        const a2 = eob(seg(lt, tMag - 0.05, tMag + 0.18));
        ctx.save(); ctx.globalAlpha = Math.min(1, a2);
        ctx.fillStyle = '#FF8A8A'; ctx.font = '900 40px Inter'; ctx.fillText('88  (46.6%)  SWALLOWED MORE THAN ONE', 540, 746);
        ctx.restore();
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('SCI REP 2024  ·  PMID 38403623', 540, 828);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + t189, 'pop', { gain: 0.45 }); }

  // 9 — SINGLE vs MULTIPLE: 0 severe outcomes vs 44% perforation (Alansari 2024)
  { const st = cut(8), tSingle = Wd('single', 8) - st, tNo = Wd('no', 8) - st, tMult = Wd('multiple', 8) - st, tPerf = Wd('perforation', 8) - st, t44 = Wd('44', 8) - st;
    add({ id: 'S09', at: st, note: 'x-ray torso: the gold single magnet in the stomach vs the cyan pair in the gut; pills SINGLE MAGNETS then MULTIPLE MAGNETS; tiles: SINGLE = 0 SEVERE OUTCOMES (189 children), MULTIPLE = 44.3% PERFORATION (also necrosis 19.3%); Sci Rep 2024 PMID 38403623', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.04, 0.7));
      BODY.setSingle(0.55 + 0.45 * (1 - eio(seg(lt, tMult - 0.2, tMult + 0.15)))); BODY.setPairGlow(0.55 + 0.45 * eio(seg(lt, tMult - 0.1, tMult + 0.3)), 0.3 + 0.5 * eio(seg(lt, tPerf - 0.1, tPerf + 0.3)));
      BODY.setPinch(0.35 + 0.5 * eio(seg(lt, tPerf - 0.1, tPerf + 0.3)), lt, 1); BODY.setGut(0.18 + 0.22 * k);
      cam.position.copy(lerpV(V3(0.42, 0.48, 2.00), V3(0.24, 0.36, 1.64), eio(lt / d))); cam.lookAt(0.0, 0.085, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.08, 0.08)) }); blit();
      fpill('SINGLE MAGNETS', 540, 200, eob(seg(lt, tSingle - 0.06, tSingle + 0.16)) * (1 - eio(seg(lt, tMult - 0.2, tMult - 0.04))), '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      fpill('MULTIPLE MAGNETS', 540, 200, eob(seg(lt, tMult - 0.05, tMult + 0.16)), '#FF8A8A', 'rgba(24,8,10,0.9)', 54);
      const aL = eob(seg(lt, tNo - 0.1, tNo + 0.12));
      if (card(aL, 55, 290, 462, 400, 'rgba(12,10,14,0.965)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('SINGLE MAGNET', 286, 345);
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 150px Inter'; ctx.fillText('0', 286, 474);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('SEVERE OUTCOMES', 286, 556);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 21px Inter'; ctx.fillText('IN 189 CHILDREN', 286, 608);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 20px Inter'; ctx.fillText('SCI REP 2024 · PMID 38403623', 286, 650);
        ctx.restore();
      }
      const aR = eob(seg(lt, tPerf - 0.12, tPerf + 0.10));
      if (card(aR, 563, 290, 462, 400, 'rgba(12,10,14,0.965)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('MULTIPLE MAGNETS', 794, 345);
        const v = 44.3 * eio(seg(lt, t44 - 0.08, t44 + 0.34));
        ctx.fillStyle = '#FF8A8A'; ctx.font = '900 118px Inter'; ctx.fillText(v.toFixed(1) + '%', 794, 474);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 36px Inter'; ctx.fillText('PERFORATION', 794, 556);
        ctx.fillStyle = '#FFB52E'; ctx.font = '800 24px Inter'; ctx.fillText('ALSO: NECROSIS 19.3%', 794, 608);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 20px Inter'; ctx.fillText('IN 88 CHILDREN WITH MULTIPLE', 794, 650);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + tMult, 'pop', { gain: 0.35 }); cue(st + tPerf, 'pop', { gain: 0.35 }); cue(st + t44, 'alarm', { dur: 0.8, gain: 0.26 }); }

  // 10 — 2025 REVIEW: 130 children with fistulas, 95.5% surgery, one death (Kelaidi 2025)
  { const st = cut(9), t2025 = Wd('2025', 9) - st, t130 = Wd('130', 9) - st, tFist = Wd('fistulas', 9) - st, tSurg = Wd('surgery', 9) - st, tDied = Wd('died', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray torso: cyan pair clamped in the gut; tiles 2025 REVIEW 130 CHILDREN WITH FISTULAS and 95.5% NEEDED SURGERY + INCLUDING 1 DEATH; J Clin Med 2025 PMID 40943994', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.75));
      BODY.setPairGlow(0.75, 0.65); BODY.setPinch(0.55 + 0.25 * k, lt, 1); BODY.setGut(0.32);
      cam.position.copy(lerpV(V3(-0.48, 0.52, 2.08), V3(-0.26, 0.40, 1.70), eio(lt / d))); cam.lookAt(0.0, 0.085, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.08, 0.08)) }); blit();
      fpill('2025 REVIEW  ·  130 CHILDREN', 540, 200, eob(seg(lt, t2025 - 0.06, t2025 + 0.16)), '#7DE8FF', 'rgba(8,14,20,0.9)', 48);
      const aL = eob(seg(lt, t130 - 0.12, t130 + 0.10));
      if (card(aL, 55, 290, 462, 400, 'rgba(12,10,14,0.965)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('2025 REVIEW', 286, 345);
        const n = Math.round(130 * eio(seg(lt, t130 - 0.04, t130 + 0.34)));
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 150px Inter'; ctx.fillText(String(n), 286, 474);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('CHILDREN', 286, 556);
        ctx.fillStyle = '#7DE8FF'; ctx.font = '800 27px Inter'; ctx.fillText('WITH FISTULAS', 286, 608);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 20px Inter'; ctx.fillText('J CLIN MED 2025 · PMID 40943994', 286, 650);
        ctx.restore();
      }
      const aR = eob(seg(lt, tSurg - 0.14, tSurg + 0.08));
      if (card(aR, 563, 290, 462, 400, 'rgba(12,10,14,0.965)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('OUTCOMES', 794, 345);
        const v = 95.5 * eio(seg(lt, tSurg - 0.05, tSurg + 0.32));
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 118px Inter'; ctx.fillText(v.toFixed(1) + '%', 794, 474);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 36px Inter'; ctx.fillText('NEEDED SURGERY', 794, 556);
        const aD = eob(seg(lt, tDied - 0.06, tDied + 0.16));
        ctx.save(); ctx.globalAlpha = Math.min(1, aD);
        ctx.fillStyle = '#FF5A5A'; ctx.font = '900 30px Inter'; ctx.fillText('INCLUDING 1 DEATH', 794, 608);
        ctx.restore();
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 20px Inter'; ctx.fillText('130 CHILDREN · 69 STUDIES', 794, 650);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + t130, 'pop', { gain: 0.4 }); cue(st + tSurg, 'pop', { gain: 0.4 }); cue(st + tDied, 'alarm', { dur: 1.0, gain: 0.3 }); }

  // 11 — X-RAY GAP: two magnets, a visible gap, and whether they move on repeat films
  { const st = cut(10), tXray = Wd('x-rays', 10) - st, tGap = Wd('gap', 10) - st, tMag = Wd('magnets', 10) - st, tMove = Wd('move', 10) - st;
    add({ id: 'S11', at: st, note: 'x-ray torso close-up: the two cyan magnets in different gut loops with a clear gap between them and an on-screen GAP bracket; on "move" pulsing arrow chevrons show serial films checking progression; pills X-RAYS, DO THEY MOVE?, labels BETWEEN MAGNETS + GAP; BMC Pediatr 2025 PMID 41239316', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.04, 0.6));
      BODY.setPairGlow(0.65 + 0.25 * k, 0.2); BODY.setPinch(0.22, lt, 1); BODY.setGut(0.14);
      cam.position.copy(lerpV(V3(0.36, 0.32, 1.56), V3(0.18, 0.24, 1.24), eio(lt / d))); cam.lookAt(0.01, 0.055, 0.05);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.05, 0.09)) }); blit();
      const aS = screen(BODY.magA.position, cam), bS = screen(BODY.magB.position, cam);
      fieldArc(aS[0], aS[1], bS[0], bS[1], 0.55 + 0.25 * Math.sin(lt * 8), lt, 0.7, 2);
      fpill('X-RAYS', 540, 200, eob(seg(lt, tXray - 0.06, tXray + 0.18)), '#7DE8FF', 'rgba(8,14,20,0.9)', 54);
      label('BETWEEN MAGNETS', 540, 320, (aS[0] + bS[0]) / 2, (aS[1] + bS[1]) / 2, eob(seg(lt, tMag - 0.04, tMag + 0.16)));
      const bp = bracket(aS[0], aS[1], bS[0], bS[1], eob(seg(lt, tGap - 0.1, tGap + 0.18)), 'GAP', lt);
      if (bp) fpill('GAP', bp[0], bp[1], eob(seg(lt, tGap - 0.05, tGap + 0.16)), '#FFD43B', 'rgba(14,10,8,0.92)', 46);
      // pulsing chevrons: do they move on repeat films?
      const mv = eob(seg(lt, tMove - 0.08, tMove + 0.16));
      if (mv > 0.02) {
        ctx.save(); ctx.globalAlpha = mv; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let s = 0; s < 2; s++) {
          const ph = ((lt * 1.4 + s * 0.5) % 1), px = bS[0] + 128 + ph * 34, py = bS[1] + 6;
          ctx.globalAlpha = mv * (0.35 + 0.65 * Math.sin(ph * Math.PI));
          ctx.beginPath(); ctx.moveTo(px - 16, py - 20); ctx.lineTo(px + 4, py); ctx.lineTo(px - 16, py + 20); ctx.stroke();
        }
        ctx.restore();
      }
      fpill('DO THEY MOVE?', 540, 1285, mv, '#FFD43B', 'rgba(14,10,8,0.9)', 50);
      fpill('BMC PEDIATR 2025  ·  PMID 41239316', 540, 1180, eob(seg(lt, tXray + 0.05, tXray + 0.3)), '#9FB4C0', 'rgba(10,12,16,0.86)', 26);
    } });
    cue(st, 'whoosh'); cue(st + tGap, 'tock', { gain: 0.4 }); cue(st + tMove, 'pop', { gain: 0.35 }); }

  // 12 — NO MOVE / SYMPTOMS -> SURGERY: x-ray + surgery-rate bars (Alansari 2024; Chen 2025)
  { const st = cut(11), tMove = Wd('move', 11) - st, tSym = Wd('symptoms', 11) - st, tSurg = Wd('surgery', 11) - st;
    add({ id: 'S12', at: st, note: 'x-ray torso: clamped red-glowing magnets; pills IF THEY DON\'T MOVE, OR SYMPTOMS START, OFTEN SURGERY; card SURGERY RATE 59.1% multiple vs 1.0% single (Sci Rep 2024 PMID 38403623) and 89 OF 130 needed open surgery (Chen 2025 PMID 39761080)', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.03, 0.7));
      BODY.setPairGlow(0.85, 0.9); BODY.setPinch(0.75 + 0.25 * k, lt, 1); BODY.setGut(0.45 + 0.25 * k);
      cam.position.copy(lerpV(V3(0.32, 0.38, 1.74), V3(0.14, 0.28, 1.40), eio(lt / d))); cam.lookAt(0.01, 0.065, 0.03);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.06, 0.09)) }); blit();
      fpill("IF THEY DON'T MOVE", 540, 200, eob(seg(lt, tMove - 0.10, tMove + 0.16)) * (1 - eio(seg(lt, tSym - 0.22, tSym - 0.04))), '#FFD43B', 'rgba(14,10,8,0.9)', 50);
      fpill('OR SYMPTOMS START', 540, 200, eob(seg(lt, tSym - 0.05, tSym + 0.18)), '#FF8A8A', 'rgba(24,8,10,0.9)', 52);
      const aC = eob(seg(lt, 0.10, 0.34));
      if (card(aC, 80, 300, 920, 400, 'rgba(14,9,10,0.965)')) {
        ctx.textAlign = 'left'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 27px Inter'; ctx.fillText('SURGERY RATE  ·  SCI REP 2024', 130, 356);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Inter'; ctx.fillText('MULTIPLE', 130, 428);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Inter'; ctx.fillText('SINGLE', 130, 510);
        const k1 = eio(seg(lt, 0.2, 0.75)), k2 = eio(seg(lt, 0.55, 0.95));
        const x0 = 370, maxW = 430;
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(x0, 404, maxW, 36, 18); ctx.fill();
        ctx.fillStyle = '#FF5A5A'; ctx.beginPath(); ctx.roundRect(x0, 404, Math.max(12, maxW * 0.591 * k1), 36, 18); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(x0, 486, maxW, 36, 18); ctx.fill();
        ctx.fillStyle = '#7DE8FF'; ctx.beginPath(); ctx.roundRect(x0, 486, Math.max(10, maxW * 0.010 * k2 + 10), 36, 18); ctx.fill();
        ctx.fillStyle = '#FF8A8A'; ctx.font = '900 36px Inter'; ctx.fillText((59.1 * k1).toFixed(1) + '%', 820, 432);
        ctx.fillStyle = '#7DE8FF'; ctx.font = '900 36px Inter'; ctx.fillText((1.0 * k2).toFixed(1) + '%', 820, 514);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('ALSO 89 OF 130 NEEDED OPEN SURGERY  ·  CHEN 2025', 130, 610);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 21px Inter'; ctx.fillText('PMID 38403623  ·  PMID 39761080', 130, 664);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + tSym, 'alarm', { dur: 0.8, gain: 0.25 }); cue(st + tSurg, 'tock', { gain: 0.4 }); }

  // 13 — END CARD: A SINGLE MAGNET? / TWO HIDING IN YOUR CHILD'S TOY?
  { const st = cut(12), tSingle = Wd('single', 12) - st, tHide = Wd('hiding', 12) - st;
    add({ id: 'S13', at: st, note: 'end card: hero behind the island looking into the lens, MAGNET TILES box + tile stack + two loose ball magnets in the foreground; pills A SINGLE MAGNET? then TWO HIDING IN YOUR CHILD\'S TOY?', draw(lt, d, t, blit) {
      resetLive();
      tileStack.position.set(-0.055, 1.03, 0.36);
      tileBox.position.set(0.185, 1.03 + 0.062, 0.42); tileBox.rotation.y = -0.24;
      ballA.position.set(0.085, 1.068, 0.545); ballB.position.set(0.148, 1.068, 0.545);
      ballA.rotation.y = lt * 0.3; ballB.rotation.y = -lt * 0.3;
      hero.pose({ head: [0, 0, 0], lid: 0.08, look: [0, 0], shL: [4, 0, 9], shR: [4, 0, -9], spine: [-1, 0, 0] });
      cam.position.copy(lerpV(V3(0.18, 1.64, 2.62), V3(0.06, 1.58, 2.32), eio(lt / d))); cam.lookAt(-0.02, 1.32, -0.06);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.0032, bloom: 0.20 }); blit();
      const a = eob(seg(lt, tSingle - 0.06, tSingle + 0.16));
      fpill('A SINGLE MAGNET?', 540, 130, a, '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      const w = eob(seg(lt, tHide - 0.08, tHide + 0.16));
      fpill("TWO HIDING IN YOUR CHILD'S TOY?", 540, 238, w, '#FF8A8A', 'rgba(24,8,10,0.92)', 41);
      warning(880, 640, 0.42 * w);
    } });
    cue(st, 'whoosh'); cue(st + tSingle, 'pop', { gain: 0.35 }); cue(st + tHide, 'alarm', { dur: 0.8, gain: 0.28 }); }

  return { shots: S, cues: CUES };
}
