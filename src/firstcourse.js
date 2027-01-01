// The lamp line: shelves folded flat against the cube tower. Stand on one and the next ones swing open and light up, for six seconds; then they fold away again.
import * as THREE from 'three';
import { Ring } from './look.js';
import { makeClimb, WOOD } from './climb.js';
import { rope } from './kit.js';
const TAU = Math.PI * 2,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  N = 16,
  OPEN = 6,
  TOP = 14.1,
  R = 1,
  RR = 3.55,
  SHADE = ['#d9542e', '#f0b83a', '#3f8f88', '#e9d9b0', '#7a5cc4'];
export function makeLampLine(X, at) {
  const steps = [];
  for (let i = 0; i < N; i++) {
    const a = 1.15 + i * 0.74,
      cp = i === 5 || i === 10;
    steps.push({
      k: 'lamp',
      a,
      r: RR,
      y: 0.62 + i * 0.845,
      R,
      cp,
      say: cp ? 'A flag! This shelf stays open. Fall, and you come back here.' : undefined,
      at: null
    });
  }
  let last = 0,
    left = 0,
    C = null,
    beep = -1;
  // open: the first two, every flag you have reached, and the next two after the one you stand on while the lamps burn
  const live = i =>
    i < 2 ||
    (C && C.run && C.run.cp && i <= C.run.cp.i + 2 && i >= C.run.cp.i) ||
    (left > 0 && i >= last - 1 && i <= last + 2);
  for (const [i, s] of steps.entries()) {
    s.open = i < 2 ? 1 : 0;
    s.at = () => [s.x, s.y, s.z, 0, s.open > 0.72 ? 1 : 0, 1];
  }
  C = makeClimb(X, {
    id: 'lampline',
    name: 'The lamp line',
    x: at.x,
    z: at.z,
    gy: at.y,
    seed: 9700,
    steps,
    H: TOP,
    top: [0, 0, 1.75],
    reach: 6.6,
    drop: 2.6,
    seen: 125,
    caps: 80,
    flag: '#f0b83a',
    look(b) {
      for (const [i, s] of steps.entries()) {
        const c = Math.cos(s.a),
          n = Math.sin(s.a),
          // where this spoke leaves the square tower
          e = 1.72 / Math.max(Math.abs(c), Math.abs(n)),
          h = RR - R - 0.02;
        b.mt = 4;
        for (const q of [-0.3, 0.3]) {
          const u = -n * q,
            v = c * q;
          b.beam(
            [c * (e - 0.1) + u, s.y - 0.1, n * (e - 0.1) + v],
            [c * h + u, s.y - 0.1, n * h + v],
            0.035,
            '#57524c',
            { seg: 7 }
          );
          b.beam(
            [c * (e - 0.1) + u, s.y - 0.55, n * (e - 0.1) + v],
            [c * h + u, s.y - 0.14, n * h + v],
            0.026,
            '#6d675f',
            { seg: 7 }
          );
        }
        b.cyl(0.045, 0.045, 0.9, '#8d867c', c * h, s.y - 0.08, n * h, [Math.PI / 2, 0, -s.a + Math.PI / 2], {
          seg: 10
        });
        // the hook that holds the rope to hold on to
        b.beam([c * (e - 0.08), s.y + 1.72, n * (e - 0.08)], [c * 2.47, s.y + 1.92, n * 2.47], 0.024, '#57524c', {
          seg: 7
        });
        b.blob(0.045, '#8d867c', c * 2.46, s.y + 1.91, n * 2.46, [1, 1, 1], { rough: 0 });
        if (i < N - 1) {
          const t = steps[i + 1];
          b.mt = 5;
          rope(
            b,
            [Math.cos(s.a) * 2.45, s.y + 1.9, Math.sin(s.a) * 2.45],
            [Math.cos(t.a) * 2.45, t.y + 1.9, Math.sin(t.a) * 2.45],
            0.14,
            0.012,
            '#d9cfb8',
            5
          );
        }
      }
      // a ring of flags on the roof
      b.mt = 2;
      for (let i = 0; i < 6; i++)
        b.cyl(
          0.035,
          0.05,
          1.1,
          '#8a5c40',
          Math.cos((i * TAU) / 6) * 1.6,
          TOP + 0.5,
          Math.sin((i * TAU) / 6) * 1.6,
          [0, 0, 0],
          { seg: 8 }
        );
      for (let i = 0; i < 6; i++) {
        const p = k => [Math.cos((k * TAU) / 6) * 1.6, TOP + 1, Math.sin((k * TAU) / 6) * 1.6];
        b.mt = 5;
        rope(b, p(i), p(i + 1), 0.16, 0.014, '#d9cfb8', 5);
        const a = ((i + 0.5) * TAU) / 6;
        b.box(0.2, 0.24, 0.012, SHADE[i % 5], Math.cos(a) * 1.39, TOP + 0.74, Math.sin(a) * 1.39, [
          0,
          Math.PI / 2 - a,
          0.05
        ]);
      }
    },
    // z points away from the tower
    skin(b, s) {
      b.mt = 2;
      for (let i = 0; i < 7; i++) {
        const x = -0.84 + i * 0.28,
          w = Math.sqrt(Math.max(0.02, 1.02 - x * x));
        b.box(0.265, 0.075, w + 0.72, WOOD[(i + s.i) % 4], x, -0.038, (w - 0.72) / 2, [0, 0, ((i % 2) - 0.5) * 0.01], {
          bevel: 0.01
        });
      }
      b.mt = 4;
      b.add(new Ring(0.98, 0.03, 6, 26), '#8d867c', [0, -0.05, 0], [Math.PI / 2, 0, 0], [1, 1, 1]);
      // a paper lamp under every shelf
      b.cyl(0.02, 0.02, 0.16, '#3a302a', 0, -0.16, 0.1, [0, 0, 0], { seg: 7 });
      b.mt = 1;
      b.blob(0.27, SHADE[s.i % 5], 0, -0.42, 0.1, [1, 0.85, 1], { rough: 0, glow: 1.5, vary: 0.03 });
      b.mt = 8;
      for (const y of [-0.3, -0.42, -0.54])
        b.add(
          new Ring(y === -0.42 ? 0.275 : 0.235, 0.008, 4, 20),
          '#3a302a',
          [0, y, 0.1],
          [Math.PI / 2, 0, 0],
          [1, 1, 1]
        );
      b.cyl(0.05, 0.05, 0.04, '#3a302a', 0, -0.2, 0.1, [0, 0, 0], { seg: 10 });
    },
    hint: 'The lamp line. Stand on a shelf and the next two open, for six seconds. Keep moving.',
    won: t => `The roof of the cube tower, in ${t} seconds. From up here the whole camp is one lamp.`,
    prize: () => X.prize?.(),
    show(dt) {
      for (const s of steps) {
        if (!s.g) continue;
        const o = sm(s.open),
          f = (1 - o) * 1.48,
          c = Math.cos(s.a),
          n = Math.sin(s.a),
          // the hinge is on the side of the tower
          h = R,
          shake = s.warn ? Math.sin(C.T * 42) * 0.018 : 0;
        s.g.rotation.order = 'YXZ';
        s.g.rotation.set(f + shake, Math.PI / 2 - s.a, 0);
        const out = h * Math.cos(f) - h;
        s.g.position.set(s.x + c * out, s.y - Math.sin(f) * h, s.z + n * out);
      }
    },
    draw(dot, T) {
      for (const s of steps) {
        if (s.open < 0.05) continue;
        const k = sm(s.open) * (s.warn ? 0.55 + 0.45 * Math.sin(T * 20) : 1);
        p.set(at.x + s.x, at.y + s.y - 0.42, at.z + s.z);
        dot(p, 2.1, 1, 0.76, 0.42, 0.34 * k);
      }
    }
  });
  const p = new THREE.Vector3(),
    tick = C.tick.bind(C);
  C.tick = (dt, T, go, bent) => {
    if (C.near() < 40) {
      const on = C.stood;
      if (on !== null && C.run) {
        if (on !== last || left <= 0) {
          if (on !== last) X.snd.note(on % 10, 0.05, 0.4);
          last = on;
          left = OPEN;
        }
      }
      if (!C.run) {
        last = 0;
        left = 0;
      }
      left = Math.max(0, left - dt);
      const q = Math.ceil(left);
      if (C.run && left > 0 && left < 2.2 && q !== beep) X.snd.tink(0.35);
      beep = q;
      for (const [i, s] of steps.entries()) {
        const w = live(i);
        s.warn =
          w && left > 0 && left < 1.6 && !(i < 2) && !(C.run && C.run.cp && i >= C.run.cp.i && i <= C.run.cp.i + 2);
        s.open += ((w ? 1 : 0) - s.open) * damp(w ? 9 : 5, dt);
        if (s.open < 0.002) s.open = 0;
      }
    }
    tick(dt, T, go, bent);
  };
  C.lamps = () => steps.filter(s => s.open > 0.5).map(s => p.clone().set(at.x + s.x, at.y + s.y - 0.4, at.z + s.z));
  return C;
}
