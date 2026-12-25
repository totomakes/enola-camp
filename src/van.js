// The Ice Cream Wagon, sculpted after the game's own painting of it: front looks along +x, serving hatch on +z.
import { Ring, Tin, Tip, TILE } from './look.js';
import * as THREE from 'three';
const PK = '#dc8fa8', PK2 = '#cf8299', MT = '#8fcfa9', RU = '#8c6656', MUD = '#6e5a4c', DK = '#2e2a33', VN = '#7d7c45', LF = '#6c7f43', CH = '#b3a79d', TL = '#22b8a8', TAU = Math.PI * 2;
const slab = (b, x0, x1, y0, y1, z0, z1, col, o) => b.box(x1 - x0, y1 - y0, z1 - z0, col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [0, 0, 0], { vary: .03, ...o });
// side outline (points in x,y) pushed out to a width
const prism = (b, pts, z0, z1, col, bev = 0) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - bev * 2, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2 }); b.add(g, col, [0, 0, z0 + bev], [0, 0, 0], [1, 1, 1], 0, 0, .03); };
const stain = (b, x, y, z, r, col, face) => { const g = new Tin(r, r, .03, 9), a = g.attributes.position, k = Array.from({ length: 10 }, () => .55 + b.R() * .7); for (let i = 0; i < a.count; i++) { const X = a.getX(i), Z = a.getZ(i); if (Math.hypot(X, Z) < .01) continue; const q = k[Math.round((Math.atan2(Z, X) + Math.PI) / TAU * 9) % 9]; a.setX(i, X * q); a.setZ(i, Z * q); } b.add(g, col, [x, y, z], face === 'z' ? [Math.PI / 2, 0, 0] : face === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0], [1, 1, 1], 0, 0, .06); };
const vine = (b, pts, r = .034) => { b.tube(pts, r, r * .7, VN); for (let i = 1; i < pts.length; i++) { const [x, y, z] = pts[i]; for (let k = 0; k < 4; k++) { const a = b.R() * TAU, c = Math.cos(a), t = Math.sin(a), l = .26 + b.R() * .14; b.strip(TILE.leaf, [[x, y + .03, z], [x + c * l * .5, y + .11, z + t * l * .5], [x + c * l, y + .02, z + t * l]], [-t, .15, c], l * .85, k % 2 ? LF : VN, [c * .3, 1, t * .3], { sway: .1, cup: .14 }); } } };
const fern = (b, x, y, z, n, len, a0 = 0, arc = TAU) => { for (let i = 0; i < n; i++) { const a = a0 + (i + .5) / n * arc, l = len * (.8 + b.R() * .4), c = Math.cos(a), t = Math.sin(a), at = k => [x + c * l * k, y + l * (.75 * k - k * k), z + t * l * k]; b.strip(TILE.fern, [0, .33, .66, 1].map(at), [-t, 0, c], l * .5, i % 2 ? LF : '#58733f', [c * .3, 1, t * .3], { sway: .3, cup: .16 }); } };
export function iceCreamVan(b) {
  const thin = (w, f) => { b.w = w; f(); b.w = 1; };
  const R = -2.95, F = 1.75, Z = 1.2;
  // body in painted bands: mud, pink, mint, pink, with a real hole for the hatch
  slab(b, R, F, .5, .86, -Z, Z, RU); slab(b, R, F, .86, 1.3, -Z, Z, PK); slab(b, R, F, 1.3, 1.72, -Z, Z, MT);
  slab(b, R, F, 1.72, 2.72, -Z, .3, PK); slab(b, R, -2.05, 1.72, 2.72, .3, Z, PK); slab(b, -.2, F, 1.72, 2.72, .3, Z, PK); slab(b, -2.05, -.2, 2.62, 2.72, .3, Z, PK);
  slab(b, -2.05, -.2, 1.72, 2.62, .28, .34, '#5b5270', { glow: .35 }); for (const x of [-1.5, -.8]) slab(b, x, x + .06, 1.72, 2.62, .34, .42, '#463f58'); slab(b, -2.05, -.2, 1.72, 1.8, .34, 1.1, '#8d8fa6');
  // mint roof: rounded all along, a deeper brow over the windshield
  { const w = Z + .04, h = .5, r = .3, s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); const g = new THREE.ExtrudeGeometry(s, { depth: F - R + .12, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelOffset: -.1, bevelSegments: 2, curveSegments: 4 }); b.add(g, MT, [R + .02, 2.72, 0], [0, Math.PI / 2, 0], [1, 1, 1], 0, 0, .025); }
  // nose: slanted cab front, sloping hood
  prism(b, [[F, .86], [2.22, .86], [2.22, 1.85], [F, 2.74]], -Z + .02, Z - .02, PK); prism(b, [[2.1, .62], [3.02, .62], [3.1, 1.2], [3.0, 1.66], [2.8, 1.8], [2.1, 1.98]], -.98, .98, PK, .1);
  for (const s of [-1, 1]) { prism(b, [[F, .72], [2.95, .72], [2.98, 1.3], [2.75, 1.5], [F, 1.72]], s > 0 ? .92 : -1.2, s > 0 ? 1.2 : -.92, PK, .06); slab(b, F, 2.5, 1.3, 1.56, s > 0 ? 1.19 : -1.215, s > 0 ? 1.215 : -1.19, MT); }
  // windshield: grey pane, blue pane
  const sl = Math.atan2(.47, .89), n = [Math.cos(sl), Math.sin(sl)], on = (t, k) => [F + .47 * (1 - t) + n[0] * k, 1.85 + .89 * t + n[1] * k];
  for (const [z, c] of [[.56, '#8f968e'], [-.56, '#5f76ab']]) { let p = on(.5, .012); b.box(.05, .88, 1.04, DK, p[0], p[1], z, [0, 0, sl]); p = on(.5, .035); b.box(.05, .74, .9, c, p[0], p[1], z, [0, 0, sl], { vary: .02, glow: .15 }); p = on(.62, .06); b.box(.03, .05, .5, c === '#8f968e' ? '#b9c0b6' : '#8ea3d0', p[0], p[1], z + .1, [.7, 0, sl]); b.beam([on(.04, .1)[0], on(.04, .1)[1], z - .3], [on(.5, .1)[0], on(.5, .1)[1], z + .12], .02, DK); }
  b.w = .6;
  // grille, lamps, bumper
  slab(b, 3.0, 3.13, .8, 1.5, -.5, .5, DK); for (let i = 0; i < 8; i++) slab(b, 3.1, 3.17, .82, 1.48, -.44 + i * .125, -.4 + i * .125, '#8b8390'); slab(b, 3.1, 3.17, 1.13, 1.17, -.46, .46, '#8b8390');
  for (const s of [-1, 1]) { b.cyl(.25, .25, .16, DK, 2.98, 1.24, s * .84, [0, 0, Math.PI / 2], { seg: 14 }); b.cyl(.19, .19, .2, '#d9d6c4', 3.0, 1.24, s * .84, [0, 0, Math.PI / 2], { seg: 14, glow: .25 }); b.cyl(.075, .075, .2, '#a84a55', 2.98, .88, s * .84, [0, 0, Math.PI / 2], { seg: 9 }); slab(b, 3.0, 3.38, .42, .78, s * .52 - .09, s * .52 + .09, CH); }
  slab(b, 3.08, 3.32, .46, .7, -1.16, 1.16, CH); for (const s of [-1, 1]) b.box(.6, .24, .2, CH, 2.95, .58, s * 1.2, [0, s * .25, 0]); slab(b, 3.32, 3.36, .47, .68, -.24, .24, '#d8cdb8'); slab(b, R - .22, R, .5, .78, -1.15, 1.25, CH);
  // flat tyres, pink hubs
  for (const s of [-1, 1]) for (const x of [-2.02, 1.72]) { const q = [Math.PI / 2, 0, 0]; b.cyl(.72, .72, .04, MUD, x, .56, s * 1.2, q, { seg: 16 }); b.cyl(.62, .62, .05, DK, x, .54, s * 1.21, q, { seg: 16 }); b.cyl(.53, .53, .34, '#4b444c', x, .47, s * 1.13, q, { seg: 14 }); b.box(1.24, .2, .4, '#4b444c', x, .08, s * 1.14); b.cyl(.31, .31, .38, DK, x, .49, s * 1.13, q, { seg: 12 }); b.cyl(.26, .26, .42, PK2, x, .49, s * 1.13, q, { seg: 12 }); for (let i = 0; i < 5; i++) b.cyl(.05, .05, .45, DK, x + Math.cos(i * TAU / 5) * .16, .49 + Math.sin(i * TAU / 5) * .16, s * 1.13, q, { seg: 6 }); b.cyl(.07, .07, .47, '#e8b9c6', x, .49, s * 1.13, q, { seg: 7 }); }
  b.w = .8;
  // hatch: frame, sill, menu awning, sign
  for (const x of [-2.09, -.16]) slab(b, x - .04, x + .04, 1.68, 2.7, 1.17, 1.24, DK); slab(b, -2.2, -.06, 1.62, 1.74, 1.1, 1.62, '#94796d'); slab(b, -2.2, -.06, 1.74, 1.765, 1.12, 1.6, '#c2a59b');
  { const t = .3, c = Math.cos(t), s = Math.sin(t), P = (x, d, k = 0) => [x, 2.78 - d * s + k * c, 1.2 + d * c + k * s]; let p = P(-1.12, .42); b.box(2.16, .07, .84, '#e4d5dc', p[0], p[1], p[2], [t, 0, 0], { vary: .02 }); p = P(-1.12, .85); b.box(2.18, .12, .05, '#8b7078', p[0], p[1], p[2], [t, 0, 0]);
    b.w = 0; for (let i = 0; i < 26; i++) { const x = -2.08 + (i % 13) * .15 + b.R() * .04, d = .13 + Math.floor(i / 13) * .48, q = P(x, d + b.R() * .1, .045); b.box(.09, .02, .035, '#4a4048', q[0], q[1], q[2], [t, (b.R() - .5) * 1.6, 0]); } for (const [x, d, k, r] of [[-1.75, .4, '#b98a4a', .09], [-1.42, .38, '#8a9a45', .1], [-1.12, .44, '#c9b04c', .11], [-.78, .4, '#5a4038', .11], [-.42, .42, '#c46a62', .09]]) { const q = P(x, d, .05); b.cyl(r, r, .04, k, q[0], q[1], q[2], [t, 0, 0], { seg: 9 }); }
    b.w = .5; for (const x of [-2.12, -.13]) b.beam([x, 2.1, 1.24], P(x, .72), .025, DK); }
  b.w = 1; slab(b, -2.1, -.1, 2.88, 3.3, 1.18, 1.3, '#8a9c93'); slab(b, -2.02, -.18, 2.94, 3.24, 1.28, 1.33, '#d6c7b4');
  // posters at the back
  b.w = .35;
  b.box(.42, .4, .03, '#efe6d8', -2.55, 2.38, 1.215, [0, 0, .06]); b.cyl(.11, .11, .05, '#c98f3e', -2.55, 2.38, 1.22, [Math.PI / 2, 0, 0], { seg: 9 }); b.box(.44, .52, .03, '#f1ece2', -2.54, 1.92, 1.215, [0, 0, -.04]); ['#d94f3a', '#e8a13c', '#d94f3a', '#e8a13c'].forEach((c, i) => b.box(.07, .16, .04, c, -2.69 + i * .1, 1.78, 1.22)); for (let i = 0; i < 3; i++) b.box(.3, .025, .04, DK, -2.54, 2.1 - i * .07, 1.22);
  // doors, side windows, mirrors: both sides
  b.w = .4;
  for (const s of [-1, 1]) { const z = s * 1.21, bx = (x0, x1, y0, y1, c, d = .02, o) => slab(b, x0, x1, y0, y1, z - d, z + d, c, o); for (const x of [.18, 1.12]) bx(x - .025, x + .025, .6, 2.7, DK); bx(.18, 1.12, 2.66, 2.71, DK); bx(.18, 1.12, .58, .63, DK); bx(.28, 1.02, 1.8, 2.58, DK, .03); bx(.35, .95, 1.87, 2.51, '#7f857c', .045, { glow: .15 }); bx(.93, 1.02, 1.36, 1.64, DK, .05); bx(.95, 1.0, 1.4, 1.6, CH, .07);
    prism(b, [[1.24, 1.76], [1.98, 1.76], [1.62, 2.58], [1.24, 2.58]], s > 0 ? 1.18 : -1.24, s > 0 ? 1.24 : -1.18, DK); prism(b, [[1.31, 1.83], [1.86, 1.83], [1.57, 2.51], [1.31, 2.51]], s > 0 ? 1.2 : -1.265, s > 0 ? 1.265 : -1.2, '#7f857c'); b.beam([1.95, 1.7, s * 1.15], [2.1, 1.98, s * 1.5], .03, DK); b.box(.1, .42, .24, CH, 2.12, 2.05, s * 1.52); }
  b.w = .8;
  // roof: propped vent, tilted cone on its stand, little red lamp
  slab(b, -.95, -.15, 3.2, 3.27, -.5, .4, MUD); b.box(.95, .07, .9, '#d0a283', -.5, 3.6, -.05, [0, 0, -.85]); b.box(.6, .06, .9, '#b98a6c', -.62, 3.32, -.05, [0, 0, .25]);
  { const o = [1.0, 3.72, .1], ax = new THREE.Vector3(.12, .28, -1).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax)), r = [q.x, q.y, q.z], P = d => [o[0] + ax.x * d, o[1] + ax.y * d, o[2] + ax.z * d]; b.add(new Tin(.42, .03, 1.15, 12), '#dba765', P(-.45), r, [1, 1, 1], 0, 0, .05); b.w = 0; for (const d of [-.72, -.45, -.18]) { const w = .03 + (d + 1.025) / 1.15 * .39; b.add(new Ring(w + .005, .016, 4, 14).rotateX(Math.PI / 2), '#a06f3c', P(d), r); } const u = new THREE.Vector3(1, 0, 0).cross(ax).normalize(), v = ax.clone().cross(u); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, e = P(.1), t = P(-1.0), dx = u.clone().multiplyScalar(Math.cos(a) * .425).addScaledVector(v, Math.sin(a) * .425); b.beam(t, [e[0] + dx.x, e[1] + dx.y, e[2] + dx.z], .014, '#a06f3c', { seg: 4 }); }
    b.w = .6; [[.2, .5, .44, .3], [.46, .44, .32, .3], [.7, .32, .18, .28], [.93, .18, .01, .26]].forEach(([d, r0, r1, h], i) => b.add(new Tin(r1, r0, h, 14), i % 2 ? '#e88fb0' : '#f0a5c0', P(d), r, [1, 1, 1], 0, .15, .03)); b.beam([1.0, 3.2, -.25], [1.02, 3.72, -.2], .05, MUD); b.beam([1.0, 3.2, .3], [1.0, 3.55, .3], .04, MUD); }
  b.blob(.09, '#c4423f', 1.7, 3.27, -.85, [1, 1, 1], { d: 0, glow: 1 });
  b.w = .12;
  // graffiti, along the hatch side
  { const sy = x => .82 - (x + .8) * .06; const T = (pts, x0, k0 = 1) => { const k = k0 * 1.2, x = -1.75 + (x0 + 1.42) * 1.2; for (let i = 1; i < pts.length; i++) b.beam([x + pts[i - 1][0] * k, sy(x + pts[i - 1][0] * k) + pts[i - 1][1] * k, 1.225], [x + pts[i][0] * k, sy(x + pts[i][0] * k) + pts[i][1] * k, 1.225], .045, TL, { flat: 1, vary: .04 }); };
    T([[0, .02], [.06, .66], [.16, .3], [.26, .64], [.28, -.02]], -1.42); T([[0, .5], [.04, .08], [.16, .06], [.2, .52]], -1.06); T([[.2, .5], [.03, .46], [.02, .06], [.2, .02]], -.78); T([[.02, .28], [.15, .28]], -.78); T([[0, -.04], [.02, .52], [.18, .46], [.16, .28], [.02, .24], [.2, -.06]], -.52); T([[-.02, .52], [.24, .56]], -.24); T([[.1, .54], [.08, -.02]], -.24); T([[.2, .5], [.02, .36], [.18, .2], [0, .0]], .02, .9); for (const [x, y, l] of [[-1.7, .86, .2], [-1.2, .9, .18], [-.6, .82, .2], [-.2, .84, .2]]) b.beam([x, y, 1.225], [x + .01, y - l, 1.225], .022, TL, { flat: 1 }); T([[0, .6], [.14, .74]], -1.62); }
  b.w = 0;
  // rust and mud creeping up
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const x = R + .15 + i * .24, h = .14 + b.R() * .42; b.add(new Tip(.17, h, 3), i % 3 ? RU : MUD, [x, .84 + h / 2, s * 1.2], [0, b.R() * .3, 0], [1, 1, .12], 0, 0, .08); }
  for (const [x, y, r] of [[-2.7, 1.45, .2], [.65, 1.05, .22], [-.02, 2.35, .1], [-2.75, 2.6, .12], [1.35, 1.1, .16]]) for (const s of [-1, 1]) stain(b, x, y, s * 1.2, r, RU, 'z'); for (const [x, z, r] of [[-1.4, -.5, .3], [-.5, .75, .2], [1.35, -.55, .22], [-2.2, .1, .22], [.55, -.1, .18]]) stain(b, x, 3.215, z, r, '#a8776a'); stain(b, 1.8, 2.95, .55, .16, '#a8776a', 'x');
  // the forest taking it back
  b.w = .35;
  const T = 3.25; fern(b, -2.7, T - .05, .85, 11, 1.25); fern(b, -3.1, .75, .95, 7, .95, Math.PI * .45, Math.PI * 1.1); fern(b, 3.15, .55, -1.15, 9, 1.05, -Math.PI * .95, Math.PI * 1.25);
  vine(b, [[-2.6, T, .8], [-2.0, T + .02, .7], [-1.55, T, .3], [-1.15, T + .02, .45], [-.75, T, .85]]); vine(b, [[-2.6, T, .6], [-2.35, T, 0], [-1.8, T + .02, -.4], [-1.2, T, -.8], [-.6, T, -.75]]); vine(b, [[-1.55, T, .3], [-1.45, T, .85], [-1.7, T - .1, 1.2]]); vine(b, [[-2.72, T - .1, 1.2], [-2.8, 2.8, 1.28], [-2.72, 2.4, 1.27], [-2.84, 2.0, 1.27], [-2.76, 1.65, 1.27]]); vine(b, [[.35, T, .7], [.6, T, .95], [.55, 3.1, 1.26], [.62, 2.75, 1.27]]); vine(b, [[.35, T, .7], [.1, T, .5]]); vine(b, [[1.2, T, -.35], [1.5, T, -.5], [1.88, 3.1, -.6], [1.88, 2.72, -.5], [2.03, 2.4, -.42]]);
  vine(b, [[2.86, .95, .1], [3.22, 1.2, .08], [3.12, 1.58, .05], [2.8, 1.84, -.1], [2.45, 1.95, -.45], [2.2, 2.05, -.7]]); vine(b, [[2.8, 1.84, .05], [2.5, 1.93, .45], [2.3, 1.98, .85], [2.12, 2.2, .8]]); vine(b, [[3.36, .7, -.35], [3.4, .4, -.38], [3.35, .1, -.3]]); vine(b, [[3.38, .72, .5], [3.42, .35, .52], [3.4, .05, .45]]); vine(b, [[1.45, 1.75, 1.25], [1.4, 1.35, 1.25], [1.5, .95, 1.25]]); vine(b, [[-.6, .6, 1.24], [-.5, .3, 1.3], [-.3, .08, 1.45]]);
  b.solid(4.8, 3.25, 2.5, -.6, -1, 0); b.solid(1.4, 1.95, 2.4, 2.5, -1, 0); b.solid(.9, 4.1, 1.8, 1.0, 3, -.1);
}
