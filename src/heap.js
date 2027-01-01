// the outline of the pile of caps in Enola's stash
const cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  sm = t => ((t = cl(t, 0, 1)), t * t * (3 - 2 * t));
export const ROOM = { x: 2, z: 1.8, h: 3.1 };
// how high the pile stands at a point, in the room's own space; under -.5 there is nothing
export function heap(x, z) {
  const { x: X, z: Z, h: H } = ROOM,
    w = Math.sin(x * 3.1 + z * 2.2) * 0.05 + Math.sin(x * 5.3 - z * 4.1) * 0.03;
  if (Math.abs(x) < X && Math.abs(z) < Z)
    return (
      H +
      0.16 +
      Math.max(0, 1 - (x / 2.1) ** 2) ** 0.8 * Math.max(0, 1 - (z / 1.9) ** 2) ** 0.8 * 1.15 +
      w -
      0.34 * (1 - sm(Math.min(X - Math.abs(x), Z - Math.abs(z)) / 0.5))
    );
  const f = 1 - Math.hypot((x + 0.25) / 1.25, (z - Z) / 1.05) / 1.85,
    r = 1 - Math.hypot((x - X) / 1.0, (z - 0.75) / 1.2) / 1.55,
    a = z > Z - 0.01 && f > 0 ? 1.35 * f ** 1.25 : 0,
    b = x > X - 0.01 && r > 0 ? 1.2 * r ** 1.25 : 0,
    s = Math.max(a, b);
  return s > 0 ? s + w * Math.min(1, s * 3) : -1;
}

// the hole in the side wall: [along the wall, up]
export const BURST = [
  [-1.35, 0.02],
  [-1.2, 0.55],
  [-1.42, 0.9],
  [-1.05, 1.35],
  [-0.95, 1.72],
  [-0.55, 1.62],
  [-0.3, 1.95],
  [0.05, 1.7],
  [0.2, 1.25],
  [0.12, 0.8],
  [0.38, 0.45],
  [0.3, 0.02]
];
