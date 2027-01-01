// What makes the relics move. Each model arrives in one piece; here its real parts (knobs, teeth, lid, head) are found and given joints.
import * as THREE from 'three';
import { Build } from './models.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// pieces: corners that touch belong together
function pieces(g) {
  const p = g.attributes.position.array,
    I = g.index.array,
    n = p.length / 3,
    f = new Int32Array(n).map((_, i) => i),
    F = a => {
      while (f[a] !== a) a = f[a] = f[f[a]];
      return a;
    },
    m = new Map();
  for (let i = 0; i < n; i++) {
    const k =
        Math.round(p[i * 3] * 2000) + ',' + Math.round(p[i * 3 + 1] * 2000) + ',' + Math.round(p[i * 3 + 2] * 2000),
      o = m.get(k);
    if (o === undefined) m.set(k, i);
    else f[F(i)] = F(o);
  }
  for (let i = 0; i < I.length; i += 3) {
    f[F(I[i])] = F(I[i + 1]);
    f[F(I[i + 1])] = F(I[i + 2]);
  }
  const C = new Map(),
    of = new Array(n);
  for (let i = 0; i < n; i++) {
    const r = F(i);
    let c = C.get(r);
    if (!c) C.set(r, (c = { lo: [9, 9, 9], hi: [-9, -9, -9] }));
    of[i] = c;
    for (let a = 0; a < 3; a++) {
      c.lo[a] = Math.min(c.lo[a], p[i * 3 + a]);
      c.hi[a] = Math.max(c.hi[a], p[i * 3 + a]);
    }
  }
  for (const c of C.values()) c.c = c.lo.map((v, a) => (v + c.hi[a]) / 2);
  return of;
}
const SEAM = 0.958; // where the cooler's lid meets the box
// which joint a corner follows: a number, or [joint, joint, how much of the second]
const PART = {
  tiki: (c, x, y) =>
    c.hi[1] - c.lo[1] > 1.5
      ? y < 1.6
        ? [0, 2, sm(1.42, 1.5, y)]
        : [2, 3, sm(1.68, 1.76, y)]
      : c.lo[1] < 0.01 && c.hi[1] > 0.8
        ? [1, 0, sm(0.44, 0.5, y)]
        : c.hi[1] < 0.56
          ? 1
          : c.lo[1] > 0.84 && c.hi[1] < 1.09 && Math.abs(c.c[0]) > 0.2 && c.hi[1] - c.lo[1] > 0.15
            ? c.c[0] > 0
              ? 4
              : 5
            : 0,
  radio: c => {
    const [x, y, z] = c.c,
      w = c.hi[0] - c.lo[0];
    return z > 1.2 && w < 0.6 && y > 1.9 && y < 2.45 && x > -1.6 && x < -0.5
      ? x < -1.05
        ? 1
        : 2
      : z > 1.2 && w < 0.6 && c.lo[1] > 1.3 && c.hi[1] < 1.75 && x < -0.7 && x > -1.4
        ? 3
        : Math.abs(x) > 2.9 && c.lo[1] > 1.5 && c.hi[1] < 3.3
          ? x > 0
            ? 4
            : 5
          : c.lo[1] > 3.3 && w < 1.6 && Math.abs(z) < 0.2
            ? x < -0.9
              ? 6
              : x < 0.8
                ? 7
                : 8
            : 0;
  },
  rotten: (c, x) => (c.c[0] > 0.15 && c.lo[1] > 0.095 ? [0, 1, sm(0.1, 0.26, x)] : 0),
  ada: c => {
    const [x, y] = c.c;
    return c.lo[1] > 2 && Math.abs(x) > 1.15 && y < 3.35 && c.hi[1] < 3.9
      ? x > 0
        ? 2
        : 3
      : c.lo[1] > 2.2
        ? 1
        : c.hi[1] < 0.76 && x > 0.05
          ? 4
          : 0;
  },
  box: (c, x, y) =>
    c.hi[1] - c.lo[1] > 0.6
      ? y > SEAM
        ? 1
        : 0
      : (c.lo[1] > 0.96 && c.hi[1] - c.lo[1] > 0.1) || c.lo[1] > 1.05
        ? 1
        : 0,
  vend: c => {
    const [x, y] = c.c;
    return c.lo[1] > 3.3 && x < 0.9 && x > -1 && c.hi[1] > 3.66
      ? c.lo[1] > 3.8 && c.hi[1] > 4.5
        ? x > -0.1
          ? 2
          : 3
        : 1
      : x < -0.3 && x > -0.5 && y > 1.2 && y < 1.4 && c.lo[2] > 0.3 && c.hi[1] < 1.56
        ? 4
        : x > 1.1 && x < 1.35 && c.lo[1] > 2.5 && c.hi[1] < 3.15 && c.lo[2] > 0.75
          ? 5
          : 0;
  }
};
// joints for a model, and a way to place them
export function rigOf(id, g) {
  if (!PART[id]) return null;
  const of = pieces(g),
    p = g.attributes.position.array,
    n = of.length,
    bi = new Uint8Array(n * 4),
    bw = new Uint8Array(n * 4),
    f = PART[id];
  for (let i = 0; i < n; i++) {
    const r = f(of[i], p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    if (typeof r === 'number') {
      bi[i * 4] = r;
      bw[i * 4] = 255;
    } else {
      const w = Math.round(r[2] * 255);
      bi[i * 4] = r[0];
      bi[i * 4 + 1] = r[1];
      bw[i * 4] = 255 - w;
      bw[i * 4 + 1] = w;
    }
  }
  g.setAttribute('bi', new THREE.BufferAttribute(bi, 4));
  g.setAttribute('bw', new THREE.BufferAttribute(bw, 4, true));
  let shut = 0;
  // the strip of faces that joins lid and box goes last, so it can be left out once the lid lifts
  if (id === 'box') {
    const I = g.index.array,
      a = [],
      b = [];
    for (let i = 0; i < I.length; i += 3) {
      const s = bi[I[i] * 4] + bi[I[i + 1] * 4] + bi[I[i + 2] * 4];
      (s % 3 ? b : a).push(I[i], I[i + 1], I[i + 2]);
    }
    I.set([...a, ...b]);
    shut = a.length;
    g.index.needsUpdate = true;
  }
  const bones = Array.from({ length: 18 }, () => new THREE.Matrix4()),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    t = V(),
    s = V(1, 1, 1),
    back = new THREE.Matrix4();
  const set = (i, [px, py, pz], rx = 0, ry = 0, rz = 0, dx = 0, dy = 0, dz = 0, sx = 1, sy = 1, sz = 1, on = 0) => {
    bones[i]
      .compose(t.set(px + dx, py + dy, pz + dz), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s.set(sx, sy, sz))
      .multiply(back.makeTranslation(-px, -py, -pz));
    if (on) bones[i].premultiply(bones[on]);
  };
  return { bones, set, shut };
}
// light that belongs to the thing itself. q: place on the model. rv: near, working, beat, blink
export const GLOW = (id, s) =>
  `{vec3 q=vO/${s.toFixed(4)};` +
  ({
    tiki: 'float e=smoothstep(.04,.16,b.g-b.r*.62)*smoothstep(.8,.9,q.y);c+=b*e*rv.x*vec3(2.2,3.4,1.1);float mo=smoothstep(.56,.5,q.y)*smoothstep(.3,.36,q.y)*smoothstep(.34,.3,abs(q.x))*smoothstep(.4,.44,q.z);c+=vec3(1.,.28,.05)*mo*rv.y*.35;',
    radio:
      'float gx=(q.x+.42)/3.06,gy=(q.y-.36)/2.05;if(gx>0.&&gx<1.&&gy>0.&&gy<1.&&q.z>1.15){float i=floor(gx*14.),h=.16+rv.z*(.34+.5*abs(sin(i*2.7+floor(time*7.)*1.9)))*(1.-abs(i-6.5)/10.),sl=fract(q.y*9.6);float on=step(gy,h)*smoothstep(.12,.3,fract(gx*14.))*smoothstep(.98,.84,fract(gx*14.))*smoothstep(.15,.4,sl)*smoothstep(.95,.7,sl);c+=mix(vec3(.25,1.,.35),vec3(1.5,.35,.1),smoothstep(.35,.8,gy))*on*rv.x*.9;}float kn=smoothstep(.08,.3,b.g-b.b)*smoothstep(.5,.8,b.g/(b.r+.01))*step(1.3,q.y)*step(q.y,2.45)*step(q.x,-.5)*step(1.2,q.z);c+=b*kn*rv.x*(.5+1.2*rv.z);',
    rotten: 'c+=b*smoothstep(.1,.4,b.g-max(b.r,b.b))*(rv.x*.5+rv.z*.8);',
    ada: 'c+=b*smoothstep(.25,.5,b.r-b.b)*step(5.2,q.y)*rv.x*.35;',
    box: 'c+=vec3(.25,.75,1.)*rv.y*(smoothstep(.86,.95,q.y)*smoothstep(.975,.955,q.y)*.9+step(.958,q.y)*smoothstep(1.02,.96,q.y)*.25);',
    vend: 'float ky=step(.66,q.z)*(step(abs(q.x-.8),.13)*(step(abs(q.y-1.89),.13)+step(abs(q.y-2.48),.2)));float cell=step(.55,fract(sin(dot(floor(q.xy*26.),vec2(12.98,78.2))+floor(time*3.))*437.5));c+=vec3(.3,1.,.55)*ky*cell*(.25+rv.x*.7);float lo=smoothstep(.46,.1,length(q.xy-vec2(.27,1.62)))*step(.6,q.z)*smoothstep(.02,.12,b.b-b.g);c+=b*lo*(rv.x*1.2*(.6+.4*sin(time*3.))+rv.y*2.5);float tr=step(abs(q.x+.42),.3)*step(abs(q.y-1.31),.2)*step(.3,q.z);c+=b*tr*vec3(1.6,1.1,.5)*rv.y;'
  }[id] || '') +
  '}';
export const PAINT = (id, s) =>
  id === 'ada'
    ? `{vec3 q=vO/${s.toFixed(4)};vec2 ep=vec2(abs(q.x)-.84,q.y-3.74);if(rv.w>.01&&q.z>.9){float L=.56-1.12*rv.w,in_=smoothstep(1.,.96,length(ep/vec2(.44,.56)));b=mix(b,mix(vec3(.02,.015,.05),vec3(.145,.125,.46),smoothstep(.0,.05,ep.y-L)),in_*smoothstep(-.01,.01,ep.y-L));}}`
    : '';
// ---- extra pieces that travel with a model
// the machine's little screen: drawn by hand, a dozen times a second while you are near
export function makeScreen() {
  const W = 176,
    H = 144,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'),
    t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshBasicMaterial({ map: t }));
  m.position.set(-0.07, 2.765, 0.6);
  m.userData.always = true;
  let last = -1;
  const COL = ['#ff5ea8', '#7ad06a', '#a878ff', '#ffc24a'];
  const sweet = (px, py, r, a, k) => {
    x.save();
    x.translate(px, py);
    x.rotate(a);
    x.fillStyle = COL[k % 4];
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(s * r * 0.8, 0);
      x.lineTo(s * r * 2, -r * 0.8);
      x.lineTo(s * r * 2, r * 0.8);
      x.fill();
    }
    x.fillStyle = 'rgba(255,255,255,.75)';
    x.beginPath();
    x.arc(-r * 0.3, -r * 0.35, r * 0.25, 0, 7);
    x.fill();
    x.restore();
  };
  const text = (s, y, size, col) => {
    x.font = `900 ${size}px "Arial Rounded MT Bold","Arial Black",Arial,sans-serif`;
    x.textAlign = 'center';
    x.fillStyle = '#1a0526';
    x.fillText(s, W / 2 + 2, y + 2, W - 12);
    x.fillStyle = col;
    x.fillText(s, W / 2, y, W - 12);
  };
  return {
    m,
    draw(T, mode, look, far) {
      m.material.color.setScalar((1.15 + 0.1 * Math.sin(T * 31) * Math.sin(T * 3.1)) * far);
      const f = Math.floor(T * 12);
      if (f === last) return;
      last = f;
      const t0 = f / 12;
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, mode === 'work' ? '#5b1040' : '#3a1266');
      g.addColorStop(1, mode === 'work' ? '#ff7a3c' : '#d8327e');
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      if (mode === 'work') {
        for (let i = 0; i < 11; i++) {
          const a = t0 * 7 + i * 0.571,
            r = 16 + (i % 3) * 13;
          sweet(W / 2 + Math.cos(a) * r * 1.5, 82 + Math.sin(a) * r, 7, a * 2, i);
        }
        text('SHAKE IT!', 30, 25, '#fff4c8');
      } else if (mode === 'thanks') {
        text('ENJOY!', 62, 34, '#fff4c8');
        for (let i = 0; i < 9; i++)
          sweet(((i * 47 + t0 * 30) % (W + 40)) - 20, 104 + Math.sin(t0 * 5 + i) * 14, 8, t0 * 4 + i, i);
      } else if (mode === 'near') {
        const bl = t0 % 3.1 < 0.14 ? 0.1 : 1;
        x.fillStyle = '#0c0610';
        x.beginPath();
        x.ellipse(W / 2, 78, 54, 44, 0, 0, 7);
        x.fill();
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(W / 2 + s * 50, 64);
          x.lineTo(W / 2 + s * 46, 14);
          x.lineTo(W / 2 + s * 16, 40);
          x.fill();
          x.fillStyle = '#ffc61e';
          x.beginPath();
          x.ellipse(W / 2 + s * 23, 74, 16, 18 * bl, 0, 0, 7);
          x.fill();
          x.fillStyle = '#0c0610';
          x.beginPath();
          x.ellipse(W / 2 + s * 23 + look * 7, 74, 6, 14 * bl, 0, 0, 7);
          x.fill();
        }
        x.fillStyle = '#ff8fb8';
        x.beginPath();
        x.ellipse(W / 2, 97, 5, 3.5, 0, 0, 7);
        x.fill();
        text('HUNGRY?', 138, 20, '#fff4c8');
      } else {
        for (let i = 0; i < 9; i++)
          sweet((i * 53) % W, ((i * 41 + t0 * 34) % (H + 30)) - 15, 7 + (i % 3), t0 * 2 + i, i);
        x.fillStyle = 'rgba(30,6,44,.62)';
        x.fillRect(0, 48, W, 50);
        text(t0 % 6 < 3.6 ? 'BURUKATZ' : 'FRESH SWEETS', 82, t0 % 6 < 3.6 ? 31 : 22, '#fff4c8');
      }
      x.fillStyle = 'rgba(0,0,0,.22)';
      for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1);
      x.fillStyle = 'rgba(255,255,255,.10)';
      x.fillRect(0, (t0 * 40) % H, W, 7);
      t.needsUpdate = true;
    }
  };
}
// what is under the cooler's lid: ice, and a cold light below it
export function makeIce(lit) {
  const g = new THREE.Group(),
    b = new Build(7420);
  let s = 7;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  b.mt = 1;
  for (let i = 0; i < 46; i++) {
    const x = (R() - 0.5) * 1.72,
      z = (R() - 0.5) * 0.9,
      h = 0.07 + R() * 0.05;
    b.blob(
      h,
      ['#cfeefb', '#a9def5', '#e9fbff'][i % 3],
      x,
      0.83 + R() * 0.07 + 0.05 * (1 - Math.abs(x)),
      z,
      [1, 0.8 + R() * 0.3, 0.9],
      { rough: 0.05, vary: 0.04 }
    );
  }
  for (const [x, z, c] of [
    [-0.5, 0.1, '#3f9f5a'],
    [0.12, -0.12, '#c8452f'],
    [0.55, 0.16, '#e0922a']
  ]) {
    b.cyl(0.065, 0.065, 0.3, c, x, 0.9, z, [0.5, 0, 0.35], { seg: 14 });
    b.cyl(0.024, 0.05, 0.1, c, x - 0.065, 1.07, z + 0.1, [0.5, 0, 0.35], { seg: 12 });
  }
  const m = new THREE.Mesh(b.finish(0.03).geo, lit),
    p = new THREE.Mesh(
      new THREE.PlaneGeometry(1.84, 1.04).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.5, 0.8) })
    );
  p.position.y = 0.85;
  m.userData.always = p.userData.always = true;
  g.add(m, p);
  return { g, p };
}
// ---- how each one moves. o: the relic, k: how near you are (0 to 1, eased), c: {dt, T, me, snd, go}
const ease = (o, n, to, k, dt) => (o[n] = (o[n] ?? 0) + (to - (o[n] ?? 0)) * damp(k, dt)),
  kick = (o, n, to, f, d, dt) => {
    const v = (o[n + 'v'] = ((o[n + 'v'] || 0) + (to - (o[n] || 0)) * f * dt) * Math.exp(-d * dt));
    return (o[n] = (o[n] || 0) + v * dt);
  };
const toward = (o, me) => wrap(Math.atan2(me.p.x - o.x, me.p.z - o.z) - o.a);
const blink = (o, T, dt) => {
  o.bl = (o.bl ?? 2) - dt;
  if (o.bl < -0.24) o.bl = 1.6 + Math.random() * 4.4;
  return o.bl < 0 ? Math.sin((-o.bl / 0.24) * Math.PI) : 0;
};
export const MOVE = {
  // the totem's top turns like a slow lock; close up it looks at you, chews and chants
  tiki(o, k, { dt, T, me, snd, go }) {
    const { set } = o.rig,
      a = cl(toward(o, me), -0.5, 0.5) * k,
      idle = 1 - k;
    ease(o, 'tw', a * 0.55 + Math.sin(T * 0.31) * 0.2 * idle, 1.6, dt);
    ease(o, 'tw2', a * 0.95 - Math.sin(T * 0.31 + 0.7) * 0.34 * idle, 1.25, dt);
    o.ch = (o.ch ?? 0) + dt;
    const P = 3.2,
      u = o.ch % P,
      say =
        k > 0.35
          ? Math.max(sm(0, 0.22, u) * sm(0.75, 0.5, u), sm(0.8, 0.95, u) * sm(1.9, 1.3, u) * 0.75)
          : Math.max(0, Math.sin(T * 0.6) - 0.8) * 1.2;
    if (k > 0.35 && go && u < dt * 1.01) snd.chant(k * 0.8);
    ease(o, 'jaw', say, 14, dt);
    set(2, [0, 1.45, 0], 0, o.tw, 0, 0, o.jaw * 0.012, 0);
    set(3, [0, 1.72, 0], 0, o.tw2, 0, 0, o.jaw * 0.03 + 0.008 * Math.sin(T * 1.4), 0);
    set(1, [0, 0.45, 0.2], o.jaw * 0.05, 0, 0, 0, -o.jaw * 0.105, o.jaw * 0.02);
    const b = 1 - blink(o, T, dt) * 0.88,
      w = 1 + o.jaw * 0.14;
    set(4, [0.26, 0.96, 0.4], 0, 0, 0, 0, 0, 0, 1, b * w, 1);
    set(5, [-0.26, 0.96, 0.4], 0, 0, 0, 0, 0, 0, 1, b * w, 1);
    o.rv.set(k * (0.75 + 0.25 * Math.sin(T * 2.3)) * b + 0.08, o.jaw, 0, 0);
    o.lean.x = -o.jaw * 0.012;
  },
  // the radio dances to its own song: dials turn, the slider hunts for a station, the sides thump
  radio(o, k, { dt, T }) {
    const { set } = o.rig,
      b = (o.beat = (o.beat || 0) * Math.exp(-5.5 * dt)),
      n = 0.25 + k * 0.75;
    ease(o, 'd1', Math.sin(T * 0.43) * 2.2 + Math.sin(T * 1.7) * 0.25, 3, dt);
    ease(o, 'd2', (o.steps || 0) * 0.52, 9, dt);
    ease(o, 'sl', 0.5 + 0.42 * Math.sin(T * 0.37 + Math.sin(T * 0.21) * 2), 2.4, dt);
    set(1, [-1.32, 2.18, 1.4], 0, 0, o.d1);
    set(2, [-0.78, 2.18, 1.4], 0, 0, -o.d2);
    set(3, [-1.06, 1.52, 1.3], 0, 0, 0, 0, -0.82 * o.sl + 0.12, 0);
    const s = 1 + b * 0.085 * n;
    set(4, [2.96, 2.42, 0], 0, 0, 0, 0, 0, 0, 1 + b * 0.3 * n, s, s);
    set(5, [-2.96, 2.42, 0], 0, 0, 0, 0, 0, 0, 1 + b * 0.3 * n, s, s);
    for (let i = 0; i < 3; i++) {
      const q = ease(o, 'b' + i, (o.steps || 0) % 3 === i ? 1 : 0, 12, dt);
      set(6 + i, [0, 3.5, 0], 0, 0, 0, 0, -q * 0.13, 0);
    }
    kick(o, 'hop', 0, 190, 7, dt);
    kick(o, 'sway', ((o.steps || 0) % 2 ? 0.034 : -0.034) * n, 70, 5, dt);
    o.lean.y = Math.max(-0.04, o.hop);
    o.lean.z = o.sway;
    o.sq = 1 + o.hop * 0.05 - b * 0.012 * n;
    o.rv.set(0.18 + k * 0.82, 0, b, 0);
  },
  // the sneaker breathes, sniffs, and opens wide when you come near its teeth
  rotten(o, k, { dt, T, me, snd, go }) {
    const { set } = o.rig,
      toe = (o.toe ||= V());
    toe.set(0.42, 0.18, 0);
    o.m.localToWorld(toe);
    const d = toe.distanceTo(me.p);
    o.bite = Math.max(0, (o.bite || 0) - dt);
    if (go && d < 4.6 && !o.bite) {
      o.bite = 2.6;
      o.snapd = 0;
    }
    const q = 2.6 - o.bite;
    let open = 0.09 + 0.05 * Math.sin(T * 1.6) + k * 0.09 + Math.max(0, Math.sin(T * 0.47) - 0.7) * 0.5;
    if (o.bite > 0) {
      open = q < 0.55 ? 0.09 + 0.5 * sm(0, 0.5, q) : q < 0.8 ? 0 : 0.12;
      if (q > 0.6 && !o.snapd) {
        o.snapd = 1;
        snd.snap(0.9);
        if (d < 5) {
          const a = me.p.clone().sub(toe).normalize();
          me.v.addScaledVector(a, 9);
          me.v.y += 3;
        }
      }
    }
    ease(o, 'jaw', open, o.bite > 0 && q > 0.55 && q < 0.8 ? 30 : 7, dt);
    set(1, [0.13, 0.135, 0], 0, 0, o.jaw);
    const br = Math.sin(T * 1.6);
    o.sq = 1 + br * 0.016;
    o.lean.z = o.jaw * -0.05;
    ease(o, 'turn', cl(toward(o, me), -0.3, 0.3) * k * 0.25, 1.4, dt);
    o.lean.w = o.turn;
    o.rv.set(k, 0, Math.max(0, Math.sin(T * 0.9)) * 0.5 + o.jaw, 0);
  },
  // Ada keeps watch: she turns her head to you, tilts it, blinks, taps her foot
  ada(o, k, { dt, T, me }) {
    const { set } = o.rig,
      a = toward(o, me),
      d = Math.hypot(me.p.x - o.x, me.p.z - o.z),
      see = d < 34 ? 1 : 0,
      back = Math.abs(a) > 1.9;
    const ty = see && !back ? cl(a, -0.85, 0.85) : Math.sin(T * 0.27) * 0.5,
      tx = see && !back ? cl(Math.atan2(o.y + 8 - me.p.y, d) * 0.55, -0.2, 0.3) : Math.sin(T * 0.19) * 0.06;
    kick(o, 'hy', ty, 16, 6.4, dt);
    kick(o, 'hx', tx, 16, 7, dt);
    ease(o, 'tilt', see ? Math.sin(T * 0.5) * 0.05 + (k > 0.5 ? 0.09 : 0) : 0, 1.5, dt);
    kick(o, 'pg', -(o.hyv || 0) * 0.22, 26, 2.2, dt);
    set(1, [0, 2.42, 0.1], o.hx, o.hy, o.tilt, 0, 0.015 * Math.sin(T * 1.5), 0);
    set(
      2,
      [1.5, 3.25, 0.1],
      Math.sin(T * 1.3) * 0.05 - o.hx * 0.6,
      0,
      o.pg + Math.sin(T * 1.1) * 0.04 - o.tilt * 0.7,
      0,
      0,
      0,
      1,
      1,
      1,
      1
    );
    set(
      3,
      [-1.5, 3.25, 0.1],
      Math.sin(T * 1.3 + 1) * 0.05 - o.hx * 0.6,
      0,
      o.pg - Math.sin(T * 1.1) * 0.04 - o.tilt * 0.7,
      0,
      0,
      0,
      1,
      1,
      1,
      1
    );
    const tap = k > 0.3 ? Math.max(0, Math.sin(T * 7)) * sm(0, 0.3, Math.sin(T * 0.6)) : 0;
    set(4, [0.4, 0, -0.1], -ease(o, 'tap', tap, 18, dt) * 0.3);
    o.sq = 1 + Math.sin(T * 1.5) * 0.006;
    o.lean.z = Math.sin(T * 0.6) * 0.006;
    o.rv.set(k, 0, 0, blink(o, T, dt));
  },
  // something in the cooler wants out; stand close and the lid gives
  box(o, k, { dt, T, snd, go }) {
    const { set } = o.rig;
    o.rt = (o.rt ?? 4) - dt;
    if (o.rt < 0) o.rt = 4 + Math.random() * 5;
    const rat = o.rt < 0.9 && k < 0.6 ? Math.sin(((0.9 - o.rt) / 0.9) * Math.PI) : 0,
      want = k > 0.6 ? 0.62 : 0;
    if (rat > 0.1 && go && k > 0.08 && Math.floor(T * 9) !== Math.floor((T - dt) * 9))
      snd.step('wood', 0.6 * (0.3 + k));
    if (want && !o.op) {
      o.op = 1;
      if (go) {
        snd.puff(0.8);
        snd.chord([7, 9, 10, 12], 0.04, 0.07);
      }
    }
    if (k < 0.3) o.op = 0;
    kick(o, 'lid', want, 30, want ? 5.2 : 8, dt);
    if (o.lid < 0) {
      o.lid = 0;
      o.lidv = Math.abs(o.lidv || 0) * 0.3;
    }
    const a = o.lid + rat * (0.025 + 0.025 * Math.sin(T * 52));
    set(1, [0, 0.965, -0.56], -a);
    o.m.geometry.setDrawRange(0, a > 0.003 ? o.rig.shut : Infinity);
    const op = cl(a / 0.5);
    o.ice.g.visible = a > 0.003;
    o.ice.p.material.color.setRGB(0.1 + 0.1 * op, 0.5 * op + 0.1, 0.9 * op + 0.15);
    o.lean.z = rat * Math.sin(T * 47) * 0.012;
    o.lean.y = rat * Math.abs(Math.sin(T * 29)) * 0.05;
    o.rv.set(k, op, 0, 0);
    o.open = op;
  }
};
