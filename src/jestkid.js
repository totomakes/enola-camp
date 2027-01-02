// A kid of Jesterday: round head, big eyes, chunky shoes, the way all the kids here are built. What they wear comes from jestpeople.js.
// The eyes find you first, then the head, then the shoulders follow; they breathe, blink, shift their weight, and the mouth moves when they speak.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on } from './kit.js';
import { ell, cap, chain, body, both, sculpt, hue, blend, sm, fleck } from './sculpt.js';
import { Fine, stand, ease, skinOf, onto, stroke } from './jestfolk.js';
const TAU = Math.PI * 2,
  V = (x, y, z) => new THREE.Vector3(x, y, z);
export const HIP = 0.6, // the torso turns here
  NECK = 0.452, // the head sits this far above the hips
  SH = [0.195, 0.345, 0], // a shoulder, from the hips
  EYE = [0.112, 0.25, 0.178],
  ER = 0.086,
  EYEH = 1.2;
const near = (p, q, r) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / r;
// ---- the bare head, all but the eyes. o: skin, dark, blush, freckles, ears, smile [[x, y], ...]
export const porthole = (x, y, rx, ry, z0, col, k = 0.012) => ({
  col,
  k,
  cut: 1,
  f: (X, Y, Z) => {
    const a = Math.hypot((X - x) / rx, (Y - y) / ry);
    return Math.max((a - 1) * Math.min(rx, ry), z0 - Z);
  }
});
export const headShapes = o => [
  ell([0, 0.3, -0.015], [0.288, 0.272, 0.272], o.skin, 0.06),
  ell([0, 0.165, 0.035], [0.232, 0.155, 0.198], o.skin, 0.08),
  both([ell([0.135, 0.135, 0.128], [0.088, 0.072, 0.082], o.skin, 0.05)]),
  ell([0, 0.06, 0.13], [0.07, 0.05, 0.06], o.skin, 0.05),
  both([ell([EYE[0], EYE[1], EYE[2] + 0.1], [0.082, 0.098, 0.062], o.dark, 0.022, { cut: 1 })]),
  ell([0, 0.168, 0.248], [0.031, 0.025, 0.03], o.skin, 0.022),
  o.ears === 0
    ? []
    : both([
        ell([0.288, 0.215, -0.02], [0.034, 0.074, 0.055], o.skin, 0.022, { rot: [0, 0.35, -0.12] }),
        ell([0.318, 0.215, -0.006], [0.02, 0.046, 0.032], o.dark, 0.014, { cut: 1, rot: [0, 0.35, -0.12] })
      ])
];
export const face = (b, o) => {
  const S = headShapes(o),
    F = skinOf(S),
    dk = hue(o.dark),
    bl = hue(o.blush);
  sculpt(b, S, 0.0185, {
    grain: 0.3,
    box: [-0.37, -0.02, -0.32, 0.37, 0.61, 0.32],
    safe: 7,
    paint: (p, n, c) => {
      const m = [Math.abs(p[0]), p[1], p[2]];
      blend(c, bl, 0.62 * (1 - sm(0.25, 1.05, near(m, [0.172, 0.142, 0.175], 0.068))));
      blend(c, bl, 0.4 * (1 - sm(0.2, 1.1, near(m, [0, 0.168, 0.28], 0.032))));
      blend(c, dk, 0.5 * sm(-0.25, -0.95, n.y) + 0.25 * sm(1.1, 1.7, fleck(p[0] * 9, p[1] * 9, p[2] * 9)));
      blend(c, hue('#ffffff'), 0.12 * sm(0.5, 1, n.y));
      if (o.shade) blend(c, dk, o.shade * sm(0.36, 0.52, p[1] + 0.45 * Math.abs(p[0])));
    }
  });
  const f = onto(F, [0, 0, 0.5], [0, 0, -1]);
  b.mt = 1;
  // mouth: one brush stroke with a dimple at each end
  const M = o.smile;
  stroke(b, f, M, o.lip ?? 0.0145, o.mouth || '#7a2c3c', { n: 20, m: 2, lift: 0.0035 });
  for (const q of [M[0], M[M.length - 1]])
    b.blob(0.0062, o.dark, ...f(q[0], q[1], 0.0005), [1, 1, 0.5], { vary: 0, rough: 0 });
  if (o.tooth) {
    const t = o.tooth;
    b.blob(0.0095, '#fff7e6', ...f(t[0], t[1], 0.003), [1, 1.05, 0.5], { vary: 0, rough: 0 });
  }
  for (const [x, y, r = 0.0068] of o.freckles || [])
    b.blob(r, o.fcol || o.dark, ...f(x, y, 0.0005), [1, 1, 0.35], { vary: 0, rough: 0 });
  // brows, thick and soft, each with a mood of its own
  b.mt = 5;
  for (const s of [-1, 1]) {
    const [l, h, t, w = 0.013] = o.brows[s < 0 ? 0 : 1],
      P = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      P.push(f(s * (0.058 + u * l), h + 0.03 * Math.sin(u * 2.9) + t * (u - 0.5), 0.004));
    }
    b.tube(P.slice(0, 5).reverse(), w, w * 0.72, o.brow, { per: 2, seg: 9 });
    b.tube(P.slice(4), w, w * 0.4, o.brow, { per: 2, seg: 9 });
    b.blob(w * 0.72, o.brow, ...P[0], [1, 1, 1], { vary: 0, rough: 0 });
  }
  return F;
};
// ---- a hand: wrist at 0, fingers along +y, palm towards +z, thumb on the side t. curl: 0 open, 1 a fist round something
export const hand = (b, t, curl, col, dark, o = {}) => {
  const S = [
    ell([0, 0.052, 0], [0.05, 0.052, 0.029], col, 0.025),
    cap([0, -0.03, 0], [0, 0.03, 0], 0.033, 0.036, col, 0.02)
  ];
  const spread = o.spread ?? 0.12;
  for (const [i, l] of [
    [-1, 0.034],
    [0, 0.038],
    [1, 0.033]
  ]) {
    const P = [[i * 0.032, 0.085, 0.002]];
    let g = curl * 0.55,
      q = P[0];
    for (let k = 0; k < 3; k++) {
      const L = l * (1 - k * 0.13);
      q = [q[0] + i * spread * L * (1 - curl), q[1] + Math.cos(g) * L, q[2] + Math.sin(g) * L];
      P.push(q);
      g += 0.14 + curl * 1.12;
    }
    S.push(chain(P, [0.0205, 0.0195, 0.0185, 0.0165], col, 0.009));
  }
  S.push(
    chain(
      [
        [t * 0.03, 0.02, 0.006],
        [t * (0.066 - curl * 0.01), 0.052, 0.018 + curl * 0.018],
        [t * (0.082 - curl * 0.05), 0.084 - curl * 0.004, 0.026 + curl * 0.045]
      ],
      [0.022, 0.0195, 0.0165],
      col,
      0.014
    )
  );
  sculpt(b, S, 0.0115, {
    grain: 0.3,
    box: [-0.13, -0.075, -0.05, 0.13, 0.225, 0.14],
    safe: 7,
    paint: (p, n, c) => blend(c, hue(dark), 0.45 * sm(0.2, 0.95, n.z) + 0.2 * sm(0.1, 0.18, p[1]))
  });
};
// look along d with the palm towards n, at p
export const frame = (p, d, n) => {
  const Y = V(...d).normalize(),
    X = Y.clone()
      .cross(V(...n))
      .normalize(),
    Z = X.clone().cross(Y);
  return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(...p);
};
export const within = (b, m, fn) => {
  const g = b.m;
  b.m = g ? g.clone().multiply(m) : m;
  fn();
  b.m = g;
};
// ---- a shoe: thick sole, round toe cap, tongue, laces. o: col, toe, sole, lace, high
export const shoe = (b, x, turn, o) =>
  on(b, [x, 0, 0.015], turn, () => {
    sculpt(
      b,
      [
        body(
          [
            [-0.125, 0.045, 0.05, 0.004],
            [-0.1, 0.074, 0.056, -0.002],
            [0, 0.08, 0.054, 0],
            [0.1, 0.094, 0.058, 0],
            [0.17, 0.084, 0.066, 0.004],
            [0.208, 0.046, 0.066, 0.02]
          ],
          o.sole,
          0.008,
          { pw: 3.4 }
        )
      ],
      0.019,
      {
        box: [-0.13, -0.03, -0.17, 0.13, 0.1, 0.25],
        mt: 8,
        safe: 7,
        bump: (x, y, z) => (y < 0.024 ? 0.0022 * Math.sin(Math.atan2(x, z * 0.6) * 34) : 0),
        paint: (p, n, c) => {
          if (Math.abs(p[1] - 0.035) < 0.006 && n.y < 0.5) blend(c, hue(o.stripe || o.col), 0.85);
          blend(c, hue('#4a3a30'), 0.55 * sm(0.022, 0, p[1]));
        }
      }
    );
    sculpt(
      b,
      [
        ell([0, 0.085, 0.07], [0.08, 0.072, 0.125], o.col, 0.03),
        ell([0, 0.1, -0.05], [0.073, 0.085, 0.072], o.col, 0.03),
        cap([0, 0.11, -0.035], [0, o.high ?? 0.16, -0.04], 0.07, 0.072, o.col, 0.03),
        ell([0, 0.075, 0.14], [0.082, 0.06, 0.066], o.toe, 0.006)
      ],
      0.018,
      {
        grain: 0.45,
        box: [-0.12, 0.03, -0.16, 0.12, 0.27, 0.235],
        mt: o.mt ?? 5,
        safe: 7,
        paint: (p, n, c) => blend(c, hue('#3a2620'), 0.35 * sm(1, 1.6, fleck(p[0] * 20, p[1] * 20, p[2] * 20)))
      }
    );
    b.mt = 5;
    for (let i = 0; i < 4; i++) {
      const z = 0.1 - i * 0.027,
        y = 0.146 + i * 0.011,
        w = 0.034 + i * 0.002;
      b.tube(
        [
          [-w, y - 0.007, z + 0.004],
          [0, y + 0.007, z - 0.003],
          [w, y - 0.006, z - 0.008]
        ],
        0.0062,
        0.0062,
        o.lace,
        { per: 3, seg: 6 }
      );
    }
    for (const s of [-1, 1])
      b.tube(
        [
          [0, 0.184, 0.012],
          [s * 0.032, 0.196, 0.03],
          [s * 0.045, 0.172, 0.042],
          [s * 0.012, 0.172, 0.022]
        ],
        0.0056,
        0.005,
        o.lace,
        { per: 5, seg: 6 }
      );
  });
// ---- trousers from hips to shoes, in the space of the ground. o: col, r, bottom, paint, bump, k
export const trousers = (b, o) => {
  const r = o.r ?? 0.104,
    y = o.bottom ?? 0.17;
  const S = [
    ell([0, 0.565, 0], [0.188, 0.105, 0.148], o.col, 0.05),
    both([
      chain(
        [
          [0.092, 0.52, 0],
          [0.105, 0.36, 0.014],
          [0.112, y + 0.03, -0.014]
        ],
        [0.112, r, r * (o.flare ?? 1)],
        o.col,
        0.04
      )
    ]),
    both([ell([0.112, y - 0.055, -0.014], [r * 1.2, 0.062, r * 1.2], o.col, 0.008, { cut: 1 })])
  ];
  sculpt(b, S, o.h ?? 0.024, {
    grain: 0.45,
    box: [-0.28, y - 0.03, -0.2, 0.28, 0.7, 0.2],
    mt: 5,
    safe: 7,
    bump: (x, yy, z) =>
      0.0042 * Math.sin(yy * 44 + Math.sin(Math.atan2(z, Math.abs(x) - 0.1) * 2) * 2.2) * sm(0.52, 0.3, yy) +
      0.002 * Math.sin(yy * 90 + x * 30),
    paint: o.paint
  });
  return skinOf(S);
};
export const knit = (b, y, r, rz, t, col, n = 30) => {
  // a ribbed band: cuffs, hems, collars
  b.mt = 5;
  b.add(new Ring(r, t, 8, 44), col, [0, y, 0], [Math.PI / 2, 0, 0], [1, rz / r, 1]);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      q = k => [Math.cos(a) * (r + k), 0, Math.sin(a) * (r + k) * (rz / r)];
    const p = q(t * 0.9);
    b.beam([p[0], y - t * 0.75, p[2]], [p[0], y + t * 0.75, p[2]], t * 0.16, col, { seg: 4 });
  }
};
// ---- one sleeve and its hand. s: -1 right, 1 left. o: E elbow, W wrist (from the shoulder), d, n, curl, skin, dark, sleeve {...}, prop(b)
export const arm = (b, s, o) => {
  const { E, W } = o,
    d = V(...o.W)
      .sub(V(...o.E))
      .normalize();
  if (o.sleeve) {
    const q = o.sleeve,
      R = q.r || [0.088, 0.078, 0.068],
      t = q.to ?? 0.86,
      end = E.map((v, i) => v + (W[i] - v) * t),
      S = [
        chain([[-s * 0.02, 0.005, 0], E, end], R, q.col, 0.035),
        ell([-s * 0.02, 0.0, 0], [R[0] * 1.04, R[0], R[0]], q.col, 0.03)
      ];
    if (q.more) S.push(q.more);
    const B = [0, 1, 2].map(i => Math.min(0, E[i], end[i]) - 0.15),
      T = [0, 1, 2].map(i => Math.max(0, E[i], end[i]) + 0.15);
    sculpt(b, S, 0.0215, {
      grain: 0.45,
      box: [...B, ...T],
      mt: q.mt ?? 5,
      safe: 7,
      bump: (x, y, z) => 0.0034 * Math.sin((x * d.x + y * d.y + z * d.z) * 75 + Math.sin(x * 40 + z * 33) * 0.9),
      paint: q.paint
    });
    if (q.garter)
      within(
        b,
        frame(
          E.map(v => v * 0.55),
          E,
          [0, 0, 1]
        ),
        () => {
          b.mt = 5;
          for (const y of [-0.014, 0, 0.014])
            b.add(new Ring(R[0] * 0.965, 0.0085, 7, 32), q.garter, [0, y, 0], [Math.PI / 2, 0, 0]);
        }
      );
    if (q.cuff)
      within(b, frame(end, d.toArray(), o.n), () => {
        b.mt = 5;
        b.add(new Ring(R[2] * 0.93, 0.0185, 9, 34), q.cuff, [0, 0.006, 0], [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * TAU,
            r = R[2] * 0.93 + 0.0165;
          b.beam([Math.cos(a) * r, -0.009, Math.sin(a) * r], [Math.cos(a) * r, 0.02, Math.sin(a) * r], 0.0038, q.cuff, {
            seg: 5
          });
        }
      });
  }
  // the bare part under it
  const a = o.bare ?? 0.6,
    p0 = E.map((v, i) => v + (W[i] - v) * a);
  sculpt(b, [cap(p0, W, 0.04, 0.036, o.skin, 0.01)], 0.016, {
    grain: 0.3,
    box: [0, 1, 2].map(i => Math.min(p0[i], W[i]) - 0.07).concat([0, 1, 2].map(i => Math.max(p0[i], W[i]) + 0.07)),
    safe: 7
  });
  within(b, frame(W, o.d, o.n), () => {
    hand(b, o.thumb ?? s, o.curl, o.skin, o.dark, o);
    if (o.prop) o.prop(b);
  });
};
export const bell = (b, x, y, z, r, col = '#e0ae3c') => {
  b.mt = 4;
  b.blob(r, col, x, y, z, [1, 0.95, 1], { rough: 0, vary: 0.02 });
  b.add(new Ring(r * 1.01, r * 0.1, 6, 24), '#b07f22', [x, y, z], [Math.PI / 2, 0, 0]);
  b.add(new Ring(r * 0.26, r * 0.09, 6, 14), col, [x, y + r * 1.05, z], [0, 0.5, 0]);
  b.beam([x - r * 0.5, y - r * 0.62, z + r * 0.62], [x + r * 0.5, y - r * 0.62, z + r * 0.62], r * 0.09, '#3a2a14', {
    seg: 5
  });
};
// ---- put together. o: face, iris [dark, light], lid, rest (how far the lids hang), legs(b), torso(b), head(b), right, left: arms; idle(api, dt, T, near)
// a maker that stops for breath between the parts (see paced in jestkit.js)
export function* makeKid(X, pos, o) {
  const S = stand(X, pos),
    { root } = S,
    size = o.size ?? 1,
    me = S.group(0, 0, 0),
    hip = S.group(0, HIP, 0, me),
    head = S.group(0, NECK, 0, hip),
    sight = S.group(0, EYE[1], EYE[2], head),
    seed = o.seed;
  me.scale.setScalar(size);
  sight.scale.set(1, EYEH, 1);
  const parts = [],
    draw = (n, p, fn) => parts.push([n, p, fn]);
  draw(0, me, o.legs);
  draw(1, hip, b => {
    o.torso(b);
    sculpt(b, [cap([0, 0.34, -0.01], [0, 0.52, 0], 0.088, 0.08, o.face.dark, 0.02)], 0.02, {
      box: [-0.12, 0.3, -0.14, 0.12, 0.62, 0.12],
      grain: 0.3
    });
  });
  draw(2, head, b => {
    const F = face(b, o.face);
    if (o.head) o.head(b, F);
  });
  const arms = [-1, 1].map(s => {
    const g = S.group(s * SH[0], SH[1], SH[2], hip);
    draw(4 + s, g, b => arm(b, s, { skin: o.face.skin, dark: o.face.dark, ...(s < 0 ? o.right : o.left) }));
    return g;
  });
  const eyes = [-1, 1].map(s => {
    const g = S.group(s * EYE[0], 0, 0, sight);
    draw(8 + s, g, b => {
      b.mt = 1;
      for (const [t0, t1, c] of [
        [0, 0.37, '#0e0b12'],
        [0.37, 0.5, o.iris[1]],
        [0.5, 0.64, o.iris[0]],
        [0.64, 0.7, o.iris[2] || '#20182a'],
        [0.7, Math.PI, '#fbf5ea']
      ])
        b.add(
          new THREE.SphereGeometry(ER, Build.lite ? 20 : 32, t1 > 1 ? 10 : 2, 0, TAU, t0, t1 - t0).toNonIndexed(),
          c,
          [0, 0, 0],
          [Math.PI / 2, 0, 0],
          [1, 1, 1],
          0,
          o.shine ?? 0,
          0
        );
      // two lights in every eye
      const spot = (x, y, r) =>
        b.blob(r, '#ffffff', x, y, Math.sqrt(ER * ER - x * x - y * y) + 0.0005, [1, 1, 0.3], {
          vary: 0,
          rough: 0,
          glow: 0.35
        });
      spot(-0.018, 0.024, 0.0125);
      spot(0.017, -0.016, 0.006);
    });
    return g;
  });
  // lids: both eyes on one hinge
  const lids = [1, 0].map(up => {
    const g = S.group(0, 0, 0, sight);
    draw(12 + up, g, b => {
      for (const s of [-1, 1]) {
        b.mt = 1.15;
        b.add(
          new THREE.SphereGeometry(ER + 0.0035, 24, 9, 0, TAU, 0, Math.PI / 2).toNonIndexed(),
          up ? o.lid || o.face.skin : o.face.skin,
          [s * EYE[0], 0, 0],
          [up ? 0 : Math.PI, 0, 0],
          [1, 1, 1],
          0,
          0,
          0.02
        );
        b.mt = 1;
        const r = ER + 0.004,
          n = 14;
        for (let i = 0; i < n; i++) {
          const q = k => {
            const u = 0.1 + (k / n) * (Math.PI - 0.2);
            return [s * EYE[0] + Math.cos(u) * r, 0, Math.sin(u) * r];
          };
          b.beam(q(i), q(i + 1), up ? 0.0046 : 0.0022, o.lash || '#2b1a22', { seg: 6 });
        }
        if (up)
          for (const u of o.lashes || [0.55, 0.75]) {
            const e = s > 0 ? u : Math.PI - u,
              c = Math.cos(e),
              z = Math.sin(e);
            b.beam(
              [s * EYE[0] + c * r, 0, z * r],
              [s * EYE[0] + c * (r + 0.02), 0.012, z * (r + 0.016)],
              0.0042,
              o.lash || '#2b1a22',
              { r2: 0.0012, seg: 6 }
            );
          }
      }
    });
    return g;
  });
  // the open mouth, there only while they talk
  const q0 = o.face.smile[1],
    q1 = o.face.smile[2],
    mx = (q0[0] + q1[0]) / 2,
    my = (q0[1] + q1[1]) / 2 + 0.002,
    jaw = S.group(mx, my, onto(skinOf(headShapes(o.face)), [0, 0, 0.5], [0, 0, -1])(mx, my)[2] - 0.006, head);
  draw(16, jaw, b => {
    b.mt = 1;
    b.blob(0.05, '#4a1422', 0, -0.006, 0, [1, 0.66, 0.34], { vary: 0, rough: 0 });
    b.blob(0.034, '#d9627a', 0, -0.024, 0.005, [1, 0.42, 0.4], { vary: 0, rough: 0 });
    b.blob(0.03, '#fff1dc', 0, 0.016, 0.0055, [1.1, 0.24, 0.36], { vary: 0, rough: 0 });
  });
  const extra = o.extra ? o.extra({ S, hip, head, me, arms, draw }) : null;
  for (const [n, p, fn] of parts) {
    const b = new Fine(seed + n);
    fn(b);
    yield;
    yield* S.showing(b, p);
    yield;
  }
  // ---- alive
  const c = S.w(0, 0, 0);
  let lx = 0,
    hx = 0,
    bx = 0,
    ly = 0,
    hy = 0,
    bl = 1 + (seed % 7) * 0.4,
    twice = 0,
    shut = 0,
    talk = 9,
    len = 0,
    said = -1,
    gx = 0,
    gt = 0,
    gy = 0,
    wave = 0,
    met = 0,
    mouth = 0,
    weight = 0,
    turn = 0, // the whole body, feet too: they come last, one small step at a time
    aimed = 0,
    stepT = 1,
    from = 0,
    beat = 0, // a word that gets a hand
    beatV = 0,
    beatT = 0,
    side = 0,
    lean = 0,
    nod = 9;
  const api = {
    root,
    name: o.name,
    lines: o.lines,
    spot: S.w(0, 1.2, o.reach ?? 1.35),
    solid: { x: c.x, z: c.z, hx: 0.3 * size, hz: 0.27 * size, a: pos.a || 0, y0: pos.y - 1, y1: pos.y + 1.8 * size },
    power() {},
    // the next thing they have to say, in order, and then from the top
    say() {
      said = (said + 1) % o.lines.length;
      talk = 0;
      len = Math.min(5.5, 0.9 + o.lines[said].length * 0.045);
      return o.lines[said];
    },
    parts: { me, hip, head, arms, eyes, lids, extra },
    step(dt, T, p) {
      dt = Math.min(dt, 0.1);
      const px = p ? p.x - c.x : 0,
        pz = p ? p.z - c.z : 0,
        d = p ? Math.hypot(px, pz) : 99;
      root.visible = d < 48 || !p;
      if (!root.visible) return;
      talk += dt;
      const sees = d < 9,
        speaks = talk < len,
        a = Math.atan2(px, pz) - (pos.a || 0) - turn,
        to = Math.atan2(Math.sin(a), Math.cos(a));
      // nobody there: they look about, or at what they are doing
      if ((gt -= dt) < 0) {
        gt = 1.6 + 3 * (0.5 + 0.5 * Math.sin(T * 5.3 + seed));
        const busy = Math.sin(T * 3.1 + seed) > -0.25;
        gx = busy ? (o.work?.[0] ?? 0) : Math.sin(T * 7.9 + seed) * 0.95;
        gy = busy ? (o.work?.[1] ?? 0.3) : -0.12 + 0.2 * Math.sin(T * 4.3);
        if (Math.abs(gx - lx) > 0.5 && bl > 0.4) bl = 0.2;
      }
      const back = Math.abs(to) > 2.3, // right behind them: they do not notice
        tx = sees && !back ? Math.max(-1.35, Math.min(1.35, to)) : gx,
        eyesAt = (o.size ?? 1) * 1.33,
        ty = sees && !back ? Math.max(-0.35, Math.min(0.4, Math.atan2(eyesAt - (p.h ?? 1.3), Math.max(0.6, d)))) : gy;
      lx = ease(lx, tx, dt, 11);
      ly = ease(ly, ty, dt, 9);
      hx = ease(hx, tx * 0.78, dt, 3.6);
      hy = ease(hy, ty * 0.75, dt, 3.6);
      bx = ease(bx, tx * 0.26, dt, 1.9);
      // eyes, head, chest, and only then the feet
      if (stepT >= 1) {
        const want = sees && d < 6 ? Math.max(-0.75, Math.min(0.75, turn + to)) : 0;
        if (Math.abs(want - turn) > (want ? 0.42 : 0.1) && Math.abs(hx) > (want ? 0.25 : -1)) {
          from = turn;
          aimed = want;
          stepT = 0;
        }
      } else {
        stepT = Math.min(1, stepT + dt / 0.55);
        const was = turn;
        turn = from + (aimed - from) * stepT * stepT * (3 - 2 * stepT);
        // the head stays on you while the body comes round under it
        lx -= turn - was;
        hx -= turn - was;
      }
      if (sees && !back && !met) {
        met = 1;
        wave = 1;
      } else if (d > 15) met = 0;
      wave = Math.max(0, wave - dt / 2.4);
      bl -= dt;
      if (bl < 0) {
        twice = !twice && Math.sin(T * 9.1 + seed) > 0.55 ? 1 : 0;
        bl = twice ? 0.32 : 2 + 2.6 * (0.5 + 0.5 * Math.sin(T * 7.7 + seed));
      }
      shut = ease(shut, bl < 0.17 ? 1 : 0, dt, 38);
      mouth = ease(mouth, speaks ? 0.3 + 0.7 * Math.abs(Math.sin(T * 9.3) * Math.sin(T * 5.9 + 1)) : 0, dt, 22);
      const br = Math.sin(T * 1.7 + seed),
        sw = Math.sin(T * 0.62 + seed * 1.7),
        hi = Math.sin(Math.min(1, wave * 1.3) * Math.PI) ** 0.6 || 0;
      // standing on one leg, then on the other, with a rest between
      weight = ease(weight, Math.max(-1, Math.min(1, sw * 2.2)), dt, 2);
      if (speaks) {
        if ((beatT -= dt) < 0) {
          beatT = 0.55 + 0.7 * (0.5 + 0.5 * Math.sin(T * 12.7 + seed));
          beatV += 7;
          side = Math.sin(T * 6.1 + seed) > 0 ? 1 : 0;
          if (Math.sin(T * 4.9) > 0.2) nod = 0;
        }
      } else beatT = 0.15;
      beatV += (-beat * 90 - beatV * 11) * dt;
      beat += beatV * dt;
      nod += dt;
      const nd = nod < 0.5 ? Math.sin((nod / 0.5) * Math.PI) : 0,
        stp = Math.sin(stepT * Math.PI);
      lean = ease(lean, speaks ? 1 : 0, dt, 4);
      me.rotation.y = turn;
      me.position.y = Math.abs(Math.sin(stepT * TAU)) * 0.016;
      hip.position.set(weight * 0.024, HIP + br * 0.0035 + (speaks ? 0.006 * Math.abs(Math.sin(T * 4.6)) : 0), 0);
      hip.rotation.set(
        0.02 + br * 0.009 + lean * 0.035 + beat * 0.05,
        bx + beat * (side ? 0.1 : -0.1),
        -weight * 0.045 + stp * 0.03 * Math.sign(aimed - from || 1)
      );
      head.rotation.set(
        hy + br * 0.012 + nd * 0.16 - beat * 0.06 + hi * 0.07 * Math.sin(T * 7),
        hx - bx,
        (o.tilt ?? 0) +
          weight * 0.055 +
          lean * 0.05 * (side ? 1 : -1) * Math.min(1, Math.abs(beat) * 3) +
          (sees ? 0.05 * Math.sin(T * 0.8 + seed) : 0)
      );
      const gz = Math.max(-0.52, Math.min(0.52, lx - hx));
      for (const e of eyes) e.rotation.set(Math.max(-0.3, Math.min(0.3, ly - hy + 0.02)), gz, 0);
      const rest = o.rest ?? 0;
      lids[0].rotation.x = -0.74 + rest + (1.14 - rest) * shut + 0.3 * Math.max(0, ly - hy) + hi * -0.06;
      lids[1].rotation.x = 0.72 - shut * 0.34 - hi * 0.14 - (speaks ? 0.05 : 0);
      jaw.scale.set(0.7 + 0.3 * mouth, Math.max(0.001, mouth), Math.max(0.001, Math.min(1, mouth * 3)));
      jaw.visible = mouth > 0.02;
      const q = { T, dt, br, sw: weight, hi, sees, speaks, arms, extra, d };
      arms[0].rotation.set(-0.015 * br, 0, -0.02 + 0.02 * weight);
      arms[1].rotation.set(0.015 * br, 0, 0.02 + 0.02 * weight);
      if (o.idle) o.idle(q);
      // the hand that is free talks along; a hand that holds something only lifts a little
      const g0 = o.hold?.[0] ?? 0.35,
        g1 = o.hold?.[1] ?? 0.35;
      arms[0].rotation.x -= (lean * 0.1 + beat * (side ? 0.35 : 1)) * g0 + br * 0.012;
      arms[1].rotation.x -= (lean * 0.1 + beat * (side ? 1 : 0.35)) * g1 + br * 0.012;
      arms[0].rotation.z -= Math.max(0, beat) * (side ? 0 : 0.5) * g0;
      arms[1].rotation.z += Math.max(0, beat) * (side ? 0.5 : 0) * g1;
    },
    draw(dot, T) {
      if (root.visible && o.draw) o.draw(dot, T, api.parts, S);
    }
  };
  api.step(0.016, 0);
  return api;
}
