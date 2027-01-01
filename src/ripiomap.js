// The way to Ripio: a path that leaves the camp by the ice cream van, winds east through the woods, and ends at the gate of the junkyard.
import D from './ripio.json';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const Y = D, RIP = { x: 190, z: -131, s: 3.6, n: 38 }, SIDE = RIP.s * RIP.n, at = (c, r) => [RIP.x + c * RIP.s, RIP.z + r * RIP.s];
export const PATH = [[43, -29.6], [55, -30.6], [68, -35], [84, -28], [102, -35], [119, -45], [137, -40], [155, -51], [173, -45], [190, -46.8], [206, -46.4]], HALFW = 3.4;
const LEN = PATH.slice(1).reduce((a, p, i) => [...a, a[i] + Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])], [0]);
// distance to the middle of the path, the nearest point on it, and how far along that is
export function trail(x, z) { let best = [1e9, 0, 0, 0]; for (let i = 0; i < PATH.length - 1; i++) { const [a, b] = PATH[i], u = PATH[i + 1][0] - a, v = PATH[i + 1][1] - b, t = cl(((x - a) * u + (z - b) * v) / (u * u + v * v)), d = Math.hypot(x - a - u * t, z - b - v * t); if (d < best[0]) best = [d, a + u * t, b + v * t, LEN[i] + (LEN[i + 1] - LEN[i]) * t]; } return best; }
export const along = s => { s = cl(s, 0, LEN[LEN.length - 1]); let i = 0; while (i < PATH.length - 2 && LEN[i + 1] < s) i++; const t = (s - LEN[i]) / (LEN[i + 1] - LEN[i]), [a, b] = PATH[i], [c, d] = PATH[i + 1]; return [a + (c - a) * t, b + (d - b) * t, Math.atan2(c - a, d - b)]; }, TRAIL = LEN[LEN.length - 1];
const E = 2.6 * RIP.s, box = [RIP.x + 2, RIP.x + SIDE - 3, RIP.z + 3, RIP.z + SIDE - 3];
// the pit behind the north-east corner, where the biggest heap of all sleeps
export const PIT = { x: 340, z: -114, r: 19 }, pitOut = (x, z) => Math.hypot(x - PIT.x, z - PIT.z) - PIT.r, signWay = (x, z) => x > 164 && x < 192 && Math.abs(z + 46.4) < 10.5, pitWay = (x, z) => x > 298 && x < 327 && Math.abs(z + 114.5) < 7.6;
// how far outside the open ground a point is (below zero: inside)
export const yardOut = (x, z) => Math.max(0, Math.min(pitOut(x, z), Math.hypot(Math.max(0, box[0] - x, x - box[1]), Math.max(0, box[2] - z, z - box[3]))));
export const wayOut = (x, z) => x < 40 || z > 30 ? 99 : Math.min(trail(x, z)[0] - HALFW, x > RIP.x - 30 ? yardOut(x, z) || Math.min(pitOut(x, z), -Math.min(x - box[0], box[1] - x, z - box[2], box[3] - z)) : 99);
// the nearest spot you may be, or null when you are inside. Until the yard stands, the path ends in the mist
export function ripioBounds(x, z, ready) { if (x < 42) return [43, -29.6]; const t = trail(x, z), lim = ready ? 1e9 : 138; if (x <= lim && t[0] <= HALFW + .6) return null; if (ready && !yardOut(x, z)) return null; if (!ready && x > lim) { const q = trail(lim, z); return [Math.min(q[1], lim), q[2]]; } const d = t[0] || 1, r = HALFW + .6, a = [t[1] + (x - t[1]) / d * r, t[2] + (z - t[2]) / d * r]; if (!ready || x < RIP.x - 20) return a; const b = [cl(x, box[0], box[1]), cl(z, box[2], box[3])], k = PIT.r / Math.max(.01, Math.hypot(x - PIT.x, z - PIT.z)), c = [PIT.x + (x - PIT.x) * k, PIT.z + (z - PIT.z) * k]; return [a, b, c].sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))[0]; }
const ROAD = /[BCDFEVHMNOIJKLPQRZSTU17A6]/, letter = (x, z) => { const c = Math.floor((x - RIP.x) / RIP.s), r = Math.floor((z - RIP.z) / RIP.s); return Y.rows[r]?.[c]; };
export function ripioHeight(x, z, base, ns) {
  if (x < 46 || z > 30) return base; const t = trail(x, z), y = sm(150, 176, x); let h = base;
  if (y) { const o = Math.min(Math.hypot(Math.max(0, RIP.x + 10 - x, x - RIP.x - SIDE + 10), Math.max(0, RIP.z + 10 - z, z - RIP.z - SIDE + 10)), Math.max(0, pitOut(x, z) + 1)); const q = .62 + (ns(x * .5, z * .5) - .5) * .13 + (ns(x * .09 + 3, z * .09) - .4) * 2.1 * sm(4, 22, o) + sm(8, 34, o) * 1.2; h += (q - h) * y; }
  const k = sm(HALFW + 3.4, HALFW * .55, t[0]) * sm(46, 54, x); if (k) h += (.62 + .22 * Math.sin(t[3] * .07) ** 2 + (ns(x * .7, z * .7) - .5) * .1 - h) * k; return h;
}
export function ripioGround(x, z, ns) { if (x > RIP.x - 1) { const l = letter(x, z); if (pitWay(x, z)) return ns(x * .3, z * .3) > .5 ? 'u' : 'd'; if (l) return l; const p = pitOut(x, z); if (p < 2.5) return p > -1 - ns(x * .4, z * .4) * 3 ? 'l' : ns(x * .3, z * .3) > .55 ? 'u' : 'd'; } const d = x < 46 || z > 30 ? 99 : trail(x, z)[0]; if (d < 1.5 + ns(x * .4, z * .4) * 1.1) return 't'; if (x < 150) return d < HALFW + 1 ? (ns(x * .2, z * .2) > .5 ? 'l' : 'm') : null; const q = ns(x * .15 + 5, z * .15); return q > .62 ? 'm' : q > .4 ? 'n' : 'l'; }
export const isRoad = (x, z) => ROAD.test(letter(x, z) || '.') && /[BCDFEVHMNOIJKL]/.test(letter(x, z));

// the kart track, one loop that never crosses itself: out of the start by the main gate, up the east side, through the gap in the fence short of the crane, along the north and down the west
export const LAP = [[219.4, -42.6], [220.2, -36.5], [220.5, -30.4], [223.4, -25.6], [229.4, -23.3], [235.4, -22], [239.6, -18.6], [240.6, -13.4], [238, -9], [232.6, -6.4], [227, -4.6], [221.8, -3.4], [215.7, -3.2], [209.2, -3.2], [202.9, -3.9], [197.2, -6.3], [194.9, -12.3], [194.3, -18.4], [194.1, -25.1], [194.2, -31.4], [193.9, -38], [194, -43], [196.4, -46.3], [201.2, -46.6], [208, -46.4], [214.6, -45.6]];
export const lapOut = (x, z) => { if (x < 186 || x > 266 || z > 4 || z < -54) return 99; let m = 99; for (let i = 0; i < LAP.length; i++) { const [a, b] = LAP[i], [c, d] = LAP[(i + 1) % LAP.length], u = c - a, v = d - b, t = cl(((x - a) * u + (z - b) * v) / (u * u + v * v)); m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t)); } return m; };
