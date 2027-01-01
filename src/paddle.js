// Jesterday's water wheel: planks and barrel staves on an iron axle, over the river, with a belt to a little dynamo on the bank.
// Jammed by a log until somebody frees it; then it turns for good and the big top has light. The river runs along x; the bank is on +z.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { moss, rope } from './kit.js';
import { at, board, floor, nail } from './trim.js';
const TAU = Math.PI * 2,
  WOOD = ['#7d5533', '#8a5f38', '#96683e', '#6f4c30'],
  IRON = '#5d5a55';
export const PADDLE = { R: 2.7, n: 12, half: 0.75, axle: 2.05 };
export function makePaddle(X, { x, z, y, a = 0 }) {
  const mat = X.mat || X.W.lit,
    C = PADDLE,
    root = new THREE.Group(),
    wheel = new THREE.Group(),
    show = (b, p) => {
      const m = new THREE.Mesh(b.finish().geo, mat);
      m.castShadow = true;
      m.userData.always = true;
      p.add(m);
      return m;
    };
  root.position.set(x, y, z);
  root.rotation.y = a;
  wheel.position.y = C.axle;
  root.add(wheel);
  {
    const b = new Build(9841),
      H = C.half + 0.45;
    for (const s of [-1, 1]) {
      b.mt = 2;
      for (const e of [-1, 1]) b.cyl(0.12, 0.17, 5.2, '#5f4029', e * 0.95, 0.0, s * H, [0, 0, e * 0.36], { seg: 14 });
      b.box(2.3, 0.18, 0.16, '#6b4a2e', 0, 0.75, s * H);
      b.box(0.62, 0.3, 0.3, '#5f4029', 0, C.axle - 0.12, s * H);
      b.mt = 4;
      b.add(new Ring(0.17, 0.05, 8, 24), IRON, [0, C.axle, s * H]);
      for (const e of [-1, 1]) nail(b, e * 0.24, s * H, 0.04, '#8d8778', C.axle + 0.04);
    }
    // the deck on the bank, the dynamo in a crate, a drum pulley and its belt
    at(b, 0, 0.75, H + 1.15, 0, () => floor(b, 1.5, 0.85, WOOD));
    b.mt = 2;
    for (const e of [-1, 1])
      for (const q of [-1, 1])
        b.cyl(0.09, 0.11, 3.0, '#5f4029', e * 1.35, -0.78, H + 1.15 + q * 0.7, [0, 0, 0], { seg: 11 });
    at(b, 0.75, 0.75, H + 1.25, 0, () => {
      for (let i = 0; i < 4; i++)
        at(b, 0, 0, 0, (i * TAU) / 4, () => {
          for (let k = 0; k < 3; k++)
            at(b, 0, 0.16 + k * 0.17, 0.36, 0, () => board(b, 0.78, 0.045, 0.155, WOOD[(k + i) % 4]));
        });
      b.mt = 4;
      b.cyl(0.24, 0.24, 0.62, '#4f7a55', 0, 0.56, 0.02, [Math.PI / 2, 0, 0], { seg: 28 });
      for (let i = 0; i < 7; i++)
        b.cyl(0.256, 0.256, 0.022, '#3f6345', 0, 0.56, -0.22 + i * 0.08, [Math.PI / 2, 0, 0], { seg: 28 });
      b.cyl(0.16, 0.16, 0.09, IRON, 0, 0.56, -0.38, [Math.PI / 2, 0, 0], { seg: 24 });
      b.cyl(0.03, 0.03, 0.24, '#8d8778', 0, 0.56, -0.38, [Math.PI / 2, 0, 0], { seg: 10 });
      b.mt = 1;
      b.blob(0.06, '#f3dca8', 0, 0.87, 0.1, [1, 1.3, 1], { vary: 0, rough: 0 });
      b.mt = 4;
      b.cyl(0.04, 0.05, 0.06, IRON, 0, 0.8, 0.1, [0, 0, 0], { seg: 12 });
    });
    b.mt = 8;
    const Zb = H + 0.87;
    for (const [o, r0, r1] of [
      [1, 0.42, 0.17],
      [-1, 0.42, 0.17]
    ])
      b.beam([0.03, C.axle + o * r0, Zb], [0.75 + 0.03, 1.31 + o * r1, Zb], 0.022, '#2c2a2e', { seg: 7 });
    rope(b, [1.1, 1.2, H + 1.4], [1.45, 0.3, H + 2.1], 0.25, 0.022, '#2c2a2e');
    for (const [u, v] of [
      [-1.2, H],
      [1.3, -H],
      [1.4, H + 1.9]
    ])
      moss(b, u, 0.72, v, 0.4, 0.3, 0.2);
    show(b, root);
  }
  {
    const b = new Build(9842);
    b.mt = 4;
    b.cyl(0.11, 0.11, C.half * 2 + 2.9, '#77736a', 0, 0, 0.45, [Math.PI / 2, 0, 0], { seg: 18 });
    b.cyl(0.42, 0.42, 0.1, IRON, 0, 0, C.half + 1.32, [Math.PI / 2, 0, 0], { seg: 32 });
    for (const s of [-1, 1]) {
      b.cyl(0.3, 0.3, 0.14, IRON, 0, 0, s * C.half, [Math.PI / 2, 0, 0], { seg: 26 });
      for (let i = 0; i < C.n; i++)
        at(b, 0, 0, s * C.half, 0, () => {
          const u = (i / C.n) * TAU,
            v = ((i + 1) / C.n) * TAU,
            R = C.R - 0.32,
            g = b.m;
          // spokes of split wood and a rim of curved felloes, bolted
          b.mt = 2;
          b.beam(
            [Math.cos(u) * 0.2, Math.sin(u) * 0.2, 0],
            [Math.cos(u) * C.R, Math.sin(u) * C.R, 0],
            0.062,
            WOOD[i % 4],
            { r2: 0.05, seg: 8 }
          );
          for (let k = 0; k < 4; k++) {
            const p = u + ((v - u) * k) / 4,
              q = u + ((v - u) * (k + 1)) / 4 + 0.01;
            b.beam(
              [Math.cos(p) * R, Math.sin(p) * R, 0.05],
              [Math.cos(q) * R, Math.sin(q) * R, 0.05],
              0.075,
              WOOD[(i + 1) % 4],
              { seg: 7 }
            );
          }
          b.mt = 4;
          b.blob(0.045, '#8d8778', Math.cos(u) * R, Math.sin(u) * R, 0.12, [1, 1, 0.5], { rough: 0 });
          b.m = g;
        });
    }
    // the paddles: three boards each, one of them a road sign
    for (let i = 0; i < C.n; i++) {
      const u = (i / C.n) * TAU,
        g = b.m;
      b.m = new THREE.Matrix4().makeRotationZ(u);
      for (let k = 0; k < 3; k++) {
        b.mt = i === 4 ? 7 : 2;
        b.box(
          0.24,
          0.05,
          C.half * 2 + 0.16,
          i === 4 ? '#c9962c' : i === 9 ? '#b8404a' : WOOD[(i + k) % 4],
          C.R - 0.5 + k * 0.255,
          0.07,
          0,
          [0, ((i + k) % 3) * 0.012 - 0.012, 0],
          { vary: 0.07 }
        );
      }
      b.m = g;
      if (i % 3 === 0) moss(b, Math.cos(u) * C.R, Math.sin(u) * C.R, 0.2, 0.25, 0.3, 0.1);
    }
    show(b, wheel);
  }
  const lb = new Build(9843);
  lb.mt = 2;
  lb.cyl(0.2, 0.25, 3.1, '#5b4634', 0, 0, 0, [0, 0, Math.PI / 2], { seg: 16 });
  for (const [u, l] of [
    [-0.6, 0.5],
    [0.7, 0.4]
  ])
    lb.beam([u, 0.1, 0], [u + 0.15, 0.2 + l, 0.15], 0.07, '#5b4634', { r2: 0.03, seg: 8 });
  moss(lb, 0.3, 0.2, 0, 0.9, 0.25, 0.15);
  const log = show(lb, root);
  X.scene.add(root);
  const v = new THREE.Vector3();
  let free = false,
    f = 0,
    sp = 0,
    spin = 0.13;
  const api = {
    root,
    spot: new THREE.Vector3(x + Math.sin(a) * (C.half + 1.6), y + 1.6, z + Math.cos(a) * (C.half + 1.6)),
    deck: {
      x: x + Math.sin(a) * (C.half + 1.6),
      z: z + Math.cos(a) * (C.half + 1.6),
      y: y + 0.75,
      hx: 1.5,
      hz: 0.85,
      a
    },
    // the log is knocked loose and drifts off; now: already loose, from a save
    power(w, now) {
      free = !!w;
      if (now) f = free ? 1 : 0;
    },
    get speed() {
      return sp;
    },
    step(dt, T) {
      f += ((free ? 1 : 0) - f) * (1 - Math.exp(-dt * 0.7));
      sp += ((free ? 1 : 0) - sp) * (1 - Math.exp(-dt * 0.4));
      spin -= sp * dt * 0.75;
      wheel.rotation.z = spin + (1 - sp) * Math.sin(T * 1.1) * 0.012;
      log.position.set(-1.9 - f * 9, -0.05 + Math.sin(T * 1.3) * 0.04 - f * 0.25, 0.1 + f * 0.6);
      log.rotation.set(Math.sin(T * 0.8) * 0.06, 0.25 + f * 1.3, 0.5 * (1 - f));
      log.visible = f < 0.985;
    },
    draw(dot, T) {
      if (sp < 0.03) return;
      v.set(0.75, 1.62, C.half + 1.8).applyAxisAngle(THREE.Object3D.DEFAULT_UP, a);
      dot(v.set(v.x + x, v.y + y, v.z + z), 1 + 0.1 * Math.sin(T * 9), 1, 0.78, 0.42, 0.9 * sp);
      // drops thrown off the paddles
      for (let i = 0; i < 10; i++) {
        const t = (T * 0.9 + i * 0.37) % 1,
          u = -0.5 + (i % 5) * 0.12;
        v.set(
          Math.cos(u) * C.R + t * 0.7,
          C.axle + Math.sin(u) * C.R + t * 0.5 - t * t * 2.2,
          ((i * 0.37) % 1) * 1.4 - 0.7
        ).applyAxisAngle(THREE.Object3D.DEFAULT_UP, a);
        dot(v.set(v.x + x, v.y + y, v.z + z), 0.22, 0.75, 0.92, 1, 0.45 * sp * (1 - t));
      }
    }
  };
  api.step(0, 0);
  return api;
}
