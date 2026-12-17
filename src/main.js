import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { MAT, FINISH, surface, applyFinish, texBench, texGrain, texRough, merge, ex, rect, lathe, tube, at, rnd } from './kit.js';
import { GUNS, round } from './parts.js';
import { createFx } from './fx.js';
import { createRange } from './range.js';
import { handsFor } from './hands.js';
import { snd, bang, click, casing, pump, boltCycle } from './sound.js';

const $ = id => document.getElementById(id), BENCH = -25, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clone = o => JSON.parse(JSON.stringify(o));
const valid = (id, b) => { const G = GUNS[id], r = clone(G.def); for (const k in G.slots) { if (Object.hasOwn(G.slots[k].opts, b?.opt?.[k])) r.opt[k] = b.opt[k]; if (Object.hasOwn(FINISH, b?.fin?.[k])) r.fin[k] = b.fin[k]; } return r; };
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

async function start(saved) {
  const kept = saved?.builds ? saved : read('rimba-guns') || {}, old = read('rimba-build'); // rimba-build: the rifle-only save from the first version
  const builds = Object.fromEntries(Object.keys(GUNS).map(id => [id, valid(id, kept.builds?.[id] || (id === 'rifle' ? old : null))]));
  const cur = { id: Object.hasOwn(GUNS, kept.gun) ? kept.gun : 'rifle', get g() { return GUNS[this.id]; }, get build() { return builds[this.id]; } };
  let build = cur.build, SLOTS = cur.g.slots, KEYS = Object.keys(SLOTS), mats = {}, slot = 'sight', apart = false, view = 'bench', screen = 'home', focus = null, range;
  await Promise.race([Promise.all(['800', '600'].map(w => document.fonts.load(`${w} 40px "Sofia Sans Condensed"`)).concat(document.fonts.load('400 40px "Bowlby One SC"'))), new Promise(r => setTimeout(r, 2500))]).catch(() => { });

  /* ---- renderer ---- */
  const canvas = $('view'); let R;
  try { R = new T.WebGLRenderer({ canvas, alpha: true, powerPreference: 'high-performance' }); } catch { $('wait').textContent = 'This device could not start 3D graphics. Try Chrome or Safari with hardware acceleration turned on.'; return; }
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), fx = createFx(), cam = new T.PerspectiveCamera(26, 1, 8, 900), rig = new T.Group(); scene.add(rig, fx.g);

  /* ---- the range room: rendered once, used as blurred backdrop and as what the metal reflects ---- */
  { const room = new T.Scene(), box = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); room.add(b); return b; };
    const m = (c, r = .9) => new T.MeshStandardMaterial({ color: c, roughness: r }), glow = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) });
    const wall = m(0x7d8580), floor = m(0x55554f, .5), dark = m(0x2a302e), F = -105, C = 215;
    box(1100, 4, 3200, 0, F, -1100, floor); box(1100, 4, 3200, 0, C, -1100, m(0x4a504d)); box(4, 330, 3200, -550, 55, -1100, wall); box(4, 330, 3200, 550, 55, -1100, wall); box(1100, 330, 4, 0, 55, 480, dark);
    box(1100, 330, 4, 0, 55, -2300, m(0xb08a5c)); // lit backstop
    for (let i = 0; i < 9; i++) { const z = -330 - i * 230; box(900, 5, 16, 0, C - 14, z, glow(0xfff0d6, 7)); box(1100, 34, 10, 0, C - 22, z + 60, dark); }
    for (let i = -2; i <= 2; i++) { box(7, 66, 130, i * 180 + 90, F + 33, -330, m(0x1f6a60, .6)); const z = -700 - ((i + 2) * 5 % 4) * 190; box(56, 84, 2, i * 180, 15, z, m(0xf0eadb)); box(26, 40, 3, i * 180, 12, z + 1, m(0x1b1b1b)); box(8, 8, 4, i * 180, 14, z + 2, m(0xe2452c)); }
    const L = new T.PointLight(0xffe2b8, 900000, 0, 2); L.position.set(0, 150, -1900); room.add(L); for (const z of [-200, -900]) { const p = new T.PointLight(0xfff1dd, 240000, 0, 2); p.position.set(0, 170, z); room.add(p); }
    box(330, 3, 46, 20, 205, 60, glow(0xffffff, 20)); box(34, 190, 3, -260, 70, 330, glow(0xe6f1ff, 9)); box(200, 30, 3, 190, 130, 400, glow(0xfff2e0, 8)); box(3, 150, 60, 420, 60, 40, glow(0xffd9b0, 6)); box(3, 120, 40, -420, 60, 0, glow(0xcfe6ff, 5));
    const pm = new T.PMREMGenerator(R), rt = pm.fromScene(room, .012, 1, 4000, { size: 512 }); scene.environment = scene.background = rt.texture; scene.environmentIntensity = 1; scene.backgroundBlurriness = .035; scene.backgroundIntensity = .55;
    room.traverse(o => o.geometry?.dispose()); pm.dispose(); }

  /* ---- lights ---- */
  const key = new T.DirectionalLight(0xfff3e2, 3.1); key.position.set(-30, 92, 84); key.castShadow = true; key.shadow.mapSize.set(4096, 2048); Object.assign(key.shadow.camera, { left: -95, right: 95, top: 48, bottom: -48, near: 20, far: 220 }); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .06; scene.add(key);
  const rim = new T.DirectionalLight(0xbfe0ff, 2.2); rim.position.set(50, 30, -80); scene.add(rim);

  /* ---- bench, cutting mat, loose bits ---- */
  const put = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  { put(ex(rect(-150, -6, 150, 0, .6), -48, 42, { b: .5 }), new T.MeshPhysicalMaterial({ map: texBench, color: 0x8f8378, roughness: .62, normalMap: texGrain, normalScale: new T.Vector2(.12, .12), clearcoat: .25, clearcoatRoughness: .4 }), 0, BENCH - .35);
    const c = document.createElement('canvas'); c.width = 4096; c.height = 2048; const g = c.getContext('2d'), k = 4096 / 120; g.fillStyle = '#0c3b34'; g.fillRect(0, 0, 4096, 2048); g.strokeStyle = '#bfe3d4'; g.fillStyle = '#cfe9dc';
    const M = 3; for (let i = 0; i <= 114; i++) { const big = i % 10 === 0, mid = i % 5 === 0; g.globalAlpha = big ? .62 : mid ? .34 : .13; g.lineWidth = big ? 3 : 2; g.beginPath(); g.moveTo((i + M) * k, M * k); g.lineTo((i + M) * k, 57 * k); g.stroke(); if (i <= 54) { g.beginPath(); g.moveTo(M * k, (i + M) * k); g.lineTo(117 * k, (i + M) * k); g.stroke(); }
      if (big) { g.globalAlpha = .8; g.font = `600 ${1.5 * k}px "Sofia Sans Condensed",sans-serif`; g.textAlign = 'center'; g.fillText(i, (i + M) * k, 58.8 * k); if (i <= 54) g.fillText(i, 1.7 * k, (i + M + .5) * k); } }
    g.globalAlpha = .85; g.textAlign = 'right'; g.font = `800 ${3.4 * k}px "Sofia Sans Condensed",sans-serif`; g.fillStyle = '#0c3b34'; g.fillRect(84 * k, 50 * k, 32.5 * k, 5.5 * k); g.fillStyle = '#cfe9dc'; g.fillText('RIMBA BENCH MAT  cm', 115.5 * k, 54.1 * k);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; const p = new T.Mesh(new T.PlaneGeometry(120, 60), new T.MeshStandardMaterial({ map: t, roughness: .78, roughnessMap: texRough, polygonOffset: true, polygonOffsetFactor: -1 })); p.material.roughnessMap = null; p.rotation.x = -Math.PI / 2; p.position.set(8, BENCH + .02, -2); p.receiveShadow = true; scene.add(p);
    put(ex(rect(-60, -.3, 60, 0, .05), -30, 30, { b: .06 }), new T.MeshStandardMaterial({ color: 0x0a2c27, roughness: .8 }), 8, BENCH, -2).castShadow = false;
    const rd = round(0, 0, 0, 0), stand = (x, z, lie, a = 0) => rd.forEach((q, i) => { const o = put(q, i ? MAT.copper : MAT.brass, x, BENCH + (lie ? .5 : 2.62), z); o.rotation.set(0, a, lie ? 0 : Math.PI / 2, 'YXZ'); });
    for (let i = 0; i < 12; i++) stand(34 + (i % 6) * 1.7, 12 + (i / 6 | 0) * 1.9); stand(27, 17, 1, .5); stand(24, 13.5, 1, 2.2); stand(49, 18, 1, -.4);
    const key6 = put(tube([[-9, .3, 0], [-3, .3, 0], [4, .3, 0], [4.8, .3, -.8], [4.8, .3, -3.2]], .28), MAT.bright, -24, BENCH, 16); key6.rotation.y = .35;
    const drv = new T.Group(); [[lathe([[0, 0], [0, 1.1], [.5, 1.5], [7, 1.5], [8.4, .9], [9, 1.1], [9, 0]], 10, .2), new T.MeshPhysicalMaterial({ color: 0xc8321f, roughness: .3, clearcoat: .6 })], [lathe([[9, 0], [9, .34], [19, .34], [19.4, .2], [19.4, 0]], 20), MAT.bright]].forEach(([g, m]) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; drv.add(o); }); drv.position.set(-45, BENCH + 1.45, 17); drv.rotation.y = .18; scene.add(drv);
    const dish = put(lathe([[0, 0], [0, 5], [.2, 5.4], [1.9, 6], [2, 5.8], [.5, 5.1], [.4, 0]], 64), new T.MeshStandardMaterial({ color: 0x8d9294, metalness: 1, roughness: .34 }), 60, BENCH, 4); dish.rotation.z = Math.PI / 2; dish.position.x = 58;
    const sc = lathe([[0, 0], [0, .45], [.4, .45], [.4, .2], [1.5, .2], [1.5, 0]], 14); for (let i = 0; i < 11; i++) { const a = rnd() * 6.3, r = rnd() * 3.6, o = put(sc, i % 3 ? MAT.steel : MAT.bright, 58 + Math.cos(a) * r, BENCH + .85, 4 + Math.sin(a) * r); o.rotation.set(0, rnd() * 6, -.2); } }

  /* ---- the gun ---- */
  const matSets = {}, cache = new Map(), live = {}, leaving = [];
  const ctx = (b = build) => { const o = SLOTS.barrel?.opts[b.opt.barrel]; return { end: o?.end ?? cur.g.ctx.end, hg: o?.hg ?? cur.g.ctx.hg }; };
  const part = (k, id) => { const c = ctx(), key = [cur.id, k, id, c.end, c.hg].join(); if (!cache.has(key)) { const mk = SLOTS[k].opts[id].make, g = mk ? mk(c) : new T.Group(); g.traverse(o => { if (o.userData.role === 'main') o.material = mats[k]; o.userData.slot = k; }); cache.set(key, g); } return cache.get(key); };
  const V = a => new T.Vector3(...a);
  function fit(k, animate) { const g = part(k, build.opt[k]), old = live[k]; if (old?.g === g) return; if (old) { if (animate && !calm) leaving.push({ g: old.g, t: 0, k, from: old.g.position.clone() }); else rig.remove(old.g); }
    for (let i = leaving.length; i--;) if (leaving[i].g === g) leaving.splice(i, 1);
    g.scale.setScalar(1); rig.add(g); live[k] = { g, t: animate && !calm ? 0 : 1 }; }
  const beam = new T.Mesh(new T.CylinderGeometry(.09, .09, 600, 8, 1, true).rotateZ(Math.PI / 2).translate(300, 0, 0), new T.MeshBasicMaterial({ transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false })); fx.g.add(beam);
  function refit(animate, only) { for (const k of KEYS) fit(k, animate && (!only || only === k)); const b = live.laser?.g.userData.beam; beam.visible = !!b; if (b) beam.material.color.set(b.col === 'red' ? 0xff3020 : 0x30ff50); poke(900); }

  /* ---- camera ---- */
  const ctl = new OrbitControls(cam, canvas); Object.assign(ctl, { enableDamping: true, dampingFactor: .08, enablePan: false, minPolarAngle: .25, maxPolarAngle: 1.62, minDistance: 34, maxDistance: 420, rotateSpeed: .75 });
  let until = 0, glide = null, kick = 0, shake = 0, boltT = 1; const poke = (ms = 300) => { const was = until; until = Math.max(until, performance.now() + ms); if (was < performance.now() - 20 || !looping) loop(); }; let looping = false;
  ctl.addEventListener('change', () => poke(120)); ctl.addEventListener('start', () => { glide = null; });
  // the part of the window the panels leave free, so the gun sits in the middle of what you can see
  const off = [0, 0], lens = o => { off[0] = o[0]; off[1] = o[1]; cam.setViewOffset(W, H, o[0], o[1], W, H); };
  function inset() { const box = id => $(id).getBoundingClientRect(), I = { l: 16, r: 16, t: 70, b: 16 }; const a = box('armoury'); if (a.height) { if (a.width < W * .3) I.l = a.right + 8; else I.t = a.bottom + 8; } if (screen === 'home') I.b = $('tickets').offsetHeight + 30; else { const p = box('panel'); if (p.width > W * .7) I.b = H - p.top + 8; else I.r = W - p.left + 30; I.t = Math.max(I.t, W > 760 ? 130 : 0); I.b += W > 760 ? 60 : 0; } if (H - I.t - I.b < 90) I.t = 10; return I; }
  function frame(k, instant) { // k = slot to look at, or null for the whole rifle
    const bx = new T.Box3(), size = new T.Vector3(), c = new T.Vector3(), tmp = new T.Box3(); for (const s of KEYS) { if (k && s !== k) continue; const g = live[s].g, p = g.position.clone(); g.position.set(0, 0, 0); g.updateMatrixWorld(true); tmp.setFromObject(g); g.position.copy(p); if (!tmp.isEmpty()) { if (apart) tmp.translate(V(SLOTS[s].out).add(new T.Vector3(0, 13, 0))); bx.union(tmp); } }
    if (bx.isEmpty()) { const x = ctx(); bx.set(new T.Vector3(8, -5, -3), new T.Vector3(8 + x.hg, 3, 3)); } bx.getCenter(c); bx.getSize(size);
    focus = k; document.body.classList.toggle('zoomed', !!k); const I = inset(), fw = W - I.l - I.r, fh = H - I.t - I.b, tall = fw / fh < 1.15, az = k ? .42 : tall ? .78 : .36, pol = k ? 1.3 : 1.36, v = Math.tan(cam.fov * Math.PI / 360), w = size.x * Math.cos(az) + size.z * Math.sin(az), need = Math.max(w / 2 / (v * fw / H), (size.y + 4) / 2 / (v * fh / H)), o1 = [(I.r - I.l) / 2, (I.b - I.t) / 2];
    const d = k ? Math.max(62, need * 1.75 + 14) : need * 1.1 + size.x / 2 * Math.sin(az) * .8; if (!k) c.y -= size.y * .04;
    const pos = new T.Vector3().setFromSphericalCoords(d, pol, az).add(c);
    if (instant || calm) { cam.position.copy(pos); ctl.target.copy(c); lens(o1); ctl.update(); poke(400); } else { glide = { t: 0, p0: cam.position.clone(), p1: pos, c0: ctl.target.clone(), c1: c, o0: [...off], o1 }; poke(1200); } }

  /* ---- post ---- */
  const comp = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })), ao = new GTAOPass(scene, cam, 4, 4), main = new RenderPass(scene, cam);
  { const hide = ao._overrideVisibility, show = ao._restoreVisibility, soft = () => [fx.g, range.disc]; let was; // flames and glass must not cast contact shading
    ao._overrideVisibility = function () { hide.call(this); was = soft().map(o => o.visible); soft().forEach(o => o.visible = false); }; ao._restoreVisibility = function () { show.call(this); soft().forEach((o, i) => o.visible = was[i]); }; }
  ao.updateGtaoMaterial({ radius: 3.2, distanceExponent: 1.4, thickness: 4, scale: 1.25, samples: 12 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 }); ao.blendIntensity = .95;
  comp.addPass(main); comp.addPass(ao);
  // last line of defence: one broken or infinite pixel would be smeared across the screen by the glow
  comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;bvec3 ok=lessThanEqual(abs(c),vec3(1e4));gl_FragColor=vec4(ok.r&&ok.g&&ok.b?max(c,vec3(0.)):vec3(0.),1.);}' })); comp.addPass(new UnrealBloomPass(new T.Vector2(4, 4), .28, .5, 1.6)); comp.addPass(new OutputPass());
  let rich = true, ratio = Math.min(devicePixelRatio || 1, 2), W = 0, H = 0;
  function size() { const r = $('stage').getBoundingClientRect(); if (!r.width || !r.height) return; const same = W === r.width && Math.abs(H - r.height) < 2; W = r.width; H = r.height; cam.aspect = W / H; cam.updateProjectionMatrix(); range.eye.aspect = W / H; range.eye.updateProjectionMatrix(); R.setPixelRatio(ratio); R.setSize(W, H, false); comp.setPixelRatio(ratio); comp.setSize(W, H); if (view === 'bench' && live.body) { if (same) lens(off); else frame(focus, true); } poke(200); }

  /* ---- firing ---- */
  const shells = [], shellGeo = round(0, 0, 0, 0)[0], dir = (x, y, z) => new T.Vector3(x, y, z).transformDirection(rig.matrixWorld); let hands = null, last = 0, bright = 0, actT = 9, spent = true;
  const hullGeo = lathe([[-2.6, 0], [-2.6, .95], [2.9, .95], [2.9, .6], [2.4, 0]], 22), hullCap = lathe([[-2.75, 0], [-2.75, 1.08], [-2.5, 1.08], [-2.45, .98], [-1.3, .98], [-1.3, 0]], 22), hullM = new T.MeshStandardMaterial({ color: 0xb3271a, roughness: .45 });
  const tip = () => ctx().end + SLOTS.muzzle.opts[build.opt.muzzle].tip + (apart ? SLOTS.muzzle.out[0] : 0);
  function eject() { spent = true; const g = cur.g, here = view === 'bench' ? scene : range.scene; rig.updateWorldMatrix(true, false); if (shells.length > 40) shells.shift().m.removeFromParent();
    const s = new T.Mesh(g.hull ? hullGeo : shellGeo, g.hull ? hullM : MAT.brass); if (g.hull) s.add(new T.Mesh(hullCap, MAT.brass)); else s.scale.set(g.shell, Math.max(.9, g.shell), Math.max(.9, g.shell)); s.castShadow = true; s.position.copy(rig.localToWorld(new T.Vector3(-.5, .5, 2.2))); s.quaternion.setFromRotationMatrix(rig.matrixWorld); here.add(s);
    shells.push({ m: s, hull: g.hull, v: dir(1, 0, 0).multiplyScalar(-30 - Math.random() * 30).addScaledVector(dir(0, 1, 0), 115 + Math.random() * 45).addScaledVector(dir(0, 0, 1), (view === 'bench' ? 48 : 95) + Math.random() * 22), w: new T.Vector3(Math.random() * 14, 12, 18 + Math.random() * 9), p: (.94 + Math.random() * .12) / (g.shell || 1) ** .3, live: 1, ground: view === 'bench' ? p => p.z < 42 && p.z > -48 ? [BENCH + .5, Math.abs(p.x - 8) > 60] : [-105, true] : range.ground }); }
  function shot(gap) { const g = cur.g, now = performance.now(); if (now - last < gap) return false; last = now; const mz = build.opt.muzzle;
    const dim = calm ? .22 : now - bright < 340 ? .3 : 1; if (dim === 1) bright = now; // at most three full flashes a second; none with reduced motion
    rig.updateWorldMatrix(true, false); fx.shoot(rig.localToWorld(new T.Vector3(tip(), 0, 0)), dir(1, 0, 0), dir(0, 1, 0), dir(0, 0, 1), mz === 'choke' ? 'cap' : mz, g.weight > 1.5 ? 1.3 : g.weight < 1 ? .72 : 1, dim);
    const heavy = g.weight > 1.5 ? 1.5 : 1; kick = Math.min(1.6 * heavy, kick + (1 - stats().v[1] / 160) * heavy); shake = calm || view !== 'bench' ? 0 : mz === 'supp' ? .12 : .4; boltT = g.cycle ? 1 : 0; actT = 0; spent = false; if (!g.cycle) eject();
    bang(mz, cur.id); if (g.act === 'pump') pump(.2); if (g.act === 'bolt') boltCycle(.28); poke(2600); return true; }
  const fire = () => shot(cur.g.cycle ? cur.g.gap : 95);

  /* ---- loop: draws only while something moves ---- */
  const ramp = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, ease = t => 1 - (1 - t) ** 3, look = new T.Vector3(); let prev = 0, boom = 0, lag = 0, seen = 0;
  function step(dt, raw) {
    boom += ((apart ? 1 : 0) - boom) * (calm ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(boom - +apart) < .001) boom = +apart;
    for (const k of KEYS) { const l = live[k], o = SLOTS[k].out; l.t = Math.min(1, l.t + dt * 2.6); const q = boom + (1 - ease(l.t)) * 1.1; l.g.position.set(o[0] * q, o[1] * q, o[2] * q); }
    for (let i = leaving.length; i--;) { const l = leaving[i], o = SLOTS[l.k].out; l.t += dt * 5; l.g.position.set(l.from.x + o[0] * l.t, l.from.y + o[1] * l.t, l.from.z + o[2] * l.t); l.g.scale.setScalar(Math.max(.01, 1 - l.t)); if (l.t >= 1) { rig.remove(l.g); leaving.splice(i, 1); } }
    kick *= Math.exp(-dt * 11); const soft = view === 'range' ? 1 - range.ads * .8 : 1; rig.position.x = -3.4 * kick * (.4 + soft * .6); rig.rotation.z = .035 * kick * soft * cur.g.flip; rig.position.y = .3 * kick * soft + 13 * boom; boltT = Math.min(1, boltT + dt * 11); actT += dt;
    { const a = cur.g.act, pull = view === 'range' ? range.bolt : 0, s = Math.max(Math.sin(Math.PI * boltT), pull), b = live.body.g.getObjectByName('bolt'); // each action moves its own parts
      if (a === 'slide') { live.slide.g.position.x -= 4 * s; live.sight.g.position.x -= 4 * s; }
      else if (a === 'pump') { const q = Math.max(ramp(actT, .2, .38) - ramp(actT, .42, .62), pull); live.guard.g.position.x -= 8 * q; b.position.x = -5.5 * q; if (!spent && actT > .36) eject(); }
      else if (a === 'bolt') { const q = Math.max(ramp(actT, .42, .62) - ramp(actT, .7, .9), pull); b.position.x = -8 * q; b.rotation.x = -1.1 * Math.max(ramp(actT, .28, .42) - ramp(actT, .9, 1.04), Math.min(1, pull * 3)); if (!spent && actT > .58) eject(); }
      else b.position.x = -5.2 * s; }
    if (hands) { const k = range.reach, d = range.magDrop * k, [mx, my] = cur.g.magDir || [0, -1]; hands.L.position.copy(hands.reach).multiplyScalar(k); hands.L.position.x += mx * d; hands.L.position.y += my * d; // the support hand fetches the magazine
      if (hands.bolt) { const w = ramp(actT, .12, .27) - ramp(actT, 1.04, 1.2), q = ramp(actT, .42, .62) - ramp(actT, .7, .9), l = ramp(actT, .28, .42) - ramp(actT, .9, 1.04); hands.R.position.set(w * (-1.5 - 8 * q), w * (2.6 + 2.6 * l), w * 1.6); } }
    const slow = view === 'range' ? range.tempo : 1;
    fx.update(dt * slow, view === 'bench' ? cam : range.eye);
    for (const s of shells) if (s.live) { const ds = dt * slow, P = s.m.position, R3 = s.m.rotation; s.v.y -= 981 * ds; P.addScaledVector(s.v, ds); R3.x += s.w.x * ds; R3.y += s.w.y * ds; R3.z += s.w.z * ds; const [y, hard] = s.ground(P);
      if (P.y < y && P.y > y - 60) { P.y = y; casing(-s.v.y, hard, s.hull, -s.v.y * (hard ? .5 : .3) < 60, s.p); if (s.v.y > -60) { s.live = 0; R3.set(0, R3.y, 0); } else { s.v.y *= hard ? -.5 : -.3; s.v.x *= .6; s.v.z *= .6; s.w.multiplyScalar(.6); } } }
    const bd = view === 'bench' && live.laser?.g.userData.beam; beam.visible = !!bd; if (bd) { beam.position.set(...bd.p).add(live.laser.g.position).add(rig.position); beam.rotation.z = rig.rotation.z; }
    if (glide) { glide.t = Math.min(1, glide.t + dt * 1.5); const e = glide.t < .5 ? 4 * glide.t ** 3 : 1 - (-2 * glide.t + 2) ** 3 / 2; cam.position.lerpVectors(glide.p0, glide.p1, e); ctl.target.lerpVectors(glide.c0, glide.c1, e); lens([0, 1].map(i => glide.o0[i] + (glide.o1[i] - glide.o0[i]) * e)); if (glide.t === 1) glide = null; }
    if (view === 'range') { { const [x, y] = cur.g.magDir || [0, -1], d = range.magDrop; live.mag.g.position.x += x * d; live.mag.g.position.y += y * d; } range.update(dt, raw ?? dt); } else { ctl.update(); tags(); } shake *= Math.exp(-dt * 14); }
  function draw() { if (view === 'range') range.pip(); R.shadowMap.needsUpdate = true; if (shake > .02) { look.copy(cam.position); cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; comp.render(); cam.position.copy(look); } else comp.render(); }
  function loop() { if (looping || window.__hold) return; looping = true; prev = performance.now(); const tick = now => { const raw = (now - prev) / 1000, dt = Math.min(.04, Math.max(.001, raw)); prev = now; step(dt, Math.min(raw, 1)); draw();
      if (++seen > 8 && raw > .034) { if (++lag === 25) { lag = 0; if (rich) { rich = ao.enabled = false; } else if (range.light()) ; else if (ratio > 1) { ratio = 1; size(); } } } else if (lag) lag -= .5; // weaker devices drop the costly extras
      if (now < until || range.busy() || fx.busy() || glide || leaving.length) requestAnimationFrame(tick); else looping = false; }; requestAnimationFrame(tick); }

  /* ---- stats ---- */
  const BARS = ['Accuracy', 'Recoil control', 'Handling', 'Range', 'Quietness'];
  function stats(b = build) { const v = [...cur.g.base]; let kg = 0, rounds = 30, zoom = 1; for (const k of KEYS) { const p = SLOTS[k].opts[b.opt[k]]; p.fx.forEach((n, i) => v[i] += n); kg += p.kg; rounds = p.rounds || rounds; zoom = p.zoom || zoom; } return { v: v.map(n => Math.max(4, Math.min(100, n))), kg, rounds, zoom }; }
  const gain = (a, b) => b.v.map((n, i) => [Math.round(n - a.v[i]), BARS[i].toLowerCase()]).filter(d => d[0]).sort((x, y) => Math.abs(y[0]) - Math.abs(x[0]));
  function showStats(next) { const s = stats(), t = next || s; BARS.forEach((n, i) => { const r = $('bars').children[i], d = Math.round(t.v[i] - s.v[i]), [was, now] = r.querySelectorAll('i'); was.style.width = Math.min(s.v[i], t.v[i]) + '%'; now.style.width = Math.abs(t.v[i] - s.v[i]) + '%'; now.className = d < 0 ? 'down' : ''; r.querySelector('b').textContent = Math.round(t.v[i]); const e = r.querySelector('em'); e.textContent = d ? (d > 0 ? '+' : '−') + Math.abs(d) : ''; e.className = d < 0 ? 'down' : ''; });
    $('facts').textContent = `${s.rounds} rounds, ${s.zoom === 1 ? 'no zoom' : s.zoom + '× zoom'}, ${s.kg.toFixed(1)} kg`; }
  $('bars').innerHTML = BARS.map(n => `<li><span>${n}</span><em></em><b></b><u><i></i><i></i></u></li>`).join('');

  /* ---- option pictures, drawn by the same renderer ---- */
  const thumbs = {}, ts = new T.Scene(), tc = new T.PerspectiveCamera(20, 2, 1, 900); ts.environment = scene.environment; ts.environmentIntensity = 1.6; { const l = new T.DirectionalLight(0xffffff, 5); l.position.set(-1, 2, 3); ts.add(l); }
  const close = { iron: GUNS.rifle.slots.sight.opts.iron.make({ hg: 3 }), piron: GUNS.pistol.slots.sight.opts.piron.make({ pic: 1 }), bead: GUNS.shotgun.slots.sight.opts.bead.make({ end: 1 }) }; // two-piece sights, set close together for their picture
  function thumb(k) { for (const q in close) close[q].traverse(o => { if (o.userData.role === 'main') o.material = mats.sight; }); const id = [cur.id, k, ctx().end, build.fin[k]].join(); if (thumbs[id]) return thumbs[id]; const out = {}, dpr = 2, w = 168, h = 84, bg = R.getClearAlpha(); R.setPixelRatio(dpr); R.setSize(w, h, false); R.setClearColor(0, 0); tc.aspect = w / h; tc.updateProjectionMatrix();
    for (const o in SLOTS[k].opts) { if (!SLOTS[k].opts[o].make) continue; const g = close[o] || part(k, o), par = g.parent, p = g.position.clone(), s = g.scale.x; g.position.set(0, 0, 0); g.scale.setScalar(1); ts.add(g); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), t = Math.tan(Math.PI / 18); const d = Math.max(z.y / 2 / t, (z.x * .9 + z.z * .45) / 2 / (t * 2)) * 1.12 + z.z; tc.position.setFromSphericalCoords(d, 1.35, .45).add(c); tc.lookAt(c); R.render(ts, tc);
      const q = document.createElement('canvas'); q.width = w * dpr; q.height = h * dpr; q.getContext('2d').drawImage(canvas, 0, 0); out[o] = q.toDataURL(); ts.remove(g); g.position.copy(p); g.scale.setScalar(s); par?.add(g); }
    R.setClearColor(0, bg); R.setPixelRatio(ratio); R.setSize(W, H, false); return thumbs[id] = out; }

  /* ---- controls ---- */
  const save = () => { try { localStorage.setItem('rimba-guns', JSON.stringify({ gun: cur.id, builds })); } catch { } };
  const css = f => ({ timber: 'linear-gradient(100deg,#8c4a22,#5c2a10 40%,#95532a 60%,#4c220c)', carbon: 'repeating-conic-gradient(#14161a 0 25%,#484c54 0 50%) 0 0/10px 10px', jungle: 'radial-gradient(circle at 30% 30%,#262e1e 28%,transparent 30%),radial-gradient(circle at 75% 70%,#76643e 26%,transparent 28%),#4c5430', urban: 'radial-gradient(circle at 30% 30%,#3e4246 28%,transparent 30%),radial-gradient(circle at 75% 70%,#c0c2c0 26%,transparent 28%),#7e8284', batik: 'radial-gradient(circle,#f3d9a4 12%,#c9602c 14% 40%,#f3d9a4 42% 46%,#5c1420 48%)', brass: 'linear-gradient(135deg,#f0cf86,#a87428)', silver: 'linear-gradient(135deg,#dfe2e3,#85898c)' }[f] || '#' + FINISH[f].color.toString(16).padStart(6, '0'));
  /* labels pinned to the gun: anchor in gun space, and which way the line runs (pixels) */
  const tv = new T.Vector3();
  function tags() { if (screen !== 'smith' || W <= 760 || H <= 520) return; const { end, hg } = ctx(), free = $('panel').getBoundingClientRect().left, rk = $('armoury').getBoundingClientRect(), left = rk.width < W * .3 ? rk.right : 0; cam.updateMatrixWorld();
    for (const k of KEYS) { const [x, y, z, dy] = cur.g.tags[k], ax = (!x && { laser: 8 + hg * .94 - 6, foregrip: 8 + hg * .55, muzzle: end + 2, barrel: (8 + hg + end) / 2 }[k]) || x, o = SLOTS[k].out; tv.set(ax + o[0] * boom, (cur.id === 'rifle' && k === 'sight' && build.opt.sight === 'holo' ? 8 : y) + o[1] * boom, z + o[2] * boom).applyMatrix4(rig.matrixWorld).project(cam); const e = $('tag-' + k), X = (tv.x + 1) / 2 * W, Y = (1 - tv.y) / 2 * H; e.hidden = X < left + 24 || X > free - 20 || Y + dy < 78 || Y + dy > H - 80; e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; } }

  $('fins').innerHTML = Object.keys(FINISH).map(f => `<button id="fin-${f}" data-f="${f}" title="${FINISH[f].name}" aria-label="${FINISH[f].name}"><i style="background:${css(f)}"></i></button>`).join('');
  $('rack').innerHTML = Object.keys(GUNS).map(id => `<button id="gun-${id}" data-g="${id}"><i class="sil ${id}"></i><span>${GUNS[id].kind}</span></button>`).join('');
  /** take a gun off the rack: swap every part, label and finish set over to it */
  function arm(id, animate) { if (apart) $('apart').click(); for (const k in live) { rig.remove(live[k].g); delete live[k]; } leaving.splice(0).forEach(l => rig.remove(l.g)); cur.id = id; build = cur.build; SLOTS = cur.g.slots; KEYS = Object.keys(SLOTS); if (!SLOTS[slot]) slot = 'sight'; actT = 9; spent = true; boltT = 1; kick = 0;
    mats = matSets[id] ||= Object.fromEntries(KEYS.map(k => [k, surface(SLOTS[k].alloy)])); for (const k of KEYS) applyFinish(mats[k], build.fin[k]);
    $('tags').innerHTML = KEYS.map(k => { const l = cur.g.tags[k][3]; return `<button id="tag-${k}" data-k="${k}" style="--len:${Math.abs(l)}px" class="${l > 0 ? 'under' : ''}"><span>${SLOTS[k].name}</span></button>`; }).join(''); $('strip').innerHTML = KEYS.map(k => `<button id="part-${k}" data-k="${k}">${SLOTS[k].name}</button>`).join('');
    for (const b of $('rack').children) b.setAttribute('aria-pressed', b.dataset.g === id); $('gunname').textContent = cur.g.name; refit(animate); pick(slot, false); frame(null, !animate); save(); }
  $('rack').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.g !== cur.id) { arm(b.dataset.g, true); click(); } };
  const withOpt = o => stats({ ...build, opt: { ...build.opt, [slot]: o } });
  function paintPanel() { const t = thumb(slot), O = SLOTS[slot].opts, now = stats(); $('slot').textContent = SLOTS[slot].name; for (const p of ['tags', 'strip']) for (const b of $(p).children) b.setAttribute('aria-pressed', b.dataset.k === slot);
    $('opts').innerHTML = Object.keys(O).map(o => { const on = build.opt[slot] === o, g = gain(now, withOpt(o)).slice(0, 2); return `<button id="opt-${o}" data-o="${o}" aria-pressed="${on}"><span class="pic">${t[o] ? `<img alt="" src="${t[o]}">` : ''}</span><strong>${O[o].name}</strong><small>${O[o].note}</small><span class="gain">${on ? 'Fitted' : g.map(([n, w]) => `<b class="${n < 0 ? 'down' : ''}">${n > 0 ? '+' : '−'}${Math.abs(n)} ${w}</b>`).join('')}</span></button>`; }).join('');
    for (const b of $('fins').children) b.setAttribute('aria-pressed', b.dataset.f === build.fin[slot]); const empty = !O[build.opt[slot]].make; $('finname').textContent = empty ? 'Nothing fitted to paint' : 'Finish: ' + FINISH[build.fin[slot]].name; $('fins').classList.toggle('off', empty); $('all').disabled = empty; }
  function pick(k, move = true) { slot = k; paintPanel(); showStats(); const t = $('part-' + k); $('strip').scrollTo({ left: t.offsetLeft - $('strip').clientWidth / 2 + t.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); $('opts').scrollTo(0, 0); if (move && !apart) frame(k === 'body' ? null : k); poke(300); }
  function change(f, animate, only) { f(); refit(animate, only); for (const k of KEYS) applyFinish(mats[k], build.fin[k]); paintPanel(); showStats(); save(); click(); }
  const turnTo = d => pick(KEYS[(KEYS.indexOf(slot) + d + KEYS.length) % KEYS.length]);
  $('prev').onclick = () => turnTo(-1); $('next').onclick = () => turnTo(1);
  for (const p of ['tags', 'strip']) $(p).onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); };
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b || build.opt[slot] === b.dataset.o) return; const o = b.dataset.o, x = $('opts').scrollLeft, y = $('opts').scrollTop; change(() => build.opt[slot] = o, true, slot); $('opts').scrollTo(x, y); $('opt-' + o).focus({ preventScroll: true }); if (!apart) frame(focus && slot !== 'body' ? slot : null); };
  for (const [on, off_] of [['pointerover', 'pointerleave'], ['focusin', 'focusout']]) { $('opts').addEventListener(on, e => { const b = e.target.closest('button'); if (b && e.pointerType !== 'touch') showStats(withOpt(b.dataset.o)); }); $('opts').addEventListener(off_, () => showStats()); } // compare before you fit
  $('fins').onclick = e => { const b = e.target.closest('button'); if (!b) return; build.fin[slot] = b.dataset.f; applyFinish(mats[slot], b.dataset.f); paintPanel(); save(); poke(200); };
  $('all').onclick = () => { const f = build.fin[slot]; for (const k of KEYS) applyFinish(mats[k], build.fin[k] = f); save(); poke(200); };
  $('fire').onclick = fire; $('whole').onclick = () => frame(null);
  $('apart').onclick = () => { apart = !apart; $('apart').setAttribute('aria-pressed', apart); $('apartt').textContent = apart ? 'Put together' : 'Take apart'; frame(null); click(); poke(1500); };
  $('mix').onclick = () => { const r = a => a[Math.random() * a.length | 0], F = Object.keys(FINISH), a = r(F), b = r(F); change(() => { for (const k of KEYS) { build.opt[k] = r(Object.keys(SLOTS[k].opts)); build.fin[k] = ['sight', 'muzzle', 'barrel', 'laser'].includes(k) ? 'black' : ['body', 'guard', 'slide'].includes(k) ? a : b; } }, true); frame(null); };
  $('reset').onclick = () => { change(() => Object.assign(build, clone(cur.g.def)), true); frame(null); };
  addEventListener('keydown', e => { if (view !== 'bench' || screen !== 'smith') return; if (e.code === 'Space' && !e.target.closest?.('button')) { e.preventDefault(); fire(); } if (e.code === 'Escape') focus ? frame(null) : show('home'); });
  const ray = new T.Raycaster(), P = new T.Vector2(); let dn = null; const hit = e => { const r = canvas.getBoundingClientRect(); P.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(P, cam); return ray.intersectObject(rig, true)[0]?.object.userData.slot; };
  canvas.addEventListener('pointerdown', e => { if (view === 'bench') dn = [e.clientX, e.clientY]; }); canvas.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 5) { const k = hit(e); if (k) { if (screen === 'home') show('smith', k); else pick(k); } } dn = null; });
  canvas.addEventListener('dblclick', () => view === 'bench' && frame(null));
  /* ---- screens: home, gun bench, and the range ---- */
  function show(s, k) { const was = screen; screen = s; if (apart) $('apart').click(); for (const c of ['home', 'smith']) document.body.classList.toggle(c, c === s); if (s === 'home') { range.times(); showStats(); frame(null); (was === 'smith' ? $('tune') : $('fair')).focus({ preventScroll: true }); } else { pick(k || slot, false); frame(k && k !== 'body' ? k : null); $('done').focus({ preventScroll: true }); } poke(1500); }
  function play(mode) { if (apart) $('apart').click(); boom = 0; leaving.splice(0).forEach(l => rig.remove(l.g)); glide = null; document.body.classList.remove('home', 'smith'); range.place(mode); go('range'); screen = 'range'; range.play(); }
  $('fair').onclick = () => play('fair'); $('free').onclick = () => play('lane'); $('field').onclick = () => play('field'); $('knife').onclick = () => play('knife'); $('bow').onclick = () => play('bow'); $('tune').onclick = () => show('smith'); $('done').onclick = () => show('home'); $('gear').onclick = () => range.card('settings');

  function go(v) { view = v; const b = v === 'bench'; if (hands) { hands.R.removeFromParent(); hands.L.removeFromParent(); hands = null; } if (!b && !range.bare) { hands = handsFor(cur.id, build.opt, ctx()); rig.add(hands.R); (hands.pump ? live.guard.g : rig).add(hands.L); } ctl.enabled = b; document.body.classList.toggle('range', !b); (b ? scene : range.scene).add(fx.g); (b ? scene : range.grip).add(rig); rig.rotation.set(0, 0, 0); kick = 0; main.scene = ao.scene = b ? scene : range.scene; main.camera = ao.camera = b ? cam : range.eye; ao.enabled = rich && (b || !range.out); // contact shading breaks up into speckle over hundreds of metres
    snd.room = b ? .06 : range.out ? .12 : .5; R.toneMappingExposure = !b && range.out ? .86 : .95; size(); poke(1500); }
  range = createRange({ T, R, canvas, fx, shot, poke, stats, cur, live, round, leave: to => { go('bench'); show(to); frame(null, true); } }); snd.room = .06;
  document.body.classList.add('home', 'ready'); new ResizeObserver(size).observe($('stage')); size(); arm(cur.id, false); range.times(); $('wait').hidden = true;
  window.claude?.hot?.snapshot?.(() => ({ gun: cur.id, builds: clone(builds) }));
  if (window.__hold) window.__t = { range, arm, cur, snd, go, show, play, shells, step, draw, frame, fire, pick, get build() { return build; }, R, ao, change, get live() { return live; }, cam, ctl };
}
const hot = window.claude?.hot; hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
