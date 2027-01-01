// Chatarr\u00f3n: everything Ripio threw away, got up. It sleeps as a heap in the pit behind the yard. Kick it, and it walks. Break the juice jugs that drive it,
// and it falls apart and puts itself together as something else: first a giant, then a wagon that charges, then a top with two arms.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on, made, rope } from './kit.js';
import { tyre, CARS } from './cars.js';
import { word, tower4 } from './yard.js';
import { scrap } from './letters.js';
import { blot } from './kids.js';
import { PIT, pitOut } from './ripiomap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  mix = (a, b, t) => a + (b - a) * t,
  TAU = Math.PI * 2,
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  DOWN = V(0, -1, 0),
  X1 = V(1, 0, 0),
  Y1 = V(0, 1, 0);
export const LIVES = 4,
  JUGS = [3, 3, 2],
  HP = [3, 3, 6];
const IRON = '#57524c',
  RUST = '#8a5238',
  STEEL = '#a59a90';
export function makeHeap(X) {
  const { scene, W, snd, me, kids, say, small } = X,
    tmp = V(),
    t2 = V(),
    t3 = V(),
    e0 = new THREE.Euler(),
    q0 = new THREE.Quaternion(),
    ground = (x, z) => W.heightAt(x, z);
  const S = {
      p: V(PIT.x + 5, 0, PIT.z),
      face: -Math.PI / 2,
      form: 3,
      mode: 'sleep',
      t: 0,
      cd: 2,
      ph: 0,
      v: 0,
      crouch: 0,
      lean: 0,
      twist: 0,
      morph: 1,
      jaw: 0,
      roar: 0,
      lid: 1,
      spin: 0,
      sv: 0,
      dir: 0,
      roll: 0,
      flinch: 0,
      smoke: 0,
      calm: 0,
      last: '',
      hops: 0
    },
    hand = [V(), V()],
    hw = [0, 0],
    goal = V(),
    root = new THREE.Group();
  root.visible = false;
  scene.add(root);
  const shadow = blot();
  shadow.visible = false;
  scene.add(shadow);
  // ---- the parts. Every limb hangs down from its own joint
  const plates = (b, w, h, d, c, n = 7) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      b.blob(0.035, '#3c3835', Math.cos(a) * w, h, Math.sin(a) * d, [1, 0.5, 1]);
    }
    void c;
  };
  const drum = (b, r, L, c, y0 = 0) => {
    b.mt = 7;
    b.cyl(r, r, L, c, 0, y0 - L / 2, 0, [0, 0, 0], { seg: 30, vary: 0.06 });
    b.mt = 4;
    for (const u of [0.03, 0.35, 0.66, 0.97])
      b.add(new Ring(r + 0.012, 0.035, 6, 34), RUST, [0, y0 - L * u, 0], [Math.PI / 2, 0, 0]);
    b.cyl(r * 0.9, r * 0.9, 0.03, '#6f5a48', 0, y0 - L - 0.005, 0, [0, 0, 0], { seg: 26 });
    b.cyl(r * 0.9, r * 0.9, 0.03, '#6f5a48', 0, y0 + 0.005, 0, [0, 0, 0], { seg: 26 });
  };
  const spring = (b, r, y0, y1, n = 9) => {
    b.mt = 4;
    for (let i = 0; i < n; i++)
      b.add(new Ring(r, 0.035, 6, 24), '#c2bbad', [0, mix(y0, y1, i / (n - 1)), 0], [Math.PI / 2, 0.14, 0]);
  };
  const hose = (b, P, r, c) => {
    b.mt = 8;
    b.tube(P, r, r, c, { seg: 10 });
  };
  const M = {
    torso: b =>
      on(b, [0, 0, -0.55], [0, 0, 0], () => {
        // a whole car, standing on its boot: bonnet for a chest, its own lights on the shoulders
        const o = b.m,
          k = new THREE.Matrix4().makeBasis(V(0, 1.02, 0), V(0, 0, 1.12), V(1.12, 0, 0));
        b.m = (o ? o.clone() : new THREE.Matrix4()).multiply(k);
        CARS['car-sedan-pink'](b);
        b.m = o;
        b.mt = 4;
        for (const s of [-1, 1]) {
          b.cyl(0.13, 0.15, 2.1, '#6e665c', s * 0.62, 1.5, -0.28, [-0.18, 0, s * 0.1], { seg: 20 });
          b.cyl(0.17, 0.17, 0.16, RUST, s * 0.72, 2.5, -0.46, [-0.18, 0, s * 0.1], { seg: 20 });
          b.blob(0.55, IRON, s * 1.25, 1.35, 0.5, [1, 0.9, 0.9], { rough: 0.02 });
          b.add(new Ring(0.56, 0.06, 8, 30), STEEL, [s * 1.3, 1.35, 0.5], [0, Math.PI / 2, 0]);
        }
        hose(
          b,
          [
            [-0.9, 1.2, 1.2],
            [-1.2, 0.4, 1.5],
            [-0.9, -0.7, 1.45],
            [-0.3, -1.4, 1.2]
          ],
          0.07,
          '#2f2c30'
        );
        hose(
          b,
          [
            [0.9, 1.1, 1.2],
            [1.25, 0.2, 1.45],
            [0.8, -0.9, 1.5]
          ],
          0.055,
          '#8a3f38'
        );
        b.mt = 5;
        for (const y of [-0.9, 0.15]) rope(b, [-1.15, y, 1.25], [1.15, y + 0.2, 1.25], 0.12, 0.04);
      }),
    hip: b => {
      b.mt = 7;
      b.box(1.9, 0.75, 1.25, '#4f6f7a', 0, 0, 0, [0, 0, 0], { bevel: 0.12, vary: 0.06 });
      b.mt = 4;
      for (const s of [-1, 1]) {
        b.cyl(0.42, 0.42, 0.42, IRON, s * 1.05, -0.12, 0, [0, 0, Math.PI / 2], { seg: 28 });
        b.add(new Ring(0.34, 0.05, 8, 28), STEEL, [s * 1.28, -0.12, 0], [0, Math.PI / 2, 0]);
        b.cyl(0.1, 0.1, 0.1, '#d8a62e', s * 1.3, -0.12, 0, [0, 0, Math.PI / 2], { seg: 6 });
      }
      for (let i = 0; i < 4; i++) {
        b.cyl(0.13, 0.13, 0.42, '#b9b2a4', -0.54 + i * 0.36, 0.5, 0.3, [0.25, 0, 0], { seg: 18 });
        b.beam([-0.54 + i * 0.36, 0.7, 0.36], [-0.54 + i * 0.36, 0.35, 0.74], 0.03, '#2f2c30', { seg: 7 });
      }
    },
    ua: b => {
      b.mt = 4;
      b.cyl(0.17, 0.17, 2.6, STEEL, 0, -1.3, 0, [0, 0, 0], { seg: 18 });
      for (let i = 0; i < 5; i++)
        tyre(
          b,
          (b.R() - 0.5) * 0.05,
          -0.42 - i * 0.4,
          (b.R() - 0.5) * 0.05,
          [Math.PI / 2, 0, 0],
          [0.62, 0.68, 0.68, 0.62, 0.56][i]
        );
      b.mt = 4;
      b.blob(0.3, IRON, 0, -2.55, 0, [1, 1, 1], { rough: 0.02 });
    },
    faL: b => {
      drum(b, 0.46, 1.75, '#d0752c', -0.18);
      spring(b, 0.22, -1.95, -2.2, 5);
      hose(
        b,
        [
          [0.5, -0.2, 0],
          [0.68, -0.9, 0.1],
          [0.5, -1.8, 0]
        ],
        0.05,
        '#2f2c30'
      );
    },
    faR: b => {
      drum(b, 0.46, 1.75, '#c9a13a', -0.18);
      spring(b, 0.22, -1.95, -2.2, 5);
      hose(
        b,
        [
          [-0.5, -0.2, 0],
          [-0.7, -0.9, 0.1],
          [-0.5, -1.8, 0]
        ],
        0.05,
        '#8a3f38'
      );
    },
    claw: b => {
      b.mt = 4;
      b.cyl(0.42, 0.3, 0.4, IRON, 0, -0.15, 0, [0, 0, 0], { seg: 24 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.78,
          c = Math.cos(a),
          s = Math.sin(a),
          P = [
            [c * 0.32, -0.25, s * 0.32],
            [c * 0.86, -0.6, s * 0.86],
            [c * 0.92, -1.05, s * 0.92],
            [c * 0.55, -1.5, s * 0.55]
          ];
        for (let j = 0; j < 3; j++) b.beam(P[j], P[j + 1], 0.15 - j * 0.03, j % 2 ? '#c98a2e' : '#d8a62e', { seg: 12 });
        b.add(new THREE.ConeGeometry(0.11, 0.36, 12).toNonIndexed(), STEEL, [c * 0.46, -1.6, s * 0.46], [0, 0, 0]);
        b.blob(0.14, IRON, ...P[1], [1, 1, 1], { rough: 0.01 });
      }
    },
    magnet: b => {
      b.mt = 4;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        b.beam([0, 0, 0], [Math.cos(a) * 0.7, -0.5, Math.sin(a) * 0.7], 0.05, '#8f887d', { seg: 8 });
      }
      b.mt = 7;
      b.cyl(0.98, 1.05, 0.36, '#b8402c', 0, -0.66, 0, [0, 0, 0], { seg: 44, vary: 0.05 });
      b.mt = 4;
      b.cyl(1.08, 1.08, 0.12, '#8f887d', 0, -0.88, 0, [0, 0, 0], { seg: 44 });
      b.add(new Ring(0.55, 0.05, 8, 40), '#d8a62e', [0, -0.95, 0], [Math.PI / 2, 0, 0]);
      b.cyl(0.3, 0.3, 0.05, IRON, 0, -0.95, 0, [0, 0, 0], { seg: 26 });
    },
    thL: b => {
      drum(b, 0.56, 1.9, '#3f7f8a');
      hose(
        b,
        [
          [0.5, -0.1, 0.2],
          [0.78, -0.9, 0.3],
          [0.45, -1.9, 0.2]
        ],
        0.06,
        '#2f2c30'
      );
    },
    thR: b => {
      drum(b, 0.56, 1.9, '#9a4a38');
      hose(
        b,
        [
          [-0.5, -0.1, 0.2],
          [-0.78, -0.9, 0.3],
          [-0.45, -1.9, 0.2]
        ],
        0.06,
        '#2f2c30'
      );
    },
    sh: b => {
      b.mt = 4;
      b.blob(0.44, IRON, 0, 0, 0, [1, 1, 1], { rough: 0.02 });
      b.cyl(0.2, 0.2, 1.9, '#cfc7b8', 0, -0.95, 0, [0, 0, 0], { seg: 20 });
      spring(b, 0.36, -0.38, -1.5, 11);
      b.cyl(0.44, 0.5, 0.24, RUST, 0, -1.68, 0, [0, 0, 0], { seg: 26 });
      b.mt = 7;
      b.box(0.86, 1.25, 0.1, '#c9bfae', 0, -0.78, 0.5, [0.06, 0, 0], { bevel: 0.05 });
      b.box(0.7, 0.16, 0.12, '#c8402f', 0, -0.5, 0.53, [0.06, 0, 0], { bevel: 0.03 });
    },
    ft: b => {
      tyre(b, 0, 0, 0, [Math.PI / 2, 0, 0], 1.12);
      b.mt = 4;
      b.cyl(0.62, 0.66, 0.42, '#b9b2a4', 0, 0.04, 0, [0, 0, 0], { seg: 34 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        b.cyl(0.06, 0.06, 0.12, IRON, Math.cos(a) * 0.42, 0.28, Math.sin(a) * 0.42, [0, 0, 0], { seg: 6 });
      }
      b.blob(0.34, IRON, 0, 0.3, 0, [1, 0.8, 1], { rough: 0.02 });
    },
    tail: b => {
      tyre(b, 0, 0, 0, [Math.PI / 2, 0, 0], 0.5);
      b.mt = 4;
      b.cyl(0.1, 0.1, 0.62, STEEL, 0, 0, 0, [0, 0, 0], { seg: 12 });
    },
    tip: b => {
      b.mt = 7;
      b.box(0.5, 1.25, 0.42, '#d8a62e', 0, -0.6, 0, [0, 0, 0], { bevel: 0.08 });
      b.mt = 1;
      for (const [i, c] of ['#ff4a2c', '#ffb02c', '#6ce05a'].entries())
        for (const s of [-1, 1]) b.blob(0.15, c, 0, -0.22 - i * 0.38, s * 0.21, [1, 1, 0.4], { glow: 0.9, vary: 0 });
      b.mt = 4;
      for (let i = 0; i < 3; i++)
        for (const s of [-1, 1]) b.add(new Ring(0.17, 0.025, 6, 22), '#4a3a22', [0, -0.22 - i * 0.38, s * 0.22]);
    },
    head: b => {
      // a boiler with a cat's idea of a face
      b.mt = 7;
      b.box(2.9, 1.95, 2.05, '#4f8a88', 0, 1.05, 0, [0, 0, 0], { bevel: 0.42, vary: 0.07 });
      b.blob(0.78, '#5b9693', -0.72, 0.62, 0.72, [1, 0.72, 0.72], { rough: 0.03, vary: 0.05 });
      b.blob(0.78, '#5b9693', 0.72, 0.62, 0.72, [1, 0.72, 0.72], { rough: 0.03, vary: 0.05 });
      b.box(1.0, 0.7, 0.05, '#c9bfae', -0.86, 1.72, 0.93, [-0.42, 0, 0.08], { bevel: 0.02 });
      b.box(0.78, 0.6, 0.06, RUST, 1.47, 1.1, -0.3, [0, Math.PI / 2, 0.1], { bevel: 0.02 });
      b.box(0.05, 1.2, 1.3, '#9a4a38', -1.47, 1.05, -0.2, [0, 0, 0], { bevel: 0.02 });
      b.mt = 4;
      for (const y of [0.18, 1.95])
        b.add(new Ring(1.0, 0.05, 8, 50), '#6e665c', [0, y, 0], [Math.PI / 2, 0, 0], [1.3, 0.85, 1]);
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++) b.blob(0.05, '#3c3835', s * 1.46, 0.4 + i * 0.26, 0.62, [0.5, 1, 1]);
      // headlamps for eyes, each in a tyre of its own
      for (const s of [-1, 1]) {
        b.mt = 4;
        b.cyl(0.62, 0.56, 0.3, '#6e665c', s * 0.68, 1.2, 1.02, [Math.PI / 2, 0, 0], { seg: 40 });
        b.add(new Ring(0.6, 0.07, 10, 44), '#d6cfc0', [s * 0.68, 1.2, 1.2]);
        b.add(new Ring(0.47, 0.03, 8, 40), IRON, [s * 0.68, 1.2, 1.2]);
      }
      b.mt = 1;
      b.blob(0.17, '#ff6a8a', 0, 0.78, 1.42, [1.25, 0.8, 0.7], { glow: 0.55, vary: 0, rough: 0.01 });
      b.mt = 4;
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          b.beam([s * 0.95, 0.66 - i * 0.13, 1.2], [s * 2.15, 0.86 - i * 0.3, 1.45], 0.018, '#d6cfc0', { seg: 6 });
      // ears: two road signs
      for (const s of [-1, 1]) {
        b.mt = 4;
        b.cyl(0.07, 0.07, 0.7, STEEL, s * 0.92, 2.1, 0, [0, 0, -s * 0.25], { seg: 12 });
        on(b, [s * 1.06, 2.52, 0], [0, -s * 0.22, -s * 0.3], () => {
          const tri = (r, d, c, z) => {
            b.mt = 7;
            b.add(new THREE.CylinderGeometry(r, r, d, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), c, [0, 0, z]);
          };
          tri(0.86, 0.07, '#c8321f', 0);
          tri(0.55, 0.07, '#f2ead9', 0.02);
          b.mt = 4;
          for (const q of [-0.22, 0.22]) b.blob(0.035, '#57524c', q, 0.1, 0.07, [1, 1, 0.5]);
        });
      }
      // the upper lip is a grille
      b.mt = 4;
      b.box(1.5, 0.1, 0.16, '#d6cfc0', 0, 0.47, 1.3, [0, 0, 0], { bevel: 0.03 });
      for (let i = 0; i < 7; i++)
        b.add(
          new THREE.ConeGeometry(0.085, 0.3, 10).toNonIndexed(),
          '#efe6d2',
          [-0.6 + i * 0.2, 0.3, 1.3],
          [Math.PI, 0, 0]
        );
      b.mt = 1;
      b.box(1.5, 0.5, 0.1, '#1c1513', 0, 0.18, 1.08, [0, 0, 0], { vary: 0 });
    },
    jaw: b => {
      b.mt = 7;
      b.box(2.0, 0.34, 0.62, '#d9cdb6', 0, -0.1, 0.62, [0, 0, 0], { bevel: 0.1, vary: 0.05 });
      b.mt = 4;
      b.box(2.1, 0.12, 0.14, '#d6cfc0', 0, 0.02, 0.95, [0, 0, 0], { bevel: 0.04 });
      for (let i = 0; i < 6; i++)
        b.add(new THREE.ConeGeometry(0.08, 0.26, 10).toNonIndexed(), '#efe6d2', [-0.5 + i * 0.2, 0.2, 0.86]);
      b.mt = 1;
      b.blob(0.3, '#c8405a', 0, 0.06, 0.5, [1.3, 0.3, 1.1], { rough: 0.02 });
    },
    lid: b => {
      b.mt = 7;
      b.add(
        new THREE.SphereGeometry(0.57, 26, 10, 0, TAU, 0, Math.PI / 2)
          .rotateX(Math.PI / 2)
          .scale(1, 1, 0.6)
          .toNonIndexed(),
        '#3f7270',
        [0, 0, 0.02]
      );
      b.mt = 4;
      b.box(1.1, 0.09, 0.1, '#d8a62e', 0, -0.02, 0.36, [0, 0, 0], { belev: 0.02 });
    }
  };
  const mesh = (fn, seed) => {
    Build.lite = small;
    const b = new Build(seed);
    b.mt = 4;
    fn(b);
    const m = new THREE.Mesh(b.finish().geo, W.lit);
    Build.lite = false;
    m.castShadow = true;
    m.frustumCulled = false;
    m.userData.always = m.userData.casts = true;
    return m;
  };
  const NAMES = [
      'torso',
      'hip',
      'head',
      'uaL',
      'uaR',
      'faL',
      'faR',
      'claw',
      'magnet',
      'thL',
      'thR',
      'shL',
      'shR',
      'ftL',
      'ftR',
      't0',
      't1',
      't2',
      't3',
      't4',
      'tip'
    ],
    ID = Object.fromEntries(NAMES.map((n, i) => [n, i])),
    SHARE = {
      uaL: 'ua',
      uaR: 'ua',
      shL: 'sh',
      shR: 'sh',
      ftL: 'ft',
      ftR: 'ft',
      t0: 'tail',
      t1: 'tail',
      t2: 'tail',
      t3: 'tail',
      t4: 'tail'
    };
  const P = NAMES.map(() => ({
    g: new THREE.Group(),
    p: V(),
    q: new THREE.Quaternion(),
    p0: V(),
    q0: new THREE.Quaternion(),
    s: 1
  }));
  P.forEach(o => root.add(o.g));
  let ready = false,
    step = 0,
    jaw = null;
  const lids = [],
    lens = [],
    eye = [V(), V()],
    geos = {},
    pupils = [];
  const headG = P[ID.head].g;
  // ---- the jugs that drive it
  const jugs = [0, 1, 2].map(i => ({
    i,
    g: new THREE.Group(),
    p: V(),
    hp: 0,
    on: 0,
    hit: 0,
    at: V(),
    q: new THREE.Quaternion()
  }));
  for (const j of jugs) {
    j.g.visible = false;
    root.add(j.g);
  }
  const eyes = [0, 1].map(i => ({ i, p: eye[i], hp: 0, hit: 0, eye: 1 }));
  const jugM = b => {
    b.mt = 1;
    b.cyl(0.4, 0.37, 0.72, '#ff9a24', 0, 0, 0, [0, 0, 0], { seg: 30, glow: 0.85, vary: 0.02 });
    b.blob(0.38, '#ffb64a', 0, 0.38, 0, [1, 0.55, 1], { glow: 0.7, vary: 0.02, rough: 0 });
    b.mt = 4;
    b.cyl(0.14, 0.16, 0.2, '#c8ddd6', 0, 0.66, 0, [0, 0, 0], { seg: 20 });
    for (const y of [-0.3, 0.02, 0.3]) b.add(new Ring(0.42, 0.03, 6, 30), IRON, [0, y, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      b.beam(
        [Math.cos(a) * 0.43, -0.4, Math.sin(a) * 0.43],
        [Math.cos(a) * 0.43, 0.4, Math.sin(a) * 0.43],
        0.025,
        IRON,
        { seg: 6 }
      );
    }
  };
  // ---- the pit: a bank of tractor tyres, four lamps on masts, and a name over the way in
  const IN = Math.PI,
    GAP = 0.36,
    MASTS = [0.95, 2.2, -0.95, -2.2].map(a => [
      PIT.x + Math.cos(a) * (PIT.r + 0.2),
      PIT.z + Math.sin(a) * (PIT.r + 0.2)
    ]),
    lights = [];
  function pit() {
    {
      const b = new Build(7400);
      Build.lite = true;
      tyre(b, 0, 0, 0, [Math.PI / 2, 0, 0], 0.82);
      Build.lite = false;
      const g = b.finish().geo,
        L = [];
      for (let k = 0; k < 2; k++) {
        const n = 74,
          r = PIT.r + 0.55;
        for (let i = 0; i < n; i++) {
          const a = ((i + k * 0.5) / n) * TAU;
          if (Math.abs(wrap(a - IN)) < GAP) continue;
          if (k && (i * 7) % 11 === 0) continue;
          L.push([
            PIT.x + Math.cos(a) * (r + ((i * 13) % 5) * 0.05),
            0.2 + k * 0.44,
            PIT.z + Math.sin(a) * (r + ((i * 13) % 5) * 0.05),
            i * 2.1,
            k && i % 9 === 4 ? 0.25 : 0
          ]);
        }
      }
      const m = new THREE.InstancedMesh(g, W.lit, L.length);
      L.forEach(([x, y, z, a, t], i) =>
        m.setMatrixAt(
          i,
          new THREE.Matrix4().compose(V(x, ground(x, z) + y, z), q0.setFromEuler(e0.set(t, a, 0)), V(1, 1, 1))
        )
      );
      m.frustumCulled = false;
      m.castShadow = true;
      scene.add(m);
      pit.ring = m;
    }
    {
      const m = mesh(b => {
        for (const [x, z] of MASTS)
          on(b, [x - PIT.x, ground(x, z), z - PIT.z], Math.atan2(PIT.x - x, PIT.z - z), () => {
            tower4(b, 0.5, 0.22, 0, 6.6, 6, '#8a5a44', 0.045);
            b.mt = 4;
            b.cyl(0.36, 0.2, 0.5, '#57524c', 0, 6.7, 0.25, [1.1, 0, 0], { seg: 24 });
            b.mt = 1;
            b.blob(0.29, '#ffe3a4', 0, 6.6, 0.47, [1, 1, 0.5], { glow: 1.1, vary: 0 });
          });
        const a = IN,
          x = Math.cos(a) * (PIT.r - 0.2),
          z = Math.sin(a) * (PIT.r - 0.2);
        on(b, [x, ground(PIT.x + x, PIT.z + z), z], -Math.PI / 2, () => {
          for (const s of [-1, 1]) {
            b.mt = 2;
            b.cyl(0.2, 0.26, 5.4, '#6d5239', s * 5.3, 2.7, 0, [0, 0, s * 0.03], { seg: 16 });
          }
          b.mt = 7;
          b.box(9.6, 1.35, 0.14, '#3b3a42', 0, 4.9, 0, [0, 0, 0.015], { bevel: 0.04, vary: 0.05 });
          b.box(9.2, 0.1, 0.18, '#c8402f', 0, 4.32, 0, [0, 0, 0.015]);
          b.mt = 1;
          scrap(b, 'CHATARRON', -3.95, 4.52, 0.84, { z: 0.14, seed: 5 });
          b.mt = 4;
          for (const s of [-1, 1]) b.beam([s * 5.25, 5.4, 0], [s * 4.3, 5.5, 0.02], 0.05, '#57524c');
        });
      }, 7401);
      m.position.set(PIT.x, 0, PIT.z);
      scene.add(m);
      pit.m = m;
    }
    for (const [x, z] of MASTS) lights.push(V(x + (PIT.x - x) * 0.03, ground(x, z) + 6.5, z + (PIT.z - z) * 0.03));
    lights.push(V(PIT.x - PIT.r + 0.6, 4.4, PIT.z));
    W.addCol(MASTS.map(([x, z]) => ({ t: 0, x, z, r: 0.6, y0: 0, y1: 7 })));
    W.addCol([-1, 1].map(s => ({ t: 0, x: PIT.x - PIT.r + 0.2, z: PIT.z + s * 5.3, r: 0.32, y0: 0, y1: 5 })));
  }
  function* making() {
    yield pit();
    for (const [i, n] of NAMES.entries()) {
      const k = SHARE[n] || n;
      if (geos[k]) {
        const m = geos[k].clone();
        m.userData.always = m.userData.casts = true;
        P[i].g.add(m);
      } else yield P[i].g.add((geos[k] = mesh(M[k], 7420 + i)));
    }
    P[ID.t3].s = 0.8;
    P[ID.t4].s = 0.66;
    P[ID.t2].s = 0.9;
    jaw = new THREE.Group();
    jaw.add(mesh(M.jaw, 7450));
    jaw.position.set(0, 0.1, 0.42);
    headG.add(jaw);
    yield 1;
    for (const s of [0, 1]) {
      const x = (s ? 1 : -1) * 0.68,
        L = new THREE.Mesh(
          new THREE.SphereGeometry(0.47, 30, 16, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.42),
          lensMat()
        );
      L.position.set(x, 1.2, 1.17);
      L.userData.always = true;
      L.frustumCulled = false;
      lens.push(L);
      headG.add(L);
      const l = new THREE.Group();
      l.add(mesh(M.lid, 7452));
      l.position.set(x, 1.2, 1.17);
      lids.push(l);
      headG.add(l);
    }
    const j = mesh(jugM, 7455);
    for (const q of jugs) q.g.add(j.clone());
    jugs.forEach(q => (q.g.children[0].userData.always = true));
    yield 1;
    S.p.y = ground(S.p.x, S.p.z);
    pose(3, 0);
    P.forEach(o => {
      o.g.position.copy(o.p);
      o.g.quaternion.copy(o.q);
    });
    ready = true;
  }
  // an old headlamp: ribs in the glass, a hot filament, and a slit that looks at you
  function lensMat() {
    return new THREE.ShaderMaterial({
      uniforms: {
        k: { value: 0 },
        look: { value: new THREE.Vector2() },
        hot: { value: 0 },
        dead: { value: 0 },
        swirl: { value: 0 },
        T: { value: 0 }
      },
      vertexShader:
        'varying vec2 q;varying vec3 n,v;void main(){q=position.xy/.47;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'uniform float k,hot,dead,swirl,T;uniform vec2 look;varying vec2 q;varying vec3 n,v;void main(){float r=length(q);vec2 d=q-look*.34;float rib=.5+.5*sin(q.x*34.+sin(q.y*9.)*.6);vec3 a=mix(vec3(1.,.62,.16),vec3(1.,.16,.05),hot),c=mix(a*.5,a*1.5,smoothstep(1.,.1,r));c*=.84+.2*rib;c+=vec3(1.,.86,.5)*exp(-dot(d,d)*7.)*.8;float s=smoothstep(.0,.05,length(vec2(d.x*2.6,d.y*.86))-.36);c=mix(vec3(.03,.015,.02),c,s);float w=.5+.5*sin(atan(q.y,q.x)*2.+r*13.-T*9.);c=mix(c,a*(.25+1.3*w),swirl);float f=pow(1.-max(0.,dot(n,v)),2.5);vec3 off=vec3(.10,.09,.085)*(.6+.5*rib);c=mix(off,c*1.5,k*(1.-dead));if(dead>.5){float cr=smoothstep(.03,.0,abs(q.x*.7+q.y*.5+.12*sin(q.y*17.)))+smoothstep(.03,.0,abs(q.x*.5-q.y*.8+.1*sin(q.x*13.)));c+=cr*.22;}c+=f*vec3(.3,.36,.4)+smoothstep(.16,.0,length(q-vec2(-.34,.42)))*.9*(1.-.6*dead);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
  }
  // ---- how the parts stand, for each shape it can take
  const lookQ = (q, d, tw = 0) => {
      q.setFromUnitVectors(DOWN, t3.copy(d).normalize());
      if (tw) q.multiply(q0.setFromAxisAngle(Y1, tw));
      return q;
    },
    knee = V(),
    ab = V();
  const bend = (a, b, l1, l2, pole, out) => {
    ab.copy(b).sub(a);
    let d = ab.length();
    const far = l1 + l2 - 0.02;
    if (d > far) {
      b.copy(a).addScaledVector(ab, far / d);
      d = far;
      ab.copy(b).sub(a);
    }
    d = Math.max(d, Math.abs(l1 - l2) + 0.05);
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    ab.normalize();
    t3.copy(pole).addScaledVector(ab, -pole.dot(ab)).normalize();
    return out.copy(a).addScaledVector(ab, x).addScaledVector(t3, h);
  };
  const put = (n, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const o = P[ID[n]];
      o.p.set(x, y, z);
      o.q.setFromEuler(e0.set(rx, ry, rz, 'YXZ'));
      return o;
    },
    limb = (n, a, b, tw) => {
      const o = P[ID[n]];
      o.p.copy(a);
      lookQ(o.q, t2.copy(b).sub(a), tw);
      return o;
    },
    POLE = [V(-0.25, 0, 1), V(0.25, 0, 1)],
    A = V(),
    B = V(),
    C = V(),
    D = V(),
    FWD = V(0, 0.1, 1),
    OUT = [V(-1, -0.35, -0.5), V(1, -0.35, -0.5)];
  const jug = (i, x, y, z, rx = 0, rz = 0) => {
    const j = jugs[i];
    j.at.set(x, y, z);
    j.q.setFromEuler(e0.set(rx, 0, rz));
  };
  function tail(x, y, z, T, up, k = 1) {
    A.set(x, y, z);
    let a = 0,
      h = -0.2;
    for (let i = 0; i < 6; i++) {
      const n = i < 5 ? 't' + i : 'tip',
        L = [0.62, 0.6, 0.56, 0.5, 0.44, 0.6][i];
      a += Math.sin(T * 1.7 - i * 0.75) * 0.2 * k;
      h += up;
      B.set(A.x + Math.sin(a) * L * Math.cos(h), A.y + Math.sin(h) * L, A.z - Math.cos(a) * Math.cos(h) * L);
      const o = P[ID[n]];
      o.p.copy(i < 5 ? t2.copy(A).lerp(B, 0.5) : A);
      lookQ(o.q, t2.copy(B).sub(A));
      A.copy(B);
    }
  }
  const heapAt = {
    torso: [0, 1.25, -0.6, -1.35, 0.5, 0.1],
    hip: [-2, 0.5, 0.9, 0.2, 0.7, 0.1],
    head: [0.4, 2.1, 1.0, -0.1, 0, 0.16],
    uaL: [-2.4, 0.75, -1.6, 0, 0.5, 1.5],
    uaR: [2.9, 0.7, -0.9, 0, -0.4, 1.45],
    faL: [-3.1, 0.55, 1.2, 0, 1.1, 1.52],
    faR: [2.9, 0.5, 1.5, 0, 2.3, 1.55],
    claw: [-2.4, 0.3, 2.6, 0.22, 0, 2.95],
    magnet: [2.5, 1.0, 2.5, 0.62, 0.3, 0.25],
    thL: [-1.9, 0.58, -2.6, 1.57, 0.7, 0],
    thR: [2.2, 0.58, -2.4, 1.57, -0.6, 0],
    shL: [-0.6, 0.5, 2.7, 1.5, 1.2, 0],
    shR: [1.1, 0.45, -3.2, 1.5, 0.2, 0],
    ftL: [-1.2, 0.36, 1.9, 0, 0, 0],
    ftR: [1.45, 0.36, 2.3, 0, 1, 0],
    t0: [3.6, 0.22, 0.3, 0, 0, 0],
    t1: [3.7, 0.5, 0.35, 0, 1, 0.1],
    t2: [-3.4, 0.2, -0.4, 0, 0, 0],
    t3: [-3.9, 0.18, 2.3, 0, 2, 0],
    t4: [0.3, 0.16, 3.5, 0, 1, 0],
    tip: [3.3, 0.3, 3.0, 1.45, 0.8, 0]
  };
  const QCAR = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
  function pose(f, T) {
    if (f === 0) {
      // a giant on two legs. Sitting down is the same giant, lower
      const c = S.crouch,
        sw = Math.sin(S.ph) * 0.22 * cl(S.v / 2),
        bob = Math.abs(Math.cos(S.ph)) * 0.16 * cl(S.v / 2) + Math.sin(T * 1.6) * 0.05;
      const hy = 4.55 - c + bob,
        hx = sw,
        lean = S.lean + Math.sin(T * 1.6) * 0.012 - S.flinch * 0.22,
        cs = Math.cos(lean),
        sn = Math.sin(lean),
        up = (x, y, z, out) => {
          const a = S.twist,
            X = x * Math.cos(a) + z * Math.sin(a),
            Z = -x * Math.sin(a) + z * Math.cos(a);
          return out.set(hx + X, hy + y * cs - Z * sn, y * sn + Z * cs - S.back * 1);
        };
      put('hip', hx, hy, -S.back, lean * 0.4, 0, sw * 0.2);
      up(0, 2.55, 0.25, A);
      const to = P[ID.torso];
      to.p.copy(A);
      to.q.setFromEuler(e0.set(lean, S.twist, sw * 0.18, 'XYZ'));
      up(0, 4.55, 0.5, A);
      const he = P[ID.head];
      he.p.copy(A);
      he.q.setFromEuler(e0.set(lean * 0.35 + S.hx, S.hy + S.twist * 0.4, -sw * 0.25 + S.tilt, 'YXZ'));
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          L = i ? 'R' : 'L',
          ph = S.ph + i * Math.PI,
          st = cl(S.v / 2),
          fz = Math.cos(ph) * 1.15 * st * Math.sign(S.v || 1) + c * 0.28 + S.sit * 2.5,
          fy = 0.34 + Math.max(0, -Math.sin(ph)) * 1.1 * st + S.lift[i];
        A.set(hx + s * 1.1, hy - 0.12, -S.back);
        B.set(s * (1.35 + c * 0.22), fy + 0.42, fz);
        bend(A, B, 1.98, 1.92, POLE[i], knee);
        limb('th' + L, A, knee);
        limb('sh' + L, knee, B);
        put('ft' + L, B.x, fy, fz, Math.max(0, -Math.sin(ph)) * 0.25 * st, 0, 0);
        up(s * 1.72, 3.9, -0.05, A);
        D.set(
          hx + s * (2.55 + 0.25 * c),
          Math.max(1.35, 3.6 - c * 0.25 - S.sit * 2) + Math.sin(T * 1.6 + i) * 0.08,
          0.7 + Math.cos(ph + Math.PI) * 0.9 * st
        );
        D.lerp(hand[i], sm(hw[i]));
        bend(A, D, 2.5, 2.2, OUT[i], knee);
        limb('ua' + L, A, knee);
        limb('fa' + L, knee, D);
        const h = P[ID[i ? 'magnet' : 'claw']];
        h.p.copy(D);
        t2.copy(D)
          .sub(knee)
          .normalize()
          .lerp(DOWN, 0.45 * (1 - sm(hw[i])));
        if (i && S.mode === 'pull') t2.set(Math.sin(S.aim), -0.18, Math.cos(S.aim));
        lookQ(h.q, t2);
      }
      tail(hx, hy + 0.1, -0.7 - S.back, T, c > 1.5 ? 0.12 : 0.2);
      const k = [
        [-0.72, 3.5, 1.72],
        [0.72, 3.5, 1.72],
        [0, 1.6, 1.62]
      ];
      for (const [i, [x, y, z]] of k.entries()) {
        up(x, y, z, A);
        jug(i, A.x, A.y, A.z, lean);
      }
    } else if (f === 1) {
      // a wagon with a face in front and its jugs at the back
      const b = Math.sin(T * 13) * 0.025 + S.air,
        r = S.roll,
        y = 1.15 + S.air;
      put('torso', 0, 2.3 + b, 0.15, Math.PI / 2 - S.nose, 0, 0);
      P[ID.torso].q.multiply(q0.setFromAxisAngle(Y1, Math.PI));
      put('hip', 0, 3.15 + b, -1.35, 0, 0, 0);
      put('head', 0, 2.25 + b, 2.9, -0.05 + S.hx * 0.5 - S.nose, S.hy * 0.5, Math.sin(T * 3) * 0.03);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          L = i ? 'R' : 'L';
        const w = P[ID['ft' + L]];
        w.p.set(s * 1.75, y, 1.75);
        w.q
          .setFromEuler(e0.set(0, S.steer, 0))
          .multiply(q0.setFromAxisAngle(X1, r))
          .multiply(q0.setFromEuler(new THREE.Euler(0, 0, (-s * Math.PI) / 2)));
        const u = P[ID['ua' + L]];
        u.p.set(s * 0.35, 0.68 + S.air, -1.7);
        u.q.setFromAxisAngle(X1, r * 1.65).multiply(q0.setFromUnitVectors(DOWN, t3.set(s, 0, 0)));
        limb('th' + L, A.set(s * 0.75, 3.35 + b, -2.2), B.set(s * 1.25, 5.1 + b, -3.0));
        limb('sh' + L, A.set(s * 1.5, 2.55 + b, 1.1), B.set(s * 1.5, 2.45 + b, -1));
        const op = Math.sin(T * 5 + i) * 0.1;
        A.set(s * 1.45, 2.0 + b, 2.3);
        B.set(s * (1.95 + op), 1.45 + b, 4.2);
        limb('fa' + L, A, B);
        const h = P[ID[i ? 'magnet' : 'claw']];
        h.p.copy(A).addScaledVector(t2.copy(B).sub(A).normalize(), 2.15);
        lookQ(h.q, t2.set(-s * 0.25, -0.05, 1));
      }
      tail(0, 2.5 + b, -2.9, T, 0.16, 1.6);
      for (let i = 0; i < 3; i++) jug(i, (i - 1) * 0.98, 2.35 + b + (i === 1 ? 0.55 : 0), -2.75, -0.2);
    } else if (f === 2) {
      // a top: everything stacked, and two arms going round
      const h = Math.abs(Math.sin(S.hops)) * 0.5 * S.sv,
        w = Math.sin(T * 7) * 0.06 * S.sv,
        t = S.spin;
      put('ftL', 0, 0.34 + h * 0.6, 0, 0, t, 0);
      put('ftR', 0, 0.98 + h * 0.8, 0, 0, t, 0);
      for (const i of [0, 1]) put(i ? 'uaR' : 'uaL', i ? 0.55 : -0.55, 3.9 + h, i ? -0.4 : 0.4, 0, 0, w);
      put('hip', 0, 4.15 + h, 0, 0, t, w);
      put('torso', 0, 5.05 + h, -0.1, Math.PI / 2, 0, w);
      P[ID.torso].q.multiply(q0.setFromAxisAngle(Y1, Math.PI));
      put('head', 0, 5.9 + h, 0.75, S.hx + 0.3, S.hy, Math.sin(T * 2.3) * 0.06 + S.tilt);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          L = i ? 'R' : 'L',
          a = t + i * Math.PI,
          k = S.sv,
          cx = Math.cos(a),
          cz = -Math.sin(a),
          at = (r, y, o) => o.set(cx * r, y + h, cz * r);
        const lo = mix(2.6, 0.0, k);
        at(1.2, 4.5, A);
        at(2.75, 3.35 + lo * 0.5, B);
        limb('th' + L, A, B);
        at(4.25, 2.1 + lo * 0.7, C);
        limb('sh' + L, B, C);
        at(6.2, 1.15 + lo, D);
        limb('fa' + L, C, D);
        const g = P[ID[i ? 'magnet' : 'claw']];
        g.p.copy(D);
        lookQ(g.q, t2.copy(D).sub(C));
      }
      tail(0, 5.0 + h, -2.2, T, 0.2, 1.5);
      for (let i = 0; i < 3; i++) jug(i, 0, -5, 0);
    } else
      for (const n in heapAt) {
        const [x, y, z, a, b, c] = heapAt[n],
          k = S.mode === 'sleep' ? Math.sin(T * 1.1 + x) * 0.018 : 0;
        put(n, x, y + (y > 1 ? k * 2 : 0), z, a, b, c + k * 0.5);
      }
  }
  Object.assign(S, { back: 0, sit: 0, hx: 0, hy: 0, tilt: 0, lift: [0, 0], aim: 0, air: 0, nose: 0, steer: 0 });
  let boss = -1;
  const shape = (f, d = 2.1) => {
    P.forEach(o => {
      o.p0.copy(o.g.position);
      o.q0.copy(o.g.quaternion);
    });
    S.form = f;
    S.morph = 0;
    S.md = d;
  };
  // ---- what flies and rolls
  const RINGS = [],
    mk = () => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
          blending: THREE.AdditiveBlending,
          uniforms: { k: { value: 0 }, u: { value: 0 } },
          vertexShader:
            'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'uniform float k,u;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x),e=smoothstep(.10,.0,abs(r-.9))+.55*smoothstep(.05,.0,abs(r-u*.9))+.16*smoothstep(1.,.2,r)*step(r,.9)+.35*smoothstep(.06,.0,abs(r-.74))*step(.1,sin(a*12.+u*5.));gl_FragColor=vec4(mix(vec3(1.,.75,.3),vec3(1.9,.3,.1),u)*e*k,1.);}'
        })
      );
      m.visible = false;
      m.frustumCulled = false;
      m.renderOrder = 3;
      scene.add(m);
      return m;
    };
  const shots = Array.from({ length: 7 }, () => ({
    on: 0,
    g: new THREE.Group(),
    m: mk(),
    p: V(),
    v: V(),
    from: V(),
    to: V(),
    t: 0,
    d: 1,
    r: 0,
    roll: 0,
    a: 0
  }));
  const fillShots = () => {
    for (const [i, s] of shots.entries()) {
      const b = new Build(7480 + (i % 2));
      Build.lite = true;
      tyre(b, 0, 0, 0, [Math.PI / 2, 0, 0], 0.72);
      Build.lite = false;
      if (!fillShots.g) fillShots.g = b.finish().geo;
      const m = new THREE.Mesh(fillShots.g, W.lit);
      m.castShadow = true;
      m.userData.always = true;
      m.frustumCulled = false;
      s.g.add(m);
      s.g.visible = false;
      scene.add(s.g);
    }
  };
  const waveM = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 0 } },
      vertexShader:
        'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float k;varying float y;void main(){gl_FragColor=vec4(vec3(1.,.55,.14)*pow(1.-y,2.)*k,1.);}'
    }),
    ring = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, 0.45, 0), waveM);
  ring.visible = false;
  ring.frustumCulled = false;
  ring.renderOrder = 4;
  scene.add(ring);
  let wave = 0;
  const waveAt = V(),
    sparks = Array.from({ length: 70 }, () => ({ t: 9, p: V(), v: V(), c: 0, s: 1 }));
  let si = 0;
  const burst = (p, n, c, sp = 6) => {
      for (let i = 0; i < n; i++) {
        const s = sparks[si++ % sparks.length];
        s.t = 0;
        s.c = c;
        s.s = 0.5 + Math.random();
        s.p.copy(p);
        s.v.set((Math.random() - 0.5) * sp * 1.6, Math.random() * sp, (Math.random() - 0.5) * sp * 1.6);
      }
    },
    loc = (v, out) => out.copy(v).applyAxisAngle(Y1, S.face).add(S.p),
    into = (w, out) => out.copy(w).sub(S.p).applyAxisAngle(Y1, -S.face);
  const quake = (p, k = 1) => {
      snd.stomp(k);
      X.jolt(0.55 * k);
      burst(t2.copy(p).setY(p.y + 0.3), 12, 2, 5);
    },
    shock = p => {
      waveAt.copy(p);
      wave = 0.001;
      quake(p, 1);
    };
  const go = (m, t) => {
    S.mode = m;
    S.t = t;
    S.t0 = t;
    S.did = 0;
  };
  const fling = (from, far, up) => {
    tmp.copy(me.p).sub(from).setY(0);
    if (tmp.lengthSq() < 0.01) tmp.set(Math.sin(S.face), 0, Math.cos(S.face));
    tmp.normalize();
    me.v.x = tmp.x * far;
    me.v.z = tmp.z * far;
    X.fling(up);
  };
  function hurt(r, from, why, far = 14, up = 6) {
    if (r.safe > 0 || r.lost || r.won) return false;
    r.safe = 2.4;
    r.lives--;
    X.jolt(1);
    snd.snap(1);
    fling(from, far, up);
    if (r.lives <= 0) {
      r.lost = 1;
      say('Chatarr\u00f3n sweeps you onto the pile with everything else.', 4);
    } else say(`${why} ${r.lives} ${r.lives === 1 ? 'life' : 'lives'} left.`, 2.5);
    return true;
  }
  const high = () => me.p.y - kids.floor - ground(me.p.x, me.p.z),
    flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function lob(r, n, from) {
    let k = 0;
    for (const s of shots) {
      if (s.on) continue;
      if (k >= n) break;
      const a = k ? k * 2.4 + Math.random() : 0,
        q = k ? 3.4 + Math.random() * 2 : 0;
      s.to.set(me.p.x + me.v.x * 0.55 + Math.cos(a) * q, 0, me.p.z + me.v.z * 0.55 + Math.sin(a) * q);
      const o = pitOut(s.to.x, s.to.z) + 1;
      if (o > 0) {
        const d = flat(s.to, PIT);
        s.to.x += ((PIT.x - s.to.x) * o) / d;
        s.to.z += ((PIT.z - s.to.z) * o) / d;
      }
      s.to.y = ground(s.to.x, s.to.z);
      s.from.copy(from);
      s.on = 1;
      s.t = -k * 0.22;
      s.d = 1.25;
      s.r = Math.random() * 6;
      k++;
    }
    snd.flap(1);
  }
  function rollers(n) {
    let k = 0;
    for (const s of shots) {
      if (s.on) continue;
      if (k >= n) break;
      const a = Math.atan2(me.p.x - S.p.x, me.p.z - S.p.z) + (k - (n - 1) / 2) * 0.34;
      s.p.set(S.p.x + Math.sin(a) * 3.4, 0, S.p.z + Math.cos(a) * 3.4);
      s.v.set(Math.sin(a) * 8.5, 0, Math.cos(a) * 8.5);
      s.a = a;
      s.on = 2;
      s.t = -k * 0.3;
      s.roll = 0;
      k++;
    }
    snd.rumble ? snd.rumble(0.5) : 0;
  }
  // ---- being hit
  const left = () => (S.form === 2 ? eyes.filter(e => e.hp > 0).length : jugs.filter(j => j.hp > 0).length);
  function struck(j, r) {
    if (!r || j.hp <= 0 || S.morph < 1 || /fall|change|wake/.test(S.mode)) return;
    j.hp -= X.power();
    j.hit = 1;
    S.flinch = 1;
    snd.clunk(1);
    const at = j.p;
    burst(at, 10, 0, 6);
    if (j.hp > 0) {
      snd.note(3 + boss, 0.08, 0.2);
      say(j.eye ? 'Crack! That lamp is going.' : 'A crack! One more.', 1.6);
      return;
    }
    snd.snap(1);
    snd.pop(1);
    X.jolt(0.5);
    burst(at, 26, 1, 10);
    const n = left(),
      tot = JUGS[boss];
    r.broken++;
    if (n) {
      say(j.eye ? 'One lamp out. The other one is furious.' : `Smash! Juice everywhere. ${n} to go.`, 2.5);
      S.cd = Math.min(S.cd, 0.8);
      return;
    }
    void tot;
    next(r);
  }
  function next(r) {
    hw[0] = hw[1] = 0;
    if (boss >= 2) {
      r.won = 1;
      go('fall', 3.2);
      shape(3, 1.7);
      snd.chord([7, 5, 3, 0], 0.1, 0.16);
      quake(S.p, 1);
      say('Both lamps go dark. It thinks about it, and comes down all at once.', 5);
      return;
    }
    boss++;
    go('change', 3.1);
    shape(3, 0.9);
    quake(S.p, 0.8);
    snd.growl(1);
    say(
      boss === 1 ? 'It falls to pieces. The pieces are not finished.' : 'Apart again. Now it is stacking itself up.',
      3.5
    );
  }
  const arm = () => {
    if (boss === 2)
      eyes.forEach(e => {
        e.hp = HP[2];
        e.hit = 0;
      });
    else
      jugs.forEach((j, i) => {
        j.hp = i < JUGS[boss] ? HP[boss] : 0;
        j.hit = 0;
      });
  };
  const TIP = [
    'Shoot the three juice jugs it runs on. Keep moving, and jump when it stamps.',
    'Its jugs are at the back now. Let it charge, step aside, and shoot while it is stuck in the tyres.',
    'Shoot out the headlamps. Jump over the arms, or run in under them.'
  ];
  // ---- a fight, moment by moment. True when it is over
  function play(dt, r) {
    r.safe = Math.max(0, r.safe - dt);
    r.cool = Math.max(0, r.cool - dt);
    r.fed = boss * 4 + (S.form === 2 ? 2 - left() : 3 - left());
    const d = flat(me.p, S.p),
      T = X.T(),
      to = Math.atan2(me.p.x - S.p.x, me.p.z - S.p.z);
    S.t -= dt;
    r.goal = null;
    r.line =
      S.mode === 'change' || r.won
        ? ''
        : boss === 2
          ? `${left()} of 2 headlamps lit`
          : `${left()} of 3 juice jugs left`;
    if (r.won) {
      if (S.t <= 0) return true;
      return false;
    }
    const turn = k => {
        S.face += wrap(to - S.face) * damp(k, dt);
      },
      step = (v, a = S.face) => {
        S.p.x += Math.sin(a) * v * dt;
        S.p.z += Math.cos(a) * v * dt;
      },
      aimAt = (x, z) => {
        goal.set(x, ground(x, z), z);
      };
    if (S.mode === 'change') {
      S.v = 0;
      if (S.t < 1.9 && !S.did) {
        S.did = 1;
        shape(boss, 1.7);
        snd.charge ? snd.charge(1) : 0;
        const c = flat(S.p, PIT);
        S.c0 = { x: S.p.x, z: S.p.z, c };
      }
      if (S.did) {
        const k = boss === 2 ? 0.7 : 0.2;
        S.p.x += (PIT.x - S.p.x) * damp(k * 2, dt);
        S.p.z += (PIT.z - S.p.z) * damp(k * 2, dt);
        turn(1.5);
      }
      if (S.t <= 0) {
        arm();
        go('walk', 0);
        S.cd = 1.2;
        S.roar = 1;
        snd.mew(1, 0.42);
        snd.growl(1);
        say(TIP[boss], 6);
      }
      return false;
    }
    if (S.mode === 'wake') {
      turn(2);
      if (S.t <= 0) {
        go('walk', 0);
        S.cd = 1.6;
        arm();
      }
      return false;
    }
    if (S.mode === 'daze') {
      S.v = 0;
      S.sv += -S.sv * damp(4, dt);
      if (S.t <= 0) {
        go('walk', 0);
        S.cd = 0.8;
      }
      return bump(r, d);
    }
    if (boss === 0) giant(dt, r, d, turn, step, aimAt, to);
    else if (boss === 1) wagon(dt, r, d, turn, step, to, T);
    else top(dt, r, d, turn, step, to);
    return bump(r, d);
  }
  function bump(r, d) {
    const R = S.form === 0 ? 1.9 : S.form === 1 ? 2.5 : 1.5;
    if (d < R && high() < 4) {
      const k = (R - d) / Math.max(d, 0.05);
      me.p.x += (me.p.x - S.p.x) * k;
      me.p.z += (me.p.z - S.p.z) * k;
    }
    const o = flat(S.p, PIT),
      lim = PIT.r - (S.form === 1 ? 2.6 : 4);
    if (o > lim) {
      S.p.x += ((PIT.x - S.p.x) * (o - lim)) / o;
      S.p.z += ((PIT.z - S.p.z) * (o - lim)) / o;
    }
    if (wave > 0) {
      const R0 = wave * 15,
        q = flat(me.p, waveAt);
      if (Math.abs(q - R0) < 0.75 && high() < 0.55 && wave < 0.95) hurt(r, waveAt, 'The ground hit you.', 9, 6);
    }
    return false;
  }
  function giant(dt, r, d, turn, step, aimAt, to) {
    if (S.mode === 'walk') {
      turn(1.8);
      const v = d > 8.5 ? 3 : d < 5 ? -1.6 : 0;
      S.v += (v - S.v) * damp(2.5, dt);
      const was = Math.floor(S.ph / Math.PI);
      S.ph += Math.abs(S.v) * dt * 1.15;
      step(S.v);
      if (Math.floor(S.ph / Math.PI) !== was && Math.abs(S.v) > 0.5) {
        snd.stomp(0.5);
        X.jolt(0.14 * cl(1.5 - d / 16));
        loc(t3.set((was % 2 ? 1 : -1) * 1.35, 0.2, 0.8), t2);
        burst(t2.clone(), 4, 2, 2);
      }
      S.cd -= dt;
      if (S.cd <= 0) {
        const o = ['stamp', 'lob', 'pull', 'smash'].filter(
            m => m !== S.last && (m !== 'smash' || d < 9) && (m !== 'pull' || d > 6)
          ),
          m = o[Math.floor(Math.random() * o.length)];
        S.last = m;
        go(m, { stamp: 1.15, lob: 1.5, pull: 3.3, smash: 1.2 }[m]);
        S.n = m === 'smash' ? 2 : 1;
        snd.growl(0.7);
        if (m === 'pull') {
          snd.hum(1);
        }
      }
    } else S.v += -S.v * damp(6, dt);
    const u = 1 - S.t / S.t0;
    if (S.mode === 'stamp') {
      S.lift[1] = Math.sin(sm(u) * Math.PI * 0.5) * 2.2;
      S.leanT = -0.12;
      if (S.t <= 0) {
        S.lift[1] = 0;
        loc(t3.set(1.35, 0, 0.6), t2);
        shock(t2.clone().setY(ground(t2.x, t2.z) + 0.05));
        go('walk', 0);
        S.cd = 1.2;
      }
    }
    if (S.mode === 'lob') {
      turn(3);
      hw[0] += (1 - hw[0]) * damp(7, dt);
      hand[0].set(
        -1.5 - 1.2 * (1 - u),
        u < 0.45 ? 2.2 : mix(2.2, 11.5, sm((u - 0.45) / 0.4)),
        u < 0.45 ? 2.3 : mix(2.3, -0.5, sm((u - 0.45) / 0.4))
      );
      if (u > 0.88) hand[0].set(-1.3, 8.5, 4.2);
      S.leanT = u < 0.45 ? 0.75 : u < 0.88 ? -0.2 : 0.3;
      if (u > 0.88 && !S.did) {
        S.did = 1;
        lob(r, 3, loc(t3.set(-1.3, 9, 3.5), t2).clone());
      }
      if (S.t <= 0) {
        go('walk', 0);
        S.cd = 1.2;
      }
    }
    if (S.mode === 'smash') {
      const i = Math.sin(wrap(to - S.face)) > 0 ? 1 : 0;
      if (!S.did && u < 0.55) {
        S.side = i;
        turn(4);
        const q = Math.min(6.6, Math.max(3.2, d));
        aimAt(S.p.x + Math.sin(to) * q, S.p.z + Math.cos(to) * q);
      }
      const k = S.side;
      hw[k] += (1 - hw[k]) * damp(9, dt);
      if (u < 0.8) {
        hand[k].set(k ? 1.3 : -1.3, 11.2, 1.2);
        S.leanT = -0.25;
      } else {
        into(goal, t2);
        hand[k].set(t2.x, 0.9, t2.z);
        S.leanT = 0.95;
      }
      if (S.t <= 0) {
        quake(goal, 1);
        if (flat(me.p, goal) < 2.7 && high() < 3) hurt(r, S.p, 'Flattened!', 15, 7);
        if (--S.n > 0) {
          go('smash', 0.95);
        } else {
          go('stuck', 1.3);
        }
      }
    }
    if (S.mode === 'stuck') {
      S.leanT = 0.95;
      if (S.t <= 0) {
        go('walk', 0);
        S.cd = 1.3;
      }
    }
    if (S.mode === 'pull') {
      S.aim = wrap(to - S.face);
      turn(1.2);
      hw[1] += (1 - hw[1]) * damp(6, dt);
      hand[1].set(Math.sin(S.aim) * 4 + 1.2, 4.6, Math.cos(S.aim) * 4.4);
      S.leanT = 0.3;
      if (u > 0.22 && u < 0.95) {
        const k = 6.3 * sm((u - 0.22) / 0.2);
        if (d > 2.5) {
          me.p.x -= Math.sin(to) * k * dt;
          me.p.z -= Math.cos(to) * k * dt;
        }
        if (d < 4.4 && !r.safe) {
          hurt(r, S.p, 'Stuck to the magnet, and thrown.', 20, 9);
          S.t = Math.min(S.t, 0.1);
        }
      }
      if (S.t <= 0) {
        snd.hum(0);
        go('walk', 0);
        S.cd = 1.5;
      }
    }
    if (!/smash|stuck/.test(S.mode)) {
      if (S.mode !== 'lob') hw[0] += -hw[0] * damp(4, dt);
      if (S.mode !== 'pull') hw[1] += -hw[1] * damp(4, dt);
    }
    if (S.mode === 'walk') S.leanT = 0.06 + S.v * 0.03;
  }
  function wagon(dt, r, d, turn, step, to, T) {
    S.leanT = 0;
    if (S.mode === 'walk') {
      turn(1.5);
      S.v += (3.4 - S.v) * damp(1.5, dt);
      if (d < 6) S.v += -S.v * damp(4, dt);
      step(S.v, S.face);
      S.steer = cl(wrap(to - S.face), -0.5, 0.5);
      S.cd -= dt;
      if (S.cd <= 0) {
        if (Math.random() < 0.3 && S.last !== 'rollers') {
          S.last = 'rollers';
          go('spit', 0.9);
          snd.growl(0.6);
        } else {
          S.last = 'dash';
          go('rev', 1.15);
          snd.growl(1);
          snd.rumble && snd.rumble(0.6);
        }
      }
    }
    if (S.mode === 'spit') {
      turn(3);
      S.v *= Math.exp(-4 * dt);
      if (S.t <= 0) {
        rollers(3);
        snd.pop(1);
        go('walk', 0);
        S.cd = 1.8;
      }
    }
    if (S.mode === 'rev') {
      S.face += wrap(to - S.face) * damp(S.t > 0.3 ? 5 : 0, dt);
      S.v = -1.4;
      step(S.v);
      S.nose += (0.16 - S.nose) * damp(5, dt);
      S.roll += 24 * dt;
      if (Math.random() < dt * 40) {
        loc(t3.set((Math.random() - 0.5) * 3, 0.3, -2.6), t2);
        burst(t2.clone(), 1, 2, 3);
      }
      if (S.t <= 0) {
        go('dash', 2.6);
        S.v = 9;
        snd.mew(1, 0.5);
      }
    } else S.nose += -S.nose * damp(5, dt);
    if (S.mode === 'dash') {
      S.v += (21 - S.v) * damp(3, dt);
      const q = S.p.clone();
      step(S.v);
      S.face += cl(wrap(to - S.face), -0.5, 0.5) * dt * 0.55;
      loc(t3.set(0, 0, 3), t2);
      if ((flat(me.p, t2) < 2.5 || flat(me.p, S.p) < 2.5) && high() < 2.6) hurt(r, q, 'Run over!', 20, 9);
      if (flat(S.p, PIT) > PIT.r - 2.8 && Math.cos(Math.atan2(S.p.x - PIT.x, S.p.z - PIT.z) - S.face) > 0) {
        quake(t2, 1);
        snd.clunk(1);
        burst(t2.clone().setY(1.2), 22, 2, 9);
        go('daze', 3.6);
        S.v = 0;
        S.air = 0.5;
        say('Stuck! Get behind it.', 2);
        S.flinch = 1;
      } else if (S.t <= 0) {
        go('walk', 0);
        S.cd = 0.7;
      }
    }
    S.roll += (S.v * dt) / 1.12;
  }
  function top(dt, r, d, turn, step, to) {
    S.leanT = 0;
    if (S.mode === 'walk') {
      turn(3);
      S.sv += -S.sv * damp(3, dt);
      S.v = 0;
      S.cd -= dt;
      if (S.cd <= 0) {
        if (S.last === 'whirl' && Math.random() < 0.55) {
          S.last = 'lob';
          go('hurl', 1);
          snd.growl(0.7);
        } else {
          S.last = 'whirl';
          go('whirl', 6.2);
          S.dir = Math.random() < 0.5 ? 1 : -1;
          snd.growl(1);
        }
      }
    }
    if (S.mode === 'hurl') {
      turn(4);
      if (S.t <= 0) {
        lob(r, 5, loc(t3.set(0, 7.5, 2), t2).clone());
        go('walk', 0);
        S.cd = 1.6;
      }
    }
    if (S.mode === 'whirl') {
      turn(4);
      S.sv += (1 - S.sv) * damp(1.6, dt);
      const last = left() === 1;
      step((last ? 3.6 : 2.8) * S.sv, to);
      S.hops += dt * 6 * S.sv;
      if (S.sv > 0.75) {
        const a = Math.atan2(-(me.p.z - S.p.z), me.p.x - S.p.x) - S.face,
          h = high();
        for (const i of [0, 1]) {
          const q = wrap(a + 0 - (S.spin + i * Math.PI) + 0);
          if (Math.abs(q) < 0.2 && d < 8.2 && d > 3.4) {
            const y = d < 4.25 ? 2.6 : Math.max(1.05, 2.1 - (d - 4.25) * 0.49);
            if (h < y + 0.15 && h + kids.tall * 1.1 > y - 0.55) hurt(r, S.p, 'Swept away!', 16, 7);
          }
        }
      }
      if (S.t <= 0) {
        go('daze', 2.6);
        say('Dizzy. Now!', 1.5);
      }
    }
    S.spin = (S.spin + S.dir * dt * (left() === 1 ? 2.5 : 2.05) * S.sv + TAU) % TAU;
  }
  const api = {
    S,
    P,
    jugs,
    eyes,
    shots,
    root,
    lights,
    pose,
    shape,
    get boss() {
      return boss;
    },
    set boss(v) {
      boss = v;
    },
    get ready() {
      return ready;
    },
    get head() {
      return headG;
    },
    struck,
    go,
    arm,
    next,
    get wave() {
      return wave;
    },
    IN: V(PIT.x - PIT.r + 2.6, 0, PIT.z),
    force(m, t) {
      go(m, t);
    },
    async load() {
      build ||= making();
      while (!ready) {
        const n = build.next();
        if (n.done) break;
        await new Promise(r => setTimeout(r, 0));
      }
      return true;
    },
    start(r) {
      Object.assign(r, { lives: LIVES + X.lives(), safe: 0, cool: 0, lost: 0, won: 0, broken: 0, fed: 0 });
      S.p.set(PIT.x + 5, 0, PIT.z);
      S.p.y = ground(S.p.x, S.p.z);
      S.face = -Math.PI / 2;
      boss = 0;
      S.crouch = 0;
      S.calm = 0;
      S.v = 0;
      S.sv = 0;
      hw[0] = hw[1] = 0;
      jugs.forEach(j => (j.hp = 0));
      eyes.forEach(e => {
        e.hp = 1;
        e.hit = 0;
      });
      wave = 0;
      shots.forEach(s => (s.on = 0));
      if (S.form !== 3) {
        S.form = 3;
        S.morph = 1;
      }
      shape(0, 2.6);
      go('wake', 3.6);
      S.roar = 1;
      snd.growl(1);
      quake(S.p, 0.8);
    },
    // inside the ring of tyres the view stays inside it too, and looks over your head
    view(c) {
      const k = sm(-pitOut(me.p.x, me.p.z) / 2.5);
      if (k <= 0 || !ready) return c;
      const dx = c.p.x - PIT.x,
        dz = c.p.z - PIT.z,
        d = Math.hypot(dx, dz),
        lim = PIT.r - 1.1,
        over = d - lim;
      if (over <= 0) return c;
      const gate = dx < 0 ? sm((6 - Math.abs(dz)) / 2) * sm((5 - Math.abs(me.p.z - PIT.z)) / 2) : 0,
        q = k * (1 - gate);
      c.p.x -= (dx / d) * over * q;
      c.p.z -= (dz / d) * over * q;
      c.p.y += Math.min(1.6, over * 0.45) * q;
      return c;
    },
    end(won) {
      if (won && S.calm) return;
      snd.hum(0);
      wave = 0;
      shots.forEach(s => {
        s.on = 0;
        s.g.visible = s.m.visible = false;
      });
      S.sv = 0;
      S.v = 0;
      S.lift[0] = S.lift[1] = 0;
      hw[0] = hw[1] = 0;
      boss = -1;
      jugs.forEach(j => (j.hp = 0));
      if (won) {
        S.calm = 1;
      }
      go('sleep', 0);
      shape(won ? 0 : 3, won ? 3 : 1.6);
      S.crouch = won ? 3.5 : 0;
      S.sit = won ? 1 : 0;
    },
    play,
    blink(r) {
      if (r.cool > 0) {
        snd.no();
        return false;
      }
      r.cool = 5;
      if (flat(me.p, S.p) < 17 && !/change|wake|fall|daze/.test(S.mode)) {
        snd.hum(0);
        hw[1] *= 0.5;
        S.lift[1] = 0;
        go('daze', 1.8);
        say('Dazzled!', 1.2);
      }
      return true;
    },
    *marks() {
      if (!ready || boss < 0 || S.morph < 1 || /fall|change|wake/.test(S.mode)) return;
      const r = X.run();
      if (!r) return;
      if (boss === 2) {
        for (const e of eyes) if (e.hp > 0) yield [e.p, 0.85, () => struck(e, r), e];
      } else if (boss === 1 && Math.sin(S.face) * (me.p.x - S.p.x) + Math.cos(S.face) * (me.p.z - S.p.z) > 0.5) return;
      else for (const j of jugs) if (j.hp > 0) yield [j.p, 0.7, () => struck(j, r), j];
    },
    see(see) {
      if (!ready || boss >= 0 || flat(me.p, S.p) > 9) return;
      loc(t3.set(0, 1.2, 3), t2);
      see(t2.clone(), 6, 0.2, {
        x: () => X.begin(),
        say: S.calm ? 'Wake Chatarr\u00f3n for a rematch' : 'Kick the heap',
        p: t2.clone()
      });
    },
    tick(dt, T, go_) {
      const near = Math.hypot(me.p.x - PIT.x, me.p.z - PIT.z) < 120;
      if (!ready) {
        if (X.yard() && near) {
          build ||= making();
          build.next();
        }
        return;
      }
      if (!near) {
        root.visible = shadow.visible = false;
        pit.m.visible = pit.ring.visible = false;
        return;
      }
      pit.m.visible = pit.ring.visible = true;
      if (!fillShots.g) fillShots();
      const r = X.run();
      if (!go_ && !X.film()) dt = 0;
      S.p.y += (ground(S.p.x, S.p.z) - S.p.y) * damp(10, dt);
      S.morph = Math.min(1, S.morph + dt / (S.md || 2));
      S.flinch *= Math.exp(-5 * dt);
      S.roar = Math.max(0, S.roar - dt / 2.2);
      S.air *= Math.exp(-4 * dt);
      S.lean += ((S.leanT || 0) - S.lean) * damp(S.mode === 'smash' && S.leanT > 0.5 ? 14 : 5, dt);
      const cr =
        (S.mode === 'smash' && S.leanT > 0.5) || S.mode === 'stuck'
          ? 1.7
          : S.mode === 'lob' && S.leanT > 0.5
            ? 1.2
            : S.calm
              ? 3.5
              : S.mode === 'pull'
                ? 0.5
                : 0;
      S.sit += ((S.calm ? 1 : 0) - S.sit) * damp(3, dt);
      S.crouch += (cr - S.crouch) * damp(cr > 1 && !S.calm ? 12 : 3, dt);
      if (!r) S.leanT = 0;
      // it watches you, from whatever shape it is in
      headG.updateWorldMatrix(true, false);
      t2.copy(me.p).sub(t3.set(S.p.x, S.p.y + [9.5, 3, 7, 2.5][S.form], S.p.z));
      const far = Math.hypot(t2.x, t2.z),
        yaw = wrap(Math.atan2(t2.x, t2.z) - S.face),
        lit = S.mode !== 'sleep' || S.calm;
      if (lit && S.form !== 3) {
        S.hy += (cl(yaw, -0.75, 0.75) - S.hy) * damp(3, dt);
        S.hx += (cl(Math.atan2(-t2.y, far) - 0.1, -0.3, 0.65) - S.hx) * damp(3, dt);
      }
      S.tilt += ((S.calm ? Math.sin(T * 0.6) * 0.1 : 0) - S.tilt) * damp(2, dt);
      pose(S.form, T);
      const M0 = S.morph;
      P.forEach((o, i) => {
        if (M0 < 1) {
          const u = cl(M0 * 1.55 - (((i * 7) % 21) / 21) * 0.55),
            e = S.form === 3 ? u * u * (1.7 - 0.7 * u) : sm(u);
          o.g.position.lerpVectors(o.p0, o.p, e);
          if (S.form !== 3) {
            o.g.position.y += Math.sin(e * Math.PI) * 1.8;
          } else if (u > 0.75) o.g.position.y += Math.abs(Math.sin((u - 0.75) * Math.PI * 4)) * 0.35 * (1 - u) * 4;
          o.g.quaternion.slerpQuaternions(o.q0, o.q, e);
        } else {
          o.g.position.copy(o.p);
          o.g.quaternion.copy(o.q);
        }
        o.g.scale.setScalar(o.s);
      });
      if (S.flinch > 0.02) headG.position.x += Math.sin(T * 60) * 0.09 * S.flinch;
      root.position.copy(S.p);
      root.rotation.y = S.face;
      root.visible = true;
      shadow.visible = true;
      shadow.position.set(S.p.x, S.p.y + 0.05, S.p.z);
      shadow.scale.setScalar(S.form === 3 ? 4.6 : 3.8);
      root.updateMatrixWorld(true);
      for (const j of jugs) {
        j.g.visible = j.hp > 0 && M0 >= 0.85 && boss < 2;
        j.hit *= Math.exp(-6 * dt);
        if (j.g.visible) {
          j.g.position.copy(j.at);
          j.g.quaternion.copy(j.q);
          j.g.scale.setScalar((1 + j.hit * 0.25) * sm((M0 - 0.85) / 0.15));
          loc(j.at, j.p);
        }
      }
      for (const e of eyes) {
        e.hit *= Math.exp(-6 * dt);
        t2.set((e.i ? 1 : -1) * 0.68, 1.2, 1.4).applyMatrix4(headG.matrixWorld);
        eye[e.i].copy(t2);
      }
      const open =
        !lit || S.mode === 'fall'
          ? 1
          : S.calm
            ? 0.42 + 0.1 * Math.sin(T * 0.7)
            : S.mode === 'daze'
              ? 0.3
              : S.blink > 0
                ? 1
                : 0.04;
      S.blink = S.blink > 0 ? S.blink - dt : Math.random() < dt * 0.22 ? 0.12 : 0;
      S.lid += (open - S.lid) * damp(14, dt);
      S.brow = (S.brow || 0) + ((boss >= 0 ? 0.34 : S.calm ? -0.16 : 0) - (S.brow || 0)) * damp(4, dt);
      lids.forEach((l, i) => {
        l.rotation.set(-2.2 * (1 - S.lid), 0, (i ? 1 : -1) * S.brow, 'ZXY');
      });
      jaw.rotation.x +=
        ((S.roar > 0
          ? 0.62 * Math.sin(Math.min(1, S.roar * 1.4) * Math.PI * 0.9)
          : S.mode === 'daze'
            ? 0.3
            : S.calm
              ? 0.02
              : 0.06 + 0.05 * Math.sin(T * 9)) -
          jaw.rotation.x) *
        damp(10, dt);
      lens.forEach((l, i) => {
        const u = l.material.uniforms;
        u.T.value = T;
        u.k.value += ((lit ? 1 : 0) - u.k.value) * damp(3, dt);
        u.dead.value = (eyes[i].hp <= 0 && boss === 2) || S.mode === 'fall' ? 1 : 0;
        u.hot.value += ((boss >= 0 && !S.calm ? 0.35 + boss * 0.3 : 0) - u.hot.value) * damp(2, dt);
        u.swirl.value += ((S.mode === 'daze' ? 1 : 0) - u.swirl.value) * damp(8, dt);
        u.look.value.set(cl(wrap(yaw - S.hy) * 1.2, -1, 1), cl(-(Math.atan2(-t3.y, far) - S.hx) * 0.4, -0.6, 0.6) * 0);
      });
      if (wave > 0) {
        wave += dt / 1.15;
        ring.visible = wave < 1;
        if (wave >= 1) wave = 0;
        else {
          ring.position.copy(waveAt);
          const R = Math.max(0.1, wave * 15);
          ring.scale.set(R, 1.1 * (1 - wave * 0.5), R);
          waveM.uniforms.k.value = 1.5 * (1 - wave) + 0.3;
        }
      } else ring.visible = false;
      for (const s of shots) {
        if (!s.on) {
          s.g.visible = s.m.visible = false;
          continue;
        }
        s.t += dt;
        if (s.on === 1) {
          const u = s.t / s.d;
          s.m.visible = s.t > 0 && u < 1;
          if (s.m.visible) {
            s.m.position.copy(s.to).y += 0.07;
            s.m.scale.setScalar(2.5);
            s.m.material.uniforms.u.value = u;
            s.m.material.uniforms.k.value = sm(u * 5);
          }
          s.g.visible = s.t > 0;
          if (s.t > 0) {
            s.g.position.lerpVectors(s.from, s.to, u);
            s.g.position.y = mix(s.from.y, s.to.y + 0.2, u) + Math.sin(u * Math.PI) * 5;
            s.g.rotation.set(u * 9 + s.r, s.r, 0);
          }
          if (u >= 1) {
            s.on = 3;
            s.t = 0;
            quake(s.to, 0.45);
            if (r && flat(me.p, s.to) < 2.3 && high() < 2) hurt(r, s.to, 'A tyre, from above.', 11, 6);
          }
        } else if (s.on === 2) {
          s.g.visible = s.t > 0;
          if (s.t > 0) {
            s.p.addScaledVector(s.v, dt);
            s.roll += (8.5 * dt) / 0.72;
            s.g.position.set(s.p.x, ground(s.p.x, s.p.z) + 0.72, s.p.z);
            s.g.rotation.set(0, s.a, 0, 'YXZ');
            s.g.children[0].rotation.set(s.roll, 0, Math.PI / 2, 'XYZ');
            if (r && flat(me.p, s.p) < 1.25 && high() < 1.15) {
              if (hurt(r, s.p, 'Bowled over!', 12, 6)) s.on = 0;
            }
            if (pitOut(s.p.x, s.p.z) > -0.6) {
              s.on = 3;
              s.t = 0;
              snd.stomp(0.25);
            }
          }
        } else {
          s.m.visible = false;
          s.g.children[0].rotation.z *= Math.exp(-5 * dt);
          s.g.rotation.x *= Math.exp(-7 * dt);
          s.g.position.y +=
            (ground(s.g.position.x, s.g.position.z) + 0.2 - Math.max(0, s.t - 1.4) * 1.2 - s.g.position.y) *
            damp(8, dt);
          if (s.t > 2.2) {
            s.on = 0;
            s.g.visible = false;
            s.g.children[0].rotation.set(0, 0, 0);
          }
        }
      }
      for (const s of sparks)
        if (s.t < 1) {
          s.t += dt * (s.c === 2 ? 1.1 : 1.3);
          s.v.y -= (s.c === 2 ? 2 : 13) * dt;
          s.p.addScaledVector(s.v, dt);
          if (s.c === 2) s.v.multiplyScalar(Math.exp(-2.5 * dt));
        }
    },
    map(x, P) {
      const [a, b] = P(V(322, 0, PIT.z));
      x.fillStyle = '#ff9a5a';
      x.strokeStyle = '#2b1a10';
      x.lineWidth = 3;
      x.font = '700 15px sans-serif';
      x.textAlign = 'right';
      x.strokeText('The pit \u2192', a, b + 5);
      x.fillText('The pit \u2192', a, b + 5);
    },
    draw(dot, T, eye) {
      if (!ready || !root.visible) return;
      for (const [i, l] of lights.entries()) if (i < 4) dot(l, 3.4, 1, 0.72, 0.36, 0.5);
      const C = [
        [1, 0.8, 0.4],
        [1, 0.5, 0.1],
        [0.5, 0.4, 0.32]
      ];
      for (const s of sparks)
        if (s.t < 1)
          dot(
            s.p,
            s.c === 2 ? (0.8 + s.t * 1.8) * s.s : 0.42 * s.s * (1 - s.t * 0.5),
            ...C[s.c],
            s.c === 2 ? (1 - s.t) * 0.2 : 1 - s.t
          );
      for (const j of jugs)
        if (j.g.visible) dot(j.p, 2.7 + 0.3 * Math.sin(T * 5 + j.i) + j.hit * 2, 1, 0.55, 0.14, 0.55 + j.hit * 0.4);
      if (lens.length && lens[0].material.uniforms.k.value > 0.1)
        for (const e of eyes)
          if (!(boss === 2 && e.hp <= 0) && S.mode !== 'fall')
            dot(
              e.p,
              (boss === 2 ? 2.9 : 1.7) + e.hit * 2,
              1,
              0.5,
              0.16,
              (0.34 + e.hit * 0.5) * (1 - S.lid) * lens[0].material.uniforms.k.value
            );
      if (S.form === 0 || S.form === 1)
        for (const s of [-1, 1]) {
          const n = S.mode === 'sleep' ? 2 : 5;
          for (let i = 0; i < n; i++) {
            const u = (T * 0.7 + i / n + s * 0.2) % 1;
            S.form
              ? t2.set(s * 1.25, 5.2 + u * 2.4, -3.1 - u * 0.8)
              : t2
                  .set(s * 0.85 + Math.sin(i * 4 + T) * 0.15, 2.6 + u * 2.6, -1.1 - u * 0.6)
                  .applyQuaternion(P[0].g.quaternion)
                  .add(P[0].g.position);
            loc(t2, t3);
            dot(t3, 0.7 + u * 2, 0.5, 0.42, 0.36, Math.sin(u * Math.PI) * 0.13);
          }
        }
      if (S.mode === 'sleep' && !S.calm)
        for (let i = 0; i < 3; i++) {
          const u = (T * 0.22 + i / 3) % 1;
          loc(t3.set(1 + u * 1.1 + Math.sin(u * 7) * 0.25, 4.2 + u * 2.6, 1.4), t2);
          dot(t2, 0.35 + u * 0.35, 0.6, 0.85, 1, Math.sin(u * Math.PI) * 0.7);
        }
      if (S.mode === 'pull' && boss === 0) {
        const h = P[ID.magnet].g;
        for (let i = 0; i < 16; i++) {
          const u = 1 - ((T * 1.5 + i / 16) % 1),
            a = i * 2.4 + T * 3;
          loc(h.position, t3);
          t2.copy(me.p).sub(t3).multiplyScalar(u).add(t3);
          t2.x += Math.cos(a) * u * 1.1;
          t2.y += Math.sin(a) * u * 0.9;
          dot(t2, 0.45, 0.6, 0.8, 1, 0.75 * Math.sin(u * Math.PI));
        }
      }
    }
  };
  let build = null;
  return api;
}
