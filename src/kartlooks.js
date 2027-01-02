// What Ginger welds onto the juice kart: one look for each of the four who can drive it, and the parts you buy, which are bolted on where you can see them.
import * as THREE from 'three';
import { Ring } from './look.js';
import { on, board, cloth, plate, rope, coil, pail } from './kit.js';
const TAU = Math.PI * 2,
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  IRON = '#57524c',
  STEEL = '#a59a90',
  RUST = '#8a5238',
  GOLD = '#d8a62e',
  WOODS = ['#a07f58', '#8d6c49', '#b08c62', '#7a5c3e'];
const hose = (b, P, r, c, c2, n = 16) => {
  const C = new THREE.CatmullRomCurve3(P.map(p => V(...p)));
  b.mt = 8;
  b.tube(P, r, r, c, { per: 6, seg: 12 });
  for (let i = 1; i < n; i++) {
    const p = C.getPoint(i / n),
      t = C.getTangent(i / n),
      e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), t));
    b.add(new Ring(r * 1.02, r * 0.2, 5, 16), c2, p.toArray(), [e.x, e.y, e.z]);
  }
};
const bolts = (b, L) => {
  b.mt = 4;
  for (const [x, y, z, r = [Math.PI / 2, 0, 0]] of L) b.cyl(0.026, 0.026, 0.024, '#d3cabb', x, y, z, r, { seg: 6 });
};
export const LOOKS = {
  plain: {
    n: 'The juice kart',
    who: 'anyone',
    body: ['#3f9a94', '#f28a1e', '#ff9a24', 'JUGO'],
    p: 'Branches, a fruit crate and a great jug of orange. It was here before all of you.'
  },
  kid: {
    n: 'The Cap Runner',
    who: 'the camp kid',
    body: ['#2f7f86', '#d99a2e', '#4f7a4a', 'CAMP'],
    p: 'Painted like a cap and a cloak. It goes wherever a path goes, and a little further.',
    say: 'Teal for the cloak, gold for the cap. It already knows the way home.'
  },
  cat: {
    n: 'The Shriekbox',
    who: 'the masked kid',
    body: ['#6f3f63', '#c98a3c', '#d8506e', 'SHRIEK'],
    grip: 1.12,
    p: 'Two bent pipes for ears, garden forks for claws, and the exhaust runs up its tail. Turns tighter than it should.',
    say: 'Claws in front, tail in the back. It purrs in second gear.',
    add(b) {
      // a hoop of bent pipe with ears on it
      b.mt = 4;
      b.tube(
        [
          [-0.56, 0.5, -0.86],
          [-0.68, 1.4, -0.9],
          [-0.56, 2.2, -0.9],
          [-0.3, 2.46, -0.9],
          [0.3, 2.46, -0.9],
          [0.56, 2.2, -0.9],
          [0.68, 1.4, -0.9],
          [0.56, 0.5, -0.86]
        ],
        0.052,
        0.052,
        '#b98b4a',
        { per: 5, seg: 12 }
      );
      for (const e of [-1, 1]) {
        b.mt = 4;
        b.tube(
          [
            [e * 0.62, 2.06, -0.9],
            [e * 0.63, 2.62, -0.95],
            [e * 0.55, 2.95, -0.98]
          ],
          0.045,
          0.03,
          '#b98b4a',
          { per: 4 }
        );
        b.tube(
          [
            [e * 0.14, 2.46, -0.9],
            [e * 0.36, 2.72, -0.95],
            [e * 0.55, 2.95, -0.98]
          ],
          0.045,
          0.03,
          '#b98b4a',
          { per: 4 }
        );
        b.mt = 5;
        cloth(
          b,
          (u, v) => {
            const a = [e * 0.6, 2.12],
              c = [e * 0.2, 2.47],
              t = [e * 0.54, 2.88];
            return [
              (a[0] + (c[0] - a[0]) * u) * (1 - v) + t[0] * v,
              (a[1] + (c[1] - a[1]) * u) * (1 - v) + t[1] * v,
              -0.93 - Math.sin(u * 3.1) * 0.05 * (1 - v) - v * 0.04
            ];
          },
          6,
          6,
          (u, v) => (u > 0.28 && u < 0.72 && v < 0.62 ? '#e0839a' : '#6f3f63'),
          { th: 0.012 }
        );
        // leather straps across the back, buckled in the middle
        b.beam([e * 0.6, 1.02, -0.88], [-e * 0.5, 2.18, -0.88], 0.035, '#7a4a2c', { seg: 8 });
        b.mt = 4;
        b.add(new Ring(0.058, 0.014, 5, 18), GOLD, [e * 0.3, 1.34, -0.85]);
        // the claws: a hand fork on each front corner
        b.mt = 2;
        b.beam([e * 0.44, 0.5, 0.9], [e * 0.5, 0.56, 1.24], 0.045, '#8d6c49', { seg: 10 });
        b.mt = 4;
        b.cyl(0.06, 0.05, 0.1, GOLD, e * 0.5, 0.56, 1.25, [1.3, 0, 0], { seg: 14 });
        for (let i = 0; i < 4; i++) {
          const x = e * 0.5 + (i - 1.5) * 0.088;
          b.tube(
            [
              [e * 0.5, 0.56, 1.28],
              [x, 0.6, 1.42],
              [x * 1.02, 0.5, 1.62],
              [x * 1.03, 0.3, 1.7]
            ],
            0.024,
            0.008,
            '#d9d2c4',
            { per: 4, seg: 8 }
          );
        }
        // eyes cut out of a hubcap, and whiskers of fence wire
        on(b, [e * 0.3, 1.02, 1.03], [-0.25, e * 0.25, e * 0.34], () => {
          b.mt = 4;
          b.cyl(0.17, 0.17, 0.05, '#b9b2a4', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 28 });
          b.mt = 1;
          b.blob(0.125, '#ffc93c', 0, 0, 0.022, [1.05, 0.72, 0.28], { glow: 1, vary: 0 });
          b.blob(0.05, '#1c0f14', 0, 0, 0.05, [0.42, 1.55, 0.35], { vary: 0 });
        });
        b.mt = 4;
        for (let i = 0; i < 3; i++)
          b.tube(
            [
              [e * 0.18, 0.66 + i * 0.05, 1.1],
              [e * 0.56, 0.68 + i * 0.09, 1.3],
              [e * 0.92, 0.62 + i * 0.16, 1.22]
            ],
            0.011,
            0.005,
            '#ece6d6',
            { per: 3, seg: 5 }
          );
      }
      b.mt = 7;
      b.blob(0.085, '#3a2030', 0, 0.78, 1.14, [1.3, 0.85, 0.8]);
      // the tail: the exhaust goes up it
      hose(
        b,
        [
          [0.2, 0.5, -1.36],
          [0.42, 0.46, -1.8],
          [0.34, 0.9, -2.2],
          [0.02, 1.35, -2.2],
          [-0.12, 1.8, -2.02],
          [0.1, 2.12, -1.98]
        ],
        0.085,
        '#6f3f63',
        '#c9a06a',
        22
      );
      b.mt = 4;
      b.cyl(0.13, 0.09, 0.16, '#b9b2a4', 0.13, 2.18, -1.98, [0, 0, -0.5], { seg: 18 });
      b.mt = 5;
      b.blob(0.11, '#c9a06a', -0.05, 1.62, -2.1, [1.25, 0.7, 1.25]);
    }
  },
  fox: {
    n: 'Mango Runner',
    who: 'the fox kid',
    body: ['#dc9526', '#e2503c', '#ffb52e', 'MANGO'],
    top: 1.05,
    p: 'A long white snout of roof tin, ears that are really two shovels, and a broom for a tail. Nothing with a nose like that is slow.',
    say: 'Aerodynamic. I had to look that word up. It means nose.',
    add(b) {
      // the snout: two bent sheets of white tin coming to a point
      const S = [
        [0.98, 0.47, 0.34, 0.84],
        [1.3, 0.36, 0.36, 0.76],
        [1.66, 0.2, 0.38, 0.64],
        [1.98, 0.075, 0.44, 0.56]
      ];
      b.mt = 7;
      const at = (i, k) => {
        const [z, w, y0, y1] = S[i],
          a = (k / 8) * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a) ** 0.7;
        return [c * w, y0 + (y1 - y0) * s, z];
      };
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < 8; k++)
          cloth(
            b,
            (u, v) => {
              const A = at(i, k + u),
                B = at(i + 1, k + u);
              return [0, 1, 2].map(q => A[q] * (1 - v) + B[q] * v);
            },
            2,
            3,
            (k === 2 || k === 5) && i > 0 ? '#d8402f' : k === 0 || k === 7 ? '#e8b64a' : '#f5efe2',
            { th: 0.014 }
          );
      b.mt = 1;
      b.blob(0.09, '#1d1a1c', 0, 0.52, 2.03, [1.15, 0.95, 0.9], { vary: 0 });
      bolts(b, [
        [-0.3, 0.74, 1.14, [0.5, 0, 0.6]],
        [0.3, 0.74, 1.14, [0.5, 0, -0.6]],
        [-0.2, 0.68, 1.5, [0.4, 0, 0.7]],
        [0.2, 0.68, 1.5, [0.4, 0, -0.7]]
      ]);
      for (const e of [-1, 1]) {
        on(b, [e * 0.24, 0.83, 1.16], [-0.9, e * 0.3, e * 0.5], () => {
          b.mt = 1;
          b.blob(0.1, '#1d1a1c', 0, 0, 0, [1.5, 0.55, 0.5], { vary: 0 });
          b.blob(0.055, '#ffcf6a', 0, 0.0, 0.035, [1.35, 0.5, 0.5], { glow: 1, vary: 0 });
        });
        // shovels for ears, red at the tips
        on(b, [e * 0.5, 0.98, 0.62], [-0.42, e * 0.12, e * -0.16], () => {
          b.mt = 4;
          plate(
            b,
            [
              [-0.19, 0],
              [-0.22, 0.34],
              [-0.1, 0.74],
              [0, 0.95],
              [0.1, 0.74],
              [0.22, 0.34],
              [0.19, 0]
            ],
            -0.014,
            0.014,
            '#f5efe2',
            {}
          );
          plate(
            b,
            [
              [-0.135, 0.66],
              [-0.09, 0.77],
              [0, 0.97],
              [0.09, 0.77],
              [0.135, 0.66]
            ],
            0.012,
            0.024,
            '#d8402f',
            {}
          );
          plate(
            b,
            [
              [-0.11, 0.08],
              [-0.12, 0.32],
              [0, 0.62],
              [0.12, 0.32],
              [0.11, 0.08]
            ],
            0.012,
            0.022,
            '#3a2a28',
            {}
          );
          b.cyl(0.04, 0.04, 0.16, IRON, 0, -0.06, 0, [0, 0, 0], { seg: 10 });
        });
        // its jacket: red and cream stripes down both flanks
        for (let i = 0; i < 9; i++) {
          b.mt = 7;
          b.box(0.014, 0.3, 0.09, i % 2 ? '#f3ead8' : '#c83f30', e * 0.575, 0.61, -0.62 + i * 0.1, [0, 0, 0], {
            bevel: 0.004,
            vary: 0.04
          });
        }
        b.mt = 5;
        for (let i = 0; i < 16; i++)
          b.blob(0.07, '#efe2c6', e * 0.55, 0.83, -0.76 + i * 0.105, [0.9, 0.7, 1.05], { rough: 0.03 });
      }
      // the tail: a yard broom, held up by a spring
      b.mt = 2;
      b.tube(
        [
          [0, 0.5, -1.3],
          [0, 0.78, -1.75],
          [0, 1.15, -2.0]
        ],
        0.035,
        0.03,
        '#c29a63',
        { per: 4 }
      );
      b.mt = 4;
      for (let i = 0; i < 7; i++)
        b.add(new Ring(0.075, 0.012, 5, 16), STEEL, [0, 0.56 + i * 0.05, -1.4 - i * 0.07], [0.9, 0, 0]);
      b.mt = 5;
      for (let i = 0; i < 64; i++) {
        const a = i * 2.399,
          r = Math.sqrt(i / 64) * 0.2,
          c = Math.cos(a) * r,
          s = Math.sin(a) * r,
          t = i % 3;
        b.tube(
          [
            [c * 0.45, 1.1 + s * 0.2, -1.98],
            [c * 1.35, 1.5 + s * 0.7, -2.18 - s * 0.3],
            [c * 0.75, 1.98 + s * 0.2 + t * 0.04, -2.18 - s * 0.2]
          ],
          0.026,
          0.01,
          i % 5 ? '#e8862c' : '#c85f22',
          { per: 3, seg: 5 }
        );
      }
      for (let i = 0; i < 22; i++) {
        const a = i * 2.399,
          r = Math.sqrt(i / 22) * 0.12;
        b.tube(
          [
            [Math.cos(a) * r, 1.8, -2.17 + Math.sin(a) * r * 0.5],
            [Math.cos(a) * r * 0.7, 2.02, -2.17],
            [0, 2.22, -2.12]
          ],
          0.03,
          0.006,
          '#f7f0e0',
          { per: 3, seg: 5 }
        );
      }
    }
  },
  gas: {
    n: 'Rust Prayer',
    who: 'the gas mask kid',
    body: ['#6f7a3a', '#8f4a2a', '#8fcf9a', 'RUST'],
    push: 1.3,
    p: 'Two goggles as big as dustbin lids, hoses from nose to tail, and a roof, in case the sky falls again. Every push lasts longer.',
    say: 'It breathes on its own. Do not ask me how. Ask it.',
    add(b) {
      for (const e of [-1, 1]) {
        on(b, [e * 0.33, 1.06, 1.0], [-0.06, e * 0.16, 0], () => {
          b.mt = 4;
          b.cyl(0.27, 0.3, 0.2, '#3f3d38', 0, 0, -0.06, [Math.PI / 2, 0, 0], { seg: 34 });
          b.add(new Ring(0.27, 0.042, 9, 36), '#c98d3a', [0, 0, 0.05]);
          b.mt = 1;
          b.cyl(0.2, 0.25, 0.05, '#a8e8b4', 0, 0, 0.065, [Math.PI / 2, 0, 0], { seg: 34, glow: 0.6, vary: 0 });
          b.blob(0.05, '#ffffff', -0.08, 0.09, 0.095, [1, 0.7, 0.3], { glow: 1, vary: 0 });
          b.mt = 4;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU + 0.3;
            b.cyl(0.022, 0.022, 0.03, '#e6dccb', Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.09, [Math.PI / 2, 0, 0], {
              seg: 6
            });
          }
        });
        // the hoses, and the bottles they breathe from
        hose(
          b,
          [
            [e * 0.1, 0.6, 1.34],
            [e * 0.44, 0.46, 1.36],
            [e * 0.74, 0.6, 0.9],
            [e * 0.72, 0.96, 0.1],
            [e * 0.62, 0.98, -0.66],
            [e * 0.56, 0.88, -1.0]
          ],
          0.068,
          '#4a4844',
          '#2f2d2b',
          30
        );
        b.mt = 7;
        b.cyl(0.15, 0.15, 0.72, e > 0 ? '#8f3f2c' : '#7a8440', e * 0.62, 0.76, -1.18, [0.12, 0, 0], {
          seg: 24,
          vary: 0.1
        });
        b.blob(0.15, e > 0 ? '#8f3f2c' : '#7a8440', e * 0.62, 1.12, -1.22, [1, 0.55, 1]);
        b.mt = 4;
        b.cyl(0.04, 0.05, 0.12, GOLD, e * 0.62, 1.22, -1.23, [0, 0, 0], { seg: 12 });
        b.add(new Ring(0.065, 0.014, 5, 16), '#c8402f', [e * 0.62, 1.29, -1.24], [Math.PI / 2, 0, 0]);
        for (const y of [0.55, 0.92])
          b.add(new Ring(0.157, 0.018, 6, 26), IRON, [e * 0.62, y, -1.16 - y * 0.03], [Math.PI / 2 + 0.12, 0, 0]);
        for (const z of [0.5, -0.86]) {
          b.mt = 4;
          b.tube(
            [
              [e * 0.52, 0.8, z],
              [e * 0.6, 1.6, z + 0.02],
              [e * 0.58, 2.5, z * 0.96]
            ],
            0.032,
            0.03,
            z > 0 ? RUST : '#8f887d',
            { per: 3 }
          );
        }
      }
      // the snout: a filter as big as a paint pot
      b.mt = 4;
      b.cyl(0.2, 0.2, 0.26, '#4c4a45', 0, 0.62, 1.2, [Math.PI / 2, 0, 0], { seg: 30 });
      b.cyl(0.17, 0.2, 0.08, '#c98d3a', 0, 0.62, 1.36, [Math.PI / 2, 0, 0], { seg: 30 });
      b.mt = 1;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        b.blob(0.026, '#171512', Math.cos(a) * 0.1, 0.62 + Math.sin(a) * 0.1, 1.4, [1, 1, 0.4], { vary: 0 });
      }
      b.blob(0.03, '#171512', 0, 0.62, 1.4, [1, 1, 0.4], { vary: 0 });
      // the roof: two sheets that do not match, and a violet patch
      for (const [x0, x1, c] of [
        [-0.8, 0.05, '#8a5238'],
        [-0.02, 0.82, '#77803f']
      ]) {
        b.mt = 7;
        cloth(
          b,
          (u, v) => [
            x0 + (x1 - x0) * u,
            2.54 + Math.sin(u * 40) * 0.022 + 0.05 * Math.sin((x0 + (x1 - x0) * u) * 2),
            0.78 - v * 1.86
          ],
          40,
          6,
          c,
          { th: 0.02 }
        );
      }
      b.mt = 5;
      b.box(0.42, 0.02, 0.4, '#8f5ac9', -0.3, 2.6, 0.1, [0, 0.2, 0.05], { bevel: 0.008 });
      b.mt = 2;
      for (const z of [0.66, -0.96]) b.beam([-0.8, 2.5, z], [0.8, 2.5, z], 0.035, '#7a5c3e', { seg: 8 });
      b.mt = 5;
      b.cyl(0.13, 0.13, 1.1, '#4a6fa8', 0, 2.72, -0.72, [0, 0, Math.PI / 2], { seg: 20 });
      for (const e of [-1, 1])
        b.add(new Ring(0.137, 0.016, 5, 22), '#3a2a24', [e * 0.3, 2.72, -0.72], [0, Math.PI / 2, 0]);
      b.mt = 1;
      for (let i = 0; i < 4; i++)
        b.blob(0.045, '#c9ff9a', -0.6 + i * 0.4, 2.46, 0.72, [1, 1.3, 1], { glow: 1, vary: 0 });
    }
  },
  wisp: {
    n: 'Pilot Light',
    who: 'the wisp',
    body: ['#e6eef0', '#58b8ea', '#7adcff', 'PILOT'],
    air: 0.78,
    p: 'Two sails off a lost rowboat and a jar with a blue flame in the nose. There is hardly anything of it, so it stays up.',
    say: 'Hardly weighs a thing. Like you. No offence.',
    add(b) {
      for (const e of [-1, 1]) {
        // sails on bent branches
        b.mt = 2;
        b.tube(
          [
            [e * 0.5, 0.74, 0.1],
            [e * 1.0, 1.25, -0.1],
            [e * 1.42, 2.0, -0.62],
            [e * 1.5, 2.62, -1.2]
          ],
          0.045,
          0.022,
          '#b08c62',
          { per: 5 }
        );
        b.tube(
          [
            [e * 0.52, 0.74, -0.62],
            [e * 0.98, 0.9, -1.0],
            [e * 1.36, 1.25, -1.5]
          ],
          0.036,
          0.018,
          '#b08c62',
          { per: 4 }
        );
        const A = new THREE.CatmullRomCurve3(
            [
              [0.5, 0.78, 0.08],
              [1.0, 1.25, -0.1],
              [1.42, 2.0, -0.62],
              [1.5, 2.62, -1.2]
            ].map(p => V(...p))
          ),
          B = new THREE.CatmullRomCurve3(
            [
              [0.52, 0.76, -0.6],
              [0.98, 0.92, -1.0],
              [1.32, 1.28, -1.46],
              [1.46, 2.3, -1.5]
            ].map(p => V(...p))
          );
        b.mt = 5;
        cloth(
          b,
          (u, v) => {
            const p = A.getPoint(u),
              q = B.getPoint(u),
              k = Math.sin(v * Math.PI) * Math.sin(u * Math.PI);
            p.lerp(q, v);
            return [e * (p.x + k * 0.16), p.y + k * 0.12 - Math.sin(v * 9) * 0.008, p.z];
          },
          12,
          9,
          (u, v) => (Math.floor(u * 5) % 2 ? '#bfe3ee' : '#f4f8f6'),
          { th: 0.012, sway: 0.012 }
        );
        b.mt = 5;
        rope(b, [e * 1.5, 2.6, -1.18], [e * 0.5, 0.8, -0.9], 0.12, 0.012);
        b.mt = 1;
        for (let i = 0; i < 3; i++)
          b.blob(
            0.045,
            '#9fe8ff',
            e * (1.0 + i * 0.22),
            1.05 + i * 0.62 - (i === 2 ? 0.1 : 0),
            -0.05 - i * 0.5,
            [1, 1.3, 1],
            { glow: 1.1, vary: 0 }
          );
      }
      // the nose: a jam jar with a flame that never goes out
      b.mt = 2;
      b.tube(
        [
          [0, 0.74, 0.98],
          [0, 1.0, 1.36],
          [0, 1.52, 1.5],
          [0, 1.72, 1.28]
        ],
        0.045,
        0.03,
        '#b08c62',
        { per: 5 }
      );
      b.mt = 5;
      b.beam([0, 1.7, 1.3], [0, 1.42, 1.3], 0.01, '#cdb88f', { seg: 5 });
      b.mt = 1.1;
      b.cyl(0.15, 0.14, 0.3, '#cfeef2', 0, 1.14, 1.3, [0, 0, 0], { seg: 24 });
      b.mt = 4;
      b.cyl(0.13, 0.13, 0.05, GOLD, 0, 1.32, 1.3, [0, 0, 0], { seg: 24 });
      b.add(new Ring(0.07, 0.01, 5, 18), '#8f887d', [0, 1.38, 1.3]);
      b.mt = 1;
      b.blob(0.085, '#5fd0ff', 0, 1.1, 1.3, [1, 1.5, 1], { glow: 1.5, vary: 0 });
      b.blob(0.045, '#eafcff', 0, 1.08, 1.3, [1, 1.5, 1], { glow: 1.6, vary: 0 });
      // a mast with a paper bird that always knows the wind
      b.mt = 2;
      b.tube(
        [
          [0, 0.8, -0.84],
          [0.02, 1.9, -0.9],
          [0, 2.9, -0.96]
        ],
        0.032,
        0.018,
        '#c8b08a',
        { per: 4 }
      );
      b.mt = 7;
      for (const e of [-1, 1])
        cloth(
          b,
          (u, v) => [e * u * 0.42 * (1 - v * 0.3), 2.94 + u * 0.14, -0.78 - v * 0.36 - u * 0.08],
          3,
          2,
          '#f7fbfb',
          { th: 0.008, sway: 0.03 }
        );
      cloth(b, (u, v) => [(u - 0.5) * 0.07 * (1 - v), 2.93 + v * 0.02, -0.96 + v * 0.42], 2, 3, '#58b8ea', {
        th: 0.012
      });
      b.mt = 5;
      rope(b, [0, 2.8, -0.95], [0, 1.0, 0.96], 0.1, 0.009);
      for (let i = 1; i < 8; i++) {
        const u = i / 8,
          y = 2.8 + (1.0 - 2.8) * u - 0.1 * 4 * u * (1 - u),
          z = -0.95 + 1.91 * u;
        cloth(
          b,
          (p, v) => [0 + (p - 0.5) * 0.2 * (1 - v), y - v * 0.2, z],
          2,
          2,
          ['#58b8ea', '#f4f8f6', '#ffd98a'][i % 3],
          { th: 0.006, sway: 0.05 }
        );
      }
    }
  }
};
// ---- bought parts, each one where you can see it
const tin = (b, x, y, z, r, h, c) => {
  b.mt = 4;
  b.cyl(r, r, h, '#bdb6a8', x, y + h / 2, z, [0, 0, 0], { seg: 24 });
  for (const k of [0.03, 0.97]) b.add(new Ring(r, r * 0.08, 5, 24), '#d6cfc0', [x, y + h * k, z], [Math.PI / 2, 0, 0]);
  b.mt = 7;
  b.cyl(r * 1.02, r * 1.02, h * 0.62, c, x, y + h / 2, z, [0, 0, 0], { seg: 24 });
};
export const PARTS = {
  mango(b) {
    on(b, [0.2, 0.5, -1.56], [-0.08, 0, 0], () => {
      b.mt = 1;
      b.cyl(0.17, 0.18, 0.44, '#ffab2e', 0, 0.22, 0, [0, 0, 0], { seg: 28, glow: 0.6 });
      b.mt = 7;
      b.cyl(0.186, 0.186, 0.18, '#f4e6c6', 0, 0.2, 0, [0, 0, 0], { seg: 28 });
      b.blob(0.075, '#f28a1e', 0, 0.2, -0.17, [1.1, 1, 0.5]);
      b.blob(0.026, '#5e8a3a', 0.04, 0.28, -0.18, [1.8, 0.8, 0.5]);
      b.mt = 4;
      b.cyl(0.17, 0.17, 0.06, '#7a5534', 0, 0.47, 0, [0, 0, 0], { seg: 28 });
      for (const y of [0.06, 0.37]) b.add(new Ring(0.186, 0.014, 5, 28), '#7a4a2c', [0, y, 0], [Math.PI / 2, 0, 0]);
    });
    hose(
      b,
      [
        [0.2, 1.0, -1.58],
        [0.2, 1.3, -1.5],
        [0.08, 1.34, -1.25],
        [0.02, 1.22, -1.1]
      ],
      0.03,
      '#ffb648',
      '#e2803c',
      9
    );
  },
  soup(b) {
    for (const e of [-1, 1])
      on(b, [e * 0.5, 0.62, -1.42], [-0.32, 0, e * -0.16], () => {
        tin(b, 0, 0, 0, 0.125, 0.32, '#c8402f');
        tin(b, 0, 0.32, 0, 0.125, 0.32, e > 0 ? '#3f7f8a' : '#d8a62e');
        tin(b, 0, 0.64, 0, 0.125, 0.32, '#c8402f');
        b.mt = 4;
        b.cyl(0.17, 0.115, 0.13, '#8f887d', 0, 1.02, 0, [0, 0, 0], { seg: 24 });
        b.mt = 1;
        b.cyl(0.13, 0.13, 0.02, '#ff7a2a', 0, 1.06, 0, [0, 0, 0], { seg: 20, glow: 0.9, vary: 0 });
      });
  },
  horn(b) {
    on(b, [-0.6, 0.96, 0.5], [0, 0, 0], () => {
      b.mt = 1;
      const P = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16,
          a = -1.2 + u * 3.4;
        P.push([-0.12 - Math.cos(a) * 0.1, Math.sin(a) * 0.26 + 0.12, 0.34 - u * 0.1 + Math.cos(a) * 0.22]);
      }
      for (let i = 0; i < 16; i++)
        b.beam(P[i], P[i + 1], 0.13 - i * 0.0072, i % 3 ? '#d9c49a' : '#a98d62', { seg: 16 });
      b.mt = 4;
      b.add(new Ring(0.132, 0.02, 6, 26), '#c9962c', P[0], [0.3, 0, 0]);
      b.beam([0.08, -0.14, 0.1], [-0.16, 0.12, 0.2], 0.022, IRON, { seg: 8 });
      b.mt = 1;
      b.blob(0.075, '#c8402f', 0.02, 0.06, -0.12, [1, 1, 1.2]);
    });
  },
  springs(b) {
    for (const e of [-1, 1])
      for (const z of [0.74, -0.66]) {
        b.mt = 4;
        for (let i = 0; i < 7; i++)
          b.add(
            new Ring(0.085, 0.017, 6, 20),
            i % 2 ? '#e2503c' : '#f3ead8',
            [e * 0.52, 0.26 + i * 0.042, z],
            [Math.PI / 2 + 0.12, 0, 0]
          );
        b.cyl(0.1, 0.1, 0.02, IRON, e * 0.52, 0.24, z, [0, 0, 0], { seg: 18 });
        b.cyl(0.1, 0.1, 0.02, IRON, e * 0.52, 0.55, z, [0, 0, 0], { seg: 18 });
      }
    b.mt = 5;
    b.box(0.9, 0.1, 0.36, '#d9cdb4', 0, 0.22, 0.1, [0, 0, 0], { bevel: 0.04 });
    for (let i = 0; i < 5; i++) b.box(0.05, 0.104, 0.364, '#7fa6c0', -0.36 + i * 0.18, 0.22, 0.1);
  }
};
// tractor tread for the back wheels
export const TREAD = (b, R, s) =>
  on(b, [0, 0, 0], [0, Math.PI / 2, 0], () => {
    b.mt = 8;
    b.add(new Ring(R - 0.1, 0.115, 10, 40), '#302d31', [0, 0, 0], [0, 0, 0], [1, 1, 1.25]);
    for (let i = 0; i < 14; i++)
      for (const f of [-1, 1]) {
        const a = ((i + (f > 0 ? 0.5 : 0)) / 14) * TAU;
        on(b, [Math.cos(a) * (R + 0.008), Math.sin(a) * (R + 0.008), f * 0.075], [0, 0, a], () =>
          b.box(0.06, 0.07, 0.15, '#3c383d', 0, 0, 0, [f * 0.5, 0, 0], { bevel: 0.012 })
        );
      }
    b.mt = 7;
    b.cyl(R - 0.17, R - 0.17, 0.17, '#d8a62e', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30, vary: 0.06 });
    b.mt = 4;
    for (const f of [-1, 1]) {
      b.cyl(0.07, 0.07, 0.03, '#8f887d', 0, 0, f * 0.1, [Math.PI / 2, 0, 0], { seg: 18 });
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        b.cyl(0.018, 0.018, 0.03, '#e6dccb', Math.cos(a) * 0.11, Math.sin(a) * 0.11, f * 0.095, [Math.PI / 2, 0, 0], {
          seg: 6
        });
      }
    }
  });
// the beach umbrella: shut until all four wheels are off the ground
export const BROLLY = {
  pole(b) {
    b.mt = 2;
    b.tube(
      [
        [0, 0.8, -0.94],
        [0, 1.9, -0.98],
        [0, 2.75, -1.0]
      ],
      0.032,
      0.028,
      '#c8b08a',
      { per: 3 }
    );
    b.mt = 4;
    b.cyl(0.055, 0.055, 0.14, IRON, 0, 0.9, -0.94, [0, 0, 0], { seg: 12 });
    b.mt = 7;
    b.blob(0.05, '#d8402f', 0, 2.82, -1.0, [1, 1.3, 1]);
  },
  top(b) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      b.mt = 5;
      cloth(
        b,
        (u, v) => {
          const a = ((i + u) / n) * TAU,
            r = v * 1.25,
            sag = 1 - Math.sin(u * Math.PI) * 0.07 * v;
          return [Math.cos(a) * r * sag, -0.42 * v * v, Math.sin(a) * r * sag];
        },
        5,
        6,
        ['#d8402f', '#f7eedb', '#f0b83a', '#f7eedb'][i % 4],
        { th: 0.012, sway: 0.01 }
      );
      b.mt = 4;
      const a = (i / n) * TAU;
      b.beam([0, -0.02, 0], [Math.cos(a) * 1.25, -0.44, Math.sin(a) * 1.25], 0.009, STEEL, { seg: 5 });
    }
  }
};
