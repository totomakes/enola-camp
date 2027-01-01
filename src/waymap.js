// Where the four old trees stand that you can travel through: x, z, and which way the door looks (0 is south, towards +z;
// quarter turns only, because what is solid cannot stand at an angle).
export const TREES = {
  enola: [48.6, -26.6, Math.PI],
  first: [96.5, -96.5, -Math.PI / 2],
  ripio: [246.6, -56.9, 0],
  jest: [216, 115.6, -Math.PI / 2]
};
// how far it is to the nearest one. Plants stay off their roots, and big trees leave room for their crowns
export const toTree = (x, z) => {
  let m = 99;
  for (const k in TREES) m = Math.min(m, Math.hypot(TREES[k][0] - x, TREES[k][1] - z));
  return m;
};
export const offTree = (k, x, z) => toTree(x, z) > (/pine|spruce|oak|birch|dead|moss-tree/.test(k) ? 4.6 : 3.1);
