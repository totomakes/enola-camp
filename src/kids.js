// The kids you can be. One skeleton for all of them, moved by hand-written, eased motion: they walk and run near the ground, and hang from the light when it lifts them.
import * as THREE from 'three';
import { grab, bakedMat, BONES } from './pack3d.js';
import { U } from './world.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qt = () => new THREE.Quaternion(), damp = (k, dt) => 1 - Math.exp(-k * dt), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = t => { t = cl(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const WHO = [['wisp', 'The wisp'], ['cat', 'Masked kid'], ['fox', 'Fox kid'], ['gas', 'Gas mask kid']], TALL = { cat: 1.75, fox: 1.72, gas: 1.68 };
const UP = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 2], X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export function makeRig(P) {
  const J = P.joints.map(a => V(...a)), E = {}; for (const k in P.ends) E[k] = V(...P.ends[k]); const bones = Array.from({ length: BONES }, () => new THREE.Matrix4()), D = Array.from({ length: BONES }, Qt), at = Array.from({ length: BONES }, () => V()), one = V(1, 1, 1), t1 = V(), t2 = V(), t3 = V(), q1 = Qt(), m1 = new THREE.Matrix4();
  const dir = (a, b) => b.clone().sub(a).normalize(), bind = { 5: dir(J[5], J[6]), 6: dir(J[6], J[7]), 7: dir(J[7], E.tipL), 8: dir(J[8], J[9]), 9: dir(J[9], J[10]), 10: dir(J[10], E.tipR), 11: dir(J[11], J[12]), 12: dir(J[12], J[13]), 14: dir(J[14], J[15]), 15: dir(J[15], J[16]) };
  // feet turn as a whole: which way the toes point when standing level
  for (const [i, e] of [[13, 'toeL'], [16, 'toeR']]) { const d = E[e].clone().sub(J[i]); bind[i] = d.normalize(); } const flat = V(0, bind[16].y, Math.sqrt(1 - Math.min(.8, bind[16].y ** 2))).normalize();
  const ankle = Math.min(J[13].y, J[16].y) - P.lo[1], ground = P.lo[1], leg = { L: [J[11].distanceTo(J[12]), J[12].distanceTo(J[13])], R: [J[14].distanceTo(J[15]), J[15].distanceTo(J[16])] }, reach = Math.min(leg.L[0] + leg.L[1], leg.R[0] + leg.R[1]);
  const place = i => { const p = UP[i]; if (p < 0) return; at[i].copy(J[i]).sub(J[p]).applyQuaternion(D[p]).add(at[p]); }, aim = (i, d, base) => { t3.copy(d); if (base) t3.applyQuaternion(base); D[i].setFromUnitVectors(bind[i], t3.normalize()); };
  const bake = () => { for (let i = 0; i < BONES; i++) { t1.copy(J[i]).applyQuaternion(D[i]); bones[i].compose(t2.copy(at[i]).sub(t1), D[i], one); } };
  // two bones from hip to ankle, knee to the front
  const ik = (a, k, f, [l1, l2], goal, pole) => { place(a); t1.copy(goal).sub(at[a]); const L = cl(t1.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .999); t1.normalize(); const c = cl((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), s = Math.sqrt(1 - c * c); t2.copy(pole).addScaledVector(t1, -pole.dot(t1)).normalize(); const th = t1.clone().multiplyScalar(c).addScaledVector(t2, s), knee = at[a].clone().addScaledVector(th, l1), sh = at[a].clone().addScaledVector(t1, L).sub(knee).normalize(); aim(a, th); place(k); aim(k, sh); place(f); };
  const foot = Math.min(E.toeL.distanceTo(J[13]), E.toeR.distanceTo(J[16]));
  return { foot, bones, D, at, J, bind, flat, ankle, ground, leg, reach, place, aim, bake, ik, E };
}
// s: how fast it goes over the ground, 0 to 1. air: 0 standing, 1 hanging from the light. ph: steps so far. All of them already eased
export function poseKid(R, o) {
  const { D, at, J } = R, { s, air, ph, T, lean, rise, turn, head } = o, g = 1 - air, run = sm((s - .22) / .4), sw = Math.sin(ph), H = R.reach, br = Math.sin(T * 1.9), q = Qt(), e = new THREE.Euler(), rot = (i, x, y, z, base) => { D[i].setFromEuler(e.set(x, y, z, 'YXZ')); if (base) D[i].premultiply(base); };
  // the body rides over the standing leg in a walk, and springs from foot to foot in a run
  const F = o.feet, on = F ? [F[0].on, F[1].on] : [1, 1], side = (on[0] - on[1]) * g, walk = 1 - run, crouch = g * o.land * H * .3;
  at[0].copy(J[0]); at[0].y += g * (s * H * (mix(.035, .10, run) * Math.cos(2 * (ph - o.mid)) * (run > .5 ? -1 : 1) - mix(.05, .10, run)) * Math.min(1, s * 4) + (1 - s) * br * H * .008) + air * Math.sin(T * 1.7) * H * .05 - crouch;
  at[0].x += o.sway * H + g * (1 - Math.min(1, s * 5)) * Math.sin(T * .55) * H * .05;
  const goals = [0, 1].map(n => { const t = F && F[n], i = n ? -1 : 1, G = t ? V(t.x, t.y, t.z) : V(i * Math.abs(J[14].x), R.ground + R.ankle, 0), pt = t ? t.pitch : 0; if (pt > 0) { const fl = J[n ? 16 : 13].distanceTo(R.E[n ? 'toeR' : 'toeL']), y = R.flat.y, z = R.flat.z, c = Math.cos(pt), q = Math.sin(pt); G.y += fl * (y - y * c + z * q); G.z += fl * (z - z * c - y * q); } return G; }); // the heel turns about the toes, which stay put
  { let top = 1e9; if (F) for (let i = 0; i < 2; i++) if (F[i].on > .5) { const f = goals[i], L = R.reach * .995, d = Math.min(L * .78, Math.hypot(f.x - (i ? J[14].x : J[11].x) - at[0].x + J[0].x, f.z)); top = Math.min(top, f.y + Math.sqrt(L * L - d * d) + J[0].y - J[i ? 14 : 11].y); } const need = Math.min(0, top - at[0].y); R.sag = (R.sag || 0) + (need - (R.sag || 0)) * (need < (R.sag || 0) ? .45 : .2); at[0].y += R.sag * (1 - air); }
  rot(0, g * (.04 + s * .17 + o.push * .22) + air * (s * .62 + rise * .18) + o.land * g * .2, g * s * sw * -.15, g * (-o.sway * .55 - Math.sin(T * .55) * .02 * (1 - s)) - lean * (.1 + s * .2));
  R.place(1); rot(1, g * s * .04 + br * .012 - air * s * .1, g * s * sw * .12, g * o.sway * .5 + lean * .03, D[0]); R.place(2); rot(2, g * s * .02 + br * .022 - air * s * .12, g * s * sw * .30, g * o.sway * .45, D[1]); R.place(3);
  // the head stays level and looks where you look
  const face = q.setFromEuler(e.set(cl(head.x, -.5, .55) + br * .012 + air * s * .12, cl(head.y, -.75, .75), -lean * .05 + Math.sin(T * .7) * .015 * (1 - s), 'YXZ')).clone(); D[3].copy(D[2]).slerp(face, .5); R.place(4); D[4].copy(face); R.place(17); rot(17, o.pack * .22 - .02, 0, g * s * Math.cos(ph) * .03, D[2]);
  // arms swing against the legs, float out to the sides in the air, trail behind at speed
  for (const [a, f, h, side] of [[5, 6, 7, 1], [8, 9, 10, -1]]) {
    const swing = -side * sw * s * mix(.55, 1, run) * g, w = Math.sin(T * 2.1 + side) * .1, d = V(side * mix(.36, .22, run), -1, 0).normalize(), k = swing + br * .02 * (1 - s); d.applyAxisAngle(X, -k);
    const up = V(side * mix(1, .75, s), mix(-.2 + w - rise * .28, -.3 + w * .4, s), mix(.12, -.85, s)).normalize(); d.lerp(up, sm(air)).normalize(); if (o.wave > 0 && side < 0) d.lerp(V(-.75, .7, .1).normalize(), sm(o.wave)).normalize();
    R.place(a); R.aim(a, d, D[2]); R.place(f); const bend = g * (.22 + s * mix(.35, 1.05, run) + Math.max(0, k) * .3) + air * mix(.32, .12, s); const fd = d.clone().applyAxisAngle(X, -bend); fd.x -= side * g * .12; if (air > .01) fd.y += air * (1 - s) * .18; if (o.wave > 0 && side < 0) fd.lerp(V(-.25 + Math.sin(T * 9) * .35, 1, .1).normalize(), sm(o.wave));
    R.aim(f, fd.normalize(), D[2]); R.place(h); R.aim(h, fd.clone().addScaledVector(V(0, air * (w - rise * .2), 0), .8).normalize(), D[2]);
  }
  // legs: each foot is where the walk put it, on its own spot of ground; loose and trailing in the air
  for (const [a, k, f, side, off, n] of [[11, 12, 13, 'L', 0, 0], [14, 15, 16, 'R', Math.PI, 1]]) {
    const i = n ? -1 : 1, wide = Math.abs(J[14].x), t = F && F[n], pt = t ? t.pitch : 0, goal = goals[n];
    const kick = Math.sin(T * 2.4 + off) * (1 - s * .6), hip = at[0].clone(), hang = V(i * wide * .9, hip.y - H * mix(.86 - i * .05, .74, s) + kick * H * .05 - rise * H * .06, hip.z + mix(.05 + kick * .1 * H + i * .1 * H, -.62 * H, s)); goal.lerp(hang, sm(air));
    R.ik(a, k, f, R.leg[side], goal, V(i * .14, 0, 1).normalize()); const pitch = g * pt + air * mix(.55, 1.15, s); R.aim(f, V(i * .12, 0, 0).add(R.flat).normalize().applyAxisAngle(X, pitch));
  }
  R.bake();
}
const shade = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying vec2 q;void main(){float r=length(q);gl_FragColor=vec4(0.,.004,.006,k*pow(max(0.,1.-r),1.6));}' });
export const blot = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), shade()); m.renderOrder = 2; m.frustumCulled = false; return m; };
export function makeKids({ scene, W, compile, step = () => {} }) {
  const kids = {}, spot = blot(), st = { k: 0, s: 0, air: 0, ph: 0, y: null, face: 0, lean: 0, rise: 0, land: 0, pack: 0, pv: 0, wave: 0, vy: 0, was: 0, hx: 0, hy: 0, sway: 0, low: 0, wade: 0, push: 0, pv0: 0, mid: 0, cyc: 0, run: 0 }, feet = [0, 1].map(() => ({ x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0, fx: 0, fy: 0, fz: 0, on: 1, t: 1, pitch: 0, p0: 0, ty: 0, new: true })); spot.visible = false; scene.add(spot); let now = null, want = 'wisp', busy = false, big = 1, bighead = 0;
  const coming = {}, load = id => coming[id] ||= make(id).catch(e => { delete coming[id]; throw e; }); // asked for twice, made once
  async function make(id) { const P = await grab(id), R = makeRig(P), m = new THREE.Mesh(P.geo, bakedMat(P, { grit: 0, bones: R.bones, whole: true, pale: id === 'cat' ? .6 : 0 })), h = TALL[id] / (P.hi[1] - P.lo[1]); m.frustumCulled = false; m.visible = false; m.userData.always = true; scene.add(m); poseKid(R, { ...st, T: 0, head: { x: 0, y: 0 } }); feet.forEach(f => f.new = true); await compile(m); return kids[id] = { id, P, R, m, h }; }
  // One foot at a time. A foot that is down keeps its spot in the world until the body has passed over it; then it swings to where the next step will be needed.
  function gait(dt, me, k, u, v, low, up) {
    const R = k.R, H = R.reach * u, sf = Math.sin(st.face), cf = Math.cos(st.face), wide = Math.abs(R.J[14].x) * u, base = R.ground + R.ankle, floor = (x, z) => { const y = Math.max(W.heightAt(x, z), W.below(x, low + .5, z).y); return Math.abs(y - low) < .45 ? y : low; };
    const cad = Math.max(mix(1.25, 2.45, sm(v / 6.2)), v * .19 / (1.2 * H)), C = v / cad, Ls = Math.min(1.2 * H, .64 * C), d = cl(Ls / Math.max(C, .001), .19, .64), run = sm((.52 - d) / .2), go = v > .35 && !up; st.run = run; st.mid = Math.PI / 2 + d * Math.PI;
    if (go) st.cyc = (st.cyc + dt * cad) % 1; else if (up) st.cyc = 0; st.ph = st.cyc * TAU + Math.PI / 2; let sway = 0;
    const loc = f => { const x = f.wx - me.p.x, z = f.wz - me.p.z; f.x = (x * cf - z * sf) / u; f.z = (x * sf + z * cf) / u; f.y = base + (f.wy - st.y) / u; }, put = (f, lx, lz) => { f.wx = me.p.x + lx * cf + lz * sf; f.wz = me.p.z - lx * sf + lz * cf; f.wy = floor(f.wx, f.wz); };
    const far = f => Math.hypot(f.x * u - f.n * wide, f.z * u);
    feet.forEach((f, i) => {
      f.n = i ? -1 : 1; const q = feet[1 - i], tx = f.n * wide * mix(1, mix(.72, .42, run), cl(v / 1.5));
      if (f.new || up) { put(f, f.n * wide, i ? -.05 * H : .05 * H); loc(f); f.on = 1; f.t = 1; f.pitch *= 1 - damp(8, dt); f.new = false; return; }
      const x = (st.cyc + (i ? .5 : 0)) % 1, down = go ? x < d : f.t >= 1;
      const lift = () => { loc(f); f.on = 0; f.t = 0; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.p0 = f.pitch; f.x0 = go ? x : 0; };
      if (f.on) { loc(f); if (go ? !down || f.z * u < -Ls * .5 - .16 * H || far(f) > 1.05 * H : far(f) > .16 * H && q.on && far(f) >= far(q)) lift(); else {
          // the heel comes up as the body passes, the toes stay
          const u1 = go ? cl(x / d) : 0, want = go ? sm((u1 - .55) / .45) * mix(.62, .85, run) - (1 - sm(u1 / .22)) * mix(.32, .06, run) * cl(v / 1.2) : 0; f.pitch += (want - f.pitch) * damp(30, dt); } }
      if (!f.on) {
        const T1 = go ? (1 - d) / cad : .3; f.t = go ? Math.max(f.t, cl((x - Math.max(d, f.x0 > d ? f.x0 : d)) / Math.max(.05, 1 - Math.max(d, f.x0 > d ? f.x0 : d)))) : Math.min(1, f.t + dt / T1); if (go && x < d) f.t = 1;
        const lz = go ? Ls * .5 : 0, t = f.t, e = sm(t), m = -v * T1 / u * (go ? .30 : 0), t2 = t * t, t3 = t2 * t, wx = me.p.x + tx * cf + lz * sf, wz = me.p.z - tx * sf + lz * cf; if (t < .05 || !f.ty) f.ty = floor(wx, wz); f.ty += (floor(wx, wz) - f.ty) * damp(12, dt);
        f.x = mix(f.fx, tx / u, e); f.z = f.fz * (2 * t3 - 3 * t2 + 1) + m * (t3 - 2 * t2 + t) + lz / u * (3 * t2 - 2 * t3) + m * (t3 - t2); const a = Math.pow(t, mix(.9, .72, run)), hop = Math.sin(Math.PI * a) ** 1.3 * R.reach * (go ? mix(.17, .52, run) * cl(.4 + v / 3) : .13); f.y = mix(f.fy, base + (f.ty - st.y) / u, e) + hop;
        f.pitch = go ? mix(f.p0, mix(-.30, -.04, run) * cl(v / 1.2), sm((t - .15) / .8)) + Math.sin(Math.PI * cl(t * 1.5)) * mix(.12, .55, run) : f.p0 * (1 - e) + Math.sin(Math.PI * t) * .22;
        if (t >= 1) { f.on = 1; put(f, tx, go ? lz : 0); loc(f); f.ty = 0; step(f, v, run); }
      }
      sway += f.on ? f.n : 0;
    });
    const want = up ? 0 : sway * mix(.085, .03, run) * cl(v / 1.1 + (feet[0].on && feet[1].on ? 0 : .6)); st.sway += (want - st.sway) * damp(9, dt);
  }
  return {
    st, feetAt: feet, spot, get id() { return want; }, get on() { return !!now; }, get busy() { return busy; }, get kid() { return now; }, set size(v) { big = v; }, get size() { return big; }, set head(v) { bighead = v; }, get head() { return bighead; }, wave() { st.wave = 1.6; },
    async be(id) { want = id; if (id === 'wisp') { if (now) now.m.visible = false; now = null; spot.visible = false; return true; } busy = true; try { const k = await load(id); if (want !== id) return false; if (now) now.m.visible = false; now = k; st.y = null; st.k = 0; feet.forEach(f => f.new = true); return true; } catch { if (want === id) want = now ? now.id : 'wisp'; return false; } finally { busy = false; } },
    hide() { if (now) now.m.visible = false; spot.visible = false; }, get floor() { return now ? TALL[now.id] * big * .62 : .5; }, get tall() { return now ? TALL[now.id] * big : 0; }, get feet() { return st.y; }, get face() { return st.face; },
    // me: where the light is. The feet stay on the ground while the light is low, and leave it when it climbs
    tick(dt, T, me, shown, look) {
      if (!now) return; const k = now, gh = W.heightAt(me.p.x, me.p.z), wade = gh < -.05 && gh > -.9, f = wade ? Math.max(gh, -.5) : Math.max(0, gh), u = k.h * big, tall = TALL[k.id] * big, wet = gh < -.05, sole = me.p.y - (wade ? tall * .62 : Math.max(.55, tall * .62)), low = Math.max(f, W.below(me.p.x, me.p.y + .1, me.p.z).y), firm = !wet || wade || low > .1, to = firm && sole < low + .16 ? low : Math.max(sole, low + (wet ? .22 : 0)); if (st.y === null || Math.abs(st.y - to) > 6) st.y = to; st.low = low; st.firm = firm; st.wade += ((wade && low < .05 && !(st.air > .5) ? -low : 0) - st.wade) * damp(6, dt); const was = st.y; st.y += (to - st.y) * damp(16, dt);
      const up = firm && sole < low + .22 ? 0 : 1; if (st.air > .6 && !up) st.land = cl(st.land + .5 + Math.max(0, -me.v.y) * .06); st.air += (up - st.air) * damp(up ? 5 : 9, dt); st.land += -st.land * damp(6, dt);
      const v = Math.hypot(me.v.x, me.v.z), s = cl(v / 7); st.s += (s - st.s) * damp(9, dt); st.push += (cl((v - st.pv0) / Math.max(dt, .001) / 22, -1, 1) - st.push) * damp(5, dt); st.pv0 = v; st.rise += (cl(me.v.y / 7, -1, 1) - st.rise) * damp(5, dt); const vy = (st.y - was) / Math.max(dt, .001); st.pv += ((vy - st.vy) * .5 - st.pack * 60 - st.pv * 7) * dt; st.vy = vy; st.pack = cl(st.pack + st.pv * dt, -1, 1); st.wave = Math.max(0, st.wave - dt);
      if (v > .5) { const a = Math.atan2(me.v.x, me.v.z), d = Math.atan2(Math.sin(a - st.face), Math.cos(a - st.face)); st.face += d * damp(9, dt); st.lean += (cl(d, -1, 1) * s - st.lean) * damp(6, dt); } else st.lean += -st.lean * damp(6, dt);
      { const a = look.yaw + Math.PI, d = Math.atan2(Math.sin(a - st.face), Math.cos(a - st.face)), c = Math.abs(d) < 1.9 ? cl(d, -.75, .75) : 0; st.hy += (c - st.hy) * damp(4, dt); st.hx += (-look.pitch * .55 - st.hx) * damp(4, dt); }
      gait(dt, me, k, u, v, low, up); st.k += (1 - st.k) * damp(5, dt); poseKid(k.R, { feet, mid: st.mid, sway: st.sway, push: st.push, run: st.run, s: st.s, air: sm(st.air), ph: st.ph, T, lean: st.lean, rise: st.rise, land: st.land, pack: st.pack, wave: Math.min(1, st.wave * 2), head: { x: st.hx, y: st.hy } });
      if (bighead) { const b = k.R.bones[4], a = k.R.at[4], z = 1 + bighead; b.premultiply(new THREE.Matrix4().makeTranslation(a.x, a.y, a.z).scale(V(z, z, z)).multiply(new THREE.Matrix4().makeTranslation(-a.x, -a.y, -a.z))); }
      k.m.visible = shown; k.m.position.set(me.p.x, st.y - k.P.lo[1] * u, me.p.z); k.m.rotation.y = st.face; k.m.scale.setScalar(u * (.6 + .4 * sm(st.k)));
      const hgt = st.y - low; spot.visible = shown && hgt < 6 && !wet; spot.position.set(me.p.x, low + .04, me.p.z); spot.scale.setScalar((.62 + hgt * .16) * big); spot.material.uniforms.k.value = .62 * Math.exp(-hgt * .5) * sm(st.k);
      return tall;
    }
  };
}
