// Gloved hands, built to wrap whatever they hold. Gun space: x forward, y up, z to the right. Centimetres.
import * as T from 'three';
import { finish, merge, texStipple, texGrain } from './kit.js';
const V = a => new T.Vector3(...a), RAD = Math.PI / 180;
const GLOVE = new T.MeshStandardMaterial({ color: 0x5c5a4b, roughness: .88, normalMap: texStipple, normalScale: new T.Vector2(.5, .5) }), PAD = new T.MeshStandardMaterial({ color: 0x1f2222, roughness: .7, normalMap: texGrain, normalScale: new T.Vector2(.3, .3) }), SLEEVE = new T.MeshStandardMaterial({ color: 0x3d4f58, roughness: .95, normalMap: texStipple, normalScale: new T.Vector2(.35, .35) });

/** smooth rounded tube through points P with radii R (number, or [along hint, across]) */
export function limb(P, R, hint = [0, 1, 0], seg = 16, sub = 6) {
  P = P.map(V); R = R.map(r => Array.isArray(r) ? r : [r, r]); const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), rows = [], n = P.length, h = V(hint);
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub + (i === n - 2); k++) { const t = k / sub, A = Math.max(i - 1, 0), D = Math.min(i + 2, n - 1); rows.push({ c: new T.Vector3(...['x', 'y', 'z'].map(q => cr(P[A][q], P[i][q], P[i + 1][q], P[D][q], t))), r: [0, 1].map(q => cr(R[A][q], R[i][q], R[i + 1][q], R[D][q], t)) }); }
  rows.forEach((w, i) => { w.t = rows[Math.min(i + 1, rows.length - 1)].c.clone().sub(rows[Math.max(i - 1, 0)].c).normalize(); }); const cap = (w, s) => [.38, .72, .93].map((q, i) => { const z = Math.sqrt(1 - q * q) * Math.min(...w.r) * s; return { t: w.t, c: w.c.clone().addScaledVector(w.t, z), r: w.r.map(r => r * q) }; });
  const S = [...cap(rows[0], -1), ...rows, ...cap(rows.at(-1), 1).reverse()]; let last = h.clone();
  const rings = S.map(w => { const a = last.clone().addScaledVector(w.t, -last.dot(w.t)); if (a.lengthSq() < 1e-4) a.set(w.t.y, w.t.z, w.t.x).addScaledVector(w.t, -a.dot(w.t)); a.normalize(); last = a; const b = w.t.clone().cross(a); return Array.from({ length: seg }, (_, j) => { const q = j / seg * Math.PI * 2; return w.c.clone().addScaledVector(a, Math.cos(q) * w.r[0]).addScaledVector(b, Math.sin(q) * w.r[1]); }); });
  const pos = [], tri = (...v) => v.forEach(p => pos.push(p.x, p.y, p.z)); for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, a = rings[i][j], b = rings[i][k], c = rings[i + 1][k], d = rings[i + 1][j]; tri(a, b, c); tri(a, c, d); }
  const e = rings.at(-1), c0 = S[0].c, c1 = S.at(-1).c; for (let j = 0; j < seg; j++) { const k = (j + 1) % seg; tri(c0, rings[0][k], rings[0][j]); tri(c1, e[j], e[k]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return finish(g, 1.3); }

const group = parts => { const g = new T.Group(); for (const [geos, mat] of parts) { if (!geos.length) continue; const m = new T.Mesh(merge(geos), mat); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
function arm(W, dir, hint) { const d = V(dir).normalize(), at = q => V(W).addScaledVector(d, q).toArray(); return { glove: [limb([W, at(3), at(6)], [[2.7, 2.2], [2.75, 2.45], [3, 2.75]], hint, 22)], pad: [limb([at(4.6), at(6.4)], [[3.15, 2.9], [3.2, 2.95]], hint, 22, 2)], sleeve: [limb([at(6), at(8), at(17), at(40)], [[3.2, 3], [3.7, 3.45], [4.6, 4.3], [5.6, 5.3]], hint, 24)] }; }

/** A hand closed round a grip. o: top of the grip, a: direction it runs (radians), hd/hw: half depth and half width, side: 1 right hand, -1 left */
export function gripHand({ o, a, hd, hw, v0 = 1.6, side = 1, trigger, wrist, dir = [-.8, -.5, .3], thumb = 1 }) {
  const d = [Math.cos(a), Math.sin(a)], u = [-d[1], d[0]], P = (v, f, z) => [o[0] + d[0] * v + u[0] * f, o[1] + d[1] * v + u[1] * f, z * side], glove = [], pad = [], n = trigger ? 3 : 4, gap = 1.92, ax = [...d, 0];
  for (let i = 0; i < n; i++) { const v = v0 + i * gap, k = i === n - 1 ? .86 : 1, r = .92 * k, q = [128, 92, 48, 2, -44, -84].map(e => P(v + (e < 0 ? -.15 : 0), Math.cos(e * RAD) * (hd + r), Math.sin(e * RAD) * (hw + r))); glove.push(limb(q, [1.02, 1, .96, .92, .86, .76].map(x => x * k), ax)); pad.push(limb([112, 92, 72].map(e => P(v, Math.cos(e * RAD) * (hd + r + .42), Math.sin(e * RAD) * (hw + r + .42))), [.5 * k, .72 * k, .5 * k], ax, 12, 4)); }
  const vm = v0 + (n - 1) * gap / 2 + (trigger ? -.5 : 0), W = wrist || P(vm + 1.4, -(hd + 5.4), hw * .3 + 1.5), span = n * gap / 2 + (trigger ? 1.5 : .7);
  glove.push(limb([W, P(vm + .4, -(hd + 2.3), hw + .7), P(vm, -(hd * .5), hw + 1.15)], [[2.6, 2.1], [span * .98, 1.8], [span, 1.15]], ax, 24));
  if (thumb) glove.push(limb([P(v0 - .2, -(hd + 2.2), hw * .7), P(v0 - 1, -(hd + 1.15), -hw * .25), P(v0 - 1.1, -hd * .3, -(hw + .95)), P(v0 - .9, hd * .7, -(hw + 1.1)), P(v0 - .7, hd + 1.5, -(hw + .85))], [1.7, 1.4, 1.14, 1.04, .8], ax));
  if (trigger) { const [x, y] = trigger, z = e => e * side; glove.push(limb([P(v0 - 1.5, -(hd * .5), hw + 1.15), P(v0 - 1.9, hd * .7, hw + 1.25), [x - 1.5, y + .15, z(hw * .7 + .8)], [x + .25, y, z(hw * .3 + .5)], [x + .7, y - .05, z(-.3)]], [1.04, 1, .92, .84, .72], ax)); pad.push(limb([P(v0 - 1.6, -hd * .35, hw + 1.65), P(v0 - 1.75, hd * .25, hw + 1.7)], [.6, .6], ax, 12, 4)); }
  const A = arm(W, [dir[0], dir[1], dir[2] * side], ax); return group([[[...glove, ...A.glove], GLOVE], [[...pad, ...A.pad], PAD], [A.sleeve, SLEEVE]]); }

/** A left hand cupping a forend from below. x: front finger, cy/ry/rz: centre height and half sizes */
export function cupHand({ x, cy, ry, rz, dir = [-.74, -.5, -.46] }) { const glove = [], pad = [], at = (X, e, r) => [X, cy + Math.sin(e * RAD) * (ry + r), Math.cos(e * RAD) * (rz + r)], ax = [1, 0, 0];
  for (let i = 0; i < 4; i++) { const X = x - i * 2.02, k = i === 3 ? .86 : 1, r = .92 * k; glove.push(limb([-142, -108, -72, -34, 0, 26].map((e, j) => at(X + j * .12, e, r)), [1.02, 1, .96, .92, .86, .76].map(q => q * k), ax)); pad.push(limb([-126, -108, -90].map(e => at(X, e, r + .42)), [.5 * k, .72 * k, .5 * k], ax, 12, 4)); }
  const W = [x - 8.6, cy - ry - 4.4, -rz - 4.6]; glove.push(limb([W, [x - 5.2, cy - ry - 2.5, -rz - 1.9], [x - 3.1, cy - ry - 1.1, -rz * .35]], [[2.6, 2.1], [4, 1.8], [4.3, 1.1]], ax, 24));
  glove.push(limb([[x - 6, cy - ry - 1.5, -rz - 1.9], [x - 3.8, cy - ry * .45, -rz - 1.5], [x - 1.4, cy + ry * .12, -rz - 1.1], [x + 1.2, cy + ry * .36, -rz - .85]], [1.7, 1.3, 1.08, .82], ax));
  const A = arm(W, dir, ax); return group([[[...glove, ...A.glove], GLOVE], [[...pad, ...A.pad], PAD], [A.sleeve, SLEEVE]]); }

/* ---- how each gun is held. mid: the support hand's palm, mag: where it goes to reload ---- */
const GRIP = -Math.PI / 2 - .4, stdGrip = t => ({ o: [-8.7, -3.9], a: GRIP, hd: 2.15, hw: 1.45, v0: 2.1, trigger: t });
const HOLD = {
  rifle: (b, c) => ({ right: stdGrip([-4, -5.6]), mag: [2.8, -15, 0], left: b.foregrip === 'vert' ? { v: 1, x: 8 + c.hg * .55 } : b.foregrip === 'angled' ? { x: 8 + c.hg * .55 + 2.6, cy: -2.4, ry: 2.6, rz: 2.2 } : { x: 8 + c.hg * .55 + 2, cy: b.guard === 'alloy' ? 0 : -.3, ry: 2.35, rz: 2.4 } }),
  smg: (b, c) => ({ right: stdGrip([-2.6, -5.5]), mag: [5, -13, 0], left: b.foregrip === 'vert' ? { v: 1, x: 8 + c.hg * .55 } : b.foregrip === 'angled' ? { x: 17, cy: -2.4, ry: 2.6, rz: 2.2 } : { x: 17.6, cy: 0, ry: 2.1, rz: 2 } }),
  pistol: () => { const g = { o: [-5.6, -4], a: -Math.PI / 2 - .25, hd: 2.85, hw: 1.6, v0: 1.7 }; return { right: { ...g, trigger: [-.6, -4.2], dir: [-.93, -.3, .2] }, mag: [-8, -12, 0], left: { wrap: { ...g, hd: 4.2, hw: 2.9, v0: 1.9, side: -1, dir: [-.9, -.28, .36], wrist: [-13.6, -7.2, -5] } } }; },
  shotgun: b => ({ right: b.stock === 'field' ? { o: [-14.7, -2.2], a: -1.98, hd: 2.3, hw: 1.6, v0: 1.8, trigger: [-8.6, -4.4] } : b.stock === 'bird' ? { o: [-13.2, -1], a: -2.35, hd: 1.95, hw: 1.55, v0: 1.8, trigger: [-7, -4.4], wrist: [-21, -4.5, 4.4] } : { o: [-10.6, -.7], a: -2.45, hd: 2.15, hw: 1.6, v0: 1.6, trigger: [-5, -4.8], wrist: [-18.6, -4.6, 4.8] }, mag: [3.6, -3.4, 0], pump: 1, left: { x: 28.5, cy: -2.6, ry: 2, rz: 2.15 } }),
  sniper: b => ({ right: b.stock === 'prec' ? stdGrip([-3.8, -6]) : { o: [-9.6, -2], a: -2.5, hd: 2.1, hw: 1.8, v0: 1.7, trigger: [-4.4, -5.8], wrist: [-17.6, -6.6, 5] }, bolt: 1, mag: [2.9, -8, 0], left: b.stock === 'prec' ? { x: 20, cy: 0, ry: 2.2, rz: 2.2 } : { x: 18, cy: -2.3, ry: 1.9, rz: 2.35 } }) };
const cache = new Map();
/** hands for the gun as built: { R, L, reach, pump, bolt } */
export function handsFor(id, opt, c) { const h = HOLD[id](opt, c), key = id + JSON.stringify(h); if (!cache.has(key)) { const l = h.left; cache.set(key, { R: gripHand(h.right), L: l.wrap ? gripHand(l.wrap) : l.v ? gripHand({ o: [l.x, -2.4], a: -Math.PI / 2, hd: 1.6, hw: 1.5, v0: 2.1, side: -1, dir: [-.78, -.4, .46] }) : cupHand(l), reach: V(h.mag).sub(l.wrap ? V([-7, -8.5, -2]) : l.v ? V([l.x, -6, 0]) : V([l.x - 3, l.cy - l.ry, 0])), pump: h.pump, bolt: h.bolt }); } return cache.get(key); }
