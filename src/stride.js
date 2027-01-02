// How he steps. Recorded legs never fit a kid with short legs and big shoes: the feet slide, the knees snap straight or never straighten.
// So the step is drawn from the floor up, for legs and soles of his own length: what touches the ground goes back exactly as fast as he goes on,
// the heel comes down first, he rolls over the ball, and the free foot is carried forward without a corner anywhere.
import * as THREE from 'three';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = x => ((x = cl(x)), x * x * x * (x * (x * 6 - 15) + 10)),
  mix = (a, b, k) => a + (b - a) * k,
  soft = (x, w) => (x > w * 20 ? x : w * Math.log(1 + Math.exp(x / w))); // max(0, x) with a round corner
// R: the rig. sole: heel, ball and tip of the shoe, front to back, in the rig's units
export function makeStride(R, sole) {
  const L = R.reach,
    [l1, l2] = R.leg.L,
    ja = R.J[13],
    fy = R.ground - ja.y,
    H0 = [fy, sole.heel - ja.z],
    B0 = [fy, sole.ball - ja.z],
    T0 = [fy, sole.tip - ja.z],
    // turned toes down by a
    rot = ([y, z], a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  // q: how many more and shorter steps than on the flat
  const plan = (s, q = 1) => {
    const r = sm((s - 2.9) / 2.6), // 0 walks, 1 runs
      steps = mix(0.69 * Math.sqrt(Math.max(0.15, s)), 1.3 + 0.033 * s, r) * q,
      S = (s * L) / steps,
      slow = cl(s / 1.6);
    return { s, r, steps, S, slow, D: mix(0.61, cl((1.2 * L) / S, 0.17, 0.4), r) };
  };
  const pitch = (p, u) =>
    -mix(0.22 * p.slow, 0.06, p.r) * (1 - sm(u / 0.3)) +
    mix(0.58 * mix(0.6, 1, p.slow), 0.72, p.r) * Math.pow(cl((u - 0.45) / 0.55), 2);
  // the ankle while the foot is down: [height, forward of the hip, toes down]
  const down = (p, x) => {
    const u = x / p.D,
      a = pitch(p, u),
      h = rot(H0, a),
      b = rot(B0, a),
      // flat on the ground the ankle would be here
      z = p.S * (p.D * mix(0.4, 0.24, p.r) - x),
      w = a < 0 ? [H0, h] : [B0, b];
    return [ja.y - R.ground + w[0][0] - w[1][0], z + w[0][1] - w[1][1], a];
  };
  // tilt of the shin, + when the foot is behind the knee. h: how high the hip is
  const shin = (h, y, z) => {
    const dy = h - y,
      d = cl(Math.hypot(dy, z), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.999),
      c = cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1),
      th = Math.atan2(z, dy) + Math.acos(c); // thigh, + forward
    return Math.atan2(l1 * Math.sin(th) - z, dy - l1 * Math.cos(th));
  };
  const lift = (p, x) =>
    p.h +
    (p.r < 1 ? (1 - p.r) * (0.008 + 0.008 * p.slow) * L * Math.cos(4 * Math.PI * (x - p.D / 2)) : 0) -
    p.r * 0.035 * L * Math.cos(4 * Math.PI * (x - p.D / 2));
  const E = 1e-3;
  const path = (p, x) => {
    if (x < p.D) return down(p, x);
    const a = down(p, p.D - E),
      a1 = down(p, p.D - 2 * E),
      b = down(p, 0),
      b1 = down(p, E),
      W = 1 - p.D,
      t = (x - p.D) / W,
      t2 = t * t,
      t3 = t2 * t,
      her = (i, k = 1) =>
        a[i] * (2 * t3 - 3 * t2 + 1) +
        ((a[i] - a1[i]) / E) * W * k * (t3 - 2 * t2 + t) +
        b[i] * (3 * t2 - 2 * t3) +
        ((b1[i] - b[i]) / E) * W * k * (t3 - t2),
      q = mix(1.7, 1.5, p.r),
      q1 = mix(2.6, 1.9, p.r),
      top = q / (q + q1),
      bump = (Math.pow(t, q) * Math.pow(1 - t, q1)) / (Math.pow(top, q) * Math.pow(1 - top, q1)),
      z = her(1, mix(0.8, 0.22, p.r)),
      h = lift(p, x);
    let y = her(0, 0.5) + bump * mix(0, 0.27 + 0.009 * Math.min(p.s, 12), p.r) * L;
    // the ankle turns from where it was to where it will be, past an easy middle: the foot hangs on the shin as a foot does
    const sa = a[2] - shin(lift(p, p.D), a[0], a[1]),
      sb = b[2] - shin(lift(p, 1), b[0], b[1]),
      k = sm(t / mix(0.42, 0.55, p.r)),
      k1 = sm((t - 0.4) / 0.6),
      an = mix(mix(sa, mix(-0.42, 0.42, p.r), k), sb, k1),
      tilt = y => shin(h, y, z) + an;
    let g = tilt(y);
    // nothing of the shoe scrapes the floor on the way
    for (let i = 0; i < 3; i++) {
      const low = Math.min(rot(H0, g)[0], rot(B0, g)[0], rot(T0, g * mix(0.3, 0.75, sm(t / 0.8)))[0]),
        want = (mix(0.025, 0.1, p.r) * L * Math.sin(Math.PI * t) - y - low) * sm(t / 0.25) * sm((1 - t) / 0.25);
      y += soft(want, 0.006 * L);
      g = tilt(y);
    }
    return [y, z, g];
  };
  // as tall as the legs allow: never quite straight, and never a squat
  const tall = [];
  for (let i = 0; i <= 32; i++) {
    const p = plan(i / 2);
    let h = mix(0.985, 0.95, p.r) * L + ja.y - R.ground;
    for (let n = 0; n < 40; n++) {
      p.h = h;
      let far = 0;
      for (let k = 0; k < 40; k++) {
        // (a runner pushes off with a leg that is nearly straight, and lands on one that is not)
        const x = k / 40,
          [y, z] = path(p, x);
        far = Math.max(
          far,
          Math.hypot(lift(p, x) - y, z) / (x > p.D * 0.6 && x < p.D + 0.2 ? 0.985 : mix(0.99, 0.95, p.r))
        );
      }
      if (far <= L) break;
      h -= 0.006 * L;
    }
    tall.push(h);
  }
  for (let n = 0; n < 2; n++) for (let i = 1; i < 32; i++) tall[i] = (tall[i - 1] + 2 * tall[i] + tall[i + 1]) / 4;
  return {
    L,
    at(s, q) {
      const p = plan(s, q),
        i = cl(s * 2, 0, 31.999),
        k = Math.floor(i);
      p.h = mix(tall[k], tall[k + 1], i - k);
      return p;
    },
    path,
    lift,
    // the hips go a little from side to side, and lean on ahead at speed; the feet come nearer to the middle the faster he goes
    side: p => mix(0.028, 0.012, p.r) * p.slow,
    ahead: p => 0.02 * p.r,
    wide: p => Math.abs(ja.x) * mix(0.84, 0.62, p.r),
    // for a look from outside: hip, knee and ankle in degrees
    look(p, x) {
      const [y, z, g] = path(p, x),
        h = lift(p, x),
        d = Math.hypot(h - y, z),
        b = shin(h, y, z),
        ky = y + l2 * Math.cos(b),
        kz = z + l2 * Math.sin(b);
      return [Math.atan2(kz, h - ky), Math.atan2(kz, h - ky) + b, b - g, d / L, y, z, g, h / L].map((v, i) =>
        i < 3 || i === 6 ? v * 57.3 : v
      );
    }
  };
}
