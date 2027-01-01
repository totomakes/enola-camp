// The climbing meadow: a round clearing past the camp's west edge, with one very big tree in the middle of it.
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
export const TREE = { x: -91, z: 7, r: 24 },
  LANE = [[-50, 9.5], [-68, 8.4], 3.6];
// the way through the woods from the big tree to the kat's end of the relic field
export const WOODS = [
    [-86.5, 24],
    [-88, 38],
    [-80.5, 52],
    [-71, 62],
    [-60, 76]
  ],
  WIDE = 3.4;
const one = (x, z, a, b) => {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v));
  return [Math.hypot(x - a[0] - u * t, z - a[1] - v * t), a[0] + u * t, a[1] + v * t];
};
const seg = (x, z) => one(x, z, LANE[0], LANE[1]);
export const track = (x, z) => {
  let m = [1e9, 0, 0];
  if (x > -40 || z < 0) return m;
  for (let i = 1; i < WOODS.length; i++) {
    const q = one(x, z, WOODS[i - 1], WOODS[i]);
    if (q[0] < m[0]) m = q;
  }
  return m;
};
// how far outside the open ground a point is (below zero: inside)
export const meadow = (x, z) =>
  Math.min(Math.hypot(x - TREE.x, z - TREE.z) - TREE.r, seg(x, z)[0] - LANE[2], track(x, z)[0] - WIDE);
// the nearest spot you may be, or null when you are inside
export function treeBounds(x, z) {
  if (meadow(x, z) <= 1.5) return null;
  const d = Math.hypot(x - TREE.x, z - TREE.z),
    R = TREE.r + 1.5,
    [q, a, b] = seg(x, z),
    r = LANE[2] + 1.5,
    w = track(x, z);
  return [
    [TREE.x + ((x - TREE.x) / d) * R, TREE.z + ((z - TREE.z) / d) * R],
    [a + ((x - a) / q) * r, b + ((z - b) / q) * r],
    ...(w[0] < 1e8 ? [[w[1] + ((x - w[1]) / w[0]) * (WIDE + 1.5), w[2] + ((z - w[2]) / w[0]) * (WIDE + 1.5)]] : [])
  ].sort((p, s) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(s[0] - x, s[1] - z))[0];
}
export function treeHeight(x, z, base, ns) {
  if (x > -49) return base;
  const k = sm(-50, -56, x) * sm(7, 1.5, meadow(x, z));
  if (!k) return base;
  const d = Math.hypot(x - TREE.x, z - TREE.z),
    h =
      0.85 +
      (ns(x * 0.8, z * 0.8) - 0.5) * 0.22 +
      (ns(x * 0.13 + 7, z * 0.13) - 0.45) * 0.8 * sm(6, 13, d) +
      0.35 * Math.exp(-((d / 9) ** 2)) * 2;
  return base + (h - base) * k;
}
export function treeGround(x, z, ns) {
  if (x > -52) return null;
  const o = meadow(x, z);
  if (o > 3) return null;
  const d = Math.hypot(x - TREE.x, z - TREE.z),
    q = ns(x * 0.16 + 9, z * 0.16 + 2);
  if (d < 5.6 + ns(x * 0.5, z * 0.5) || (Math.min(seg(x, z)[0], track(x, z)[0]) < 1.1 + ns(x * 0.5, z * 0.5) && d > 9))
    return 'd';
  return q > 0.6 ? 'f' : q > 0.4 ? 'g' : 'm';
}
