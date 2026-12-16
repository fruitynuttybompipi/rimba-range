// Muzzle blast, gun smoke and dust. Flames are burning-gas shapes cut from noise, shown for two or three frames.
import * as T from 'three';
import { fbm } from './kit.js';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = f(x / w, y / h), i = (y * w + x) * 4; d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = p[3] ?? 255; } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const RAMP = [[0, 0, 0, 0], [.2, 92, 24, 6], [.45, 226, 92, 22], [.72, 255, 178, 84], [1, 255, 240, 205]];
const heat = v => { v = Math.max(0, Math.min(1, v)); let i = 1; while (RAMP[i][0] < v) i++; const a = RAMP[i - 1], b = RAMP[i], t = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); };
const side = o => cv(256, 128, (u, y) => { const v = Math.abs(y * 2 - 1), w = .1 + .95 * u ** .75 * (1 - u) ** .6, d = v / w, n = fbm(u * 210 + o * 97, y * 120 + o * 53) - .5, edge = Math.min(1, u * 5) * 2.6;
  return heat((d < 1.4 ? (1 - d ** 1.7) * (1 - u) ** .8 * 1.05 + n * edge * (1 - u * .4) * Math.max(0, 1.2 - d) : 0) + Math.exp(-((u / .13) ** 2) - (v / .16) ** 2) * .9); });
const front = o => cv(192, 192, (x, y) => { const X = x * 2 - 1, Y = y * 2 - 1, r = Math.hypot(X, Y), c = X / (r || 1), s = Y / (r || 1), R = .3 + 1.5 * (fbm(c * 55 + o * 71 + 99, s * 55 + o * 37 + 99) - .25), n = fbm(X * 80 + o * 61 + 200, Y * 80 + o * 43 + 200) - .5;
  return heat(Math.max(0, 1 - (r / Math.min(.95, R)) ** 1.3) * .85 + n * 2.2 * Math.max(0, 1 - r / Math.min(.95, R)) * Math.min(1, r * 4) + Math.exp(-((r / .13) ** 2)) * .6); });
const puff = o => cv(128, 128, (x, y) => { const r = Math.hypot(x * 2 - 1, y * 2 - 1); return [255, 255, 255, 255 * Math.max(0, 1 - r) ** .8 * Math.max(0, Math.min(1, (fbm(x * 130 + o * 80, y * 130 + o * 50) - .34) * 3.4))]; });

export function createFx() {
  const g = new T.Group(), S = [0, 1, 2, 3].map(side), F = [0, 1, 2, 3].map(front), P = [0, 1, 2].map(puff), pick = a => a[Math.random() * a.length | 0], strip = new T.PlaneGeometry(1, 1).translate(.5, 0, 0);
  const light = new T.PointLight(0xffb066, 0, 600, 1.7); g.add(light);
  let flames = [], puffs = []; const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), to = new T.Vector3(), M = new T.Matrix4();
  const mat = (map, k) => new T.MeshBasicMaterial({ map, color: new T.Color(k, k, k), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  function jet(p, dir, len, wid, k) { const m = new T.Mesh(strip, mat(pick(S), k)); m.position.copy(p); m.matrixAutoUpdate = false; g.add(m); flames.push({ m, p: p.clone(), dir: dir.clone().normalize(), len, wid: wid * (Math.random() < .5 ? -1 : 1), k, n: 0, t: 0 }); }
  function ball(p, s, k) { const m = new T.Sprite(new T.SpriteMaterial({ map: pick(F), color: new T.Color(k, k, k), transparent: true, blending: T.AdditiveBlending, depthWrite: false, rotation: Math.random() * 6.3 })); m.position.copy(p); m.scale.setScalar(s); g.add(m); flames.push({ m, k, s, n: 0, t: 0 }); }
  function smoke(p, v, size, grow, life, alpha, shade = 0x9c9a94) { if (puffs.length > 90) return; const m = new T.Sprite(new T.SpriteMaterial({ map: pick(P), color: shade, transparent: true, opacity: 0, depthWrite: false, rotation: Math.random() * 6.3 })); m.position.copy(p); m.scale.setScalar(size); g.add(m); puffs.push({ m, v, size, grow, life, alpha, t: 0, spin: Math.random() - .5 }); }
  /** p muzzle tip; f forward, u up, r right (unit vectors) */
  function shoot(p, f, u, r, type, size = 1, dim = 1) { // dim < 1: a repeat shot, kept small and dark so rapid fire never strobes
    const j = () => (Math.random() - .5), big = { cap: 1.2, hider: .62, brake: .7, supp: .1 }[type] * (.8 + Math.random() * .4) * size * (dim < 1 ? .55 : 1), at = (a, b, c) => p.clone().addScaledVector(f, a).addScaledVector(u, b).addScaledVector(r, c);
    if (type !== 'supp') { jet(at(-.3, 0, 0), f.clone().addScaledVector(u, j() * .1).addScaledVector(r, j() * .1), 21 * big, 12 * big, 2.4 * dim); ball(at(3.5 * big, 0, 0), 15 * big, 1.5 * dim); }
    else ball(at(.4, 0, 0), 3, .5);
    if (type === 'brake') for (const s of [-1, 1]) for (const x of [-4.2, -2.6]) jet(at(x, 0, s * 1.1), r.clone().multiplyScalar(s).addScaledVector(f, -.25 + j() * .3).addScaledVector(u, j() * .3), (10 + Math.random() * 4) * size * (dim < 1 ? .6 : 1), 6, 1.7 * dim);
    if (type === 'hider') for (let i = 0; i < 3; i++) { const a = Math.random() * 6.3; jet(at(-1, 0, 0), f.clone().addScaledVector(u, Math.sin(a) * .55).addScaledVector(r, Math.cos(a) * .55), 9, 4, 1.1 * dim); }
    light.position.copy(at(5, 1, 0)); light.intensity = 26000 * big * (dim < 1 ? .06 : 1);
    for (let i = 0; i < 5; i++) smoke(at(2 + i * 2, 0, 0), f.clone().multiplyScalar(40 + i * 26 + Math.random() * 20).addScaledVector(u, j() * 14).addScaledVector(r, j() * 16), 3 + i, 20, .9 + Math.random() * .9, .16);
    if (type === 'brake') for (const s of [-1, 1]) for (let i = 0; i < 2; i++) smoke(at(-3, 0, s * 2), r.clone().multiplyScalar(s * (50 + i * 30)).addScaledVector(f, -12 + j() * 10), 3, 20, 1, .13); }
  function dust(p, n, shade, k = 1) { if (puffs.length > 84) return; for (let i = 0; i < 4; i++) smoke(p.clone(), n.clone().multiplyScalar(30 + Math.random() * 50).add(new T.Vector3((Math.random() - .5) * 50, Math.random() * 40, 0)), 4 * k, 34 * k, .5 + Math.random() * .4, .42, shade); }
  function update(dt, cam) {
    light.intensity = light.intensity < 20 ? 0 : light.intensity * Math.exp(-dt * 55);
    flames = flames.filter(f => { if (f.n++) f.t += dt; if (f.n > 1 && f.t > .045) { g.remove(f.m); f.m.material.dispose(); return false; } const q = 1 - f.t / .07; f.m.material.color.setScalar(f.k * q);
      if (f.dir) { X.copy(f.dir); to.setFromMatrixPosition(cam.matrixWorld).sub(f.p).normalize(); Z.copy(to).addScaledVector(X, -to.dot(X)); const a = Z.length(); Z.divideScalar(a || 1); Y.crossVectors(Z, X); f.m.material.color.multiplyScalar(Math.min(1, a * 1.6)); const l = f.len * (1 + f.t * 8); M.makeBasis(X.multiplyScalar(l), Y.multiplyScalar(f.wid), Z).setPosition(f.p); f.m.matrix.copy(M); f.m.matrixWorldNeedsUpdate = true; } else f.m.scale.setScalar(f.s * (1 + f.t * 7)); return true; });
    puffs = puffs.filter(p => { p.t += dt; const q = p.t / p.life; if (q >= 1) { g.remove(p.m); p.m.material.dispose(); return false; } p.m.position.addScaledVector(p.v, dt); p.v.multiplyScalar(Math.exp(-dt * 4.5)); p.m.position.y += 7 * dt; p.m.scale.setScalar(p.size + p.grow * (1 - Math.exp(-p.t * 2.2))); p.m.material.rotation += p.spin * dt; p.m.material.opacity = p.alpha * Math.min(1, p.t * 14) * (1 - q) ** 1.4; return true; }); }
  return { g, shoot, dust, update, busy: () => flames.length + puffs.length > 0 };
}
