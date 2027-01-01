// The slingshot, and what it is for: pots to smash, painted eyes to hit, and the mosslings, who hide behind small puzzles and come to sit by the campfire once you have found them.
import * as THREE from 'three';
import { Build } from './models.js';
import { crowd } from './pace.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  UP = V(0, 1, 0);
// where the eyes are nailed up: place, and which way they look
const EYES = [
  [-27.85, 4.78, -34.3, -0.96, -0.28],
  [-41.08, 3.32, 3.8, 0.18, 0.98],
  [-16.03, 2.86, 22.19, -0.97, -0.23],
  [20.56, 3.84, 1.45, 0.92, 0.39],
  [47.94, 3.43, 11.45, -0.99, 0.12],
  [33.19, 3.07, -10.14, 0.26, -0.97],
  [42.81, 3.44, -11.93, -0.06, -1],
  [-51.66, 3.67, 77.53, 0.52, 0.85],
  [19.71, 4.92, 21.55, -0.94, -0.35],
  [-51.01, 3.7, 95.69, -0.93, -0.36],
  [-29.64, 4.02, 96.01, 0.5, -0.86],
  [10.57, 3.28, 58.58, -0.99, -0.13]
];
// the mosslings: a ring to jump into, pods to pop, or a light to race
const MOSS = [
  ['ring', -5.1, 3.2],
  ['ring', -34.5, -31],
  ['ring', -8.8, 65.1],
  ['ring', 77.4, 19.7],
  ['pods', 20.1, 33],
  ['pods', -35.4, -1],
  ['pods', 62.8, 19.4],
  ['pods', 28.8, 86],
  ['dash', -5.5, -14.3, -12.9, -1.5],
  ['dash', 39.5, 7.7, 48, 29.6],
  ['dash', -37.9, 40.4, -24.2, 33.3],
  ['dash', 15.6, 103.8, 5.4, 88.4]
];
const POTS = [
  [1.2, 2.9, 3],
  [-4.3, -20.5, 3],
  [35.2, 15.4, 3],
  [11.6, 47.4, 3],
  [-23.6, -10.3, 2],
  [-27.8, -4.8, 2],
  [-37.3, -22.4, 3],
  [41.2, -23.8, 3],
  [24.2, 77.2, 3],
  [7.8, 102, 3],
  [33.3, 95.2, 2],
  [-3.3, 82.8, 3],
  [68.3, 46.2, 3],
  [84.4, 11.4, 3],
  [69.4, 23.6, 2],
  [90.2, 50.7, 3]
];
const DECKS = [
  [3.7, 12.7, 1],
  [9.7, 21.7, 1],
  [13.5, 1.5, 0.9],
  [-32.3, 18.7, 0.95],
  [-17.3, 9.7, 0.95],
  [3.7, -14.3, 0.95]
];
export const GEAR = [
  ['triple', 'Three at once', 'Every shot sends three seeds.', 40],
  ['ember', 'Ember seeds', 'Hit a dark lantern and one of your fireflies goes with the shot.', 30],
  ['spring', 'Spring soles', 'Jump twice as high.', 50]
];
export const MOSSN = MOSS.length,
  EYEN = EYES.length;
const SPEED = 52,
  G0 = 12,
  DRAW = 0.42;
export function makeWilds(X) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    q = new THREE.Quaternion(),
    m4 = new THREE.Matrix4(),
    one = V(1, 1, 1),
    R = (
      s => () =>
        (s = (s * 16807) % 2147483647) / 2147483647
    )(4711);
  const inst = (b, n, big) => {
      const g = b.finish(0.03).geo,
        m = new THREE.InstancedMesh(g, W.lit, n);
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.userData.always = true;
      {
        const c = crowd(m, n, [], { reach: 1.2, tiny: 0.004 });
        m.setMatrixAt = (i, M) => M.toArray(c.at, i * 16);
      }
      if (big) m.castShadow = true;
      scene.add(m);
      return m;
    },
    lathe = (pts, n) =>
      new THREE.LatheGeometry(
        new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(small ? 14 : 18),
        n
      ).toNonIndexed(),
    hideAt = (m, i) => m.setMatrixAt(i, m4.makeScale(0, 0, 0));
  const put = (m, i, p, qt, s) => m.setMatrixAt(i, m4.compose(p, qt, typeof s === 'number' ? t2.set(s, s, s) : s));
  const floor = (x, z, y = 6) => W.below(x, y, z).y;
  // ---- clay pots with a painted band
  const potB = new Build(8101);
  potB.mt = 1;
  {
    const N = small ? 18 : 24;
    potB.add(
      lathe(
        [
          [0.02, 0],
          [0.19, 0.01],
          [0.3, 0.14],
          [0.345, 0.32],
          [0.27, 0.5],
          [0.17, 0.585],
          [0.2, 0.65],
          [0.225, 0.67]
        ],
        N
      ),
      '#b5623a',
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.06
    );
    potB.add(
      new THREE.TorusGeometry(0.212, 0.025, 8, N).rotateX(Math.PI / 2).toNonIndexed(),
      '#8c4527',
      [0, 0.668, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.04
    );
    potB.add(
      lathe(
        [
          [0.337, 0.245],
          [0.351, 0.29],
          [0.353, 0.34],
          [0.334, 0.39]
        ],
        N
      ),
      '#e8d9b4',
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.05
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      potB.blob(0.034, '#3f8f86', Math.cos(a) * 0.352, 0.315, Math.sin(a) * 0.352, [1, 1.25, 1], { vary: 0 });
    }
    potB.cyl(0.17, 0.15, 0.02, '#2a1710', 0, 0.6, 0);
  }
  const pots = [];
  for (const [x, z, n] of POTS)
    for (let i = 0; i < n; i++) {
      const a = R() * 2 + i * 2.1,
        r = n > 1 ? 0.5 + R() * 0.12 : 0,
        X1 = x + Math.cos(a) * r,
        Z1 = z + Math.sin(a) * r;
      pots.push({ x: X1, z: Z1, s: 0.85 + R() * 0.5, a: R() * 6 });
    }
  for (const [x, z, o] of DECKS)
    for (const s of [0, 1])
      pots.push({ x: x + o * 0.8, z: z + (s ? 0.55 : -0.2), s: 0.8 + s * 0.25, a: R() * 6, deck: 1 });
  const potM = inst(potB, pots.length);
  pots.forEach((o, i) => {
    const y = floor(o.x, o.z);
    o.p = V(o.x, y - 0.02, o.z);
    o.c = V(o.x, y + 0.33 * o.s, o.z);
    o.ok = y > -0.4;
    o.back = 0;
    q.setFromAxisAngle(UP, o.a);
    o.q = q.clone();
    o.ok ? put(potM, i, o.p, o.q, o.s) : hideAt(potM, i);
  });
  // ---- painted eyes
  const eyeB = new Build(8102);
  eyeB.mt = 1;
  {
    const N = small ? 22 : 40,
      d = (r, h, c, z, sx = 1, x = 0) =>
        eyeB.add(
          new THREE.CylinderGeometry(r * 0.94, r, h, N).rotateX(Math.PI / 2).toNonIndexed(),
          c,
          [x, 0, z],
          [0, 0, 0],
          [sx, 1, 1],
          0,
          0,
          0.05
        );
    d(0.43, 0.09, '#5b3a22', 0.045);
    d(0.37, 0.03, '#f1e6c9', 0.1);
    d(0.25, 0.025, '#f0a81c', 0.118);
    d(0.19, 0.02, '#15100d', 0.131, 0.42);
    eyeB.blob(0.035, '#fffaf0', -0.1, 0.1, 0.135, [1, 1, 0.4], { vary: 0 });
    for (const a of [0.8, 2.35, 3.95, 5.5])
      eyeB.blob(0.022, '#a7a29a', Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.085, [1, 1, 0.6], { vary: 0 });
  }
  const eyeM = inst(eyeB, EYEN),
    eyes = EYES.map(([x, y, z, a, b]) => ({
      p: V(x + a * 0.02, y, z + b * 0.02),
      n: V(a, 0, b).normalize(),
      q: new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(a, b)),
      t: -1,
      v: V(),
      c: V(x + a * 0.12, y, z + b * 0.12)
    }));
  // ---- the mosslings
  const mossB = new Build(8103);
  mossB.mt = 1;
  {
    const o = { vary: 0.08 };
    mossB.blob(0.2, '#6f9a3a', 0, 0.2, 0, [1, 1.08, 0.95], o);
    mossB.blob(0.15, '#f3e7c6', 0, 0.2, 0.085, [0.95, 0.88, 0.78], { vary: 0.02 });
    mossB.add(
      lathe(
        [
          [0.0, 0.5],
          [0.03, 0.47],
          [0.1, 0.435],
          [0.2, 0.35],
          [0.225, 0.29],
          [0.2, 0.275],
          [0.02, 0.28]
        ],
        small ? 18 : 30
      ),
      '#8a5530',
      [0, 0, 0],
      [-0.12, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.08
    );
    mossB.tube(
      [
        [0, 0.47, -0.05],
        [0.01, 0.55, -0.06],
        [0.05, 0.62, -0.05]
      ],
      0.017,
      0.01,
      '#5d3a1f'
    );
    mossB.blob(0.075, '#a4cf4b', 0.11, 0.64, -0.04, [1.25, 0.28, 0.7], o);
    for (const s of [-1, 1]) {
      mossB.blob(0.026, '#14100d', s * 0.062, 0.215, 0.2, [1, 1.35, 0.6], { vary: 0 });
      mossB.blob(0.02, '#e98a76', s * 0.1, 0.165, 0.178, [1.2, 0.7, 0.5], { vary: 0 });
      mossB.blob(0.055, '#5f8832', s * 0.09, 0.03, 0.04, [1, 0.7, 1.3], o);
      mossB.blob(0.045, '#6f9a3a', s * 0.2, 0.19, 0.03, [0.8, 1.4, 0.9], o);
    }
  }
  const mossM = inst(mossB, MOSSN);
  // ---- what gives them away: a ring of caps, a little pinwheel, a stump with a light in it
  const capB = new Build(8104);
  capB.mt = 1;
  capB.add(
    lathe(
      [
        [0.035, 0],
        [0.03, 0.1],
        [0.028, 0.17]
      ],
      12
    ),
    '#eadcc0'
  );
  capB.add(
    lathe(
      [
        [0, 0.25],
        [0.06, 0.24],
        [0.115, 0.195],
        [0.125, 0.165],
        [0.03, 0.172]
      ],
      small ? 14 : 22
    ),
    '#c9553f',
    [0, 0, 0],
    [0, 0, 0],
    [1, 1, 1],
    0,
    0.5,
    0.08
  );
  for (const [a, r] of [
    [0, 0.05],
    [2.2, 0.07],
    [4.2, 0.065]
  ])
    capB.blob(0.014, '#fff1dc', Math.cos(a) * r, 0.235 - r * 0.25, Math.sin(a) * r, [1, 0.6, 1], { vary: 0 });
  const rings = MOSS.filter(m => m[0] === 'ring'),
    capM = inst(capB, rings.length * 9);
  rings.forEach((m, k) => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + R() * 0.2,
        x = m[1] + Math.cos(a) * 0.95,
        z = m[2] + Math.sin(a) * 0.95;
      put(
        capM,
        k * 9 + i,
        tmp.set(x, floor(x, z) - 0.01, z),
        q.setFromEuler(new THREE.Euler((R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3)),
        0.9 + R() * 0.6
      );
    }
  });
  const stakeB = new Build(8105);
  stakeB.mt = 1;
  stakeB.cyl(0.028, 0.035, 1.15, '#6b4a2c', 0, 0.57, 0, [0, 0, 0], { seg: 10 });
  stakeB.blob(0.04, '#e8d9b4', 0, 1.1, 0.07, [1, 1, 1], { vary: 0 });
  const vaneB = new Build(8106);
  vaneB.mt = 1;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      c = ['#e2533f', '#f0b83c', '#3f9f94', '#e88ab8'][i];
    vaneB.blob(
      0.13,
      c,
      Math.cos(a) * 0.17,
      Math.sin(a) * 0.17,
      0,
      [Math.abs(Math.cos(a)) * 0.55 + 0.6, Math.abs(Math.sin(a)) * 0.55 + 0.6, 0.16],
      { vary: 0.04 }
    );
  }
  const podsAt = MOSS.filter(m => m[0] === 'pods'),
    stakeM = inst(stakeB, podsAt.length),
    vaneM = inst(vaneB, podsAt.length);
  const podB = new Build(8107);
  podB.mt = 1;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    podB.blob(0.19, i % 2 ? '#e8892c' : '#f0a03a', Math.cos(a) * 0.125, 0, Math.sin(a) * 0.125, [1, 1.5, 1], {
      glow: 0.55,
      vary: 0.05
    });
  }
  for (let i = 0; i < 5; i++)
    podB.blob(0.09, '#6f9a3a', Math.cos(i * 1.257) * 0.1, 0.32, Math.sin(i * 1.257) * 0.1, [1.1, 0.35, 1.1], {
      vary: 0.1
    });
  podB.tube(
    [
      [0, 0.32, 0],
      [0.02, 0.44, 0],
      [0.06, 0.5, 0]
    ],
    0.018,
    0.01,
    '#5d6b2a'
  );
  const podM = inst(podB, 3),
    stumpB = new Build(8108);
  stumpB.mt = 1;
  stumpB.add(
    lathe(
      [
        [0.3, 0],
        [0.24, 0.08],
        [0.2, 0.2],
        [0.2, 0.34],
        [0.215, 0.37],
        [0.17, 0.375]
      ],
      small ? 16 : 26
    ),
    '#6b4b30',
    [0, 0, 0],
    [0, 0, 0],
    [1, 1, 1],
    0,
    0,
    0.14
  );
  stumpB.cyl(0.175, 0.175, 0.02, '#d9b98a', 0, 0.36, 0);
  stumpB.blob(0.1, '#7ea23f', 0.17, 0.12, 0.12, [1.2, 0.5, 1], { vary: 0.12 });
  stumpB.blob(0.08, '#ffe08a', 0, 0.38, 0, [1, 0.6, 1], { glow: 1, vary: 0 });
  const dashes = MOSS.filter(m => m[0] === 'dash'),
    stumpM = inst(stumpB, dashes.length);
  dashes.forEach((m, i) =>
    put(stumpM, i, tmp.set(m[1], floor(m[1], m[2]) - 0.02, m[2]), q.setFromAxisAngle(UP, i * 2), 1.25)
  );
  podsAt.forEach((m, i) => put(stakeM, i, tmp.set(m[1], floor(m[1], m[2]) - 0.05, m[2]), q.identity(), 1));
  const list = MOSS.map((m, i) => {
    const y = floor(m[1], m[2]);
    return {
      i,
      kind: m[0],
      p: V(m[1], y, m[2]),
      to: m[3] !== undefined ? V(m[3], floor(m[3], m[4]), m[4]) : null,
      pop: 0,
      air: 0
    };
  });
  let trial = null,
    seat = MOSS.map((_, i) => {
      const a = 0.5 + (i / MOSSN) * TAU,
        r = 2.55 + (i % 2) * 0.5,
        x = X.camp.x + Math.cos(a) * r,
        z = X.camp.z + Math.sin(a) * r;
      return { p: V(x, floor(x, z), z), a: Math.atan2(X.camp.x - x, X.camp.z - z), hop: 0, k: 0 };
    });
  const pods = [0, 1, 2].map(i => ({ p: V(), h: V(), a: 0, on: 0, o: i * 2.1 }));
  // ---- bits that fly when something breaks
  const bitB = new Build(8109);
  bitB.mt = 1;
  bitB.blob(0.085, '#b5623a', 0, 0, 0, [1.15, 0.9, 0.28], { vary: 0.2 });
  const capsB = new Build(8110);
  capsB.mt = 1;
  capsB.cyl(0.085, 0.1, 0.045, '#e8b64a', 0, 0, 0, [0, 0, 0], { seg: 20 });
  capsB.cyl(0.07, 0.07, 0.05, '#c9402f', 0, 0.004, 0, [0, 0, 0], { seg: 20 });
  const BN = small ? 40 : 90,
    bitM = inst(bitB, BN),
    bits = Array.from({ length: BN }, () => ({ on: 0, p: V(), v: V(), q: new THREE.Quaternion(), w: V(), t: 0, s: 1 }));
  let bi = 0;
  const CN = 24,
    coinM = inst(capsB, CN),
    coins = Array.from({ length: CN }, () => ({ on: 0, p: V(), v: V(), t: 0, o: R() * 6 }));
  let ci = 0;
  const burst = (p, n, s = 1, up = 3) => {
      for (let i = 0; i < n; i++) {
        const b = bits[bi++ % BN],
          a = R() * TAU,
          v = 1 + R() * 3;
        b.on = 1;
        b.t = 0;
        b.s = s * (0.6 + R() * 0.9);
        b.p.copy(p);
        b.v.set(Math.cos(a) * v, up * (0.5 + R()), Math.sin(a) * v);
        b.w.set(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(18);
      }
    },
    pay = (p, n) => {
      if (X.twice()) n *= 2;
      if (X.extra()) n++;
      for (let i = 0; i < n; i++) {
        const c = coins[ci++ % CN],
          a = R() * TAU;
        if (c.on) bank(1);
        c.on = 1;
        c.t = 0;
        c.p.copy(p);
        c.v.set(Math.cos(a) * 1.7, 4 + R() * 1.5, Math.sin(a) * 1.7);
      }
    };
  let bankT = 0;
  const bank = n => {
    G().caps = (G().caps || 0) + n;
    bankT = 0.4;
    X.hud();
    X.gain(n);
  };
  // ---- the slingshot itself
  const forkB = new Build(8111);
  forkB.mt = 1;
  {
    forkB.tube(
      [
        [0, -0.3, 0],
        [0, -0.12, 0],
        [0, 0, 0]
      ],
      0.042,
      0.036,
      '#7a4b2a',
      { per: 4 }
    );
    for (const s of [-1, 1]) {
      forkB.tube(
        [
          [0, -0.02, 0],
          [s * 0.07, 0.05, 0],
          [s * 0.135, 0.14, 0],
          [s * 0.145, 0.27, 0]
        ],
        0.036,
        0.025,
        '#8a5833',
        { per: 5 }
      );
      forkB.cyl(0.034, 0.034, 0.05, '#c9402f', s * 0.145, 0.225, 0, [0, 0, 0], { seg: 12 });
    }
    for (let i = 0; i < 4; i++)
      forkB.cyl(0.049, 0.049, 0.026, i % 2 ? '#e8d9b4' : '#3f8f86', 0, -0.24 + i * 0.032, 0, [0, 0, 0], { seg: 14 });
  }
  const fork = new THREE.Mesh(forkB.finish(0.03).geo, W.held);
  fork.frustumCulled = false;
  fork.visible = false;
  fork.userData.always = true;
  scene.add(fork);
  const bandG = new THREE.CylinderGeometry(0.011, 0.011, 1, 8).translate(0, 0.5, 0),
    bandMt = new THREE.MeshBasicMaterial({ color: '#3a1512' }),
    bands = [0, 1].map(() => {
      const m = new THREE.Mesh(bandG, bandMt);
      m.frustumCulled = false;
      m.visible = false;
      scene.add(m);
      return m;
    });
  // ---- what you have bought is bolted, strapped and wired onto it, and what you load is what you see
  const bolt1 = (b, x, y, z, r = [0, 0, 0], k = 1) => {
    b.mt = 4;
    b.cyl(0.016 * k, 0.016 * k, 0.11 * k, '#b9b0a4', x, y, z, r, { seg: 8 });
    const u = new THREE.Vector3(0, 0.06 * k, 0).applyEuler(new THREE.Euler(...r));
    b.cyl(0.034 * k, 0.034 * k, 0.026 * k, '#d3cabb', x + u.x, y + u.y, z + u.z, r, { seg: 6 });
  };
  const ADD = {
      bolts(b) {
        b.mt = 4;
        for (const s of [-1, 1]) {
          b.box(0.064, 0.215, 0.022, '#aeb9c0', s * 0.143, 0.18, 0.036, [0, 0, s * -0.05], { bevel: 0.006, vary: 0.1 });
          b.box(0.064, 0.215, 0.022, '#c8703a', s * 0.143, 0.18, -0.036, [0, 0, s * -0.05], {
            bevel: 0.006,
            vary: 0.12
          });
          for (const y of [0.12, 0.235]) {
            bolt1(b, s * 0.143, y, 0.045, [Math.PI / 2, 0, 0], 1.1);
            bolt1(b, s * 0.143, y, -0.045, [-Math.PI / 2, 0, 0], 1.1);
          }
          b.cyl(0.05, 0.05, 0.055, '#e2b04a', s * 0.146, 0.29, 0, [0, 0, 0], { seg: 6 });
          b.cyl(0.03, 0.03, 0.03, '#8f99a0', s * 0.146, 0.325, 0, [0, 0, 0], { seg: 12 });
          b.box(0.11, 0.045, 0.02, '#8f99a0', s * 0.075, 0.05, 0.04, [0, 0, s * 0.78], { bevel: 0.006 });
        }
        b.cyl(0.05, 0.05, 0.05, '#9aa3a8', 0, -0.06, 0, [0, 0, 0], { seg: 18 });
        b.cyl(0.054, 0.054, 0.018, '#c8862f', 0, -0.285, 0, [0, 0, 0], { seg: 18 });
        bolt1(b, 0, -0.06, 0.055, [Math.PI / 2, 0, 0], 0.9);
        b.mt = 8;
        for (let i = 0; i < 4; i++)
          b.add(
            new THREE.TorusGeometry(0.05, 0.011, 6, 16).rotateX(Math.PI / 2).toNonIndexed(),
            '#26242a',
            [0, -0.215 + i * 0.023, 0],
            [(R() - 0.5) * 0.2, 0, (R() - 0.5) * 0.2],
            [1, 1, 1]
          );
      },
      triple(b) {
        b.mt = 2;
        b.tube(
          [
            [-0.2, 0.285, -0.01],
            [0, 0.31, -0.02],
            [0.2, 0.285, -0.01]
          ],
          0.019,
          0.019,
          '#e0b23c',
          { per: 5 }
        );
        for (const s of [-1, 0, 1]) {
          b.mt = 7;
          b.cyl(
            0.03,
            0.022,
            0.03,
            ['#d8402f', '#f0b83a', '#3f9a94'][s + 1],
            s * 0.1,
            0.315 - Math.abs(s) * 0.007,
            -0.015,
            [0, 0, 0],
            { seg: 14 }
          );
          b.mt = 5;
          for (let i = 0; i < 2; i++)
            b.add(
              new THREE.TorusGeometry(0.03, 0.008, 5, 12).toNonIndexed(),
              '#e8d9b4',
              [s * 0.195, 0.285 + i * 0.012, 0],
              [0, Math.PI / 2, 0],
              [1, 1, 1]
            );
        }
        for (const s of [-1, 1]) {
          b.mt = 1;
          b.blob(0.03, ['#3f9a94', '', '#d8402f'][s + 1], s * 0.225, 0.285, -0.01, [1, 1, 1], { vary: 0 });
          b.mt = 6;
          b.tube(
            [
              [s * 0.225, 0.28, -0.01],
              [s * 0.25, 0.2, 0.01],
              [s * 0.235, 0.12, 0.02]
            ],
            0.006,
            0.004,
            '#e8d9b4',
            { per: 3 }
          );
          b.add(
            new THREE.ConeGeometry(0.022, 0.1, 6).toNonIndexed(),
            ['#3f9a94', '', '#d8402f'][s + 1],
            [s * 0.235, 0.08, 0.02],
            [Math.PI, 0, 0],
            [1, 1, 0.3]
          );
        }
      },
      ember(b) {
        b.mt = 4;
        b.cyl(0.052, 0.046, 0.11, '#6a5a50', 0, -0.13, 0.078, [0, 0, 0], { seg: 18, vary: 0.12 });
        for (const y of [-0.18, -0.08])
          b.add(
            new THREE.TorusGeometry(0.052, 0.007, 5, 18).rotateX(Math.PI / 2).toNonIndexed(),
            '#a8623a',
            [0, y, 0.078],
            [0, 0, 0],
            [1, 1, 1]
          );
        b.mt = 1;
        for (let i = 0; i < 7; i++)
          b.blob(
            0.018,
            i % 2 ? '#ff7a1e' : '#ffc04a',
            Math.cos(i * 0.9) * 0.03,
            -0.075 + (i % 3) * 0.006,
            0.078 + Math.sin(i * 0.9) * 0.03,
            [1, 0.8, 1],
            { glow: 1.3, vary: 0 }
          );
        for (let i = 0; i < 5; i++) {
          const a = -0.9 + i * 0.45;
          b.blob(
            0.011,
            '#ff8a2a',
            Math.sin(a) * 0.05,
            -0.135 + (i % 2) * 0.03,
            0.078 + Math.cos(a) * 0.05,
            [1, 1.5, 0.6],
            { glow: 1.3, vary: 0 }
          );
        }
        b.mt = 4;
        b.beam([0, -0.03, 0.035], [0, -0.085, 0.11], 0.006, '#3a3430', { seg: 5 });
        b.beam([0, -0.19, 0.03], [0, -0.19, 0.08], 0.008, '#3a3430', { seg: 5 });
      }
    },
    LOOT = {
      seed: b => {
        b.mt = 1;
        b.blob(0.045, '#ffd98a', 0, 0, 0, [1, 1, 1], { glow: 0.8, vary: 0 });
      },
      bolts: b => bolt1(b, 0, -0.02, 0, [0, 0, 0], 1.15),
      ember: b => {
        b.mt = 1;
        b.blob(0.045, '#ff7a1e', 0, 0, 0, [1, 1, 1], { glow: 1.4, vary: 0 });
        b.blob(0.03, '#ffe08a', 0, 0.012, 0.018, [1, 1, 1], { glow: 1.6, vary: 0 });
      }
    };
  const part = (f, n) => {
      const b = new Build(n);
      f(b);
      const m = new THREE.Mesh(b.finish(0.03).geo, W.held);
      m.frustumCulled = false;
      m.visible = false;
      m.userData.always = true;
      scene.add(m);
      return m;
    },
    adds = Object.fromEntries(Object.entries(ADD).map(([k, f], i) => [k, part(f, 8120 + i)])),
    loot = Object.fromEntries(
      Object.entries(LOOT).map(([k, f], i) => [k, [0, 1, 2].map(j => part(f, 8130 + i * 3 + j))])
    ),
    pouch = part(b => {
      b.mt = 5;
      b.add(
        new THREE.SphereGeometry(0.07, 16, 8, 0, TAU, 0, 1.25).rotateX(-Math.PI / 2).toNonIndexed(),
        '#8a4f2a',
        [0, 0, -0.045],
        [0, 0, 0],
        [1.35, 0.8, 1]
      );
      b.mt = 1;
      for (const s of [-1, 1]) b.blob(0.014, '#d9b25a', s * 0.078, 0, -0.005, [1, 1, 1], { vary: 0 });
    }, 8119);
  const has = { bolts: () => X.bolts(), triple: () => use('triple'), ember: () => use('ember') },
    kind = () => (has.bolts() ? 'bolts' : has.ember() ? 'ember' : 'seed');
  const boltS = new Build(8118);
  bolt1(boltS, 0, -0.03, 0, [0, 0, 0], 2.1);
  const seedB = new Build(8112);
  seedB.mt = 1;
  seedB.blob(0.1, '#ffd98a', 0, 0, 0, [1, 1, 1], { glow: 1, vary: 0 });
  const SN = 12,
    seedM = inst(seedB, SN),
    boltM = inst(boltS, SN),
    shots = Array.from({ length: SN }, () => ({ on: 0, p: V(), v: V(), t: 0, e: 0 }));
  let si = 0;
  const HIP = { cat: [0.62, 0.1, 0.1, 1.35], fox: [0.62, 0.1, 0.1, 1.35], gas: [0.62, 0.1, 0.1, 1.35] },
    q3 = new THREE.Quaternion();
  let new1 = 0,
    glow = null;
  const own = id => (G().gear || []).includes(id),
    use = id => own(id) && !(G().off || []).includes(id),
    S = { k: 0, pull: 0, held: false, cool: 0, hits: 0, last: '' };
  const handL = V(),
    handR = V(),
    hand = (i, out) => {
      const k = kids.kid;
      if (!k) return out.copy(me.p);
      k.m.updateMatrixWorld();
      const J = k.R.J[i],
        e = k.R.E[i === 7 ? 'tipL' : 'tipR'];
      return out.copy(J).lerp(e, 0.55).applyMatrix4(k.R.bones[i]).applyMatrix4(k.m.matrixWorld);
    };
  // everything a seed can hit, nearest first. help: how generous the aim is
  function* marks() {
    for (const o of pots) if (o.ok && o.back <= 0) yield [o.c, 0.36 * o.s, () => smash(o)];
    for (let i = 0; i < EYEN; i++)
      if (!(G().eyes || []).includes(i) && eyes[i].t < 0) yield [eyes[i].c, 0.46, () => eye(i)];
    for (const o of pods) if (o.on) yield [o.p, 0.42, () => pop(o)];
    yield* X.marks(use('ember'));
    for (const a of W.props)
      if (a.aim && a.c.distanceToSquared(me.p) < 2500) yield [a.c, a.r, () => ring(a, a.c, lastV), a, 1];
  }
  const lastV = V();
  // ---- things that are simply there: they ring, rattle, hop, and some had a cap tucked away
  const SND = [
      [/^(can|bucket|barrel|drums|tele|scrap|pipe|car-|icecream|fence)/, 'tin'],
      [/^(chime|paper|lantern-g|caps)/, 'chime'],
      [/^(laundry|bunting|hyacinth|herb)/, 'soft'],
      [/./, 'wood']
    ],
    rung = [],
    M1 = new THREE.Matrix4(),
    M2 = new THREE.Matrix4(),
    IQ = new THREE.Quaternion(),
    loc = V(),
    small1 = /^(can|bucket|sign-|chime|basket|caps-bowl|paper|laundry|crate-pink)/;
  for (const a of W.props) {
    const B = a.B,
      c = B.getCenter(V());
    a.snd = SND.find(([r]) => r.test(a.k))[1];
    a.c = c.applyMatrix4(a.M);
    const sx = (B.max.x - B.min.x) * a.o.s,
      sy = (B.max.y - B.min.y) * a.o.s,
      sz = (B.max.z - B.min.z) * a.o.s;
    a.tall = sy;
    a.r = cl(Math.max(sx, sy, sz) * 0.42, 0.26, 0.95);
    a.aim = small1.test(a.k);
    a.inv = a.M.clone().invert();
    a.t = 9;
  }
  const propAt = p =>
    W.props.find(a => {
      if (a.c.distanceToSquared(p) > 90) return false;
      loc.copy(p).applyMatrix4(a.inv);
      const B = a.B,
        e = 0.3 / a.o.s;
      return (
        loc.x > B.min.x - e &&
        loc.x < B.max.x + e &&
        loc.y > B.min.y - e &&
        loc.y < B.max.y + e &&
        loc.z > B.min.z - e &&
        loc.z < B.max.z + e
      );
    });
  // a hidden cap now and then, never twice in a row from the same place
  const lucky = new Map(),
    treat = (key, p, odds, n = 1) => {
      const t = performance.now() / 1000;
      if ((lucky.get(key) ?? -999) > t - 90) return false;
      lucky.set(key, t);
      if (R() > odds) return false;
      pay(p, n);
      return true;
    };
  function ring(a, p, v) {
    a.t = 0;
    a.ax = V(v ? v.z : 1, 0, v ? -v.x : 0);
    if (a.ax.lengthSq() < 0.01) a.ax.set(1, 0, 0);
    a.ax.normalize();
    if (!rung.includes(a)) rung.push(a);
    X.ping(a.snd);
    burst(p, a.snd === 'soft' ? 2 : 4, 0.4, 2);
    treat(a, p, 0.7);
  }
  function shake(dt) {
    for (let i = rung.length - 1; i >= 0; i--) {
      const a = rung[i];
      a.t += dt;
      const end = a.t > 1.8,
        k = end ? 0 : Math.exp(-a.t * 3.2),
        ang = (a.tall < 0.9 ? 0.5 : cl(0.34 / a.tall, 0.008, 0.2)) * k * Math.sin(a.t * (a.tall < 0.9 ? 15 : 19)),
        hop = a.tall < 0.9 && !end ? Math.abs(Math.sin(a.t * 6.5)) * 0.55 * Math.exp(-a.t * 2.6) : 0,
        b = a.o;
      M1.makeTranslation(-b.x, -b.y, -b.z)
        .premultiply(M2.makeRotationFromQuaternion(IQ.setFromAxisAngle(a.ax, ang)))
        .premultiply(M2.makeTranslation(b.x, b.y + hop, b.z));
      a.m.setMatrixAt(a.i, end ? a.M : M1.multiply(a.M));
      a.m.instanceMatrix.needsUpdate = true;
      if (end) rung.splice(i, 1);
    }
  }
  const TREE = /^(oak|e-oak|birch|pine|spruce|cypress|mangrove|willow|sapling|dead-tree|e-deadtree|snag)/,
    trees = W.items.filter(o => TREE.test(o.k));
  function landed(p, v) {
    const a = propAt(p);
    if (a) {
      ring(a, p, v);
      return true;
    }
    let t = null,
      bd = 2.6;
    for (const o of trees) {
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (d < bd) {
        bd = d;
        t = o;
      }
    }
    if (t && p.y > W.heightAt(p.x, p.z) + 0.4) {
      X.ping('tree');
      X.shed(p);
      treat(t, p, 0.45);
      return true;
    }
    return false;
  }
  function smash(o) {
    o.back = 1;
    hideAt(potM, pots.indexOf(o));
    potM.instanceMatrix.needsUpdate = true;
    burst(o.c, small ? 7 : 13, o.s);
    snd.snap(0.35);
    X.tell('pot');
    snd.note(4 + Math.floor(R() * 4), 0.05, 0.5);
    pay(o.c, 1 + Math.floor(R() * 2.4));
    if (!G().told.pot) {
      G().told.pot = 1;
      say('Bottle caps! The Burukatz machine in the relic field takes them.', 6);
    }
  }
  function eye(i) {
    const o = eyes[i],
      g = G();
    (g.eyes ||= []).push(i);
    X.tell('eye');
    o.t = 0;
    o.v.copy(o.n).multiplyScalar(2.4).setY(3.2);
    snd.snap(0.5);
    snd.chord([3, 6, 8], 0.06, 0.1);
    pay(o.c, 5);
    const n = g.eyes.length;
    say(
      n === EYEN
        ? 'That was the last painted eye. Nobody is watching the camp now.'
        : `A painted eye! ${n} of ${EYEN} found.`,
      4
    );
    if (n === EYEN) pay(o.c, 15);
    X.store();
    X.hud();
  }
  function pop(o) {
    o.on = 0;
    burst(o.p, 8, 0.7, 2);
    snd.pop(0.6);
    snd.note(5 + pods.filter(q => !q.on).length, 0.09, 0.8);
    if (trial && trial.kind === 'pods' && pods.every(q => !q.on)) found(trial.m);
  }
  function found(m) {
    const g = G();
    if ((g.moss ||= []).includes(m.i)) return;
    trial = null;
    g.moss.push(m.i);
    m.pop = 0.001;
    snd.chord([0, 4, 7, 9, 11], 0.08, 0.08);
    pay(tmp.copy(m.p).setY(m.p.y + 0.6), 8);
    const n = g.moss.length;
    say(
      n === 1
        ? 'A mossling! It was hiding. It says it will wait for you by the big campfire.'
        : n === MOSSN
          ? 'That is every mossling. Go and see who is sitting by the campfire.'
          : `A mossling! ${n} of ${MOSSN}.`,
      6
    );
    X.store();
    X.hud();
  }
  // the paint belt: what you hit goes off in colour
  const PC = [
      [1, 0.28, 0.4],
      [1, 0.74, 0.18],
      [0.2, 0.78, 0.7],
      [0.5, 0.36, 1],
      [1, 0.5, 0.16],
      [0.28, 0.66, 1]
    ],
    splats = [];
  let pn = 0;
  const splat = p => {
    const c = PC[pn++ % 6],
      d = PC[pn % 6];
    splats.push({
      p: p.clone(),
      t: 0,
      b: Array.from({ length: small ? 14 : 24 }, (_, i) => ({
        c: i % 3 ? c : d,
        r: 0.35 + R() * 0.5,
        v: V(R() - 0.5, R() * 0.9 - 0.1, R() - 0.5)
          .normalize()
          .multiplyScalar(2.2 + R() * 3.2)
      }))
    });
    if (splats.length > 6) splats.shift();
    snd.step('water', 0.8);
  };
  const can = () => kids.on && X.free();
  let camK = 0;
  return {
    S,
    hand,
    shots,
    pots,
    eyes,
    list,
    pods,
    seat,
    own,
    marks,
    get trial() {
      return trial;
    },
    get aimK() {
      return camK;
    },
    smash,
    eye,
    found,
    pay,
    burst,
    treat,
    rung,
    hold() {
      if (!kids.on) {
        say(
          `Only the kids carry a slingshot. Change who you are in the ${X.touch ? 'Workshop: tap Menu' : 'Workshop: press Y'}.`,
          5
        );
        return;
      }
      if (!can()) return;
      S.held = true;
      S.pull = 0;
      if (!G().told.sling) {
        G().told.sling = 1;
        say(X.touch ? 'Drag to aim, lift to shoot.' : 'Aim with the mouse, let go to shoot.', 4);
      }
    },
    release(go = true) {
      if (!S.held) return;
      S.held = false;
      if (go && can() && S.pull > 0.22 && S.cool <= 0) this.fire();
      S.pull = 0;
    },
    // the seed goes exactly where the ring on the screen is, with a little help when you are close
    fire() {
      const o = X.eye(),
        d = X.dir();
      let far = 62,
        goal = null;
      for (let l = 2.5; l < 62; l += 0.5) {
        tmp.copy(o).addScaledVector(d, l);
        if (tmp.y < Math.max(0, W.heightAt(tmp.x, tmp.z)) || (l > 4 && W.collide(tmp, 0.05))) {
          far = l;
          break;
        }
      }
      let aim = o.clone().addScaledVector(d, far),
        best = (X.touch ? 0.075 : 0.032) * (X.paint() ? 1.9 : 1),
        prey = null;
      for (const [p, r, , ob, prop] of marks()) {
        const l = tmp.copy(p).sub(o).dot(d);
        if (l < 2 || l > far + 3.5) continue;
        const miss = Math.max(0, tmp.addScaledVector(d, -l).length() - r) / l + (prop ? 0.006 : 0);
        if (miss < best) {
          best = miss;
          prey = ob || null;
          aim.copy(p);
          goal = p.clone();
        }
      }
      const from = hand(7, V());
      from.y += 0.25;
      const n = use('triple') ? 3 : 1,
        dist = from.distanceTo(aim),
        T = dist / SPEED,
        v = aim.clone().sub(from).divideScalar(Math.max(T, 0.01));
      v.y += 0.5 * G0 * T;
      for (let i = 0; i < n; i++) {
        const s = shots[si++ % SN];
        s.on = 1;
        s.t = 0;
        s.p.copy(from);
        s.v.copy(v).applyAxisAngle(UP, (i === 0 ? 0 : i === 1 ? 1 : -1) * 0.055);
        s.e = use('ember') ? 1 : 0;
        s.b = has.bolts() ? 1 : 0;
        s.goal = i ? null : goal;
        s.prey = i ? null : prey;
      }
      S.cool = 0.22;
      snd.flap(0.25);
      snd.note(9, 0.035, 0.25);
    },
    pick() {
      return S.held;
    },
    tick(dt, T, go) {
      const g = G();
      S.cool = Math.max(0, S.cool - dt);
      if (S.held && !can()) this.release(false);
      S.pull += ((S.held ? 1 : 0) - S.pull) * damp(S.held ? (1 / DRAW) * 2.6 : 30, dt);
      S.k += ((S.held || S.cool > 0 || new1 > 0 ? 1 : 0) - S.k) * damp(11, dt);
      camK += ((S.held ? 1 : X.busy() ? 0.5 : 0) - camK) * damp(S.held ? 9 : 4, dt);
      me.aim = S.held || S.cool > 0.05 || new1 > 0.1 || X.busy();
      me.pull = S.held ? sm(S.pull) : 0;
      if (bankT > 0 && (bankT -= dt) <= 0) X.store();
      // seeds in the air
      shots.forEach((s, i) => {
        if (s.on) {
          s.t += dt;
          const steps = 3;
          if (s.prey)
            for (const [p, , , ob] of marks())
              if (ob === s.prey) {
                if (p.distanceTo(s.goal) < 2.5) {
                  s.p.add(tmp.copy(p).sub(s.goal));
                  s.goal.copy(p);
                }
                break;
              }
          /* a seed keeps its line on something that moves */ for (let j = 0; j < steps && s.on; j++) {
            const h = dt / steps;
            s.v.y -= G0 * h;
            t2.copy(s.p);
            s.p.addScaledVector(s.v, h);
            let hit = null;
            for (const [p, r, f, ob, prop] of marks()) {
              if (prop && s.goal && ob !== s.prey) continue;
              const seg = tmp.copy(s.p).sub(t2),
                L = seg.lengthSq(),
                u = L ? cl(tmp.dot(V().copy(p).sub(t2)) / L) : 0;
              if (V().copy(t2).addScaledVector(V().copy(s.p).sub(t2), u).distanceTo(p) < r + 0.1) {
                hit = f;
                break;
              }
            }
            if (hit) {
              s.on = 0;
              S.hits++;
              if (X.paint()) splat(s.p);
              lastV.copy(s.v).setY(0).normalize();
              hit();
              X.near(s.p, 1);
              break;
            }
            const y = W.heightAt(s.p.x, s.p.z),
              wet = y < -0.04;
            if (
              s.p.y <= Math.max(0, y) ||
              (!(s.goal && s.goal.distanceTo(s.p) < 3.6) && W.collide(tmp.copy(s.p), 0.06))
            ) {
              s.on = 0;
              const low = s.p.y <= Math.max(0, y) + 0.05;
              burst(s.p, 2, 0.35, 1.2);
              if (!landed(s.p, lastV.copy(s.v).setY(0).normalize())) X.near(s.p, 0, low && wet);
              else X.near(s.p, 1);
            }
          }
          if (s.t > 2.5) s.on = 0;
        }
        s.on && !s.b ? put(seedM, i, s.p, q.identity(), 1) : hideAt(seedM, i);
        s.on && s.b
          ? put(boltM, i, s.p, q.setFromEuler(new THREE.Euler(s.t * 31 + i, i * 2, s.t * 9)), 1)
          : hideAt(boltM, i);
      });
      seedM.instanceMatrix.needsUpdate = boltM.instanceMatrix.needsUpdate = true;
      bits.forEach((b, i) => {
        if (!b.on) {
          hideAt(bitM, i);
          return;
        }
        b.t += dt;
        b.v.y -= 11 * dt;
        b.p.addScaledVector(b.v, dt);
        const y = Math.max(0, W.heightAt(b.p.x, b.p.z)) + 0.03;
        if (b.p.y < y) {
          b.p.y = y;
          b.v.y *= -0.35;
          b.v.x *= 0.5;
          b.v.z *= 0.5;
          b.w.multiplyScalar(0.4);
        }
        q.setFromEuler(new THREE.Euler(b.w.x * dt, b.w.y * dt, b.w.z * dt));
        b.q.multiply(q);
        if (b.t > 2.2) b.on = 0;
        put(bitM, i, b.p, b.q, b.s * sm((2.2 - b.t) * 2));
      });
      bitM.instanceMatrix.needsUpdate = true;
      // caps hop out, then come to you
      coins.forEach((c, i) => {
        if (!c.on) {
          hideAt(coinM, i);
          return;
        }
        c.t += dt;
        if (c.t < 0.75) {
          c.v.y -= 11 * dt;
          c.p.addScaledVector(c.v, dt);
          const y = Math.max(0, W.heightAt(c.p.x, c.p.z)) + 0.12;
          if (c.p.y < y) {
            c.p.y = y;
            c.v.y *= -0.4;
          }
        } else {
          tmp.copy(me.p).sub(c.p);
          const l = tmp.length();
          c.p.addScaledVector(tmp, Math.min(1, ((6 + (c.t - 0.75) * 26) * dt) / Math.max(l, 0.01)));
          if (l < 0.7 || c.t > 3) {
            c.on = 0;
            bank(1);
            snd.coin(0.4);
          }
        }
        q.setFromEuler(new THREE.Euler(1.2 + Math.sin(T * 7 + c.o) * 0.4, T * 6 + c.o, 0));
        put(coinM, i, c.p, q, 1.25);
      });
      coinM.instanceMatrix.needsUpdate = true;
      // pots come back after a good while, when you are not looking
      for (const o of pots)
        if (o.back > 0 && (o.back += dt) > 240 && o.p.distanceTo(me.p) > 30) {
          o.back = 0;
          put(potM, pots.indexOf(o), o.p, o.q, o.s);
          potM.instanceMatrix.needsUpdate = true;
        }
      eyes.forEach((o, i) => {
        const got = (g.eyes || []).includes(i);
        if (got && o.t < 0) {
          hideAt(eyeM, i);
          return;
        }
        if (o.t >= 0) {
          o.t += dt;
          if (o.t > 2.4) {
            o.t = -1;
            hideAt(eyeM, i);
            return;
          }
          o.v.y -= 10 * dt;
          if (!o.d) o.d = o.p.clone();
          o.d.addScaledVector(o.v, dt);
          const y = Math.max(0, W.heightAt(o.d.x, o.d.z)) + 0.1;
          if (o.d.y < y) {
            o.d.y = y;
            o.v.multiplyScalar(0.3);
          }
          q.setFromAxisAngle(tmp.set(-o.n.z, 0, o.n.x), -Math.min(o.t * 6, Math.PI * 2.5)).multiply(o.q);
          put(eyeM, i, o.d, q, sm((2.4 - o.t) * 2));
        } else put(eyeM, i, o.p, o.q, 1);
      });
      eyeM.instanceMatrix.needsUpdate = true;
      for (let i = splats.length - 1; i >= 0; i--) if ((splats[i].t += dt) > 1.1) splats.splice(i, 1);
      shake(dt);
      this.hide(dt, T, go);
    },
    // the small puzzles
    hide(dt, T, go) {
      const g = G(),
        done = g.moss || [];
      if (go && X.free())
        for (const m of list) {
          m.cool = Math.max(0, (m.cool || 0) - dt);
          if (done.includes(m.i) || trial || m.cool) continue;
          const d = Math.hypot(m.p.x - me.p.x, m.p.z - me.p.z);
          if (m.kind === 'ring') {
            const sole = me.p.y - (kids.on ? kids.floor : 0.6);
            if (d < 0.85 && sole > m.p.y + 0.55 && sole < m.p.y + 3) m.air = 0.6;
            m.air = Math.max(0, m.air - dt);
            if (m.air > 0 && d < 0.95 && sole < m.p.y + 0.2) found(m);
          } else if (m.kind === 'pods' && d < 5) {
            trial = { kind: 'pods', m, t: 16 };
            pods.forEach((o, i) => {
              const a = Math.atan2(m.p.x - me.p.x, m.p.z - me.p.z) + (i - 1) * 0.75;
              o.h.set(
                m.p.x + Math.sin(a) * (3.5 + (i % 2) * 2),
                m.p.y + 2.6 + i * 0.7,
                m.p.z + Math.cos(a) * (3.5 + (i % 2) * 2)
              );
              o.on = 1;
              o.a = 0;
            });
            snd.chord([2, 5, 8], 0.06, 0.1);
            say(
              kids.on
                ? 'The pinwheel spins, and three pods float up. Pop them all!'
                : 'The pinwheel spins, and three pods float up. Fly through them all!',
              4
            );
          } else if (m.kind === 'dash' && d < 1.1) {
            const L = m.p.distanceTo(m.to);
            trial = { kind: 'dash', m, t: L / 5 + 2.2 };
            snd.chord([1, 4, 8], 0.06, 0.07);
            say('A light jumps out of the stump. Race it!', 3);
          }
        }
      if (trial && go) {
        trial.t -= dt;
        if (trial.kind === 'pods') {
          if (!kids.on) for (const o of pods) if (o.on && o.p.distanceTo(me.p) < 1.1) pop(o);
        } else if (
          trial.kind === 'dash' &&
          Math.hypot(trial.m.to.x - me.p.x, trial.m.to.z - me.p.z) < 1.5 &&
          me.p.y < trial.m.to.y + 4
        ) {
          const m = trial.m;
          found(m);
          m.at = m.to;
        }
        if (trial && (trial.t <= 0 || !X.free() || trial.m.p.distanceTo(me.p) > 34)) {
          if (trial.kind === 'pods') pods.forEach(o => (o.on = 0));
          if (trial.t <= 0)
            say(
              trial.kind === 'pods'
                ? 'The pods drifted off. Step close to the pinwheel to try again.'
                : 'Too slow! Touch the stump to try again.',
              3.5
            );
          const m = trial.m;
          trial = null;
          m.cool = 2;
        }
      }
      pods.forEach((o, i) => {
        o.a += ((o.on ? 1 : 0) - o.a) * damp(o.on ? 3 : 16, dt);
        o.p.copy(o.h);
        o.p.x += Math.sin(T * 0.9 + o.o) * 0.8;
        o.p.y += Math.sin(T * 1.3 + o.o) * 0.35 - (1 - o.a) * 1.5;
        o.p.z += Math.cos(T * 0.7 + o.o) * 0.8;
        o.a > 0.02
          ? put(
              podM,
              i,
              o.p,
              q.setFromEuler(new THREE.Euler(Math.sin(T * 2 + i) * 0.15, T * 0.5, Math.cos(T * 1.7 + i) * 0.15)),
              o.a * 1.15
            )
          : hideAt(podM, i);
      });
      podM.instanceMatrix.needsUpdate = true;
      podsAt.forEach((a, k) => {
        const m = list.find(o => o.p.x === a[1] && o.p.z === a[2]),
          d = Math.hypot(m.p.x - me.p.x, m.p.z - me.p.z);
        m.w = (m.w || 0) + ((done.includes(m.i) ? 0.6 : d < 14 ? 9 : 1.6) - (m.w || 0)) * damp(1.5, dt);
        m.r = (m.r || 0) + m.w * dt;
        put(vaneM, k, tmp.set(m.p.x, m.p.y + 1.05, m.p.z + 0.1), q.setFromAxisAngle(t2.set(0, 0, 1), m.r), 1);
      });
      vaneM.instanceMatrix.needsUpdate = true;
      // found: it pops out, hops twice, and from then on it lives by the fire
      list.forEach((m, i) => {
        const s = seat[i];
        if (!done.includes(i)) {
          hideAt(mossM, i);
          s.k = 0;
          return;
        }
        if (m.pop > 0 && m.pop < 3.2) {
          m.pop += dt;
          const u = m.pop,
            a = m.at || m.p,
            y = Math.abs(Math.sin(u * 4.2)) * 0.8 * Math.max(0.25, 1 - u * 0.3),
            k = sm(u * 4) * sm((3.2 - u) * 3);
          put(
            mossM,
            i,
            tmp.set(a.x, a.y + y, a.z),
            q.setFromAxisAngle(UP, Math.atan2(me.p.x - a.x, me.p.z - a.z) + sm((u - 1.6) / 0.8) * TAU),
            t2.set(1.7 * k, 1.7 * k * (1 + Math.cos(u * 8.4) * 0.08), 1.7 * k)
          );
          return;
        }
        m.pop = 0;
        s.k += (1 - s.k) * damp(2, dt);
        const d = s.p.distanceTo(me.p),
          glad = d < 7 ? 1 : 0;
        s.hop += (glad - s.hop) * damp(3, dt);
        const b = T * (1.3 + s.hop * 3.2) + i * 1.9,
          y = Math.max(0, Math.sin(b)) * s.hop * 0.32,
          sq = 1 + Math.sin(b * 2) * 0.03;
        put(
          mossM,
          i,
          tmp.set(s.p.x, s.p.y + y, s.p.z),
          q.setFromEuler(
            new THREE.Euler(0, s.a + (glad ? Math.sin(T + i) * 0.25 : Math.sin(T * 0.4 + i) * 0.5), Math.sin(b) * 0.07)
          ),
          t2.set((s.k * 1.5) / sq, s.k * 1.5 * sq, (s.k * 1.5) / sq)
        );
      });
      mossM.instanceMatrix.needsUpdate = true;
    },
    // after the kids have moved: the fork sits in the left hand, the bands run to the right one
    show(dt) {
      const k = kids.kid,
        vis = kids.on && k && k.m.visible,
        on = vis && S.k > 0.02;
      glow = null;
      for (const id in adds) adds[id].visible = false;
      for (const id in loot) for (const m of loot[id]) m.visible = false;
      pouch.visible = false;
      for (const b of bands) b.visible = on;
      fork.visible = vis;
      if (!vis) return;
      const B = has.bolts(),
        T3 = has.triple();
      if (on) {
        hand(7, handL);
        hand(10, handR);
        const u = kids.tall * 1.12 * sm(S.k) * (1 + 0.22 * sm(new1));
        q.setFromEuler(new THREE.Euler(me.pitch, me.yaw, 0, 'YXZ'));
        if (new1 > 0) {
          new1 -= dt * 0.55;
          q.multiply(q3.setFromAxisAngle(UP, sm(1 - new1) * TAU));
        }
        fork.position.copy(handL).add(tmp.set(0, 0.1 * u, 0).applyQuaternion(q));
        fork.quaternion.copy(q);
        fork.scale.setScalar(u);
        bandMt.color.set(B ? '#17181c' : '#3a1512');
        const ends = V(0, 0.2, 0.1 + Math.sin(S.cool * 60) * 0.03 * S.cool * 4)
          .multiplyScalar(u)
          .applyQuaternion(q)
          .add(fork.position);
        if (S.held) ends.lerp(handR, sm(S.pull));
        [-1, 1].forEach((s, i) => {
          const a = tmp
              .set(s * 0.145, 0.235, 0)
              .multiplyScalar(u)
              .applyQuaternion(q)
              .add(fork.position),
            e = t2.copy(ends).sub(a),
            m = bands[i],
            w = u * (B ? 2.1 : T3 ? 1.5 : 1);
          m.position.copy(a);
          m.scale.set(w, e.length(), w);
          m.quaternion.setFromUnitVectors(UP, e.normalize());
        });
        pouch.visible = true;
        pouch.position.copy(ends);
        pouch.quaternion.copy(q);
        pouch.scale.setScalar(u * (T3 ? 0.95 : 0.7));
        if (S.held || new1 > 0) {
          const list = loot[kind()],
            n = T3 ? 3 : 1,
            a = sm(S.pull * 3 + new1 * 3);
          for (let i = 0; i < n; i++) {
            const m = list[i];
            m.visible = true;
            m.position.copy(ends).add(
              tmp
                .set((i - (n - 1) / 2) * 0.075, i === 1 || n === 1 ? 0.02 : 0, -0.035)
                .multiplyScalar(u)
                .applyQuaternion(q)
            );
            m.quaternion.copy(q).multiply(q3.setFromEuler(new THREE.Euler(-Math.PI / 2, i * 1.3, 0)));
            m.scale.setScalar(u * a);
          }
        }
      } else {
        /* pushed through the belt on the left, where the other hand can find it */ k.m.updateMatrixWorld();
        const J = k.R.J[0];
        m4.compose(
          tmp.set(J.x + HIP[k.id][0], J.y + HIP[k.id][1], J.z + HIP[k.id][2]),
          q.setFromEuler(new THREE.Euler(0.1, HIP[k.id][3], -0.32)),
          t2.setScalar(1.28 * (1 - sm(S.k * 20)))
        )
          .premultiply(k.R.bones[0])
          .premultiply(k.m.matrixWorld)
          .decompose(fork.position, fork.quaternion, fork.scale);
      }
      for (const id in adds)
        if (has[id]()) {
          const m = adds[id];
          m.visible = true;
          m.position.copy(fork.position);
          m.quaternion.copy(fork.quaternion);
          m.scale.copy(fork.scale);
        }
      if (has.ember())
        glow = V(0, -0.07, 0.08).multiply(fork.scale).applyQuaternion(fork.quaternion).add(fork.position);
    },
    // bought something for it: hold it up once and let it turn
    parade() {
      if (kids.on) {
        new1 = 1;
      }
    },
    get fresh() {
      return new1;
    },
    get forkAt() {
      return fork.position;
    },
    get forkQ() {
      return fork.quaternion;
    },
    draw(dot, T) {
      const g = G(),
        done = g.moss || [];
      for (const o of splats) {
        const u = o.t / 1.1,
          k = 1 - Math.exp(-o.t * 5);
        if (o.t < 0.25) dot(o.p, 3.4 * (1 - o.t * 4), ...o.b[1].c, 0.5);
        for (const q of o.b) {
          tmp.copy(o.p).addScaledVector(q.v, k * 0.42);
          tmp.y -= o.t * o.t * 1.7;
          dot(tmp, q.r * (1 - u * u), ...q.c, 0.9 * (1 - u));
        }
      }
      for (const s of shots)
        if (s.on) {
          const n = s.e ? 11 : 6;
          for (let i = 0; i < n; i++) {
            const u = i / n;
            tmp.copy(s.p).addScaledVector(s.v, -i * 0.009);
            if (s.e)
              tmp.add(
                t2
                  .set(Math.sin(T * 40 + i * 2), Math.cos(T * 33 + i * 1.7) + u * 2, Math.sin(T * 37 + i * 3))
                  .multiplyScalar(0.07 * u)
              );
            if (s.e) dot(tmp, (s.b ? 0.8 : 1.05) * (1 - u * 0.75), 1, 0.62 - u * 0.42, 0.16 - u * 0.12, 0.9 * (1 - u));
            else if (s.b) dot(tmp, 0.5 * (1 - u * 0.8), 0.75, 0.9, 1, 0.55 * (1 - u));
            else dot(tmp, 0.75 - i * 0.12, 1, 0.85, 0.5, 0.8 - i * 0.14);
          }
        }
      if (glow) {
        dot(glow, 0.42 + Math.sin(T * 11) * 0.05, 1, 0.5, 0.14, 0.55);
        for (let i = 0; i < 3; i++) {
          const u = (T * 0.7 + i / 3) % 1;
          dot(
            tmp.copy(glow).add(t2.set(Math.sin(T * 3 + i * 2) * 0.04, u * 0.3, Math.cos(T * 2.6 + i) * 0.04)),
            0.1 * (1 - u),
            1,
            0.6,
            0.2,
            0.9 * (1 - u)
          );
        }
      }
      for (const o of pods) if (o.a > 0.1) dot(o.p, 1.7, 1, 0.7, 0.25, 0.35 * o.a);
      for (const m of list) {
        if (done.includes(m.i)) continue;
        const d = m.p.distanceTo(me.p);
        if (d > 26) continue;
        const k = sm((26 - d) / 10);
        if (m.kind === 'ring')
          for (let i = 0; i < 4; i++) {
            const u = (T * 0.35 + i / 4) % 1,
              a = i * 1.9 + T * 0.6;
            dot(
              tmp.set(m.p.x + Math.cos(a) * 0.7, m.p.y + 0.1 + u * 1.3, m.p.z + Math.sin(a) * 0.7),
              0.28,
              0.8,
              1,
              0.45,
              Math.sin(u * Math.PI) * 0.6 * k
            );
          }
        else if (m.kind === 'dash' && trial?.m !== m)
          dot(tmp.set(m.p.x, m.p.y + 0.62 + Math.sin(T * 2.6) * 0.06, m.p.z), 1.1, 1, 0.85, 0.4, 0.5 * k);
      }
      if (trial && trial.kind === 'dash') {
        const o = trial.m.to,
          f = 0.6 + 0.4 * Math.sin(T * 8);
        for (let i = 0; i < 26; i++)
          dot(
            tmp.set(
              o.x + Math.cos((i / 26) * TAU + T) * 1.4,
              o.y + 0.25 + Math.sin(T * 4 + i) * 0.08,
              o.z + Math.sin((i / 26) * TAU + T) * 1.4
            ),
            0.5,
            1,
            0.85,
            0.35,
            f
          );
        for (let i = 0; i < 14; i++)
          dot(tmp.set(o.x, o.y + 0.4 + i * 0.75 + ((T * 1.5) % 0.75), o.z), 0.8, 1, 0.85, 0.35, 0.7 * (1 - i / 14));
      }
    }
  };
}
