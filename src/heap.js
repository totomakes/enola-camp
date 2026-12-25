// the outline of the pile of caps in Enola's stash
const cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => (t = cl(t, 0, 1), t * t * (3 - 2 * t));
export const ROOM = { x: 2, z: 1.8, h: 3.1 };
// how high the pile stands at a point, in the room's own space; under -.5 there is nothing
export function heap(x, z) {
  const { x: X, z: Z, h: H } = ROOM, w = Math.sin(x * 3.1 + z * 2.2) * .05 + Math.sin(x * 5.3 - z * 4.1) * .03;
  if (Math.abs(x) < X && Math.abs(z) < Z) { const d = Math.max(0, 1 - (x / 2.15) ** 2) * Math.max(0, 1 - ((z - .25) / 1.95) ** 2), top = H - .06 + d * 1.05 + w; return z < -.8 ? Math.max(H + .1, H + .1 + (top - H - .1) * sm((z + 1.35) / .55)) - (z < -1.4 ? 9 : 0) : top; }
  const f = 1 - Math.hypot((x + .25) / 1.25, (z - Z) / 1.05) / 1.85, r = 1 - Math.hypot((x - X) / 1.0, (z - .75) / 1.2) / 1.55, a = z > Z - .01 && f > 0 ? 1.35 * f ** 1.25 : 0, b = x > X - .01 && r > 0 ? 1.2 * r ** 1.25 : 0, s = Math.max(a, b);
  return s > 0 ? s + w * Math.min(1, s * 3) : -1;
}
