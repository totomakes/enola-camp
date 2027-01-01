// Jesterday's ferris wheel: rusted iron, two rims laced with spokes, eight tin gondolas that hang level, and creepers that have climbed one leg since the last show.
// Dark and still until the old generator runs; then it turns, slowly, and you can step into a gondola at the bottom and look over the whole carnival.
import { paced } from './jestkit.js';
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { ivy, moss, plate } from './kit.js';
import { at, board, chain, floor, lash, nail } from './trim.js';
const TAU = Math.PI * 2,
  RUST = '#8d4f30',
  IRON = '#5b4038',
  GOLD = '#c9962c';
export const WHEEL = { R: 9.2, axle: 11.4, n: 8, half: 1.05 };
const C = WHEEL,
  TIN = [
    ['#b8404a', '#efe0bd'],
    ['#2f7f88', '#efe0bd'],
    ['#c9962c', '#7a3f26'],
    ['#7d9a58', '#efe0bd']
  ];
// one gondola, hanging from y = 0: a round tin tub with a bench, a canopy on four bars, and its number
function* gondola(b, [c, c2], k) {
  b.mt = 7;
  const n = 26,
    wall = (r0, r1, y0, y1, col, skip) => {
      const P = [];
      for (let i = 0; i < n; i++) {
        if (skip && skip(i)) continue;
        const u = (i / n) * TAU,
          v = ((i + 1) / n) * TAU,
          p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r],
          A = p(u, r0, y0),
          B = p(v, r0, y0),
          D = p(v, r1, y1),
          E = p(u, r1, y1);
        P.push(...A, ...E, ...D, ...A, ...D, ...B, ...A, ...D, ...E, ...A, ...B, ...D);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      b.add(g, col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.05);
    },
    door = i => i > 4 && i < 9;
  wall(0.72, 0.98, -2.5, -2.28, c);
  wall(0.98, 1.06, -2.28, -1.98, c, door);
  wall(1.06, 1.05, -1.98, -1.72, c2, door);
  wall(1.05, 1.0, -1.72, -1.52, c, door);
  b.mt = 4;
  const gap = [(5 / n) * TAU, (9 / n) * TAU];
  for (const [y, r, t] of [
    [-1.5, 1.0, 0.04],
    [-1.98, 1.06, 0.022],
    [-1.72, 1.05, 0.022]
  ])
    b.add(new Ring(r, t, 7, 40, TAU - (gap[1] - gap[0])), GOLD, [0, y, 0], [Math.PI / 2, 0, -gap[1]]);
  yield;
  b.add(new Ring(0.97, 0.045, 7, 40), IRON, [0, -2.28, 0], [Math.PI / 2, 0, 0]);
  for (const g of gap)
    b.beam([Math.cos(g) * 1.02, -2.28, Math.sin(g) * 1.02], [Math.cos(g) * 1.0, -1.5, Math.sin(g) * 1.0], 0.035, GOLD, {
      seg: 8
    });
  yield;
  for (let i = 0; i < 22; i++) {
    const a = gap[1] + ((i + 0.5) / 22) * (TAU - gap[1] + gap[0]);
    b.blob(0.022, '#d8b45a', Math.cos(a) * 1.075, -1.85, Math.sin(a) * 1.075, [1, 1, 1], { vary: 0, rough: 0 });
  }
  yield;
  // floor and a bench round the back
  at(b, 0, -2.27, 0, 0.3, () => floor(b, 0.66, 0.66, ['#8a5f38', '#a87849', '#96683e'], { n: 4, bear: 0, h: 0.05 }));
  const S = [];
  for (let i = 0; i <= 18; i++) {
    const a = gap[1] + 0.5 + (i / 18) * (TAU - gap[1] + gap[0] - 1);
    S.push(a);
  }
  yield;
  const O = [
      ...S.map(a => [Math.cos(a) * 0.96, -Math.sin(a) * 0.96]),
      ...S.map(a => [Math.cos(a) * 0.56, -Math.sin(a) * 0.56]).reverse()
    ],
    g0 = b.m;
  b.mt = 2;
  b.m = (g0 ? g0.clone() : new THREE.Matrix4()).multiply(
    new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, -1.86, 0)
  );
  plate(b, O, -0.06, 0, '#9a6c41', { bevel: 0.015 });
  b.m = g0;
  // four bars to the hanger, and a scalloped tin hat
  b.mt = 4;
  for (let i = 0; i < 4; i++) {
    const a = gap[0] + (gap[1] - gap[0]) / 2 + Math.PI / 4 + (i * TAU) / 4;
    b.tube(
      [
        [Math.cos(a) * 1.0, -1.5, Math.sin(a) * 1.0],
        [Math.cos(a) * 1.02, -0.8, Math.sin(a) * 1.02],
        [Math.cos(a) * 0.7, -0.34, Math.sin(a) * 0.7],
        [0, -0.1, 0]
      ],
      0.028,
      0.028,
      GOLD,
      { per: 4 }
    );
    yield;
  }
  b.mt = 7;
  for (let i = 0; i < 12; i++) {
    const P = [],
      u0 = (i / 12) * TAU,
      q = (u, v) => {
        const a = u0 + (u * TAU) / 12,
          r = 0.06 + v * 1.2,
          lip = v > 0.99 ? 0.12 * Math.sin(Math.PI * u) : 0;
        return [Math.cos(a) * r, -0.16 - 0.44 * v ** 1.6 - lip, Math.sin(a) * r];
      };
    for (let s = 0; s < 5; s++)
      for (let t = 0; t < 6; t++) {
        const A = q(s / 5, t / 6),
          B = q((s + 1) / 5, t / 6),
          D = q((s + 1) / 5, (t + 1) / 6),
          E = q(s / 5, (t + 1) / 6);
        P.push(...A, ...D, ...E, ...A, ...B, ...D, ...A, ...E, ...D, ...A, ...D, ...B);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    b.add(g, i % 2 ? c : c2, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.04);
  }
  yield;
  b.mt = 4;
  b.cyl(0.07, 0.1, 0.14, IRON, 0, -0.1, 0, [0, 0, 0], { seg: 16 });
  for (const s of [-1, 1]) b.beam([0, -0.05, 0], [0, 0, s * 0.3], 0.03, IRON, { seg: 8 });
  // what the crowd left: a scarf on the rail, a tin cup, a cushion
  b.mt = 5;
  if (k % 2) b.blob(0.22, k > 2 ? '#a33f4c' : '#3f8f8a', -0.35, -1.78, -0.62, [1.2, 0.35, 0.9], { rough: 0.03 });
}
function* wheelSteps(X, { x, z, y, a = 0 }) {
  const { W } = X,
    mat = X.mat || W.lit,
    root = new THREE.Group(),
    wheel = new THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = a;
  wheel.position.y = C.axle;
  root.add(wheel);
  const mesh = function* (b, p) {
    const m = new THREE.Mesh((yield* b.finishing()).geo, mat);
    m.castShadow = true;
    m.userData.always = true;
    p.add(m);
    return m;
  };
  // ---- two A-frames of riveted iron, the axle, a boarding deck, the motor in its box
  {
    const b = new Build(9750),
      H = C.half + 0.55;
    for (const s of [-1, 1]) {
      b.mt = 4;
      for (const e of [-1, 1]) {
        const F = [e * 5.3, -0.6, s * (H + 1.5)],
          T = [e * 0.22, C.axle, s * H],
          mid = t => F.map((v, i) => v + (T[i] - v) * t);
        // each leg is a pair of angle irons laced together
        for (const o of [-0.16, 0.16])
          b.beam([F[0] + o, F[1], F[2]], [T[0] + o * 0.6, T[1], T[2]], 0.075, RUST, { seg: 6 });
        for (let i = 0; i < 15; i++) {
          const p = mid(i / 15),
            q = mid((i + 1) / 15),
            o = i % 2 ? 0.16 : -0.16;
          b.beam([p[0] + o, p[1], p[2]], [q[0] - o, q[1], q[2]], 0.026, IRON, { seg: 6 });
        }
        b.mt = 3;
        b.cyl(0.62, 0.78, 0.8, '#8f8a7d', F[0], -0.1, F[2], [0, 0.3, 0], { seg: 8 });
        b.mt = 4;
        for (let i = 0; i < 4; i++)
          nail(b, F[0] + (i % 2 ? 0.36 : -0.36), F[2] + (i > 1 ? 0.36 : -0.36), 0.06, '#8d8778', 0.31);
      }
      for (const t of [0.3, 0.6]) {
        const k = 5.3 + (0.22 - 5.3) * t,
          Y = -0.6 + (C.axle + 0.6) * t,
          Z = s * (H + 1.5 - 1.5 * t);
        b.beam([-k, Y, Z], [k, Y, Z], 0.07, RUST, { seg: 7 });
      }
      b.beam([-3.7, 2.97, s * (H + 1.05)], [1.9, 6.6, s * (H + 0.6)], 0.05, IRON, { seg: 6 });
      b.cyl(0.42, 0.42, 0.34, IRON, 0, C.axle, s * H, [Math.PI / 2, 0, 0], { seg: 26 });
      b.cyl(0.26, 0.26, 0.44, GOLD, 0, C.axle, s * H, [Math.PI / 2, 0, 0], { seg: 22 });
      for (let i = 0; i < 6; i++)
        b.cyl(
          0.04,
          0.04,
          0.4,
          '#8d8778',
          Math.cos(i * 1.047) * 0.34,
          C.axle + Math.sin(i * 1.047) * 0.34,
          s * H,
          [Math.PI / 2, 0, 0],
          { seg: 6 }
        );
    }
    yield;
    b.beam([0, C.axle, -H], [0, C.axle, H], 0.17, '#77736a', { seg: 18 });
    // the deck you step off
    at(b, 0, 0.62, C.half + 2.3, 0, () => floor(b, 1.9, 1.2, ['#8a5f38', '#a87849', '#96683e', '#7d5533']));
    b.mt = 2;
    for (const e of [-1, 1]) {
      for (const q of [-1, 1])
        b.cyl(0.085, 0.1, 1.5, '#6b4a2e', e * 1.75, 0, C.half + 2.3 + q * 1.05, [0, 0, 0], { seg: 10 });
      b.cyl(0.06, 0.07, 1.25, '#6b4a2e', e * 1.78, 1.15, C.half + 3.35, [0, 0, 0], { seg: 10 });
      b.cyl(0.06, 0.07, 1.25, '#6b4a2e', e * 1.78, 1.15, C.half + 1.3, [0, 0, 0], { seg: 10 });
      b.mt = 5;
      b.tube(
        [
          [e * 1.78, 1.6, C.half + 3.35],
          [e * 1.8, 1.36, C.half + 2.3],
          [e * 1.78, 1.6, C.half + 1.3]
        ],
        0.035,
        0.035,
        '#cbb48a',
        { per: 5 }
      );
      b.mt = 2;
    }
    yield;
    for (let k = 0; k < 3; k++)
      at(b, 0, 0.47 - k * 0.17, C.half + 3.72 + k * 0.3, 0, () =>
        board(b, 1.7, 0.32, 0.08, k % 2 ? '#a87849' : '#8a5f38', { split: 1 })
      );
    yield;
    for (const s of [-1, 1])
      b.beam([s * 0.72, 0.5, C.half + 3.45], [s * 0.72, -0.12, C.half + 4.5], 0.07, '#5f4029', { seg: 8 });
    // the motor: a green box with its lid up, a belt to the rim
    at(b, 3.0, 0, C.half + 1.9, -0.25, () => {
      b.mt = 7;
      b.box(1.15, 0.95, 0.85, '#4f7a55', 0, 0.42, 0);
      b.box(1.2, 0.06, 0.9, '#3f6345', 0, 1.1, -0.36, [-0.9, 0, 0]);
      b.mt = 4;
      b.cyl(0.24, 0.24, 0.7, '#77736a', 0.05, 0.98, 0.04, [0, 0, Math.PI / 2], { seg: 20 });
      for (let i = 0; i < 6; i++)
        b.cyl(0.262, 0.262, 0.03, '#5d5a55', -0.22 + i * 0.1, 0.98, 0.04, [0, 0, Math.PI / 2], { seg: 20 });
      b.cyl(0.33, 0.33, 0.1, RUST, -0.5, 0.98, 0.04, [0, 0, Math.PI / 2], { seg: 24 });
      b.beam([0.42, 0.9, 0.34], [0.5, 1.5, 0.42], 0.024, IRON, { seg: 7 });
      b.mt = 8;
      b.blob(0.065, '#b8404a', 0.5, 1.53, 0.42, [1, 1, 1], { vary: 0, rough: 0 });
    });
    yield;
    // ivy up the lower half of one back leg, close to the iron
    for (let i = 0; i < 9; i++) {
      const t = 0.06 + i * 0.05;
      ivy(b, -5.3 + 5.08 * t, -0.6 + (C.axle + 0.6) * t + 0.35, -H - 1.5 + 1.5 * t - 0.06, 0.42, 0.7, 'x', { out: -1 });
    }
    yield;
    for (const [u, v, w] of [
      [-5.3, -H - 1.5, 1],
      [5.3, H + 1.5, 1.1],
      [5.3, -H - 1.5, 0.8],
      [-5.3, H + 1.5, 0.7]
    ])
      moss(b, u, 0.3, v, 0.5 * w, 0.5 * w, 0.3);
    yield;
    yield* mesh(b, root);
  }
  // ---- what turns
  {
    const b = new Build(9751),
      n = 16;
    b.mt = 4;
    for (const s of [-1, 1]) {
      for (const [r, t, c] of [
        [C.R, 0.085, RUST],
        [C.R - 0.75, 0.05, IRON],
        [C.R * 0.52, 0.045, IRON]
      ])
        b.add(new Ring(r, t, 8, 96), c, [0, 0, s * C.half]);
      b.cyl(0.62, 0.62, 0.1, RUST, 0, 0, s * C.half, [Math.PI / 2, 0, 0], { seg: 32 });
      for (let i = 0; i < n; i++) {
        const u = (i / n) * TAU,
          c = Math.cos(u),
          q = Math.sin(u);
        b.beam(
          [c * 0.5, q * 0.5, s * C.half],
          [c * C.R, q * C.R, s * C.half],
          i % 2 ? 0.03 : 0.05,
          i % 2 ? IRON : RUST,
          { seg: 7 }
        );
        b.blob(0.045, '#a9a294', c * 0.52, q * 0.52, s * (C.half + 0.06), [1, 1, 0.7], { vary: 0, rough: 0 });
        yield;
      }
      // lacing between the two outer rings
      for (let i = 0; i < 48; i++) {
        const u = (i / 48) * TAU,
          v = ((i + 1) / 48) * TAU,
          R0 = i % 2 ? C.R : C.R - 0.75,
          R1 = i % 2 ? C.R - 0.75 : C.R;
        b.beam(
          [Math.cos(u) * R0, Math.sin(u) * R0, s * C.half],
          [Math.cos(v) * R1, Math.sin(v) * R1, s * C.half],
          0.02,
          IRON,
          { seg: 5 }
        );
        yield;
      }
    }
    yield;
    for (let i = 0; i < n; i++) {
      const u = ((i + (i % 2 ? 0 : 0)) / n) * TAU,
        c = Math.cos(u) * C.R,
        q = Math.sin(u) * C.R;
      b.beam([c, q, -C.half], [c, q, C.half], i % 2 ? 0.035 : 0.06, i % 2 ? IRON : GOLD, { seg: 9 });
    }
    yield;
    // bulbs along the rim, a few of them missing
    b.mt = 1;
    for (const s of [-1, 1])
      for (let i = 0; i < 64; i++) {
        if ((i * 7 + (s > 0 ? 3 : 0)) % 11 === 0) continue;
        const u = ((i + 0.5) / 64) * TAU;
        b.blob(0.065, '#f3dca8', Math.cos(u) * (C.R + 0.11), Math.sin(u) * (C.R + 0.11), s * C.half, [1, 1, 1], {
          vary: 0.05,
          rough: 0
        });
        yield;
      }
    yield;
    // a few metres of creeper that went up with it
    b.mt = 6;
    yield* mesh(b, wheel);
  }
  const looks = [];
  for (const c of TIN) {
    const i = looks.length,
      b = new Build(9760 + i);
    yield* gondola(b, c, i);
    looks.push((yield* b.finishing()).geo);
  }
  const cars = Array.from({ length: C.n }, (_, i) => {
    const m = new THREE.Mesh(looks[i % 4], mat);
    m.castShadow = true;
    m.userData.always = true;
    wheel.add(m);
    return { i, u: (i / C.n) * TAU, m, sw: 0, vs: 0 };
  });
  X.scene.add(root);
  const v = new THREE.Vector3();
  let sp = 0,
    spin = 0,
    on = false,
    hold = 0;
  const api = {
    root,
    cars,
    spot: new THREE.Vector3(x + Math.sin(a) * (C.half + 2.3), y + 1.6, z + Math.cos(a) * (C.half + 2.3)),
    deck: {
      x: x + Math.sin(a) * (C.half + 2.3),
      z: z + Math.cos(a) * (C.half + 2.3),
      y: y + 0.62,
      hx: 1.9,
      hz: 1.2,
      a
    },
    power(w) {
      on = !!w;
    },
    // stop with a gondola at the bottom while somebody gets in or out
    wait(t) {
      hold = t;
    },
    get speed() {
      return sp;
    },
    low() {
      return cars.reduce((m, c) => (Math.sin(c.u + spin) < Math.sin(m.u + spin) ? c : m)).i;
    },
    seat(i, out) {
      const c = cars[i];
      c.m.getWorldPosition(out);
      out.y -= 1.8;
      return a;
    },
    step(dt, T) {
      hold = Math.max(0, hold - dt);
      const want = on && !hold ? 1 : 0;
      sp += (want - sp) * (1 - Math.exp(-dt * (want ? 0.5 : 1.8)));
      const d = sp * dt * 0.17;
      spin += d;
      wheel.rotation.z = spin;
      for (const c of cars) {
        const u = c.u + spin;
        c.m.position.set(Math.cos(c.u) * C.R, Math.sin(c.u) * C.R, 0);
        // a tub on a hook: it swings after the wheel, and a little in the wind
        const push = -Math.sin(u) * sp * 0.05 + Math.sin(T * 0.9 + c.i * 2) * 0.014;
        c.vs += ((push - c.sw) * 5 - c.vs * 1.1) * Math.min(dt, 0.05);
        c.sw += c.vs * Math.min(dt, 0.05);
        c.m.rotation.z = -spin + c.sw;
      }
    },
    draw(dot, T) {
      if (sp < 0.02 && !on) return;
      const k0 = Math.max(sp, 0.25);
      for (let i = 0; i < 32; i++) {
        const u = ((i + 0.25) / 32) * TAU + spin,
          k = 0.5 + 0.5 * Math.sin(T * 3.2 - i * 0.785),
          w = Math.cos(u) * (C.R + 0.12);
        v.set(
          x + w * Math.cos(a) + Math.sin(a) * C.half,
          y + C.axle + Math.sin(u) * (C.R + 0.12),
          z - w * Math.sin(a) + Math.cos(a) * C.half
        );
        i % 4
          ? dot(v, 0.8 + 0.5 * k, 1, 0.78, 0.42, (0.35 + 0.5 * k) * k0)
          : dot(v, 1 + 0.5 * k, 1, 0.45, 0.5, (0.35 + 0.5 * k) * k0);
      }
    }
  };
  api.step(0, 0);
  return api;
}
export const makeWheel = paced(wheelSteps);
