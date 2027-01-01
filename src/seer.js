// Jesterday's fortune teller: a red cabinet with a carved crest, cracked glass, and a wax head in a turban that still turns to look at you.
import { paced } from './jestkit.js';
import * as THREE from 'three';
import { Build } from './models.js';
import { clothing, moss, plate } from './kit.js';
import { at } from './trim.js';
import { makeSeerDoll } from './seerdoll.js';
import { ell, sculpted, hue, blend, sm } from './sculpt.js';
const TAU = Math.PI * 2,
  RED = '#a83a40',
  OAK = '#7a4a30',
  GOLD = '#c9962c';
// what it says. Old carnival talk, and a few true hints
export const FORTUNES = [
  'Seven things sleep here. Wake one and something starts to turn.',
  'Somebody small will pedal, and a market will open its eyes.',
  'The water never stopped. It is only waiting for a wheel.',
  'A bell rings for the patient hand, not for the strong one.',
  'Five tin ducks fell in one song once. I saw the ears on the kid who did it.',
  'Go behind the big tent when it gets loud. The trees are still talking.',
  'You will find a cap where you did not look. You will look there again.',
  'There is a horse missing. It left on a bicycle.',
  'A robot is missing its body. Be kind to it.',
  'When the last light is up, something far away will finally hear us.'
];
function* seerSteps(X, { x, z, y, a = 0 }) {
  const mat = X.mat || X.W.lit,
    root = new THREE.Group(),
    W = 0.62,
    show = function* (b, p) {
      const m = new THREE.Mesh((yield* b.finishing()).geo, mat);
      m.castShadow = true;
      m.userData.always = true;
      p.add(m);
      return m;
    };
  root.position.set(x, y, z);
  root.rotation.y = a;
  {
    const b = new Build(9831);
    b.mt = 7;
    // plinth, the red body with framed panels, and the sill
    b.box(W * 2 + 0.16, 0.16, W * 2 + 0.16, OAK, 0, 0.04, 0);
    b.box(W * 2, 0.98, W * 2, RED, 0, 0.58, 0, [0, 0, 0], { vary: 0.04 });
    for (let k = 0; k < 4; k++)
      at(b, 0, 0, 0, (k * TAU) / 4, () => {
        for (const s of [-1, 1]) b.box(0.11, 2.1, 0.11, OAK, s * (W - 0.02), 1.13, W - 0.02);
        for (const q of [0.17, 1.02]) b.box(W * 2, 0.1, 0.06, OAK, 0, q, W + 0.01);
        b.mt = 4;
        for (const s of [-1, 1])
          b.beam([s * 0.44, 0.3, W + 0.015], [s * 0.44, 0.9, W + 0.015], 0.012, GOLD, { seg: 6 });
        for (const q of [0.3, 0.9]) b.beam([-0.44, q, W + 0.015], [0.44, q, W + 0.015], 0.012, GOLD, { seg: 6 });
        b.mt = 7;
        const O = [];
        for (let i = 0; i < 24; i++) {
          const u = (i / 24) * TAU,
            R = 0.13 + 0.05 * Math.cos(u * 4);
          O.push([Math.cos(u) * R * 1.5, 0.6 + Math.sin(u) * R]);
        }
        if (k) plate(b, O, W + 0.005, W + 0.025, GOLD, { bevel: 0.006 });
        b.box(W * 2 + 0.02, 0.12, 0.12, OAK, 0, 2.17, W - 0.02);
      });
    yield;
    b.box(W * 2 - 0.1, 0.05, W * 2 - 0.1, '#3b2636', 0, 1.1, 0);
    // the sloping panel with its slot and its button
    b.box(W * 2 - 0.16, 0.07, 0.36, OAK, 0, 1.06, W + 0.16, [0.42, 0, 0]);
    b.mt = 4;
    b.box(0.34, 0.02, 0.15, '#3a3634', -0.2, 1.11, W + 0.16, [0.42, 0, 0]);
    b.box(0.22, 0.025, 0.035, GOLD, -0.2, 1.125, W + 0.16, [0.42, 0, 0]);
    b.cyl(0.055, 0.06, 0.05, GOLD, 0.3, 1.11, W + 0.17, [0.42, 0, 0], { seg: 20 });
    b.box(0.24, 0.1, 0.03, '#3a3634', 0.1, 0.74, W + 0.03);
    // low hipped roof and the carved crest in front
    b.mt = 7;
    b.add(
      new THREE.ConeGeometry(1.03, 0.34, 4, 1).toNonIndexed(),
      '#8a5f45',
      [0, 2.4, 0],
      [0, Math.PI / 4, 0],
      [1, 1, 1],
      0,
      0,
      0.06
    );
    yield;
    b.box(W * 2 + 0.2, 0.06, W * 2 + 0.2, OAK, 0, 2.24, 0);
    const C = [
      [-0.66, 2.16],
      [0.66, 2.16]
    ];
    for (let i = 0; i <= 30; i++) {
      const u = 1 - (i / 30) * 2;
      C.push([u * 0.66, 2.34 + 0.2 * Math.exp(-((u / 0.36) ** 2)) + 0.07 * Math.cos(u * 7.5)]);
    }
    yield;
    plate(b, C, W + 0.05, W + 0.11, RED, { bevel: 0.012 });
    b.mt = 4;
    for (let i = 0; i < 16; i++) {
      const u = (i / 15) * 2 - 1;
      b.blob(
        0.022,
        GOLD,
        u * 0.58,
        2.3 + 0.17 * Math.exp(-((u / 0.36) ** 2)) + 0.06 * Math.cos(u * 7.5),
        W + 0.12,
        [1, 1, 0.6],
        { vary: 0, rough: 0 }
      );
      yield;
    }
    // an eye on the crest
    b.mt = 1;
    b.blob(0.085, '#efe0bd', 0, 2.37, W + 0.11, [1.5, 0.75, 0.25], { rough: 0 });
    b.blob(0.045, '#2f7f88', 0, 2.37, W + 0.135, [1, 1, 0.3], { rough: 0 });
    b.blob(0.02, '#1d1512', 0, 2.37, W + 0.15, [1, 1, 0.3], { rough: 0 });
    // curtains drawn back inside
    for (const s of [-1, 1])
      yield* clothing(
        b,
        (u, v) => [
          s * (W - 0.1 - u * (0.2 + 0.18 * (1 - v) ** 2) * (1 - 0.35 * Math.sin(Math.PI * v))),
          2.14 - v * 1.0,
          -0.38 + 0.03 * Math.sin(u * 22)
        ],
        14,
        10,
        '#6a3a78',
        { th: 0.01 }
      );
    yield;
    b.mt = 5;
    b.box(W * 2 - 0.1, 1.0, 0.03, '#3b2636', 0, 1.64, -W + 0.08);
    // cobwebs in the corners by the ground, and moss
    b.mt = 5;
    for (const [sx, sz] of [
      [-1, 1],
      [-1, -1]
    ])
      for (let i = 0; i < 6; i++) {
        const t = i / 5,
          p = [sx * (W + 0.06), 0.62 - t * 0.55, sz * W],
          q = [sx * (W + 0.1 + t * 0.34), 0.0, sz * (W + 0.05)];
        b.beam(p, q, 0.0035, '#d8d4cc', { seg: 4 });
        if (i)
          b.beam(
            [sx * (W + 0.06), 0.62 - t * 0.5, sz * W],
            [sx * (W + 0.1 + (1 - t) * 0.3), 0.03, sz * (W + 0.04)],
            0.0028,
            '#d8d4cc',
            { seg: 4 }
          );
        yield;
      }
    yield;
    moss(b, 0.5, 0.08, W + 0.1, 0.3, 0.2, 0.18);
    moss(b, -0.3, 2.44, -0.3, 0.3, 0.3, 0.12);
    yield* show(b, root);
    // glass on three sides, the front one starred by something thrown
    const g = new Build(9832);
    g.mt = 1.1;
    for (const [k, w] of [
      [0, 1],
      [1, 1],
      [3, 1]
    ])
      at(g, 0, 0, 0, (k * TAU) / 4, () => g.box(W * 2 - 0.12, 1.0, 0.012, '#a8c4c4', 0, 1.61, W - 0.03));
    yield;
    g.mt = 1;
    for (let i = 0; i < 9; i++) {
      const u = (i / 9) * TAU + 0.3,
        l = Math.min(0.1 + ((i * 7) % 5) * 0.045, Math.cos(u) > 0.2 ? 0.11 / Math.cos(u) : 1),
        m = [0.43 + Math.cos(u) * l * 0.5, 1.99 + Math.sin(u + 0.15) * l * 0.5, W - 0.018];
      g.beam([0.43, 1.99, W - 0.018], m, 0.0016, '#e8f2f0', { seg: 4 });
      g.beam(m, [0.43 + Math.cos(u) * l, Math.min(2.1, 1.99 + Math.sin(u) * l), W - 0.018], 0.0025, '#e8f2f0', {
        seg: 4
      });
      yield;
    }
    const gm = new THREE.Mesh(g.finish().geo, X.glass || mat);
    gm.userData.always = true;
    root.add(gm);
    gm.visible = !!X.glass;
    if (!X.glass) {
      // without a see-through material only the cracks are drawn
      const c = new Build(9833);
      c.mt = 1;
      for (let i = 0; i < 9; i++) {
        const u = (i / 9) * TAU + 0.3,
          l = Math.min(0.1 + ((i * 7) % 5) * 0.045, Math.cos(u) > 0.2 ? 0.11 / Math.cos(u) : 1);
        c.beam(
          [0.43, 1.99, W - 0.018],
          [0.43 + Math.cos(u) * l, Math.min(2.1, 1.99 + Math.sin(u) * l), W - 0.018],
          0.003,
          '#e8f2f0',
          { seg: 4 }
        );
        yield;
      }
      yield* show(c, root);
    }
  }
  // she sits behind the ball on the shelf
  const doll = yield* makeSeerDoll(mat);
  doll.root.position.set(0, 1.13, -0.08);
  root.add(doll.root);
  {
    const o = new Build(9835);
    o.mt = 1;
    // the ball: night in the glass, with a pale swirl and a few stars
    yield* sculpted(o, [ell([0, 1.26, 0.36], [0.1, 0.1, 0.1], '#4fb3b8', 0.02)], 0.0085, {
      box: [-0.13, 1.13, 0.23, 0.13, 1.39, 0.49],
      mt: 1,
      glow: 0.1,
      paint: (p, n, c) => {
        const a = Math.atan2(n.x, n.z),
          q = Math.sin(a * 2 + n.y * 5 + 1.6 * Math.sin(n.y * 4 + a));
        blend(c, hue('#3a2f7a'), sm(0.1, -0.9, q));
        blend(c, hue('#d8f4ee'), 0.75 * sm(0.72, 1, q));
        blend(c, hue('#ffffff'), 0.9 * sm(0.94, 0.985, n.x * -0.45 + n.y * 0.62 + n.z * 0.64));
      }
    });
    o.mt = 4;
    o.cyl(0.055, 0.1, 0.06, GOLD, 0, 1.15, 0.36, [0, 0, 0], { seg: 20 });
    yield* show(o, root);
  }
  X.scene.add(root);
  const ball = new THREE.Vector3(x + Math.sin(a) * 0.34, y + 1.25, z + Math.cos(a) * 0.34);
  let on = false,
    t = 9,
    last = -1;
  const api = {
    root,
    spot: new THREE.Vector3(x + Math.sin(a) * 1.5, y + 1.2, z + Math.cos(a) * 1.5),
    solid: { x, z, hx: W + 0.08, hz: W + 0.08, a, y0: y - 1, y1: y + 2.5 },
    power(w) {
      on = !!w;
    },
    // one fortune, never the same twice running
    ask() {
      if (!on) return null;
      let i;
      do i = Math.floor(Math.random() * FORTUNES.length);
      while (i === last);
      last = i;
      t = 0;
      return FORTUNES[i];
    },
    // p: whoever stands there, so the head can follow them
    step(dt, T, p) {
      t += dt;
      let w = 0;
      if (on) {
        w = Math.sin(T * 0.35) * 0.35;
        if (p) {
          const d = Math.hypot(p.x - x, p.z - z);
          if (d < 7)
            w = Math.max(
              -1,
              Math.min(
                1,
                Math.atan2(Math.sin(Math.atan2(p.x - x, p.z - z) - a), Math.cos(Math.atan2(p.x - x, p.z - z) - a))
              )
            );
        }
      }
      const talk = t < 3 ? Math.sin((t / 3) * Math.PI) : 0;
      doll.root.visible = !p || Math.hypot(p.x - x, p.z - z) < 32;
      if (doll.root.visible) doll.step(dt, T, w, talk, on);
    },
    draw(dot, T) {
      if (!on) return;
      const k = t < 2.5 ? 1 : 0.45 + 0.1 * Math.sin(T * 2);
      dot(ball, 1.1 + k, 0.45, 0.95, 0.95, 0.35 + 0.5 * k);
    }
  };
  api.step(0, 0);
  return api;
}
export const makeSeer = paced(seerSteps);
