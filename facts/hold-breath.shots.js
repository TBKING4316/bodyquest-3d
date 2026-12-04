// WHAT HAPPENS IF YOU HOLD YOUR BREATH TOO LONG? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) } : render the 3D frame with E.render(...), call blit() to put it on the
// 2D canvas, then draw 2D overlays (labels, pills, water, stat card). The camera moves in EVERY shot.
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

// underwater: cold blue water + a soft surface glow + rising bubbles, drawn over the 3D frame
function water(k, lt) {
  if (k <= 0) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0E3E5C'); g.addColorStop(0.55, '#06202F'); g.addColorStop(1, '#01090E');
  ctx.globalAlpha = 0.58 * k; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const gl = ctx.createRadialGradient(540, -180, 60, 540, -180, 1500);
  gl.addColorStop(0, 'rgba(150,235,255,0.30)'); gl.addColorStop(0.45, 'rgba(110,200,235,0.10)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = k; ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.20 * k; ctx.fillStyle = 'rgba(190,240,255,0.5)';
  for (let i = 0; i < 40; i++) { const px = (i * 271 + lt * 9) % W, py = (i * 431 + lt * 14) % H, r = 1.5 + (i % 4) * 1.2; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 0.62 * k;
  for (let i = 0; i < 26; i++) {
    const ph = (lt * 0.30 + i * 0.137) % 1, bx = 60 + ((i * 173) % 960) + Math.sin(ph * 7 + i) * 14, by = H * (1.08 - ph * 1.1), r = 5 + (i % 6) * 4;
    ctx.strokeStyle = 'rgba(190,240,255,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(220,250,255,0.22)'; ctx.beginPath(); ctx.arc(bx - r * 0.3, by - r * 0.35, r * 0.28, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, focus: 3.2 };

  // -- the world ------------------------------------------------------------------------------------
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  const VS = SETS.vessel(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const chest = (h, k) => h.parts[0].scale.set(1 + 0.03 * k, 1 + 0.012 * k, 1 + 0.08 * k);          // inhale 0..1
  const lungs = (k) => I.lungs.forEach((l) => l.scale.set(1 + 0.12 * k, 1 + 0.1 * k, 1 + 0.12 * k));
  const reset = () => { hero.pose({}); chest(hero, 0); xh.pose({}); chest(xh, 0); lungs(0); I.heart.scale.setScalar(1); xmat.uniforms.uCol.value.copy(CYAN); };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);

  // 1 - HOOK: extreme close-up, eyes wide, the body gives no warning (camera pushes in)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'extreme close-up: holding, eyes wide, no warning', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0.15, 1.0));
      hero.pose({ head: [-6 * k, 3, 1.5 * Math.sin(lt * 2.2)], spine: [-2 * k, 0, 0], lid: lerp(0, -0.4, k), look: [0, -3 * k], shL: [4, 0, 5], shR: [4, 0, 5] });
      chest(hero, 1);
      cam.position.copy(lerpV(V3(0.34, 1.72, 0.52), V3(0.24, 1.69, 0.16), eio(lt / d))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      pill('NO WARNING', 540, 300, eob(seg(lt, 0.35, 0.65)), '#FF5A5A', 'rgba(12,14,20,0.82)', 62);
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'thud', { gain: 0.4 }); }

  // 2 - the stakes: underwater, that silence kills (blue water rises, bubbles)
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'kitchen hero under rising blue water, bubbles', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [3, -4, 0], lid: -0.1, look: [4, 0], shL: [6, 0, 7], shR: [6, 0, 7] }); chest(hero, 1);
      const a = lerp(0.5, 0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.0, 1.56 - 0.1 * eio(lt / d), -0.6 + Math.cos(a) * 2.0); cam.lookAt(0.1, 1.43, -0.6);
      kitchenRender(2.1); blit(); water(eio(seg(lt, 0.1, 1.1)), lt);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: cut(2) - st }); }

  // 3 - carbon dioxide builds in the blood (inside the vessel: CO2 bubbles appear)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'vessel macro: CO2 bubbles begin to fill the blood', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); VS.update(t, -lt * 1.5, 0.18 + 0.55 * k, 0.15 * k);
      cam.position.set(Math.sin(lt) * 0.08, 0, -lt * 1.5); cam.lookAt(0.12, -0.06, -lt * 1.5 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('CO\u2082 \u2191', 540, 330, eob(seg(lt, 0.15, 0.4)) * (1 + 0.05 * Math.sin(lt * 7)), '#C9D6DD');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: cut(3) - st, gain: 0.8 }); }

  // 4 - that gas, not the missing oxygen, drives the urge (x-ray: O2 still fine, CO2 rising)
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'x-ray chest: lungs full, O2 still OK, CO2 rising', draw(lt, d, t, blit) {
      reset(); lungs(1 + Math.sin(lt * 3) * 0.04); chest(xh, 1); xh.pose({ head: [3, -5, 0] });
      cam.position.copy(lerpV(V3(0.55, 1.5, 1.6), V3(0.28, 1.42, 1.05), eio(lt / d))); cam.lookAt(0, 1.33, 0);
      E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.33, 0)) }); blit();
      const [lx, ly] = screen(V3(-0.13, 1.3, 0.06), cam);
      label('O\u2082 STILL OK', 300, 470, lx, ly, eob(seg(lt, 0.2, 0.45)));
      pill('CO\u2082 RISING', 540, 1210, eob(seg(lt, 0.55, 0.8)), '#FFB4A8', 'rgba(12,14,20,0.82)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.45 }); }

  // 5 - the diaphragm jerks, the chest pulls (x-ray 3/4, repeated spasms)
  { const st = cut(4), P = 0.6, twitch = (lt) => { const c = (lt - 0.2) % P; return lt < 0.2 ? 0 : Math.exp(-c * 14) * (c >= 0 ? 1 : 0); };
    add({ id: 'S05', at: st, note: 'diaphragm spasms: lungs jerk, body jolts', draw(lt, d, t, blit) {
      reset(); const j = twitch(lt); chest(xh, 1 + j * 0.8); lungs(1 + j * 1.1); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.2);
      xh.pose({ spine: [6 * j, 0, 0], head: [4 * j, -14, 0], lid: -0.3 });
      cam.position.copy(lerpV(V3(1.25, 1.35, 1.05), V3(0.95, 1.3, 0.8), eio(lt / d))); cam.lookAt(0, 1.25, 0);
      E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.25, 0)) }); blit();
      const [lx, ly] = screen(V3(0.02, 1.2, 0.08), cam); label('DIAPHRAGM', 330, 1130, lx, ly, eob(seg(lt, 0.25, 0.5)));
    } });
    cue(st, 'whoosh'); for (let k = 0; st + 0.2 + k * P < cut(5); k++) cue(st + 0.2 + k * P, 'thud', { gain: 0.45 }); }

  // 6 - the heart slows to ration oxygen (heart close-up, beats spreading out)
  { const st = cut(5), end = cut(6), beats = []; let bt = 0.15, gap = 0.48; while (st + bt < end) { beats.push(bt); bt += gap; gap = Math.min(1.0, gap * 1.2); }
    const pulse = (lt) => beats.reduce((a, b) => Math.max(a, lt >= b ? Math.exp(-(lt - b) * 9) : 0), 0);
    add({ id: 'S06', at: st, note: 'heart close-up, beats slow down', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(1); const p = pulse(lt); I.heart.scale.setScalar(1 + p * 0.16); I.heart.material.emissiveIntensity = 0.18 + p * 0.8;
      const H0 = V3(0.025, 1.41, 0.07); cam.position.copy(lerpV(V3(0.25, 1.48, 0.62), V3(0.12, 1.44, 0.42), eio(lt / d))); cam.lookAt(H0);
      E.render(X.scene, cam, { ...XLOOK, bloom: 0.6, focus: cam.position.distanceTo(H0), aperture: 0.004 }); blit();
      pill('HEART RATE \u2193', 540, 330, eob(seg(lt, 0.2, 0.45)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); beats.forEach((b) => cue(st + b, 'heartbeat')); }

  // 7 - but the oxygen keeps falling (vessel darkens, cells dim)
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'vessel macro: blood darkens, oxygen falling', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); VS.update(t, -lt * 1.9, 0.75, 0.35 + 0.55 * k);
      cam.position.set(Math.sin(lt * 1.3) * 0.1, 0, -lt * 1.9); cam.lookAt(0.12, -0.05, -lt * 1.9 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('O\u2082 \u2193', 540, 330, eob(seg(lt, 0.1, 0.3)), '#9FD8E8');
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: cut(7) - st, gain: 0.5 }); }

  // 8 - the brain shuts you down before it starves (x-ray head, cyan drains)
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'x-ray head: cyan drains out of the body', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(0.9); const k = eio(clamp(lt / d)); xmat.uniforms.uCol.value.copy(CYAN).lerp(new THREE.Color('#1B3A44'), 0.75 * k);
      xh.pose({ head: [6 * k, -6, 3 * k], lid: -0.2 + 0.7 * k });
      cam.position.copy(lerpV(V3(0.5, 1.62, 1.25), V3(0.28, 1.58, 0.85), eio(lt / d))); cam.lookAt(0, 1.55, 0);
      E.render(X.scene, cam, { ...XLOOK, exposure: 1 - 0.45 * k, focus: cam.position.distanceTo(V3(0, 1.55, 0)) }); blit();
      pill('BRAIN: O\u2082 LOW', 540, 1210, eob(seg(lt, 0.25, 0.5)), '#FFB4A8', 'rgba(12,14,20,0.82)', 58);
      blackout(seg(lt, 0.55, d) * 0.85);
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'slide', { dur: 1.0, gain: 0.6 }); }

  // 9 - you go limp, your mouth opens, you breathe again (face drops, chest rises)
  { const st = cut(8), off = 0.9;
    add({ id: 'S09', at: st, note: 'face: head drops, mouth opens, automatic breath', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, 0.15, off)); const br = eo(seg(lt, off + 0.25, d));
      // near-frontal: a 34 deg head turn this close put the eyeball outside the cheek (2026-12-04 QA fail)
      hero.pose({ head: [11 * k, 8 * k, 4 * k], spine: [4 * k, 0, 1.5 * k], lid: -0.05, look: [0, 0] });
      chest(hero, 0.45 - 0.35 * k + br * 0.75);
      cam.position.copy(lerpV(V3(-0.16, 1.72, 1.12), V3(-0.10, 1.62, 0.92), eio(lt / d))); cam.lookAt(V3(0.1, 1.61 - 0.045 * k, -0.6));
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.002 }); blit();
      blackout(0.3 * (1 - br));
    } });
    cue(st, 'whoosh'); cue(st + off + 0.25, 'inhale', { dur: 1.1 }); }

  // 10 - underwater, that first breath is water (blue floods back in)
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'limp hero underwater, the first breath is water', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, 0, 0.5)); hero.pose({ head: [18, 14, 6], spine: [10, 0, 2], lid: 0.0, look: [0, 0] }); chest(hero, 0.2);
      cam.position.copy(lerpV(V3(0.34, 1.84, 1.72), V3(0.26, 1.72, 1.32), eio(lt / d))); cam.lookAt(V3(0.08, 1.46, -0.6));
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.002, exposure: 0.55 }); blit(); water(0.75 + 0.2 * k, lt);
      pill('WATER', 540, 1210, eob(seg(lt, 0.2, 0.45)), '#9BE8FF', 'rgba(4,18,28,0.82)', 62);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: cut(10) - st }); }

  // 11 - hyperventilating clears the CO2 (fast breathing, the gauge empties)
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'kitchen: fast breathing, CO2 gauge drains', draw(lt, d, t, blit) {
      reset(); const br = 0.5 - 0.5 * Math.cos(lt * 9); chest(hero, br);
      hero.pose({ head: [2, -5 + Math.sin(lt * 4) * 2, 0], lid: -0.2, look: [5, 0], shL: [5, 0, 6 + 3 * br], shR: [5, 0, 6 + 3 * br] });
      cam.position.copy(lerpV(V3(0.55, 1.64, 0.58), V3(0.35, 1.58, 0.3), eio(lt / d))); cam.lookAt(0.1, 1.55, -0.6);
      kitchenRender(0.9, { aperture: 0.004 }); blit();
      pill('FAST BREATHING', 540, 1210, eob(seg(lt, 0.25, 0.5)), '#9FD8E8', 'rgba(12,14,20,0.82)', 54);
    } });
    cue(st, 'whoosh');
    for (let k = 0; st + 0.2 + k * 0.7 < cut(11); k++) cue(st + 0.2 + k * 0.7, 'inhale', { dur: 0.35, gain: 0.4 }); }

  // 11b - and the carbon dioxide drains away (vessel macro insert on the word "carbon")
  { const st = Wd('carbon', 10) - 0.08;
    add({ id: 'S11b', at: st, note: 'vessel macro: CO2 bubbles drain out of the blood', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); VS.update(t, -lt * 1.4, 0.55 * (1 - k), 0.3);
      cam.position.set(Math.sin(lt) * 0.09, 0, -lt * 1.4); cam.lookAt(0.12, -0.05, -lt * 1.4 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('CO\u2082: EMPTY', 540, 330, eob(seg(lt, 0.12, 0.32)), '#9FD8E8');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: cut(11) - st, gain: 0.5 }); }
  // 12 - the alarm never fires, the blackout comes without warning (x-ray + blackout)
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'x-ray: no red alarm, straight to blackout', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(0.85); xh.pose({ head: [8, -8, 4], lid: 0.2 });
      cam.position.copy(lerpV(V3(-0.45, 1.62, 1.9), V3(-0.18, 1.6, 1.2), eio(lt / d))); cam.lookAt(0, 1.45, 0);
      E.render(X.scene, cam, { ...XLOOK, bloom: 0.45, focus: cam.position.distanceTo(V3(0, 1.45, 0)) }); blit();
      pill('NO ALARM', 540, 1210, eob(seg(lt, 0.15, 0.4)), '#C9D6DD', 'rgba(12,14,20,0.82)', 62);
      blackout(seg(lt, 0.7, d));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.6 }); }

  // 13 - the number: 16 deaths in New York State, 1988-2011 (data card over the x-ray body)
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'stat card: 16 deaths / 23 years / New York State', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(0.8); xh.pose({ head: [4, 6, 0] });
      cam.position.copy(lerpV(V3(0.4, 1.5, 1.75), V3(0.2, 1.45, 1.35), eio(lt / d))); cam.lookAt(0, 1.4, 0);
      E.render(X.scene, cam, { ...XLOOK, exposure: 0.8, focus: cam.position.distanceTo(V3(0, 1.4, 0)) }); blit();
      const k = eob(seg(lt, 0.15, 0.5));
      if (k > 0) {
        ctx.save(); ctx.globalAlpha = k;
        ctx.fillStyle = 'rgba(8,11,16,0.82)'; ctx.beginPath(); ctx.roundRect(100, 520, 880, 620, 52); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 210px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('16', 540, 700);
        ctx.font = '900 64px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('DEATHS', 540, 828);
        ctx.font = '800 46px Inter'; ctx.fillStyle = '#B9C6CF'; ctx.fillText('NEW YORK STATE, 1988-2011', 540, 920);
        ctx.font = '800 40px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('BREATH-HOLDING GAMES', 540, 990);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slam', { gain: 0.5 }); }

  // 14 - never hold your breath alone in water (back in the kitchen, looks at us, warning)
  { const st = cut(13);
    add({ id: 'S14', at: st, note: 'hero looks at camera, warning sign', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-2, 0, 0], lid: 0.05, look: [0, 0] }); chest(hero, 0.35);
      cam.position.copy(lerpV(V3(0.0, 1.62, 0.9), V3(0.05, 1.64, 0.55), eio(lt / d))); cam.lookAt(0.1, 1.6, -0.6);
      kitchenRender(cam.position.distanceTo(FACE)); blit();
      warning(838, 430, eob(seg(lt, 0.25, 0.55)) * 0.8);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slam', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
