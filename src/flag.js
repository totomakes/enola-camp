// Real cloth: a grid of points held together by threads, blown by the wind, tied along the pole. Each side is painted so the word reads the right way round.
import * as THREE from 'three';
import { litMat } from './world.js';
import { small as weak } from './look.js';
import { inView } from './pace.js';
import { BANNERS } from './banners.js';
const G = {
  E: [
    [
      [0.8, 1],
      [0, 1],
      [0, 0],
      [0.8, 0]
    ],
    [
      [0, 0.52],
      [0.65, 0.52]
    ]
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.8, 0],
      [0.8, 1]
    ]
  ],
  O: [
    [
      [0.4, 0],
      [0.08, 0.2],
      [0, 0.5],
      [0.08, 0.8],
      [0.4, 1],
      [0.72, 0.8],
      [0.8, 0.5],
      [0.72, 0.2],
      [0.4, 0]
    ]
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.7, 0]
    ]
  ],
  A: [
    [
      [0, 0],
      [0.4, 1],
      [0.8, 0]
    ],
    [
      [0.17, 0.36],
      [0.63, 0.36]
    ]
  ]
};
const PW = 1024,
  PH = 512,
  seeded = s => () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 1) | 0;
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
  };
function paint(kind) {
  const c = document.createElement('canvas');
  c.width = PW * 2;
  c.height = PH;
  const x = c.getContext('2d'),
    own = BANNERS[kind];
  for (const back of [0, 1]) {
    const R = seeded(77);
    if (own) {
      x.save();
      x.translate(back * PW, 0);
      x.beginPath();
      own.edge(x, PW, PH);
      x.closePath();
      x.clip();
      own.draw(x, PW, PH, !!back, R);
      x.restore();
      continue;
    }
    x.save();
    x.beginPath();
    x.rect(back * PW, 0, PW, PH);
    x.clip();
    x.translate(back * PW, 0);
    const edge = () => {
      x.beginPath();
      if (kind === 'fort') {
        x.moveTo(0, 16);
        for (let i = 1; i <= 16; i++) x.lineTo((i / 16) * 950, 16 + (i % 3 ? R() * 16 : 26 + R() * 14));
        const T = [
          [1000, 40],
          [930, 88],
          [1008, 130],
          [905, 172],
          [985, 214],
          [880, 262],
          [1004, 300],
          [915, 352],
          [972, 398],
          [890, 430],
          [930, 486]
        ];
        for (const p of T) x.lineTo(...p);
        for (let i = 15; i > 0; i--) x.lineTo((i / 16) * 900 + R() * 20, i % 2 ? 496 : 452 - (i % 4 ? 0 : 44 * R()));
        x.lineTo(0, 494);
      } else {
        x.moveTo(0, 12);
        x.lineTo(1012, 60);
        x.quadraticCurveTo(1022, 256, 1012, 452);
        x.lineTo(0, 500);
      }
      x.closePath();
    };
    const base = kind === 'fort' ? '#587440' : '#ee4aa4',
      dark = kind === 'fort' ? '#4a6236' : '#d93c92',
      word = kind === 'fort' ? '#c3d690' : '#ecd6da',
      inkc = kind === 'fort' ? '#1a2116' : '#3a1230';
    edge();
    x.fillStyle = base;
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 12; i++) {
      x.fillStyle = dark;
      x.globalAlpha = 0.28;
      x.beginPath();
      const u = R() * PW,
        w = 24 + R() * 60;
      x.moveTo(u, 0);
      x.quadraticCurveTo(u + 50 - R() * 100, 256, u + R() * 60, PH);
      x.lineTo(u + w + R() * 40, PH);
      x.quadraticCurveTo(u + w - R() * 60, 256, u + w, 0);
      x.fill();
    }
    x.globalAlpha = 0.5;
    x.strokeStyle = dark;
    x.lineWidth = 5;
    for (const y of [34, PH - 40]) {
      x.setLineDash([16, 12]);
      x.beginPath();
      x.moveTo(20, y);
      x.lineTo(PW * 0.8, y);
      x.stroke();
    }
    x.setLineDash([]);
    x.globalAlpha = 1;
    x.fillStyle = dark;
    x.fillRect(0, 0, 34, PH);
    x.restore();
    if (kind === 'fort') {
      x.save();
      x.translate(835, 120);
      x.rotate(0.12);
      x.fillStyle = '#b59468';
      x.fillRect(-52, -46, 104, 92);
      x.strokeStyle = '#4d3b28';
      x.lineWidth = 7;
      x.strokeRect(-52, -46, 104, 92);
      x.lineWidth = 5;
      for (let i = -2; i <= 2; i++)
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(i * 20, s * 38);
          x.lineTo(i * 20, s * 57);
          x.moveTo(s * 44, i * 17);
          x.lineTo(s * 63, i * 17);
          x.stroke();
        }
      x.restore();
    }
    // the word: on the far side it is painted the other way round, so it still reads
    x.save();
    if (back) {
      x.translate(PW, 0);
      x.scale(-1, 1);
    }
    const x0 = kind === 'fort' ? 95 : 84,
      sp = kind === 'fort' ? 138 : 150,
      W = kind === 'fort' ? 700 : 740;
    if (back) x.translate(PW - x0 * 2 - W, 0);
    x.lineCap = x.lineJoin = 'round';
    [...'ENOLA'].forEach((ch, i) => {
      const h = kind === 'fort' ? 205 + (i % 2) * 14 : 250,
        gx = x0 + i * sp,
        gy = kind === 'fort' ? 372 + [0, 6, -4, 8, 0][i] : 256 + h / 2;
      for (const [w, col] of [
        [kind === 'fort' ? 50 : 56, inkc],
        [kind === 'fort' ? 34 : 40, word]
      ]) {
        x.strokeStyle = col;
        x.globalAlpha = w > 45 ? 0.55 : 1;
        x.lineWidth = w;
        for (const l of G[ch]) {
          x.beginPath();
          l.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](gx + a * 118, gy - b * h));
          x.stroke();
        }
      }
    });
    x.restore();
    {
      const R2 = R;
      void R2;
    }
    x.globalAlpha = 1;
    x.restore();
  }
  // one inked edge, the same shape on both sides
  for (const back of [0, 1]) {
    x.save();
    x.beginPath();
    x.rect(back * PW, 0, PW, PH);
    x.clip();
    x.translate(back * PW, 0);
    const d = x.getImageData(back * PW, 0, PW, PH),
      a = d.data,
      m = new Uint8Array(PW * PH);
    for (let i = 0; i < m.length; i++) m[i] = a[i * 4 + 3] > 127 ? 1 : 0;
    const r = 7,
      ik = own ? own.ink : kind === 'fort' ? [20, 26, 16] : [44, 12, 34];
    for (let j = 0; j < PH; j++)
      for (let i = 14; i < PW; i++) {
        const k = j * PW + i;
        if (
          m[k] &&
          (j < r || j >= PH - r || i >= PW - r || !m[k - r] || !m[k + r] || !m[k - r * PW] || !m[k + r * PW])
        ) {
          a[k * 4] = ik[0];
          a[k * 4 + 1] = ik[1];
          a[k * 4 + 2] = ik[2];
        }
      }
    x.putImageData(d, back * PW, 0);
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}
function makeFlag(scene, kind, ox, oy, oz, len, hoist, taper, nu, nv, breeze) {
  const N = (nu + 1) * (nv + 1),
    id = (i, j) => j * (nu + 1) + i,
    P = new Float32Array(N * 3),
    O = new Float32Array(N * 3),
    A = new Float32Array(N * 3),
    rx = i => (i / nu) * len,
    ry = (i, j) => {
      const k = 1 - ((1 - taper) * i) / nu;
      return -hoist / 2 + (0.5 - j / nv) * hoist * k;
    };
  const uv = new Float32Array(N * 2),
    ix = [],
    C = [],
    rest = (a, b) =>
      C.push(
        a,
        b,
        Math.hypot(
          rx(a % (nu + 1)) - rx(b % (nu + 1)),
          ry(a % (nu + 1), Math.floor(a / (nu + 1))) - ry(b % (nu + 1), Math.floor(b / (nu + 1)))
        )
      );
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const k = id(i, j);
      P.set([ox + rx(i) * 0.93, oy + ry(i, j) - (i / nu) * 0.35, oz + (Math.sin(i * 0.5) * 0.1 * i) / nu], k * 3);
      uv.set([i / nu, 1 - j / nv], k * 2);
      if (i < nu && j < nv) ix.push(k, id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
      if (i < nu) rest(k, id(i + 1, j));
      if (j < nv) rest(k, id(i, j + 1));
      if (i < nu && j < nv) {
        rest(k, id(i + 1, j + 1));
        rest(id(i + 1, j), id(i, j + 1));
      }
    }
  const hard = C.length;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu - 1; i++) rest(id(i, j), id(i + 2, j));
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i <= nu; i++) rest(id(i, j), id(i, j + 2));
  O.set(P);
  const g = new THREE.BufferGeometry();
  g.setIndex(ix);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3).fill(1), 3));
  g.setAttribute(
    'fx',
    new THREE.BufferAttribute(
      new Float32Array(N * 2).map((_, i) => (i % 2 ? 0.3 : 0)),
      2
    )
  );
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, litMat(false, { map: paint(kind) }));
  mesh.frustumCulled = weak;
  mesh.userData.always = true;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(ox, oy, oz), 5);
  scene.add(mesh);
  const ball = g.boundingSphere.clone(),
    who = { x: 0, y: 0, z: 0 };
  let acc = 0,
    T = breeze * 10;
  const pin = k => k % (nu + 1) === 0,
    H = 1 / 60;
  function tick(me) {
    T += H;
    const gust = 5.2 + 1.9 * Math.sin(T * 0.41 + breeze) + 1.3 * Math.sin(T * 1.07 + breeze * 2),
      side = 1.5 * Math.sin(T * 0.53 + breeze * 3) + 0.9 * Math.sin(T * 1.31),
      nr = g.attributes.normal.array;
    for (let k = 0; k < N; k++) {
      if (pin(k)) continue;
      const a = k * 3,
        vx = (P[a] - O[a]) / H,
        vy = (P[a + 1] - O[a + 1]) / H,
        vz = (P[a + 2] - O[a + 2]) / H,
        s = P[a] - ox,
        wx = gust,
        wy = 0.7 * Math.sin(T * 2.3 - s * 1.7),
        wz = side + 2.7 * Math.sin(T * 4.3 - s * 2.1 + P[a + 1] * 0.7) + 1.1 * Math.sin(T * 7.1 - s * 3.7);
      const n = (wx - vx) * nr[a] + (wy - vy) * nr[a + 1] + (wz - vz) * nr[a + 2];
      A[a] = n * nr[a] * 3.4 + (wx - vx) * 0.75;
      A[a + 1] = n * nr[a + 1] * 3.4 - 4.6 - vy * 0.5;
      A[a + 2] = n * nr[a + 2] * 3.4 + (wz - vz) * 0.35;
    }
    for (let k = 0; k < N; k++) {
      if (pin(k)) continue;
      for (let q = 0; q < 3; q++) {
        const a = k * 3 + q,
          p = P[a];
        P[a] += Math.max(-0.16, Math.min(0.16, (p - O[a]) * 0.985)) + A[a] * H * H;
        O[a] = p;
      }
    }
    for (let it = 0; it < 14; it++)
      for (let c = 0; c < C.length; c += 3) {
        const a = C[c] * 3,
          b = C[c + 1] * 3,
          dx = P[b] - P[a],
          dy = P[b + 1] - P[a + 1],
          dz = P[b + 2] - P[a + 2],
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6,
          soft = c >= hard;
        if (soft && it) break;
        const f = ((d - C[c + 2]) / d) * (soft ? 0.09 : 1),
          pa = pin(C[c]),
          pb = pin(C[c + 1]);
        if (pa && pb) continue;
        const wa = pa ? 0 : pb ? 1 : 0.5,
          wb = pb ? 0 : pa ? 1 : 0.5;
        P[a] += dx * f * wa;
        P[a + 1] += dy * f * wa;
        P[a + 2] += dz * f * wa;
        P[b] -= dx * f * wb;
        P[b + 1] -= dy * f * wb;
        P[b + 2] -= dz * f * wb;
      }
    // brush past it and it gives way
    for (let k = 0; k < N; k++) {
      if (pin(k)) continue;
      const a = k * 3,
        dx = P[a] - me.x,
        dy = P[a + 1] - me.y,
        dz = P[a + 2] - me.z,
        d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < 0.55 && d > 1e-4) {
        const f = ((0.55 - d) / d) * 0.6;
        P[a] += dx * f;
        P[a + 1] += dy * f;
        P[a + 2] += dz * f;
      }
    }
    g.computeVertexNormals();
  }
  for (let i = 0; i < 150; i++) tick({ x: 0, y: 99, z: 0 });
  return {
    P,
    C,
    hard,
    mesh,
    // up and down the pole, as somebody pulls the rope
    lift(y) {
      mesh.position.y = y;
      ball.center.y = oy + y;
    },
    step(dt, me) {
      if (!mesh.visible || Math.hypot(me.x - ox, me.z - oz) > 90) return;
      if (weak && !inView(ball, 60)) return;
      who.x = me.x;
      who.y = me.y - mesh.position.y;
      who.z = me.z;
      acc = Math.min(acc + dt, H * (weak ? 2.5 : 3.5)); // phones: a flag nobody sees hangs still
      while (acc >= H) {
        acc -= H;
        tick(who);
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }
  };
}
export function makeFlags(scene, W) {
  const a = W.items.find(o => o.k === 'fort-flag-enola'),
    b = W.items.find(o => o.k === 'photo-wall');
  const F = [
    makeFlag(scene, 'fort', a.x + 0.12, a.y + 5.72, a.z, 3.3, 1.65, 0.92, 22, 11, 1),
    makeFlag(scene, 'pennant', b.x + 0.27, b.y + 5.5, b.z + 5.15, 2.9, 1.6, 0.14, 20, 10, 2.3)
  ];
  return {
    list: F,
    add(kind, p, len, hoist, breeze) {
      const f = makeFlag(scene, kind, p.x, p.y, p.z, len, hoist, 0.95, weak ? 16 : 22, weak ? 8 : 11, breeze);
      F.push(f);
      return f;
    },
    step(dt, me) {
      for (const f of F) f.step(dt, me);
    }
  };
}
