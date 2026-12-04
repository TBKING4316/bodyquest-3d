// WHAT HAPPENS IF YOU DRINK ONLY COLD WATER? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) } : render the 3D frame with E.render(...), call blit() to put it on the
// 2D canvas, then draw 2D overlays (labels, pills, thermometers, numbers). The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Boschmann 2003 (JCEM, PMID 14671205), Brown 2006 (PMID 16822824), Charriere 2015 (PMID 26690288);
// physics: 500 g from 4 C to 37 C = 33 kcal/kg/C * 0.5 kg = about 16.5 kcal.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

// a cold glass of water: open glass shell, water body, three ice cubes, a frosted band
function buildGlass() {
  const g = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: '#BFE9F7', transparent: true, opacity: 0.38, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.047, 0.17, 40, 1, true), shell); cup.position.y = 0.085; g.add(cup);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.008, 40), shell); base.position.y = 0.004; g.add(base);
  const frosted = new THREE.MeshPhysicalMaterial({ color: '#EAFBFF', transparent: true, opacity: 0.5, roughness: 0.85, depthWrite: false });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0585, 0.056, 0.05, 40, 1, true), frosted); band.position.y = 0.115; g.add(band);
  // rim ring so the glass edge reads even against a pale worktop
  const rimM = new THREE.MeshPhysicalMaterial({ color: '#DFF5FF', transparent: true, opacity: 0.85, roughness: 0.05, clearcoat: 1, depthWrite: false });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0035, 10, 40), rimM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.17; g.add(rim);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.046, 0.105, 40),
    new THREE.MeshPhysicalMaterial({ color: '#2E9CC4', transparent: true, opacity: 0.92, roughness: 0.06, clearcoat: 1, emissive: '#0B4F66', emissiveIntensity: 0.35 }));
  water.position.y = 0.062; g.add(water);
  const ice = new THREE.MeshPhysicalMaterial({ color: '#E4FAFF', transparent: true, opacity: 0.9, roughness: 0.04, clearcoat: 1, emissive: '#8FD8EA', emissiveIntensity: 0.15 });
  for (const [x, y, z, r, s] of [[0.018, 0.09, 0.008, 0.4, 0.020], [-0.02, 0.075, -0.012, 1.1, 0.018], [0.004, 0.045, 0.016, 2.1, 0.016]]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), ice); c.position.set(x, y, z); c.rotation.set(r, r * 1.7, r * 0.6); g.add(c);
  }
  // condensation beads on the outside of the glass
  const drop = new THREE.MeshPhysicalMaterial({ color: '#EAF8FF', transparent: true, opacity: 0.32, roughness: 0.15, clearcoat: 1 });
  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996, yy = 0.01 + (i % 20) / 20 * 0.155, rr = 0.0535 + yy * 0.02;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.0009 + (i % 3) * 0.0004, 8, 6), drop);
    d.position.set(Math.cos(a) * rr, yy, Math.sin(a) * rr); d.scale.y = 1.4; g.add(d);
  }
  return g;
}

// a dark slate board behind the glass: a pale glass on a cream worktop has almost no contrast
function buildBoard() {
  const g = new THREE.Group();
  const slate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.5, 0.02), new THREE.MeshStandardMaterial({ color: '#22323C', roughness: 0.9 }));
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.54, 0.014), new THREE.MeshStandardMaterial({ color: '#8A6A45', roughness: 0.75 }));
  rim.position.z = -0.014; g.add(rim); g.add(slate);
  return g;
}

// a slice of bread (for the "one bite" comparison shot)
function buildBread() {
  const g = new THREE.Group();
  const crumb = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.098, 0.024), new THREE.MeshStandardMaterial({ color: '#E9C88E', roughness: 0.92 }));
  const crustM = new THREE.MeshStandardMaterial({ color: '#A9652F', roughness: 0.78 });
  const crust = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.112, 0.018), crustM); crust.position.z = -0.008;
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.017, 0.027), crustM); top.position.y = 0.056;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.017, 0.027), crustM); bot.position.y = -0.056;
  g.add(crust, top, bot, crumb);
  for (const [x, y] of [[-0.030, 0.016], [0.026, -0.026], [0.038, 0.020]]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 6), new THREE.MeshStandardMaterial({ color: '#C6A063', roughness: 1 }));
    h.position.set(x, y, 0.0125); h.scale.z = 0.3; g.add(h);
  }
  return g;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 };
  const GLOOK = { aperture: 0.0045, maxblur: 0.014, bloom: 0.28, bloomThreshold: 0.5, exposure: 0.82 };
  const WARM = new THREE.Color('#FF9A4D');

  // -- the worlds ------------------------------------------------------------------------------------
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  const glass = buildGlass(); K.scene.add(glass);
  const board = buildBoard(); board.visible = false; K.scene.add(board);
  const bread = buildBread(); bread.visible = false; K.scene.add(bread);
  const CYAN = new THREE.Color('#4FD1E8');
  const chest = (h, k) => h.parts[0].scale.set(1 + 0.03 * k, 1 + 0.012 * k, 1 + 0.08 * k);
  const reset = () => { hero.pose({}); chest(hero, 0); xh.pose({}); chest(xh, 0); xmat.uniforms.uCol.value.copy(CYAN); board.visible = false; hero.group.visible = true; };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const xrayRender = (focus, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);
  const putGlass = (x, y, z) => { glass.position.set(x, y, z); glass.visible = true; };
  const putBoard = (x = 0.16, y = 1.215, z = -1.66) => { board.position.set(x, y, z); board.visible = true; };
  const putBread = (x, y, z) => { bread.position.set(x, y, z); bread.visible = true; };

  // the swallow stream inside the x-ray body (organ-local, from throat down to the stomach)
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.26, 12),
    new THREE.MeshBasicMaterial({ color: '#8FE6FF', transparent: true, opacity: 0.9 }));
  I.group.add(stream); stream.visible = false;

  // 1 - HOOK: face close-up, he is shivering; the glass is already in his hand (out of focus, foreground)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'extreme close-up: cold, shivering, only cold water', draw(lt, d, t, blit) {
      reset(); putGlass(0.2, 1.02, -0.12); glass.scale.setScalar(1.6); bread.visible = false;
      const k = eo(seg(lt, 0.1, 0.7)), sh = Math.sin(lt * 22) * 0.5 * k;
      hero.pose({ head: [-4 + sh, 2, 1.2 * sh], spine: [-2, 0, 0], lid: lerp(0.05, -0.35, k), look: [0, -2], shL: [6, 0, 5], shR: [6, 0, 5] });
      chest(hero, 0.35);
      cam.position.copy(lerpV(V3(0.06, 1.70, 0.62), V3(0.02, 1.68, 0.34), eio(lt / d))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.005 }); blit();
      pill('ONLY COLD WATER', 540, 300, eob(seg(lt, 0.2, 0.5)), '#9BE8FF', 'rgba(6,22,32,0.84)', 56);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sizzle', { gain: 0.35, dur: 1.0 }); }

  // 2 - every glass makes the body work (macro: the full glass, condensation, a slow push-in)
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'macro: full cold glass, water surface shaking', draw(lt, d, t, blit) {
      reset(); glass.scale.setScalar(1); putGlass(0.16, 0.955, -1.52); bread.visible = false; putBoard();
      glass.rotation.y = 0.18 + 0.05 * Math.sin(lt * 1.4);
      const wob = 1 + 0.012 * Math.sin(lt * 9);
      glass.children[4].scale.set(wob, 1, wob);
      cam.position.copy(lerpV(V3(0.46, 1.18, -0.96), V3(0.36, 1.12, -1.06), eio(lt / d))); cam.lookAt(0.16, 1.01, -1.52);
      kitchenRender(cam.position.distanceTo(V3(0.16, 1.01, -1.52)), { ...GLOOK, aperture: 0.006 }); blit();
      const a = eob(seg(lt, 0.25, 0.55));
      pill('BODY WORK \u2191', 540, 300, a, '#FFD43B', 'rgba(12,14,20,0.82)', 58);
      // tiny calorie counter on the counter
      if (a > 0) { ctx.save(); ctx.globalAlpha = a * 0.9; ctx.textAlign = 'center'; ctx.font = '800 34px Inter'; ctx.fillStyle = '#7B8A93'; ctx.fillText('EFFORT: +1 GLASS', 540, 1690); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'plop', { gain: 0.4 }); }

  // 3 - ice-cold water arrives near zero (macro: ice cubes, thermometer - the number 0 C)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'macro: ice cubes in the glass, thermometer at ~0 C', draw(lt, d, t, blit) {
      reset(); glass.scale.setScalar(1.25); putGlass(0.14, 0.955, -1.5); bread.visible = false; putBoard(0.14);
      glass.rotation.y = -0.22 + 0.04 * Math.sin(lt * 1.2);
      cam.position.copy(lerpV(V3(-0.06, 1.13, -1.0), V3(0.0, 1.08, -1.1), eio(lt / d))); cam.lookAt(0.14, 1.03, -1.5);
      kitchenRender(cam.position.distanceTo(V3(0.14, 1.03, -1.5)), { ...GLOOK, aperture: 0.0055 }); blit();
      const a = eob(seg(lt, 0.15, 0.4));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        // thermometer bar, left edge
        ctx.fillStyle = 'rgba(8,11,16,0.82)'; ctx.beginPath(); ctx.roundRect(90, 470, 190, 700, 40); ctx.fill();
        ctx.fillStyle = '#16303E'; ctx.beginPath(); ctx.roundRect(150, 540, 70, 540, 35); ctx.fill();
        const lvl = 0.10;
        ctx.fillStyle = '#6FDFFF'; ctx.beginPath(); ctx.roundRect(150, 540 + 540 * (1 - lvl), 70, 540 * lvl, 35); ctx.fill();
        ctx.textAlign = 'center'; ctx.fillStyle = '#9BE8FF'; ctx.font = '900 44px Inter'; ctx.fillText('0\u00B0C', 185, 1300);
        ctx.restore();
      }
      pill('NEAR ZERO', 620, 300, eob(seg(lt, 0.5, 0.8)), '#9BE8FF', 'rgba(6,22,32,0.84)', 56);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock', { gain: 0.45 }); }

  // 4 - the body has to warm it to 37 (x-ray: the blue stream lands, the stomach glows warm)
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'x-ray chest: cold water stream into the stomach, core 37 C', draw(lt, d, t, blit) {
      reset(); chest(xh, 0.7); xh.pose({ head: [2, -4, 0] });
      const k = eio(seg(lt, 0.1, d - 0.2));
      stream.visible = true; stream.scale.y = Math.max(0.02, k); stream.position.set(0.01, 0.20 + 0.13 * k, 0.02);
      cam.position.copy(lerpV(V3(0.5, 1.5, 1.5), V3(0.24, 1.4, 1.0), eio(lt / d))); cam.lookAt(0, 1.3, 0);
      xrayRender(cam.position.distanceTo(V3(0, 1.3, 0))); blit();
      const [sx, sy] = screen(I.stomach.getWorldPosition(V3(0, 0, 0)), cam);
      const warm = ctx.createRadialGradient(sx, sy, 10, sx, sy, 240);
      warm.addColorStop(0, `rgba(255,150,70,${0.35 * k})`); warm.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = warm; ctx.fillRect(sx - 240, sy - 240, 480, 480);
      label('STOMACH', 250, 1130, sx, sy, eob(seg(lt, 0.3, 0.55)));
      pill('CORE 37\u00B0C', 540, 300, eob(seg(lt, 0.55, 0.8)), '#FFB07A', 'rgba(20,10,6,0.84)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'gulp', { gain: 0.6 }); cue(st + 0.4, 'sizzle', { gain: 0.3, dur: 1.2 }); }

  // 5 - that glass costs about sixteen calories (macro: 16 kcal stamp over the glass)
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'macro: the glass with a 16 kcal stamp, water level drops', draw(lt, d, t, blit) {
      reset(); glass.scale.setScalar(1.15); putGlass(0.1, 0.955, -1.45); bread.visible = false; putBoard(0.12);
      const drop = eio(clamp(lt / d)); glass.children[4].scale.set(1, 1 - 0.12 * drop, 1); glass.children[4].position.y = 0.062 - 0.006 * drop;
      cam.position.copy(lerpV(V3(0.52, 1.18, -0.92), V3(0.40, 1.10, -1.02), eio(lt / d))); cam.lookAt(0.1, 1.0, -1.45);
      kitchenRender(cam.position.distanceTo(V3(0.1, 1.0, -1.45)), { ...GLOOK, aperture: 0.005 }); blit();
      const a = eob(seg(lt, 0.15, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(8,11,16,0.84)'; ctx.beginPath(); ctx.roundRect(180, 480, 720, 260, 48); ctx.fill();
        ctx.font = '900 130px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('\u224816', 420, 600);
        ctx.font = '900 62px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('KCAL', 720, 612);
        ctx.font = '800 38px Inter'; ctx.fillStyle = '#9FB2BD'; ctx.fillText('TO WARM ONE BIG GLASS', 540, 692);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.45 }); }

  // 6 - cold water revs metabolism even harder (x-ray: warm glow + a gauge that nudges up)
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'x-ray torso: body heat glow, metabolism gauge rises a little', draw(lt, d, t, blit) {
      reset(); chest(xh, 0.6); xh.pose({ head: [1, 6, 0] });
      const k = eio(clamp((lt - 0.3) / Math.max(0.4, d - 0.8)));
      xmat.uniforms.uCol.value.copy(CYAN).lerp(WARM, 0.35 * k);
      cam.position.copy(lerpV(V3(-0.45, 1.55, 1.35), V3(-0.2, 1.46, 1.0), eio(lt / d))); cam.lookAt(0, 1.32, 0);
      xrayRender(cam.position.distanceTo(V3(0, 1.32, 0)), { bloom: 0.65 }); blit();
      const [sx, sy] = screen(V3(0, 1.3, 0), cam);
      ctx.save(); ctx.globalAlpha = 0.28 * k;
      const gl = ctx.createRadialGradient(sx, sy, 20, sx, sy, 420);
      gl.addColorStop(0, 'rgba(255,140,60,0.9)'); gl.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = gl; ctx.fillRect(sx - 420, sy - 420, 840, 840); ctx.restore();
      // gauge, right edge
      const a = eob(seg(lt, 0.2, 0.5));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(8,11,16,0.84)'; ctx.beginPath(); ctx.roundRect(800, 460, 220, 720, 44); ctx.fill();
        ctx.fillStyle = '#16303E'; ctx.beginPath(); ctx.roundRect(855, 540, 60, 560, 30); ctx.fill();
        const lvl = 0.22 + 0.30 * k;
        ctx.fillStyle = '#FFB06A'; ctx.beginPath(); ctx.roundRect(855, 540 + 560 * (1 - lvl), 60, 560 * lvl, 30); ctx.fill();
        ctx.textAlign = 'center'; ctx.fillStyle = '#FFD0A6'; ctx.font = '900 40px Inter'; ctx.fillText('METAB.', 910, 1290);
        ctx.restore();
      }
      pill('REVS UP', 540, 300, eob(seg(lt, 0.45, 0.7)), '#FFB06A', 'rgba(20,10,6,0.84)', 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { gain: 0.35 }); }

  // 7 - sound like a free diet hack? (face: a hopeful smirk, the question lands)
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'face: hopeful half-smile, the diet-hack question', draw(lt, d, t, blit) {
      reset(); glass.visible = false; bread.visible = false;
      const k = eio(clamp(lt / d));
      hero.pose({ head: [-3, 5, -2], spine: [1, 0, 0], lid: 0.18, look: [3, 0], shL: [3, 0, 4], shR: [3, 0, 4] });
      chest(hero, 0.3);
      cam.position.copy(lerpV(V3(0.34, 1.68, 0.6), V3(0.28, 1.66, 0.4), eio(k))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      pill('FREE DIET HACK?', 540, 300, eob(seg(lt, 0.15, 0.45)), '#FFD43B', 'rgba(12,14,20,0.84)', 52);
      if (k > 0.4) { ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.textAlign = 'center'; ctx.font = '900 96px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('?', 830, 470); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 }); }

  // 8 - sixteen calories is one bite of food (macro: the glass and one slice of bread, equals sign)
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'macro: glass = one slice of bread, 16 kcal each', draw(lt, d, t, blit) {
      reset(); glass.scale.setScalar(0.95); putGlass(0.0, 0.955, -1.42); putBread(0.13, 1.012, -1.43); putBoard(0.06, 1.22, -1.66);
      hero.group.visible = false;
      bread.rotation.y = -0.24;
      cam.position.copy(lerpV(V3(0.14, 1.30, -0.54), V3(0.11, 1.26, -0.60), eio(lt / d))); cam.lookAt(0.065, 1.0, -1.42);
      kitchenRender(cam.position.distanceTo(V3(0.065, 1.0, -1.42)), { ...GLOOK, aperture: 0.0035, exposure: 0.86 }); blit();
      const a = eob(seg(lt, 0.2, 0.5));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 120px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('=', 540, 930);
        ctx.font = '800 40px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('ONE BITE', 540, 1600);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'thud', { gain: 0.4 }); }

  // 9 - your body already burns thousands a day (big number over the x-ray body)
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'x-ray body: 2,000 kcal a day card', draw(lt, d, t, blit) {
      reset(); chest(xh, 0.5); xh.pose({ head: [2, 8, 0] });
      cam.position.copy(lerpV(V3(0.5, 1.55, 1.7), V3(0.24, 1.44, 1.3), eio(lt / d))); cam.lookAt(0, 1.4, 0);
      xrayRender(cam.position.distanceTo(V3(0, 1.4, 0)), { exposure: 0.85 }); blit();
      const k = eob(seg(lt, 0.15, 0.5));
      if (k > 0) {
        ctx.save(); ctx.globalAlpha = k;
        ctx.fillStyle = 'rgba(8,11,16,0.82)'; ctx.beginPath(); ctx.roundRect(100, 540, 880, 600, 52); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 196px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('2,000', 540, 720);
        ctx.font = '900 62px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('KCAL BURNED', 540, 842);
        ctx.font = '800 46px Inter'; ctx.fillStyle = '#B9C6CF'; ctx.fillText('EVERY SINGLE DAY', 540, 928);
        ctx.font = '800 40px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('JUST TO STAY ALIVE', 540, 1000);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slam', { gain: 0.5 }); }

  // 10 - so cold water won't hurt you (face: relaxed, a green check)
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'face: relaxed nod, green check', draw(lt, d, t, blit) {
      reset(); glass.visible = false; bread.visible = false;
      hero.pose({ head: [1, 2, 0], spine: [1, 0, 0], lid: 0.12, look: [0, 0] });
      chest(hero, 0.4 + 0.15 * Math.sin(lt * 3.2));
      cam.position.copy(lerpV(V3(0.0, 1.66, 0.7), V3(0.02, 1.64, 0.5), eio(lt / d))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE)); blit();
      const a = eob(seg(lt, 0.15, 0.45));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#67E29B'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(150, 330); ctx.lineTo(215, 396); ctx.lineTo(352, 216); ctx.stroke(); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'sparkle', { gain: 0.4 }); }

  // 11 - but it won't change your body either (flat line, no change)
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'face: flat, a flat line overlay = no change', draw(lt, d, t, blit) {
      reset(); glass.visible = false; bread.visible = false;
      hero.pose({ head: [0, -3, 0], spine: [0, 0, 0], lid: 0.05, look: [0, 0] });
      chest(hero, 0.3);
      cam.position.copy(lerpV(V3(0.08, 1.65, 0.66), V3(0.06, 1.63, 0.52), eio(lt / d))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE)); blit();
      const a = eob(seg(lt, 0.15, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#C9D6DD'; ctx.lineWidth = 16; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(160, 1720); ctx.lineTo(920, 1720); ctx.stroke();
        ctx.textAlign = 'center'; ctx.font = '900 54px Inter'; ctx.fillStyle = '#C9D6DD'; ctx.fillText('NO CHANGE', 540, 1640);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock', { gain: 0.4 }); }

  // 12 - tiny burn. zero magic. (end card over the hero)
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'end card: tiny burn / zero magic, looks at camera', draw(lt, d, t, blit) {
      reset(); glass.visible = false; bread.visible = false;
      const k = eio(clamp(lt / d));
      hero.pose({ head: [-2, 0, 0], spine: [0, 0, 0], lid: -0.05, look: [0, -1] });
      chest(hero, 0.35);
      cam.position.copy(lerpV(V3(0.04, 1.62, 0.9), V3(0.0, 1.6, 0.6), eio(k))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE)); blit();
      const a = eob(seg(lt, 0.1, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 112px Inter'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#111111';
        ctx.strokeText('\u224816 KCAL', 540, 320); ctx.fillStyle = '#FFD43B'; ctx.fillText('\u224816 KCAL', 540, 320);
        ctx.strokeText('PER GLASS.', 540, 1690); ctx.fillStyle = '#FFFFFF'; ctx.fillText('PER GLASS.', 540, 1690);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slam', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
