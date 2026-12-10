// WHAT HAPPENS IF YOU SWALLOW A PILL WITHOUT WATER? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Sharma 2026 StatPearls pill-induced esophagitis (PMID 31747225); Kikendall 1999 J Clin Gastroenterol
// (PMID 10372925); Hey 1982 Br Med J (PMID 6816343); Channer & Roberts 1985 Clin Pharmacol Ther (PMID 3965238);
// Kadayifci 2004 Dis Esophagus (PMID 15230733).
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
function tube(points, r, mat, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, closed ? 128 : 64, r, 12, closed), mat);
}
function darkScene(bg = '#050A12') {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bg);
  s.fog = new THREE.Fog(bg, 4.0, 10.0);
  s.add(new THREE.HemisphereLight('#9FD9FF', '#04070D', 0.5));
  const key = new THREE.DirectionalLight('#DFF6FF', 1.25); key.position.set(1.6, 2.2, 2.6); s.add(key);
  const rim = new THREE.DirectionalLight('#4FD1E8', 0.85); rim.position.set(-2.2, 0.6, -2.0); s.add(rim);
  return s;
}

// ═════════════════════════ THE TORSO (x-ray: spine, ribs, esophagus, stomach, the pill) ═════════════════════════
function buildTorso() {
  const scene = darkScene('#04070E');
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0B2230', roughness: 0.34, metalness: 0.05, transparent: true, opacity: 0.10, emissive: '#0E4052', emissiveIntensity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  const bone = new THREE.MeshStandardMaterial({ color: '#BFE6F2', roughness: 0.55, emissive: '#1E5E74', emissiveIntensity: 0.16 });
  const tubeM = new THREE.MeshPhysicalMaterial({ color: '#123A48', roughness: 0.35, transparent: true, opacity: 0.34, emissive: '#2BC4E8', emissiveIntensity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const lumenM = new THREE.MeshBasicMaterial({ color: '#9BE8FF', transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false });
  const stomachM = new THREE.MeshPhysicalMaterial({ color: '#2E7F91', roughness: 0.42, transparent: true, opacity: 0.34, emissive: '#10606F', emissiveIntensity: 0.35, depthWrite: false });
  const pillM = new THREE.MeshStandardMaterial({ color: '#F4F1E8', roughness: 0.36, emissive: '#6A6250', emissiveIntensity: 0.3 });
  const bandM = new THREE.MeshStandardMaterial({ color: '#FFD43B', roughness: 0.4, emissive: '#8A6A00', emissiveIntensity: 0.6 });

  const group = new THREE.Group(); scene.add(group);

  // a faint glass torso so the scene reads as a body without clutter
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.66, 16, 40), glass);
  shell.position.y = 0.14; shell.scale.set(1.15, 1.0, 0.70); group.add(shell);

  // spine: one dim column, well behind the tube
  const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.80, 8, 18), bone);
  spine.position.set(0, 0.16, -0.17); group.add(spine);
  for (let i = 0; i < 9; i++) {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), bone);
    v.position.set(0, 0.53 - i * 0.092, -0.17); group.add(v);
  }

  // ribs: five full flattened rings around the cage (not loose arcs)
  for (let i = 0; i < 5; i++) {
    const y = 0.44 - i * 0.105, r = 0.185 + i * 0.016;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0068, 8, 44), bone);
    rib.position.set(0, y, -0.06); rib.rotation.set(Math.PI / 2 + 0.06, 0, 0);
    rib.scale.set(1.0, 0.62, 1.0); group.add(rib);
  }

  // esophagus: throat -> mid chest -> through the diaphragm -> stomach
  const pts = [V3(0, 0.62, 0.03), V3(0, 0.44, 0.02), V3(0, 0.22, 0.02), V3(0, -0.02, 0.02), V3(0.01, -0.22, 0.03), V3(0.05, -0.34, 0.03)];
  const eso = tube(pts, 0.050, tubeM); group.add(eso);
  const core = tube(pts, 0.020, lumenM); group.add(core);

  // stomach
  const stomach = new THREE.Mesh(new THREE.SphereGeometry(0.15, 36, 26), stomachM);
  stomach.position.set(0.10, -0.44, 0.01); stomach.scale.set(1.25, 1.0, 0.8); group.add(stomach);

  // the swallowed pill, sitting in the mid-esophagus
  const pillG = new THREE.Group(); pillG.position.set(0, 0.16, 0.03); group.add(pillG);
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.068, 8, 18), pillM); pillG.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.0305, 0.010, 8, 20), bandM); band.rotation.x = Math.PI / 2; pillG.add(band);

  // a hot spot on the wall behind the pill (shown once it starts to dissolve)
  const hot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshBasicMaterial({ color: '#FF4A4A', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  hot.position.set(0.02, 0.15, 0.055); group.add(hot);

  const point = new THREE.PointLight('#8BEEFF', 3.2, 5, 1.8); point.position.set(0.7, 0.5, 1.3); scene.add(point);
  return { scene, group, pillG, hot, stomach, eso, setHot(k) { hot.material.opacity = 0.85 * k; hot.scale.setScalar(0.8 + 0.5 * k); } };
}

// ═════════════════════════ THE LUMEN (macro: inside the esophagus, the pill on the wall) ═════════════════════════
function buildLumen() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#12060A');
  scene.fog = new THREE.Fog('#12060A', 1.1, 4.4);
  scene.add(new THREE.HemisphereLight('#FF9E9E', '#12030A', 0.35));

  const wallM = new THREE.MeshPhysicalMaterial({ color: '#8E2B36', roughness: 0.68, clearcoat: 0.32, clearcoatRoughness: 0.6, emissive: '#3A0710', emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const foldM = new THREE.MeshPhysicalMaterial({ color: '#A33944', roughness: 0.6, emissive: '#4A0A12', emissiveIntensity: 0.55 });
  const pillM = new THREE.MeshPhysicalMaterial({ color: '#F6F2E6', roughness: 0.32, clearcoat: 0.5, emissive: '#6A6250', emissiveIntensity: 0.22 });
  const bandM = new THREE.MeshStandardMaterial({ color: '#FFD43B', roughness: 0.42, emissive: '#8A6A00', emissiveIntensity: 0.6 });
  const causticM = new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const scarM = new THREE.MeshPhysicalMaterial({ color: '#D9C9B0', roughness: 0.8, emissive: '#6A5A40', emissiveIntensity: 0.18 });

  const group = new THREE.Group(); scene.add(group);

  // the tube we are inside (open cylinder down the z axis)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 5.6, 44, 1, true), wallM);
  barrel.rotation.x = Math.PI / 2; barrel.position.z = -2.4; group.add(barrel);
  // peristaltic folds
  const folds = [];
  for (let i = 0; i < 14; i++) {
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.294, 0.017, 10, 44), foldM);
    f.position.z = 0.30 - i * 0.42; group.add(f); folds.push(f);
  }

  // the stuck pill, lying flat against the lower wall
  const PB = V3(0.18, -0.20, -1.70);
  const pillG = new THREE.Group(); pillG.position.copy(PB); group.add(pillG);
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.075, 10, 24), pillM); cap.rotation.set(0, 0.35, Math.PI / 2 - 0.16); pillG.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.015, 10, 28), bandM); band.rotation.set(0, 0.35 + Math.PI / 2, 0); pillG.add(band);

  // caustic burn under the pill
  const caustic = new THREE.Mesh(new THREE.SphereGeometry(0.072, 26, 18), causticM);
  caustic.position.set(PB.x, PB.y - 0.055, PB.z + 0.015); caustic.scale.set(1.25, 0.30, 0.95); group.add(caustic);
  // the warm stomach glow at the far end of the tube (so the lumen never ends in a dead black hole)
  const far = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFD9AE', transparent: true, opacity: 0.8, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
  far.position.set(0, -0.02, -4.30); group.add(far);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16), new THREE.MeshBasicMaterial({ color: '#C97A3A', transparent: true, opacity: 0.22, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.position.copy(far.position); group.add(halo);

  // dissolving particles around the pill
  const parts = new THREE.Group(); group.add(parts);
  const partSeeds = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.004 + (i % 5) * 0.0022, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFE9B8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    parts.add(m); partSeeds.push([(i % 7) / 7, (i % 5) / 5, (i % 4) / 4]);
  }

  // a stricture: a ring of scar that narrows the tube
  const strict = new THREE.Group(); strict.position.z = -1.78; strict.scale.setScalar(0.001); group.add(strict);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.078, 16, 44), scarM); strict.add(ring);

  // the rare perforation: a dark tear with a red alarm glow (no gore)
  const perf = new THREE.Group(); perf.position.set(0.22, -0.23, -1.88); perf.visible = false; group.add(perf);
  const tear = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), new THREE.MeshBasicMaterial({ color: '#1A0206' })); perf.add(tear);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.070, 24), new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.z = 0.002; perf.add(glow);

  const key = new THREE.PointLight('#FFE6D8', 3.6, 8, 1.9); key.position.set(0.42, 0.40, 0.10); scene.add(key);
  const cool = new THREE.PointLight('#7FE8FF', 2.6, 7, 2.0); cool.position.set(-0.36, 0.05, -1.9); scene.add(cool);

  return {
    scene, group, pillG, caustic, parts, strict, perf, folds,
    setCaustic(k) { caustic.material.opacity = 0.92 * k; },
    setParts(k, lt) {
      parts.children.forEach((m, i) => { const s = partSeeds[i], p = (s[0] + lt * 0.5) % 1; m.position.set(PB.x + (s[1] - 0.5) * 0.26, PB.y + 0.02 + (s[2] - 0.5) * 0.14 + 0.09 * p, PB.z + (s[1] - 0.5) * 0.22); m.material.opacity = 0.85 * k * (1 - p); m.scale.setScalar(0.7 + 0.6 * Math.sin(Math.PI * p)); });
    },
    pulse(lt, k) { folds.forEach((f, i) => { f.scale.setScalar(1 + 0.035 * k * Math.sin(lt * 3.1 - i * 0.7)); }); },
    setStricture(k) { strict.scale.setScalar(Math.max(0.001, k)); },
  };
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.0032, maxblur: 0.01, bloom: 0.22 };
  const XLOOK = { aperture: 0.0018, bloom: 0.52, bloomThreshold: 0.42, vignette: 0.46 };
  const MLOOK = { aperture: 0.0038, maxblur: 0.014, bloom: 0.55, bloomThreshold: 0.5, vignette: 0.5 };

  // -- the live world ------------------------------------------------------------------------------
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#3E7CC9', pants: '#2B3550' });
  hero.hips.position.y = 0.93; hero.group.position.set(0.1, 0, -0.15); K.scene.add(hero.group);
  K.scene.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === 'd9534f') o.visible = false; });

  // a glass of water on the counter (the fix)
  const glass = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.155, 26, 1, true), new THREE.MeshPhysicalMaterial({ color: '#CFEFFF', roughness: 0.05, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide }));
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.105, 24), new THREE.MeshPhysicalMaterial({ color: '#7FD8F2', roughness: 0.12, transparent: true, opacity: 0.55, emissive: '#1F7FA0', emissiveIntensity: 0.3 }));
  water.position.y = -0.02; glass.add(cup, water);
  glass.position.set(0.52, 1.14, 0.22); glass.visible = false; K.scene.add(glass);

  const resetLive = () => { hero.hips.position.y = 0.93; hero.pose({}); hero.group.position.set(0.1, 0, -0.15); hero.group.rotation.set(0, 0, 0); glass.visible = false; };
  const liveRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.64, -0.15);

  // -- the anatomy worlds --------------------------------------------------------------------------
  const TOR = buildTorso();
  const LUM = buildLumen();

  // 1 - HOOK: the pill goes down dry, the throat has to push
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'hook: live close-up, head tipped back, a dry swallow, throat strain', draw(lt, d, t, blit) {
      resetLive(); const k = eio(seg(lt, 0.15, 0.75));
      hero.pose({ head: [lerp(-2, -16, k), lerp(0, 4, k), 0], lid: lerp(0.1, 0.55, k), look: [0, 0], spine: [lerp(0, -3, k), 0, 0], shL: [6, 0, 10], shR: [6, 0, -10] });
      const sw = Math.sin(lt * 5.2) * 0.012 * seg(lt, 0.6, 1.0);
      hero.group.position.y = sw;
      cam.position.copy(lerpV(V3(0.40, 1.68, 0.88), V3(0.26, 1.63, 0.62), eio(lt / d))); cam.lookAt(V3(0.10, 1.58, -0.15));
      liveRender(cam.position.distanceTo(V3(0.10, 1.58, -0.15)), { aperture: 0.0024, bloom: 0.3 }); blit();
      pill('NO WATER', 540, 250, eob(seg(lt, 0.1, 0.34)), '#FF8A8A', 'rgba(14,8,10,0.86)', 60);
      const [nx, ny] = screen(V3(0.10, 1.53, -0.02), cam); label('DRY SWALLOW', 300, 1120, nx, ny, eob(seg(lt, 0.55, 0.8)));
    } });
    cue(st, 'whoosh'); cue(st + 0.55, 'thud', { gain: 0.35 }); }

  // 2 - it should slide straight down; instead it sticks
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'x-ray torso: the pill travels the esophagus, then stalls in the middle', draw(lt, d, t, blit) {
      TOR.setHot(0); TOR.pillG.visible = true;
      const k = eio(seg(lt, 0.15, 0.62)), stall = eio(seg(lt, 0.55, 0.95));
      TOR.pillG.position.y = lerp(0.52, 0.16, k); TOR.pillG.scale.setScalar(lerp(0.85, 1.25, stall));
      TOR.pillG.rotation.z = 0.5 * stall;
      cam.position.copy(lerpV(V3(0.52, 0.36, 1.72), V3(0.30, 0.28, 1.38), eio(lt / d))); cam.lookAt(0, 0.12, 0);
      E.render(TOR.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0, 0.14, 0.02)) }); blit();
      pill('STUCK', 540, 250, eob(seg(lt, 0.5, 0.75)), '#FF8A8A', 'rgba(14,8,10,0.86)', 58);
      const [ex, ey] = screen(V3(0, 0.20, 0.04), cam); label('ESOPHAGUS', 300, 620, ex, ey, eob(seg(lt, 0.12, 0.36)));
      const [sx, sy] = screen(V3(0.10, -0.44, 0.02), cam); label('STOMACH', 780, 1300, sx, sy, eob(seg(lt, 1.35, 1.6)));
    } });
    cue(st, 'whoosh'); cue(st + 0.6, 'thud', { gain: 0.4 }); }

  // 3 - the tube is muscle; a stuck pill presses on the wall
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'lumen macro: the pill resting against the mucosal wall, folds squeezing', draw(lt, d, t, blit) {
      LUM.group.rotation.set(0, 0, 0); LUM.pillG.position.set(0.18, -0.20, -1.70); LUM.setCaustic(0); LUM.setParts(0.1, lt); LUM.setStricture(0.001); LUM.perf.visible = false;
      LUM.pulse(lt, 1);
      cam.position.copy(lerpV(V3(0.02, 0.03, 0.45), V3(0.0, 0.0, 0.15), eio(lt / d))); cam.lookAt(0.09, -0.02, -1.90);
      E.render(LUM.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(V3(0.18, -0.20, -1.70)) }); blit();
      pill('PRESSED ON THE WALL', 540, 246, eob(seg(lt, 0.2, 0.46)), '#FFD43B', 'rgba(12,14,20,0.86)', 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'sizzle', { dur: 1.4, gain: 0.22 }); }

  // 4 - then it starts to dissolve, right there
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'lumen macro: the pill dissolves against the tissue, particles drifting', draw(lt, d, t, blit) {
      LUM.group.rotation.set(0, 0, 0); LUM.setCaustic(0); LUM.setStricture(0.001); LUM.perf.visible = false;
      const k = eio(seg(lt, 0.05, d * 0.9));
      LUM.pillG.scale.setScalar(1 - 0.22 * k); LUM.pillG.position.y = -0.20 + 0.01 * k;
      LUM.setParts(0.35 + 0.65 * k, lt); LUM.pulse(lt, 0.6);
      cam.position.copy(lerpV(V3(-0.02, 0.02, 0.30), V3(0.0, -0.02, 0.05), eio(lt / d))); cam.lookAt(0.09, -0.04, -1.90);
      E.render(LUM.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(V3(0.18, -0.20, -1.70)) }); blit();
      pill('DISSOLVING', 540, 246, eob(seg(lt, 0.1, 0.34)), '#FFE9B8', 'rgba(12,14,20,0.86)', 54);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'sizzle', { dur: cut(4) - st, gain: 0.3 }); }

  // 5 - the numbers: 22% of tablet swallows still in the esophagus at 90 s
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'lumen macro + stat card 22% / 90 s, a timer ring fills', draw(lt, d, t, blit) {
      LUM.group.rotation.set(0, 0, 0); LUM.setCaustic(0.1); LUM.setStricture(0.001); LUM.perf.visible = false;
      LUM.setParts(0.6, lt); LUM.pulse(lt, 0.5); LUM.pillG.scale.setScalar(0.82);
      cam.position.copy(lerpV(V3(0.0, 0.0, 0.50), V3(0.0, -0.04, 0.22), eio(lt / d))); cam.lookAt(0.09, -0.02, -1.90);
      E.render(LUM.scene, cam, { ...MLOOK, exposure: 0.9, focus: cam.position.distanceTo(V3(0.18, -0.20, -1.70)) }); blit();
      const a = eob(seg(lt, 0.12, 0.38));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,7,10,0.9)';
        ctx.beginPath(); ctx.roundRect(120, 300, 840, 300, 40); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 118px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('22%', 540, 410);
        ctx.font = '800 30px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('OF TABLET SWALLOWS', 540, 490);
        ctx.font = '700 26px Inter'; ctx.fillStyle = '#9FB4C0'; ctx.fillText('NOT CLEARED AFTER 90 SECONDS \u00b7 121 VOLUNTEERS, 1982', 540, 546);
        ctx.restore();
      }
      const k = eio(seg(lt, 0.2, d * 0.9));
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(900, 700, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#FF8A5A'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(900, 700, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
      ctx.font = '800 26px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.fillText('90 s', 900, 800); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.4 }); }

  // 6 - lying down: gravity stops helping, the transit stalls
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'x-ray torso rotated to lying down: the pill sits in the tube, no gravity help', draw(lt, d, t, blit) {
      TOR.setHot(0); TOR.pillG.visible = true; TOR.pillG.position.set(0, 0.16, 0.03); TOR.pillG.scale.setScalar(1.25); TOR.pillG.rotation.z = 0.55;
      const lie = eio(seg(lt, 0.1, 0.55));
      TOR.group.rotation.z = -0.42 * lie; TOR.group.position.set(0.05 * lie, 0.02 * lie, 0);
      cam.position.copy(lerpV(V3(0.46, 0.34, 1.92), V3(0.26, 0.27, 1.55), eio(lt / d))); cam.lookAt(0.02, 0.16, 0);
      E.render(TOR.scene, cam, { ...XLOOK, exposure: 1.0, focus: cam.position.distanceTo(V3(0.02, 0.18, 0.02)) }); blit();
      pill('LYING DOWN', 540, 250, eob(seg(lt, 0.35, 0.6)), '#FF8A8A', 'rgba(14,8,10,0.86)', 56);
      const [px, py] = screen(V3(0, 0.18, 0.05), cam); label('NO GRAVITY HELP', 340, 700, px, py, eob(seg(lt, 0.7, 0.95)));
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.35 }); }

  // 7 - that contact is caustic: pill esophagitis
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'lumen macro: a red caustic hot spot spreads under the stuck pill', draw(lt, d, t, blit) {
      LUM.group.rotation.set(0, 0, 0); TOR.group.rotation.set(0, 0, 0); TOR.group.position.set(0, 0, 0);
      const k = eio(seg(lt, 0.1, 0.7));
      LUM.pillG.scale.setScalar(0.82); LUM.pillG.position.set(0.18, -0.20, -1.70);
      LUM.setCaustic(k); LUM.setParts(0.5, lt); LUM.setStricture(0.001); LUM.perf.visible = false; LUM.pulse(lt, 1.2);
      cam.position.copy(lerpV(V3(0.08, 0.0, 0.22), V3(0.02, -0.05, 0.02), eio(lt / d))); cam.lookAt(0.09, -0.05, -1.90);
      E.render(LUM.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(V3(0.20, -0.24, -1.70)) }); blit();
      pill('CAUSTIC', 540, 246, eob(seg(lt, 0.3, 0.55)), '#FF6B6B', 'rgba(16,8,10,0.88)', 58);
      const [cx2, cy2] = screen(V3(0.18, -0.28, -1.70), cam); label('PILL ESOPHAGITIS', 300, 1230, cx2, cy2, eob(seg(lt, 0.65, 0.9)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'alarm', { dur: 1.3, gain: 0.35 }); }

  // 8 - the pain lands within hours, behind the breastbone
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'live: the hero presses both fists to the breastbone, red pain glow', draw(lt, d, t, blit) {
      resetLive(); const k = eio(seg(lt, 0.1, 0.5));
      hero.pose({ head: [14, -4, 0], lid: 0.42, look: [0, 10], spine: [8, 0, 0], shL: [lerp(2, 14, k), 0, lerp(6, 2, k)], elL: lerp(6, 16, k), shR: [lerp(2, 14, k), 0, lerp(-6, -2, k)], elR: lerp(6, 16, k) });
      cam.position.copy(lerpV(V3(0.34, 1.50, 2.72), V3(0.18, 1.44, 2.38), eio(lt / d))); cam.lookAt(0.10, 1.30, -0.15);
      liveRender(cam.position.distanceTo(V3(0.10, 1.32, -0.15)), { aperture: 0.0028, bloom: 0.28 }); blit();
      const p = 0.55 + 0.45 * Math.sin(lt * 5.5);
      const g = ctx.createRadialGradient(540, 1000, 40, 540, 1040, 430);
      g.addColorStop(0, `rgba(255,60,60,${0.22 * p})`); g.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      pill('WITHIN HOURS', 540, 250, eob(seg(lt, 0.2, 0.45)), '#FF8A8A', 'rgba(16,8,10,0.86)', 56);
      const [cx3, cy3] = screen(V3(0.07, 1.30, -0.10), cam); label('BREASTBONE', 240, 1210, cx3, cy3, eob(seg(lt, 0.6, 0.85)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'heartbeat'); cue(st + 0.75, 'heartbeat'); }

  // 9 - 979 cases, nearly 100 medications
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'x-ray torso: the case count climbs to 979, blamed on almost 100 drugs', draw(lt, d, t, blit) {
      TOR.setHot(0.25); TOR.pillG.visible = true; TOR.pillG.scale.setScalar(1.25); TOR.group.rotation.set(0, 0, 0); TOR.group.position.set(0, 0, 0);
      cam.position.copy(lerpV(V3(-0.62, 0.36, 2.30), V3(-0.36, 0.28, 1.90), eio(lt / d))); cam.lookAt(0, 0.18, 0);
      E.render(TOR.scene, cam, { ...XLOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0, 0.18, 0)) }); blit();
      const n = Math.round(979 * clamp(eio(seg(lt, 0.1, 1.1))));
      const a = eob(seg(lt, 0.05, 0.3));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,7,10,0.9)';
        ctx.beginPath(); ctx.roundRect(130, 300, 820, 260, 40); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 110px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText(String(n), 540, 400);
        ctx.font = '800 30px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('REPORTED CASES OF PILL ESOPHAGITIS', 540, 476);
        ctx.font = '700 26px Inter'; ctx.fillStyle = '#9FB4C0'; ctx.fillText('BLAMED ON NEARLY 100 MEDICATIONS \u00b7 REVIEW, 1999', 540, 530);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.35 }); }

  // 10 - doxycycline: five cases, all mid-esophagus
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'lumen macro: the capsule that caused it, mid-esophagus case card', draw(lt, d, t, blit) {
      LUM.group.rotation.set(0, 0, 0); LUM.setCaustic(0.55); LUM.setParts(0.4, lt); LUM.setStricture(0.001); LUM.perf.visible = false; LUM.pulse(lt, 0.8);
      LUM.pillG.scale.setScalar(0.86); LUM.pillG.position.set(0.18, -0.20, -1.70);
      cam.position.copy(lerpV(V3(0.02, -0.02, 0.12), V3(-0.04, -0.08, -0.10), eio(lt / d))); cam.lookAt(0.09, -0.04, -1.90);
      E.render(LUM.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(V3(0.18, -0.20, -1.70)) }); blit();
      const a = eob(seg(lt, 0.45, 0.75));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(12,8,10,0.9)';
        ctx.beginPath(); ctx.roundRect(120, 290, 840, 236, 38); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 56px Inter'; ctx.fillStyle = '#FF6B6B'; ctx.fillText('DOXYCYCLINE', 540, 360);
        ctx.font = '800 30px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('5 CASES \u00b7 INJURED MID-ESOPHAGUS', 540, 424);
        ctx.font = '700 24px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('DIS ESOPHAGUS 2004 \u00b7 PMID 15230733', 540, 474);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'slam', { gain: 0.45 }); }

  // 11 - most heal; some bleed, scar, or perforate
  { const st = cut(10), narrow = Wd('scar', 10) - st, perfT = Wd('perforate', 10) - st;
    add({ id: 'S11', at: st, note: 'lumen macro: a scar stricture narrows the tube, then a red alarm tear', draw(lt, d, t, blit) {
      LUM.group.rotation.set(0, 0, 0); LUM.setCaustic(0); LUM.setParts(0.15, lt);
      const k = eio(seg(lt, narrow - 0.15, narrow + 0.5)); LUM.setStricture(0.02 + 0.98 * k);
      LUM.perf.visible = lt > perfT; LUM.perf.scale.setScalar(clamp((lt - perfT) * 3));
      LUM.pulse(lt, 1.4);
      cam.position.copy(lerpV(V3(0.26, 0.04, 0.55), V3(0.14, -0.02, 0.30), eio(lt / d))); cam.lookAt(0.09, -0.05, -1.90);
      E.render(LUM.scene, cam, { ...MLOOK, exposure: 0.95, focus: cam.position.distanceTo(V3(0.05, -0.08, -1.78)) }); blit();
      const a = eob(seg(lt, 0.08, 0.3)), b = eob(seg(lt, narrow + 0.2, narrow + 0.42)), c2 = eob(seg(lt, perfT + 0.1, perfT + 0.3));
      
      if (b > 0 && c2 < 0.5) pill('STRICTURE', 540, 246, b * (1 - c2), '#FFD43B', 'rgba(14,12,8,0.86)', 56);
      if (c2 > 0) { warning(540, 300, c2); pill('PERFORATION', 540, 480, c2, '#FF8A8A', 'rgba(16,8,10,0.88)', 52); }
      const [sx2, sy2] = screen(V3(0, -0.02, -1.95), cam); label('NARROWING', 780, 1250, sx2, sy2, b * 0.9);
    } });
    cue(st, 'whoosh'); cue(st + narrow, 'alarm', { dur: 0.9, gain: 0.4 }); cue(st + perfT + 0.05, 'slam', { gain: 0.6 }); }

  // 12 - the fix: a full glass, and stay upright
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'live: hero upright at the counter with the glass of water, green check', draw(lt, d, t, blit) {
      resetLive(); glass.visible = false; const k = eio(seg(lt, 0.1, 0.45));
      hero.pose({ head: [-3, 0, 0], lid: 0.06, look: [0, 0], spine: [-1, 0, 0], shL: [4, 0, 9], shR: [6, 0, -9], elL: 8, elR: 8 });
      cam.position.copy(lerpV(V3(0.42, 1.52, 2.62), V3(0.30, 1.47, 2.30), eio(lt / d))); cam.lookAt(0.10, 1.30, -0.10);
      liveRender(cam.position.distanceTo(V3(0.10, 1.30, -0.10)), { aperture: 0.003, bloom: 0.24 }); blit();
      const a = eob(seg(lt, 0.55, 0.8));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#57E08A'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(372, 1190); ctx.lineTo(432, 1250); ctx.lineTo(562, 1120); ctx.stroke(); ctx.restore(); }
      pill('FULL GLASS \u00b7 90 SECONDS', 540, 205, a, '#7BE3A4', 'rgba(8,16,12,0.86)', 44);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(840, 1060);
        ctx.fillStyle = 'rgba(207,239,255,0.26)'; ctx.strokeStyle = '#CFEFFF'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.roundRect(-58, -95, 116, 190, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(127,216,242,0.62)'; ctx.beginPath(); ctx.roundRect(-50, 8, 100, 80, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, -70); ctx.lineTo(-34, 40); ctx.stroke();
        ctx.restore();
      }
      pill('100 ML+', 840, 1245, a * 0.95, '#9BE8FF', 'rgba(8,16,20,0.86)', 40);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.35 }); }

  // 13 - end card: the question
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'end card: face to camera, the cliffhanger question', draw(lt, d, t, blit) {
      resetLive(); glass.visible = false; hero.pose({ head: [-2, 0, 0], lid: 0.1, look: [0, 0], shL: [2, 0, 7], shR: [2, 0, -7], elL: 8, elR: 8 });
      cam.position.copy(lerpV(V3(0.03, 1.52, 1.32), V3(0.10, 1.54, 1.12), eio(lt / d))); cam.lookAt(0.1, 1.49, -0.15);
      liveRender(cam.position.distanceTo(V3(0.1, 1.49, -0.15)), { aperture: 0.003 }); blit();
      pill('YOUR LAST PILL?', 540, 1240, eob(seg(lt, 0.2, 0.5)) * 0.95, '#FFD43B', 'rgba(14,12,8,0.86)', 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
