// The things you do something with in the First Camp: the globe, the sign machine, the pictures on the trail, the sewn map, the post that says no, the wooden kid and the board that wakes him.
// Somebody made each of them by hand and somebody else mended it. Where they stand and how they turn is in firstquest.js
import * as THREE from 'three';
import { MT } from './look.js';
import {
  TAU,
  on,
  raw,
  plate,
  cloth,
  board,
  made,
  moss,
  pick,
  rr,
  rope,
  stormLamp,
  tuftOf,
  flower5,
  wrap
} from './kit.js';
import { carve, band } from './letters.js';
import { ashes, charred, few, field, hit, hull as sheet, limb, pad, stone, tyre4, bind, star } from './firstbits.js';
import { sculpt, ell, cap, chain, both, hue, blend, sm, fleck } from './sculpt.js';
import { LANES1, POND } from './firstmap.js';

const BARK = ['#7a5038', '#6a4430', '#8a5c40'],
  PLANK = ['#a9774a', '#9a6a40', '#b88555'],
  P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  N = (b, f) => made(b, MT.PLAIN, f),
  GL = (b, f) => made(b, MT.GLASS, f),
  V = (...a) => new THREE.Vector3(...a),
  hull = (b, f, nu, nv, col, o) => sheet(b, f, nu, nv, col, { whole: 1, ...o }),
  lite = b => b.far || b.constructor.lite,
  FRONT = [Math.PI / 2, 0, 0];
// turned on a lathe: rows of [radius, height], lowest first. wob(a, j): how much it is out of true
const turned = (b, R, col, n, o = {}) =>
  hull(
    b,
    (u, v) => {
      const [r, y] = R[Math.round(v * (R.length - 1))],
        k = o.wob ? o.wob(u * TAU, v) : 1;
      return [Math.cos(u * TAU) * r * k, y, Math.sin(u * TAU) * r * k];
    },
    n,
    R.length - 1,
    col,
    { vary: o.vary ?? 0.05, glow: o.glow, sway: o.sway }
  );
// a ring of wire or pipe, lying flat unless it is turned
const loop = (b, r, t, col, p, rot = FRONT, o = {}) =>
  b.add(
    new THREE.TorusGeometry(r, t, lite(b) ? 4 : 6, o.m || few(b, 22, 13, 9), o.arc || TAU),
    col,
    p,
    rot,
    o.s || [1, 1, 1],
    0,
    o.glow || 0,
    0.03
  );
const nail = (b, x, y, z, r = 0.014, col = '#4a3f38') =>
  lite(b) || M(b, () => b.add(new THREE.ConeGeometry(r, r * 0.7, 6), col, [x, y, z + r * 0.3], FRONT));
const bead = (b, p, r, col, glow = 0, s = [1, 1, 1]) =>
  b.add(new THREE.IcosahedronGeometry(r, lite(b) ? 0 : 1), col, p, [0, 0, 0], s, 0, glow, 0);
const oval = (x, y, rx, ry, n = 16, a0 = 0) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + (i * TAU) / n) * rx, y + Math.sin(a0 + (i * TAU) / n) * ry]);
// a splash of paint that ran
const splash = (b, x, y, r, col, z, run = 0) =>
  P(b, () =>
    plate(
      b,
      Array.from({ length: few(b, 17, 10, 8) }, (_, i, n = few(b, 17, 10, 8)) => {
        const a = (i * TAU) / n,
          k = 1 + 0.28 * Math.sin(a * 3 + x * 31) + 0.2 * Math.sin(a * 5 + y * 17);
        return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * (Math.sin(a) < -0.85 ? 1 + run : 1)];
      }),
      z,
      z + 0.004,
      col
    )
  );
// small lamps on a wire along a line, a given way apart
const lamps = (b, L, gap, r, col, z = 0.03) => {
  const c = new THREE.CatmullRomCurve3(
      L.map(p => V(p[0], p[1], z)),
      false,
      'catmullrom',
      0.3
    ),
    n = Math.max(2, Math.round(c.getLength() / gap)),
    pts = Array.from({ length: n + 1 }, (_, i) => c.getPointAt(i / n).toArray());
  N(b, () => b.tube(lite(b) ? pts.filter((_, i) => i % 2 === 0 || i === n) : pts, 0.006, 0.006, '#2a1f1b', { per: 1 }));
  GL(b, () => pts.forEach(p => bead(b, [p[0], p[1], p[2] + r * 0.5], r, col, 1.5, [1, 1.15, 0.9])));
};

// ---- the six memories
// it holds the camp as it was one winter evening
export const globe = b => {
  W(b, () => {
    turned(
      b,
      [
        [0.27, 0],
        [0.308, 0.012],
        [0.312, 0.04],
        [0.285, 0.058],
        [0.283, 0.072],
        [0.262, 0.1],
        [0.238, 0.118],
        [0.244, 0.136],
        [0.226, 0.155],
        [0.2, 0.162]
      ],
      (u, v) => (v < 0.34 ? '#6a4430' : v < 0.45 ? '#e0b04a' : v < 0.78 ? '#2f7f86' : '#8a5c40'),
      few(b, 34, 18, 10)
    );
    for (let i = 0; i < 3; i++)
      b.blob(0.045, '#5a3826', Math.cos(i * 2.1 + 0.5) * 0.24, 0.005, Math.sin(i * 2.1 + 0.5) * 0.24, [1, 0.6, 1]);
  });
  // little stars round the blue part, each put on by hand
  for (let i = 0; i < few(b, 9, 6, 0); i++) {
    const a = i * (TAU / few(b, 9, 6, 1)) + 0.35;
    if (Math.abs(a - Math.PI / 2) < 0.5) continue;
    on(b, [Math.cos(a) * 0.27, 0.088, Math.sin(a) * 0.27], [0, Math.PI / 2 - a, 0], () =>
      on(b, [0, 0, 0], [-0.62, 0, 0], () => star(b, 0.021, '#f4e2a8', 0.003))
    );
  }
  M(b, () => {
    loop(b, 0.215, 0.016, '#c8923c', [0, 0.168, 0], FRONT, { m: few(b, 30, 18, 12) });
    // the key that winds it, on its right side
    b.beam([0.23, 0.085, 0.02], [0.37, 0.085, 0.032], 0.011, '#c8923c', { seg: 7 });
    for (const s of [-1, 1])
      loop(b, 0.032, 0.01, '#dba84c', [0.385, 0.085 + s * 0.034, 0.033], [0, 0, 0], { m: few(b, 14, 9, 6) });
  });
  on(b, [0, 0.083, 0.279], [-0.6, 0, 0], () => {
    M(b, () =>
      plate(
        b,
        [
          [-0.12, -0.022],
          [-0.108, -0.034],
          [0.108, -0.034],
          [0.12, -0.022],
          [0.12, 0.022],
          [0.108, 0.034],
          [-0.108, 0.034],
          [-0.12, 0.022]
        ],
        0,
        0.01,
        '#dba84c'
      )
    );
    carve(b, 'SHAKE', -0.095, -0.021, 0.042, 0.19, 0.0045, '#4a2c1c', 0.0105, { flat: 1, thick: 0.002, gap: 0.012 });
  });
  // drifts of snow, higher behind
  const H = (x, z) =>
    0.19 + 0.035 * (1 - (x * x + z * z) / 0.045) - z * 0.1 + 0.008 * Math.sin(x * 40) * Math.cos(z * 33);
  N(b, () =>
    hull(
      b,
      (u, v) => {
        const r = 0.207 * (1 - v),
          x = Math.cos(u * TAU) * r,
          z = Math.sin(u * TAU) * r;
        return [x, v < 0.01 ? 0.17 : H(x, z), z];
      },
      few(b, 26, 15, 9),
      few(b, 7, 4, 2),
      (u, v) => (v < 0.15 ? '#5d7c96' : v < 0.4 ? '#7893a9' : '#8aa3b7'),
      { vary: 0.03 }
    )
  );
  // three firs bent under the snow
  for (const [x, z, s, l] of [
    [-0.1, -0.075, 1.15, 0.05],
    [0.115, -0.06, 0.85, -0.08],
    [0.02, -0.135, 0.95, 0]
  ])
    on(b, [x, H(x, z) - 0.008, z], [0, x * 20, l], () => {
      W(b, () => b.cyl(0.008 * s, 0.012 * s, 0.05 * s, '#6a4430', 0, 0.02 * s, 0, [0, 0, 0], { seg: 6 }));
      const n = few(b, 18, 10, 6);
      for (let i = 0; i < 4; i++)
        made(b, MT.LEAF, () =>
          hull(
            b,
            (u, v) => {
              const k = Math.round(u * n) % 2 ? 1 : 0.72,
                r = [0.068 - i * 0.014, 0.036 - i * 0.008, 0.002][Math.round(v * 2)] * s * (v < 0.4 ? k : 1);
              return [
                Math.cos(u * TAU) * r,
                (0.032 + i * 0.042 + [k * -0.008, 0.026, 0.068][Math.round(v * 2)]) * s,
                Math.sin(u * TAU) * r
              ];
            },
            n,
            2,
            (u, v) => (v > 0.5 ? '#a3b9c9' : Math.floor(u * n) % 3 ? '#2c7a6c' : '#25685e'),
            { vary: 0.08 }
          )
        );
    });
  // a tent with the light on
  on(b, [-0.065, H(-0.065, 0.055) - 0.006, 0.045], 0.7, () => {
    C(b, () => {
      raw(
        b,
        [
          [-1, 1],
          [1, -1]
        ].flatMap(([s]) => {
          const a = [s * 0.055, 0, 0.055],
            c = [s * 0.055, 0, -0.055],
            d = [0, 0.085, -0.05],
            e = [0, 0.09, 0.06];
          return s > 0 ? [...a, ...c, ...d, ...a, ...d, ...e] : [...a, ...d, ...c, ...a, ...e, ...d];
        }),
        '#e0892f'
      );
      raw(b, [-0.055, 0, -0.053, 0, 0.085, -0.05, 0.055, 0, -0.053], '#c26f22');
    });
    N(b, () => raw(b, [-0.042, 0, 0.045, 0.042, 0, 0.045, 0, 0.07, 0.045], '#ffd27a', { glow: 1.3, vary: 0 }));
  });
  // and a very small somebody in a red coat with a lantern, out to look at the stars
  on(b, [0.05, H(0.05, 0.065) - 0.004, 0.065], 0.25, () => {
    C(b, () => {
      turned(
        b,
        [
          [0.03, 0.012],
          [0.036, 0.018],
          [0.031, 0.05],
          [0.022, 0.082],
          [0.014, 0.092]
        ],
        (u, v) => (v < 0.25 ? '#f2e4c8' : v > 0.78 ? '#f0b83a' : '#cf4a2c'),
        few(b, 14, 8, 6)
      );
      // a hood with its point fallen over, a soft rim round the dark
      b.tube(
        [
          [0, 0.1, -0.008],
          [0, 0.145, -0.012],
          [-0.006, 0.168, -0.03],
          [-0.012, 0.16, -0.052]
        ],
        0.033,
        0.004,
        '#cf4a2c'
      );
      loop(b, 0.022, 0.007, '#f2e4c8', [0, 0.113, 0.021], [-0.12, 0, 0], { m: few(b, 14, 9, 6) });
      b.beam([0.024, 0.078, 0.004], [0.048, 0.062, 0.03], 0.009, '#cf4a2c', { seg: 6 });
      b.beam([-0.024, 0.078, 0.004], [-0.036, 0.048, 0.012], 0.009, '#cf4a2c', { seg: 6 });
      for (const s of [-1, 1]) b.blob(0.013, '#3a2a24', s * 0.013, 0.008, 0.006, [1, 0.8, 1.5]);
    });
    N(b, () => {
      b.blob(0.021, '#1d1418', 0, 0.113, 0.014, [1, 1, 0.5]);
      for (const s of [-1, 1]) bead(b, [s * 0.008, 0.115, 0.026], 0.0035, '#ffe9a8', 2);
      bead(b, [0.05, 0.045, 0.034], 0.01, '#ffd27a', 2);
    });
  });
  // what still hangs in the air
  N(b, () => {
    for (let i = 0; i < few(b, 30, 14, 0); i++) {
      const a = i * 2.4,
        y = 0.27 + ((i * 7) % 30) * 0.0095,
        r = Math.sqrt(Math.max(0, 0.05 - (y - 0.38) ** 2)) * (0.25 + 0.7 * ((i * 0.618) % 1));
      b.add(
        new THREE.OctahedronGeometry(0.0045, 0),
        '#ffffff',
        [Math.cos(a) * r, y, Math.sin(a) * r],
        [0, 0, 0],
        [1, 1, 1],
        0,
        0.5,
        0
      );
    }
  });
};
// the glass of it: nearly nothing in the middle, bright at its edge, with a window in it
export const bubble = () => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 36, 22, 0, TAU, 0, Math.PI * 0.84),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader:
        'varying vec3 n,v,o;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalize(normalMatrix*normal);o=normal;gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec3 n,v,o;float box(vec2 p,vec2 c,vec2 r,float e){vec2 d=abs(p-c)-r;return 1.-smoothstep(-e,e,max(d.x,d.y));}void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(v)));float e=pow(f,2.6);vec2 q=N.xy;q.x+=q.y*q.y*.25;float w=box(q,vec2(-.42,.47),vec2(.15,.15),.02)*(1.-box(q,vec2(-.42,.47),vec2(.012,.3),.008))*(1.-box(q,vec2(-.42,.47),vec2(.3,.012),.008));float l=smoothstep(.1,.0,abs(length(N.xy-vec2(-.06,.06))-.83))*smoothstep(.2,.75,dot(normalize(N.xy+.001),vec2(.64,-.77)));float a=e*.55+w*.42+l*.35;gl_FragColor=vec4(vec3(.72,.93,1.)*e*.62+vec3(1.,.98,.9)*(w*.5+l*.4),a*.55);}'
    })
  );
  m.position.y = 0.38;
  m.renderOrder = 4;
  return m;
};
const INKS = ['#d8402f', '#f0b83a', '#2f8f88', '#7a5cc4', '#efe6d2'];
// it used to sell snacks. Now you pull the lever and it paints what you say
export const machine = b => {
  const R = '#b8382a',
    Z = 0.45;
  W(b, () => {
    for (const z of [-0.3, 0.3]) b.box(1.5, 0.12, 0.16, '#6a4430', 0, 0.06, z, [0, 0.02 * z, 0], { vary: 0.08 });
  });
  P(b, () => {
    // pressed sheet: a round edge all the way round, a darker foot, a pale waist
    const box = (y0, y1, g, c) =>
      hull(
        b,
        (u, v) => {
          const a = u * TAU + Math.PI / 4,
            q = t => Math.sign(t) * Math.min(1, Math.abs(t) ** 0.22 * 1.02);
          return [q(Math.cos(a)) * (0.65 + g), y0 + (y1 - y0) * v, q(Math.sin(a)) * (Z + g)];
        },
        few(b, 32, 24, 12),
        1,
        c,
        { vary: 0.03 }
      );
    box(0.12, 0.3, 0.02, '#5f241d');
    box(0.3, 0.72, 0, '#e6d2a4');
    box(0.72, 1.98, 0, R);
    box(1.98, 2.1, 0.03, '#e6d2a4');
    b.box(1.34, 0.03, 0.94, '#d9c496', 0, 2.1, 0);
  });
  // a red zigzag over the pale waist, sides too
  for (const [a, w, z] of [
    [0, 1.2, Z],
    [Math.PI / 2, 0.8, 0.65],
    [-Math.PI / 2, 0.8, 0.65]
  ])
    on(b, [0, 0, 0], a, () =>
      P(b, () =>
        band(
          b,
          Array.from({ length: 9 }, (_, i) => [(-0.5 + i / 8) * w, i % 2 ? 0.61 : 0.42]),
          0.035,
          z,
          z + 0.006,
          '#2f8f88',
          { flat: 1 }
        )
      )
    );
  M(b, () => {
    for (const y of [0.3, 0.72])
      for (const s of [-1, 1]) {
        b.box(1.31, 0.025, 0.02, '#a89e8e', 0, y, s * (Z + 0.004));
        b.box(0.02, 0.025, 0.9, '#a89e8e', s * 0.654, y, 0);
      }
  });
  // the sign over it: a cloud of wood with lamps along its edge
  const top = [
    [-0.58, 1.48],
    [0.58, 1.48],
    [0.64, 1.62],
    [0.6, 1.86],
    [0.42, 1.98],
    [0.2, 2.03],
    [0, 2.12],
    [-0.2, 2.03],
    [-0.42, 1.98],
    [-0.6, 1.86],
    [-0.64, 1.62]
  ];
  P(b, () => {
    plate(
      b,
      top.map(([x, y]) => [x * 1.06, 1.76 + (y - 1.76) * 1.12]),
      Z,
      Z + 0.03,
      '#2b5f74'
    );
    plate(b, top, Z + 0.03, Z + 0.045, '#f2e4bf');
  });
  carve(b, 'SIGNS', -0.49, 1.57, 0.33, 0.98, 0.032, '#b8281c', Z + 0.05, {
    back: [0.046, '#3a1a1c'],
    tilt: 1.2,
    flat: few(b, 0, 1, 1)
  });
  GL(b, () => {
    for (let i = 0; i < 11; i++) {
      const p = top[i],
        q = top[(i + 1) % 11];
      for (const t of few(b, [0, 0.5], [0], []))
        bead(
          b,
          [(p[0] + (q[0] - p[0]) * t) * 1.03, 1.76 + (p[1] + (q[1] - p[1]) * t - 1.76) * 1.06, Z + 0.045],
          0.021,
          i % 2 ? '#ffd88a' : '#ffb45a',
          1.3
        );
    }
  });
  // five tins behind a window, a pipe from each to the brush
  N(b, () => b.box(1.02, 0.42, 0.02, '#241a1c', 0, 1.2, Z + 0.002));
  W(b, () => {
    b.box(1.14, 0.06, 0.1, '#8a5c40', 0, 1.0, Z + 0.05);
    b.box(1.14, 0.05, 0.05, '#9a6a40', 0, 1.43, Z + 0.03);
    for (const s of [-1, 1]) b.box(0.05, 0.42, 0.05, '#94643c', s * 0.545, 1.21, Z + 0.03);
  });
  INKS.forEach((c, i) =>
    on(b, [-0.41 + i * 0.205, 1.03, Z + 0.075], [0, i * 1.3, 0.03 * Math.sin(i * 4)], () => {
      M(b, () => {
        turned(
          b,
          [
            [0.066, 0],
            [0.072, 0.008],
            [0.068, 0.02],
            [0.068, 0.17],
            [0.074, 0.182],
            [0.074, 0.196],
            [0.06, 0.196],
            [0.058, 0.172]
          ],
          (u, v) => (v > 0.28 && v < 0.5 ? c : '#b9b2a4'),
          few(b, 16, 10, 7)
        );
        if (!lite(b)) loop(b, 0.07, 0.004, '#8f887c', [0, 0.17, 0], [0.5, 0, 0], { arc: Math.PI, m: 10 });
      });
      P(b, () => {
        b.cyl(0.06, 0.06, 0.01, c, 0, 0.178, 0, [0, 0, 0], { seg: 12 });
        // it ran down the side
        for (const [a, l] of [
          [0.5, 0.1],
          [1.1, 0.06],
          [2.2, 0.13]
        ].slice(0, few(b, 3, 2, 0)))
          on(b, [Math.sin(a - i * 1.3) * 0.071, 0.19 - l / 2, Math.cos(a - i * 1.3) * 0.071], 0, () =>
            b.blob(0.016, c, 0, 0, 0, [0.7, l * 32, 0.6])
          );
      });
      if (i === 1 || i === 3)
        on(b, [0.01, 0.16, 0], [0.25, 0, 0.3], () => {
          W(b, () => b.beam([0, 0.02, 0], [0, 0.2, 0], 0.01, '#d9a860', { seg: 6, r2: 0.006 }));
          M(b, () => b.cyl(0.013, 0.013, 0.03, '#a89e8e', 0, 0.02, 0, [0, 0, 0], { seg: 7 }));
        });
    })
  );
  M(b, () => {
    INKS.forEach((c, i) => {
      const x = -0.41 + i * 0.205;
      b.tube(
        [
          [x, 0.98, Z + 0.03],
          [x, 0.93, Z + 0.06],
          [x * 0.5, 0.88, Z + 0.07],
          [x * 0.14, 0.82, Z + 0.06]
        ],
        0.013,
        0.013,
        c,
        { per: few(b, 3, 1, 1) }
      );
    });
    // the mouth: two rollers, and a tray polished by a lot of wood
    b.box(0.94, 0.05, 0.16, '#57524c', 0, 0.845, Z + 0.06);
    b.box(0.94, 0.17, 0.02, '#1f1a1a', 0, 0.74, Z + 0.004);
    for (const y of [0.795, 0.69])
      b.cyl(0.03, 0.03, 0.86, y > 0.75 ? '#3a3634' : '#8f887c', 0, y, Z + 0.07, [0, 0, Math.PI / 2], { seg: 12 });
    for (const q of [-1, 1])
      on(b, [q * 0.45 - 0.011, 0, Z], [0, -Math.PI / 2, 0], () =>
        plate(
          b,
          [
            [0, 0.6],
            [0.46, 0.4],
            [0.46, 0.5],
            [0.16, 0.86],
            [0, 0.88]
          ],
          -0.022,
          0,
          '#6d675f'
        )
      );
  });
  // the sign that is coming out just now
  on(b, [0.03, 0.66, Z + 0.28], [0.5 - Math.PI / 2, 0, 0.03], () => {
    W(b, () => {
      plate(
        b,
        [
          [-0.36, -0.2],
          [0.36, -0.21],
          [0.37, 0.0],
          [-0.35, 0.005]
        ],
        0,
        0.03,
        '#b88555'
      );
      plate(
        b,
        [
          [-0.35, 0.012],
          [0.37, 0.008],
          [0.35, 0.2],
          [-0.36, 0.21]
        ],
        0,
        0.03,
        '#a9774a'
      );
    });
    carve(b, 'HOL', -0.3, -0.13, 0.26, 0.5, 0.022, '#2f8f88', 0.032, { flat: 1, thick: 0.004 });
  });
  M(b, () => {
    b.box(0.86, 0.02, 0.5, '#8d867c', 0, 0.6, Z + 0.24, [0.5, 0, 0]);
    b.box(0.86, 0.05, 0.02, '#a89e8e', 0, 0.5, Z + 0.46, [0.5, 0, 0]);
    // where the lever goes in
    b.cyl(0.15, 0.16, 0.04, '#6d675f', 0.665, 1.35, 0.05, [0, 0, Math.PI / 2], { seg: 20 });
    b.cyl(0.085, 0.09, 0.07, '#3f3a38', 0.7, 1.35, 0.05, [0, 0, Math.PI / 2], { seg: 14 });
    for (let i = 0; i < few(b, 6, 4, 0); i++)
      b.cyl(
        0.016,
        0.018,
        0.02,
        '#cfc7b6',
        0.69,
        1.35 + Math.cos(i * (TAU / few(b, 6, 4))) * 0.12,
        0.05 + Math.sin(i * (TAU / few(b, 6, 4))) * 0.12,
        [0, 0, Math.PI / 2],
        { seg: 6 }
      );
    // slats in both sides to let the smell out
    for (const s of [-1, 1])
      for (let i = 0; i < few(b, 5, 3, 0); i++)
        b.box(0.03, 0.035, 0.42, '#8a2b20', s * 0.652, 0.95 + i * 0.07, -0.16, [0, 0, s * 0.6]);
  });
  // a coin plate that takes words, and how full the tins are
  on(b, [-0.655, 1.5, 0.12], [0, -Math.PI / 2, 0], () => {
    M(b, () => b.cyl(0.13, 0.14, 0.035, '#c8923c', 0, 0, 0.01, FRONT, { seg: 22 }));
    N(b, () => b.cyl(0.108, 0.108, 0.01, '#f4ead2', 0, 0, 0.032, FRONT, { seg: 20 }));
    P(b, () => {
      for (let k = 0; k < 7; k++) {
        const a = -2.1 + k * 0.7;
        b.box(0.01, 0.028, 0.004, k > 4 ? '#d8402f' : '#3a2a22', Math.sin(a) * 0.085, Math.cos(a) * 0.085, 0.039, [
          0,
          0,
          -a
        ]);
      }
      b.box(0.012, 0.09, 0.006, '#d8402f', 0.024, 0.02, 0.043, [0, 0, -0.9]);
    });
  });
  // the pipe, with a tin hat against the rain
  M(b, () => {
    b.tube(
      [
        [-0.4, 2.08, -0.2],
        [-0.4, 2.3, -0.2],
        [-0.42, 2.44, -0.19],
        [-0.5, 2.55, -0.16],
        [-0.52, 2.72, -0.15]
      ],
      0.055,
      0.055,
      '#6d675f'
    );
    for (const [x, y, z] of [
      [-0.4, 2.13, -0.2],
      [-0.4, 2.34, -0.2],
      [-0.52, 2.66, -0.15]
    ])
      b.cyl(0.066, 0.066, 0.03, '#96593a', x, y, z, [0, 0, 0], { seg: 12 });
    on(b, [-0.52, 2.82, -0.15], [0.1, 0, 0.12], () => {
      turned(
        b,
        [
          [0.13, -0.03],
          [0.125, -0.02],
          [0.06, 0.03],
          [0.004, 0.06]
        ],
        '#b5533a',
        few(b, 14, 9, 7)
      );
      for (let i = 0; i < 3; i++)
        b.beam(
          [Math.cos(i * 2.1) * 0.05, -0.12, Math.sin(i * 2.1) * 0.05],
          [Math.cos(i * 2.1) * 0.07, 0, Math.sin(i * 2.1) * 0.07],
          0.007,
          '#57524c',
          { seg: 4 }
        );
    });
  });
  // brushes in an old tin on its head
  on(b, [0.34, 2.11, -0.05], 0.4, () => {
    M(b, () =>
      turned(
        b,
        [
          [0.085, 0],
          [0.09, 0.01],
          [0.088, 0.19],
          [0.094, 0.2],
          [0.08, 0.2],
          [0.078, 0.15],
          [0.004, 0.14]
        ],
        (u, v) => (v > 0.15 && v < 0.5 ? '#2f8f88' : '#a89e8e'),
        few(b, 18, 11, 7)
      )
    );
    for (const [i, c] of ['#d8402f', '#f0b83a', '#efe6d2'].entries())
      on(b, [0.02 * (i - 1), 0.13, 0.02 * Math.sin(i * 3)], [0.2 * Math.sin(i * 3 + 1), 0, (1 - i) * 0.28], () => {
        W(b, () => b.beam([0, 0, 0], [0, 0.26, 0], 0.011, ['#3f8fa0', '#c8503a', '#d9a860'][i], { seg: 6 }));
        M(b, () => b.cyl(0.022, 0.016, 0.05, '#b9b2a4', 0, 0.27, 0, [0, 0, 0], { seg: 8 }));
        P(b, () =>
          turned(
            b,
            [
              [0.021, 0.29],
              [0.028, 0.33],
              [0.022, 0.37],
              [0.004, 0.4]
            ],
            (u, v) => (v > 0.4 ? c : '#5a4030'),
            few(b, 10, 7, 5)
          )
        );
      });
  });
  // signs that came out wrong, leaning on its side
  for (const [i, t] of ['UP', 'NO'].entries())
    on(b, [-0.86 - i * 0.13, 0.0, 0.24 - i * 0.36], [0, 0.35, 0.2 + i * 0.05], () => {
      W(b, () => {
        plate(
          b,
          [
            [-0.27, 0.5],
            [0.24, 0.52],
            [0.25, 0.68],
            [-0.26, 0.66]
          ],
          0,
          0.03,
          PLANK[i]
        );
        plate(
          b,
          [
            [-0.25, 0.33],
            [0.27, 0.335],
            [0.25, 0.51],
            [-0.26, 0.49]
          ],
          0,
          0.03,
          PLANK[i + 1]
        );
      });
      limb(
        b,
        [
          [0.01, -0.02, -0.03],
          [-0.01, 0.36, -0.025],
          [0.01, 0.74, -0.03]
        ],
        0.026,
        BARK[i],
        { cut: 2 }
      );
      if (i)
        on(b, [0, 0.5, 0], [0, 0, Math.PI], () =>
          carve(b, t, -0.17, -0.11, 0.22, 0.34, 0.02, '#d8402f', 0.032, { flat: 1, thick: 0.004 })
        );
      else carve(b, t, -0.17, 0.4, 0.22, 0.34, 0.02, '#f4ead2', 0.032, { flat: 1, thick: 0.004 });
      nail(b, 0, 0.6, 0.03);
      nail(b, 0.01, 0.41, 0.03);
    });
  // years of paint
  for (const [x, y, r, c, k] of [
    [-0.42, 0.9, 0.035, 1, 1],
    [0.46, 0.78, 0.045, 2, 2.2],
    [-0.5, 1.3, 0.022, 4, 0],
    [0.32, 0.36, 0.05, 0, 1.2],
    [-0.16, 0.34, 0.035, 3, 0.8],
    [-0.36, 0.5, 0.03, 2, 1.6],
    [0.56, 1.32, 0.02, 1, 2]
  ].slice(0, few(b, 7, 4, 0)))
    splash(b, x, y, r, INKS[c], Z + 0.008, k);
  on(b, [0, 0, 0], [-Math.PI / 2, 0, 0], () => {
    splash(b, 0.45, -0.82, 0.09, INKS[1], 0.012);
    splash(b, 0.62, -0.72, 0.05, INKS[2], 0.014);
  });
  // a tin that fell and was left
  on(b, [0.66, 0.07, 0.78], [0, 0.5, Math.PI / 2 - 0.05], () => {
    M(b, () =>
      turned(
        b,
        [
          [0.07, -0.09],
          [0.074, -0.08],
          [0.07, 0.07],
          [0.076, 0.085],
          [0.06, 0.085],
          [0.055, 0]
        ],
        (u, v) => (v > 0.15 && v < 0.5 ? INKS[1] : '#a89e8e'),
        few(b, 16, 9, 6)
      )
    );
  });
  moss(b, -0.5, 0.12, 0.44, 0.26, 0.12, 0.2);
  tuftOf(b, 0.8, 0, 0.3, 12, 0.34);
  tuftOf(b, -0.62, 0, -0.5, 9, 0.3);
};
export const lever = b => {
  M(b, () => {
    b.tube(
      [
        [0, 0, 0],
        [0.035, 0.08, 0],
        [0.035, 0.28, 0],
        [0.055, 0.5, 0]
      ],
      0.027,
      0.02,
      '#b0a798',
      { per: few(b, 3, 1, 1) }
    );
    b.cyl(0.045, 0.045, 0.07, '#57524c', 0.01, 0, 0, [0, 0, Math.PI / 2], { seg: 12 });
    b.cyl(0.03, 0.034, 0.05, '#c8923c', 0.053, 0.47, 0, [0, 0, -0.1], { seg: 10 });
  });
  // a spring that pulls it up again
  if (!lite(b))
    M(b, () =>
      b.tube(
        Array.from({ length: 29 }, (_, i) => [
          0.035 + Math.cos(i * 1.2) * 0.04,
          0.1 + i * 0.0058,
          Math.sin(i * 1.2) * 0.04
        ]),
        0.006,
        0.006,
        '#8f887c',
        { per: 1 }
      )
    );
  // the grip: a wooden ball with a stripe, its paint gone where hands have been
  P(b, () =>
    on(b, [0.063, 0.55, 0], [0, 0, -0.12], () =>
      turned(
        b,
        [
          [0.02, -0.078],
          [0.05, -0.065],
          [0.078, -0.03],
          [0.084, 0.006],
          [0.074, 0.042],
          [0.048, 0.07],
          [0.002, 0.082]
        ],
        (u, v) => (v > 0.33 && v < 0.67 ? '#d8402f' : '#f0b83a'),
        few(b, 18, 11, 7)
      )
    )
  );
};
export const plankSign = (b, text, col) => {
  const w = 0.34 + text.length * 0.235;
  limb(
    b,
    [
      [0.02, -0.05, -0.06],
      [-0.02, 0.55, -0.045],
      [0.015, 1.05, -0.06],
      [0, 1.56, -0.055]
    ],
    v => 0.064 - 0.014 * v,
    BARK[0],
    { cut: 2, rough: 0.1 }
  );
  const e = (k, s) => 0.018 * Math.sin(k * 5.1 + w * 7) * s;
  W(b, () => {
    // two boards out of a crate, split at their ends
    plate(
      b,
      [
        [-w / 2 - 0.04, 1.02],
        [w / 2 - 0.02, 1.01 + e(1, 1)],
        [w / 2 + 0.03, 1.1],
        [w / 2 - 0.03, 1.15],
        [w / 2 + 0.02, 1.225],
        [-w / 2 - 0.02, 1.235]
      ],
      -0.02,
      0.028,
      '#9a6a40',
      { bevel: 0.007, vary: 0.05 }
    );
    plate(
      b,
      [
        [-w / 2 + 0.01, 1.25],
        [w / 2 + 0.05, 1.243],
        [w / 2 + 0.06, 1.44],
        [-w / 2 + 0.04, 1.455 + e(2, 1)],
        [-w / 2 - 0.02, 1.39],
        [-w / 2 + 0.05, 1.345],
        [-w / 2 - 0.03, 1.3]
      ],
      -0.02,
      0.024,
      '#b88555',
      { bevel: 0.007, vary: 0.05 }
    );
  });
  carve(b, text, -w / 2 + 0.07, 1.08, 0.31, w - 0.14, 0.03, col, 0.03, {
    back: [0.042, '#2c1a16'],
    tilt: 1.5,
    flat: few(b, 0, 1, 1)
  });
  for (const [x, y] of [
    [-w / 2 + 0.03, 1.07],
    [w / 2 - 0.05, 1.06],
    [w / 2 - 0.01, 1.4],
    [-w / 2 + 0.08, 1.42]
  ])
    nail(b, x, y, 0.028);
  bind(b, 0, 1.49, -0.055, 0.056, 3);
  tuftOf(b, 0.06, 0, 0.06, 10, 0.3);
  if (!lite(b)) flower5(b, -0.11, 0.16, 0.06, 0.035, '#f0b83a', [0.1, 1, 0.5]);
};
// a flat shape cut out of painted board, in front of the one before
const cut = (b, p, z, col, t = 0.012, o = {}) => P(b, () => plate(b, p, z, z + t, col, { vary: 0.03, ...o }));
const firtree = (b, x, y, h, c, z) => {
  cut(
    b,
    [
      [x - h * 0.03, y],
      [x + h * 0.03, y],
      [x + h * 0.03, y + h * 0.2],
      [x - h * 0.03, y + h * 0.2]
    ],
    z,
    '#4a3428',
    0.008
  );
  for (let i = 0; i < 3; i++) {
    const w = h * (0.27 - i * 0.06),
      q = y + h * (0.14 + i * 0.24);
    cut(
      b,
      [
        [x - w, q - h * 0.02],
        [x - w * 0.4, q + h * 0.03],
        [x, q - h * 0.01],
        [x + w * 0.45, q + h * 0.03],
        [x + w, q - h * 0.03],
        [x + w * 0.35, q + h * 0.16],
        [x, q + h * 0.36],
        [x - w * 0.4, q + h * 0.15]
      ],
      z + i * 0.004,
      c[i % c.length],
      0.01
    );
  }
};
// one of the four pictures along the trail: painted board cut out in layers, with lamps that come on
export const panel = (b, i) => {
  for (const s of [-1, 1])
    limb(
      b,
      [
        [s * 0.53, -0.03, 0.19],
        [s * 0.47, 0.6, 0.06],
        [s * 0.4, 1.5, -0.13]
      ],
      v => 0.036 - 0.008 * v,
      BARK[0],
      { cut: 2, rough: 0.12 }
    );
  limb(
    b,
    [
      [0.03, -0.03, -0.52],
      [-0.02, 0.7, -0.3],
      [0, 1.44, -0.14]
    ],
    v => 0.034 - 0.008 * v,
    BARK[1],
    { rough: 0.12 }
  );
  on(b, [0, 0.95, 0.04], [-0.17, 0, 0], () => {
    // boards behind, and four sticks round it with their ends left long
    W(b, () => {
      for (let k = 0; k < 4; k++)
        b.box(
          1.14,
          0.2,
          0.03,
          ['#6a4a38', '#7a5540', '#5f4232'][k % 3],
          0.01 * Math.sin(k * 5),
          -0.315 + k * 0.21,
          -0.03,
          [0, 0, 0.008 * Math.sin(k * 3)],
          { vary: 0.08 }
        );
    });
    for (const [A, B, r] of [
      [[-0.66, -0.435, 0.02], [0.65, -0.425, 0.02], 0.036],
      [[-0.64, 0.43, 0.02], [0.67, 0.445, 0.02], 0.033],
      [[-0.575, -0.52, 0.045], [-0.565, 0.53, 0.045], 0.034],
      [[0.57, -0.53, 0.045], [0.575, 0.54, 0.045], 0.036]
    ])
      limb(b, [A, A.map((v, k) => (v + B[k]) / 2 + (k === 2 ? 0 : 0.008)), B], r, pick(b, BARK), {
        cut: 1,
        rough: 0.12,
        n: few(b, 9, 6, 5),
        m: few(b, 4, 2, 1)
      });
    for (const s of [-1, 1])
      for (const t of few(b, [-1, 1], [1], []))
        on(b, [s * 0.57, t * 0.435, 0.032], [0, 0, 0.78 * s * t], () => {
          C(b, () =>
            loop(b, 0.05, 0.011, '#c9ad7c', [0, 0, 0], [0, Math.PI / 2, 0], { m: few(b, 12, 8), s: [1, 1, 1] })
          );
          if (!lite(b)) C(b, () => loop(b, 0.05, 0.011, '#bfa06c', [0.02, 0, 0], [0, Math.PI / 2, 0.1], { m: 12 }));
        });
    const back = ['#17485c', '#6a3a1c', '#1b2a5c', '#45205a'][i];
    P(b, () => b.box(1.1, 0.83, 0.014, back, 0, 0, -0.004, [0, 0, 0], { glow: 0.1, vary: 0.02 }));
    const Y = -0.405,
      X = 0.54;
    if (i === 0) {
      // a trail into the trees, under a round moon
      P(b, () =>
        b.add(
          new THREE.CircleGeometry(0.11, few(b, 24, 14, 9)),
          '#f7e7b2',
          [0.2, 0.24, 0.006],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0.6,
          0
        )
      );
      cut(
        b,
        [
          [-X, Y],
          [X, Y],
          [X, 0.06],
          [0.36, 0.14],
          [0.16, 0.05],
          [-0.06, 0.16],
          [-0.3, 0.07],
          [-X, 0.17]
        ],
        0.006,
        '#2a6f74'
      );
      for (const [x, h] of [
        [-0.14, 0.24],
        [0.02, 0.2],
        [0.34, 0.26]
      ])
        firtree(b, x, 0.02, h, ['#2f7f78', '#35897f'], 0.018);
      cut(
        b,
        [
          [-X, Y],
          [X, Y],
          [X, -0.06],
          [0.3, 0.01],
          [0.05, -0.05],
          [-0.24, 0.02],
          [-X, -0.05]
        ],
        0.022,
        '#2f6a3e'
      );
      cut(
        b,
        [
          [-0.26, Y],
          [0.14, Y],
          [0.17, -0.27],
          [0.03, -0.17],
          [0.09, -0.08],
          [0.02, 0.0],
          [-0.02, 0.0],
          [0.03, -0.08],
          [-0.08, -0.17],
          [0.0, -0.27]
        ],
        0.034,
        '#e0b878',
        0.006
      );
      for (const [x, h, y] of [
        [-0.43, 0.56, -0.36],
        [-0.25, 0.4, -0.22],
        [0.27, 0.4, -0.25],
        [0.44, 0.58, -0.38]
      ])
        firtree(b, x, y, h, ['#3f9a68', '#4fae74', '#62c084'], 0.036);
      lamps(
        b,
        [
          [-0.06, -0.37],
          [0.08, -0.27],
          [-0.02, -0.17],
          [0.06, -0.08],
          [0, 0]
        ],
        few(b, 0.07, 0.1, 0.16),
        0.016,
        '#ffd98a',
        0.05
      );
    } else if (i === 1) {
      // a paper bag with a candle in it, and its friends along a wall
      cut(
        b,
        [
          [-X, Y],
          [X, Y],
          [X, -0.24],
          [0.2, -0.22],
          [-0.3, -0.25],
          [-X, -0.22]
        ],
        0.006,
        '#3c2418'
      );
      const bag = (x, y, s, z) => {
        const q = p => p.map(([u, v]) => [x + u * s, y + v * s]);
        cut(
          b,
          q([
            [-0.21, 0],
            [0.21, 0],
            [0.235, 0.46],
            [0.16, 0.43],
            [0.1, 0.48],
            [0.03, 0.43],
            [-0.05, 0.48],
            [-0.12, 0.43],
            [-0.235, 0.47]
          ]),
          z,
          '#e59b45',
          0.012,
          { glow: 0.5 }
        );
        cut(
          b,
          q([
            [0.1, 0],
            [0.21, 0],
            [0.235, 0.46],
            [0.16, 0.43],
            [0.13, 0.45]
          ]),
          z + 0.012,
          '#b86a28',
          0.004,
          { glow: 0.25 }
        );
        N(b, () => {
          for (const [w, h, c, g, d] of [
            [0.085, 0.27, '#ffb84a', 1, 0.014],
            [0.055, 0.19, '#ffe08a', 1.5, 0.02],
            [0.028, 0.11, '#fff8dc', 2, 0.026]
          ])
            plate(
              b,
              q([
                [0, 0.05],
                [w * 0.8, 0.08],
                [w, 0.05 + h * 0.34],
                [w * 0.5, 0.05 + h * 0.66],
                [w * 0.05, 0.05 + h],
                [-w * 0.55, 0.05 + h * 0.6],
                [-w, 0.05 + h * 0.34],
                [-w * 0.8, 0.08]
              ]),
              z + d,
              z + d + 0.005,
              c,
              { glow: g, vary: 0 }
            );
        });
      };
      bag(-0.4, -0.27, 0.45, 0.018);
      bag(0.4, -0.28, 0.48, 0.018);
      bag(0, -0.32, 1, 0.03);
      // the light it throws
      for (let k = 0; k < 7; k++) {
        const a = 0.5 + k * 0.357;
        lamps(
          b,
          [
            [Math.cos(a) * 0.36, -0.06 + Math.sin(a) * 0.3],
            [Math.cos(a) * 0.48, -0.06 + Math.sin(a) * 0.42]
          ].map(p => [p[0], Math.min(0.37, p[1])]),
          0.075,
          0.013,
          '#ffb45a',
          0.02
        );
      }
    } else if (i === 2) {
      // dots and dashes in lamps, four rows of them: it says HOME. An old mast sends it out
      for (let k = 0; k < few(b, 12, 6, 0); k++)
        on(b, [-0.5 + ((k * 0.618) % 1), 0.12 + ((k * 0.37) % 1) * 0.27, 0], 0, () =>
          star(b, 0.012 + (k % 3) * 0.004, '#cfd8f4', 0.004, 4)
        );
      cut(
        b,
        [
          [-X, Y],
          [X, Y],
          [X, -0.31],
          [0.1, -0.26],
          [-0.26, -0.33],
          [-X, -0.28]
        ],
        0.006,
        '#2c3f86'
      );
      const mast = [
        [0.3, -0.32],
        [0.4, 0.22],
        [0.5, -0.32]
      ];
      P(b, () => {
        band(b, mast, 0.012, 0.02, 0.032, '#d8542f');
        for (const t of [0.25, 0.5, 0.72])
          band(
            b,
            [
              [0.3 + 0.1 * t, -0.32 + 0.54 * t],
              [0.5 - 0.1 * t, -0.32 + 0.54 * t]
            ],
            0.008,
            0.02,
            0.03,
            '#f4ead2'
          );
        for (const r of [0.06, 0.1])
          for (const s of [0, Math.PI])
            band(
              b,
              Array.from({ length: 6 }, (_, k) => [
                0.4 + Math.cos(s - 0.7 + k * 0.28) * r,
                0.25 + Math.sin(s - 0.7 + k * 0.28) * r
              ]),
              0.007,
              0.012,
              0.02,
              '#8fc4e8'
            );
      });
      GL(b, () => bead(b, [0.4, 0.25, 0.03], 0.024, '#ff7a4a', 2));
      ['....', '---', '--', '.'].forEach((s, r) => {
        const y = 0.28 - r * 0.172;
        W(b, () =>
          b.box([0.72, 0.68, 0.5, 0.26][r], 0.11, 0.02, PLANK[r % 3], [-0.14, -0.16, -0.25, -0.37][r], y, 0.016, [
            0,
            0,
            0.012 * Math.sin(r * 4)
          ])
        );
        let x = -0.44;
        for (const c of s) {
          const l = c === '.' ? 0 : 0.105;
          M(b, () => b.box(l + 0.075, 0.075, 0.014, '#b98a3c', x + l / 2, y, 0.032));
          GL(b, () =>
            l
              ? b.add(
                  new THREE.CapsuleGeometry(0.026, l, few(b, 3, 2, 1), few(b, 10, 6, 5)),
                  '#ffe79a',
                  [x + l / 2, y, 0.046],
                  [0, 0, Math.PI / 2],
                  [1, 1, 0.8],
                  0,
                  1.5,
                  0
                )
              : bead(b, [x, y, 0.046], 0.029, '#ffe79a', 1.5, [1, 1, 0.8])
          );
          x += l ? 0.205 : 0.125;
        }
      });
    } else {
      // a fox with a lamp for a nose
      cut(
        b,
        [
          [-X, Y],
          [X, Y],
          [X, -0.28],
          [0.3, -0.2],
          [0.05, -0.3],
          [-0.28, -0.22],
          [-X, -0.3]
        ],
        0.006,
        '#2c5a4a'
      );
      for (const s of [-1, 1]) {
        const q = p =>
          p
            .map(([x, y]) => [x * s, y])
            .slice()
            [s > 0 ? 'slice' : 'reverse']();
        cut(
          b,
          q([
            [0.05, 0.14],
            [0.21, 0.1],
            [0.27, 0.36],
            [0.16, 0.3]
          ]),
          0.014,
          '#e2702c'
        );
        cut(
          b,
          q([
            [0.12, 0.15],
            [0.205, 0.13],
            [0.238, 0.3],
            [0.17, 0.26]
          ]),
          0.026,
          '#3a1f2c',
          0.004
        );
      }
      cut(
        b,
        [
          [0, -0.25],
          [0.09, -0.19],
          [0.27, -0.1],
          [0.33, 0.01],
          [0.26, 0.02],
          [0.24, 0.15],
          [0.12, 0.2],
          [0, 0.17],
          [-0.12, 0.2],
          [-0.24, 0.15],
          [-0.26, 0.02],
          [-0.33, 0.01],
          [-0.27, -0.1],
          [-0.09, -0.19]
        ],
        0.018,
        '#f0803a',
        0.014
      );
      for (const s of [-1, 1]) {
        const q = p =>
          p
            .map(([x, y]) => [x * s, y])
            .slice()
            [s > 0 ? 'slice' : 'reverse']();
        cut(
          b,
          q([
            [0.0, -0.24],
            [0.09, -0.18],
            [0.25, -0.09],
            [0.3, -0.01],
            [0.17, -0.01],
            [0.06, -0.07],
            [0.0, -0.03]
          ]),
          0.033,
          '#fbeed2',
          0.006
        );
        cut(b, q(oval(0.125, 0.065, 0.052, 0.036, few(b, 12, 8, 6))), 0.033, '#fff3c8', 0.005, { glow: 0.5 });
        cut(b, q(oval(0.118, 0.065, 0.017, 0.03, few(b, 10, 7, 5))), 0.039, '#2a1420', 0.004);
        P(b, () => {
          band(
            b,
            [
              [s * 0.065, 0.08],
              [s * 0.12, 0.112],
              [s * 0.19, 0.088]
            ],
            0.009,
            0.034,
            0.044,
            '#a8401c'
          );
          for (const k of [0, 1])
            band(
              b,
              [
                [s * 0.1, -0.1 - k * 0.03],
                [s * 0.3, -0.13 - k * 0.055]
              ],
              0.004,
              0.04,
              0.045,
              '#f4e6cc',
              { flat: 1 }
            );
        });
      }
      GL(b, () => bead(b, [0, -0.155, 0.045], 0.042, '#fff0a8', 2.2));
      for (const r of few(b, [0.085, 0.13], [0.1], [])) {
        const L = Array.from({ length: 11 }, (_, k) => [
          Math.cos(Math.PI + (k * Math.PI) / 10) * r * 1.5,
          -0.2 + Math.sin(Math.PI + (k * Math.PI) / 10) * r
        ]);
        lamps(b, L, few(b, 0.06, 0.08), 0.011, '#ffc86a', 0.034);
      }
      for (const s of [-1, 1])
        lamps(
          b,
          [
            [s * 0.35, 0.02],
            [s * 0.3, 0.14],
            [s * 0.3, 0.37]
          ],
          few(b, 0.075, 0.12, 0.2),
          0.013,
          '#ff9a5a',
          0.02
        );
    }
    // which one it is: nails in a bottle top
    on(b, [0.52, 0.47, 0.085], [0, 0, 0.1], () => {
      const c = ['#f0b83a', '#d8542f', '#3f8f88', '#7a5cc4'][i],
        n = few(b, 28, 16, 10);
      M(b, () =>
        on(b, [0, 0, 0], FRONT, () =>
          turned(
            b,
            [
              [0.082, -0.022],
              [0.08, -0.008],
              [0.068, 0.01],
              [0.05, 0.014],
              [0.002, 0.014]
            ],
            (u, v) => (v > 0.6 ? c : '#cfc7b6'),
            n,
            { wob: (a, v) => (v < 0.1 ? 1 + 0.05 * (Math.round((a / TAU) * n) % 2) : 1) }
          )
        )
      );
      P(b, () => {
        for (let k = 0; k <= i; k++)
          b.box(0.012, 0.055, 0.006, '#fff6e0', (k - i / 2) * 0.024, 0, 0.018, [0, 0, 0.1 * Math.sin(k * 4)]);
      });
    });
  });
  tuftOf(b, 0.55, 0, 0.2, 9, 0.26);
  tuftOf(b, -0.5, 0, 0.24, 7, 0.22);
};
// the whole camp sewn on a cloth, and every path in it with red thread
// where a spot of the camp lies on the sewn map, seen from the table
export const onCloth = (x, z) => {
  const u = (x - 104) / 76,
    v = (z + 126) / 76;
  return [u, 0.887 + 0.004 * Math.sin(u * 9 + v * 5) + 0.003 * Math.sin(v * 13), v];
};
export const table = b => {
  W(b, () => {
    for (let i = 0; i < 7; i++)
      b.box(
        0.265,
        0.06,
        few(b, 1.34, 1.18, 1.1) + 0.03 * Math.sin(i * 3.7),
        ['#9a6f50', '#8a6246', '#a87c5a', '#2f7f86'][i === 4 ? 3 : i % 3],
        -0.84 + i * 0.28,
        0.82,
        0.02 * Math.sin(i * 2.3),
        [0, 0.008 * Math.sin(i * 5), 0],
        { vary: 0.07 }
      );
    for (const z of [-0.5, 0.5]) b.box(1.8, 0.06, 0.09, '#6a4430', 0, 0.765, z);
  });
  // crossed branches, tied where they meet
  for (const x of [-0.72, 0.72]) {
    for (const s of [-1, 1])
      limb(
        b,
        [
          [x * 1.1 + s * 0.02, -0.03, s * 0.6],
          [x + s * 0.03, 0.38, s * 0.02],
          [x * 0.96, 0.77, -s * 0.5]
        ],
        v => 0.048 - 0.008 * v,
        BARK[s > 0 ? 0 : 1],
        { rough: 0.12, m: few(b, 6, 3, 2) }
      );
    wrap(b, x, 0.37, 0.0, 0.08, few(b, 4, 2, 1));
  }
  limb(
    b,
    [
      [-0.74, 0.35, 0],
      [0, 0.33, 0.02],
      [0.74, 0.36, 0]
    ],
    0.03,
    BARK[2],
    { rough: 0.1, cut: 1 }
  );
  const X0 = 104,
    Z0 = -126,
    q = 1 / 76,
    wave = (x, z) => 0.862 + 0.004 * Math.sin(x * 9 + z * 5) + 0.003 * Math.sin(z * 13),
    // the near edge hangs over the side of the table
    hang = (x, z) =>
      z < 0.68
        ? [x, wave(x, z), z]
        : [
            x + (z - 0.68) * 0.1 * Math.sin(x * 7),
            wave(x, 0.68) - (z - 0.68) * 0.95,
            0.755 + 0.018 * Math.sin(x * 14 + 1) + Math.min(0.02, (z - 0.68) * 0.3)
          ],
    T = (x, z, h = 0) => {
      const u = (x - X0) * q,
        v = (z - Z0) * q;
      return [u, wave(u, v) + 0.0125 + h * 1.6, v];
    };
  const nu = few(b, 26, 16, 14),
    nv = few(b, 22, 14, 10);
  cloth(
    b,
    (u, v) => hang((0.5 - u) * (1.72 + 0.03 * Math.sin(v * 9)), -0.66 + v * 1.56),
    nu,
    nv,
    // a red edge all round and a checked row above it, counted in squares of the cloth, so a coarse cloth keeps them too
    (u, v) => {
      const i = Math.floor(u * nu + 1e-4),
        j = Math.floor(v * nv + 1e-4);
      return i < 1 || i > nu - 2 || j < 1 || j > nv - 2 ? '#c8502f' : j === nv - 2 && i % 2 ? '#e0b04a' : '#b3965c';
    },
    { th: 0.005, under: '#bfa878', as: 1 }
  );
  // pieces of cloth sewn on: the woods, the pond, the clearing
  const felt = (x, z, rx, rz, c, h, s) =>
    C(b, () =>
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            k = (1 - 0.94 * v) * (1 + 0.16 * Math.sin(a * 3 + s) + 0.09 * Math.sin(a * 5 - s));
          const p = T(x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k, h);
          p[0] = Math.max(-0.81, Math.min(0.81, p[0]));
          p[2] = Math.max(-0.61, Math.min(0.66, p[2]));
          return p;
        },
        few(b, 20, 12, 8),
        2,
        c,
        { vary: 0.03 }
      )
    );
  felt(58, -158, 14, 13, '#4f8a58', 0.001, 1);
  felt(146, -152, 16, 15, '#3f7a52', 0.001, 2.4);
  felt(60, -104, 12, 9, '#5f9a5a', 0.001, 4);
  felt(104, -126, 17, 12, '#d9b878', 0.001, 5.2);
  felt(POND.x, POND.z, POND.rx * 1.15, POND.rz * 1.1, '#2f8fa8', 0.002, 3);
  felt(POND.x - 1, POND.z - 1, POND.rx * 0.6, POND.rz * 0.5, '#5fb6c8', 0.005, 1.2);
  // running stitches
  const stitch = [];
  for (const l of LANES1)
    if (l.length > 1)
      for (let i = 1; i < l.length; i++) {
        const [A, B] = [l[i - 1], l[i]],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]),
          n = Math.max(1, Math.round(L / few(b, 2.3, 3.2, 5)));
        for (let k = 0; k < n; k++) {
          const a = (k + 0.12) / n,
            e = (k + 0.82) / n,
            p = T(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a, 0.006),
            r = T(A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e, 0.006),
            x = (-(r[2] - p[2]) / (Math.hypot(r[0] - p[0], r[2] - p[2]) || 1)) * 0.0062,
            z = ((r[0] - p[0]) / (Math.hypot(r[0] - p[0], r[2] - p[2]) || 1)) * 0.0062,
            m = p.map((v, j) => (v + r[j]) / 2 + (j === 1 ? 0.005 : 0));
          for (const [s, t] of [
            [p, m],
            [m, r]
          ])
            stitch.push(
              s[0] - x,
              s[1],
              s[2] - z,
              s[0] + x,
              s[1],
              s[2] + z,
              t[0] + x,
              t[1],
              t[2] + z,
              s[0] - x,
              s[1],
              s[2] - z,
              t[0] + x,
              t[1],
              t[2] + z,
              t[0] - x,
              t[1],
              t[2] - z
            );
        }
      }
  C(b, () => raw(b, stitch, '#c23a24', { vary: 0.03 }));
  // what stands there, small, out of felt and matchboxes
  const at = (x, z, fn) => on(b, T(x, z, 0.002), (x * 3.1) % 1.2, fn);
  for (const [x, z, h] of [
    [52, -160, 0.1],
    [60, -152, 0.085],
    [66, -162, 0.075],
    [57, -146, 0.07],
    [142, -158, 0.1],
    [151, -150, 0.085],
    [140, -147, 0.075],
    [150, -161, 0.07],
    [56, -106, 0.08],
    [64, -101, 0.07]
  ].slice(0, few(b, 10, 7, 4)))
    at(x, z, () =>
      C(b, () => {
        for (let k = 0; k < 2; k++)
          b.add(
            new THREE.ConeGeometry(h * (0.4 - k * 0.1), h * 0.62, few(b, 8, 6, 5)),
            k ? '#57a86a' : '#3f8a58',
            [0, h * (0.34 + k * 0.34), 0],
            [0.05 * k, 0, 0.06]
          );
      })
    );
  at(105.2, -123.2, () =>
    N(b, () => {
      for (const s of [0, 1, 2])
        b.beam(
          [Math.cos(s * 2.1) * 0.02, 0.003, Math.sin(s * 2.1) * 0.02],
          [-Math.cos(s * 2.1) * 0.01, 0.02, -Math.sin(s * 2.1) * 0.01],
          0.004,
          '#6a4430',
          { seg: 4 }
        );
      b.add(new THREE.ConeGeometry(0.014, 0.045, 6), '#ffa83a', [0, 0.032, 0], [0, 0, 0], [1, 1, 1], 0, 1);
    })
  );
  for (const [x, z, c] of [
    [119.6, -123.2, '#7a5cc4'],
    [90.8, -112.4, '#3f8f58'],
    [112, -140, '#c8503a'],
    [84, -128, '#e0a53a']
  ])
    at(x, z, () => {
      P(b, () => b.box(0.05, 0.05, 0.05, c, 0, 0.026, 0));
      P(b, () => b.box(0.018, 0.026, 0.004, '#3a2a22', 0, 0.016, 0.026));
      C(b, () => b.add(new THREE.ConeGeometry(0.044, 0.032, 4), '#a8401c', [0, 0.066, 0], [0, Math.PI / 4, 0]));
    });
  at(POND.x + 3, POND.z + 2, () => W(b, () => b.blob(0.028, '#a9774a', 0, 0.01, 0, [1.5, 0.5, 0.7])));
  // where you are: a pin with a flag
  at(100, -117, () => {
    M(b, () => b.beam([0, 0, 0], [0.006, 0.13, 0], 0.003, '#cfc7b6', { seg: 5 }));
    C(b, () =>
      raw(
        b,
        [0.006, 0.13, 0, 0.007, 0.085, 0, 0.065, 0.106, 0.004, 0.006, 0.13, 0, 0.065, 0.106, 0.004, 0.007, 0.085, 0],
        '#d8402f'
      )
    );
  });
  // north, in the corner
  on(b, [0.66, 0.873, -0.44], [-Math.PI / 2, 0, 0.2], () => {
    star(b, 0.085, '#2b5f74', 0, 4);
    star(b, 0.05, '#e0b04a', 0.01, 4);
  });
  // the work is not done: needle, thread, scissors nobody can find
  on(b, [-0.55, 0.878, 0.36], [0, 0.5, 0], () => {
    W(b, () =>
      turned(
        b,
        [
          [0.034, 0],
          [0.036, 0.008],
          [0.02, 0.014],
          [0.02, 0.056],
          [0.036, 0.062],
          [0.034, 0.07],
          [0.006, 0.07]
        ],
        '#c99a62',
        few(b, 14, 9, 6)
      )
    );
    C(b, () =>
      turned(
        b,
        [
          [0.02, 0.014],
          [0.03, 0.02],
          [0.031, 0.05],
          [0.02, 0.056]
        ],
        '#c23a24',
        few(b, 14, 9, 6)
      )
    );
    C(b, () =>
      b.tube(
        [
          [0.03, 0.03, 0],
          [0.07, 0.004, 0.03],
          [0.12, 0.004, -0.02],
          [0.2, 0.005, 0.03],
          [0.235, 0.012, -0.02]
        ],
        0.0035,
        0.0035,
        '#c23a24',
        { per: few(b, 4, 2, 1) }
      )
    );
    M(b, () => b.beam([0.235, 0.012, -0.02], [0.3, 0.005, -0.09], 0.0035, '#dcd6ca', { seg: 5, r2: 0.001 }));
  });
  on(b, [0.58, 0.87, 0.42], [0, 2.2, 0], () => {
    P(b, () =>
      turned(
        b,
        [
          [0.04, 0],
          [0.052, 0.006],
          [0.056, 0.09],
          [0.06, 0.1],
          [0.052, 0.1],
          [0.046, 0.07],
          [0.002, 0.066]
        ],
        (u, v) => (v > 0.7 ? '#4a2a1a' : v > 0.15 && v < 0.35 ? '#2f7f86' : '#f0e2c0'),
        few(b, 18, 11, 7)
      )
    );
    P(b, () => loop(b, 0.03, 0.008, '#f0e2c0', [0.066, 0.052, 0], [0, 0, 0], { m: few(b, 12, 8, 6) }));
  });
  for (const [x, z, r] of [
    [-0.74, -0.52, 0.065],
    [0.76, 0.56, 0.055],
    [-0.77, 0.55, 0.06]
  ])
    stone(b, r, [x, 0.885, z], [1.2, 0.7, 1], pick(b, ['#8d877c', '#a39b8e']), 0.5);
  // the lamp stands where you need it
  stormLamp(b, 0.33, 1.235, -0.47, 0.45, 1.9);
  // a slice of trunk to sit on, with a cushion
  limb(
    b,
    [
      [-1.35, -0.04, 0.2],
      [-1.34, 0.2, 0.2],
      [-1.35, 0.42, 0.2]
    ],
    (v, a) => 0.25 + 0.07 * (1 - v) ** 3 * (0.5 + 0.5 * Math.cos(a * 4)),
    BARK[1],
    { cut: 2, rough: 0.06, n: few(b, 22, 12, 8), m: few(b, 6, 3, 2) }
  );
  pad(b, 0.42, 0.1, 0.4, [-1.35, 0.465, 0.2], [0, 0.4, 0.03], '#c8503a', { sag: 0.03, e: 0.7 });
  b.solid(2, 0.95, 1.5);
};
// it knows every way, and likes none of them
export const nopePost = b => {
  limb(
    b,
    [
      [0, -0.05, 0],
      [0.03, 0.6, 0.02],
      [-0.02, 1.3, -0.01],
      [0.01, 2.28, 0]
    ],
    (v, a) => 0.105 - 0.03 * v + 0.05 * (1 - v) ** 6 * (0.5 + 0.5 * Math.cos(a * 4)),
    BARK[0],
    { cut: 2, rough: 0.1, n: few(b, 16, 9, 7), m: few(b, 14, 6, 3) }
  );
  for (const [y, a, l] of [
    [0.75, 2.4, 0.13],
    [1.62, -0.5, 0.1]
  ])
    limb(
      b,
      [
        [0, y, 0],
        [Math.cos(a) * l, y + 0.07, Math.sin(a) * l]
      ],
      0.032,
      BARK[1],
      { cut: 2, m: 2 }
    );
  wrap(b, 0, 1.5, 0, 0.1, few(b, 4, 2, 2));
  // a funnel for a hat, with a feather
  M(b, () => {
    on(b, [0.01, 2.27, 0], [0.05, 0, -0.1], () => {
      turned(
        b,
        [
          [0.15, -0.01],
          [0.158, 0],
          [0.135, 0.03],
          [0.05, 0.11],
          [0.028, 0.13],
          [0.02, 0.24],
          [0.004, 0.245]
        ],
        (u, v) => (v < 0.2 ? '#f0b83a' : v > 0.45 && v < 0.62 ? '#f0b83a' : '#c8452c'),
        few(b, 22, 12, 8)
      );
    });
  });
  C(b, () => {
    // a long feather, its barbs split in two places
    for (const s of [0, 1])
      hull(
        b,
        (u, v) => {
          const w =
            0.034 * Math.sin(Math.min(1, v * 1.08 + 0.12) * Math.PI) ** 0.6 * (Math.abs(v - 0.62) < 0.06 ? 0.72 : 1);
          return [
            0.085 + 0.13 * v + (u - 0.5) * 2 * w * 0.85 + 0.03 * v * v,
            2.33 + 0.27 * v - (u - 0.5) * 2 * w * 0.5,
            0.045 + 0.012 * Math.abs(u - 0.5) + (s ? 0 : 0.003)
          ];
        },
        2,
        few(b, 9, 5, 3),
        (u, v) => (v > 0.78 ? '#f0b83a' : u > 0.5 ? '#3fa0a0' : '#2f8a90'),
        { open: 1, flip: s }
      );
  });
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    stone(
      b,
      0.1 + 0.05 * ((i * 0.618) % 1),
      [Math.cos(a) * 0.25, 0.03, Math.sin(a) * 0.25],
      [1.1, 0.8, 0.95],
      ['#8d877c', '#a39b8e', '#77716a'][i % 3]
    );
  }
  on(b, [0.01, 1.14, 0.1], [0, 0, -0.07], () => {
    W(b, () =>
      plate(
        b,
        [
          [-0.5, -0.12],
          [0.46, -0.14],
          [0.5, -0.02],
          [0.45, 0.03],
          [0.5, 0.13],
          [-0.47, 0.13],
          [-0.52, 0.04]
        ],
        -0.02,
        0.026,
        '#3f7f8a',
        { bevel: 0.007 }
      )
    );
    carve(b, 'ASK ME', -0.42, -0.085, 0.18, 0.84, 0.016, '#f8eed2', 0.03, {
      flat: few(b, 0, 1, 1),
      thick: 0.012,
      tilt: 1
    });
    nail(b, -0.45, 0.08, 0.026);
    nail(b, 0.43, -0.08, 0.026);
  });
  // a bell to ring, if you dare
  on(b, [-0.16, 1.02, 0.14], 0, () => {
    C(b, () =>
      b.tube(
        [
          [0.03, 0.07, -0.02],
          [0, 0.0, 0],
          [0, -0.06, 0]
        ],
        0.006,
        0.006,
        '#c9ad7c',
        { per: 1 }
      )
    );
    M(b, () =>
      turned(
        b,
        [
          [0.058, -0.155],
          [0.05, -0.145],
          [0.036, -0.1],
          [0.03, -0.07],
          [0.012, -0.055],
          [0.002, -0.052]
        ],
        '#dba84c',
        few(b, 16, 9, 7)
      )
    );
    C(b, () =>
      b.tube(
        [
          [0, -0.1, 0],
          [0.01, -0.2, 0],
          [-0.005, -0.3, 0.004]
        ],
        0.005,
        0.005,
        '#c8503a',
        { per: 1 }
      )
    );
    P(b, () => b.blob(0.017, '#f0b83a', -0.005, -0.31, 0.004, [1, 1.3, 1]));
  });
  tuftOf(b, 0.3, 0, 0.22, 10, 0.32);
  tuftOf(b, -0.3, 0, -0.1, 7, 0.26);
  b.post(0.16, 2.3);
};
// it points along +x, and says the same on both sides
export const nopeArm = b => {
  W(b, () => {
    plate(
      b,
      [
        [-0.64, -0.2],
        [0.72, -0.205],
        [0.9, -0.08],
        [1.02, -0.005],
        [-0.52, 0.0]
      ],
      0.062,
      0.116,
      '#b98a58',
      { bevel: 0.009, vary: 0.05 }
    );
    plate(
      b,
      [
        [-0.52, 0.006],
        [1.02, 0.003],
        [0.87, 0.1],
        [0.73, 0.2],
        [-0.6, 0.19],
        [-0.68, 0.14],
        [-0.6, 0.1]
      ],
      0.062,
      0.116,
      '#a87846',
      { bevel: 0.009, vary: 0.05 }
    );
    for (const x of [-0.42, 0.56]) b.box(0.07, 0.36, 0.03, '#7a5038', x, 0, 0.05);
  });
  // the point has been dipped in paint
  for (const [z, a] of [
    [0.1175, 0],
    [0.0605, Math.PI]
  ])
    P(b, () =>
      a
        ? plate(
            b,
            [
              [0.84, -0.115],
              [1.0, -0.006],
              [0.84, 0.115],
              [0.8, 0.02]
            ],
            z - 0.003,
            z,
            '#f4ead2'
          )
        : plate(
            b,
            [
              [0.84, -0.115],
              [1.0, -0.006],
              [0.84, 0.115],
              [0.8, 0.02]
            ],
            z,
            z + 0.003,
            '#f4ead2'
          )
    );
  carve(b, 'NOPE', -0.44, -0.145, 0.29, 1.18, 0.034, '#c42a1c', 0.12, {
    back: [0.047, '#3a1518'],
    tilt: 1.4,
    flat: few(b, 0, 1, 1),
    gap: 0.06
  });
  on(b, [0, 0, 0.088], [0, Math.PI, 0], () =>
    carve(b, 'NOPE', -0.74, -0.14, 0.27, 1.1, 0.03, '#f4ead2', 0.03, { flat: 1, thick: 0.004, tilt: 1 })
  );
  for (const [x, y] of [
    [-0.42, 0.13],
    [-0.42, -0.14],
    [0.56, 0.14],
    [0.56, -0.15]
  ])
    nail(b, x, y, 0.116);
  // an iron band goes round the post, with a washer and a bolt
  M(b, () => {
    for (const y of [-0.1, 0.1]) loop(b, 0.095, 0.013, '#57524c', [0, y, 0], FRONT, { m: few(b, 18, 11, 8) });
    b.cyl(0.02, 0.02, 0.03, '#cfc7b6', 0, 0.1, 0.13, FRONT, { seg: 6 });
  });
};

// ---- the wooden kid: pieces, each hung from its own joint
const SKIN = '#dcae7c',
  ball = (b, r, x, y, z) =>
    M(b, () => b.add(new THREE.SphereGeometry(r, few(b, 10, 7, 6), few(b, 7, 5, 4)), '#c8923c', [x, y, z]));
const carved = b => {
  const h = few(b, 0.021, 0.021, 0.04),
    skin = hue(SKIN),
    warm = hue('#d9745a'),
    dark = hue('#a8743f');
  sculpt(
    b,
    [
      ell([0, 0.255, -0.005], [0.205, 0.2, 0.195], SKIN, 0.06),
      ell([0, 0.16, 0.055], [0.15, 0.115, 0.135], SKIN, 0.07),
      ...both([
        ell([0.095, 0.17, 0.13], [0.058, 0.05, 0.045], SKIN, 0.045),
        cap([0.035, 0.302, 0.188], [0.125, 0.296, 0.155], 0.018, 0.013, SKIN, 0.03)
      ]),
      cap([0, 0.28, 0.185], [0, 0.222, 0.222], 0.017, 0.026, SKIN, 0.024),
      ...both([
        ell([0.022, 0.208, 0.206], [0.016, 0.014, 0.016], SKIN, 0.014),
        ell([0.078, 0.257, 0.198], [0.041, 0.034, 0.03], SKIN, 0.022, { cut: 1 })
      ]),
      ell([0, 0.1, 0.125], [0.05, 0.032, 0.05], SKIN, 0.04)
    ],
    h,
    {
      box: [-0.27, 0.0, -0.24, 0.27, 0.49, 0.29],
      mt: MT.WOOD,
      paint: (p, n, c) => {
        blend(
          c,
          warm,
          0.55 *
            Math.exp(-(((Math.abs(p[0]) - 0.105) / 0.042) ** 2) - ((p[1] - 0.165) / 0.035) ** 2) *
            (p[2] > 0 ? 1 : 0)
        );
        blend(c, warm, 0.35 * Math.exp(-((p[0] / 0.03) ** 2) - ((p[1] - 0.212) / 0.02) ** 2) * (p[2] > 0.19 ? 1 : 0));
        blend(c, dark, 0.3 * sm(0.1, 0.03, p[1]));
      },
      grain: 1
    }
  );
  // eyes with a lid above and below, looking a little aside
  for (const s of [-1, 1]) {
    const at = [s * 0.078, 0.253, 0.157],
      A = s * 0.26;
    on(b, at, [0, A, 0], () => {
      GL(b, () =>
        b.add(
          new THREE.SphereGeometry(0.036, few(b, 16, 10, 7), few(b, 12, 7, 5)),
          '#fbf3df',
          [0, 0, 0],
          [0, 0, 0],
          [1.02, 0.95, 0.9]
        )
      );
      const disc = (r, x, y, z, c, g = 0) =>
        GL(b, () =>
          b.add(
            new THREE.SphereGeometry(r, few(b, 14, 9, 6), few(b, 4, 3, 2), 0, TAU, 0, 0.9).rotateX(Math.PI / 2),
            c,
            [x, y, z - r * 0.62],
            [0, 0, 0],
            [1, 1, 0.62],
            0,
            g,
            0
          )
        );
      disc(0.0225, 0.004 - s * 0.002, -0.001, 0.0395, '#2f7f86');
      disc(0.0125, 0.004 - s * 0.002, -0.001, 0.0425, '#17110f');
      disc(0.0058, 0.011 - s * 0.002, 0.008, 0.0452, '#ffffff', 0.8);
      W(b, () => {
        for (const [y0, y1, c] of [
          [0.42, 1.5, '#c98f5c'],
          [-1.5, -0.62, '#cf9a68']
        ])
          hull(
            b,
            (u, v) => {
              const a = (u - 0.5) * 2.5,
                e =
                  y0 +
                  (y1 - y0) * v -
                  (y0 > 0 ? 0.24 : -0.16) * (Math.abs(u - 0.5) * 2) ** 2 * (1 - v) * (y0 > 0 ? 1 : 1),
                r = 0.0415;
              return [
                Math.sin(a) * Math.cos(e) * r * 1.02,
                Math.sin(e) * r * 0.98,
                Math.cos(a) * Math.cos(e) * r * 0.94
              ];
            },
            few(b, 12, 7, 4),
            few(b, 4, 2, 1),
            c,
            { open: 1, flip: 1, vary: 0 }
          );
      });
    });
    P(b, () =>
      b.tube(
        [
          [s * 0.036, 0.308, 0.204],
          [s * 0.078, 0.326, 0.19],
          [s * 0.128, 0.312, 0.155]
        ],
        0.011,
        0.006,
        '#6a3420',
        { per: few(b, 3, 2, 1) }
      )
    );
    // where the jaw slides
    P(b, () =>
      b.tube(
        [
          [s * 0.052, 0.145, 0.186],
          [s * 0.056, 0.11, 0.178],
          [s * 0.05, 0.074, 0.145]
        ],
        0.0042,
        0.0035,
        '#7a4a2c',
        { per: 1 }
      )
    );
  }
  // lips: the upper one on the face, the lower one on the jaw
  P(b, () => {
    b.tube(
      [
        [-0.05, 0.148, 0.18],
        [-0.022, 0.146, 0.196],
        [0, 0.141, 0.2],
        [0.022, 0.146, 0.196],
        [0.052, 0.152, 0.179]
      ],
      0.0052,
      0.0052,
      '#b5604a',
      { per: few(b, 3, 2, 1) }
    );
    b.tube(
      [
        [-0.036, 0.139, 0.183],
        [0, 0.127, 0.194],
        [0.038, 0.142, 0.182]
      ],
      0.0062,
      0.0062,
      '#c46f56',
      { per: few(b, 3, 2, 1) }
    );
    b.tube(
      [
        [-0.044, 0.1435, 0.189],
        [0, 0.134, 0.2],
        [0.046, 0.147, 0.188]
      ],
      0.0028,
      0.0028,
      '#4a1c18',
      { per: few(b, 3, 2, 1) }
    );
  });
  // one piece of wood for all of the hair, with the strands cut into it: a fringe, round the ears and down to the nape
  const wig = field([ell([0, 0.255, -0.005], [0.205, 0.2, 0.195], SKIN, 0.06)]),
    locks = 17,
    // how far down it comes: over the brow, in front of the ear, over it, and down the neck
    low = a => {
      const k = Math.abs(a);
      return (
        0.332 - 0.1 * sm(0.72, 1.12, k) + 0.075 * sm(1.16, 1.3, k) - 0.03 * sm(1.72, 1.8, k) - 0.165 * sm(1.76, 2.3, k)
      );
    };
  W(b, () => {
    const nu = few(b, 102, 51, 17),
      nv = few(b, 7, 4, 2);
    hull(
      b,
      (u, v) => {
        const a0 = (u - 0.5) * TAU,
          // the strands lean to one side on their way down
          a = a0 + 0.1 * (1 - v) * Math.sin(a0 * 0.5 + 1.2),
          t = (((u * locks) % 1) + 1) % 1,
          i = Math.floor(u * locks),
          // every lock ends in a round point of its own
          point = Math.sin(Math.PI * Math.min(1, t * 1.25 + 0.0)) ** 0.7,
          end = low(a) + 0.014 - (0.03 + 0.008 * Math.sin(i * 2.4)) * point,
          top = 0.385,
          y = end + (top - end) * Math.max(0, (v - 1 / nv) / (1 - 1 / nv)),
          fine = 0.5 + 0.5 * Math.cos(t * TAU * 3),
          // thick in the middle, thin where the cap sits on it, and at the bottom back to the head
          thick = (0.017 + 0.011 * point - 0.0035 * fine) * (1 - 0.55 * sm(0.34, 0.38, y)),
          p = hit(wig, [0, y, -0.005], [Math.sin(a), 0, Math.cos(a)], v === 0 ? -0.012 : thick);
        return v === 0 ? [p[0], y + 0.016, p[2]] : p;
      },
      nu,
      nv,
      (u, v) => {
        const t = (u * locks) % 1;
        return v < 1 / nv || t < 0.13 || t > 0.9 ? '#56260f' : Math.floor(t * 3) % 2 ? '#8a4422' : '#7a3a1e';
      },
      { vary: 0.05 }
    );
    // ears with a rim and a hollow, cut from the same wood as the head
    for (const s of [-1, 1]) {
      const prof = [
          [0.72, -0.02],
          [0.98, -0.008],
          [1.04, 0.005],
          [0.96, 0.012],
          [0.78, 0.007],
          [0.6, -0.004],
          [0, -0.007]
        ],
        D = V(s * 0.66, 0, -0.75),
        N0 = V(s * 0.75, 0, 0.66),
        o = V(s * 0.214, 0.226, 0.004);
      hull(
        b,
        (u, v) => {
          const q = u * TAU,
            [r, h] = prof[Math.round(v * 6)],
            x = Math.cos(q),
            y = Math.sin(q);
          return o
            .clone()
            .addScaledVector(D, x * r * 0.032 * (1 + 0.2 * y))
            .addScaledVector(N0, h)
            .add(V(0, y * r * 0.05 - 0.004, 0))
            .toArray();
        },
        few(b, 20, 12, 8),
        6,
        (u, v) => (v > 0.66 ? '#b9825a' : '#d9a878'),
        { vary: 0.02, flip: s < 0 }
      );
      if (!lite(b))
        b.tube(
          [
            [0.25, 0.55],
            [0.5, 0.1],
            [0.1, -0.4]
          ].map(([x, y]) =>
            o
              .clone()
              .addScaledVector(D, x * 0.03)
              .addScaledVector(N0, -0.002)
              .add(V(0, y * 0.05, 0))
              .toArray()
          ),
          0.0055,
          0.004,
          '#cf9a68',
          { per: 2 }
        );
    }
  });
  C(b, () => {
    const n = few(b, 30, 16, 10);
    on(b, [0, 0.335, -0.012], [-0.14, 0, 0.03], () => {
      turned(
        b,
        [
          [0.205, -0.012],
          [0.232, 0],
          [0.235, 0.026],
          [0.214, 0.042],
          [0.212, 0.05],
          [0.195, 0.1],
          [0.155, 0.155],
          [0.1, 0.2],
          [0.05, 0.225]
        ],
        (u, v) =>
          v < 0.34 ? (Math.floor(u * n) % 2 ? '#f2e4bf' : '#e6d2a4') : v > 0.6 && v < 0.74 ? '#f0b83a' : '#2f8f88',
        n,
        { wob: (a, v) => (v > 0.05 && v < 0.35 ? 1 + 0.018 * (Math.round((a / TAU) * n) % 2) : 1) }
      );
      b.tube(
        [
          [0, 0.2, 0],
          [0.01, 0.27, -0.02],
          [0.05, 0.33, -0.05],
          [0.11, 0.33, -0.08],
          [0.15, 0.28, -0.1]
        ],
        0.062,
        0.02,
        '#2f8f88',
        { per: few(b, 3, 2, 1) }
      );
      b.blob(0.05, '#f0b83a', 0.158, 0.25, -0.105, [1, 1, 1]);
    });
  });
};
export const PUPPET = {
  body(b) {
    P(b, () => {
      // a jacket cut out of one log
      turned(
        b,
        [
          [0.13, -0.235],
          [0.205, -0.232],
          [0.212, -0.205],
          [0.185, -0.11],
          [0.158, -0.02],
          [0.155, 0.06],
          [0.168, 0.15],
          [0.16, 0.215],
          [0.115, 0.26],
          [0.07, 0.275]
        ],
        (u, v) => (v < 0.3 ? '#f0b83a' : '#c8452c'),
        few(b, 26, 14, 9),
        { wob: a => 1 + 0.03 * Math.cos(a * 2) }
      );
      // lapels, and the edge the jacket closes with
      for (const s of [-1, 1])
        plate(
          b,
          [
            [0.005, 0.1],
            [0.06, 0.14],
            [0.085, 0.235],
            [0.03, 0.235]
          ]
            .map(([x, y]) => [x * s, y])
            [s > 0 ? 'slice' : 'reverse'](),
          0.135,
          0.168,
          '#8f2c20'
        );
      b.box(0.012, 0.3, 0.02, '#8f2c20', 0.004, -0.06, 0.168, [0.14, 0, 0]);
      b.box(0.085, 0.07, 0.014, '#2f7f86', -0.09, -0.09, 0.162, [0.14, -0.5, 0.06]);
    });
    M(b, () => {
      for (let i = 0; i < 3; i++)
        b.cyl(0.018, 0.02, 0.014, '#f0c24a', 0.03, 0.06 - i * 0.085, 0.16 + i * 0.012, [Math.PI / 2 + 0.14, 0, 0], {
          seg: few(b, 12, 8, 6)
        });
      loop(b, 0.169, 0.0135, '#5a3524', [0, -0.05, 0], FRONT, { m: few(b, 24, 13, 9) });
      b.box(0.05, 0.045, 0.016, '#dba84c', 0, -0.05, 0.176);
      // the key in his back
      b.beam([0, 0.07, -0.14], [0, 0.07, -0.27], 0.012, '#c8923c', { seg: 7 });
      for (const s of [-1, 1])
        loop(b, 0.04, 0.012, '#dba84c', [s * 0.045, 0.07, -0.285], [0, 0, 0], { m: few(b, 14, 9, 6) });
    });
    W(b, () => {
      turned(
        b,
        [
          [0.05, 0.26],
          [0.078, 0.272],
          [0.08, 0.296],
          [0.062, 0.305],
          [0.058, 0.42]
        ],
        (u, v) => (v < 0.6 ? '#f2e4bf' : SKIN),
        few(b, 18, 10, 7)
      );
    });
    for (const s of [-1, 1]) ball(b, 0.036, s * 0.165, 0.215, 0);
  },
  // carved, not born: the jaw is its own piece, as on all such dolls
  head: b => on(b, [0, -0.055, 0], 0, () => carved(b)),
  arm(b) {
    ball(b, 0.034, 0, 0, 0);
    P(b, () => {
      turned(
        b,
        [
          [0.03, -0.18],
          [0.045, -0.172],
          [0.05, -0.1],
          [0.046, -0.03],
          [0.022, -0.012]
        ],
        (u, v) => (v < 0.3 ? '#a8361f' : '#c8452c'),
        few(b, 14, 8, 6)
      );
      turned(
        b,
        [
          [0.046, -0.372],
          [0.052, -0.362],
          [0.05, -0.325],
          [0.038, -0.315],
          [0.042, -0.23],
          [0.024, -0.22]
        ],
        (u, v) => (v < 0.5 ? '#f0b83a' : '#c8452c'),
        few(b, 14, 8, 6)
      );
    });
    ball(b, 0.03, 0, -0.2, 0);
    // a mitten of a hand: four fingers carved in, and a thumb
    W(b, () => {
      b.cyl(0.02, 0.022, 0.03, SKIN, 0, -0.385, 0, [0, 0, 0], { seg: 8 });
      b.blob(0.042, SKIN, 0, -0.425, 0.004, [0.72, 1.05, 1]);
      for (let i = 0; i < few(b, 4, 2, 1); i++) {
        const z = few(b, (i - 1.5) * 0.019, (i - 0.5) * 0.034, 0);
        b.tube(
          [
            [0, -0.44, z],
            [-0.006, -0.475 + Math.abs(z) * 0.3, z],
            [-0.016, -0.495 + Math.abs(z) * 0.5, z]
          ],
          few(b, 0.0115, 0.018, 0.03),
          0.008,
          SKIN,
          { per: 1 }
        );
      }
      b.tube(
        [
          [0, -0.405, 0.025],
          [-0.004, -0.43, 0.05],
          [-0.008, -0.455, 0.055]
        ],
        0.012,
        0.008,
        SKIN,
        { per: 1 }
      );
    });
  },
  leg(b) {
    ball(b, 0.038, 0, -0.005, 0);
    P(b, () =>
      turned(
        b,
        [
          [0.034, -0.2],
          [0.05, -0.19],
          [0.058, -0.1],
          [0.055, -0.03],
          [0.026, -0.012]
        ],
        '#35587f',
        few(b, 14, 8, 6)
      )
    );
    ball(b, 0.034, 0, -0.222, 0);
    P(b, () =>
      turned(
        b,
        [
          [0.034, -0.42],
          [0.046, -0.4],
          [0.048, -0.33],
          [0.04, -0.26],
          [0.022, -0.244]
        ],
        (u, v) => (v < 0.5 ? (v < 0.25 ? '#f2e4bf' : '#c8452c') : '#35587f'),
        few(b, 14, 8, 6)
      )
    );
    // a boot with a sole, a toe cap and a lace
    P(b, () => {
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            k = v < 0.1 || v > 0.9 ? 1 : 1.1;
          return [
            Math.cos(a) * 0.051 * (v === 1 ? 0.01 : k),
            -0.527 + 0.022 * Math.min(1, v * 1.5),
            -0.005 + Math.sin(a) * (Math.sin(a) > 0 ? 0.13 : 0.058) * (v === 1 ? 0.01 : k)
          ];
        },
        few(b, 18, 10, 7),
        3,
        '#2a1c18'
      );
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            k = [1, 1.02, 0.94, 0.72, 0.62, 0.62][Math.round(v * 5)],
            y = [-0.505, -0.48, -0.455, -0.435, -0.41, -0.395][Math.round(v * 5)],
            f = [1, 1, 0.95, 0.62, 0.45, 0.42][Math.round(v * 5)];
          return [
            Math.cos(a) * 0.05 * k,
            y,
            -0.005 + (Math.sin(a) > 0 ? Math.sin(a) * 0.13 * f : Math.sin(a) * 0.058 * k)
          ];
        },
        few(b, 18, 10, 7),
        5,
        (u, v) => (v < 0.5 && u > 0.12 && u < 0.38 ? '#9a5a34' : '#5a3828'),
        { vary: 0.03 }
      );
      for (let i = 0; i < few(b, 2, 0, 0); i++)
        b.box(0.05, 0.007, 0.008, '#f2e4bf', 0, -0.432 - i * 0.012, 0.068 + i * 0.018, [0.5, 0, i ? 0.2 : -0.2]);
    });
  }
};
// where he waits: a stool, and a board with three dials that want three numbers
export const numberBoard = b => {
  limb(
    b,
    [
      [0, 0.475, 0],
      [0, 0.52, 0.002],
      [0, 0.56, 0]
    ],
    v => 0.285 * (1 - 0.12 * Math.abs(v * 2 - 1) ** 3),
    (u, v) => (v > 0.8 ? '#c08a58' : '#80553a'),
    { m: few(b, 6, 3, 1), n: few(b, 30, 16, 9), rough: 0.025, cut: 1 }
  );
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.4,
      c = Math.cos(a),
      s = Math.sin(a);
    limb(
      b,
      [
        [c * 0.31, -0.03, s * 0.31],
        [c * 0.25, 0.25, s * 0.25],
        [c * 0.17, 0.49, s * 0.17]
      ],
      v => 0.038 - 0.006 * v,
      i === 1 ? (u, v) => (v < 0.3 ? '#3f8f88' : BARK[2]) : BARK[i % 2],
      { rough: 0.1, n: few(b, 9, 6, 5), m: few(b, 5, 2, 1) }
    );
  }
  for (const s of [-1, 1])
    limb(
      b,
      [
        [1.05 + s * 0.57, -0.05, -0.05],
        [1.05 + s * 0.54, 0.8, -0.06],
        [1.05 + s * 0.56, 1.78, -0.05]
      ],
      v => 0.062 - 0.016 * v,
      BARK[s > 0 ? 0 : 1],
      { cut: 2, rough: 0.1 }
    );
  W(b, () => {
    for (let i = 0; i < 4; i++)
      b.box(
        1.28 + 0.04 * Math.sin(i * 3.1),
        0.19,
        0.045,
        ['#3a5f5a', '#335550', '#40675f', '#365a54'][i],
        1.05 + 0.012 * Math.sin(i * 7),
        0.965 + i * 0.196,
        0,
        [0, 0, 0.007 * Math.sin(i * 5)],
        { vary: 0.05 }
      );
    // a little roof, so that the clocks stay dry
    for (const s of [-1, 1])
      b.box(
        0.2,
        0.03,
        1.5,
        s > 0 ? '#a8452c' : '#b8532f',
        1.05,
        1.79,
        -0.02 + s * 0.085,
        [s * 0.5 * 1, Math.PI / 2, 0],
        { vary: 0.06 }
      );
  });
  for (const s of [-1, 1]) bind(b, 1.05 + s * 0.56, 1.66, -0.05, 0.055, 3);
  carve(b, 'WAKE', 0.53, 1.375, 0.235, 0.78, 0.02, '#f8eed2', 0.026, {
    back: [0.034, '#16302c'],
    tilt: 1.2,
    flat: few(b, 0, 1, 1),
    gap: 0.04
  });
  // the sun comes up beside it
  on(b, [1.47, 1.5, 0.026], 0, () => {
    P(b, () => {
      for (let i = 0; i < few(b, 9, 6, 5); i++) {
        const a = (i * Math.PI) / few(b, 8, 5, 4);
        band(
          b,
          [
            [Math.cos(a) * 0.105, -0.06 + Math.sin(a) * 0.105],
            [Math.cos(a) * 0.15, -0.06 + Math.sin(a) * 0.15]
          ],
          0.01,
          0,
          0.008,
          '#f0b83a',
          { flat: 1 }
        );
      }
      plate(
        b,
        [
          [-0.085, -0.06],
          [0.085, -0.06],
          [0.073, -0.018],
          [0.042, 0.013],
          [0, 0.025],
          [-0.042, 0.013],
          [-0.073, -0.018]
        ],
        0,
        0.014,
        '#f0892a'
      );
    });
  });
  for (let i = 0; i < 3; i++) {
    const x = 0.7 + i * 0.35,
      c = ['#c8452c', '#e0a53a', '#2f8fa0'][i];
    on(b, [x, 1.14, 0.03], [0, 0, 0.04 * Math.sin(i * 5)], () => {
      M(b, () => {
        on(b, [0, 0, 0], FRONT, () =>
          turned(
            b,
            [
              [0.148, -0.01],
              [0.155, 0.02],
              [0.15, 0.044],
              [0.13, 0.05],
              [0.122, 0.036]
            ],
            (u, v) => (v < 0.3 ? c : '#dba84c'),
            few(b, 28, 16, 10)
          )
        );
        // a winder on top
        b.cyl(0.018, 0.022, 0.04, '#c8923c', 0, 0.17, 0.018, [0, 0, 0], { seg: 8 });
        loop(b, 0.022, 0.006, '#dba84c', [0, 0.205, 0.018], [0, 0, 0], { m: few(b, 12, 8, 6) });
      });
      N(b, () => b.cyl(0.126, 0.126, 0.008, '#f6ecd4', 0, 0, 0.034, FRONT, { seg: few(b, 24, 16, 9), glow: 0.1 }));
      P(b, () => {
        for (let k = 0; k < 10; k++) {
          const a = (k * TAU) / 10,
            l = k % 5 ? 0.02 : 0.034;
          b.box(0.008, l, 0.004, '#3a2a22', Math.sin(a) * (0.112 - l / 2), Math.cos(a) * (0.112 - l / 2), 0.041, [
            0,
            0,
            -a
          ]);
        }
        on(b, [0, 0, 0.046], [0, 0, -0.5 - i * 1.3], () =>
          plate(
            b,
            [
              [-0.012, -0.025],
              [0.012, -0.025],
              [0.009, 0.045],
              [0.018, 0.048],
              [0, 0.09],
              [-0.018, 0.048],
              [-0.009, 0.045]
            ],
            0,
            0.006,
            '#c8321f'
          )
        );
      });
      M(b, () => b.cyl(0.013, 0.015, 0.014, '#c8923c', 0, 0, 0.056, FRONT, { seg: 8 }));
      // a hook for its number
      M(b, () =>
        b.tube(
          [
            [0, -0.19, 0],
            [0, -0.19, 0.035],
            [0, -0.215, 0.05],
            [0, -0.212, 0.062]
          ],
          0.006,
          0.005,
          '#cfc7b6',
          { per: 1 }
        )
      );
    });
  }
  M(b, () =>
    b.tube(
      [
        [0.44, 1.12, 0.03],
        [0.36, 1.1, 0.05],
        [0.26, 0.85, 0.02],
        [0.2, 0.62, -0.06],
        [0.12, 0.56, -0.14]
      ],
      0.011,
      0.011,
      '#3a302a',
      { per: few(b, 4, 2, 1) }
    )
  );
  tuftOf(b, 1.62, 0, 0.05, 10, 0.3);
  tuftOf(b, 0.52, 0, 0.06, 8, 0.24);
  tuftOf(b, -0.3, 0, -0.1, 7, 0.2);
  b.post(0.32, 0.6);
  b.post(0.1, 1.7, 0.5, -0.05);
  b.post(0.1, 1.7, 1.6, -0.05);
};
// a slice of a branch with a number burnt and painted in it
export const tag = (b, n) => {
  on(b, [0, -0.145, 0], FRONT, () =>
    limb(
      b,
      [
        [0, -0.02, 0],
        [0, 0, 0],
        [0, 0.02, 0]
      ],
      v => 0.132 * (1 - 0.05 * Math.abs(v * 2 - 1)),
      BARK[0],
      {
        n: few(b, 26, 15, 9),
        m: 2,
        cut: 1,
        rough: 0.05,
        pale: '#e8c890',
        grain: '#c99a5c',
        rings: few(b, [0.45, 0.68, 0.9], [0.8], [])
      }
    )
  );
  for (const a of [0, Math.PI])
    on(b, [0, 0, 0], [0, a, 0], () =>
      carve(b, n, -0.062, -0.222, 0.155, 0.124, 0.018, '#b8281c', 0.027, {
        back: [0.026, '#3a1a16'],
        flat: few(b, 0, 1, 1),
        thick: 0.01
      })
    );
  C(b, () =>
    b.tube(
      [
        [-0.02, -0.06, 0.024],
        [-0.014, -0.02, 0.016],
        [0, 0.0, 0],
        [0.014, -0.02, -0.016],
        [0.018, -0.06, -0.024]
      ],
      0.006,
      0.006,
      '#c9ad7c',
      { per: few(b, 3, 1, 1) }
    )
  );
  M(b, () => b.cyl(0.012, 0.012, 0.052, '#57483f', 0, -0.052, 0, FRONT, { seg: 8 }));
};
// what a tag hangs from: a branch stuck in the ground, with a rag on it so that you see it from the path
export const tagPole = b => {
  limb(
    b,
    [
      [-0.01, -0.06, 0],
      [0.03, 0.5, 0.01],
      [0.0, 1.05, -0.01],
      [0.05, 1.5, 0]
    ],
    v => 0.036 - 0.014 * v,
    BARK[0],
    { rough: 0.12, cut: 2 }
  );
  limb(
    b,
    [
      [0.02, 1.36, 0],
      [0.14, 1.47, 0.03],
      [0.3, 1.52, 0.06]
    ],
    v => 0.02 - 0.008 * v,
    BARK[2],
    { rough: 0.1, cut: 2, n: 6, m: few(b, 4, 2, 1) }
  );
  limb(
    b,
    [
      [0.02, 0.9, 0],
      [-0.08, 1.0, 0.02],
      [-0.13, 1.1, 0.01]
    ],
    v => 0.014 - 0.006 * v,
    BARK[1],
    { cut: 2, n: 5, m: 2 }
  );
  C(b, () => {
    loop(b, 0.036, 0.012, '#d8542f', [0.045, 1.33, 0], FRONT, { m: few(b, 12, 8, 6) });
    hull(
      b,
      (u, v) => [
        0.05 + 0.05 * u + 0.02 * Math.sin(v * 5),
        1.33 - 0.2 * v,
        0.035 + 0.03 * u + 0.014 * Math.sin(v * 8 + u * 2)
      ],
      2,
      few(b, 6, 3, 2),
      '#d8542f',
      { open: 1, sway: 0.3 }
    );
  });
  tuftOf(b, 0.04, 0, 0.04, 8, 0.26);
};

// ---- things to use
// four of them sit in a row and look past each other. Rain has taken the edges off
export const stoneFox = (b, c) => {
  let shapes;
  const S = '#a39b8e',
    pale = hue('#c4bcae'),
    dark = hue('#5f5850'),
    ink1 = hue('#2e2824'),
    rust = hue('#c2673a'),
    lich = hue('#b9a552'),
    green = hue('#6f8a3c');
  sculpt(
    b,
    (shapes = [
      ell([0, 0.215, -0.07], [0.205, 0.215, 0.215], S, 0.08),
      cap([0, 0.3, 0], [0, 0.56, 0.045], 0.15, 0.1, S, 0.08),
      ell([0, 0.735, 0.05], [0.168, 0.135, 0.145], S, 0.05),
      ell([0, 0.685, 0.175], [0.072, 0.055, 0.1], S, 0.05),
      ell([0, 0.7, 0.275], [0.03, 0.024, 0.026], '#4a423c', 0.014),
      ...both([
        // cheeks with a ruff, ears with a hollow, haunch, foreleg and paws
        cap([0.08, 0.68, 0.06], [0.185, 0.645, 0.005], 0.07, 0.018, S, 0.04),
        cap([0.095, 0.82, 0.03], [0.145, 0.985, 0.0], 0.058, 0.016, S, 0.03, { flat: 1 }),
        cap([0.108, 0.86, 0.085], [0.143, 0.96, 0.045], 0.03, 0.008, '#6a6058', 0.014, { cut: 1 }),
        ell([0.155, 0.17, -0.05], [0.095, 0.155, 0.16], S, 0.04),
        cap([0.085, 0.4, 0.09], [0.088, 0.07, 0.165], 0.062, 0.048, S, 0.04),
        ell([0.09, 0.035, 0.2], [0.06, 0.042, 0.085], S, 0.025),
        ell([0.175, 0.035, 0.085], [0.058, 0.04, 0.095], S, 0.025)
      ]),
      ...chain(
        [
          [0.05, 0.1, -0.24],
          [0.25, 0.085, -0.22],
          [0.335, 0.09, -0.02],
          [0.27, 0.085, 0.17],
          [0.15, 0.075, 0.255]
        ],
        [0.055, 0.085, 0.092, 0.075, 0.02],
        S,
        0.04
      )
    ]),
    few(b, 0.021, 0.0225, 0.05),
    {
      box: [-0.34, -0.03, -0.36, 0.46, 1.03, 0.36],
      mt: MT.STONE,
      bump: (x, y, z) =>
        0.002 * Math.sin(y * 62 + Math.sin(x * 30) * 1.4 + z * 8) * sm(0.66, 0.5, y) * (z > 0.02 ? 1 : 0.5),
      paint: (p, n, q) => {
        const f = fleck(p[0] * 4 + 1, p[1] * 4, p[2] * 4),
          x = Math.abs(p[0]),
          // the line of an eye that is shut, and what the ears and the nose have kept of their colour
          eye = Math.hypot((x - 0.08) * 0.28, p[1] - (0.757 - 14 * (x - 0.08) ** 2)) + (p[2] < 0.1 ? 1 : 0);
        blend(q, pale, 0.5 * sm(0.1, 1, n.y) + 0.35 * sm(0.3, 1.1, f));
        blend(q, dark, 0.5 * sm(-0.2, -0.9, n.y));
        blend(q, lich, 0.55 * sm(0.95, 1.25, fleck(p[0] * 8 + 3, p[1] * 7, p[2] * 8 + 1)));
        blend(q, green, 0.85 * sm(0.45, 0.95, n.y + 0.25 * f) * sm(-0.02, -0.14, p[2]));
        blend(q, green, 0.6 * sm(0.09, 0.0, p[1] + 0.03 * f));
        blend(q, ink1, 0.45 * sm(0.03, 0.012, eye));
        blend(q, ink1, 0.9 * sm(0.262, 0.272, p[2]) * sm(0.67, 0.68, p[1]));
        blend(q, ink1, 0.6 * sm(0.0055, 0.002, Math.abs(p[1] - 0.668 + 0.05 * x)) * sm(0.19, 0.22, p[2]));
        blend(q, rust, 0.34 * sm(0.5, -0.4, f) * sm(0.6, 0.72, p[1]) * sm(0.2, 0.1, p[2] + 0.4 * x));
      }
    }
  );
  // eyes that are shut and smile, cut deep and blackened
  const skin = field(shapes),
    dig = (s, L, r) =>
      N(b, () =>
        b.tube(
          L.map(([x, y]) => hit(skin, [0, 0.72, 0.03], [s * x, y - 0.72, 0.17], 0.0035)),
          r * 1.15,
          r * 0.7,
          '#2e2824',
          { per: few(b, 3, 2, 1) }
        )
      );
  for (const s of [-1, 1]) {
    dig(
      s,
      [
        [0.045, 0.742],
        [0.066, 0.768],
        [0.096, 0.772],
        [0.126, 0.75]
      ],
      0.0088
    );
    dig(
      s,
      [
        [0.126, 0.75],
        [0.142, 0.756]
      ],
      0.006
    );
    for (let i = 0; i < few(b, 3, 2, 0); i++)
      bead(
        b,
        hit(skin, [0, 0.69, 0.1], [s * (0.07 + i * 0.022), -0.012 - 0.016 * (i % 2), 0.12], 0),
        0.0055,
        '#4a423c'
      );
  }
  // each wears a knitted collar with its own colour and a tin tag
  C(b, () => {
    const n = few(b, 26, 14, 9);
    on(b, [0, 0.565, 0.045], [0.16, 0, 0], () => {
      turned(
        b,
        [
          [0.118, -0.034],
          [0.146, -0.026],
          [0.15, 0.0],
          [0.142, 0.026],
          [0.11, 0.034]
        ],
        (u, v) => (v > 0.3 && v < 0.7 && Math.floor(u * n) % 4 === 0 ? '#f4ead2' : c),
        n,
        { wob: a => 1 + 0.02 * (Math.round((a / TAU) * n) % 2) }
      );
    });
  });
  M(b, () => {
    on(b, [0, 0.515, 0.19], [0.15, 0, 0], () => {
      loop(b, 0.014, 0.004, '#cfc7b6', [0, 0.012, 0], [0, Math.PI / 2, 0], { m: 9 });
      b.cyl(0.032, 0.034, 0.01, '#dba84c', 0, -0.03, 0.004, FRONT, { seg: few(b, 16, 10, 7) });
    });
  });
};
// a toy block that is glad to see you, from every side
export const cubeling = (b, c) => {
  const lo = new THREE.Color(c).multiplyScalar(0.72).getStyle(),
    hi = new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.28).getStyle(),
    s = 0.18,
    n = few(b, 28, 16, 8),
    p4 = (t, e) => Math.sign(t) * Math.abs(t) ** e;
  // rounded at every edge, where the paint has gone first
  P(b, () =>
    hull(
      b,
      (u, v) => {
        const a = u * TAU + Math.PI / 4,
          e = (v - 0.5) * Math.PI,
          k = Math.abs(Math.cos(e)) ** 0.16 * (v === 0 || v === 1 ? 0 : 1);
        const R = 1 / (Math.abs(Math.cos(a)) ** 9 + Math.abs(Math.sin(a)) ** 9) ** (1 / 9);
        return [Math.cos(a) * R * s * k, s + p4(Math.sin(e), 0.2) * s, Math.sin(a) * R * s * k];
      },
      n,
      few(b, 12, 8, 5),
      (u, v) => (v < 0.17 || v > 0.9 ? lo : c),
      { vary: 0.03 }
    )
  );
  for (let i = 0; i < 4; i++)
    on(b, [0, s, 0], [0, (i * Math.PI) / 2, 0], () =>
      P(b, () => {
        const z = s + 0.001,
          arc = (r, a0, a1, m) =>
            Array.from({ length: m + 1 }, (_, k) => [
              Math.cos(a0 + ((a1 - a0) * k) / m) * r,
              Math.sin(a0 + ((a1 - a0) * k) / m) * r
            ]);
        b.add(new THREE.CircleGeometry(0.135, few(b, 26, 16, 10)), hi, [0, 0, z], [0, 0, 0], [1, 1, 1], 0, 0, 0.02);
        band(b, arc(0.133, 0, TAU, few(b, 26, 16, 10)), 0.0085, z, z + 0.006, '#3a1a2c', { flat: few(b, 0, 1, 1) });
        // one open mouth, one shut, one with a tooth, one that whistles
        if (i === 1) {
          plate(
            b,
            [...arc(0.075, Math.PI + 0.2, TAU - 0.2, 9), [0.05, -0.012], [-0.05, -0.012]],
            z + 0.001,
            z + 0.005,
            '#5a1a2c'
          );
          plate(b, oval(0, -0.055, 0.034, 0.014, 10), z + 0.005, z + 0.008, '#e8705a');
        } else
          band(
            b,
            arc(i === 3 ? 0.06 : 0.076, Math.PI + 0.3, TAU - 0.3, few(b, 12, 7, 5)),
            0.0095,
            z,
            z + 0.007,
            '#3a1a2c',
            { flat: few(b, 0, 1, 1) }
          );
        if (i === 2)
          plate(
            b,
            [
              [0.005, -0.088],
              [0.03, -0.083],
              [0.028, -0.062],
              [0.006, -0.066]
            ],
            z + 0.006,
            z + 0.011,
            '#fff8e6'
          );
        for (const k of [-1, 1]) {
          if (i === 3 && k > 0)
            band(
              b,
              [
                [0.03, 0.035],
                [0.047, 0.052],
                [0.066, 0.036]
              ],
              0.0085,
              z,
              z + 0.007,
              '#3a1a2c',
              { flat: few(b, 0, 1, 1) }
            );
          else {
            plate(b, oval(k * 0.045, 0.04, 0.0165, 0.033, few(b, 14, 9, 6)), z + 0.001, z + 0.008, '#3a1a2c');
            b.add(
              new THREE.CircleGeometry(0.0065, few(b, 9, 6, 4)),
              '#ffffff',
              [k * 0.045 + 0.005, 0.054, z + 0.0095],
              [0, 0, 0],
              [1, 1, 1],
              0,
              0.5,
              0
            );
          }
          b.add(
            new THREE.CircleGeometry(0.018, few(b, 12, 8, 6)),
            '#e8705a',
            [k * 0.09, -0.006, z + 0.002],
            [0, 0, 0],
            [1.2, 0.8, 1],
            0,
            0,
            0
          );
        }
      })
    );
  // and something growing on its head
  made(b, MT.LEAF, () => {
    b.tube(
      [
        [0, 0.35, 0],
        [0.006, 0.39, 0.004],
        [0, 0.425, 0]
      ],
      0.006,
      0.004,
      '#5f8a3a',
      { per: 1 }
    );
    for (const k of [-1, 1])
      hull(
        b,
        (u, v) => [
          k * (0.07 * v),
          0.42 + 0.03 * Math.sin(v * 2.4) + 0.012 * Math.abs(u * 2 - 1),
          (u - 0.5) * 0.05 * Math.sin(v * Math.PI) ** 0.7
        ],
        2,
        few(b, 5, 3, 2),
        k > 0 ? '#7fb04a' : '#6a9a3e',
        { open: 1, sway: 0.2, flip: k > 0 }
      );
  });
};
// hangs from the knot, 3.2 m down to the middle of the tyre
export const SWINGL = 3.55;
export const swing = b => {
  const L = SWINGL - 0.84;
  C(b, () => {
    // two strands laid round each other
    for (const s of few(b, [0, 1], [0, 1], [0]))
      b.tube(
        Array.from({ length: few(b, 48, 20, 6) + 1 }, (_, i, n = few(b, 48, 20, 6)) => {
          const a = i * 1.35 + s * Math.PI;
          return [Math.cos(a) * 0.015, -(i / n) * L, Math.sin(a) * 0.015];
        }),
        0.02,
        0.02,
        s ? '#b8965f' : '#d4b884',
        { per: 1 }
      );
  });
  for (const s of [-1, 1]) {
    // two strands again, from under the knot down into the lashing on the tyre
    const A = V(s * 0.02, -L + 0.03, 0),
      E = V(s * 0.37, -SWINGL + 0.285, 0),
      n = few(b, 22, 9, 3),
      side = E.clone()
        .sub(A)
        .normalize()
        .cross(V(0, 0, 1));
    for (const q of few(b, [0, 1], [0, 1], [0]))
      b.tube(
        Array.from({ length: n + 1 }, (_, i) => {
          const a = i * 1.15 + q * Math.PI,
            r = few(b, 0.012, 0.012, 0);
          return A.clone()
            .lerp(E, i / n)
            .addScaledVector(side, Math.cos(a) * r)
            .add(V(0, 0, Math.sin(a) * r))
            .toArray();
        }),
        0.016,
        0.016,
        q ? '#b8965f' : '#d4b884',
        { per: 1 }
      );
    C(b, () => b.blob(0.036, '#c9ad7c', E.x, E.y, 0, [1, 0.85, 1.1]));
    // where it goes round the tyre
    on(b, [s * 0.285, -SWINGL + 0.225, 0], [0, 0, -s * 0.9], () =>
      C(b, () => {
        for (const k of [-1, 1])
          loop(
            b,
            0.115,
            0.019,
            k > 0 ? '#c9ad7c' : '#bda06c',
            [0, 0, 0].map((v, i) => (i === 0 ? k * 0.02 : v)),
            [0, Math.PI / 2, 0],
            { m: few(b, 18, 10, 7), s: [1, 0.95, 1] }
          );
      })
    );
  }
  // the knot: turns of rope pulled tight, none quite level
  C(b, () => {
    for (let i = 0; i < few(b, 7, 5, 3); i++)
      loop(
        b,
        0.042 + 0.005 * Math.sin(i * 1.3 + 0.6),
        0.019,
        i % 2 ? '#b8965f' : '#d4b884',
        [0.003 * Math.sin(i * 2.1), -L - 0.005 + i * 0.031, 0],
        [Math.PI / 2 + 0.09 * Math.sin(i * 1.9), 0.06 * Math.cos(i * 2.7), 0],
        { m: few(b, 20, 12, 7) }
      );
    b.blob(0.043, '#b8965f', 0, -L - 0.005, 0, [1, 0.7, 1]);
  });
  tyre4(b, 0, -SWINGL, 0, [0, 0, 0], 0.44, 0.2, '#e0a53a');
  // a cushion tied in the bottom of it, and ribbons
  pad(b, 0.42, 0.1, 0.28, [0, -SWINGL - 0.235, 0], [0, 0, 0], '#c8503a', { sag: 0.02, e: 0.7 });
  C(b, () => {
    for (const [x, c, l] of [
      [-0.02, '#2f8f88', 0.34],
      [0.025, '#d8542f', 0.26],
      [0, '#f0b83a', 0.3]
    ])
      hull(
        b,
        (u, v) => [
          x + (u - 0.5) * 0.035 + 0.03 * Math.sin(v * 4 + x * 60),
          -L - 0.02 - l * v,
          0.05 + 0.03 * Math.sin(v * 5 + x * 90)
        ],
        1,
        few(b, 6, 3, 2),
        c,
        { open: 1, sway: 0.3 }
      );
  });
};
export const marshmallow = b => {
  limb(
    b,
    [
      [0, 0, 0],
      [0.006, 0.008, 0.4],
      [-0.004, -0.004, 0.8],
      [0, 0, 1.17]
    ],
    v => 0.014 - 0.007 * v,
    (u, v) => (v > 0.8 ? '#d9b07c' : '#7a5a40'),
    { rough: 0.12, n: 6, m: few(b, 8, 4, 2), cut: 1, rings: [] }
  );
  if (!lite(b))
    limb(
      b,
      [
        [0, 0, 0.3],
        [0.03, 0.03, 0.38]
      ],
      0.007,
      '#7a5a40',
      { n: 5, m: 2, cut: 2, rings: [] }
    );
};
// the marshmallow itself, toasted by how much: 0 white, 1 golden, 2 burnt. It sits on the end of the stick
export const MALLOW = 1.085;
export const mallow = (b, d) =>
  N(b, () =>
    hull(
      b,
      (u, v) => {
        const a = u * TAU,
          R = [
            [0.004, -0.056],
            [0.036, -0.056],
            [0.052, -0.045],
            [0.0575, -0.024],
            [0.0555, 0],
            [0.058, 0.024],
            [0.053, 0.046],
            [0.036, 0.057],
            [0.004, 0.056]
          ],
          i = Math.min(7, Math.floor(v * 8)),
          [r, y] = [0, 1].map(k => R[i][k] + (R[i + 1][k] - R[i][k]) * (v * 8 - i)),
          // it blisters when it burns, and sags when it is warm
          w = 1 + 0.03 * Math.sin(a * 3) + (d > 1 ? 0.07 * Math.sin(a * 7 + v * 11) : 0);
        return [Math.cos(a) * r * w * 1.25, Math.sin(a) * r * w * 1.25 * (Math.sin(a) < 0 ? 1 + 0.1 * d : 1), y * 1.25];
      },
      few(b, 30, 16, 8),
      16,
      (u, v) => {
        const e = Math.abs(v - 0.5) * 2,
          t = 0.5 + 0.3 * Math.sin(u * 19 + v * 7) + 0.2 * Math.sin(u * 44 - v * 15) + 0.35 * e * e,
          [lo, hi] = [
            ['#d9cfc0', '#cdbfa8'],
            ['#d08a3c', '#8a4a1c'],
            ['#2a1c16', '#120d0b']
          ][d];
        return new THREE.Color(lo).lerp(new THREE.Color(hi), Math.min(1, Math.max(0, t))).getStyle();
      },
      { vary: 0.02 }
    )
  );
// stones round a fire that is not lit yet, and the wood for it
export const pit = b => {
  for (let i = 0; i < 11; i++) {
    const a = (i * TAU) / 11;
    stone(
      b,
      0.16 + (i % 3) * 0.025,
      [Math.cos(a) * 0.66, 0.06, Math.sin(a) * 0.66],
      [1, 0.8 + 0.1 * (i % 2), 1.1],
      ['#8d877c', '#a39b8e', '#77716a'][i % 3]
    );
  }
  made(b, MT.CLOTH, () =>
    hull(
      b,
      // a bed of ash, heaped in the middle, trodden and raked by everybody who tried
      (u, v) => {
        const a = u * TAU,
          r = (0.62 + 0.03 * Math.sin(a * 5 + 1)) * (1 - v);
        return [
          Math.cos(a) * r,
          0.022 +
            0.075 * Math.exp(-(r * r) / 0.07) +
            (1 - v) * (0.012 * Math.sin(r * 31 + a * 2) * Math.cos(a * 5) + 0.008 * Math.sin(a * 9 - r * 17)),
          Math.sin(a) * r
        ];
      },
      few(b, 40, 20, 9),
      few(b, 12, 6, 2),
      ashes,
      { vary: 0.02 }
    )
  );
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 + 0.3,
      c = Math.cos(a),
      s = Math.sin(a);
    limb(
      b,
      [
        [c * 0.46, 0.05, s * 0.46],
        [c * 0.22, 0.2, s * 0.22],
        [c * 0.02, 0.4 + 0.03 * (i % 2), s * 0.02]
      ],
      v => 0.062 - 0.014 * v,
      charred(BARK[i % 3], 0.5),
      // dry wood: nothing grows on it
      { cut: 1, rough: 0.16, n: few(b, 16, 8, 5), m: few(b, 16, 6, 2), mt: MT.CLOTH, vary: 0.05, pale: '#3a2c25' }
    );
  }
  // burnt ends and crumbs of coal between them
  if (!lite(b))
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = 0.16 + 0.036 * i;
      P(b, () =>
        b.blob(
          0.03 + 0.008 * (i % 3),
          i % 3 ? '#2a2321' : '#8f8780',
          Math.cos(a) * r,
          0.05 + 0.05 * Math.exp(-(r * r) / 0.07),
          Math.sin(a) * r,
          [1.3, 0.7, 0.9]
        )
      );
    }
  // a log to sit on, flat on top from everybody who did
  limb(
    b,
    [
      [0.85, 0.13, 0.95],
      [1.18, 0.15, 0.56],
      [1.52, 0.13, 0.17]
    ],
    (v, a) => 0.155 * (1 - 0.1 * Math.exp(-(((a - Math.PI / 2) / 0.5) ** 2))),
    BARK[0],
    { cut: 1, rough: 0.07, n: few(b, 18, 10, 7), m: few(b, 9, 4, 2) }
  );
};
// the door of the fox house. It hangs on x = 0
export const foxDoor = b => {
  W(b, () => {
    for (let i = 0; i < 5; i++)
      b.box(
        0.236,
        2.04 - 0.02 * (i % 2),
        0.055,
        ['#3f6f5a', '#386350', '#467a63'][i % 3],
        0.12 + i * 0.243,
        1.02,
        0,
        [0, 0, 0],
        { vary: 0.07 }
      );
    for (const y of [0.35, 1.72]) b.box(1.14, 0.12, 0.05, '#2f5544', 0.61, y, 0.045);
    board(b, [0.14, 0.44, 0.045], [1.06, 1.18, 0.045], 0.12, 0.045, '#2f5544');
  });
  M(b, () => {
    for (const y of [0.35, 1.72]) {
      plate(
        b,
        [
          [0, y - 0.035],
          [0.46, y - 0.022],
          [0.55, y - 0.045],
          [0.6, y],
          [0.55, y + 0.045],
          [0.46, y + 0.022],
          [0, y + 0.035]
        ],
        0.07,
        0.085,
        '#3f3a38'
      );
      b.cyl(0.026, 0.026, 0.13, '#3f3a38', 0, y, 0.05, [0, 0, 0], { seg: 9 });
    }
    b.cyl(0.05, 0.055, 0.02, '#8a5c2c', 1.08, 1.02, 0.04, FRONT, { seg: 14 });
    loop(b, 0.055, 0.012, '#e0a53a', [1.08, 0.97, 0.07], [0.15, 0, 0]);
  });
  // a round window in the shape of an eye that is nearly shut
  on(b, [0.61, 1.42, 0.03], 0, () => {
    W(b, () => loop(b, 0.15, 0.028, '#7a5038', [0, 0, 0.01], [0, 0, 0], { m: few(b, 24, 14, 10) }));
    GL(b, () => b.cyl(0.14, 0.14, 0.01, '#ffcf6a', 0, 0, 0.004, FRONT, { seg: few(b, 22, 14, 9), glow: 0.9 }));
    P(b, () => plate(b, oval(0, 0, 0.026, 0.12, few(b, 14, 9, 6)), 0.01, 0.02, '#2b1a18'));
  });
};
