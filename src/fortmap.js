// Where the crew fort lies: the clearing east of Jesterday, where the old map has it, the scar the robot head tore on its way in, and what stands there.
import { MOVED } from './jestmap.js';
const MX = MOVED.x,
  MZ = MOVED.z;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  };
export const HEAD = { x: 87 + MX, z: 30 + MZ, a: -0.78, s: 1.3, sink: 0.9 },
  RING = { x: 88 + MX, z: 39.5 + MZ, r: 35 },
  LANE = [[49 + MX, 30 + MZ], [66 + MX, 32.5 + MZ], 8];
const SCAR = [
  [52, 30.5],
  [60, 29.5],
  [69, 34],
  [76, 39.5],
  [81, 37.5]
].map(([x, z]) => [x + MX, z + MZ]);
const seg = (x, z, a, b) => {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v), 0, 1);
  return [Math.hypot(x - a[0] - u * t, z - a[1] - v * t), a[0] + u * t, a[1] + v * t];
};
// how far outside the open ground a point is (below zero: inside)
export const outside = (x, z) =>
  Math.min(Math.hypot(x - RING.x, z - RING.z) - RING.r, seg(x, z, LANE[0], LANE[1])[0] - LANE[2]);
export const scar = (x, z) => {
  let d = 99;
  for (let i = 1; i < SCAR.length; i++) d = Math.min(d, seg(x, z, SCAR[i - 1], SCAR[i])[0]);
  return d;
};
// a point given the way the head faces: right of it, up, and in front
export const hp = (x, y, z) => [
  HEAD.x + (x * Math.cos(HEAD.a) + z * Math.sin(HEAD.a)) * HEAD.s,
  y * HEAD.s,
  HEAD.z + (z * Math.cos(HEAD.a) - x * Math.sin(HEAD.a)) * HEAD.s
];
// the torn neck lies in bare earth behind the head: nothing grows there
export const neck = (x, z) =>
  seg(
    x,
    z,
    hp(-1.7, 0, -4.6).filter((_, i) => i !== 1),
    hp(-3.6, 0, -10.2).filter((_, i) => i !== 1)
  )[0];
// where you may fly: the camp square, the lane and the clearing. Gives the nearest allowed spot, or null when you are inside
export function fence(x, z, lim, shut) {
  if (Math.abs(x) <= lim && Math.abs(z) <= lim) return null;
  const box = [cl(x, -lim, lim), cl(z, -lim, lim)];
  if (shut) return box;
  const o = outside(x, z);
  if (o <= 2) return null;
  const q = Math.hypot(x - RING.x, z - RING.z),
    c = [RING.x + ((x - RING.x) / q) * (RING.r + 2), RING.z + ((z - RING.z) / q) * (RING.r + 2)],
    [d, a, b] = seg(x, z, LANE[0], LANE[1]),
    l = [a + ((x - a) / d) * (LANE[2] + 2), b + ((z - b) / d) * (LANE[2] + 2)];
  return [box, c, l].sort((p, r) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(r[0] - x, r[1] - z))[0];
}
export const FIRE = [72.5 + MX, 57 + MZ],
  TOWER = [106 + MX, 25 + MZ],
  POLES = [
    [67, 16.5],
    [62.6, 47.5],
    [98, 53]
  ].map(([x, z]) => [x + MX, z + MZ]);
// the ground there, blended into the camp's own
export function fortHeight(x, z, base, ns) {
  const k = sm(54, 61, x - MX - 5 * sm(36, 42, z - MZ)) * sm(-7, 3, z - MZ);
  if (!k) return base;
  const o = outside(x, z),
    t = scar(x, z),
    wood = sm(-2, 5, o);
  let h =
    0.42 +
    (ns(x * 0.8, z * 0.8) - 0.5) * 0.26 +
    (ns(x * 0.13 + 3, z * 0.13) - 0.45) * (0.55 + wood * 1.1) +
    Math.min(2.2, Math.max(0, o) * 0.11) * ns(x * 0.1, z * 0.1);
  h +=
    (-0.3 * Math.exp(-((t / 2.5) ** 2)) +
      0.75 * Math.exp(-(((t - 5) / 1.7) ** 2)) * (0.6 + ns(x * 0.4, z * 0.4) * 0.8)) *
    sm(55, 62, x - MX);
  const dx = x - HEAD.x,
    dz = z - HEAD.z,
    d = Math.hypot(dx, dz),
    back = cl((-(dx * Math.sin(HEAD.a) + dz * Math.cos(HEAD.a)) / Math.max(d, 0.1)) * 0.62 + 0.5, 0, 1);
  h += 2.3 * Math.exp(-(((d - 14) / 3.4) ** 2)) * back * (0.75 + ns(x * 0.3, z * 0.3) * 0.5);
  for (const [a, b, r] of [
    [...FIRE, 5],
    [...TOWER, 3.6]
  ]) {
    const q = sm(r + 2.5, r - 0.5, Math.hypot(x - a, z - b));
    h += (0.42 - h) * q;
  }
  return base + (h - base) * k;
}
export function fortGround(x, z, ns) {
  const o = outside(x, z),
    t = scar(x, z),
    u = x - MX,
    v = z - MZ;
  if (u < 54 || v < -4 || (u < 60 && v > 38)) return null;
  if (t < 2.6 && u > 56) return 'u';
  if (neck(x, z) < 3 + ns(x * 0.5, z * 0.5) * 1.4) return 'd';
  if (t < 5.4 + ns(x * 0.4, z * 0.4) * 1.6 && u > 55) return 'd';
  if (Math.hypot(x - FIRE[0], z - FIRE[1]) < 4.2 || Math.hypot(x - TOWER[0], z - TOWER[1]) < 4) return 'd';
  const q = ns(x * 0.16 + 9, z * 0.16 + 2);
  if (o > 1) return q > 0.55 ? 'm' : 'l';
  return q > 0.62 ? 'f' : q > 0.4 ? 'g' : 'm';
}
// [kind, x, z, turn, size]
const F = (x, z) => {
  const p = hp(x, 0, z);
  return [p[0], p[2]];
};
export const THINGS = [
  ['jf-tower', ...TOWER, -0.5],
  ['jf-mast', 353.1, 96.8, 0],
  ...POLES.map(([x, z], i) => ['jf-pole', x, z, [0.5, 1.6, -2.2][i]]),
  ['campfire', ...FIRE, 0],
  ['jf-couch', 334.6, 142.2, -2.35],
  ['jf-chair', 327.4, 142.6, 2.5],
  ['jf-chair', 326.4, 137.2, 1.25],
  ['plank-bench', 332.6, 135, -0.45],
  ['lean-to-teal', 346.2, 144.3, 2.7],
  ['laundry', 358, 138.8, 0.5],
  ['crates-jar', 339.5, 145.4, 0.5],
  ['herb-planter', 350.6, 141, 0.3],
  ['jf-tires', 361.7, 124.8, 0.6],
  ['jf-wheels', 366.7, 119.9, -1.3],
  ['jf-doors', 320.2, 122.6, 0.7],
  ['jf-swing', 319.4, 140.4, 1.0],
  ['jf-hammock', 364.8, 130.8, 0.9],
  ['drums', 332.4, 114.7, 0.4],
  ['jf-drum', 334.3, 116.6, 1.2],
  ['barrel', 359.6, 116.4, 0],
  ['scrap-pile', 357.4, 120.5, 0.7],
  ['scrap-pile', 319, 108.6, 2],
  ['jf-cairn', 329.6, 109.1, 0.4],
  ['jf-rocks', 333.1, 131, -0.3],
  ['jf-rocks', 316.6, 119.2, 0.9, 0.8],
  ['jf-cairn', 344.3, 134.7, 0, 0.75],
  ['crate', 360.4, 104.7, 0.3],
  ['crate', 349.5, 129.6, 0.8],
  ['e-rock', 316.5, 121.3],
  ['rock-moss-a', 327.6, 114.9],
  ['rock-moss-b', 342.3, 132],
  ['e-rock', 368.6, 113.2],
  ['rock-moss-a', 315.6, 106.8],
  ['log-fern', 317.6, 121.4, 1.9],
  ['stump', 324.2, 107.6],
  ['root-stump', 320.6, 106.6],
  ['stump', 320.2, 125.7],
  ['dead-tree', 315.2, 104.6],
  ['dead-tree', 336.8, 92],
  ['snag-moss', 368.8, 104.7],
  ['root-stump', 361.1, 147.4],
  // bushes crowd the helmet, as in the drawing: high on its left, round and green on its right
  ...[
    ['bush-ochre', -8.2, 1.4, 1.5],
    ['bush-ochre', -7.1, 2.9, 1.25],
    ['bush-green', -8.9, -0.8, 1.4],
    ['bush-ochre', -5.5, 3.7, 1.0],
    ['e-bush', -9.4, -3, 1.4],
    ['bush-green', 1.2, 4.4, 0.95],
    ['bush-green', 3.4, 3.7, 1.15],
    ['e-bush', 5.6, 2.2, 1.35],
    ['bush-green', 7.2, 0.4, 1.5],
    ['e-bush', 8.1, -2.4, 1.4],
    ['e-fern', -3.7, 4.5, 1.1],
    ['e-fern', 2.3, 5.2, 1],
    ['fern-b', -6.6, 4.6, 1.2],
    ['fern-b', 6.9, 3.4, 1.2],
    ['e-fern', 9.2, -0.4, 1.2],
    ['elephant-ear', -8.4, 4.4, 1],
    ['fern-b', 0.9, -10.4, 1.3],
    ['bush-green', 3.4, -8.6, 1.3],
    ['e-bush', -7.6, -8.2, 1.3]
  ].map(([k, x, z, s]) => [k, ...F(x, z), undefined, s]),
  ['flowers-pink', 336.8, 133.5],
  ['flowers-pink', 323.9, 121],
  ['flowers-pink', 351.2, 127.4],
  ['marsh-flowers', 319.6, 118.4]
];
// tall trees at the edge of the clearing, close enough to need real leaves
export const EDGE = ['pine-a', 'pine-b', 'spruce-a', 'pine-a', 'oak', 'pine-c', 'spruce-a', 'birch'];
