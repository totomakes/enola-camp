// Jesterday: the lost carnival of the Fort Gotten world, east of Enola and south of Ripio. Where it lies, the way there, its river and bridges, its footpaths, where every ride, tent and lamp stands, and how high and what colour the ground is.
// Everything that is built here takes its place from this file: see KEY, POWER, BRIDGES and LAMPSJ
import D from './jest.json';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  seg = (x, z, a, b) => {
    const u = b[0] - a[0],
      v = b[1] - a[1],
      t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1));
    return Math.hypot(x - a[0] - u * t, z - a[1] - v * t);
  },
  melt = (a, b, k = 5) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
export const JEST = D,
  // the middle of the carnival, and how many metres one square of the old map is
  J = { x: 205, z: 98, s: 3.6 },
  // a place on the old map, in metres
  jat = (c, r) => [J.x + c * J.s, J.z + r * J.s];
// the rides, the tents and what gives them power: { x, z, a }. Each one's front looks towards (sin a, cos a).
// big-top wheel carousel cavern ducks tea tinker plaza-fire treasury listen dynamo generator striker batteries antenna seer stove barrel-a barrel-b paddle
export const KEY = Object.fromEntries(Object.entries(D.key).map(([k, [x, z, a]]) => [k, { x, z, a }]));
// the seven dead things that give power again, and what each one wakes. The antenna on the big top comes last
export const POWER = [
  { id: 'plaza-fire', n: 'Plaza fire pit', wakes: 'seer' },
  { id: 'barrel-a', n: 'Fire barrel', wakes: 'striker' },
  { id: 'dynamo', n: 'Bike dynamo', wakes: 'carousel' },
  { id: 'generator', n: 'Old generator', wakes: 'wheel' },
  { id: 'batteries', n: 'Car batteries', wakes: 'ducks' },
  { id: 'barrel-b', n: 'Fire barrel', wakes: 'stove' },
  { id: 'paddle', n: 'Water wheel', wakes: 'big-top' }
];
// [kind, from, to, where, along which axis]: a bridge along x lies at z = where, one along z at x = where
export const BRIDGES = D.bridges,
  BRW = 1.5;
// the way in from Enola, past the clearing the robot head used to lie in, to the rope bridge
export const WAYJ = [
    [49, 30],
    [66, 32.5],
    [84, 41],
    [98, 50],
    [108, 54.4],
    [119, 57.6],
    [128, 61],
    [D.bridges[0][1], 61]
  ],
  // and the lane from the carnival's east side to the crew fort
  EASTJ = [
    [283, 104],
    [298, 107.5],
    [311, 112],
    [322, 114]
  ],
  // and the back way from Ripio: off the kart track where it leaves the south fence, through the trees, and out beside the wheel
  NORTHJ = [
    [256, -4.6],
    [258.5, 2],
    [263, 9],
    [266.5, 18],
    [266.5, 27],
    [262, 35],
    [256.5, 41],
    [251.4, 46.4]
  ],
  northJ = (x, z) => (x > 238 && x < 286 && z > -16 && z < 60 ? wayOutJ(x, z, NORTHJ) : 99),
  WAYJW = 3.4;
// the crew fort, its robot head and the scales move as one piece
export const MOVED = { x: 258, z: 82 };
// the seven dead trail lamps, in the order you pass them
export const LAMPSJ = [
  [107.5, 51.2],
  [124.4, 56.9],
  [141.6, 57.6],
  [175.6, 57.8],
  [177.9, 70.1],
  [186.9, 79.9],
  [201.7, 85.9]
];
export const LANESJ = D.lanes,
  LWJ = 1.4;
// wide spots, where people stand about: [x, z, how far]
export const SQUARESJ = [
  [KEY['plaza-fire'].x, KEY['plaza-fire'].z, 7.4],
  [KEY['big-top'].x, KEY['big-top'].z + 12.4, 4.2],
  [KEY.carousel.x, KEY.carousel.z, 7.6],
  [KEY.wheel.x, KEY.wheel.z + 5.6, 3.4],
  [KEY.ducks.x, KEY.ducks.z + 4, 2.8],
  [KEY.tea.x, KEY.tea.z + 3.4, 2.8]
];
// ---- the river: how wet a square of the old map is, smoothed into banks. 0 is dry land, 1 the middle of the water, and the bank lies at 0.3
const NC = D.rows[0].length,
  NR = D.rows.length,
  WET = (() => {
    const raw = D.rows.map(q => [...q].map(c => (c === '~' ? 1 : c === 'w' ? 0.9 : 0))),
      at = (a, q, c) => a[cl(q, 0, NR - 1)][cl(c, 0, NC - 1)],
      // a lone wet square is a puddle, not a river
      kept = raw.map((row, q) =>
        row.map((v, c) => {
          if (!v) return 0;
          let n = 0;
          for (let j = Math.max(0, q - 1); j <= Math.min(NR - 1, q + 1); j++)
            for (let i = Math.max(0, c - 1); i <= Math.min(NC - 1, c + 1); i++) if (raw[j][i]) n++;
          return n >= 4 ? v : 0;
        })
      ),
      out = new Float32Array(NC * NR);
    for (let q = 0; q < NR; q++)
      for (let c = 0; c < NC; c++) {
        let s = 0;
        for (let j = -1; j < 2; j++)
          for (let i = -1; i < 2; i++) s += at(kept, q + j, c + i) * (2 - Math.abs(i)) * (2 - Math.abs(j));
        out[q * NC + c] = s / 16;
      }
    return out;
  })();
export const nearJest = (x, z) => x > 104 && x < 302 && z > 4 && z < 194;
export function wetJ(x, z) {
  if (!nearJest(x, z)) return 0;
  const u = cl((x - J.x) / J.s - D.c0, 0, NC - 1.001),
    v = cl((z - J.z) / J.s - D.r0, 0, NR - 1.001),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    k = j * NC + i;
  // it melts away into the woods north and south of the carnival
  return (
    ((WET[k] * (1 - a) + WET[k + 1] * a) * (1 - b) + (WET[k + NC] * (1 - a) + WET[k + NC + 1] * a) * b) *
    sm(5, 12, z) *
    sm(192, 184, z)
  );
}
// open ground: [from, to, how wide]
const OPEN = [
  [[190, 60], [262, 60], 32],
  [[188, 106], [258, 106], 34],
  [[214, 132], [262, 138], 26],
  [[258, 164], [272, 166], 15],
  [[146, 30], [182, 30], 16],
  [[133, 50], [136, 90], 10],
  [[204, 28], [260, 28], 11.5],
  [[150, 76], [160, 128], 20],
  [[168, 166], [150, 172], 11]
];
export const fairOut = (x, z) => {
  let d = 99;
  for (const [a, b, r] of OPEN) d = melt(d, seg(x, z, a, b) - r, 8);
  return d;
};
export const wayOutJ = (x, z, P = WAYJ) => {
  let d = 99;
  for (let i = 1; i < P.length; i++) d = Math.min(d, seg(x, z, P[i - 1], P[i]));
  return d;
};
// how far outside the place you are, both ways included (below zero: inside)
export function jestOut(x, z) {
  const up = northJ(x, z) - WAYJW;
  if (x < 44 || x > 330 || z < 4 || z > 194) return Math.min(99, up);
  let d = x > 110 && x < 312 ? fairOut(x, z) : 99;
  if (up < 20) d = melt(d, up, 3);
  if (x < 150) d = melt(d, wayOutJ(x, z) - WAYJW, 3);
  if (x > 268) d = melt(d, wayOutJ(x, z, EASTJ) - WAYJW, 3);
  return d;
}
// until the carnival stands, the way ends in the mist short of the rope bridge
// the same from the other side: coming from Ripio it ends among the trees, and without Ripio it ends before the fence
export const jestEdge = (x, z, ready, rip) =>
  ready
    ? rip || z > 20
      ? jestOut(x, z) - 0.6
      : Math.max(jestOut(x, z) - 0.6, 5 - z)
    : x < 150
      ? Math.max(wayOutJ(x, z) - WAYJW - 0.6, x - 118)
      : rip
        ? Math.max(northJ(x, z) - WAYJW - 0.6, z - 12)
        : 99;
// distance to the middle of the nearest footpath, read off a fine grid so that it is cheap
const GS = 0.5,
  GX = 112,
  GZ = 8,
  NX = 386,
  NZ = 352;
let G = null;
const grid = () => {
  if (G) return G;
  G = new Float32Array(NX * NZ).fill(9);
  for (const P of [...LANESJ, WAYJ, EASTJ, NORTHJ])
    for (let n = 1; n < P.length; n++) {
      const [a, b] = P[n - 1],
        [c, d] = P[n],
        r = 5,
        i0 = Math.max(0, Math.floor((Math.min(a, c) - r - GX) / GS)),
        i1 = Math.min(NX - 1, Math.ceil((Math.max(a, c) + r - GX) / GS)),
        j0 = Math.max(0, Math.floor((Math.min(b, d) - r - GZ) / GS)),
        j1 = Math.min(NZ - 1, Math.ceil((Math.max(b, d) + r - GZ) / GS));
      for (let q = j0; q <= j1; q++)
        for (let p = i0; p <= i1; p++) {
          const e = seg(GX + p * GS, GZ + q * GS, P[n - 1], P[n]);
          if (e < G[q * NX + p]) G[q * NX + p] = e;
        }
    }
  for (const [x, z, r] of SQUARESJ)
    for (let q = Math.max(0, Math.floor((z - r - 9 - GZ) / GS)); q < Math.min(NZ, (z + r + 9 - GZ) / GS); q++)
      for (let p = Math.max(0, Math.floor((x - r - 9 - GX) / GS)); p < Math.min(NX, (x + r + 9 - GX) / GS); p++) {
        const e = Math.hypot(GX + p * GS - x, GZ + q * GS - z) - (r - LWJ);
        if (e < G[q * NX + p]) G[q * NX + p] = e;
      }
  return G;
};
export const laneJ = (x, z) => {
  const a = (x - GX) / GS,
    b = (z - GZ) / GS,
    i = Math.floor(a),
    j = Math.floor(b);
  if (!(i >= 0 && j >= 0 && i <= NX - 2 && j <= NZ - 2))
    return x > 44 && x < 330 ? Math.min(wayOutJ(x, z), wayOutJ(x, z, EASTJ), northJ(x, z), 9) : 9;
  const f = grid(),
    u = a - i,
    v = b - j,
    k = j * NX + i;
  return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v;
};
// ---- the lie of the land, blended into what is there already
export function jestHeight(x, z, base, ns) {
  const o = jestOut(x, z);
  if (o > 12) return base;
  const wood = sm(0.5, 9, o);
  let h =
    0.62 +
    (ns(x * 0.45 + 9, z * 0.45) - 0.5) * 0.18 +
    (ns(x * 0.09, z * 0.09 + 7) - 0.5) * 0.5 * sm(1, 6, laneJ(x, z)) +
    wood * (0.5 + ns(x * 0.16, z * 0.16) * 0.9);
  const w = wetJ(x, z);
  if (w > 0.1) h += (-1.2 - h) * sm(0.14, 0.52, w + (ns(x * 0.35, z * 0.35) - 0.5) * 0.1 * sm(0.1, 0.3, w));
  return h + (base - h) * sm(5, 12, o);
}
// what the ground is made of, in the letters Ripio and the First Camp use
export const letterJ = (x, z) => D.rows[Math.round((z - J.z) / J.s) - D.r0]?.[Math.round((x - J.x) / J.s) - D.c0];
export function jestGround(x, z, ns) {
  const o = jestOut(x, z);
  if (o > 8) return null;
  const w = wetJ(x, z);
  if (w > 0.3) return 'u';
  if (w > 0.17) return ns(x * 0.4, z * 0.4) > 0.45 ? 'u' : 's';
  const l = nearJest(x, z) && letterJ(x, z);
  // old wheel ruts are bare earth here: the footpaths are laid on top, so nothing else may look like one
  if (l && o < 2) return /[~wt]/.test(l) ? 'd' : l;
  const q = ns(x * 0.17 + 5, z * 0.17);
  return q > 0.6 ? 'm' : q > 0.38 ? 'n' : 'l';
}
// where the floors of this place are the ones to stand on
export const jestBox = (x, z) => x > 118 && x < 306 && z > 6 && z < 194;
