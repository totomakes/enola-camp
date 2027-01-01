// Lost suitcases. Every kid arrived with one, and eight of them never turned up. Each is hidden in another part of the world, and there is one thing in it worth keeping.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on, rope } from './kit.js';
import { along } from './ripiomap.js';
import { TREE } from './treemap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  sm = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
const w1 = along(58),
  w2 = along(112),
  side = ([x, z, a], d) => [x + Math.cos(a) * d, z - Math.sin(a) * d];
// what is in it, where, which way it faces, its colour, a hint for the notebook, and whether Ripio has to stand first
export const CASES = [
  ['welly', [-19, 32], 0.6, '#8a4a32', 'Where the camp goes soggy.'],
  ['propeller', [TREE.x + 15, TREE.z + 13], -2.2, '#3f7f8a', 'Somebody sat under the big tree house and looked up.'],
  ['pan', [14, 96], 2.6, '#c9962c', 'Out with the relics, on the far side of the field.'],
  ['tube', [-9, 119.2], 1.9, '#6a4f8a', 'In the clockmaker\u2019s yard.'],
  ['lantern', [359, 129], -1.9, '#4f7d4a', 'The giant helmet can almost see it.'],
  ['whistle', side(w1, 3.3), w1[2] - 1.57, '#a5543c', 'A third of the way down the path to Ripio.', 1],
  ['paint', side(w2, -3.3), w2[2] + 1.57, '#2f6f8f', 'Nearly at Ripio, just off the path.', 1],
  ['skates', [262, -78], 2.2, '#b8482f', 'In the middle of the junkyard.', 1]
];
export function makeFinds(X, rip) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    got = () => (G().bags ||= []);
  const mesh = (fn, seed) => {
    Build.lite = small;
    const b = new Build(seed);
    b.mt = 5;
    fn(b);
    const m = new THREE.Mesh(b.finish().geo, W.lit);
    Build.lite = false;
    m.castShadow = true;
    m.userData.always = m.userData.casts = true;
    return m;
  };
  const H = 0.24,
    L = 0.42,
    D = 0.27; // half a suitcase
  const half = (b, c, top) => {
    const y = top ? 1 : 0;
    b.mt = 5;
    const w = 0.025;
    b.box(L * 2, w, D * 2, c, 0, top ? H * 0.62 : 0.02, 0, [0, 0, 0], { bevel: 0.012, vary: 0.06 });
    for (const e of [-1, 1]) {
      b.box(L * 2, H * (top ? 0.62 : 1), w, c, 0, H * (top ? 0.31 : 0.5), e * (D - 0.012), [0, 0, 0], {
        bevel: 0.012,
        vary: 0.06
      });
      b.box(w, H * (top ? 0.62 : 1), D * 2, c, e * (L - 0.012), H * (top ? 0.31 : 0.5), 0, [0, 0, 0], {
        bevel: 0.012,
        vary: 0.06
      });
    }
    b.box(L * 1.9, 0.012, D * 1.86, '#e6d3b0', 0, top ? H * 0.58 : 0.042, 0, [0, 0, 0], { vary: 0.03 });
    for (let i = 0; i < 6; i++)
      b.box(0.03, 0.014, D * 1.86, '#c98a78', -L * 0.78 + i * L * 0.31, top ? H * 0.575 : 0.045, 0, [0, 0, 0], {
        vary: 0
      });
    b.mt = 4;
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        b.blob(0.05, '#c9962c', x * (L - 0.02), top ? H * 0.56 : 0.04, z * (D - 0.02), [1, 0.8, 1], {
          vary: 0.04,
          rough: 0
        });
      }
    b.mt = 5;
    for (const x of [-0.2, 0.2]) {
      b.box(0.05, 0.014, D * 2.02, '#6a4024', x, top ? H * 0.64 : 0.006, 0, [0, 0, 0], { bevel: 0.004 });
      for (const e of [-1, 1])
        b.box(0.05, H * (top ? 0.64 : 0.98), 0.014, '#6a4024', x, H * (top ? 0.32 : 0.5), e * (D + 0.006), [0, 0, 0], {
          bevel: 0.004
        });
    }
  };
  const stamp = (b, i) => {
    b.mt = 7;
    const C = ['#f0c04a', '#d8402f', '#3f9a94', '#f4ead2', '#b98ad0'];
    for (let k = 0; k < 4; k++) {
      const x = [-0.3, -0.02, 0.08, 0.32][k],
        z = [0.1, -0.12, 0.13, -0.05][k];
      if ((k + i) % 3) b.cyl(0.068, 0.068, 0.01, C[(k + i) % 5], x, H * 0.7, z, [0, 0, 0], { seg: 26 });
      else b.box(0.17, 0.01, 0.11, C[(k + i) % 5], x, H * 0.7, z, [0, k + i, 0], { bevel: 0.003 });
      b.blob(0.022, C[(k + i + 2) % 5], x, H * 0.705, z, [1, 0.3, 1], { vary: 0 });
    }
  };
  const bags = CASES.map((c, i) => ({ i, id: c[0], c, at: null, k: 0, out: -1, root: null, lid: null, toy: null }));
  // it stands on firm ground, clear of whatever else is there
  function place(o) {
    const [x0, z0] = o.c[1];
    let best = null;
    for (let n = 0; n < 160 && !best; n++) {
      const r = Math.sqrt(n) * 0.55,
        a = n * 2.4,
        x = x0 + Math.cos(a) * r,
        z = z0 + Math.sin(a) * r,
        y = W.heightAt(x, z);
      if (y < 0.12) continue;
      const s = Math.max(
        Math.abs(W.heightAt(x + 0.5, z) - y),
        Math.abs(W.heightAt(x, z + 0.5) - y),
        Math.abs(W.heightAt(x - 0.5, z) - y),
        Math.abs(W.heightAt(x, z - 0.5) - y)
      );
      if (s > 0.2 || W.below(x, y + 3, z).y > y + 0.06) continue;
      tmp.set(x, y + 0.6, z);
      if (W.collideBody(tmp, y + 0.08, 1.2, 0.75)) continue;
      best = V(x, y, z);
    }
    if (!best) {
      o.off = 1;
      return;
    }
    o.at = best;
    o.p = best.clone().setY(best.y + 0.45);
    const g = (o.root = new THREE.Group());
    g.position.copy(best);
    g.rotation.set(
      Math.atan2(W.heightAt(best.x, best.z + 0.4) - W.heightAt(best.x, best.z - 0.4), 0.8) * -1,
      o.c[2],
      0,
      'YXZ'
    );
    g.scale.setScalar(1.25);
    g.add(
      mesh(b => {
        half(b, o.c[3], 0);
        b.mt = 4;
        for (const x of [-0.2, 0.2]) {
          b.box(0.07, 0.07, 0.02, '#d8b25a', x, H * 0.86, D + 0.02, [0, 0, 0], { bevel: 0.01 });
          b.cyl(0.014, 0.014, 0.03, '#8f887d', x, H * 0.86, D + 0.03, [Math.PI / 2, 0, 0], { seg: 8 });
        }
        b.mt = 5;
        b.tube(
          [
            [-0.1, H * 0.62, D + 0.01],
            [-0.09, H * 0.5, D + 0.08],
            [0, H * 0.46, D + 0.095],
            [0.09, H * 0.5, D + 0.08],
            [0.1, H * 0.62, D + 0.01]
          ],
          0.017,
          0.017,
          '#4a2c1c',
          { per: 5 }
        );
        b.beam([0.3, H * 0.8, D + 0.015], [0.34, H * 0.35, D + 0.05], 0.004, '#d9cdb4', { seg: 5 });
        b.mt = 7;
        b.box(0.09, 0.13, 0.006, '#f2e3bd', 0.345, H * 0.2 + 0.01, D + 0.05, [0.1, 0, 0.12], { bevel: 0.003 });
      }, 7800 + o.i)
    );
    o.lid = new THREE.Group();
    o.lid.position.set(0, H, -D);
    const m = mesh(b => {
      half(b, o.c[3], 1);
      stamp(b, o.i);
    }, 7820 + o.i);
    m.position.z = D;
    o.lid.add(m);
    g.add(o.lid);
    scene.add(g);
    g.updateMatrixWorld(true);
    W.addCol([{ t: 0, x: best.x, z: best.z, r: 0.42, y0: best.y - 1, y1: best.y + 0.4 }]);
    o.k = got().includes(o.i) ? 1 : 0;
  }
  const open = o => {
    if (got().includes(o.i)) return;
    got().push(o.i);
    o.out = 0;
    snd.clunk(0.4);
    snd.snap(0.3);
    X.tell('bag');
  };
  return {
    bags,
    open,
    get n() {
      return got().length;
    },
    hints: () => bags.filter(o => !got().includes(o.i)).map(o => o.c[4]),
    marks: () => bags.filter(o => o.at && !got().includes(o.i)).map(o => o.p),
    see(see) {
      for (const o of bags)
        if (o.at && !got().includes(o.i) && me.p.distanceToSquared(o.p) < 40)
          see(o.p, 3, 0, { x: () => open(o), say: 'Open the suitcase', p: o.p });
    },
    tick(dt, T, go) {
      for (const o of bags) {
        if (!o.at) {
          if (!o.off && (!o.c[5] || rip.ready) && Math.hypot(o.c[1][0] - me.p.x, o.c[1][1] - me.p.z) < 75) {
            place(o);
            return;
          }
          continue;
        }
        const has = got().includes(o.i);
        o.k += ((has ? 1 : 0) - o.k) * damp(has ? 3.4 : 8, dt);
        const d = o.p.distanceTo(me.p);
        if (!has && go && d < 11) {
          o.hum = (o.hum || 0) - dt;
          if (o.hum <= 0) {
            o.hum = 1.1 + d * 0.16;
            snd.note(7 + (o.i % 3), 0.018 + 0.03 * (1 - d / 11), 0.5);
          }
        }
        if (o.out >= 0) {
          o.out += dt;
          if (!o.toy && o.out > 0.35) {
            o.toy = X.model(o.id);
            if (o.toy) {
              scene.add(o.toy);
              snd.chord([4, 7, 9, 12, 14], 0.07, 0.07);
            }
          }
          if (o.out > 2.7) {
            if (o.toy) {
              scene.remove(o.toy);
              o.toy = null;
            }
            o.out = -1;
            X.give(o.id);
          }
        }
      }
    },
    show(dt, T, eye) {
      for (const o of bags) {
        if (!o.root) continue;
        const d = o.at.distanceTo(eye);
        o.root.visible = d < 55;
        if (!o.root.visible) continue;
        const k = sm(o.k);
        o.lid.rotation.x = -2.0 * k - Math.sin(Math.min(1, o.k) * Math.PI) * 0.12;
        if (o.toy) {
          const u = o.out - 0.35,
            up = sm(u / 0.9),
            fly = sm((u - 1.55) / 0.75);
          tmp.copy(o.at);
          tmp.y += 0.35 + up * 1.15 + Math.sin(u * 2.4) * 0.04;
          tmp.lerp(t2.copy(me.p).setY(me.p.y + 0.3), fly);
          o.toy.position.copy(tmp);
          o.toy.rotation.set(0, u * 2.1, 0);
          o.toy.scale.setScalar(o.toy.userData.s * (0.05 + 0.95 * sm(u / 0.5)) * (1 - 0.8 * fly));
        }
      }
    },
    draw(dot, T, eye) {
      const see = X.goggles();
      for (const o of bags) {
        if (!o.at || got().includes(o.i)) {
          if (o.at && o.out >= 0) {
            const u = sm(o.out / 0.6) * sm((2.7 - o.out) / 0.6);
            dot(tmp.copy(o.at).setY(o.at.y + 0.6), 3.2, 1, 0.8, 0.45, 0.5 * u);
            for (let i = 0; i < 8; i++) {
              const w = (T * 0.8 + i / 8) % 1,
                a = i * 2.4;
              dot(
                tmp.set(
                  o.at.x + Math.cos(a) * 0.5 * (1 - w),
                  o.at.y + 0.3 + w * 1.9,
                  o.at.z + Math.sin(a) * 0.5 * (1 - w)
                ),
                0.26 * (1 - w),
                1,
                0.86,
                0.5,
                u * (1 - w)
              );
            }
          }
          continue;
        }
        const d = o.p.distanceTo(eye);
        if (d < 40) {
          const tw = Math.pow(0.5 + 0.5 * Math.sin(T * 2.2 + o.i * 2), 8);
          dot(
            tmp.copy(o.p).setY(o.at.y + 0.42),
            0.4 + tw * 1.1,
            1,
            0.84,
            0.5,
            (0.16 + 0.84 * tw) * Math.min(1, (40 - d) / 10)
          );
        }
        if (see && d < 160)
          for (let i = 0; i < 7; i++)
            dot(
              tmp.copy(o.p).setY(o.at.y + 1 + i * 1.5 + Math.sin(T * 2 + i) * 0.1),
              0.7 - i * 0.06,
              0.5,
              1,
              0.9,
              0.5 - i * 0.06
            );
      }
    }
  };
}
const t2 = V();
