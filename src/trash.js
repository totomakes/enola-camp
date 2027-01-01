// The race track, as a gang of kids would build one in a junkyard: trampled dirt, and for an edge whatever was heavy enough to stay put. Half a tyre, a row of tins, bottles stuck in head first, a drainpipe wound with rag.
import * as THREE from 'three';
import { Ring } from './look.js';
import { on, raw, board, plate, rope, cloth, coil, pail, WOODS, ROPE, TRUNK } from './kit.js';
import { scrap } from './letters.js';
import { CARS } from './cars.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  RED = '#d8402f',
  CREAM = '#f7eedb',
  PAINT = [RED, CREAM, RED, CREAM, '#3f9a94', CREAM, '#f0b83a', CREAM],
  IRON = '#57524c',
  RUST = '#8a5238',
  RUB = '#3a373c';
// the track is laid a stretch at a time: each `yield` lets a picture through
export function* trashTrack({
  scene,
  W,
  small,
  make,
  onLap,
  TR,
  START,
  HW,
  PLATES,
  RAMPS,
  BENDS,
  skip,
  clear,
  chunks
}) {
  const o1 = {},
    tmp = V(),
    P = (s, d, o) => {
      const p = onLap(s, o1),
        x = p.x + Math.cos(p.a) * d,
        z = p.z - Math.sin(p.a) * d;
      return [x, W.heightAt(x, z) + o + 0.028, z];
    },
    head = s => onLap(s, o1).a,
    N = Math.round(TR.L / 21),
    step = TR.L / N;
  // the same wobble for the dirt and for what stands along it: nobody measured this
  const wob = (s, q) => {
      const u = (s / TR.L) * TAU;
      return 0.13 * Math.sin(u * 23 + q * 2) + 0.09 * Math.sin(u * 41 + q * 5);
    },
    edge = (s, q) => q * (HW + wob(s, q));
  const strip = (b, a, e, f0, f1, o, col, op = {}) => {
    const A = [],
      n = Math.max(1, Math.ceil((e - a) / (op.ds || 0.7))),
      k = op.k || 1,
      at = (f, s) => (typeof f === 'function' ? f(s) : f);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < k; j++) {
        const s0 = mix(a, e, i / n),
          s1 = mix(a, e, (i + 1) / n),
          q = P(s0, mix(at(f0, s0), at(f1, s0), j / k), o),
          r = P(s0, mix(at(f0, s0), at(f1, s0), (j + 1) / k), o),
          t = P(s1, mix(at(f0, s1), at(f1, s1), j / k), o),
          u = P(s1, mix(at(f0, s1), at(f1, s1), (j + 1) / k), o);
        A.push(...q, ...t, ...r, ...r, ...t, ...u);
      }
    raw(b, A, col, op);
  };
  // something flat lying on the dirt: m wide, l long, turned by r, and it follows the ground
  const flat = (b, s, d, w, l, r, o, col, op = {}) => {
    const c = Math.cos(r),
      n = Math.sin(r),
      A = [],
      g = op.g || 3,
      at = (u, v) => {
        const x = (u - 0.5) * w,
          y = (v - 0.5) * l;
        return P(s + x * n + y * c, d + x * c - y * n, o);
      };
    for (let i = 0; i < g; i++)
      for (let j = 0; j < g; j++) {
        const q = at(i / g, j / g),
          t = at((i + 1) / g, j / g),
          u = at(i / g, (j + 1) / g),
          v = at((i + 1) / g, (j + 1) / g);
        A.push(...q, ...u, ...t, ...t, ...u, ...v);
      }
    raw(b, A, col, op);
  };
  const busy = (s, m = 2.6) =>
    PLATES.some(q => Math.abs(q - s) < m) ||
    RAMPS.some(q => Math.abs(q[0] - s) < m + 1) ||
    Math.abs(s - START) < 3.4 ||
    clear(s);
  const at = (b, s, q, out, fn, turn = Math.PI / 2) => {
    const p = P(s, edge(s, q) + q * out, -0.028),
      h = head(s);
    on(b, p, h + turn, fn);
  };
  const EDGE = {
      // old tyres sunk to the axle, painted by somebody who ran out of paint
      tyres(b, a, e, q, R) {
        for (let s = a + 0.3, i = 0; s < e - 0.1; s += 0.6, i++)
          at(b, s, q, 0.12, () => {
            const c = i % 5 === 4 ? RUB : PAINT[i % 8];
            b.mt = c === RUB ? 8 : 7;
            b.add(
              new THREE.TorusGeometry(0.2 + R() * 0.05, 0.078, small ? 5 : 7, small ? 8 : 13, Math.PI),
              c,
              [0, -0.02 - R() * 0.03, 0],
              [(R() - 0.5) * 0.3, (R() - 0.5) * 0.35, 0],
              [1, 1, 1.15],
              0,
              0.07,
              0.12
            );
          });
      },
      planks(b, a, e, q, R) {
        const n = Math.max(1, Math.round((e - a) / 0.95)),
          l = (e - a) / n;
        for (let i = 0; i < n; i++) {
          const s = a + i * l,
            A = P(s + 0.04, edge(s, q) + q * 0.12, 0.06 + R() * 0.05),
            B = P(s + l - 0.04, edge(s + l, q) + q * 0.12, 0.06 + R() * 0.05),
            c = R() < 0.18 ? WOODS[i % 4] : i % 2 ? RED : CREAM;
          b.mt = 2;
          board(b, A, B, 0.05, 0.2, c, { vary: 0.1, glow: 0.07 });
          for (const u of [0.16, 0.86]) {
            const m = P(s + l * u, edge(s + l * u, q) + q * 0.2, 0);
            b.cyl(0.026, 0.03, 0.3, TRUNK, m[0], m[1] + 0.08, m[2], [(R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3], {
              seg: 7
            });
          }
        }
      },
      tins(b, a, e, q, R) {
        for (let s = a + 0.12, i = 0; s < e; s += 0.23 + R() * 0.05, i++)
          at(b, s, q, 0.1 + (i % 2) * 0.05, () =>
            on(b, [0, 0, 0], [(R() - 0.5) * 0.28, 0, (R() - 0.5) * 0.28], () => {
              const h = 0.17 + R() * 0.09,
                r = 0.07 + R() * 0.018;
              b.mt = 4;
              b.cyl(r, r, h, '#bdb6a8', 0, h / 2 - 0.02, 0, [0, 0, 0], { seg: 12 });
              b.mt = 7;
              b.cyl(r * 1.03, r * 1.03, h * 0.6, PAINT[i % 8], 0, h / 2 - 0.01, 0, [0, 0, 0], {
                seg: 12,
                glow: 0.07,
                vary: 0.08
              });
            })
          );
      },
      bottles(b, a, e, q, R) {
        const C = ['#5f9a5a', '#c98a3a', '#6aa9b8', '#4f8a5a', '#e0d6b0'];
        for (let s = a + 0.1, i = 0; s < e; s += 0.2 + R() * 0.04, i++)
          at(b, s, q, 0.1 + (R() - 0.5) * 0.07, () => {
            const h = 0.17 + R() * 0.1;
            b.mt = 1.1;
            b.cyl(0.052, 0.058, h, C[Math.floor(R() * 5)], 0, h / 2, 0, [(R() - 0.5) * 0.24, 0, (R() - 0.5) * 0.24], {
              seg: 11,
              glow: 0.22,
              vary: 0.08
            });
          });
      },
      pipe(b, a, e, q, R) {
        const n = Math.ceil((e - a) / 0.5);
        for (let i = 0; i < n; i++) {
          const s0 = mix(a, e, i / n),
            s1 = mix(a, e, (i + 1) / n),
            A = P(s0, edge(s0, q) + q * 0.12, 0.07),
            B = P(s1, edge(s1, q) + q * 0.12, 0.07);
          b.mt = i % 2 ? 5 : 4;
          b.beam(A, B, i % 2 ? 0.088 : 0.075, i % 2 ? RED : '#c6bfb0', { seg: small ? 8 : 12, glow: 0.05, vary: 0.06 });
          if (i % 4 === 1) {
            b.mt = 2;
            for (const k of [-0.14, 0.14]) {
              const m = P(s0, edge(s0, q) + q * (0.12 + k), 0);
              b.cyl(0.02, 0.026, 0.3, TRUNK, m[0], m[1] + 0.09, m[2], [0, 0, 0], { seg: 6 });
            }
          }
        }
      },
      bricks(b, a, e, q, R) {
        for (let s = a + 0.2, i = 0; s < e; s += 0.37 + R() * 0.06, i++)
          at(b, s, q, 0.12, () => {
            b.mt = 3;
            b.box(
              0.27,
              0.15,
              0.14,
              R() < 0.25 ? '#a5543c' : PAINT[i % 4],
              0,
              0.05,
              0,
              [(R() - 0.5) * 0.2, (R() - 0.5) * 0.5, 0.32 + (R() - 0.5) * 0.2],
              { bevel: 0.02, glow: 0.07, vary: 0.12 }
            );
          });
      }
    },
    KIND = Object.keys(EDGE);
  for (let c = 0; c < N; c++) {
    const a = c * step,
      e = a + step;
    const m = make(b => {
      const R = b.R;
      b.mt = 1;
      strip(
        b,
        a,
        e,
        s => edge(s, -1) - 0.22,
        s => edge(s, 1) + 0.22,
        0.05,
        '#c7a676',
        { k: small ? 5 : 8, ds: small ? 1 : 0.6, vary: 0.07 }
      );
      for (const q of [-1, 1])
        for (const [w, o, col] of [
          [0.24, 0.058, '#ab8a5d'],
          [0.1, 0.063, '#8f7049']
        ])
          strip(
            b,
            a,
            e,
            s => q * 0.95 - w + wob(s * 1.3, q) * 0.8,
            s => q * 0.95 + w + wob(s * 1.3, q) * 0.8,
            o,
            col,
            { vary: 0.09 }
          );
      // holes that were mended: cardboard, a door, a rug, a flattened sign
      for (let s = a + 1 + R() * 2; s < e - 1; s += 2.6 + R() * 2.6) {
        if (busy(s, 2)) continue;
        const d = (R() - 0.5) * (HW * 1.3),
          r = (R() - 0.5) * 1.6,
          k = Math.floor(R() * 4),
          w = 0.7 + R() * 0.5,
          l = 0.8 + R() * 0.6;
        if (k === 0) {
          b.mt = 1;
          flat(b, s, d, w, l, r, 0.066, '#b58a58', { vary: 0.05 });
          flat(b, s, d, 0.07, l, r, 0.071, '#e6d3a4', { vary: 0.02, g: 2 });
          flat(b, s, d, w, 0.07, r, 0.071, '#e6d3a4', { vary: 0.02, g: 2 });
        } else if (k === 1) {
          b.mt = 2;
          const c = Math.cos(r),
            n = Math.sin(r);
          for (let i = 0; i < 4; i++) {
            const x = (i - 1.5) * 0.23;
            flat(b, s + x * n, d + x * c, 0.21, l + R() * 0.3, r, 0.068, WOODS[i % 4], { vary: 0.06, g: 2 });
          }
        } else if (k === 2) {
          b.mt = 5;
          const c = Math.cos(r),
            n = Math.sin(r);
          for (let i = 0; i < 6; i++) {
            const y = ((i - 2.5) * l) / 6;
            flat(b, s + y * c, d - y * n, w, l / 6, r, 0.068, ['#8a4038', '#c9b48c', '#3f7f8a'][i % 3], {
              vary: 0.04,
              g: 2
            });
          }
        } else {
          b.mt = 4;
          flat(b, s, d, w * 0.8, l * 0.8, r, 0.068, '#a59a90', { vary: 0.05 });
          b.mt = 7;
          flat(b, s, d, w * 0.5, l * 0.5, r, 0.073, ['#c8402f', '#d8a62e', '#3f7f8a'][Math.floor(R() * 3)], {
            vary: 0.08,
            g: 2
          });
        }
      }
      // and a few hundred bottle caps, trodden in along the sides
      b.mt = 7;
      for (let i = 0; i < (small ? 34 : 90); i++) {
        const s = mix(a, e, R()),
          q = R() < 0.5 ? -1 : 1,
          p = P(s, edge(s, q) - q * (0.1 + R() * R() * 0.9), 0.055);
        b.cyl(
          0.04,
          0.048,
          0.022,
          ['#c8402f', '#3f9a94', '#f0c04a', '#e9dfc8', '#7a5cc4', '#8a5238'][i % 6],
          ...p,
          [(R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3],
          { seg: 9 }
        );
      }
      // the edge, a few strides of one thing and then of the next
      for (const q of [-1, 1]) {
        let i = Math.floor(R() * 6) + c,
          s = a;
        while (s < e - 0.05) {
          let l = 3.4 + R() * 3.6;
          if (e - s - l < 2) l = e - s;
          let s1 = s;
          while (s1 < s + l && skip(s1, q)) s1 += 0.25;
          let e1 = s + l;
          while (e1 > s1 && skip(e1, q)) e1 -= 0.25;
          if (e1 - s1 > 0.6) EDGE[KIND[i % 6]](b, s1, e1, q, R);
          s += l;
          i += 1 + Math.floor(R() * 2);
        }
      }
      // arrows: a brush too wide, on a flattened box. Or caps, pressed in one by one
      for (let s = Math.ceil(a / 8.4) * 8.4, i = Math.round(s / 8.4); s < e; s += 8.4, i++) {
        if (busy(s)) continue;
        const k = i % 3,
          t = (R() - 0.5) * 0.22,
          c = Math.cos(t),
          n = Math.sin(t),
          Q = (d, u) => [s + u * c + d * n, d * c - u * n],
          line = [
            [
              [0, -1],
              [0.03, 1]
            ],
            [
              [-0.66, 0.12],
              [0.02, 1.04]
            ],
            [
              [0.7, 0.2],
              [-0.02, 1.02]
            ]
          ];
        if (k === 2) {
          for (const [A, B] of line)
            for (let j = 0; j <= 9; j++) {
              const [u, d] = Q(mix(A[0], B[0], j / 9), mix(A[1], B[1], j / 9));
              b.mt = 7;
              for (const w of [-0.06, 0.06])
                b.cyl(
                  0.06,
                  0.07,
                  0.035,
                  j % 3 ? '#ff8f1f' : '#ffd25e',
                  ...P(u, d + w, 0.066),
                  [(R() - 0.5) * 0.2, 0, 0],
                  { seg: 10, glow: 0.4 }
                );
            }
        } else {
          b.mt = 1;
          if (!k) {
            flat(b, s, 0, 1.75, 2.5, t, 0.068, '#b9905e', { vary: 0.04 });
            flat(b, s, 0, 0.06, 2.5, t, 0.072, '#a07a4c', { vary: 0 });
          }
          b.mt = 7;
          for (const [A, B] of line) {
            const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
              r = Math.atan2(B[0] - A[0], B[1] - A[1]);
            for (const [w, o, col, x, cut] of [
              [0.25, 0.076, '#f5761a', 0, 0],
              [0.09, 0.08, '#ffab4a', 0.05, 0.12],
              [0.05, 0.078, '#f5761a', -0.16, -0.1]
            ]) {
              const [u, d] = Q((A[0] + B[0]) / 2 + x * Math.cos(r), (A[1] + B[1]) / 2 - x * Math.sin(r));
              flat(b, u, d, w, L - cut + (R() - 0.5) * 0.1, r + t, o, col, { glow: 0.5, vary: 0.05 });
            }
          }
          for (let j = 0; j < 4; j++) {
            const [u, d] = Q((R() - 0.5) * 1.1, (R() - 0.5) * 2);
            flat(b, u, d, 0.06 + R() * 0.07, 0.06 + R() * 0.07, R() * 3, 0.077, '#f5761a', { glow: 0.45, g: 1 });
          }
        }
      }
      // light: fireflies in a jam jar, a tin with holes in it, a candle in a bottle
      for (let s = a + 1 + R(), i = c; s < e; s += 3.9 + R() * 1.4, i++) {
        const q = i % 2 ? 1 : -1;
        at(b, s, q, 0.5, () => {
          const t = (R() - 0.5) * 0.3;
          on(b, [0, 0, 0], [0, 0, t], () => {
            const k = i % 3;
            b.mt = 2;
            if (k < 2)
              b.tube(
                [
                  [0, -0.1, 0],
                  [0.02, 0.3, 0],
                  [-0.01, 0.62, 0]
                ],
                0.034,
                0.026,
                TRUNK,
                { per: 3 }
              );
            if (k === 0) {
              b.mt = 5;
              b.add(new Ring(0.07, 0.012, 5, 16), ROPE, [0, 0.78, 0], [Math.PI / 2, 0, 0]);
              b.mt = 1.1;
              b.cyl(0.075, 0.08, 0.2, '#cfe4d4', 0, 0.72, 0, [0, 0, 0], { seg: 14, glow: 0.3 });
              b.mt = 4;
              b.cyl(0.07, 0.07, 0.035, '#c8402f', 0, 0.84, 0, [0, 0, 0], { seg: 14 });
              b.mt = 1;
              for (let j = 0; j < 4; j++)
                b.blob(0.022, '#fff0a8', Math.cos(j * 2) * 0.06, 0.67 + j * 0.035, Math.sin(j * 2) * 0.06, [1, 1, 1], {
                  glow: 1.4,
                  vary: 0
                });
            } else if (k === 1) {
              b.mt = 4;
              b.cyl(0.075, 0.075, 0.17, '#b9b2a4', 0, 0.72, 0, [0, 0, 0], { seg: 14 });
              b.mt = 1;
              for (let j = 0; j < 10; j++)
                b.blob(
                  0.014,
                  '#ffcf7a',
                  Math.cos(j * 0.63) * 0.075,
                  0.68 + (j % 3) * 0.04,
                  Math.sin(j * 0.63) * 0.075,
                  [1, 1, 1],
                  { glow: 1.5, vary: 0 }
                );
              b.blob(0.055, '#ffd58a', 0, 0.83, 0, [1, 1.3, 1], { glow: 1.25, vary: 0 });
            } else {
              b.mt = 1.1;
              b.cyl(0.055, 0.06, 0.2, '#5f8a5a', 0, 0.1, 0, [0, 0, 0], { seg: 12, glow: 0.12 });
              b.cyl(0.022, 0.05, 0.09, '#5f8a5a', 0, 0.245, 0, [0, 0, 0], { seg: 12, glow: 0.12 });
              b.mt = 1;
              b.cyl(0.022, 0.024, 0.12, '#f4ead2', 0, 0.34, 0, [0, 0, 0], { seg: 10 });
              b.blob(0.035, '#ffd58a', 0, 0.45, 0, [0.8, 1.7, 0.8], { glow: 1.4, vary: 0 });
            }
          });
        });
      }
    }, 7100 + c);
    m.frustumCulled = true;
    m.castShadow = false;
    m.userData.always = false;
    const mid = onLap((a + e) / 2, {});
    m.cx = mid.x;
    m.cz = mid.z;
    m.far = small ? 78 : 150;
    chunks.push(m);
    scene.add(m);
    yield;
  }
  // the line: rubber mats and white lids, laid out as a chess board until they ran out
  scene.add(
    make(b => {
      const R = b.R;
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < 3; j++) {
          const s = START + 1.8 + j * 0.46,
            d = -3.25 + i * 0.5,
            k = (i + j) % 2;
          if (i === 13 && j === 2) continue;
          b.mt = k ? 8 : 7;
          flat(
            b,
            s,
            d,
            0.46,
            0.43,
            (R() - 0.5) * 0.22,
            0.078 + R() * 0.004,
            k ? '#2b2724' : ['#fff6e2', '#f1e3c4', '#e7ecec'][Math.floor(R() * 3)],
            { glow: k ? 0 : 0.18, vary: 0.05, g: 1 }
          );
          if (!k) {
            b.mt = 4;
            b.cyl(0.025, 0.025, 0.02, '#8f887d', ...P(s, d, 0.085), [0, 0, 0], { seg: 7 });
          }
        }
    }, 7120)
  );
  // in the bends: anything big and flat, propped up with a stick, with an arrow made of something else
  const BACK = [
      b => {
        b.mt = 7;
        plate(
          b,
          [
            [-0.8, -0.42],
            [0.72, -0.42],
            [0.8, -0.1],
            [0.74, 0.12],
            [0.3, 0.5],
            [-0.5, 0.5],
            [-0.8, 0.1]
          ],
          -0.05,
          0.04,
          '#3f8f8a',
          {
            bevel: 0.03,
            holes: [
              [
                [-0.5, 0.1],
                [0.5, 0.1],
                [0.22, 0.4],
                [-0.42, 0.4]
              ]
            ]
          }
        );
        b.mt = 4;
        b.box(0.2, 0.045, 0.05, '#d6cfc0', -0.5, 0.0, 0.07);
      }, // a car door
      b => {
        b.mt = 1;
        b.box(1.55, 1.0, 0.05, '#bd9260', 0, 0, 0, [0, 0, 0.04], { vary: 0.05 });
        b.box(1.6, 0.08, 0.06, '#e6d3a4', 0, 0.05, 0, [0, 0, 0.04]);
      }, // a box, opened out
      b => {
        b.mt = 7;
        b.box(1.5, 0.95, 0.12, '#ece6d6', 0, 0, 0, [0, 0, -0.03], { bevel: 0.06, vary: 0.03 });
        b.mt = 4;
        b.box(0.05, 0.5, 0.06, '#a59a90', -0.66, 0, 0.09, [0, 0, -0.03]);
        b.mt = 7;
        for (let i = 0; i < 3; i++)
          b.cyl(
            0.05,
            0.05,
            0.03,
            ['#c8402f', '#d8a62e', '#7a5cc4'][i],
            0.5 + i * 0.08,
            0.34 - i * 0.1,
            0.07,
            [Math.PI / 2, 0, 0],
            { seg: 10 }
          );
      }, // a fridge door, with its magnets
      b => {
        b.mt = 2;
        for (let i = 0; i < 4; i++)
          board(
            b,
            [-0.8 + (b.R() - 0.5) * 0.14, -0.36 + i * 0.24, 0],
            [0.8 + (b.R() - 0.5) * 0.14, -0.36 + i * 0.24 + (b.R() - 0.5) * 0.06, 0],
            0.22,
            0.045,
            i % 2 ? '#f0b83a' : WOODS[i],
            { vary: 0.09 }
          );
      },
      b => {
        b.mt = 8;
        b.cyl(0.66, 0.66, 0.16, RUB, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30 });
        b.mt = 7;
        b.cyl(0.5, 0.5, 0.18, '#f7eedb', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 28 });
      } // a tyre with a dustbin lid in it
    ],
    DARK = ['#fff0d2', '#c8332a', '#c8332a', '#2b2018', '#c8332a'];
  yield;
  const cols = [],
    m = make(b => {
      let k = 0;
      for (const t of BENDS) {
        const n = Math.max(2, Math.round((t.b - t.a) / 3.4));
        for (let i = 0; i <= n; i++) {
          const s = mix(t.a - 1, t.b, i / n),
            d = -t.d * 5.5,
            p = onLap(s, {}),
            x = p.x + Math.cos(p.a) * d,
            z = p.z - Math.sin(p.a) * d,
            y = W.heightAt(x, z);
          tmp.set(x, y + 0.6, z);
          if (W.collideBody(tmp, y + 0.1, 1.2, 0.5)) continue;
          const w = k++ % 5;
          on(b, [x, y, z], p.a + Math.PI - t.d * 0.35 + (b.R() - 0.5) * 0.2, () => {
            b.mt = 2;
            b.tube(
              [
                [-0.5, -0.1, -0.12],
                [-0.52, 0.8, -0.1],
                [-0.46, 1.75, -0.1]
              ],
              0.05,
              0.04,
              TRUNK,
              { per: 3 }
            );
            b.beam([0.52, -0.1, -0.1], [0.46, 1.6, -0.09], 0.045, '#8d6c49', { seg: 8 });
            b.beam([0.1, 0.0, -0.95], [0.0, 1.3, -0.1], 0.04, TRUNK, { seg: 7 });
            b.mt = 5;
            for (const e of [-0.49, 0.48])
              for (let j = 0; j < 3; j++)
                b.cyl(0.064, 0.064, 0.025, ROPE, e, 1.42 + j * 0.03, -0.1, [0.1, 0, 0.1], { seg: 9 });
            on(b, [0, 1.25, 0], [0, 0, (b.R() - 0.5) * 0.14], () => {
              BACK[w](b);
              const c = DARK[w],
                z = w === 4 ? 0.12 : w === 2 ? 0.1 : 0.07;
              for (const g of w === 4 ? [-0.02] : [-0.34, 0.22])
                for (const q of [-1, 1]) {
                  const A = [-t.d * (g + 0.3), 0, z],
                    B = [-t.d * (g - 0.06), q * 0.31, z];
                  if (w === 0) {
                    b.mt = 4;
                    b.beam(A, B, 0.05, c, { seg: 9, glow: 0.2 });
                    b.blob(0.06, '#c9c2b4', ...A, [1, 1, 1]);
                  } else if (w === 3) {
                    b.mt = 7;
                    for (let j = 0; j <= 4; j++)
                      b.cyl(
                        0.05,
                        0.06,
                        0.04,
                        j % 2 ? c : '#c8332a',
                        mix(A[0], B[0], j / 4),
                        mix(A[1], B[1], j / 4),
                        z,
                        [Math.PI / 2, 0, 0],
                        { seg: 11 }
                      );
                  } else {
                    b.mt = 7;
                    on(b, [0, 0, 0], 0, () => board(b, A, B, 0.13, 0.03, c, { vary: 0.05, glow: 0.12 }));
                  }
                }
            });
          });
          cols.push({ t: 0, x, z, r: 0.45, y0: y - 1, y1: y + 1.9 });
        }
      }
    }, 7130);
  m.frustumCulled = true;
  scene.add(m);
  W.addCol(cols);
}
// the arch over the line: on one side tyres and a ladder, on the other drums, a chair and a mop. A street lamp that fell over lies across
export function trashArch(b) {
  const side = (e, fn) => on(b, [e * 0.9, 0, 0], 0, fn);
  const tube = (x, y, r, c) => {
    b.mt = 8;
    b.add(new Ring(r, 0.12, 8, 24), c, [x, y, 0], [Math.PI / 2, 0, 0], [1, 1, 1]);
  };
  side(-1, () => {
    for (let i = 0; i < 6; i++)
      tube(
        -3.72 + Math.sin(i * 2.1) * 0.05,
        0.1 + i * 0.235,
        0.31,
        i % 2 ? ['#d8402f', '#f0b83a', '#3f9a94'][i >> 1] : RUB
      );
    b.mt = 2;
    for (const e of [-0.2, 0.2]) board(b, [-3.72 + e, 0.4, 0.02], [-3.68 + e * 0.8, 4.7, 0], 0.09, 0.06, '#a07f58');
    for (let i = 0; i < 9; i++)
      board(
        b,
        [-3.93, 1.62 + i * 0.34, 0.02],
        [-3.5, 1.62 + i * 0.34 + Math.sin(i * 3) * 0.03, 0.02],
        0.06,
        0.05,
        WOODS[i % 4]
      );
  });
  side(1, () => {
    for (const [y, c] of [
      [0, '#3f7f8a'],
      [0.92, '#c9a13a']
    ]) {
      b.mt = 7;
      b.cyl(0.33, 0.33, 0.88, c, 3.72 + y * 0.05, y + 0.44, 0, [0, 0, 0], { seg: 24, vary: 0.06 });
      b.mt = 4;
      for (const u of [0.03, 0.34, 0.66, 0.97])
        b.add(new Ring(0.335, 0.022, 6, 26), RUST, [3.72 + y * 0.05, y + 0.88 * u, 0], [Math.PI / 2, 0, 0]);
    }
    b.mt = 7;
    b.box(0.56, 0.5, 0.44, '#8a3f38', 3.74, 2.08, 0, [0, 0.2, 0.03], { bevel: 0.05 });
    b.mt = 1;
    b.box(0.36, 0.32, 0.04, '#9fe0d2', 3.68, 2.1, 0.23, [0, 0.2, 0.03], { glow: 0.5, bevel: 0.04 });
    b.mt = 2;
    b.tube(
      [
        [3.78, 2.3, 0],
        [3.7, 3.4, 0.03],
        [3.76, 4.62, 0]
      ],
      0.07,
      0.05,
      TRUNK,
      { per: 4 }
    );
    b.beam([3.55, 2.3, -0.05], [3.72, 4.1, -0.03], 0.03, '#c29a63', { seg: 8 });
    b.mt = 5;
    for (let i = 0; i < 9; i++)
      b.beam(
        [3.73, 4.08, -0.03],
        [3.73 + Math.sin(i * 0.7) * 0.17, 4.42, -0.03 + Math.cos(i * 0.7) * 0.17],
        0.02,
        '#d9cdb4',
        { seg: 5 }
      );
  });
  b.mt = 4;
  b.tube(
    [
      [-5.2, 4.62, 0],
      [-2.4, 4.56, 0],
      [1.2, 4.6, 0],
      [4.8, 4.5, 0],
      [5.4, 4.66, 0]
    ],
    0.09,
    0.07,
    '#6f8a78',
    { per: 4 }
  );
  b.cyl(0.2, 0.1, 0.3, '#6f8a78', 5.52, 4.52, 0, [0, 0, 0.5], { seg: 16 });
  b.mt = 1;
  b.blob(0.14, '#ffe3a4', 5.58, 4.38, 0, [1, 0.8, 1], { glow: 1.1, vary: 0 });
  b.mt = 5;
  for (const x of [-4.6, 4.64])
    for (let i = 0; i < 5; i++)
      b.add(
        new Ring(0.12, 0.022, 5, 14),
        i % 2 ? '#9a7f58' : ROPE,
        [x + (i - 2) * 0.05, 4.55, 0],
        [0, Math.PI / 2 + (i - 2) * 0.12, 0]
      );
  // the board: three planks and a shutter, none of them level; the letters stand on both sides
  b.mt = 2;
  board(b, [-2.95, 4.12, 0], [2.9, 4.04, 0], 0.34, 0.05, '#4f3a2c');
  board(b, [-2.7, 3.82, 0], [2.98, 3.78, 0], 0.34, 0.05, '#5d4636');
  board(b, [-2.98, 3.5, 0], [2.6, 3.46, 0], 0.32, 0.05, '#4a362a');
  b.mt = 5;
  for (const x of [-2.4, -0.6, 1, 2.5]) rope(b, [x, 4.55, 0], [x + 0.05, 4.2, 0.0], 0, 0.018);
  for (const f of [0, Math.PI])
    on(b, [0, 0, 0], f, () => scrap(b, 'RIPIO GP', -2.3, 3.47, 0.66, { z: 0.1, t: 0.16, step: 0.95, seed: f ? 6 : 2 }));
  // rags on a washing line, and a few bulbs that still work
  const C = ['#d8402f', '#f0b83a', '#3f9a94', '#f7eedb', '#8f74c9'];
  for (let i = 0; i < 15; i++) {
    const x = -4 + i * 0.57,
      y = 4.98 - 0.22 * Math.sin(((i + 0.5) / 15) * Math.PI);
    cloth(
      b,
      (u, v) => [x + (u - 0.5) * 0.34 * (1 - v * 0.7), y - v * 0.36, Math.sin(u * 4 + i) * 0.03 * v],
      3,
      3,
      C[i % 5],
      { th: 0.006, sway: 0.05 }
    );
  }
  b.mt = 5;
  rope(b, [-4.56, 5, 0], [4.66, 5, 0], 0.22, 0.012);
  b.mt = 2;
  for (const x of [-4.58, 4.66]) b.beam([x, 4.5, 0], [x, 5.04, 0], 0.03, TRUNK, { seg: 7 });
  b.mt = 1;
  for (let i = 0; i < 6; i++) b.blob(0.06, '#ffcf7a', -2.75 + i * 1.1, 4.42, 0.1, [1, 1.3, 1], { glow: 1.1, vary: 0 });
  b.mt = 5;
  coil(b, -4.3, 0.02, 0.35, 0.22);
  pail(b, 4.2, 0, 0.5, 0.8, { fill: '#d8402f' });
}

// a ramp of cupboard doors and floorboards on whatever holds them up
export function trashRamp(b, h, L, w, big) {
  const R = b.R,
    n = Math.round(L / 0.3),
    y = u => h * u ** 1.5;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      z = -L / 2 + u * L,
      c =
        R() < 0.2
          ? ['#3f9a94', '#d8402f', '#f0b83a', '#ece6d6'][Math.floor(R() * 4)]
          : ['#a07f58', '#8d6c49', '#b08c62'][i % 3];
    b.mt = R() < 0.2 ? 7 : 2;
    b.box(
      w * 2 + (R() - 0.5) * 0.3,
      0.06,
      (L / n) * 0.95,
      c,
      (R() - 0.5) * 0.12,
      y(u) - 0.03,
      z,
      [-Math.atan((h * 1.5 * Math.sqrt(u)) / L), (R() - 0.5) * 0.035, 0],
      { vary: 0.08 }
    );
  }
  b.mt = 7;
  for (const e of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const u0 = i / 6,
        u1 = (i + 1) / 6;
      b.beam(
        [e * w, y(u0) + 0.05, -L / 2 + u0 * L],
        [e * w, y(u1) + 0.05, -L / 2 + u1 * L],
        0.055,
        i % 2 ? RED : CREAM,
        { seg: 8 }
      );
    }
  for (const e of [-1, 1]) {
    const x = e * (w - 0.35);
    b.mt = 8;
    for (let i = 0; i < Math.round((h - 0.2) / 0.24); i++)
      b.add(
        new Ring(0.27, 0.115, 7, 20),
        i % 2 ? RUB : ['#3f9a94', '#f0b83a', RED][i % 3],
        [x + (R() - 0.5) * 0.08, 0.1 + i * 0.235, L / 2 - 0.42],
        [Math.PI / 2, 0, 0]
      );
    b.mt = 7;
    b.cyl(0.2, 0.2, Math.max(0.2, y(0.55) - 0.08), '#3f7f8a', x, y(0.55) / 2 - 0.05, L * 0.05, [0, 0, 0], { seg: 18 });
    b.mt = 2;
    b.beam([e * w * 0.9, -0.1, 0], [e * w * 0.9, h - 0.15, L / 2 - 0.1], 0.045, TRUNK, { seg: 7 });
  }
  b.mt = 7;
  for (let i = 0; i < (big ? 5 : 3); i++) {
    const z = -L / 2 + L * (0.18 + i * 0.16),
      u = z / L + 0.5,
      t = -Math.atan((h * 1.5 * Math.sqrt(u)) / L);
    for (const e of [-1, 1])
      b.box(0.8, 0.014, 0.17, '#ff8f1f', e * 0.29, y(u) + 0.012, z, [t, e * 0.72, 0], { glow: 0.6, vary: 0.05 });
  }
  if (big) {
    // two cars that will not be needing their roofs, nose to tail across the road
    for (const [z, k, a] of [
      [L / 2 + 1.75, 'car-hatch-teal', 0],
      [L / 2 + 3.9, 'car-sedan-pink', Math.PI]
    ])
      if (CARS[k]) {
        const o = b.m,
          c = b.col;
        b.m = (o ? o.clone() : new THREE.Matrix4())
          .multiply(new THREE.Matrix4().makeTranslation(0, -0.05, z))
          .multiply(new THREE.Matrix4().makeRotationY(a))
          .multiply(new THREE.Matrix4().makeScale(1, 0.62, 0.98));
        CARS[k](b);
        b.m = o;
        b.col = c;
      }
    b.mt = 2;
    for (const e of [-1, 1])
      b.tube(
        [
          [e * (w + 0.5), 0, L / 2],
          [e * (w + 0.55), 1.4, L / 2 + 0.05],
          [e * (w + 0.48), 2.9, L / 2]
        ],
        0.06,
        0.045,
        TRUNK,
        { per: 4 }
      );
    b.mt = 5;
    rope(b, [-w - 0.48, 2.85, L / 2], [w + 0.48, 2.85, L / 2], 0.18, 0.014);
    const C = [RED, '#f0b83a', '#3f9a94', CREAM];
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.62;
      cloth(
        b,
        (u, v) => [
          x + (u - 0.5) * 0.36 * (1 - v),
          2.8 - 0.18 * Math.cos((x / (w + 0.5)) * 1.57) - v * 0.34,
          L / 2 + Math.sin(u * 4 + i) * 0.02 * v
        ],
        3,
        3,
        C[i % 4],
        { th: 0.006, sway: 0.05 }
      );
    }
  }
}
// how high the planks of a banked bend are, `o` metres to the outside of the middle of the road
export const bankAt = (B, s, o) => {
  if (o < 0.5 || o > 5 || s < B.a || s > B.b) return 0;
  const f = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
  return 1.75 * ((o - 0.5) / 4.3) ** 1.7 * f((s - B.a) / 5) * f((B.b - s) / 5) + 0.05;
};
export function* trashStunts({ scene, W, small, make, onLap, LOOP, WAVES, TUBE, BANKS, chunks }) {
  const put = (m, s, far = 130) => {
      const p = onLap(s, {});
      m.cx = p.x;
      m.cz = p.z;
      m.far = far;
      m.frustumCulled = true;
      m.userData.always = false;
      chunks.push(m);
      scene.add(m);
      return m;
    },
    P = (s, d, y) => {
      const p = onLap(s, {}),
        x = p.x + Math.cos(p.a) * d,
        z = p.z - Math.sin(p.a) * d;
      return [x, W.heightAt(x, z) + y, z];
    },
    C = [RED, '#f0b83a', '#3f9a94', CREAM, '#8f74c9', '#e58ab0'];
  // ---- the loop
  {
    const p = onLap(LOOP.s, {}),
      gy = W.heightAt(p.x, p.z) + 0.04,
      { R, d } = LOOP,
      sm = t => {
        t = Math.max(0, Math.min(1, t));
        return t * t * (3 - 2 * t);
      },
      lat = t => -d + 2 * d * sm((t - 0.5) / (TAU - 1)),
      on3 = (t, r, x) => [lat(t) + x, R - Math.cos(t) * r, Math.sin(t) * r],
      X0 = 4.75,
      top = 2 * R;
    const m = make(b => {
      const q = b.R,
        n = small ? 46 : 62;
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n) * TAU,
          k = q();
        b.mt = k < 0.28 ? 7 : 2;
        b.box(
          3.3 + (q() - 0.5) * 0.34,
          0.06,
          ((TAU * R) / n) * 0.93,
          k < 0.28 ? C[Math.floor(q() * 4)] : WOODS[i % 4],
          ...on3(t, R + 0.05, (q() - 0.5) * 0.1),
          [-t, (q() - 0.5) * 0.04, 0],
          { vary: 0.08 }
        );
      }
      for (const e of [-1, 1]) {
        b.mt = 4;
        const T = [];
        for (let i = 0; i <= 30; i++) T.push(on3((i / 30) * TAU, R + 0.16, e * 1.25));
        b.tube(T, 0.07, 0.07, e > 0 ? '#8f887d' : RUST, { seg: 9, per: 1 });
        b.mt = 7;
        const k = small ? 28 : 44;
        for (let i = 0; i < k; i++)
          b.beam(
            on3((i / k) * TAU, R - 0.05, e * 1.68),
            on3(((i + 0.92) / k) * TAU, R - 0.05, e * 1.68),
            0.07,
            i % 2 ? RED : CREAM,
            { seg: 7, glow: 0.06 }
          );
      }
      // what holds it: two swing frames, a crane mast, and a good deal of string
      const leg = (x, z, k) => {
        if (k) {
          b.mt = 4;
          for (const a of [-0.18, 0.18])
            for (const c of [-0.18, 0.18])
              b.beam([x + a, -0.1, z + c], [x + a * 0.7, top + 0.75, z * 0.12 + c * 0.7], 0.035, '#c9962c', { seg: 6 });
          for (let i = 0; i < 11; i++) {
            const u = i / 11,
              v = (i + 1) / 11,
              f = w => [x, w * (top + 0.75), z * (1 - 0.88 * w)];
            const A = f(u),
              B = f(v);
            b.beam([A[0] - 0.17, A[1], A[2] - 0.17], [B[0] + 0.17, B[1], B[2] - 0.17], 0.02, '#c9962c', { seg: 5 });
            b.beam([A[0] + 0.17, A[1], A[2] + 0.17], [B[0] - 0.17, B[1], B[2] + 0.17], 0.02, '#c9962c', { seg: 5 });
          }
        } else {
          b.mt = 2;
          b.tube(
            [
              [x, -0.1, z],
              [x + 0.07, top * 0.35, z * 0.68],
              [x - 0.05, top * 0.7, z * 0.36],
              [x, top + 0.8, z * 0.1]
            ],
            0.13,
            0.085,
            TRUNK,
            { per: 4 }
          );
        }
      };
      for (const e of [-1, 1]) for (const z of [-4.1, 4.1]) leg(e * X0, z, e * z > 0);
      b.mt = 2;
      b.tube(
        [
          [-X0 - 0.6, top + 0.72, 0],
          [0, top + 0.62, 0.04],
          [X0 + 0.6, top + 0.76, 0]
        ],
        0.13,
        0.11,
        '#8d6c49',
        { per: 5 }
      );
      for (const e of [-1, 1]) {
        board(b, [e * X0, 2.1, -3.35], [e * X0, 2.25, 3.3], 0.16, 0.06, WOODS[1]);
        board(b, [e * X0, 5.4, -2.1], [e * X0, 5.3, 2.1], 0.16, 0.06, C[e > 0 ? 2 : 1]);
        for (const z of [-0.16, 0.16]) {
          b.mt = 5;
          for (let i = 0; i < 4; i++)
            b.add(
              new Ring(0.17, 0.026, 5, 14),
              i % 2 ? '#9a7f58' : ROPE,
              [e * X0 + z, top + 0.74, 0],
              [0, Math.PI / 2 + (i - 1.5) * 0.2, 0]
            );
          b.mt = 2;
        }
      }
      b.mt = 5;
      for (const x of [-1.4, -0.3, 0.8, 1.6])
        b.beam([x * 1.2, top + 0.7, 0], [x, top + 0.1, 0], 0.026, ROPE, { seg: 6 });
      for (const z of [-1, 1]) {
        b.mt = 2;
        b.tube(
          [
            [-X0, R + 0.1, z * (R + 0.26)],
            [0, R - 0.02, z * (R + 0.24)],
            [X0, R + 0.14, z * (R + 0.26)]
          ],
          0.085,
          0.075,
          TRUNK,
          { per: 4 }
        );
        for (const e of [-1, 1]) {
          b.beam([e * X0, -0.1, z * (R + 0.36)], [e * X0, R + 0.4, z * (R + 0.24)], 0.08, '#7a5c3e', { seg: 9 });
          b.mt = 7;
          b.cyl(0.3, 0.3, 0.85, C[(e + z + 4) % 5], e * (X0 + 0.12), 0.38, z * (R + 0.95), [0, 0, 0], {
            seg: 20,
            vary: 0.07
          });
          b.mt = 8;
          for (let i = 0; i < 3; i++)
            b.add(
              new Ring(0.3, 0.12, 7, 20),
              i % 2 ? RUB : CREAM,
              [e * X0, 0.1 + i * 0.235, z * (R + 0.36)],
              [Math.PI / 2, 0, 0]
            );
          b.mt = 2;
        }
      }
      b.mt = 2;
      for (const [y, w] of [
        [top + 1.75, 5.2],
        [top + 1.42, 4.7]
      ])
        board(b, [-w / 2, y, 0.02], [w / 2, y + 0.06, 0.02], 0.36, 0.05, '#4f3a2c');
      for (const x of [-1.9, 1.9]) b.beam([x, top + 0.6, 0.06], [x, top + 1.95, 0.06], 0.045, TRUNK, { seg: 7 });
      for (const f of [0, Math.PI])
        on(b, [0, 0, 0.02], f, () => scrap(b, 'GO UP', -2.05, top + 1.22, 0.74, { z: 0.07, t: 0.17, seed: f ? 3 : 8 }));
      for (const z of [-1, 1]) {
        b.mt = 5;
        rope(b, [-X0, top + 0.7, 0], [-X0 - 1.5, 0.3, z * 6.4], 0.5, 0.014);
        rope(b, [X0, top + 0.7, 0], [X0 + 1.5, 0.3, z * 6.4], 0.5, 0.014);
        for (const e of [-1, 1])
          for (let i = 1; i < 9; i++) {
            const u = i / 9,
              x = e * (X0 + 1.5 * u),
              y = top + 0.7 + (0.3 - top - 0.7) * u - 0.5 * 4 * u * (1 - u),
              zz = z * 6.4 * u;
            cloth(
              b,
              (a, v) => [x + 0.01 * Math.sin(a * 5), y - v * 0.36, zz + (a - 0.5) * 0.34 * (1 - v)],
              2,
              2,
              C[(i + e + 1) % 6],
              { th: 0.006, sway: 0.06 }
            );
          }
      }
      b.mt = 1;
      for (let i = 0; i < 16; i++) {
        const t = (i / 16) * TAU;
        for (const e of [-1, 1])
          b.blob(0.07, '#ffd27a', ...on3(t, R - 0.02, e * 1.8), [1, 1, 1], { glow: 1.15, vary: 0 });
      }
    }, 7140);
    m.position.set(p.x, gy, p.z);
    m.rotation.y = p.a;
    put(m, LOOP.s, 170);
    yield;
    // the way in, from either side: old tyres sunk in the ground lead you over to the ring's mouth, and painted boards point at it
    for (const f of [0, Math.PI]) {
      const g = make(b => {
        const n = small ? 9 : 12;
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1),
            z = -14.5 + u * 9.6,
            x = 3.5 - 3.35 * sm(u);
          b.mt = 8;
          b.add(new Ring(0.34, 0.13, 8, 24), i % 2 ? RED : CREAM, [x, 0.06, z], [0, 0.5 - 0.25 * u, 0]);
        }
        b.mt = 7;
        for (let i = 0; i < 4; i++) {
          const u = i / 3,
            z = -15.5 + u * 9.8,
            x = -0.5 - 1.4 * sm(u + 0.15);
          for (const e of [-1, 1])
            b.box(0.95, 0.03, 0.2, '#f6c33c', x + e * 0.33, 0.035, z, [0, e * 0.72, 0], { glow: 0.45, vary: 0.05 });
        }
      }, 7141);
      g.position.set(p.x, gy, p.z);
      g.rotation.y = p.a + f;
      put(g, LOOP.s, 120);
      yield;
    }
    const co = Math.cos(p.a),
      si = Math.sin(p.a);
    W.addCol(
      [-1, 1].flatMap(e =>
        [-4.1, 4.1, -R - 0.4, R + 0.4].map(z => ({
          t: 0,
          x: p.x + co * e * X0 + si * z,
          z: p.z - si * e * X0 + co * z,
          r: 0.3,
          y0: gy - 1,
          y1: gy + 5
        }))
      )
    );
  }
  // ---- waves: boards over logs, three of them, good for the stomach
  put(
    make(b => {
      const q = b.R,
        n = Math.round((WAVES.n * WAVES.l) / 0.34);
      for (let i = 0; i < n; i++) {
        const f = ((i + 0.5) * WAVES.n * WAVES.l) / n,
          s = WAVES.a + f,
          y = WAVES.h * Math.sin((f / WAVES.l) * Math.PI) ** 2,
          sl = ((WAVES.h * Math.PI) / WAVES.l) * Math.sin(((2 * f) / WAVES.l) * Math.PI),
          c = q() < 0.22 ? C[Math.floor(q() * 4)] : WOODS[i % 4];
        on(b, P(s, 0, 0.05 + y), onLap(s, {}).a, () => {
          b.mt = 2;
          b.box(
            6.3 + (q() - 0.5) * 0.4,
            0.055,
            0.31,
            c,
            (q() - 0.5) * 0.1,
            0,
            0,
            [-Math.atan(sl), (q() - 0.5) * 0.03, 0],
            { vary: 0.08 }
          );
        });
      }
      for (let k = 0; k < WAVES.n; k++) {
        const s = WAVES.a + (k + 0.5) * WAVES.l;
        on(b, P(s, 0, 0.16), onLap(s, {}).a, () => {
          b.mt = 2;
          b.cyl(0.17, 0.17, 6.7, TRUNK, 0, 0, 0, [0, 0, Math.PI / 2], { seg: 12 });
        });
      }
    }, 7141),
    WAVES.a + 5
  );
  yield;
  // ---- banked bends: a wall of boards, and old tyres along the top so nobody goes over
  for (const [k, B] of BANKS.entries()) {
    yield;
    put(
      make(b => {
        const q = b.R,
          L = B.b - B.a,
          n = Math.round(L / (small ? 0.62 : 0.46)),
          at = (s, o, up = 0) => P(s, -B.d * o, Math.max(0.02, bankAt(B, s, o)) + up);
        for (let i = 0; i < n; i++) {
          const s = B.a + ((i + 0.5) * L) / n,
            c = q() < 0.2 ? C[Math.floor(q() * 5)] : WOODS[i % 4],
            h = bankAt(B, s, 4.7),
            a = onLap(s, {}).a;
          if (h < 0.12) continue;
          const O = [0.7, 2.2, 3.5, 4.75 + q() * 0.15];
          for (let j = 0; j < 3; j++) {
            const A = at(s, O[j]),
              D = at(s, O[j + 1]),
              l = Math.hypot(D[0] - A[0], D[1] - A[1], D[2] - A[2]),
              pit = Math.atan2(D[1] - A[1], Math.hypot(D[0] - A[0], D[2] - A[2])),
              ya = Math.atan2(-(D[2] - A[2]), D[0] - A[0]);
            b.mt = 2;
            on(b, [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - 0.02, (A[2] + D[2]) / 2], ya, () =>
              b.box(l + 0.03, 0.05, (L / n) * (1 + 0.28 * Math.min(1, h)) * 0.97, c, 0, 0, 0, [0, 0, pit], {
                vary: 0.08
              })
            );
          }
          if (i % 4 === 1) {
            const T = at(s, 4.7, -0.05),
              G = P(s, -B.d * 5.3, -0.1),
              G2 = P(s, -B.d * 4.5, -0.1);
            b.mt = 2;
            b.beam(G, T, 0.06, TRUNK, { seg: 7 });
            b.beam(G2, T, 0.05, '#8d6c49', { seg: 7 });
          }
          if (i % 2 && h > 0.4) {
            const T = at(s, 4.85, 0.2);
            on(b, T, a + Math.PI / 2, () => {
              const c = (i >> 1) % 3;
              b.mt = c === 2 ? 8 : 7;
              b.add(
                new Ring(0.24, 0.1, small ? 5 : 7, small ? 12 : 20),
                c === 2 ? RUB : c ? RED : CREAM,
                [0, 0, 0],
                [0, (q() - 0.5) * 0.3, 0]
              );
            });
          }
        }
        for (let i = 0; i < 4; i++) {
          const s = B.a + L * (0.3 + i * 0.14),
            A = at(s - 0.7, 2.9, 0.05),
            D = at(s + 0.7, 2.9, 0.05),
            E1 = at(s + 0.1, 2.2, 0.05),
            E2 = at(s + 0.1, 3.6, 0.05);
          b.mt = 7;
          for (const [u, v] of [
            [A, D],
            [E1, D],
            [E2, D]
          ])
            b.beam(u, v, 0.07, '#ff8f1f', { seg: 5, glow: 0.55 });
        }
      }, 7142 + k),
      (B.a + B.b) / 2
    );
  }
  yield;
  // ---- the tunnel: hoops of water pipe, and every blanket in camp
  const TN = Math.round((TUBE.b - TUBE.a) / 2.1);
  for (let from = 0; from < TN; from += 2) {
    const till = Math.min(TN, from + 2);
    put(
      make(b => {
        const q = b.R,
          L = TUBE.b - TUBE.a,
          n = TN,
          hoop = (s, u, r = 1) => {
            const a = u * Math.PI,
              c = Math.cos(a),
              n = Math.sin(a);
            return P(s, -c * 4.25 * r, n ** 0.75 * 4.5 * r);
          };
        for (let i = from; i < till + (till === n ? 1 : 0); i++) {
          const s = TUBE.a + (i * L) / n,
            T = [];
          for (let j = 0; j <= 14; j++) T.push(hoop(s, j / 14));
          b.mt = i % 2 ? 2 : 4;
          b.tube(T, 0.06, 0.055, i % 2 ? TRUNK : ['#8f887d', RUST][(i % 4) >> 1], { seg: 8, per: 1 });
          if (i === n) break;
          const s1 = TUBE.a + ((i + 1) * L) / n,
            m = 6;
          for (let j = 0; j < m; j++) {
            if (q() < 0.13) continue;
            const u0 = 0.04 + (j * 0.92) / m,
              u1 = u0 + 0.92 / m,
              sag = 0.1 + q() * 0.2,
              c = ['#8a4038', '#c9b48c', '#3f7f8a', '#6d7a4a', '#8f74c9', '#d0752c', '#b98aa0', '#d9cdb4'][
                Math.floor(q() * 8)
              ],
              c2 = ['#e9dfc8', '#2f4a52', '#f0b83a'][Math.floor(q() * 3)],
              k = Math.floor(q() * 3);
            cloth(
              b,
              (u, v) => {
                const g = hoop(s + (s1 - s) * u, u0 + (u1 - u0) * v, 1.015);
                g[1] -= sag * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
                return g;
              },
              small ? 5 : 8,
              small ? 4 : 7,
              (u, v) =>
                k === 0 && Math.floor(v * 7) % 3 === 1
                  ? c2
                  : k === 1 && (Math.floor(u * 4) + Math.floor(v * 4)) % 2
                    ? c2
                    : c,
              { th: 0.012, sway: 0.008 }
            );
          }
        }
        for (let i = from * 3; i < till * 3; i++) {
          const s = TUBE.a + ((i + 0.5) * L) / n / 3;
          for (const u of [0.34, 0.66]) {
            const g = hoop(s, u + Math.sin(i * 1.3) * 0.02, 0.95);
            b.mt = 1;
            b.blob(0.065, ['#ffd27a', '#ff9a5a', '#9fe0d2'][i % 3], ...g, [1, 1.25, 1], { glow: 1.2, vary: 0 });
          }
        }
      }, 7146 + from),
      (TUBE.a + TUBE.b) / 2,
      150
    );
    yield;
  }
}
