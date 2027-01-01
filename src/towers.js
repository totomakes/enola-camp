// Buruka's yard, past the end of the kat's field. Two courses that share nothing but the jumping:
// the clock, climbed on the inside, floor by floor, left to right and back, where a gong stops time; and the flip road, a straight ropeway across the sky whose panels change places every time you jump.
import * as THREE from 'three';
import { Ring } from './look.js';
import { plate } from './kit.js';
import { makeClimb, WOOD } from './climb.js';
import { at, board, floor, lash, nail, rim, spring, tile } from './trim.js';
export const CLOCK = { x: -15, z: 133 },
  ROAD = { x: -2.5, z: 94 };
const TAU = Math.PI * 2,
  nx = g => (g.index ? g.toNonIndexed() : g),
  BRASS = '#b5832f',
  BRASS2 = '#8f651f',
  IRON = '#5d5a55',
  DARKB = '#6b4a1c',
  BEAM = '#5b3d27',
  sm = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
const deckOf = (b, x, y, z, hx, hz) => at(b, x, y, z, 0, () => floor(b, hx, hz, WOOD));
const disc = (b, R, a0 = 0, arc = TAU) => {
  const n = Math.round((arc / TAU) * 16),
    P = [];
  if (arc < TAU) P.push([0, -0.16 * R]);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * arc,
      w = arc / n;
    for (const [u, r] of [
      [0, 0.88],
      [0.22, 0.88],
      [0.3, 1.05],
      [0.62, 1.05],
      [0.7, 0.88]
    ])
      P.push([Math.cos(a + u * w) * R * r, Math.sin(a + u * w) * R * r]);
  }
  const g0 = b.m;
  b.mt = 4;
  b.m = (g0 ? g0.clone() : new THREE.Matrix4()).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  plate(b, P, -0.18, 0, BRASS, { bevel: 0.02, vary: 0.05 });
  b.m = g0;
};

// ---------------------------------------------------------------- the clock, from the inside
const W0 = 9.4,
  DP = 2.9,
  H0 = 21.6; // half as wide, how deep, how high
const ferris = (cx, cy, rad, n, w, ph0) =>
  Array.from({ length: n }, (_, i) => ({
    k: 'ferris',
    x: cx,
    y: cy,
    z: 0.1,
    hx: 0.95,
    hz: 1.05,
    cx,
    cy,
    rad,
    at: T => {
      const a = T * w + ph0 + (i * TAU) / n;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 0.1, 0, 1, 1];
    }
  }));
const lift = (x, y, amp, ph, w = 1.25) => ({
  k: 'piston',
  x,
  y,
  z: 0.1,
  hx: 0.9,
  hz: 0.95,
  at: (T, s) => [x, y + Math.sin(T * w + ph) * amp, 0.1, 0, 1, 1]
});
const drawer = (x, y, ph) => ({
  k: 'drawer',
  x,
  y,
  z: 0.3,
  hx: 0.85,
  hz: 1.05,
  at: T => {
    const u = (T / 3.4 + ph) % 1,
      e = u < 0.1 ? sm(u / 0.1) : u < 0.58 ? 1 : u < 0.68 ? 1 - sm((u - 0.58) / 0.1) : 0;
    return [x, y, 0.3 - (1 - e) * 2.9 * -1, 0, e > 0.45 ? 1 : 0, 1];
  }
});
const cog = (x, y, w, ph) => ({
  k: 'cog',
  x,
  y,
  z: 0.1,
  R: 1.62,
  half: 1,
  spin: 1,
  w,
  at: T => [x, y, 0.1, T * w + ph, 1, 1]
});
const D = (x, y, cp, say, hx = 1.35) => ({ k: 'deck', x, y, z: 0.1, hx, hz: 1.35, R: 1.5, cp, say, dir: 0 });
const belt = (x, y, hx, vx) => ({ k: 'belt', x, y, z: 0.1, hx, hz: 1.1, vx, at: () => [x, y, 0.1, 0, 1, 1] });
const INSIDE = [
  D(-7.2, 0.55),
  belt(-3.1, 0.95, 2.2, -3.4),
  belt(2.2, 1.35, 2.3, -4.2),
  D(5.6, 1.7, 1, 'The wheel goes up. A flag! Fall, and you come back here.', 1),
  { ...ferris(7.1, 4.35, 2.1, 1, 0.62, -Math.PI / 2)[0] },
  D(3.6, 6.1, 1, 'Half-cogs. Jump when the solid half comes round, or strike the gong.', 1.3),
  cog(0.3, 6.45, 0.95, 0),
  cog(-3.3, 6.85, -1.05, 1.4),
  D(-6.9, 7.25, 1, 'Pistons.', 1.2),
  lift(-8.2, 8.5, 0.85, 0),
  lift(-6.1, 10.1, 0.9, 2.4),
  D(-4.1, 11.3, 1, 'Mind the weights. They cross the beam, you go along it.', 0.95),
  { k: 'beam', x: 0.4, y: 11.35, z: 0.1, hx: 3.6, hz: 0.42, at: () => [0.4, 11.35, 0.1, 0, 1, 1] },
  D(5.2, 11.5, 1, 'Halfway up the second wheel you can see the yard.', 1),
  { ...ferris(7.1, 14.15, 2.1, 1, -0.7, Math.PI / 2)[0] },
  D(4, 15.9, 1, 'The wall breathes in and out. A gong holds it still.', 1.2),
  drawer(1.5, 16.25, 1),
  drawer(-0.9, 16.6, 0.8),
  drawer(-3.3, 16.95, 0.6),
  drawer(-5.5, 17.3, 0.4),
  D(-7.6, 17.6, 1, 'The last floor. Wait for the hand, and let it carry you across.', 1.1),
  { k: 'hand', x: 0, y: 18, z: -0.2, hx: 0, at: T => [0, 18, -0.2, -T * 0.5, 1, 1], in: 1.2, out: 6.3, R: 0 },
  D(7.2, 18.5, 0, '', 1.2)
];
const swing = [-1.2, 1, 3.1].map((x, i) => ({
    x,
    z: 0.1,
    a: Math.PI / 2,
    y: 15.45,
    L: 3.35,
    amp: 0.78,
    w: 1.55,
    ph: i * 1.5,
    r: 0
  })),
  GONGS = [
    [3.3, 7.35, 1.25],
    [4.3, 17.1, 1.25]
  ];
function house(b) {
  const P = (x, y, z, w, h, d, c, o) => b.box(w, h, d, c, x, y, z, [0, 0, 0], o);
  b.mt = 3;
  P(0, -0.35, 0.2, W0 * 2 + 1, 1.3, DP * 2 + 0.8, '#8f8a7d', { vary: 0.1 });
  P(0, 0.32, 0.2, W0 * 2 + 0.5, 0.16, DP * 2 + 0.4, '#a59f90', { vary: 0.1 });
  // back wall: plaster between timbers, floor by floor
  const F = [0.4, 5.4, 10.4, 15.2, H0 - 1.6],
    zb = DP;
  for (let f = 0; f < 4; f++)
    for (let i = 0; i < 6; i++) {
      const w = (W0 * 2) / 6,
        x = -W0 + (i + 0.5) * w;
      b.mt = 3;
      P(
        x,
        (F[f] + F[f + 1]) / 2,
        zb + 0.12,
        w,
        F[f + 1] - F[f],
        0.2,
        ['#b9a680', '#ab8263', '#b3a07c', '#8f9377'][(f * 2 + i) % 4],
        { vary: 0.09 }
      );
    }
  b.mt = 2;
  for (let i = 0; i <= 6; i++) {
    const x = -W0 + (i * W0) / 3;
    b.beam([x, 0.3, zb - 0.06], [x, H0 - 1.5, zb - 0.06], 0.15, BEAM, { seg: 8 });
  }
  for (const y of F) b.beam([-W0, y, zb - 0.1], [W0, y, zb - 0.1], 0.17, BEAM, { seg: 8 });
  for (let f = 0; f < 4; f++)
    for (const i of [0, 2, 3, 5]) {
      const x = -W0 + (i * W0) / 3;
      b.beam([x, F[f], zb - 0.05], [x + W0 / 3, F[f + 1], zb - 0.05], 0.08, '#6d4a2c', { seg: 7 });
    }
  // sides are open timber, so you can look out and see in
  for (const s of [-1, 1]) {
    const x = s * W0;
    for (const z of [-DP, 0]) b.beam([x, 0.3, z], [x, H0 - 1.5, z], 0.2, BEAM, { seg: 9 });
    for (const y of F) b.beam([x, y, -DP], [x, y, zb], 0.13, BEAM, { seg: 8 });
    for (let f = 0; f < 4; f++)
      b.beam([x, F[f], f % 2 ? -DP : zb], [x, F[f + 1], f % 2 ? zb : -DP], 0.08, '#6d4a2c', { seg: 7 });
  }
  b.beam([-W0, H0 - 1.5, -DP], [W0, H0 - 1.5, -DP], 0.2, BEAM, { seg: 9 });
  b.mt = 4;
  for (const s of [-1, 1])
    for (const y of F) for (const z of [-DP, 0, zb - 0.1]) b.box(0.5, 0.24, 0.5, IRON, s * W0, y, z);
  // the roof: two slopes of teal shingles, a dormer with the great face, a bell
  b.mt = 2;
  for (const s of [-1, 1])
    for (let r = 0; r < 9; r++) {
      const t = (r + 0.5) / 9,
        z = s * (DP + 0.9) * (1 - t),
        y = H0 - 1.4 + t * 4.4;
      for (let i = 0; i < 24; i++) {
        const x = -W0 - 0.5 + ((i + 0.5 + (r % 2) * 0.4) * (W0 * 2 + 1)) / 24.4;
        b.box(
          0.8,
          0.08,
          0.72,
          ['#2f8f86', '#257a72', '#3a9c90', '#2a857c'][(i * 5 + r * 3) % 4],
          x,
          y,
          z,
          [s * 0.86, 0, 0],
          { vary: 0.07 }
        );
      }
    }
  b.beam([-W0 - 0.6, H0 + 3.05, 0], [W0 + 0.6, H0 + 3.05, 0], 0.16, BEAM, { seg: 9 });
  for (const s of [-1, 1])
    for (const z of [-1, 1])
      b.beam([s * (W0 + 0.1), H0 - 1.5, z * (DP + 0.6)], [s * (W0 + 0.1), H0 + 3, 0], 0.13, BEAM, { seg: 8 });
  for (const s of [-1, 1]) {
    b.mt = 2;
    for (let i = 0; i < 9; i++) {
      const u = ((i + 0.5) / 9) * 2 - 1,
        h = (1 - Math.abs(u)) * 4.1;
      if (h > 0.25)
        b.box(((DP + 0.5) * 2) / 9, h, 0.09, '#8a5f38', s * (W0 - 0.05), H0 - 1.4 + h / 2, u * (DP + 0.5), [
          0,
          Math.PI / 2,
          0
        ]);
    }
  }
  // what holds each floor
  b.mt = 2;
  for (const s of INSIDE) {
    const o = s.k === 'deck' ? s.hx * 0.7 : 0;
    if (s.k === 'deck')
      for (const e of [-o, o]) {
        b.beam([s.x + e, s.y - 0.2, -1.1], [s.x + e, s.y - 0.2, zb], 0.08, '#5f4029', { seg: 8 });
        b.beam([s.x + e, s.y - 0.25, -0.5], [s.x + e, s.y - 1.5, zb], 0.06, '#5f4029', { seg: 8 });
      }
    if (s.k === 'belt')
      for (const e of [-s.hx * 0.8, 0, s.hx * 0.8])
        b.beam([s.x + e, s.y - 0.32, -0.9], [s.x + e, s.y - 0.32, zb], 0.09, '#5f4029', { seg: 8 });
    if (s.k === 'beam')
      for (const e of [-3.4, 0, 3.4])
        b.beam([s.x + e, s.y - 0.22, 0.1], [s.x + e, s.y - 0.9, zb], 0.07, '#5f4029', { seg: 8 });
  }
  b.mt = 4;
  for (const s of INSIDE) {
    if (s.k === 'cog') {
      b.beam([s.x, s.y - 0.2, 0.1], [s.x, s.y - 1.1, 0.1], 0.13, DARKB, { seg: 12 });
      b.beam([s.x, s.y - 1.1, 0.1], [s.x, s.y - 1.1, zb], 0.1, DARKB, { seg: 10 });
    }
    if (s.k === 'ferris') {
      b.beam([s.cx, s.cy, 1.45], [s.cx, s.cy, zb], 0.16, DARKB, { seg: 14 });
    }
    if (s.k === 'piston') {
      b.cyl(0.34, 0.38, 2.2, IRON, s.x, s.y - 2.35, 0.1, [0, 0, 0], { seg: 22 });
      b.beam([s.x, s.y - 2.9, 0.1], [s.x, s.y - 2.9, zb], 0.1, IRON, { seg: 9 });
    }
    if (s.k === 'drawer') {
      b.box(2, 0.5, 0.08, '#3b2a1c', s.x, s.y - 0.16, zb - 0.02);
      b.box(2.15, 0.08, 0.14, BRASS2, s.x, s.y + 0.12, zb - 0.04);
    }
  }
  b.beam([-3.2, 15.45, 0.1], [4.2, 15.45, 0.1], 0.1, IRON, { seg: 10 });
  for (const x of [-3.2, 4.2]) b.beam([x, 15.45, 0.1], [x, 15.45, zb], 0.1, IRON, { seg: 10 });
  b.beam([0, 17.3, -0.2], [0, H0 + 2, -0.2], 0.15, DARKB, { seg: 14 });
  for (const g of GONGS) {
    const [x, y, z] = g;
    b.beam([x - 0.75, y - 0.98, z], [x - 0.75, y + 0.85, z], 0.05, BEAM, { seg: 8 });
    b.beam([x + 0.75, y - 0.98, z], [x + 0.75, y + 0.85, z], 0.05, BEAM, { seg: 8 });
    b.beam([x - 0.9, y + 0.85, z], [x + 0.9, y + 0.85, z], 0.06, BEAM, { seg: 8 });
  }
  // works in the wall: big slow-looking wheels behind everything, lamps on hooks
  for (const [x, y, r, a] of [
    [-5.4, 3.7, 1.5, 0.2],
    [-2.9, 4.4, 1, 0.5],
    [1.6, 9, 1.35, 0.1],
    [4, 9.3, 0.9, 0.3],
    [-1.2, 13.6, 1.2, 0],
    [-6.6, 14.6, 1.5, 0.4]
  ]) {
    const g0 = b.m;
    b.m = new THREE.Matrix4().makeTranslation(x, y, zb - 0.18).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    disc(b, r, a);
    b.m = g0;
    b.add(new Ring(r * 0.62, 0.05, 8, 40), BRASS2, [x, y, zb - 0.22]);
    b.blob(0.14, DARKB, x, y, zb - 0.24, [1, 1, 0.6], { vary: 0 });
  }
  for (const [x, y] of LAMPS) {
    b.mt = 4;
    b.beam([x, y + 0.9, zb], [x, y + 0.9, zb - 0.9], 0.03, IRON);
    b.beam([x, y + 0.9, zb - 0.9], [x, y + 0.3, zb - 0.9], 0.012, IRON);
    b.mt = 1;
    b.blob(0.17, '#ffcf7a', x, y + 0.12, zb - 0.9, [1, 1.15, 1], { glow: 1.1, vary: 0 });
    b.mt = 4;
    b.add(nx(new THREE.ConeGeometry(0.3, 0.2, 20, 1, true)), IRON, [x, y + 0.36, zb - 0.9]);
  }
}
const LAMPS = [
  [-7.2, 3.4],
  [4.6, 3.6],
  [-0.9, 8.4],
  [-7.4, 9.9],
  [6.5, 9.4],
  [1.8, 13.2],
  [-4.6, 19],
  [3.8, 19.2]
];

// ---------------------------------------------------------------- the flip road
const DIRX = -11 / 57; // it runs straight back over the field, leaning a little west
function roadSteps(y) {
  const S = [];
  let u = 29;
  const C = ['r', 'b'],
    at = (lat, uu) => [5.5 + (29 - uu) * DIRX + lat, uu]; // u is the way along, counted down
  const put = (k, du, lat, dy, o = {}) => {
    u -= du;
    y += dy;
    const [x, z] = at(lat, u);
    S.push({ k, x, y, z, dir: 0, ...(k === 'deck' ? { hx: 1.45, hz: 1.2, R: 1.5 } : { hx: 1.05, hz: 1.05 }), ...o });
  };
  const F = (p, du = 3, lat = 0, dy = 0.3, slide = 0) =>
    put('flip', du, lat, dy, {
      p,
      lat,
      at: (T, s, c) => {
        const on = s.p === c;
        s.q = (s.q ?? 0) + ((on ? 1 : 0) - (s.q ?? 0)) * 0.22;
        return [s.x + (slide ? Math.sin(T * 1.25 + s.z) * slide : 0), s.y, s.z, 0, on ? 1 : 0, s.q];
      }
    });
  const K = (say, du = 3, dy = 0.3) => put('deck', du, 0, dy, { cp: 1, say });
  put('deck', 0, 0, 0);
  F(1, 3, 0, 0.7);
  F(0, 3, 0, 0.7);
  F(1, 3, 0, 0.7);
  F(0, 3, 0, 0.7);
  K('You jump, they change places. A flag! Fall, and you come back here.');
  F(1, 2.9, -1.1, 0.35);
  F(1, 0, 1.1, 0);
  S[S.length - 1].p = 0;
  F(0, 2.9, -1.1, 0.35);
  F(1, 0, 1.1, 0);
  F(1, 2.9, 0, 0.35);
  K('Sometimes the panel you want is the wrong one. Hop on the spot first.');
  F(1, 3.1, 0, 0.2, 1.5);
  F(0, 3.1, 0, 0.2, 1.5);
  F(1, 3.1, 0, 0.2, 1.5);
  K('Now they climb. Count your jumps.', 3.1, 0.2);
  F(1, 2.1, -1.2, 0.8);
  F(0, 1.9, 1.2, 0.85);
  F(1, 1.9, -1.2, 0.85);
  F(0, 1.9, 1.2, 0.85);
  K('The last stretch. No standing about.', 2.6, 0.6);
  F(0, 2.9, 0, 0.1);
  F(1, 2.9, 0, 0.1);
  F(0, 2.9, 1.1, 0.2);
  F(1, 2.9, -1.1, 0.2);
  F(0, 2.9, 0, 0.2);
  return S;
}
const REDP = ['#d4434f', '#ffd6cf'],
  BLUEP = ['#2f7fc4', '#cfeaff'];
function roadLook(b, gyAt, RS, RT, RH) {
  const D2 = [...RS.filter(s => s.k === 'deck'), { x: RT[0], z: RT[1], y: RH }],
    top = s => s.y + 4.1;
  for (const [i, s] of D2.entries()) {
    const g = gyAt(s.x, s.z);
    for (const e of [-1, 1]) {
      b.mt = 2;
      b.beam([s.x + e * 2.5, g - 0.6, s.z], [s.x + e * 1.95, top(s), s.z], 0.17, '#6d4a2c', { seg: 11 });
      b.mt = 3;
      b.cyl(0.42, 0.55, 0.5, '#8f8a7d', s.x + e * 2.47, g + 0.1, s.z, [0, 0, 0], { seg: 16 });
      b.mt = 4;
      for (const q of [0.35, 0.7])
        b.cyl(0.2, 0.2, 0.08, IRON, s.x + e * (2.5 - 0.55 * q), g + (top(s) - g) * q, s.z, [0, 0, 0], { seg: 16 });
    }
    b.mt = 2;
    b.beam([s.x - 2.4, top(s) - 0.1, s.z], [s.x + 2.4, top(s) - 0.1, s.z], 0.13, '#5b3d27', { seg: 9 });
    b.beam([s.x - 2.3, s.y - 0.22, s.z], [s.x + 2.3, s.y - 0.22, s.z], 0.12, '#5b3d27', { seg: 9 });
    if (s.y - g > 3)
      for (const e of [-1, 1])
        b.beam([s.x + e * 2.45, g + 0.7, s.z], [s.x - e * 2.1, s.y - 0.5, s.z], 0.06, '#6d4a2c', { seg: 7 });
    deckOf(b, s.x, s.y, s.z, i === D2.length - 1 ? 1.9 : 1.45, i === D2.length - 1 ? 1.9 : 1.2);
  }
  // two ropes overhead from mast to mast, and every frame hangs from them
  const cab = (i, e, z) => {
    const a = D2[i],
      c = D2[i + 1],
      t = (z - a.z) / (c.z - a.z),
      sag = Math.sin(Math.PI * Math.max(0, Math.min(1, t))) * 0.45;
    return [a.x + (c.x - a.x) * t + e * 2, top(a) + (top(c) - top(a)) * t - sag, z];
  };
  b.mt = 5;
  for (let i = 0; i < D2.length - 1; i++)
    for (const e of [-1, 1])
      for (let k = 0; k < 12; k++) {
        const z = q => D2[i].z + ((D2[i + 1].z - D2[i].z) * q) / 12;
        b.beam(cab(i, e, z(k)), cab(i, e, z(k + 1)), 0.035, '#a78d62', { seg: 7 });
      }
  let n = -1;
  for (const s of RS) {
    if (s.k === 'deck') {
      n++;
      continue;
    }
    const col = s.p ? BLUEP : REDP,
      wide = /,/.test('') ? 0 : 0;
    b.mt = 4;
    for (const e of [-1, 1]) {
      b.box(0.07, 0.07, 2.24, col[0], s.x + e * 1.1, s.y - 0.06, s.z, [0, 0, 0], { vary: 0.03 });
      b.box(2.24, 0.07, 0.07, col[0], s.x, s.y - 0.06, s.z + e * 1.1, [0, 0, 0], { vary: 0.03 });
      for (const h of [-1, 1]) {
        const c = cab(n, e, s.z);
        b.beam([s.x + e * 1.1, s.y - 0.05, s.z + h * 1.1], [c[0], c[1], s.z], 0.013, '#8d8778');
      }
    }
  }
}
const panel = (b, s) => {
  const [c, c2] = s.p ? BLUEP : REDP;
  tile(b, 1.03, 1.03, c, c2, s.p ? 'o' : 'x');
};

export function makeTowers(X, M) {
  const own = id => {
      const g = X.G();
      if (!(g.own ||= []).includes(id)) g.own.push(id);
    },
    lit = X.W.lit,
    piece = (fn, p) => {
      const b = new M(9700);
      fn(b);
      const m = new THREE.Mesh(b.finish().geo, lit);
      m.castShadow = true;
      m.userData.always = true;
      p.add(m);
      return m;
    };
  const box = (x, z, w, d, y0, y1) => [x, z, w, d, y0, y1],
    wheels = [],
    walls = [box(0, DP + 0.15, W0, 0.2, -1, H0 - 1.4)];
  const clock = makeClimb(X, {
    id: 'clock',
    name: 'The clock',
    ...CLOCK,
    seed: 9100,
    steps: INSIDE,
    H: 18.5,
    top: [7.2, 0.1, 1.25],
    foot: [-7.2, -6],
    line: 1,
    view: 1,
    lane: 0.1,
    side: 5.4,
    reach: 12,
    drop: 2.6,
    seen: 260,
    tick: 1,
    beat: 1,
    caps: 80,
    pend: swing,
    gongs: GONGS,
    core: [-1, 1].flatMap(s =>
      [-DP, 0].flatMap(z => Array.from({ length: 10 }, (_, i) => [s * W0, z, 0.24, i * 2, i * 2 + 2]))
    ),
    look: house,
    skin: (b, s, [x, y, z]) => {
      if (s.k === 'deck') return deckOf(b, x, y, z, s.hx, s.hz);
      if (s.k === 'belt') {
        b.mt = 5;
        b.box(s.hx * 2, 0.1, s.hz * 2 - 0.16, '#3c3a3b', 0, -0.05, 0, [0, 0, 0], { vary: 0.03 });
        b.box(s.hx * 2, 0.08, s.hz * 2 - 0.16, '#343233', 0, -0.34, 0);
        b.mt = 4;
        for (const e of [-1, 1]) {
          b.cyl(0.18, 0.18, s.hz * 2 - 0.1, IRON, e * s.hx, -0.2, 0, [Math.PI / 2, 0, 0], { seg: 20 });
          b.box(s.hx * 2 + 0.3, 0.2, 0.09, '#c28a2c', 0, -0.18, e * s.hz);
          for (const q of [-1, 1])
            b.cyl(0.11, 0.11, 0.14, BRASS2, q * s.hx, -0.2, e * (s.hz + 0.01), [Math.PI / 2, 0, 0], { seg: 18 });
        }
        for (let i = 0; i < Math.round(s.hx * 2); i++)
          for (const e of [-1, 1])
            b.cyl(0.07, 0.07, 0.06, IRON, -s.hx + i + 0.5, -0.18, e * (s.hz + 0.05), [Math.PI / 2, 0, 0], { seg: 12 });
        return;
      }
      if (s.k === 'cog') {
        disc(b, s.R, (-Math.PI * 2) / 3, (Math.PI * 4) / 3);
        b.cyl(0.34, 0.38, 0.26, BRASS2, 0, -0.05, 0, [0, 0, 0], { seg: 28 });
        b.cyl(0.13, 0.13, 0.36, DARKB, 0, -0.02, 0, [0, 0, 0], { seg: 18 });
        return;
      }
      if (s.k === 'hand') {
        const g0 = b.m;
        b.m = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
        plate(
          b,
          [
            [-1.9, -0.18],
            [-0.5, -0.34],
            [1.2, -0.5],
            [5.4, -0.56],
            [6.9, 0],
            [5.4, 0.56],
            [1.2, 0.5],
            [-0.5, 0.34],
            [-1.9, 0.18]
          ],
          -0.16,
          0,
          '#8c2f22',
          { bevel: 0.02, vary: 0.05 }
        );
        b.m = g0;
        b.mt = 4;
        b.add(new Ring(0.42, 0.07, 10, 36), BRASS, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
        for (const x of [2, 3.1, 4.2, 5.3]) b.cyl(0.09, 0.09, 0.04, BRASS, x, 0.01, 0, [0, 0, 0], { seg: 16 });
        return;
      }
      if (s.k === 'beam') {
        at(b, 0, 0, 0, 0, () => board(b, s.hx * 2, s.hz * 2, 0.22, '#7d5533', { nails: 0, split: 1 }));
        // iron straps with the bolts through, and rope where somebody did not trust the iron
        for (let i = -3; i <= 3; i += 2) {
          b.mt = 4;
          b.box(0.14, 0.25, s.hz * 2 + 0.05, IRON, i * 1.1, -0.118, 0);
          for (const e of [-0.6, 0.6]) nail(b, i * 1.1, e * s.hz, 0.035, '#8d8778', 0.008);
        }
        for (const i of [-1.9, 2.1]) lash(b, i, 0, 0, s.hz * 2, 0.22, 5);
        return;
      }
      if (s.k === 'drawer') {
        // a real drawer, upside down: boards for a bottom, red paint on the front, two brass cups to pull it by
        floor(b, 0.85, 1.03, ['#a8503a', '#b55a42', '#9a4633'], { n: 4, h: 0.07, bear: 0 });
        b.mt = 2;
        for (const e of [-1, 1]) b.box(0.07, 0.3, 1.98, '#8c4230', e * 0.8, -0.215, 0.02);
        b.box(1.66, 0.3, 0.07, '#8c4230', 0, -0.215, 0.98);
        b.box(1.7, 0.34, 0.09, '#b9553d', 0, -0.2, -1.0);
        b.box(1.36, 0.2, 0.03, '#8c3a2a', 0, -0.2, -1.05);
        b.mt = 4;
        for (const e of [-0.42, 0.42]) {
          b.box(0.3, 0.09, 0.02, BRASS2, e, -0.17, -1.07);
          b.add(new Ring(0.085, 0.018, 7, 16, Math.PI), BRASS, [e, -0.19, -1.085], [0.5, 0, Math.PI]);
        }
        b.beam([0, -0.18, 1], [0, -0.18, 3.6], 0.13, IRON, { seg: 12 });
        return;
      }
      deckOf(b, 0, 0, 0, s.hx, s.hz);
      b.mt = 4;
      if (s.k === 'piston') {
        b.cyl(0.24, 0.24, 2.6, '#a8a294', 0, -1.45, 0, [0, 0, 0], { seg: 20 });
        b.cyl(0.5, 0.3, 0.16, IRON, 0, -0.27, 0, [0, 0, 0], { seg: 22 });
        for (let i = 0; i < 6; i++)
          b.cyl(0.035, 0.035, 0.05, BRASS, Math.cos(i * 1.047) * 0.4, -0.2, Math.sin(i * 1.047) * 0.4, [0, 0, 0], {
            seg: 6
          });
        for (const y of [-0.52, -1.5, -2.5]) b.cyl(0.285, 0.285, 0.1, BRASS2, 0, y, 0, [0, 0, 0], { seg: 22 });
        spring(b, 0, -1.42, -0.6, 0, 0.36, 5, '#8d8778', 0.032);
      } else {
        for (const e of [-1, 1]) {
          b.beam([e * 0.8, -0.05, 1.15], [0, 0.95, 1.35], 0.035, IRON);
        }
        b.cyl(0.12, 0.12, 0.3, BRASS2, 0, 0.95, 1.35, [Math.PI / 2, 0, 0], { seg: 16 });
      }
    },
    hint: 'Inside the clock. Feet only: five floors, left, right, and back again. Gongs stop time.',
    won: t => `The top of the clock, in ${t} seconds. Somebody left a hat here with the hand still running.`,
    prize: () => own('clock'),
    show(dt, T) {
      const n = new Date();
      hands[0].rotation.z = (((n.getHours() % 12) + n.getMinutes() / 60) / 12) * TAU;
      hands[1].rotation.z = ((n.getMinutes() + n.getSeconds() / 60) / 60) * TAU;
      bell.rotation.x = clock.cheer < 8 ? 0.6 * Math.exp(-clock.cheer * 0.8) * Math.sin(clock.cheer * 7) : 0;
      wheels.forEach(w => {
        const s = w.s;
        w.g.rotation.z = Math.atan2(s.py - s.cy, s.px - s.cx);
      });
      gongs.forEach((g, i) => {
        const k = Math.max(0, clock.still - 4) / 3;
        g.rotation.x = Math.sin(T * 24) * 0.12 * k;
      });
    },
    draw(dot, T) {
      for (const [x, y] of LAMPS)
        dot(
          { x: CLOCK.x + x, y: clock.gy + y + 0.12, z: CLOCK.z + DP - 0.9 },
          2.6,
          1,
          0.72,
          0.36,
          0.42 + 0.03 * Math.sin(T * 9 + x)
        );
      dot({ x: CLOCK.x, y: clock.gy + H0 + 1.1, z: CLOCK.z - DP - 1.6 }, 6, 1, 0.82, 0.5, 0.26);
      if (clock.still > 0) {
        const k = clock.still / 7;
        for (let i = 0; i < 26; i++)
          dot(
            {
              x: CLOCK.x + (((i * 37) % 180) / 10 - 9),
              y: clock.gy + 1 + ((i * 53) % 180) / 10,
              z: CLOCK.z + (((i * 29) % 50) / 10 - 2.5)
            },
            0.5,
            0.6,
            0.9,
            1,
            0.8 * Math.min(1, k * 3)
          );
      }
    }
  });
  X.W.addCol([
    { t: 1, x: CLOCK.x, z: CLOCK.z + DP + 0.2, w: W0 + 0.2, d: 0.25, y0: clock.gy - 1, y1: clock.gy + H0 - 1.4 }
  ]);
  for (const s of clock.S)
    if (s.k === 'ferris') {
      const g = new THREE.Group();
      g.position.set(s.cx, s.cy, 1.45);
      clock.root.add(g);
      piece(b => {
        b.mt = 4;
        b.add(new Ring(s.rad, 0.09, 10, 60), BRASS, [0, 0, 0]);
        b.add(new Ring(s.rad * 0.55, 0.06, 8, 44), BRASS2, [0, 0, 0]);
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          b.beam([0, 0, 0], [Math.cos(a) * s.rad, Math.sin(a) * s.rad, 0], 0.055, BRASS2, { seg: 9 });
        }
        for (let i = 0; i < 30; i++) {
          const a = (i / 30) * TAU;
          b.box(0.2, 0.14, 0.18, BRASS, Math.cos(a) * (s.rad + 0.12), Math.sin(a) * (s.rad + 0.12), 0, [0, 0, a]);
        }
        b.blob(0.24, DARKB, 0, 0, -0.05, [1, 1, 0.6], { vary: 0 });
      }, g);
      wheels.push({ g, s });
    }
  const gongs = GONGS.map(([x, y, z]) => {
    const g = new THREE.Group();
    g.position.set(x, y + 0.8, z);
    clock.root.add(g);
    piece(b => {
      b.mt = 4;
      b.add(nx(new THREE.CylinderGeometry(0.62, 0.56, 0.07, 48).rotateX(Math.PI / 2)), '#c8932a', [0, -0.78, 0]);
      b.add(new Ring(0.6, 0.045, 10, 48), BRASS2, [0, -0.78, 0]);
      b.blob(0.16, '#dca73a', 0, -0.78, -0.04, [1, 1, 0.4], { vary: 0, rough: 0 });
      for (const e of [-0.3, 0.3]) b.beam([e, 0, 0], [e, -0.3, 0], 0.012, IRON);
    }, g);
    return g;
  });
  // the great face looks out over the yard from a dormer
  const fg = new THREE.Group();
  fg.position.set(0, H0 + 1.1, -DP - 1.25);
  fg.rotation.y = Math.PI;
  clock.root.add(fg);
  piece(b => {
    const r = 2;
    b.mt = 2;
    b.cyl(r + 0.32, r + 0.32, 1.8, BEAM, 0, 0, -1, [Math.PI / 2, 0, 0], { seg: 44 });
    b.mt = 1;
    b.add(
      nx(new THREE.CylinderGeometry(r, r, 0.07, 72).rotateX(Math.PI / 2)),
      '#fff0cf',
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0.62,
      0
    );
    b.mt = 4;
    b.add(new Ring(r + 0.06, 0.15, 14, 80), BRASS, [0, 0, 0.04]);
    b.mt = 1;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU,
        q = i % 15 === 0,
        h = i % 5 === 0;
      b.box(
        q ? 0.15 : h ? 0.09 : 0.03,
        q ? 0.46 : h ? 0.3 : 0.12,
        0.03,
        '#2b2018',
        Math.sin(a) * r * 0.82,
        Math.cos(a) * r * 0.82,
        0.05,
        [0, 0, -a],
        { vary: 0 }
      );
    }
  }, fg);
  const hands = [0, 1].map(i => {
    const g = new THREE.Group();
    g.position.z = 0.08 + i * 0.04;
    fg.add(g);
    piece(b => {
      b.mt = 1;
      i
        ? b.box(0.09, 1.65, 0.03, '#8c2f22', 0, 0.62, 0, [0, 0, 0], { vary: 0 })
        : b.box(0.15, 1.05, 0.03, '#2b2018', 0, 0.42, 0, [0, 0, 0], { vary: 0 });
      if (i) b.cyl(0.13, 0.13, 0.06, BRASS, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 24 });
    }, g);
    g.scale.x = 1;
    return g;
  });
  hands.forEach(h => (h.rotation.order = 'XYZ'));
  const bell = new THREE.Group();
  bell.position.set(7.2, 21.2, 0.1);
  clock.root.add(bell);
  piece(b => {
    b.mt = 4;
    b.add(
      nx(
        new THREE.LatheGeometry(
          new THREE.SplineCurve(
            [
              [0.06, 0],
              [0.2, -0.04],
              [0.27, -0.25],
              [0.34, -0.5],
              [0.5, -0.68],
              [0.46, -0.7],
              [0.3, -0.52],
              [0.2, -0.2],
              [0.03, -0.07]
            ].map(p => new THREE.Vector2(...p))
          ).getPoints(30),
          40
        )
      ),
      '#c8932a',
      [0, 0, 0]
    );
    b.blob(0.09, DARKB, 0, -0.66, 0);
    b.beam([0, 1.6, 0], [0, -0.62, 0], 0.02, DARKB);
  }, bell);
  const gr = X.W.heightAt(ROAD.x, ROAD.z),
    RS = roadSteps(X.W.heightAt(ROAD.x + 5.5, ROAD.z + 29) - gr + 0.5),
    RL = RS[RS.length - 1],
    RT = [RL.x, RL.z - 3.5],
    RH = RL.y + 0.3,
    road = makeClimb(X, {
      id: 'flip',
      name: 'The flip road',
      ...ROAD,
      gy: gr,
      seed: 9500,
      steps: RS,
      H: RH,
      top: [RT[0], RT[1], 1.9],
      foot: [RS[0].x + 2.6, RS[0].z + 2.6],
      line: 1,
      flips: 1,
      reach: 43,
      far: 75,
      drop: 2,
      seen: 220,
      caps: 60,
      flag: '#8f74c9',
      look: b => roadLook(b, (x, z) => X.W.heightAt(ROAD.x + x, ROAD.z + z) - gr, RS, RT, RH),
      skin: (b, s) => (s.k === 'flip' ? panel(b, s) : 0),
      hint: 'The flip road. Red and blue change places every time you jump.',
      won: t => `Across the whole field in ${t} seconds. They left you a mask that cannot make up its mind.`,
      prize: () => own('flip')
    });
  return [clock, road];
}
