// Keeps the game within what the computer can do. It starts light, times the graphics chip, and only then turns things up.
// Nothing big is ever sent in one go, and no new picture is sent while two are still waiting, so the browser always gets its turn.
export const Q = { level: 9, top: 9, far: 999, fade: 1, all: false, ms: 0, base: 0, slow: false, pin: false, waiting: 0 };
// what each step up brings: sharpness (0 to 1 between the least and the most), smooth edges, glow, how far small plants are drawn, how near leaves are real
export const STEPS = [{ sharp: 0, edges: 0, glow: false, far: 24, fade: .35 }, { sharp: .3, edges: 0, glow: true, far: 44, fade: .6 }, { sharp: .5, edges: 4, glow: true, far: 90, fade: 1 }, { sharp: .75, edges: 4, glow: true, far: 999, fade: 1 }, { sharp: 1, edges: 4, glow: true, far: 999, fade: 1 }];
const rest = ms => new Promise(r => setTimeout(r, ms));

// calls back with how long the graphics chip needed for everything sent so far, without ever holding up the page
export function after(gl, fn) {
  const t = performance.now(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); if (!s) return void setTimeout(fn, 0, 0);
  const look = () => { if (!gl.isContextLost()) { if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) return void setTimeout(look, performance.now() - t > 60 ? 12 : 1); gl.deleteSync(s); } fn(performance.now() - t); }; setTimeout(look, 0);
}
export const drawn = renderer => new Promise(r => after(renderer.getContext(), r));

// draws a long list a little at a time. Small helpings first; bigger ones only when the last was quick. Stops after `most` milliseconds
export async function helpings(renderer, list, weigh, draw, most = 9000, tell = () => {}) {
  const t0 = performance.now(); let size = 60000, i = 0;
  while (i < list.length && performance.now() - t0 < most) {
    const part = []; let sum = 0; while (i < list.length && part.length < 160 && (!part.length || sum + weigh(list[i]) <= size)) { sum += weigh(list[i]); part.push(list[i++]); }
    const c = performance.now(); draw(part); const ms = performance.now() - c + await drawn(renderer); await tell(i / list.length);
    if (ms < 24) size = Math.min(size * 2, 2.5e6); else if (ms > 90) { size = Math.max(size / 2, 15000); await rest(Math.min(ms * .5, 250)); }
  }
  return i;
}

// climbs from the lightest step while pictures come back quickly. `set` applies a step, `draw` draws one picture
export async function climb(renderer, set, draw, tell) {
  // asking and hearing back takes a moment even when nothing is drawn: that is not the graphics chip's fault
  Q.base = 1e9; for (let i = 0; i < 4; i++) Q.base = Math.min(Q.base, await drawn(renderer)); Q.base = Math.min(Q.base, 25);
  // one picture first, to be safe; then a short run of them, since a chip that dozes between single pictures looks slower than it is
  const time = async () => { let one = 1e9; for (let i = 0; i < 3; i++) { const c = performance.now(); draw(); one = Math.min(one, performance.now() - c + await drawn(renderer) - Q.base); if (i && one > 45) return one; } const c = performance.now(); for (let i = 0; i < 6; i++) draw(); await drawn(renderer); return Math.min(one, (performance.now() - c - Q.base) / 6); };
  let n = 0; set(0); let ms = await time(); await tell(0); while (n < STEPS.length - 1 && ms < 14.5) { set(n + 1); const next = await time(); if (next > 17) { set(n); break; } n++; ms = next; await tell(n / 4); } Q.ms = ms; return n;
}

// while you play: gives way at once when pictures come late, even very late ones, and takes a step back up only after a calm while
export function keeper(set) {
  let t0 = 0, n = 0, busy = 0, calm = 0, late = 0, rose = -1e9;
  return {
    clear() { t0 = n = busy = calm = late = 0; },
    seen(now, work) {
      work = Math.max(0, work - Q.base); if (Q.pin) return; if (!t0) { t0 = now; return; } n++; busy += work; const span = now - t0; if (span < 1100 && !(n >= 3 && span / n > 150)) return; if (n < 3 && span < 2500) return;
      const each = span / n, w = busy / n; t0 = now; n = busy = 0;
      // a screen or a battery saver that simply runs at a lower rate is no reason to make the game plainer
      if (each > 24 && w > each * .45) { calm = 0; if ((++late > 1 || each > 80) && Q.level > 0) { late = 0; if (now - rose < 15000) Q.top = Q.level - 1; set(Math.max(0, Q.level - (each > 140 ? 4 : each > 55 ? 2 : 1))); } }
      else if (each < 19) { late = 0; calm += span; if (calm > 6000 && Q.level < Math.min(Q.top, STEPS.length - 1)) { calm = 0; rose = now; set(Q.level + 1); } } else calm = late = 0;
    }
  };
}

// on the lighter steps, things far away are left out until you come closer: plants first, then what they grow on, landmarks last, so nothing is ever left hanging.
// They move to a layer the camera does not look at, so whoever shows and hides them for other reasons is not disturbed
export function distances(scene, cam) {
  const list = []; scene.traverse(o => { const g = o.geometry; if (!(o.isMesh || o.isLine) || !o.frustumCulled || !g) return; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); } else if (!g.boundingSphere) g.computeBoundingSphere(); const s = o.isInstancedMesh ? o.boundingSphere : g.boundingSphere; if (s && s.radius < 60) list.push([o, s, s.center.clone()]); });
  let plain = true, was = -1; const at = cam.position.clone().setScalar(1e9); return () => {
    if (Q.far > 900) { if (!plain) for (const [o] of list) o.layers.set(0); plain = true; return; } const e = cam.position; if (!plain && was === Q.far && e.distanceToSquared(at) < 1) return; plain = false; was = Q.far; at.copy(e);
    for (const [o, s, c] of list) { c.copy(s.center).applyMatrix4(o.matrixWorld); const r = s.radius * o.matrixWorld.getMaxScaleOnAxis(); o.layers.set(e.distanceTo(c) - r < Q.far * (o.userData.plant ? 1.3 : 2 + Math.min(r, 9) * .2) ? 0 : 1); } };
}
