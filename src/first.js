// The First Camp, where every kid of the Fort Gotten world wakes up. Put together a piece at a time while you walk towards it, like Ripio. What people remember here makes new things grow: those pieces wait in late until somebody calls grow().
import { offTree } from './waymap.js';
import * as THREE from 'three';
import { masks } from './masks.js';
import { Build, rng } from './models.js';
import { areaKit, cutSheet } from './areakit.js';
import { letGo, U } from './world.js';
import { shadowSet, wearShadows, addShadow } from './look.js';
import { on, rope } from './kit.js';
import { FIRSTYARD } from './firstyard.js';
import { trail } from './ripiomap.js';
import {
  FIRST,
  F1,
  GATE1,
  FIRE1,
  POND,
  WAYS,
  LW1,
  campOut,
  wayDist,
  firstOut,
  firstGround,
  lane1,
  pondAt
} from './firstmap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  TAU = Math.PI * 2;
const COL = {
  g: '#5f6f3c',
  f: '#6b7a40',
  m: '#536c3b',
  l: '#70502f',
  n: '#7a4a30',
  d: '#7d6346',
  p: '#857a68',
  k: '#6e6353',
  v: '#817768',
  u: '#4d4133',
  s: '#a08d62',
  t: '#80694c'
};
// small moves, so that there is room to walk round everything: [kind, x, z] to [x, z, turned]
const MOVE = {
  'shack~108': [115, -86.2, 2.64],
  'dock-rope': [126.6, -108.4, Math.PI / 2],
  'rowboat-a': [131.4, -104.6, 0.5],
  // room to swing between the trail and the treehouse
  'tire-swing': [86.6, -119.2, 0],
  // clear of the roof of the petrol station
  'pickup-red': [76.9, -140, -Math.PI / 2],
  // beside the view of the tallest cube, and lighting the jetty instead
  'street-lamp~122': [124.6, -120.3, -Math.PI / 2],
  // off the trail of pictures, and away from the green house
  'stump-broken': [71.2, -99, 0],
  'car-overgrown': [127.7, -126.6, -Math.PI / 2]
};
// what a memory brings, in the order the old map had it
export const LATE = ['rowboat-a', 'a-frame', 'tarp-tent', 'radio-hut', 'watch-tower', 'shack'];
// where the cubes of the stack go: [shape, x, y, z, turned] from the middle of the lowest one
export const CUBES = [
  ['cube-window', 0.16, 3.55, 0.1, 0.12],
  ['cube-balcony', -0.2, 7.1, -0.08, -0.16],
  ['cube-laundry', 3.72, 0, -0.3, 0.06],
  ['cube-lamp', 3.5, 3.55, -0.15, -0.1],
  ['cube-garden', -3.75, 0, -0.35, -0.08],
  ['cube-open', 0.1, 10.65, 0.05, 0.1]
];
export const FIRSTBULBS = [],
  FIRSTWIRES = [];

export function makeFirst(X) {
  const { scene, W, renderer, small } = X,
    group = new THREE.Group(),
    near = e => Math.hypot(e.x - 104, e.z + 124) < 175,
    kit = areaKit({ scene, W, small, pre: 'fc-', shelves: W.shelves3, shapes: FIRSTYARD, on: near, lean: 1 }),
    { meshes, cast, stand, info, step, rest, walls, spare, crowd, heights, making, putting, slowly, things, plain } =
      kit,
    // single large pieces dissolve the same way as the crowds do
    fade = plain({ value: V(84, 112, 1) });
  group.name = 'first camp';
  scene.add(group);
  let state = 0,
    S = null,
    wait = null,
    hushed = false;
  const late = {},
    at = {};
  async function build() {
    await masks.ready;
    const t0 = performance.now(),
      R = rng(4711),
      ns = W.ns;
    await X.compile(kit.probe());
    const by = {},
      put = (k, x, z, a = 0) => {
        const o = { x, z, a, s: 1 };
        if (!at[k]) at[k] = o;
        o.y = heights(x, z, 1, 1);
        return o;
      };
    for (const [k0, x0, z0, a0, wait] of FIRST.things) {
      const k = k0 === 'pickup-rack' ? 'pickup-red' : k0;
      let x = F1.x + x0,
        z = F1.z + z0,
        a = a0;
      const m = MOVE[k] || MOVE[k + '~' + Math.floor(x)];
      if (m) [x, z, a] = m;
      const o = put(k, x, z, a);
      if (/rowboat|dock/.test(k)) o.y = 0;
      if (wait) late[k] = { k, o, on: 0 };
      else (by[k] ||= []).push(o);
    }
    by['fort-gate'] = [put('fort-gate', GATE1.x, GATE1.z, 0.02)];
    const dark = [];
    for (const k in by)
      if (!/pole|flag|cone|stool|dock/.test(k))
        for (const o of by[k])
          dark.push([
            o.x,
            o.z,
            /goodneeds|garage|trailer|stalls/.test(k)
              ? 6.4
              : /treehouse|gas|fox-house|camper|greenhouse|workshop/.test(k)
                ? 4.4
                : /store|cube|tower|car|pickup|truck|taxi|stand/.test(k)
                  ? 3
                  : 1.4
          ]);
    // ---- ground
    const pal = {},
      t2 = new THREE.Color(),
      g1 = (x, z) => firstGround(x, z, ns) || (ns(x * 0.17 + 5, z * 0.17) > 0.5 ? 'l' : 'n');
    for (const k in COL) pal[k] = new THREE.Color(COL[k]);
    await kit.land({
      x0: 42,
      x1: 167,
      z0: -196,
      z1: -84,
      st: small ? 1.05 : 0.62,
      dark,
      group,
      upTo: 0.12,
      height: (x, z) => W.heightAt(x, z) - 0.06 * cl((z < -152 ? 0 : campOut(x, z)) * 2, 0, 1) - (z > -85 ? 0.1 : 0),
      paint(t1, x, z, sh) {
        const w = (ns(x * 0.8, z * 0.8) - 0.5) * 3,
          w2 = (ns(x * 0.8 + 9, z * 0.8 + 4) - 0.5) * 3;
        t1.copy(pal[g1(x + w, z + w2)] || pal.d)
          .lerp(t2.copy(pal[g1(x + w + 1.2, z + w2 + 1.2)] || pal.d), 0.5)
          .multiplyScalar(Math.max(0.4, sh) * (0.88 + 0.24 * ns(x * 1.7, z * 1.7)));
      }
    });
    // ---- footpaths, pale enough to see where you can walk from far away
    {
      const s = small ? 0.9 : 0.5,
        wob = (x, z) => (ns(x * 0.55 + 3, z * 0.55) - 0.5) * 0.6 + (ns(x * 1.7, z * 1.7 + 8) - 0.5) * 0.24,
        box = { W, group, rest, x0: 52, z0: -172, nx: Math.ceil(104 / s), nz: Math.ceil(92 / s), s },
        val = o => (x, z) => Math.min(LW1 + o + wob(x, z) - lane1(x, z), -81 - z, (pondAt(x, z) - 1.12) * 9),
        up = small ? 0.03 : 0,
        A = new THREE.Color('#dcc79a'),
        B = new THREE.Color('#bd9f72'),
        E = new THREE.Color('#9a7a52'),
        K = new THREE.Color('#40301f'),
        W0 = new THREE.Color('#b0905f'),
        rim = [];
      await cutSheet(box, val(0.36), 0.03 + up, t => t.copy(K));
      await cutSheet(
        box,
        val(0),
        0.056 + up,
        (t, x, z) => {
          t.copy(A)
            .lerp(B, cl(ns(x * 0.8, z * 0.8) * 1.5 - 0.35))
            .lerp(E, cl((lane1(x, z) / LW1 - 0.7) * 2.2) * 0.7);
          if (ns(x * 0.3 + 40, z * 0.3) > 0.68) t.multiplyScalar(0.9);
          // and where it comes in from the camps outside it has their darker earth
          if (z > -92) t.lerp(W0, cl((z + 92) / 9));
        },
        rim
      );
      info.rim = rim.length;
      // half-sunk sticks and round stones along the edge, a stride apart
      const seen = [],
        kerb = {};
      for (const [p, q] of rim) {
        const x = (p[0] + q[0]) / 2,
          z = (p[1] + q[1]) / 2;
        if (z > -82 || seen.some(o => Math.hypot(o[0] - x, o[1] - z) < 1.15)) continue;
        seen.push([x, z]);
        const r = R();
        if (r < 0.3) continue;
        const a = -Math.atan2(q[1] - p[1], q[0] - p[0]) + (R() - 0.5) * 0.25,
          ex = Math.cos(a) * 0.5,
          ez = -Math.sin(a) * 0.5,
          log = r < 0.72;
        // a stick lies as low as its lower end, so neither end hangs over a dip
        (kerb[log ? 'kerb-log' : r < 0.93 ? 'kerb-stone' : 'kerb-cap'] ||= []).push({
          x,
          z,
          y: log
            ? Math.min(W.heightAt(x, z), W.heightAt(x + ex, z + ez), W.heightAt(x - ex, z - ez)) - 0.03
            : W.heightAt(x, z) + 0.01,
          a,
          s: 0.85 + R() * 0.35
        });
      }
      by.kerbs = kerb;
    }
    const kerb = by.kerbs;
    delete by.kerbs;
    await step(0.15);
    // ---- everything people built and dragged here
    const ks = Object.keys(by);
    for (const [i, k] of ks.entries()) {
      await slowly(putting(k, by[k], { to: 84 }));
      await step(0.15 + (0.5 * (i + 1)) / ks.length);
    }
    for (const k in kerb) await slowly(putting(k, kerb[k], { to: small ? 34 : 60 }));
    await step(0.67);
    // ---- plants: the same ones that grow in the swamp camp
    const pl = {},
      SAME = {
        'pine-d': 'pine-c',
        'oak-big': 'oak',
        'reeds-mini': 'reeds-short',
        lilypads: 'lily-pads'
      },
      BIG = /pine|spruce|oak|birch|dead/,
      room = (x, z, r) =>
        stand.every(
          o =>
            Math.abs(o.x - x) > 11 ||
            !(o.cols || []).some(
              c =>
                Math.hypot(
                  Math.max(0, Math.abs(x - c.x) - (c.w ?? c.r)),
                  Math.max(0, Math.abs(z - c.z) - (c.d ?? c.r))
                ) < r
            )
        ) &&
        Object.values(late).every(l => Math.hypot(l.o.x - x, l.o.z - z) > r + 2.6) &&
        X.keeps().every(q => Math.hypot(q[0] - x, q[1] - z) > r + (q[2] || 0.9)),
      grow = (k, x, z, s = 1) => {
        if (!offTree(k, x, z)) return;
        k = SAME[k] || k;
        if (!W.made[k]) k = W.made[k + '~'] ? k + '~' : BIG.test(k) ? 'pine-a' : 'bush-green';
        if (!W.made[k]) return;
        const wet = /^lily|hyac/.test(k);
        (pl[k] ||= []).push({
          x,
          z,
          y: wet ? 0 : W.heightAt(x, z) - (BIG.test(k) ? 0.1 : /fern|bush/.test(k) ? 0.14 : 0.03),
          a: R() * TAU,
          s
        });
      };
    for (const [i, [k, x0, z0, s]] of FIRST.plants.entries()) {
      if (i % 60 === 59) await rest();
      const x = F1.x + x0,
        z = F1.z + z0,
        big = BIG.test(k),
        e = pondAt(x, z);
      if (/lily/.test(k) ? e > 0.9 : /reed/.test(k) ? e < 0.75 || e > 1.25 : e < 1.15) continue;
      if (lane1(x, z) < LW1 + (big ? 1.2 : /bush/.test(k) ? 0.9 : 0.45) || wayDist(x, z) < 3.4) continue;
      if (!room(x, z, big ? 1.5 : 0.45) || campOut(x, z) > 2) continue;
      grow(k, x, z, (s || 1) * (0.85 + R() * 0.3));
    }
    info.lily = Object.keys(W.made).filter(k => /^(lily|reed|hyac|cattail)/.test(k));
    const lilies = info.lily.filter(k => /^lily/.test(k)),
      reeds = info.lily.filter(k => /^(reed|cattail)/.test(k));
    for (let i = 0; i < 90; i++) {
      const a = R() * TAU,
        r = 0.45 + R() * 0.75,
        x = POND.x + Math.cos(a) * POND.rx * r,
        z = POND.z + Math.sin(a) * POND.rz * r,
        e = pondAt(x, z);
      if (Math.abs(z + 108.4) < 1.7 && x < 131.5) continue;
      if (e < 0.84 && R() < 0.34 && lilies.length) grow(lilies[Math.floor(R() * lilies.length)], x, z, 0.8 + R() * 0.5);
      else if (e > 0.94 && e < 1.16 && reeds.length && lane1(x, z) > 2)
        grow(reeds[Math.floor(R() * reeds.length)], x, z, 0.75 + R() * 0.4);
    }
    const PINE = ['pine-a', 'pine-b', 'spruce-a', 'pine-c', 'pine-b', 'spruce-a', 'oak'],
      trees = [];
    for (let x = 44; x < 166; x += 3.1)
      for (let z = -193; z < -84; z += 3.1) {
        const p = x + (R() - 0.5) * 2.4,
          q = z + (R() - 0.5) * 2.4,
          o = firstOut(p, q);
        if (o < 1.4 || o > 15 || R() < 0.16 + cl((o - 6) / 20)) continue;
        if (wayDist(p, q) < 4.6 || trees.some(t => Math.hypot(t[0] - p, t[1] - q) < 2.7)) continue;
        if (q > -98 && W.collide(V(p, 1.5, q), 1.4)) continue; // the woods of the swamp camp reach this far
        trees.push([p, q]);
        grow(PINE[Math.floor(R() * 7)], p, q, 0.85 + R() * 0.5);
        if (trees.length % 30 === 29) await rest();
      }
    const UNDER = [
      'fern-a',
      'fern-b',
      'bush-green',
      'e-fern',
      'bush-rust',
      'flora-moss',
      'flora-bloom',
      'flora-star',
      'flora-shroom',
      'flora-grass',
      'flora-clover',
      'flora-grass',
      'flora-fiddle',
      'bush-ochre'
    ];
    for (const P of WAYS)
      for (let i = 0; i < P.length - 1; i++) {
        const [a, b] = P[i],
          [c, d] = P[i + 1],
          L = Math.hypot(c - a, d - b);
        for (let s = 0; s < L; s += 0.8) {
          const q = R() < 0.5 ? -1 : 1,
            e = (1.9 + R() * 3) * q,
            x = a + ((c - a) * s) / L + ((d - b) / L) * e,
            z = b + ((d - b) * s) / L - ((c - a) / L) * e;
          const k = UNDER[Math.floor(R() * 14)];
          if (trail(x, z)[0] < 3.6 || wayDist(x, z) < (/bush/.test(k) ? 3 : 2.1) || !room(x, z, 0.5)) continue;
          grow(k, x, z, 0.75 + R() * 0.5);
        }
      }
    for (let i = 0; i < (small ? 1100 : 3000); i++) {
      const x = 52 + R() * 112,
        z = -178 + R() * 96,
        o = campOut(x, z);
      if (i % 300 === 299) await rest();
      if (o > 1.5 || lane1(x, z) < LW1 + 0.4 || pondAt(x, z) < 1.2) continue;
      const l = g1(x, z);
      if (R() > (/[gfm]/.test(l) ? 1 : 0.42) || !room(x, z, 0.2)) continue;
      const t = R();
      grow(
        t < 0.56
          ? 'flora-grass'
          : t < 0.8
            ? 'flora-clover'
            : t < 0.85
              ? 'flora-moss'
              : t < 0.91
                ? 'flora-bloom'
                : t < 0.95
                  ? 'fern-b'
                  : 'flora-star',
        x,
        z,
        0.7 + R() * 0.7
      );
    }
    // no tree and no tall flower stands in front of a name: [kind, metres in front of it, half as far to the sides]
    const clear = [];
    for (const [k, d, w, q = 1] of [
      ['junk-store', 9, 4.5],
      ['trailer-truck', 9, 6.5],
      ['trailer-truck', 9, 6.5, -1],
      ['goodneeds', 12, 6],
      ['market-stalls', 7.5, 5]
    ]) {
      const o = stand.find(o => o.k === k);
      if (o) clear.push([o.x, o.z, Math.sin(o.a) * q, Math.cos(o.a) * q, d, w]);
    }
    for (const k in pl)
      if (!/flora-(grass|clover|moss)/.test(k))
        pl[k] = pl[k].filter(o =>
          clear.every(([x, z, s, c, far, w]) => {
            // ferns only in the first few steps
            const d = BIG.test(k) || /sapling|bloom/.test(k) ? far : 4,
              f = (o.x - x) * s + (o.z - z) * c;
            return f < 0 || f > d || Math.abs((o.x - x) * c - (o.z - z) * s) > w;
          })
        );
    await step(0.74);
    // the plants' own surfaces are made ready here, so the first look at them costs nothing
    {
      const warm = new THREE.Group(),
        met = new Set();
      for (const k in pl) {
        const m = W.made[k];
        if (!m.g.geo || !m.comes || W.thin[k] || met.has(m.kin)) continue;
        met.add(m.kin);
        warm.add(new THREE.InstancedMesh(m.g.geo, m.comes(U.gone), 1));
      }
      if (warm.children.length) await X.compile(warm);
    }
    const cols = [];
    for (const k in pl) {
      const m = W.made[k],
        thin = W.thin[k];
      if (!m.g.geo) continue;
      crowd(
        m.g.geo,
        thin || null,
        thin ? [u => W.leafOut(1, u), u => W.leafOut(-1, u)] : [m.comes || plain],
        pl[k],
        BIG.test(k) ? 84 : /flora-(grass|clover)/.test(k) ? 40 : 65,
        !/^flora/.test(k)
      );
      if (BIG.test(k))
        for (const o of pl[k]) cols.push({ t: 0, x: o.x, z: o.z, r: 0.33 * o.s, y0: o.y - 1, y1: o.y + 8 * o.s });
      await step(0.78);
    }
    W.addCol(cols);
    info.trees = cols.length;
    // ---- lights on wires from pole to pole
    {
      const b = new Build(91),
        top = (x, z) => {
          const h = W.below(x, 9, z).y,
            g = W.heightAt(x, z);
          return V(x, g + Math.min(4.2, Math.max(3.1, h - g + 0.2)), z);
        };
      Build.lite = small;
      const own = (x, z) => {
          // hang them from a pole that stands there already
          const o = stand.find(o => o.k === 'pole-bulbs' && Math.hypot(o.x - x, o.z - z) < 2.6);
          return o ? [o.x, o.z] : [x, z];
        },
        L = FIRST.strings.map(q => [...own(F1.x + q[0], F1.z + q[1]), ...own(F1.x + q[2], F1.z + q[3])]);
      for (let i = 0; i < 6; i++) {
        // a ring of them round the big fire
        const at = k => {
          // the third stands beside the tent, not in it
          const [a, r] = k % 6 === 2 ? [2, 6] : [((k % 6) * TAU) / 6 + 0.3, 6.6];
          return [FIRE1.x + Math.cos(a) * r, FIRE1.z + Math.sin(a) * r];
        };
        L.push([...at(i), ...at(i + 1)]);
      }
      const poles = new Map();
      for (const [x0, z0, x1, z1] of L) {
        const A = top(x0, z0),
          B = top(x1, z1),
          M = A.distanceTo(B),
          n = Math.round(M / 0.9),
          sag = M * 0.07;
        for (const p of [A, B]) {
          const k = Math.round(p.x) + ',' + Math.round(p.z);
          if (poles.has(k)) continue;
          poles.set(k, 1);
          if (stand.some(o => /pole/.test(o.k) && Math.hypot(o.x - p.x, o.z - p.z) < 1)) continue;
          const g = W.heightAt(p.x, p.z);
          b.mt = 2;
          b.cyl(0.05, 0.075, p.y - g + 0.25, '#8a6a4c', p.x, (p.y + g) / 2, p.z, [0.01, 0, 0.02], {
            seg: small ? 6 : 9
          });
          W.addCol([{ t: 0, x: p.x, z: p.z, r: 0.14, y0: g - 1, y1: p.y }]);
        }
        b.mt = 8;
        rope(b, A.toArray(), B.toArray(), sag, 0.013, '#2c2825', small ? 6 : 10);
        FIRSTWIRES.push({ p: V((A.x + B.x) / 2, (A.y + B.y) / 2 - sag - 0.3, (A.z + B.z) / 2) });
        for (let k = 1; k < n; k++) {
          const u = k / n,
            p = A.clone().lerp(B, u);
          p.y -= sag * 4 * u * (1 - u);
          b.mt = 8;
          b.cyl(0.02, 0.025, 0.07, '#2f2a26', p.x, p.y - 0.045, p.z, [0, 0, 0], { seg: 6 });
          b.mt = 1;
          b.blob(0.05, '#ffd58a', p.x, p.y - 0.13, p.z, [1, 1.25, 1], { glow: 9, vary: 0.05 });
          FIRSTBULBS.push(V(p.x, p.y - 0.13, p.z));
        }
      }
      const g = b.finish().geo;
      Build.lite = false;
      g.computeBoundingSphere();
      spare(g);
      const m = new THREE.Mesh(g, fade);
      m.matrixAutoUpdate = false;
      m.userData.casts = 1;
      group.add(m);
    }
    await step(0.79);
    // ---- what a memory can bring: made now, kept out of sight
    const made = async (id, k, o) => {
      const A = await slowly(making(k, 900 + Object.keys(late).length * 17)),
        key = 'fc-late-' + id,
        m = new THREE.Mesh(A.g, fade);
      A.g.computeBoundingSphere();
      m.position.set(o.x, o.y, o.z);
      m.rotation.y = o.a;
      m.visible = false;
      group.add(m);
      W.key2[key] = A.g;
      A.g.userData.top = W.tops(A.g);
      late[id] = { id, k, o, A, m, key, on: 0, t: 1 };
      info.tris += A.n;
    };
    for (const k of LATE) if (late[k]) await made(k, k, late[k].o);
    const C = at['cube-stack'];
    for (const [k, x, y, z, a] of CUBES) {
      const c = Math.cos(C.a),
        s = Math.sin(C.a);
      await made(k, k, { x: C.x + x * c + z * s, y: C.y + y, z: C.z + z * c - x * s, a: C.a + a, s: 1 });
      await step(0.8);
    }
    await X.furnish?.({
      group,
      stand,
      step,
      walls,
      cast,
      things,
      heights,
      at,
      late,
      spare,
      rest,
      fade,
      soft: plain({ value: V(58, 76, 1) })
    });
    for (const id of X.grown?.() || []) grown(id, 1);
    // ---- its own shadows
    S = shadowSet(74, V(104, 0, -124), small ? 1280 : 2304, small ? 640 : 1024);
    for (const id in late)
      if (late[id].on) {
        const s = new THREE.Mesh(late[id].A.g, W.lit);
        s.matrixAutoUpdate = false;
        late[id].m.updateWorldMatrix(true, false);
        s.matrix.copy(late[id].m.matrixWorld);
        s.matrixWorld.copy(s.matrix);
        cast.push(s);
      }
    await kit.shade(renderer, S, {
      near: c => c.x > 30 && c.x < 182 && c.z < -44,
      moonD: X.moonD,
      group,
      cam: X.cam
    });
    await rest();
    if (!X.keep) letGo(meshes.filter(m => m.geometry.userData.top || !m.geometry.attributes.piv));
    info.ms = Math.round(performance.now() - t0);
    kit.prog = 1;
    state = 2;
    X.ready?.();
  }
  // a late piece becomes real: floors, walls and all. now: without the show
  const grown = (id, now) => {
    const l = late[id];
    if (!l || l.on || !l.m) return false;
    l.on = 1;
    l.m.visible = true;
    if (l.A.col.length || l.A.rl) stand.push({ k: l.k, ...l.o, cols: walls(l.A.col, l.A.rl, l.o) });
    if (l.A.col.length) W.shelves3.push([l.o, l.key]);
    l.t = now ? 1 : 0;
    l.m.scale.setScalar(now ? 1 : 0.001);
    return true;
  };
  let away = null;
  const hide = on => {
    if (!away) {
      const lod = new Set(W.lods.map(l => l.a));
      away = W.still.filter(
        o =>
          !lod.has(o) &&
          (() => {
            const b = o.boundingSphere || o.geometry.boundingSphere;
            return b && b.center.z + o.position.z - Math.min(b.radius, 30) > -36;
          })()
      );
      for (const t of W.tiles() || []) if (t.box.min.z > -40) away.push(t.m);
    }
    for (const o of away) o.visible = !on;
    hushed = on;
  };
  const api = {
    info,
    group,
    stand,
    late,
    at,
    get ready() {
      return state === 2;
    },
    get prog() {
      return kit.prog;
    },
    get state() {
      return state;
    },
    get shadows() {
      return S;
    },
    load(fast) {
      if (fast) kit.pace = 0;
      return (wait ||=
        ((state = 1),
        (kit.pace = fast ? 0 : 34),
        build().catch(e => {
          console.error(e);
          state = 0;
          wait = null;
          throw e;
        })));
    },
    hurry() {
      kit.pace = 0;
    },
    grow: grown,
    inside: p => p.z < -80 && p.x > 40 && p.x < 167,
    tick(dt) {
      for (const id in late) {
        const l = late[id];
        if (!l.on || l.t >= 1) continue;
        l.t = Math.min(1, l.t + dt / 1.5);
        const u = l.t - 1,
          e = 1 + 2.2 * u * u * u + 1.2 * u * u; // a little past its size, and back
        l.m.scale.set(e, l.t < 1 ? e * (1 + 0.12 * Math.sin(l.t * 9) * (1 - l.t)) : 1, e);
        if (l.t >= 1) {
          l.m.scale.setScalar(1);
          l.m.updateMatrixWorld();
          addShadow(renderer, l.m, X.moonD, S);
        }
      }
    },
    // true while its own shadows are the ones to wear
    show(eye) {
      const here = state === 2 && near(eye);
      group.visible = here;
      const mine = here && eye.z < -62 && eye.x > 40 && eye.x < 172;
      if (mine) wearShadows(S);
      const h = mine && eye.z < -128;
      if (h !== hushed) hide(h);
      return mine;
    }
  };
  return api;
}
