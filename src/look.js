// How things are drawn: leaf shapes and surface grain painted in code when the page opens, soft baked shadows, and the light.
import * as THREE from 'three';
import { Q, drawn, helpings } from './pace.js';
export const small = matchMedia('(pointer: coarse)').matches;
// what a thing is made of (stored per corner in lc.w); from CARD up it is a leaf painting: lc.xy = place in the picture
export const MT = {
    PLAIN: 1,
    WOOD: 2,
    STONE: 3,
    METAL: 4,
    CLOTH: 5,
    LEAF: 6,
    PAINT: 7,
    BARK: 8,
    MOSS: 9,
    // what is smooth and bare: glass and wet eyes, horn and bills, wet skin, feathers, scales. The first two are drawn like PLAIN for now
    GLASS: 1.02,
    HORN: 1.04,
    WET: 1.15,
    FEATHER: 1.2,
    SCALE: 1.35
  },
  CARD = 10;
export const TILE = {
  sprig: 0,
  leaf: 1,
  fir: 2,
  fern: 3,
  strand: 4,
  ivy: 5,
  grass: 6,
  petal: 7,
  fuzz: 8,
  feather: 9,
  trail: 10,
  twig: 11,
  blade: 12
};

// a box with its edges knocked off, so they catch the light
export const chamfer = (w, h, d) => {
  const c = Math.min(0.03, Math.min(w, h, d) * 0.16);
  if (Math.min(w, h, d) < 0.055) return new THREE.BoxGeometry(w, h, d);
  const X = w / 2,
    Y = h / 2,
    Z = d / 2,
    a = [],
    v = (s, k) =>
      k === 0
        ? [s[0] * X, s[1] * (Y - c), s[2] * (Z - c)]
        : k === 1
          ? [s[0] * (X - c), s[1] * Y, s[2] * (Z - c)]
          : [s[0] * (X - c), s[1] * (Y - c), s[2] * Z];
  const tri = (p, q, r) => {
      const n = [
          (q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]),
          (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]),
          (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        ],
        m = (p[0] + q[0] + r[0]) * n[0] + (p[1] + q[1] + r[1]) * n[1] + (p[2] + q[2] + r[2]) * n[2];
      a.push(...p, ...(m < 0 ? r : q), ...(m < 0 ? q : r));
    },
    quad = (p, q, r, t) => {
      tri(p, q, r);
      tri(p, r, t);
    };
  for (let k = 0; k < 3; k++) {
    const i = (k + 1) % 3,
      j = (k + 2) % 3;
    for (const e of [-1, 1]) {
      const S = (p, q) => {
        const s = [0, 0, 0];
        s[k] = e;
        s[i] = p;
        s[j] = q;
        return s;
      };
      quad(v(S(-1, -1), k), v(S(1, -1), k), v(S(1, 1), k), v(S(-1, 1), k));
      for (const f of [-1, 1]) {
        const E = q => {
          const s = [0, 0, 0];
          s[k] = e;
          s[i] = f;
          s[j] = q;
          return s;
        };
        quad(v(E(-1), k), v(E(1), k), v(E(1), i), v(E(-1), i));
      }
    }
  }
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const s = [x, y, z];
        tri(v(s, 0), v(s, 1), v(s, 2));
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3));
  return g;
};
// remember a piece's own shape before it is turned, so its grain runs along it
export const own = g => {
  g.setAttribute('own', g.attributes.position.clone());
  return g;
};

// round things get enough sides to look round; the bigger they are, the more they need
export const sides = r => (r > 0.8 ? 28 : r > 0.4 ? 22 : r > 0.16 ? 16 : r > 0.07 ? 11 : r > 0.03 ? 8 : 6);
// on while a phone's own version of an area's things is being made: round parts get by with fewer corners
export const light = { on: false };
const round = R => (R > 1 ? 24 : R > 0.5 ? 18 : R > 0.15 ? 13 : 8);
export class Ring extends THREE.TorusGeometry {
  constructor(R, r, a = 8, n = 24, arc = Math.PI * 2) {
    super(
      R,
      r,
      light.on ? (r > 0.05 ? 6 : r > 0.02 ? 4 : 3) : Math.max(a, r > 0.05 ? 10 : 6),
      light.on
        ? Math.max(3, Math.ceil((round(R) * arc) / 6.28))
        : Math.max(n, Math.ceil(((R > 0.5 ? 40 : R > 0.15 ? 26 : 16) * arc) / 6.28)),
      arc
    );
  }
}
export class Tip extends THREE.ConeGeometry {
  constructor(r, h, n = 8, ...o) {
    super(r, h, Math.max(n, sides(r)), ...o);
  }
}
export class Tin extends THREE.CylinderGeometry {
  constructor(a, b, h, n = 8, ...o) {
    super(a, b, h, Math.max(n, sides(Math.max(a, b))), ...o);
  }
}
export class Turned extends THREE.LatheGeometry {
  constructor(pts, n = 12) {
    super(pts, light.on ? Math.min(n, round(Math.max(...pts.map(p => p.x)))) : Math.max(n, 26));
  }
}
// one seamless, tapering, bending branch through a list of points
export function tube(pts, r0, r1, seg, per = 3) {
  const P = pts.map(p => new THREE.Vector3(...p)),
    C = P.length > 2 ? new THREE.CatmullRomCurve3(P, false, 'centripetal') : null,
    n = C ? (P.length - 1) * per : 1,
    A = [],
    T = [],
    out = [],
    me = [];
  for (let i = 0; i <= n; i++) A.push(C ? C.getPoint(i / n) : P[i].clone());
  for (let i = 0; i <= n; i++)
    T.push(
      A[Math.min(n, i + 1)]
        .clone()
        .sub(A[Math.max(0, i - 1)])
        .normalize()
    );
  let u = new THREE.Vector3(1, 0, 0);
  if (Math.abs(T[0].x) > 0.8) u.set(0, 0, 1);
  const R = [];
  let run = 0;
  for (let i = 0; i <= n; i++) {
    u.addScaledVector(T[i], -u.dot(T[i])).normalize();
    const w = T[i].clone().cross(u),
      r = r0 + ((r1 - r0) * i) / n,
      row = [];
    if (i) run += A[i].distanceTo(A[i - 1]);
    for (let k = 0; k <= seg; k++) {
      const a = ((k % seg) / seg) * Math.PI * 2,
        c = Math.cos(a) * r,
        s = Math.sin(a) * r;
      row.push([
        [A[i].x + u.x * c + w.x * s, A[i].y + u.y * c + w.y * s, A[i].z + u.z * c + w.z * s],
        [c, run, s]
      ]);
    }
    R.push(row);
  }
  const tri = (...q) => {
    for (const [p, o] of q) {
      out.push(...p);
      me.push(...o);
    }
  };
  for (let i = 0; i < n; i++)
    for (let k = 0; k < seg; k++) {
      const a = R[i][k],
        b = R[i][k + 1],
        c = R[i + 1][k + 1],
        d = R[i + 1][k];
      tri(a, c, b);
      tri(a, d, c);
    }
  for (const [i, f] of [
    [0, 0],
    [n, 1]
  ]) {
    const m = [A[i].toArray(), [0, i ? run : 0, 0]];
    for (let k = 0; k < seg; k++) f ? tri(m, R[i][k + 1], R[i][k]) : tri(m, R[i][k], R[i][k + 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3));
  g.setAttribute('own', new THREE.BufferAttribute(new Float32Array(me), 3));
  return g;
}

const mul = seed => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const g = (v, a = 1) => {
  const q = Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgba(${q},${q},${q},${a})`;
};

// one leaf: base at 0,0, tip at 0,len. One half catches more light, the veins are pale
function leaf(x, len, w, k = 0.62, o = {}) {
  const b = o.belly ?? 0.38,
    half = s => {
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(s * w * 1.05, len * b * 0.45, s * w * 1.15, len * (b + 0.3), 0, len);
      x.lineTo(0, 0);
      x.closePath();
    };
  for (const s of [-1, 1]) {
    const q = x.createLinearGradient(0, 0, 0, len);
    q.addColorStop(0, g(k * (s < 0 ? 0.62 : 0.8)));
    q.addColorStop(0.55, g(k * (s < 0 ? 0.86 : 1.08)));
    q.addColorStop(1, g(k * (s < 0 ? 0.8 : 1.0)));
    half(s);
    x.fillStyle = q;
    x.fill();
    x.lineWidth = len * 0.008;
    x.strokeStyle = g(k * (s < 0 ? 0.86 : 1.08));
    x.stroke();
  }
  x.strokeStyle = g(k * 1.34, 0.8);
  x.lineCap = 'round';
  x.lineWidth = Math.max(len * 0.016, 0.0015);
  x.beginPath();
  x.moveTo(0, -len * 0.04);
  x.lineTo(0, len * 0.95);
  x.stroke();
  if (o.veins !== 0) {
    x.lineWidth *= 0.5;
    x.strokeStyle = g(k * 1.22, 0.55);
    for (let i = 1; i < (o.veins ?? 6); i++) {
      const y = ((len * i) / (o.veins ?? 6)) * 0.82,
        e = w * 0.72 * Math.sin(Math.min(1, (y / len) * 1.08 + 0.06) * Math.PI) ** 0.7;
      for (const s of [-1, 1]) {
        x.beginPath();
        x.moveTo(0, y);
        x.quadraticCurveTo(s * e * 0.5, y + len * 0.05, s * e, y + len * 0.13);
        x.stroke();
      }
    }
  }
}
const put = (x, px, py, a, fn) => {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  fn();
  x.restore();
};
const line = (x, pts, w, k) => {
  x.strokeStyle = g(k);
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.stroke();
};
const DRAW = {
  sprig(x, R) {
    const at = t => [0.5 + Math.sin(t * 2.2) * 0.05, 0.03 + t * 0.72];
    line(
      x,
      Array.from({ length: 9 }, (_, i) => at(i / 8)),
      0.012,
      0.3
    );
    for (let L = 0; L < 2; L++)
      for (let i = 0; i < 9; i++) {
        const t = 0.06 + (i / 9) * 0.92,
          s = (i + L) % 2 ? 1 : -1,
          l = (0.36 - t * 0.1) * (0.85 + R() * 0.3);
        put(x, ...at(t), -s * (1.0 - t * 0.5 + R() * 0.25), () =>
          leaf(x, l, l * 0.3, (L ? 0.68 : 0.48) + R() * 0.12, { veins: 5 })
        );
      }
    put(x, ...at(1), 0.1, () => leaf(x, 0.25, 0.075, 0.74, { veins: 5 }));
  },
  leaf(x) {
    put(x, 0.5, 0.02, 0, () => leaf(x, 0.95, 0.4, 0.64, { veins: 9 }));
  },
  fir(x, R) {
    const twig = (l, w) => {
      for (let L = 0; L < 2; L++)
        for (let i = 0; i < l * 190; i++) {
          const t = i / (l * 190),
            s = i % 2 ? 1 : -1,
            n = w * (1 - t * 0.55) * (0.7 + R() * 0.5),
            a = 0.75 + R() * 0.5 - t * 0.3;
          x.strokeStyle = g((L ? 0.62 : 0.36) + R() * 0.22);
          x.lineWidth = 0.0075;
          x.lineCap = 'round';
          x.beginPath();
          x.moveTo(0, t * l);
          x.lineTo(s * Math.sin(a) * n, t * l + Math.cos(a) * n);
          x.stroke();
        }
      line(
        x,
        [
          [0, 0],
          [0, l * 0.97]
        ],
        0.009,
        0.28
      );
    };
    line(
      x,
      [
        [0.5, 0],
        [0.5, 0.9]
      ],
      0.018,
      0.26
    );
    for (let i = 0; i < 13; i++) {
      const t = 0.05 + (i / 13) * 0.82,
        s = i % 2 ? 1 : -1,
        l = 0.43 * Math.sin((1 - t) * 1.5 + 0.12) * (0.85 + R() * 0.25);
      put(x, 0.5, t, -s * (0.95 + R() * 0.2), () => twig(l, 0.075));
    }
    put(x, 0.5, 0.62, 0, () => twig(0.35, 0.075));
  },
  fern(x) {
    const sp = t => [0.5 + Math.sin(t * 1.6) * 0.012, 0.02 + t * 0.95];
    for (let i = 0; i < 17; i++) {
      const t = 0.09 + (i / 17) * 0.88,
        l = 0.47 * Math.sin(Math.min(1, t * 1.3 + 0.16) * Math.PI * 0.5) * (1 - t) ** 0.6 + 0.025;
      for (const s of [-1, 1])
        put(x, ...sp(t), -s * (1.2 - t * 0.5), () =>
          leaf(x, l, Math.min(0.052, l * 0.17), 0.5 + t * 0.2 + (s > 0 ? 0.08 : 0), { veins: 0, belly: 0.22 })
        );
    }
    line(x, [sp(0), sp(0.3), sp(0.6), sp(1)], 0.013, 0.42);
  },
  strand(x, R) {
    for (let i = 0; i < 44; i++) {
      let px = 0.08 + R() * 0.84,
        y = 0.99 - R() * R() * 0.3;
      const e = Math.abs(px - 0.5) * 1.4,
        end = 0.03 + Math.pow(R(), 0.8) * 0.62 + e * 0.3,
        w = 0.005 + R() * 0.007,
        k = 0.36 + R() * 0.42,
        p = [[px, y]];
      while (y > end) {
        y -= 0.035;
        px += (R() - 0.5) * 0.024 + (0.5 - px) * 0.012;
        p.push([px, y]);
        if (R() < 0.4)
          line(
            x,
            [
              [px, y],
              [px + (R() - 0.5) * 0.07, y - 0.05 - R() * 0.04]
            ],
            w * 0.7,
            k * 0.9
          );
      }
      line(x, p, w, k);
    }
  },
  ivy(x, R) {
    const at = t => [0.5 + Math.sin(t * 5) * 0.06, 0.02 + t * 0.95];
    line(
      x,
      Array.from({ length: 14 }, (_, i) => at(i / 13)),
      0.012,
      0.3
    );
    for (let i = 0; i < 17; i++) {
      const t = 0.03 + (i / 17) * 0.92,
        s = i % 2 ? 1 : -1,
        l = 0.27 * (1 - t * 0.45) * (0.8 + R() * 0.4);
      put(x, ...at(t), -s * (0.8 + R() * 0.7), () => {
        const k = 0.46 + R() * 0.26;
        for (const a of [-1, 1]) put(x, 0, l * 0.2, a * 0.85, () => leaf(x, l * 0.55, l * 0.2, k * 0.9, { veins: 3 }));
        leaf(x, l, l * 0.33, k, { veins: 4, belly: 0.2 });
      });
    }
  },
  grass(x, R) {
    for (let L = 0; L < 3; L++)
      for (let i = 0; i < 17; i++) {
        const b = 0.5 + (R() - 0.5) * 0.44,
          h = 0.5 + R() * 0.46 - Math.abs(b - 0.5) * 0.5,
          e = b + (b - 0.5) * 0.7 + (R() - 0.5) * 0.3,
          w = 0.011 + R() * 0.01,
          k = 0.34 + L * 0.13 + R() * 0.16,
          q = x.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, g(k * 0.4));
        q.addColorStop(0.6, g(k));
        q.addColorStop(1, g(k * 1.25));
        x.fillStyle = q;
        x.beginPath();
        x.moveTo(b - w, 0);
        x.quadraticCurveTo(b - w, h * 0.6, e, h);
        x.quadraticCurveTo(b + w * 1.4, h * 0.55, b + w, 0);
        x.fill();
      }
  },
  petal(x, R) {
    const q = x.createLinearGradient(0, 0, 0, 1);
    q.addColorStop(0, g(0.42));
    q.addColorStop(0.22, g(0.62));
    q.addColorStop(0.7, g(0.74));
    q.addColorStop(1, g(0.8));
    x.fillStyle = q;
    x.beginPath();
    x.moveTo(0.45, 0);
    x.bezierCurveTo(0.2, 0.2, -0.06, 0.6, 0.1, 0.84);
    x.bezierCurveTo(0.2, 0.99, 0.38, 0.99, 0.5, 0.92);
    x.bezierCurveTo(0.62, 0.99, 0.82, 0.99, 0.9, 0.84);
    x.bezierCurveTo(1.06, 0.6, 0.8, 0.2, 0.55, 0);
    x.fill();
    for (let i = -7; i <= 7; i++) {
      x.strokeStyle = g(i % 2 ? 0.52 : 0.92, 0.34);
      x.lineWidth = 0.006;
      x.beginPath();
      x.moveTo(0.5 + i * 0.005, 0.02);
      x.bezierCurveTo(
        0.5 + i * 0.03,
        0.3,
        0.5 + i * 0.06,
        0.6,
        0.5 + i * 0.053 + (R() - 0.5) * 0.02,
        0.86 - Math.abs(i) * 0.012
      );
      x.stroke();
    }
  },
  fuzz(x, R) {
    for (let i = 0; i < 900; i++) {
      const a = R() * 6.283,
        r = Math.sqrt(R()) * 0.36,
        l = 0.035 + R() * 0.07,
        px = 0.5 + Math.cos(a) * r,
        py = 0.5 + Math.sin(a) * r,
        q = a + (R() - 0.5) * 1.4,
        k = 0.3 + (i / 900) * 0.4 + R() * 0.16;
      line(
        x,
        [
          [px, py],
          [px + Math.cos(q) * l, py + Math.sin(q) * l]
        ],
        0.008 + R() * 0.006,
        k
      );
    }
  },
  feather(x, R) {
    const at = t => [0.5 + Math.sin(t * 2) * 0.04, 0.02 + t * 0.9];
    line(
      x,
      Array.from({ length: 9 }, (_, i) => at(i / 8)),
      0.012,
      0.3
    );
    for (let i = 0; i < 24; i++) {
      const t = 0.05 + (i / 24) * 0.93,
        s = i % 2 ? 1 : -1,
        l = 0.44 * (1 - t * 0.62) * (0.8 + R() * 0.3);
      put(x, ...at(t), -s * (1.02 - t * 0.4 + R() * 0.16), () => {
        line(
          x,
          [
            [0, 0],
            [0, l]
          ],
          0.006,
          0.4
        );
        for (let k = 0; k < 11; k++)
          for (const e of [-1, 1])
            put(x, 0, (l * (k + 0.5)) / 11, -e * (0.75 + R() * 0.2), () =>
              leaf(x, l * 0.2 * (1.15 - k / 16), l * 0.034, 0.42 + R() * 0.32, { veins: 0 })
            );
      });
    }
  },
  trail(x, R) {
    for (let v = 0; v < 6; v++) {
      let px = 0.14 + v * 0.145,
        y = 0.99;
      const end = 0.03 + R() * 0.32,
        lean = (R() - 0.5) * 0.01;
      const p = [[px, y]];
      while (y > end) {
        y -= 0.02;
        px += lean + (R() - 0.5) * 0.008;
        p.push([px, y]);
      }
      line(x, p, 0.006, 0.32);
      p.forEach(([a, c], i) => {
        for (const s of [-1, 1]) {
          const l = 0.05 + R() * 0.032;
          put(x, a, c, -s * (1.1 + R() * 0.9), () => leaf(x, l, l * 0.4, 0.36 + R() * 0.42, { veins: 0 }));
        }
      });
    }
  },
  twig(x, R) {
    const br = (px, py, a, l, w, d) => {
      const ex = px + Math.sin(a) * l,
        ey = py + Math.cos(a) * l;
      line(
        x,
        [
          [px, py],
          [px + (ex - px) * 0.5 + (R() - 0.5) * 0.02, py + (ey - py) * 0.5],
          [ex, ey]
        ],
        w,
        0.3
      );
      if (d)
        for (let i = 0; i < 4; i++) {
          const t = 0.3 + i * 0.23;
          br(
            px + (ex - px) * t,
            py + (ey - py) * t,
            a + (i % 2 ? 1 : -1) * (0.45 + R() * 0.5),
            l * (0.42 + R() * 0.2),
            w * 0.6,
            d - 1
          );
        }
      if (d < 2)
        for (let i = 0; i < 7; i++) {
          const t = i / 6;
          put(x, px + (ex - px) * t, py + (ey - py) * t, a + (R() - 0.5) * 3, () =>
            leaf(x, 0.026 + R() * 0.02, 0.011, 0.42 + R() * 0.36, { veins: 0 })
          );
        }
    };
    for (const [a, l] of [
      [0, 0.5],
      [-0.42, 0.44],
      [0.44, 0.44]
    ])
      br(0.5, 0, a, l, 0.017, 3);
  },
  blade(x) {
    put(x, 0.5, 0, 0, () => leaf(x, 0.99, 0.36, 0.62, { belly: 0.3, veins: 14 }));
  }
};
export function leafAtlas() {
  const N = 4,
    S = small ? 256 : 512,
    c = document.createElement('canvas');
  c.width = c.height = N * S;
  const x = c.getContext('2d', { willReadFrequently: true });
  for (const k in TILE) {
    const i = TILE[k],
      cx = i % N,
      cy = Math.floor(i / N);
    x.save();
    x.beginPath();
    x.rect(cx * S + 2, cy * S + 2, S - 4, S - 4);
    x.clip();
    x.setTransform(S * 0.96, 0, 0, -S * 0.96, (cx + 0.02) * S, (cy + 0.98) * S);
    DRAW[k](x, mul(77 + i));
    x.restore();
  }
  const d = x.getImageData(0, 0, c.width, c.height).data,
    out = new Uint8Array(d.length);
  // empty pixels keep the picture's middle tone, so edges do not turn black in the distance
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    out[i] = a > 8 ? d[i] : 110;
    out[i + 1] = a > 8 ? d[i + 1] : 110;
    out[i + 2] = a > 8 ? d[i + 2] : 110;
    out[i + 3] = a;
  }
  const t = new THREE.DataTexture(out, c.width, c.height);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = small ? 2 : 4;
  t.needsUpdate = true;
  return t;
}
// seamless grain: r = wood fibre, g = stone, b = big soft blotches, a = fine grit
export function surfaceMap() {
  const N = small ? 256 : 512,
    d = new Uint8Array(N * N * 4),
    R = mul(5);
  const field = (fx, fy) => {
    const p = Float32Array.from({ length: fx * fy }, () => R());
    return (u, v) => {
      const a = u * fx,
        b = v * fy,
        i = Math.floor(a),
        j = Math.floor(b);
      let f = a - i,
        h = b - j;
      f = f * f * (3 - 2 * f);
      h = h * h * (3 - 2 * h);
      const q = (m, n) => p[(n % fy) * fx + (m % fx)];
      return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h;
    };
  };
  const w = [field(10, 2), field(32, 4), field(128, 4), field(256, 8)],
    s = [field(6, 6), field(14, 14), field(32, 32), field(64, 64), field(128, 128)],
    bl = [field(3, 3), field(7, 7), field(16, 16), field(32, 32)],
    gr = [field(128, 128), field(256, 256)],
    warp = field(4, 6);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const u = i / N,
        v = j / N,
        q = (u + (warp(u, v) - 0.5) * 0.07 + 1) % 1,
        o = (j * N + i) * 4;
      let f = w[0](q, v) * 0.3 + w[1](q, v) * 0.3 + w[2](q, v) * 0.25 + w[3](q, v) * 0.15;
      const slit = Math.max(0, w[2](q, v) - 0.8) * 3;
      f = Math.max(0, f - slit * 0.6);
      let t = s[0](u, v) * 0.28 + s[1](u, v) * 0.26 + s[2](u, v) * 0.2 + s[3](u, v) * 0.15 + s[4](u, v) * 0.11;
      t -= Math.max(0, 0.22 - s[2](u, v)) * 1.6;
      d[o] = f * 255;
      d[o + 1] = Math.max(0, t) * 255;
      d[o + 2] = (bl[0](u, v) * 0.4 + bl[1](u, v) * 0.3 + bl[2](u, v) * 0.2 + bl[3](u, v) * 0.1) * 255;
      d[o + 3] = (gr[0](u, v) * 0.5 + gr[1](u, v) * 0.5) * 255;
    }
  const t = new THREE.DataTexture(d, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = small ? 2 : 8;
  t.needsUpdate = true;
  return t;
}

// the slope of the grain, so bumps are read from a picture and stay still when you fly close
function reliefMap(t) {
  const { data: d, width: N } = t.image,
    out = new Uint8Array(d.length),
    W = N - 1,
    k = N / 2 / 255 / 64;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const at = (x, y, c) => d[((y & W) * N + (x & W)) * 4 + c],
        o = (j * N + i) * 4;
      for (const c of [0, 1]) {
        out[o + c * 2] = 128 + Math.max(-1, Math.min(1, (at(i + 1, j, c) - at(i - 1, j, c)) * k)) * 127;
        out[o + c * 2 + 1] = 128 + Math.max(-1, Math.min(1, (at(i, j + 1, c) - at(i, j - 1, c)) * k)) * 127;
      }
    }
  const r = new THREE.DataTexture(out, N, N);
  r.wrapS = r.wrapT = THREE.RepeatWrapping;
  r.generateMipmaps = true;
  r.minFilter = THREE.LinearMipmapLinearFilter;
  r.magFilter = THREE.LinearFilter;
  r.anisotropy = small ? 1 : 4;
  r.needsUpdate = true;
  return r;
}

// ---- soft shadows: the camp stands still, so the moon's shadow and the sky's are drawn once
const depthMap = n => {
  const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType);
  d.compareFunction = THREE.LessEqualCompare;
  d.minFilter = d.magFilter = THREE.LinearFilter;
  const t = new THREE.WebGLRenderTarget(n, n, {
    depthTexture: d,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    generateMipmaps: false
  });
  return t;
};
export const SH = {
  moonT: depthMap(small ? 2688 : 4096),
  topT: depthMap(small ? 672 : 1344),
  moonP: new THREE.Matrix4(),
  topP: new THREE.Matrix4(),
  half: 97,
  mid: new THREE.Vector3(27, 0, 16)
};
export const LOOK = {
  leaves: { value: leafAtlas() },
  ...(() => {
    const surf = surfaceMap();
    return { surf: { value: surf }, relief: { value: reliefMap(surf) } };
  })(),
  moonS: { value: SH.moonT.depthTexture },
  topS: { value: SH.topT.depthTexture },
  moonP: { value: SH.moonP },
  topP: { value: SH.topP },
  shOn: { value: 0 }
};
export async function bakeShadows(renderer, meshes, moonDir, tell) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { leaves: LOOK.leaves },
    vertexShader: `attribute vec4 lc;varying vec4 q;void main(){q=lc;mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;m[0].w=m[1].w=0.;
  #endif
  gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D leaves;varying vec4 q;void main(){if(q.w>9.5){float t=floor(q.w-9.5);vec2 u=clamp(q.xy,.01,.99);if(texture2D(leaves,(vec2(mod(t,4.),floor(t/4.))+vec2(u.x,1.-u.y))/4.).a<.35)discard;}gl_FragColor=vec4(1.);}`
  });
  const sc = new THREE.Scene(),
    home = meshes.map(m => m.parent),
    old = renderer.getRenderTarget(),
    auto = renderer.autoClear,
    tris = m =>
      ((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3) *
      (m.isInstancedMesh ? m.count : 1),
    order = meshes.slice().sort((a, b) => tris(a) - tris(b));
  sc.overrideMaterial = mat;
  // the smallest first, into a tiny picture: a slow graphics chip shows itself here, and gets smaller shadow maps
  {
    const c = new THREE.OrthographicCamera(-97, 97, 97, -97, 1, 300),
      t = new THREE.WebGLRenderTarget(64, 64);
    c.position.set(27, 150, 4);
    c.lookAt(27, 0, 4);
    let best = 1e9;
    for (let i = 0; i < 5 && best > 60; i++) {
      sc.children = order.slice(0, 12);
      renderer.setRenderTarget(t);
      renderer.render(sc, c);
      renderer.setRenderTarget(old);
      const ms = await drawn(renderer);
      if (i) best = Math.min(best, ms);
    }
    Q.slow = best > 60;
    t.dispose();
  }
  if (Q.slow) {
    SH.moonT.setSize(1536, 1536);
    SH.topT.setSize(672, 672);
  }
  const H = SH.half,
    bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  for (const [rt, dir, up, P] of [
    [SH.moonT, moonDir, [0, 1, 0], SH.moonP],
    [SH.topT, new THREE.Vector3(0, 1, 0), [0, 0, 1], SH.topP]
  ]) {
    const c = new THREE.OrthographicCamera(-H, H, H, -H, 1, 300);
    c.up.set(...up);
    c.position.copy(dir).multiplyScalar(150).add(SH.mid);
    c.lookAt(SH.mid);
    c.updateMatrixWorld();
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.autoClear = false;
    await helpings(
      renderer,
      meshes,
      tris,
      part => {
        sc.children = part;
        renderer.setRenderTarget(rt);
        renderer.render(sc, c);
        renderer.setRenderTarget(old);
      },
      12000,
      tell
    );
    renderer.autoClear = auto;
    P.copy(bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  }
  sc.children = [];
  renderer.setRenderTarget(old);
  meshes.forEach((m, i) => home[i].add(m));
  mat.dispose();
  LOOK.shOn.value = 1;
}
// a second pair of shadow maps for a place far away. Drawn bit by bit while you walk there, and swapped in when you arrive
export const shadowSet = (half, mid, a, b) => ({
  moonT: depthMap(a),
  topT: depthMap(b),
  moonP: new THREE.Matrix4(),
  topP: new THREE.Matrix4(),
  half,
  mid,
  fresh: 1
});
let shadeMat = null;
export function bakeInto(renderer, S, meshes, moonDir) {
  shadeMat ||= new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { leaves: LOOK.leaves },
    vertexShader: `attribute vec4 lc;varying vec4 q;void main(){q=lc;mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;m[0].w=m[1].w=0.;
  #endif
  gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D leaves;varying vec4 q;void main(){if(q.w>9.5){float t=floor(q.w-9.5);vec2 u=clamp(q.xy,.01,.99);if(texture2D(leaves,(vec2(mod(t,4.),floor(t/4.))+vec2(u.x,1.-u.y))/4.).a<.35)discard;}gl_FragColor=vec4(1.);}`
  });
  const H = S.half,
    sc = new THREE.Scene(),
    old = renderer.getRenderTarget(),
    auto = renderer.autoClear,
    bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  sc.overrideMaterial = shadeMat;
  sc.children = meshes;
  sc.matrixWorldAutoUpdate = false;
  renderer.autoClear = false;
  for (const [rt, dir, up, P] of [
    [S.moonT, moonDir, [0, 1, 0], S.moonP],
    [S.topT, new THREE.Vector3(0, 1, 0), [0, 0, 1], S.topP]
  ]) {
    const c = new THREE.OrthographicCamera(-H, H, H, -H, 1, 400);
    c.up.set(...up);
    c.position.copy(dir).multiplyScalar(200).add(S.mid);
    c.lookAt(S.mid);
    c.updateMatrixWorld();
    renderer.setRenderTarget(rt);
    if (S.fresh) renderer.clear();
    renderer.render(sc, c);
    P.copy(bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  }
  S.fresh = 0;
  sc.children = [];
  renderer.setRenderTarget(old);
  renderer.autoClear = auto;
}
let worn = null;
export function wearShadows(S) {
  const q = S || SH;
  if (worn === q) return;
  worn = q;
  LOOK.moonS.value = q.moonT.depthTexture;
  LOOK.topS.value = q.topT.depthTexture;
  LOOK.moonP.value = q.moonP;
  LOOK.topP.value = q.topP;
}
// things that arrive later draw their shadow on top of the ones already there
export function addShadow(renderer, mesh, moonDir, S = SH) {
  const H = S.half,
    far = S === SH ? 150 : 200,
    old = renderer.getRenderTarget(),
    auto = renderer.autoClear,
    sc = new THREE.Scene(),
    copy = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  mesh.updateWorldMatrix(true, false);
  copy.matrixAutoUpdate = false;
  copy.matrix.copy(mesh.matrixWorld);
  copy.frustumCulled = false;
  sc.add(copy);
  renderer.autoClear = false;
  for (const [rt, dir, up] of [
    [S.moonT, moonDir, [0, 1, 0]],
    [S.topT, new THREE.Vector3(0, 1, 0), [0, 0, 1]]
  ]) {
    const c = new THREE.OrthographicCamera(-H, H, H, -H, 1, far * 2);
    c.up.set(...up);
    c.position.copy(dir).multiplyScalar(far).add(S.mid);
    c.lookAt(S.mid);
    c.updateMatrixWorld();
    renderer.setRenderTarget(rt);
    renderer.render(sc, c);
  }
  renderer.setRenderTarget(old);
  renderer.autoClear = auto;
  copy.material.dispose();
}
export const SHADE = `uniform highp sampler2DShadow moonS,topS;uniform mat4 moonP,topP;uniform float shOn;
float moonIn(vec3 w,vec3 n,float r,bool lo){if(shOn<.5)return 1.;vec3 q=(moonP*vec4(w+n*.07+moonD*.05,1.)).xyz;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return 1.;q.z-=.0004;if(lo)return texture(moonS,q);float a=.7;vec2 e=vec2(cos(a),sin(a))*r;vec2 f=vec2(-e.y,e.x);
${small ? 'return (texture(moonS,vec3(q.xy+e*.7,q.z))+texture(moonS,vec3(q.xy-e*.7,q.z)))*.5;' : 'return (texture(moonS,vec3(q.xy+e,q.z))+texture(moonS,vec3(q.xy-e*.5+f*.8,q.z))+texture(moonS,vec3(q.xy-e*.5-f*.8,q.z)))/3.;'}}
// the picture of the shadows ends somewhere: they thin out before that
float rim(mat4 m,vec3 w){vec2 q=(m*vec4(w,1.)).xy;q=min(q,1.-q);return smoothstep(.004,.07,min(q.x,q.y));}
float moonShade(vec3 w,vec3 n,float r,bool lo){float k=rim(moonP,w);return k<=0.?1.:mix(1.,moonIn(w,n,r,lo),k);}
float skyIn(vec3 w,vec3 n,bool lo){if(shOn<.5)return 1.;vec3 p=w+n*vec3(.55,.1,.55)+vec3(0.,.22,0.);if(lo){vec3 q=(topP*vec4(p+vec3(.3,.5,.2),1.)).xyz;vec3 q2=(topP*vec4(p+vec3(-.7,.9,-.5),1.)).xyz;return (texture(topS,vec3(q.xy,q.z-.0006))+texture(topS,vec3(q2.xy,q2.z-.0006)))*.5;}float s=0.;
${small ? 'const int K=3;' : 'const int K=4;'}for(int i=0;i<K;i++){float a=float(i)*2.4+.9,r=.35+1.5*float(i)/float(K);vec3 q=(topP*vec4(p+vec3(cos(a)*r,r*.45,sin(a)*r),1.)).xyz;s+=texture(topS,vec3(q.xy,q.z-.0006));}return s/float(K);}
float skyOpen(vec3 w,vec3 n,bool lo){float k=rim(topP,w);return k<=0.?1.:mix(1.,skyIn(w,n,lo),k);}`;
