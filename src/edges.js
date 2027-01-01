// The edge of the world, as one smooth line. Every area gives its own distance (below zero: inside), and they melt into each other where they meet,
// so there are no corners to catch on between them. You slow down over the last step and slide along, and nothing ever pulls you back.
import { RING, LANE as FORTLANE } from './fortmap.js';
import { FIELD, WAY, YARD, GATE, DEN } from './relicmap.js';
import { TREE, LANE as TREELANE, track, WIDE } from './treemap.js';
import { trail, wayOut, pitOut, HALFW } from './ripiomap.js';
import { nearFirst, firstEdge } from './firstmap.js';
import { jestEdge } from './jestmap.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  EASE = 1.5;
const seg = (x, z, a, b) => {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v));
  return Math.hypot(x - a[0] - u * t, z - a[1] - v * t);
};
const melt = (a, b, k = 3) => {
  if (a > 90) return b;
  if (b > 90) return a;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const box = (x, z, lim, r = 3.5) => {
  const a = Math.abs(x) - lim + r,
    b = Math.abs(z) - lim + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
};
// o: { shut: only the camp, den: only the kat's den, tree: the treehouse meadow is open, rip: the junkyard stands, first: the First Camp stands, jest: Jesterday stands }
export function edge(x, z, o, lim = 55.8) {
  if (o.den) return Math.hypot(x - DEN.x, z - DEN.z) - DEN.r - 3;
  if (o.pit) return pitOut(x, z) + 0.9;
  let d = box(x, z, lim);
  if (o.shut) return d;
  if (x > 40 && z > (x > 238 ? -14 : -4)) d = melt(d, jestEdge(x, z, o.jest, o.rip));
  if (o.jest && x > 290 && z > 60) {
    d = melt(d, seg(x, z, FORTLANE[0], FORTLANE[1]) - FORTLANE[2] - 2);
    d = melt(d, Math.hypot(x - RING.x, z - RING.z) - RING.r - 2);
  }
  if (z > 36) {
    d = melt(d, seg(x, z, WAY[0], WAY[1]) - WAY[2] - 2);
    d = melt(d, seg(x, z, FIELD[0], FIELD[1]) - FIELD[2] - 2);
    if (z > 90) {
      d = melt(d, seg(x, z, GATE[0], GATE[1]) - GATE[2] - 2);
      d = melt(d, seg(x, z, YARD[0], YARD[1]) - YARD[2] - 2);
    }
  }
  if (o.tree && x < -38) {
    d = melt(d, seg(x, z, TREELANE[0], TREELANE[1]) - TREELANE[2] - 1.5);
    d = melt(d, Math.hypot(x - TREE.x, z - TREE.z) - TREE.r - 1.5);
    const w = track(x, z)[0];
    if (w < 90) d = melt(d, w - WIDE - 1.5);
  }
  if (x > 40 && z < 30) {
    let t = trail(x, z)[0] - HALFW - 0.6;
    if (o.rip) {
      if (x > 160) {
        const w = wayOut(x, z);
        if (w < t) t = melt(t, w, 1.5);
      }
    } else t = Math.max(t, x - 138);
    d = melt(d, t);
    if (nearFirst(x, z)) d = melt(d, firstEdge(x, z, o.first));
  }
  return d;
}
// p has just moved by v * dt. Returns true when the edge held something back
export function hold(p, v, dt, o, out = {}) {
  let d = edge(p.x, p.z, o);
  out.d = d;
  if (d < -EASE) return false;
  const e = 0.12,
    nx0 = edge(p.x + e, p.z, o) - edge(p.x - e, p.z, o),
    nz0 = edge(p.x, p.z + e, o) - edge(p.x, p.z - e, o),
    l = Math.hypot(nx0, nz0);
  if (l < 1e-5) return false;
  const nx = nx0 / l,
    nz = nz0 / l,
    vn = v.x * nx + v.z * nz;
  if (vn > 0) {
    const u = cl(-(d - vn * dt) / EASE),
      keep = u * (2 - u),
      cut = vn * (1 - keep);
    p.x -= nx * cut * dt;
    p.z -= nz * cut * dt;
    v.x -= nx * cut;
    v.z -= nz * cut;
    d = edge(p.x, p.z, o);
  }
  // over the line (a run has just closed the camp, or something threw you): walked back in, quickly but without a jump
  if (d > 0) {
    const b = Math.min(d, d < 0.25 ? d : Math.max(d * (1 - Math.exp(-5 * dt)), Math.min(d, 9 * dt)));
    p.x -= nx * b;
    p.z -= nz * b;
  }
  return d > -0.35;
}
