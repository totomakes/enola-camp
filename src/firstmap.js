// The First Camp: the spawn camp of the Fort Gotten world, in the woods north of the path to Ripio. Where it lies, the two ways in, its footpaths, its pond, and how high and what colour the ground is.
import D from './first.json';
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
export const FIRST = D,
  F1 = { x: 44, z: -188, s: 3.6, n: 34 },
  GATE1 = { x: 62, z: -93 },
  FIRE1 = { x: 105.2, z: -123.2 },
  POND = { x: 134.6, z: -106.6, rx: 10.4, rz: 9.8 };
// the two ways in from the path to Ripio: to the gate, and to the south end of the sandy trail
export const WAYS = [
    [
      [68, -35],
      [64.6, -46],
      [60, -58],
      [58.6, -70],
      [61, -82],
      [62, -93]
    ],
    [
      [112, -40],
      [111.4, -50],
      [108.6, -60],
      [108, -70],
      [107.4, -82]
    ]
  ],
  WAYW = 3;
// footpaths, laid round everything that stands here
export const LANES1 = [
    [
      [61.0, -89.8],
      [60.8, -92.8],
      [59.8, -96.4],
      [60.0, -107.2],
      [61.1, -109.0],
      [70.6, -118.8],
      [81.4, -119.3],
      [85.6, -121.3],
      [88.0, -121.5],
      [94.0, -120.0],
      [97.2, -116.3],
      [98.8, -115.3],
      [103.0, -116.0],
      [105.4, -118.6]
    ],
    [
      [105.4, -118.6],
      [103.0, -116.0],
      [98.2, -115.4],
      [96.6, -117.4],
      [94.7, -122.2],
      [95.4, -124.5],
      [101.2, -129.2],
      [103.0, -129.6],
      [105.4, -128.2]
    ],
    [
      [107.2, -80.2],
      [107.2, -105.4],
      [108.1, -109.6],
      [107.0, -114.4],
      [105.4, -118.6]
    ],
    [
      [105.4, -128.2],
      [104.4, -130.0],
      [104.3, -131.2],
      [106.0, -133.9],
      [108.4, -134.8],
      [113.8, -135.0],
      [116.8, -136.6]
    ],
    [
      [116.8, -136.6],
      [115.2, -136.8],
      [114.4, -139.0],
      [114.6, -144.4],
      [116.2, -146.4],
      [126.4, -147.4],
      [131.8, -147.0],
      [134.8, -147.9],
      [143.8, -148.8],
      [145.6, -149.8]
    ],
    [
      [145.6, -149.8],
      [143.2, -149.4],
      [141.3, -151.0],
      [140.6, -159.4],
      [138.4, -162.4]
    ],
    [
      [105.4, -118.6],
      [102.4, -115.8],
      [98.8, -115.3],
      [97.7, -115.8],
      [94.2, -122.8],
      [92.1, -125.8],
      [92.2, -127.6]
    ],
    [
      [92.2, -127.6],
      [92.0, -125.8],
      [93.7, -122.8],
      [93.5, -121.7],
      [92.7, -120.9],
      [91.0, -120.6],
      [87.4, -121.6],
      [81.4, -121.8],
      [79.6, -122.9],
      [66.4, -135.4]
    ],
    [
      [68.8, -122.2],
      [71.2, -120.2],
      [73.0, -119.8],
      [80.8, -119.9],
      [85.6, -121.6],
      [91.6, -120.6],
      [92.6, -121.2],
      [93.3, -122.8],
      [92.0, -125.8],
      [92.2, -127.6]
    ],
    [
      [105.4, -128.2],
      [104.3, -130.6],
      [105.5, -133.5],
      [107.8, -135.0],
      [113.1, -135.6],
      [114.2, -136.7],
      [114.4, -155.2]
    ],
    [
      [98.2, -144.4],
      [99.3, -141.4],
      [104.9, -134.8],
      [104.3, -130.0],
      [105.4, -128.2]
    ],
    [
      [119.8, -118.6],
      [119.1, -112.6],
      [118.4, -110.8],
      [115.6, -108.2],
      [112.6, -107.8],
      [110.2, -108.0],
      [108.7, -109.1],
      [105.4, -118.6]
    ],
    [
      [122.2, -116.2],
      [119.8, -118.6]
    ],
    [
      [112.0, -109.0],
      [110.2, -108.1],
      [108.7, -109.1],
      [105.4, -118.6]
    ],
    [
      [91.6, -98.2],
      [90.6, -93.4],
      [88.6, -91.8],
      [64.6, -91.6],
      [62.8, -91.2],
      [61.0, -89.8]
    ],
    [
      [102.4, -103.6],
      [104.8, -101.8],
      [106.4, -99.4],
      [106.6, -82.6],
      [107.2, -80.2]
    ],
    [
      [80.8, -101.2],
      [71.8, -92.6],
      [65.8, -91.9],
      [61.0, -89.8]
    ],
    [
      [74.8, -111.4],
      [72.4, -111.8],
      [69.7, -114.4],
      [69.5, -117.4],
      [71.2, -119.0],
      [81.4, -119.3],
      [85.6, -121.3],
      [88.0, -121.5],
      [94.0, -120.0],
      [97.2, -116.3],
      [98.8, -115.3],
      [103.0, -116.0],
      [105.4, -118.6]
    ]
  ],
  LW1 = 1.3;
// open ground: [from, to, how wide]
const OPEN = [
  [[74, -130], [134, -130], 21],
  [[100, -160], [114, -160], 13],
  [[78, -106], [132, -106], 14],
  [[131, -146], [146, -159], 12],
  [[78, -108], [64, -98], 10],
  [[108, -96], [108, -82], 8],
  [[146, -123], [152, -123], 10]
];
// only bother where it can matter
export const nearFirst = (x, z) => x > 36 && x < 176 && z < -34 && z > -196;
export const wayDist = (x, z) => {
  let d = 99;
  for (const P of WAYS) for (let i = 0; i < P.length - 1; i++) d = Math.min(d, seg(x, z, P[i], P[i + 1]));
  return d;
};
export const campOut = (x, z) => {
  let d = 99;
  for (const [a, b, r] of OPEN) d = melt(d, seg(x, z, a, b) - r);
  return d;
};
// how far outside the place you are, ways included (below zero: inside)
export const firstOut = (x, z) => (nearFirst(x, z) ? melt(campOut(x, z), wayDist(x, z) - WAYW, 3) : 99);
// before the camp stands, the ways end in the mist
export const firstEdge = (x, z, ready) => {
  if (!nearFirst(x, z)) return 99;
  if (ready) return firstOut(x, z) - 0.6;
  return Math.max(wayDist(x, z) - WAYW - 0.6, (x < 86 ? -74 : -66) - z);
};
export const firstBox = (x, z) => x > 40 && x < 167 && z < -60 && z > -192;
// distance to the middle of the nearest footpath, read off a fine grid so that it is cheap
const GS = 0.5,
  GX = 46,
  GZ = -178,
  NX = 236,
  NZ = 212;
let G = null;
const grid = () => {
  if (G) return G;
  G = new Float32Array(NX * NZ).fill(9);
  const way = WAYS.map(w => w.slice(2));
  for (const P of LANES1.concat(way))
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1],
        r = 5,
        i0 = Math.max(0, Math.floor((Math.min(a, c) - r - GX) / GS)),
        i1 = Math.min(NX - 1, Math.ceil((Math.max(a, c) + r - GX) / GS)),
        j0 = Math.max(0, Math.floor((Math.min(b, d) - r - GZ) / GS)),
        j1 = Math.min(NZ - 1, Math.ceil((Math.max(b, d) + r - GZ) / GS));
      for (let q = j0; q <= j1; q++)
        for (let p = i0; p <= i1; p++) {
          const e = seg(GX + p * GS, GZ + q * GS, P[i], P[i + 1]);
          if (e < G[q * NX + p]) G[q * NX + p] = e;
        }
    }
  for (const [x, z, r] of SQUARES1)
    for (let q = 0; q < NZ; q++)
      for (let p = 0; p < NX; p++) {
        const e = Math.hypot(GX + p * GS - x, GZ + q * GS - z) - (r - LW1);
        if (e < G[q * NX + p]) G[q * NX + p] = e;
      }
  return G;
};
// wide spots, where people stand about
export const SQUARES1 = [
  [105.2, -123.2, 5.2],
  [92, -127.4, 2.6],
  [112, -108.6, 2.2],
  [62.4, -92, 2.8]
];
export const lane1 = (x, z) => {
  const f = grid(),
    a = (x - GX) / GS,
    b = (z - GZ) / GS,
    i = Math.floor(a),
    j = Math.floor(b);
  if (i < 0 || j < 0 || i > NX - 2 || j > NZ - 2) return 9;
  const u = a - i,
    v = b - j,
    k = j * NX + i;
  return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v;
};
export const pondAt = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
export function firstHeight(x, z, base, ns) {
  if (!nearFirst(x, z)) return base;
  const o = firstOut(x, z);
  if (o > 9) return base;
  let h = 0.6 + (ns(x * 0.45, z * 0.45) - 0.5) * 0.16 + (ns(x * 0.1 + 4, z * 0.1) - 0.5) * 0.3;
  // a low bank round the open ground, where the trees begin
  h += sm(0.5, 7, o) * (0.5 + ns(x * 0.16, z * 0.16) * 0.7) * sm(-70, -96, z);
  const e = pondAt(x, z) + (ns(x * 0.3, z * 0.3) - 0.5) * 0.22;
  if (e < 1.25) h += (-1.15 - h) * sm(1.16, 0.62, e);
  return h + (base - h) * sm(4, 9, o) ** 1;
}
export const letter1 = (x, z) => D.rows[Math.floor((z - F1.z) / F1.s)]?.[Math.floor((x - F1.x) / F1.s)];
export function firstGround(x, z, ns) {
  const o = firstOut(x, z);
  if (o > 6) return null;
  const e = pondAt(x, z) + (ns(x * 0.3, z * 0.3) - 0.5) * 0.22;
  if (e < 1.02) return 'u';
  if (e < 1.2) return 's';
  if (campOut(x, z) > 0) {
    const d = wayDist(x, z);
    if (d < 1.1 + ns(x * 0.4, z * 0.4) * 0.9) return 't';
    const q = ns(x * 0.17 + 5, z * 0.17);
    return q > 0.6 ? 'm' : q > 0.38 ? 'n' : 'l';
  }
  const l = letter1(x, z);
  return !l || /[~t]/.test(l) ? (ns(x * 0.2, z * 0.2) > 0.45 ? 'g' : 'd') : l;
}
