// the outline of the pile of caps in Enola's stash
const cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => (t = cl(t, 0, 1), t * t * (3 - 2 * t));
export const ROOM = { x: 2, z: 1.8, h: 3.1 };
// how high the pile stands at a point, in the room's own space; under -.5 there is nothing
export function heap(x, z) {
  const { x: X, z: Z, h: H } = ROOM, w = Math.sin(x * 3.1 + z * 2.2) * .05 + Math.sin(x * 5.3 - z * 4.1) * .03;
  if (Math.abs(x) < X && Math.abs(z) < Z) return H + .16 + Math.max(0, 1 - (x / 2.1) ** 2) ** .8 * Math.max(0, 1 - (z / 1.9) ** 2) ** .8 * 1.15 + w - .34 * (1 - sm(Math.min(X - Math.abs(x), Z - Math.abs(z)) / .5));
  const f = 1 - Math.hypot((x + .25) / 1.25, (z - Z) / 1.05) / 1.85, r = 1 - Math.hypot((x - X) / 1.0, (z - .75) / 1.2) / 1.55, a = z > Z - .01 && f > 0 ? 1.35 * f ** 1.25 : 0, b = x > X - .01 && r > 0 ? 1.2 * r ** 1.25 : 0, s = Math.max(a, b);
  return s > 0 ? s + w * Math.min(1, s * 3) : -1;
}

// the hole in the side wall: [along the wall, up]
export const BURST = [[-1.35, .02], [-1.2, .55], [-1.42, .9], [-1.05, 1.35], [-.95, 1.72], [-.55, 1.62], [-.3, 1.95], [.05, 1.7], [.2, 1.25], [.12, .8], [.38, .45], [.3, .02]];
