// The map of the whole world, and the trees you can travel through. Every camp has one very old hollow tree, and their roots meet far below:
// go in at one, or touch a camp on the map, and you come up at the other. The camp is put together while you are under the ground.
import * as THREE from 'three';
import { edge } from './edges.js';
import { RING } from './fortmap.js';
import { TREE } from './treemap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  $ = s => document.querySelector(s);
// id, name, where its name stands on the map, its colours on the map (ground, light), and what it is known for
export const CAMPS = [
  ['enola', 'Enola', [-2, 4], ['#5f8a4a', '#ffc45e'], 'the swamp camp'],
  ['first', 'The First Camp', [104, -116], ['#7f8f3f', '#ff9a5a'], 'where everybody woke up'],
  ['ripio', 'Ripio', [258, -66], ['#8a5a3c', '#7fd6cc'], 'the junkyard'],
  ['jest', 'Jesterday', [214, 104], ['#a05a62', '#ff8fb0'], 'the lost carnival']
];
// where each tree stands, and which way its hollow looks
export const TREES = {
  enola: [0, 0, 0],
  first: [0, 0, 0],
  ripio: [0, 0, 0],
  jest: [0, 0, 0]
};
// which camp you are in
export const campAt = (x, z) =>
  z < -70 && x < 168 ? 'first' : x > 166 && z < 8 ? 'ripio' : x > 112 && z > 4 ? 'jest' : 'enola';
// the piece of the world on the paper, in metres
const X0 = -140,
  Z0 = -192,
  WIDE = 556,
  TALL = (WIDE * 1140) / 1540;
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
      t = new THREE.Color();
    o.width = nx;
    o.height = ny;
    const q = o.getContext('2d'),
      im = q.createImageData(nx, ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = X0 + ((i + 0.5) / nx) * WIDE,
          z = Z0 + ((j + 0.5) / ny) * TALL,
          e = edge(x, z, OPEN),
          n = W.ns(x * 0.11, z * 0.11) - 0.5,
          k = j * nx + i;
        d[k] = e;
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
            .lerp(sand, cl(1 + e / 7) * 0.85)
            .multiplyScalar(1 + n * 0.35);
          if (e > -1.6) t.multiplyScalar(0.72);
          if (W.heightAt(x, z) < 0.02) t.setRGB(0.2, 0.43, 0.47);
        } else if (e < 7) t.multiplyScalar(0.62 + (0.38 * e) / 7);
        im.data.set([cl(t.r) * 255, cl(t.g) * 255, cl(t.b) * 255, 255], k * 4);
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
    // two landmarks you reach on foot
    c.textAlign = 'center';
    c.font = '700 27px system-ui,sans-serif';
    for (const [n, x, z] of [
      ['Treehouse', TREE.x, TREE.z],
      ['Giant helmet', RING.x, RING.z]
    ]) {
      const [a, b] = at(x, z);
      c.lineWidth = 7;
      c.lineJoin = 'round';
      c.strokeStyle = '#10242a';
      c.strokeText(n, a * w, b * h + 9);
      c.fillStyle = '#f6ecd6';
      c.fillText(n, a * w, b * h + 9);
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
      ...CAMPS.map(([id, name, [x, z], [, light], what]) => {
        const b = document.createElement('button'),
          [u, v] = at(x, z);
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

  const wait = ms => new Promise(r => setTimeout(r, ms));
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
        // one more breath, so that what has just been built is drawn before you see it
        await wait(500);
      } finally {
        under.classList.remove('on');
        busy = false;
      }
      if (campAt(me.p.x, me.p.z) === id) snd.chord([4, 7, 9, 12], 0.05, 0.14);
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
