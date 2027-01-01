// The way to Ripio: a path that leaves the camp by the ice cream van, winds east through the woods, and ends at the gate of the junkyard.
import D from './ripio.json';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
export const Y = D,
  RIP = { x: 190, z: -131, s: 3.6, n: 38 },
  SIDE = RIP.s * RIP.n,
  at = (c, r) => [RIP.x + c * RIP.s, RIP.z + r * RIP.s];
// the old crane in the north that you can drive
export const CAB = { x: RIP.x + 44.93, z: RIP.z + 24.21 };
export const PATH = [
    [43, -29.6],
    [55, -30.6],
    [68, -35],
    [84, -28],
    [102, -35],
    [119, -45],
    [137, -40],
    [155, -51],
    [173, -45],
    [190, -46.8],
    [206, -46.4]
  ],
  HALFW = 3.4;
const LEN = PATH.slice(1).reduce((a, p, i) => [...a, a[i] + Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])], [0]);
// distance to the middle of the path, the nearest point on it, and how far along that is
export function trail(x, z) {
  let q = 1e18,
    px = 0,
    pz = 0,
    s = 0;
  for (let i = 0; i < PATH.length - 1; i++) {
    const a = PATH[i][0],
      b = PATH[i][1],
      u = PATH[i + 1][0] - a,
      v = PATH[i + 1][1] - b,
      t = cl(((x - a) * u + (z - b) * v) / (u * u + v * v)),
      ex = a + u * t,
      ez = b + v * t,
      d = (x - ex) * (x - ex) + (z - ez) * (z - ez);
    if (d < q) {
      q = d;
      px = ex;
      pz = ez;
      s = LEN[i] + (LEN[i + 1] - LEN[i]) * t;
    }
  }
  return [Math.sqrt(q), px, pz, s];
}
export const along = s => {
    s = cl(s, 0, LEN[LEN.length - 1]);
    let i = 0;
    while (i < PATH.length - 2 && LEN[i + 1] < s) i++;
    const t = (s - LEN[i]) / (LEN[i + 1] - LEN[i]),
      [a, b] = PATH[i],
      [c, d] = PATH[i + 1];
    return [a + (c - a) * t, b + (d - b) * t, Math.atan2(c - a, d - b)];
  },
  TRAIL = LEN[LEN.length - 1];
const E = 2.6 * RIP.s,
  box = [RIP.x + 2, RIP.x + SIDE - 3, RIP.z + 3, RIP.z + SIDE - 3];
// the pit behind the north-east corner, where the biggest heap of all sleeps
export const PIT = { x: 340, z: -114, r: 19 },
  pitOut = (x, z) => Math.hypot(x - PIT.x, z - PIT.z) - PIT.r,
  signWay = (x, z) => x > 164 && x < 192 && Math.abs(z + 46.4) < 10.5,
  pitWay = (x, z) => x > 298 && x < 327 && Math.abs(z + 114.5) < 7.6;
// how far outside the open ground a point is (below zero: inside)
const LW = 5.1;
export const yardOut = (x, z) =>
  Math.max(
    0,
    Math.min(
      pitOut(x, z),
      lapOut(x, z) - LW,
      Math.hypot(Math.max(0, box[0] - x, x - box[1]), Math.max(0, box[2] - z, z - box[3]))
    )
  );
export const wayOut = (x, z) =>
  x < 40 || z > 30
    ? 99
    : Math.min(
        trail(x, z)[0] - HALFW,
        x > RIP.x - 30
          ? yardOut(x, z) ||
              Math.min(pitOut(x, z), lapOut(x, z) - LW, -Math.min(x - box[0], box[1] - x, z - box[2], box[3] - z))
          : 99
      );
// the nearest spot you may be, or null when you are inside. Until the yard stands, the path ends in the mist
export function ripioBounds(x, z, ready) {
  if (x < 42) return [43, -29.6];
  const t = trail(x, z),
    lim = ready ? 1e9 : 138;
  if (x <= lim && t[0] <= HALFW + 0.6) return null;
  if (ready && !yardOut(x, z)) return null;
  if (!ready && x > lim) {
    const q = trail(lim, z);
    return [Math.min(q[1], lim), q[2]];
  }
  const d = t[0] || 1,
    r = HALFW + 0.6,
    a = [t[1] + ((x - t[1]) / d) * r, t[2] + ((z - t[2]) / d) * r];
  if (!ready || x < RIP.x - 20) return a;
  const b = [cl(x, box[0], box[1]), cl(z, box[2], box[3])],
    k = PIT.r / Math.max(0.01, Math.hypot(x - PIT.x, z - PIT.z)),
    c = [PIT.x + (x - PIT.x) * k, PIT.z + (z - PIT.z) * k],
    l = lapAt(x, z),
    e = (LW - 0.05) / (l[0] || 1),
    f = [l[1] + (x - l[1]) * e, l[2] + (z - l[2]) * e];
  return [a, b, c, f].sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))[0];
}
const ROAD = /[BCDFEVHMNOIJKLPQRZSTU17A6]/,
  letter = (x, z) => {
    const c = Math.floor((x - RIP.x) / RIP.s),
      r = Math.floor((z - RIP.z) / RIP.s);
    return Y.rows[r]?.[c];
  };
export function ripioHeight(x, z, base, ns) {
  if (x < 46 || z > 30) return base;
  const t = trail(x, z),
    y = sm(150, 176, x);
  let h = base;
  if (y) {
    const o = Math.min(
      Math.hypot(
        Math.max(0, RIP.x + 10 - x, x - RIP.x - SIDE + 10),
        Math.max(0, RIP.z + 10 - z, z - RIP.z - SIDE + 10)
      ),
      Math.max(0, pitOut(x, z) + 1)
    );
    const q =
      0.62 +
      (ns(x * 0.5, z * 0.5) - 0.5) * 0.13 +
      (ns(x * 0.09 + 3, z * 0.09) - 0.4) * 2.1 * sm(4, 22, o) +
      sm(8, 34, o) * 1.2;
    h += (q - h) * y;
  }
  const k = sm(HALFW + 3.4, HALFW * 0.55, t[0]) * sm(46, 54, x);
  if (k) h += (0.62 + 0.22 * Math.sin(t[3] * 0.07) ** 2 + (ns(x * 0.7, z * 0.7) - 0.5) * 0.1 - h) * k;
  return h;
}
export function ripioGround(x, z, ns) {
  if (x > RIP.x - 1) {
    const l = letter(x, z);
    if (pitWay(x, z)) return ns(x * 0.3, z * 0.3) > 0.5 ? 'u' : 'd';
    if (l) return l;
    const p = pitOut(x, z);
    if (p < 2.5) return p > -1 - ns(x * 0.4, z * 0.4) * 3 ? 'l' : ns(x * 0.3, z * 0.3) > 0.55 ? 'u' : 'd';
  }
  const d = x < 46 || z > 30 ? 99 : trail(x, z)[0];
  if (d < 1.5 + ns(x * 0.4, z * 0.4) * 1.1) return 't';
  if (x < 150) return d < HALFW + 1 ? (ns(x * 0.2, z * 0.2) > 0.5 ? 'l' : 'm') : null;
  const q = ns(x * 0.15 + 5, z * 0.15);
  return q > 0.62 ? 'm' : q > 0.4 ? 'n' : 'l';
}
export const isRoad = (x, z) => ROAD.test(letter(x, z) || '.') && /[BCDFEVHMNOIJKL]/.test(letter(x, z));

// the kart track, once round the outside of the yard: out of the start by the main gate, past the crane, along the back of the south fence, up the east side, across the front of the pit, through the trees in the north and home down the west
export const LAP = [
    [219.4, -42.6],
    [221, -36.5],
    [221.6, -30.6],
    [224.4, -25.8],
    [229.8, -23.3],
    [235.6, -22.2],
    [240.6, -19],
    [243, -13.4],
    [246.6, -7.8],
    [253, -4.8],
    [260, -4.2],
    [270, -4],
    [282, -4],
    [294, -4],
    [305, -4.2],
    [313, -5.6],
    [319, -10],
    [322.2, -16.6],
    [322.9, -25],
    [322.9, -44],
    [322.9, -66],
    [322.7, -86],
    [321.6, -94.5],
    [318, -101],
    [315, -107],
    [314.4, -113.6],
    [313, -120],
    [308.2, -126.2],
    [300, -130],
    [290, -131.6],
    [280, -131.4],
    [267, -128.8],
    [250, -126.2],
    [232, -125.2],
    [214, -125],
    [204.4, -123.6],
    [197.4, -119.4],
    [194, -112],
    [193.5, -100],
    [193.4, -85],
    [191.6, -76.4],
    [189, -68.6],
    [190.2, -61],
    [194.4, -54],
    [200.8, -48.6],
    [208, -46.6],
    [214.6, -45.6]
  ],
  LHW = 3.6;
// Asked hundreds of thousands of times, so each square of ground keeps the few pieces of track that can be nearest to anything in it
const CELL = 4,
  HALF = (CELL * Math.SQRT2) / 2 + 1e-6,
  SEG = LAP.map(([a, b], i) => {
    const [c, d] = LAP[(i + 1) % LAP.length];
    return [a, b, c - a, d - b, (c - a) ** 2 + (d - b) ** 2];
  }),
  cells = new Map(),
  nearest = (x, z, list) => {
    let q = 1e18,
      px = 0,
      pz = 0;
    for (const [a, b, u, v, l] of list) {
      const t = cl(((x - a) * u + (z - b) * v) / l),
        ex = a + u * t,
        ez = b + v * t,
        d = (x - ex) * (x - ex) + (z - ez) * (z - ez);
      if (d < q) {
        q = d;
        px = ex;
        pz = ez;
      }
    }
    return [Math.sqrt(q), px, pz];
  };
const lapAt = (x, z) => {
  if (x < 176 || x > 336 || z > 9 || z < -145) return [99, x, z];
  const i = Math.floor((x - 176) / CELL),
    j = Math.floor((z + 145) / CELL),
    k = i * 64 + j;
  let list = cells.get(k);
  if (!list) {
    const cx = 176 + (i + 0.5) * CELL,
      cz = -145 + (j + 0.5) * CELL,
      far = nearest(cx, cz, SEG)[0] + 2 * HALF;
    cells.set(k, (list = SEG.filter(q => nearest(cx, cz, [q])[0] <= far)));
  }
  return nearest(x, z, list);
};
export const lapOut = (x, z) => lapAt(x, z)[0];
