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
// how far outside the open ground a point is (below zero: inside)
export const yardOut = (x, z) => Math.hypot(Math.max(0, box[0] - x, x - box[1]), Math.max(0, box[2] - z, z - box[3]));
export const wayOut = (x, z) => x < 40 || z > 30 ? 99 : Math.min(trail(x, z)[0] - HALFW, x > RIP.x - 30 ? yardOut(x, z) || -Math.min(x - box[0], box[1] - x, z - box[2], box[3] - z) : 99);
// the nearest spot you may be, or null when you are inside. Until the yard stands, the path ends in the mist
export function ripioBounds(x, z, ready) { if (x < 42) return [43, -29.6]; const t = trail(x, z), lim = ready ? 1e9 : 138; if (x <= lim && t[0] <= HALFW + .6) return null; if (ready && !yardOut(x, z)) return null; if (!ready && x > lim) { const q = trail(lim, z); return [Math.min(q[1], lim), q[2]]; } const d = t[0] || 1, r = HALFW + .6, a = [t[1] + (x - t[1]) / d * r, t[2] + (z - t[2]) / d * r]; if (!ready || x < RIP.x - 20) return a; const b = [cl(x, box[0], box[1]), cl(z, box[2], box[3])]; return Math.hypot(a[0] - x, a[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? a : b; }
const ROAD = /[BCDFEVHMNOIJKLPQRZSTU17A6]/, letter = (x, z) => { const c = Math.floor((x - RIP.x) / RIP.s), r = Math.floor((z - RIP.z) / RIP.s); return Y.rows[r]?.[c]; };
export function ripioHeight(x, z, base, ns) {
  if (x < 46 || z > 30) return base; const t = trail(x, z), y = sm(150, 176, x); let h = base;
  if (y) { const o = Math.hypot(Math.max(0, RIP.x + 10 - x, x - RIP.x - SIDE + 10), Math.max(0, RIP.z + 10 - z, z - RIP.z - SIDE + 10)); const q = .62 + (ns(x * .5, z * .5) - .5) * .13 + (ns(x * .09 + 3, z * .09) - .4) * 2.1 * sm(4, 22, o) + sm(8, 34, o) * 1.2; h += (q - h) * y; }
  const k = sm(HALFW + 3.4, HALFW * .55, t[0]) * sm(46, 54, x); if (k) h += (.62 + .22 * Math.sin(t[3] * .07) ** 2 + (ns(x * .7, z * .7) - .5) * .1 - h) * k; return h;
}
export function ripioGround(x, z, ns) { if (x > RIP.x - 1) { const l = letter(x, z); if (l) return l; } const d = x < 46 || z > 30 ? 99 : trail(x, z)[0]; if (d < 1.5 + ns(x * .4, z * .4) * 1.1) return 't'; if (x < 150) return d < HALFW + 1 ? (ns(x * .2, z * .2) > .5 ? 'l' : 'm') : null; const q = ns(x * .15 + 5, z * .15); return q > .62 ? 'm' : q > .4 ? 'n' : 'l'; }
export const isRoad = (x, z) => ROAD.test(letter(x, z) || '.') && /[BCDFEVHMNOIJKL]/.test(letter(x, z));
