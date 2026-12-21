// WHAT HAPPENS IF YOU SWALLOW A BUTTON BATTERY? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Litovitz 2010 Pediatrics (PMID 20498173); Jatana 2013 Int J Pediatr Otorhinolaryngol (PMID 23896385);
// Volker 2017 Int J Pediatr Otorhinolaryngol (PMID 28802391); Krom 2018 Eur J Pediatr (PMID 29717359);
// Lerner 2020 J Pediatr Gastroenterol Nutr (PMID 32022776); Philteos 2022 JAMA Otolaryngol Head Neck Surg (PMID 35616924);
// Xu 2024 BMC Pediatr (PMID 38851720); Duan 2021 Eur J Pediatr (PMID 33048238).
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
const rr = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
function darkScene(bg = '#07080F') {
  const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.fog = new THREE.Fog(bg, 4.0, 10.0);
  s.add(new THREE.HemisphereLight('#FFE9C8', '#05060C', 0.34));
  const key = new THREE.DirectionalLight('#FFF2DC', 0.9); key.position.set(1.6, 2.2, 2.6); s.add(key);
  const rim = new THREE.DirectionalLight('#FFB347', 0.55); rim.position.set(-2.2, 0.6, -2.0); s.add(rim);
  return s;
}

// ───────────────────────────── COIN CELLS (button batteries) ─────────────────────────────
function cellTex(txt, sub) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(190, 170, 20, 256, 256, 330);
  gr.addColorStop(0, '#F4F7FA'); gr.addColorStop(0.55, '#CDD4DD'); gr.addColorStop(0.86, '#A3ACB8'); gr.addColorStop(1, '#7E8896');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(52,64,80,0.55)'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 210, 0, 7); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#161D26'; g.font = '900 104px Inter'; g.fillText(txt, 256, 250);
  g.fillStyle = '#33404F'; g.font = '800 46px Inter'; g.fillText(sub || '3V  LITHIUM', 256, 332);
  g.fillStyle = '#B3202B'; g.font = '900 110px Inter'; g.fillText('+', 256, 118);
  g.fillStyle = '#5A6472'; g.font = '800 32px Inter'; g.fillText('DO NOT SWALLOW', 256, 408);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const CELL_TEX = {};
function makeCell(radius = 0.042, txt = 'CR2032') {
  const sideM = new THREE.MeshStandardMaterial({ color: '#C7CDD6', metalness: 0.9, roughness: 0.24, emissive: '#2A313B', emissiveIntensity: 0.22 });
  const topM = new THREE.MeshStandardMaterial({ map: CELL_TEX[txt] || (CELL_TEX[txt] = cellTex(txt)), metalness: 0.55, roughness: 0.3, emissive: '#202830', emissiveIntensity: 0.15 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, radius * 0.38, 48), [sideM, topM, sideM]); body.castShadow = body.receiveShadow = true; g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.70, radius * 0.70, radius * 0.09, 40), [sideM, topM, sideM]); cap.position.y = radius * 0.225; cap.castShadow = true; g.add(cap);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, radius * 0.035, 8, 44), new THREE.MeshStandardMaterial({ color: '#8F98A5', metalness: 0.8, roughness: 0.35 })); rim.rotation.x = Math.PI / 2; rim.position.y = radius * 0.195; g.add(rim);
  return g;
}

// ───────────────────────────── THE X-RAY BODY (glass torso + organs + esophagus + aorta + lodged battery) ─────────────────────────────
function buildBody() {
  const scene = darkScene('#05060D');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const headGlass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.18, emissive: '#0E4052', emissiveIntensity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.05 });
  const heartM = new THREE.MeshPhysicalMaterial({ color: '#E8485E', roughness: 0.32, clearcoat: 0.7, emissive: '#8A0F20', emissiveIntensity: 0.30 });
  const brainM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.5, emissive: '#A13A50', emissiveIntensity: 0.10 });
  const lungM = new THREE.MeshPhysicalMaterial({ color: '#F2A3AE', roughness: 0.6, transparent: true, opacity: 0.16, emissive: '#7A3040', emissiveIntensity: 0.10, depthWrite: false });
  const stomachM = new THREE.MeshPhysicalMaterial({ color: '#E89AAC', roughness: 0.5, clearcoat: 0.4, emissive: '#8A3A50', emissiveIntensity: 0.10 });
  const ESO0 = new THREE.Color('#F2A0A8'), ESOX = new THREE.Color('#FF3048');
  const esoM = new THREE.MeshPhysicalMaterial({ color: '#F2A0A8', roughness: 0.4, clearcoat: 0.6, emissive: '#7A2038', emissiveIntensity: 0.15, transparent: true, opacity: 0.95 });
  const TRACH0 = new THREE.Color('#BFE6F2'), TRACHX = new THREE.Color('#3FE0FF');
  const trachM = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.5, emissive: '#1E5E74', emissiveIntensity: 0.08, transparent: true, opacity: 0.55 });
  const AORTA0 = new THREE.Color('#FF6B6B'), AORTAX = new THREE.Color('#FF1226');
  const aortaM = new THREE.MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.35, emissive: '#B32020', emissiveIntensity: 0.20, transparent: true, opacity: 0.92 });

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
  const gyriM = new THREE.MeshStandardMaterial({ color: '#7E3348', roughness: 0.75, emissive: '#2A0A14', emissiveIntensity: 0.08 });
  for (let i = 0; i < 7; i++) {
    const lat = -0.6 + i * 0.2, pts = [];
    for (let j = 0; j <= 6; j++) { const lon = -1.0 + j * 0.33, cl = Math.cos(lat + 0.1 * Math.sin(j * 2 + i)), cx = Math.sin(lon) * cl, cy = Math.sin(lat + 0.1 * Math.sin(j * 2 + i)), cz = Math.cos(lon) * cl; pts.push(V3(cx * 0.128, 0.015 + cy * 0.138, cz * 0.115)); }
    brainG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false), 24, 0.005, 6, false), gyriM));
  }

  // lungs (soft pink glass)
  for (const s of [-1, 1]) { const lung = new THREE.Mesh(new THREE.SphereGeometry(0.10, 24, 18), lungM); lung.scale.set(0.9, 1.6, 0.55); lung.position.set(s * 0.11, 0.36, 0.02); group.add(lung); }

  // heart
  const heartG = new THREE.Group(); heartG.position.set(0.06, 0.30, 0.04); heartG.rotation.z = -0.25; group.add(heartG);
  const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 24, 18), heartM); h1.scale.set(0.9, 1.1, 0.8); heartG.add(h1);
  const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), heartM); h2.position.set(0.04, 0.035, 0.01); heartG.add(h2);
  const h3 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), heartM); h3.position.set(-0.035, 0.02, 0); heartG.add(h3);

  // stomach + gut
  const stomachG = new THREE.Group(); stomachG.position.set(0.08, 0.06, 0.03); group.add(stomachG);
  const st1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 22, 16), stomachM); st1.scale.set(0.95, 1.25, 0.75); st1.rotation.z = -0.25; stomachG.add(st1);

  // esophagus (from throat to stomach)
  const esoT = tube([V3(0.010, 0.70, 0.035), V3(0.016, 0.60, 0.050), V3(0.018, 0.52, 0.060), V3(0.024, 0.42, 0.060), V3(0.030, 0.30, 0.050), V3(0.040, 0.20, 0.040)], 0.030, esoM); group.add(esoT);
  // trachea / airway (in front, pale blue)
  const trachT = tube([V3(-0.012, 0.70, 0.080), V3(-0.014, 0.58, 0.088), V3(-0.016, 0.48, 0.090), V3(-0.018, 0.39, 0.086)], 0.023, trachM); group.add(trachT);

  // aorta: ascending -> arch over the esophagus/battery -> descending
  const aorta = tube([V3(0.045, 0.36, 0.040), V3(0.040, 0.47, 0.035), V3(0.005, 0.565, 0.030), V3(-0.040, 0.525, 0.022), V3(-0.050, 0.40, 0.018), V3(-0.040, 0.22, 0.015), V3(-0.035, 0.02, 0.010), V3(-0.030, -0.30, 0.0)], 0.019, aortaM); group.add(aorta);
  group.add(tube([V3(0.010, 0.555, 0.030), V3(0.020, 0.70, 0.020), V3(0.015, 0.84, 0.010)], 0.010, aortaM));

  // burn halo around the battery (glowing red rings)
  const burnA = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0055, 10, 44), new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, depthWrite: false }));
  burnA.position.set(0.018, 0.555, 0.080); group.add(burnA);
  const burnB = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.004, 10, 44), new THREE.MeshBasicMaterial({ color: '#FF8A4A', transparent: true, opacity: 0, depthWrite: false }));
  burnB.position.set(0.018, 0.555, 0.079); group.add(burnB);

  // THE BATTERY lodged in the upper esophagus, face toward camera
  const batG = new THREE.Group(); batG.position.set(0.018, 0.555, 0.084); group.add(batG);
  const bBodyM = new THREE.MeshStandardMaterial({ color: '#DDE3EA', roughness: 0.2, metalness: 0.9, emissive: '#5A6676', emissiveIntensity: 0.4 });
  const bTopM = new THREE.MeshStandardMaterial({ color: '#EEF2F6', roughness: 0.25, metalness: 0.75, emissive: '#6A7686', emissiveIntensity: 0.45 });
  const bRimM = new THREE.MeshStandardMaterial({ color: '#FFD43B', roughness: 0.3, metalness: 0.4, emissive: '#B37A00', emissiveIntensity: 0.6 });
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 40), bBodyM); b1.rotation.x = Math.PI / 2; batG.add(b1);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.019, 40), bTopM); b2.rotation.x = Math.PI / 2; batG.add(b2);
  const bRim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0035, 10, 44), bRimM); bRim.position.z = 0.010; batG.add(bRim);
  const bCrossM = new THREE.MeshBasicMaterial({ color: '#1E2630' });
  const bC1 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.005, 0.004), bCrossM); bC1.position.set(0, 0.001, 0.011); batG.add(bC1);
  const bC2 = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.018, 0.004), bCrossM); bC2.position.set(0, 0.001, 0.011); batG.add(bC2);

  // cyan lye particles around the contact side
  const lyeM = new THREE.MeshBasicMaterial({ color: '#4FD1E8', transparent: true, opacity: 0.95 });
  const lyeG = new THREE.Group(); group.add(lyeG);
  const NLYE = 28;
  for (let i = 0; i < NLYE; i++) lyeG.add(new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), lyeM));

  // red bleed particles from the aortoesophageal interface
  const leakM = new THREE.MeshBasicMaterial({ color: '#FF2D2D', transparent: true, opacity: 0.95 });
  const leakG = new THREE.Group(); group.add(leakG);
  const NLEAK = 22;
  for (let i = 0; i < NLEAK; i++) leakG.add(new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), leakM));

  const glowLight = new THREE.PointLight('#FF6A4D', 0, 2.2, 2.0); glowLight.position.set(0.02, 0.54, 0.24); scene.add(glowLight);

  const api = {
    scene, group, brainG, heartG, stomachG, heartM,
    setBrain(k, col = '#FF4D4D') {
      k = clamp(k, 0, 1);
      brainM.color.set('#E89AAC').lerp(new THREE.Color(col), 0.6 * k); brainM.emissive.set('#A13A50').lerp(new THREE.Color(col), 0.7 * k); brainM.emissiveIntensity = 0.10 + 0.35 * k;
    },
    setBatteryGlow(k) {
      k = clamp(k, 0, 1);
      bBodyM.emissiveIntensity = 0.25 + 0.55 * k; bTopM.emissiveIntensity = 0.30 + 0.60 * k; bRimM.emissiveIntensity = 0.40 + 0.90 * k;
      glowLight.intensity = 0.7 * k;
    },
    setBurn(k, lt = 0) {
      k = clamp(k, 0, 1); burnA.visible = burnB.visible = k > 0.02;
      burnA.scale.setScalar(0.8 + 0.50 * k); burnB.scale.setScalar(0.95 + 0.80 * k);
      burnA.material.opacity = (0.40 + 0.20 * Math.sin(lt * 8)) * k; burnB.material.opacity = 0.16 * k;
    },
    setEsophagus(k) { k = clamp(k, 0, 1); esoM.color.copy(ESO0).lerp(ESOX, k); esoM.emissiveIntensity = 0.15 + 1.1 * k; },
    setAirway(k) { k = clamp(k, 0, 1); trachM.color.copy(TRACH0).lerp(TRACHX, k); trachM.emissiveIntensity = 0.08 + 0.9 * k; trachM.opacity = 0.5 + 0.45 * k; },
    setAorta(k, lt = 0) {
      k = clamp(k, 0, 1); aortaM.color.copy(AORTA0).lerp(AORTAX, k);
      aortaM.emissiveIntensity = 0.20 + 1.2 * k * (0.72 + 0.28 * Math.sin(lt * 11));
    },
    setLye(k, lt) {
      k = clamp(k, 0, 1); lyeG.visible = k > 0.02; lyeM.opacity = 0.85 * k;
      lyeG.children.forEach((m, i) => {
        const p = ((i / NLYE) + lt * 0.35) % 1;
        const x = 0.050 + 0.036 * p + 0.008 * Math.sin(lt * 5 + i);
        const y = 0.555 + (rr(i, 1) - 0.5) * 0.090 + (rr(i, 2) - 0.5) * 0.065 * p;
        const z = 0.084 + (rr(i, 3) - 0.5) * 0.040 + 0.012 * Math.sin(lt * 6 + i * 1.7);
        m.position.set(x, y, z);
        m.scale.setScalar((1 - p * 0.62) * (0.7 + 0.3 * Math.sin(lt * 9 + i)));
      });
    },
    setBleed(k, lt) {
      k = clamp(k, 0, 1); leakG.visible = k > 0.02; leakM.opacity = 0.92 * k;
      leakG.children.forEach((m, i) => {
        const p = ((i / NLEAK) + lt * 0.75) % 1;
        const dx = (-0.075 + 0.13 * rr(i, 1)) * p - 0.015 * p;
        const dy = (-0.02 - 0.19 * rr(i, 2)) * p;
        const dz = 0.012 + 0.07 * rr(i, 3) * p;
        m.position.set(0.0 + dx, 0.545 + dy, 0.070 + dz);
        m.scale.setScalar((1 - p * 0.7) * (0.75 + 0.25 * Math.sin(lt * 10 + i)));
      });
    },
    reset() {
      group.rotation.set(0, 0, 0); group.position.set(0, 0, 0);
      heartG.scale.setScalar(1); brainG.scale.setScalar(1);
      api.setBrain(0); api.setBatteryGlow(0); api.setBurn(0, 0); api.setEsophagus(0); api.setAirway(0); api.setAorta(0, 0); api.setLye(0, 0); api.setBleed(0, 0);
    },
  };
  api.reset();
  return api;
}

// ───────────────────────────── INSIDE THE ESOPHAGUS (macro: wet tissue, lodged cell, cyan lye at the negative side) ─────────────────────────────
function buildEsophagusMacro() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#240509'); scene.fog = new THREE.FogExp2('#240509', 0.14);
  scene.add(new THREE.HemisphereLight('#FFB6B0', '#2A0308', 0.55));
  const key = new THREE.DirectionalLight('#FFE2D0', 1.35); key.position.set(1.4, 1.9, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight('#4FD1E8', 0.85); rim.position.set(-2.2, -0.8, 1.4); scene.add(rim);

  // the wavy inner wall of the esophagus, tube axis along z
  const geo = new THREE.CylinderGeometry(0.52, 0.52, 5.2, 80, 200, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x);
    const n = 1 + 0.070 * Math.sin(y * 6.2 + a * 3) + 0.032 * Math.sin(y * 16 + a * 7 + 1.3);
    pos.setXYZ(i, x * n, y, z * n);
  }
  geo.computeVertexNormals();
  const wallM = new THREE.MeshPhysicalMaterial({ color: '#BE425C', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.22, side: THREE.BackSide, emissive: '#5E162C', emissiveIntensity: 0.32 });
  const wall = new THREE.Mesh(geo, wallM); wall.rotation.x = Math.PI / 2; scene.add(wall);

  // wet folds: soft dark creases on the wall via rings
  const foldM = new THREE.MeshStandardMaterial({ color: '#8E2540', roughness: 0.5, emissive: '#3A0A18', emissiveIntensity: 0.3, transparent: true, opacity: 0.32, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.485 + 0.012 * Math.sin(i * 1.9), 0.012, 8, 56), foldM);
    ring.position.z = 0.75 - i * 0.25; ring.scale.set(1 + 0.03 * Math.sin(i * 2.1), 1 - 0.025 * Math.cos(i * 1.4), 1); scene.add(ring);
  }

  // the cell, lodged against the lower-right wall, face toward the lens
  const cell = makeCell(0.12); cell.position.set(0.279, -0.279, 0.50); cell.rotation.set(Math.PI / 2, 0.14, -0.93); scene.add(cell);
  const contact = new THREE.Object3D(); contact.position.set(0.12, 0, 0); cell.add(contact);

  // burn patch + glowing rim (placed on the wall each frame from the contact edge)
  const burnCore = new THREE.Mesh(new THREE.CircleGeometry(0.052, 36), new THREE.MeshBasicMaterial({ color: '#1B0507', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })); scene.add(burnCore);
  const burnRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 10, 44), new THREE.MeshBasicMaterial({ color: '#FF5A3B', transparent: true, opacity: 0.8, depthWrite: false })); scene.add(burnRing);
  const burnRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.004, 10, 44), new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0.65, depthWrite: false })); scene.add(burnRing2);

  // cyan lye bubbles around the contact
  const lyeM = new THREE.MeshBasicMaterial({ color: '#4FD1E8', transparent: true, opacity: 0.95 });
  const lyeG = new THREE.Group(); scene.add(lyeG);
  const NLYE = 34;
  for (let i = 0; i < NLYE; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.010 + 0.006 * (i % 3), 12, 9), lyeM); lyeG.add(m); }
  const lyeLight = new THREE.PointLight('#4FD1E8', 0, 2.6, 2.0); scene.add(lyeLight);

  const cp = new THREE.Vector3(), wallP = new THREE.Vector3(), tmp = new THREE.Vector3();
  const api = {
    scene, cell, contact, cp: cp.clone(),
    update(lt, burnK, lyeK) {
      burnK = clamp(burnK, 0, 1); lyeK = clamp(lyeK, 0, 1);
      cell.position.y = -0.279 + 0.004 * Math.sin(lt * 2.1); cell.rotation.z = -0.93 + 0.012 * Math.sin(lt * 1.6);
      scene.updateMatrixWorld(true); contact.getWorldPosition(cp); api.cp.copy(cp);
      const len = Math.hypot(cp.x, cp.y) || 1, rx = cp.x / len, ry = cp.y / len, tx = -ry, ty = rx;
      // wall point just outside the contact edge, nudged toward the lens
      wallP.set(rx * 0.494, ry * 0.494, cp.z + 0.004);
      burnCore.position.copy(wallP); burnCore.lookAt(0, 0, 2.2);
      burnCore.material.opacity = 0.85 * (0.25 + 0.50 * burnK);
      const s = 0.60 + 0.50 * burnK;
      burnCore.scale.set(s, s, 1);
      burnRing.position.copy(wallP); burnRing.position.z += 0.004; burnRing.lookAt(0, 0, 2.2); burnRing.scale.setScalar(s);
      burnRing.material.opacity = (0.40 + 0.22 * Math.sin(lt * 7)) * (0.20 + 0.60 * burnK);
      burnRing2.position.copy(burnRing.position); burnRing2.quaternion.copy(burnRing.quaternion); burnRing2.scale.setScalar(s * 1.18);
      burnRing2.material.opacity = 0.30 * (0.20 + 0.60 * burnK);
      // particles
      lyeG.visible = lyeK > 0.02; lyeM.opacity = 0.80 * lyeK; lyeLight.intensity = 0.55 * lyeK;
      lyeG.children.forEach((m, i) => {
        const p = ((i / NLYE) + lt * 0.34) % 1;
        const spread = (rr(i, 1) - 0.5) * 0.20 * (0.35 + p) + (rr(i, 2) - 0.5) * 0.08 * p;
        const inward = 0.012 + 0.075 * p;
        tmp.set(cp.x - rx * inward + tx * spread, cp.y - ry * inward + ty * spread, cp.z + 0.010 + (rr(i, 3) - 0.5) * 0.085 + 0.02 * Math.sin(lt * 5 + i));
        m.position.copy(tmp);
        m.scale.setScalar((1 - p * 0.55) * (0.78 + 0.28 * Math.sin(lt * 9 + i)));
      });
      lyeLight.position.set(cp.x - rx * 0.10, cp.y - ry * 0.10, cp.z + 0.24);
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
function sparkArc(x1, y1, x2, y2, a, lt, seed = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a);
  ctx.strokeStyle = '#7DE8FF'; ctx.shadowColor = '#4FD1E8'; ctx.shadowBlur = 26; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const n = 8, nx = -(y2 - y1), ny = x2 - x1, len = Math.hypot(nx, ny) || 1;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  for (let i = 1; i < n; i++) {
    const u = i / n, off = Math.sin(u * Math.PI) * Math.sin(lt * 20 + seed * 2.7 + i * 2.1) * 20;
    ctx.lineTo(lerp(x1, x2, u) + nx / len * off, lerp(y1, y2, u) + ny / len * off);
  }
  ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.011, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.26, bloomThreshold: 0.72, vignette: 0.5 };
  const MLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.30, bloomThreshold: 0.68 };

  // ───────────────────────────── live world: kitchen, hero, island, remote, toy car, coin cells, honey ─────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#2E7D8C', pants: '#2B3550' });
  K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  const woodM = new THREE.MeshStandardMaterial({ color: '#8E6A4A', roughness: 0.52 }), cabM = new THREE.MeshStandardMaterial({ color: '#6B7F9E', roughness: 0.55 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.52), woodM); top.position.set(0.10, 1.00, 0.42); top.castShadow = top.receiveShadow = true; K.scene.add(top);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.42), cabM); base.position.set(0.10, 0.47, 0.42); base.castShadow = base.receiveShadow = true; K.scene.add(base);

  // TV remote with open battery bay
  const darkPl = new THREE.MeshStandardMaterial({ color: '#232A36', roughness: 0.5, clearcoat: 0.3 });
  const remoteG = new THREE.Group(); remoteG.position.set(-0.095, 1.049, 0.44); remoteG.rotation.y = 0.42; K.scene.add(remoteG);
  const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.034, 0.38), darkPl); rBody.castShadow = rBody.receiveShadow = true; remoteG.add(rBody);
  const btnM = new THREE.MeshStandardMaterial({ color: '#4C5868', roughness: 0.45 }), btnM2 = new THREE.MeshStandardMaterial({ color: '#7D8A9C', roughness: 0.4 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    if (r === 0 && c === 1) continue;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.007, 16), (r === 1 && c === 1) ? btnM2 : btnM); b.position.set((c - 1) * 0.039, 0.019, 0.115 - r * 0.048); remoteG.add(b);
  }
  const pwr = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 18), new THREE.MeshStandardMaterial({ color: '#E24A4A', roughness: 0.4, emissive: '#5A0C0C', emissiveIntensity: 0.4 })); pwr.position.set(0, 0.020, 0.152); remoteG.add(pwr);
  const bay = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.006, 0.095), new THREE.MeshStandardMaterial({ color: '#0B0F15', roughness: 0.6 })); bay.position.set(0, 0.019, -0.118); remoteG.add(bay);
  const bayCell = makeCell(0.028); bayCell.position.set(0, 0.0275, -0.118); remoteG.add(bayCell);

  // toy car with its little battery bay open
  const toyG = new THREE.Group(); toyG.position.set(0.255, 1.03, 0.44); toyG.rotation.y = -0.35; K.scene.add(toyG);
  const toyBodyM = new THREE.MeshStandardMaterial({ color: '#F28C28', roughness: 0.42, clearcoat: 0.4 });
  const toyCabM = new THREE.MeshStandardMaterial({ color: '#4FD1E8', roughness: 0.35, clearcoat: 0.5 });
  const wheelM = new THREE.MeshStandardMaterial({ color: '#1B222E', roughness: 0.6 });
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.075, 0.24), toyBodyM); tBody.position.y = 0.085; tBody.castShadow = tBody.receiveShadow = true; toyG.add(tBody);
  const tCab = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.062, 0.125), toyCabM); tCab.position.set(0, 0.152, -0.012); tCab.castShadow = true; toyG.add(tCab);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); eye.position.set(s * 0.033, 0.158, 0.051); toyG.add(eye);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.010, 16), new THREE.MeshBasicMaterial({ color: '#101820' })); pu.position.set(s * 0.033 + 0.004, 0.156, 0.052); toyG.add(pu);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.032, 24), wheelM); wh.rotation.z = Math.PI / 2; wh.position.set(sx * 0.088, 0.044, sz * 0.076); wh.castShadow = true; toyG.add(wh);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.034, 16), btnM2); hub.rotation.z = Math.PI / 2; hub.position.copy(wh.position); toyG.add(hub);
  }
  const tbay = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.007, 0.072), new THREE.MeshStandardMaterial({ color: '#0B0F15', roughness: 0.6 })); tbay.position.set(0, 0.126, -0.080); toyG.add(tbay);
  const tcell = makeCell(0.026); tcell.position.set(0, 0.1345, -0.080); toyG.add(tcell);

  // loose coin cells and the open battery door on the island
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.006, 0.092), new THREE.MeshStandardMaterial({ color: '#2C3542', roughness: 0.5 })); door.position.set(0.025, 1.034, 0.285); door.rotation.y = 0.55; door.castShadow = true; K.scene.add(door);
  const looseCellA = makeCell(0.042); looseCellA.position.set(0.13, 1.038, 0.255); looseCellA.rotation.y = 0.3; K.scene.add(looseCellA);
  const looseCellB = makeCell(0.036, 'CR2016'); looseCellB.position.set(0.205, 1.0368, 0.275); looseCellB.rotation.y = -0.2; K.scene.add(looseCellB);

  // the hero's big display coin cell (held up in the hook; on the island in the 20 mm macro)
  const heroCell = makeCell(0.052); heroCell.position.set(0.03, 1.34, 0.17); heroCell.rotation.set(Math.PI / 2, 0.25, 0.12); heroCell.visible = false; K.scene.add(heroCell);

  // honey / sucralfate spoon + jar + medicine cup
  const spoonG = new THREE.Group(); K.scene.add(spoonG);
  const spoonM = new THREE.MeshStandardMaterial({ color: '#D8DDE4', roughness: 0.28, metalness: 0.8 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.22, 10), spoonM); handle.rotation.z = Math.PI / 2; handle.position.set(-0.11, 0, 0); spoonG.add(handle);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.038, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), spoonM); scoop.scale.set(1.0, 0.55, 0.85); scoop.position.set(0.02, 0, 0); spoonG.add(scoop);
  const honeyM = new THREE.MeshPhysicalMaterial({ color: '#F2A93B', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#7A4300', emissiveIntensity: 0.28, transparent: true, opacity: 0.95 });
  const honeyMound = new THREE.Mesh(new THREE.SphereGeometry(0.034, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), honeyM); honeyMound.scale.set(1.0, 0.8, 0.85); honeyMound.position.set(0.02, 0.012, 0); spoonG.add(honeyMound);
  const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.05, 6, 10), honeyM); drip.position.set(0.05, -0.028, 0.005); spoonG.add(drip);
  const spoonDef = { p: [0.03, 1.34, 0.21], r: [0.08, 0.25, 0.32] };
  spoonG.visible = false;

  const honeyJarG = new THREE.Group(); honeyJarG.position.set(0.255, 1.03, 0.38); K.scene.add(honeyJarG);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.11, 28), new THREE.MeshPhysicalMaterial({ color: '#D98A16', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15, emissive: '#6A3A00', emissiveIntensity: 0.25 })); jar.position.y = 0.055; jar.castShadow = true; honeyJarG.add(jar);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0438, 0.0438, 0.038, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#F7EDD5', roughness: 0.6 })); band.position.y = 0.058; honeyJarG.add(band);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.022, 28), new THREE.MeshStandardMaterial({ color: '#B87A1E', roughness: 0.35, metalness: 0.3 })); lid.position.y = 0.121; lid.castShadow = true; honeyJarG.add(lid);
  honeyJarG.visible = false;

  const cupG = new THREE.Group(); cupG.position.set(0.005, 1.03, 0.295); K.scene.add(cupG);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.066, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#F5F7F9', roughness: 0.25, clearcoat: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })); cup.position.y = 0.033; cup.castShadow = true; cupG.add(cup);
  const cupBottom = new THREE.Mesh(new THREE.CircleGeometry(0.028, 24), new THREE.MeshStandardMaterial({ color: '#E8ECEF', roughness: 0.3 })); cupBottom.rotation.x = -Math.PI / 2; cupBottom.position.y = 0.002; cupG.add(cupBottom);
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.031, 24), new THREE.MeshPhysicalMaterial({ color: '#EFE1C2', roughness: 0.2, clearcoat: 0.7 })); liquid.rotation.x = -Math.PI / 2; liquid.position.y = 0.036; cupG.add(liquid);
  cupG.visible = false;

  const HX = -0.16, HZ = -0.45, FACE = V3(HX, 1.66, HZ + 0.11);
  const resetLive = () => {
    hero.group.visible = true; hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(HX, 0, HZ); hero.group.rotation.set(0, 0, 0);
    heroCell.visible = false; heroCell.position.set(0.03, 1.34, 0.17); heroCell.rotation.set(Math.PI / 2, 0.25, 0.12); heroCell.scale.setScalar(1);
    spoonG.visible = false; spoonG.position.set(...spoonDef.p); spoonG.rotation.set(...spoonDef.r);
    remoteG.visible = toyG.visible = door.visible = looseCellA.visible = looseCellB.visible = true;
    remoteG.position.set(-0.095, 1.049, 0.44); remoteG.rotation.y = 0.42;
    toyG.position.set(0.255, 1.03, 0.44); toyG.rotation.y = -0.35;
    door.position.set(0.025, 1.034, 0.285); door.rotation.y = 0.55;
    looseCellA.position.set(0.13, 1.038, 0.255); looseCellB.position.set(0.205, 1.0368, 0.275);
    honeyJarG.visible = cupG.visible = false;
  };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ───────────────────────────── virtual worlds ─────────────────────────────
  const BODY = buildBody();
  const MACRO = buildEsophagusMacro();

  // 1 — HOOK: hero lifts a coin-shaped battery; warning + pill BURNS A HOLE IN 2 HOURS
  { const st = cut(0), tBurn = Wd('burn', 0) - st, tTwo = Wd('two', 0) - st;
    add({ id: 'S01', at: st, note: 'live hook: hero lifts a coin-shaped button battery beside the open remote and toy car; label COIN-SHAPED BATTERY, warning + pill BURNS A HOLE IN 2 HOURS + 2 HOURS', draw(lt, d, t, blit) {
      resetLive();
      const k = eio(seg(lt, 0.05, 0.62));
      hero.pose({ head: [-6 * k, 14 * k, 0], lid: 0.12, look: [10 * k, -12 * k], shR: [58 * k, 0, -18 * k], elR: 70 * k, shL: [6, 0, 10], spine: [-1, 0, 0] });
      heroCell.visible = true;
      heroCell.position.set(lerp(0.02, 0.035, k), lerp(1.10, 1.35, k), lerp(0.30, 0.17, k));
      heroCell.rotation.set(Math.PI / 2, 0.25, lerp(-0.5, 0.12, k) + 0.05 * Math.sin(lt * 1.7));
      cam.position.copy(lerpV(V3(0.48, 1.62, 2.86), V3(0.30, 1.54, 2.40), eio(lt / d))); cam.lookAt(0.02, 1.22, -0.06);
      liveRender(cam.position.distanceTo(V3(0.03, 1.33, 0.17)), { aperture: 0.0032, bloom: 0.22 }); blit();
      const cs = screen(V3(0.035, 1.30, 0.17), cam);
      label('COIN-SHAPED BATTERY', 365, 720, cs[0], cs[1], eob(seg(lt, 0.30, 0.62)));
      const w = eob(seg(lt, tBurn - 0.10, tBurn + 0.16)); warning(900, 330, 0.50 * w);
      fpill('BURNS A HOLE IN 2 HOURS', 540, 1205, eob(seg(lt, tBurn - 0.05, tBurn + 0.20)), '#FF8A8A', 'rgba(24,8,10,0.90)', 46);
      fpill('2 HOURS', 795, 1310, eob(seg(lt, tTwo - 0.05, tTwo + 0.15)), '#FFD43B', 'rgba(14,10,8,0.90)', 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.45, 'pop', { gain: 0.4 }); cue(st + tBurn, 'alarm', { dur: 1.1, gain: 0.35 }); }

  // 2 — THE CULPRIT: live macro on the remote, toy car and coin cells
  { const st = cut(1), tBut = Wd('button', 1) - st, tRem = Wd('remotes', 1) - st, tToy = Wd('toys', 1) - st;
    add({ id: 'S02', at: st, note: 'live macro on the island: remote with open battery bay, toy car with battery bay open, loose coin cells; pills BUTTON BATTERY + REMOTES & TOYS, labels COIN CELL, REMOTES, TOYS', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false; door.visible = false;
      remoteG.position.set(-0.075, 1.049, 0.375); remoteG.rotation.y = 0.40;
      toyG.position.set(0.175, 1.03, 0.385); toyG.rotation.set(0, -0.34, 0);
      looseCellA.position.set(0.085, 1.0435, 0.585); looseCellA.rotation.set(0, 0.35, 0);
      looseCellB.position.set(0.155, 1.0415, 0.560); looseCellB.rotation.set(0, -0.25, 0);
      looseCellA.visible = looseCellB.visible = true;
      cam.position.copy(lerpV(V3(0.13, 1.66, 2.22), V3(0.07, 1.52, 1.98), eio(lt / d))); cam.lookAt(0.05, 1.08, 0.42);
      liveRender(cam.position.distanceTo(V3(0.05, 1.08, 0.44)), { aperture: 0.0034, bloom: 0.26, bloomThreshold: 0.55 }); blit();
      fpill('BUTTON BATTERY', 540, 200, eob(seg(lt, 0.04, 0.26)), '#FFD43B', 'rgba(14,10,8,0.88)', 56);
      const [cax, cay] = screen(V3(0.085, 1.06, 0.585), cam);
      label('COIN CELL', 270, 760, cax, cay, eob(seg(lt, 0.20, 0.42)));
      const [rx, ry] = screen(V3(-0.075, 1.10, 0.375), cam), [tx, ty] = screen(V3(0.175, 1.16, 0.36), cam);
      label('REMOTES', 850, 560, rx, ry, eob(seg(lt, tRem - 0.04, tRem + 0.18)));
      label('TOYS', 850, 700, tx, ty, eob(seg(lt, tToy - 0.04, tToy + 0.16)));
      fpill('REMOTES & TOYS', 540, 1290, eob(seg(lt, tRem, tRem + 0.20)), '#FF8A8A', 'rgba(24,8,10,0.88)', 46);
    } });
    cue(st, 'whoosh'); cue(st + tBut, 'pop', { gain: 0.4 }); cue(st + tRem, 'sparkle', { dur: 0.9, gain: 0.3 }); }

  // 3 — NOT SHARP: x-ray torso, battery lodged in the upper esophagus, cyan arcs to the wall
  { const st = cut(2), tSharp = Wd('sharp', 2) - st, tElec = Wd('electricity', 2) - st;
    add({ id: 'S03', at: st, note: 'x-ray torso close-up: battery lodged in the upper esophagus, cyan electric arcs to the wall; pill SHARP? crossed out then ELECTRICITY, label BATTERY', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.6));
      BODY.setBatteryGlow(0.5 + 0.5 * k); BODY.setEsophagus(0.15 + 0.2 * k); BODY.setBurn(0.15 + 0.15 * k, lt); BODY.setLye(0.25 + 0.4 * k, lt);
      BODY.heartM.emissiveIntensity = 0.55 + 0.15 * Math.sin(lt * 7);
      cam.position.copy(lerpV(V3(0.34, 0.66, 1.30), V3(0.14, 0.58, 0.92), eio(lt / d))); cam.lookAt(0.01, 0.545, 0.05);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.018, 0.555, 0.08)) }); blit();
      const [bx, by] = screen(V3(0.018, 0.555, 0.095), cam);
      const arcOn = seg(lt, 0.15, 0.35) * (0.75 + 0.25 * Math.sin(lt * 18));
      sparkArc(bx, by + 10, bx + 150, by - 120, arcOn, lt, 1); sparkArc(bx, by - 20, bx - 130, by + 120, arcOn * 0.8, lt, 2);
      if (arcOn > 0.05) { ctx.save(); ctx.globalAlpha = 0.55 * arcOn; const g = ctx.createRadialGradient(bx, by, 10, bx, by, 170); g.addColorStop(0, 'rgba(79,209,232,0.75)'); g.addColorStop(1, 'rgba(79,209,232,0)'); ctx.fillStyle = g; ctx.fillRect(bx - 190, by - 190, 380, 380); ctx.restore(); }
      label('BATTERY', 270, 760, bx, by, eob(seg(lt, 0.10, 0.34)));
      const aSharp = eob(seg(lt, 0.08, 0.34)) * (1 - eio(seg(lt, tElec - 0.25, tElec - 0.02)));
      fpill('SHARP?', 540, 220, aSharp, '#FF8A8A', 'rgba(24,8,10,0.9)', 54);
      if (aSharp > 0.05) { ctx.save(); ctx.globalAlpha = Math.min(1, aSharp); ctx.strokeStyle = '#FF3B3B'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(418, 196); ctx.lineTo(662, 244); ctx.stroke(); ctx.restore(); }
      fpill('ELECTRICITY', 540, 220, eob(seg(lt, tElec - 0.04, tElec + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 0.8, gain: 0.3 }); cue(st + tElec, 'sparkle', { gain: 0.5 }); }

  // 4 — WET TISSUE → HYDROXIDE: macro inside the esophagus
  { const st = cut(3), tHyd = Wd('hydroxide', 3) - st, tCaustic = Wd('caustic', 3) - st;
    add({ id: 'S04', at: st, note: 'macro inside the esophagus: wet pink walls, coin cell lodged against the wall, cyan hydroxide bubbles at the negative side; pill HYDROXIDE = LYE, CAUSTIC LYE; labels NEGATIVE POLE + WET TISSUE', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.05, 0.65));
      MACRO.update(lt, 0.25 + 0.25 * k, 0.45 + 0.55 * k);
      cam.position.copy(lerpV(V3(0.20, 0.10, 2.46), V3(0.13, -0.04, 2.05), eio(lt / d))); cam.lookAt(0.10, -0.15, 0.25);
      E.render(MACRO.scene, cam, { ...MLOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0.279, -0.279, 0.50)) }); blit();
      const cs = screen(MACRO.cp, cam);
      fpill('HYDROXIDE  =  LYE', 540, 210, eob(seg(lt, tHyd - 0.05, tHyd + 0.20)), '#7DE8FF', 'rgba(8,14,20,0.9)', 56);
      label('NEGATIVE POLE', 275, 690, cs[0], cs[1], eob(seg(lt, 0.22, 0.48)));
      fpill('CAUSTIC LYE', 540, 1300, eob(seg(lt, tCaustic - 0.05, tCaustic + 0.18)), '#FFD43B', 'rgba(14,10,8,0.9)', 48);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'bubbles', { dur: 1.4, gain: 0.35 }); cue(st + tHyd, 'pop', { gain: 0.35 }); }

  // 5 — THE DAMAGE KEEPS SPREADING: macro close-up on the contact burn
  { const st = cut(4), tDmg = Wd('damage', 4) - st, tSpread = Wd('spreading', 4) - st;
    add({ id: 'S05', at: st, note: 'macro inside the esophagus: the dark burn at the negative-side contact grows across the wet tissue, cyan lye bubbles stream off; pill DAMAGE KEEPS SPREADING + SPREADING, label TISSUE BURN', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.02, 0.85));
      MACRO.update(lt, 0.45 + 0.55 * k, 0.7 + 0.3 * k);
      cam.position.copy(lerpV(V3(0.54, -0.16, 2.08), V3(0.46, -0.27, 1.74), eio(lt / d))); cam.lookAt(0.35, -0.35, 0.50);
      E.render(MACRO.scene, cam, { ...MLOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0.35, -0.38, 0.50)) }); blit();
      const [bx, by] = screen(V3(0.35, -0.38, 0.50), cam);
      label('TISSUE BURN', 280, 720, bx, by, eob(seg(lt, 0.18, 0.44)));
      fpill('DAMAGE KEEPS SPREADING', 540, 210, eob(seg(lt, tDmg - 0.05, tDmg + 0.20)), '#FF8A8A', 'rgba(24,8,10,0.9)', 48);
      fpill('SPREADING', 540, 1300, eob(seg(lt, tSpread - 0.05, tSpread + 0.16)), '#FFD43B', 'rgba(14,10,8,0.9)', 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sizzle', { dur: 1.6, gain: 0.35 }); cue(st + tDmg, 'alarm', { dur: 0.9, gain: 0.25 }); }

  // 6 — 20 MM LITHIUM CELL: live macro with a measuring bracket
  { const st = cut(5), tWorst = Wd('worst', 5) - st, tTwenty = Wd('twenty', 5) - st, tMm = Wd('millimeters', 5) - st;
    add({ id: 'S06', at: st, note: 'live macro: a 20 mm CR2032 lithium coin cell lying on the island, on-screen dimension bracket reading 20 mm; pill THE WORST: LITHIUM CELLS', draw(lt, d, t, blit) {
      resetLive(); hero.group.visible = false; remoteG.visible = toyG.visible = door.visible = looseCellA.visible = looseCellB.visible = false;
      heroCell.visible = true; heroCell.position.set(0.13, 1.0405, 0.375); heroCell.rotation.set(0, 0.35 + 0.08 * Math.sin(lt * 0.9), 0);
      cam.position.copy(lerpV(V3(0.34, 1.50, 0.86), V3(0.20, 1.35, 0.66), eio(lt / d))); cam.lookAt(0.13, 1.04, 0.375);
      liveRender(cam.position.distanceTo(V3(0.13, 1.04, 0.375)), { aperture: 0.0036, maxblur: 0.012, bloom: 0.28, bloomThreshold: 0.45 }); blit();
      fpill('THE WORST: LITHIUM CELLS', 540, 210, eob(seg(lt, 0.08, 0.32)), '#FFD43B', 'rgba(14,10,8,0.88)', 50);
      const a = screen(V3(0.13 - 0.052, 1.048, 0.375), cam), b = screen(V3(0.13 + 0.052, 1.048, 0.375), cam);
      const k = eio(seg(lt, tTwenty - 0.15, tTwenty + 0.25));
      const xa = a[0], xb = b[0], xl = Math.min(xa, xb), xr = Math.max(xa, xb), midX = (xl + xr) / 2, yd = Math.max(a[1], b[1]) + 112;
      if (k > 0.02) {
        ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1] + 24); ctx.lineTo(a[0], yd + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b[0], b[1] + 24); ctx.lineTo(b[0], yd + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(lerp(midX, xl, k), yd); ctx.lineTo(lerp(midX, xr, k), yd); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xl + 22, yd - 13); ctx.lineTo(xl, yd); ctx.lineTo(xl + 22, yd + 13); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xr - 22, yd - 13); ctx.lineTo(xr, yd); ctx.lineTo(xr - 22, yd + 13); ctx.stroke();
        ctx.restore();
        fpill('20 mm', midX, yd + 74, eob(seg(lt, tMm - 0.12, tMm + 0.14)), '#FFD43B', 'rgba(14,10,8,0.92)', 48);
      }
    } });
    cue(st, 'whoosh'); cue(st + tWorst, 'pop', { gain: 0.4 }); cue(st + tTwenty, 'tock', { gain: 0.4 }); cue(st + tMm, 'pop', { gain: 0.35 }); }

  // 7 — SEVERE BURNS IN AS LITTLE AS 2 HOURS: x-ray torso + clock dial
  { const st = cut(6), tSev = Wd('severe', 6) - st, tTwo = Wd('two', 6) - st;
    add({ id: 'S07', at: st, note: 'x-ray torso: battery burn glows and spreads, clock dial sweeps to 2 hours; pills SEVERE BURNS + 2 HOURS, warning', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.03, 0.9));
      BODY.setBatteryGlow(0.6 + 0.4 * k); BODY.setEsophagus(0.35 + 0.45 * k); BODY.setBurn(0.3 + 0.5 * k, lt); BODY.setLye(0.5 + 0.5 * k, lt);
      BODY.heartM.emissiveIntensity = 0.55 + 0.25 * Math.sin(lt * 8);
      cam.position.copy(lerpV(V3(0.44, 0.72, 1.94), V3(0.26, 0.60, 1.52), eio(lt / d))); cam.lookAt(0.02, 0.44, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.018, 0.555, 0.08)) }); blit();
      fpill('SEVERE BURNS', 330, 215, eob(seg(lt, tSev - 0.05, tSev + 0.18)), '#FF8A8A', 'rgba(24,8,10,0.9)', 52);
      const ca = eob(seg(lt, 0.10, 0.36));
      if (ca > 0) {
        const cx = 810, cy = 430, r = 126;
        ctx.save(); ctx.globalAlpha = Math.min(1, ca); ctx.fillStyle = 'rgba(10,12,16,0.88)'; ctx.beginPath(); ctx.arc(cx, cy, r + 18, 0, 7); ctx.fill();
        ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
        for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2; ctx.strokeStyle = i % 3 === 0 ? '#FFFFFF' : '#8FA2AE'; ctx.lineWidth = i % 3 === 0 ? 8 : 5; ctx.beginPath(); ctx.moveTo(cx + Math.sin(ang) * (r - 24), cy - Math.cos(ang) * (r - 24)); ctx.lineTo(cx + Math.sin(ang) * (r - 8), cy - Math.cos(ang) * (r - 8)); ctx.stroke(); }
        const hrs = lerp(0, 2, eio(seg(lt, 0.25, tTwo + 0.25)));
        const ang = hrs / 12 * Math.PI * 2;
        ctx.strokeStyle = '#FF5A4D'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ang) * (r - 38), cy - Math.cos(ang) * (r - 38)); ctx.stroke();
        ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HOURS', cx, cy + 72);
        ctx.restore();
      }
      fpill('2 HOURS', 540, 1230, eob(seg(lt, tTwo - 0.05, tTwo + 0.16)), '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      const w = eob(seg(lt, tTwo - 0.1, tTwo + 0.15)); warning(230, 380, 0.46 * w);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'tock', { gain: 0.4 }); cue(st + tTwo, 'alarm', { dur: 0.9, gain: 0.3 }); }

  // 8 — 2024: 89 CHILDREN (Xu 2024)
  { const st = cut(7), t89 = Wd('89', 7) - st;
    add({ id: 'S08', at: st, note: 'x-ray torso behind a case card: 2024 · doctors reviewed · 89 CHILDREN swallowed button batteries, esophageal impaction; BMC Pediatr 2024 PMID 38851720', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.7));
      BODY.setBatteryGlow(0.6); BODY.setEsophagus(0.55 + 0.25 * k); BODY.setBurn(0.45, lt); BODY.setLye(0.6, lt);
      cam.position.copy(lerpV(V3(-0.46, 0.68, 2.06), V3(-0.22, 0.56, 1.62), eio(lt / d))); cam.lookAt(0.0, 0.42, 0.0);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.02, 0.50, 0.05)) }); blit();
      const a = eob(seg(lt, 0.08, 0.32));
      if (card(a, 80, 250, 920, 610, 'rgba(14,9,10,0.975)')) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 28px Inter'; ctx.fillText('2024  ·  DOCTORS REVIEWED  ·  CHINA', 540, 320);
        const n = Math.round(89 * eio(seg(lt, t89 - 0.1, t89 + 0.28)));
        ctx.fillStyle = '#FFD43B'; ctx.font = '900 190px Inter'; ctx.fillText(String(n), 420, 500);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 64px Inter'; ctx.fillText('CHILDREN', 725, 470);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 28px Inter'; ctx.fillText('SWALLOWED BUTTON BATTERIES', 540, 628);
        ctx.fillStyle = '#FF8A8A'; ctx.font = '900 42px Inter'; ctx.fillText('ESOPHAGEAL IMPACTION', 540, 700);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 23px Inter'; ctx.fillText('BMC PEDIATRICS 2024  ·  PMID 38851720', 540, 790);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + t89, 'pop', { gain: 0.45 }); }

  // 9 — EVERY ONE HAD TISSUE DAMAGE; ABOUT 1 IN 3 HAD SEVERE COMPLICATIONS (Xu 2024)
  { const st = cut(8), tThird = Wd('third', 8) - st, tSev = Wd('severe', 8) - st, tPerf = Wd('perforation', 8) - st, tFist = Wd('fistula', 8) - st, tVocal = Wd('vocal', 8) - st, tBleed = Wd('bleeding', 8) - st;
    add({ id: 'S09', at: st, note: 'x-ray torso: battery burn in the esophagus, airway cyan, aorta red; pills EVERY ONE HAD TISSUE DAMAGE then ABOUT 1 IN 3 HAD SEVERE COMPLICATIONS; checklist PERFORATION, FISTULA, VOCAL CORD PARALYSIS, BLEEDING (31 of 89, 34.8%)', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.04, 0.7));
      const airK = eo(seg(lt, tFist - 0.1, tFist + 0.4)), aorK = eo(seg(lt, tBleed - 0.15, tBleed + 0.25));
      BODY.setBatteryGlow(0.7); BODY.setEsophagus(0.65 + 0.35 * k); BODY.setBurn(0.45 + 0.35 * k, lt); BODY.setLye(0.65, lt);
      BODY.setAirway(0.15 + 0.75 * airK); BODY.setAorta(0.2 + 0.7 * aorK, lt); BODY.setBleed(0.25 * aorK, lt);
      cam.position.copy(lerpV(V3(0.52, 0.64, 2.02), V3(0.30, 0.50, 1.56), eio(lt / d))); cam.lookAt(0.0, 0.42, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.48, 0.06)) }); blit();
      const a1 = eob(seg(lt, 0.08, 0.30)) * (1 - eio(seg(lt, tThird - 0.18, tThird - 0.02)));
      fpill('EVERY ONE HAD TISSUE DAMAGE', 540, 200, a1, '#FF8A8A', 'rgba(24,8,10,0.9)', 46);
      const a2 = eob(seg(lt, tThird - 0.06, tThird + 0.16));
      fpill('ABOUT 1 IN 3 HAD SEVERE COMPLICATIONS', 540, 200, a2, '#FFD43B', 'rgba(14,10,8,0.9)', 42);
      const pa = eob(seg(lt, tSev + 0.15, tSev + 0.38));
      if (card(pa, 70, 850, 940, 400, 'rgba(14,9,10,0.955)')) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9FB4C0'; ctx.font = '800 26px Inter'; ctx.fillText('SEVERE COMPLICATIONS  ·  31 OF 89 CHILDREN (34.8%)', 540, 906);
        const items = [['PERFORATION', tPerf, '#FFD43B'], ['FISTULA', tFist, '#7DE8FF'], ['VOCAL CORD PARALYSIS', tVocal, '#FFB52E'], ['BLEEDING', tBleed, '#FF8A8A']];
        items.forEach(([txt, tt, col], i) => {
          const y = 978 + i * 64, aa = eob(seg(lt, tt - 0.04, tt + 0.16)); if (aa <= 0) return;
          ctx.save(); ctx.globalAlpha = Math.min(1, aa); ctx.translate(0, (1 - aa) * 14);
          ctx.font = '900 38px Inter'; const tw = ctx.measureText(txt).width + 96;
          ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.roundRect(540 - tw / 2, y - 28, tw, 56, 28); ctx.fill();
          const x0 = 540 - tw / 2 + 26; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 10, y + 11); ctx.lineTo(x0 + 26, y - 11); ctx.stroke();
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(txt, x0 + 44, y + 2);
          ctx.restore();
        });
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + tPerf, 'pop', { gain: 0.35 }); cue(st + tFist, 'pop', { gain: 0.35 }); cue(st + tVocal, 'pop', { gain: 0.35 }); cue(st + tBleed, 'alarm', { dur: 0.7, gain: 0.3 }); }

  // 10 — 2022 REVIEW: 195 children, 155 fistulas, 39 vocal cord paralyses (Philteos 2022)
  { const st = cut(9), t155 = Wd('155', 9) - st, t39 = Wd('39', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray torso: airway/trachea highlighted cyan; pill 2022 REVIEW · 195 CHILDREN; stat tiles count up 155 FISTULAS (tracheoesophageal) and 39 VOCAL CORD PARALYSES; JAMA Otolaryngol Head Neck Surg 2022 PMID 35616924', draw(lt, d, t, blit) {
      BODY.reset(); const k = eio(seg(lt, 0.05, 0.75));
      BODY.setBatteryGlow(0.55); BODY.setEsophagus(0.5); BODY.setBurn(0.4, lt); BODY.setLye(0.45, lt); BODY.setAirway(0.35 + 0.65 * k);
      cam.position.copy(lerpV(V3(-0.48, 0.70, 2.00), V3(-0.26, 0.56, 1.56), eio(lt / d))); cam.lookAt(0.0, 0.42, 0.02);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 0.98, focus: cam.position.distanceTo(V3(0.0, 0.47, 0.06)) }); blit();
      fpill('2022 REVIEW  ·  195 CHILDREN', 540, 195, eob(seg(lt, 0.06, 0.28)), '#7DE8FF', 'rgba(8,14,20,0.9)', 46);
      const a155 = eob(seg(lt, t155 - 0.12, t155 + 0.12));
      if (a155 > 0 && card(a155, 60, 285, 465, 380, 'rgba(12,10,14,0.965)')) {
        const n = Math.round(155 * eio(seg(lt, t155, t155 + 0.35)));
        ctx.textAlign = 'center'; ctx.fillStyle = '#FFD43B'; ctx.font = '900 128px Inter'; ctx.fillText(String(n), 292, 420);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.fillText('FISTULAS', 292, 512);
        ctx.fillStyle = '#9FB4C0'; ctx.font = '800 24px Inter'; ctx.fillText('TRACHEOESOPHAGEAL', 292, 568);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 21px Inter'; ctx.fillText('AIRWAY INJURIES', 292, 612);
        ctx.restore();
      }
      const a39 = eob(seg(lt, t39 - 0.12, t39 + 0.12));
      if (a39 > 0 && card(a39, 555, 285, 465, 380, 'rgba(12,10,14,0.965)')) {
        const n = Math.round(39 * eio(seg(lt, t39, t39 + 0.35)));
        ctx.textAlign = 'center'; ctx.fillStyle = '#7DE8FF'; ctx.font = '900 128px Inter'; ctx.fillText(String(n), 787, 420);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.fillText('VOCAL CORD', 787, 510);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 40px Inter'; ctx.fillText('PARALYSES', 787, 556);
        ctx.fillStyle = '#8FA2AE'; ctx.font = '700 21px Inter'; ctx.fillText('39 OF 195 CHILDREN', 787, 612);
        ctx.restore();
      }
      fpill('JAMA OTOLARYNGOL 2022  ·  PMID 35616924', 540, 730, eob(seg(lt, t155 + 0.1, t155 + 0.35)), '#9FB4C0', 'rgba(10,12,16,0.86)', 26);
    } });
    cue(st, 'whoosh'); cue(st + t155, 'pop', { gain: 0.4 }); cue(st + t39, 'pop', { gain: 0.4 }); }

  // 11 — ERODES INTO THE AORTA: fatal bleeding
  { const st = cut(10), tErode = Wd('erodes', 10) - st, tAorta = Wd('aorta', 10) - st, tMassive = Wd('massive', 10) - st;
    add({ id: 'S11', at: st, note: 'x-ray chest close-up: the battery erodes into the aorta; aorta and bleed particles pulse bright red; pills ERODES INTO AORTA + MASSIVE, FATAL BLEEDING, label AORTA', draw(lt, d, t, blit) {
      BODY.reset(); const ek = eo(seg(lt, tErode - 0.1, tAorta + 0.2));
      BODY.setBatteryGlow(0.85); BODY.setEsophagus(0.9); BODY.setBurn(0.85, lt); BODY.setLye(0.7, lt);
      BODY.setAorta(0.45 + 0.55 * ek, lt); BODY.setBleed(0.35 + 0.65 * ek, lt);
      cam.position.copy(lerpV(V3(0.40, 0.66, 1.42), V3(0.16, 0.58, 1.04), eio(lt / d))); cam.lookAt(-0.005, 0.535, 0.035);
      E.render(BODY.scene, cam, { ...XLOOK, exposure: 1.0, vignette: 0.52, focus: cam.position.distanceTo(V3(0.0, 0.54, 0.07)) }); blit();
      const [ax, ay] = screen(V3(-0.045, 0.50, 0.03), cam);
      label('AORTA', 240, 740, ax, ay, eob(seg(lt, 0.12, 0.38)));
      fpill('ERODES INTO AORTA', 540, 205, eob(seg(lt, tAorta - 0.14, tAorta + 0.10)), '#FF8A8A', 'rgba(24,8,10,0.92)', 52);
      fpill('MASSIVE, FATAL BLEEDING', 540, 1245, eob(seg(lt, tMassive - 0.05, tMassive + 0.18)), '#FF5A5A', 'rgba(24,6,8,0.94)', 50);
      const v = 0.05 + 0.06 * Math.sin(lt * 9) * ek; ctx.save(); ctx.globalAlpha = clamp(v, 0, 1); ctx.fillStyle = '#FF1F2D'; ctx.fillRect(0, 0, W, H); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st + tErode, 'sizzle', { dur: 0.8, gain: 0.3 }); cue(st + tAorta, 'alarm', { dur: 1.8, gain: 0.4 }); cue(st + tMassive, 'heartbeat', { gain: 0.7 }); }

  // 12 — HONEY OR SUCRALFATE: coat the tissue while awaiting removal
  { const st = cut(11), tHoney = Wd('honey', 11) - st, tSuc = Wd('sucralfate', 11) - st, tCoat = Wd('coat', 11) - st, tWait = Wd('waiting', 11) - st;
    add({ id: 'S12', at: st, note: 'live kitchen: hero holds out a spoon of honey; honey jar and medicine cup on the island; labels HONEY + SUCRALFATE; pills HONEY OR SUCRALFATE, COATS THE TISSUE, WHILE AWAITING REMOVAL', draw(lt, d, t, blit) {
      resetLive(); honeyJarG.visible = cupG.visible = true;
      const k = eio(seg(lt, 0.03, 0.55));
      hero.pose({ head: [-4, 12 * k, 0], lid: 0.10, look: [9 * k, -9 * k], shR: [56 * k, 0, -18 * k], elR: 68 * k, shL: [6, 0, 10], spine: [-1, 0, 0] });
      spoonG.visible = true; spoonG.position.set(lerp(0.035, 0.03, k), lerp(1.12, 1.35, k), lerp(0.29, 0.20, k)); spoonG.rotation.set(0.08, 0.25, 0.32 + 0.04 * Math.sin(lt * 1.5));
      cam.position.copy(lerpV(V3(0.44, 1.62, 2.84), V3(0.28, 1.54, 2.38), eio(lt / d))); cam.lookAt(0.03, 1.21, -0.05);
      liveRender(cam.position.distanceTo(V3(0.03, 1.33, 0.20)), { aperture: 0.0032, bloom: 0.22 }); blit();
      const sp = screen(spoonG.position, cam), cp = screen(V3(0.005, 1.07, 0.295), cam);
      label('HONEY', 280, 800, sp[0], sp[1], eob(seg(lt, tHoney - 0.10, tHoney + 0.14)));
      label('SUCRALFATE', 800, 950, cp[0], cp[1], eob(seg(lt, tSuc - 0.06, tSuc + 0.16)));
      fpill('HONEY OR SUCRALFATE', 540, 190, eob(seg(lt, 0.10, 0.32)), '#FFD43B', 'rgba(14,10,8,0.9)', 52);
      fpill('COATS THE TISSUE', 540, 290, eob(seg(lt, tCoat - 0.05, tCoat + 0.16)), '#7DE8FF', 'rgba(8,14,20,0.9)', 46);
      fpill('WHILE AWAITING REMOVAL', 540, 1245, eob(seg(lt, tWait - 0.05, tWait + 0.16)), '#FF8A8A', 'rgba(24,8,10,0.9)', 46);
    } });
    cue(st, 'whoosh'); cue(st + tHoney, 'pop', { gain: 0.35 }); cue(st + tCoat, 'sparkle', { dur: 0.7, gain: 0.25 }); }

  // 13 — END CARD: NO SYMPTOMS? HIDING IN YOUR CHILD'S TOY?
  { const st = cut(12), tSym = Wd('symptoms', 12) - st, tHide = Wd('hiding', 12) - st;
    add({ id: 'S13', at: st, note: 'end card: hero behind the island looking into the lens, toy car + open remote + coin cells in the foreground; pills NO SYMPTOMS? then HIDING IN YOUR CHILD\'S TOY?', draw(lt, d, t, blit) {
      resetLive();
      remoteG.position.set(-0.075, 1.049, 0.32); remoteG.rotation.y = 0.36;
      toyG.position.set(0.245, 1.03, 0.30); toyG.rotation.y = -0.28;
      door.position.set(-0.005, 1.034, 0.185); door.rotation.y = 0.5;
      looseCellA.position.set(0.12, 1.038, 0.19); looseCellB.position.set(0.195, 1.0368, 0.205);
      hero.pose({ head: [0, 0, 0], lid: 0.08, look: [0, 0], shL: [4, 0, 9], shR: [4, 0, -9], spine: [-1, 0, 0] });
      cam.position.copy(lerpV(V3(0.16, 1.58, 2.14), V3(0.045, 1.52, 1.82), eio(lt / d))); cam.lookAt(-0.02, 1.49, -0.06);
      liveRender(cam.position.distanceTo(FACE), { aperture: 0.0032, bloom: 0.22 }); blit();
      const a = eob(seg(lt, tSym - 0.06, tSym + 0.16));
      fpill('NO SYMPTOMS?', 540, 130, a, '#FFD43B', 'rgba(14,10,8,0.9)', 54);
      const w = eob(seg(lt, tHide - 0.08, tHide + 0.16));
      fpill("HIDING IN YOUR CHILD'S TOY?", 540, 238, w, '#FF8A8A', 'rgba(24,8,10,0.92)', 43);
      warning(880, 640, 0.42 * w);
    } });
    cue(st, 'whoosh'); cue(st + tSym, 'alarm', { dur: 0.8, gain: 0.3 }); cue(st + tHide, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}

