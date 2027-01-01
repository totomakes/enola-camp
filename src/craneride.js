// The old crane in the north of the yard, put back to work. Climb up, sit in the cab and turn the arm, run the hook out and in, and lower it: everything has weight, so it starts late, stops late and swings. The magnet picks up whole cars. While nobody sits in it, the crane goes its own slow round, and you can ride on the magnet.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring, Turned } from './look.js';
import { car, tyre } from './cars.js';
import { on, stormLamp } from './kit.js';
import { scrap } from './letters.js';
import { blot } from './kids.js';
import { at, board, floor as boards, lash } from './trim.js';
import { CAB, LHW, lapOut } from './ripiomap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, t) => a + (b - a) * t,
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  TAU = Math.PI * 2;
const YEL = '#d19a2e',
  IRON = '#57524c',
  PAINT = ['#c4453a', '#2f9a9a', '#e0b02c'],
  WOOD = ['#a88a68', '#94785a', '#b39775', '#85694f'],
  NAMES = ['red', 'blue', 'yellow'],
  H = 14.1, // how high the hook's rope starts
  RIG = 0.95, // from the underside of the magnet to where the rope is tied
  ROOF = 1.54, // how high a car is, at the spot where the magnet takes it
  NEAR = 3.7,
  FAR = 11.6,
  // where the three places are, seen from the mast: an angle and a distance
  PADS = [
    [2.5, 7.7],
    [1.62, 7.3],
    [0.5, 9.5]
  ],
  HATCH = [3.9, -3.05],
  SEAT = [0.95, 13.72, 1.5];

export function makeCraneRide(X, rip) {
  const { scene, W, snd, me, kids, say, small } = X,
    { x: cx, z: cz } = CAB,
    tmp = V(),
    t2 = V(),
    saved = () => ((X.G().extra ||= {}).crane ||= {});
  let gy = 0,
    root = null,
    parts = null,
    building = false,
    mode = 0, // 0 nobody in it, 1 on the way up, 2 in the cab, 3 on the way down
    way = null,
    round = null,
    told = 0,
    hum = 0,
    muteHook = false,
    mute = null,
    lidK = 0,
    sign = [0, 1, 2],
    plan = 0,
    wait = 2;
  const A = {
      a: 1.05,
      r: 6,
      y: 3,
      far: FAR,
      va: 0,
      vr: 0,
      vy: 0,
      tx: 0,
      tz: 0,
      sx: 0,
      sz: 0,
      ox: 0,
      oz: 0,
      wx: 0,
      wz: 0,
      x: 0,
      z: 0,
      hit: 0
    },
    loads = [],
    dust = [],
    seatO = { p: V(), q: new THREE.Quaternion(), st: 0 };
  const padAt = i => [cx + Math.cos(PADS[i][0]) * PADS[i][1], cz + Math.sin(PADS[i][0]) * PADS[i][1]];

  // ---- what you can stand on
  const local = (l, x, z) => {
      const dx = x - l.x,
        dz = z - l.z,
        c = Math.cos(l.yaw),
        s = Math.sin(l.yaw);
      return [dx * c - dz * s, dx * s + dz * c];
    },
    topOf = (l, x, z) => {
      const [a, b] = local(l, x, z);
      if (Math.abs(b) > 0.98 || Math.abs(a) > 2.4) return -99;
      return l.y + (a > -1.55 && a < 0.95 ? 1.5 : 0.93);
    };
  W.extra.push((x, y, z) => {
    if (!root || (x - cx) ** 2 + (z - cz) ** 2 > 260) return -99;
    let h = -99;
    for (const l of loads) {
      if (l === mute) continue;
      const t = topOf(l, x, z);
      if (t <= y && t > h) h = t;
    }
    if (!muteHook && !A.held && (x - A.x) ** 2 + (z - A.z) ** 2 < 0.85 && A.y + 0.43 <= y) h = Math.max(h, A.y + 0.43);
    if (Math.abs(x - cx - HATCH[0]) < 0.95 && Math.abs(z - cz - HATCH[1]) < 0.95) h = Math.max(h, gy + 0.44);
    return h;
  });
  // the highest thing under a spot. The crane never counts itself
  const floor = (x, z, skip) => {
    const a = mute;
    mute = skip;
    muteHook = true;
    const y = W.below(x, 30, z).y;
    mute = a;
    muteHook = false;
    return y;
  };
  const FEET = [
    [0, 0],
    [2.1, 0.75],
    [2.1, -0.75],
    [-2.1, 0.75],
    [-2.1, -0.75]
  ];
  // what a car would come to rest on: the highest point, the one under its middle, and the way it would slide off
  const under = (l, x = l.x, z = l.z) => {
    const c = Math.cos(l.yaw),
      s = Math.sin(l.yaw),
      o = { max: -99, mid: 0, dx: 0, dz: 0 };
    const hs = FEET.map(([a, b]) => floor(x + a * c + b * s, z - a * s + b * c, l));
    o.mid = hs[0];
    o.max = Math.max(...hs);
    hs.forEach((h, i) => {
      if (h < o.max - 0.3) return;
      const [a, b] = FEET[i];
      o.dx -= a * c + b * s;
      o.dz -= -a * s + b * c;
    });
    const q = Math.hypot(o.dx, o.dz) || 1;
    o.dx /= q;
    o.dz /= q;
    return o;
  };

  // ---- putting it together, one piece at a time
  const mesh = (fn, to, seed = 8800) => {
    const b = new Build(seed),
      was = Build.lite;
    Build.lite = small;
    fn(b);
    Build.lite = was;
    const geo = b.finish().geo;
    rip.spare(geo);
    const m = new THREE.Mesh(geo, W.lit);
    m.castShadow = true;
    m.frustumCulled = false;
    m.userData.always = true;
    to?.add(m);
    return m;
  };
  const lattice = (b, x0, x1, y, n, w, peak) => {
    b.mt = 4;
    const up = x => y + 0.35 + 0.75 * (1 - Math.abs(x - (x0 < 0 ? x1 : x0)) / Math.abs(x1 - x0)) * peak;
    for (let i = 0; i < n; i++) {
      const a = mix(x0, x1, i / n),
        c = mix(x0, x1, (i + 1) / n),
        m = (a + c) / 2;
      for (const z of [-w, w]) {
        b.beam([a, y, z], [c, y, z], 0.055, YEL, { seg: 7 });
        b.beam([a, y, z], [m, up(m), 0], 0.032, YEL, { seg: 5 });
        b.beam([c, y, z], [m, up(m), 0], 0.032, YEL, { seg: 5 });
      }
      b.beam([a, y, -w], [a, y, w], 0.032, YEL, { seg: 5 });
      if (i < n - 1) b.beam([m, up(m), 0], [m + (x1 - x0) / n, up(m + (x1 - x0) / n), 0], 0.05, YEL, { seg: 7 });
    }
  };
  const headLook = b => {
    // the ring it turns on
    b.mt = 4;
    b.cyl(1.12, 1.2, 0.26, IRON, 0, 13.1, 0, [0, 0, 0], { seg: 30 });
    for (let i = 0; i < 16; i++)
      b.cyl(
        0.05,
        0.05,
        0.06,
        '#a59a90',
        Math.cos((i * TAU) / 16) * 1.02,
        13.25,
        Math.sin((i * TAU) / 16) * 1.02,
        [0, 0, 0],
        { seg: 7 }
      );
    b.box(2.5, 0.16, 1.5, '#8a5a44', 0, 13.32, 0, [0, 0, 0], { vary: 0.06 });
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        b.beam([e * 0.55, 13.3, f * 0.38], [e * 0.5, H, f * 0.34], 0.07, YEL, { seg: 8 });
        b.beam([e * 0.5, H, f * 0.34], [0, 16.9, f * 0.06], 0.06, YEL, { seg: 8 });
      }
    lattice(b, 0.5, 12.5, H + 0.12, 11, 0.34, 1);
    lattice(b, -4.8, -0.5, H + 0.12, 4, 0.34, 0.5);
    for (const x of [6.4, 12.2, -4.5]) b.beam([0, 16.85, 0], [x, H + 0.5, 0], 0.022, IRON, { seg: 5 });
    b.cyl(0.14, 0.14, 0.2, IRON, 0, 16.88, 0, [Math.PI / 2, 0, 0], { seg: 14 });
    // what balances it: two engines and a bath full of bolts, lashed on
    b.mt = 4;
    for (const [x, c] of [
      [-4.35, '#6a564e'],
      [-3.55, '#7a675d']
    ]) {
      b.box(0.62, 0.7, 0.95, c, x, H - 0.34, 0, [0, 0.06, 0], { bevel: 0.05, vary: 0.07 });
      for (let i = 0; i < 4; i++)
        b.cyl(0.075, 0.075, 0.2, '#a59a90', x - 0.2, H - 0.62, -0.33 + i * 0.22, [0, 0, 0.6], { seg: 10 });
      b.cyl(0.2, 0.2, 0.08, '#37343a', x + 0.1, H - 0.4, 0.52, [Math.PI / 2, 0, 0], { seg: 18 });
    }
    b.mt = 7;
    b.box(0.72, 0.5, 1.05, '#e9dfc8', -2.65, H - 0.25, 0, [0, 0, 0], { bevel: 0.12, vary: 0.03 });
    b.mt = 5;
    for (const [x, w, low] of [
      [-4.5, 0.51, 0.72],
      [-4.2, 0.51, 0.72],
      [-3.7, 0.51, 0.72],
      [-3.4, 0.51, 0.72],
      [-2.84, 0.56, 0.53],
      [-2.46, 0.56, 0.53]
    ]) {
      // a strap right round each of them and over the beams
      const P = [
        [x, H + 0.19, -0.36],
        [x, H - 0.02, -w],
        [x, H - low, -w],
        [x, H - low, w],
        [x, H - 0.02, w],
        [x, H + 0.19, 0.36]
      ];
      for (let i = 0; i < 6; i++) b.beam(P[i], P[(i + 1) % 6], 0.03, '#c9b48a', { seg: 6 });
    }
    // what makes an engine an engine: ribs, a valve cover, four stubs of exhaust
    b.mt = 4;
    for (const x of [-4.35, -3.55])
      for (const e of [-1, 1]) {
        for (let i = 0; i < 4; i++) b.box(0.5, 0.035, 0.05, '#4c4744', x, H - 0.14 - i * 0.13, e * 0.49);
        b.cyl(0.05, 0.065, 0.24, '#a59a90', x + e * 0.34, H - 0.24, e * 0.2, [0, 0, e * 1.2], { seg: 10 });
        b.cyl(0.05, 0.065, 0.24, '#a59a90', x + e * 0.34, H - 0.24, e * -0.14, [0, 0, e * 1.2], { seg: 10 });
      }
    // pennants down the arm
    for (let i = 0; i < 9; i++) {
      const x = 1.6 + i * 1.2;
      b.mt = 5;
      b.add(
        new THREE.ConeGeometry(0.13, 0.34, 3),
        [...PAINT, '#e9dfc8', '#c77f92'][i % 5],
        [x, H - 0.1, 0.36],
        [Math.PI, i, 0],
        [1, 1, 0.12],
        0,
        0.04,
        0.05
      );
    }
    // the cab: a floor of planks, walls from four different cars, a roof from a road sign
    const [sx, , sz] = SEAT,
      y = 13.42;
    on(b, [sx, y, sz], 0, () => {
      at(b, 0, 0.035, 0, 0, () => boards(b, 0.94, 0.81, WOOD, { n: 6, bear: 0, h: 0.07 }));
      b.mt = 4;
      for (const e of [-1, 1]) {
        b.beam([-0.95, -0.1, e * 0.66], [0.95, -0.1, e * 0.66], 0.06, IRON, { seg: 8 });
        b.beam([-0.7 * e, -0.1, -0.7], [-0.7 * e, -0.12, -1.6], 0.07, IRON, { seg: 8 });
        for (const f of [-1, 1])
          b.beam([e * 0.86, 0, f * 0.74], [e * 0.8, 1.98, f * 0.7], 0.045, '#7a5534', { seg: 8 });
      }
      b.mt = 7;
      b.box(1.64, 0.62, 0.06, PAINT[1], 0, 0.36, 0.77, [0.03, 0, 0], { bevel: 0.03, vary: 0.06 });
      b.box(0.5, 0.05, 0.03, '#c9c2b4', 0.2, 0.5, 0.815);
      b.box(0.06, 0.55, 1.42, PAINT[2], 0.9, 0.3, 0, [0, 0, -0.04], { bevel: 0.03, vary: 0.06 });
      b.box(0.06, 0.95, 1.42, PAINT[0], -0.88, 0.5, 0, [0, 0, 0.03], { bevel: 0.03, vary: 0.06 });
      for (const z of [-0.45, 0.45])
        b.cyl(0.13, 0.13, 0.05, '#ffe7b0', 0.95, 0.36, z, [0, 0, Math.PI / 2], { seg: 18, glow: 0.35 });
      b.box(2.1, 0.05, 1.05, '#d9cdb4', 0, 2.1, 0.42, [0.14, 0, 0.02], { vary: 0.05 });
      b.box(2.05, 0.05, 1.05, '#7d9a5a', 0.03, 2.1, -0.42, [-0.14, 0, 0.02], { vary: 0.05 });
      // a car seat, two levers and a lucky thing on a string
      b.mt = 5;
      b.box(0.6, 0.16, 0.6, '#7a3f3a', -0.22, 0.22, 0, [0, 0, 0.05], { bevel: 0.06, vary: 0.05 });
      b.box(0.15, 0.6, 0.58, '#7a3f3a', -0.56, 0.52, 0, [0, 0, 0.14], { bevel: 0.06, vary: 0.05 });
      b.mt = 4;
      for (const e of [-1, 1]) {
        b.beam([0.5, 0.04, e * 0.3], [0.4, 0.56, e * 0.28], 0.022, '#c9c2b4', { seg: 7 });
        b.blob(0.055, PAINT[e < 0 ? 0 : 2], 0.4, 0.59, e * 0.28, [1, 1, 1], { rough: 0 });
      }
      b.beam([0.74, 1.93, 0], [0.74, 1.66, 0], 0.006, '#d6c7a5', { seg: 4 });
      b.mt = 5;
      b.blob(0.07, '#e2557f', 0.74, 1.6, 0, [1, 1.2, 0.8], { rough: 0.1 });
      stormLamp(b, -0.86, 1.5, 0.86, 0.8);
    });
  };
  const ladder = b => {
    // rungs up the side of the mast, tied on where the iron ones were missing
    b.mt = 2;
    for (const e of [-1, 1]) b.beam([e * 0.27, -0.1, 0.98], [e * 0.26, 13.1, 0.94], 0.045, '#7a5534', { seg: 8 });
    for (let i = 0; i < 37; i++)
      b.beam(
        [-0.33, 0.25 + i * 0.345, 0.98],
        [0.33, 0.27 + i * 0.345, 0.96],
        0.028,
        ['#a87849', '#8a5f38', '#9a6c41', '#c4553f'][(i * 7) % 11 === 3 ? 3 : i % 3],
        { seg: 7 }
      );
    b.mt = 5;
    for (let i = 0; i < 7; i++)
      for (const e of [-1, 1])
        b.cyl(0.062, 0.062, 0.1, '#d6c7a5', e * 0.27, 0.7 + i * 1.9, 0.97, [0, 0, 0], { seg: 9 });
    b.mt = 2;
    b.box(1.5, 0.06, 0.28, '#a88a68', 0, 2.05, 1.12, [0.1, 0, 0.02], { vary: 0.06 });
    on(b, [-0.62, 2.28, 1.1], [0.05, 0, 0.03], () => scrap(b, 'CRANE', 0, 0, 0.3, { z: 0.03, seed: 3 }));
    // three places with a painted floor, and a frame round the hatch
    PADS.forEach(([a, r], i) => {
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        y = W.heightAt(cx + x, cz + z) - gy;
      on(b, [x, y, z], -a + Math.PI / 2, () => {
        at(b, 0, 0.07, 0, 0, () => boards(b, 2.5, 1.27, WOOD, { i, loose: 0.06 }));
        b.mt = 7;
        for (const e of [-1, 1]) {
          b.box(4.7, 0.012, 0.13, '#f0e6cf', 0, 0.072, e * 1.02, [0, e * 0.006, 0], { vary: 0.05 });
          b.box(0.13, 0.012, 2.1, '#f0e6cf', e * 2.3, 0.072, 0, [0, 0.01, 0], { vary: 0.05 });
        }
        b.mt = 4;
        b.beam([2.95, -0.1, -1.25], [2.95, 1.55, -1.25], 0.05, IRON, { seg: 9 });
        tyre(b, 2.95, 0.14, -1.25, [Math.PI / 2, 0, i], 0.36);
      });
    });
    on(b, [HATCH[0], W.heightAt(cx + HATCH[0], cz + HATCH[1]) - gy, HATCH[1]], 0.06, () => {
      for (const e of [-1, 1]) {
        for (const [k, y] of [0.17, 0.35].entries()) {
          at(b, 0, y, e * 0.82, 0, () => board(b, 1.9, 0.24, 0.175, WOOD[k + 1], { split: 0.3 }));
          at(b, e * 0.83, y, 0, Math.PI / 2, () => board(b, 1.4, 0.24, 0.175, WOOD[k + 2], { split: 0.3 }));
        }
        lash(b, e * 0.6, 0.35, 0.82, 0.24, 0.3, 3);
      }
      b.mt = 1;
      b.box(1.45, 0.02, 1.45, '#17130f', 0, 0.03, 0);
      b.mt = 7;
      b.box(0.5, 0.18, 0.34, '#3f8f9a', 0.1, 0.12, 0.1, [0, 0.4, 0], { bevel: 0.03 });
      b.mt = 4;
      for (let i = 0; i < 9; i++)
        b.cyl(
          0.05,
          0.05,
          0.014,
          i % 2 ? '#e8c33c' : '#c9c2b4',
          -0.45 + (i % 5) * 0.13,
          0.05 + (i % 2) * 0.01,
          -0.35 + ((i * 3) % 4) * 0.1,
          [0.2, i, 0],
          { seg: 11 }
        );
    });
  };
  function* make() {
    gy = W.heightAt(cx, cz);
    A.y = gy + 5;
    A.ox = Math.cos(A.a) * A.r;
    A.oz = Math.sin(A.a) * A.r;
    const g = new THREE.Group(),
      head = new THREE.Group();
    g.position.set(cx, gy, cz);
    g.visible = false;
    g.add(head);
    scene.add(g);
    mesh(headLook, head, 8801);
    yield;
    mesh(ladder, g, 8802);
    yield;
    const trolley = mesh(
        b => {
          b.mt = 4;
          b.box(0.85, 0.16, 0.84, '#8a5a44', 0, -0.06, 0, [0, 0, 0], { bevel: 0.03, vary: 0.06 });
          for (const e of [-1, 1])
            for (const f of [-1, 1])
              b.cyl(0.1, 0.1, 0.07, '#37343a', e * 0.3, 0.1, f * 0.4, [Math.PI / 2, 0, 0], { seg: 14 });
          b.add(new Ring(0.17, 0.035, 8, 22), YEL, [0, -0.1, 0]);
        },
        head,
        8803
      ),
      line = mesh(
        b => {
          b.mt = 4;
          b.beam([0, 0, 0], [0, 1, 0], 0.03, '#3d3936', { seg: 7 });
        },
        g,
        8804
      ),
      disc = mesh(
        b => {
          b.mt = 4;
          b.add(
            new Turned(
              [
                [0, 0],
                [0.82, 0],
                [0.92, 0.05],
                [0.92, 0.27],
                [0.74, 0.36],
                [0.3, 0.42],
                [0, 0.43]
              ].map(p => new THREE.Vector2(...p)),
              36
            ),
            '#a83f36',
            [0, 0, 0]
          );
          b.add(new Ring(0.55, 0.05, 8, 36), '#c9c2b4', [0, -0.01, 0], [Math.PI / 2, 0, 0]);
          for (let i = 0; i < 3; i++) {
            const a = i * 2.094;
            b.beam([Math.cos(a) * 0.74, 0.32, Math.sin(a) * 0.74], [0, RIG, 0], 0.026, IRON, { seg: 6 });
            b.mt = 7;
            b.box(
              0.3,
              0.16,
              0.02,
              i % 2 ? '#e9dfc8' : YEL,
              Math.cos(a + 1) * 0.925,
              0.16,
              Math.sin(a + 1) * 0.925,
              [0, Math.PI / 2 - a - 1, 0],
              { vary: 0.05 }
            );
            b.mt = 4;
          }
          b.add(new Ring(0.09, 0.03, 7, 18), IRON, [0, RIG, 0]);
        },
        g,
        8805
      );
    yield;
    const signs = PADS.map(([a, r], i) => {
      const s = mesh(
        b => {
          for (let k = 0; k < 3; k++)
            on(b, [0, 0, 0], (k * TAU) / 3, () => {
              b.mt = 7;
              b.box(0.86, 0.62, 0.04, PAINT[k], 0, 0, 0.25, [0, 0, 0], { bevel: 0.015, vary: 0.05 });
              b.mt = 4;
              for (const e of [-1, 1])
                b.cyl(0.025, 0.025, 0.02, '#e9dfc8', e * 0.36, 0.24, 0.275, [Math.PI / 2, 0, 0], { seg: 8 });
              b.mt = 7;
              // a small car, cut out of white tin
              b.box(0.56, 0.11, 0.015, '#f4ecd8', 0, -0.06, 0.275, [0, 0, 0.02]);
              b.box(0.3, 0.12, 0.015, '#f4ecd8', -0.03, 0.05, 0.275, [0, 0, 0.02]);
              for (const e of [-1, 1])
                b.cyl(0.065, 0.065, 0.02, '#37343a', e * 0.17, -0.13, 0.278, [Math.PI / 2, 0, 0], { seg: 14 });
            });
        },
        g,
        8810
      );
      tmp.set(2.95, 0, -1.25).applyAxisAngle(t2.set(0, 1, 0), -a + Math.PI / 2);
      s.position.set(
        Math.cos(a) * r + tmp.x,
        W.heightAt(cx + Math.cos(a) * r, cz + Math.sin(a) * r) - gy + 1.8,
        Math.sin(a) * r + tmp.z
      );
      s.userData.face = Math.atan2(-s.position.x, -s.position.z);
      s.userData.k = i;
      return s;
    });
    yield;
    const lid = new THREE.Group();
    mesh(
      b => {
        for (let i = 0; i < 4; i++)
          at(b, -0.57 + i * 0.38, 0.03, 0.77, Math.PI / 2, () => board(b, 1.5, 0.36, 0.055, WOOD[(i * 3) % 4]));
        b.mt = 7;
        b.box(0.86, 0.014, 0.6, '#7d9a5a', -0.2, 0.036, 0.5, [0, 0.12, 0], { vary: 0.06 });
        b.box(0.62, 0.014, 0.5, '#c77f92', 0.34, 0.038, 1.12, [0, -0.17, 0], { vary: 0.06 });
        b.mt = 4;
        for (const x of [-0.5, 0.5]) b.box(0.1, 0.03, 0.5, IRON, x, 0.05, 0.22);
        b.add(new Ring(0.1, 0.022, 7, 18), '#c9c2b4', [0, 0.06, 1.36], [1.2, 0, 0]);
      },
      lid,
      8812
    );
    lid.position.set(HATCH[0], W.heightAt(cx + HATCH[0], cz + HATCH[1]) - gy + 0.4, HATCH[1] - 0.78);
    g.add(lid);
    yield;
    // four old cars out of one shape. Only the paint differs, so a phone keeps the rest once
    let first = null;
    const spots = [
      [...padAt(0), 1],
      [...padAt(1), 2],
      [...padAt(2), 0],
      [cx + HATCH[0], cz + HATCH[1], 3]
    ];
    for (const [i, [x, z, c]] of spots.entries()) {
      const b = new Build(8820),
        was = Build.lite,
        col = [...PAINT, '#c77f92'][c];
      Build.lite = small;
      car(b, { col, two: c === 3 ? '#e9dfc8' : col, wheels: [1, 0, 2, 1], rust: 6, glass: 0.6 });
      Build.lite = was;
      const geo = b.finish().geo;
      if (first)
        for (const n of Object.keys(first.attributes))
          if (n !== 'color' && first.attributes[n].count === geo.attributes.color.count)
            geo.setAttribute(n, first.attributes[n]);
      first ||= geo;
      const m = new THREE.Mesh(geo, W.lit);
      m.castShadow = true;
      m.frustumCulled = false;
      m.userData.always = true;
      m.rotation.order = 'YXZ';
      scene.add(m);
      const sh = blot();
      scene.add(sh);
      loads.push({
        i,
        c,
        m,
        sh,
        x,
        z,
        y: gy,
        yaw: i < 3 ? Math.PI / 2 - PADS[i][0] : 0.03,
        vx: 0,
        vy: 0,
        vz: 0,
        ax: 0,
        az: 0,
        wx: 0,
        wz: 0,
        rest: 0,
        quiet: 1
      });
      yield;
    }
    for (const l of loads) l.y = under(l).max;
    const hsh = blot();
    scene.add(hsh);
    parts = { g, head, trolley, line, disc, signs, lid, hsh };
    root = g;
  }
  let work = null;

  // ---- how it moves
  const puff = (x, y, z, n, v) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      dust.push({
        p: V(x + Math.cos(a) * 1.6, y + 0.15, z + Math.sin(a) * 1.1),
        v: V(Math.cos(a) * v, 0.5 + Math.random() * 0.7, Math.sin(a) * v),
        t: 0,
        d: 0.8 + Math.random() * 0.7
      });
    }
  };
  const ear = (x, z) => cl(1 - Math.hypot(me.p.x - x, me.p.z - z) / 45);
  const grabbable = () => {
    if (A.held) return null;
    let best = null,
      d0 = 1.5;
    for (const l of loads) {
      const d = Math.hypot(l.x - Math.cos(l.yaw) * 0.3 - A.x, l.z + Math.sin(l.yaw) * 0.3 - A.z),
        up = A.y - l.y - ROOF;
      if (d < d0 && up < 1.1 && up > -0.3) {
        best = l;
        d0 = d;
      }
    }
    return best;
  };
  const grab = () => {
    const l = grabbable();
    if (!l) return;
    A.held = l;
    l.k = 0;
    l.from = [l.x, l.y, l.z];
    l.rest = 0;
    l.twist = 0;
    for (const o of loads) o.rest = 0; // what leaned on it has to find its feet again
    snd.clunk(0.9);
    snd.tink(0.7);
    X.jolt(0.25);
  };
  const drop = () => {
    const l = A.held;
    if (!l) return;
    A.held = null;
    l.vx = cl(A.wx * 0.5, -2, 2);
    l.vz = cl(A.wz * 0.5, -2, 2);
    l.vy = Math.min(0, A.vy);
    l.wx = l.wz = 0;
    l.quiet = 0;
    snd.clunk(0.5);
  };
  // how far out it may go: on the side of the kart track less, so that even a swinging car stays off it
  const reach = a => {
    let r = FAR;
    while (r > NEAR + 2 && lapOut(cx + Math.cos(a) * (r + 3.4), cz + Math.sin(a) * (r + 3.4)) < LHW + 0.8) r -= 0.25;
    return r;
  };
  // u: turn, out, up. Each from -1 to 1
  function drive(dt, u) {
    const l = A.held;
    A.far += (Math.min(reach(A.a), reach(A.a + A.va * 0.8)) - A.far) * damp(4, dt);
    const far = A.far;
    let ta = u.a * 0.52 * mix(1.15, 0.8, (A.r - NEAR) / (FAR - NEAR)),
      tr = u.r * 2.7,
      ty = u.y * 3.1;
    // a careful hand on the winch: it lifts the load over whatever is in the way, and holds the arm until there is room
    const t = 0.62,
      a1 = A.a + ta * t,
      r1 = cl(A.r + tr * t, NEAR, far),
      px = cx + Math.cos(a1) * r1,
      pz = cz + Math.sin(a1) * r1,
      here = l ? under(l).max : floor(A.x, A.z),
      there = l ? under(l, px, pz).max : Math.max(floor(px, pz), floor((px + A.x) / 2, (pz + A.z) / 2)),
      bot = A.y - (l ? ROOF : 0);
    let lim = 1;
    if (there > here + 0.3 && bot < there + 0.45) {
      lim = cl(1 - (there + 0.45 - bot) / 0.8);
      ty = Math.max(ty, 2.6);
    }
    ta *= lim;
    tr *= lim;
    const stop = lim < 0.5 ? 7 : 1;
    A.va += (ta - A.va) * damp(1.7 * stop, dt);
    A.vr += (tr - A.vr) * damp(2.2 * stop, dt);
    A.vy += (ty - A.vy) * damp(3.2, dt);
    A.a += A.va * dt;
    A.r += A.vr * dt;
    // soft ends
    for (const [e, s] of [
      [NEAR, 1],
      [far, -1]
    ])
      if ((A.r - e) * s < 0) {
        A.r += (e - A.r) * damp(9, dt);
        A.vr *= 1 - damp(12, dt);
      }
    const high = gy + 11.6;
    if (A.y > high - 0.8 && A.vy > 0) A.vy *= 1 - damp(14 * cl((A.y - high + 0.8) / 0.8), dt);
    A.y += A.vy * dt;
    // the swing: what hangs stays behind when the arm sets off, and runs on when it stops
    const ox = Math.cos(A.a) * A.r,
      oz = Math.sin(A.a) * A.r,
      wx = (ox - A.ox) / dt,
      wz = (oz - A.oz) / dt,
      L = Math.max(1.5, gy + H - A.y),
      w2 = 11 / (L * 0.55 + 1.6),
      air = mode === 2 ? 0.95 : 0.6;
    A.ox = ox;
    A.oz = oz;
    A.sx += (-w2 * A.tx - air * A.sx - (cl((wx - A.px || 0) / dt, -9, 9) * 0.5) / L) * dt;
    A.sz += (-w2 * A.tz - air * A.sz - (cl((wz - A.pz || 0) / dt, -9, 9) * 0.5) / L) * dt;
    A.px = wx;
    A.pz = wz;
    A.tx = cl(A.tx + A.sx * dt, -0.3, 0.3);
    A.tz = cl(A.tz + A.sz * dt, -0.3, 0.3);
    const x = cx + ox + Math.sin(A.tx) * L,
      z = cz + oz + Math.sin(A.tz) * L;
    A.wx = (x - A.x) / dt;
    A.wz = (z - A.z) / dt;
    A.x = x;
    A.z = z;
    // what it hangs over holds it up
    const low = (l ? under(l, x, z).max + ROOF : floor(x, z)) + 0.02;
    if (A.y < low) {
      if (!A.hit && A.vy < -0.6) {
        snd.clunk(0.5 * ear(x, z));
        if (l) puff(x, low - ROOF, z, 7, 1.2);
      }
      A.hit = 1;
      A.y += (low - A.y) * damp(16, dt);
      A.vy = Math.max(0, A.vy);
      A.sx *= 1 - damp(5, dt);
      A.sz *= 1 - damp(5, dt);
    } else if (A.y > low + 0.15) A.hit = 0;
    if (l) {
      l.k = Math.min(1, l.k + dt / 0.4);
      const e = sm(l.k);
      l.twist += (-A.va * 0.5 - l.twist) * damp(1.3, dt);
      l.yaw -= (A.va + l.twist * 0.25) * dt;
      const qx = A.x + Math.cos(l.yaw) * 0.3,
        qz = A.z - Math.sin(l.yaw) * 0.3;
      l.x = mix(l.from[0], qx, e);
      l.z = mix(l.from[2], qz, e);
      l.y = mix(l.from[1], A.y - ROOF, e);
      // it leans with the rope. The angles are turned into the car's own
      const c = Math.cos(l.yaw),
        s = Math.sin(l.yaw);
      l.az += ((A.tx * c - A.tz * s) * 0.8 - l.az) * damp(8, dt);
      l.ax += (-(A.tx * s + A.tz * c) * 0.8 - l.ax) * damp(8, dt);
    }
    const busy = Math.abs(A.va) * 2 + Math.abs(A.vr) * 0.4 + Math.abs(A.vy) * 0.3;
    if ((hum -= dt) < 0 && busy > 0.25) {
      hum = 0.55;
      snd.servo(cl(busy * 0.5) * (mode === 2 ? 0.7 : 0.35 * ear(cx, cz)));
    }
  }
  // a car nobody holds: it falls, bounces, slides off what it cannot stand on, and comes to rest
  function loose(l, dt) {
    if (l === A.held || l.rest) return;
    const o = under(l);
    l.vy -= 19 * dt;
    l.y += l.vy * dt;
    if (l.y <= o.max) {
      l.y += (o.max - l.y) * (o.max - l.y > 0.2 ? damp(14, dt) : 1);
      const v = -l.vy;
      if (v > 1.4) {
        l.vy = v * 0.24;
        l.wx += (Math.random() - 0.5) * v * 0.16;
        l.wz += (Math.random() - 0.5) * v * 0.16;
        if (!l.quiet) {
          const k = cl(v / 9);
          snd.clunk((0.4 + 0.6 * k) * ear(l.x, l.z));
          snd.rumble(0.35 * k * ear(l.x, l.z));
          X.jolt(0.7 * k * ear(l.x, l.z));
          puff(l.x, l.y, l.z, 6 + Math.round(12 * k), 1 + 2 * k);
        }
      } else l.vy = 0;
      if (o.mid < o.max - 0.3) {
        // its middle hangs over nothing: it slips off to that side
        l.vx += o.dx * 7 * dt;
        l.vz += o.dz * 7 * dt;
      } else {
        l.vx *= 1 - damp(7, dt);
        l.vz *= 1 - damp(7, dt);
      }
    }
    const r = Math.hypot(l.x - cx, l.z - cz);
    if (r > FAR + 1 || lapOut(l.x, l.z) < LHW + 2.8) {
      l.vx += ((cx - l.x) / r) * 9 * dt;
      l.vz += ((cz - l.z) / r) * 9 * dt;
    }
    l.x += cl(l.vx, -2.5, 2.5) * dt;
    l.z += cl(l.vz, -2.5, 2.5) * dt;
    for (const [k, w] of [
      ['ax', 'wx'],
      ['az', 'wz']
    ]) {
      l[w] += (-l[k] * 90 - l[w] * 7) * dt;
      l[k] = cl(l[k] + l[w] * dt, -0.3, 0.3);
    }
    if (
      l.y - o.max < 0.01 &&
      o.mid > o.max - 0.3 &&
      Math.abs(l.vx) + Math.abs(l.vz) + Math.abs(l.wx) + Math.abs(l.wz) < 0.05 &&
      !l.vy
    ) {
      l.rest = 1;
      l.quiet = 0;
    }
  }

  // ---- by itself: slowly round, between a place where you can step on and the roof of the containers
  const STOPS = [
    { a: 1.03, r: 5.9, wait: 5 },
    { a: -2.37, r: 5, wait: 4 }
  ];
  const toward = (a, r, y) => {
    const da = wrap(a - A.a),
      far = Math.abs(da) * A.r + Math.abs(r - A.r),
      ready = A.y > y - 0.5;
    return {
      a: ready ? cl(da * 1.5, -1, 1) * 0.5 : 0,
      r: ready ? cl((r - A.r) * 0.7, -1, 1) * 0.5 : 0,
      y: far > 0.5 ? cl((y - A.y) * 0.8, -1, 1) * 0.5 : null
    };
  };
  function alone(dt) {
    if (A.held) {
      // somebody left with a car on the hook: it is put down gently first
      const u = { a: 0, r: 0, y: -0.4 };
      if (A.hit) drop();
      wait = 3;
      return u;
    }
    const s = STOPS[plan],
      u = toward(s.a, s.r, gy + 6.2);
    if (u.y !== null) return u;
    u.y = A.hit ? 0 : -0.34;
    if (A.hit && (wait -= dt) < 0) {
      plan = (plan + 1) % STOPS.length;
      wait = STOPS[plan].wait;
    }
    return u;
  }

  // ---- getting in and out
  const seatAt = out =>
      out
        .set(SEAT[0], SEAT[1], SEAT[2])
        .applyAxisAngle(t2.set(0, 1, 0), -A.a)
        .add(tmp.set(cx, gy, cz)),
    climbTo = (k, out) => {
      // along the ladder, hand over hand
      const y = mix(0, 13.3, k);
      return out.set(cx, gy + y + kids.floor, cz + 1.42);
    };
  const enter = () => {
      if (mode || !root) return;
      mode = 1;
      way = { t: 0, a: me.p.clone() };
      me.v.set(0, 0, 0);
      snd.step('wood', 0.7);
    },
    out = () => {
      if (mode !== 2) return;
      mode = 3;
      way = { t: 0, a: me.p.clone() };
      if (round) {
        round = null;
        say('The round is over. The cars stay where they are.', 4);
      }
      ui();
      snd.step('wood', 0.7);
    },
    off = () => {
      mode = 0;
      way = null;
      round = null;
      ui();
    };
  const E1 = V(),
    E2 = V();
  function ride(dt) {
    way.t += dt / 3.4;
    const up = mode === 1,
      k = up ? way.t : 1 - way.t,
      seat = seatAt(E1).add(t2.set(0, 0.62, 0));
    // foot of the ladder, the climb, and over into the seat
    const n = Math.floor(way.t * 9);
    if (n !== way.n) {
      way.n = n;
      if (way.t > 0.12 && way.t < 0.86) snd.step('wood', 0.45);
    }
    if (k < 0.14) climbTo(0, E2).lerp(up ? way.a : tmp.set(cx, gy + kids.floor, cz + 2.5), 1 - sm(k / 0.14));
    else if (k < 0.82) climbTo(sm((k - 0.14) / 0.68), E2);
    else climbTo(1, E2).lerp(up ? seat : way.a, sm((k - 0.82) / 0.18));
    me.p.copy(E2);
    me.v.set(0, 0, 0);
    kids.hop.mode = 'ground';
    kids.hop.vy = 0;
    kids.face = Math.PI;
    if (way.t < 1) return;
    way = null;
    if (up) {
      mode = 2;
      ui();
      snd.chord([0, 3, 7], 0.05, 0.06);
      if (!told) {
        told = 1;
        say(
          X.touch
            ? 'Left thumb turns the arm and runs the hook out and in. Up and Down work the rope. Bring the magnet to a roof and tap Grab it.'
            : 'A and D turn the arm, W and S run the hook out and in. Space lifts, C lowers. Bring the magnet to a roof and press E.',
          9
        );
      }
    } else {
      mode = 0;
      me.p.y = W.below(me.p.x, gy + 2, me.p.z).y + kids.floor;
      kids.hop.mode = 'ground';
    }
  }

  // ---- the round: every car to the sign of its colour
  const onPad = i => {
      const [x, z] = padAt(i);
      return loads.find(l => l !== A.held && Math.hypot(l.x - x, l.z - z) < 1.45 && l.y < gy + 0.6);
    },
    right = i => {
      const l = onPad(i);
      return !!l && l.rest && l.c === sign[i];
    };
  const start = () => {
    if (mode !== 2) return;
    if (round) {
      round = null;
      say('Stopped. Nobody saw anything.', 3);
      return ui();
    }
    // new signs: no car may be at home already
    const now = PADS.map((_, i) => onPad(i)?.c),
      all = [
        [0, 1, 2],
        [1, 2, 0],
        [2, 0, 1],
        [0, 2, 1],
        [2, 1, 0],
        [1, 0, 2]
      ],
      bad = p => p.filter((c, i) => c === now[i]).length,
      least = Math.min(...all.map(bad)),
      pick = all.filter(p => bad(p) === least);
    sign = pick[Math.floor(Math.random() * pick.length)];
    round = { t: 0, ok: [0, 0, 0] };
    snd.chord([0, 4, 7], 0.07, 0.08);
    say('Three signs, three cars. Put every car on the floor with its own colour.', 5);
    ui();
  };
  function score(dt) {
    round.t += dt;
    let n = 0;
    for (let i = 0; i < 3; i++) {
      const k = right(i) ? 1 : 0;
      if (k && !round.ok[i]) {
        snd.chord([4, 7, 9], 0.07, 0.08);
        say(`The ${NAMES[sign[i]]} one is home.`, 2.5);
      }
      round.ok[i] = k;
      n += k;
    }
    if (n < 3) return;
    const g = saved(),
      t = Math.round(round.t * 10) / 10,
      first = !g.best,
      rec = !X.bent() && (first || t < g.best);
    if (rec) g.best = t;
    g.rounds = (g.rounds || 0) + 1;
    round = null;
    snd.chord([0, 4, 7, 9, 12], 0.09, 0.1);
    X.pay(V(me.p.x, me.p.y + 1, me.p.z), first ? 60 : rec ? 25 : 12);
    say(
      first
        ? `All three, in ${t} seconds. The yard has a crane driver again.`
        : `All three, in ${t} seconds.${rec ? ' Your fastest yet!' : ` Your best is ${g.best}.`}`,
      7
    );
    X.tell('tower');
    X.store();
    ui();
  }
  const ui = () => {
    const el = document.querySelector('#cab');
    if (!el) return;
    el.hidden = mode !== 2;
    document.body.classList.toggle('incab', mode === 2);
    el.querySelector('#cabr b').textContent = round ? 'Stop the round' : 'Start a round';
    el.querySelector('#cabt').textContent = saved().best ? `Best: ${saved().best} s` : 'Three cars, three colours';
  };
  {
    const el = document.querySelector('#cab');
    if (el) {
      el.querySelector('#cabx').onclick = e => {
        e.currentTarget.blur();
        out();
      };
      el.querySelector('#cabr').onclick = e => {
        e.currentTarget.blur();
        start();
      };
    }
  }
  const free = () =>
    loads[3] &&
    Math.hypot(loads[3].x - cx - HATCH[0], loads[3].z - cz - HATCH[1]) > 2.6 &&
    !loads.some(l => Math.hypot(l.x - cx - HATCH[0], l.z - cz - HATCH[1]) < 1.9);
  const open = () => {
    const g = saved();
    if (g.hatch) return;
    g.hatch = 1;
    snd.clunk(0.7);
    snd.chord([0, 3, 7, 10, 12], 0.09, 0.1);
    X.pay(V(cx + HATCH[0], gy + 1.3, cz + HATCH[1]), 90);
    say('Ninety caps and a note: \u201cNobody will ever lift that car.\u201d Somebody did.', 7);
    X.store();
  };

  const api = {
    get on() {
      return mode > 0;
    },
    get driving() {
      return mode === 2;
    },
    get built() {
      return !!root;
    },
    get clock() {
      return round ? `Crane: ${round.t.toFixed(1)} s` : null;
    },
    A,
    loads,
    get round() {
      return round;
    },
    get sign() {
      return sign;
    },
    padAt,
    right,
    enter,
    out,
    off,
    start,
    grab,
    drop,
    grabbable,
    floor,
    action() {
      if (mode !== 2) return null;
      if (A.held) return { x: drop, say: 'Let the car go', p: me.p };
      return grabbable() ? { x: grab, say: 'Grab it', p: me.p } : null;
    },
    see(see) {
      if (!root || mode || !kids.on) return;
      const p = V(cx, gy + 1.3, cz + 1.7);
      if (Math.abs(me.p.y - p.y) < 2.5) see(p, 2.6, 0, { x: enter, say: 'Climb up and drive the crane', p });
      if (!saved().hatch && free()) {
        const q = V(cx + HATCH[0], gy + 0.9, cz + HATCH[1]);
        see(q, 2.6, 0, { x: open, say: 'Open the hatch', p: q });
      }
    },
    // steering comes in here while you sit in it: ix, iz and iy are what the keys or the thumb say
    steer(dt, ix, iz, iy, go) {
      if (mode === 2 && go) {
        seatO.st += (ix - seatO.st) * damp(6, dt);
        api.u = { a: ix, r: -iz, y: iy };
      } else api.u = null;
    },
    tick(dt, T, go, run) {
      if (!root) {
        if (!rip.ready || Math.hypot(me.p.x - cx, me.p.z - cz) > 120) return;
        if (!work) {
          if (building || !rip.turn()) return;
          building = true;
          work = make();
        }
        if (api.rush) while (!work.next().done);
        else if (rip.turn()) work.next();
        return;
      }
      const d = Math.hypot(me.p.x - cx, me.p.z - cz);
      if (d > 110 && !mode) return;
      // taken somewhere else while in the cab: then nobody is in it
      if (mode === 2 && (run || me.p.distanceTo(seatAt(E1).add(t2.set(0, 0.62, 0))) > 4)) off();
      if ((mode === 1 || mode === 3) && run) off();
      dt = Math.min(dt, 0.05);
      if (!go) return;
      // standing on the magnet: it takes you along
      const feet = me.p.y - kids.floor,
        aboard =
          !mode &&
          !A.held &&
          kids.on &&
          kids.hop.mode === 'ground' &&
          Math.abs(feet - A.y - 0.43) < 0.24 &&
          (me.p.x - A.x) ** 2 + (me.p.z - A.z) ** 2 < 0.9,
        x0 = A.x,
        y0 = A.y,
        z0 = A.z;
      const u = mode === 2 ? api.u || { a: 0, r: 0, y: 0 } : mode ? { a: 0, r: 0, y: 0 } : alone(dt);
      drive(dt, u);
      if (aboard) {
        me.p.x += A.x - x0;
        me.p.y += A.y - y0;
        me.p.z += A.z - z0;
        kids.ride(A.x - x0, A.y - y0, A.z - z0, 0, me.p, dt);
      }
      for (const l of loads) loose(l, dt);
      if (way) ride(dt);
      if (mode === 2) me.p.copy(seatAt(E1)).y += 0.62;
      if (round) score(dt);
      // nobody walks through a car
      if (!mode && kids.on)
        for (const l of loads) {
          const [a, b] = local(l, me.p.x, me.p.z);
          const over = [2.4 + 0.33 - Math.abs(a), 0.98 + 0.33 - Math.abs(b)];
          if (over[0] <= 0 || over[1] <= 0 || feet + kids.tall < l.y + 0.1) continue;
          if (feet > l.y + (Math.abs(a) > 1.2 ? 0.93 : 1.5) - 0.5) continue;
          const c = Math.cos(l.yaw),
            s = Math.sin(l.yaw),
            most = 5 * dt,
            [px, pz] =
              over[1] < over[0]
                ? [0, Math.sign(b || 1) * Math.min(over[1], most)]
                : [Math.sign(a || 1) * Math.min(over[0], most), 0];
          me.p.x += px * c + pz * s;
          me.p.z += -px * s + pz * c;
        }
      // and the magnet, coming down, moves you aside
      if (!mode && !aboard && !A.held && kids.on && A.y < feet + kids.tall && A.y + 0.43 > feet + 0.3) {
        const dx = me.p.x - A.x,
          dz = me.p.z - A.z,
          q = Math.hypot(dx, dz) || 0.01;
        if (q < 1.25) {
          const k = Math.min(1.25 - q, 4 * dt) / q;
          me.p.x += (dx || 0.01) * k;
          me.p.z += dz * k;
        }
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i];
        p.t += dt / p.d;
        p.p.addScaledVector(p.v, dt);
        p.v.multiplyScalar(1 - damp(2.2, dt));
        if (p.t >= 1) dust.splice(i, 1);
      }
    },
    // the view from behind and above the load. Your own hand can always turn it
    look(dt, idle) {
      if (idle < 0.9) return;
      if (way) {
        // on the ladder: seen from the open side
        me.yaw += wrap(0.45 - me.yaw) * damp(2.4, dt);
        me.pitch += (-0.12 - me.pitch) * damp(2.4, dt);
        return;
      }
      const want = Math.atan2(-Math.cos(A.a), -Math.sin(A.a)) + 0.68;
      me.yaw += wrap(want - me.yaw) * damp(1.7, dt);
      me.pitch += (-0.6 - me.pitch) * damp(1.7, dt);
    },
    view(c, yaw, pitch, tall) {
      if (mode !== 2) return c;
      const fl = A.held ? under(A.held).max : floor(A.x, A.z),
        bot = A.y - (A.held ? ROOF : 0);
      api.ly = api.ly === undefined ? bot : api.ly + (mix(fl, bot, 0.62) + 0.6 - api.ly) * 0.12;
      const d = (tall ? 14 : 10.5) + (bot - fl) * 0.45,
        cp = Math.cos(pitch);
      c.l.set(A.x, api.ly, A.z);
      c.p.set(A.x + Math.sin(yaw) * cp * d, api.ly - Math.sin(pitch) * d, A.z + Math.cos(yaw) * cp * d);
      c.p.y = Math.max(c.p.y, W.heightAt(c.p.x, c.p.z) + 1);
      return c;
    },
    seat() {
      if (mode !== 2) return null;
      seatAt(seatO.p);
      seatO.q.setFromAxisAngle(t2.set(0, 1, 0), Math.PI / 2 - A.a);
      return seatO;
    },
    show(dt, T, eye) {
      if (!root) return;
      const d = Math.hypot(eye.x - cx, eye.z - cz),
        vis = d < 190;
      parts.g.visible = vis;
      for (const l of loads) {
        l.m.visible = d < 130;
        l.sh.visible = d < 70;
      }
      parts.hsh.visible = d < 70;
      if (!vis) return;
      parts.head.rotation.y = -A.a;
      parts.trolley.position.set(A.r, H, 0);
      const hx = A.x - cx,
        hz = A.z - cz,
        hy = A.y - gy;
      parts.disc.position.set(hx, hy, hz);
      parts.disc.rotation.set(-A.tz * 0.9, -A.a, A.tx * 0.9);
      parts.line.position.set(hx, hy + RIG, hz);
      tmp.set(A.ox - hx, H - 0.25 - hy - RIG, A.oz - hz);
      parts.line.scale.y = tmp.length();
      parts.line.quaternion.setFromUnitVectors(t2.set(0, 1, 0), tmp.normalize());
      parts.signs.forEach((s, i) => {
        s.userData.k += wrapK(sign[i] - s.userData.k) * damp(2.6, dt);
        s.rotation.y = s.userData.face - (s.userData.k * TAU) / 3;
      });
      lidK += ((saved().hatch && free() ? 1 : 0) - lidK) * damp(3, dt);
      parts.lid.rotation.x = -1.9 * lidK;
      for (const l of loads) {
        l.m.position.set(l.x, l.y + 0.03, l.z);
        l.m.rotation.set(l.ax, l.yaw, l.az);
        const f = l.rest ? l.y : under(l).mid,
          k = cl(1 - (l.y - f) / 9);
        l.sh.position.set(l.x, f + 0.05, l.z);
        l.sh.rotation.y = l.yaw;
        l.sh.scale.set(3 - 0.5 * k, 1, 1.5 - 0.2 * k);
        shade(l.sh, 0.25 + 0.5 * k);
      }
      const f = A.held ? -50 : floor(A.x, A.z);
      parts.hsh.position.set(A.x, f + 0.05, A.z);
      parts.hsh.scale.set(1.15, 1, 1.15);
      shade(parts.hsh, 0.5 * cl(1 - (A.y - f) / 12));
    },
    draw(dot, T, eye) {
      if (!root || Math.hypot(eye.x - cx, eye.z - cz) > 80) return;
      for (const p of dust) dot(p.p, 0.8 + p.t * 1.3, 0.62, 0.5, 0.36, 0.34 * (1 - p.t) * cl(p.t * 8));
      if (mode === 2) {
        // a ring of light where the hook would come down
        const l = A.held || grabbable(),
          f = (A.held ? under(A.held).max : floor(A.x, A.z)) + 0.12,
          r = A.held ? 1.5 : 1;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU + T * 0.6;
          dot(
            tmp.set(A.x + Math.cos(a) * r, f, A.z + Math.sin(a) * r),
            0.32,
            l ? 0.5 : 1,
            l ? 1 : 0.8,
            l ? 0.6 : 0.4,
            0.8
          );
        }
        if (round)
          for (let i = 0; i < 3; i++) {
            if (round.ok[i]) continue;
            const [x, z] = padAt(i);
            tmp.set(x, 0, z);
            new THREE.Color(PAINT[sign[i]]).toArray(rgb);
            for (let k = 0; k < 12; k++) {
              const a = (k / 12) * TAU - T * 0.4;
              dot(
                tmp.set(x + Math.cos(a) * 2.5, gy + 0.3 + 0.12 * Math.sin(T * 2 + k), z + Math.sin(a) * 2.5),
                0.42,
                ...rgb,
                0.8
              );
            }
          }
      }
      tmp.set(SEAT[0] - 0.86, SEAT[1] + 1.3, SEAT[2] + 0.86).applyAxisAngle(t2.set(0, 1, 0), -A.a);
      dot(tmp.add(t2.set(cx, gy, cz)), 1.6, 1, 0.72, 0.36, 0.35);
    },
    map(x, P) {
      const [a, b] = P(CAB);
      x.strokeStyle = '#d19a2e';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(a - 9, b + 9);
      x.lineTo(a - 3, b - 9);
      x.lineTo(a + 12, b - 9);
      x.lineTo(a + 12, b - 2);
      x.stroke();
    }
  };
  const rgb = [0, 0, 0],
    wrapK = k => {
      k = ((k % 3) + 3) % 3;
      return k > 1.5 ? k - 3 : k;
    },
    shade = (m, v) => {
      if (m.material.uniforms?.k) m.material.uniforms.k.value = v;
      else m.material.opacity = v;
    };
  return api;
}
