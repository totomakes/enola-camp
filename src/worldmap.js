// The map of the whole world, and the trees you can travel through. Every camp has one very old hollow tree, and their roots meet far below:
// go in at one, or touch a camp on the map, and you come up at the other. The camp is put together while you are under the ground.
import * as THREE from 'three';
import { Build } from './models.js';
import { TREES } from './waymap.js';
import { growWayTree } from './waytree.js';
import { edge } from './edges.js';
import { RING } from './fortmap.js';
import { TREE } from './treemap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  $ = s => document.querySelector(s);
// id, name, where its name stands on the map, its colours on the map (ground, light), and what it is known for
export const CAMPS = [
  ['enola', 'Enola', [0, 2], ['#5f8a4a', '#ffc45e'], 'the swamp camp'],
  ['first', 'The First Camp', [104, -116], ['#7f8f3f', '#ff9a5a'], 'where everybody woke up'],
  ['ripio', 'Ripio', [258, -66], ['#8a5a3c', '#7fd6cc'], 'the junkyard'],
  ['jest', 'Jesterday', [214, 104], ['#a05a62', '#ff8fb0'], 'the lost carnival']
];
// which camp you are in
export const campAt = (x, z) =>
  z < -70 && x < 168 ? 'first' : x > 166 && z < 8 ? 'ripio' : x > 112 && z > 4 ? 'jest' : 'enola';
// the piece of the world on the paper, in metres
const X0 = -140,
  Z0 = -192,
  WIDE = 556,
  TALL = (WIDE * 1140) / 1540;
// where the name of each camp hangs, so that it hides nothing
const PIN = { enola: [0, -76], first: [8, -142], ripio: [262, -18], jest: [214, 142] };
const SIGHTS = [
  ['tower', 24, -16, 30, '#ffb0a0'],
  ['fire', -6, 14, 24, '#ffb04a'],
  ['tent', 104, -128, 22, '#ffe2a8'],
  ['crane', 238, -62, 40, '#ffc04a'],
  ['wheel', 248, 56, 34, '#ffd0dc'],
  ['tent', 205, 66, 30, '#ffe9c4'],
  ['tree', TREE.x, TREE.z + 4, 30, '#b9e07a'],
  ['helmet', RING.x, RING.z + 4, 30, '#dfe8f0']
];
const at = (x, z) => [(x - X0) / WIDE, (z - Z0) / TALL];

export function makeWorldMap(X) {
  const { W, me, snd, say } = X,
    box = $('#wm'),
    canvas = $('#wmc'),
    pins = $('#wmp'),
    under = $('#under'),
    OPEN = { tree: true, rip: true, first: true, jest: true };
  let paper = null,
    busy = false;
  const look = k => {
      const [x, z, a] = TREES[k];
      return V(x + Math.sin(a) * 12, 2.2, z + Math.cos(a) * 12);
    },
    mouth = (k, d = 3.1) => {
      const [x, z, a] = TREES[k];
      return V(x + Math.sin(a) * d, 2, z + Math.cos(a) * d);
    };

  // ---- the drawing: the real shape of every place, painted once
  const pine = (c, x, y, s, f) => {
    c.fillStyle = f;
    for (let i = 0; i < 3; i++) {
      const w = s * (1 - i * 0.24),
        h = y - s * i * 0.62;
      c.beginPath();
      c.moveTo(x - w, h);
      c.quadraticCurveTo(x, h + s * 0.22, x + w, h);
      c.quadraticCurveTo(x + w * 0.3, h - s * 0.5, x, h - s * 1.05);
      c.quadraticCurveTo(x - w * 0.3, h - s * 0.5, x - w, h);
      c.fill();
    }
  };
  // little landmarks, drawn by hand: each in a box of about 2 by 2 round its foot
  const MARKS = {
    tower: c => {
      c.lineWidth = 0.13;
      c.beginPath();
      for (const s of [-1, 1]) {
        c.moveTo(s * 0.55, 0);
        c.lineTo(s * 0.1, -2.1);
      }
      for (const y of [0.35, 0.8, 1.3]) {
        const w = 0.55 - y * 0.21;
        c.moveTo(-w, -y);
        c.lineTo(w, -y - 0.28);
        c.moveTo(w, -y);
        c.lineTo(-w, -y - 0.28);
      }
      c.stroke();
      c.beginPath();
      c.arc(0, -2.25, 0.17, 0, 7);
      c.fill();
    },
    tent: c => {
      c.beginPath();
      c.moveTo(-1.1, 0);
      c.quadraticCurveTo(-0.35, -0.5, 0, -1.55);
      c.quadraticCurveTo(0.35, -0.5, 1.1, 0);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      c.moveTo(-0.24, 0.02);
      c.quadraticCurveTo(-0.08, -0.4, 0, -0.95);
      c.quadraticCurveTo(0.08, -0.4, 0.24, 0.02);
      c.fill();
      c.globalCompositeOperation = 'source-over';
    },
    wheel: c => {
      c.lineWidth = 0.13;
      c.beginPath();
      c.arc(0, -1.25, 1, 0, 7);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        c.moveTo(Math.cos(a), -1.25 + Math.sin(a));
        c.lineTo(-Math.cos(a), -1.25 - Math.sin(a));
      }
      c.moveTo(-0.7, 0);
      c.lineTo(0, -1.25);
      c.lineTo(0.7, 0);
      c.stroke();
      for (let i = 0; i < 8; i++) {
        c.beginPath();
        c.arc(Math.cos((i * Math.PI) / 4), -1.25 + Math.sin((i * Math.PI) / 4), 0.19, 0, 7);
        c.fill();
      }
    },
    crane: c => {
      c.lineWidth = 0.17;
      c.beginPath();
      c.moveTo(-0.35, 0);
      c.lineTo(-0.35, -2.1);
      c.moveTo(-1, -1.8);
      c.lineTo(1.3, -1.8);
      c.moveTo(-0.35, -2.2);
      c.lineTo(1.15, -1.8);
      c.moveTo(0.95, -1.8);
      c.lineTo(0.95, -1);
      c.stroke();
      c.beginPath();
      c.arc(0.95, -0.85, 0.24, 0, 7);
      c.fill();
    },
    fire: c => {
      c.beginPath();
      c.moveTo(0, -1.5);
      c.bezierCurveTo(0.15, -0.9, 0.75, -0.75, 0.55, -0.15);
      c.bezierCurveTo(0.4, 0.15, -0.4, 0.15, -0.55, -0.15);
      c.bezierCurveTo(-0.7, -0.55, -0.15, -0.8, 0, -1.5);
      c.fill();
    },
    tree: c => {
      c.fillRect(-0.16, -0.8, 0.32, 0.8);
      for (const [x, y, q] of [
        [-0.42, -1, 0.48],
        [0.42, -1, 0.48],
        [0, -1.42, 0.58]
      ]) {
        c.beginPath();
        c.arc(x, y, q, 0, 7);
        c.fill();
      }
    },
    helmet: c => {
      c.beginPath();
      c.moveTo(-0.85, 0);
      c.bezierCurveTo(-1.1, -1.9, 1.1, -1.9, 0.85, 0);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.fillRect(-0.6, -0.78, 1.2, 0.24);
      c.globalCompositeOperation = 'source-over';
    }
  };
  const mark = (c, k, x, y, size, fill) => {
    const o = document.createElement('canvas'),
      q = o.getContext('2d');
    o.width = o.height = size * 3.4;
    q.translate(size * 1.7, size * 2.7);
    q.scale(size, size);
    q.fillStyle = q.strokeStyle = fill;
    q.lineCap = q.lineJoin = 'round';
    MARKS[k](q);
    c.save();
    c.shadowColor = '#0d1a1c';
    c.shadowBlur = 7;
    for (let i = 0; i < 3; i++) c.drawImage(o, x - size * 1.7, y - size * 2.7);
    c.restore();
  };
  const draw = () => {
    if (paper) return;
    paper = true;
    const c = canvas.getContext('2d'),
      w = canvas.width,
      h = canvas.height,
      nx = 308,
      ny = 228,
      o = document.createElement('canvas'),
      d = new Float32Array(nx * ny),
      tint = CAMPS.map(k => new THREE.Color(k[3][0]).convertLinearToSRGB()),
      wood = new THREE.Color('#17352f').convertLinearToSRGB(),
      sand = new THREE.Color('#e2cb96').convertLinearToSRGB(),
      SEA = new THREE.Color('#3f8b92').convertLinearToSRGB(),
      t = new THREE.Color();
    // how deep inside a place each spot lies, and how high the ground is: measured coarsely, then drawn finely
    const e0 = new Float32Array(nx * ny),
      g0 = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = X0 + ((i + 0.5) / nx) * WIDE,
          z = Z0 + ((j + 0.5) / ny) * TALL,
          k = j * nx + i;
        e0[k] = d[k] = edge(x, z, OPEN);
        g0[k] = e0[k] < 3 ? W.heightAt(x, z) : 1;
      }
    const mx = 924,
      my = 684,
      pick = (f, u, v) => {
        const a = Math.max(0, Math.min(nx - 2, Math.floor(u))),
          b = Math.max(0, Math.min(ny - 2, Math.floor(v))),
          p = cl(u - a),
          q = cl(v - b),
          k = b * nx + a;
        return (f[k] * (1 - p) + f[k + 1] * p) * (1 - q) + (f[k + nx] * (1 - p) + f[k + nx + 1] * p) * q;
      };
    o.width = mx;
    o.height = my;
    const q = o.getContext('2d'),
      im = q.createImageData(mx, my);
    for (let j = 0; j < my; j++)
      for (let i = 0; i < mx; i++) {
        const u = ((i + 0.5) / mx) * nx - 0.5,
          v = ((j + 0.5) / my) * ny - 0.5,
          x = X0 + ((i + 0.5) / mx) * WIDE,
          z = Z0 + ((j + 0.5) / my) * TALL,
          e = pick(e0, u, v),
          n = W.ns(x * 0.11, z * 0.11) * 0.7 + W.ns(x * 0.37 + 9, z * 0.37) * 0.3 - 0.5;
        t.copy(wood).multiplyScalar(1 + n * 0.5);
        if (e < 0) {
          // near the middle of a camp its own colour, out on the ways the pale earth of a path
          let b = 0,
            near = 1e9;
          CAMPS.forEach((c, m) => {
            const r = Math.hypot(x - c[2][0], z - c[2][1]);
            if (r < near) [near, b] = [r, m];
          });
          t.copy(tint[b])
            .lerp(sand, cl(1 + e / 7) * 0.8)
            .multiplyScalar(1 + n * 0.45);
          const g = pick(g0, u, v);
          if (g < 0.1) t.lerp(SEA, cl((0.1 - g) * 12)).multiplyScalar(1 + n * 0.12);
          t.multiplyScalar(1 - 0.5 * cl(1 + e / 1.5));
        } else if (e < 7) t.multiplyScalar(0.55 + (0.45 * e) / 7);
        im.data.set([cl(t.r) * 255, cl(t.g) * 255, cl(t.b) * 255, 255], (j * mx + i) * 4);
      }
    q.putImageData(im, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.drawImage(o, 0, 0, w, h);
    // the forest between the places
    const R = (
      a => () =>
        ((a = (a * 16807) % 2147483647) - 1) / 2147483646
    )(77);
    for (let j = 0; j < 46; j++)
      for (let i = 0; i < 58; i++) {
        const u = (i + 0.2 + R() * 0.6) / 58,
          v = (j + 0.2 + R() * 0.6) / 46,
          s = 11 + R() * 9;
        if (d[Math.min(ny - 1, Math.floor(v * ny)) * nx + Math.min(nx - 1, Math.floor(u * nx))] < 6) continue;
        pine(c, u * w, v * h + 8, s, ['#1f4a42', '#26564b', '#1b413c', '#2d6254'][Math.floor(R() * 4)]);
      }
    // the roots: every tree joined to every other one
    const P = k => {
        const [a, b] = at(TREES[k][0], TREES[k][1]);
        return [a * w, b * h];
      },
      ids = CAMPS.map(k => k[0]);
    c.lineCap = 'round';
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const [a, b] = P(ids[i]),
          [e, f] = P(ids[j]),
          bend = ((i * 2 + j) % 2 ? 1 : -1) * 0.14,
          mx = (a + e) / 2 - (f - b) * bend,
          my = (b + f) / 2 + (e - a) * bend;
        for (const [lw, col, dash] of [
          [13, 'rgba(24,14,8,.5)', []],
          [5, 'rgba(255,210,128,.28)', []],
          [5, '#ffd88a', [1, 17]]
        ]) {
          c.setLineDash(dash);
          c.lineWidth = lw;
          c.strokeStyle = col;
          c.beginPath();
          c.moveTo(a, b);
          c.quadraticCurveTo(mx, my, e, f);
          c.stroke();
        }
      }
    c.setLineDash([]);
    for (const [k, x, z, size, col] of SIGHTS) {
      const [a, b] = at(x, z);
      mark(c, k, a * w, b * h, size, col);
    }
    for (const k of ids) mark(c, 'tree', ...P(k), 21, '#ffe09a');
    // two landmarks you reach on foot
    c.textAlign = 'center';
    c.font = '700 33px system-ui,sans-serif';
    for (const [n, x, z] of [
      ['Treehouse', TREE.x, TREE.z],
      ['Giant helmet', RING.x, RING.z]
    ]) {
      const [a, b] = at(x, z);
      c.lineWidth = 7;
      c.lineJoin = 'round';
      c.strokeStyle = '#10242a';
      c.strokeText(n, a * w, b * h + 42);
      c.fillStyle = '#f6ecd6';
      c.fillText(n, a * w, b * h + 42);
    }
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, h * 0.95);
    g.addColorStop(0, 'rgba(8,16,20,0)');
    g.addColorStop(1, 'rgba(8,16,20,.62)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  };

  const fill = () => {
    draw();
    const here = campAt(me.p.x, me.p.z);
    pins.replaceChildren(
      ...CAMPS.map(([id, name, , [, light], what]) => {
        const b = document.createElement('button'),
          [u, v] = at(...PIN[id]);
        b.type = 'button';
        b.className = 'pin';
        b.style.cssText = `left:${(u * 100).toFixed(2)}%;top:${(v * 100).toFixed(2)}%;--l:${light}`;
        const n = document.createElement('b'),
          s = document.createElement('span');
        n.textContent = name;
        s.textContent = id === here ? 'You are here' : 'Travel';
        b.append(n, s);
        b.setAttribute('aria-label', id === here ? `${name}, ${what}. You are here` : `Travel to ${name}, ${what}`);
        if (id === here) b.setAttribute('aria-current', 'true');
        b.onclick = () => api.go(id);
        return b;
      })
    );
    const dot = document.createElement('i'),
      [u, v] = at(me.p.x, me.p.z);
    dot.className = 'me';
    dot.style.cssText = `left:${cl(u * 100, 1, 99)}%;top:${cl(v * 100, 1, 99)}%;--a:${-me.yaw}rad`;
    pins.append(dot);
  };
  const tab = world => {
    box.hidden = !world;
    $('#cm').hidden = world;
    $('#tabw').setAttribute('aria-pressed', world);
    $('#tabc').setAttribute('aria-pressed', !world);
    if (world) fill();
  };
  $('#tabw').onclick = () => tab(true);
  $('#tabc').onclick = () => tab(false);

  for (let i = 0; i < 22; i++) {
    const s = document.createElement('u'),
      a = i * 2.4;
    s.style.cssText = `--x:${(Math.cos(a) * 75).toFixed(1)}vmax;--y:${(Math.sin(a) * 75).toFixed(1)}vmax;--d:${(-(i * 0.37) % 2.6).toFixed(2)}s;--c:${['#ffd88a', '#bff0e0', '#ffb36a'][i % 3]}`;
    under.querySelector('.rings').append(s);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---- the trees themselves. Each is made when you come near it, a little at a time
  const made = {};
  const plant = async k => {
    const [x, z, a] = TREES[k],
      o = (made[k] = { root: new THREE.Group() }),
      it = growWayTree(k);
    let r;
    do {
      Build.lite = X.small;
      r = it.next();
      Build.lite = false;
      if (!busy) await wait(12);
    } while (!r.done);
    const t = r.value;
    o.root.position.set(x, W.heightAt(x, z), z);
    o.root.rotation.y = a;
    for (const n of ['body', 'glow', 'ring', 'hang']) {
      const m = new THREE.Mesh(t[n], W.lit);
      if (n === 'hang') {
        t[n].translate(0, -t.pivot.y, 0);
        m.position.y = t.pivot.y;
        o.hang = m;
      }
      m.castShadow = n === 'body';
      m.userData.always = m.userData.casts = n === 'body';
      o.root.add(m);
    }
    // solid where the wood is, and open at the door
    const c = Math.cos(a),
      s = Math.sin(a),
      y = o.root.position.y;
    W.addCol(
      t.solids.map(q => ({
        ...q,
        x: x + q.x * c + q.z * s,
        z: z - q.x * s + q.z * c,
        w: Math.abs(c) > 0.5 ? q.w : q.d,
        d: Math.abs(c) > 0.5 ? q.d : q.w,
        y0: q.y0 + y,
        y1: q.y1 + y
      }))
    );
    X.scene.add(o.root);
    o.on = true;
  };
  const api = {
    get busy() {
      return busy;
    },
    tab,
    campAt,
    // down through the roots and up again somewhere else
    async go(id) {
      if (busy) return;
      const why = X.held();
      if (why) {
        snd.no();
        X.close();
        say(why, 4);
        return;
      }
      busy = true;
      X.close();
      const name = CAMPS.find(c => c[0] === id)[1];
      $('#underw').textContent = name;
      under.classList.add('on');
      snd.chord([0, 2, 4, 7], 0.05, 0.16);
      try {
        await wait(720);
        await X.travel(mouth(id), look(id));
        if (!made[id]) await plant(id);
        // one more breath, so that what has just been built is drawn before you see it
        await wait(500);
      } finally {
        under.classList.remove('on');
        busy = false;
      }
      if (campAt(me.p.x, me.p.z) === id) snd.chord([4, 7, 9, 12], 0.05, 0.14);
    },
    made,
    tick(T) {
      for (const k in TREES) {
        const d = Math.hypot(TREES[k][0] - me.p.x, TREES[k][1] - me.p.z),
          o = made[k];
        if (!o) {
          if (d < 75 && X.ready(k) && !busy) plant(k);
        } else if (o.on) {
          o.root.visible = d < 95;
          if (o.hang && d < 40) {
            o.hang.rotation.x = Math.sin(T * 1.1) * 0.014;
            o.hang.rotation.z = Math.sin(T * 0.83 + 1) * 0.018;
          }
        }
      }
    },
    see(see) {
      if (busy) return;
      for (const k in TREES) {
        const [x, z] = TREES[k];
        if (!x || Math.hypot(x - me.p.x, z - me.p.z) > 7) continue;
        const p = mouth(k, 1.5);
        p.y = W.heightAt(p.x, p.z) + 1.3;
        see(p, 2.9, 0, { x: () => X.open(), say: 'Travel through the roots', p });
      }
    }
  };
  return api;
}
