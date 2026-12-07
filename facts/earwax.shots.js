// WHAT HAPPENS IF YOU NEVER CLEAN YOUR EARS? : the shot list (Deep Dive 3D, BodyQuest 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. The camera moves in EVERY shot.
// Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
// Facts: Schwartz 2017 AAO-HNS guideline (PMID 28045591); Sutton 2026 StatPearls external ear (PMID 29262017);
// Sutton 2026 StatPearls ear irrigation (PMID 29083577); Ameen 2017 J Pediatr (PMID 28473166);
// Gutierrez Perez 2025 ENT J (PMID 40884278); Han 2021 Pediatr Emerg Care (PMID 31356480);
// Weissman 2025 Cureus (PMID 40970231).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, sphere, smin, noise3 } from './core/sdf.js';
import { label, pill, warning, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

// ---- the ear (canal axis along x: entrance x=-0.55, eardrum x=+0.50), scaled down to fit the frame ----
function canalRadius(x) {
  const pinch = Math.exp(-Math.pow((x + 0.05) / 0.22, 2));
  return 0.158 - 0.058 * pinch;
}
function troughGeo(x0, x1, nx = 56, nt = 40) {
  const pos = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, r = canalRadius(x);
    for (let j = 0; j <= nt; j++) {
      const th = Math.PI + Math.PI * j / nt;   // bottom half: open at the top so the camera sees inside
      pos.push(x, r * Math.sin(th), r * Math.cos(th));
    }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nt; j++) {
    const a = i * (nt + 1) + j, b = a + 1, c = a + nt + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function waxGeo() {
  return mesh((p) => {
    let d = ellipsoid(p, [0, 0, 0], [0.115, 0.085, 0.075]);
    d = smin(d, sphere(p, [0.07, 0.01, 0.008], 0.055), 0.035);
    d = smin(d, sphere(p, [-0.06, -0.012, -0.01], 0.050), 0.035);
    return d + 0.0035 * noise3(p[0] * 60, p[1] * 60, p[2] * 60);
  }, [[-0.20, -0.13, -0.12], [0.20, 0.13, 0.12]], 0.006);
}

function buildEar(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1B0C0D');
  scene.fog = new THREE.Fog('#1B0C0D', 1.4, 3.2);

  const skinM = new THREE.MeshStandardMaterial({ color: '#A9634C', roughness: 0.62 });
  const canalM = new THREE.MeshStandardMaterial({ color: '#7E3833', roughness: 0.78, side: THREE.DoubleSide });
  const drumM = new THREE.MeshPhysicalMaterial({ color: '#D9C3AC', roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.35, emissive: '#4A3428', emissiveIntensity: 0.10, side: THREE.DoubleSide });
  const waxM = new THREE.MeshPhysicalMaterial({ color: '#C98A2E', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.25, emissive: '#6B3A05', emissiveIntensity: 0.4, transparent: true, opacity: 0.97 });
  const boneM = new THREE.MeshStandardMaterial({ color: '#EAF6F2', roughness: 0.35, emissive: '#7FDFF2', emissiveIntensity: 0.35, metalness: 0.0 });
  const nerveM = new THREE.MeshStandardMaterial({ color: '#FFD34A', roughness: 0.45, emissive: '#A97B00', emissiveIntensity: 0.7 });
  const budM = new THREE.MeshStandardMaterial({ color: '#F4F1E9', roughness: 0.85 });
  const tipM = new THREE.MeshStandardMaterial({ color: '#FBFAF4', roughness: 1.0 });
  const flakeM = new THREE.MeshStandardMaterial({ color: '#E8C9A8', roughness: 0.9 });
  const germM = new THREE.MeshStandardMaterial({ color: '#4FD1E8', roughness: 0.35, emissive: '#1F7F96', emissiveIntensity: 0.8 });

  const group = new THREE.Group(); group.scale.setScalar(0.3); scene.add(group);

  // pinna
  const pinna = new THREE.Group(); pinna.position.set(-0.60, -0.01, 0); group.add(pinna);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.105, 22, 64), skinM);
  ring.rotation.y = Math.PI / 2; ring.scale.set(1, 1.22, 0.8); pinna.add(ring);
  const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.055, 18, 48), skinM);
  ridge.rotation.y = Math.PI / 2; ridge.scale.set(1, 1.25, 0.75); ridge.position.x = -0.012; pinna.add(ridge);
  const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.10, 20, 16), skinM);
  lobe.scale.set(0.55, 1.1, 0.75); lobe.position.set(0.01, -0.40, 0.005); pinna.add(lobe);
  // the concha: a rimmed dark bowl at the centre of the pinna, where the canal starts
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.030, 14, 56), skinM);
  mouth.rotation.y = Math.PI / 2; mouth.position.x = 0; pinna.add(mouth);
  const mouthDark = new THREE.Mesh(new THREE.CircleGeometry(0.158, 44), new THREE.MeshBasicMaterial({ color: '#1C0606' }));
  mouthDark.rotation.y = -Math.PI / 2; mouthDark.position.x = 0.012; pinna.add(mouthDark);

  // canal cutaway + drum
  const canal = new THREE.Mesh(troughGeo(-0.55, 0.50), canalM); group.add(canal);
  const drum = new THREE.Mesh(new THREE.CircleGeometry(0.145, 48), drumM);
  drum.rotation.y = -Math.PI / 2; drum.position.set(0.495, 0, 0); group.add(drum);
  const drumRim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 10, 48), new THREE.MeshStandardMaterial({ color: '#B99C86', roughness: 0.6 }));
  drumRim.rotation.y = Math.PI / 2; drumRim.position.set(0.494, 0, 0); group.add(drumRim);

  // wax plug + thin protective coat
  const wax = new THREE.Mesh(waxGeo(), waxM); wax.visible = false; group.add(wax);
  const waxCoat = new THREE.Mesh(waxGeo(), waxM); waxCoat.visible = false;
  waxCoat.scale.set(1.5, 0.20, 1.05); waxCoat.position.set(-0.18, -0.095, 0.005); group.add(waxCoat);

  // cotton bud (stick + fuzzy tip), lies along +x
  const bud = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.5, 12), budM);
  stick.rotation.z = Math.PI / 2; stick.position.x = -0.75; bud.add(stick);
  const tipGeo = mesh((p) => sphere(p, [0, 0, 0], 0.052) + 0.006 * noise3(p[0] * 45, p[1] * 45, p[2] * 45),
    [[-0.07, -0.07, -0.07], [0.07, 0.07, 0.07]], 0.004);
  const tip = new THREE.Mesh(tipGeo, tipM); tip.scale.set(1, 0.9, 0.9); bud.add(tip);
  bud.visible = false; group.add(bud);

  // ossicles (behind the drum)
  const oss = new THREE.Group(); oss.position.set(0.575, 0.01, 0);
  const malleus = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.055, 6, 12), boneM);
  malleus.position.set(-0.015, 0.012, 0); malleus.rotation.z = 0.55; oss.add(malleus);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 12), boneM); mHead.position.set(-0.034, 0.045, 0); oss.add(mHead);
  const incus = new THREE.Group(); incus.position.set(0.012, 0.028, 0.006);
  incus.add(new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), boneM));
  const incLong = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.042, 6, 10), boneM);
  incLong.position.set(0.012, -0.030, 0.008); incLong.rotation.z = 0.35; incus.add(incLong);
  oss.add(incus);
  const stapes = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0045, 8, 20), boneM);
  stapes.rotation.x = Math.PI / 2; stapes.position.set(0.032, -0.052, 0.014); oss.add(stapes);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.020, 0.014), boneM); foot.position.set(0.040, -0.062, 0.014); oss.add(foot);
  oss.visible = false; group.add(oss);

  // facial nerve, running down past the ear
  const nerveCurve = new THREE.CatmullRomCurve3([
    V3(0.50, -0.03, -0.13), V3(0.34, -0.10, -0.10), V3(0.16, -0.15, -0.02),
    V3(0.02, -0.34, 0.10), V3(-0.02, -0.62, 0.16),
  ]);
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(nerveCurve, 48, 0.009, 8, false), nerveM);
  const bruise = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12),
    new THREE.MeshStandardMaterial({ color: '#D62839', roughness: 0.4, emissive: '#7A0A14', emissiveIntensity: 0.9 }));
  bruise.position.set(0.34, -0.10, -0.10); nerve.add(bruise); nerve.visible = false; group.add(nerve);

  // tear in the drum + the peeled flap
  const tearHole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32),
    new THREE.MeshBasicMaterial({ color: '#2A0508', side: THREE.DoubleSide }));
  tearHole.rotation.y = -Math.PI / 2; tearHole.position.set(0.492, -0.012, 0.012); tearHole.visible = false; group.add(tearHole);
  const flap = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24, Math.PI, Math.PI), drumM);
  flap.rotation.y = -Math.PI / 2; flap.position.set(0.489, 0.01, 0.012); flap.visible = false; group.add(flap);

  // migrating skin flakes
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), flakeM, 40);
  flakes.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(flakes);

  // dust specks + bacteria for the protective-wax shot
  const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.005, 6, 5),
    new THREE.MeshStandardMaterial({ color: '#6B4A2A', roughness: 1 }), 26);
  dust.instanceMatrix.setUsage(THREE.DynamicDrawUsage); dust.visible = false; group.add(dust);
  const germs = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.006, 0.018, 5, 8), germM, 14);
  germs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); germs.visible = false; group.add(germs);

  // lights (soft and far enough that the clay skin never blows out)
  const hemi = new THREE.HemisphereLight('#FFD9C0', '#220A08', 0.55); scene.add(hemi);
  const key = new THREE.PointLight('#FFD2A6', 9, 9, 1.5); key.position.set(-0.9, 1.1, 1.6); scene.add(key);
  const rim = new THREE.PointLight('#7FE6FF', 6, 9, 1.5); rim.position.set(1.2, 0.5, -1.1); scene.add(rim);
  const fill = new THREE.DirectionalLight('#FFE8D0', 0.75); fill.position.set(0.6, 1.2, 2.0); scene.add(fill);
  // a small "otoscope" light for the macro shots of the eardrum
  const probe = new THREE.PointLight('#FFE9D6', 0, 1.4, 1.6); probe.position.set(0.10, 0.06, 0.10); scene.add(probe);

  // x-ray kit
  const xmat = SETS.xrayMaterial('#4FD1E8'); xmat.side = THREE.DoubleSide;
  const xdrum = new THREE.MeshBasicMaterial({ color: '#AFF0FF', transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const swaps = [
    [ring, skinM, xmat], [ridge, skinM, xmat], [lobe, skinM, xmat], [mouth, skinM, xmat],
    [canal, canalM, xmat], [drum, drumM, xdrum], [drumRim, drumM, xmat],
  ];
  const mode = (m) => {
    const xr = m === 'xray';
    for (const [meshObj, flesh, x] of swaps) meshObj.material = xr ? x : flesh;
    scene.background = new THREE.Color(xr ? '#040A14' : '#1B0C0D');
    scene.fog.color.set(xr ? '#040A14' : '#1B0C0D');
    hemi.color.set(xr ? '#6FC8E8' : '#FFD9C0'); hemi.groundColor.set(xr ? '#02060C' : '#220A08');
    key.color.set(xr ? '#9FE4FF' : '#FFD2A6'); key.intensity = xr ? 18 : 26;
    rim.color.set(xr ? '#4FD1E8' : '#7FE6FF'); rim.intensity = xr ? 10 : 16;
    fill.color.set(xr ? '#8FDFFF' : '#FFE8D0'); fill.intensity = xr ? 0.6 : 1.2;
    mouthDark.visible = !xr;
    waxM.emissiveIntensity = xr ? 0.85 : 0.4;
    boneM.emissiveIntensity = xr ? 0.9 : 0.35;
    nerveM.emissiveIntensity = xr ? 1.1 : 0.7;
  };
  return { scene, group, pinna, canal, drum, wax, waxCoat, bud, tip, oss, incus, nerve, tearHole, flap, flakes, dust, germs, probe, mode };
}

function ring2D(x, y, r, a, col = 'rgba(200,240,255,') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.strokeStyle = col + '0.9)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const EAR = buildEar(E);
  const scene = EAR.scene;
  const M = V3(0, 0, 0);                                  // canal centre in world coords (group scaled 0.3)
  const S0 = 0.3;
  const FLESH = { aperture: 0.0035, maxblur: 0.012, bloom: 0.14, bloomThreshold: 0.78, vignette: 0.45, exposure: 0.72 };
  const XLOOK = { aperture: 0.0022, maxblur: 0.010, bloom: 0.55, bloomThreshold: 0.45, vignette: 0.5, exposure: 0.95 };
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 };

  // kitchen + hero for the two real-world beats
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const FACE = V3(0.1, 1.68, -0.6);
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // per-shot state: everything is a pure function of time
  const hideAll = () => {
    const e = EAR;
    e.wax.visible = false; e.waxCoat.visible = false; e.bud.visible = false; e.oss.visible = false;
    e.nerve.visible = false; e.tearHole.visible = false; e.flap.visible = false; e.dust.visible = false; e.germs.visible = false;
    e.flakes.visible = false; e.incus.rotation.set(0, 0, 0); e.incus.position.set(0.012, 0.028, 0.006);
    e.drum.visible = true; e.earLook = null; e.probe.intensity = 0; e.pinna.visible = true;
  };
  const placeBud = (tipX, y = 0.0, z = 0.0, ang = 0) => {
    const e = EAR;
    e.bud.visible = true;
    // group children: stick centre at x - 0.75, tip at 0
    e.bud.position.set(tipX, y, z); e.bud.rotation.z = ang;
  };
  const setFlakes = (t, speed = 0.12, alpha = 1) => {
    const e = EAR, m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 0.45, 1);
    for (let i = 0; i < 40; i++) {
      const ph = ((i / 40) + t * speed) % 1;
      const x = 0.46 - ph * 1.0;
      const r = canalRadius(x);
      const a = (i * 2.39996) % (Math.PI * 2);
      p.set(x, -r * 0.55 + Math.cos(a) * 0.012, Math.sin(a) * r * 0.45);
      const s = (0.7 + 0.6 * ((i * 37) % 10) / 10) * alpha;
      sc.set(s, s * 0.45, s); q.identity(); m.compose(p, q, sc); e.flakes.setMatrixAt(i, m);
    }
    e.flakes.instanceMatrix.needsUpdate = true;
  };

  // 1 HOOK : the bud going into the ear (real-world macro, the pinna read clearly)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'macro: cotton bud pushed into the ear, pinna close-up', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh'); placeBud(-0.30 + 0.06 * eio(seg(lt, 0.2, 1.4)), 0.005, 0, -0.05);
      EAR.pinna.rotation.set(0.05 * Math.sin(lt * 0.8), -0.12, 0.02);
      const tgt = V3(-0.175, -0.01, 0);
      cam.position.copy(lerpV(V3(-0.66, 0.10, 0.42), V3(-0.58, 0.08, 0.34), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, aperture: 0.006, focus: cam.position.distanceTo(tgt) }); blit();
      pill('THE WRONG WAY', 540, 300, eob(seg(lt, 0.15, 0.45)), '#FFD43B', 'rgba(24,8,8,0.86)', 54);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.35 }); }

  // 2 LENGTH + SELF-CLEANING : x-ray cutaway of the whole canal, measurement
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'x-ray canal cutaway, 2.5 cm measurement rule', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('xray'); setFlakes(lt, 0.10); EAR.flakes.visible = true;
      cam.position.copy(lerpV(V3(0.06, 0.52, 0.98), V3(0.02, 0.44, 0.86), eio(lt / d))); cam.lookAt(M);
      E.render(scene, cam, { ...XLOOK, focus: cam.position.distanceTo(M) }); blit();
      const a = eob(seg(lt, 0.15, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        const x1 = 176, x2 = 908;
        // dark shadow first so the rule reads on a pale canal
        ctx.strokeStyle = 'rgba(10,4,4,0.85)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, 1150); ctx.lineTo(x2, 1150); ctx.stroke();
        for (const x of [x1, x2]) { ctx.beginPath(); ctx.moveTo(x, 1110); ctx.lineTo(x, 1190); ctx.stroke(); }
        ctx.strokeStyle = '#9BE8FF'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(x1, 1150); ctx.lineTo(x2, 1150); ctx.stroke();
        for (const x of [x1, x2]) { ctx.beginPath(); ctx.moveTo(x, 1110); ctx.lineTo(x, 1190); ctx.stroke(); }
        ctx.fillStyle = 'rgba(4,12,22,0.8)'; ctx.beginPath(); ctx.roundRect(390, 1010, 300, 86, 22); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 58px Inter'; ctx.fillStyle = '#9BE8FF'; ctx.fillText('2.5 cm', 540, 1053);
        ctx.restore();
      }
      pill('SELF-CLEANING', 540, 300, eob(seg(lt, 0.55, 0.8)), '#4FD1E8', 'rgba(4,12,22,0.86)', 54);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { gain: 0.35 }); }

  // 3 THE WAX SHIELD : macro on the protective coat, dust and bacteria
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'macro: glossy wax coat, dust caught, bacteria repelled', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh'); EAR.waxCoat.visible = true; EAR.dust.visible = true; EAR.germs.visible = true;
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < 26; i++) {
        const x = -0.42 + ((i * 0.137) % 0.62);
        const r = canalRadius(x);
        p.set(x, -r * 0.72 + 0.012 * ((i * 13) % 7) / 7, 0.015 + 0.05 * Math.sin(i * 2.1));
        m.compose(p, q, sc); EAR.dust.setMatrixAt(i, m);
      }
      EAR.dust.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 14; i++) {
        const ph = ((i / 14) + lt * 0.14) % 1;
        const x = -0.30 + ph * 0.42;
        p.set(x, -0.02 + 0.06 * Math.sin(i * 1.7), 0.09 - ph * 0.05);
        m.compose(p, q, sc); EAR.germs.setMatrixAt(i, m);
      }
      EAR.germs.instanceMatrix.needsUpdate = true;
      const tgt = V3(-0.055, -0.015, 0);
      cam.position.copy(lerpV(V3(-0.12, 0.20, 0.36), V3(-0.15, 0.16, 0.28), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, aperture: 0.007, focus: cam.position.distanceTo(tgt) }); blit();
      pill('WATERPROOF', 340, 300, eob(seg(lt, 0.12, 0.4)), '#FFD43B', 'rgba(24,8,8,0.86)', 50);
      pill('ANTIBACTERIAL', 760, 300, eob(seg(lt, 0.5, 0.78)), '#4FD1E8', 'rgba(4,12,22,0.86)', 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { gain: 0.35 }); }

  // 4 PUSHED BACKWARDS : bud compresses the wax into the isthmus
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'bud shoves the wax into the narrowest point (isthmus)', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh');
      const k = eio(seg(lt, 0.15, d - 0.2));
      EAR.wax.visible = true; EAR.wax.scale.set(1.35, 1.15, 1.35); EAR.wax.position.set(-0.20 + 0.24 * k, -0.07, 0.005);
      placeBud(-0.40 + 0.42 * k, -0.02, 0.0, -0.02);
      const tgt = V3(-0.06, -0.03, 0);
      cam.position.copy(lerpV(V3(0.04, 0.46, 0.90), V3(-0.02, 0.40, 0.80), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, focus: cam.position.distanceTo(tgt) }); blit();
      // red squeeze ring at the isthmus
      const [sx, sy] = screen(V3(-0.08 * S0, 0, 0), cam);
      const a = eob(seg(lt, 0.35, 0.65));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a * 0.9; ctx.strokeStyle = '#FF4D4D'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(sx, sy, 70, 150, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      label('NARROWEST POINT', 250, 1230, sx, sy, eob(seg(lt, 0.45, 0.7)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { gain: 0.4 }); }

  // 5 THE PLUG : wax blocks the canal, hearing drops, sound bounces back
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'wax plug fills the canal, sound waves bounce off', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh');
      EAR.wax.visible = true; EAR.wax.scale.set(1.55, 1.35, 1.55); EAR.wax.position.set(0.10, -0.05, 0.0);
      const tgt = V3(0.06, 0, 0);
      cam.position.copy(lerpV(V3(0.12, 0.40, 0.80), V3(0.06, 0.34, 0.70), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, aperture: 0.003, focus: cam.position.distanceTo(tgt) }); blit();
      // sound rings enter from the left and bounce off the plug
      const a = eob(seg(lt, 0.1, 0.3));
      for (let i = 0; i < 4; i++) {
        const ph = (lt * 0.8 + i * 0.25) % 1;
        const x = lerp(150, 470, ph);
        ring2D(x, 980, 60 + 90 * ph, a * (1 - ph));
      }
      pill('HEARING DROPS', 540, 300, eob(seg(lt, 0.5, 0.8)), '#FF7A7A', 'rgba(24,6,6,0.88)', 56);
      label('PLUG', 780, 700, 610, 950, eob(seg(lt, 0.3, 0.55)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'thud', { gain: 0.45 }); }

  // 6 THE SLIP : the bud jerks, then pulls back and the torn drum is revealed
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'bud slips and punches the eardrum, then retracts to show the tear', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh'); EAR.pinna.visible = false;
      const jab = eio(seg(lt, 0.10, 0.38)), back = eio(seg(lt, 0.52, 0.9));      const tear = eio(seg(lt, 0.30, 0.62));
      EAR.wax.visible = tear < 0.5; EAR.wax.scale.set(1.5, 1.35, 1.5); EAR.wax.position.set(0.02, -0.05, 0.0);
      const tipX = 0.20 + 0.22 * jab - 0.42 * back;
      placeBud(tipX, -0.04 + 0.10 * jab - 0.04 * back, 0.0, 0.16 * jab - 0.10 * back);
      EAR.tearHole.visible = tear > 0.02; EAR.tearHole.scale.setScalar(0.35 + 1.05 * tear);
      EAR.flap.visible = tear > 0.02; EAR.flap.rotation.y = -Math.PI / 2 - 0.95 * tear; EAR.flap.rotation.z = 0.25 * tear;
      EAR.probe.intensity = 0.08; EAR.probe.position.set(0.11, 0.05, 0.05);
      const tgt = V3(0.11, 0.01, 0);
      cam.position.copy(lerpV(V3(-0.20, 0.13, 0.22), V3(-0.10, 0.08, 0.14), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, aperture: 0.005, focus: cam.position.distanceTo(tgt), exposure: 0.9 }); blit();
      const hr = 0.05 * (0.35 + 1.05 * tear);
      const c0 = screen(V3(0.495, -0.012, 0.012), cam), c1 = screen(V3(0.495, -0.012 + hr, 0.012), cam);
      const rr = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]);
      const a = eob(seg(lt, 0.55, 0.8));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#FF4D4D'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(c0[0], c0[1], Math.max(40, rr * 1.15), 0, Math.PI * 2); ctx.stroke();
        warning(c0[0], c0[1] - Math.max(120, rr * 2.0), 0.55 * a); ctx.restore();
      }
      pill('PERFORATION', 540, 300, eob(seg(lt, 0.62, 0.9)), '#FF4D4D', 'rgba(30,4,4,0.9)', 56);
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'slam', { gain: 0.4 }); cue(st + 0.9, 'alarm', { gain: 0.25 }); }

  // 7 THE NUMBER : 263,338 children in US emergency rooms
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'x-ray canal + big statistic card 263,338 kids', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('xray');
      cam.position.copy(lerpV(V3(-0.20, 0.44, 0.84), V3(-0.195, 0.435, 0.805), eio(lt / d))); cam.lookAt(V3(-0.05, 0, 0));
      E.render(scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(-0.05, 0, 0)), exposure: 0.85 }); blit();
      const a = eob(seg(lt, 0.12, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(4,10,20,0.86)'; ctx.beginPath(); ctx.roundRect(80, 470, 920, 420, 52); ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 150px Inter'; ctx.fillStyle = '#FFD43B'; ctx.fillText('263,338', 540, 620);
        ctx.font = '900 46px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('CHILDREN IN US EMERGENCY ROOMS', 540, 730);
        ctx.font = '800 34px Inter'; ctx.fillStyle = '#8FA2AE'; ctx.fillText('COTTON BUDS · 1990-2010 · J PEDIATR 2017', 540, 792);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam', { gain: 0.45 }); }

  // 8 ONE IN FOUR : a hole in the eardrum
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'drum close-up with a hole + 1 in 4 card', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh'); EAR.pinna.visible = false;
      EAR.wax.visible = false;
      EAR.tearHole.visible = true; EAR.tearHole.scale.setScalar(1.15);
      EAR.flap.visible = true; EAR.flap.rotation.y = -Math.PI / 2 - 0.95; EAR.flap.rotation.z = 0.25;
      EAR.probe.intensity = 0.08; EAR.probe.position.set(0.11, 0.05, 0.05);
      const tgt = V3(0.12, 0, 0);
      cam.position.copy(lerpV(V3(-0.16, 0.12, 0.20), V3(-0.08, 0.09, 0.14), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, aperture: 0.004, focus: cam.position.distanceTo(tgt), exposure: 0.9 }); blit();
      const c0 = screen(V3(0.495, -0.012, 0.012), cam), c1 = screen(V3(0.495, 0.045, 0.012), cam);
      const rr = Math.max(60, Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) * 1.3);
      const a = eob(seg(lt, 0.1, 0.4));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(255,77,77,0.9)'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(c0[0], c0[1], rr, 0, Math.PI * 2); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(30,4,4,0.88)'; ctx.beginPath(); ctx.roundRect(230, 470, 620, 300, 44); ctx.fill();
        ctx.font = '900 168px Inter'; ctx.fillStyle = '#FF7A7A'; ctx.fillText('1 IN 4', 540, 590);
        ctx.font = '900 32px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('HAD A PERFORATED EARDRUM', 540, 700);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud', { gain: 0.45 }); }

  // 9 THE HEARING BONE : ossicles, one dislocated
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'x-ray ossicles; the incus is knocked out of place', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('xray'); EAR.drum.visible = false; EAR.oss.visible = true;
      const k = eio(seg(lt, 0.2, 0.9));
      EAR.incus.position.set(0.012 + 0.055 * k, 0.028 + 0.028 * k, 0.006 + 0.02 * k);
      EAR.incus.rotation.set(0.2 * k, 0.5 * k, 1.0 * k);
      const tgt = V3(0.185, 0.01, 0);
      cam.position.copy(lerpV(V3(0.12, 0.22, 0.50), V3(0.10, 0.16, 0.42), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...XLOOK, focus: cam.position.distanceTo(tgt) }); blit();
      const [sx, sy] = screen(V3(0.19, 0.02, 0), cam);
      label('HEARING BONE', 250, 1230, sx, sy, eob(seg(lt, 0.35, 0.6)));
      pill('SURGERY TO FIX', 540, 300, eob(seg(lt, 0.6, 0.85)), '#FFD43B', 'rgba(4,10,20,0.88)', 52);
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'tock', { gain: 0.4 }); }

  // 10 THE FACIAL NERVE : bruise on the nerve that moves the face
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'x-ray facial nerve glowing, red bruise near the canal', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('xray'); EAR.nerve.visible = true;
      const k = eio(seg(lt, 0.2, 0.9));
      EAR.nerve.rotation.z = -0.03 * k;
      const tgt = V3(0.04, -0.10, 0);
      cam.position.copy(lerpV(V3(-0.10, 0.18, 0.62), V3(-0.04, 0.12, 0.52), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...XLOOK, focus: cam.position.distanceTo(tgt), bloom: 0.75 }); blit();
      const [sx, sy] = screen(V3(0.10, -0.035, -0.04), cam);
      const a = eob(seg(lt, 0.35, 0.6));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(sx, sy, 6, sx, sy, 170); g.addColorStop(0, 'rgba(255,70,70,0.55)'); g.addColorStop(1, 'rgba(255,70,70,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 170, sy - 170, 340, 340); ctx.restore(); }
      label('FACIAL NERVE', 760, 1210, sx, sy, a);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'alarm', { gain: 0.3 }); }

  // 11 PUT IT DOWN : the ear cleaning itself, green check
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'flesh ear, wax migrating out on its own, green check', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh'); setFlakes(lt, 0.16); EAR.flakes.visible = true;
      EAR.waxCoat.visible = true;
      const tgt = V3(-0.02, -0.02, 0);
      cam.position.copy(lerpV(V3(0.02, 0.46, 0.92), V3(-0.02, 0.40, 0.82), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, focus: cam.position.distanceTo(tgt) }); blit();
      const a = eob(seg(lt, 0.15, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#67E29B'; ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(100, 520); ctx.lineTo(165, 586); ctx.lineTo(302, 406); ctx.stroke(); ctx.restore();
      }
      pill('LET IT CLEAN ITSELF', 540, 300, eob(seg(lt, 0.35, 0.65)), '#67E29B', 'rgba(4,18,10,0.86)', 48);
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'sparkle', { gain: 0.4 }); }

  // 12 SEE A DOCTOR : examination light into the ear
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'macro ear with an examination light, see a doctor', draw(lt, d, t, blit) {
      hideAll(); EAR.mode('flesh');
      const tgt = V3(-0.14, -0.01, 0);
      cam.position.copy(lerpV(V3(-0.48, 0.20, 0.52), V3(-0.36, 0.14, 0.40), eio(lt / d))); cam.lookAt(tgt);
      E.render(scene, cam, { ...FLESH, aperture: 0.006, focus: cam.position.distanceTo(tgt), exposure: 0.8 }); blit();
      // soft examination glow + ring on the concha (2D only, so the frame never washes out)
      const [ax, ay] = screen(V3(-0.165, 0, 0), cam);
      const pulse = 0.85 + 0.15 * Math.sin(lt * 4.0);
      const g = ctx.createRadialGradient(ax, ay, 8, ax, ay, 260 * pulse);
      g.addColorStop(0, 'rgba(190,240,255,0.30)'); g.addColorStop(1, 'rgba(190,240,255,0)');
      ctx.save(); ctx.fillStyle = g; ctx.fillRect(ax - 280, ay - 280, 560, 560); ctx.restore();
      pill('SEE A DOCTOR', 540, 300, eob(seg(lt, 0.15, 0.45)), '#9BE8FF', 'rgba(4,12,22,0.86)', 56);
      pill('IF IT FEELS BLOCKED', 540, 1700, eob(seg(lt, 0.45, 0.72)), '#FFFFFF', 'rgba(10,12,18,0.8)', 40);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock', { gain: 0.35 }); }

  // 13 END CARD : face to camera, put it down
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'end card: face to camera, not a cotton bud', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      hero.pose({ head: [-2, 0, 0], spine: [0, 0, 0], lid: -0.05, look: [0, -1] });
      hero.parts[0].scale.set(1.01, 1.01, 1.01);
      cam.position.copy(lerpV(V3(0.04, 1.62, 0.9), V3(0.0, 1.6, 0.6), eio(k))); cam.lookAt(FACE);
      kitchenRender(cam.position.distanceTo(FACE)); blit();
      const a = eob(seg(lt, 0.1, 0.45));
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.font = '900 104px Inter'; ctx.lineWidth = 18; ctx.strokeStyle = '#111';
        ctx.strokeText('NOT A BUD.', 540, 1700); ctx.fillStyle = '#FFD43B'; ctx.fillText('NOT A BUD.', 540, 1700);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
