// The streets of Ripio. Pale shell and crushed brick swept over the mud, a dark ditch either side, and along the edge whatever could be whitewashed: if it is pale, you can walk on it. They join every stall, every light and every story in the yard.
import * as THREE from 'three';
import D from './streets.json';
import { Build } from './models.js';
import { YARD } from './yard.js';
import { on, board, rope, tire, WOODS, TRUNK } from './kit.js';
import { scrap } from './letters.js';
import { CAB, lapOut, LHW } from './ripiomap.js';
import { NORTHJ } from './jestmap.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  TAU = Math.PI * 2;
export const HW = 1.95,
  GONE = D.gone;
const round = P => {
  for (let k = 0; k < 2; k++) {
    const Q = [P[0]];
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1];
      if (i) Q.push([a * 0.75 + c * 0.25, b * 0.75 + d * 0.25]);
      if (i < P.length - 2) Q.push([a * 0.25 + c * 0.75, b * 0.25 + d * 0.75]);
    }
    Q.push(P[P.length - 1]);
    P = Q;
  }
  return P;
};
// the last one is the back way to Jesterday, as far as Jesterday's own footpath begins
export const LANES = [...D.lanes, NORTHJ.slice(0, 4)].map(round);
// where a street opens out: the bus stop, Ginger's yard, the big store, the crane, the mango stand, the radio, the place they sleep
export const SQUARES = [
  [255.2, -77.6, 5],
  [219.4, -48.6, 3.4],
  [214.4, -118, 3],
  [244, -27.4, 3],
  [290.6, -22.6, 3.2],
  [295, -93.6, 2.8],
  [251.4, -112.6, 5.4],
  [281, -79.6, 3.4],
  [229.4, -43, 2.8],
  [217, -76, 2.8],
  [252.6, -48.4, 3]
];
const X0 = 184,
  Z0 = -138,
  ST = 0.5,
  NX = 300,
  NZ = 320;
let F = null;
const field = () => {
  if (F) return F;
  F = new Float32Array(NX * NZ).fill(9);
  const mark = (a, b, c, d, r0) => {
    const R = 5 + r0,
      i0 = Math.max(0, Math.floor((Math.min(a, c) - R - X0) / ST)),
      i1 = Math.min(NX - 1, Math.ceil((Math.max(a, c) + R - X0) / ST)),
      j0 = Math.max(0, Math.floor((Math.min(b, d) - R - Z0) / ST)),
      j1 = Math.min(NZ - 1, Math.ceil((Math.max(b, d) + R - Z0) / ST)),
      u = c - a,
      v = d - b,
      L = u * u + v * v || 1;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const x = X0 + i * ST - a,
          z = Z0 + j * ST - b,
          t = cl((x * u + z * v) / L),
          q = Math.hypot(x - u * t, z - v * t) - r0,
          k = j * NX + i;
        if (q < F[k]) F[k] = q;
      }
  };
  for (const P of LANES) for (let i = 0; i < P.length - 1; i++) mark(...P[i], ...P[i + 1], 0);
  for (const [x, z, r] of SQUARES) mark(x, z, x, z, r - HW);
  return F;
};
// how far from the middle of the nearest street (9: nowhere near)
export const street = (x, z) => {
  const f = field(),
    a = (x - X0) / ST,
    b = (z - Z0) / ST,
    i = Math.floor(a),
    j = Math.floor(b);
  if (i < 0 || j < 0 || i > NX - 2 || j > NZ - 2) return 9;
  const u = a - i,
    v = b - j,
    k = j * NX + i;
  return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v;
};
const STAY =
  /^(warehouse|container|stacked|office|garage|chimney|junk-store|workshop|crane|water|walk|radio|crusher|camo|food|mask|silo|conveyor|totem|flag|canopy|excav)/;
export const inTheWay = (k, x, z) =>
  !STAY.test(k) && GONE.some(g => Math.abs(g[0] - x) < 0.35 && Math.abs(g[1] - z) < 0.35);

// ---- what the edges are made of. Nothing here stops your feet
const WHITE = ['#f2ecdc', '#e9e0cb', '#f7f2e6', '#e2d8c2'];
YARD['curb-stone'] = b => {
  const R = b.R;
  for (let i = 0; i < 2; i++) {
    b.mt = 3;
    b.blob(
      0.17,
      WHITE[Math.floor(R() * 4)],
      (i - 0.5) * 0.44,
      0.035,
      (R() - 0.5) * 0.1,
      [1 + R() * 0.4, 0.7 + R() * 0.3, 0.8 + R() * 0.3],
      { vary: 0.1, glow: 0.05 }
    );
  }
};
YARD['curb-tire'] = b => {
  b.mt = 8;
  b.add(
    new THREE.TorusGeometry(0.24, 0.085, b.far ? 5 : 8, b.far ? 8 : 16, Math.PI),
    '#efe7d4',
    [0, -0.03, 0],
    [0.08, 0, 0],
    [1, 1, 1.1],
    0,
    0.06,
    0.1
  );
};
YARD['curb-glass'] = b => {
  const R = b.R,
    C = ['#6fb06a', '#d8973f', '#7cbccb', '#e9dfba'];
  for (let i = 0; i < 4; i++) {
    const h = 0.2 + R() * 0.08;
    b.mt = 1.1;
    b.cyl(
      0.055,
      0.062,
      h,
      C[i],
      (i - 1.5) * 0.2,
      h / 2,
      (R() - 0.5) * 0.08,
      [(R() - 0.5) * 0.2, 0, (R() - 0.5) * 0.2],
      { seg: b.far ? 6 : 11, glow: 0.4, vary: 0.06 }
    );
  }
};
YARD['curb-tin'] = b => {
  const R = b.R;
  b.mt = 4;
  b.cyl(0.12, 0.11, 0.24, '#c9c0ae', 0, 0.11, 0, [0.04, 0, 0.03], { seg: 14 });
  b.mt = 7;
  b.cyl(0.125, 0.117, 0.13, '#d8402f', 0, 0.12, 0, [0.04, 0, 0.03], { seg: 14, glow: 0.06 });
  b.mt = 9;
  b.cyl(0.1, 0.1, 0.02, '#4a3a2c', 0, 0.225, 0, [0, 0, 0], { seg: 10 });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7,
      x = Math.cos(a) * 0.06,
      z = Math.sin(a) * 0.06,
      h = 0.36 + R() * 0.1;
    b.mt = 6;
    b.beam([x, 0.22, z], [x * 1.7, h, z * 1.7], 0.009, '#5f7f45', { seg: 4, sway: 0.1 });
    b.mt = 5;
    b.blob(0.05, i % 2 ? '#f2a63a' : '#f7d05a', x * 1.7, h, z * 1.7, [1, 0.7, 1], { sway: 0.1, glow: 0.1 });
  }
};
const CURB = [
  'curb-stone',
  'curb-stone',
  'curb-stone',
  'curb-tire',
  'curb-stone',
  'curb-glass',
  'curb-stone',
  'curb-tin'
];

// ---- fingerposts: [where, [word, towards]]
// the bulbs themselves, and one light for every wire, for whoever does the lighting
export const BULBS = [],
  WIRES = [];
// what colour the bulbs are tonight, and how hard they swing to the music
const PAL = {
  warm: [[1, 0.74, 0.38]],
  rose: [[1, 0.42, 0.55]],
  sea: [[0.35, 1, 0.66]],
  party: [
    [1, 0.45, 0.4],
    [1, 0.8, 0.3],
    [0.4, 1, 0.6],
    [0.45, 0.75, 1],
    [0.95, 0.5, 1]
  ]
};
export const TINT = {
  set: 'warm',
  beat: 0,
  n: 0,
  of(i) {
    const P = PAL[this.set] || PAL.warm;
    return P[(i + (P.length > 1 ? this.n : 0)) % P.length];
  }
};
export const POSTS = [
  [
    [216, -51.9],
    [
      ['GINGER', 218.3, -55],
      ['STORES', 222, -70],
      ['BED', 224, -90]
    ]
  ],
  [
    [222.6, -72.4],
    [
      ['BED', 232, -92],
      ['BUS', 250, -76],
      ['CAPS', 212, -104]
    ]
  ],
  [
    [259.4, -81.4],
    [
      ['RADIO', 292, -92],
      ['PIT', 310, -100],
      ['MANGO', 268, -62]
    ]
  ],
  [
    [262.4, -56.6],
    [
      ['MANGO', 278, -40],
      ['GINGER', 236, -45],
      ['BUS', 264, -70]
    ]
  ],
  [
    [248.4, -41.4],
    [
      ['CRANE', 245, -28],
      ['BUS', 258, -56],
      ['GINGER', 230, -43],
      ['JESTERDAY', 244, -14]
    ]
  ],
  // behind the south fence, where the back way to Jesterday leaves the track
  [
    [252.4, 0.4],
    [
      ['JESTERDAY', 262, 8],
      ['RIPIO', 241, -18]
    ]
  ],
  [
    [255.6, 48.2],
    [
      ['RIPIO', 263, 34],
      ['WHEEL', 246, 30]
    ]
  ],
  [
    [284.6, -75.6],
    [
      ['RADIO', 288, -90],
      ['BUS', 266, -79],
      ['TIRES', 284, -62]
    ]
  ],
  [
    [236.2, -96.2],
    [
      ['BED', 246, -110],
      ['BUS', 236, -80],
      ['TUBA', 228, -108]
    ]
  ]
];
const COLS = ['#e0543c', '#2f8f88', '#f0b83a', '#7a5cc4'];
const post = (b, list, x, z) => {
  b.mt = 2;
  b.cyl(0.06, 0.085, 2.5, TRUNK, 0, 1.2, 0, [0.02, 0, -0.03], { seg: 9 });
  tire(b, 0, 0.07, 0, 0.3);
  list.forEach(([w, tx, tz], i) => {
    const a = Math.atan2(tx - x, tz - z) - Math.PI / 2,
      h = w.length > 7 ? 0.22 : 0.3,
      L = w.length * h * 0.97 + 0.5,
      y = 2.16 - i * 0.46,
      flip = false;
    on(b, [0, y, 0], [0, a, (b.R() - 0.5) * 0.07], () => {
      b.mt = 2;
      const c = WOODS[i % 4];
      b.box(L, 0.36, 0.05, c, L / 2 - 0.12, 0, 0.07, [0, 0, 0], { vary: 0.08, glow: 0.05 });
      b.mt = 7;
      b.box(0.26, 0.26, 0.052, COLS[i % 4], L - 0.13, 0, 0.07, [0, 0, Math.PI / 4], { glow: 0.12 });
      scrap(b, w, 0.04, -h / 2, h, { z: 0.115, seed: i + w.length, cols: ['#fff3d6', '#ffe2a0', '#f8ecd0'] });
      on(b, [L - 0.1, 0, 0.04], [0, Math.PI, 0], () =>
        scrap(b, w, 0.06, -h / 2, h, { z: 0.005, seed: i + w.length, cols: ['#fff3d6', '#ffe2a0', '#f8ecd0'] })
      );
    });
  });
};

export async function streets({ W, group, step, things, small, cast }) {
  const ns = W.ns,
    s = small ? 0.9 : 0.5,
    wob = (x, z) => (ns(x * 0.55 + 3, z * 0.55) - 0.5) * 0.7 + (ns(x * 1.7, z * 1.7 + 8) - 0.5) * 0.28;
  const inside = (x, z, o) => Math.min(HW + o + wob(x, z) - street(x, z), lapOut(x, z) - LHW - 0.5);
  const nx = Math.ceil(146 / s),
    nz = Math.ceil(148.6 / s),
    x0 = 187,
    z0 = -135,
    edge = [];
  // one sheet, cut along the edge, so crossings and corners need no seam
  const sheet = async (o, lift, colour, keep) => {
    const V = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) V[j * (nx + 1) + i] = inside(x0 + i * s, z0 + j * s, o);
    const P = [],
      C = [],
      t = new THREE.Color(),
      pt = p => {
        P.push(p[0], W.heightAt(p[0], p[1]) + lift, p[1]);
        colour(t, p[0], p[1]);
        C.push(t.r, t.g, t.b);
      };
    for (let j = 0; j < nz; j++) {
      if (j % 14 === 13) await step(0.7);
      for (let i = 0; i < nx; i++) {
        const q = [
            [i, j],
            [i, j + 1],
            [i + 1, j + 1],
            [i + 1, j]
          ],
          v = q.map(([a, b]) => V[b * (nx + 1) + a]);
        if (v.every(k => k <= 0)) continue;
        const R = [],
          cut = [];
        for (let k = 0; k < 4; k++) {
          const a = q[k],
            b = q[(k + 1) % 4],
            u = v[k],
            w = v[(k + 1) % 4];
          if (u > 0) R.push([x0 + a[0] * s, z0 + a[1] * s]);
          if (u > 0 !== w > 0) {
            const f = u / (u - w),
              p = [x0 + (a[0] + (b[0] - a[0]) * f) * s, z0 + (a[1] + (b[1] - a[1]) * f) * s];
            R.push(p);
            cut.push(p);
          }
        }
        if (keep && cut.length === 2) edge.push(cut);
        for (let k = 1; k < R.length - 1; k++) {
          pt(R[0]);
          pt(R[k]);
          pt(R[k + 1]);
        }
      }
    }
    const g = new THREE.BufferGeometry(),
      n = P.length / 3,
      N = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) N[i * 3 + 1] = 1;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
    g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.computeBoundingSphere();
    g.userData.land = true;
    const m = new THREE.Mesh(g, W.grd);
    m.matrixAutoUpdate = false;
    group.add(m);
    return n / 3;
  };
  const A = new THREE.Color('#d8c8a0'),
    B = new THREE.Color('#b9a077'),
    E = new THREE.Color('#9c8159'),
    K = new THREE.Color('#3c3026');
  const up = small ? 0.03 : 0;
  let tris = await sheet(0.42, 0.03 + up, (t, x, z) => t.copy(K));
  tris += await sheet(
    0,
    0.05 + up,
    (t, x, z) => {
      const d = street(x, z) / HW,
        n = ns(x * 0.8, z * 0.8);
      t.copy(A)
        .lerp(B, cl(n * 1.5 - 0.35))
        .lerp(E, cl((d - 0.7) * 2.2) * 0.7);
      if (ns(x * 0.3 + 40, z * 0.3) > 0.68) t.multiplyScalar(0.9);
    },
    true
  );
  // the edge: one thing every stride or so
  const H = new Map(),
    by = {},
    key = (x, z) => Math.floor(x) + ',' + Math.floor(z);
  let i = 0;
  for (const [a, b] of edge) {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    if (lapOut(x, z) < LHW + 0.9) continue;
    let near = false;
    for (let p = -1; p < 2 && !near; p++)
      for (let q = -1; q < 2 && !near; q++)
        for (const o of H.get(key(x + p, z + q)) || []) if (Math.hypot(o[0] - x, o[1] - z) < 0.98) near = true;
    if (near) continue;
    const h = W.below(x, 12, z).h ?? W.below(x, 12, z).y,
      y = W.heightAt(x, z);
    if (h > y + 0.25) continue;
    const k = key(x, z);
    H.has(k) ? H.get(k).push([x, z]) : H.set(k, [[x, z]]);
    const r = Math.abs(Math.sin(x * 127.1 + z * 311.7) * 43758.5) % 1;
    (by[CURB[(i + Math.floor(r * 3)) % 8]] ||= []).push({
      x,
      z,
      y: y + 0.01,
      a: -Math.atan2(b[1] - a[1], b[0] - a[0]) + (r - 0.5) * 0.3,
      s: 0.85 + r * 0.4
    });
    i++;
  }
  await step(0.7);
  for (const k in by) things(k, by[k], { to: small ? 34 : 60 });
  await step(0.7);
  // bulbs on a wire, post to post, so that a street can be seen from the next one
  let b;
  // what is made so far goes into the yard, and a picture gets through before the next piece
  const fresh = n => {
      b = new Build(77 + n);
      Build.lite = small;
    },
    lay = async n => {
      const g = b.finish().geo;
      Build.lite = false;
      g.computeBoundingSphere();
      for (const to of [group, null]) {
        const m = new THREE.Mesh(g, W.lit);
        m.matrixAutoUpdate = false;
        to ? to.add(m) : cast.push(m);
      }
      line += g.attributes.position.count / 3;
      await step(0.7);
      fresh(n);
    };
  let line = 0,
    lot = 0;
  fresh(0);
  let posts = 0,
    bulbs = 0;
  const T = [],
    free = (x, z, r) => {
      if (Math.hypot(x - CAB.x, z - CAB.z) < 15.5) return false; // the crane swings cars about here: no wires
      for (let a = 0; a < 6; a++) {
        const p = x + Math.cos((a * TAU) / 6) * r,
          q = z + Math.sin((a * TAU) / 6) * r;
        if (W.below(p, 12, q).y > W.heightAt(p, q) + 0.3) return false;
      }
      return lapOut(x, z) > LHW + 1;
    };
  for (const P of LANES) {
    let run = 3,
      last = null,
      side = 1;
    for (let n = 0; n < P.length - 1; n++) {
      const [ax, az] = P[n],
        [bx, bz] = P[n + 1],
        L = Math.hypot(bx - ax, bz - az);
      for (let d = 0; d < L; d += 0.5) {
        run += 0.5;
        if (run < 7) continue;
        const t = d / L,
          x = ax + (bx - ax) * t,
          z = az + (bz - az) * t,
          ux = (bx - ax) / L,
          uz = (bz - az) / L;
        let at = null;
        for (const q of last ? [side] : [1, -1]) {
          const X = x + uz * (HW + 0.5) * q,
            Z = z - ux * (HW + 0.5) * q;
          if (street(X, Z) > HW + 0.25 && free(X, Z, 0.35) && !T.some(o => Math.hypot(o[0] - X, o[2] - Z) < 4.5)) {
            at = [X, W.heightAt(X, Z), Z];
            side = q;
            break;
          }
        }
        if (!at) {
          if (run > 11) last = null;
          continue;
        }
        run = 0;
        posts++;
        T.push(at);
        const h = 3 + b.R() * 0.35,
          lean = (b.R() - 0.5) * 0.1;
        b.mt = 4;
        b.beam(
          [at[0], at[1] - 0.1, at[2]],
          [at[0] + lean, at[1] + h, at[2] + lean],
          0.038,
          b.R() < 0.5 ? '#5d6d86' : '#7d5140',
          { seg: small ? 6 : 9 }
        );
        b.mt = 7;
        b.cyl(0.13, 0.15, 0.3, COLS[posts % 4], at[0], at[1] + 0.12, at[2], [0, 0, 0], { seg: 12, glow: 0.05 });
        const top = [at[0] + lean, at[1] + h - 0.06, at[2] + lean];
        if (last) {
          const M = Math.hypot(top[0] - last[0], top[2] - last[2]);
          let ok = M < 12;
          for (let k = 1; k < 8 && ok; k++) {
            const u = k / 8,
              X = last[0] + (top[0] - last[0]) * u,
              Z = last[2] + (top[2] - last[2]) * u;
            if (W.below(X, 12, Z).y > top[1] - 1) ok = false;
          }
          if (ok) {
            const sag = M * 0.075;
            b.mt = 8;
            rope(b, last, top, sag, 0.013, '#2c2825', small ? 6 : 10);
            const c = Math.round(M / 0.95);
            WIRES.push({
              p: new THREE.Vector3((last[0] + top[0]) / 2, (last[1] + top[1]) / 2 - sag - 0.35, (last[2] + top[2]) / 2)
            });
            for (let k = 1; k < c; k++) {
              const u = k / c,
                X = last[0] + (top[0] - last[0]) * u,
                Y = last[1] + (top[1] - last[1]) * u - sag * 4 * u * (1 - u),
                Z = last[2] + (top[2] - last[2]) * u;
              b.mt = 8;
              b.cyl(0.022, 0.026, 0.07, '#2f2a26', X, Y - 0.045, Z, [0, 0, 0], { seg: 6 });
              b.mt = 1;
              b.blob(0.052, '#ffd58a', X, Y - 0.13, Z, [1, 1.25, 1], { glow: 9, vary: 0.05 });
              BULBS.push(new THREE.Vector3(X, Y - 0.13, Z));
              bulbs++;
            }
          }
        }
        last = top;
        if (++lot % 9 === 0) await lay(lot);
      }
    }
  }
  await lay(500);
  lot = 0;
  for (const [[x, z], list] of POSTS) {
    on(b, [x, W.heightAt(x, z), z], 0, () => post(b, list, x, z));
    W.addCol([{ t: 0, x, z, r: 0.22, y0: 0, y1: 3.2 }]);
    if (++lot % 4 === 0) await lay(500 + lot);
  }
  await lay(900);
  Build.lite = false;
  return { tris, posts, bulbs, curbs: i, line };
}
