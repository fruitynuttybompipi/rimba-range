// The rifle. Muzzle points +x, up is +y, bore axis is y = 0, right side of the gun is +z.
import * as T from 'three';
import { MAT, ex, exX, poly, rect, circ, star, lathe, loft, tube, merge, at, pin, screw, rail, decal } from './kit.js';

const TOP = 2.1, RAIL = 3; // receiver roof, rail top
const add = (g, geo, role = 'main') => { const m = new T.Mesh(geo, MAT[role]); m.userData.role = role; m.castShadow = m.receiveShadow = !['glass', 'smoke'].includes(role); g.add(m); return m; };
const grp = f => ctx => { const g = new T.Group(); f(g, ctx); return g; };
const sec = (x, y, a, h, w) => ({ x, y, a, h, w });

/* ---- body: always fitted ---- */
const body = grp(g => {
  const up = () => poly([[-11.8, -1.85], [-11.8, 1.2, .4], [-11, TOP, .3], [8, TOP], [8, -1.85]], .12);
  add(g, merge([
    ex(up(), -1.55, -.95), ex(up(), -1, 1, { b: .02, holes: [rect(-6.4, -1.25, 3, 1.35, .3)] }), ex(up(), .95, 1.55, { holes: [rect(-4.6, -.85, 2.3, 1.05, .35)] }),
    ex(poly([[-7.4, -.6], [-5, -.3], [-4.9, 1.2], [-5.9, 1.5]], .25), 1.5, 2.25, { b: .22 }), // deflector
    at(rail(-11.8, 8), 0, TOP, 0),
    ex(poly([[-11.8, -1.95], [8, -1.95], [8, -3.3, .5], [6.6, -3.9, .5], [6.3, -7.9], [-.7, -7.9], [-1, -4.5, .5], [-7.6, -4.5, .4], [-8.4, -5], [-10.6, -5], [-11.8, -3.6, .6]], .18), -1.32, 1.32, { b: .16 }),
    ex(poly([[6.75, -6.9], [6.75, -8.2], [-1.1, -8.2], [-1.1, -6.9], [-.6, -6.6], [6.3, -6.6]], .15), -1.62, 1.62, { b: .18 }), // flared magwell
    ex(poly([[5.7, -3.4], [5.5, -6.3], [.3, -6.3], [.2, -3.4]], .3), -1.5, 1.5, { b: .1 }),
    ex(poly([[-.8, -4.2], [-.8, -6.3, .7], [-1.8, -7.3, .7], [-6.8, -7.3, .9], [-8, -6.1, .7], [-8, -4.2]], .1), -.75, .75, { b: .16, holes: [poly([[-1.25, -4.4], [-1.25, -6.1, .6], [-2, -6.85, .6], [-6.6, -6.85, .8], [-7.5, -5.9, .6], [-7.5, -4.4]], .1)] }),
    at(lathe([[-.9, 0], [-.9, .62], [.9, .62], [.9, 0]], 30), -8.1, .35, 1.75, 0, .42, 0),
  ]));
  add(g, merge([
    pin(-10.6, -2.75, .36, -1.5, 1.5), pin(7.1, -2.65, .36, -1.5, 1.5), pin(-3.2, -3.35, .2, -1.42, 1.42), pin(-6, -3.1, .2, -1.42, 1.42),
    ex(poly([[-12.9, 1.35], [-12.9, 2.05], [-11, 2.05], [-11, 1.35]], .1), -2.5, 2.5, { b: .14 }), // charging handle
    ex(poly([[-12.7, 1.1], [-12.2, 1.1], [-11.6, 2.05], [-12.7, 2.05]], .15), 2.1, 2.9, { b: .12 }),
    pin(-8.7, -3.1, .55, 1.25, 1.62), ex(poly([[-8.9, -3.35], [-8.8, -2.85], [-6.9, -2.75], [-6.8, -3.15]], .18), 1.55, 1.95, { b: .1 }), // selector
    pin(-1.9, -3.1, .5, 1.25, 1.75, .12), pin(-1.9, -3.1, .18, 1.5, 1.82), // mag release
    ex(poly([[-1.6, -1.6], [-.5, -1.6], [-.6, -3.9], [-1.5, -3.9]], .2), -1.75, -1.35, { b: .1 }),
    at(lathe([[0, 0], [0, .5], [.35, .5], [.5, .36], [.5, 0]], 24), -7.25, .35, 2.1, 0, .42 - Math.PI / 2 + Math.PI / 2, 0),
    ex(poly([[-5.4, -4.2], [-4.2, -4.2], [-3.9, -5.4, .9], [-3.4, -6.5, .2], [-3.8, -6.6, .1], [-4.5, -5.6, .9]], .1), -.38, .38, { b: .12 }), // trigger
  ]), 'steel');
  const cover = add(g, merge([ex(rect(-4.5, -2.75, 2.2, -1.05, .2), 1.62, 1.78, { b: .05 }), at(lathe([[-4.6, 0], [-4.6, .14], [2.3, .14], [2.3, 0]], 12), 0, -1.02, 1.66)]), 'steel');
  cover.rotation.x = 0; // port cover hangs open
  const bolt = add(g, merge([lathe([[-6, 0], [-6, 1.02], [-3.1, 1.02], [-2.95, .9], [-2.4, .9], [-2.3, 1.02], [2.2, 1.02], [2.35, .85], [2.9, .85], [2.9, 0]]), at(ex(rect(-.6, -.2, 1.5, .25, .08), .85, 1.14, { b: .05 }), 0, .1, 0)]), 'bright'); bolt.name = 'bolt';
  const d = decal([['RIMBA R5', .1, .55, .92, '800'], ['5.56 RANGE CARBINE', .1, 1.3, .42], ['SER. R5-00721', .1, 1.82, .42]], 4.6, 2.2); d.position.set(3, -4.85, 1.515); g.add(d);
  const s = decal([['SAFE', .1, .3, .36], ['SEMI', 2.2, .3, .36]], 3.6, .6); s.position.set(-8.1, -2.25, 1.335); g.add(s);
});

/* ---- barrels ---- */
const barrel = (end, heavy) => grp((g, c) => {
  const r = heavy ? 1.12 : .86, gas = 8 + c.hg * .72;
  add(g, lathe([[6, 0], [6, 1.25], [9.5, 1.25], [10, r + .12], [gas - 1, r], [gas + 2, r - .04], [end - 2.1, r - .1], [end - 2, .72], [end - .1, .72], [end, .62], [end, .3], [end - 1, .28], [end - 1, 0]]), 'steel');
  add(g, merge([at(lathe([[8, 0], [8, 1.95], [9.1, 1.95], [9.1, 0]]), 0, 0), ex(rect(gas, -1.15, gas + 2, 1.5, .3), -1.1, 1.1, { b: .2 }), at(lathe([[6, 0], [6, .26], [gas + 1, .26], [gas + 1, 0]], 16), 0, 1.35)]), 'steel');
  if (heavy) { const f = []; for (let i = 0; i < 6; i++) f.push(at(ex(rect(8 + c.hg + .8, -.13, end - 3, .13, .12), r - .16, r + .03, { b: .02 }), 0, 0, 0, i * Math.PI / 3 + .5)); add(g, merge(f), 'void'); }
});

/* ---- handguards: length follows the barrel ---- */
const slot = (a, b, h) => rect(a, -h, b, h, h * .95);
const hgAlloy = grp((g, c) => { const L = c.hg, x0 = 8.15, x1 = 8 + L, ap = TOP, w = ap * Math.tan(Math.PI / 8) + .04, P = [];
  for (let i = 0; i < 8; i++) { const holes = []; if (i) for (let x = x0 + 2.2; x + 3 < x1 - .8; x += 4.1) holes.push(slot(x + (i & 1 ? 1.3 : 0), Math.min(x + (i & 1 ? 1.3 : 0) + 2.9, x1 - .8), .42));
    P.push(at(ex(poly([[x0, -w], [x1 - (i & 1 || !i ? 0 : .9), -w], [x1, w], [x0, w]], .05), ap - .34, ap, { b: .05, holes, curve: 8 }), 0, 0, 0, -Math.PI / 2 + i * Math.PI / 4)); }
  P.push(at(rail(x0, x1), 0, TOP - .02, 0)); add(g, merge(P)); add(g, merge([screw(x0 + 1, -.35, ap - .02, .32), screw(x0 + 1, .4, ap - .02, .32)]), 'steel'); });
const hgPoly = grp((g, c) => { const x0 = 8.2, x1 = 8 + c.hg * .94, P = [loft([sec(x0, -.1, 0, 2.1, 1.95), sec(x0 + 3, -.25, 0, 2.3, 2.25), sec(x1 - 3, -.2, 0, 2.2, 2.1), sec(x1, -.05, 0, 1.95, 1.8)], 3)];
  for (let x = x0 + 2.4; x < x1 - 2; x += 1.25) P.push(loft([sec(x, -.22, 0, 2.5, 2.46), sec(x + .55, -.22, 0, 2.5, 2.46)], 3, 40, 2)); add(g, merge(P));
  add(g, merge([at(rail(x0, x1), 0, TOP, 0)]), 'steel'); const h = []; for (let x = x0 + 2.95; x < x1 - 3; x += 2.5) for (const z of [-1, 1]) h.push(ex(slot(x + .1, x + .66, .22), z > 0 ? 2.1 : -2.36, z > 0 ? 2.36 : -2.1, { b: .02 })); add(g, at(merge(h), 0, .9), 'void'); });
const hgWood = grp((g, c) => { const x0 = 9, x1 = 8 + c.hg * .9;
  add(g, loft([sec(x0, -.2, 0, 2.15, 1.95), sec(x0 + 4, -.45, 0, 2.5, 2.35), sec((x0 + x1) / 2, -.45, 0, 2.5, 2.4), sec(x1 - 2, -.2, 0, 2.1, 1.95), sec(x1, -.1, 0, 1.9, 1.75)], 2.4));
  const h = []; for (const x of [x0 + 4.5, x0 + 8, x0 + 11.5]) h.push(ex(slot(x, x + 2.4, .28), 2, 2.43, { b: .03 }), ex(slot(x, x + 2.4, .28), -2.43, -2, { b: .03 })); add(g, at(merge(h), 0, .1), 'void');
  add(g, merge([loft([sec(8.2, 0, 0, 2.1, 2), sec(9, 0, 0, 2.2, 2.05)], 2.6, 40, 2), loft([sec(x1, -.1, 0, 2, 1.85), sec(x1 + .9, -.05, 0, 1.75, 1.6)], 2.6, 40, 2), at(rail(8.2, x1 + .9), 0, TOP, 0)]), 'steel'); });

/* ---- muzzles ---- */
const cap = grp((g, c) => { const x = c.end; add(g, at(merge([exX(star(.98, .88, 22), -2, -.1, { b: .06, holes: [circ(0, 0, .5)] })]), x, 0), 'main'); });
const hider = grp((g, c) => { const P = [lathe([[-2, .3], [-2, 1.12], [.1, 1.12], [.3, 1.02], [.3, .5]])]; for (let i = 0; i < 6; i++) { const s = new T.Shape(), a = i * Math.PI / 3; s.absarc(0, 0, 1.12, a, a + .72); s.absarc(0, 0, .6, a + .72, a, true); P.push(exX(s, .2, 3.2, { b: .05 })); }
  const r = circ(0, 0, 1.15); P.push(exX(r, 3.1, 3.9, { b: .1, holes: [circ(0, 0, .55)] })); add(g, at(merge(P), c.end, 0)); });
const brake = grp((g, c) => { const holes = [0, 1.5, 3].map(x => poly([[x + .6, -.8], [x + 1.4, -.8], [x + 1.1, .8], [x + .3, .8]], .15));
  add(g, at(merge([ex(poly([[-2, -1.15], [-2, 1.15], [4.9, 1.3], [5.3, 1], [5.3, -1], [4.9, -1.3]], .15), -1.35, 1.35, { b: .28, holes })]), c.end, 0)); add(g, at(lathe([[-.5, 0], [-.5, .5], [5.25, .5], [5.25, 0]], 24), c.end, 0), 'steel'); add(g, at(lathe([[5.2, 0], [5.2, .38], [5.36, .38], [5.36, 0]], 24), c.end, 0), 'void'); });
const supp = grp((g, c) => { const p = [[-2, .6], [-2, 1.55], [-1.8, 1.7], [.2, 1.7], [.4, 2]]; for (let x = 3; x < 13; x += 1.9) p.push([x, 2], [x + .12, 1.84], [x + .5, 1.84], [x + .62, 2]); p.push([14.6, 2], [14.9, 1.8], [15.1, 1.8], [15.3, 2], [16, 2], [16.35, 1.7], [16.35, .42]);
  add(g, at(lathe(p, 64, .35), c.end, 0)); const w = []; for (let i = 0; i < 6; i++) w.push(at(ex(rect(16.2, -.14, 16.42, .14, .02), 1.1, 1.5, { b: .02 }), 0, 0, 0, i * 1.0472)); add(g, at(merge([lathe([[16, 0], [16, .44], [16.36, .44], [16.36, 0]], 24), ...w]), c.end, 0), 'void'); });

/* ---- sights ---- */
const clamp = (x0, x1, top = 1.1) => [ex(poly([[x0, RAIL - .75], [x0, RAIL + top], [x1, RAIL + top], [x1, RAIL - .75]], .2), -1.35, 1.35, { b: .14 }), ex(rect(x0 + .3, RAIL - .7, x1 - .3, RAIL + .1, .12), 1.2, 1.75, { b: .12 })];
const ring = (x0, x1, y, r, R) => exX(circ(0, y, R), x0, x1, { b: .12, holes: [circ(0, y, r)] });
const irons = grp((g, c) => { const f = 8 + c.hg * .94 - 3;
  add(g, merge([...clamp(-11, -8.6, .5), ex(poly([[-10.6, RAIL + .4], [-10.3, RAIL + 2.7], [-9.3, RAIL + 2.7], [-9, RAIL + .4]], .2), -.5, .5, { b: .15 }), ring(-10.2, -9.5, RAIL + 3.6, .72, 1.1),
    ...clamp(f, f + 2.4, .5), ex(poly([[f + .3, RAIL + .4], [f + .7, RAIL + 2.4], [f + 1.8, RAIL + 2.4], [f + 2.1, RAIL + .4]], .2), -.7, .7, { b: .15 }), ring(f + .8, f + 1.6, RAIL + 3.6, 1.2, 1.5)]));
  add(g, merge([at(lathe([[0, 0], [0, .14], [1.8, .14], [1.9, .05], [1.9, 0]], 12), f + 1.2, RAIL + 1.7, 0, 0, 0, Math.PI / 2), pin(-9.8, RAIL + .9, .4, -1.2, 1.2), pin(f + 1.2, RAIL + .9, .35, -1.1, 1.1)]), 'steel');
  const dot = add(g, new T.SphereGeometry(.15, 12, 12), 'glow'); dot.material = new T.MeshBasicMaterial({ color: new T.Color(.5, 3, .6) }); dot.position.set(f + 1.2, RAIL + 3.6, 0); dot.castShadow = false; });
const holo = grp(g => { const y = RAIL + 1.1, win = () => poly([[-1.75, y + .5], [1.75, y + .5], [1.75, y + 3.1, .5], [-1.75, y + 3.1, .5]], .25);
  add(g, merge([...clamp(-5, 3.6, .9), ex(poly([[-5.2, y - .4], [-5.2, y + .9, .4], [3.9, y + .7, .3], [3.9, y - .4]], .2), -1.75, 1.75, { b: .25 }),
    exX(poly([[-2.2, y], [2.2, y], [2.2, y + 3.6, .8], [-2.2, y + 3.6, .8]], .2), .2, 2.6, { b: .18, holes: [win()] }), ex(poly([[-2.6, y + .5], [.4, y + .5], [.4, y + 3.3], [-.4, y + 3.3, .6]], .3), 1.82, 2.2, { b: .08 }), ex(poly([[-2.6, y + .5], [.4, y + .5], [.4, y + 3.3], [-.4, y + 3.3, .6]], .3), -2.2, -1.82, { b: .08 })]));
  add(g, merge([pin(-3.6, y + .25, .45, 1.6, 1.95, .1), pin(-2.2, y + .25, .45, 1.6, 1.95, .1), screw(3, RAIL - .25, 1.7, .4), screw(-4, RAIL - .25, 1.7, .4)]), 'steel');
  const gl = add(g, new T.PlaneGeometry(3.5, 2.6), 'glass'); gl.position.set(1.4, y + 1.8, 0); gl.rotation.y = -Math.PI / 2;
  const rt = new T.Mesh(merge([new T.RingGeometry(.52, .58, 40), new T.CircleGeometry(.06, 12), ...[0, 1, 2, 3].map(i => at(new T.PlaneGeometry(.06, .22), Math.sin(i * 1.5708) * .64, Math.cos(i * 1.5708) * .64, 0, 0, 0, i * 1.5708))]), new T.MeshBasicMaterial({ color: new T.Color(4, .35, .2), side: T.DoubleSide, transparent: true, depthWrite: false }));
  rt.position.set(1.36, y + 1.8, 0); rt.rotation.y = -Math.PI / 2; g.add(rt); });
const lensAt = (g, x, y, r, s) => { const m = add(g, lathe([[.28, 0], [.24, r * .4], [.14, r * .75], [0, r], [-.2, r], [-.2, 0]].map(p => [p[0] * s, p[1]]), 48, 1), 'lens'); m.position.set(x, y, 0); };
const turret = (x, y, z, rx, r = .95, h = 1.3) => at(merge([exX(star(r, r * .9, 20), .2, h, { b: .08 }), lathe([[-.8, 0], [-.8, r * .82], [.25, r * .82], [.25, 0]], 30)]), x, y, z, 0, rx === 'up' ? 0 : -Math.PI / 2, rx === 'up' ? Math.PI / 2 : 0);
const prism = grp(g => { const y = RAIL + 3;
  add(g, merge([...clamp(-5.6, 2.4, .8), ex(poly([[-4.8, RAIL + .6], [-4.2, y - 1.2], [1.2, y - 1.2], [1.8, RAIL + .6]], .2), -1.1, 1.1, { b: .2 }),
    at(lathe([[-8.4, 1.5], [-8.4, 1.95], [-8.1, 2.05], [-6.2, 2.05], [-5.9, 1.85], [-5.2, 1.85]], 56), 0, y), exX(poly([[-1.9, y - 1.9], [1.9, y - 1.9], [1.9, y + 1.9], [-1.9, y + 1.9]], .8), -5.3, 1.6, { b: .3 }), at(lathe([[1.5, 1.9], [2.6, 2.1], [4.8, 2.1], [5, 1.95], [5, 1.65], [4.2, 1.6]], 56), 0, y)]));
  add(g, merge([turret(-2.2, y + 1.8, 0, 'up', .85, .9), turret(-2.2, y, 1.8, 'side', .85, .9), screw(-4.4, RAIL - .25, 1.7, .4), screw(1.2, RAIL - .25, 1.7, .4)]), 'steel'); lensAt(g, 4.35, y, 1.65, 1); lensAt(g, -8.1, y, 1.55, -1); });
const scope = grp(g => { const y = RAIL + 3.5;
  add(g, at(lathe([[-17, 1.75], [-17, 2.1], [-16.7, 2.2], [-13.8, 2.2], [-13.5, 2.05], [-12.4, 2.05], [-11.2, 1.5], [-5, 1.5], [-4.7, 1.85], [-1.3, 1.85], [-1, 1.5], [6, 1.5], [10, 2.6], [14.4, 2.6], [14.6, 2.75], [15.6, 2.75], [15.8, 2.6], [15.8, 2.3], [14.4, 2.25]], 64, .35), 0, y));
  add(g, merge([turret(-3, y + 1.7, 0, 'up', 1.2, 2.1), turret(-3, y, 1.7, 'side', 1.1, 1.7), turret(-3, y, -1.7, 'side', 1, .2), at(exX(star(2.2, 2.08, 34), -12.9, -11.9, { b: .08, holes: [circ(0, 0, 1.4)] }), 0, y),
    ...[-9.4, 2.6].flatMap(x => [...clamp(x, x + 2.2, .9), ring(x + .2, x + 2, y, 1.48, 2), ex(poly([[x + .2, RAIL + .7], [x + .2, y - 1.6], [x + 2, y - 1.6], [x + 2, RAIL + .7]], .15), -1.2, 1.2, { b: .15 }), ex(rect(x + .2, y - .35, x + 2, y + .35, .1), -2.45, 2.45, { b: .12 }), screw(x + 1.1, RAIL - .25, 1.7, .4)])]), 'steel');
  const m = decal([['8×40', .05, .4, .62, '800']], 2, .8); m.position.set(8.4, y + .2, 2.58); m.rotation.y = .02; g.add(m); lensAt(g, 14.8, y, 2.28, 1); lensAt(g, -16.8, y, 1.78, -1); });

/* ---- lasers, on the right side of the handguard ---- */
const laser = col => grp((g, c) => { const x = 8 + c.hg * .94 - 9, z = TOP - .1;
  add(g, merge([ex(poly([[x, -1.05], [x, 1.05], [x + 5.6, 1.05], [x + 6.1, .7], [x + 6.1, -.7], [x + 5.6, -1.05]], .25), z + .35, z + 2.4, { b: .25 }), ex(rect(x + .8, -.8, x + 5, .8, .15), z - .1, z + .5, { b: .1 })]));
  add(g, merge([screw(x + 1, 0, z + 2.36, .38), screw(x + 4.9, 0, z + 2.36, .3), at(lathe([[6, 0], [6, .68], [6.5, .68], [6.5, .5], [6.35, .45], [6.35, 0]], 30), x, 0, z + 1.35)]), 'steel');
  const d = decal([['LASER', .05, .35, .5, '800']], 2.9, .7, col === 'red' ? '#ff6a55' : '#7dff8c'); d.position.set(x + 3.05, 0, z + 2.41); g.add(d);
  const l = new T.Mesh(new T.CircleGeometry(.3, 20), new T.MeshBasicMaterial({ color: col === 'red' ? new T.Color(6, .3, .2) : new T.Color(.4, 5, .5) })); l.rotation.y = Math.PI / 2; l.position.set(x + 6.38, 0, z + 1.35); g.add(l); g.userData.beam = { p: [x + 6.4, 0, z + 1.35], col }; });

/* ---- foregrips ---- */
const fgx = c => 8 + c.hg * .55, foot = x => ex(poly([[x - 2.2, -1.9], [x + 2.2, -1.9], [x + 2, -2.9], [x - 2, -2.9]], .15), -1.15, 1.15, { b: .15 });
const vert = grp((g, c) => { const x = fgx(c); add(g, merge([foot(x), loft([sec(x, -2.8, -Math.PI / 2, 1.5, 1.35), sec(x, -4.4, -Math.PI / 2, 1.35, 1.25), sec(x, -7, -Math.PI / 2, 1.55, 1.4), sec(x, -10.2, -Math.PI / 2, 1.6, 1.45)], 2.5),
  ...[0, 1, 2, 3, 4].map(i => loft([sec(x, -5 - i, -Math.PI / 2, 1.6, 1.46), sec(x, -5.45 - i, -Math.PI / 2, 1.64, 1.48)], 2.5, 40, 2))])); add(g, screw(x, -2.35, 1.1, .4), 'steel'); });
const angled = grp((g, c) => { const x = fgx(c); add(g, merge([ex(poly([[x - 5, -2], [x + 4.6, -2], [x + 4.4, -2.9, .3], [x + 1.5, -4, 1.5], [x - 2.2, -6.2, 1], [x - 4.2, -6.2, .9], [x - 5.2, -3.4, 1]], .3), -1.25, 1.25, { b: .45, seg: 4, holes: [poly([[x - 3.9, -3.2], [x - .4, -3.2], [x - 2.4, -5, .5], [x - 3.4, -5, .4]], .3)] })])); add(g, merge([screw(x + 3, -2.5, 1.1, .36), screw(x - 4.3, -2.6, 1.1, .36)]), 'steel'); });
const bipod = grp((g, c) => { const x = 8 + c.hg * .94 - 4, L = []; add(g, merge([foot(x), ex(poly([[x - 1.3, -2.7], [x + 1.3, -2.7], [x + 1, -4.4], [x - 1, -4.4]], .3), -1.9, 1.9, { b: .25 })]));
  for (const s of [-1, 1]) L.push(at(merge([lathe([[0, 0], [0, .62], [7.5, .62], [7.7, .5], [7.7, 0]], 28), lathe([[7.4, 0], [7.4, .78], [8.6, .78], [8.6, 0]], 28)]), x, -3.6, s * 1.5, s * .42 * 0, 0, 0));
  g.add(...[-1, 1].map(s => { const leg = new T.Group(), m = add(leg, merge([lathe([[0, 0], [0, .62], [7.5, .62], [7.7, .5], [7.7, 0]], 28), lathe([[7.2, 0], [7.2, .8], [8.5, .8], [8.5, 0]], 28)])); add(leg, lathe([[8, 0], [8, .42], [13.4, .42], [13.4, 0]], 24), 'bright'); add(leg, lathe([[13, 0], [13, .62], [13.4, .8], [14.4, .8], [14.8, .5], [14.8, 0]], 28), 'rubber'); leg.position.set(x, -3.7, s * 1.5); leg.rotation.set(0, 0, -Math.PI / 2); leg.rotation.order = 'XYZ'; const o = new T.Group(); o.add(leg); leg.position.set(0, 0, 0); o.position.set(x, -3.7, s * 1.6); o.rotation.x = -s * .42; return o; }));
  add(g, merge([pin(x, -3.6, .5, -2.2, 2.2, .1), screw(x, -2.35, 1.1, .36)]), 'steel'); });

/* ---- magazines ---- */
const round = (x, y, z, a) => [at(lathe([[-2.6, 0], [-2.6, .47], [-2.45, .47], [-2.42, .4], [-2.3, .4], [-2.25, .48], [1.2, .46], [1.5, .34], [1.9, .34], [1.9, 0]], 22), x, y, z, 0, 0, a), at(lathe([[1.9, .29], [2.5, .27], [3, .12], [3.1, 0]], 18), x, y, z, 0, 0, a)];
const curvedMag = (len, R) => grp(g => { // path bends forward with radius R; straight when R = 0
  const cx = 2.8, y0 = -5.4, hx = 2.95, P = (s, u) => { if (!R) return [cx + u, y0 - s]; const bend = Math.max(0, s - 4), t = bend / R, sy = Math.min(s, 4); return [cx + R - (R - u) * Math.cos(t) , y0 - sy - (R - u) * Math.sin(t)]; };
  const strip = (s0, s1, u0, u1, r = .2) => { const a = [], b = [], n = R && s1 - s0 > 2 ? 12 : 1; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; a.push(P(s, u0)); b.unshift(P(s, u1)); } a[0][2] = r; a[n][2] = r; b[0][2] = r; b[n][2] = r; return poly(a.concat(b), .02); };
  const tilt = s => -(R ? Math.max(0, s - 4) / R : 0) * -1;
  add(g, merge([ex(strip(0, len, -hx, hx), -1.12, 1.12, { b: .2, holes: [strip(4.2, len - 1.6, -1.5, -.4, .4)] }), ex(strip(3.2, len - .9, .3, .75), -1.22, 1.22, { b: .06 }), ex(strip(3.2, len - .9, 1.35, 1.8), -1.22, 1.22, { b: .06 }), ex(strip(3.2, len - .9, -2.5, -2.05), -1.22, 1.22, { b: .06 }),
    ex(strip(len - .35, len + .75, -hx - .35, hx + .3, .25), -1.4, 1.4, { b: .22 })]));
  const br = [], cu = []; for (let s = 4.6, i = 0; s < len - 1.5; s += .62, i++) { const p = P(s, -.1), r = round(p[0], p[1], i % 2 ? .4 : -.4, tilt(s)); br.push(r[0]); cu.push(r[1]); }
  const inn = new T.Group(); add(inn, merge(br), 'brass'); g.add(inn);
  for (const z of [-.98, .98]) add(g, ex(strip(4.3, len - 1.7, -1.45, -.45, .35), z - .03, z + .03, { b: 0 }), 'smoke'); });
const drum = grp(g => { const cx = 3.6, cy = -15.2, P = [ex(poly([[-.1, -5.4], [5.7, -5.4], [6.4, -11], [-.2, -11]], .2), -1.12, 1.12, { b: .2 })];
  for (const s of [-1, 1]) P.push(pin(cx, cy, 6.1, s > 0 ? -.1 : -2.5, s > 0 ? 2.5 : .1, .5)); const f = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; f.push(at(ex(rect(2.4, -.26, 5.4, .26, .2), 2.42, 2.72, { b: .1 }), cx, cy, 0, 0, 0, a)); f.push(at(ex(rect(2.4, -.26, 5.4, .26, .2), -2.72, -2.42, { b: .1 }), cx, cy, 0, 0, 0, a)); }
  P.push(...f, ex(circ(cx, cy, 6.3), -.35, .35, { b: .1, curve: 60 })); add(g, merge(P)); add(g, merge([pin(cx, cy, 1.7, -2.85, 2.85, .25), screw(cx, cy, 2.82, .8)]), 'steel'); });

/* ---- rear grips ---- */
const D = -Math.PI / 2 - .4, gs = (x, y, h, w) => sec(x, y, D, h, w);
const gripStd = grp(g => { add(g, loft([gs(-8.9, -4.2, 2.2, 1.28), gs(-9.6, -6, 2, 1.35), gs(-10.5, -8.3, 2.2, 1.5), gs(-11.5, -10.7, 2.1, 1.45), gs(-12.4, -13, 2.35, 1.5)], 2.5)); const r = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) r.push(at(ex(rect(-1.35, -.12, 1.35, .12, .1), s > 0 ? 1.3 : -1.6, s > 0 ? 1.6 : -1.3, { b: .06 }), -10 - i * .38, -7 - i * .9, 0, 0, 0, -.4)); add(g, merge(r), 'rubber'); });
const gripPalm = grp(g => { add(g, merge([loft([gs(-9, -4.2, 2.3, 1.3), gs(-9.9, -5.9, 2.15, 1.4), gs(-10.4, -7.6, 2.45, 1.75), gs(-11, -9.2, 2.2, 1.7), gs(-11.4, -10.7, 2.45, 1.7), gs(-12.1, -12.6, 2.3, 1.6)], 2.3), loft([gs(-12, -12.5, 2.9, 2.2), gs(-12.3, -13.3, 3.1, 2.4)], 2.3, 40, 3)])); });
const gripSkel = grp(g => { const q = (u, v) => [-9 - v * .39 + u * .92, -4.4 - v * .92 - u * .39]; add(g, ex(poly([q(-2.1, 0), q(2.1, 0), q(1.6, 2.2), q(2, 4.6), q(1.7, 6.6), q(2.2, 9.4), q(-2.4, 9.4), q(-2.1, 4)], .5), -1.15, 1.15, { b: .3, seg: 3, holes: [poly([q(-1.1, 1.6), q(.7, 1.6), q(.9, 3.6), q(-1.1, 3.6)], .4), poly([q(-1.2, 4.5), q(.9, 4.5), q(.8, 6), q(-1.2, 6)], .4), poly([q(-1.3, 6.9), q(.9, 6.9), q(1.1, 8.4), q(-1.4, 8.4)], .4)] })); });

/* ---- stocks ---- */
const tubeRear = x => [lathe([[x, 0], [x, 1.35], [x + .3, 1.5], [-12.6, 1.5], [-12.6, 0]], 44), exX(star(1.95, 1.7, 12), -12.9, -11.8, { b: .08 })];
const pad = (x, y0, y1) => ex(poly([[x, y0], [x - 1.5, y0 + .5, .5], [x - 1.3, (y0 + y1) / 2], [x - 1.5, y1 - .2, .6], [x, y1]], .25), -1.75, 1.75, { b: .5, seg: 4 });
const stCarb = grp(g => { add(g, merge(tubeRear(-29)), 'steel'); const h = []; for (let i = 0; i < 5; i++) h.push(pin(-15 - i * 1.4, -1.36, .22, -.25, .25)); 
  add(g, merge([exX(poly([[-2.05, -1.9], [2.05, -1.9], [2.05, 1.5], [1.4, 2.2], [-1.4, 2.2], [-2.05, 1.5]], .35), -33, -21.5, { b: .2 }), ex(poly([[-21.5, -1.5], [-20.8, -2.8, .5], [-24, -4], [-31, -10.6, .6], [-33, -10.6], [-33, -1.5]], .3), -1.5, 1.5, { b: .35, seg: 3, holes: [poly([[-25.5, -2.9], [-31.4, -2.9], [-31.4, -8.4]], .7)] }), ex(poly([[-21, -2], [-27, -2], [-25, -3.6], [-21.4, -3.2]], .3), -.9, .9)]));
  add(g, pad(-33, 2.2, -10.8), 'rubber'); add(g, merge([screw(-31.8, .2, 2, .42), pin(-23.4, -.2, .42, -2.15, 2.15, .1)]), 'steel'); });
const stPrec = grp(g => { add(g, merge(tubeRear(-25)), 'steel');
  add(g, merge([ex(poly([[-17, 1.7], [-17, -2.2, .6], [-22, -2.8], [-27, -6.5, 1], [-33.6, -8.2, .6], [-33.6, 1.7]], .4), -1.7, 1.7, { b: .4, seg: 3, holes: [poly([[-25, -2.6], [-32.2, -2.6], [-32.2, -6.4, .5], [-28, -5.2]], .6)] }), ex(poly([[-19, 2.5], [-19.6, 4, .8], [-30.6, 4.3, .9], [-31, 2.5]], .3), -1.8, 1.8, { b: .6, seg: 4 }), ex(poly([[-34.5, 2.6], [-35.2, 2.6], [-35.2, -9.2], [-34.5, -9.2]], .15), -1.6, 1.6, { b: .2 })]));
  add(g, pad(-35.2, 3, -9.6), 'rubber'); add(g, merge([at(lathe([[-1.5, 0], [-1.5, .4], [1.5, .4], [1.5, 0]], 20), -21.5, 2.2, 0, 0, 0, Math.PI / 2), at(lathe([[-1.5, 0], [-1.5, .4], [1.5, .4], [1.5, 0]], 20), -28.6, 2.2, 0, 0, 0, Math.PI / 2), lathe([[-34.8, 0], [-34.8, .5], [-33, .5], [-33, 0]], 20), at(lathe([[-34.8, 0], [-34.8, .5], [-33, .5], [-33, 0]], 20), 0, -6), at(exX(star(1, .88, 16), -.3, .5, { b: .08 }), -25, .4, 1.8, 0, -Math.PI / 2), screw(-31.8, -.6, 1.68, .42)]), 'steel'); });
const stSkel = grp(g => { add(g, merge([exX(star(1.95, 1.7, 12), -12.9, -11.8, { b: .08 }), ex(rect(-15.4, -2.1, -12.8, 1.7, .4), -1.3, 1.3, { b: .25 }), pin(-14.1, -.2, .7, -1.75, 1.75, .12)]), 'steel');
  for (const z of [-.95, .95]) add(g, tube([[-15, 1, z], [-19, 1, z], [-25, 1, z], [-31.4, 1, z], [-32.6, 0, z], [-32.8, -3, z], [-32.8, -7.4, z], [-32, -8.4, z], [-30.4, -8, z], [-24, -4.2, z], [-18, -1.4, z], [-15, -1.2, z]], .52));
  add(g, merge([pin(-32.7, -1, .4, -.95, .95), pin(-32.7, -6, .4, -.95, .95), pin(-24, 1, .4, -.95, .95)]), 'steel'); add(g, merge([pad(-33.2, 1.8, -8.8), ex(poly([[-20, 1.7], [-20.4, 2.5, .5], [-29.6, 2.5, .5], [-30, 1.7]], .2), -1.6, 1.6, { b: .35 })]), 'rubber'); });
const stWood = grp(g => { add(g, loft([sec(-12.4, -.9, Math.PI, 1.9, 1.35), sec(-15, -1.1, Math.PI + .1, 2, 1.45), sec(-20, -1.8, Math.PI + .14, 2.9, 1.7), sec(-27, -3.1, Math.PI + .13, 4.4, 1.95), sec(-33.4, -4, Math.PI + .08, 5.6, 2.1)], 2.35)); add(g, ex(poly([[-33.5, 1.7], [-34.5, 1.9], [-34.2, -4], [-35.2, -9.7], [-34, -9.8]], .2), -2, 2, { b: .5, seg: 4 }), 'rubber'); add(g, merge([exX(star(1.95, 1.7, 12), -12.9, -11.8, { b: .08 }), tube([[-28.2, -7.4, 0], [-28.2, -8.8, 0], [-29.6, -9.2, 0], [-31, -8.8, 0], [-31, -7.4, 0]], .22)]), 'steel'); });

/* ---- catalogue. fx: accuracy, recoil control, handling, range, quietness; kg; optional mag/zoom ---- */
const o = (name, make, kg, acc, rec, han, ran, qui, note, extra) => ({ name, make, kg, fx: [acc, rec, han, ran, qui], note, ...extra });
export const SLOTS = {
  sight: { name: 'Sight', alloy: 1, out: [0, 13, 0], opts: { iron: o('Iron sights', irons, .12, 0, 0, 10, 0, 0, 'Light, with a green front bead', { zoom: 1 }), holo: o('Holo window', holo, .28, 6, 0, 6, 2, 0, 'Open view, glowing ring', { zoom: 1 }), prism: o('4× prism', prism, .45, 12, 2, -2, 14, 0, 'Compact, mid range', { zoom: 4 }), scope: o('8× long scope', scope, .78, 18, 3, -12, 26, 0, 'Big zoom, slow to swing', { zoom: 8 }) } },
  muzzle: { name: 'Muzzle', alloy: 1, out: [15, 0, 0], opts: { cap: o('Thread cap', cap, .03, 0, 0, 4, 0, 0, 'Bare and shortest', { tip: 0 }), hider: o('Flash hider', hider, .08, 2, 4, 1, 0, 0, 'Smaller flash', { tip: 3.9 }), brake: o('Brake', brake, .14, 3, 18, -2, 0, -14, 'Kicks less, much louder', { tip: 5.3 }), supp: o('Suppressor', supp, .46, 5, 9, -10, -2, 46, 'Quiet, long and heavy', { tip: 16.4 }) } },
  barrel: { name: 'Barrel', alloy: 1, out: [7, 0, 0], opts: { short: o('Short 24 cm', barrel(32), .62, -8, -4, 14, -14, -8, 'Quick to swing', { end: 32, hg: 18 }), mid: o('Standard 34 cm', barrel(42), .8, 0, 0, 0, 0, 0, 'Balanced', { end: 42, hg: 27 }), long: o('Heavy 46 cm', barrel(54, 1), 1.35, 12, 8, -16, 20, 4, 'Fluted, steadiest', { end: 54, hg: 34 }) } },
  guard: { name: 'Handguard', alloy: 1, out: [3, -1, 11], opts: { alloy: o('Slotted alloy', hgAlloy, .32, 3, 0, 4, 0, 0, 'See the barrel through it'), poly: o('Ribbed polymer', hgPoly, .26, 0, 2, 2, 0, 0, 'Chunky, easy to hold'), wood: o('Timber', hgWood, .4, 1, 4, -3, 0, 0, 'Classic, steel end caps') } },
  laser: { name: 'Laser', alloy: 0, out: [3, -1, 19], opts: { none: o('None', null, 0, 0, 0, 2, 0, 0, 'Clean side'), red: o('Red laser', laser('red'), .11, 2, 0, 4, 0, 0, 'Best indoors'), green: o('Green laser', laser('green'), .13, 2, 0, 5, 1, 0, 'Easier to see outdoors') } },
  foregrip: { name: 'Foregrip', alloy: 0, out: [3, -8, 11], opts: { none: o('None', null, 0, 0, 0, 3, 0, 0, 'Lightest'), vert: o('Vertical grip', vert, .12, 1, 10, -1, 0, 0, 'Most control'), angled: o('Angled grip', angled, .1, 3, 5, 4, 0, 0, 'Faster to aim'), bipod: o('Bipod', bipod, .36, 12, 16, -12, 4, 0, 'For the bench lanes') } },
  mag: { name: 'Magazine', alloy: 0, out: [0, -13, 0], opts: { m20: o('20 straight', curvedMag(11, 0), .3, 1, 0, 6, 0, 0, 'Short, fast reload', { rounds: 20 }), m30: o('30 curved', curvedMag(17, 34), .45, 0, 0, 0, 0, 0, 'Window shows the brass', { rounds: 30 }), drum: o('60 drum', drum, 1.1, -2, 6, -16, 0, 0, 'Slow reload, long strings', { rounds: 60 }) } },
  grip: { name: 'Grip', alloy: 0, out: [-4, -9, 0], opts: { std: o('Textured', gripStd, .08, 0, 2, 2, 0, 0, 'Rubber side ribs'), palm: o('Target palm', gripPalm, .14, 5, 4, -3, 0, 0, 'Palm swell and shelf'), skel: o('Skeleton', gripSkel, .05, 0, -1, 5, 0, 0, 'Cut-out, lightest') } },
  stock: { name: 'Stock', alloy: 0, out: [-13, 0, 0], opts: { carb: o('Carbine', stCarb, .36, 0, 4, 4, 0, 0, 'Adjustable length'), prec: o('Precision', stPrec, .82, 9, 10, -9, 4, 0, 'Raised cheek rest'), skel: o('Wire', stSkel, .25, -4, -3, 10, 0, 0, 'Folding, very light'), wood: o('Timber', stWood, .7, 3, 7, -4, 0, 0, 'One solid piece') } },
  body: { name: 'Receiver', alloy: 1, out: [0, 0, 0], opts: { r5: o('Rimba R5', body, 1.15, 0, 0, 0, 0, 0, 'Fixed. Change its finish below') } },
};
export { round };

/* ================= the other four guns: same axes, bore at y = 0 ================= */
const wrap = (make, { s = [1, 1, 1], p = [0, 0, 0], c: cx = {} } = {}) => c => { const g = new T.Group(), k = make({ ...c, ...cx }); k.scale.set(...s); k.position.set(...p); g.add(k); g.userData.beam = k.userData.beam; return g; };
const both = (...makes) => c => { const g = new T.Group(); makes.forEach(m => g.add(m(c))); return g; };
const trigger = (x, y) => at(ex(poly([[-.6, 1], [.6, 1], [.9, -.2, .9], [1.4, -1.3, .2], [1, -1.4, .1], [.3, -.4, .9]], .1), -.38, .38, { b: .12 }), x, y);
const guard = (x0, x1, y0, y1) => ex(poly([[x1, y0], [x1, y1 + 1.1, .7], [x1 - 1, y1, .7], [x0 + 1.2, y1, .9], [x0, y1 + 1.2, .7], [x0, y0]], .1), -.7, .7, { b: .16, holes: [poly([[x1 - .45, y0 - .2], [x1 - .45, y1 + 1.2, .6], [x1 - 1.2, y1 + .45, .6], [x0 + 1.4, y1 + .45, .8], [x0 + .5, y1 + 1.3, .6], [x0 + .5, y0 - .2]], .1)] });
const name = (g, a, b, x, y, z, w = 4.6) => { const d = decal([[a, .1, .55, .86, '800'], [b, .1, 1.3, .42]], w, 1.7); d.position.set(x, y, z); g.add(d); };
const bolt = (g, x0, x1, r) => { const b = add(g, lathe([[x0, 0], [x0, r], [x0 + 2.6, r], [x0 + 2.8, r - .12], [x0 + 3.3, r - .12], [x0 + 3.4, r], [x1, r], [x1 + .3, 0]]), 'bright'); b.name = 'bolt'; return b; };

/* ---- pistol: Pipit P9 ---- */
const gp = (u, v) => [-7.55 + u * .97 - v * .25, -11.6 - u * .25 - v * .97]; // grip space: u toward the front strap, v down out of the grip
const slide = cut => grp(g => { const full = () => poly([[-8.7, -.9], [-8.7, 1.2, .5], [-8.2, 1.75, .3], [9.1, 1.75, .35], [9.6, 1.2, .3], [9.6, -.9]], .1), port = () => poly([[-8.7, -.9], [-8.7, 1.2, .5], [-8.2, 1.75, .3], [-1.4, 1.75], [-1.4, .35], [2.9, .35], [2.9, 1.75], [9.1, 1.75, .35], [9.6, 1.2, .3], [9.6, -.9]], .1);
  const win = () => cut ? [slot(4.1, 5.9, .42), slot(6.6, 8.4, .42)].map((s, i) => rect(4.1 + i * 2.4, .1, 5.9 + i * 2.4, 1, .4)) : [];
  add(g, merge([ex(full(), -1.3, -.2, { b: .28, holes: win() }), ex(port(), -.25, 1.3, { b: .28, holes: win() })]));
  const s = []; for (let i = 0; i < 7; i++) for (const z of [-1, 1]) { const x = -7.9 + i * .52; s.push(ex(poly([[x, -.6], [x + .2, -.6], [x + .5, 1.2], [x + .3, 1.2]]), z > 0 ? 1.2 : -1.33, z > 0 ? 1.33 : -1.2, { b: 0 })); if (cut && i < 2) s.push(ex(poly([[x + 11.4, -.6], [x + 11.6, -.6], [x + 11.9, 1.2], [x + 11.7, 1.2]]), z > 0 ? 1.2 : -1.33, z > 0 ? 1.33 : -1.2, { b: 0 })); } add(g, merge(s), 'void');
  add(g, ex(rect(-1.1, .2, 2.7, 1.62, .15), -.1, 1.05, { b: .12 }), 'bright'); const d = decal([['PIPIT P9', .05, .4, .62, '800']], 3, .8); d.position.set(5.6, -.35, 1.315); if (!cut) g.add(d); });
const pistolBody = grp(g => {
  add(g, merge([ex(poly([[-9.6, -1], [9, -1], [9, -2.4, .3], [2.4, -2.6, .3], [-2.2, -3.3, .8], [-4.75, -11.6, .2], [-10.3, -11.6, .3], [-8.2, -4.4, 1.6], [-10.9, -2.2, .6], [-10.4, -1.2, .3]], .1), -1.22, 1.22, { b: .3, seg: 3 }), guard(-3.2, 3, -2.4, -5.3)]));
  add(g, merge([lathe([[-1, 0], [-1, .72], [9.9, .72], [10, .64], [10, .46], [8, .46], [8, 0]], 30), trigger(-.9, -3.3), pin(-4.4, -2, .2, -1.3, 1.3), pin(1, -1.9, .2, -1.3, 1.3), ex(poly([[-5.2, -1.5], [-5.2, -1], [-1.6, -1], [-1.8, -1.5]], .15), 1.2, 1.5, { b: .08 }), pin(-3.1, -4.1, .4, 1.1, 1.45)]), 'steel');
  const r = []; for (let i = 0; i < 3; i++) r.push(ex(rect(4.2 + i * 1.5, -2.52, 4.7 + i * 1.5, -2.15, .05), -1.28, 1.28, { b: 0 })); add(g, merge(r), 'void'); });
const pIron = grp((g, c) => { const F = c.pic ? -9 : 0; // pic: sights set close together for their picture
   add(g, merge([exX(poly([[-1.1, 1.6], [1.1, 1.6], [1.06, 1.98], [-1.06, 1.98]], .05), -8, -7, { b: .04 }), ...[-1, 1].map(s => exX(poly([[s * .3, 1.9], [s * 1.07, 1.9], [s, 2.45], [s * .3, 2.45]].slice()[s > 0 ? 'slice' : 'reverse'](), .05), -8, -7, { b: .04 })), ex(poly([[7.6 + F, 1.6], [7.9 + F, 2.42], [8.6 + F, 2.42], [8.8 + F, 1.6]], .05), -.17, .17, { b: .04 })])); for (const [x, z] of [[-8.03, -.62], [-8.03, .62], [7.75 + F, 0]]) { const m = new T.Mesh(new T.SphereGeometry(.11, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(.5, 3, .6) })); m.position.set(x, 2.26, z); g.add(m); } });
const pDot = grp(g => { const y = 1.7; add(g, merge([ex(poly([[-7, y], [-7, y + .7, .2], [-2.6, y + .7, .2], [-2.6, y]], .1), -1.25, 1.25, { b: .2 }), exX(poly([[-1.45, y], [1.45, y], [1.45, y + 2.9, .7], [-1.45, y + 2.9, .7]], .1), -4.2, -3.2, { b: .14, holes: [poly([[-1.15, y + .55], [1.15, y + .55], [1.15, y + 2.6, .55], [-1.15, y + 2.6, .55]], .15)] })])); const gl = add(g, new T.PlaneGeometry(2.3, 2.05), 'glass'); gl.position.set(-3.7, y + 1.58, 0); gl.rotation.y = -Math.PI / 2; const m = new T.Mesh(new T.CircleGeometry(.075, 14), new T.MeshBasicMaterial({ color: new T.Color(5, .4, .2), side: T.DoubleSide })); m.position.set(-3.74, y + 1.6, 0); m.rotation.y = -Math.PI / 2; g.add(m); });
const pComp = grp(g => { add(g, ex(poly([[9.75, -.95], [9.75, 1.75], [14, 1.75, .4], [14.6, 1.1, .3], [14.6, -.95, .4]], .1), -1.3, 1.3, { b: .28, holes: [poly([[10.8, .5], [11.8, .5], [11.5, 1.35], [10.5, 1.35]], .1), poly([[12.5, .5], [13.5, .5], [13.2, 1.35], [12.2, 1.35]], .1)] })); add(g, lathe([[14.5, 0], [14.5, .5], [14.64, .5], [14.64, 0]], 24), 'void'); });
const pLaser = col => grp(g => { add(g, ex(poly([[3.6, -2.45], [8.9, -2.45], [9.2, -2.9], [9.2, -4.4, .3], [8.6, -4.8, .3], [4.4, -4.8, .5], [3.4, -3.6, .4]], .15), -1.15, 1.15, { b: .3 })); add(g, merge([at(lathe([[8.9, 0], [8.9, .75], [9.5, .75], [9.5, .55], [9.3, .5], [9.3, 0]], 26), 0, -3.6), screw(5.2, -3.5, 1.1, .34)]), 'steel'); const l = new T.Mesh(new T.CircleGeometry(.34, 18), new T.MeshBasicMaterial({ color: col === 'red' ? new T.Color(6, .3, .2) : new T.Color(.4, 5, .5) })); l.rotation.y = Math.PI / 2; l.position.set(9.33, -3.6, 0); g.add(l); g.userData.beam = { p: [9.4, -3.6, 0], col }; });
const pMag = len => grp(g => { const P = a => poly(a.map(([u, v, r]) => [...gp(u, v), r])); add(g, merge([ex(P([[-2, -7.5], [2, -7.5], [2, len], [-2, len]]), -.95, .95, { b: .15 }), ex(P([[-2.5, len - .3, .2], [2.6, len - .3, .2], [2.8, len + .7, .25], [-2.6, len + .7, .25]]), -1.25, 1.25, { b: .2 })])); const [x, y] = gp(.2, -8); add(g, at(lathe([[-1.2, 0], [-1.2, .48], [.9, .48], [.9, 0]], 18), x, y), 'brass'); });
const ga = -Math.PI / 2 - .25, gSec = (v, h, w) => sec(...gp(.1, v), ga, h, w);
const pGrip = grp(g => { add(g, loft([gSec(-7, 2.6, 1.38), gSec(-4.5, 2.65, 1.5), gSec(-2, 2.75, 1.48), gSec(-.4, 2.8, 1.5)], 3)); const r = []; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const [x, y] = gp(0, -6.4 + i * .85); r.push(at(ex(rect(-1.6, -.13, 1.6, .13, .1), s > 0 ? 1.35 : -1.62, s > 0 ? 1.62 : -1.35, { b: .05 }), x, y, 0, 0, 0, -.25)); } add(g, merge(r), 'rubber'); });
const pPalm = grp(g => { add(g, loft([gSec(-7.2, 2.7, 1.5), gSec(-4.6, 3, 1.9), gSec(-2, 2.8, 1.7), gSec(-.3, 3.1, 2)], 2.3)); });
const pPanel = grp(g => { const P = poly([[...gp(-1.9, -7.2), .6], [...gp(1.9, -6.8), .6], [...gp(2, -.5), .4], [...gp(-2, -.5), .4]]), h = poly([[...gp(-1.9, -7.2), .6], [...gp(1.9, -6.8), .6], [...gp(2, -.5), .4], [...gp(-2, -.5), .4]]); add(g, merge([ex(P, 1.15, 1.7, { b: .25, seg: 4 }), ex(h, -1.7, -1.15, { b: .25, seg: 4 })])); add(g, merge([screw(...gp(0, -6), 1.62, .34), screw(...gp(0, -1.4), 1.62, .34)]), 'steel'); });

/* ---- submachine gun: Tekukur T9 ---- */
const smgBody = grp(g => {
  const up = () => poly([[-12, .9, 1], [-10.8, TOP, .4], [18.4, TOP, .7], [19.6, .8, .5], [19.6, -1.2, .6], [17.6, -2.05, .5], [8.8, -2.05, .4], [8.2, -6.5, .3], [1.4, -6.5, .3], [1.1, -3.6, .6], [-7.6, -3.5, .4], [-8.4, -4.7, .3], [-10.8, -4.7, .3], [-12, -2.6, .8]], .1), vents = () => [10, 12.6, 15.2].map(x => poly([[x, -.7], [x + 1.3, -.7], [x + 1.9, .7], [x + .6, .7]], .3));
  add(g, merge([ex(up(), -1.85, -.95, { b: .4, seg: 3, holes: vents() }), ex(up(), -1, 1, { b: .02, holes: [rect(-6.4, -1.25, 3, 1.3, .3), rect(9, -1.3, 18, 1.3, .4)] }), ex(up(), .95, 1.85, { b: .4, seg: 3, holes: [rect(-3.8, -.5, 1.7, 1, .35), ...vents()] }), at(rail(-11, 18.6), 0, TOP), guard(-7.8, 1.6, -3.2, -7),
    ex(poly([[2, -3], [7.7, -3], [7.5, -5.9], [2.1, -5.9]], .5), -2, 2, { b: .2 }), ex(rect(-11, -1.6, -6.4, -.9, .3), 1.75, 2.02, { b: .1 })]));
  add(g, merge([lathe([[8, 0], [8, 1.1], [19.8, 1.1], [19.8, 0]], 36), trigger(-2.9, -4.4), pin(-9.4, -2.4, .38, -1.95, 1.95), pin(6.6, -2.6, .38, -2.08, 2.08), pin(-6.8, -2.5, .5, 1.6, 2.1), ex(poly([[-7, -2.75], [-6.9, -2.25], [-5, -2.15], [-4.9, -2.55]], .18), 2, 2.35, { b: .1 }), ex(rect(9.4, 1.35, 11.6, 1.85, .2), -3.1, -1.7, { b: .15 })]), 'steel');
  bolt(g, -6, 2.6, .95); name(g, 'TEKUKUR T9', '9 MM COMPACT', -6.1, .6 - 2.3, 1.87, 4.6); });
const smgBarrel = end => grp(g => add(g, lathe([[8, 0], [8, .85], [end - 2, .8], [end - 2, .72], [end - .1, .72], [end, .62], [end, .42], [end - 1, .4], [end - 1, 0]]), 'steel'));

/* ---- pump shotgun: Badak B12 ---- */
const sgBody = grp(g => {
  const up = () => poly([[-12, .9, 1], [-10.4, 1.95, .6], [7.6, 1.95, .4], [8.3, 1.3, .3], [8.3, -3.4, .5], [-7.6, -3.4, .5], [-12, -2.4, .8]], .1);
  add(g, merge([ex(up(), -1.7, -.9, { b: .4, seg: 3 }), ex(up(), -1, 1, { b: .02, holes: [rect(-5.5, -.9, 4.4, 1.3, .3)] }), ex(up(), .9, 1.7, { b: .4, seg: 3, holes: [rect(-3.2, -.6, 4, 1.15, .5)] }), guard(-8, -.6, -3.2, -6.4)]));
  add(g, merge([trigger(-4.4, -4), pin(-9, -2, .3, -1.78, 1.78), pin(-1.4, -2.6, .3, -1.78, 1.78), pin(-8.3, -4.1, .3, -1, 1)]), 'steel'); add(g, ex(rect(-.2, -3.52, 6.8, -3.3, .1), -1, 1, { b: .05 }), 'void'); bolt(g, -5.2, 3.6, .98); name(g, 'BADAK B12', '12 GAUGE PUMP', -5.6, -2.15, 1.715); });
const sgBarrel = end => grp(g => { add(g, lathe([[6, 0], [6, 1.45], [9.5, 1.45], [10, 1.2], [end - .1, 1.15], [end, 1.05], [end, .95], [end - 2, .93], [end - 2, 0]]), 'steel'); });
const sgTube = L => grp(g => add(g, merge([at(lathe([[7, 0], [7, 1.2], [L - 1.6, 1.2], [L - 1.5, 1.34], [L - .2, 1.34], [L, 1.15], [L, 0]], 36), 0, -2.55), exX(poly([[-1.5, -3.9, 1.2], [1.5, -3.9, 1.2], [1.35, 1.3, 1.2], [-1.35, 1.3, 1.2]]), L - 3.8, L - 2.4, { b: .2 })]), 'steel'));
const pumpRib = grp(g => { const P = [loft([sec(17, -2.5, 0, 1.75, 1.8), sec(19, -2.6, 0, 2, 2.1), sec(30, -2.6, 0, 2, 2.1), sec(32, -2.5, 0, 1.75, 1.8)], 3)]; for (let i = 0; i < 9; i++) P.push(loft([sec(19.4 + i * 1.25, -2.6, 0, 2.18, 2.3), sec(20 + i * 1.25, -2.6, 0, 2.18, 2.3)], 3, 40, 2)); add(g, merge(P)); });
const pumpWood = grp(g => { add(g, loft([sec(16.5, -2.5, 0, 1.7, 1.75), sec(20, -2.7, 0, 2.1, 2.25), sec(25, -2.75, 0, 2.15, 2.35), sec(30, -2.6, 0, 1.95, 2.05), sec(32.5, -2.5, 0, 1.65, 1.7)], 2.3)); const h = []; for (const z of [-1, 1]) for (let i = 0; i < 3; i++) h.push(ex(slot(20, 29, .13), z > 0 ? 2 : -2.4, z > 0 ? 2.4 : -2, { b: .02 }).translate(0, -3.3 + i * .7, 0)); add(g, merge(h), 'void'); });
const pumpSlim = grp(g => { const w = (z0, z1) => ex(poly([[17, -4.3, .5], [17, -1.1, .4], [33, -1.1, .6], [34, -2.4, .8], [32, -4.3, .5]], .2), z0, z1, { b: .25, holes: [0, 1, 2, 3].map(i => poly([[19 + i * 3.2, -3.4], [20.6 + i * 3.2, -3.4], [21.4 + i * 3.2, -1.9], [19.8 + i * 3.2, -1.9]], .3)) }); add(g, merge([w(1.25, 1.95), w(-1.95, -1.25), ex(rect(17.2, -4.4, 31.6, -3.85, .2), -1.6, 1.6, { b: .15 })])); });
const sgBead = grp((g, c) => { add(g, merge([ex(poly([[c.end - 2.4, .9], [c.end - 2.1, 1.75], [c.end - .9, 1.75], [c.end - .7, .9]], .1), -.35, .35, { b: .08 }), exX(poly([[-.9, 1.8], [.9, 1.8], [.8, 2.35], [.3, 2.35], [0, 2.05], [-.3, 2.35], [-.8, 2.35]], .05), -9.4, -8, { b: .05 })])); const m = new T.Mesh(new T.SphereGeometry(.26, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(3, .9, .2) })); m.position.set(c.end - 1.5, 2.02, 0); g.add(m); });
const onRail = make => both(grp(g => add(g, merge([at(rail(-8, 6), 0, TOP), ex(rect(-8, 1.8, 6, TOP + .1, .1), -.9, .9, { b: .05 })]), 'steel')), make);
const choke = grp((g, c) => { const p = [[-1.2, 1], [-1.2, 1.34], [-.2, 1.34]]; for (let i = 0; i < 4; i++) p.push([.4 + i * .7, 1.34], [.5 + i * .7, 1.22], [.8 + i * .7, 1.22], [.9 + i * .7, 1.34]); p.push([4, 1.34], [4.2, 1.2], [4.2, .86], [2, .8]); add(g, at(lathe(p), c.end, 0)); });
const stField = grp(g => { add(g, ex(poly([[-11.6, 1, .5], [-11.6, -2.5, .5], [-15, -3.6, 1.4], [-16.6, -8.2, 1], [-19.6, -8.4, 1], [-20.2, -5, 1.4], [-33.6, -9.6, .6], [-33.6, 1.6, .6], [-20, 1.2, 2]], .3), -1.55, 1.55, { b: .7, seg: 4, holes: [poly([[-22.5, -1.4], [-31, -1.2], [-31, -6.6], [-22.8, -4]], .9)] })); add(g, pad(-33.5, 1.8, -10), 'rubber'); add(g, merge([screw(-13.4, -.6, 1.5, .36), screw(-32, -7.6, 1.5, .36)]), 'steel'); });
const stBird = grp(g => { add(g, loft([sec(-11.8, -.8, Math.PI, 1.8, 1.4), sec(-14.5, -1.3, Math.PI + .35, 1.8, 1.45), sec(-17.4, -3.4, Math.PI + .85, 1.95, 1.55), sec(-19, -6.4, Math.PI + 1.2, 2.2, 1.7), sec(-19.6, -8.6, Math.PI + 1.3, 2.1, 1.6)], 2.3)); });

/* ---- bolt-action sniper: Helang H8 ---- */
const snBody = grp(g => {
  add(g, merge([ex(rect(-11.6, -1.75, 9.4, 1.65, 1), -1.6, 1.6, { b: 1, seg: 6 }), ex(rect(-9, 1.3, 7.6, TOP + .1, .1), -.9, .9, { b: .08 }), at(rail(-9, 7.6), 0, TOP), guard(-8, -.8, -4, -7.2), ex(poly([[-8.2, -1.5], [6.6, -1.5], [6.6, -4.3, .3], [-8.2, -4.3, .3]], .1), -1.1, 1.1, { b: .1 })]));
  add(g, merge([trigger(-4.2, -4.8), pin(-8.8, -.9, .3, -1.7, 1.7), ex(rect(-10.8, .5, -9.6, 1.2, .2), 1.4, 2, { b: .1 })]), 'steel'); add(g, ex(rect(-4.6, -.5, 4.2, 1.2, .5), 1.2, 1.63, { b: .02 }), 'void'); name(g, 'HELANG H8', '.308 BOLT ACTION', 6.7, -.75, 1.63);
  const b = new T.Group(); b.name = 'bolt'; add(b, merge([at(lathe([[-14.6, 0], [-14.6, .55], [-14, .95], [-11.4, .95], [-11.2, .8], [4, .8], [4.2, 0]], 30), 0, 0, 0), at(lathe([[-4.2, 0], [-4.2, .78], [3.8, .78], [3.8, 0]], 26), 0, .3, .92)]), 'bright'); add(b, merge([tube([[-10.4, -.2, .7], [-10.5, -.7, 2], [-10.8, -1.7, 3.6]], .36), at(new T.SphereGeometry(.85, 22, 16).toNonIndexed(), -10.9, -2, 4.1)].map(q => { for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); return q; })), 'steel'); g.add(b); });
const snBarrel = end => grp(g => { add(g, lathe([[7, 0], [7, 1.6], [12, 1.5], [16, 1.22], [end - 2.1, 1], [end - 2, .72], [end - .1, .72], [end, .6], [end, .36], [end - 1, .34], [end - 1, 0]]), 'steel'); const f = []; for (let i = 0; i < 6; i++) f.push(at(ex(rect(36, -.15, end - 4, .15, .12), .9, 1.12, { b: .02 }), 0, 0, 0, i * Math.PI / 3 + .5)); add(g, merge(f), 'void'); });
const snWood = grp(g => { add(g, loft([sec(34, -1.75, Math.PI, 1.1, 1.5), sec(31, -1.9, Math.PI, 1.6, 2), sec(20, -2.2, Math.PI, 1.85, 2.25), sec(6, -2.6, Math.PI, 1.95, 2.35), sec(-6, -2.7, Math.PI, 1.9, 2.2), sec(-12, -2.5, Math.PI + .1, 1.9, 1.7), sec(-16, -3.4, Math.PI + .28, 2.3, 1.6), sec(-21, -3.6, Math.PI + .06, 3.4, 1.8), sec(-29, -3.7, Math.PI + .05, 5, 2), sec(-37, -4.3, Math.PI + .05, 5.6, 2.1)], 2.4)); add(g, ex(poly([[-37, 1.2], [-38.3, 1.3], [-38, -4], [-38.8, -10], [-37.4, -10]], .2), -2, 2, { b: .5, seg: 4 }), 'rubber'); add(g, loft([sec(-19, .6, Math.PI, 1, 1.5), sec(-24, 1.1, Math.PI, 1.2, 1.7), sec(-31, 1.1, Math.PI, 1.1, 1.6)], 2.4)); });
const snChassis = both(grp(g => add(g, merge([ex(poly([[-12, -1.2], [10, -1.2], [10, -3.6, .6], [7.2, -4.6, .4], [-1, -4.6, .3], [-8.4, -4.6], [-10.8, -5, .3], [-12, -3.4, .6]], .15), -1.75, 1.75, { b: .3 }), ex(rect(-12.6, -2.2, -11.2, 1.6, .3), -1.7, 1.7, { b: .2 })]))), wrap(hgAlloy, { c: { hg: 26 } }), stPrec, gripStd);
const boxMag = L => grp(g => { add(g, merge([ex(rect(0, -L, 5.8, -3.2, .25), -1.15, 1.15, { b: .18 }), ex(rect(-.25, -L - .7, 6.1, -L + .2, .25), -1.35, 1.35, { b: .2 }), ...[1.2, 2.7, 4.2].map(x => ex(rect(x, -L + .7, x + .5, -4.4, .2), -1.25, 1.25, { b: .06 }))])); add(g, merge(round(2.9, -3.1, 0, 0)), 'brass'); });

const none = (extra) => o('None', null, 0, 0, 0, 2, 0, 0, 'Clean and light', extra), keep = (slot, ids, w) => Object.fromEntries(ids.map(i => [i, w ? { ...slot.opts[i], make: slot.opts[i].make && wrap(slot.opts[i].make, w) } : slot.opts[i]]));
const S = SLOTS, as = (slot, opts, extra) => ({ ...slot, opts, ...extra });
Object.assign(S.mag.opts.m20, { load: 1.5 }); Object.assign(S.mag.opts.m30, { load: 1.8 }); Object.assign(S.mag.opts.drum, { load: 3 });

/** Every gun on the rack. tags: x, y, z and label line length per part (negative runs up).
 *  base: accuracy, recoil control, handling, range, quietness. vel m/s, drag per metre and zero in metres feed the outdoor flight. */
export const GUNS = {
  pistol: { kind: 'Pistol', name: 'Pipit P9', base: [46, 52, 88, 18, 34], gap: 120, vel: 360, drag: .0016, zero: 25, kick: 1.5, flip: 3.2, weight: .75, hip: [8.5, -11.5, -42], magDir: [-.25, -.97], ctx: { end: 10, hg: 0 }, shell: .55, act: 'slide',
    aim: { piron: { x: -38, y: 2.28, fov: 40 }, pdot: { x: -34, y: 3.3, fov: 40 } },
    def: { opt: { sight: 'piron', slide: 'cut', muzzle: 'cap', laser: 'none', grip: 'std', mag: 'm17', body: 'p9' }, fin: { sight: 'black', slide: 'graphite', muzzle: 'black', laser: 'black', grip: 'black', mag: 'black', body: 'tan' } },
    tags: { sight: [-7, 2.4, 0, -44], slide: [2, 1.75, 0, -70], muzzle: [10, .6, 0, -44], laser: [6.5, -3.4, 1.2, 60], grip: [-7.4, -8, 1.6, -54], mag: [-7.8, -12, 0, 40], body: [0, -5.2, 0, 66] },
    slots: { sight: as(S.sight, { piron: o('Night sights', pIron, .03, 0, 0, 4, 0, 0, 'Three glowing dots', { zoom: 1 }), pdot: o('Micro dot', pDot, .06, 8, 0, 2, 6, 0, 'One red dot on glass', { zoom: 1 }) }),
      slide: { name: 'Slide', alloy: 1, out: [0, 7, 0], opts: { plain: o('Plain slide', slide(0), .42, 0, 4, 0, 0, 0, 'Solid and steady'), cut: o('Cut slide', slide(1), .36, 1, 0, 6, 0, 0, 'Windows show the barrel') } },
      muzzle: as(S.muzzle, { cap: none({ tip: 0 }), brake: o('Compensator', pComp, .09, 2, 14, -3, 0, -8, 'Keeps the nose down', { tip: 4.6 }), supp: o('Suppressor', wrap(supp, { s: [.82, .78, .78], p: [4.1, 0, 0] }), .24, 4, 8, -10, 0, 40, 'Quiet but long', { tip: 15.5 }) }),
      laser: as(S.laser, { none: none(), red: o('Red laser', pLaser('red'), .09, 3, 0, 4, 0, 0, 'Best indoors'), green: o('Green laser', pLaser('green'), .1, 3, 0, 5, 1, 0, 'Easier to see outdoors') }, { out: [3, -9, 0] }),
      grip: as(S.grip, { std: o('Rubber wrap', pGrip, .05, 0, 6, 2, 0, 0, 'Ribbed sides'), palm: o('Target palm', pPalm, .09, 6, 5, -3, 0, 0, 'Swell and shelf'), wood: o('Timber panels', pPanel, .07, 2, 3, 1, 0, 0, 'Two screwed plates') }, { out: [0, 0, 9] }),
      mag: as(S.mag, { m12: o('12 flush', pMag(.1), .2, 1, 0, 5, 0, 0, 'Sits level with the grip', { rounds: 12, load: 1.1 }), m17: o('17 standard', pMag(1.6), .26, 0, 0, 2, 0, 0, 'The usual choice', { rounds: 17, load: 1.25 }), m30: o('30 extended', pMag(8.6), .42, 0, 3, -8, 0, 0, 'Long stick', { rounds: 30, load: 1.6 }) }, { out: [-3, -11, 0] }),
      body: { name: 'Frame', alloy: 0, out: [0, 0, 0], opts: { p9: o('Pipit P9', pistolBody, .38, 0, 0, 0, 0, 0, 'Fixed. Change its finish below') } } } },
  smg: { kind: 'SMG', name: 'Tekukur T9', base: [50, 62, 76, 26, 30], gap: 68, auto: 1, vel: 400, drag: .0015, zero: 50, kick: .62, flip: 1, weight: .8, hip: [10.5, -15, -30], ctx: { hg: 12 }, shell: .55,
    def: { opt: { sight: 'holo', muzzle: 'hider', barrel: 'short', laser: 'none', foregrip: 'vert', mag: 'm30', grip: 'std', stock: 'skel', body: 't9' }, fin: { sight: 'black', muzzle: 'black', barrel: 'black', laser: 'black', foregrip: 'black', mag: 'black', grip: 'black', stock: 'black', body: 'olive' } },
    tags: { stock: [-27, 1.4, 0, -46], body: [-9.5, 2.6, 0, -40], sight: [-.5, 7.6, 0, -40], laser: [12, 0, 4.4, -110], muzzle: [0, 1, 0, -56], grip: [-11, -11, 0, 46], mag: [5, -16, 0, 46], foregrip: [0, -8, 0, 46], barrel: [0, -.7, 0, 60] },
    slots: { sight: as(S.sight, keep(S.sight, ['iron', 'holo', 'prism'])), muzzle: as(S.muzzle, keep(S.muzzle, ['cap', 'hider', 'brake', 'supp'])), barrel: as(S.barrel, { short: o('Short 14 cm', smgBarrel(24), .4, 0, 0, 5, 0, 0, 'Quick indoors', { end: 24, hg: 12 }), long: o('Long 20 cm', smgBarrel(30), .5, 6, 3, -5, 10, 2, 'Steadier, reaches further', { end: 30, hg: 12 }) }),
      laser: as(S.laser, S.laser.opts), foregrip: as(S.foregrip, keep(S.foregrip, ['none', 'vert', 'angled'])), mag: as(S.mag, { m20: o('20 straight', wrap(curvedMag(12, 0), { s: [.58, 1, .95], p: [3.2, 0, 0] }), .26, 1, 0, 5, 0, 0, 'Short, fast reload', { rounds: 20, load: 1.3 }), m30: o('30 curved', wrap(curvedMag(18, 60), { s: [.58, 1, .95], p: [3.2, 0, 0] }), .36, 0, 0, 0, 0, 0, 'Window shows the brass', { rounds: 30, load: 1.5 }), drum: o('50 drum', wrap(drum, { s: [.8, .8, .85], p: [2.4, -1.2, 0] }), .8, -2, 5, -12, 0, 0, 'Long bursts', { rounds: 50, load: 2.6 }) }),
      grip: as(S.grip, S.grip.opts), stock: as(S.stock, keep(S.stock, ['skel', 'carb'])), body: as(S.body, { t9: o('Tekukur T9', smgBody, 1.4, 0, 0, 0, 0, 0, 'Fixed. Change its finish below') }, { alloy: 0 }) } },
  rifle: { kind: 'Rifle', name: 'Rimba R5', base: [58, 44, 58, 46, 22], gap: 88, auto: 1, vel: 880, drag: .0012, zero: 100, kick: 1, flip: 1, weight: 1, hip: [11, -15.5, -31], ctx: {}, shell: 1, slots: S,
    def: { opt: { sight: 'prism', muzzle: 'brake', barrel: 'mid', guard: 'alloy', laser: 'green', foregrip: 'angled', mag: 'm30', grip: 'std', stock: 'carb', body: 'r5' }, fin: { sight: 'black', muzzle: 'black', barrel: 'black', guard: 'graphite', laser: 'black', foregrip: 'tan', mag: 'tan', grip: 'tan', stock: 'tan', body: 'graphite' } },
    tags: { stock: [-27, 2.5, 0, -46], body: [-9.5, 2, 1.6, -40], sight: [0, 10, 0, -30], guard: [15, 2.6, 1.5, -62], laser: [0, 0, 4.4, -104], muzzle: [0, 1, 0, -54], grip: [-11, -11, 0, 46], mag: [3.5, -15, 1.4, 46], foregrip: [0, -5, 0, 52], barrel: [0, -.6, 0, 60] } },
  shotgun: { kind: 'Shotgun', name: 'Badak B12', base: [40, 26, 50, 22, 12], gap: 780, cycle: .78, act: 'pump', shells: 1, pellets: 9, cone: 1.5, vel: 400, drag: .004, zero: 25, kick: 3.4, flip: 2, weight: 1.7, hip: [11, -14.5, -31], ctx: { hg: 24 }, hull: 1,
    aim: { bead: { x: -24, y: 2.2, fov: 46 } },
    def: { opt: { sight: 'bead', muzzle: 'cap', barrel: 'short', guard: 'wood', mag: 't5', stock: 'wood', body: 'b12' }, fin: { sight: 'black', muzzle: 'black', barrel: 'black', guard: 'timber', mag: 'black', stock: 'timber', body: 'graphite' } },
    tags: { stock: [-25, .6, 0, -50], body: [-6, 1.9, 0, -84], sight: [-2, 2.6, 0, -44], guard: [24, -4.6, 0, 50], muzzle: [0, 1.2, 0, -44], barrel: [26, 1.2, 0, -76], mag: [35, -3.9, 0, 72] },
    slots: { sight: as(S.sight, { bead: o('Bead', sgBead, .02, 0, 0, 8, 0, 0, 'Point and shoot', { zoom: 1 }), holo: { ...S.sight.opts.holo, make: onRail(holo) }, prism: { ...S.sight.opts.prism, make: onRail(prism) } }),
      muzzle: as(S.muzzle, { cap: o('Open bore', null, 0, 0, 0, 3, 0, 0, 'Widest pattern', { tip: 0 }), choke: o('Tight choke', choke, .08, 22, 0, -2, 8, 0, 'Pellets stay together', { tip: 4.2 }), brake: o('Brake', wrap(brake, { s: [1, 1.05, 1.05] }), .16, 0, 20, -3, 0, -6, 'Takes the sting out', { tip: 5.3 }) }, { name: 'Choke' }),
      barrel: as(S.barrel, { short: o('Short 40 cm', sgBarrel(48), .9, 0, 0, 6, 0, 0, 'Fast to swing', { end: 48 }), long: o('Field 52 cm', sgBarrel(60), 1.15, 8, 6, -8, 8, 0, 'Smoother, reaches further', { end: 60 }) }),
      guard: { name: 'Pump', alloy: 0, out: [2, -2, 11], opts: { wood: o('Timber pump', pumpWood, .3, 1, 3, 0, 0, 0, 'Classic, slides when you rack'), poly: o('Ribbed pump', pumpRib, .24, 0, 4, 2, 0, 0, 'Grippy polymer'), slim: o('Slim pump', pumpSlim, .18, 0, 0, 7, 0, 0, 'Open sides, lightest') } },
      mag: { name: 'Tube', alloy: 1, out: [4, -9, 0], opts: { t5: o('5 shells', sgTube(37), .3, 0, 0, 3, 0, 0, 'Short tube', { rounds: 5 }), t8: o('8 shells', sgTube(46), .45, 0, 4, -5, 0, 0, 'Nearly full length', { rounds: 8 }) } },
      stock: as(S.stock, { wood: S.stock.opts.wood, field: o('Field stock', stField, .55, 4, 8, 0, 0, 0, 'Grip and cut-out'), bird: o("Bird's head", stBird, .2, -8, -12, 14, 0, 0, 'Tiny. Kicks like a mule') }), body: as(S.body, { b12: o('Badak B12', sgBody, 1.3, 0, 0, 0, 0, 0, 'Fixed. Change its finish below') }) } },
  sniper: { kind: 'Sniper', name: 'Helang H8', base: [80, 34, 30, 72, 10], gap: 1250, cycle: 1.25, act: 'bolt', vel: 830, drag: .0007, zero: 100, kick: 3.1, flip: 1.7, weight: 1.9, hip: [12, -16, -31], ctx: { hg: 26 }, shell: 1.25,
    aim: { far: { x: -23, y: 6.5, fov: 48, lens: -17.14, r: 1.73, zoom: 12 } },
    def: { opt: { sight: 'scope', muzzle: 'brake', barrel: 'mid', foregrip: 'bipod', mag: 'm5', stock: 'wood', body: 'h8' }, fin: { sight: 'black', muzzle: 'black', barrel: 'black', foregrip: 'black', mag: 'black', stock: 'timber', body: 'graphite' } },
    tags: { stock: [-30, 2, 0, -60], body: [-10, 1.6, 1.6, -76], sight: [-3, 9.6, 0, -34], muzzle: [0, 1.2, 0, -50], barrel: [0, 1, 0, -50], foregrip: [0, -9, 0, 50], mag: [3, -8, 1.2, 50] },
    slots: { sight: as(S.sight, { prism: S.sight.opts.prism, scope: S.sight.opts.scope, far: o('12× long scope', scope, .86, 22, 3, -15, 32, 0, 'For the 300 and 400 metre steel', { zoom: 12 }) }), muzzle: as(S.muzzle, keep(S.muzzle, ['cap', 'brake', 'supp'])),
      barrel: as(S.barrel, { mid: o('Standard 56 cm', snBarrel(64), 1.5, 0, 0, 0, 0, 0, 'Balanced', { end: 64 }), long: o('Long 66 cm', snBarrel(74), 1.9, 5, 6, -8, 12, 2, 'Flattest shooting', { end: 74 }) }),
      foregrip: as(S.foregrip, { none: none(), bipod: S.foregrip.opts.bipod }, { name: 'Bipod' }), mag: as(S.mag, { m5: o('5 box', boxMag(7), .22, 0, 0, 3, 0, 0, 'Short', { rounds: 5, load: 1.9 }), m10: o('10 box', boxMag(11), .34, 0, 2, -3, 0, 0, 'Twice the shots', { rounds: 10, load: 2.2 }) }),
      stock: as(S.stock, { wood: o('Timber stock', snWood, 1.3, 2, 8, -2, 0, 0, 'One long piece'), prec: o('Alloy chassis', snChassis, 1.6, 6, 12, -6, 2, 0, 'Adjustable, slotted front') }), body: as(S.body, { h8: o('Helang H8', snBody, 1.2, 0, 0, 0, 0, 0, 'Fixed. Change its finish below') }) } },
};
