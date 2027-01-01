// What gives Jesterday its light: a bicycle somebody has to pedal, an old generator that coughs before it catches, and a heap of car batteries.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { moss, plate } from './kit.js';
import { at, board } from './trim.js';
const TAU = Math.PI * 2,
  WOOD = ['#8a5f38', '#a87849', '#96683e', '#7d5533'],
  IRON = '#5d5a55',
  RUST = '#8d4f30',
  TIN = '#a9abb3',
  RUBBER = '#2c2a2e',
  UP = new THREE.Vector3(0, 1, 0);
// shared: a group on the ground, a way to add shapes to it, and a way to turn a local point into a world one
const stand = (X, { x, z, y, a = 0 }) => {
  const root = new THREE.Group(),
    mat = X.mat || X.W.lit,
    v = new THREE.Vector3();
  root.position.set(x, y, z);
  root.rotation.y = a;
  X.scene.add(root);
  return {
    root,
    show: (b, p = root) => {
      const m = new THREE.Mesh(b.finish().geo, mat);
      m.castShadow = true;
      m.userData.always = true;
      p.add(m);
      return m;
    },
    group: (px, py, pz) => {
      const g = new THREE.Group();
      g.position.set(px, py, pz);
      root.add(g);
      return g;
    },
    w: (px, py, pz) => {
      v.set(px, py, pz).applyAxisAngle(UP, a);
      return v.set(v.x + x, v.y + y, v.z + z);
    },
    near: d => new THREE.Vector3(x + Math.sin(a) * d, y + 1, z + Math.cos(a) * d)
  };
};
const tyre = (b, r, t, n = 18) => {
  b.mt = 8;
  b.add(new Ring(r, t, 9, 40), RUBBER, [0, 0, 0]);
  b.mt = 4;
  b.add(new Ring(r - t * 1.1, t * 0.42, 6, 40), TIN, [0, 0, 0]);
  for (let i = 0; i < n; i++) {
    const u = (i / n) * TAU;
    b.beam([0, 0, i % 2 ? 0.03 : -0.03], [Math.cos(u) * (r - t), Math.sin(u) * (r - t), 0], 0.004, '#c8cad0', {
      seg: 4
    });
  }
  b.cyl(0.035, 0.035, 0.11, '#8d8f96', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 12 });
};
// the bike faces +x; its back wheel rubs the dynamo in the crate behind it
export function makeBikeDynamo(X, o) {
  const S = stand(X, o),
    b = new Build(9851),
    C = '#b0603a',
    back = [-0.55, 0.62, 0],
    front = [0.62, 0.6, 0],
    seat = [-0.24, 1.18, 0],
    low = [-0.02, 0.5, 0],
    neck = [0.42, 1.16, 0];
  b.mt = 4;
  for (const [p, q, r] of [
    [seat, low, 0.024],
    [seat, neck, 0.022],
    [low, neck, 0.026]
  ])
    b.beam(p, q, r, C, { seg: 10 });
  for (const s of [-0.06, 0.06]) {
    b.beam([low[0], low[1], s], [back[0], back[1], s], 0.014, C, { seg: 7 });
    b.beam([seat[0], seat[1] - 0.08, s * 0.4], [back[0], back[1], s], 0.013, C, { seg: 7 });
    b.beam([0.45, 1.02, s * 0.6], [front[0], front[1], s], 0.016, C, { seg: 7 });
  }
  b.beam([0.38, 1.34, 0], [0.46, 1.0, 0], 0.024, C, { seg: 9 });
  b.tube(
    [
      [0.2, 1.44, -0.3],
      [0.34, 1.46, -0.2],
      [0.38, 1.35, 0],
      [0.34, 1.46, 0.2],
      [0.2, 1.44, 0.3]
    ],
    0.014,
    0.014,
    TIN,
    { per: 4 }
  );
  b.beam(seat, [-0.27, 1.34, 0], 0.016, TIN, { seg: 8 });
  b.mt = 8;
  for (const s of [-1, 1]) b.beam([0.22, 1.44, s * 0.29], [0.08, 1.43, s * 0.33], 0.024, '#5f3320', { seg: 9 });
  b.mt = 5;
  b.blob(0.14, '#4a2f22', -0.28, 1.38, 0, [1.25, 0.35, 0.8], { rough: 0.02 });
  // it stands on two beams bolted in a cross, front wheel dropped in a slot
  at(b, 0.62, 0.14, 0, Math.PI / 2, () => board(b, 1.5, 0.2, 0.16, WOOD[1]));
  for (const s of [-1, 1]) at(b, 0.62, 0.3, s * 0.13, 0, () => board(b, 0.9, 0.12, 0.16, WOOD[0], { nails: 1 }));
  for (const s of [-1, 1]) {
    b.mt = 2;
    b.beam([-0.55, 0.62, s * 0.1], [-0.62, 0, s * 0.42], 0.035, WOOD[2], { seg: 8 });
  }
  // the crate with a dynamo on top, a lead coiling out
  at(b, -1.3, 0, 0, 0, () => {
    b.mt = 2;
    for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(0.08, 0.84, 0.08, WOOD[3], u * 0.34, 0.42, v * 0.34);
    for (let i = 0; i < 4; i++)
      at(b, 0, 0, 0, (i * TAU) / 4, () => {
        for (let k = 0; k < 4; k++)
          at(b, 0, 0.13 + k * 0.205, 0.4, 0, () => board(b, 0.84, 0.045, 0.19, WOOD[(k + i) % 4]));
      });
    at(b, 0, 0.86, 0, 0, () => board(b, 0.82, 0.82, 0.04, WOOD[1]));
    b.mt = 7;
    b.box(0.5, 0.36, 0.42, '#8c7a66', -0.08, 1.05, 0, [0, 0, 0], { vary: 0.06 });
    b.mt = 4;
    b.cyl(0.13, 0.13, 0.06, IRON, -0.08, 1.06, 0.23, [Math.PI / 2, 0, 0], { seg: 24 });
    for (let i = 0; i < 6; i++)
      b.blob(0.014, TIN, -0.08 + Math.cos(i * 1.047) * 0.1, 1.06 + Math.sin(i * 1.047) * 0.1, 0.27, [1, 1, 0.5], {
        rough: 0
      });
    b.beam([0.15, 1.05, 0], [0.3, 0.98, 0], 0.025, TIN, { seg: 9 });
  });
  b.mt = 8;
  b.tube(
    [
      [-1.6, 1.0, 0.1],
      [-1.9, 0.6, 0.2],
      [-1.85, 0.05, 0.35],
      [-1.3, 0.03, 0.75],
      [-0.9, 0.03, 0.9],
      [-1.5, 0.03, 1.1],
      [-2.1, 0.03, 0.9]
    ],
    0.022,
    0.022,
    RUBBER,
    { per: 6 }
  );
  moss(b, -1.0, 0.04, 0.45, 0.3, 0.2, 0.12);
  S.show(b);
  const wb = new Build(9852);
  tyre(wb, 0.46, 0.04);
  const wg = wb.finish().geo,
    wheels = [back, front].map(p => {
      const g = S.group(...p),
        m = new THREE.Mesh(wg, X.mat || X.W.lit);
      m.castShadow = true;
      m.userData.always = true;
      g.add(m);
      return g;
    }),
    cb = new Build(9853);
  cb.mt = 4;
  cb.cyl(0.11, 0.11, 0.015, TIN, 0, 0, 0.07, [Math.PI / 2, 0, 0], { seg: 26 });
  for (const s of [-1, 1]) {
    cb.beam([0, 0, s * 0.09], [0, s * 0.18, s * 0.1], 0.012, TIN, { seg: 7 });
    cb.box(0.1, 0.025, 0.08, RUBBER, 0, s * 0.18, s * 0.15);
  }
  const crank = S.group(...low);
  S.show(cb, crank);
  let sp = 0,
    turn = 0,
    on = false;
  const api = {
    root: S.root,
    spot: S.near(1.2),
    solid: { x: o.x, z: o.z, hx: 1.75, hz: 0.45, a: o.a || 0, y0: o.y - 1, y1: o.y + 1.1 },
    power(w) {
      on = !!w;
    },
    // one push on the pedals; gives how fast it turns now, 0..1. The light holds from 0.95
    pedal() {
      sp = Math.min(1.15, sp + 0.16);
      return Math.min(1, sp);
    },
    get speed() {
      return sp;
    },
    step(dt, T) {
      const rest = on ? 0.55 : 0;
      sp += (rest - sp) * (1 - Math.exp(-dt * 0.45));
      turn -= sp * dt * 9;
      wheels[0].rotation.z = turn;
      crank.rotation.z = turn * 0.45;
    },
    draw(dot, T) {
      if (sp < 0.05) return;
      dot(S.w(-1.38, 1.3, 0.1), 0.8 + sp * 0.4, 1, 0.82, 0.5, Math.min(1, sp) * 0.9);
    }
  };
  api.step(0, 0);
  return api;
}
export function makeGenerator(X, o) {
  const S = stand(X, o),
    b = new Build(9861),
    G = '#7f9a7c';
  // a two-wheeled trailer with a rusted green housing, side open on its works
  b.mt = 7;
  b.box(2.3, 0.09, 1.25, RUST, 0, 0.55, 0, [0, 0, 0], { vary: 0.06 });
  b.mt = 4;
  for (const s of [-1, 1]) {
    b.beam([1.1, 0.53, s * 0.5], [1.95, 0.5, 0], 0.05, IRON, { seg: 8 });
    b.beam([-1.15, 0.5, s * 0.62], [1.15, 0.5, s * 0.62], 0.05, IRON, { seg: 8 });
  }
  b.add(new Ring(0.1, 0.035, 8, 22), IRON, [2.05, 0.5, 0], [Math.PI / 2, 0, 0]);
  b.beam([1.75, 0.5, 0], [1.75, 0, 0], 0.035, IRON, { seg: 8 });
  b.cyl(0.11, 0.13, 0.04, IRON, 1.75, 0.02, 0, [0, 0, 0], { seg: 18 });
  for (const s of [-1, 1]) {
    at(b, -0.35, 0.36, s * 0.76, 0, () => {
      b.mt = 8;
      b.add(new Ring(0.27, 0.095, 10, 34), RUBBER, [0, 0, 0]);
      b.mt = 4;
      b.cyl(0.2, 0.2, 0.12, RUST, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 24 });
      for (let i = 0; i < 5; i++)
        b.blob(0.022, TIN, Math.cos(i * 1.257) * 0.11, Math.sin(i * 1.257) * 0.11, s * 0.07, [1, 1, 0.6], { rough: 0 });
    });
    const F = [];
    for (let i = 0; i <= 8; i++)
      F.push([-0.35 + Math.cos((i / 8) * Math.PI) * 0.46, 0.36 + Math.sin((i / 8) * Math.PI) * 0.44]);
    for (let i = 0; i < 8; i++) {
      b.mt = 7;
      b.beam([...F[i], s * 0.76], [...F[i + 1], s * 0.76], 0.05, RUST, { seg: 7 });
    }
  }
  b.mt = 7;
  b.box(1.75, 0.09, 1.0, G, -0.12, 1.62, 0, [0, 0, 0], { vary: 0.06 });
  b.box(1.7, 1.0, 0.05, G, -0.12, 1.1, -0.46, [0, 0, 0], { vary: 0.06 });
  for (const u of [-0.96, 0.72]) b.box(0.06, 1.0, 0.95, G, u, 1.1, 0, [0, 0, 0], { vary: 0.06 });
  for (const u of [-0.9, 0.0, 0.66]) b.box(0.09, 1.0, 0.07, G, u, 1.1, 0.46);
  b.box(1.66, 0.14, 0.05, G, -0.12, 0.67, 0.47);
  // louvres on one half, the engine in the other
  for (let i = 0; i < 7; i++) b.box(0.58, 0.02, 0.1, G, 0.33, 0.84 + i * 0.115, 0.46, [0.6, 0, 0]);
  b.mt = 4;
  b.box(0.72, 0.6, 0.5, '#4f4a46', -0.45, 1.0, 0.05);
  for (let i = 0; i < 6; i++) b.box(0.76, 0.018, 0.54, '#3c3835', -0.45, 0.8 + i * 0.08, 0.05);
  for (const u of [-0.65, -0.28]) b.cyl(0.1, 0.1, 0.2, IRON, u, 1.38, 0.05, [0, 0, 0], { seg: 18 });
  // starter: a cord on a drum, and a dial
  b.cyl(0.07, 0.07, 0.05, TIN, 0.88, 1.3, 0.2, [0, 0, Math.PI / 2], { seg: 20 });
  b.mt = 1;
  b.blob(0.07, '#efe0bd', 0.765, 1.3, -0.12, [0.2, 1, 1], { rough: 0 });
  b.mt = 4;
  b.add(new Ring(0.072, 0.011, 6, 24), TIN, [0.765, 1.3, -0.12], [0, Math.PI / 2, 0]);
  // chimney with a flap, a handle, a jerrycan strapped to the side
  b.tube(
    [
      [-0.6, 1.62, -0.2],
      [-0.6, 2.0, -0.2],
      [-0.62, 2.3, -0.2],
      [-0.78, 2.5, -0.2]
    ],
    0.065,
    0.065,
    '#4a4340',
    { per: 5 }
  );
  b.cyl(0.1, 0.1, 0.34, '#77736a', -0.6, 1.92, -0.2, [0, 0, 0], { seg: 20 });
  for (const q of [0, 1, 2])
    b.add(new Ring(0.102, 0.008, 6, 22), IRON, [-0.6, 1.82 + q * 0.1, -0.2], [Math.PI / 2, 0, 0]);
  b.tube(
    [
      [0.15, 1.66, 0],
      [0.15, 1.82, 0],
      [0.55, 1.82, 0],
      [0.55, 1.66, 0]
    ],
    0.022,
    0.022,
    IRON,
    { per: 4 }
  );
  at(b, 1.0, 0.6, -0.25, 0.1, () => {
    b.mt = 7;
    const O = [
      [-0.17, 0],
      [0.17, 0],
      [0.17, 0.4],
      [0.08, 0.5],
      [-0.17, 0.5]
    ];
    plate(b, O, -0.08, 0.08, '#6b7a4a', { bevel: 0.025 });
    b.mt = 4;
    b.beam([-0.12, 0.55, 0], [0.04, 0.55, 0], 0.016, '#55623a', { seg: 7 });
    b.cyl(0.03, 0.03, 0.06, IRON, 0.13, 0.5, 0, [0, 0, -0.7], { seg: 12 });
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        b.beam([-0.11, k > 0 ? 0.1 : 0.38, s * 0.083], [0.11, k > 0 ? 0.38 : 0.1, s * 0.083], 0.01, '#55623a', {
          seg: 5
        });
  });
  // the cable, coiled on the ground
  b.mt = 8;
  const K = [
    [0.72, 0.8, 0.5],
    [0.8, 0.3, 0.85]
  ];
  for (let i = 0; i <= 44; i++)
    K.push([0.35 + Math.cos(i * 0.46) * (0.34 + (i % 9) * 0.008), 0.03 + i * 0.0022, 1.35 + Math.sin(i * 0.46) * 0.34]);
  K.push([-0.5, 0.03, 1.5], [-1.3, 0.03, 1.3]);
  b.tube(K, 0.026, 0.026, RUBBER, { per: 2 });
  moss(b, -0.9, 0.04, 0.95, 0.35, 0.25, 0.12);
  S.show(b);
  const fb = new Build(9862);
  fb.mt = 4;
  fb.cyl(0.21, 0.21, 0.05, RUST, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 28 });
  for (let i = 0; i < 6; i++)
    fb.box(0.05, 0.15, 0.03, IRON, Math.cos(i * 1.047) * 0.11, Math.sin(i * 1.047) * 0.11, 0.035, [
      0,
      0,
      i * 1.047 - 1.57
    ]);
  const fan = S.group(-0.45, 1.06, 0.36);
  S.show(fb, fan);
  let on = false,
    sp = 0,
    cough = 0,
    pulls = 0;
  const api = {
    root: S.root,
    spot: S.near(1.5),
    solid: { x: o.x, z: o.z, hx: 1.2, hz: 0.72, a: o.a || 0, y0: o.y - 1, y1: o.y + 1.68 },
    power(w) {
      on = !!w;
      if (!w) pulls = 0;
    },
    // pull the cord: it coughs twice and catches on the third
    pull() {
      cough = 1;
      pulls++;
      return pulls >= 3;
    },
    step(dt, T) {
      cough *= Math.exp(-dt * 2.2);
      sp += ((on ? 1 : 0) + cough * 0.7 - sp) * (1 - Math.exp(-dt * 3));
      fan.rotation.z -= sp * dt * 13;
      // it shakes on its springs
      S.root.position.y = o.y + Math.sin(T * 41) * 0.004 * sp;
      S.root.rotation.z = Math.sin(T * 33) * 0.003 * sp;
    },
    draw(dot, T) {
      if (sp < 0.03) return;
      for (let i = 0; i < 6; i++) {
        const t = (T * 0.45 + i / 6) % 1;
        dot(
          S.w(-0.8 - t * 0.5 + Math.sin(i * 3 + T) * 0.1, 2.5 + t * 1.5, -0.2),
          0.5 + t * 1.6,
          0.5,
          0.48,
          0.46,
          0.13 * sp * (1 - t)
        );
      }
      if (on) dot(S.w(0.8, 1.3, -0.12), 0.35, 1, 0.8, 0.45, 0.8 * sp);
    }
  };
  api.step(0, 0);
  return api;
}
export function makeBatteries(X, o) {
  const S = stand(X, o),
    b = new Build(9871);
  for (let i = 0; i < 6; i++)
    at(b, 0, 0.3, -0.62 + i * 0.25, 0, () => board(b, 1.75, 0.2, 0.05, WOOD[i % 4], { nails: 1 }));
  for (const u of [-0.75, 0, 0.75]) at(b, u, 0.25, 0, Math.PI / 2, () => board(b, 1.45, 0.14, 0.16, WOOD[(u > 0) + 1]));
  for (const u of [-0.6, 0, 0.6]) at(b, u, 0.09, 0, 0, () => board(b, 0.3, 1.45, 0.06, WOOD[3]));
  const cell = (x, y, z, a, c, lab) =>
    at(b, x, y, z, a, () => {
      b.mt = 8;
      b.box(0.5, 0.36, 0.32, c, 0, 0.18, 0, [0, 0, 0], { vary: 0.05 });
      b.box(0.53, 0.05, 0.35, '#3a3840', 0, 0.38, 0);
      for (let i = 0; i < 5; i++) b.box(0.014, 0.28, 0.335, '#3a3840', -0.2 + i * 0.1, 0.17, 0);
      for (let i = 0; i < 3; i++)
        b.cyl(0.028, 0.028, 0.02, '#c9962c', -0.1 + i * 0.1, 0.412, -0.02, [0, 0, 0], { seg: 12 });
      b.mt = 4;
      for (const s of [-1, 1]) {
        b.cyl(0.026, 0.032, 0.06, TIN, s * 0.19, 0.43, 0.09, [0, 0, 0], { seg: 12 });
        b.add(new Ring(0.036, 0.01, 6, 14), s > 0 ? '#b8404a' : IRON, [s * 0.19, 0.415, 0.09], [Math.PI / 2, 0, 0]);
      }
      if (lab) {
        b.mt = 7;
        b.box(0.24, 0.17, 0.012, lab, 0, 0.19, 0.166);
      }
    });
  const L = ['#c9b04a', '#b8404a', '#3f8f8a', '#efe0bd'],
    K = ['#45424c', '#3f5560', '#54463f'],
    P = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const q = [-0.56 + c * 0.56, 0.3, -0.42 + r * 0.42];
      P.push(q);
      cell(...q, ((r * 3 + c) % 4) * 0.03 - 0.04, K[(r + c) % 3], (r + c) % 2 ? L[(r + c) % 4] : null);
    }
  for (const [i, q] of [
    [0, [-0.3, 0.71, -0.24]],
    [1, [0.3, 0.71, -0.2]],
    [2, [-0.28, 0.71, 0.2]],
    [3, [0.33, 0.71, 0.24]],
    [4, [0.02, 1.12, 0]]
  ]) {
    P.push(q);
    cell(...q, 0.12 - i * 0.07, K[i % 3], L[i % 4]);
  }
  // jump leads from post to post, with their red clamps
  b.mt = 8;
  const lead = (p, q, c, up) =>
    b.tube(
      [
        p,
        [p[0] * 0.8 + q[0] * 0.2, Math.max(p[1], q[1]) + up, p[2] * 0.8 + q[2] * 0.2],
        [p[0] * 0.25 + q[0] * 0.75, Math.max(p[1], q[1]) + up * 0.7, p[2] * 0.25 + q[2] * 0.75],
        q
      ],
      0.017,
      0.017,
      c,
      { per: 8 }
    );
  const top = (i, s) => [P[i][0] + s * 0.19, P[i][1] + 0.46, P[i][2] + 0.09];
  for (const [i, j, s, c, u] of [
    [13, 9, 1, '#b8404a', 0.2],
    [13, 12, -1, RUBBER, 0.24],
    [10, 12, 1, '#b8404a', 0.16],
    [9, 11, -1, RUBBER, 0.15],
    [11, 6, 1, '#b8404a', 0.12],
    [12, 8, 1, '#b8404a', 0.14]
  ]) {
    lead(top(i, s), top(j, s), c, u);
    for (const k of [i, j]) {
      const t = top(k, s);
      b.beam([t[0], t[1] - 0.03, t[2]], [t[0] + 0.05, t[1] + 0.09, t[2] + 0.05], 0.022, c, { r2: 0.012, seg: 7 });
    }
  }
  b.tube([top(8, 1), [1.0, 0.9, 0.7], [1.15, 0.05, 0.85], [1.7, 0.03, 0.8]], 0.022, 0.022, RUBBER, { per: 8 });
  S.show(b);
  let on = false,
    k = 0;
  const api = {
    root: S.root,
    spot: S.near(1.5),
    solid: { x: o.x, z: o.z, hx: 0.9, hz: 0.72, a: o.a || 0, y0: o.y - 1, y1: o.y + 1.15 },
    power(w) {
      if (w && !on) k = 2;
      on = !!w;
    },
    step(dt) {
      k += ((on ? 1 : 0) - k) * (1 - Math.exp(-dt * 1.5));
    },
    draw(dot, T) {
      if (k < 0.02) return;
      dot(S.w(0.21, 1.66, 0.09), 0.5 + 0.3 * k, 0.65, 0.9, 1, Math.min(1, k) * 0.7);
      // a spark jumps between two posts now and then
      const t = (T * 0.7) % 1;
      if (t < 0.1) dot(S.w(-0.11, 1.22, -0.1), 0.9 * (1 - t * 10), 0.75, 0.92, 1, 0.9);
    }
  };
  return api;
}
