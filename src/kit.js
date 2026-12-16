// Geometry, texture and material helpers. All model units are centimetres.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ---------- procedural textures ---------- */
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function noise(n, cells, oct) { // tileable value noise, 0..1
  const out = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const c = cells << o, g = new Float32Array(c * c).map(rnd);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / n * c, fy = y / n * c, ix = fx | 0, iy = fy | 0;
      let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const jx = (ix + 1) % c, jy = (iy + 1) % c;
      out[y * n + x] += amp * ((g[iy * c + ix] * (1 - u) + g[iy * c + jx] * u) * (1 - v) + (g[jy * c + ix] * (1 - u) + g[jy * c + jx] * u) * v);
    }
    tot += amp; amp *= .55;
  }
  return out.map(v => v / tot);
}
export function tex(c, cm, srgb) {
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / cm, 1 / cm);
  t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
function paint(n, f) { const c = cv(n), g = c.getContext('2d'), d = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const p = f(i, i % n, (i / n) | 0); d.data[i * 4] = p[0]; d.data[i * 4 + 1] = p[1]; d.data[i * 4 + 2] = p[2]; d.data[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); return c; }
function normalFrom(h, n, k) { return paint(n, (i, x, y) => {
  const dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * k, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * k, l = Math.hypot(dx, dy, 1);
  return [(-dx / l * .5 + .5) * 255, (dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255]; }); }

const N = 512, soft = noise(N, 4, 5), fine = noise(N, 64, 3);
export const fbm = (x, y) => soft[(y & 511) * N + (x & 511)]; // 0..1, centred near .5
export const texConcrete = (r, g, b, cm = 300) => tex(paint(N, (i, x, y) => { const v = .8 + (soft[i] - .5) * .3 + (fine[i] - .5) * .2 - (y % 256 < 2 || x % 512 < 2 ? .3 : 0); return [r * v, g * v, b * v]; }), cm, true);
export const texCrumb = (r, g, b, cm) => tex(paint(N, i => { const v = .3 + fine[i] * 1.2 + (soft[i] - .5) * .35; return [r * v, g * v, b * v]; }), cm, true);
export const texGrain = tex(normalFrom(fine, N, 2.2), 2.6);
const stip = new Float32Array(N * N); // moulded polymer stipple
for (let k = 0; k < 5200; k++) { const cx = rnd() * N, cy = rnd() * N, r = 2 + rnd() * 2.4;
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y) / r; if (d < 1) { const i = ((cy + y + N) % N | 0) * N + ((cx + x + N) % N | 0); stip[i] = Math.max(stip[i], 1 - d * d); } } }
export const texStipple = tex(normalFrom(stip, N, 1.1), 3.2);
const rc = paint(N, i => { const v = 120 + soft[i] * 110 + (fine[i] - .5) * 40; return [255, v, 255]; });
{ const g = rc.getContext('2d'); g.globalAlpha = .35; // hairline handling marks
  for (let i = 0; i < 70; i++) { g.strokeStyle = rnd() > .5 ? '#ff50ff' : '#ffd0ff'; g.lineWidth = .6 + rnd() * .5; const x = rnd() * N, y = rnd() * N, a = rnd() * .7 - .35, l = 20 + rnd() * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
export const texRough = tex(rc, 17);

const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const wood = (a, b, cm) => tex(paint(N, (i, x, y) => {
  const w = soft[((y >> 1) * N + (x >> 3)) % (N * N)], ring = Math.sin((y / N * 9 + w * 2.6) * 6.283) * .5 + .5, pore = fine[(y * N + (x >> 4)) % (N * N)];
  return mixc(mixc(a, b, ring * .75 + w * .25), [20, 9, 4], Math.max(0, pore - .58) * 1.5); }), cm, true);
export const texTimber = wood([148, 78, 36], [82, 36, 15], 15);
export const texBench = wood([150, 108, 70], [112, 76, 46], 60);
export const texCarbon = tex(paint(128, (i, x, y) => { const a = ((x >> 4) + (y >> 4)) & 3, s = a < 2 ? Math.sin((x % 16) / 16 * 3.14) : Math.sin((y % 16) / 16 * 3.14); const v = 14 + s * (a < 2 ? 44 : 22); return [v, v, v + 3]; }), 1.8, true);
const c1 = noise(N, 5, 3), c2 = noise(N, 7, 3), c3 = noise(N, 9, 2);
const camo = (p, cm) => tex(paint(N, i => c1[i] > .56 ? p[1] : c2[i] > .57 ? p[2] : c3[i] > .66 ? p[3] : p[0]), cm, true);
export const texJungle = camo([[76, 84, 48], [38, 46, 30], [118, 100, 62], [20, 22, 18]], 22);
export const texUrban = camo([[126, 130, 132], [62, 66, 70], [176, 178, 176], [30, 32, 34]], 22);
export const texBatik = (() => { const c = cv(N), g = c.getContext('2d'); g.fillStyle = '#5c1420'; g.fillRect(0, 0, N, N); // flower-and-dot repeat, wax-line style
  const fl = (x, y, r, col) => { g.save(); g.translate(x, y); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(r * .55, 0, r * .42, r * .17, 0, 0, 7); g.fillStyle = col; g.fill(); g.strokeStyle = '#f3d9a4'; g.lineWidth = 3; g.stroke(); } g.beginPath(); g.arc(0, 0, r * .17, 0, 7); g.fillStyle = '#f3d9a4'; g.fill(); g.restore(); };
  for (const [x, y] of [[0, 0], [N, 0], [0, N], [N, N], [N / 2, N / 2]]) fl(x, y, 120, '#c9602c');
  for (const [x, y] of [[N / 2, 0], [N / 2, N], [0, N / 2], [N, N / 2]]) fl(x, y, 74, '#2d6a6a');
  g.fillStyle = '#f3d9a4'; for (let a = 0; a < 4; a++) for (let i = 1; i < 6; i++) { const t = i / 6 * N / 2, sx = a & 1 ? -1 : 1, sy = a & 2 ? -1 : 1; g.beginPath(); g.arc(N / 2 + sx * (t * .42 + 98), N / 2 + sy * (t * .42 + 98), 5, 0, 7); g.fill(); }
  return tex(c, 9, true); })();

/* ---------- finishes ---------- */
// metal/rough override the part's own surface when given; css is the swatch
export const FINISH = {
  black: { name: 'Black', color: 0x202225 }, graphite: { name: 'Graphite', color: 0x3c4146 }, silver: { name: 'Raw alloy', color: 0xa9adb0, metal: 1, rough: .5 },
  tan: { name: 'Desert tan', color: 0xa98655 }, olive: { name: 'Olive', color: 0x50573a }, bone: { name: 'Bone', color: 0xd6d0c0 },
  red: { name: 'Signal red', color: 0xb3251c }, blue: { name: 'Lane blue', color: 0x1f5c8c }, brass: { name: 'Brass', color: 0xc99a48, metal: 1, rough: .34 },
  timber: { name: 'Timber', map: texTimber, metal: 0, rough: .42, coat: .6 }, carbon: { name: 'Carbon', map: texCarbon, metal: .1, rough: .4, coat: 1 },
  jungle: { name: 'Jungle camo', map: texJungle }, urban: { name: 'Urban camo', map: texUrban }, batik: { name: 'Batik', map: texBatik, coat: .4 },
};

/* ---------- materials ---------- */
export function surface(alloy) {
  const m = new T.MeshPhysicalMaterial({ roughnessMap: texRough, clearcoatRoughness: .34 });
  m.userData.alloy = alloy; const bare = { value: new T.Color(alloy ? 0xb9bcbd : 0x8b8a85) };
  m.userData.bare = bare;
  m.onBeforeCompile = s => { // bevelled edges rub through to bare material
    s.uniforms.uBare = bare;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWear;varying float vWear;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWear=aWear;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWear;uniform vec3 uBare;')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        float wn=texture2D(roughnessMap,vRoughnessMapUv*2.3).g;
        float wr=vWear*smoothstep(.66,.95,wn)*${alloy ? '.6' : '.25'};
        diffuseColor.rgb=mix(diffuseColor.rgb,uBare,wr);${alloy ? 'metalnessFactor=mix(metalnessFactor,1.,wr);roughnessFactor=mix(roughnessFactor,.32,wr);' : ''}`);
  };
  m.customProgramCacheKey = () => 'surf' + alloy;
  return m;
}
export function applyFinish(m, id) {
  const f = FINISH[id], a = m.userData.alloy;
  m.map = f.map || null; m.color.set(f.map ? 0xffffff : f.color);
  m.metalness = f.metal ?? (a ? .55 : 0); m.roughness = (f.rough ?? (a ? .62 : .84)) * 1.25;
  m.normalMap = a || f.coat ? texGrain : texStipple; const n = f.coat ? .06 : a ? .22 : .55; m.normalScale.set(n, n);
  m.clearcoat = f.coat || 0; m.needsUpdate = true;
}
const std = (color, metalness, roughness, o = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o });
export const MAT = {
  steel: std(0x2b2d30, .95, .62, { roughnessMap: texRough, normalMap: texGrain, normalScale: new T.Vector2(.15, .15) }),
  bright: std(0xb4b8ba, 1, .36, { roughnessMap: texRough }), brass: std(0xd9a441, 1, .26), copper: std(0xb8653a, 1, .3),
  rubber: std(0x141415, 0, .95, { normalMap: texStipple, normalScale: new T.Vector2(.5, .5) }), void: std(0x020202, 0, 1),
  lens: new T.MeshPhysicalMaterial({ color: 0x060a18, metalness: .2, roughness: .03, clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [260, 260] }),
  glass: new T.MeshPhysicalMaterial({ color: 0x9fc4d8, metalness: 0, roughness: .02, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, clearcoat: 1 }),
  smoke: new T.MeshPhysicalMaterial({ color: 0x1a1712, roughness: .12, transparent: true, opacity: .38, depthWrite: false, clearcoat: 1 }),
};

/* ---------- geometry ---------- */
export function finish(g, crease = .62) { // wear mask, smoothing, box-projected UVs in cm
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('normal'); g.computeVertexNormals();
  const n0 = g.attributes.normal, w = new Float32Array(n0.count);
  for (let i = 0; i < w.length; i++) { const z = Math.abs(n0.getZ(i)); w[i] = g.userData.ex && z > .2 && z < .97 ? 1 : 0; }
  g.setAttribute('aWear', new T.BufferAttribute(w, 1));
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) { const a = Math.abs(n0.getX(i)), b = Math.abs(n0.getY(i)), c = Math.abs(n0.getZ(i));
    for (let k = i; k < i + 3; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k);
      uv[k * 2] = c >= a && c >= b ? X : b >= a ? X : Z; uv[k * 2 + 1] = c >= a && c >= b ? Y : b >= a ? Z : Y; } }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return smooth(g, crease);
}
function smooth(g, crease) { // smooths across soft edges, weighted by face area so large flats stay flat
  const p = g.attributes.position, n = p.count, F = new Float32Array(n), map = new Map(), cos = Math.cos(crease), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const l = b.length(), q = l || 1; F[i] = b.x / q; F[i + 1] = b.y / q; F[i + 2] = b.z / q;
    for (let k = i; k < i + 3; k++) { const key = Math.round(p.getX(k) * 2000) + ',' + Math.round(p.getY(k) * 2000) + ',' + Math.round(p.getZ(k) * 2000); let e = map.get(key); if (!e) map.set(key, e = []); e.push(i, l); } }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) for (let k = i; k < i + 3; k++) { const e = map.get(Math.round(p.getX(k) * 2000) + ',' + Math.round(p.getY(k) * 2000) + ',' + Math.round(p.getZ(k) * 2000)); let x = 0, y = 0, z = 0;
    for (let m = 0; m < e.length; m += 2) { const f = e[m]; if (F[f] * F[i] + F[f + 1] * F[i + 1] + F[f + 2] * F[i + 2] >= cos) { x += F[f] * e[m + 1]; y += F[f + 1] * e[m + 1]; z += F[f + 2] * e[m + 1]; } }
    // a collapsed triangle has no direction: give it one, or it turns the whole frame black through the glow
    let l = Math.hypot(x, y, z); if (!(l > 1e-9)) { x = 0; y = l = 1; z = 0; } out[k * 3] = x / l; out[k * 3 + 1] = y / l; out[k * 3 + 2] = z / l; }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g; }
export const poly = (pts, r = 0) => { // closed outline with optional rounded corners; a point may carry its own radius
  const s = new T.Shape(), n = pts.length;
  pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], R = p[2] ?? r;
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), q = Math.min(R, da * .48, db * .48);
    const s1 = [p[0] + (a[0] - p[0]) / da * q, p[1] + (a[1] - p[1]) / da * q], s2 = [p[0] + (b[0] - p[0]) / db * q, p[1] + (b[1] - p[1]) / db * q];
    i ? s.lineTo(...s1) : s.moveTo(...s1); if (q) s.quadraticCurveTo(p[0], p[1], ...s2); });
  s.closePath(); return s; };
export const rect = (x0, y0, x1, y1, r = .1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
export const circ = (x, y, r) => { const s = new T.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };
export const star = (r1, r2, n) => { const p = []; for (let i = 0; i < n * 4; i++) { const r = i % 4 < 2 ? r1 : r2, a = (i + .5) / (n * 4) * Math.PI * 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return poly(p); };
export function ex(shape, z0, z1, { b = .12, holes = [], seg = 2, curve = 14 } = {}) { // side profile pushed through z0..z1, outline kept at true size
  holes.forEach(h => shape.holes.push(h)); const d = z1 - z0; b = Math.min(b, d * .45);
  const g = new T.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, z0 + b); g.userData.ex = 1; return finish(g); }
export const toX = g => g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0)).scale(new T.Vector3(1, 1, 1))); // (z,y) profile extruded along x
export const exX = (shape, x0, x1, o) => { const g = ex(shape, x0, x1, o); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), c = p.getZ(i); p.setX(i, c); p.setZ(i, -a); const d = n.getX(i), f = n.getZ(i); n.setX(i, f); n.setZ(i, -d);
    if (Math.abs(f) < .7) u.setXY(i, c, Math.abs(d) > Math.abs(n.getY(i)) ? p.getY(i) : -a); } return g; };
export function lathe(pts, seg = 56, crease = .5) { // [[x, radius]...] spun around the bore axis
  const g = new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(p[1], .0001), p[0])), seg); g.rotateZ(-Math.PI / 2);
  const f = finish(g, crease), p = f.attributes.position, u = f.attributes.uv;
  for (let i = 0; i < p.count; i += 3) { let a0 = null; for (let k = i; k < i + 3; k++) { let a = Math.atan2(p.getZ(k), p.getY(k)); if (a0 === null) a0 = a; while (a - a0 > 3.2) a -= 6.2832; while (a - a0 < -3.2) a += 6.2832; u.setXY(k, p.getX(k), a * 2); } }
  return f; }
export function loft(secs, e = 2.6, seg = 40, sub = 8) { // smooth organic body through oval sections {x,y,ax,ay,h,w}
  const keys = ['x', 'y', 'h', 'w', 'a'], S = []; const cr = (a, b, c, d, t) => .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < sub; k++) { const s = {}, A = secs[Math.max(i - 1, 0)], B = secs[i], C = secs[i + 1], D = secs[Math.min(i + 2, secs.length - 1)]; keys.forEach(q => s[q] = cr(A[q], B[q], C[q], D[q], k / sub)); S.push(s); }
  S.push(secs.at(-1)); const pos = [], uvs = [], len = [0], ring = s => { const r = []; for (let j = 0; j < seg; j++) { const t = j / seg * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), u = Math.sign(c) * Math.abs(c) ** (2 / e) * s.h, z = Math.sign(q) * Math.abs(q) ** (2 / e) * s.w; r.push([s.x - Math.sin(s.a) * u, s.y + Math.cos(s.a) * u, z]); } return r; };
  const inset = (s, k, d) => ({ ...s, h: s.h - k, w: s.w - k, x: s.x + Math.cos(s.a) * d, y: s.y + Math.sin(s.a) * d });
  S.unshift(inset(S[0], .16, -.16)); S.push(inset(S.at(-1), .16, .16));
  const R = S.map(ring); for (let i = 1; i < S.length; i++) len[i] = len[i - 1] + Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y); for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, a = R[i][j], b = R[i + 1][j], c = R[i + 1][k], d = R[i][k]; pos.push(...a, ...b, ...c, ...a, ...c, ...d); const v0 = j / seg * 15, v1 = (j + 1) / seg * 15, A = len[i], B = len[i + 1]; uvs.push(A, v0, B, v0, B, v1, A, v0, B, v1, A, v1); }
  [[R[0], S[0], 0], [R.at(-1), S.at(-1), 1]].forEach(([r, s, f]) => { for (let j = 0; j < seg; j++) { const k = (j + 1) % seg; f ? pos.push(s.x, s.y, 0, ...r[k], ...r[j]) : pos.push(s.x, s.y, 0, ...r[j], ...r[k]); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); 
  // face outward whichever way the path runs
  const v = k => new T.Vector3(pos[k], pos[k + 1], pos[k + 2]), m = (R.length >> 1) * seg * 18, nn = v(m + 3).sub(v(m)).cross(v(m + 6).sub(v(m))), mid = S[(R.length >> 1)];
  if (nn.dot(v(m).sub(new T.Vector3(mid.x, mid.y, 0))) < 0) for (let i = 0; i < pos.length; i += 9) for (let q = 0; q < 3; q++) { const t = pos[i + 3 + q]; pos[i + 3 + q] = pos[i + 6 + q]; pos[i + 6 + q] = t; if (q < 2) { const j = i / 9 * 6; if (j < uvs.length) { const u = uvs[j + 2 + q]; uvs[j + 2 + q] = uvs[j + 4 + q]; uvs[j + 4 + q] = u; } } }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const f = finish(g, 1); f.attributes.uv.array.set(uvs); return f; }
export const tube = (pts, r, closed = false) => finish(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed, 'catmullrom', .2), pts.length * 10, r, 18, closed), 1);
export const merge = a => mergeGeometries(a.map(g => g.index ? g.toNonIndexed() : g));
export const at = (g, x, y, z = 0, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))); return g; };
/** cylinder across the gun (z axis) */
export const pin = (x, y, r, z0, z1, b = .08) => ex(circ(x, y, r), z0, z1, { b });
export function screw(x, y, z, r = .42, dir = 1) { const h = []; for (let i = 0; i < 6; i++) h.push([x + Math.cos(i * 1.0472) * r * .52, y + Math.sin(i * 1.0472) * r * .52]);
  return dir > 0 ? ex(circ(x, y, r), z, z + .28, { b: .07, holes: [poly(h)] }) : ex(circ(x, y, r), z - .28, z, { b: .07, holes: [poly(h)] }); }
export function rail(x0, x1) { // accessory rail, sits on y = 0
  const prof = poly([[-.8, 0], [.8, 0], [.8, .38], [1.06, .64], [.8, .9], [-.8, .9], [-1.06, .64], [-.8, .38]]), base = poly([[-.8, 0], [.8, 0], [.8, .56], [-.8, .56]]);
  const a = [exX(base, x0, x1, { b: 0 })]; for (let x = x0 + .1; x < x1 - .45; x += 1) a.push(exX(prof, x, Math.min(x + .52, x1), { b: .04, seg: 1 })); return merge(a); }
export function decal(lines, w, h, color = '#d9d7cf') { const c = cv(1024, Math.round(1024 * h / w)), g = c.getContext('2d'), k = 1024 / w; g.fillStyle = color; g.textBaseline = 'middle';
  lines.forEach(([t, x, y, s, f = '600']) => { g.font = `${f} ${s * k}px "Sofia Sans Condensed","Arial Narrow",sans-serif`; g.fillText(t, x * k, y * k); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, opacity: .82, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); }
