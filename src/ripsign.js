// WELCOME TO RIPIO, as big as a house, and nothing in it was bought. Two towers of flattened cars, letters made of drums, tyres, television sets
// and a traffic light, and a glove on a pipe that waves at whoever comes up the path.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on, rope } from './kit.js';
import { tyre, wheel, CARS } from './cars.js';
import { word } from './yard.js';
import { scrap } from './letters.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  sm = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
export const SIGN = { x: 186.5, z: -46.4 };
const IRON = '#57524c',
  RUST = '#8a5238',
  STEEL = '#a59a90',
  H = 3.7,
  BASE = 4.7;
export function makeRipSign(X, rip) {
  const { scene, W, small } = X,
    root = new THREE.Group(),
    moving = [],
    bulbs = [],
    tmp = V();
  let at = null,
    arm = null,
    hub = null;
  root.visible = false;
  scene.add(root);
  const mesh = (fn, seed) => {
    Build.lite = small;
    const b = new Build(seed);
    b.mt = 4;
    fn(b);
    const m = new THREE.Mesh(b.finish().geo, W.lit);
    Build.lite = false;
    m.castShadow = true;
    m.userData.casts = true;
    return m;
  };
  const bulb = (b, x, y, z, c = '#ffd27a') => {
    b.mt = 1;
    b.blob(0.11, c, x, y, z, [1, 1, 0.8], { glow: 0.8, vary: 0 });
    b.mt = 4;
    b.cyl(0.07, 0.08, 0.08, IRON, x, y, z - 0.09, [Math.PI / 2, 0, 0], { seg: 10 });
    bulbs.push(V(x, y, z + 0.05));
  };
  const drum = (b, r, L, c, x, y) => {
    b.mt = 7;
    b.cyl(r, r, L, c, x, y + L / 2, 0, [0, 0, 0], { seg: 28, vary: 0.06 });
    b.mt = 4;
    for (const u of [0.03, 0.34, 0.66, 0.97])
      b.add(new Ring(r + 0.012, 0.035, 6, 32), RUST, [x, y + L * u, 0], [Math.PI / 2, 0, 0]);
  };
  const spring = (b, p, q, r, n) => {
    const d = q.clone().sub(p),
      e = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())
      );
    b.mt = 4;
    b.beam(p.toArray(), q.toArray(), r * 0.55, '#cfc7b8', { seg: 16 });
    on(b, p.toArray(), [e.x, e.y, e.z], () => {
      const L = d.length();
      for (let i = 0; i < n; i++)
        b.add(new Ring(r, 0.05, 7, 26), '#c8402f', [0, L * (0.06 + (0.88 * i) / (n - 1)), 0], [Math.PI / 2, 0.12, 0]);
      for (const y of [0, L]) b.cyl(r * 1.15, r * 1.15, 0.16, IRON, 0, y, 0, [0, 0, 0], { seg: 24 });
    });
  };
  const L = {
    R(b) {
      for (const [i, c] of ['#d0752c', '#3f7f8a', '#c9a13a'].entries())
        drum(b, 0.44, H / 3 - 0.03, c, 0.45, (i * H) / 3);
      tyre(b, 1.5, H - 1.0, 0, [0, 0, 0], 0.98);
      wheel(b, 1.5, H - 1.0, 0, 0.55);
      spring(b, V(1.15, 1.75, 0), V(2.35, 0.12, 0), 0.3, 9);
      for (let i = 0; i < 4; i++) bulb(b, 0.45, 0.5 + i * 0.9, 0.5);
    },
    I(b) {
      for (let i = 0; i < 4; i++) {
        const w = 1.25 - (i % 2) * 0.18,
          y = (i * H) / 4;
        b.mt = 7;
        b.box(
          w,
          H / 4 - 0.05,
          0.8,
          ['#8a5a44', '#4f6f7a', '#b9a88a', '#6f4a5a'][i],
          0.7,
          y + H / 8,
          0,
          [0, (i % 2 ? -1 : 1) * 0.07, 0],
          { bevel: 0.08, vary: 0.06 }
        );
        b.mt = 1;
        b.box(
          w * 0.66,
          (H / 4) * 0.66,
          0.06,
          ['#8fe0d2', '#ffd58a', '#a7c8ff', '#ff9fb4'][i],
          0.7 - w * 0.1,
          y + H / 8,
          0.41,
          [0, (i % 2 ? -1 : 1) * 0.07, 0],
          { bevel: 0.05, glow: 0.5, vary: 0 }
        );
        b.mt = 4;
        for (const k of [0, 1])
          b.cyl(0.05, 0.05, 0.08, STEEL, 0.7 + w * 0.36, y + H / 8 + (k - 0.5) * 0.22, 0.42, [Math.PI / 2, 0, 0], {
            seg: 12
          });
      }
      for (const s of [-1, 1]) b.beam([0.7, H, 0], [0.7 + s * 0.45, H + 0.55, 0], 0.022, STEEL, { seg: 6 });
    },
    P(b) {
      spring(b, V(0.42, 0.05, 0), V(0.42, H - 0.05, 0), 0.38, 17);
      tyre(b, 1.5, H - 1.0, 0, [0, 0, 0], 0.98);
      wheel(b, 1.5, H - 1.0, 0, 0.55);
      for (let i = 0; i < 5; i++) {
        const a = -1.2 + i * 0.62;
        bulb(b, 1.5 + Math.cos(a) * 0.79, H - 1.0 + Math.sin(a) * 0.79, 0.36);
      }
    },
    J(b) {
      b.mt = 7;
      b.box(1.15, H, 0.75, '#3b3a36', 0.7, H / 2, 0, [0, 0, 0], { bevel: 0.14, vary: 0.05 });
      for (const [i, c] of ['#ff4a2c', '#ffb02c', '#6ce05a'].entries()) {
        const y = H - 0.65 - i * 1.18;
        b.mt = 1;
        b.blob(0.4, c, 0.7, y, 0.34, [1, 1, 0.4], { glow: 0.75, vary: 0, rough: 0 });
        b.mt = 4;
        b.add(new Ring(0.44, 0.06, 8, 34), '#d8a62e', [0.7, y, 0.4]);
        for (let j = 0; j < 7; j++) {
          const a = 0.35 + j * 0.407;
          b.box(
            0.24,
            0.05,
            0.42,
            '#d8a62e',
            0.7 + Math.cos(a) * 0.48,
            y + Math.sin(a) * 0.48,
            0.56,
            [0, 0, a + Math.PI / 2],
            { bevel: 0.015 }
          );
        }
        bulbs.push(V(0.7, y, 0.6));
      }
    },
    O(b) {
      tyre(b, 1.75, H / 2, 0, [0, 0, 0], H / 2);
      b.mt = 4;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        bulb(b, 1.75 + Math.cos(a) * H * 0.385, H / 2 + Math.sin(a) * H * 0.385, 0.62, i % 2 ? '#ff9a5a' : '#ffd27a');
      }
    }
  };
  function build() {
    at = { x: SIGN.x, z: SIGN.z, y: W.heightAt(SIGN.x, SIGN.z) };
    root.position.set(at.x, at.y, at.z);
    root.rotation.y = -Math.PI / 2;
    const gy = lx => W.heightAt(at.x, at.z + lx) - at.y; // local x runs along the world's z
    // the towers: cars, flattened and piled, each pile a little drunk
    const KINDS = ['car-wreck', 'car-sedan-pink', 'car-hatch-teal'].filter(k => CARS[k]),
      made = KINDS.map(
        (k, i) =>
          mesh(b => {
            const o = b.m;
            b.m = (o ? o.clone() : new THREE.Matrix4()).multiply(new THREE.Matrix4().makeScale(0.58, 0.66, 0.98));
            CARS[k](b);
            b.m = o;
          }, 7600 + i).geometry
      ),
      put = made.map(() => []);
    for (const s of [-1, 1]) {
      let y = gy(s * 8.2) - 0.1;
      for (let i = 0; i < 9; i++) {
        put[(i + (s > 0 ? 1 : 0)) % made.length].push(
          new THREE.Matrix4().compose(
            V(s * 8.2 + Math.sin(i * 2.3 + s) * 0.16, y, Math.cos(i * 1.7 + s) * 0.14),
            new THREE.Quaternion().setFromEuler(
              new THREE.Euler(
                Math.sin(i * 3.1) * 0.025,
                (i % 2 ? Math.PI : 0) + Math.sin(i * 1.9 + s) * 0.2,
                Math.sin(i * 2.7) * 0.03
              )
            ),
            V(1, 1, 1)
          )
        );
        y += 0.94;
      }
    }
    made.forEach((g, i) => {
      const m = new THREE.InstancedMesh(g, W.lit, put[i].length);
      put[i].forEach((q, j) => m.setMatrixAt(j, q));
      m.castShadow = true;
      m.frustumCulled = false;
      root.add(m);
    });
    for (const s of [-1, 1]) W.addCol([{ t: 0, x: at.x, z: at.z + s * 8.2, r: 1.5, y0: at.y - 1, y1: at.y + 9 }]);
    // the frame, the big word, and each small letter on whatever was flat enough to paint
    root.add(
      mesh(b => {
        b.mt = 4;
        for (const y of [BASE - 0.16, BASE + H + 0.22])
          for (const z of [-0.55, -1.0]) b.beam([-9.1, y, z], [9.1, y, z], 0.11, y > 6 ? RUST : IRON, { seg: 10 });
        for (let i = 0; i < 13; i++) {
          const x = -9 + i * 1.5;
          b.beam(
            [x, BASE - 0.16, -0.55],
            [x + (i % 2 ? -1.5 : 1.5) * (i < 12 ? 1 : -1), BASE + H + 0.22, -0.55],
            0.045,
            i % 3 ? '#8f887d' : RUST,
            { seg: 7 }
          );
          b.beam([x, BASE - 0.16, -0.55], [x, BASE - 0.16, -1.0], 0.04, IRON, { seg: 6 });
        }
        b.mt = 2;
        on(b, [0, BASE - 0.22, 0], 0, () => {
          b.box(15.4, 0.16, 1.0, '#6d5239', 0, 0, -0.1, [0, 0, 0], { bevel: 0.04, vary: 0.08 });
        });
        let x = -6.55;
        for (const [c, w, t] of [
          ['R', 2.95, 0.02],
          ['I', 1.85, -0.03],
          ['P', 2.95, 0.025],
          ['J', 1.75, -0.02],
          ['O', 3.5, 0]
        ]) {
          const n0 = bulbs.length;
          on(b, [x, BASE - 0.1, 0], [0, 0, t], () => L[c](b));
          for (const q of bulbs.slice(n0)) q.add(V(x, BASE - 0.1, 0));
          if (c === 'O') L.at = [x + 1.75, BASE - 0.1 + H / 2];
          x += w;
        }
        const C = [
            '#c8402f',
            '#d9cdb4',
            '#3f7f8a',
            '#d8a62e',
            '#b9a0c8',
            '#4f8a5a',
            '#d0752c',
            '',
            '#3b3a42',
            '#c9a13a'
          ],
          W0 = 'WELCOME TO';
        [...W0].forEach((c, i) => {
          if (c === ' ') return;
          const px = -6.5 + i * 1.44,
            y = BASE + H + 1.12 + Math.sin(i * 1.9) * 0.09,
            t = Math.sin(i * 2.7) * 0.07;
          on(b, [px, y, -0.3], [0, 0, t], () => {
            b.mt = 7;
            if (i % 4 === 2) b.cyl(0.72, 0.72, 0.09, C[i], 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 40, vary: 0.05 });
            else b.box(1.28, 1.34, 0.09, C[i], 0, 0, 0, [0, 0, 0], { bevel: 0.05, vary: 0.06 });
            scrap(b, c, -0.3, -0.46, 0.92, {
              z: 0.1,
              t: 0.17,
              seed: i + 1,
              cols: /d9cdb4|d8a62e|c9a13a|b9a0c8/.test(C[i])
                ? ['#8a2f26', '#2b4a52', '#3b2a22']
                : ['#fff0d2', '#f6c33c', '#ffd9a0']
            });
            b.mt = 4;
            for (const q of [-0.5, 0.5]) b.blob(0.04, IRON, q * 0.9, 0.5, 0.06, [1, 1, 0.5]);
            b.beam([0, -0.6, -0.06], [0, -1.05, -0.2], 0.05, STEEL, { seg: 8 });
          });
        });
        // what hangs off it: tins on strings, and a goodbye on the back
        for (let i = 0; i < 9; i++) {
          const q = -6.4 + i * 1.6,
            l = 0.35 + ((i * 7) % 5) * 0.13;
          b.mt = 5;
          rope(b, [q, BASE - 0.3, 0.2], [q, BASE - 0.3 - l, 0.2], 0, 0.012);
          b.mt = 7;
          b.cyl(0.1, 0.1, 0.24, ['#c8402f', '#b9b2a4', '#3f7f8a'][i % 3], q, BASE - 0.42 - l, 0.2, [0, 0, 0.1], {
            seg: 16
          });
        }
        on(b, [0, BASE + 0.9, -1.1], Math.PI, () => {
          b.mt = 7;
          b.box(9.4, 1.7, 0.1, '#3b3a42', 0, 0.6, 0, [0, 0, -0.02], { bevel: 0.05, vary: 0.05 });
          scrap(b, 'COME BACK', -4.1, 0.1, 1, { z: 0.12, step: 1, seed: 4 });
        });
        for (const s of [-1, 1]) {
          for (let i = 0; i < 4; i++)
            tyre(
              b,
              s * (6.2 - (i % 2) * 0.1),
              gy(s * 6.2) + 0.17 + i * 0.32,
              0.9 + (i % 2) * 0.1,
              [Math.PI / 2, 0, 0],
              0.55
            );
        }
      }, 7610)
    );
    hub = new THREE.Group();
    hub.add(
      mesh(b => {
        b.mt = 7;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          on(b, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0], [0.5, 0, a], () =>
            b.box(0.86, 0.3, 0.04, i % 2 ? '#c8402f' : '#f2e3bd', 0, 0, 0, [0, 0, 0], { bevel: 0.015, vary: 0.05 })
          );
        }
        b.mt = 4;
        b.cyl(0.2, 0.2, 0.14, '#d6cfc0', 0, 0, 0.05, [Math.PI / 2, 0, 0], { seg: 26 });
        b.cyl(0.05, 0.05, 1.1, IRON, 0, 0, -0.5, [Math.PI / 2, 0, 0], { seg: 10 });
      }, 7611)
    );
    hub.position.set(L.at[0], L.at[1], 0.1);
    root.add(hub);
    arm = new THREE.Group();
    arm.add(
      mesh(b => {
        b.mt = 4;
        b.cyl(0.1, 0.12, 1.9, STEEL, 0, 0.95, 0, [0, 0, 0], { seg: 16 });
        b.blob(0.2, IRON, 0, 0, 0);
        b.add(new Ring(0.24, 0.06, 8, 26), RUST, [0, 1.8, 0], [Math.PI / 2, 0, 0]);
        b.mt = 5;
        b.blob(0.5, '#d8a62e', 0, 2.35, 0, [1, 1, 0.5], { rough: 0.03 });
        for (let i = 0; i < 4; i++) {
          const a = (i - 1.5) * 0.2;
          b.beam([Math.sin(a) * 0.45, 2.6, 0], [Math.sin(a) * 1.15, 2.35 + Math.cos(a) * 0.98, 0], 0.13, '#d8a62e', {
            seg: 12
          });
          b.blob(0.135, '#d8a62e', Math.sin(a) * 1.15, 2.35 + Math.cos(a) * 0.98, 0);
        }
        b.beam([-0.4, 2.3, 0], [-0.95, 2.6, 0.05], 0.13, '#d8a62e', { seg: 12 });
        b.blob(0.135, '#d8a62e', -0.95, 2.6, 0.05);
        b.add(new Ring(0.36, 0.1, 8, 26), '#c8402f', [0, 1.95, 0], [Math.PI / 2, 0, 0], [1, 0.7, 1]);
      }, 7612)
    );
    arm.position.set(8.2, BASE + H + 0.15, 0);
    root.add(arm);
    root.updateMatrixWorld(true);
  }
  return {
    get at() {
      return at;
    },
    root,
    tick(dt, T, eye) {
      if (!at) {
        if (!rip.ready) return;
        build();
      }
      const d = Math.hypot(at.x - eye.x, at.z - eye.z);
      root.visible = d < 130;
      if (!root.visible) return;
      hub.rotation.z -= dt * (0.7 + 0.5 * Math.sin(T * 0.31));
      const w = (T * 0.25) % 1,
        k = sm(w / 0.12) * sm((0.72 - w) / 0.16);
      arm.rotation.z = -0.12 + Math.sin(T * 5.2) * 0.42 * k;
    },
    // the bulbs run along the word, one lamp after the other
    draw(dot, T, eye) {
      if (!at || !root.visible || Math.hypot(at.x - eye.x, at.z - eye.z) > 90) return;
      bulbs.forEach((p, i) => {
        const u = 0.5 + 0.5 * Math.sin(T * 3.2 - i * 0.55),
          f = i % 11 === 7 ? (Math.sin(T * 13) * Math.sin(T * 4.1) > 0.2 ? 0.25 : 1) : 1;
        tmp.copy(p).applyMatrix4(root.matrixWorld);
        dot(tmp, 0.9 + u * 0.8, 1, 0.74, 0.36, (0.18 + 0.5 * u) * f);
      });
    }
  };
}
