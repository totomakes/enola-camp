// Jesterday, the lost carnival. The ground, the river and its bridges, the footpaths, the woods and everything that stands about, put together a piece at a time while you walk towards it, like Ripio and the First Camp.
// The rides and the tents people live in come from files of their own: they hang on to furnish().
import { offTree } from './waymap.js';
import { makeGlow, POLE } from './jestglow.js';
import * as THREE from 'three';
import { masks } from './masks.js';
import { rng } from './models.js';
import { areaKit, cutSheet } from './areakit.js';
import { letGo, U } from './world.js';
import { shadowSet, wearShadows } from './look.js';
import { JESTYARD, LEAN } from './jestyard.js';
import { DROPPED } from './jestbits.js';
import { fortGround, outside } from './fortmap.js';
import {
  JEST,
  KEY,
  POWER,
  BRIDGES,
  BRW,
  LAMPSJ,
  LANESJ,
  LWJ,
  EASTJ,
  jestOut,
  jestGround,
  letterJ,
  laneJ,
  wetJ,
  wayOutJ
} from './jestmap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  TAU = Math.PI * 2;
const COL = {
  g: '#616e3e',
  f: '#75803f',
  m: '#536a3b',
  l: '#70502f',
  n: '#6f4630',
  d: '#846748',
  p: '#857a68',
  k: '#75695a',
  v: '#857c6e',
  u: '#4b3f32',
  s: '#a38f63',
  t: '#80694c'
};
// plants the old map had, and what grows here in their place
const SAME = {
  'pine-d': 'spruce-a',
  'oak-big': 'oak',
  'oak-rust': 'oak',
  'moss-tree': 'snag-moss',
  'reeds-mini': 'reeds-short',
  lilypads: 'lily-pads',
  'bush-flower': 'flora-bloom',
  'big-leaf': 'elephant-ear',
  log: 'log-fern',
  turf: 'flora-moss',
  'stump-broken': 'stump'
};
const BIG = /pine|spruce|oak|birch|dead|snag/;

// how much floor somebody has: half as wide, half as deep, and how far its middle lies to the front
const ROOMY = {
  'jest-yellow-tent': [2.95, 2.95],
  'jest-striped-tent': [2.7, 2.7],
  'jest-fallen-tent': [2.4, 2.3],
  'jest-skull-tent': [1.5, 1.9],
  'jest-pavilion': [2.2, 2.2],
  'jest-stump-deck': [1.3, 1.3],
  'jest-kat-shack': [2.1, 1.9, 0.2],
  'jest-patch-hut': [1.8, 1.9, 0.3],
  'jest-bed-sand': [1.15, 1, -0.1],
  'jest-bed-teal': [1.15, 1, -0.1],
  // these only want their own floor: middle to side, middle to front, where the middle is, and how far tall plants stay off
  'jest-covered-wagon': [1.95, 1.05, 0, 0.5],
  'jest-wagon': [1.9, 1.15, 0, 0.5],
  'jest-kettle-cart': [1.05, 0.7, 0, 0.5],
  'jest-water-trailer': [1.9, 0.95, 0, 0.4],
  'jest-cage': [1.5, 1, 0, 0.5],
  'jest-organ': [1.2, 0.75, 0, 0.9],
  'jest-jar-trolley': [0.8, 0.5, 0, 0.5],
  'jest-vending-red': [0.6, 0.5, 0.1, 0.9],
  'jest-vending-teal': [0.6, 0.5, 0.1, 0.9],
  van: [2.5, 1.15, 0, 0.5],
  'jest-boat-swing': [1.9, 1.2, 0, 0.9],
  'jest-lone-horse': [0.85, 0.85, 0, 0.5],
  'jest-dice-sign': [1.3, 0.8, 0.45, 1],
  'jest-juggler': [1.25, 0.95, 0.1, 0.5],
  'jest-washing': [1.7, 0.2, 0, 0.5],
  'jest-mask-rack': [1.3, 0.25, 0, 1],
  'jest-mask-totem': [0.45, 0.45, 0, 1],
  'jest-scarecrow': [0.5, 0.45, 0, 1],
  'jest-canes': [0.45, 0.45, 0, 0.5],
  'jest-flag': [0.35, 0.35, 0.05, 0.5],
  'jest-mushroom': [0.45, 0.45, 0, 0.9],
  'jest-planter': [1.35, 0.75, 0, 0.4],
  'jest-log-bench': [1.15, 0.65, 0, 0.9],
  'jest-smile-seat': [0.85, 0.75, 0, 0.9],
  'jest-duck-rail': [1.8, 0.15, 0, 0.7],
  'jest-screen': [2.3, 0.2, 0, 0.4]
};
export function makeJest(X) {
  const { scene, W, renderer, small, me } = X,
    group = new THREE.Group(),
    near = e => e.x > 70 && e.z > -40 && e.x < 430,
    kit = areaKit({ scene, W, small, pre: 'je-', shelves: W.shelves4, shapes: { ...JESTYARD, ...POLE }, on: near }),
    { meshes, cast, stand, info, step, rest, walls, spare, crowd, heights, shape, things, plain } = kit;
  group.name = 'jesterday';
  group.visible = false;
  scene.add(group);
  let state = 0,
    S = null,
    S2 = null,
    wait = null,
    pool = null,
    hushed = false;
  const st = () => {
      const g = X.G();
      return { lamps: (g.jestLamps ||= []) };
    },
    lamps = LAMPSJ.map(([x, z], i) => ({ i, x, z, p: V(x, 3, z), k: 0 })),
    // what shines here: { p, r, c, k }. Anybody may add to it; the nearest ones are lit
    lights = [];
  const WARM = new THREE.Color(1, 0.56, 0.22),
    glow = makeGlow(X);
  async function build() {
    await masks.ready;
    const t0 = performance.now(),
      R = rng(1977),
      ns = W.ns;
    await X.compile(kit.probe());
    const by = {},
      put = (k, x, z, a = 0, w = 1, d = 1) => ({ x, z, a, s: 1, y: heights(x, z, w, d) });
    for (const [k, x, z, a] of JEST.things)
      if (kit.has(k)) (by[k] ||= []).push(put(k, x, z, a));
      else (info.miss ||= []).push(k);
    for (const [i, [t, p, q, o, d]] of BRIDGES.entries()) {
      const at = v => (d === 'x' ? W.heightAt(v, o) : W.heightAt(o, v)),
        m = (p + q) / 2;
      by['jest-bridge-' + i] = [
        {
          x: d === 'x' ? m : o,
          z: d === 'x' ? o : m,
          a: d === 'x' ? Math.PI / 2 : 0,
          s: 1,
          y: Math.min(at(p), at(q)) - 0.04
        }
      ];
    }
    by['jest-lamp'] = LAMPSJ.map(([x, z]) => {
      // the arm reaches over the path
      let a = 0,
        b = 99;
      for (let i = 0; i < 24; i++) {
        const t = (i / 24) * TAU,
          e = Math.min(
            laneJ(x + Math.sin(t) * 1.6, z + Math.cos(t) * 1.6),
            wayOutJ(x + Math.sin(t) * 1.6, z + Math.cos(t) * 1.6)
          );
        if (e < b) [a, b] = [t, e];
      }
      return put('jest-lamp', x, z, a, 0.2, 0.2);
    });
    for (const [i, o] of by['jest-lamp'].entries())
      lamps[i].p.set(o.x + Math.sin(o.a) * 0.72, o.y + 2.62, o.z + Math.cos(o.a) * 0.72);
    // a dock wherever the old map had one, its foot on the nearest dry bank
    for (const [x0, z0] of [
      [197.8, 145.2],
      [218.3, 161.4],
      [262, 168]
    ]) {
      let best = null,
        d0 = 1e9;
      for (let x = x0 - 14; x <= x0 + 14; x += 0.7)
        for (let z = z0 - 14; z <= z0 + 14; z += 0.7) {
          const w = wetJ(x, z);
          if (w < 0.12 || w > 0.2 || jestOut(x, z) > -1) continue;
          const gx = wetJ(x + 1, z) - wetJ(x - 1, z),
            gz = wetJ(x, z + 1) - wetJ(x, z - 1),
            l = Math.hypot(gx, gz);
          if (l < 0.05) continue;
          const u = gx / l,
            v = gz / l,
            d = Math.hypot(x - x0, z - z0);
          if (d >= d0 || wetJ(x + u * 4, z + v * 4) < 0.5 || wetJ(x + u * 6.5, z + v * 6.5) < 0.6) continue;
          if (
            BRIDGES.some(
              ([, p, q, o, e]) => Math.hypot(x - (e === 'x' ? (p + q) / 2 : o), z - (e === 'x' ? o : (p + q) / 2)) < 15
            )
          )
            continue;
          if (Object.values(KEY).some(k => Math.hypot(k.x - x, k.z - z) < 7)) continue;
          if (JEST.things.some(t => Math.hypot(t[1] - x, t[2] - z) < 4)) continue;
          [best, d0] = [[x, z, u, v], d];
        }
      if (best)
        (by['dock-rope'] ||= []).push({
          x: best[0] + best[2] * 3.4,
          z: best[1] + best[3] * 3.4,
          a: Math.atan2(best[2], best[3]),
          s: 1,
          y: 0
        });
    }
    // pennants over the open ground, and what people dropped when the music stopped
    {
      const Q = rng(77),
        busy = (x, z, r) =>
          JEST.things.some(
            t =>
              Math.hypot(t[1] - x, t[2] - z) <
              r +
                (ROOMY[t[0]] && !ROOMY[t[0]][3]
                  ? 3.2
                  : /stalls|stage|contain|car|van|truck|wagon|trailer|swing|screen/.test(t[0])
                    ? 4
                    : 1.2)
          ) ||
          Object.entries(KEY).some(
            ([k, o]) =>
              Math.hypot(o.x - x, o.z - z) <
              r + ({ 'big-top': 10.4, wheel: 9, carousel: 6.4, cavern: 5.6, tea: 3.6, tinker: 3.6 }[k] || 2.6)
          ) ||
          wetJ(x, z) > 0.02 ||
          jestOut(x, z) > -2.5 ||
          lamps.some(o => Math.hypot(o.x - x, o.z - z) < r + 1),
        lines = (by['jest-line'] = []),
        bits = small ? 46 : 90;
      for (let i = 0; i < 2600 && lines.length < 11; i++) {
        const x = 150 + Q() * 122,
          z = 30 + Q() * 124,
          a = Q() * Math.PI,
          dx = Math.cos(a) * 4.5,
          dz = -Math.sin(a) * 4.5;
        if (lines.some(o => Math.hypot(o.x - x, o.z - z) < 15)) continue;
        if (laneJ(x, z) > 4.5 || Math.min(laneJ(x + dx, z + dz), laneJ(x - dx, z - dz)) < LWJ + 0.7) continue;
        if (busy(x + dx, z + dz, 0.5) || busy(x - dx, z - dz, 0.5) || busy(x, z, 0.3)) continue;
        if (Math.abs(W.heightAt(x + dx, z + dz) - W.heightAt(x - dx, z - dz)) > 0.25) continue;
        lines.push({ x, z, a, s: 1, y: Math.min(W.heightAt(x + dx, z + dz), W.heightAt(x - dx, z - dz)) });
      }
      for (let i = 0, n = 0; i < 2200 && n < bits; i++) {
        const x = 148 + Q() * 126,
          z = 26 + Q() * 130,
          l = laneJ(x, z);
        if (l < LWJ * 0.5 || l > 9 || (l > LWJ - 0.5 && l < LWJ + 0.6) || busy(x, z, 0.3)) continue;
        (by[DROPPED[n++ % DROPPED.length]] ||= []).push({
          x,
          z,
          a: Q() * TAU,
          s: 1,
          y: W.heightAt(x, z) + (l < LWJ ? 0.06 : 0.015)
        });
      }
    }
    const dark = [];
    for (const k in by)
      if (!/bridge|lamp|dock|line|bit/.test(k))
        for (const o of by[k])
          dark.push([
            o.x,
            o.z,
            /stalls|stage|containers/.test(k)
              ? 6.2
              : /tent|pavilion|deck|shack|hut|truck|trailer/.test(k)
                ? 4.6
                : /car|wagon|swing|cage|organ/.test(k)
                  ? 3.2
                  : 1.4
          ]);
    for (const k in KEY)
      if (k !== 'paddle')
        dark.push([KEY[k].x, KEY[k].z, { 'big-top': 12, carousel: 7, wheel: 6, cavern: 6 }[k] || 2.4]);
    // ---- ground
    const pal = {},
      t2 = new THREE.Color(),
      g1 = (x, z) =>
        (x > 300 && outside(x, z) < 8 && fortGround(x, z, ns)) ||
        jestGround(x, z, ns) ||
        (ns(x * 0.17 + 5, z * 0.17) > 0.5 ? 'l' : 'n');
    for (const k in COL) pal[k] = new THREE.Color(COL[k]);
    await kit.land({
      x0: 117,
      x1: 394,
      z0: 5,
      z1: 194,
      st: small ? 1.3 : 0.78,
      K: 8,
      dark,
      group,
      upTo: 0.14,
      height: (x, z) => W.heightAt(x, z) - (x < 119 ? 0.1 : 0),
      paint(t1, x, z, sh) {
        const w = (ns(x * 0.8, z * 0.8) - 0.5) * 3.4,
          w2 = (ns(x * 0.8 + 9, z * 0.8 + 4) - 0.5) * 3.4;
        t1.copy(pal[g1(x + w, z + w2)] || pal.d)
          .lerp(t2.copy(pal[g1(x + w + 1.3, z + w2 + 1.3)] || pal.d), 0.5)
          // moss creeps over the trodden earth where nobody walks any more
          .lerp(
            pal.g,
            cl((ns(x * 0.13 + 30, z * 0.13) - 0.4) * 2.6) * cl((laneJ(x, z) - LWJ) * 0.7) * cl(-jestOut(x, z)) * 0.72
          )
          .multiplyScalar(Math.max(0.4, sh) * (0.88 + 0.24 * ns(x * 1.7, z * 1.7)));
      }
    });
    // ---- the river
    pool = await W.pool({ x0: 100, x1: 300, z0: 4, z1: 194, n: small ? 256 : 384, rest });
    await step(0.17);
    // ---- footpaths, pale enough to see from far away where you can walk
    {
      const s = small ? 0.9 : 0.55,
        wob = (x, z) => (ns(x * 0.55 + 3, z * 0.55) - 0.5) * 0.6 + (ns(x * 1.7, z * 1.7 + 8) - 0.5) * 0.24,
        A = new THREE.Color('#dcc79a'),
        B = new THREE.Color('#bd9f72'),
        E = new THREE.Color('#9a7a52'),
        K = new THREE.Color('#40301f'),
        rim = [],
        val = o => (x, z) => Math.min(LWJ + o + wob(x, z) - laneJ(x, z), (0.2 - wetJ(x, z)) * 12, x - 117),
        up = small ? 0.03 : 0;
      for (const [x0, x1, z0, z1] of [
        [117, 290, 12, 180],
        [290, 325, 100, 120]
      ]) {
        const box = { W, group, rest, x0, z0, nx: Math.ceil((x1 - x0) / s), nz: Math.ceil((z1 - z0) / s), s };
        await cutSheet(box, val(0.36), 0.03 + up, t => t.copy(K));
        await step(0.19);
        await cutSheet(
          box,
          val(0),
          0.056 + up,
          (t, x, z) => {
            t.copy(A)
              .lerp(B, cl(ns(x * 0.8, z * 0.8) * 1.5 - 0.35))
              .lerp(E, cl((laneJ(x, z) / LWJ - 0.7) * 2.2) * 0.7);
            if (ns(x * 0.3 + 40, z * 0.3) > 0.68) t.multiplyScalar(0.9);
          },
          rim
        );
        await step(0.21);
      }
      // half-sunk sticks and round stones along the edge, a stride apart
      const grid = new Map(),
        kerb = {};
      for (const [n, [p, q]] of rim.entries()) {
        if (n % 250 === 249) await rest();
        const x = (p[0] + q[0]) / 2,
          z = (p[1] + q[1]) / 2,
          i = Math.round(x / 1.2),
          j = Math.round(z / 1.2);
        if (wetJ(x, z) > 0.14) continue;
        let full = false;
        for (let a = -1; a < 2 && !full; a++)
          for (let b = -1; b < 2; b++) {
            const o = grid.get(i + a + ',' + (j + b));
            if (o && Math.hypot(o[0] - x, o[1] - z) < 1.15) full = true;
          }
        if (full) continue;
        grid.set(i + ',' + j, [x, z]);
        const r = R();
        if (r < 0.16) continue;
        const a = -Math.atan2(q[1] - p[1], q[0] - p[0]) + (R() - 0.5) * 0.25,
          ex = Math.cos(a) * 0.5,
          ez = -Math.sin(a) * 0.5,
          log = r < 0.64;
        (kerb[log ? 'kerb-log' : r < 0.93 ? 'kerb-stone' : 'kerb-cap'] ||= []).push({
          x,
          z,
          y: log
            ? Math.min(W.heightAt(x, z), W.heightAt(x + ex, z + ez), W.heightAt(x - ex, z - ez)) + 0.045
            : W.heightAt(x, z) + 0.01,
          a,
          s: 0.85 + R() * 0.35
        });
      }
      for (const k in kerb) things(k, kerb[k], { to: small ? 34 : 56 });
    }
    await step(0.24);
    // ---- everything people built and dragged here
    const ks = Object.keys(by);
    for (const [i, k] of ks.entries()) {
      things(k, by[k], {
        to: /stage|tent|pavilion|bridge|swing|line/.test(k) ? 110 : /bit/.test(k) ? 34 : 80,
        most: LEAN.has(k) ? 2600 : undefined
      });
      await step(0.24 + (0.36 * (i + 1)) / ks.length);
    }
    // lanterns over every path: they stand before the plants do
    await glow.build({ group, things, heights, rest, lights });
    await X.furnish?.({ group, stand, step, shape, walls, cast, things, heights, spare, rest, lights, pool });
    await step(0.62);
    // ---- plants
    const pl = {},
      keys = Object.entries(KEY).map(([k, o]) => [
        o.x,
        o.z,
        {
          'big-top': 10.4,
          carousel: 6.4,
          wheel: 10.4,
          cavern: 5.6,
          tea: 3.6,
          tinker: 3.5,
          treasury: 2.6,
          'plaza-fire': 3.6
        }[k] || 2.2
      ]),
      room = (x, z, r) =>
        keys.every(q => Math.hypot(q[0] - x, q[1] - z) > r + q[2]) &&
        BRIDGES.every(([, p, q, o, d]) => {
          const [u, v] = d === 'x' ? [x, z] : [z, x];
          return u < p - 2 || u > q + 2 || Math.abs(v - o) > BRW + 0.5 + r;
        }) &&
        stand.every(
          o =>
            Math.abs(o.x - x) > 9 ||
            Math.abs(o.z - z) > 9 ||
            !(o.cols || []).some(
              c =>
                Math.hypot(
                  Math.max(0, Math.abs(x - c.x) - (c.w ?? c.r)),
                  Math.max(0, Math.abs(z - c.z) - (c.d ?? c.r))
                ) < r
            )
        ) &&
        (X.keeps?.() || []).every(q => Math.hypot(q[0] - x, q[1] - z) > r + (q[2] || 0.9)),
      // nothing grows through a floor or a bed, and no tree in front of a door
      homes = stand.filter(o => ROOMY[o.k]),
      free = (x, z, big) =>
        homes.every(o => {
          const [hx, hz, oz = 0, off = 6.5] = ROOMY[o.k],
            by = Math.min(1.6, off),
            c = Math.cos(o.a || 0),
            s = Math.sin(o.a || 0),
            u = (x - o.x) * c - (z - o.z) * s,
            v = (x - o.x) * s + (z - o.z) * c - oz;
          return big
            ? Math.abs(u) > hx + by || v < -hz - by || v > hz + off
            : Math.abs(u) > hx || Math.abs(v) > hz || (/tent/.test(o.k) && Math.hypot(u / hx, v / hz) > 1.12);
        }),
      grow = (k, x, z, s = 1) => {
        if (!offTree(k, x, z)) return;
        if (!free(x, z, BIG.test(k))) return;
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
    for (const [i, [k, x, z]] of JEST.plants.entries()) {
      if (i % 50 === 49) await rest();
      const big = BIG.test(k) || k === 'moss-tree',
        w = wetJ(x, z);
      if (/lily/.test(k) ? w < 0.5 : /reed/.test(k) ? w < 0.14 || w > 0.55 : w > 0.16) continue;
      if (laneJ(x, z) < LWJ + (big ? 1.4 : /bush/.test(k) ? 1.6 : 0.5)) continue;
      if (!room(x, z, big ? 1.5 : 0.45) || jestOut(x, z) > 2) continue;
      grow(k, x, z, 0.85 + R() * 0.3);
    }
    // water plants all along the river
    const all = Object.keys(W.made),
      lilies = all.filter(k => /^lily/.test(k)),
      reeds = all.filter(k => /^(reed|cattail)/.test(k));
    for (let i = 0; i < (small ? 1100 : 2200); i++) {
      const x = 112 + R() * 150,
        z = 8 + R() * 182,
        w = wetJ(x, z);
      if (i % 200 === 199) await rest();
      if (w < 0.16 || !room(x, z, 0.5) || ns(x * 0.16, z * 0.16) < 0.46) continue;
      if (w > 0.55 && R() < 0.2 && lilies.length) grow(lilies[Math.floor(R() * lilies.length)], x, z, 0.8 + R() * 0.5);
      else if (w < 0.42 && R() < 0.8 && reeds.length)
        grow(reeds[Math.floor(R() * reeds.length)], x, z, 0.75 + R() * 0.45);
    }
    // the woods all round
    const PINE = ['pine-a', 'pine-b', 'spruce-a', 'pine-c', 'pine-b', 'spruce-a', 'oak'];
    let n = 0;
    for (let x = 108; x < 312; x += 3.3)
      for (let z = 6; z < 194; z += 3.3) {
        const p = x + (R() - 0.5) * 2.2,
          q = z + (R() - 0.5) * 2.2,
          o = Math.min(jestOut(p, q), x > 290 ? outside(p, q) : 99);
        if (++n % 90 === 89) await rest();
        if (o < 1.6 || o > 15 || wetJ(p, q) > 0.15 || R() < 0.14 + cl((o - 6) / 18)) continue;
        if (p < 120 && W.collide(V(p, 1.5, q), 1.4)) continue; // the woods along the way reach this far
        grow(PINE[Math.floor(R() * 7)], p, q, 0.85 + R() * 0.5);
      }
    // here and there some of them stand together inside, where nobody put anything
    for (let x = 122; x < 284; x += 3.1)
      for (let z = 22; z < 178; z += 3.1) {
        const p = x + (R() - 0.5) * 2.4,
          q = z + (R() - 0.5) * 2.4;
        if (++n % 90 === 89) await rest();
        if (jestOut(p, q) > 0 || wetJ(p, q) > 0.1 || laneJ(p, q) < 4.2 || wayOutJ(p, q) < 3) continue;
        const c = ns(p * 0.075 + 60, q * 0.075);
        if (R() > cl((c - 0.5) * 5) * 0.5 || !room(p, q, 2.1)) continue;
        if ((pl.near ||= []).some(t => Math.hypot(t[0] - p, t[1] - q) < 2.6)) continue;
        pl.near.push([p, q]);
        grow(R() < 0.3 ? 'oak' : PINE[Math.floor(R() * 6)], p, q, 0.75 + R() * 0.5);
      }
    delete pl.near;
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
      'flora-fiddle',
      'bush-ochre'
    ];
    for (let i = 0; i < (small ? 5200 : 17000); i++) {
      const x = 118 + R() * 200,
        z = 8 + R() * 184,
        o = jestOut(x, z);
      if (i % 250 === 249) await rest();
      if (o > 1.4 || laneJ(x, z) < LWJ + 0.6 || wetJ(x, z) > 0.15) continue;
      const wood = o > -3.5,
        l = letterJ(x, z) || 'm';
      if (R() > (wood ? 0.9 : /[gfm]/.test(l) ? 1 : 0.8) || !room(x, z, 0.3)) continue;
      const t = R();
      grow(
        wood && t < 0.5
          ? UNDER[Math.floor(R() * UNDER.length)]
          : t < 0.72
            ? 'flora-grass'
            : t < 0.88
              ? 'flora-clover'
              : t < 0.93
                ? 'flora-moss'
                : t < 0.97
                  ? 'flora-bloom'
                  : 'flora-star',
        x,
        z,
        0.7 + R() * 0.7
      );
    }
    // the open ground: not a tuft here and a tuft there, but whole patches of one flower, thick in the middle
    {
      const beds = [
        'flora-bloom',
        'flora-clover',
        'flora-star',
        'flora-grass',
        'flora-moss',
        'flora-clover',
        'flora-shroom',
        'flora-grass'
      ];
      let m = 0;
      for (let i = 0; i < 7000 && m < (small ? 170 : 330); i++) {
        const x = 142 + R() * 136,
          z = 24 + R() * 140,
          l = laneJ(x, z);
        if (i % 60 === 59) await rest();
        if (l < LWJ + 0.9 || jestOut(x, z) > -2 || wetJ(x, z) > 0.05 || !room(x, z, 0.6)) continue;
        const k = beds[m++ % beds.length],
          r = 0.9 + R() * 1.7;
        for (let j = Math.round(r * (small ? 6 : 11)); j--;) {
          const t = R() * TAU,
            d = r * R() ** 0.75,
            p = x + Math.sin(t) * d,
            q = z + Math.cos(t) * d * 0.8;
          if (laneJ(p, q) < LWJ + 0.5 || wetJ(p, q) > 0.12 || !room(p, q, 0.2)) continue;
          grow(R() < 0.82 ? k : 'flora-grass', p, q, (1.15 - (0.45 * d) / r) * (0.8 + R() * 0.3));
        }
      }
    }
    await step(0.7);
    {
      // the plants' own surfaces are made ready here, so the first look at them costs nothing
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
        BIG.test(k) ? 165 : /flora-(grass|clover)/.test(k) ? 38 : 62,
        !/^flora/.test(k)
      );
      if (BIG.test(k))
        for (const o of pl[k]) cols.push({ t: 0, x: o.x, z: o.z, r: 0.33 * o.s, y0: o.y - 1, y1: o.y + 8 * o.s });
      await step(0.76);
    }
    W.addCol(cols);
    info.trees = cols.length;
    glow.trees(
      Object.keys(pl)
        .filter(k => BIG.test(k))
        .flatMap(k => pl[k].map(o => [o.x, o.z, /pine|spruce/.test(k)]))
    );
    await X.rides?.(api, rest, () => !kit.pace);
    // ---- shadows of its own, and a second, smaller set for the crew fort behind it
    S = shadowSet(96, V(206, 0, 98), small ? 1408 : 2560, small ? 640 : 1024);
    S2 = shadowSet(46, V(346, 0, 119), small ? 896 : 1536, small ? 384 : 672);
    await kit.shade(renderer, S, {
      near: c => c.x > 100 && c.x < 306 && c.z > 0,
      moonD: X.moonD,
      group,
      cam: X.cam
    });
    await kit.shade(renderer, S2, {
      near: c => c.x > 296 && c.z > 40,
      moonD: X.moonD,
      group: { children: [] },
      cam: X.cam,
      warm: 0
    });
    await rest();
    if (!X.keep) letGo(meshes.filter(m => m.geometry.userData.top || !m.geometry.attributes.piv));
    W.water.material.uniforms.cut.value.set(100, 4);
    for (const l of lamps) if (st().lamps.includes(l.i)) l.k = 1;
    info.ms = Math.round(performance.now() - t0);
    kit.prog = 1;
    state = 2;
    X.ready?.();
  }
  // what belongs to the camp goes out of sight while you are deep in here
  let away = null;
  const hide = on => {
    if (!away) {
      const lod = new Set(W.lods.map(l => l.a));
      away = W.still.filter(o => {
        const b = o.boundingSphere || o.geometry.boundingSphere;
        return !lod.has(o) && b && b.center.x + o.position.x < 100;
      });
      for (const t of W.tiles() || []) if (t.box.max.x < 112) away.push(t.m);
    }
    for (const o of away) o.visible = !on;
    hushed = on;
  };
  const tmp = V(),
    rides = {};
  const api = {
    // the rides and tents that come after the ground, by their name in KEY: what a maker gives back.
    // They become solid here; whoever adds them steps, draws and powers them
    rides,
    add(id, r, solids = [r.solid].flat().filter(Boolean)) {
      rides[id] = r;
      for (const c of solids)
        walls(
          [
            c.hx
              ? { t: 1, x: 0, z: 0, w: c.hx, d: c.hz, y0: c.y0, y1: c.y1 }
              : { t: 0, x: 0, z: 0, r: c.r, y0: c.y0, y1: c.y1 }
          ],
          null,
          { x: c.x, y: 0, z: c.z, a: c.a || 0, s: 1 }
        );
      if (r.root) r.root.visible = group.visible;
      return r;
    },
    info,
    glow,
    group,
    stand,
    lamps,
    lights,
    KEY,
    POWER,
    way: (x, z) => Math.min(laneJ(x, z), wayOutJ(x, z)),
    wet: wetJ,
    get ready() {
      return state === 2;
    },
    get prog() {
      return kit.prog;
    },
    get state() {
      return state;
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
    // soft: you are walking towards it. Shorter rests, but still in small bites, so that nothing stutters
    hurry(soft) {
      kit.pace = soft ? Math.min(kit.pace, 2) : 0;
    },
    inside: p => p.x > 118 && p.x < 306 && p.z > 6,
    // for the notebook, and for the workshop
    book: () => [
      state || st().lamps.length
        ? `The lost carnival lies east of camp, past the river. Seven trail lamps show the way: ${st().lamps.length} of 7 burn.`
        : 'A path leaves camp to the east. The finger post says JESTERDAY. Nobody has come back from there lately.',
      ...(st().lamps.length > 4
        ? ['The robot head lies on the far side of the carnival, at the end of the east lane.']
        : [])
    ],
    menu: () => [
      [
        st().lamps.length < lamps.length ? 'Light the lamps to Jesterday' : 'Put the lamps to Jesterday out',
        () => {
          const L = st().lamps,
            all = L.length < lamps.length;
          L.length = 0;
          if (all) L.push(...lamps.map(l => l.i));
          X.store();
          X.hud();
        }
      ]
    ],
    goal: () => X.goal?.() || `Jesterday: ${st().lamps.length} of ${lamps.length} trail lamps lit`,
    tick(dt, T, go) {
      if (state !== 2) return;
      const s = st();
      for (const l of lamps) {
        const on = s.lamps.includes(l.i);
        if (!on && go && Math.hypot(me.p.x - l.p.x, me.p.z - l.p.z) < 5.2 && Math.abs(me.p.y - l.p.y) < 6) {
          s.lamps.push(l.i);
          X.snd.chord(
            [0, 4, 7, 11].map(n => n + l.i),
            0.08,
            0.06
          );
          X.store();
          X.hud();
          if (s.lamps.length === 1)
            X.say('The trail lamp drinks a little of your light and burns again. There are seven on the way in.', 7);
          else if (s.lamps.length === lamps.length)
            X.say('All seven trail lamps are burning. Now everybody can find Jesterday.', 7);
        }
        l.k += ((s.lamps.includes(l.i) ? 1 : 0) - l.k) * (1 - Math.exp(-2.4 * dt));
      }
    },
    light(put, eye, T) {
      if (state !== 2) return;
      const L = [];
      for (const l of lamps)
        if (l.k > 0.02)
          L.push([l.p, 12, WARM, 1.7 * l.k * (1 + Math.sin(T * 7 + l.i * 2.3) * 0.05), l.p.distanceToSquared(eye)]);
      for (const l of lights) if (l.k > 0.02) L.push([l.p, l.r, l.c, l.k, l.p.distanceToSquared(eye)]);
      L.sort((a, b) => a[4] - b[4]);
      // the last one fades out before the next takes its place
      const at = [1, 2, 3, 4, 5, 7, 10],
        edge = L[at.length] ? Math.sqrt(L[at.length][4]) : 80;
      at.forEach((i, n) => {
        const q = L[n];
        if (q) put(i, q[0], q[1], q[2], q[3] * cl((edge - Math.sqrt(q[4])) / 5));
        else put(i, me.p, 1, WARM, 0);
      });
    },
    draw(dot, T, eye) {
      if (state !== 2 || eye.x < 70 || eye.z < -10) return;
      for (const l of lamps)
        if (l.k > 0.02) {
          const f = l.k * (0.9 + 0.1 * Math.sin(T * 8 + l.i * 3));
          dot(l.p, 1.5, 1, 0.62, 0.26, 0.62 * f);
          dot(tmp.copy(l.p).setY(l.p.y - 0.05), 0.42, 1, 0.85, 0.5, 0.9 * f);
        }
    },
    map(c, x, go) {
      if (state !== 2 || me.p.x < 92 || me.p.z < 6) return false;
      x.save();
      x.fillStyle = '#17302b';
      x.fillRect(0, 0, c.width, c.height);
      const q = Math.min(c.height / 186, c.width / 292),
        P = p => [c.width / 2 + (p.x - 246) * q, c.height / 2 + (p.z - 99) * q],
        line = (L, w, s) => {
          x.strokeStyle = s;
          x.lineWidth = w * q;
          x.beginPath();
          for (const [u, v] of L) x.lineTo(...P({ x: u, z: v }));
          x.stroke();
        };
      for (let i = 100; i < 392; i += 2)
        for (let j = 7; j < 192; j += 2) {
          const w = wetJ(i, j) > 0.3,
            f = i > 296 && outside(i, j) < 0,
            l = f ? 'g' : jestOut(i, j) < 0.5 && jestGround(i, j, W.ns);
          if (!l && !w) continue;
          x.fillStyle = w ? '#2f6f78' : /[gfm]/.test(l) ? '#3f5a30' : l === 'u' ? '#3a3a2c' : '#4c4230';
          const [a, b] = P({ x: i, z: j });
          x.fillRect(a, b, q * 2 + 1, q * 2 + 1);
        }
      x.lineCap = x.lineJoin = 'round';
      for (const l of [...LANESJ, EASTJ]) line(l, 2.6, '#d6bd8c');
      for (const [, p, r, o, d] of BRIDGES)
        line(
          d === 'x'
            ? [
                [p, o],
                [r, o]
              ]
            : [
                [o, p],
                [o, r]
              ],
          3.4,
          '#9a6a40'
        );
      for (const o of stand) {
        if (/kerb|bridge|lamp|crate$|tire|cone/.test(o.k)) continue;
        const big = /stalls|stage/.test(o.k)
            ? 8
            : /tent|pavilion|deck|shack|hut|truck|containers/.test(o.k)
              ? 5.4
              : 2.2,
          [a, b] = P(o);
        x.save();
        x.translate(a, b);
        x.rotate(-o.a);
        x.fillStyle = /tent|pavilion|stalls/.test(o.k) ? '#c9704a' : /car|truck/.test(o.k) ? '#6f8f94' : '#a8704a';
        x.fillRect((-big * q) / 2, (-big * q) / 3, big * q, big * q * 0.66);
        x.restore();
      }
      const disc = (p, r, f, e) => {
          const [a, b] = P(p);
          x.beginPath();
          x.arc(a, b, r, 0, 7);
          x.fillStyle = f;
          x.fill();
          x.strokeStyle = e;
          x.lineWidth = 3;
          x.stroke();
        },
        name = (p, t, dy = -15) => {
          const [a, b] = P(p);
          x.font = '700 21px system-ui,sans-serif';
          x.textAlign = 'center';
          x.lineWidth = 6;
          x.strokeStyle = '#1c130d';
          x.fillStyle = '#ffd98a';
          x.strokeText(t, a, b + dy);
          x.fillText(t, a, b + dy);
        };
      for (const l of lamps) disc(l, 6, l.k > 0.5 ? '#ffc45e' : '#141d21', '#ffc45e');
      const e = [0, 7];
      for (const [k, r, f, t] of [
        ['big-top', 9.4, '#c8402f', 'Big top'],
        ['carousel', 5.4, '#e0a03c', 'Carousel'],
        ['wheel', 6, '#3f9a94', 'Ferris wheel'],
        ['cavern', 4.4, '#8a5aa8', 'Clown cavern'],
        ['tea', 2.6, '#7fae4a', 'Tea tent'],
        ['tinker', 2.5, '#c98d3a', 'Tinkerer'],
        ['treasury', 1.7, '#d9b44a', 'Treasury'],
        ['ducks', 2.2, '#4f8fb0', 'Duck stall'],
        ['plaza-fire', 1.7, '#d8641e', 'Plaza']
      ]) {
        const [a, b] = P(KEY[k]);
        x.beginPath();
        x.arc(a, b, r * q, ...e);
        x.fillStyle = f;
        x.fill();
        x.strokeStyle = '#efe4cd';
        x.lineWidth = 3;
        x.stroke();
        name(KEY[k], t, -r * q - 8);
      }
      for (const p of POWER) if (p.id !== 'plaza-fire') disc(KEY[p.id], 6, '#30343c', '#ffb27a');
      X.marks?.(x, P, disc, name);
      go(P);
      x.restore();
      return true;
    },
    // true while its own shadows are the ones to wear
    mine: eye => state === 2 && eye.x > 112 && eye.z > 8,
    show(eye) {
      const here = state === 2 && near(eye),
        mine = api.mine(eye);
      group.visible = here;
      for (const id in rides) if (rides[id].root) rides[id].root.visible = here;
      if (pool) pool.visible = here;
      if (mine) wearShadows(eye.x > 303 ? S2 : S);
      const h = mine && eye.x > 200;
      if (h !== hushed) hide(h);
    }
  };
  return api;
}
