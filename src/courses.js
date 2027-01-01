// Two more ways to fall off things. The gator crossing is flat and wet: it goes up the camp river on lilies that sink and on the backs of alligators.
// The scales stand by the crew fort: everything there hangs from something else, and your own weight is what moves it.
import * as THREE from 'three';
import { Ring, Turned } from './look.js';
import { plate } from './kit.js';
import { makeClimb, WOOD } from './climb.js';
import { at, board, chain, floor, lash, nail, rim, tile } from './trim.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  IRON = '#5d5a55',
  RUST = '#8d4f30',
  YEL = '#c9962c',
  DARK = '#4a3524';
const planks = (b, x, y, z, hx, hz, c = WOOD) => at(b, x, y, z, 0, () => floor(b, hx, hz, c));
const clock = () => {
  let was = null;
  return T => {
    const d = was === null ? 0 : cl(T - was, 0, 0.1);
    was = T;
    return d;
  };
};

// ---------------------------------------------------------------- the gator crossing
export const RIVER = { x: 12, z: -36 };
const BACK = 0.46; // how far a gator's back stands over its middle
export function makeCrossing(X, M, herd) {
  let C = null,
    gi = 0;
  const on = s => C && C.stood === s.i,
    L = (x, z) => [x - RIVER.x, z - RIVER.z],
    S = [],
    gators = [],
    put = (k, x, z, y, o) => {
      const [a, c] = L(x, z),
        s = { k, x: a, z: c, y, ...o };
      S.push(s);
      return s;
    };
  const pier = (x, z, say, o = {}) => put('deck', x, z, 0.72, { hx: 1.35, hz: 1.35, cp: 1, say, dir: 0, ...o });
  // a lily takes you for a second, then lets you down
  const pad = (x, z) => {
    const st = { d: 0, t: clock() };
    put('pad', x, z, 0.34, {
      R: 1.02,
      at: (T, s) => {
        const dt = st.t(T),
          h = on(s);
        st.d = cl(st.d + (h ? dt / 1.15 : -dt / 1.9));
        s.sink = st.d;
        const q = st.d < 0.35 ? st.d * 0.2 : 0.07 + (st.d - 0.35) ** 1.6 * 1.9;
        return [s.x, 0.34 - q + Math.sin(T * 1.7 + x) * 0.02, s.z, 0, st.d < 0.97 ? 1 : 0, 1];
      }
    });
  };
  const gator = (x, z, o) =>
    put(o.k || 'gator', x, z, 0.34, {
      bare: 1,
      hx: 0.74,
      hz: 2,
      R: 0.9,
      spin: 1,
      gi: (gators.push(o), gi++),
      size: 1,
      ...o
    });
  // round and round, always the way it is swimming
  const loop = (x, z, A, B, w, ph) =>
    gator(x, z, {
      at: (T, s) => {
        const a = T * w + ph,
          X1 = s.x + Math.cos(a) * A,
          Z = s.z + Math.sin(a) * B,
          yaw = Math.atan2(-Math.sin(a) * A * w, Math.cos(a) * B * w);
        s.dir = yaw;
        s.speed = Math.hypot(A * Math.sin(a), B * Math.cos(a)) * Math.abs(w);
        return [X1, 0.34, Z, yaw, 1, 1];
      }
    });
  // up for a while, bubbles, down for a while
  const diver = (x, z, yaw, ph) =>
    gator(x, z, {
      at: (T, s) => {
        const u = (T / 5 + ph) % 1,
          k = u < 0.08 ? sm(u / 0.08) : u < 0.62 ? 1 : u < 0.72 ? 1 - sm((u - 0.62) / 0.1) : 0;
        s.dir = yaw;
        s.warn = u > 0.46 && u < 0.66 ? 1 : 0;
        s.up = k;
        s.speed = 0.3;
        return [s.x, 0.34 - (1 - k) * 1.7 - s.warn * 0.03 * Math.sin(T * 30), s.z, yaw, k > 0.75 ? 1 : 0, 1];
      }
    });
  // a log that turns under your feet
  const log = (x, z, hz, v) =>
    put('log', x, z, 0.5, {
      hx: 2.3,
      hz: 0.56,
      R: 1,
      dir: 0,
      vz: v,
      at: (T, s) => [s.x, 0.5 + Math.sin(T * 1.3) * 0.03, s.z, 0, 1, 1]
    });
  pier(22.3, -30, 'The gator crossing. Lilies sink. Alligators do not, mostly.');
  pad(20, -27.9);
  pad(18.3, -25.8);
  pad(16, -25);
  loop(13, -26, 0.9, 2.3, 0.8, 0);
  loop(9.4, -26, 0.9, 2.3, -0.8, 2.6);
  pier(3.4, -26.3, 'A log that rolls. Walk against it.');
  log(3.4, -29.7, 2, 0);
  Object.assign(S[S.length - 1], { hx: 0.56, hz: 1.9, vz: 1.9, along: 1 });
  pier(4.5, -33.5, 'These ones dive. The bubbles tell you when.');
  diver(7.3, -35.2, 0.95, 0.1);
  diver(9.5, -36.5, 0.95 + Math.PI, 0.93);
  diver(11.7, -37.7, 0.95, 0.76);
  pier(14.5, -37.7, 'Step on its nose, and hold on to your hat. Over the footbridge.');
  // the sleeper: step on its nose and it throws you over the boardwalk
  const NY = Math.atan2(-0.93, -0.37);
  gator(13.2, -40.9, {
    k: 'spring',
    h: 5.4,
    hx: 0.9,
    hz: 0.95,
    R: 0.9,
    toss: 1,
    aim: L(7.6, -45.3),
    at: (T, s) => {
      s.dir = NY;
      s.speed = 0;
      return [s.x, 0.5, s.z, NY, 1, 1];
    }
  });
  pier(7.6, -45.3, 'Nobody steps on a nose twice. Well, you might.', { hx: 1.5, hz: 1.5 });
  pad(5.2, -47.3);
  // the king carries you the rest of the way, once
  const way = new THREE.CatmullRomCurve3(
      [
        [2.9, -48.3],
        [3.1, -50.1],
        [4.6, -51.2],
        [6.6, -50.8]
      ].map(([x, z]) => V(x - RIVER.x, 0, z - RIVER.z))
    ),
    kt = clock(),
    kv = V(),
    kd = V();
  let ku = 0,
    kw = 0;
  gator(2.9, -48.3, {
    size: 1.3,
    king: 1,
    hx: 1,
    hz: 2.5,
    R: 1,
    at: (T, s) => {
      const dt = kt(T),
        h = on(s);
      if (h) {
        ku = cl(ku + (dt / 3.4) * sm(0.25 + ku * 5));
        kw = 0;
      } else if ((kw += dt) > 3.5) ku = cl(ku - dt / 3);
      way.getPointAt(ku, kv);
      way.getTangentAt(ku, kd);
      const yaw = Math.atan2(kd.x, kd.z);
      s.dir = yaw;
      s.speed = h && ku < 0.98 ? 3 : 0.2;
      return [kv.x, 0.52, kv.z, yaw, 1, 1];
    }
  });
  const END = L(9.3, -50.6),
    GH = herd(X.scene, gators.length),
    list = S.filter(s => s.gi !== undefined);
  const look = b => {
    for (const s of [...S.filter(s => s.k === 'deck'), { x: END[0], z: END[1], y: 0.9, hx: 1.7, hz: 1.7, end: 1 }]) {
      planks(b, s.x, s.y, s.z, s.hx, s.hz, ['#9a6c41', '#8a5f38', '#a87849', '#6f7d5a']);
      for (const e of [-1, 1])
        for (const f of [-1, 1]) {
          const x = s.x + e * (s.hx - 0.12),
            z = s.z + f * (s.hz - 0.12);
          b.mt = 8;
          b.beam([x, -2.6, z], [x + e * 0.05, s.y + (e * f > 0 ? 0.55 : 0.12), z], 0.12, '#5d4632', {
            r2: 0.1,
            seg: 10
          });
          if (e < 0 && f > 0) {
            b.mt = 4;
            b.cyl(0.1, 0.13, 0.05, IRON, x, s.y + 0.6, z, [0, 0, 0], { seg: 12 });
            b.mt = 1;
            b.blob(0.11, '#ffcf7a', x, s.y + 0.74, z, [1, 1.2, 1], { glow: 1.1, vary: 0 });
            b.mt = 4;
            b.cyl(0.03, 0.14, 0.09, IRON, x, s.y + 0.9, z, [0, 0, 0], { seg: 12 });
          }
          b.mt = 9;
          b.cyl(0.15, 0.17, 0.3, '#5f7a35', x, 0.02, z, [0, 0, 0], { seg: 12 });
          b.mt = 5;
          b.add(new Ring(0.14, 0.03, 6, 16), '#b3966b', [x, s.y - 0.2, z], [Math.PI / 2, 0, 0]);
        }
    }
    // a totem of teeth at the far pier, and arrows nailed to the near one
    b.mt = 2;
    b.beam([END[0] + 1.2, 0.8, END[1]], [END[0] + 1.2, 3.6, END[1]], 0.14, '#6d4a2c', { seg: 12 });
    b.mt = 1;
    for (const [y, r] of [
      [3.3, 0.55],
      [2.4, 0.42]
    ]) {
      b.blob(r, '#4f8a44', END[0] + 1.2, y, END[1], [0.8, 0.6, 1.5], { rough: 0.12 });
      for (const e of [-1, 1]) {
        b.blob(r * 0.26, '#ffe08a', END[0] + 1.1 - r * 0.5, y + r * 0.5, END[1] + e * r * 0.55, [1, 1, 1], {
          glow: 0.6,
          vary: 0
        });
        b.blob(r * 0.12, '#17100e', END[0] + 1.1 - r * 0.74, y + r * 0.5, END[1] + e * r * 0.55, [1, 1.6, 0.6], {
          vary: 0
        });
      }
      for (let i = 0; i < 9; i++)
        b.add(
          new THREE.ConeGeometry(r * 0.09, r * 0.3, 7).toNonIndexed(),
          '#f4ead2',
          [END[0] + 1.2 - r * 0.66, y - r * 0.2, END[1] + (i - 4) * r * 0.27],
          [Math.PI, 0, 0]
        );
    }
    b.mt = 2;
    const p = S[0];
    b.beam([p.x + 0.9, 0.7, p.z + 0.9], [p.x + 0.9, 2.7, p.z + 0.9], 0.07, '#6d4a2c', { seg: 9 });
    b.box(1.2, 0.34, 0.07, '#c9a25c', p.x + 0.7, 2.35, p.z + 0.85, [0, 0.5, 0.06]);
    b.box(1, 0.3, 0.07, '#a87849', p.x + 0.85, 1.9, p.z + 0.85, [0, 0.2, -0.07]);
  };
  const skin = (b, s, [x, y, z]) => {
    if (s.k === 'deck') return;
    if (s.k === 'pad') {
      const R = s.R * 1.05,
        n = 46,
        P = [];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 7; j++) {
          const f = (i, j) => {
              const a = 0.28 + (i / n) * (TAU - 0.5),
                r = (R * j) / 7,
                w = j > 5 ? (j - 5) * 0.05 : 0;
              return [Math.cos(a) * r, -0.02 + w + (0.018 * Math.sin(a * 11) * j) / 7, Math.sin(a) * r];
            },
            A = f(i, j),
            B = f(i + 1, j),
            C = f(i + 1, j + 1),
            D = f(i, j + 1);
          P.push(...A, ...C, ...B, ...A, ...D, ...C);
          const q = v => [v[0], v[1] - 0.05, v[2]];
          P.push(...q(A), ...q(B), ...q(C), ...q(A), ...q(C), ...q(D));
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      b.mt = 6;
      b.add(g, '#5fae4a', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0.05, 0.05);
      for (let i = 0; i < 11; i++) {
        const a = 0.35 + (i / 11) * (TAU - 0.6);
        b.beam(
          [Math.cos(a) * 0.08, 0.004, Math.sin(a) * 0.08],
          [Math.cos(a) * R * 0.8, 0.02, Math.sin(a) * R * 0.8],
          0.016,
          '#a9d978',
          { r2: 0.005, seg: 5 }
        );
      }
      b.mt = 1;
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + k * 0.35,
            r = 0.1 + k * 0.06;
          b.blob(
            0.1,
            k ? '#f7b9d4' : '#fff0f6',
            R * 0.62 + Math.cos(a) * r,
            0.1 + (1 - k) * 0.05,
            -R * 0.5 + Math.sin(a) * r,
            [0.9, 1.3, 0.5],
            { rough: 0, vary: 0.04, glow: 0.25 }
          );
        }
      b.blob(0.06, '#ffd75a', R * 0.62, 0.16, -R * 0.5, [1, 1, 1], { glow: 0.6, vary: 0 });
      return;
    }
    if (s.k === 'log') {
      const a = s.along ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2],
        l = s.along ? s.hz * 2 + 0.2 : s.hx * 2 + 0.2;
      b.mt = 8;
      b.cyl(0.55, 0.6, l, '#6b4b30', 0, 0, 0, a, { seg: 30 });
      b.mt = 2;
      for (const e of [-1, 1])
        for (const [r, c] of [
          [0.5, '#d3ab74'],
          [0.33, '#c0935c'],
          [0.16, '#d3ab74']
        ])
          b.cyl(
            r,
            r,
            0.02,
            c,
            s.along ? 0 : e * (l / 2 + 0.01 + (0.5 - r) * 0.01),
            0,
            s.along ? e * (l / 2 + 0.01 + (0.5 - r) * 0.01) : 0,
            a,
            { seg: 26 }
          );
      b.mt = 9;
      for (let i = 0; i < 5; i++) {
        const u = ((i - 2) * l) / 5.5;
        b.blob(0.2, '#6f8f3c', s.along ? 0.5 : u, 0.2, s.along ? u : 0.5, [1, 0.5, 1.1], { rough: 0.4 });
      }
    }
  };
  const LT = S.filter(q => q.k === 'deck')
    .concat({ x: END[0], z: END[1], y: 0.9, hx: 1.7, hz: 1.7 })
    .map(p => ({ x: RIVER.x + p.x - p.hx + 0.12, y: p.y + 0.72, z: RIVER.z + p.z + p.hz - 0.12 }));
  const local = [];
  C = makeClimb(X, {
    id: 'river',
    name: 'The gator crossing',
    ...RIVER,
    gy: 0,
    seed: 9900,
    steps: S,
    H: 0.9,
    top: [END[0], END[1], 1.5],
    foot: L(24.9, -30),
    line: 1,
    strict: 1,
    reach: 24,
    far: 60,
    drop: 0.5,
    seen: 120,
    caps: 70,
    flag: '#4f9a3a',
    look,
    skin,
    hint: 'Across the river without getting wet. Keep moving: lilies sink.',
    won: t => `Across the river on other people's backs in ${t} seconds. They left you a snout of your own.`,
    prize: () => X.own('snout'),
    show(dt, T) {
      for (const s of list) {
        const o = s,
          toss = o.toss ? s.t : 0,
          back = o.toss ? 2.5 : 0.35,
          d = o.size || 1,
          yaw = s.dir;
        GH.set(
          s.gi,
          RIVER.x + s.px - Math.sin(yaw) * back * d * (o.toss ? 1 : -1),
          s.py - BACK * d - (o.toss ? 0.04 : 0),
          RIVER.z + s.pz - Math.cos(yaw) * back * d * (o.toss ? 1 : -1),
          yaw,
          0,
          Math.sin(T * 1.1 + s.gi) * 0.03,
          d,
          [
            T * (1.5 + (s.speed || 0) * 1.6) + s.gi * 2,
            0.14 + (s.speed || 0) * 0.16,
            o.toss ? 0.15 + toss * 0.8 : s.king ? 0.12 + 0.1 * Math.sin(T) : 0,
            toss * 0.9
          ],
          [0, s.king ? 1 : 0, 0, 0]
        );
        if (s.warn && Math.random() < dt * 9)
          X.ripple(RIVER.x + s.px + (Math.random() - 0.5) * 2.4, RIVER.z + s.pz + (Math.random() - 0.5) * 1, 0.5, 0.7);
        if (s.speed > 1 && Math.random() < dt * 3) X.ripple(RIVER.x + s.px, RIVER.z + s.pz, 1.3, 1.4);
      }
      for (const s of S)
        if (s.k === 'log' && s.g) {
          s.roll = (s.roll || 0) + dt * 3;
          s.g.children[0].position.y = -0.55;
          s.g.children[0].rotation.set(s.along ? 0 : s.roll, 0, s.along ? s.roll : 0);
        }
    },
    draw(dot, T) {
      for (const [i, p] of LT.entries()) {
        dot(p, 2.1, 1, 0.72, 0.36, 0.5 + 0.04 * Math.sin(T * 8 + i));
        dot(p, 0.5, 1, 0.9, 0.6, 0.9);
      }
      for (const s of list)
        if (s.warn)
          for (let i = 0; i < 7; i++) {
            const u = (T * 1.3 + i / 7) % 1;
            dot(
              {
                x: RIVER.x + s.px + Math.sin(i * 2.4) * 1.4,
                y: 0.05 + u * 0.5,
                z: RIVER.z + s.pz + Math.cos(i * 3.1) * 0.5
              },
              0.5,
              0.8,
              0.95,
              1,
              0.55 * (1 - u)
            );
          }
    }
  });
  C.others = () => {
    if (!C.run && !C.carry) return null;
    local.length = 0;
    for (const s of S) if (s.k !== 'deck') local.push([RIVER.x + s.px, RIVER.z + s.pz]);
    return local;
  };
  return C;
}

// ---------------------------------------------------------------- the scales
export const SCALES = { x: 350, z: 149.5 };
export function makeScales(X, M) {
  let C = null;
  const on = s => C && C.stood === s.i,
    snd = X.snd,
    S = [],
    put = s => {
      S.push(s);
      return s;
    },
    D = (x, y, say, hx = 1.25) => put({ k: 'deck', x, y, z: 0, hx, hz: 1.25, R: 1.3, cp: 1, dir: 0, say });
  D(-9.2, 0.5, 'The scales. Stand in the first pan and the second one rises. Jump before it is too high.');
  // first: two pans on one rope
  const p1 = { d: 0, t: clock() },
    rope1 = T => {
      const dt = p1.t(T);
      p1.d = cl(p1.d + (on(A) ? 0.5 : on(B) ? -0.24 : -0.12) * dt);
    },
    A = put({
      k: 'pan',
      x: -6.2,
      y: 1.5,
      z: 0,
      hx: 0.95,
      hz: 1,
      pull: 9.6,
      at: T => {
        rope1(T);
        return [-6.2, 1.5 - p1.d, 0, 0, 1, 1];
      }
    }),
    B = put({
      k: 'pan',
      x: -3.3,
      y: 1.3,
      z: 0,
      hx: 0.95,
      hz: 1,
      pull: 9.6,
      at: () => [-3.3, 1.3 + 2.4 * p1.d, 0, 0, 1, 1]
    });
  D(-0.3, 3.3, 'Stand on the plate, and wait for the anvil.');
  // second: the anvil
  const ham = { t: 0, f: 0, y: 7.4, c: clock() },
    H1 = put({
      k: 'plate',
      x: 2.3,
      y: 3.6,
      z: 0,
      hx: 0.85,
      hz: 1,
      at: (T, s) => {
        const dt = ham.c(T);
        if (ham.f) {
          ham.f += dt;
          if (ham.f < 0.32) ham.y = 7.4 - 3.9 * (ham.f / 0.32) ** 2;
          else {
            if (!ham.hit) {
              ham.hit = 1;
              X.jolt?.(0.7);
              snd.thud ? snd.thud(1) : snd.pop(1);
              if (on(s)) {
                X.kids.fling(Math.sqrt(2 * 23 * 6.1) * Math.sqrt(X.kids.size || 1));
              }
            }
            ham.y = ham.f < 1.4 ? 3.5 : Math.min(7.4, ham.y + dt * 2.2);
            if (ham.y >= 7.4) {
              ham.f = 0;
              ham.hit = 0;
            }
          }
        } else {
          ham.t = on(s) ? ham.t + dt : 0;
          if (ham.t > 0.85) {
            ham.f = 0.001;
            ham.t = 0;
          }
        }
        const k = ham.f >= 0.32 && ham.f < 1.4 ? Math.exp(-(ham.f - 0.32) * 2) : 0;
        s.tip = k;
        return [2.3, 3.6 - (on(s) && !ham.f ? 0.12 : 0) + k * 0.55, 0, 0, 1, 1];
      }
    });
  D(-0.9, 8.3, 'A jack. Hop from pan to pan: every hop lifts it a tooth.');
  // third: the jack, pumped by hopping from one side to the other
  const jk = { n: 0, y: 0, tilt: 0, side: 0, idle: 0, c: clock() },
    pump = T => {
      const dt = jk.c(T),
        l = on(P) ? 1 : on(Q) ? -1 : 0;
      if (l && l !== jk.side) {
        jk.side = l;
        jk.idle = 0;
        if (jk.n < 7) {
          jk.n++;
          snd.note(Math.min(9, jk.n + 1), 0.07, 0.05);
        }
      }
      jk.idle += dt;
      if (jk.idle > 2.6 && jk.n > 0) {
        jk.n--;
        jk.idle = 2;
        snd.tick ? snd.tick() : snd.note(0, 0.03, 0.05);
        if (!jk.n) jk.side = 0;
      }
      jk.y += (jk.n * 0.55 - jk.y) * damp(9, dt);
      jk.tilt += ((l || jk.tilt * 0.6) * 1 - jk.tilt) * damp(5, dt);
    },
    P = put({
      k: 'scale',
      x: -3.9,
      y: 8,
      z: 0,
      hx: 0.9,
      hz: 1,
      at: T => {
        pump(T);
        return [-3.9, 8.1 + jk.y - jk.tilt * 0.32, 0, 0, 1, 1];
      }
    }),
    Q = put({
      k: 'scale',
      x: -6.9,
      y: 8,
      z: 0,
      hx: 0.9,
      hz: 1,
      at: () => [-6.9, 8.1 + jk.y + jk.tilt * 0.32, 0, 0, 1, 1]
    });
  D(-1.2, 12.8, 'The last beam tips the way you lean. Do not stop in the middle.');
  // last: a beam that goes down wherever you are
  const bt = clock(),
    BX = 3.9,
    beam = put({
      k: 'beam',
      x: BX,
      y: 13.1,
      z: 0,
      hx: 3.5,
      hz: 0.62,
      sl: 0.2,
      at: (T, s) => {
        const dt = bt(T),
          u = on(s) ? cl((X.me.p.x - SCALES.x - BX) / 3.5, -1, 1) : -0.8;
        s.sl += ((-0.26 * u) / Math.max(0.45, Math.abs(u)) - s.sl) * damp(on(s) ? 1.5 : 2, dt);
        return [BX, 13.1, 0, 0, 1, 1];
      }
    });
  const TOP = [9, 13.9],
    root = { ropes: [] };
  const tower = (b, x, y0, y1, w = 0.9) => {
    b.mt = 4;
    for (const e of [-1, 1])
      for (const f of [-1, 1])
        b.beam([x + e * w, y0, f * 0.95], [x + e * w * 0.8, y1, f * 0.8], 0.085, RUST, { seg: 8 });
    const n = Math.max(1, Math.round((y1 - y0) / 2));
    for (let i = 0; i < n; i++) {
      const a = y0 + ((y1 - y0) * i) / n,
        c = y0 + ((y1 - y0) * (i + 1)) / n;
      for (const f of [-1, 1]) {
        b.beam([x - w * 0.95, a, f * 0.93], [x + w * 0.9, c, f * 0.88], 0.035, IRON, { seg: 6 });
        b.beam([x + w * 0.95, a, f * 0.93], [x - w * 0.9, c, f * 0.88], 0.035, IRON, { seg: 6 });
        b.beam([x - w * 0.92, c, f * 0.9], [x + w * 0.92, c, f * 0.9], 0.045, RUST, { seg: 6 });
      }
    }
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        b.mt = 3;
        b.cyl(0.28, 0.36, 0.4, '#8f8a7d', x + e * w, y0 + 0.05, f * 0.95, [0, 0, 0], { seg: 14 });
        b.mt = 4;
      }
  };
  const wheelOf = (b, x, y, z, r, c = YEL) => {
    b.mt = 4;
    b.add(new Ring(r, 0.07, 10, 40), c, [x, y, z]);
    b.add(new Ring(r * 0.8, 0.04, 8, 36), IRON, [x, y, z]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      b.beam([x, y, z], [x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, z], 0.04, c, { seg: 6 });
    }
    b.cyl(0.13, 0.13, 0.3, DARK, x, y, z, [Math.PI / 2, 0, 0], { seg: 18 });
  };
  const look = b => {
    const g = (x, z = 0) => X.W.heightAt(SCALES.x + x, SCALES.z + z) - X.W.heightAt(SCALES.x, SCALES.z) - 0.25;
    for (const s of S) if (s.k === 'deck') planks(b, s.x, s.y, 0, s.hx, s.hz);
    planks(b, TOP[0], TOP[1], 0, 1.5, 1.35);
    tower(b, -0.5, g(-0.5), 8.1, 1.05);
    tower(b, -0.9, 8.1, 12.6, 0.85);
    tower(b, TOP[0], g(9), TOP[1] - 0.2, 1.25);
    for (const e of [-1, 1]) {
      b.mt = 2;
      b.beam([-9.2 + e, g(-9.2), 0.9], [-9.2 + e, 0.35, 0.9], 0.11, '#5f4029');
      b.beam([-9.2 + e, g(-9.2), -0.9], [-9.2 + e, 0.35, -0.9], 0.11, '#5f4029');
    }
    // the gallows for the first rope, behind the pans
    b.mt = 4;
    for (const x of [-7.9, -1.9]) b.beam([x, g(x, 1.7), 1.7], [x, 7.3, 1.7], 0.14, RUST, { seg: 12 });
    b.beam([-8.2, 7.2, 1.7], [-1.6, 7.2, 1.7], 0.15, RUST, { seg: 12 });
    for (const x of [-6.2, -3.3]) {
      b.beam([x, 7.2, 1.9], [x, 7.2, -0.1], 0.07, IRON, { seg: 9 });
      wheelOf(b, x, 7.2 - 0.02, 0, 0.42);
    }
    b.mt = 5;
    b.beam([-6.2, 7.62, 0], [-3.3, 7.62, 0], 0.035, '#cbb48a', { seg: 7 });
    // the anvil's mast and the seesaw's foot
    b.mt = 4;
    b.beam([6.9, g(6.9, 1.6), 1.6], [6.9, 11.2, 1.6], 0.15, RUST, { seg: 12 });
    b.beam([6.9, 11, 1.6], [5.2, 11, 0], 0.1, RUST, { seg: 10 });
    b.beam([6.9, 8.6, 1.6], [5.7, 10.9, 0.4], 0.06, IRON, { seg: 8 });
    wheelOf(b, 5.2, 10.8, 0, 0.36);
    for (const f of [-1, 1]) {
      b.beam([3.15, g(3.7, f), f * 1], [3.75, 3.3, 0], 0.1, IRON, { seg: 9 });
      b.beam([4.35, g(3.7, f), f * 1], [3.75, 3.3, 0], 0.1, IRON, { seg: 9 });
    }
    // the jack: one thick toothed post
    b.beam([-5.4, g(-5.4, 0.9), 0.9], [-5.4, 14, 0.9], 0.2, '#7d8087', { seg: 16 });
    for (let i = 0; i < 16; i++) b.box(0.2, 0.16, 0.2, YEL, -5.18, 7.1 + i * 0.44, 0.9, [0, 0, 0.35]);
    b.mt = 3;
    b.cyl(0.8, 1, 0.6, '#8f8a7d', -5.4, g(-5.4, 0.9) + 0.15, 0.9, [0, 0, 0], { seg: 26 });
    b.mt = 4;
    wheelOf(b, -5.4, 14.3, 0.9, 0.55, '#2f8f86');
    // what the long beam turns on
    for (const f of [-1, 1])
      for (const e of [-1, 1])
        b.beam([BX + e * 1.5, g(BX + e * 1.5, f), f * 1.5], [BX, 12.85, f * 0.75], 0.11, RUST, { seg: 10 });
    for (const y of [4, 8]) {
      const k = 1 - y / 13;
      for (const f of [-1, 1])
        b.beam(
          [BX - 1.5 * k - 0.05, y, f * (0.75 + 0.75 * k)],
          [BX + 1.5 * k + 0.05, y, f * (0.75 + 0.75 * k)],
          0.05,
          IRON,
          { seg: 7 }
        );
    }
    b.cyl(0.2, 0.2, 1.9, DARK, BX, 12.85, 0, [Math.PI / 2, 0, 0], { seg: 20 });
    // a dial on top, and lamps
    b.mt = 2;
    b.cyl(1.25, 1.25, 0.22, '#8c2f22', TOP[0], TOP[1] + 3.1, 0.9, [Math.PI / 2, 0, 0], { seg: 46 });
    b.mt = 1;
    b.cyl(1.08, 1.08, 0.24, '#fff0cf', TOP[0], TOP[1] + 3.1, 0.88, [Math.PI / 2, 0, 0], {
      seg: 46,
      glow: 0.55,
      vary: 0
    });
    for (let i = 0; i < 13; i++) {
      const a = (-0.6 + (i / 12) * 1.2) * Math.PI;
      b.box(
        0.05,
        i % 3 ? 0.16 : 0.28,
        0.02,
        '#2b2018',
        TOP[0] + Math.sin(a) * 0.85,
        TOP[1] + 3.1 + Math.cos(a) * 0.85,
        0.75,
        [0, 0, -a],
        { vary: 0 }
      );
    }
    b.mt = 4;
    for (const e of [-1, 1])
      b.beam([TOP[0] + e * 1.1, TOP[1], 0.95], [TOP[0] + e * 0.8, TOP[1] + 2.5, 0.95], 0.07, RUST, { seg: 9 });
    for (const [x, y] of LAMPS) {
      b.mt = 4;
      b.beam([x, y + 0.3, 0.9], [x, y + 0.3, 0], 0.03, IRON);
      b.mt = 1;
      b.blob(0.17, '#ffcf7a', x, y, 0, [1, 1.15, 1], { glow: 1.1, vary: 0 });
    }
  };
  const LAMPS = [
    [-8.05, 3.4],
    [1.2, 5.6],
    [-2.5, 10.4],
    [7.3, 15.2]
  ];
  const skin = (b, s) => {
    if (s.k === 'deck') return;
    if (s.k === 'pan') {
      b.mt = 4;
      b.add(
        new Turned(
          [
            [0, -0.02],
            [0.95, -0.02],
            [1, 0.1],
            [1.05, 0.11],
            [1.02, -0.08],
            [0.8, -0.34],
            [0, -0.4]
          ].map(p => new THREE.Vector2(...p)),
          40
        ),
        YEL,
        [0, 0, 0]
      );
      rim(b, 1.02, 0.09, 0.03, '#b5832f', 16);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.785,
          q = [Math.cos(a) * 1.02, 0.14, Math.sin(a) * 1.02];
        chain(b, q, [0, 1.96, 0], '#77736a', 0.055);
        b.mt = 4;
        b.add(new Ring(0.07, 0.02, 7, 14), IRON, q, [0, -a, 0]);
      }
      b.add(new Ring(0.11, 0.032, 8, 18), IRON, [0, 2, 0]);
      return;
    }
    if (s.k === 'plate') {
      tile(b, 0.9, 1.05, '#b3432f', '#ffe08a', 'o', 0.7);
      return;
    }
    if (s.k === 'scale') {
      b.mt = 4;
      b.add(
        new Turned(
          [
            [0, -0.02],
            [0.95, -0.02],
            [1, 0.08],
            [1.04, 0.08],
            [1.02, -0.1],
            [0.6, -0.3],
            [0, -0.34]
          ].map(p => new THREE.Vector2(...p)),
          40
        ),
        '#2f8f86',
        [0, 0, 0]
      );
      rim(b, 1.02, 0.07, 0.028, '#2a7f77', 0);
      b.cyl(0.09, 0.09, 0.5, IRON, 0, -0.5, 0, [0, 0, 0], { seg: 12 });
      b.cyl(0.2, 0.26, 0.1, IRON, 0, -0.38, 0, [0, 0, 0], { seg: 20 });
      // what it says you weigh
      for (const e of [-1, 1]) {
        b.mt = 4;
        b.cyl(0.24, 0.24, 0.1, YEL, 0, -0.36, e * 0.72, [Math.PI / 2, 0, 0], { seg: 28 });
        b.mt = 7;
        b.cyl(0.2, 0.2, 0.11, '#f3ead6', 0, -0.36, e * 0.722, [Math.PI / 2, 0, 0], { seg: 28, vary: 0 });
        for (let i = 0; i < 7; i++) {
          const a = -0.5 + (i * (Math.PI + 1)) / 6;
          b.box(
            0.012,
            0.045,
            0.012,
            '#2b2018',
            Math.cos(a) * 0.16,
            -0.36 + Math.sin(a) * 0.16,
            e * 0.778,
            [0, 0, a - Math.PI / 2],
            { vary: 0 }
          );
        }
        b.box(0.018, 0.15, 0.014, '#c8402f', 0.04, -0.31, e * 0.782, [0, 0, -0.6], { vary: 0 });
      }
      return;
    }
  };
  C = makeClimb(X, {
    id: 'scales',
    name: 'The scales',
    ...SCALES,
    seed: 9800,
    steps: S,
    H: TOP[1],
    top: [TOP[0], 0, 1.35],
    foot: [-9.2, -4],
    line: 1,
    view: 1,
    reach: 13,
    drop: 2.6,
    seen: 130,
    caps: 80,
    flag: '#c9962c',
    look,
    skin: (b, s, p) =>
      s.k === 'beam'
        ? (planks(b, 0, 0, 0, 3.5, 0.62, ['#a8703a', '#965f2e', '#b57d45']),
          (b.mt = 4),
          [-3.4, 0, 3.4].forEach(x => {
            b.box(0.16, 0.18, 1.34, IRON, x, -0.078, 0);
            for (const e of [-0.5, 0, 0.5]) nail(b, x, e, 0.035, '#8d8778', 0.012);
          }),
          [-1.8, 1.7].forEach(x => lash(b, x, 0, 0, 1.24, 0.1, 4)))
        : skin(b, s),
    hint: 'Everything here hangs from something else. Your weight moves it.',
    won: t => `Weighed and measured in ${t} seconds. They left you a feather, to even things out.`,
    prize: () => X.own('feather'),
    show(dt, T) {
      const [ra, rb, sea, anv, arm, ar, pa, pb] = parts,
        rp = (m, x, y0, y1) => {
          m.position.set(x, y0, 0);
          m.scale.y = Math.max(0.01, y1 - y0);
        };
      rp(ra, -6.2, A.py + 2, 7.2);
      rp(rb, -3.3, B.py + 2, 7.2);
      rp(ar, 5.2, ham.y + 1, 10.8);
      anv.position.set(5.2, ham.y, 0);
      const n = H1.py - 3.5;
      sea.rotation.z = -Math.atan2(n * 1, 1.45);
      arm.position.y = 7.5 + jk.y;
      arm.rotation.z = -Math.atan2(Q.py - P.py, 3);
      needle.rotation.z +=
        ((C.stood === null ? -1.6 : 0.3 + Math.sin(T * 7) * 0.04 - C.stood * 0.2) - needle.rotation.z) * damp(3, dt);
      if (beam.g) beam.g.rotation.z = Math.atan(beam.sl);
    },
    draw(dot, T) {
      for (const [x, y] of LAMPS) dot({ x: SCALES.x + x, y: C.gy + y, z: SCALES.z }, 2.3, 1, 0.72, 0.36, 0.42);
      if (ham.t > 0.1)
        for (let i = 0; i < 8; i++)
          dot(
            { x: SCALES.x + 2.3 + Math.cos(i * 0.785) * 0.8, y: C.gy + 3.75, z: SCALES.z + Math.sin(i * 0.785) * 0.9 },
            0.6,
            1,
            0.7,
            0.3,
            ham.t
          );
    }
  });
  const piece = fn => {
      const b = new M(9890);
      fn(b);
      const m = new THREE.Mesh(b.finish().geo, X.W.lit);
      m.castShadow = true;
      m.userData.always = true;
      m.frustumCulled = false;
      C.root.add(m);
      return m;
    },
    ropeB = b => {
      b.mt = 5;
      b.beam([0, 0, 0], [0, 1, 0], 0.03, '#cbb48a', { seg: 7 });
    };
  const parts = [
    piece(ropeB),
    piece(ropeB),
    piece(b => {
      for (const e of [-1, 1])
        at(b, e * 0.02, 0.08, e * 0.18, 0, () =>
          board(b, 3.9, 0.33, 0.16, e > 0 ? '#8a5f38' : '#96683e', { split: 0.8 })
        );
      b.mt = 4;
      for (const x of [-1.8, 0, 1.8]) {
        b.box(0.14, 0.2, 0.76, IRON, x, 0, 0);
        for (const e of [-0.24, 0.24]) nail(b, x, e, 0.035, '#8d8778', 0.1);
      }
      lash(b, 0.9, 0.08, 0, 0.7, 0.16, 5);
    }),
    piece(b => {
      b.mt = 4;
      // one casting: wide foot, narrow waist, a flat face worn bright, and the horn
      const waist = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        waist.push([0.24 + 0.3 * Math.abs(u - 0.42) ** 1.7 * 2.6, 0.06 + u * 0.34]);
      }
      plate(
        b,
        [
          [-0.52, -0.06],
          [0.52, -0.06],
          [0.52, 0.06],
          ...waist,
          [0.66, 0.5],
          [0.66, 0.8],
          [-0.62, 0.8],
          [-0.62, 0.5],
          ...waist.map(([x, y]) => [-x, y]).reverse(),
          [-0.52, 0.06]
        ],
        -0.38,
        0.38,
        '#4c5159',
        { bevel: 0.035, vary: 0.04 }
      );
      b.box(1.16, 0.03, 0.66, '#8b9098', 0.02, 0.81, 0, [0, 0, 0], { vary: 0.03 });
      b.add(
        new Turned(
          [
            [0, 0.95],
            [0.05, 0.92],
            [0.13, 0.7],
            [0.21, 0.4],
            [0.26, 0.1],
            [0.27, -0.06]
          ].map(p => new THREE.Vector2(...p)),
          28
        ),
        '#4c5159',
        [-0.58, 0.64, 0],
        [0, 0, Math.PI / 2]
      );
      b.add(new Ring(0.14, 0.04, 9, 24), YEL, [0, 0.95, 0]);
      for (const x of [-0.42, 0.42]) for (const e of [-0.26, 0.26]) nail(b, x, e, 0.045, '#8d8778', 0.07);
      lash(b, 0.2, 0.82, 0, 0.78, 0.34, 4);
    }),
    piece(b => {
      b.mt = 4;
      b.beam([-1.5, 0, 0], [1.5, 0, 0], 0.11, '#2f8f86', { seg: 12 });
      for (const x of [-1.42, 1.42]) b.cyl(0.15, 0.15, 0.12, YEL, x, 0, 0, [0, 0, Math.PI / 2], { seg: 20 });
      b.box(0.5, 0.5, 1.1, '#257a72', 0, 0, 0.4);
      b.box(0.56, 0.56, 0.08, '#1f6660', 0, 0, 0.9);
      for (const x of [-0.21, 0.21])
        for (const y of [-0.21, 0.21]) b.cyl(0.03, 0.03, 0.05, '#8d8778', x, y, 0.95, [Math.PI / 2, 0, 0], { seg: 6 });
      b.cyl(0.16, 0.16, 1.2, YEL, 0, 0, 0.3, [Math.PI / 2, 0, 0], { seg: 18 });
    }),
    piece(ropeB)
  ];
  parts[2].position.set(3.75, 3.42, 0);
  parts[4].position.x = -5.4;
  const needle = piece(b => {
    b.mt = 1;
    b.box(0.07, 0.95, 0.03, '#c8402f', 0, 0.36, 0, [0, 0, 0], { vary: 0 });
    b.cyl(0.1, 0.1, 0.05, '#2b2018', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 18 });
  });
  needle.position.set(TOP[0], TOP[1] + 3.1, 0.72);
  return C;
}
