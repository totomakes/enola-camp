// The climbing meadow: a round clearing past the camp's west edge, with one very big tree in the middle of it.
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const TREE = { x: -91, z: 7, r: 24 }, LANE = [[-50, 9.5], [-68, 8.4], 3.6];
const seg = (x, z) => { const [a, b] = LANE, u = b[0] - a[0], v = b[1] - a[1], t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)); return [Math.hypot(x - a[0] - u * t, z - a[1] - v * t), a[0] + u * t, a[1] + v * t]; };
// how far outside the open ground a point is (below zero: inside)
export const meadow = (x, z) => Math.min(Math.hypot(x - TREE.x, z - TREE.z) - TREE.r, seg(x, z)[0] - LANE[2]);
// the nearest spot you may be, or null when you are inside
export function treeBounds(x, z) { if (meadow(x, z) <= 1.5) return null; const d = Math.hypot(x - TREE.x, z - TREE.z), R = TREE.r + 1.5, [q, a, b] = seg(x, z), r = LANE[2] + 1.5; return [[TREE.x + (x - TREE.x) / d * R, TREE.z + (z - TREE.z) / d * R], [a + (x - a) / q * r, b + (z - b) / q * r]].sort((p, s) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(s[0] - x, s[1] - z))[0]; }
export function treeHeight(x, z, base, ns) { if (x > -49) return base; const k = sm(-50, -56, x) * sm(7, 1.5, meadow(x, z)); if (!k) return base; const d = Math.hypot(x - TREE.x, z - TREE.z), h = .85 + (ns(x * .8, z * .8) - .5) * .22 + (ns(x * .13 + 7, z * .13) - .45) * .8 * sm(6, 13, d) + .35 * Math.exp(-((d / 9) ** 2)) * 2; return base + (h - base) * k; }
export function treeGround(x, z, ns) { if (x > -52) return null; const o = meadow(x, z); if (o > 3) return null; const d = Math.hypot(x - TREE.x, z - TREE.z), q = ns(x * .16 + 9, z * .16 + 2); if (d < 5.6 + ns(x * .5, z * .5) || (seg(x, z)[0] < 1.1 + ns(x * .5, z * .5) && d > 9)) return 'd'; return q > .6 ? 'f' : q > .4 ? 'g' : 'm'; }
