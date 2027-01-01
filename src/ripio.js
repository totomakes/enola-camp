// Ripio, the junkyard at the end of the woods path. Nothing of it is made until you walk towards it; then it is put together a piece at a time while you walk.
import * as THREE from 'three';
import { Build, rng } from './models.js';
import { areaKit } from './areakit.js';
import { letGo } from './world.js';
import { shadowSet, wearShadows } from './look.js';
import {
  Y,
  RIP,
  SIDE,
  at,
  trail,
  along,
  TRAIL,
  HALFW,
  yardOut,
  wayOut,
  isRoad,
  pitWay,
  signWay,
  lapOut,
  LHW
} from './ripiomap.js';
import { firstOut } from './firstmap.js';
import { bunks, OUT, PLACES } from './bunks.js';
import { NIGHTKEEP } from './nights.js';
import { street, streets, inTheWay, HW as SW, GONE } from './streets.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  TAU = Math.PI * 2;
const COL = {
  g: '#5c6a3c',
  f: '#68763f',
  m: '#516a3b',
  l: '#6b4b33',
  n: '#73482f',
  d: '#7a6248',
  p: '#82796a',
  k: '#6e6353',
  v: '#817768',
  u: '#55463a',
  s: '#94845c',
  t: '#80694c',
  '~': '#4a4a42'
};
for (const c of 'BCDFEVHMNOIJKL') COL[c] = '#4b4a50';
for (const c of 'PQRZ') COL[c] = '#67615b';
for (const c of '17ST') COL[c] = '#39373a';
for (const c of '6AU') COL[c] = '#5b5d45';
for (const c of '2345') COL[c] = '#6d665a';
for (const c of '0GX') COL[c] = '#77604a';
for (const c of 'WY') COL[c] = '#5c4937';

export function makeRipio(X) {
  const { scene, W, renderer, small } = X,
    group = new THREE.Group(),
    kit = areaKit({ scene, W, small, pre: 'rip-', shelves: W.shelves2, on: e => e.x > 88 }),
    { meshes, cast, stand, info, rest, step, walls, spare, thinner, crowd, heights, shape, things } = kit;
  group.name = 'ripio';
  scene.add(group);
  let state = 0,
    S = null,
    wait = null,
    hushed = false;
  async function build() {
    const t0 = performance.now(),
      R = rng(777),
      ns = W.ns;
    await X.compile(kit.probe());
    // ---- who stands where
    const by = {},
      put = (k, x, z, a = 0, s = 1) => {
        (by[k] ||= []).push({ x: RIP.x + x, z: RIP.z + z, a, s });
      };
    let huts = 0;
    for (const [k0, x, z, a] of [...Y.things, ...Y.lines, ...Y.walks]) {
      const k =
        k0 === 'junk-store'
          ? ['hut-shut', 'hut-shut', 'hut-slings', 'junk-store', 'hut-packs'][huts++] || 'hut-shut'
          : k0;
      /* three of them are open, and no two sell the same */ if (k === 'mask-wall') put(k, x + 5.6, z, a);
      else if (Math.abs(RIP.x + x - 218.3) < 3.9 && Math.abs(RIP.z + z + 55) < 3.9) continue; /* Ginger builds here */
      else if (inTheWay(k, RIP.x + x, RIP.z + z) || OUT.some(q => Math.hypot(q[0] - RIP.x - x, q[1] - RIP.z - z) < 0.6))
        continue; /* a street runs here */
      else if (
        /^(warehouse|container|office|garage|chimney|workshop|crane|water|stacked|junk-store|hut)/.test(k) ||
        lapOut(RIP.x + x, RIP.z + z) >
          LHW + (/^(car|flat|van|pick|oops|shack|shed|camo|radio|excav|conv)/.test(k) ? 2.1 : 0.9)
      )
        put(k, x, z, a);
    } // nothing stands on the kart track
    for (const k in by) for (const o of by[k]) o.y = /^walk/.test(k) ? 0.6 : heights(o.x, o.z, 1.2, 1.2);
    const dark = [];
    for (const k in by)
      if (!/^(walk|can|mat|sticks|paint|cone)/.test(k))
        for (const o of by[k])
          dark.push([
            o.x,
            o.z,
            /warehouse/.test(k)
              ? 7.5
              : /^(car|cont|flat|van|box|garage|shack|junk-store|oops|office|chim|pick|radio|work)/.test(k)
                ? 3.4
                : 1.5
          ]);
    // ---- ground, a strip at a time
    const pal = {},
      t2 = new THREE.Color(),
      g1 = W.ripGround;
    for (const k in COL) pal[k] = new THREE.Color(COL[k]);
    await kit.land({
      x0: 168.6,
      x1: RIP.x + SIDE + 44,
      z0: RIP.z - 26,
      z1: RIP.z + SIDE + 26,
      st: small ? 1.05 : 0.62,
      dark,
      group,
      upTo: 0.12,
      height: (x, z) => W.heightAt(x, z) - (x < 171 ? 0.05 : 0),
      paint(t1, x, z, sh) {
        const w = (ns(x * 0.9, z * 0.9) - 0.5) * 2.2,
          w2 = (ns(x * 0.9 + 9, z * 0.9 + 4) - 0.5) * 2.2;
        t1.copy(pal[g1(x + w, z + w2)] || pal.d)
          .lerp(t2.copy(pal[g1(x + w + 1.1, z + w2 + 1.1)] || pal.d), 0.5)
          .multiplyScalar(Math.max(0.4, sh) * (0.9 + 0.2 * ns(x * 1.7, z * 1.7)) * (x > 190 ? 0.8 : 1));
      }
    });
    {
      // lines painted on the road
      const b = new Build(5);
      b.mt = 7;
      const rows = Y.rows,
        road = (c, r) => /[BCDFEVHMNOIJKL]/.test(rows[r]?.[c] || '');
      for (let r = 0; r < 38; r++)
        for (let c = 0; c < 38; c++) {
          if (!road(c, r)) continue;
          const k = rows[r][c],
            [x, z] = at(c + 0.5, r + 0.5),
            y = W.heightAt(x, z) + 0.035;
          if (/[BCDFHMNO]/.test(k)) {
            const ew = road(c - 1, r) && road(c + 1, r),
              wide = ew ? road(c, r + 1) : road(c + 1, r);
            if (wide && R() < 0.8)
              b.box(
                ew ? 1.5 : 0.14,
                0.012,
                ew ? 0.14 : 1.5,
                '#a8a08c',
                x + (ew ? 0 : 1.8),
                y,
                z + (ew ? 1.8 : 0),
                [0, 0, 0],
                { vary: 0.15 }
              );
          }
          if (/[EV]/.test(k))
            for (let i = 0; i < 4; i++)
              b.box(0.4, 0.012, 2.8, '#a8a08c', x - 1.35 + i * 0.9, y, z, [0, 0, 0], { vary: 0.15 });
        }
      if (b.p.length) {
        const m = new THREE.Mesh(b.finish().geo, W.lit);
        group.add(m);
      }
    }
    await step(0.15);
    // ---- everything people dragged here
    const ks = Object.keys(by);
    for (const [i, k] of ks.entries()) {
      things(k, by[k]);
      await step(0.15 + (0.55 * (i + 1)) / ks.length);
    }
    {
      const u = {};
      for (const [k, x, z, a] of Y.up) {
        const o = { x: RIP.x + x, z: RIP.z + z, a, s: 1 },
          h = W.below(o.x, 12, o.z);
        o.y = h.y;
        if (street(o.x, o.z) > SW + 0.6 && h.y > 0.9 && h.level > 0.85) (u[k] ||= []).push(o);
      }
      for (const k in u) {
        things(k, u[k], { up: 1 });
        await step(0.72);
      }
    }
    // ---- plants: the same ones that grow in the camp
    const pl = {},
      soft = PLACES.map(p => [p[1], p[2], p[0] === 'bunk-house' ? 5 : 2.5]).concat([
        [242, -52.2, 2.9],
        [252.6, -48.4, 1.6]
      ]),
      room = (x, z, r) =>
        stand.every(
          o =>
            Math.abs(o.x - x) > 9 ||
            !(o.cols || []).some(
              c =>
                Math.hypot(
                  Math.max(0, Math.abs(x - c.x) - (c.w ?? c.r)),
                  Math.max(0, Math.abs(z - c.z) - (c.d ?? c.r))
                ) < r
            )
        ),
      grow = (k, x, z, s = 1) => {
        if (
          lapOut(x, z) < LHW + (/pine|spruce|oak|birch|dead/.test(k) ? 2.6 : 1.3) ||
          (Math.abs(x - 218.3) < 3.6 && z > -58.4 && z < -50.6) ||
          soft.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])
        )
          return;
        /* Ginger's garage */ if (!W.made[k]) k = W.made[k + '~'] ? k + '~' : 'bush-green';
        if (!W.made[k]) return;
        (pl[k] ||= []).push({
          x,
          z,
          y: W.heightAt(x, z) - (/pine|spruce|oak|birch/.test(k) ? 0.1 : 0.03),
          a: R() * TAU,
          s
        });
      };
    for (const [k, x, z, s] of Y.plants)
      if (
        street(RIP.x + x, RIP.z + z) > SW + (/pine|spruce|oak|birch|dead|bush/.test(k) ? 1 : 0.35) &&
        !pitWay(RIP.x + x, RIP.z + z) &&
        (trail(RIP.x + x, RIP.z + z)[0] > 3.6 || !/pine|spruce|oak|birch|dead/.test(k))
      )
        grow(k, RIP.x + x, RIP.z + z, s * (0.85 + R() * 0.3));
    const keep = X.keeps().concat(
      PLACES.map(p => [p[1], p[2]]),
      NIGHTKEEP
    );
    const PINE = ['pine-a', 'pine-b', 'spruce-a', 'pine-c'],
      trees = [],
      tree = (x, z) => {
        if (
          wayOut(x, z) < 1.2 ||
          pitWay(x, z) ||
          signWay(x, z) ||
          keep.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.6) ||
          trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.9)
        )
          return;
        trees.push([x, z]);
        grow(PINE[Math.floor(R() * 4)], x, z, 0.85 + R() * 0.45);
      };
    for (let s = 6; s < TRAIL; s += 2.3)
      for (const q of [-1, 1])
        for (const d of [5.6, 9.2, 13]) {
          const [x, z, a] = along(s),
            e = d + (R() - 0.5) * 2;
          if (d > 6 && x < 150 && R() < 0.45) continue;
          tree(x + Math.cos(a) * e * q + (R() - 0.5), z - Math.sin(a) * e * q + (R() - 0.5));
        }
    for (let x = 166; x < RIP.x + SIDE + 42; x += 3.5)
      for (let z = RIP.z - 20; z < RIP.z + SIDE + 20; z += 3.5) {
        const a = x + (R() - 0.5) * 2.4,
          b = z + (R() - 0.5) * 2.4,
          o = yardOut(a, b);
        if (o > 1.5 && o < 19 && R() < 0.8) tree(a, b);
      }
    for (let s = 2; s < TRAIL; s += 0.85) {
      const [x, z, a] = along(s),
        q = R() < 0.5 ? -1 : 1,
        e = 2.5 + R() * 3.4,
        k = [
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
        ][Math.floor(R() * 14)];
      if (x < 53 || keep.some(w => Math.hypot(w[0] - x - Math.cos(a) * e * q, w[1] - z + Math.sin(a) * e * q) < 1.9))
        continue;
      grow(k, x + Math.cos(a) * e * q, z - Math.sin(a) * e * q, 0.75 + R() * 0.5);
    }
    for (let i = 0; i < (small ? 1300 : 3200); i++) {
      const x = RIP.x + 4 + R() * (SIDE - 8),
        z = RIP.z + 4 + R() * (SIDE - 8),
        l = g1(x, z);
      if (
        isRoad(x, z) ||
        street(x, z) < SW + 0.5 ||
        (pitWay(x, z) && R() < 0.8) ||
        !/[gfmldAU6]/.test(l) ||
        R() > (/[gfm]/.test(l) ? 1 : 0.3) ||
        !room(x, z, 0.2)
      )
        continue;
      const t = R();
      grow(
        t < 0.62
          ? 'flora-grass'
          : t < 0.86
            ? 'flora-clover'
            : t < 0.9
              ? 'flora-moss'
              : t < 0.94
                ? 'flora-bloom'
                : t < 0.97
                  ? 'fern-b'
                  : 'flora-star',
        x,
        z,
        0.7 + R() * 0.7
      );
      if (i % 400 === 399) await rest();
    }
    // nothing stands on the two ways to the First Camp
    for (const k in pl)
      pl[k] = pl[k].filter(
        o => firstOut(o.x, o.z) > (/pine|spruce|oak|birch|dead/.test(k) ? 1.2 : -1) || trail(o.x, o.z)[0] < HALFW
      );
    await step(0.78);
    const cols = [];
    for (const k in pl) {
      const m = W.made[k],
        thin = W.thin[k];
      if (!m || !m.g.geo) continue;
      crowd(
        m.g.geo,
        thin || null,
        thin ? [W.nearM, W.farM] : [m.look || W.lit],
        pl[k],
        /pine|spruce|oak|birch/.test(k) ? 125 : /flora-(grass|clover)/.test(k) ? 42 : 70,
        !/^flora/.test(k)
      );
      if (/pine|spruce|oak|birch|dead/.test(k))
        for (const o of pl[k]) cols.push({ t: 0, x: o.x, z: o.z, r: 0.33 * o.s, y0: o.y - 1, y1: o.y + 8 * o.s });
      await step(0.82);
    }
    W.addCol(cols);
    api.bunks = bunks({ W, things, small });
    await step(0.705);
    info.streets = streets({ W, group, step, things, small, cast });
    await step(0.71);
    await X.furnish?.({ group, stand, step, shape, walls, cast, things, heights });
    // ---- its own shadows
    S = shadowSet(112, V(222, 0, -58), small ? 1536 : 3072, small ? 640 : 1152);
    await kit.shade(renderer, S, { near: c => c.x > 92 && c.z > -62, moonD: X.moonD, group, cam: X.cam });
    await rest();
    if (!X.keep) letGo(meshes.filter(m => m.geometry.userData.top || !m.geometry.attributes.piv));
    info.ms = Math.round(performance.now() - t0);
    kit.prog = 1;
    state = 2;
    X.ready?.();
  }
  let away = null; // what belongs to the camp, put out of sight while you are in the yard
  const hide = on => {
    if (!away) {
      const lod = new Set(W.lods.map(l => l.a));
      away = W.still.filter(
        o =>
          !lod.has(o) &&
          (o.boundingSphere || o.geometry.boundingSphere) &&
          (() => {
            const b = o.boundingSphere || o.geometry.boundingSphere;
            return b.center.x + o.position.x < 108;
          })()
      );
      for (const t of W.tiles() || []) if (t.box.max.x < 112) away.push(t.m);
      away.push(W.water);
    }
    for (const o of away) o.visible = !on;
    hushed = on;
  };
  const api = {
    info,
    thinner,
    spare,
    stand,
    group,
    walls,
    furnish: null,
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
          throw e;
        })));
    },
    hurry() {
      kit.pace = 0;
    },
    inside: p => p.x > 176,
    // other: the First Camp is wearing its own shadows
    show(eye, other) {
      group.visible = eye.x > 84 && state === 2 && !(other && eye.z < -96 && eye.x < 150);
      if (!other) wearShadows(state === 2 && eye.x > 117 ? S : null);
      const h = state === 2 && eye.x > 178;
      if (h !== hushed) hide(h);
    }
  };
  return api;
}
