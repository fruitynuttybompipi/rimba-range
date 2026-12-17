// All sounds are synthesised. `room` sends a share of everything through an indoor echo.
let AC = null, hiss, master, echo, muffle; export const snd = { on: true, room: 0 };
export function rig(a) { // builds the mixer on any audio context (the tests use an offline one)
  AC = a; hiss = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  master = a.createDynamicsCompressor(); master.threshold.value = -10; master.ratio.value = 6; muffle = a.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000; master.connect(muffle).connect(a.destination);
  const ir = a.createBuffer(2, a.sampleRate * 1.1, a.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0; for (let i = 0; i < q.length; i++) { const t = i / a.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * (.55 - t * .4); q[i] = lp * Math.exp(-t * 5.5); } }
  const cv = a.createConvolver(); cv.buffer = ir; echo = a.createGain(); echo.connect(cv).connect(master); }
function ac() { if (!snd.on) return null; if (!AC) { try { rig(new (window.AudioContext || window.webkitAudioContext)()); } catch { return null; } } if (AC.state === 'suspended' && AC.resume) AC.resume(); echo.gain.value = snd.room; return AC; }
function voice(src, dur, vol, when, mid) { const a = AC, g = a.createGain(), t = a.currentTime + when; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); (mid ? src.connect(mid) : src).connect(g); g.connect(master); g.connect(echo); src.start(t, ...(src.buffer ? [Math.random() * .4] : [])); src.stop(t + dur); }
export function burst(type, f0, f1, dur, vol, when = 0, q = .7) { const a = ac(); if (!a) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), t = a.currentTime + when; s.buffer = hiss; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); voice(s, dur, vol, when, f); }
export function tone(f0, f1, dur, vol, when = 0) { const a = ac(); if (!a) return; const o = a.createOscillator(), t = a.currentTime + when; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); voice(o, dur, vol, when); }
/* Each gun is its own recipe, because one recipe retuned five times sounds like one gun. Levels are relative, times in seconds.
   crack [level, highpass Hz, decay]; bark = noise bands [Hz, level, decay, sharpness]; thump [Hz from, Hz to, level, decay];
   tail [level, Hz from, Hz to, decay]; late = how long the body trails the crack; slap = far echoes [delay, level]; clack = the action [delay, Hz, level] */
const SHOTS = {
  pistol: { w: .75, vol: .5, len: .5, crack: [.7, 2600, .004], bark: [[980, 1.2, .034, 1.1], [520, .8, .042, 1]], thump: [210, 105, .5, .034], tail: [.14, 1300, 500, .1], clack: [[.05, 3100, .13], [.085, 2300, .11]] },
  smg: { w: .8, vol: .42, len: .3, crack: [.45, 4200, .003], bark: [[3300, 1.1, .011, 2.2], [1900, .8, .013, 2.4]], thump: [330, 210, .2, .014], tail: [.05, 2600, 1200, .035], clack: [[.026, 4300, .24], [.058, 3500, .2]] },
  rifle: { w: 1, vol: .5, len: 1.1, crack: [1.5, 2000, .011], bark: [[2300, 1.5, .034, .8], [950, 1.3, .05, .8]], thump: [170, 72, .4, .045], tail: [.26, 3200, 500, .17], clack: [[.06, 2600, .05]] },
  shotgun: { w: 1.7, vol: .6, len: 1.5, soft: .0025, crack: [.12, 1200, .012], bark: [[290, 1.5, .1, .9], [560, .9, .07, .8], [1100, .3, .04, .8]], thump: [120, 44, 1, .12], tail: [.5, 900, 180, .26] },
  sniper: { w: 1.9, vol: .6, len: 2.4, crack: [1.9, 1500, .014], late: .034, bark: [[3400, .5, .03, .8], [640, 1, .09, .8], [230, .9, .16, .9]], thump: [98, 38, .6, .17], tail: [.4, 2000, 220, .5], slap: [[.27, .3], [.49, .16]] } };
function report(id, m, rate) { const r = SHOTS[id], n = Math.round(rate * r.len), d = new Float32Array(n), R = () => Math.random() * 2 - 1, k = m === 'brake' ? 1.35 : m === 'hider' ? .75 : 1, long = m === 'choke' ? .8 : 1, at = Math.round((r.late || 0) * rate);
  { const [l, f, t0] = r.crack, c = 1 - Math.exp(-6.283 * f / rate); let lp = 0; for (let i = 0, e = Math.min(n, t0 * 9 * rate); i < e; i++) { const w = R(); lp += (w - lp) * c; d[i] += (w - lp) * l * k * 1.6 * Math.exp(-i / rate / t0); } }
  const band = (f, l, t0, q, s0) => { const g = Math.tan(3.1416 * f / rate), h = 1 / q, a1 = 1 / (1 + g * (g + h)); let x = 0, y = 0; for (let i = s0, e = Math.min(n, s0 + t0 * 9 * rate); i < e; i++) { const t = (i - s0) / rate, v = R() - y, b = a1 * (x + g * v); const lo = y + g * b; x = 2 * b - x; y = 2 * lo - y; d[i] += b * h * l * Math.sqrt(9000 * q / f) * Math.exp(-t / t0) * (1 - Math.exp(-t / (r.soft || .0002))); } };
  for (const [f, l, t0, q] of r.bark) band(f * (.97 + Math.random() * .06), l, t0 * long, q, at); if (m === 'brake') band(3900, .5, .03, 1, 0);
  { const [f0, f1, l, t0] = r.thump; let p = 0; for (let i = at; i < n; i++) { const t = (i - at) / rate; p += 6.283 * (f1 + (f0 - f1) * Math.exp(-t / (t0 * .5))) / rate; d[i] += Math.sin(p) * l * 1.5 * Math.exp(-t / (t0 * long)); } }
  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * 1.5); // the blast overloads the air, then everything after it is clean
  { const [l, f0, f1, t0] = r.tail; let a = 0, b = 0; for (let i = at; i < n; i++) { const t = (i - at) / rate, c = 1 - Math.exp(-6.283 * (f1 + (f0 - f1) * Math.exp(-t / t0)) / rate); a += (R() - a) * c; b += (a - b) * c; d[i] += b * l * 3 * long * Math.exp(-t / t0) * (1 - Math.exp(-t / .006)); } }
  for (const [t, l] of r.slap || []) { const o = Math.round(t * rate); let lp = 0; for (let i = n - 1 - o; i > 0; i--) { lp += (d[i] - lp) * .12; d[i + o] += lp * l; } }
  for (const [t, f, l] of r.clack || []) band(f, l, .009, 3.5, Math.round(t * rate));
  let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); const b = AC.createBuffer(1, n, rate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = d[i] / pk * Math.min(1, (n - i) / 900); return b; }
let shots = {};
/** m muzzle, id which gun */
export function bang(m, id) { const a = ac(); if (!a) return; const r = SHOTS[id], w = r.w;
  if (m === 'supp') { const f = 1 / Math.sqrt(w), d = .6 + w * .4; burst('lowpass', 1500 * f, 260 * f, .14 * d, .5); tone(150 * f, 60 * f, .09 * d, .3); for (const [t, q, l] of r.clack || []) burst('bandpass', q, q * .8, .03, l * 2.2, t, 3); return; }
  const set = shots[id + m] ||= []; if (set.length < 3) set.push(report(id, m, a.sampleRate)); // the first three shots each make one, so no single shot waits for all
  play(set[set.length < 3 ? set.length - 1 : Math.random() * 3 | 0], r.vol, .975 + Math.random() * .05, .8, 0); }
export const click = () => { burst('bandpass', 2600, 1700, .03, .5, .05, 4); burst('bandpass', 1300, 800, .05, .6, .16, 4); };
/* One bounce of an empty case: a hard tick, then the tube rings. The pitches belong to the brass, so they stay the same from bounce to
   bounce and only their balance changes; they never slide, because sliding is what a bird does. */
let cases = null, lastCase = 0;
const BRASS = [[2740, .5, .05], [4130, .75, .075], [5870, 1, .085], [7660, .85, .065], [9480, .6, .045], [12100, .4, .025], [14700, .25, .014]];
function bounce(rate, hard, hull) { const n = Math.round(rate * (hull ? .07 : hard ? .42 : .16)), d = new Float32Array(n), R = Math.random, modes = hull ? [[620, .4, .012], [1130, .3, .009]] : BRASS, damp = hull || hard ? 1 : .35;
  for (const [f, a0, t0] of modes) { const a = a0 * (.4 + R() * .8), tau = t0 * damp * (.85 + R() * .3), s = 1.0035 + R() * .003, p = R() * 6.283, q = R() * 6.283; for (let i = 0; i < n; i++) { const t = i / rate; d[i] += a * Math.exp(-t / tau) * (Math.sin(6.283 * f * t + p) + .6 * Math.sin(6.283 * f * s * t + q)); } }
  let lp = 0; for (let i = 0; i < n; i++) { const t = i / rate, w = R() * 2 - 1; lp += (w - lp) * (hull ? .16 : hard ? .85 : .3); d[i] = d[i] * (1 - Math.exp(-t / .00008)) + lp * (hull ? 4.2 * Math.exp(-t / .007) : hard ? 2.2 * Math.exp(-t / .0009) : 1.8 * Math.exp(-t / .004)); }
  let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); const b = AC.createBuffer(1, n, rate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = d[i] / m * Math.min(1, (n - i) / 400); return b; }
/* goes round the compressor: through it every shot came out at one level and the brass was pressed down under the shot before it */
function play(buf, vol, pitch, wet, when) { const a = AC, s = a.createBufferSource(), g = a.createGain(), e = a.createGain(); s.buffer = buf; s.playbackRate.value = pitch; g.gain.value = vol; e.gain.value = wet; s.connect(g).connect(muffle); g.connect(e).connect(echo); s.start(a.currentTime + when); }
/** speed cm/s; hard: concrete, not the bench mat; hull: plastic shotgun shell; last: it rattles to a stop; pitch: small cases ring higher */
export function casing(speed, hard, hull, last, pitch = 1) { const a = ac(); if (!a) return; const v = Math.min(1, speed / 420); if (v < .05 || a.currentTime - lastCase < .03 && lastCase) return; lastCase = a.currentTime;
  if (!cases) cases = { hard: Array.from({ length: 6 }, () => bounce(a.sampleRate, true)), soft: Array.from({ length: 4 }, () => bounce(a.sampleRate, false)), hull: Array.from({ length: 4 }, () => bounce(a.sampleRate, true, true)) };
  const set = hull ? cases.hull : hard ? cases.hard : cases.soft, vol = v ** .9 * (hull ? .16 : hard ? .15 : .1), hit = (q, t) => play(set[Math.random() * set.length | 0], q, pitch, .25, t); hit(vol, 0); if (last && hard) [.07, .12, .155, .18].forEach((t, i) => hit(vol * (.6 - i * .12), t + Math.random() * .008)); }
export function steel(metres, size) { const w = metres / 343, k = 18 / size; burst('highpass', 3000, 2500, .012, .3, w); for (const [f, d, g] of [[610, .5, .13], [1390, .42, .11], [2230, .3, .08], [3710, .16, .06]]) tone(f * k, f * k, d, g, w); }
export const paper = m => burst('bandpass', 1900, 1200, .03, .22, m / 343, 1);
export const beep = hi => tone(hi ? 1320 : 880, hi ? 1320 : 880, hi ? .35 : .1, .16);
export const dry = () => burst('bandpass', 2300, 1900, .018, .4, 0, 5);
/* reload, in the order you hear it */
export const magOut = () => { burst('bandpass', 3300, 3000, .02, 1.69, 0, 3); tone(260, 180, .04, .33); burst('bandpass', 2200, 900, .15, 1.17, .04, 1.3); };
export const magIn = () => { burst('bandpass', 900, 2000, .09, .56, 0, 1.3); burst('lowpass', 3000, 500, .06, .93, .09); burst('bandpass', 3600, 3200, .025, .99, .09, 3); tone(200, 110, .08, .31, .09); };
export const boltRack = () => { burst('bandpass', 2300, 3500, .08, .55, 0, 1.6); burst('highpass', 2400, 2000, .02, .55, .13); burst('bandpass', 1500, 1050, .06, .80, .13, 2); tone(330, 240, .07, .15, .13); };
/** a wooden target swinging up */
export const rise = m => { burst('lowpass', 900, 300, .07, .3, m / 343); burst('bandpass', 700, 500, .03, .3, m / 343 + .12, 3); };
export const wood = m => { burst('lowpass', 2600, 500, .07, .9, m / 343); tone(310, 200, .09, .25, m / 343); tone(720, 560, .05, .12, m / 343); };
export const pump = (when = 0) => { burst('bandpass', 1700, 1100, .07, .8, when, 1.4); burst('lowpass', 2600, 700, .04, .9, when + .05); burst('bandpass', 1300, 1900, .07, .8, when + .2, 1.4); burst('lowpass', 3000, 600, .05, 1.1, when + .26); };
export const boltCycle = (when = 0) => { burst('bandpass', 3000, 2600, .02, .7, when, 4); burst('bandpass', 2200, 1500, .1, .5, when + .12, 1.5); burst('bandpass', 1500, 2300, .1, .5, when + .42, 1.5); burst('lowpass', 3200, 700, .04, .9, when + .56); burst('bandpass', 3300, 3000, .02, .6, when + .6, 4); };
export const shellIn = () => { burst('bandpass', 1100, 1900, .06, .7, 0, 1.6); burst('lowpass', 2400, 700, .04, .9, .07); burst('bandpass', 2900, 2700, .015, .6, .08, 4); };
export const splat = m => { burst('lowpass', 1500, 250, .16, .9, m / 343); burst('bandpass', 900, 400, .1, .4, m / 343 + .02, 1.2); };
/* holding your breath: in, heartbeat under muffled sound, out */
export const inhale = () => burst('bandpass', 500, 1500, .4, .16, 0, 1.1); export const exhale = () => burst('bandpass', 1300, 380, .7, .2, 0, 1);
export const heart = () => { tone(62, 44, .13, .6); tone(56, 40, .12, .4, .19); };
export const hush = on => { if (AC) muffle.frequency.setTargetAtTime(on ? 1300 : 20000, AC.currentTime, .08); };
/* knives */
export const whoosh = () => { burst('bandpass', 420, 1500, .13, .5, 0, 1.1); burst('bandpass', 1500, 500, .16, .34, .11, 1.1); };
export const stick = m => { burst('lowpass', 2200, 380, .05, 1.3, m / 343); tone(168, 112, .1, .5, m / 343); burst('bandpass', 2900, 2500, .02, .5, m / 343, 3); for (const [f, d] of [[910, .16], [1430, .1]]) tone(f, f, d, .035, m / 343 + .01); };
export const clank = m => { for (const t of [0, .11, .18]) { burst('bandpass', 3900, 3600, .05, .5 - t * 2, m / 343 + t, 5); burst('bandpass', 2100, 1900, .04, .35 - t, m / 343 + t, 6); } };
/* archery: wood taking the strain, the string let go, an arrow into straw */
export const creak = p => { burst('bandpass', 420 + p * 260, 360 + p * 240, .05, 1.1 + p * .9, Math.random() * .03, 5); };
export const twang = p => { burst('lowpass', 2600, 420, .05, 1.3 * p); tone(150, 92, .11, .9 * p); for (const [f, d, v] of [[196, .22, .16], [392, .16, .09], [590, .1, .05]]) tone(f, f, d, v * p, .004); burst('bandpass', 1900, 700, .2, .22 * p, .02, 1.2); };
export const straw = m => { burst('lowpass', 1300, 220, .07, 1.1, m / 343); tone(128, 78, .09, .4, m / 343); burst('bandpass', 3200, 1800, .05, .14, m / 343, 1); };
