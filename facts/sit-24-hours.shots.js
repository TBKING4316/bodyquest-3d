// WHAT HAPPENS IF YOU SIT FOR 24 HOURS STRAIGHT? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) } : render the 3D frame with E.render(...), call blit() to put it on the
// 2D canvas, then draw 2D overlays (labels, pills, stat cards). The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 };
  const XLOOK = { aperture: 0.0018, bloom: 0.5, bloomThreshold: 0.42, vignette: 0.45 };
  const VLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.55, bloomThreshold: 0.5, focus: 3.0 };

  // -- the world ------------------------------------------------------------------------------------
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.15); K.scene.add(hero.group);
  // a red kettle sits right behind the hero's shoulder at this camera angle and reads as a floating balloon: hide it
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat);
  const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  const VS = SETS.vessel(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');

  // a desk, a laptop and a chair (the sitting world)
  const wood = new THREE.MeshStandardMaterial({ color: '#B98A5E', roughness: 0.55 });
  const desk = new THREE.Group(); K.scene.add(desk);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.05, 0.55), wood); top.position.set(0.1, 0.74, 0.42); top.castShadow = top.receiveShadow = true; desk.add(top);
  for (const sx of [-0.5, 0.7]) for (const sz of [0.2, 0.64]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), wood); lg.position.set(0.1 + sx, 0.36, sz); lg.castShadow = true; desk.add(lg); }
  const lap = new THREE.Group(); lap.position.set(0.1, 0.77, 0.47); desk.add(lap);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.28), new THREE.MeshStandardMaterial({ color: '#8A929B', roughness: 0.35, metalness: 0.4 })); lap.add(base);
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.27, 0.012), new THREE.MeshStandardMaterial({ color: '#23303C', roughness: 0.3, emissive: '#2E5C6E', emissiveIntensity: 0.55 }));
  scr.position.set(0, 0.145, -0.13); scr.rotation.x = -0.22; lap.add(scr);
  const chair = new THREE.Group(); K.scene.add(chair);
  const seatM = new THREE.MeshStandardMaterial({ color: '#4E6E8A', roughness: 0.7 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.44), seatM); seat.position.set(0.1, 0.57, -0.15); seat.castShadow = true; chair.add(seat);
  const backr = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.06), seatM); backr.position.set(0.1, 0.84, -0.39); backr.castShadow = true; chair.add(backr);
  for (const sx of [-0.14, 0.34]) for (const sz of [-0.32, 0.02]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#3C4650', roughness: 0.4, metalness: 0.6 })); lg.position.set(0.1 + sx, 0.28, -0.15 + sz); chair.add(lg); }

  // blood pooling in the calves (x-ray only, grows with k)
  const pool = [];
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 18), new THREE.MeshBasicMaterial({ color: '#B0182E', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(s * 0.085, 0.31, 0.0); m.scale.set(1.0, 1.8, 1.0); X.scene.add(m); pool.push(m);
  }
  // the calf pump: a pulsing ring around each shin that stops when the pump is off
  const rings = [];
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 10, 44), new THREE.MeshBasicMaterial({ color: '#9BFFC4', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    r.position.set(s * 0.088, 0.30, 0.0); r.rotation.x = Math.PI / 2; X.scene.add(r); rings.push(r);
  }
  // the clot (inside the vessel world)
  const clot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 3), new THREE.MeshStandardMaterial({ color: '#3E070C', roughness: 0.85, emissive: '#6E0A12', emissiveIntensity: 0.35 }));
  clot.position.set(0.22, -0.05, -3.4); clot.scale.setScalar(0.001); clot.visible = false; VS.scene.add(clot);
  const clotBits = new THREE.Group(); VS.scene.add(clotBits);
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07 + (i % 4) * 0.02, 14, 10), new THREE.MeshStandardMaterial({ color: '#52080F', roughness: 0.9 })); b.position.set(0.18 + Math.sin(i * 2.1) * 0.16, -0.05 + Math.cos(i * 1.7) * 0.14, -3.4 + Math.sin(i * 3.3) * 0.14); clotBits.add(b); }

  const reset = () => {
    hero.hips.position.y = 0.93; hero.pose({}); xh.pose({}); hero.group.position.set(0.1, 0, -0.15);
    xmat.uniforms.uCol.value.copy(CYAN); pool.forEach((p) => (p.material.opacity = 0)); clot.visible = false; clot.scale.setScalar(0.001); clotBits.visible = false;
    rings.forEach((r) => (r.material.opacity = 0));
    I.lungs.forEach((l) => (l.material.emissiveIntensity = 0.1)); I.heart.scale.setScalar(1);
  };
  const sit = (lean = 6, arms = true) => {
    hero.hips.position.y = 0.66;
    hero.pose({ hipL: [86, 0, 3], knL: [88, 0, 0], hipR: [86, 0, -3], knR: [88, 0, 0], spine: [lean, 0, 0], head: [3 - lean * 0.5, 0, 0], lid: -0.05,
      shL: arms ? [26, 0, 9] : [-4, 0, 6], elL: arms ? 34 : 8, shR: arms ? [26, 0, -9] : [-4, 0, -6], elR: arms ? 34 : 8 });
  };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.30, -0.15);

  // 1 - HOOK: seated at the desk, dead still, the clock already running (camera pushes in)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'hook: hero seated at the desk, a clock pill counts 24 HOURS', draw(lt, d, t, blit) {
      reset(); sit(13); hero.pose({ head: [10, -5, 0], lid: -0.2, look: [0, 5] });
      cam.position.copy(lerpV(V3(1.15, 1.52, 2.35), V3(0.95, 1.46, 1.95), eio(lt / d))); cam.lookAt(V3(0.1, 0.98, 0.0));
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      pill('24 HOURS', 540, 180, eob(seg(lt, 0.1, 0.4)), '#FFD43B', 'rgba(12,14,20,0.82)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud', { gain: 0.35 }); }

  // 2 - the blood pools in the calves (x-ray legs, two red pools fill)
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'x-ray legs: blood pools in both calves', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [2, 0, 0] }); const k = eio(clamp(lt / (d * 0.75)));
      pool.forEach((p) => { p.material.opacity = 0.5 * k; p.scale.set(1.0, 1.8, 1.0).multiplyScalar(0.55 + 0.45 * k); });
      cam.position.copy(lerpV(V3(0.62, 0.78, 1.45), V3(0.46, 0.66, 1.15), eio(lt / d))); cam.lookAt(0, 0.33, 0);
      E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 0.3, 0)) }); blit();
      const [lx, ly] = screen(V3(0.09, 0.31, 0.02), cam);
      label('POOLING', 320, 1080, lx, ly, eob(seg(lt, 0.3, 0.55)));
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: cut(2) - st, gain: 0.4 }); }

  // 3 - the calf pump is switched off (x-ray calf, pulsing ring stops)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'x-ray calf close-up: the muscle pump, off', draw(lt, d, t, blit) {
      reset(); xh.pose({ hipL: [4, 0, 2] });
      const on = 1 - eio(seg(lt, d * 0.8, d * 0.97));
      rings.forEach((r, i) => { const ph = Math.max(0, Math.sin(lt * 7 + i * 1.1)); r.material.opacity = 0.8 * ph * on; r.scale.setScalar(1 + 0.3 * ph); });
      cam.position.copy(lerpV(V3(0.78, 0.68, 1.3), V3(0.62, 0.56, 1.02), eio(lt / d))); cam.lookAt(0.02, 0.30, 0);
      E.render(X.scene, cam, { ...XLOOK, exposure: 0.9, focus: cam.position.distanceTo(V3(0, 0.34, 0)) }); blit();
      const [lx, ly] = screen(V3(0.09, 0.34, 0.02), cam);
      label('CALF PUMP', 340, 1080, lx, ly, eob(seg(lt, 0.15, 0.4)));
      pill('PUMP: OFF', 540, 300, eob(seg(lt, d * 0.84, d * 0.96)), '#FF8A8A', 'rgba(12,14,20,0.82)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'thud', { gain: 0.3 }); }

  // 4 - the flow slows to a crawl (vessel macro, slow drifting cells)
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'vessel macro: cells drift, almost still', draw(lt, d, t, blit) {
      VS.update(t, -lt * 0.35, 0, 0.28);
      cam.position.set(Math.sin(lt * 0.9) * 0.12, 0, -lt * 0.35); cam.lookAt(0.15, -0.05, -lt * 0.35 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('FLOW \u2193', 540, 330, eob(seg(lt, 0.15, 0.4)), '#C9D6DD');
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: cut(4) - st, gain: 0.35 }); }

  // 5 - cells stack up and a clot builds (vessel macro, the clot grows)
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'vessel macro: the clot forms and grows', draw(lt, d, t, blit) {
      VS.update(t, -lt * 0.5, 0, 0.35); const k = eio(clamp(lt / (d * 0.8)));
      clot.visible = true; clot.scale.setScalar(0.001 + 0.85 * k); clot.rotation.set(lt * 0.4, lt * 0.6, 0);
      clotBits.visible = k > 0.2; clotBits.children.forEach((b, i) => b.scale.setScalar(0.5 + 0.5 * k + 0.1 * Math.sin(lt * 2 + i)));
      cam.position.set(Math.sin(lt * 0.8) * 0.1, 0, -lt * 0.5); cam.lookAt(0.2, -0.04, -lt * 0.5 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('CLOT', 540, 330, eob(seg(lt, 0.4, 0.65)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); for (let k = 0; st + 0.2 + k * 0.55 < cut(5); k++) cue(st + 0.2 + k * 0.55, 'thud', { gain: 0.35 }); }

  // 6 - a piece breaks free and rides the blood (the clot drifts toward the camera)
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'vessel macro: a piece breaks loose and travels at the lens', draw(lt, d, t, blit) {
      VS.update(t, -lt * 2.2, 0, 0.3); const k = eio(clamp(lt / d));
      clot.visible = true; clot.scale.setScalar(0.5); clot.position.set(0.2 - 0.05 * k, -0.02, -5.2 + 4.2 * k); clot.rotation.set(lt, lt * 0.7, 0);
      clotBits.visible = false;
      cam.position.set(Math.sin(lt * 0.5) * 0.06, 0, -lt * 2.2); cam.lookAt(0.2, -0.04, -lt * 2.2 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('BREAKS FREE', 540, 330, eob(seg(lt, 0.1, 0.35)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slam', { gain: 0.4 }); }

  // 7 - it lodges in the lungs (x-ray chest, the clot slides into a lung, lungs dim)
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'x-ray chest: embolus lodges in the lung', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, 0.05, 0.55)); const dim = eio(seg(lt, 0.45, 0.95));
      xh.pose({ head: [4, -6, 0], lid: -0.1 });
      clot.visible = true; clot.scale.setScalar(0.22); clot.position.set(-1.6 + 1.7 * k, 1.05 + 0.33 * k, 0.9 - 0.55 * k);
      I.lungs.forEach((l) => (l.material.emissiveIntensity = 0.1 + 0.5 * dim));
      xmat.uniforms.uCol.value.copy(CYAN).lerp(new THREE.Color('#1B3A44'), 0.55 * dim);
      cam.position.copy(lerpV(V3(0.72, 1.5, 1.15), V3(0.4, 1.42, 0.78), eio(lt / d))); cam.lookAt(0, 1.33, 0);
      E.render(X.scene, cam, { ...XLOOK, exposure: 1, focus: cam.position.distanceTo(V3(0, 1.33, 0)) }); blit();
      const [lx, ly] = screen(V3(0.09, 1.37, 0.02), cam);
      label('LUNGS', 340, 1080, lx, ly, eob(seg(lt, 0.45, 0.7)));
      pill('EMBOLISM', 540, 300, eob(seg(lt, 0.6, 0.85)), '#FF5A5A', 'rgba(12,14,20,0.82)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.55, 'thud', { gain: 0.5 }); }

  // 7b - the number: third most common cause of vascular death (stat card over the x-ray body)
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'stat card: 3rd cause of vascular death worldwide', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [2, 6, 0] });
      cam.position.copy(lerpV(V3(-0.9, 1.75, 2.25), V3(-0.64, 1.65, 1.85), eio(lt / d))); cam.lookAt(0, 1.34, 0);
      E.render(X.scene, cam, { ...XLOOK, exposure: 0.9, focus: cam.position.distanceTo(V3(0, 1.35, 0)) }); blit();
      const a = eob(seg(lt, 0.1, 0.4));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(6,10,16,0.86)'; ctx.beginPath(); ctx.roundRect(90, 600, 900, 430, 52); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 170px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('3RD', 540, 730);
        ctx.font = '900 44px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('CAUSE OF VASCULAR DEATH', 540, 850);
        ctx.font = '800 34px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('WORLDWIDE \u00b7 NAT REV CARDIOL 2026', 540, 920);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam', { gain: 0.45 }); }

  // 8 - eThrombosis: the first case, a 32-year-old at a computer (case card)
  { const st = cut(8), off = Wd('year', 8) - st;
    add({ id: 'S09', at: st, note: 'case card: 32-year-old at a computer (2003)', draw(lt, d, t, blit) {
      reset(); sit(10); hero.pose({ head: [8, -4, 0], lid: -0.1, look: [0, 4] });
      cam.position.copy(lerpV(V3(1.15, 1.5, 2.15), V3(1.0, 1.46, 1.85), eio(lt / d))); cam.lookAt(V3(0.1, 1.02, 0.0));
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.003 }); blit();
      pill('eTHROMBOSIS', 540, 180, eob(seg(lt, 0.05, 0.3)), '#9BE8FF', 'rgba(8,14,22,0.86)', 58);
      const a = eob(seg(lt, off, off + 0.3));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(8,11,16,0.84)'; ctx.beginPath(); ctx.roundRect(150, 620, 780, 360, 46); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 190px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('32', 540, 740);
        ctx.font = '900 42px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('AT A COMPUTER', 540, 870);
        ctx.font = '800 32px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('FIRST eTHROMBOSIS CASE \u00b7 2003', 540, 925);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + Math.max(0.2, off), 'slam', { gain: 0.4 }); }

  // 9 - six more patients, mostly young (case-series card)
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'case series card: six patients, mostly young (2011)', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [3, -10, 0] });
      cam.position.copy(lerpV(V3(0.42, 1.6, 1.3), V3(0.22, 1.52, 0.95), eio(lt / d))); cam.lookAt(0, 1.28, 0);
      E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.28, 0)) }); blit();
      const a = eob(seg(lt, 0.1, 0.4));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(8,11,16,0.84)'; ctx.beginPath(); ctx.roundRect(150, 600, 780, 380, 46); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 150px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('6 PATIENTS', 540, 720);
        ctx.font = '900 44px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('MOSTLY YOUNG', 540, 850);
        ctx.font = '800 32px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('eTHROMBOSIS CASE SERIES \u00b7 2011', 540, 915);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam', { gain: 0.4 }); }

  // 10 - one day of sitting cuts insulin action by 39% (gauge drops over the seated hero)
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'insulin gauge drops to -39% beside the seated hero', draw(lt, d, t, blit) {
      reset(); sit(9); hero.pose({ head: [1, -3, 0], lid: -0.1 });
      cam.position.copy(lerpV(V3(0.52, 1.31, 0.92), V3(0.36, 1.28, 0.66), eio(lt / d))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.003 }); blit();
      const a = eob(seg(lt, 0.2, 0.5)), k = eio(seg(lt, 0.3, 0.85));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(8,11,16,0.78)'; ctx.beginPath(); ctx.roundRect(200, 1010, 680, 150, 30); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(240, 1080, 600, 34);
        ctx.fillStyle = '#FF7A7A'; ctx.fillRect(240, 1080, 600 * (1 - 0.39 * k), 34);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 54px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('-39% INSULIN ACTION', 540, 1050);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.8, gain: 0.4 }); }

  // 11 - get up every half hour (hero stands, green check)
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'hero stands up, green check (2 min every 30 min)', draw(lt, d, t, blit) {
      reset(); const up = eio(seg(lt, 0.05, 0.75));
      hero.hips.position.y = lerp(0.66, 0.93, up);
      hero.pose({ hipL: [lerp(86, 10, up), 0, 3], knL: [lerp(88, 4, up), 0, 0], hipR: [lerp(86, -8, up), 0, -3], knR: [lerp(88, 6, up), 0, 0], spine: [lerp(8, 2, up), 0, 0], head: [lerp(3, -2, up), 0, 0], lid: -0.1, look: [0, 0], shL: [lerp(26, 2, up), 0, 8], elL: lerp(34, 8, up), shR: [lerp(26, 2, up), 0, -8], elR: lerp(34, 8, up) });
      hero.walk ? null : null;
      cam.position.copy(lerpV(V3(1.15, 1.5, 3.3), V3(0.95, 1.42, 2.9), eio(lt / d))); cam.lookAt(V3(0.1, 1.0, -0.1));
      kitchenRender(cam.position.distanceTo(V3(0.1, 1.2, -0.15)), { aperture: 0.004 }); blit();
      const a = eob(seg(lt, 0.45, 0.7));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(430, 1150); ctx.lineTo(505, 1225); ctx.lineTo(660, 1050); ctx.stroke(); ctx.restore();
      }
      pill('EVERY 30 MIN', 540, 180, eob(seg(lt, 0.5, 0.75)), '#7BE3A4', 'rgba(8,16,12,0.86)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.45, 'pop', { gain: 0.4 }); }

  // 12 - end card: face to camera, the question (captions carry it)
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'end card: face to camera, direct question', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-2, 0, 0], lid: 0.06, look: [0, 0], shL: [2, 0, 6], shR: [2, 0, -6], elL: 8, elR: 8 });
      cam.position.copy(lerpV(V3(0.0, 1.52, 1.4), V3(0.05, 1.54, 1.2), eio(lt / d))); cam.lookAt(0.1, 1.48, -0.15);
      kitchenRender(cam.position.distanceTo(V3(0.1, 1.5, -0.15))); blit();
      pill('STAND UP', 540, 1220, eob(seg(lt, 0.25, 0.55)) * 0.9, '#7BE3A4', 'rgba(8,16,12,0.8)', 52);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slam', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
