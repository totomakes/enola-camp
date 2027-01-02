// A climb: any tower you go up on your own two feet. The list of steps says what each one does; this file makes them move, carry you, crumble, tick and come back.
import * as THREE from 'three';
import { Build } from './models.js';
import { litMat } from './world.js';
// small flags ripple from the stick outwards; where they stand sets the beat, so no two move alike
let cloth = null;
const CLOTH = () =>
  (cloth ||= litMat(false, {
    pose: `vec3 pose(vec3 p){float x=max(0.,p.x-.03),s=time*6.2+modelMatrix[3].x*1.7+modelMatrix[3].z*2.3,a=x*(.9+.25*sin(time*.9+modelMatrix[3].x));
      p.z+=a*(.17*sin(s-x*9.+p.y*2.)+.07*sin(s*1.73-x*15.)+.1*sin(time*.8+modelMatrix[3].z));p.y+=x*(.05*sin(s*.5-x*4.)-.09*x);p.x-=x*x*.1;return p;}`
  }));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2;
export const WOOD = ['#9a6c41', '#8a5f38', '#a87849', '#7d5533'];
const STILL = /^(slab|plank|deck|room|shroom)$/;
// o: id, name, x, z, steps, H (the top), top: [x, z, r] the landing, core: [[x, z, r, y0, y1]], look(b) the standing parts, skin(b, s) one moving step, hints, prize(first, t)
export function makeClimb(X, o) {
  const { scene, W, snd, me, kids, say, mat = X.W.lit } = X,
    G = X.G,
    gy = o.gy ?? W.heightAt(o.x, o.z),
    root = new THREE.Group(),
    tmp = V();
  root.position.set(o.x, gy, o.z);
  scene.add(root);
  const mesh = (b, p = root, stuff = mat) => {
    const m = new THREE.Mesh(b.finish().geo, stuff);
    m.castShadow = true;
    m.userData.always = true;
    p.add(m);
    return m;
  };
  const S = o.steps.map((s, i) => {
    const x = s.x ?? Math.cos(s.a) * s.r,
      z = s.z ?? Math.sin(s.a) * s.r;
    return Object.assign(s, {
      i,
      x,
      z,
      R: s.R || 0.92,
      px: x,
      py: s.y,
      pz: z,
      pr: 0,
      on: 1,
      soft: 0,
      t: 0,
      fall: 0,
      vis: 1,
      g: null
    });
  });
  {
    const b = new Build(o.seed || 9100);
    o.look(b);
    for (const s of S)
      if (STILL.test(s.k)) {
        o.skin(b, s, [s.x, s.y, s.z]);
      }
    mesh(b);
  }
  for (const s of S)
    if (!STILL.test(s.k) && !s.bare) {
      const b = new Build((o.seed || 9100) + 20 + s.i);
      o.skin(b, s, [0, 0, 0]);
      s.g = new THREE.Group();
      mesh(b, s.g);
      root.add(s.g);
    }
  const flags = S.filter(s => s.cp);
  const pend = (o.pend || []).map((p, i) => {
    const b = new Build((o.seed || 9100) + 300 + i),
      g = new THREE.Group();
    b.mt = 4;
    b.beam([0, 0, 0], [0, -p.L, 0], 0.045, '#8d8778', { seg: 10 });
    b.blob(0.5, '#b5832f', 0, -p.L, 0, [1, 1, 1], { rough: 0.05, vary: 0.05 });
    b.cyl(0.53, 0.53, 0.07, '#6b4a1c', 0, -p.L, 0, [0, 0, 0], { seg: 28 });
    mesh(b, g);
    root.add(g);
    const px = p.x ?? Math.cos(p.a) * p.r,
      pz = p.z ?? Math.sin(p.a) * p.r;
    g.position.set(px, p.y, pz);
    g.rotation.order = 'YXZ';
    return { ...p, px, pz, g, at: V(), u: 0 };
  });
  const marks = S.filter(s => s.cp).map(s => {
    const b = new Build((o.seed || 9100) + 400 + s.i),
      g = new THREE.Group(),
      rad = s.dir ?? Math.atan2(s.z, s.x),
      ax = Math.cos(rad) * s.R * 0.78,
      az = Math.sin(rad) * s.R * 0.78;
    b.mt = 2;
    b.beam([0, 0, 0], [0, 1.25, 0], 0.028, '#7a5534', { seg: 9 });
    // the cloth: stitched edge, tied to the stick at two places, and always moving
    b.blob(0.045, '#e0a53a', 0, 1.27, 0, [1, 0.8, 1], { rough: 0.03, seg: 8 });
    for (const y of [1.17, 0.9]) b.cyl(0.04, 0.04, 0.035, '#d9cfb8', 0, y, 0, [0, 0, 0], { seg: 9 });
    const c = new Build((o.seed || 9100) + 700 + s.i),
      body = o.flag || '#e2557f',
      NU = 14,
      NV = 6,
      tip = u => 0.36 * (1 - u * 0.3),
      at = (i, j) => {
        const u = i / NU,
          v = j / NV,
          notch = Math.max(0, u - 0.72) * (1 - Math.abs(v * 2 - 1)) * 0.9;
        return [0.02 + (u - notch) * 0.62, 1.21 - u * 0.05 - v * tip(u), 0];
      };
    c.mt = 1.01;
    for (const back of [0, 1])
      for (const edge of [0, 1]) {
        const Q = [];
        for (let i = 0; i < NU; i++)
          for (let j = 0; j < NV; j++) {
            if ((j === 0 || j === NV - 1 || i === NU - 1 ? 1 : 0) !== edge) continue;
            const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
            for (const t of back ? [2, 1, 0, 3, 2, 0] : [0, 1, 2, 0, 2, 3]) Q.push(...q[t]);
          }
        const fg = new THREE.BufferGeometry();
        fg.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3));
        fg.computeVertexNormals();
        c.add(fg, edge ? '#f2e4c4' : body, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.05);
      }
    mesh(c, g, CLOTH());
    mesh(b, g);
    g.position.set(s.x + ax, s.y, s.z + az);
    root.add(g);
    return { s, g, k: 0 };
  });
  const core = (o.core || []).map(([x, z, r, y0, y1]) => ({
    t: 0,
    x: o.x + x,
    z: o.z + z,
    r,
    y0: gy + y0,
    y1: gy + y1
  }));
  W.addCol(core);
  let aimed = null,
    flip = 0,
    air = '',
    still = 0,
    flow = 1,
    TT = 0;
  const far = o.far || 60;
  const FIRST = Math.max(1, S.findIndex(s => s.cp) - 1);
  let run = null,
    stood = null,
    carry = null,
    T0 = 0,
    told = 0,
    hit = 0,
    tock = -1,
    cheer = 9;
  const [tx, tz, tr] = o.top,
    BEAT = o.beat || 1.5;
  // where a step is at a moment, and whether it holds you
  const pose = (s, T) => {
    if (s.at) return s.at(T, s, flip);
    let { x, y, z } = s,
      r = 0,
      on = 1,
      vis = 1;
    if (s.k === 'lift') y += Math.sin(T * (s.w || 1.5) + (s.ph || 0)) * (s.amp || 1.4);
    else if (s.k === 'slide') {
      const a = s.a + Math.sin(T * (s.w || 1) + (s.ph || 0)) * (s.amp || 0.4);
      x = Math.cos(a) * s.r;
      z = Math.sin(a) * s.r;
      r = -(a - s.a);
    } else if (s.k === 'gear') r = T * (s.w || 0.7);
    else if (s.k === 'hand') r = -T * (s.w || 0.45) + (s.ph || 0);
    else if (s.k === 'tick') {
      const u = (T / BEAT) % 2,
        q = s.p ? (u + 1) % 2 : u;
      on = q < 1.45 ? 1 : 0;
      vis =
        q < 1.3
          ? 1
          : q < 1.45
            ? 1 - 0.12 * (0.5 + 0.5 * Math.sin(q * 190))
            : q < 1.56
              ? 1 - (q - 1.45) / 0.11
              : q > 1.8
                ? (q - 1.8) / 0.2
                : 0;
    } else if (s.k === 'turn') {
      const q = (T / (o.cycle || 9) + s.p / 3) % 1;
      on = q < 0.7 ? 1 : 0;
      vis =
        q < 0.62
          ? 1
          : q < 0.7
            ? 1 - 0.25 * (0.5 + 0.5 * Math.sin(q * 900))
            : q < 0.74
              ? 1 - (q - 0.7) / 0.04
              : q > 0.96
                ? (q - 0.96) / 0.04
                : 0;
    }
    return [x, y, z, r, on, vis];
  };
  const holds = (s, x, z, m = 0) => {
    const a = x - s.px,
      b = z - s.pz;
    if (s.hole && (a - s.hole[0]) ** 2 + (b - s.hole[1]) ** 2 < s.hole[2] ** 2) return false;
    if (s.hx) {
      const c = Math.cos(s.dir || 0),
        n = Math.sin(s.dir || 0);
      return Math.abs(a * c - b * n) < s.hx + m * 0.6 && Math.abs(a * n + b * c) < s.hz + m * 0.6;
    }
    if (s.half) {
      const d = Math.hypot(a, b);
      if (d > 0.5 && (a * Math.cos(s.pr) - b * Math.sin(s.pr)) / d < -0.56) return false;
    }
    if (s.k === 'hand') {
      const c = Math.cos(s.pr),
        n = Math.sin(s.pr),
        u = a * c - b * n,
        v = a * n + b * c;
      return u > s.in - m && u < s.out + m && Math.abs(v) < 0.55 + m;
    }
    return a * a + b * b < (s.R + m) ** 2;
  };
  const topOf = (s, a) => s.py + (s.sl || 0) * (a - s.px),
    live = () => !o.on || o.on();
  W.extra.push((x, y, z) => {
    if (!live()) return -99;
    const a = x - o.x,
      b = z - o.z,
      d = a * a + b * b;
    if (d > (o.reach || 9) ** 2 || y < gy - 1) return -99;
    let h = -99;
    const Y = y - gy;
    if ((a - tx) ** 2 + (b - tz) ** 2 < tr * tr && o.H <= Y) h = o.H;
    for (const s of S)
      if (s.on && !s.soft) {
        const t = topOf(s, a);
        if (t <= Y && t > h && holds(s, a, b)) h = t;
      }
    return h > -90 ? gy + h : -99;
  });
  const sole = () => me.p.y - kids.floor - gy,
    stop = () => {
      if (run) kids.gear.feet = 0;
      run = null;
    },
    near = () => (live() ? Math.hypot(me.p.x - o.x, me.p.z - o.z) : 1e9),
    slide = (path, d) => {
      stop();
      carry = { t: 0, path, d };
    };
  const bring = (s, why) => {
    const x = me.p.x - o.x,
      z = me.p.z - o.z,
      a0 = Math.atan2(z, x),
      a1 = Math.atan2(s.z, s.x);
    let da = (a1 - a0) % TAU;
    if (da > Math.PI) da -= TAU;
    if (da < -Math.PI) da += TAU;
    carry = {
      t: 0,
      x0: x,
      z0: z,
      x1: s.x,
      z1: s.z,
      a0,
      da,
      r0: Math.hypot(x, z),
      r1: Math.hypot(s.x, s.z),
      y0: me.p.y,
      y1: gy + s.y + kids.floor + 0.05
    };
    snd.chord([6, 4, 2], 0.045, 0.07);
    if (why) say(why, 3);
  };
  return {
    id: o.id,
    name: o.name,
    view: o.view,
    // seen from the side, it is walked from the side: how deep the steps lie, unless something is carrying you round
    get lane() {
      return o.view && run && !carry && !(stood !== null && S[stood].k === 'hand') ? o.z + (o.lane || 0) : null;
    },
    side: o.side,
    x: o.x,
    z: o.z,
    H: o.H,
    top: o.top,
    gy,
    S,
    pend,
    root,
    pose,
    holds,
    near,
    bring,
    stop,
    slide,
    cols: core,
    get run() {
      return run;
    },
    get clock() {
      return run ? run.t : null;
    },
    get carry() {
      return carry;
    },
    get stood() {
      return stood;
    },
    get cheer() {
      return cheer;
    },
    get flip() {
      return flip;
    },
    get still() {
      return still;
    },
    get flow() {
      return flow;
    },
    get T() {
      return TT;
    },
    freeze(t) {
      still = t;
    },
    stand: s => sole() - s.py,
    get done() {
      return !!(G().climbs || {})[o.id];
    },
    spots() {
      if (!kids.on || carry || near() > far) return [];
      const L = [],
        Y = sole(),
        foot = () => {
          const a = Math.atan2(S[0].z, S[0].x),
            r = (o.reach || 9) + 1.2,
            [x, z] = o.foot || [Math.cos(a) * r, Math.sin(a) * r];
          return { x, z, y: W.heightAt(o.x + x, o.z + z) - gy };
        };
      if (Y > o.H - 0.4 && Math.hypot(me.p.x - o.x - tx, me.p.z - o.z - tz) < tr + 0.4)
        L.push({
          p: V(o.x + tx, gy + o.H + 0.9, o.z + tz),
          r: tr + 0.8,
          say: o.downSay || 'Back to the ground',
          x: () => {
            if (o.down) return o.down();
            stop();
            bring(foot());
            snd.flap(0.5);
          }
        });
      else if (run && run.cp && stood === run.cp.i)
        L.push({
          p: V(o.x + run.cp.x, gy + run.cp.y + 0.9, o.z + run.cp.z),
          r: 1.5,
          say: 'Climb down',
          x: () => {
            stop();
            bring(foot(), 'Down you go.');
          }
        });
      for (const g of o.gongs || [])
        if (still <= 0)
          L.push({
            p: V(o.x + g[0], gy + g[1], o.z + g[2]),
            r: 2.3,
            say: 'Strike the gong',
            x: () => {
              still = 7;
              g.hit = 0;
              snd.chord([0, 1, 7], 0.1, 0.01);
              X.jolt?.(0.5);
              say('Everything holds its breath. Seven seconds.', 3);
            }
          });
      return L;
    },
    tick(dt, T, go, bent) {
      T0 = T;
      const d = near();
      if (d > far) {
        stop();
        return;
      }
      cheer += dt;
      still = Math.max(0, still - dt);
      flow += ((still > 0 ? 0 : 1) - flow) * damp(7, dt);
      if (flow < 0.004) flow = 0;
      const was = TT;
      TT += dt * flow;
      T = TT;
      if (still > 0 && Math.ceil(still) !== Math.ceil(still + dt) && still < 3.1) snd.note(5, 0.05, 0.2);
      if (kids.hop.mode !== air) {
        if (kids.hop.mode === 'jump' && go && (run || d < (o.reach || 9) + 2)) {
          flip ^= 1;
          if (o.flips && run) snd.note(flip ? 4 : 1, 0.035, 0.15);
        }
        air = kids.hop.mode;
      }
      const ground = kids.on && kids.hop.mode === 'ground',
        x0 = me.p.x - o.x,
        z0 = me.p.z - o.z;
      for (const s of S) {
        if (STILL.test(s.k)) continue;
        const sl0 = s.sl || 0,
          [x, y, z, r, on, vis] = pose(s, T),
          here = stood === s.i && go && !carry && kids.hop.mode !== 'jump';
        if (s.k === 'crumble') {
          if (!s.soft) {
            s.t = stood === s.i && ground ? s.t + dt : Math.max(0, s.t - dt * 1.5);
            if (s.t > 0.75) {
              s.soft = 1;
              s.t = 0;
              snd.crack ? snd.crack(0.6) : snd.rustle(1);
            }
          } else if ((s.t += dt) > 2.8) {
            s.soft = 0;
            s.t = 0;
          }
          s.fall = s.soft ? s.fall + dt : Math.max(0, s.fall * (1 - damp(9, dt)));
        }
        if (here) {
          const X0 = me.p.x,
            Y0 = me.p.y,
            Z0 = me.p.z;
          let turned = 0;
          if (s.k === 'gear' || s.k === 'hand' || s.spin) {
            let q = r - s.pr;
            if (Math.abs(q) < 0.5) {
              const c = Math.cos(q),
                n = Math.sin(q),
                a = x0 - s.px,
                b = z0 - s.pz;
              me.p.x += a * c + b * n - a;
              me.p.z += -a * n + b * c - b;
              kids.face += q;
              turned = q;
            }
          }
          me.p.x += x - s.px;
          me.p.z += z - s.pz;
          me.p.y += y - s.py + ((s.sl || 0) - sl0) * (x0 - s.px);
          if (s.vx || s.vz) {
            me.p.x += (s.vx || 0) * dt * flow;
            me.p.z += (s.vz || 0) * dt * flow;
          }
          kids.ride(me.p.x - X0, me.p.y - Y0, me.p.z - Z0, turned, me.p, dt);
        }
        s.px = x;
        s.py = y;
        s.pz = z;
        s.pr = r;
        s.on = on;
        s.vis = vis;
      }
      if (o.tick && d < 26) {
        const n = Math.floor(T / BEAT);
        if (n !== tock) {
          tock = n;
          snd.note(n % 2 ? 3 : 0, 0.05 * (1 - d / 26), 0.12);
        }
      }
      for (const p of pend) {
        p.u = Math.sin(T * (p.w || 1.7) + (p.ph || 0)) * (p.amp || 0.9);
        const q = Math.sin(p.u) * p.L;
        p.at.set(o.x + p.px + Math.cos(p.a) * q, gy + p.y - Math.cos(p.u) * p.L, o.z + p.pz + Math.sin(p.a) * q);
      }
      if (!go || !kids.on) return;
      if (carry && carry.path) {
        const c = carry;
        c.t += dt / c.d;
        c.path(Math.min(1, c.t), me.p);
        me.v.set(0, 0, 0);
        kids.hop.mode = 'fall';
        kids.hop.vy = 0;
        kids.hop.t = 0;
        if (c.t >= 1) carry = null;
        return;
      }
      if (carry) {
        const c = carry;
        c.t += dt / 1.2;
        const e = sm(c.t),
          a = c.a0 + c.da * e,
          r = c.r0 + (c.r1 - c.r0) * e + Math.sin(e * Math.PI) * 1.8;
        if (o.line)
          me.p.set(
            o.x + c.x0 + (c.x1 - c.x0) * e,
            c.y0 + (c.y1 - c.y0) * e + Math.sin(e * Math.PI) * 1.3,
            o.z + c.z0 + (c.z1 - c.z0) * e
          );
        else
          me.p.set(
            o.x + Math.cos(a) * r,
            c.y0 + (c.y1 - c.y0) * e + Math.sin(e * Math.PI) * 1.3,
            o.z + Math.sin(a) * r
          );
        me.v.set(0, 0, 0);
        kids.hop.mode = 'fall';
        kids.hop.vy = 0;
        kids.hop.t = 0;
        if (c.t >= 1) carry = null;
        return;
      }
      hit -= dt;
      for (const p of pend)
        if (hit <= 0 && Math.hypot(p.at.x - me.p.x, p.at.y - me.p.y, p.at.z - me.p.z) < 0.5 + kids.floor * 0.75) {
          hit = 0.8;
          const s = Math.cos(T * (p.w || 1.7) + (p.ph || 0)) > 0 ? 1 : -1;
          kids.fling(5.5);
          me.v.x = Math.cos(p.a) * s * 7;
          me.v.z = Math.sin(p.a) * s * 7;
          snd.thud ? snd.thud(0.8) : snd.pop(0.6);
          X.jolt?.(0.6);
          say('Clonk.', 1.6);
        }
      stood = null;
      const Y = sole(),
        x = me.p.x - o.x,
        z = me.p.z - o.z;
      if (ground)
        for (const s of S)
          if (s.on && !s.soft && Math.abs(Y - topOf(s, x)) < 0.22 && holds(s, x, z, 0.22)) {
            stood = s.i;
            break;
          }
      if (stood !== null) {
        const s = S[stood];
        if (!run && stood <= FIRST) {
          run = { t: 0, cp: null };
          kids.gear.feet = 1;
          if (!told) {
            told = 1;
            say(o.hint, 5);
          }
          snd.chord([0, 4, 7], 0.06, 0.08);
        }
        if (
          run &&
          s.cp &&
          run.cp !== s &&
          (!o.strict || flags.indexOf(s) === flags.indexOf(run.cp) + 1) &&
          (!run.cp || run.cp.i < s.i || (o.free && ((run.cp = s), 0)))
        ) {
          run.cp = s;
          snd.chord([4, 7, 9], 0.07, 0.08);
          say(s.say || 'A flag! Fall, and you come back here.', 3.5);
        }
        if (s.k === 'spring') {
          kids.fling(Math.sqrt(2 * 23 * (s.h || 3.6)) * Math.sqrt(kids.size || 1));
          s.t = 1;
          snd.pop(1);
          if (s.aim) {
            const q = ((Math.sqrt(2 * 23 * s.h) * 2) / 23 + 0.02) * Math.sqrt(kids.size || 1);
            me.v.x = (s.aim[0] - x) / q;
            me.v.z = (s.aim[1] - z) / q;
            s.fly = q;
            aimed = { t: q * 0.82, x: me.v.x, z: me.v.z };
          }
        }
      }
      if (aimed) {
        aimed.t -= dt;
        if (aimed.t > 0 && kids.hop.mode !== 'ground') {
          me.v.x += (aimed.x - me.v.x) * 0.5;
          me.v.z += (aimed.z - me.v.z) * 0.5;
        } else if (aimed.t < 0) aimed = null;
      }
      if (run && Math.hypot(x, z) > (o.reach || 9) + 5) stop();
      /* gone elsewhere: nobody drags you back */ if (run) {
        run.t += dt;
        if (
          ground &&
          Math.abs(Y - o.H) < 0.3 &&
          Math.hypot(x - tx, z - tz) < tr + 0.3 &&
          (!o.strict || run.cp === flags[flags.length - 1])
        ) {
          const g = G(),
            t = Math.round(run.t * 10) / 10,
            first = !(g.climbs ||= {})[o.id],
            b = (g.best ||= {})[o.id],
            rec = !bent && (b === undefined || t < b);
          if (rec) g.best[o.id] = t;
          g.climbs[o.id] = 1;
          stop();
          cheer = 0;
          snd.chord([0, 4, 7, 9, 12], 0.09, 0.1);
          kids.act?.('cheer');
          X.pay(V(o.x + tx, gy + o.H + 1.2, o.z + tz), first ? o.caps || 60 : 15);
          say(
            first
              ? o.won(t)
              : `${o.name}, in ${t} seconds.${rec ? ' Your fastest yet!' : ` Your best is ${g.best[o.id] ?? t}.`}`,
            8
          );
          if (first) o.prize?.();
          X.tell?.('tower');
          X.store();
        } else if (
          run.cp &&
          (o.free
            ? Y < 4.1 && run.cp.y > 6 && stood === null
            : Y < run.cp.y - (o.drop || 2.4) && (!o.strict || stood === null)) &&
          kids.hop.mode !== 'jump'
        )
          bring(run.cp, 'Whoops. Back to the flag.');
        else if (!run.cp && ground && stood === null && Y < 0.7 && Math.hypot(x - S[0].x, z - S[0].z) > 4) stop();
      }
    },
    show(dt, T) {
      const d = near();
      root.visible = d < (o.seen || 130);
      if (!root.visible) return;
      for (const s of S) {
        if (!s.g) continue;
        const g = s.g;
        g.visible = d < 90 || !/tick|turn/.test(s.k);
        g.position.set(s.px, s.py, s.pz);
        g.rotation.y = s.spin || s.k === 'slide' || s.k === 'gear' || s.k === 'hand' ? s.pr : 0;
        if (s.k === 'crumble') {
          const f = s.fall,
            sh = s.t > 0.05 && !s.soft ? Math.sin(T * 55) * 0.025 * s.t : 0;
          g.position.y -= s.soft ? Math.min(30, 9 * f * f) : 0;
          g.position.x += sh;
          const k = s.soft ? cl(1.15 - f) : 1;
          g.scale.setScalar(Math.max(0.001, k));
          g.visible = k > 0.01;
        } else if (/tick|turn|flip/.test(s.k)) {
          g.scale.setScalar(Math.max(0.001, sm(s.vis)));
          g.visible = g.visible && s.vis > 0.01;
        } else if (s.k === 'spring') {
          s.t *= 1 - damp(5, dt);
          const w = 1 - s.t * 0.35 * Math.cos(s.t * 9);
          g.scale.set(1 + (1 - w) * 0.5, w, 1 + (1 - w) * 0.5);
        }
      }
      for (const p of pend) p.g.rotation.set(0, -p.a, p.u);
      for (const m of marks) {
        const lit = this.done || (run && run.cp && run.cp.i >= m.s.i);
        m.k += ((lit ? 1 : 0.6) - m.k) * damp(4, dt);
        m.g.scale.setScalar(m.k);
        m.g.rotation.y = Math.sin(T * 1.1 + m.s.i) * 0.3;
      }
      o.show?.(dt, T, root);
    },
    draw(dot, T) {
      const d = near();
      if (d > 95) return;
      for (const s of S) {
        if (s.k === 'tick' || s.k === 'turn') {
          const c = o.tint?.[s.p] || [0.8, 0.55, 1];
          for (const e of [-1, 1])
            dot(tmp.set(o.x + s.x + e * 0.5, gy + s.y + 0.03, o.z + s.z), 0.42, ...c, 0.25 + 0.5 * (1 - s.vis));
        }
      }
      for (const m of marks)
        dot(
          tmp.set(o.x + m.g.position.x, gy + m.g.position.y + 1.3, o.z + m.g.position.z),
          0.8 * m.k,
          1,
          0.8,
          0.4,
          m.k * 0.8
        );
      if (!run && d < 45) {
        const s = S[0];
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + T * 0.5;
          dot(
            tmp.set(
              o.x + s.x + Math.cos(a) * 1.15,
              gy + s.y + 0.12 + 0.1 * Math.sin(T * 2 + i),
              o.z + s.z + Math.sin(a) * 1.15
            ),
            0.45,
            1,
            0.75,
            0.45,
            0.7
          );
        }
      }
      if (cheer < 4)
        for (let i = 0; i < 40; i++) {
          const u = cheer / 4,
            a = i * 2.4;
          dot(
            tmp.set(
              o.x + tx + Math.cos(a) * u * (3 + (i % 5)),
              gy + o.H + 1 + u * 7 - u * u * 5 + (i % 7) * 0.3,
              o.z + tz + Math.sin(a) * u * (3 + (i % 5))
            ),
            0.8 * (1 - u),
            i % 3 ? 1 : 0.5,
            0.7,
            i % 2 ? 0.4 : 1,
            1 - u
          );
        }
      o.draw?.(dot, T);
    }
  };
}
