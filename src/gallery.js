// The carnival stall: ducks, bullseyes and stars that pop up from behind painted boards and hide again.
import * as T from 'three';
import { ex, poly, circ, tex } from './kit.js';
import { rise } from './sound.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const ROWS = { duck: { z: -720, y: 86, drop: 52 }, bull: { z: -966, y: 143, drop: 50 }, star: { z: -1236, y: 197, drop: 48 } };
/** How hard the stall plays at progress p (0 start, 1 end): how many are up, gap between pops, seconds each stays. */
export const pace = p => ({ most: 2 + Math.round(p), gap: 1.5 - p * .6, stay: 4.6 - p * 1.6, speed: 30 + p * 26 });

export function createGallery(std, face) {
  const g = new T.Group(), add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const paint = (a, b, cm) => { const c = document.createElement('canvas'); c.width = 128; c.height = 8; const q = c.getContext('2d'); q.fillStyle = a; q.fillRect(0, 0, 128, 8); q.fillStyle = b; q.fillRect(64, 0, 64, 8); return std(0xffffff, .7, { map: tex(c, cm, true) }); };
  const edge = (w, h, n, bump, flip = 1) => { const s = new T.Shape(), d = 2 * w / n; s.moveTo(-w, 0); s.lineTo(-w, h); for (let i = 0; i < n; i++) s.quadraticCurveTo(-w + (i + .5) * d, h + bump * 2 * flip, -w + (i + 1) * d, h); s.lineTo(w, 0); s.closePath(); return s; };
  const red = std(0xb52a19, .6), cream = std(0xeadfc3, .7), gold = std(0xe2a72e, .5), green = std(0x0f4a40, .7);
  add(ex(edge(285, 58, 15, 7), -1.5, 1.5, { b: .4 }), std(0x2f8f86, .55), 0, 0, -700); add(ex(edge(288, 74, 12, 7), -1.5, 1.5, { b: .4 }), std(0x17635d, .6), 0, 0, -742);
  add(ex(edge(330, 116, 11, 5), -1.5, 1.5, { b: .4 }), paint('#eadfc3', '#b52a19', 60), 0, 0, -960); add(ex(edge(400, 170, 10, 5), -1.5, 1.5, { b: .4 }), green, 0, 0, -1230);
  for (let i = -4; i <= 4; i++) add(ex(circ(0, 0, 7), -.6, .6, { b: .3 }), gold, i * 82, 138, -1227.5);
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 340; const q = c.getContext('2d'), s = q.createLinearGradient(0, 0, 0, 340); s.addColorStop(0, '#0c2340'); s.addColorStop(1, '#2d6470'); q.fillStyle = s; q.fillRect(0, 0, 1024, 340); // night jungle backcloth
    q.fillStyle = '#f2e3b8'; q.beginPath(); q.arc(770, 74, 34, 0, 7); q.fill(); for (let i = 0; i < 70; i++) q.fillRect((i * 197) % 1024, (i * 71) % 150, 2, 2);
    q.translate(0, -92); [['#1d5550', 190, 40], ['#123f3b', 215, 30], ['#0b2c2a', 240, 24]].forEach(([f, y, a], k) => { q.fillStyle = f; q.beginPath(); q.moveTo(0, 440); for (let x = 0; x <= 1024; x += 8) q.lineTo(x, y + Math.sin(x / (70 - k * 12) + k * 2) * a * .5 + Math.sin(x / 23 + k) * 6); q.lineTo(1024, 440); q.fill(); });
    q.strokeStyle = '#0b2c2a'; for (const [x, h, l] of [[130, 120, 1], [330, 165, -1], [905, 140, -1]]) { q.lineWidth = 9; q.beginPath(); q.moveTo(x, 300); q.quadraticCurveTo(x + 16 * l, 300 - h / 2, x + 8 * l, 300 - h); q.stroke(); q.lineWidth = 7; for (let i = 0; i < 8; i++) { const a = -2.9 + i * .38; q.beginPath(); q.moveTo(x + 8 * l, 300 - h); q.quadraticCurveTo(x + 8 * l + Math.cos(a) * 34, 284 - h + Math.sin(a) * 30, x + 8 * l + Math.cos(a) * 62, 306 - h + Math.sin(a) * 26); q.stroke(); } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(900, 300), std(0xffffff, .95, { map: t }), 0, 150, -1480); }
  for (const s of [-1, 1]) { add(ex(poly([[-14, 0], [14, 0], [14, 270], [-14, 270]], 2), -3, 3, { b: 1 }), red, s * 300, 0, -664); add(ex(circ(0, 0, 17), -4, 4, { b: 1 }), gold, s * 300, 246, -662); }
  add(ex(edge(300, 36, 15, 8), -1.5, 1.5, { b: .4 }).rotateX(Math.PI), paint('#b52a19', '#eadfc3', 40), 0, 270, -662);
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 168; const q = c.getContext('2d'); q.fillStyle = '#b52a19'; q.fillRect(0, 0, 1024, 168); q.strokeStyle = '#f0c25a'; q.lineWidth = 8; q.strokeRect(12, 12, 1000, 144); q.fillStyle = '#f6ead0'; q.font = '400 104px "Bowlby One SC","Arial Black",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Pesta Rimba', 512, 92); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; add(ex(poly([[-104, -17], [104, -17], [104, 17], [-104, 17]], 2), -2, 2, { b: .5 }), red, 0, 247, -655); add(new T.PlaneGeometry(204, 33.5), std(0xffffff, .6, { map: t }), 0, 247, -652.8); }
  const lamps = [0, 1].map(() => new T.MeshBasicMaterial()), spots = []; for (let i = 0; i <= 30; i++) if (Math.abs(i - 15) > 5) spots.push([-285 + i * 19, 262, -656]); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) spots.push([s * 300, 24 + i * 19, -658]);
  const ims = lamps.map((m, k) => { const L = spots.filter((_, i) => i % 2 === k), im = new T.InstancedMesh(new T.SphereGeometry(2.3, 12, 8), m, L.length), M = new T.Matrix4(); L.forEach((p, i) => im.setMatrixAt(i, M.makeTranslation(...p))); im.frustumCulled = false; g.add(im); return im; });

  /* ---- targets ---- */
  const G = [], target = (type, x, r, build) => { const R = ROWS[type], o = new T.Group(); g.add(o); const d = new T.Group(); o.add(d); build(d); add(ex(poly([[-1.6, -60], [1.6, -60], [1.6, -4], [-1.6, -4]]), -2.4, -1.2, { b: .2 }), cream, 0, 0, 0, o); const t = { kind: 'gal', type, x, home: x, y: 0, z: R.z + 1, r, g: o, d, a: 0, s: 'down', left: 0, dir: 1, flip: 0 }; t.parts = d.children.length; G.push(t); o.visible = false; return t; };
  const duckBody = () => { const s = new T.Shape(); s.moveTo(-19, 3); s.quadraticCurveTo(-25, 13, -24, 14); s.quadraticCurveTo(-14, 10, -6, 7); s.quadraticCurveTo(2, 6, 3, 10); s.bezierCurveTo(-3, 22, 18, 28, 19, 13); s.quadraticCurveTo(19, 8, 14, 5); s.bezierCurveTo(22, -8, 10, -18, -3, -18); s.bezierCurveTo(-16, -18, -23, -8, -19, 3); return s; };
  const yellow = std(0xf0b429, .55), orange = std(0xd9541e, .55), black = std(0x15130f, .5), wing = std(0xd18d15, .6);
  for (let i = 0; i < 4; i++) target('duck', 0, 15, d => { add(ex(duckBody(), -.8, .8, { b: .3 }), yellow, 0, 0, 0, d); add(ex(poly([[17, 17], [28, 13], [17, 9]], 1.5), -.7, .9, { b: .25 }), orange, 0, 0, 0, d); add(ex(poly([[-15, 1], [6, 0], [2, -10], [-9, -11]], 5), .7, 1.5, { b: .3 }), wing, 0, 0, 0, d); add(ex(circ(12, 16, 1.7), .7, 1.4, { b: .2 }), black, 0, 0, 0, d); });
  for (const x of [-225, -135, -45, 45, 135, 225]) target('bull', x, 17, d => { add(ex(circ(0, 0, 17), -.8, .8, { b: .3, curve: 40 }), cream, 0, 0, 0, d); add(new T.CircleGeometry(16.6, 48), std(0xffffff, .6, { map: face }), 0, 0, .86, d); });
  for (const x of [-260, -130, 0, 130, 260]) target('star', x, 14.5, d => { const p = (R, r) => poly(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }), 1); add(ex(p(19, 9.5), -.8, .8, { b: .3 }), gold, 0, 0, 0, d); add(ex(circ(0, 0, 5.6), .7, 1.3, { b: .2 }), red, 0, 0, 0, d); });

  let wait = 0, log = [], clock = 0;
  const place = t => { const R = ROWS[t.type]; t.y = R.y - (1 - t.a) * R.drop; t.g.position.set(t.x, t.y, R.z); t.g.scale.x = t.dir; t.d.rotation.x = -t.flip * 1.45; t.g.visible = t.a > .01; };
  function reset() { log = []; wait = .1; for (const t of G) { t.s = 'down'; t.a = t.flip = 0; place(t); } }
  function pop(p) { const P = pace(p), q = Math.random(), want = q < .34 ? 'duck' : q < .74 ? 'bull' : 'star', idle = G.filter(t => t.s === 'down' && t.a === 0), pool = idle.filter(t => t.type === want), t = (pool.length ? pool : idle)[Math.random() * (pool.length || idle.length) | 0]; if (!t) return;
    while (t.d.children.length > t.parts) t.d.remove(t.d.children.at(-1)); t.s = 'up'; t.flip = 0; t.left = P.stay * (t.type === 'duck' ? 1.45 : t.type === 'star' ? 1.15 : 1); if (t.type === 'duck') { t.x = (Math.random() - .5) * 380; t.dir = t.x > 0 ? -1 : 1; if (Math.random() < .3) t.dir *= -1; t.v = P.speed; } t.e = { hit: 0 }; log.push(t.e); rise(-ROWS[t.type].z / 100); }
  function update(dt, p) { // p is null when the round is not running
    if (p !== null) { const P = pace(p), up = G.filter(t => t.s === 'up').length; wait -= dt; if (wait <= 0 && up < P.most || (!up && wait < P.gap * .6)) { wait = P.gap * (.75 + Math.random() * .5); pop(p); } }
    for (const t of G) { if (t.s === 'down' && !t.a) continue; if (p !== null && t.s === 'up') { t.left -= dt; if (t.left <= 0) t.s = 'down'; } if (t.s === 'hit') { t.flip = Math.min(1, t.flip + dt * 7); if (t.flip === 1) t.s = 'down'; }
      if (t.s === 'up') t.a = Math.min(1, t.a + dt * 3.2); else if (t.s === 'down') t.a = Math.max(0, t.a - dt * 2.6); if (t.type === 'duck' && p !== null && t.s !== 'hit') { t.x += t.dir * t.v * dt; if (Math.abs(t.x) > 245) t.dir = -Math.sign(t.x); } place(t); if (t.type === 'duck') t.g.position.y += Math.sin(t.x / 13) * 1.6; }
    clock += dt; const on = calm || clock % .9 < .45; lamps[0].color.setRGB(...(on ? [4.2, 2.6, 1.1] : [.7, .36, .12])); lamps[1].color.setRGB(...(!on || calm ? [4.2, 2.6, 1.1] : [.7, .36, .12])); }
  reset();
  return { g, G, update, reset, hit(t) { t.s = 'hit'; t.e.hit = 1; },
    score: () => { const open = new Set(G.filter(t => t.s === 'up').map(t => t.e)); return log.filter(e => e.hit || !open.has(e)).map(e => e.hit); }, // still standing at the bell does not count as missed
    shown: t => t.a > .5 && t.s === 'up',
    walls: [[-700, 285, 60], [-742, 288, 76], [-960, 330, 118], [-1230, 400, 172], [-1480, 440, 300]] };
}
