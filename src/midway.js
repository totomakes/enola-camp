// Jesterday's two games of skill. The high striker: swing the mallet when the needle is high and ring the bell.
// The duck stall: tin ducks ride a chain behind a plank counter; knock them over with the slingshot before the music stops.
import { paced } from './jestkit.js';
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring, Turned } from './look.js';
import { clothing, ivy, moss, patch, plate } from './kit.js';
import { ell, cap, chain as limb, sculpted, inside, hue, blend, sm, fleck } from './sculpt.js';
import { at, board } from './trim.js';
const TAU = Math.PI * 2,
  CREAM = '#efe0bd',
  RED = '#b8404a',
  GOLD = '#c9962c',
  IRON = '#5d5a55',
  WOOD = ['#8a5f38', '#a87849', '#96683e', '#7d5533'];
const show = (b, p, mat) => put(b.finish().geo, p, mat);
const put = (geo, p, mat) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.userData.always = true;
  p.add(m);
  return m;
};
// thin cord wound round a pole, turn against turn
const wound = (b, p, q, r, t = 0.011, col = '#cbb48a') => {
  const n = Math.round((q[1] - p[1]) / (t * 1.9)),
    mt = b.mt;
  b.mt = 5;
  for (let i = 0; i < n; i++)
    b.add(new Ring(r, t, 6, 20), col, [p[0], p[1] + i * t * 1.9, p[2]], [Math.PI / 2 + 0.05 * Math.sin(i * 2), 0, 0]);
  b.mt = mt;
};
const ease = t => 1 - (1 - t) ** 3;
export const STRIKER = { H: 7.2, y0: 0.75, y1: 6.35 };
export function makeStriker(X, { x, z, y, a = 0 }) {
  const mat = X.mat || X.W.lit,
    root = new THREE.Group(),
    S = STRIKER;
  root.position.set(x, y, z);
  root.rotation.y = a;
  {
    const b = new Build(9801);
    // the tower: a red back board between two cream rails, and a slot the weight runs up
    b.mt = 7;
    b.box(0.74, S.H, 0.16, RED, 0, S.H / 2, -0.12, [0, 0, 0], { vary: 0.05 });
    for (const s of [-1, 1]) {
      b.box(0.15, S.H + 0.1, 0.3, CREAM, s * 0.4, S.H / 2, -0.05, [0, 0, 0], { vary: 0.05 });
      b.box(0.06, S.H - 0.7, 0.1, '#3a2f2e', s * 0.12, S.H / 2 - 0.05, -0.02, [0, 0, 0]);
      b.mt = 4;
      for (let i = 0; i < 9; i++)
        b.blob(0.03, '#8d8778', s * 0.4, 0.5 + i * 0.78, 0.105, [1, 1, 0.5], { vary: 0, rough: 0 });
      b.mt = 7;
    }
    // ten marks up the side, each a little tin plate in a hotter colour
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      b.box(
        0.17,
        0.26,
        0.03,
        ['#2f7f88', '#5d9a8a', '#8fb070', '#c9b04a', GOLD, '#d08a34', '#cf6f38', '#c75b3a', '#c04a40', RED][i],
        0.27,
        S.y0 + 0.35 + t * (S.y1 - S.y0 - 0.6),
        -0.015,
        [0, 0, (i % 3) * 0.03 - 0.03]
      );
      b.box(0.1 + t * 0.1, 0.035, 0.03, CREAM, -0.25, S.y0 + 0.35 + t * (S.y1 - S.y0 - 0.6), -0.015);
    }
    // rounded top with a star board, and the brass bell on its bracket
    const O = [];
    for (let i = 0; i <= 16; i++)
      O.push([Math.cos((i / 16) * Math.PI) * 0.5, S.H + Math.sin((i / 16) * Math.PI) * 0.45]);
    plate(b, O, -0.2, 0.06, RED, { bevel: 0.02 });
    b.mt = 4;
    b.beam([0, S.H + 0.12, 0], [0, S.H + 0.12, 0.42], 0.035, IRON, { seg: 9 });
    b.add(
      new Turned(
        [
          [0, 0.02],
          [0.06, 0],
          [0.13, -0.05],
          [0.17, -0.2],
          [0.2, -0.36],
          [0.29, -0.47],
          [0.27, -0.49],
          [0.17, -0.38],
          [0, -0.1]
        ].map(p => new THREE.Vector2(...p)),
        32
      ),
      GOLD,
      [0, S.H + 0.1, 0.36]
    );
    b.blob(0.06, IRON, 0, S.H - 0.38, 0.36, [1, 1, 1], { rough: 0 });
    // the base: planks on two bearers, an iron lever with its rubber pad
    for (let i = 0; i < 5; i++)
      at(b, 0, 0.22, 0.12 + i * 0.27, 0, () => board(b, 1.5, 0.25, 0.08, WOOD[i % 4], { nails: 1 }));
    b.mt = 2;
    for (const s of [-1, 1]) b.box(0.13, 0.5, 1.5, '#5f4029', s * 0.58, -0.1, 0.62);
    for (const s of [-1, 1]) b.beam([s * 0.95, -0.1, -0.5], [s * 0.34, 2.5, -0.16], 0.065, '#6b4a2e', { seg: 9 });
    b.beam([0, -0.1, -1.5], [0, 3.4, -0.2], 0.07, '#6b4a2e', { seg: 9 });
    b.mt = 4;
    b.cyl(0.19, 0.24, 0.1, IRON, 0, 0.26, 0.98, [0, 0, 0], { seg: 24 });
    b.mt = 8;
    b.cyl(0.17, 0.18, 0.08, '#2c2a2e', 0, 0.34, 0.98, [0, 0, 0], { seg: 24 });
    ivy(b, -0.5, 3.3, 0.02, 0.5, 3.0, 'x');
    moss(b, 0.55, 0.24, 0.3, 0.3, 0.25, 0.2);
    show(b, root, mat);
  }
  const wb = new Build(9802);
  wb.mt = 4;
  wb.box(0.22, 0.2, 0.14, '#77736a', 0, 0, 0.05);
  wb.cyl(0.11, 0.11, 0.07, GOLD, 0, 0, 0.14, [Math.PI / 2, 0, 0], { seg: 20 });
  const puck = show(wb, root, mat);
  // the mallet, held at the end of its handle
  const mb = new Build(9803);
  mb.mt = 2;
  mb.beam([0, 0, 0], [0, 1.15, 0], 0.035, '#a87849', { r2: 0.042, seg: 10 });
  mb.cyl(0.17, 0.17, 0.46, '#8a5f38', 0, 1.2, 0, [Math.PI / 2, 0, 0], { seg: 24 });
  mb.mt = 4;
  for (const s of [-1, 1]) mb.add(new Ring(0.172, 0.018, 7, 28), IRON, [0, 1.2, s * 0.17]);
  wound(mb, [0, 0.03, 0], [0, 0.25, 0], 0.042);
  const mallet = show(mb, root, mat);
  X.scene.add(root);
  const v = new THREE.Vector3();
  let on = false,
    h = 0,
    want = 0,
    t = 9,
    swing = 0,
    rang = 0,
    done = null;
  const api = {
    root,
    spot: new THREE.Vector3(x + Math.sin(a) * 1.9, y + 1, z + Math.cos(a) * 1.9),
    solid: { x, z, r: 0.75, y0: y - 1, y1: y + S.H },
    power(w) {
      on = !!w;
    },
    // k 0..1 is how well the swing was timed; cb(height 0..1, rang)
    strike(k, cb) {
      if (t < 2.2) return false;
      want = Math.min(1, Math.max(0.08, k));
      t = 0;
      swing = 0;
      done = cb || null;
      return true;
    },
    step(dt, T) {
      t += dt;
      // back over the shoulder, down hard, rest on the pad, then set aside again
      const A =
        t < 0.45
          ? -0.9 * ease(t / 0.45)
          : t < 0.6
            ? -0.9 + 2.35 * ((t - 0.45) / 0.15) ** 2
            : t < 1.5
              ? 1.45
              : 1.45 - 1.45 * ease(Math.min(1, (t - 1.5) / 0.7));
      if (t < 2.2) {
        mallet.position.set(0, 0.52 + 0.25 * (t < 0.6 ? 1 - Math.max(0, (t - 0.45) / 0.15) : 0), 2.18);
        mallet.rotation.set(-A, 0, 0);
      } else {
        mallet.position.set(0.66, 0.22, 1.15);
        mallet.rotation.set(-0.5, 0, -0.16);
      }
      const u = t - 0.6,
        up = 0.25 + want * 0.5;
      if (u >= 0 && u < up) h = want * ease(u / up);
      else if (u >= up && t < 9) h = Math.max(0, want - 0.5 * 2.2 * (u - up) ** 2);
      if (done && u >= up) {
        const f = done;
        done = null;
        rang = want > 0.97 ? 1 : 0;
        f(want, want > 0.97);
      }
      rang *= Math.exp(-dt * 1.2);
      puck.position.set(0, S.y0 + h * (S.y1 - S.y0), 0.03);
    },
    draw(dot, T) {
      if (!on) return;
      for (let i = 0; i < 12; i++) {
        const q = i / 11,
          lit = h >= q - 0.02 ? 1 : 0.25 + 0.2 * Math.sin(T * 4 - i * 0.9);
        for (const s of [-1, 1]) {
          v.set(s * 0.49, S.y0 + q * (S.H - S.y0), 0.06).applyAxisAngle(THREE.Object3D.DEFAULT_UP, a);
          dot(
            v.set(v.x + x, v.y + y, v.z + z),
            0.55 + 0.5 * lit + rang * 0.6,
            1,
            0.75 - q * 0.35,
            0.35,
            0.3 + 0.6 * lit
          );
        }
      }
    }
  };
  api.step(0, 0);
  return api;
}
// a pressed tin duck, flat-bottomed, on its peg; looks along +x
export function* duck(b, c, k = 0) {
  yield* sculpted(
    b,
    [
      ell([0, 0.16, 0], [0.24, 0.15, 0.1], c, 0.06),
      limb(
        [
          [-0.15, 0.2, 0],
          [-0.3, 0.32, 0]
        ],
        [0.075, 0.02],
        c,
        0.05
      ),
      limb(
        [
          [0.13, 0.22, 0],
          [0.17, 0.36, 0],
          [0.19, 0.44, 0]
        ],
        [0.085, 0.06, 0.085],
        c,
        0.05
      ),
      cap([0.25, 0.43, 0], [0.37, 0.405, 0], 0.036, 0.018, '#d08a34', 0.015, { flat: 0.7 }),
      ell([-0.03, 0.19, 0.085], [0.14, 0.075, 0.035], c, 0.02),
      ell([-0.03, 0.19, -0.085], [0.14, 0.075, 0.035], c, 0.02)
    ],
    0.024,
    {
      box: [-0.4, -0.04, -0.2, 0.44, 0.6, 0.2],
      mt: 7,
      paint: (p, n, q) => blend(q, hue('#7a5a48'), sm(1.0, 1.45, fleck(p[0] * 16 + k * 5, p[1] * 16, p[2] * 16)) * 0.8)
    }
  );
  b.mt = 1;
  for (const s of [-1, 1]) b.blob(0.018, '#1d1512', 0.215, 0.465, s * 0.075, [1, 1, 0.6], { vary: 0, rough: 0 });
  b.mt = 4;
  b.cyl(0.018, 0.018, 0.16, IRON, 0, -0.04, 0, [0, 0, 0], { seg: 8 });
}
export const STALL = { hx: 2.1, hz: 1.35, n: 5 };
function* ducksSteps(X, { x, z, y, a = 0 }) {
  const mat = X.mat || X.W.lit,
    root = new THREE.Group(),
    { hx, hz, n } = STALL;
  root.position.set(x, y, z);
  root.rotation.y = a;
  const b = new Build(9811);
  // counter and side walls of odd planks
  const wall = (len, cx, cz, r, h, seed) =>
    at(b, cx, 0, cz, r, () => {
      const k = Math.round(len / 0.27);
      for (let i = 0; i < k; i++) {
        const t = -len / 2 + ((i + 0.5) * len) / k,
          H = h + ((i * 7 + seed) % 5) * 0.012;
        b.mt = 2;
        b.box(
          len / k - 0.016,
          H,
          0.055,
          i % 5 === seed % 5 ? RED : WOOD[(i * 3 + seed) % 4],
          t,
          H / 2 - 0.05,
          0,
          [0, 0, ((i * 5 + seed) % 7) * 0.004 - 0.012],
          { vary: 0.08 }
        );
        for (const q of [0.14, h - 0.16]) {
          b.mt = 4;
          b.blob(0.016, '#4a4f58', t, q, 0.032, [1, 1, 0.5], { vary: 0, rough: 0 });
        }
      }
    });
  wall(hx * 2, 0, hz, 0, 1.0, 1);
  yield;
  wall(hz * 2, -hx, 0, -Math.PI / 2, 1.0, 2);
  yield;
  wall(hz * 2, hx, 0, Math.PI / 2, 1.0, 3);
  yield;
  wall(hx * 2, 0, -hz, Math.PI, 2.5, 4);
  yield;
  at(b, 0, 1.04, hz - 0.05, 0, () => board(b, hx * 2 + 0.3, 0.42, 0.07, '#b98a55', { split: 1, nails: 1 }));
  b.mt = 2;
  for (const s of [-1, 1]) {
    b.cyl(0.07, 0.085, 2.95, '#6b4a2e', s * hx, 1.42, hz, [0, 0, 0], { seg: 12 });
    b.cyl(0.07, 0.085, 3.55, '#6b4a2e', s * hx, 1.72, -hz, [0, 0, 0], { seg: 12 });
    b.beam([s * hx, 2.85, hz + 0.1], [s * hx, 3.45, -hz - 0.1], 0.05, '#6b4a2e', { seg: 9 });
    wound(b, [s * hx, 2.68, hz], [s * hx, 2.86, hz], 0.078);
    wound(b, [s * hx, 3.26, -hz], [s * hx, 3.44, -hz], 0.078);
  }
  yield;
  for (const [Y, Z] of [
    [2.86, hz],
    [3.46, -hz]
  ])
    b.beam([-hx - 0.1, Y, Z], [hx + 0.1, Y, Z], 0.05, '#6b4a2e', { seg: 9 });
  yield;
  // torn striped awning, front edge in tongues
  const aw = (u, v) => {
    const X0 = (0.5 - u) * (hx * 2 + 0.5),
      Z0 = -hz - 0.15 + v * (hz * 2 + 0.75);
    return [
      X0,
      3.54 -
        v * 0.72 -
        0.1 * Math.sin(Math.PI * Math.min(1, v * 1.15)) * (0.6 + 0.4 * Math.cos(u * TAU * 2)) -
        Math.max(0, v - 0.86) * 1.5 +
        0.015 * Math.sin(u * 40 + v * 7),
      Z0
    ];
  };
  b.mt = 5;
  yield* clothing(
    b,
    aw,
    Build.lite ? 72 : 180,
    Build.lite ? 20 : 44,
    (u, v) => {
      const s = (u * 9) % 1,
        e = 0.93 + 0.07 * Math.sin(Math.PI * s) - (Math.floor(u * 9) === 3 ? 0.16 * Math.sin(Math.PI * s) : 0);
      if (v > e || Math.hypot((u - 0.72) * 6, (v - 0.45) * 3) < 0.28 + 0.05 * Math.sin(u * 90)) return null;
      return Math.floor(u * 9) % 2 ? CREAM : RED;
    },
    { th: 0.016, under: '#a98878' }
  );
  yield;
  patch(b, aw, 0.2, 0.28, 0.3, 0.5, '#2f7f88', 1);
  // two rails on brackets, a wheel at each end, and a painted pond behind
  b.mt = 7;
  b.box(hx * 2 - 0.1, 1.2, 0.03, '#3f8f8a', 0, 1.75, -hz + 0.06, [0, 0, 0], { vary: 0.06 });
  for (let i = 0; i < 9; i++)
    b.blob(0.3, '#2f6f78', -hx + 0.3 + i * 0.47, 1.2, -hz + 0.08, [1, 0.5 + (i % 3) * 0.12, 0.08], { rough: 0.02 });
  for (const [Y, Z] of [
    [1.38, -0.35],
    [1.98, -0.85]
  ]) {
    b.mt = 2;
    b.box(hx * 2 - 0.1, 0.16, 0.06, '#8a5f38', 0, Y - 0.1, Z + 0.06);
    b.mt = 4;
    for (const s of [-1, 1]) {
      b.cyl(0.13, 0.13, 0.05, IRON, s * (hx - 0.2), Y - 0.1, Z, [Math.PI / 2, 0, 0], { seg: 20 });
      b.beam([s * (hx - 0.2), Y - 0.1, Z], [s * (hx - 0.2), Y - 0.1, -hz], 0.03, IRON, { seg: 7 });
    }
    b.beam([-hx + 0.2, Y - 0.02, Z], [hx - 0.2, Y - 0.02, Z], 0.016, '#77736a', { seg: 6 });
  }
  yield;
  // prizes on the counter, and the car door that became the gate
  for (let i = 0; i < 3; i++)
    yield* inside(
      b,
      f => at(b, 1.15 + i * 0.3, 1.05, hz - 0.04 + (i % 2) * 0.08, i, f),
      () => duck(b, [CREAM, '#c9703a', '#8fa9a8'][i], i)
    );
  at(
    b,
    hx + 0.1,
    0.02,
    hz + 0.62,
    -1.1,
    () => {
      b.mt = 7;
      plate(
        b,
        [
          [-0.6, 0.06],
          [-0.55, 0],
          [0.5, 0],
          [0.62, 0.16],
          [0.62, 0.78],
          [-0.6, 0.78]
        ],
        -0.05,
        0.05,
        '#5f8a92',
        { bevel: 0.025 }
      );
      b.mt = 4;
      b.tube(
        [
          [-0.58, 0.76, 0],
          [-0.5, 1.3, 0],
          [-0.3, 1.42, 0],
          [0.35, 1.38, 0],
          [0.6, 0.78, 0]
        ],
        0.03,
        0.03,
        '#44666d',
        { per: 5 }
      );
      b.box(0.2, 0.05, 0.05, '#c8cad0', 0.4, 0.62, 0.07);
      for (const s of [0.3, 0.5]) b.box(1.1, 0.02, 0.02, '#44666d', 0, s, 0.055);
    },
    -0.16
  );
  yield;
  moss(b, -hx, 0.1, hz, 0.4, 0.3, 0.3);
  put((yield* b.finishing()).geo, root, mat);
  const looks = [];
  for (const c of ['#c9703a', CREAM]) {
    const i = looks.length,
      q = new Build(9820 + i);
    yield* duck(q, c, i * 3);
    looks.push((yield* q.finishing()).geo);
  }
  const ducks = [0, 1].flatMap(r =>
    Array.from({ length: n }, (_, i) => {
      const g = new THREE.Group(),
        m = new THREE.Mesh(looks[(i + r) % 2], mat);
      m.castShadow = true;
      m.userData.always = true;
      g.add(m);
      root.add(g);
      return { r, i, g, m, s: (i + r * 0.5) / n, down: 0, f: 0 };
    })
  );
  X.scene.add(root);
  const v = new THREE.Vector3(),
    W2 = hx - 0.45;
  let on = false,
    run = 0,
    sp = 0;
  const api = {
    root,
    ducks,
    spot: new THREE.Vector3(x + Math.sin(a) * 4.2, y + 1.2, z + Math.cos(a) * 4.2),
    solid: { x, z, hx: hx + 0.1, hz: hz + 0.1, a, y0: y - 1, y1: y + 1.05 },
    power(w) {
      on = !!w;
    },
    // a stone at p (world) with radius r: the duck it meets falls over; gives the duck or null
    hit(p, r = 0.16) {
      for (const d of ducks) {
        if (d.down > 0) continue;
        d.g.getWorldPosition(v);
        v.y += 0.26;
        if (v.distanceTo(p) < 0.3 + r) {
          d.down = 3.5;
          return d;
        }
      }
      return null;
    },
    up() {
      for (const d of ducks) d.down = 0;
    },
    step(dt, T) {
      sp += ((on ? 1 : 0) - sp) * (1 - Math.exp(-dt * 1.5));
      run += dt * sp * 0.075;
      for (const d of ducks) {
        d.down = Math.max(0, d.down - dt * Math.max(0.2, sp));
        d.f += ((d.down > 0 ? 1 : 0) - d.f) * (1 - Math.exp(-dt * (d.down > 0 ? 14 : 4)));
        // along the rail one way, and slipping under it at the ends
        const u = (d.s + run * (d.r ? -1.25 : 1) + 100) % 1,
          e = Math.min(1, Math.min(u, 1 - u) * 12),
          q = e * e * (3 - 2 * e);
        d.g.position.set((u * 2 - 1) * W2, (d.r ? 2.0 : 1.4) - (1 - q) * 0.5, d.r ? -0.85 : -0.35);
        d.g.scale.setScalar(0.35 + 0.65 * q);
        d.g.rotation.set(-d.f * 1.5, d.r ? Math.PI : 0, Math.sin(T * 5 + d.i * 2) * 0.05 * sp);
        if (d.r) d.g.rotation.x = d.f * 1.5;
      }
    },
    draw(dot, T) {
      if (sp < 0.02) return;
      for (let i = 0; i < 12; i++) {
        v.set((i / 11 - 0.5) * (hx * 2 + 0.2), 2.74, hz + 0.12).applyAxisAngle(THREE.Object3D.DEFAULT_UP, a);
        const k = 0.5 + 0.5 * Math.sin(T * 4 + i * 2.1);
        dot(v.set(v.x + x, v.y + y, v.z + z), 0.6 + 0.35 * k, 1, 0.78, 0.45, (0.4 + 0.4 * k) * sp);
      }
    }
  };
  api.step(0, 0);
  return api;
}
export const makeDucks = paced(ducksSteps);
