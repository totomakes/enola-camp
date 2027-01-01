// Keeps the game within what the computer can do. It starts light, times the graphics chip, and only then turns things up.
// Nothing big is ever sent in one go, and no new picture is sent while two are still waiting, so the browser always gets its turn.
import { Frustum, Matrix4, Sphere, StaticDrawUsage, Vector3 } from 'three';
export const Q = {
  level: 9,
  top: 9,
  cap: 9,
  far: 999,
  fade: 1,
  all: false,
  ms: 0,
  base: 0,
  slow: false,
  pin: false,
  waiting: 0,
  // phones: the shortest time between two pictures, in ms. A phone that draws as fast as it can never cools down. 0: as fast as the screen asks
  gap: 0
};
// what each step up brings: sharpness (0 to 1 between the least and the most), smooth edges, glow, how far small plants are drawn, how near leaves are real
const TOUCH = matchMedia('(pointer: coarse)').matches;
// a computer is never drawn below its screen's own sharpness, and always with smoothed edges: seeing less far saves far more and shows far less
export const STEPS = [
  { sharp: 0, edges: TOUCH ? 0 : 2, glow: false, far: 24, fade: 0.35 },
  { sharp: 0.3, edges: TOUCH ? 0 : 2, glow: true, far: TOUCH ? 44 : 38, fade: 0.6 },
  { sharp: 0.5, edges: TOUCH ? 4 : 2, glow: true, far: TOUCH ? 90 : 62, fade: TOUCH ? 1 : 0.8 },
  // on phones what stands further than this is lost in the mist anyway, and costs a quarter of the work
  { sharp: 0.75, edges: 4, glow: true, far: TOUCH ? 90 : 110, fade: 1 },
  { sharp: 1, edges: 4, glow: true, far: TOUCH ? 90 : 999, fade: 1 },
  // computers only: real reflections, lit mist, soft shade in corners. See real.js
  { sharp: 1, edges: 4, glow: true, far: 999, fade: 1, real: true }
];
export const TOP = TOUCH ? 4 : 5;
const rest = ms => new Promise(r => setTimeout(r, ms));

// calls back with how long the graphics chip needed for everything sent so far, without ever holding up the page
export function after(gl, fn) {
  const t = performance.now(),
    s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!s) return void setTimeout(fn, 0, 0);
  const look = () => {
    if (!gl.isContextLost()) {
      if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED)
        return void setTimeout(look, performance.now() - t > 60 ? 12 : TOUCH ? 4 : 1);
      gl.deleteSync(s);
    }
    fn(performance.now() - t);
  };
  setTimeout(look, 0);
}
export const drawn = renderer => new Promise(r => after(renderer.getContext(), r));

// draws a long list a little at a time. Small helpings first; bigger ones only when the last was quick. Stops after `most` milliseconds
export async function helpings(renderer, list, weigh, draw, most = 9000, tell = () => {}) {
  const t0 = performance.now();
  let size = 60000,
    i = 0;
  while (i < list.length && performance.now() - t0 < most) {
    const part = [];
    let sum = 0;
    while (i < list.length && part.length < 160 && (!part.length || sum + weigh(list[i]) <= size)) {
      sum += weigh(list[i]);
      part.push(list[i++]);
    }
    const c = performance.now();
    draw(part);
    const ms = performance.now() - c + (await drawn(renderer));
    await tell(i / list.length);
    if (ms < 24) size = Math.min(size * 2, 2.5e6);
    else if (ms > 90) {
      size = Math.max(size / 2, 15000);
      await rest(Math.min(ms * 0.5, 250));
    }
  }
  return i;
}

// climbs from the lightest step while pictures come back quickly. `set` applies a step, `draw` draws one picture
export async function climb(renderer, set, draw, tell) {
  // asking and hearing back takes a moment even when nothing is drawn: that is not the graphics chip's fault
  Q.base = 1e9;
  for (let i = 0; i < 4; i++) Q.base = Math.min(Q.base, await drawn(renderer));
  Q.base = Math.min(Q.base, 25);
  // one picture first, to be safe; then a short run of them, since a chip that dozes between single pictures looks slower than it is
  const time = async () => {
    let one = 1e9;
    for (let i = 0; i < 3; i++) {
      const c = performance.now();
      draw();
      one = Math.min(one, performance.now() - c + (await drawn(renderer)) - Q.base);
      if (i && one > 45) return one;
    }
    const c = performance.now();
    for (let i = 0; i < 6; i++) draw();
    await drawn(renderer);
    return Math.min(one, (performance.now() - c - Q.base) / 6);
  };
  let n = 0;
  set(0);
  let ms = await time();
  await tell(0);
  while (n < TOP && ms < 14.5) {
    set(n + 1);
    const next = await time();
    if (next > 17) {
      set(n);
      break;
    }
    n++;
    ms = next;
    await tell(n / TOP);
  }
  Q.ms = ms;
  return n;
}

// while you play: gives way at once when pictures come late, even very late ones, and takes a step back up only after a calm while
export function keeper(set) {
  let t0 = 0,
    n = 0,
    busy = 0,
    calm = 0,
    late = 0,
    rose = -1e9,
    shut = 0,
    hot = 0;
  return {
    clear() {
      t0 = n = busy = calm = late = hot = 0;
    },
    seen(now, work) {
      work = Math.max(0, work - Q.base);
      if (Q.pin) return;
      if (!t0) {
        t0 = now;
        return;
      }
      n++;
      busy += work;
      const span = now - t0;
      if (span < 1100 && !(n >= 3 && span / n > 150)) return;
      if (n < 3 && span < 2500) return;
      const each = span / n,
        w = busy / n;
      t0 = now;
      n = busy = 0;
      // on phones the chip should rest for about half of the time. Pictures on time are not enough: one that only just keeps up runs hot and empties the battery
      if (Q.gap && each < Q.gap * 1.45) {
        late = 0;
        calm = w < Q.gap * 0.27 ? calm + span : 0;
        hot = w > Q.gap * 0.52 ? hot + span : 0;
        if (hot > 4000 && Q.level > 2) {
          hot = 0;
          Q.top = Q.level - 1;
          shut = now;
          set(Q.level - 1);
        } else if (calm > 6000 && Q.level < Math.min(Q.top, Q.cap, TOP)) {
          calm = 0;
          rose = now;
          set(Q.level + 1);
        }
        if (Q.top < 9 && now - shut > 120000) Q.top = 9;
        return;
      }
      hot = 0;
      // a screen or a battery saver that simply runs at a lower rate is no reason to make the game plainer
      if (each > 24 && w > each * 0.45) {
        calm = 0;
        if ((++late > 1 || each > 160) && Q.level > 0) {
          late = 0;
          if (now - rose < 15000) {
            Q.top = Q.level - 1;
            shut = now;
          }
          set(Math.max(0, Q.level - (each > 140 ? 4 : each > 55 ? 2 : 1)));
        }
      } else if (each < 19) {
        late = 0;
        calm += span;
        /* a step that was too much once may be fine a minute later */ if (Q.top < 9 && now - shut > 60000) Q.top = 9;
        if (calm > 6000 && Q.level < Math.min(Q.top, Q.cap, TOP)) {
          calm = 0;
          rose = now;
          set(Q.level + 1);
        }
      } else calm = late = 0;
    }
  };
}

// on the lighter steps, things far away are left out until you come closer: plants first, then what they grow on, landmarks last, so nothing is ever left hanging.
// They move to a layer the camera does not look at, so whoever shows and hides them for other reasons is not disturbed
export function distances(scene, cam, each) {
  if (each) patches(scene);
  const list = [];
  scene.traverse(o => {
    const g = o.geometry;
    if (!(o.isMesh || o.isLine) || !o.frustumCulled || !g || o.userData.always) return;
    if (o.isInstancedMesh) {
      if (!o.boundingSphere) o.computeBoundingSphere();
    } else if (!g.boundingSphere) g.computeBoundingSphere();
    const s = o.isInstancedMesh ? o.boundingSphere : g.boundingSphere;
    if (s && s.radius < 60) list.push([o, s, s.center.clone()]);
  });
  let plain = true,
    was = -1;
  const at = cam.position.clone().setScalar(1e9),
    sort = () => {
      if (Q.far > 900) {
        if (!plain) for (const [o] of list) o.layers.set(0);
        plain = true;
        return;
      }
      const e = cam.position;
      if (!plain && was === Q.far && e.distanceToSquared(at) < 1) return;
      plain = false;
      was = Q.far;
      at.copy(e);
      for (const [o, s, c] of list) {
        c.copy(s.center).applyMatrix4(o.matrixWorld);
        const r = s.radius * o.matrixWorld.getMaxScaleOnAxis();
        o.layers.set(e.distanceTo(c) - r < Q.far * (o.userData.plant ? 1.3 : 2 + Math.min(r, 9) * 0.2) ? 0 : 1);
      }
    };
  return () => {
    sort();
    cam.updateMatrixWorld();
    trim(cam);
    if (each) pick(cam.position);
  };
}

// seed clocks everywhere, and animals on phones, are many copies of one shape. Only the ones in view, and big enough to see, are handed to the graphics chip.
// `more` are values each copy carries along, `reach` is how far a shape's joints can carry it past its own size, `from` and `to` are the distances, in metres, between which it is drawn
const crowds = [],
  ball = new Sphere(),
  view = new Frustum(),
  vm = new Matrix4(),
  eye = new Vector3();
export function crowd(mesh, n, more = [], { reach = 1.6, plant = false, from = 0, to = 1e9, tiny = 0 } = {}) {
  const g = mesh.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const c = {
    mesh,
    n,
    at: new Float32Array(n * 16),
    more: more.map(a => [a, new Float32Array(a.array.length)]),
    r: g.boundingSphere.center.length() + g.boundingSphere.radius,
    reach,
    plant,
    from,
    to,
    tiny
  };
  crowds.push(c);
  return c;
}
// the same for things that stand still in groups: a group reaches far beyond the screen, so each copy is asked for itself. Sent again only when the answer changes
const groups = [],
  mid = new Vector3();
function patches(scene) {
  scene.updateMatrixWorld();
  scene.traverse(o => {
    const g = o.geometry;
    if (
      !o.isInstancedMesh ||
      !o.frustumCulled ||
      o.count < 2 ||
      o.count > 200 ||
      o.instanceMatrix.usage !== StaticDrawUsage ||
      !g.boundingSphere ||
      o.matrixWorld.elements.some((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) > 1e-6)
    )
      return;
    if (((g.index ? g.index.count : g.attributes.position.count) / 3) * o.count < 2500) return;
    const at = o.instanceMatrix.array.slice(0, o.count * 16),
      list = [];
    for (let i = 0; i < o.count; i++) {
      const j = i * 16,
        s = Math.hypot(at[j], at[j + 1], at[j + 2]);
      mid.copy(g.boundingSphere.center).applyMatrix4(vm.fromArray(at, j));
      list.push([mid.x, mid.y, mid.z, g.boundingSphere.radius * s, j]);
    }
    groups.push({ o, at, list, was: new Uint8Array(o.count).fill(1), now: new Uint8Array(o.count) });
  });
}
function pick(e) {
  for (const { o, at, list, was, now } of groups) {
    if (o.layers.mask !== 1 || !view.intersectsSphere(o.boundingSphere)) continue;
    let same = true;
    for (let i = 0; i < list.length; i++) {
      const [x, y, z, r] = list[i];
      let on = 1;
      if (
        Q.far < 900 &&
        Math.hypot(x - e.x, y - e.y, z - e.z) - r > Q.far * (o.userData.plant ? 1.3 : 2 + Math.min(r, 9) * 0.2)
      )
        on = 0;
      else {
        ball.center.set(x, y, z);
        ball.radius = r + 1.5;
        if (!view.intersectsSphere(ball)) on = 0;
      }
      now[i] = on;
      if (on !== was[i]) same = false;
    }
    if (same) continue;
    let k = 0;
    const m = o.instanceMatrix.array;
    for (let i = 0; i < list.length; i++) {
      was[i] = now[i];
      if (now[i]) {
        const j = i * 16;
        for (let q = 0; q < 16; q++) m[k * 16 + q] = at[j + q];
        k++;
      }
    }
    o.count = k;
    if (k) {
      o.instanceMatrix.clearUpdateRanges();
      o.instanceMatrix.addUpdateRange(0, k * 16);
      o.instanceMatrix.needsUpdate = true;
    }
  }
}
export const inView = (s, far) => view.intersectsSphere(s) && s.center.distanceTo(eye) < far;
function trim(cam) {
  eye.copy(cam.position);
  view.setFromProjectionMatrix(vm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const e = cam.position,
    tiny = Q.far > 900 || TOP > 4 ? 0.002 : 0.004;
  for (const c of crowds) {
    const m = c.mesh.instanceMatrix.array,
      a = c.at;
    let k = 0;
    for (let i = 0; i < c.n; i++) {
      const j = i * 16,
        s = Math.hypot(a[j], a[j + 1], a[j + 2]),
        r = c.r * s;
      if (r < 0.002) continue;
      const d = Math.hypot(a[j + 12] - e.x, a[j + 13] - e.y, a[j + 14] - e.z);
      if (r < d * Math.max(tiny, c.tiny) || d < c.from || d >= c.to || (c.plant && d > Q.far * 1.3)) continue;
      ball.center.set(a[j + 12], a[j + 13], a[j + 14]);
      ball.radius = r * c.reach;
      if (!view.intersectsSphere(ball)) continue;
      for (let q = 0; q < 16; q++) m[k * 16 + q] = a[j + q];
      for (const [to, src] of c.more) for (let q = 0; q < 4; q++) to.array[k * 4 + q] = src[i * 4 + q];
      k++;
    }
    c.mesh.count = k;
    c.mesh.visible = k > 0;
    if (k)
      for (const [b, w] of [[c.mesh.instanceMatrix, 16], ...c.more.map(q => [q[0], 4])]) {
        b.clearUpdateRanges();
        b.addUpdateRange(0, k * w);
        b.needsUpdate = true;
      }
  }
}
