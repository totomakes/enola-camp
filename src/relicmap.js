// Where the relic field lies: a long clearing past the camp's south edge. The big things that washed up there stand to the east, the kat keeps the west end.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  };
export const FIELD = [[-42, 86], [22, 86], 25],
  WAY = [[12.4, 48], [11, 68], 5.5],
  YARD = [[-16, 129], [5, 129], 13.5],
  GATE = [[-9, 104], [-7, 120], 5],
  DEN = { x: -40, z: 86, r: 23 },
  POOL = [-3, 91, 6.5];
const seg = (x, z, a, b) => {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v), 0, 1);
  return [Math.hypot(x - a[0] - u * t, z - a[1] - v * t), a[0] + u * t, a[1] + v * t];
};
// how far outside the open ground a point is (below zero: inside)
export const beyond = (x, z) =>
  Math.min(
    seg(x, z, FIELD[0], FIELD[1])[0] - FIELD[2],
    seg(x, z, WAY[0], WAY[1])[0] - WAY[2],
    seg(x, z, YARD[0], YARD[1])[0] - YARD[2],
    seg(x, z, GATE[0], GATE[1])[0] - GATE[2]
  );
// the giants: [name, x, z, turn, height in metres, how deep it sits, lean forward, lean sideways, how wide it is where it stands]
export const GIANTS = [
  ['tiki', 34, 99, -2.75, 12.5, 0.7, -0.05, 0.06, 4],
  ['centro', 17.4, 68.6, -2.75, 7.2, 0, 0, 0, 1.2],
  ['radio', 9, 102.5, 2.75, 6.4, 0.8, -0.1, -0.13, 4.4],
  ['rotten', 39.5, 79, -1.75, 6.1, 0.5, 0.02, 0.05, 4.6],
  ['ada', 21.5, 104.5, 2.95, 13.5, 0.5, 0, -0.04, 3.6],
  ['box', 25, 72.5, -0.55, 4.6, 0.55, -0.07, 0.09, 3.4],
  ['vend', -20, 67.6, -0.83, 8.4, 0.35, -0.03, 0.05, 2.6]
];
const PATH = [
    [12.4, 46],
    [12.4, 58],
    [9, 70],
    [12, 82],
    [24, 88],
    [33, 89]
  ],
  PATH2 = [
    [9, 70],
    [-6, 80.5],
    [-22, 85]
  ],
  PATH3 = [
    [-10, 82.5],
    [-13, 93],
    [-9, 104],
    [-7, 118],
    [-12, 125]
  ],
  PATH4 = [
    [-7, 118],
    [1, 124]
  ],
  PATH5 = [
    [-12, 82.2],
    [-18.5, 76],
    [-23, 71.2]
  ];
export const path = (x, z) => {
  let d = 99;
  for (const P of [PATH, PATH2, PATH3, PATH4, PATH5])
    for (let i = 1; i < P.length; i++) d = Math.min(d, seg(x, z, P[i - 1], P[i])[0]);
  return d;
};
export const giantAt = (x, z, r = 0) => GIANTS.some(g => Math.hypot(x - g[1], z - g[2]) < g[8] + r);
// where you may fly in the field. Gives the nearest allowed spot, or null when you are inside
export function bounds(x, z, den) {
  if (den) {
    const q = Math.hypot(x - DEN.x, z - DEN.z),
      R = DEN.r + 3;
    return q <= R ? null : [DEN.x + ((x - DEN.x) / q) * R, DEN.z + ((z - DEN.z) / q) * R];
  }
  if (beyond(x, z) <= 2) return null;
  const f = (a, b, r) => {
    const [d, u, v] = seg(x, z, a, b);
    return [u + ((x - u) / Math.max(d, 0.01)) * (r + 2), v + ((z - v) / Math.max(d, 0.01)) * (r + 2)];
  };
  return [f(...FIELD), f(...WAY), f(...YARD), f(...GATE)].sort(
    (p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)
  )[0];
}
export function relicHeight(x, z, base, ns) {
  const k = sm(52, 59, z + 3 * (ns(x * 0.2, 3) - 0.5)) * sm(62, 52, x) * sm(-104, -92, x);
  if (!k) return base;
  const o = beyond(x, z),
    wood = sm(-2, 6, o);
  let h =
    0.5 +
    (ns(x * 0.8, z * 0.8) - 0.5) * 0.24 +
    (ns(x * 0.12 + 13, z * 0.12) - 0.45) * (0.7 + wood * 1.2) +
    Math.min(2.4, Math.max(0, o) * 0.12) * (0.4 + ns(x * 0.1, z * 0.1));
  h -= 0.16 * sm(2.6, 0.8, path(x, z)); // trodden earth
  {
    const d = Math.hypot(x - DEN.x, z - DEN.z),
      r = d / DEN.r;
    h +=
      (0.34 - h) * sm(1, 0.8, r) * 0.8 +
      0.85 * Math.exp(-(((d - DEN.r) / 2.4) ** 2)) * sm(-24, -30, x) * (0.5 + ns(x * 0.3, z * 0.3));
  }
  {
    const d = Math.hypot(x - POOL[0], z - POOL[1]) + (ns(x * 0.35, z * 0.35) - 0.5) * 3;
    h += (-0.75 - h) * sm(POOL[2], POOL[2] - 3.4, d);
  }
  // earth pushed up round whatever landed there
  for (const g of GIANTS) {
    if (g[0] === 'centro') continue;
    const d = Math.hypot(x - g[1], z - g[2]);
    h += 0.55 * Math.exp(-(((d - g[8] - 0.9) / 1.1) ** 2)) * (0.35 + ns(x * 0.5, z * 0.5));
  }
  return base + (h - base) * k;
}
export function relicGround(x, z, ns) {
  if (z < 54 || x > 56 || x < -98) return null;
  const o = beyond(x, z),
    p = path(x, z),
    d = Math.hypot(x - DEN.x, z - DEN.z);
  if (Math.hypot(x - POOL[0], z - POOL[1]) < POOL[2] + 1) return 'u';
  if (p < 1.6 + ns(x * 0.5, z * 0.5) || giantAt(x, z, ns(x * 0.4, z * 0.4) * 1.6)) return 'd';
  const q = ns(x * 0.16 + 9, z * 0.16 + 2);
  if (d < DEN.r - 2 && q > 0.42) return q > 0.6 ? 's' : 'd';
  if (o > 1) return q > 0.55 ? 'm' : 'l';
  return q > 0.62 ? 'f' : q > 0.4 ? 'g' : 'm';
}
// [kind, x, z, turn, size]
export const REST = [
  ['pillar-ruin', -52, 77, 0.4, 1.5],
  ['pillar-ruin', -28.5, 78.5, 1.9, 1.45],
  ['pillar-ruin', -50.5, 96, 2.8, 1.5],
  ['pillar-ruin', -30, 96.5, 0.9, 1.55],
  ['block-sunk', -40, 73.5, 0.3, 1.3],
  ['block-sunk', -40.5, 101, 1.2, 1.3],
  ['slab-tilt', -20, 99.5, 0.8, 1.1],
  ['arch-ruin', 12.2, 58.6, 0, 1.15],
  ['wall-low', -4.5, 66.4, 0.5],
  ['wall-low', 4.4, 63.4, 2.2],
  ['steps-ruin', 17.6, 79.5, 0.5],
  ['jf-rocks', 30.5, 74.5, 0.4],
  ['jf-rocks', 1.4, 100, 2],
  ['jf-cairn', -3.2, 72.2, 0.2, 0.8],
  ['jf-cairn', 28.4, 92.6, 1.4, 0.9],
  ['e-rock', -10.5, 95.5],
  ['rock-moss-a', 4.4, 93.2],
  ['rock-moss-b', -8.6, 85.2],
  ['e-rock', 43.6, 90],
  ['rock-moss-a', 15.4, 107],
  ['rock-moss-b', -61, 88],
  ['e-rock', -57, 101],
  ['crates-jar', 29.6, 69.4, 0.8],
  ['crate', -15.9, 68.4, 0.3],
  ['crate', -16.3, 70, 1.1],
  ['barrel', 30.4, 71.6, 0],
  ['scrap-pile', 14.4, 100.6, 0.7],
  ['drums', 44.4, 84.8, 0.4],
  ['plank-bench', 12.5, 87.6, -0.6],
  ['jf-drum', 28.6, 101.4, 0.8],
  ['stump', 18.2, 91.2],
  ['root-stump', -15, 104],
  ['log-fern', -11.4, 71.4, 0.9],
  ['dead-tree', 46, 96],
  ['dead-tree', -24, 107],
  ['snag-moss', -63, 79],
  ['bush-green', 37.6, 103, undefined, 1.3],
  ['bush-green', 29.8, 97.5, undefined, 1],
  ['bush-ochre', 5.2, 106.4, undefined, 1.3],
  ['bush-ochre', 13.8, 104.2, undefined, 0.9],
  ['e-bush', 44.4, 76, undefined, 1.4],
  ['e-bush', 35.2, 73.8, undefined, 1.2],
  ['bush-green', 26.4, 107.4, undefined, 1.4],
  ['e-fern', 17.6, 101.9, undefined, 1.2],
  ['fern-b', 29.4, 76.4, undefined, 1.2],
  ['fern-b', -10.2, 71.2, undefined, 1.2],
  ['e-bush', -13.4, 77.6, undefined, 1.1],
  ['elephant-ear', 3.2, 86.2, undefined, 1.1],
  ['elephant-ear', -9.6, 88.4, undefined, 1.2],
  ['reeds', -5.8, 96.6],
  ['cattails', 2.6, 95.6],
  ['cattails', -8.6, 93],
  ['flowers-pink', 20, 82.4],
  ['flowers-pink', 32, 84.6],
  ['marsh-flowers', 1.4, 84.8],
  ['flowers-pink', -16.4, 91.6]
];
