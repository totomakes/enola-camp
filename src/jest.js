// Jesterday, the lost carnival. The ground, the river and its bridges, the footpaths, the woods and everything that stands about, put together a piece at a time while you walk towards it, like Ripio and the First Camp.
// The rides and the tents people live in come from files of their own: they hang on to furnish().
import * as THREE from 'three';
import { rng } from './models.js';
import { areaKit, cutSheet } from './areakit.js';
import { letGo, U } from './world.js';
import { shadowSet, wearShadows } from './look.js';
import { JESTYARD } from './jestyard.js';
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

export function makeJest(X) {
  const { scene, W, renderer, small, me } = X,
    group = new THREE.Group(),
    near = e => e.x > 70 && e.z > -40 && e.x < 430,
    kit = areaKit({ scene, W, small, pre: 'je-', shelves: W.shelves4, shapes: JESTYARD, on: near }),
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
      const s = (X.G().jest ||= {});
      s.lamps ||= [];
      return s;
    },
    lamps = LAMPSJ.map(([x, z], i) => ({ i, x, z, p: V(x, 3, z), k: 0 })),
    // what shines here: { p, r, c, k }. Anybody may add to it; the nearest ones are lit
    lights = [];
  const WARM = new THREE.Color(1, 0.56, 0.22);
  async function build() {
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
    const dark = [];
    for (const k in by)
      if (!/bridge|lamp/.test(k))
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
        if (n % 900 === 899) await rest();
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
        if (r < 0.34) continue;
        const a = -Math.atan2(q[1] - p[1], q[0] - p[0]) + (R() - 0.5) * 0.25,
          ex = Math.cos(a) * 0.5,
          ez = -Math.sin(a) * 0.5,
          log = r < 0.72;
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
      for (const k in kerb) things(k, kerb[k], { to: small ? 34 : 56 });
    }
    await step(0.24);
    // ---- everything people built and dragged here
    const ks = Object.keys(by);
    for (const [i, k] of ks.entries()) {
      things(k, by[k], { to: /stage|tent|pavilion|bridge|swing/.test(k) ? 110 : 80 });
      await step(0.24 + (0.36 * (i + 1)) / ks.length);
    }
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
      grow = (k, x, z, s = 1) => {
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
      if (laneJ(x, z) < LWJ + (big ? 1.4 : /bush/.test(k) ? 0.9 : 0.5)) continue;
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
    for (let i = 0; i < (small ? 1900 : 5200); i++) {
      const x = 118 + R() * 200,
        z = 8 + R() * 184,
        o = jestOut(x, z);
      if (i % 250 === 249) await rest();
      if (o > 1.4 || laneJ(x, z) < LWJ + 0.4 || wetJ(x, z) > 0.15) continue;
      const wood = o > -3.5,
        l = letterJ(x, z) || 'm';
      if (R() > (wood ? 0.9 : /[gfm]/.test(l) ? 1 : 0.3) || !room(x, z, 0.3)) continue;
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
        BIG.test(k) ? 84 : /flora-(grass|clover)/.test(k) ? 38 : 62,
        !/^flora/.test(k)
      );
      if (BIG.test(k))
        for (const o of pl[k]) cols.push({ t: 0, x: o.x, z: o.z, r: 0.33 * o.s, y0: o.y - 1, y1: o.y + 8 * o.s });
      await step(0.76);
    }
    W.addCol(cols);
    info.trees = cols.length;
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
  const tmp = V();
  const api = {
    info,
    group,
    stand,
    lamps,
    lights,
    KEY,
    POWER,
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
    hurry() {
      kit.pace = 0;
    },
    inside: p => p.x > 118 && p.x < 306 && p.z > 6,
    goal: () => `Jesterday: ${st().lamps.length} of ${lamps.length} trail lamps lit`,
    tick(dt, T, go) {
      if (state !== 2) return;
      const s = st();
      for (const l of lamps) {
        const on = s.lamps.includes(l.i);
        if (!on && go && me.p.distanceToSquared(l.p) < 11) {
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
      disc({ x: 345, z: 112 }, 13, '#c94a3a', '#efe4cd');
      name({ x: 345, z: 112 }, 'Robot head', -20);
      X.marks?.(P, disc, name);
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
      if (pool) pool.visible = here;
      if (mine) wearShadows(eye.x > 303 ? S2 : S);
      const h = mine && eye.x > 200;
      if (h !== hushed) hide(h);
    }
  };
  return api;
}
