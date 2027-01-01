// What makes Jesterday come alive: paper lanterns over every footpath, a sky that warms up, lanterns that float away, fireworks, and a tune that gains an instrument with every dead thing you wake.
// A few lanterns burn from the start. Each thing you wake sends a wave of light out through its own corner of the carnival.
import * as THREE from 'three';
import { Build } from './models.js';
import { litMat } from './world.js';
import { trunk, CORD } from './jestkit.js';
import { rope } from './kit.js';
import { KEY, POWER, LANESJ, LWJ, LAMPSJ, JEST, BRIDGES, NORTHJ, wetJ } from './jestmap.js';
import { TREES } from './waymap.js';
import { score } from './records.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));
const ALWAYS = 7, // the lanterns that wait for nobody
  TALL = 3.9,
  HUES = ['#ffb347', '#ff7a4d', '#ffd66b', '#f0689a', '#6fd0b8', '#b58af0', '#ffe3ae'];
// ---- three lanterns, hung from the point 0, 0, 0
const LANTERNS = [
  // a round one, pleated
  [0.27, 0.46, (t, a) => Math.sin(Math.PI * (0.1 + t * 0.8)) ** 0.62 * (1 - 0.035 * Math.cos(t * 60))],
  // a long one with a waist
  [0.2, 0.62, (t, a) => 0.8 + 0.2 * Math.cos(t * TAU) + 0.03 * Math.cos(a * 8)],
  // a pumpkin made of eight slices
  [0.3, 0.36, (t, a) => Math.sin(Math.PI * (0.08 + t * 0.84)) ** 0.7 * (0.9 + 0.1 * Math.abs(Math.cos(a * 4)))]
];
const lantern = (kind, far, hung = true) => {
  const b = new Build(900 + kind),
    [r, h, f] = LANTERNS[kind],
    nu = far ? 8 : 24,
    nv = far ? 5 : kind === 0 ? 20 : 12,
    at = (i, j) => {
      const a = (i / nu) * TAU,
        t = j / nv,
        q = r * f(t, a);
      return [Math.cos(a) * q, -0.2 - h * t, Math.sin(a) * q];
    },
    P = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const A = at(i, j),
        B = at(i + 1, j),
        C = at(i + 1, j + 1),
        D = at(i, j + 1);
      P.push(...A, ...B, ...C, ...A, ...C, ...D);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  b.mt = 5;
  b.add(g, '#f6ead2', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 1, 0.02);
  const top = r * f(0, 0) + 0.012,
    low = r * f(1, 0) + 0.012;
  b.mt = 4;
  b.cyl(top, top, 0.035, '#5a4632', 0, -0.2, 0, [0, 0, 0], { seg: far ? 7 : 16 });
  b.cyl(low, low, 0.035, '#5a4632', 0, -0.2 - h, 0, [0, 0, 0], { seg: far ? 7 : 16 });
  b.mt = 5;
  if (hung) b.beam([0, 0, 0], [0, -0.19, 0], 0.012, CORD, { seg: far ? 3 : 6 });
  if (!far) {
    // a tassel: knotted wool
    b.blob(0.03, '#c9473d', 0, -0.25 - h, 0, [1, 1, 1]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      b.beam(
        [0, -0.26 - h, 0],
        [Math.cos(a) * 0.035, -0.43 - h - 0.02 * (i % 2), Math.sin(a) * 0.035],
        0.01,
        i % 2 ? '#c9473d' : '#e8a24a',
        { r2: 0.006, seg: 5 }
      );
    }
  }
  const o = b.finish().geo;
  o.computeBoundingSphere();
  return o;
};
// ---- where the poles stand: first on one side of the path, then on the other, so that the wire crosses over your head
const GAP = { 'big-top': 11.5, carousel: 7.6, wheel: 11, cavern: 7, tea: 4.4, tinker: 4.2, treasury: 3.4 };
const plan = small => {
  const clear = (x, z, r = 0) =>
      wetJ(x, z) < 0.12 &&
      Object.entries(KEY).every(([k, o]) => Math.hypot(o.x - x, o.z - z) > (GAP[k] || 2.6) + r) &&
      LAMPSJ.every(l => Math.hypot(l[0] - x, l[1] - z) > 2.6) &&
      Math.hypot(TREES.jest[0] - x, TREES.jest[1] - z) > 5.5 &&
      BRIDGES.every(([, p, q, o, d]) => {
        const [u, v] = d === 'x' ? [x, z] : [z, x];
        return u < p - 1 || u > q + 1 || Math.abs(v - o) > 3;
      }) &&
      JEST.things.every(
        ([k, tx, tz]) => Math.hypot(tx - x, tz - z) > (/tent|stage|pavil|stall|van|cart/.test(k) ? 4.4 : 1.7)
      ),
    lane = (x, z) => {
      let d = 1e9;
      for (const L of [...LANESJ, NORTHJ])
        for (let i = 1; i < L.length; i++) {
          const [a, b] = [L[i - 1], L[i]],
            u = b[0] - a[0],
            v = b[1] - a[1],
            t = cl(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1));
          d = Math.min(d, Math.hypot(x - a[0] - u * t, z - a[1] - v * t));
        }
      return d;
    },
    poles = [],
    wires = [],
    every = small ? 11 : 8.5;
  for (const L of LANESJ) {
    let left = 2,
      side = 1,
      last = null;
    for (let i = 1; i < L.length; i++) {
      const [x0, z0] = L[i - 1],
        [x1, z1] = L[i],
        len = Math.hypot(x1 - x0, z1 - z0) || 1,
        u = (x1 - x0) / len,
        v = (z1 - z0) / len;
      for (let t = left; t < len; t += 0.7) {
        left = 0;
        const c = [x0 + u * t, z0 + v * t];
        if (last && Math.hypot(c[0] - last.c[0], c[1] - last.c[1]) < every) continue;
        let p = null;
        for (const s of [side, -side]) {
          const x = c[0] - v * s * (LWJ + 0.75),
            z = c[1] + u * s * (LWJ + 0.75);
          if (clear(x, z) && lane(x, z) > LWJ + 0.45 && poles.every(o => Math.hypot(o.x - x, o.z - z) > 5.2)) {
            p = { x, z, c, s };
            break;
          }
        }
        if (!p) continue;
        poles.push(p);
        if (last && Math.hypot(p.x - last.x, p.z - last.z) < every * 1.9) {
          const m = [(p.x + last.x) / 2, (p.z + last.z) / 2];
          if (Object.entries(KEY).every(([k, o]) => Math.hypot(o.x - m[0], o.z - m[1]) > (GAP[k] || 1)))
            wires.push([last, p]);
        }
        last = p;
        side = -p.s;
      }
      left = 0;
    }
  }
  // a pole that carries nothing is only in the way
  return { poles: poles.filter(p => wires.some(w => w.includes(p))), wires };
};
// which thing wakes this place, and how far the light has to run to get here
const corner = (x, z) => {
  let best = [0, 1e9];
  POWER.forEach((p, i) => {
    for (const k of [p.id, p.wakes]) {
      const d = Math.hypot(KEY[k].x - x, KEY[k].z - z);
      if (d < best[1]) best = [i, d];
    }
  });
  return best;
};
export const POLE = {
  // a young tree with its bark still on, a fork at the top and three stones at its foot
  'jest-pole': b => {
    trunk(b, [0, -0.3, 0], [0.05, TALL, 0.03], 0.075, { stubs: b.far ? 0 : 3, bend: 0.03 });
    b.post(0.13, TALL, 0, 0);
    if (b.far) return;
    b.mt = 5;
    for (let i = 0; i < 4; i++)
      b.cyl(0.088, 0.088, 0.034, CORD, 0.045, TALL - 0.22 + i * 0.034, 0.03, [0.06, 0, 0.05], { seg: 10 });
    b.mt = 3;
    for (let i = 0; i < 3; i++)
      b.blob(
        0.13 + 0.03 * i,
        ['#8b8578', '#9a9384', '#7d776c'][i],
        Math.sin(i * 2.1) * 0.19,
        0.03,
        Math.cos(i * 2.1) * 0.19,
        [1.1, 0.7, 1],
        {
          rough: 0.1
        }
      );
  }
};
// ---- the fair's own waltz, in the five notes the rest of the game chimes in
const WALTZ = {
  key: 'F',
  per: 3,
  swing: 0.5,
  form: 'ABAC',
  parts: {
    A: [
      'F | C5 1 A4 1 C5 1',
      'F | F5 2 C5 1',
      'Dm | D5 1 A4 1 D5 1',
      'Dm | F5 2 D5 1',
      'Bb | D5 1 F5 1 G5 1',
      'F | A5 1 G5 1 F5 1',
      'C7 | G5 1 E5 1 C5 1',
      'C7 | G4 1 A4 1 Bb4 1'
    ],
    B: [
      'F | C5 1 A4 1 C5 1',
      'F | F5 2 A5 1',
      'Gm | G5 1 D5 1 Bb4 1',
      'Gm | D5 2 G5 1',
      'C7 | E5 1 G5 1 E5 1',
      'C7 | C5 1 D5 1 E5 1',
      'F | F5 3',
      'F | F5 1 r 2'
    ],
    C: [
      'Bb | D5 1.5 D5 .5 F5 1',
      'Bb | G5 2 F5 1',
      'F | C5 1.5 C5 .5 F5 1',
      'F | A5 2 F5 1',
      'Gm | G5 1 F5 1 D5 1',
      'C7 | E5 1 D5 1 C5 1',
      'F | F5 1 A5 1 C6 1',
      'F | F5 2 r 1'
    ]
  },
  bass: 'waltz',
  comp: 'arp',
  high: 'glass',
  drums: 'hush',
  mix: {}
};
// X: { W, me, snd, scene, small, quiet: () => true while something else plays }
export function makeGlow(X) {
  const { W, me, snd, small } = X,
    gl = { value: new Float32Array(8) },
    beams = new THREE.Group(),
    party = { value: 0 },
    lamps = [],
    spots = [],
    fly = [],
    trees = [],
    close = [],
    sparks = [],
    flash = [],
    shells = [],
    tmp = V(),
    m4 = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    one = V(1, 1, 1);
  gl.value[ALWAYS] = 1e3;
  let sets = [],
    on = [],
    air = false,
    sort = 0,
    near = [],
    mood = 0,
    show = 6,
    up = 0,
    ready = false;
  const mat = litMat(false, {
    uni: { gl, party },
    dec: 'attribute vec4 lan;attribute vec3 tint;uniform float gl[8],party;varying float vK;varying vec3 vT;',
    fdec: 'varying float vK;varying vec3 vT;',
    // it swings from its hook, and burns when the wave of light has reached it
    world: `{float ph=m[3].x*1.7+m[3].z;float q=m[3].y-w.y;w.x+=sin(time*1.25+ph)*q*.13;w.z+=cos(time*.97+ph*1.3)*q*.1;
      float a=smoothstep(0.,5.,gl[int(lan.x+.5)]-lan.y);vK=max(a*(1.+party*.3*sin(time*3.-lan.y*.5)),lan.z*.42)*(.94+.06*sin(time*6.3+ph*3.));vT=tint;}`,
    skin: 'if(vG>.5)b*=vT;',
    after: 'if(vG>.5)c+=b*vK*(.25+.9*smoothstep(1.2,6.,dist)+(.3+.8*smoothstep(1.2,6.,dist))*max(dot(n,V),0.));'
  });
  const lit = l => Math.max(sm(0, 5, gl.value[l.s] - l.d), l.c * 0.42);
  const mesh = (kind, far, n) => {
    const g = lantern(kind, far),
      m = new THREE.InstancedMesh(g, mat, n);
    g.setAttribute('lan', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
    g.setAttribute('tint', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0;
    m.frustumCulled = false;
    m.userData.always = true;
    return m;
  };
  const putIn = (m, l, mat4) => {
    const i = m.count++;
    m.setMatrixAt(i, mat4);
    m.geometry.attributes.lan.setXYZW(i, l.s, l.d, l.c, 0);
    m.geometry.attributes.tint.setXYZ(i, l.rgb.r, l.rgb.g, l.rgb.b);
  };
  const fresh = m => {
    m.instanceMatrix.needsUpdate = true;
    m.geometry.attributes.lan.needsUpdate = true;
    m.geometry.attributes.tint.needsUpdate = true;
  };
  // ---- a rocket, and what becomes of it
  const COLS = [
    [1, 0.72, 0.3],
    [1, 0.36, 0.5],
    [0.4, 0.95, 0.8],
    [0.72, 0.5, 1],
    [1, 0.92, 0.66]
  ];
  const launch = (x, z, h = 24) =>
    shells.push({
      p: V(x, W.heightAt(x, z) + 1, z),
      vy: Math.sqrt(2 * 9 * h),
      t: 0,
      c: COLS[Math.floor(Math.random() * 5)]
    });
  const burst = s => {
    const n = small ? 34 : 64,
      ring = Math.random() < 0.35,
      c2 = COLS[Math.floor(Math.random() * 5)];
    for (let i = 0; i < n; i++) {
      const y = ring ? 0 : 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996,
        v = 13 * (0.85 + 0.2 * Math.random());
      sparks.push({
        p: s.p.clone(),
        v: V(Math.cos(a) * r * v, y * v, Math.sin(a) * r * v),
        t: 0,
        l: 1.5 + Math.random() * 0.8,
        c: i % 3 ? s.c : c2
      });
    }
    // for a moment the whole burst is one bright ball
    flash.push({ p: s.p.clone(), t: 0, c: s.c });
    const d = s.p.distanceTo(me.p);
    if (d < 120) snd.pop?.(0.5 * (1 - d / 130));
  };
  // ---- the tune
  const song = score(WALTZ);
  song.notes.sort((a, b) => a[2] - b[2]);
  const BEAT = 60 / 152,
    WHO = { bass: 1, mid: 2, lead: 3, pad: 9, high: 5 };
  let bus = null,
    t0 = 0,
    at = 0,
    lap = 0,
    loud = 0;
  const voice = (A, to, k, n, t, l, g) => {
    const f = 440 * 2 ** ((n - 69) / 12),
      e = A.createGain(),
      add = (type, mul, vol, det = 0) => {
        const o = A.createOscillator(),
          q = A.createGain();
        o.type = type;
        o.frequency.value = f * mul;
        o.detune.value = det;
        q.gain.value = vol;
        o.connect(q).connect(e);
        o.start(t);
        o.stop(t + l + 0.5);
        return o;
      };
    let a = 0.012,
      r = 0.12,
      v = 0.1,
      o;
    if (k === 'bass') {
      o = add('triangle', 1, 1);
      v = 0.3;
      r = 0.2;
    } else if (k === 'mid') {
      add('triangle', 1, 0.7, -4);
      o = add('sine', 2, 0.3, 5);
      v = 0.085;
      l = Math.min(l, 0.16);
    } else if (k === 'lead') {
      // organ pipes: two that do not quite agree, an octave, and a breath of the twelfth
      add('triangle', 1, 0.6, -5);
      add('triangle', 1, 0.45, 6);
      add('sine', 2, 0.3);
      o = add('sine', 3, 0.1);
      v = 0.13;
      a = 0.03;
    } else {
      add('sine', 1, 0.7);
      o = add('sine', 2.76, 0.16);
      v = 0.05;
      l = 0.04;
      r = 0.9;
    }
    e.gain.setValueAtTime(0.0001, t);
    e.gain.linearRampToValueAtTime(v * g, t + a);
    e.gain.setValueAtTime(v * g, t + Math.max(a, l));
    e.gain.setTargetAtTime(0, t + Math.max(a, l), r / 3);
    e.connect(to);
    o.onended = () => e.disconnect();
  };
  const tune = dt => {
    const { A, out } = snd.tap;
    if (!A || !out || A.state !== 'running') return;
    const home = Math.min(
        Math.hypot(me.p.x - KEY['plaza-fire'].x, me.p.z - KEY['plaza-fire'].z),
        Math.hypot(me.p.x - KEY.carousel.x, me.p.z - KEY.carousel.z)
      ),
      want = on.length && !X.quiet?.() ? 0.75 * (1 - sm(22, 95, home)) : 0;
    loud = ease(loud, want, dt, 1.2);
    if (loud < 0.01) {
      at = 0;
      t0 = 0;
      return;
    }
    if (!bus) {
      bus = { g: A.createGain(), f: A.createBiquadFilter() };
      bus.f.type = 'lowpass';
      bus.g.connect(bus.f).connect(out);
    }
    bus.g.gain.setTargetAtTime(loud * (small ? 0.7 : 1), A.currentTime, 0.1);
    bus.f.frequency.setTargetAtTime(600 + 4200 * loud, A.currentTime, 0.2);
    // start again on the beat after a pause
    if (!t0 || A.currentTime - (t0 + song.notes[at][2] * BEAT) > 0.4) {
      t0 = A.currentTime + 0.1;
      at = lap = 0;
    }
    for (let k = 0; k < 24; k++) {
      const [v, n, b, l, g] = song.notes[at],
        t = t0 + b * BEAT;
      if (t > A.currentTime + 0.22) break;
      if (n && WHO[v] && on.length >= WHO[v]) {
        voice(A, bus.g, v, n, Math.max(t, A.currentTime), l * BEAT * 0.9, g);
        // the last thing you wake brings a second row of pipes, a third below
        if (v === 'lead' && on.length > 6)
          voice(A, bus.g, v, n - 12, Math.max(t, A.currentTime), l * BEAT * 0.9, g * 0.4);
      }
      if (++at >= song.notes.length) {
        at = 0;
        t0 += song.beats * BEAT;
      }
    }
  };
  const api = {
    lamps,
    spots,
    party,
    get mood() {
      return mood;
    },
    get song() {
      return { loud, at, n: on.length };
    },
    launch,
    // one round of the tune with n things awake, worked out at once: for listening to it on its own
    async record(n) {
      const A = new OfflineAudioContext(1, Math.ceil((song.beats * BEAT + 1) * 24000), 24000),
        f = A.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 4800;
      f.connect(A.destination);
      for (const [v, m, b, l, g] of song.notes)
        if (m && WHO[v] && n >= WHO[v]) {
          voice(A, f, v, m, b * BEAT, l * BEAT * 0.9, g);
          if (v === 'lead' && n > 6) voice(A, f, v, m - 12, b * BEAT, l * BEAT * 0.9, g * 0.4);
        }
      return (await A.startRendering()).getChannelData(0);
    },
    // before the plants, so that none grows through a pole
    async build({ group, things, heights, rest, lights }) {
      const { poles, wires } = plan(small),
        H = o => heights(o.x, o.z, 0.2, 0.2);
      for (const p of poles) p.y = H(p);
      things(
        'jest-pole',
        poles.map((p, i) => ({ x: p.x, z: p.z, y: p.y, a: i * 2.4, s: 1 })),
        { to: 90 }
      );
      await rest();
      const b = new Build(77);
      b.mt = 5;
      for (const [i, [p, q]] of wires.entries()) {
        const A = [p.x, p.y + TALL - 0.12, p.z],
          B = [q.x, q.y + TALL - 0.12, q.z],
          len = Math.hypot(B[0] - A[0], B[2] - A[2]),
          sag = 0.1 + len * 0.028;
        rope(b, A, B, sag, 0.013, '#3a322b', small ? 6 : 10);
        const n = Math.max(2, Math.round(len / (small ? 3.4 : 2.5)));
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n,
            x = A[0] + (B[0] - A[0]) * t,
            z = A[2] + (B[2] - A[2]) * t,
            [s, d] = corner(x, z);
          lamps.push({
            p: V(x, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), z),
            s,
            d,
            c: (i * 3 + k) % 5 === 0 ? 1 : 0,
            kind: (i + k) % 3,
            rgb: new THREE.Color(HUES[(i * 2 + k) % HUES.length])
          });
        }
        const x = (A[0] + B[0]) / 2,
          z = (A[2] + B[2]) / 2,
          [s, d] = corner(x, z),
          l = {
            p: V(x, (A[1] + B[1]) / 2 - sag - 0.45, z),
            r: 15,
            c: new THREE.Color(1, 0.6, 0.28).lerp(new THREE.Color(HUES[(i * 2) % HUES.length]), 0.3),
            k: 0,
            s,
            d,
            cand: i % 2 ? 0.16 : 0.34
          };
        spots.push(l);
        lights.push(l);
        if (i % 12 === 11) await rest();
      }
      const wire = new THREE.Mesh(b.finish().geo, W.lit);
      wire.userData.always = true;
      group.add(wire);
      await rest();
      for (let k = 0; k < 3; k++) {
        const n = lamps.filter(l => l.kind === k).length;
        sets.push([mesh(k, false, Math.min(n, small ? 16 : 60)), mesh(k, true, n)]);
        group.add(...sets[k]);
        await rest();
      }
      // four beams of light from the roof of the big top, once its antenna hums
      const cone = new THREE.CylinderGeometry(2.6, 0.22, 46, 20, 1, true).translate(0, 23, 0);
      for (let i = 0; i < 4; i++)
        beams.add(
          new THREE.Mesh(
            cone,
            new THREE.ShaderMaterial({
              uniforms: { k: party, c: { value: new THREE.Color(...COLS[i]) } },
              transparent: true,
              depthWrite: false,
              side: THREE.DoubleSide,
              blending: THREE.AdditiveBlending,
              vertexShader:
                'varying float h,f;void main(){h=position.y/46.;vec4 v=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));gl_Position=projectionMatrix*v;}',
              fragmentShader:
                'uniform float k;uniform vec3 c;varying float h,f;void main(){gl_FragColor=vec4(c*k*.16*f*f*pow(max(1.-h,0.),1.6),1.);}'
            })
          )
        );
      const top = KEY['big-top'];
      beams.position.set(top.x, W.heightAt(top.x, top.z) + 11, top.z);
      beams.visible = false;
      group.add(beams);
      // the ones that fly
      const nf = small ? 8 : 18;
      fly.m = mesh(0, true, nf);
      group.add(fly.m);
      for (let i = 0; i < nf; i++)
        fly.push({
          s: ALWAYS,
          d: 0,
          c: 1,
          u: i / nf,
          a: i * 2.4,
          rgb: new THREE.Color(HUES[i % 3]),
          p: V(0, -50, 0),
          k: 0
        });
      for (const l of lamps) (m4.makeTranslation(l.p), (l.m = m4.clone()));
      ready = true;
    },
    // the trees beside the paths, with strings of small bulbs wound through them: [x, z, kind]
    trees(list) {
      for (const [x, z, pine] of list) {
        let d = 1e9;
        for (const l of lamps) d = Math.min(d, (l.p.x - x) ** 2 + (l.p.z - z) ** 2);
        if (d > 9 * 9) continue;
        const [s, far] = corner(x, z),
          y = W.heightAt(x, z),
          P = [];
        for (let i = 0; i < 16; i++) {
          const u = (i + 0.5) / 16,
            a = i * 2.05,
            r = pine ? 3 * (1 - u) + 0.45 : 3.7 * Math.sin(Math.PI * (0.2 + u * 0.6));
          P.push(V(x + Math.cos(a) * r, y + (pine ? 1.5 + u * 6 : 3 + u * 2.8), z + Math.sin(a) * r));
        }
        trees.push({ x, z, s, d: far, P, q: 0 });
      }
    },
    // what was awake before you came
    set(list, a) {
      on = list;
      air = a;
      if (ready)
        POWER.forEach((p, i) => {
          if (on.includes(p.id)) gl.value[i] = Math.max(gl.value[i], 400);
        });
      mood = on.length / 7;
    },
    // something wakes: the light runs out from it, and three rockets go up
    wake(id) {
      const p = POWER.find(q => q.id === id),
        o = KEY[p.wakes];
      up = 0.01;
      shells.wait = [0.2, 1, 1.7].map(t => ({
        t: t + 1.6,
        x: o.x + Math.random() * 8 - 4,
        z: o.z + Math.random() * 8 - 4
      }));
    },
    step(dt, T, s, eye) {
      if (!ready) return;
      on = s.on;
      air = s.air;
      POWER.forEach((p, i) => {
        if (on.includes(p.id) && gl.value[i] < 400) gl.value[i] += dt * (7 + gl.value[i] * 0.35);
      });
      party.value = ease(party.value, air ? 1 : 0, dt, 0.8);
      mood = ease(mood, Math.min(1, on.length / 7), dt, 0.5);
      for (const l of spots)
        l.k = Math.max(
          sm(0, 5, gl.value[l.s] - l.d) * (2.5 + 0.35 * party.value * Math.sin(T * 3 - l.d * 0.5)),
          l.cand * (1 + 0.08 * Math.sin(T * 7 + l.d))
        );
      // the nearest lanterns in full, the others plain
      if ((sort -= dt) < 0) {
        sort = 0.35;
        for (const [a, b] of sets) a.count = b.count = 0;
        near.length = 0;
        for (const l of lamps) {
          const d = (l.q = l.p.distanceToSquared(eye));
          if (d > (small ? 95 : 150) ** 2) continue;
          const [a, b] = sets[l.kind];
          putIn(d < (small ? 9 : 24) ** 2 && a.count < a.instanceMatrix.count ? a : b, l, l.m);
          near.push(l);
        }
        for (const q of sets) q.forEach(fresh);
        for (const t of trees) t.q = (t.x - eye.x) ** 2 + (t.z - eye.z) ** 2;
        trees.sort((a, b) => a.q - b.q);
        close.length = 0;
        for (const t of trees) if (close.length < (small ? 7 : 20) && t.q < 65 * 65) close.push(t);
      }
      beams.visible = party.value > 0.01;
      if (beams.visible)
        beams.children.forEach((m, i) => {
          m.rotation.set(
            0.42 + 0.2 * Math.sin(T * 0.31 + i * 1.7),
            T * 0.16 + (i * TAU) / 4 + 0.5 * Math.sin(T * 0.23 + i),
            0,
            'YXZ'
          );
        });
      // lanterns let go in the plaza once the fair is half awake
      const c = KEY['plaza-fire'],
        nf = on.length < 3 ? 0 : Math.round((fly.length * (on.length - 1)) / 6);
      fly.m.count = 0;
      fly.forEach((l, i) => {
        l.k = ease(l.k, i < nf ? 1 : 0, dt, 0.5);
        l.u = (l.u + dt / 70) % 1;
        if (l.k < 0.02) return;
        const h = l.u * 46,
          r = 3.5 + l.u * 26;
        l.p.set(
          c.x + Math.cos(l.a + l.u * 2.2) * r + Math.sin(T * 0.3 + i) * 0.6,
          W.heightAt(c.x, c.z) + 1.6 + h,
          c.z + Math.sin(l.a + l.u * 2.2) * r
        );
        const z = l.k * sm(0, 0.04, l.u) * (1 - sm(0.9, 1, l.u)) * 1.25;
        m4.compose(l.p, qt, one.set(z, z, z));
        putIn(fly.m, l, m4);
      });
      fresh(fly.m);
      // rockets: three for everything you wake, and now and then one when the whole fair is on
      if (shells.wait) for (const q of shells.wait) if (q.t > 0 && (q.t -= dt) <= 0) launch(q.x, q.z);
      if (air && (show -= dt) < 0 && me.p.x > 118 && me.p.x < 306 && me.p.z > 6) {
        show = 5 + Math.random() * 8;
        const o = KEY[['big-top', 'wheel', 'carousel', 'plaza-fire'][Math.floor(Math.random() * 4)]];
        launch(o.x + Math.random() * 16 - 8, o.z + Math.random() * 16 - 8, 22 + Math.random() * 8);
      }
      for (let i = shells.length - 1; i >= 0; i--) {
        const q = shells[i];
        q.vy -= 9 * dt;
        q.p.y += q.vy * dt;
        if (q.vy < 1) {
          burst(q);
          shells.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const q = sparks[i],
          e = Math.exp(-1.5 * dt);
        q.t += dt;
        q.v.multiplyScalar(e);
        q.v.y -= 2.2 * dt;
        q.p.addScaledVector(q.v, dt);
        if (q.t > q.l) sparks.splice(i, 1);
      }
      for (const f of flash) f.t += dt;
      while (flash.length && flash[0].t > 0.5) flash.shift();
      tune(dt);
    },
    draw(dot, T) {
      if (!ready) return;
      let n = 0;
      // fireworks first: when there are more small lights than can be drawn, they are not the ones to go
      for (const q of shells) {
        dot(q.p, 2.2, 1, 0.8, 0.5, 1);
        for (let i = 1; i < 5; i++)
          dot(tmp.copy(q.p).setY(q.p.y - i * 0.5), 1.7 - i * 0.25, 1, 0.55, 0.25, 0.6 - i * 0.12);
      }
      for (const f of flash) dot(f.p, 16 * (1 - f.t), f.c[0], f.c[1], f.c[2], 0.8 * (1 - f.t / 0.5) ** 2);
      for (const q of sparks) {
        const k = 1 - q.t / q.l;
        dot(
          q.p,
          1.2 + 2.6 * k,
          q.c[0],
          q.c[1],
          q.c[2],
          Math.min(1, k * 1.8) * (k < 0.4 ? 0.6 + 0.4 * Math.sin(T * 40 + q.l * 99) : 1)
        );
      }
      for (const l of near) {
        const k = lit(l);
        if (k < 0.05) continue;
        const far = l.q > 50 * 50;
        if (far && ++n % 2) continue;
        tmp.copy(l.p).y -= 0.42;
        dot(tmp, far ? 1.9 : 1.5, l.rgb.r, l.rgb.g, l.rgb.b, k * (far ? 0.5 : 0.34 * sm(3, 60, l.q)));
      }
      for (const l of fly)
        if (l.k > 0.05)
          dot(tmp.copy(l.p).setY(l.p.y - 0.4), 2.2, 1, 0.66, 0.3, 0.5 * l.k * sm(0, 0.04, l.u) * (1 - sm(0.9, 1, l.u)));
      close.forEach((t, n) => {
        const k = sm(0, 5, gl.value[t.s] - t.d) * (1 - sm(40, 62, Math.sqrt(t.q)));
        if (k < 0.05) return;
        t.P.forEach((p, i) => {
          const w = 0.62 + 0.38 * Math.sin(T * 1.9 + i * 1.3 + n),
            c = COLS[(i + n) % 5 === 0 ? 1 : (i % 3) * 2];
          dot(p, 0.42 + 0.2 * w, c[0], c[1], c[2], 0.85 * w * k);
        });
      });
    }
  };
  return api;
}
