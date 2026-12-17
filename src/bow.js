// Archery: a recurve bow that really bends, arrows, the straw target, and how a person's arms move. Centimetres; the bow points +x, the arrow lies on y = 0.
import * as T from 'three';
import { ex, poly, lathe, tube, merge, at, texTimber, texGrain, texBench } from './kit.js';
import { gripHand } from './hands.js';

/** size of the paper at each distance in metres, as in real rounds */
export const FACES = { 18: 60, 30: 80, 50: 122, 70: 122 };
/** points for an arrow r cm from the middle of a face w cm wide; an arrow that touches a line takes the higher score */
export const points10 = (r, w) => Math.max(0, 10 - Math.floor(Math.max(0, r - .3) / (w / 20)));
export const SPEED = 5800, BUTT = 66, MID = 130, REACH = 74; // arrow speed at full draw cm/s, half the straw block, height of the middle, arrow length
const smooth = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Where the sight wanders, in degrees. t: seconds, held: seconds at full draw, calm: breath held.
 *  Slow drift only, no fast tremor: the zoomed view magnifies it, and even a tiny quick shake looks like an illness.
 *  Arms settle in the first second, hold for about two more, then tire and drift a little wider. */
export function tremble(t, held, calm) { const S = Math.sin, tired = smooth(held, 2.8, 7), drift = (.13 - .055 * smooth(held, 0, 1.1) + .07 * tired) * (calm ? .35 : 1);
  return { x: drift * (.6 * S(t * .83 + .4) + .4 * S(t * 1.37 + 2)), y: drift * (.55 * S(t * .71 + 1.9) + .35 * S(t * 1.53)) + (calm ? 0 : .012 * S(t * 1.7)), tired }; }

/** One arrow's whole flight, solved at the moment it leaves: where it is at any time t, and where it stops.
 *  p start, to: where the sight points on the target plane, power 0 to 1, wind m/s. */
export function loft(p, to, power, wind) { const dx = to.x - p.x, dy = to.y - p.y, dz = to.z - p.z, t = Math.hypot(dx, dy, dz) / SPEED, k = .45 + .55 * power, v = [dx / t * k, (dy / t + 490.5 * t) * k, dz / t * k], a = wind * 10; // the sight is set for this distance at full draw, so a short draw falls low
  const pos = s => [p.x + v[0] * s + a / 2 * s * s, p.y + v[1] * s - 490.5 * s * s, p.z + v[2] * s], dir = s => [v[0] + a * s, v[1] - 981 * s, v[2]], drop = y => (v[1] + Math.sqrt(Math.max(0, v[1] ** 2 + 1962 * (p.y - y)))) / 981;
  let end = drop(0), on = 'ground'; { const s = drop(101), [x, , z] = pos(s); if (p.y > 101 && Math.abs(x) < 196 && z > -86 && z < -38) { end = s; on = 'bench'; } }
  if (v[2] < 0) { const s = (to.z - p.z) / v[2], [x, y] = pos(s); if (s < end && Math.abs(x) < BUTT && Math.abs(y - MID) < BUTT) { end = s; on = 'target'; } } return { pos, dir, end, on }; }

const add = (g, geo, m) => { const o = new T.Mesh(geo, m); g.add(o); return o; }, M = (color, roughness, o = {}) => new T.MeshStandardMaterial({ color, roughness, ...o });
const woodM = new T.MeshPhysicalMaterial({ map: texTimber, roughness: .42, clearcoat: .6, clearcoatRoughness: .3 }), alloy = M(0x2b2e30, .45, { metalness: .8, normalMap: texGrain, normalScale: new T.Vector2(.15, .15) }), limbM = M(0xe9e0c8, .38), shaftM = M(0xd9b27c, .55), tipM = M(0xb9bdbf, .3, { metalness: 1 }), cockM = M(0xd2321c, .7, { side: T.DoubleSide }), vaneM = M(0xf2e04a, .7, { side: T.DoubleSide }), nockM = M(0xc22a18, .5);
let parts = null; const vane = a => { const g = ex(poly([[3.2, .2], [10.4, .2], [9.6, .7], [4.6, 1.75, .5], [3.2, 1.5, .3]]), -.05, .05, { b: 0 }); return at(g, 0, 0, 0, a); };
/** an arrow: nock at 0, point at x = REACH */
export function arrow() { parts ||= [[lathe([[.4, 0], [.4, .3], [REACH - 3, .3], [REACH - 3, 0]], 12), shaftM], [lathe([[REACH - 3.4, 0], [REACH - 3.4, .36], [REACH - 2, .36], [REACH, .03]], 12), tipM], [lathe([[-.7, 0], [-.7, .26], [1.1, .34], [1.3, 0]], 12), nockM], [vane(0), cockM], [merge([vane(2.094), vane(-2.094)]), vaneM]]; const g = new T.Group(); for (const p of parts) add(g, ...p); return g; }

const PIN = [9, 12, -5.6], SEG = 22, LIMB = 52, BRACE = -21, FULL = -67;
/** the bow with both hands. Everything sits in `view`, a child of the camera. */
export function createBow() {
  const view = new T.Group(), hold = new T.Group(), g = new T.Group(); view.add(hold); hold.add(g); g.rotation.y = Math.PI / 2;
  const front = [[2, 25, .4], [3.4, 18, 3], [2.6, 8, 3], [2.5, 0, 2], [3.6, -5, 2], [3.2, -12, 2], [3.7, -17, 2], [2, -25, .4]], back = [[-1.8, -25, .4], [-2, -17, 2], [-1.1, -13.5, 1], [-2.4, -8.5, 2.5], [-.9, -3, .9], [-2.2, .6, .8], [-2.4, 8, 3], [-2.4, 17, 2], [-1.8, 25, .4]];
  add(g, merge([ex(poly([...front, ...back]), .5, 2.2, { b: .4, seg: 4 }), ex(poly([[2.5, -1.3, .3], ...front.slice(4), ...back.slice(0, 5), [-1.8, -1.3, .3]]), -2.2, .7, { b: .4, seg: 4 }), ex(poly([...front.slice(0, 2), [3, 20.5, .3], [-2.1, 20.5, .3], ...back.slice(7)]), -2.2, .7, { b: .4, seg: 4 })]), woodM);
  const rod = (a, b, r) => tube([a, b], r); add(g, merge([rod([1, PIN[1], 2.2], [PIN[0], PIN[1], 2.6], .32), rod([PIN[0], PIN[1] + 5, 2.6], [PIN[0], PIN[1] - 6, 2.6], .3), rod([PIN[0], PIN[1], 2.6], [PIN[0], PIN[1], PIN[2] + 1.5], .13), tube(Array.from({ length: 20 }, (_, i) => [PIN[0], PIN[1] + Math.cos(i * .31416) * 1.4, PIN[2] + Math.sin(i * .31416) * 1.4]), .13, true), rod([PIN[0], PIN[1] - 1.4, PIN[2]], [PIN[0], PIN[1] - .1, PIN[2]], .035), rod([.6, -.55, .8], [.6, -.45, -.5], .12)]), alloy);
  const bead = add(g, new T.SphereGeometry(.14, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(2.6, .3, .1) })); bead.position.set(...PIN);
  const limbs = [1, -1].map(s => { const geo = new T.BoxGeometry(1, 1, 1, 1, SEG, 1), u = geo.attributes.uv; geo.userData.base = geo.attributes.position.array.slice(); const m = add(g, geo, limbM); m.frustumCulled = false; add(g, ex(poly([[-1.6, s * 21], [1.8, s * 21], [1.1, s * 28], [-.9, s * 28]], .4), -1.9, 1.9, { b: .2 }), alloy); return { geo, s }; });
  const string = M(0xefe9d8, .8, { transparent: true }), strands = [0, 1].map(() => add(g, new T.CylinderGeometry(.13, .13, 1, 8), string)), serving = add(g, new T.CylinderGeometry(.19, .19, 9, 10), M(0x1d1f20, .8)), nocked = arrow(); g.add(nocked);
  const left = gripHand({ o: [-.1, -2.4], a: -Math.PI / 2 - .08, hd: 2.5, hw: 2.1, v0: 1.6, side: -1, dir: [-.93, -.1, .3] }), right = gripHand({ o: [0, 3.5], a: -Math.PI / 2, hd: .3, hw: .3, v0: .6, dir: [-.95, -.14, .26] }); g.add(left, right); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  /* limbs: bend until the string, which never stretches, just reaches the fingers */
  const angle = (s, k) => .1 + 1.5 * s * (1 - s) - .42 * s * s + k * s * (1.15 - .4 * s), tip = k => { let x = 0, y = 24; for (let i = 0; i < SEG; i++) { const a = angle((i + .5) / SEG, k); x -= Math.sin(a) * LIMB / SEG; y += Math.cos(a) * LIMB / SEG; } return [x, y]; }, len = Math.hypot(tip(0)[0] - BRACE, tip(0)[1]);
  function bend(nx) { let lo = -.4, hi = 1.6; for (let i = 0; i < 14; i++) { const k = (lo + hi) / 2, [x, y] = tip(k); Math.hypot(x - nx, y) > len ? lo = k : hi = k; } const k = (lo + hi) / 2, C = [[0, 24, angle(0, k)]]; for (let i = 0; i < SEG; i++) { const a = angle((i + .5) / SEG, k), c = C[i]; C.push([c[0] - Math.sin(a) * LIMB / SEG, c[1] + Math.cos(a) * LIMB / SEG, angle((i + 1) / SEG, k)]); }
    for (const { geo, s } of limbs) { const p = geo.attributes.position, b = geo.userData.base; for (let i = 0; i < p.count; i++) { const q = Math.round((b[i * 3 + 1] + .5) * SEG), j = s > 0 ? q : SEG - q, [x, y, a] = C[j], u = j / SEG, d = b[i * 3] * (1 - u * .5), w = b[i * 3 + 2] * (4.3 - 2.7 * u * u); p.setXYZ(i, x + Math.cos(a) * d, s * (y + Math.sin(a) * d), w); } p.needsUpdate = true; geo.computeVertexNormals(); }
    strands.forEach((m, i) => { const s = i ? -1 : 1, e = C[SEG], dx = nx - e[0], dy = -s * e[1]; m.position.set((e[0] + nx) / 2, s * e[1] / 2, 0); m.scale.y = Math.hypot(dx, dy); m.rotation.z = -Math.atan2(dx, dy); }); serving.position.set(nx, 0, 0); }
  /** draw 0..1, up: how far the bow is raised, kt: seconds since the last arrow left, sx and sy: sight offset in radians, zoom: world magnification next to the bow's own, lift: how steeply the arrow points */
  function pose({ draw, up, kt, sx, sy, zoom, lift, swing, armed, tall, t }) { const buzz = kt < .6 ? Math.sin(kt * 95) * Math.exp(-kt * 9) * 2.2 : 0, nx = BRACE + (FULL - BRACE) * draw + buzz; bend(nx); string.opacity = 1 - .6 * draw;
    const away = kt < .12 ? 0 : smooth(kt, .12, .5) * (1 - smooth(kt, .62, 1.05)), hx = kt < .5 ? FULL + (kt < .12 ? -kt * 30 : -3.6) : nx; right.position.set(hx - away * 12 + .4, -away * 46, away * 20); nocked.visible = armed && kt > .56; nocked.position.set(nx - away * 12, -away * 46, away * 20); nocked.rotation.z = away * .9;
    const k = 1 / zoom, jump = Math.exp(-kt * 7) * Math.min(1, kt * 30), breath = Math.sin(t * 1.6) * .4 * (1 - up), L = (a, b) => a + (b - a) * up; view.scale.set(k, k, 1); /* the far view is magnified, the bow is not */
    hold.position.set(L(tall ? 2 : -3, -PIN[2]) + Math.tan(sx) * 75 * zoom + swing[0] * (30 - 22 * up), L(-19, -PIN[1]) + Math.tan(sy) * 75 * zoom + breath - swing[1] * (26 - 20 * up) - jump * 2.2, -66 + (1 - up) * 4 - jump * 5); hold.rotation.set(lift * up - jump * .1, sx * -.8 * zoom, -.62 * (1 - up) + Math.sin(t * 2.3) * .004 + sx * zoom * .35); }
  return { view, pose }; }

const strawT = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#a8894c'; q.fillRect(0, 0, 512, 128); for (let i = 0; i < 2600; i++) { const x = Math.random() * 540 - 30, y = Math.random() * 128, l = 14 + Math.random() * 46; q.strokeStyle = ['#e6cd8c', '#d3b46c', '#bf9d56', '#8a6d38', '#f0dca4'][i % 5]; q.lineWidth = .7 + Math.random() * 1.1; q.beginPath(); q.moveTo(x, y); q.lineTo(x + l, y + (Math.random() - .5) * 7); q.stroke(); } q.fillStyle = '#5d4724'; q.globalAlpha = .5; q.fillRect(0, 124, 512, 4); for (const x of [90, 256, 422]) q.fillRect(x, 0, 4, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
/** the straw block and its paper, plus the small picture of it for the corner of the screen */
export function createButt(std, label) {
  const g = new T.Group(), straw = std(0xffffff, 1, { map: strawT() }), post = std(0x6d4a2c, .85, { map: texBench }), box = (w, h, d, m, x, y, z, r = 0) => { const o = add(g, new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.z = r; o.castShadow = o.receiveShadow = true; return o; };
  for (let i = 0; i < 6; i++) box(BUTT * 2, 21.6, 24, straw, 0, MID - BUTT + 11 + i * 22, -12.2 - (i % 2) * .6); for (const x of [-50, 50]) { box(3, BUTT * 2 + 4, 1, post, x, MID, .1); box(9, 200, 9, post, x * 1.2, 100, -30, x > 0 ? -.06 : .06); } box(150, 8, 10, post, 0, 60, -29);
  const c = document.createElement('canvas'); c.width = c.height = 1024; const q = c.getContext('2d'), INK = ['#f4f1e6', '#f4f1e6', '#1c1d1e', '#1c1d1e', '#2f86c4', '#2f86c4', '#d2321f', '#d2321f', '#f2c52e', '#f2c52e'];
  const rings = (q, R, x, y, w) => { INK.forEach((f, i) => { const r = R * (1 - i / 10); q.beginPath(); q.arc(x, y, r, 0, 7); q.fillStyle = f; q.fill(); q.strokeStyle = i === 3 || i === 2 ? '#e9e6dc' : '#1c1d1e'; q.lineWidth = w; q.stroke(); }); q.beginPath(); q.arc(x, y, R * .05, 0, 7); q.stroke(); };
  q.fillStyle = '#ece8da'; q.fillRect(0, 0, 1024, 1024); rings(q, 490, 512, 512, 2.5); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 16; const face = add(g, new T.PlaneGeometry(1, 1), std(0xffffff, .9, { map })); face.position.set(0, MID, 4); face.receiveShadow = true;
  let sign = null, m = 18; const pic = document.getElementById('butt'), p = pic.getContext('2d');
  /** show: arrows so far, as cm from the middle; the newest is ringed */
  const show = hits => { const R = 126; p.clearRect(0, 0, 264, 264); rings(p, R, 132, 132, 1.5); hits.forEach(([x, y], i) => { const k = R / (FACES[m] / 2), l = Math.max(1, Math.hypot(x, y) * k / R), X = 132 + x * k / l, Y = 132 - y * k / l; p.beginPath(); p.arc(X, Y, 6, 0, 7); p.fillStyle = '#12100c'; p.fill(); p.lineWidth = 3; p.strokeStyle = '#fff'; p.stroke(); if (i === hits.length - 1) { p.beginPath(); p.arc(X, Y, 14, 0, 7); p.stroke(); } }); };
  return { g, show, get z() { return 4 - m * 100; } /* the paper sits clear of the straw, or they flicker into each other at 70 m */, get width() { return FACES[m]; }, place(d) { m = d; g.position.z = -d * 100; face.scale.setScalar(FACES[d] * 1024 / 980); sign?.removeFromParent(); sign = label(d + ' m', 56, 28, 250, '#1d1a15', '#f3ead2'); sign.position.set(116, 34, 0); g.add(sign); } }; }
