// The wooden kid, and three of the four animals who live in the First Camp. Each one comes in pieces, hung from its own joints in firstquest.js
import * as THREE from 'three';
import { Ring, MT } from './look.js';
import { TAU, made, cloth, fuzz, paint } from './kit.js';
import { word } from './letters.js';

const P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  C = (b, f) => made(b, MT.CLOTH, f);
const hoop = (b, r, t, col, p, rot = [Math.PI / 2, 0, 0], o = {}) =>
  b.add(new Ring(r, t, o.n || 6, o.m || 24), col, p, rot, [1, 1, 1], 0, o.glow || 0, 0.02);
// ---- the wooden kid: five pieces, each hung from its own joint
export const PUPPET = {
  body(b) {
    W(b, () => {
      b.cyl(0.15, 0.21, 0.5, '#c8542f', 0, 0.02, 0, [0, 0, 0], { seg: 20 });
      b.cyl(0.11, 0.12, 0.05, '#e9d9b0', 0, 0.29, 0, [0, 0, 0], { seg: 18 });
    });
    P(b, () => {
      for (let i = 0; i < 3; i++)
        b.blob(0.022, '#f0b83a', 0, 0.16 - i * 0.12, 0.17 + i * 0.016, [1, 1, 0.5], { rough: 0 });
      hoop(b, 0.2, 0.02, '#f0b83a', [0, -0.2, 0]);
    });
  },
  head(b) {
    W(b, () => {
      b.blob(0.24, '#d8a878', 0, 0.24, 0, [1, 1.02, 0.95], { rough: 0, vary: 0.02 });
      b.cyl(0.06, 0.06, 0.1, '#b98a58', 0, 0.01, 0, [0, 0, 0], { seg: 12 });
    });
    C(b, () => {
      b.blob(0.265, '#3f8f88', 0, 0.3, -0.045, [1.02, 0.95, 0.95], { rough: 0 });
      b.add(new THREE.ConeGeometry(0.13, 0.34, 16), '#3f8f88', [0, 0.58, -0.1], [-0.35, 0, 0.1]);
      b.blob(0.05, '#f0b83a', -0.02, 0.76, -0.17, [1, 1, 1], { rough: 0.1 });
    });
    W(b, () => b.blob(0.2, '#e2b98c', 0, 0.22, 0.07, [1.02, 0.95, 0.9], { rough: 0, vary: 0 }));
    P(b, () => {
      for (const s of [-1, 1]) {
        b.blob(0.034, '#22181a', s * 0.085, 0.25, 0.235, [0.85, 1.35, 0.5], { rough: 0 });
        b.blob(0.01, '#fff6e6', s * 0.085 + 0.01, 0.268, 0.252, [1, 1, 0.6], { rough: 0 });
        b.blob(0.03, '#e0705a', s * 0.14, 0.17, 0.215, [1.2, 0.8, 0.3], { rough: 0 });
      }
      paint(
        b,
        [
          [-0.05, 0.155],
          [0, 0.135],
          [0.05, 0.155]
        ],
        0.009,
        '#22181a',
        0.25
      );
      b.blob(0.028, '#c8542f', 0, 0.205, 0.262, [1, 1, 1], { rough: 0 });
    });
  },
  arm(b) {
    W(b, () => {
      b.cyl(0.045, 0.038, 0.19, '#c8542f', 0, -0.1, 0, [0, 0, 0], { seg: 12 });
      b.cyl(0.036, 0.034, 0.17, '#c8542f', 0, -0.3, 0, [0, 0, 0], { seg: 12 });
      b.blob(0.042, '#d8a878', 0, -0.2, 0, [1, 1, 1], { rough: 0 });
      b.blob(0.055, '#d8a878', 0, -0.42, 0, [0.9, 1.1, 0.8], { rough: 0 });
    });
  },
  leg(b) {
    W(b, () => {
      b.cyl(0.055, 0.05, 0.2, '#35506b', 0, -0.11, 0, [0, 0, 0], { seg: 12 });
      b.cyl(0.046, 0.05, 0.2, '#35506b', 0, -0.33, 0, [0, 0, 0], { seg: 12 });
      b.blob(0.05, '#d8a878', 0, -0.22, 0, [1, 1, 1], { rough: 0 });
    });
    P(b, () => b.blob(0.09, '#2f2622', 0, -0.47, 0.045, [0.85, 0.6, 1.5], { rough: 0 }));
  }
};
// where it waits: a stool, and a board with three hooks for the numbers
export const numberBoard = b => {
  W(b, () => {
    b.cyl(0.3, 0.3, 0.07, '#a9774a', 0, 0.52, 0, [0, 0, 0], { seg: 22 });
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + 0.4;
      b.beam(
        [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32],
        [Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17],
        0.03,
        '#7a5038',
        { seg: 8 }
      );
    }
    for (const s of [-1, 1]) b.cyl(0.05, 0.06, 1.7, '#7a5038', 1.05 + s * 0.55, 0.83, -0.05, [0, 0, 0], { seg: 9 });
    b.box(1.25, 0.72, 0.05, '#5b3a2a', 1.05, 1.25, 0, [0, 0, 0], { bevel: 0.015 });
  });
  P(b, () => word(b, 'WAKE', 0.62, 1.4, 0.16, 0.017, '#f4ead2', 0.04, 1.3));
  M(b, () => {
    for (let i = 0; i < 3; i++)
      b.beam([0.7 + i * 0.35, 1.3, 0.03], [0.7 + i * 0.35, 1.3, 0.1], 0.012, '#d8cdb8', { seg: 6 });
  });
  // three dials, waiting for three numbers
  for (let i = 0; i < 3; i++) {
    const x = 0.7 + i * 0.35;
    M(b, () => {
      b.cyl(0.14, 0.15, 0.04, '#8a8f8c', x, 1.14, 0.045, [Math.PI / 2, 0, 0], { seg: 24 });
      hoop(b, 0.135, 0.012, '#c8923c', [x, 1.14, 0.07], [0, 0, 0]);
    });
    P(b, () => {
      b.cyl(0.118, 0.118, 0.012, '#f4ead2', x, 1.14, 0.068, [Math.PI / 2, 0, 0], { seg: 24 });
      for (let k = 0; k < 10; k++) {
        const a = (k * TAU) / 10;
        b.box(0.008, 0.024, 0.006, '#3a2a22', x + Math.sin(a) * 0.095, 1.14 + Math.cos(a) * 0.095, 0.077, [0, 0, -a]);
      }
      b.box(0.014, 0.085, 0.008, '#c8321f', x + 0.02, 1.16, 0.08, [0, 0, -0.5 - i], { bevel: 0.003 });
    });
  }
  b.post(0.32, 0.6);
  b.post(0.1, 1.7, 0.5, -0.05);
  b.post(0.1, 1.7, 1.6, -0.05);
};
export const tag = (b, n) => {
  W(b, () => b.cyl(0.13, 0.13, 0.025, '#e2c48e', 0, -0.14, 0, [Math.PI / 2, 0, 0], { seg: 22 }));
  M(b, () => hoop(b, 0.02, 0.006, '#b0a798', [0, -0.015, 0], [0, 0, 0], { m: 12 }));
  P(b, () => word(b, n, -0.05, -0.215, 0.15, 0.019, '#a3301f', 0.02, 1));
};

// ---- who lives here. Every animal comes in pieces: body, head, arm, tail. z looks forward.
export const FOLK = {
  ember: {
    n: 'Ember',
    fur: ['#d9642e', '#c8562a', '#e27a40'],
    pale: '#f6e6cc',
    dark: '#33211c',
    wear: '#3f6f5a',
    ear: 1,
    snout: 1,
    tail: 1,
    s: 1
  },
  pocket: {
    n: 'Pocket',
    fur: ['#8a8790', '#777580', '#9c99a2'],
    pale: '#ece6da',
    dark: '#2f2c36',
    wear: '#c8503a',
    ear: 2,
    snout: 0.7,
    tail: 2,
    mask: 1,
    s: 1.05
  },
  ploop: {
    n: 'Captain Ploop',
    fur: ['#6fa84e', '#5f9644', '#82ba5c'],
    pale: '#e9e6b0',
    dark: '#26301c',
    wear: '#2f5f86',
    frog: 1,
    s: 0.95
  },
  relish: {
    n: 'Relish',
    fur: ['#7a4e32', '#6b432b', '#8a5a3a'],
    pale: '#d8b088',
    dark: '#2a1a14',
    wear: '#f2ead6',
    ear: 3,
    snout: 0.75,
    tail: 3,
    s: 1.22
  }
};
const fur = (b, o, x, y, z, r, s, c, n = 60) => {
  C(b, () => b.blob(r, c || o.fur[0], x, y, z, s, { rough: o.frog ? 0.01 : 0.04, vary: 0.05 }));
  if (!o.frog && !b.far)
    fuzz(b, x, y, z, r * s[0] * 0.98, r * s[1] * 0.98, r * s[2] * 0.98, n, r * 0.34, [c || o.fur[0]], { sway: 0 });
};
export const ANIMAL = {
  body(b, o) {
    fur(b, o, 0, 0.42, 0, 0.3, [1, 1.2, 0.9], null, 130);
    fur(b, o, 0, 0.4, 0.09, 0.25, [0.85, 1.15, 0.85], o.pale, 50);
    for (const s of [-1, 1]) {
      fur(b, o, s * 0.17, 0.13, 0.05, 0.13, [0.95, 1, 1.15], null, 24);
      C(b, () =>
        b.blob(0.1, o.frog ? o.fur[1] : o.dark, s * 0.18, 0.05, 0.16, [0.95, 0.55, o.frog ? 1.9 : 1.45], {
          rough: 0.02
        })
      );
      if (o.frog)
        for (const k of [-1, 0, 1])
          C(b, () => b.blob(0.032, o.fur[2], s * 0.18 + k * 0.07, 0.035, 0.34, [1, 0.6, 1.2], { rough: 0 }));
    }
    // what they wear
    if (o === FOLK.ember) {
      cloth(
        b,
        (u, v) => {
          const a = u * TAU;
          return [
            Math.sin(a) * (0.24 + 0.05 * v),
            0.77 - 0.13 * v + 0.02 * Math.sin(a * 3),
            Math.cos(a) * (0.22 + 0.06 * v) + 0.02
          ];
        },
        22,
        4,
        (u, v) => (Math.floor(u * 11) % 2 ? o.wear : '#e0b04a'),
        { th: 0.03 }
      );
      C(b, () => b.box(0.11, 0.3, 0.035, o.wear, 0.13, 0.55, 0.3, [-0.1, 0, 0.14], { bevel: 0.012 }));
    } else if (o === FOLK.pocket) {
      C(b, () => {
        b.box(0.44, 0.42, 0.05, o.wear, 0, 0.42, 0.285, [-0.1, 0, 0], { bevel: 0.02, vary: 0.04 });
        b.box(0.24, 0.15, 0.03, '#e0b04a', 0, 0.35, 0.325, [-0.1, 0, 0], { bevel: 0.015 });
        for (const s of [-1, 1]) b.beam([s * 0.16, 0.6, 0.27], [s * 0.15, 0.78, 0.05], 0.022, o.wear, { seg: 7 });
      });
      M(b, () => b.beam([0.05, 0.36, 0.345], [0.07, 0.5, 0.33], 0.012, '#cfc7b6', { seg: 6 }));
    } else if (o === FOLK.ploop) {
      C(b, () => b.cyl(0.27, 0.34, 0.3, o.wear, 0, 0.55, 0, [0, 0, 0], { seg: 26 }));
      for (let i = 0; i < 6; i++)
        M(b, () =>
          b.blob(
            0.024,
            '#e0a53a',
            (i % 2 ? 1 : -1) * 0.09,
            0.66 - Math.floor(i / 2) * 0.1,
            0.3 + Math.floor(i / 2) * 0.014,
            [1, 1, 0.5],
            { rough: 0 }
          )
        );
    } else {
      // an apron that goes round the belly, tied behind
      cloth(
        b,
        (u, v) => {
          const a = (u - 0.5) * (1.5 + 0.9 * v);
          return [
            Math.sin(a) * (0.27 + 0.07 * v),
            0.72 - 0.54 * v,
            Math.cos(a) * (0.25 + 0.1 * Math.sin(Math.min(1, v * 1.3) * 2.4)) + 0.02 + 0.008 * Math.sin(u * 19) * v
          ];
        },
        18,
        9,
        (u, v) => (v > 0.86 ? '#c8402f' : o.wear),
        { th: 0.014 }
      );
      for (const s of [-1, 1])
        C(b, () => b.beam([s * 0.15, 0.71, 0.2], [s * 0.12, 0.79, 0.0], 0.018, '#c8402f', { seg: 6 }));
      P(b, () => {
        b.blob(0.05, '#e0a52a', 0.1, 0.44, 0.36, [1, 0.6, 0.3], { rough: 0 });
        b.blob(0.04, '#c8402f', -0.09, 0.3, 0.355, [0.7, 1, 0.3], { rough: 0 });
      });
    }
  },
  head(b, o) {
    if (o.frog) {
      fur(b, o, 0, 0.17, 0, 0.27, [1.25, 0.8, 1]);
      C(b, () => b.blob(0.25, o.pale, 0, 0.1, 0.045, [1.2, 0.6, 0.95], { rough: 0 }));
      for (const s of [-1, 1]) {
        fur(b, o, s * 0.17, 0.37, 0.04, 0.105, [1, 1, 1]);
        P(b, () => b.blob(0.085, '#f0c04a', s * 0.18, 0.385, 0.075, [1, 1, 0.9], { rough: 0 }));
        P(b, () => b.blob(0.05, '#17140f', s * 0.185, 0.385, 0.135, [1.35, 0.75, 0.6], { rough: 0 }));
        P(b, () => b.blob(0.012, '#fff8e8', s * 0.17, 0.41, 0.165, [1, 1, 0.6], { rough: 0 }));
      }
      P(b, () =>
        paint(
          b,
          [
            [-0.24, 0.16],
            [-0.12, 0.115],
            [0, 0.105],
            [0.12, 0.115],
            [0.24, 0.16]
          ],
          0.011,
          o.dark,
          0.268
        )
      );
      // a captain needs a hat
      C(b, () => {
        b.cyl(0.19, 0.16, 0.12, '#f2ead6', 0, 0.44, -0.07, [-0.12, 0, 0], { seg: 26 });
        b.cyl(0.165, 0.165, 0.05, '#2f5f86', 0, 0.385, -0.06, [-0.12, 0, 0], { seg: 26 });
      });
      P(b, () => b.cyl(0.15, 0.15, 0.018, '#1f1a1a', 0, 0.37, 0.04, [0.2, 0, 0], { seg: 24 }));
      M(b, () => b.blob(0.03, '#e0a53a', 0, 0.42, 0.1, [1, 1.1, 0.5], { rough: 0 }));
      return;
    }
    fur(b, o, 0, 0.2, 0, 0.24, [1.12, 0.95, 0.95], null, 120);
    for (const s of [-1, 1]) fur(b, o, s * 0.13, 0.13, 0.1, 0.12, [1.1, 0.9, 0.9], o.pale, 22);
    fur(b, o, 0, 0.13, 0.2, 0.1, [0.95, 0.75, 1.5 * o.snout], o.pale, 18);
    P(b, () => b.blob(0.038, '#1c1414', 0, 0.16, 0.2 + 0.155 * o.snout, [1.2, 0.85, 0.8], { rough: 0 }));
    if (o.mask)
      for (const s of [-1, 1])
        C(b, () => b.blob(0.085, o.dark, s * 0.105, 0.225, 0.165, [1.35, 0.8, 0.5], { rough: 0.02 }));
    for (const s of [-1, 1]) {
      P(b, () => {
        b.blob(0.034, '#17110f', s * 0.1, 0.235, 0.212, [0.95, 1.2, 0.5], { rough: 0 });
        b.blob(0.011, '#fff8e8', s * 0.1 - 0.008, 0.252, 0.228, [1, 1, 0.6], { rough: 0 });
      });
      if (o.ear === 3) {
        fur(b, o, s * 0.19, 0.4, -0.02, 0.085, [1, 1, 0.6], null, 16);
        C(b, () => b.blob(0.05, o.pale, s * 0.19, 0.4, 0.025, [1, 1, 0.4], { rough: 0 }));
      } else {
        const h = o.ear === 1 ? 0.3 : 0.18;
        C(b, () => {
          b.add(
            new THREE.ConeGeometry(0.1, h, 12),
            o.fur[1],
            [s * 0.16, 0.36 + h * 0.36, -0.02],
            [-0.06, 0, -s * 0.22],
            [1, 1, 0.55]
          );
          b.add(
            new THREE.ConeGeometry(0.065, h * 0.72, 10),
            o.ear === 1 ? o.dark : o.pale,
            [s * 0.158, 0.35 + h * 0.32, 0.018],
            [-0.06, 0, -s * 0.22],
            [1, 1, 0.45]
          );
        });
      }
    }
    P(b, () =>
      paint(
        b,
        [
          [-0.045, 0.085],
          [0, 0.07],
          [0.045, 0.085]
        ],
        0.007,
        o.dark,
        0.2 + 0.1 * o.snout
      )
    );
    M(b, () => {
      for (const s of [-1, 1])
        for (const k of [-1, 0, 1])
          b.beam([s * 0.07, 0.125 + k * 0.014, 0.27], [s * 0.25, 0.12 + k * 0.045, 0.25], 0.0035, '#efe4cf', {
            seg: 4
          });
    });
    if (o === FOLK.relish) {
      C(b, () => {
        b.cyl(0.17, 0.15, 0.1, '#f6f0e2', 0, 0.44, -0.01, [-0.08, 0, 0], { seg: 22 });
        for (let i = 0; i < 7; i++)
          b.blob(
            0.085,
            '#fbf6ea',
            Math.cos((i * TAU) / 7) * 0.11,
            0.54,
            Math.sin((i * TAU) / 7) * 0.11 - 0.02,
            [1, 0.9, 1],
            { rough: 0.03 }
          );
        b.blob(0.13, '#fbf6ea', 0, 0.57, -0.02, [1, 0.7, 1], { rough: 0.03 });
      });
    }
  },
  arm(b, o) {
    fur(b, o, 0, -0.13, 0.02, 0.085, [0.85, 1.9, 0.85], null, 26);
    C(b, () => b.blob(0.07, o.frog ? o.fur[2] : o.dark, 0, -0.29, 0.04, [0.95, 0.9, 1.1], { rough: 0.02 }));
  },
  tail(b, o) {
    if (o.frog) return;
    if (o.tail === 3) return fur(b, o, 0, 0, -0.05, 0.1, [1, 1, 1], null, 16);
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        r = 0.075 + 0.085 * Math.sin(Math.min(1, t * 1.15) * 2.6),
        c = o.tail === 2 ? (i % 2 ? o.dark : o.fur[2]) : i > 6 ? o.pale : o.fur[i % 3];
      fur(b, o, 0, t * t * 0.42, -0.06 - 0.5 * Math.sin(t * 1.5), r, [1, 1, 1.1], c, 18);
    }
  }
};
