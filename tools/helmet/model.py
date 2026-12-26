# The fallen robot's head, built from flat plates like the painting. Run: blender -b --factory-startup -P model.py -- OUTDIR
# x = right, y = up, z = towards you. Then every surface is unwrapped and its shape is baked into pictures for paint.py.
import bpy, bmesh, sys, math, json, os
import numpy as np
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]; RES = int(sys.argv[sys.argv.index('--') + 2]) if len(sys.argv) > sys.argv.index('--') + 2 else 2048
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
RED, CREAM, GREY, DARK, STEEL, LOUV = range(6); parts = []   # what each plate is made of
def obj(name, bm, mat, bevel=.05, seg=1):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o['mat'] = mat; o['bevel'] = bevel; parts.append(o); return o
def hull(name, pts, mat, bevel=.05):
    bm = bmesh.new(); [bm.verts.new(p) for p in pts]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=.03, verts=bm.verts, edges=bm.edges); return obj(name, bm, mat, bevel)
def both(name, pts, mat, bevel=.05): return [hull(name + s, [(k * x, y, z) for x, y, z in pts], mat, bevel) for s, k in (('L', -1), ('R', 1))]
def slab(front, d): return front + [(x * .97, y, z - d) for x, y, z in front]           # a plate and its thickness
def prism(name, poly, z0, z1, mat, f=lambda x, y, z: (x, y, z), bevel=.05):
    bm = bmesh.new(); a = [bm.verts.new((x, y, z0)) for x, y in poly]; b = [bm.verts.new((x, y, z1)) for x, y in poly]; n = len(poly); bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    for v in bm.verts: v.co = f(*v.co)
    return obj(name, bm, mat, bevel)
def cut(o, c):
    parts.remove(c); m = o.modifiers.new('cut', 'BOOLEAN'); m.object = c; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='cut'); bpy.data.objects.remove(c)
def ring(name, C, mat, bevel=.03):   # skin through a list of closed outlines
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in c] for c in C]; n = len(C[0])
    for a, b in zip(R, R[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    return obj(name, bm, mat, bevel)
def cyl(name, c, d, r, h, mat, n=24, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h); q = Vector((0, 0, 1)).rotation_difference(Vector(d)); bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ q.to_matrix().to_4x4(), verts=bm.verts); return obj(name, bm, mat, .02)
def torus(name, c, d, R, r, mat, n=28, k=8):
    q = Vector((0, 0, 1)).rotation_difference(Vector(d)); C = [[Vector(c) + q @ Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))) for a in [i / n * math.tau for i in range(n)]] for b in [j / k * math.tau for j in range(k + 1)]]; return ring(name, C, mat, 0)
# a fin: a tapering beam from a to b. w across, t deep; roll turns it. Returns the frame so things can be stuck on it
def frame(a, b, face=(0, 0, 1)):
    a, b = Vector(a), Vector(b); y = (b - a).normalized(); f = Vector(face); z = (f - y * f.dot(y)).normalized(); x = y.cross(z); return a, x, y, z, (b - a).length
def fin(name, F, prof, mat, bevel=.06):   # prof: rows [along 0..1, left, right, back, front]
    a, x, y, z, L = F; return hull(name, [tuple(a + y * (t * L) + x * u + z * w) for t, l, r, k, f in prof for u in (l, r) for w in (k, f)], mat, bevel)
def at(F, u, t, w): a, x, y, z, L = F; return tuple(a + y * (t * L) + x * u + z * w)

# ---- traced from the drawing: every corner is (dot across, dot down, depth). 60 dots = 1 unit, middle at 640,950.
# Seen from the front it is the drawing; the depth is what the drawing leaves out. The head looks a little to its left, so the front recedes to the right
def F(x, y, o): return o - .34 * (x - 600) / 60 - .10 * (600 - y) / 60
def W(x, y, d): return ((x - 640) / 60, (950 - y) / 60, d)
def on(o, pts): return [(x, y, F(x, y, o)) for x, y in pts]
def block(name, front, back, mat, bevel=.06): return hull(name, [W(*p) for p in front + back], mat, bevel)
def panel(name, pts, t, mat, bevel=.045, hole=None):   # any outline, t thick, straight back from the eye
    bm = bmesh.new(); f = [bm.verts.new(W(*p)) for p in pts]; k = [bm.verts.new(W(x, y, d - t)) for x, y, d in pts]; n = len(pts); bm.faces.new(f); bm.faces.new(k[::-1])
    for i in range(n): bm.faces.new((f[i], f[(i + 1) % n], k[(i + 1) % n], k[i]))
    bmesh.ops.triangulate(bm, faces=[g for g in bm.faces if len(g.verts) > 4], ngon_method='BEAUTY'); o = obj(name, bm, mat, bevel)
    if hole: cut(o, prism('c', [((x - 640) / 60, (950 - y) / 60) for x, y in hole], -9, 9, mat, bevel=0))
    return o
def loft(name, C, mat, bevel=.03, loop=True):   # an open band through several outlines, closed at both ends
    bm = bmesh.new(); V = [[bm.verts.new(W(*p)) for p in c] for c in C]; n = len(C[0])
    for A, B in zip(V, V[1:] + V[:1]):
        for i in range(n - 1): bm.faces.new((A[i], A[i + 1], B[i + 1], B[i]))
    bm.faces.new([c[0] for c in V]); bm.faces.new([c[-1] for c in V][::-1]); return obj(name, bm, mat, bevel)

# the dark inside
def hose(name, pts, rad, mat, n=9, per=5):   # a bending pipe
    P = [Vector(p) for p in pts]; Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for j in range(per): t = j / per; Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q.append(P[-1]); u = Vector((1, 0, 0)); C = []
    for i, q in enumerate(Q):
        t = (Q[min(len(Q) - 1, i + 1)] - Q[max(0, i - 1)]).normalized(); u = (u - t * u.dot(t)); u = u.normalized() if u.length > .05 else t.orthogonal().normalized(); w = t.cross(u); C.append([tuple(q + (u * math.cos(a) + w * math.sin(a)) * rad) for a in [k / n * math.tau for k in range(n)]])
    return ring(name, C, mat, 0)
block('core', [(400, 470, .5), (720, 470, .2), (780, 545, -.4), (350, 560, .1), (590, 320, -.6), (720, 340, -1.0)], [(420, 560, -2.6), (340, 520, -2.4), (620, 420, -3.0), (760, 560, -2.6)], DARK, 0)
block('coref', [(585, 705, .5), (650, 700, .3), (690, 790, .1), (490, 1020, .6), (700, 1020, .4), (520, 790, .4)], [(590, 720, -.6), (650, 720, -.6), (500, 1020, -.8), (700, 1020, -.8)], DARK, 0)
# the sockets go deep: a dark, empty well behind each eye. The game hangs one old light bulb in the right one
EYE = {'L': ([(436, 640), (450, 572), (500, 556), (592, 596), (602, 660), (586, 702), (548, 742), (515, 762), (468, 692)], .25, -2.0), 'R': ([(660, 648), (782, 642), (802, 700), (772, 747), (715, 747), (666, 714)], -.2, -2.4)}; eye = {}; EB = {'L': (512, 662), 'R': (724, 694)}   
for n_, (g_, z0_, z1_) in EYE.items():
    cx, cy = sum(p[0] for p in g_) / len(g_), sum(p[1] for p in g_) / len(g_); sc_ = lambda k, z: [W(cx + (x - cx) * k, cy + (y - cy) * k, z) for x, y in g_]; rim = [sc_(1.0, z0_), sc_(1.05, (z0_ + z1_) / 2), sc_(1.02, z1_)]; bm = bmesh.new(); V = [[bm.verts.new(p) for p in c] for c in rim]; m_ = len(g_)
    for A_, B_ in zip(V, V[1:]):
        for i in range(m_): bm.faces.new((A_[i], A_[(i + 1) % m_], B_[(i + 1) % m_], B_[i]))
    bm.faces.new(V[-1]); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); [f.normal_flip() for f in bm.faces]; obj('well', bm, DARK, 0); bx, by = EB[n_]; bz = z1_ + .62; eye[n_] = [*W(bx, by, bz)[:2], bz]
    for q_ in (.35, .7): torus_z = z0_ + (z1_ - z0_) * q_; R_ = sc_(1.0, torus_z); [hose('wr', [R_[i], R_[(i + 1) % m_]], .05, STEEL, 6, 1) for i in range(m_)]
# crest: the hoop, then the centre block with its two panes and the grille
OUT_ = [(526, 392), (536, 330), (540, 236), (624, 139), (768, 167), (804, 292), (801, 372), (766, 462)]; INN = [(561, 372), (572, 330), (583, 284), (642, 192), (750, 213), (769, 275), (768, 338), (752, 452)]; IBK = [(568, 372), (578, 330), (592, 286), (640, 203), (737, 222), (759, 275), (758, 338), (744, 452)]
loft('hoop', [on(-1.3, OUT_), on(.55, OUT_), on(1.25, INN), on(-.9, IBK), on(-1.3, IBK)], RED, .06)
block('cap', on(1.32, [(592, 284), (766, 322)]) + on(.0, [(622, 229), (742, 254)]) + on(.4, [(606, 240), (757, 272)]), on(-1.2, [(622, 234), (742, 259), (606, 290), (757, 320)]), RED, .04)
panel('frame1', on(1.5, [(586, 289), (766, 322), (741, 365), (623, 343)]), .5, RED, .03, [(603, 298), (757, 327), (738, 357), (634, 336)])
panel('frame2', on(1.62, [(623, 343), (741, 365), (700, 518), (625, 502)]), .5, RED, .03, [(633, 352), (732, 371), (695, 507), (630, 492)])
panel('frame3', on(1.66, [(625, 502), (700, 518), (690, 647), (585, 625)]), .7, RED, .04, [(631, 507), (695, 522), (671, 628), (613, 615)])
panel('paneback', on(1.2, [(596, 292), (764, 325), (700, 512), (627, 496)]), .12, DARK, 0); panel('grback', on(1.1, [(629, 503), (698, 518), (674, 632), (609, 618)]), .15, DARK, 0)
for i in range(10):
    t = (i + .5) / 10; xl, xr, yl, yr = 631 - 18 * t, 695 - 24 * t, 507 + 108 * t, 522 + 106 * t; a = F(xl, yl, 1.56); b = F(xr, yr, 1.56); hull(f'g{i}', [W(xl, yl - 3.6, a - .22), W(xr, yr - 3.6, b - .22), W(xl, yl + 1.6, a), W(xr, yr + 1.6, b), W(xl, yl + 4, a - .02), W(xr, yr + 4, b - .02), W(xl, yl + .4, a - .24), W(xr, yr + .4, b - .24)], LOUV, 0)
panel('crestR', [(766, 322, F(766, 322, 1.5)), (768, 338, F(768, 338, 1.3)), (757, 450, F(757, 450, .95)), (739, 516, F(739, 516, 1.0)), (698, 640, F(698, 640, 1.35)), (690, 647, F(690, 647, 1.62)), (700, 518, F(700, 518, 1.6)), (741, 365, F(741, 365, 1.58))], .9, RED, .04)
panel('crestL', [(586, 289, F(586, 289, 1.46)), (563, 362, -.05), (560, 370, -.1), (575, 405, .1), (594, 448, .35), (579, 492, .35), (582, 560, .55), (585, 625, F(585, 625, 1.6)), (625, 502, F(625, 502, 1.6)), (623, 343, F(623, 343, 1.56))], .8, RED, .04)
block('crestback', [(560, 300, -.9), (770, 330, -1.8), (590, 420, -.4), (740, 440, -1)], [(540, 318, -2.4), (690, 326, -3.0), (520, 420, -3.4), (680, 430, -4.0)], RED, .08)
# four fins, no two alike
f1 = block('fin1', [(30, 17, -1.1), (105, 87, -.85), (362, 326, .2), (366, 345, .25), (364, 414, .5), (331, 508, .75), (203, 361, .1), (70, 163, -.6), (18, 85, -1.0)], [(5, 116, -1.75), (36, 151, -1.7), (190, 376, -.95), (268, 501, -.5), (277, 474, -.1), (60, 60, -1.9), (340, 330, -.9), (330, 480, -.7)], RED, .05)
for q in ([(40, 188), (68, 181), (74, 199), (50, 216)], [(70, 228), (101, 226), (99, 249), (80, 262)], [(150, 330), (170, 336), (166, 352), (150, 356)]): cut(f1, prism('c', [((x - 640) / 60, (950 - y) / 60) for x, y in q], -9, 9, RED, bevel=0))
panel('wrap', [(104, 86, -.76), (143, 120, -.6), (106, 141, -.62), (70, 161, -.5), (45, 129, -.72), (74, 106, -.76)], .3, 6, .02); panel('wrapS', [(45, 129, -.72), (70, 161, -.5), (60, 175, -1.0), (35, 149, -1.5)], .3, 6, .02)
block('fin2', [(451, 9, -.25), (526, 21, -.5), (539, 327, 1.55), (455, 320, 1.95), (519, 443, 1.35), (422, 455, 1.75)], [(446, 5, -1.9), (384, 250, -.8), (367, 305, -.45), (366, 409, -.1), (508, 476, .5), (530, 453, .7), (524, 24, -2.0), (536, 330, -.5), (500, 440, -.6)], CREAM, .06)
panel('sign', [(452, 90, .42), (525, 93, .18), (527, 166, .68), (455, 160, .9)], .16, CREAM, .02); n2 = Vector((.06, .23, .97)); torus('port', W(488, 52, -.02), n2, .37, .085, STEEL); cyl('portg', W(488, 52, .02), n2, .33, .05, DARK)
block('fin3', [(893, 129, -.8), (963, 145, -1.0), (944, 205, -.55), (838, 332, 1.05), (912, 312, .35), (817, 402, 1.55), (792, 532, 1.75), (851, 538, 1.45)], [(888, 125, -1.9), (806, 322, -.45), (797, 396, .05), (778, 512, .7), (789, 541, 1.0), (854, 548, .9), (874, 520, .4), (906, 415, -.4), (926, 338, -.9), (968, 147, -1.7), (930, 160, -2.2), (850, 480, -.7)], CREAM, .06)
f4 = block('fin4', [(905, 416, -.6), (1063, 364, -1.7), (1129, 464, -2.0), (1043, 501, -1.4), (908, 551, -.45), (892, 502, -.35), (889, 472, -.4)], [(1123, 486, -2.75), (1000, 551, -2.0), (1050, 372, -2.9), (900, 430, -1.7), (912, 548, -1.7)], RED, .05)
# the right one tore open when it landed: the end is ripped off its frame, and what was inside hangs out
T4 = lambda x, y, z: ((x - 640) / 60, (950 - y) / 60, z)
cut(f4, prism('c', [((x - 640) / 60, (950 - y) / 60) for x, y in [(1078, 470), (1092, 452), (1086, 440), (1106, 428), (1100, 415), (1120, 404), (1180, 420), (1170, 520), (1060, 530), (1066, 498), (1080, 490)]], -9, 9, RED, bevel=0)); cut(f4, hull('c', [T4(x, y, z) for x, y, z in [(990, 420, -1.28), (1110, 385, -2.0), (1110, 480, -2.05), (1000, 512, -1.3), (990, 430, -1.75), (1110, 390, -2.55), (1110, 478, -2.6), (1000, 512, -1.8)]], DARK, 0))
for x, t in ((1040, 0), (1066, .06), (1092, .1)): hull('rib', [T4(x + i + j * .18, 497 - (x - 1040) * .42 - j, -1.38 - (x - 1000) * .0068 - k - t) for i in (0, 5) for j in (0, 92) for k in (.02, .62)], STEEL, .01)
for i, (y, z, m) in enumerate(((448, -1.62, STEEL), (462, -1.9, RED), (438, -2.2, STEEL))): hose(f'tray{i}', [T4(985, y + 36, z + .35), T4(1050, y + 6, z), T4(1104 + i * 5, y - 16, z - .3)], .045, m, 7, 3)
panel('fin4u', [(908, 550, -.42), (1043, 501, -1.36), (998, 546, -1.7), (914, 613, -1.1), (911, 590, -.8)], .7, CREAM, .04)
# the face, left half as you see it
panel('browa', [(543, 370, .6), (548, 455, 1.05), (549, 592, 1.7), (520, 599, 1.75), (491, 589, 1.8), (486, 580, 1.78), (505, 478, 1.45), (528, 452, 1.2), (533, 398, .85)], 1.0, CREAM, .05)
panel('browb', [(543, 370, .6), (562, 366, .2), (574, 378, .15), (572, 403, .2), (592, 446, .3), (581, 492, .5), (583, 560, .7), (584, 620, .9), (549, 592, 1.7), (548, 455, 1.05)], .8, GREY, .045)
block('brickL', [(420, 452, 1.85), (509, 477, 1.95), (498, 530, 2.3), (487, 582, 2.35), (475, 587, 2.3), (395, 500, 1.75)], [(387, 548, 1.35), (384, 543, 1.0), (393, 500, .9), (425, 456, .4), (500, 480, .6), (480, 575, .8)], GREY, .06)
panel('temple', [(364, 407, .1), (419, 452, .7), (396, 500, .9), (386, 548, 1.0), (410, 562, 1.25), (404, 600, 1.35), (401, 637, 1.45), (353, 624, .85), (331, 506, .3)], 1.6, RED, .05)
OL = [(438, 560), (409, 598), (404, 640), (411, 672), (430, 703), (450, 726), (523, 754)]; IL = [(462, 572), (449, 588), (442, 628), (452, 648), (463, 667), (490, 679), (516, 690)]; bow = lambda L, o, g=0: [(x, y, F(x, y, o) - max(0, 470 - x) / 60 * (.75 + g)) for x, y in L]; mv = lambda L, dx, dy: [(x + dx, y + dy) for x, y in L]
loft('cupL', [bow(OL, -.8), bow(OL, .75), bow(mv(IL, -3, 3), 1.45), bow(mv(IL, 3, -1), 1.4), bow(mv(IL, 9, -3), -.7), bow(mv(IL, 0, 3), -.8)], RED, .03)
panel('boneL', [(354, 625, .8), (402, 637, 1.1), (411, 675, 1.3), (430, 706, 1.5), (450, 728, 1.65), (520, 755, 1.95), (393, 724, 1.35), (376, 684, 1.05)], 1.1, CREAM, .035)
panel('vent', [(393, 725, 1.36), (518, 756, 1.98), (489, 800, 2.0), (461, 842, 1.95), (447, 945, 2.2), (450, 1030, 2.4), (414, 1030, 1.5), (378, 900, 1.2), (355, 803, 1.0)], .9, GREY, .05, [(408, 747), (492, 765), (431, 828), (421, 925), (386, 896), (369, 806)]); panel('ventb', [(395, 738, .75), (500, 760, 1.35), (425, 940, 1.5), (380, 930, .9)], .1, DARK, 0)
for i in range(8):
    y = 757 + i * 21.5; xl = 405 - (y - 747) * .6 if y < 806 else 369 + (y - 806) * .12; xr = 492 - (y - 765) * .97 if y < 828 else 431 - (y - 828) * .12; xr = min(xr, 492); a, b = 1.05 + (xl - 370) * .008 + (y - 760) * .0015, 1.05 + (xr - 370) * .008 + (y - 760) * .0015; hull(f'sl{i}', [W(xl - 4, y - 6, a - .3), W(xr + 6, y + 2, b - .3), W(xl - 4, y + 6, a + .12), W(xr + 6, y + 14, b + .12), W(xl - 4, y + 8, a + .06), W(xr + 6, y + 16, b + .06), W(xl - 4, y - 4, a - .36), W(xr + 6, y + 4, b - .36)], CREAM, .012)
panel('jaw', [(354, 627, .78), (376, 684, 1.0), (393, 725, 1.3), (355, 803, 1.0), (333, 712, .35), (346, 650, .55)], 1.4, GREY, .045)
def skin(name, G, t, mat, bevel=.05, axis=None):   # a bent plate: rows of points, t thick
    G = [[Vector(p) for p in r] for r in G]; n = len(G); m = len(G[0]); bm = bmesh.new(); A = []; B = []; C = sum((p for r in G for p in r), Vector()) / (n * m); C.z -= 2.5; C.x *= .3; C = Vector((0, C.y, axis)) if axis is not None else C
    for i in range(n):
        ra = []; rb = []
        for j in range(m):
            u = G[min(n - 1, i + 1)][j] - G[max(0, i - 1)][j]; v = G[i][min(m - 1, j + 1)] - G[i][max(0, j - 1)]; k = u.cross(v); k = k.normalized() if k.length > 1e-6 else Vector((0, 0, 1)); k = -k if k.dot(G[i][j] - C) < 0 else k; ra.append(bm.verts.new(G[i][j])); rb.append(bm.verts.new(G[i][j] - k * t))
        A.append(ra); B.append(rb)
    for i in range(n - 1):
        for j in range(m - 1): bm.faces.new((A[i][j], A[i][j + 1], A[i + 1][j + 1], A[i + 1][j])); bm.faces.new((B[i][j], B[i + 1][j], B[i + 1][j + 1], B[i][j + 1]))
    for i in range(n - 1): bm.faces.new((A[i][0], A[i + 1][0], B[i + 1][0], B[i][0])); bm.faces.new((A[i][-1], B[i][-1], B[i + 1][-1], A[i + 1][-1]))
    for j in range(m - 1): bm.faces.new((A[0][j], B[0][j], B[0][j + 1], A[0][j + 1])); bm.faces.new((A[-1][j], A[-1][j + 1], B[-1][j + 1], B[-1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj(name, bm, mat, bevel)
def sweep(name, rows, mat, t=.4, n=11, end=104):   # each row: height, inner edge, outermost edge. Between them it bends like a cheek
    R = []
    for a, b in zip(rows, rows[1:]):
        for k in range(3): R.append([p + (q - p) * k / 3 for p, q in zip(a, b)])
    R.append(rows[-1]); return skin(name, [[W(xi + (xo - xi) * max(0, math.sin(w)) ** .92, y, zo + (zi - zo) * (math.copysign(abs(math.cos(w)) ** .92, math.cos(w)))) for w in [math.radians(end) * i / (n - 1) for i in range(n)]] for y, xi, zi, xo, zo in R], t, mat)
sweep('wing', [(470, 322, .5, 277, -1.2), (512, 333, .52, 268, -2.2), (570, 344, .62, 258, -2.7), (624, 353, .7, 254, -2.9), (650, 347, .52, 253, -2.9), (712, 334, .32, 258, -2.8), (803, 354, .9, 278, -2.5), (900, 385, 1.15, 314, -2.0), (1030, 418, 1.2, 372, -1.2)], GREY)
panel('fin1u', [(203, 361, .5), (316, 438, 1.0), (333, 512, .98), (300, 494, .86), (277, 474, .62)], .7, CREAM, .035)
for x, y, a in ((335, 534, 8), (339, 550, 8), (342, 565, 8), (347, 581, 8), (349, 595, 8), (320, 662, -8), (343, 650, -4), (331, 697, 14)):
    c, q = math.cos(math.radians(a)), math.sin(math.radians(a)); z = .92 if y < 640 else 1.0; hull('staple', [W(x + u * c - v * q, y + u * q + v * c, z + w) for u in (-8, 8) for v in (-2.6, 2.6) for w in (-.35, .02)], STEEL, .02)
# the middle: bridge, a red chevron, the long nose down to the red chin
panel('bridge', on(1.35, [(603, 630), (664, 646), (660, 681), (604, 669)]), 1.6, CREAM, .03); panel('brL', [(585, 626, .75), (603, 630, F(603, 630, 1.33)), (604, 669, F(604, 669, 1.33)), (588, 692, .8)], 1.2, GREY, .03); panel('brR', [(664, 646, F(664, 646, 1.33)), (678, 650, .1), (670, 692, .2), (660, 681, F(660, 681, 1.33))], 1.0, CREAM, .03)
panel('chev', on(1.62, [(602, 667), (657, 679), (663, 692), (655, 693), (601, 680), (586, 692), (590, 680)]), .9, RED, .025)
panel('nose', [(601, 681, 1.6), (655, 693, 1.35), (645, 760, 1.75), (634, 839, 2.15), (582, 827, 2.45), (590, 760, 2.0)], 1.4, CREAM, .05)
panel('faceL', [(600, 682, 1.6), (590, 760, 2.0), (582, 827, 2.45), (554, 903, 2.8), (528, 973, 3.1), (510, 1025, 3.2), (440, 1025, 2.1), (447, 940, 1.95), (461, 843, 1.65), (517, 757, 1.35), (548, 733, 1.0), (586, 694, .9)], 1.4, GREY, .05)
panel('faceR', [(655, 693, 1.35), (676, 740, .95), (699, 797, .75), (706, 880, .85), (716, 1025, 1.1), (590, 1025, 2.9), (634, 839, 2.15), (645, 760, 1.75)], 1.3, CREAM, .05)
panel('chin', [(582, 827, 2.52), (634, 839, 2.22), (612, 930, 2.75), (590, 1025, 3.0), (508, 1025, 3.3), (528, 973, 3.16), (554, 903, 2.86)], 1.4, RED, .05)
# the right half
panel('brow2', [(764, 411, -.35), (784, 432, -.4), (781, 512, .2), (792, 541, .5), (834, 549, .55), (811, 653, .95), (699, 638, 1.3), (738, 520, .75), (741, 482, .5), (757, 451, .1)], 1.1, CREAM, .05); panel('brow2s', [(834, 549, .55), (839, 575, .1), (833, 648, .25), (811, 653, .95)], 1.0, CREAM, .04)
panel('templeR', [(869, 530, -.1), (889, 474, -.5), (893, 503, -.4), (907, 553, -.5), (884, 599, -.2)], 1.2, RED, .04)
panel('boneR', [(836, 546, -.1), (869, 530, -.1), (885, 599, -.18), (853, 680, .15), (828, 745, .4), (798, 822, .75), (772, 806, .85), (771, 794, .9), (798, 758, .75), (806, 690, .45), (815, 655, .3), (833, 650, .2), (839, 575, .0)], 1.2, CREAM, .045)
OR = [(661, 700), (678, 742), (698, 794), (771, 795), (798, 759), (806, 690), (815, 652)]; IR = [(669, 700), (690, 717), (717, 732), (764, 732), (788, 704), (791, 668), (780, 648)]
loft('cupR', [on(-.6, OR), on(1.0, OR), on(1.5, mv(IR, 0, 3)), on(1.45, mv(IR, -3, -2)), on(-.5, mv(IR, -9, -5)), on(-.6, mv(IR, 0, 3))], RED, .03)
panel('ventR', [(698, 797, .8), (772, 806, .86), (798, 822, .72), (795, 900, .8), (790, 1025, 1.0), (716, 1025, 1.2), (706, 880, .9)], .8, CREAM, .045, [(711, 817), (783, 830), (779, 905), (770, 985), (729, 985)]); panel('ventRb', [(700, 808, .25), (792, 822, .2), (780, 995, .4), (720, 995, .5)], .1, DARK, 0)
for i in range(7): y = 832 + i * 21; hull(f'sr{i}', [W(x, y + dy + (x - 712) * .15, z) for x, k in ((712 + i * 2, .62), (786, .58)) for dy, z in ((-6, k - .3), (6, k + .06), (8, k), (-4, k - .36))], CREAM, .012)
sweep('wingR', [(556, 900, -.42, 908, -1.4), (601, 884, -.2, 915, -2.6), (678, 855, .12, 912, -3.2), (742, 830, .38, 902, -3.3), (822, 798, .74, 878, -3.1), (900, 795, .87, 842, -2.6), (1030, 775, .95, 800, -1.9)], CREAM)
# everything behind, which the drawing does not show: turned with the head
q0 = Matrix.Translation((-.25, 0, -.4)) @ Matrix.Rotation(math.radians(19), 4, 'Y'); n0 = len(parts)
# a skull, not a box: widest at the ears, round on top, drawn in at the nape, on a neck much slimmer than itself. Proportions as on the big Japanese robot helmets
PRO = [(-1.3, 2.3, 2.0, -1.5), (0, 2.7, 2.4, -1.6), (1.5, 3.6, 3.2, -1.8), (3, 4.5, 4.0, -2.0), (4.5, 5.0, 4.6, -2.1), (6, 5.12, 4.8, -2.1), (7.2, 4.9, 4.65, -2.1), (8.3, 4.2, 4.1, -2.0), (9.2, 3.2, 3.2, -1.9), (9.9, 1.95, 2.1, -1.8), (10.35, .5, .6, -1.7)]
def pro(y):
    k = max(0, min(len(PRO) - 2, next((i for i in range(len(PRO) - 1) if y <= PRO[i + 1][0]), len(PRO) - 2))); a, b, c, d = PRO[max(0, k - 1)], PRO[k], PRO[k + 1], PRO[min(len(PRO) - 1, k + 2)]; t = max(0, min(1, (y - b[0]) / (c[0] - b[0]))); h = c[0] - b[0]; o = []
    for q in (1, 2, 3): m0 = (c[q] - a[q]) / max(.1, c[0] - a[0]) * h; m1 = (d[q] - b[q]) / max(.1, d[0] - b[0]) * h; o.append((2 * t ** 3 - 3 * t * t + 1) * b[q] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * c[q] + (t ** 3 - t * t) * m1)
    return o
def sk(a, y, l=0): w, d, z = pro(y); a = math.radians(a); e = .9; return (math.copysign(abs(math.sin(a)) ** e, math.sin(a)) * (w + l), y, z - math.copysign(abs(math.cos(a)) ** e, math.cos(a)) * (d + l))   # a = 0 at the back of the head
FA = [0, 15, 38, 62, 88, 116]; FY = [-1.3, .9, 3.2, 5.5, 7.5, 9.1, 10.2]; near = lambda L, v: max(0, min(len(L) - 2, next((i for i in range(len(L) - 1) if v <= L[i + 1]), len(L) - 2)))
def fk(a, y, l=0):   # the same skull cut into flat faces
    q = abs(a); g = -1 if a < 0 else 1; i = near(FA, q); j = near(FY, y); u = (q - FA[i]) / (FA[i + 1] - FA[i]); v = (y - FY[j]) / (FY[j + 1] - FY[j]); P = [[Vector(sk(g * FA[i + m], FY[j + n], l)) for m in (0, 1)] for n in (0, 1)]; p = (P[0][0] * (1 - u) + P[0][1] * u) * (1 - v) + (P[1][0] * (1 - u) + P[1][1] * u) * v; return (p.x, y, p.z)
def plate(name, a0, a1, y0, y1, mat, l=.1, t=.34, cut0=0, cut1=0, flare=0):   # cut0, cut1 slant the lower and upper edge
    g = 1 if a1 > a0 else -1; A = sorted({a0, a1, *[q * k for q in FA for k in (-1, 1) if min(a0, a1) + 1 < q * k < max(a0, a1) - 1]}, reverse=g < 0); G = []
    ks = sorted({0, 1, *[(y - y0) / (y1 - y0) for y in FY if y0 + .25 < y < y1 - .25]})
    for k in ks: G.append([fk(a, (y0 + cut0 * u) + ((y1 + cut1 * u) - (y0 + cut0 * u)) * k, l + flare * (1 - k) ** 2) for a in A for u in [(a - a0) / (a1 - a0)]])
    return skin(name, G, t, mat, .07, -1.9)
skin('inner', [[sk(a, y, -.62) for a in range(-112, 113, 8)] for y in [-1.3 + 11.5 * i / 24 for i in range(25)]], .1, DARK, 0, -1.9)
# a smooth dome, sitting in a wide angular collar that starts at the ears; one bold ridge over the top and down the back
for a0, a1 in ((-112, -58), (-56, -2), (2, 56), (58, 112)): skin('dome', [[sk(a0 + (a1 - a0) * u / 9, 5.0 + 5.0 * v / 11, -.24) for u in range(10)] for v in range(12)], .3, CREAM, .04, -1.9)
RID = [((11.5, -1.6), (9.7, -2.0)), ((11.75, -4.0), (9.3, -3.6)), ((10.4, -7.1), (8.2, -5.2)), ((7.6, -8.7), (6.9, -6.0)), ((4.9, -8.6), (5.2, -6.0)), ((3.8, -7.5), (4.4, -6.0))]
for i, (A_, B_) in enumerate(zip(RID, RID[1:])):
    hull('spine', [(x * w_ * .8, *p) for x in (-1, 1) for p, w_ in ((((A_[0][0] * .9 + A_[1][0] * .1), (A_[0][1] * .9 + A_[1][1] * .1)), .82), (A_[1], 1.42), ((B_[0][0] * .9 + B_[1][0] * .1, B_[0][1] * .9 + B_[1][1] * .1), .82), (B_[1], 1.42))], DARK, 0)
    sh = lambda p, q, k: (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); g0, g1 = .02, .98; hull('ridge', [(x * w_, *sh(A_[m], B_[m], k)) for x in (-1, 1) for k in (g0, g1) for m, w_ in ((0, .82), (1, 1.42))], RED, .09)
hull('strip', [(x, y, z) for x in (-.4, .4) for y, z in ((7.1, -8.72), (5.3, -8.68), (7.1, -8.3), (5.3, -8.3))], DARK, .03)
# a window at the back of the spine, facing up and behind, like the one in front
RW = lambda x, k, w: (x, 10.4 - 2.8 * k + .496 * w, -7.1 - 1.6 * k - .868 * w)
hull('rwb', [RW(x, k, w) for x in (-.62, .62) for k in (.12, .88) for w in (-.1, .03)], DARK, 0)
for x0, x1, k0, k1 in ((-.74, -.5, .08, .92), (.5, .74, .08, .92), (-.6, .6, .08, .17), (-.6, .6, .83, .92)): hull('rwf', [RW(x, k, w) for x in (x0, x1) for k in (k0, k1) for w in (-.1, .2)], RED, .035)
RGL = [tuple(q0 @ Vector(RW(x, k, .1))) for x, k in ((.54, .14), (-.54, .14), (-.54, .86), (.54, .86))]
for i in range(5): hull('stripv', [(x, 5.5 + i * .34 + y, -8.78 - i * .012 + z) for x in (-.32, .32) for y in (0, .1) for z in (0, .12)], STEEL, .01)
# the neck: a stub as thick as a tree, wrapped in armour, and torn off a little way down
NO, ND = Vector((0, 2.35, -4.4)), Vector((0, -.2, -1)).normalized(); NU = Vector((0, 1, 0)); NU = (NU - ND * NU.dot(ND)).normalized(); NP = lambda a, rr, t: tuple(NO + ND * t + Vector((math.sin(math.radians(a)) * rr * 1.16, 0, 0)) + NU * (math.cos(math.radians(a)) * rr))
cyl('ncore', tuple(NO + ND * 2.1), tuple(ND), 1.34, 4.2, DARK, 20)
for t in (1.6, 2.35, 3.1, 3.85): torus('nring', tuple(NO + ND * t), tuple(ND), 1.36, .13, STEEL, 28, 8)
hull('nsock', [NP(a, 1.98, 1.2) for a in range(0, 360, 45)] + [NP(a, 1.8, 2.05) for a in range(0, 360, 45)], CREAM, .09)
for i, (t0, t1) in enumerate(((3.9, 3.3), (3.2, 3.75), (3.6, 2.9), (2.8, 3.3), (3.4, 4.0), (4.1, 3.5), (3.3, 2.75), (2.9, 3.8))):
    a = i * 45 - 21; b = a + 42; m_ = (a + b) / 2; hull('nplate', [NP(q, k, t) for q, t in ((a, 1.9), (b, 1.9), (a, t0), (b, t1), (m_, (t0 + t1) / 2 - .3)) for k in (1.52, 1.7)], (GREY, CREAM, GREY, RED)[i % 4], .035)
cyl('nspine', tuple(NO + ND * 4.3), tuple(ND), .42, 1.1, STEEL, 12, .3)
for i in range(4): torus('nvert', tuple(NO + ND * (4.0 + i * .26)), tuple(ND), .42 - i * .03, .07, DARK, 16, 6)
for i, (a, rr, l) in enumerate(((20, .95, 1.5), (75, 1.0, 1.1), (130, .8, 1.3), (-35, .9, 1.7), (-95, 1.05, 1.2), (-150, .8, .9), (50, .6, 2.0), (-65, .6, 1.8))):
    p = Vector(NP(a, rr, 3.9)); x_ = math.copysign(.5 + i * .07, a); hose('nhose', [tuple(p - ND * .8), tuple(p), tuple(p + ND * (l * .6) + Vector((x_ * .3, .12, 0))), tuple(p + ND * l + Vector((x_, -.7, 0))), (p.x + x_ * 1.4, -1.0, p.z - l * 1.2)], .1 + (i * 3 % 4) * .03, (DARK, RED, STEEL, DARK)[i % 4], 9, 5)
for k in (-1, 1):
    f = 1 if k > 0 else .76   # the head is turned, so its left side ends sooner behind the cheek plate
    plate('collar', k * 13.5, k * 61 * f, 2.2, 5.9, CREAM, .5, .55, cut0=.25, cut1=.35, flare=.12); plate('collars', k * 62.5 * f, k * 112 * f, 2.45, 6.25, CREAM, .42, .5, cut0=-.5, cut1=.55, flare=.1)
    plate('hem', k * 13.5, k * 61 * f, .55, 2.1, GREY, .38, .4, cut0=.2, cut1=.25, flare=-.3); plate('hems', k * 62.5 * f, k * 110 * f, .75, 2.35, GREY, .3, .4, cut0=-.3, cut1=-.5, flare=-.25); plate('band', k * 17, k * 57 * f, 4.75, 5.2, RED, .6, .3, cut0=.15, cut1=.15)
    for i in range(5): plate('rib', k * 14, k * 100, -1.3 + i * .46, -1.0 + i * .46, (DARK, STEEL)[i % 2], -.16 + (i % 2) * .1, .2)
    # ear blocks: chunky, cut at the corners, standing clear of the head, open towards the front
    a = 84 if k > 0 else 66; b = Vector(sk(a, 5.1, .3)); d = Vector((k, 0, -.10 if k > 0 else -.42)).normalized(); u = Vector((0, 1, 0)).cross(d) * -k; u.normalize(); T = lambda x, y, z: tuple(b + u * x + Vector((0, y, 0)) + d * z); h = 1.0 if k > 0 else .72
    O = [(-1.75, -1.5), (-1.95, 1.2), (-1.2, 2.25), (.75, 2.35), (1.45, 1.55), (1.25, -1.0), (.5, -2.35), (-.9, -2.45)]; hull('ear', [T(x, y, -.7) for x, y in O] + [T(x * .84 - .06, y * .84, h * .95) for x, y in O], CREAM, .1); hull('earp', [T(x * .62 - .1, y * .62, h * .8) for x, y in O] + [T(x * .54 - .1, y * .54, h * 1.18) for x, y in O], GREY, .06)
    for i in range(4): hull('earv', [T(x, -1.0 + i * .62 + y, z) for x in (1.2, 1.62) for y in (0, .26) for z in (-.1, .55 * h)], DARK if i % 2 else STEEL, .02)
    cyl('pod', T(-.1, .1, h * 1.2), tuple(d), .5, .16, STEEL, 20, .44); cyl('podc', T(-.1, .1, h * 1.27), tuple(d), .26, .14, RED, 6)
    q = Vector(sk(k * 36, 3.45, .5)); d = Vector((k * .56, -.12, -.82)).normalized(); torus('ex', tuple(q), tuple(d), .8, .15, STEEL, 28, 8); cyl('exi', tuple(q - d * .02), tuple(d), .78, .12, DARK, 28); u = Vector((0, 1, 0)).cross(d).normalized(); v = d.cross(u)
    for i in range(-3, 4): h = .74 * math.cos(math.asin(i * .27)); hull(f'exs{i}', [tuple(q + u * (a * h) + v * (i * .21 + b) + d * c) for a in (-1, 1) for b in (-.04, .06) for c in (.03, .13)], STEEL, 0)
for o in parts[n0:]: o.data.transform(q0)
# torn hoses where the neck was, running into the ground; rams that hold the fins
for i in range(7): a = -66 + i * 22; y = 1.0 + (i * 7 % 5) * .22; p = q0 @ Vector(sk(a, y, -.1)); o_ = q0 @ Vector(sk(a, y, -.8)); o2 = q0 @ Vector(sk(a, y + .1, .75)); e = q0 @ Vector((math.sin(math.radians(a)) * 4.6, -1.4, -2 - 4.4 * math.cos(math.radians(a)))); hose(f'neck{i}', [tuple(o_), tuple(p), tuple(o2), tuple(e)], .13 + (i * 3 % 4) * .035, (DARK, STEEL, RED, DARK)[i % 4], 10, 6)
for a, b, k in ((W(352, 470, -.6), W(398, 418, -.7), .13), (W(560, 470, -.7), W(515, 420, -.8), .12), (W(772, 470, -1.0), W(800, 430, -1.1), .12), (W(880, 560, -1.2), W(905, 500, -1.5), .12)): a, b = Vector(a), Vector(b); cyl('ram', tuple(a.lerp(b, .35)), tuple(b - a), k, (b - a).length * .8, DARK, 14); cyl('rod', tuple(a.lerp(b, .8)), tuple(b - a), k * .55, (b - a).length * .6, STEEL, 12)
# small things bolted on wherever a plate has room: looked for from the sides, the back and above, so none of it hides the drawing
from mathutils.bvhtree import BVHTree
import random
def tree():
    v = []; f = []
    for o in parts: k = len(v); v += [x.co.copy() for x in o.data.vertices]; f += [[i + k for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(v, f)
BV = tree(); rnd = random.Random(12); taken = []
# big calm plates behind, with the machinery gathered in a few places, so the head reads as huge
CLUMP = [q0 @ Vector(sk(a, y)) for a, y in ((-38, 7.5), (47, 8.4), (30, 6.5), (74, 3.4), (-60, 3.6))]
def stick(org, d, w, h):   # a flat place w by h, or nothing
    p, n, i, q = BV.ray_cast(Vector(org), Vector(d))
    if p is None or p.y < -.2 or (n.z > .3 and p.z > -2.6) or p.z < -2.2 and min((p - c).length for c in CLUMP) > 1.25 or p.z < -8.2: return None
    if n.dot(Vector(d)) > 0: n = -n
    u = Vector((0, 1, 0)).cross(n); u = u.normalized() if u.length > .2 else Vector((1, 0, 0)); v = n.cross(u); R = max(w, h) * .5
    if any((p - a).length < R + b for a, b in taken): return None
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1), (0, 0)):
        g = BV.ray_cast(p + u * (a * (w / 2 + .1)) + v * (b * (h / 2 + .1)) + n * .4, -n)
        if g[0] is None or abs((g[0] - p).dot(n)) > .06: return None
    taken.append((p, R * .92)); return p, u, v, n
def box(name, fr, x, y, w, h, z0, z1, mat, bv=.015, tp=1.0): p, u, v, n = fr; return hull(name, [tuple(p + u * (x + a * w / 2 * (tp if k else 1)) + v * (y + b * h / 2 * (tp if k else 1)) + n * (z1 if k else z0)) for a in (-1, 1) for b in (-1, 1) for k in (0, 1)], mat, bv)
def bolt(fr, x, y, r=.035): p, u, v, n = fr; cyl('bolt', tuple(p + u * x + v * y + n * .02), tuple(n), r, .05, STEEL, 6)
views = [((-14, None, None), (1, 0, 0), (0, 9, -5.5, .2)), ((12, None, None), (-1, 0, 0), (0, 9, -5.5, .2)), ((None, None, -14), (0, 0, 1), (-6, 4, 0, 10)), ((None, 20, None), (0, -1, 0), (-5, 3, -5, -.6))]; made = 0
for t in range(1500):
    (ox, oy, oz), d, (a0, a1, b0, b1) = views[t % 4 if t % 9 else 2]; a = rnd.uniform(a0, a1); b = rnd.uniform(b0, b1); org = (ox, a, b) if ox is not None else (a, b, oz) if oz is not None else (a, oy, b); big = t < 500; w = rnd.uniform(.7, 1.5) if big else rnd.uniform(.16, .5); h = rnd.uniform(.5, 1.1) if big else rnd.uniform(.14, .45); fr = stick(org, d, w, h)
    if not fr or made > 120: continue
    made += 1; k = rnd.random(); m = rnd.choice((GREY, CREAM, STEEL, GREY, RED))
    if big and k < .34:    # a louvred hatch
        box('ha', fr, 0, 0, w, h, -.05, .07, m); n = int(h / .13); box('hb', fr, 0, 0, w - .2, h - .16, .05, .075, DARK, 0); [box('hl', fr, 0, -h / 2 + .14 + (h - .28) * i / max(1, n - 1), w - .22, .06, .06, .12, STEEL, .008) for i in range(n)]
    elif big and k < .72:  # plate on plate, with bolts and a handle
        box('pa', fr, 0, 0, w, h, -.05, .06, m); box('pb', fr, w * .12, -h * .06, w * .6, h * .6, .05, .11, rnd.choice((GREY, CREAM)), .012); [bolt((fr[0] + fr[3] * .05, *fr[1:]), x * (w / 2 - .08), y * (h / 2 - .08)) for x in (-1, 1) for y in (-1, 1)]
        p, u, v, n = fr; q = p - u * (w * .36); hose('hd', [tuple(q - v * .16 + n * .03), tuple(q - v * .16 + n * .16), tuple(q + v * .16 + n * .16), tuple(q + v * .16 + n * .03)], .022, STEEL, 6, 2)
    elif big:              # a run of pipes with clamps
        p, u, v, n = fr
        for i in range(3): x = -w * .3 + i * .17; hose('pi', [tuple(p + u * x - v * (h * .5) - n * .1), tuple(p + u * x - v * (h * .42) + n * .09), tuple(p + u * x + v * (h * .3) + n * .09), tuple(p + u * (x + .12) + v * (h * .5) - n * .1)], .05, (STEEL, RED, DARK)[i], 8, 3)
        for y in (-.22, .16): box('cl', fr, -w * .3 + .17, h * y, .56, .07, -.02, .155, STEEL, .01)
    elif k < .4: box('sa', fr, 0, 0, w, h, -.03, rnd.uniform(.05, .16), m, .015, .85)
    elif k < .7: p, u, v, n = fr; cyl('kn', tuple(p + n * .04), tuple(n), min(w, h) * .45, .12, STEEL, 14, min(w, h) * .36); cyl('kc', tuple(p + n * .09), tuple(n), min(w, h) * .24, .06, DARK, 10)
    else: [bolt(fr, (i - 1) * .12, 0) for i in range(3)]
print('SMALL', made)
# how deep the eyes go, and the plate edges as seen from the front
BV = tree()
SEG = []
for o in parts:
    if o.name.split('.')[0] in ('ridge', 'spine', 'rwf', 'rwb', 'strip', 'stripv') or o.name[0] == 'n' and o.name.split('.')[0] in ('ncore', 'nring', 'nsock', 'nplate', 'nspine', 'nvert', 'nhose'): continue   # behind the head: its edges must not rub out the drawing
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    for ed in bm.edges:
        if len(ed.link_faces) == 2 and ed.calc_face_angle(0) < .25 or not any(f.normal.z > .02 for f in ed.link_faces): continue
        a, b = ed.verts[0].co, ed.verts[1].co; vis = 0
        for t in (.2, .5, .8): c = a.lerp(b, t); g = BV.ray_cast(Vector((c.x, c.y, 9)), Vector((0, 0, -1)))[0]; vis += g is None or g.z < c.z + .12
        if vis: SEG.append([round(v, 1) for v in (a.x * 60 + 640, 950 - a.y * 60, b.x * 60 + 640, 950 - b.y * 60)])
    bm.free()
nhead = len(parts)
# ---- pieces that came off on the way down, each around its own middle: a fin, an armour plate, a hand, a lens
def piece(name, fn):
    n = len(parts); fn(); [o.__setitem__('piece', name) for o in parts[n:]]
def pfin():
    F = frame((.9, -.8, 0), (-1.75, 5.6, -.5)); f = fin('pf', F, [[.0, -1.05, 1.0, -.36, .36], [.9, -.62, .6, -.26, .26], [1.0, -.05, .55, -.22, .22]], RED); [cut(f, hull('n', [(at(F, u, t, 0)[0] + i, at(F, u, t, 0)[1] + j, k) for i, j in ((-.35, 0), (.2, .25), (.25, -.2)) for k in (-3, 3)], RED, 0)) for u, t in ((-.95, .3), (.75, .72))]
    for i in range(4): t = .74 + i * .028; w = .74 - i * .02; fin('pw', F, [[t, -w, w, -.33, .33], [t + .04, -w + .02, w - .03, -.32, .32]], 6, .02)
def pplate():
    n = 7
    for i in range(n - 1):
        a, c = [-.62 + 1.24 * j / (n - 1) for j in (i, i + 1)]; X = lambda t: 3.2 * math.sin(t); Y = lambda t: 3.2 * math.cos(t) - 2.2; k = 1 if i < 4 else .72
        hull('pp', [(X(t) * r, Y(t) * r + (1 - r) * -2.2, z) for t in (a, c) for r in (1, .955) for z in (-1.15 * k, .98)], RED, .01); hull('pr', [(X(t) * r, Y(t) * r + (1 - r) * -2.2, z) for t in (a, c) for r in (1.02, .945) for z in (.98, 1.32)], STEEL, .02)
def phand():
    hull('palm', [(-1.1, -.5, .5), (1.1, -.5, .5), (-1.15, 1.35, .35), (1.15, 1.25, .35), (-1.1, -.5, -.5), (1.1, -.5, -.5), (-1.0, 1.35, -.4), (1.0, 1.25, -.4)], GREY, .08); hull('knuck', [(-1.28, 1.2, .52), (1.24, 1.1, .52), (-1.28, 1.62, .46), (1.24, 1.52, .46), (-1.2, 1.2, -.4), (1.2, 1.1, -.4), (-1.2, 1.62, -.4), (1.2, 1.52, -.4)], STEEL, .05); hull('wrist', [(x, y, z) for x in (-1.36, -1.12) for y, z in ((-.6, .6), (-.6, -.5), (1.1, .5), (1.1, -.4))], RED, .05)
    for i, (x, l, c) in enumerate([(-.98, .8, .5), (-.33, .95, .22), (.32, .9, .34), (.94, .72, .75)]):
        p = Vector((x, 1.7, 0)); d = 0.1
        for j, (h, w, m) in enumerate([(.62 * l, .27, GREY), (.58 * l, .245, RED if i % 2 else STEEL), (.5 * l, .22, STEEL if i % 2 else RED)]):
            y = Vector((x * .06, math.cos(d), math.sin(d))).normalized(); F = (p, Vector((1, 0, 0)), y, Vector((1, 0, 0)).cross(y), h); fin(f'fg{i}{j}', F, [[.08, -w, w, -w, w], [.9, -w * .9, w * .9, -w * .9, w * .9], [1.0, -w * .7, w * .7, -w * .7, w * .7]], m, .04); p = p + y * (h + .1); cyl(f'fj{i}{j}', tuple(p - y * .06), (1, 0, 0), w * .55, w * 1.7, DARK, 12); d += c + .12
    F = frame((1.25, .2, .2), (2.3, 1.35, .75)); fin('th1', F, [[.0, -.36, .36, -.32, .32], [.95, -.28, .28, -.26, .26]], STEEL, .05); F = frame((2.32, 1.42, .78), (2.3, 2.3, 1.0)); fin('th2', F, [[.0, -.27, .27, -.25, .25], [.9, -.2, .2, -.2, .2]], RED, .05)
def plens():
    torus('lr', (0, .95, 0), (0, .12, 1), 1.02, .17, STEEL, 36, 10); torus('lr2', (0, .95, -.2), (0, .12, 1), 1.06, .13, GREY, 36, 8); cyl('lg', (0, .95, -.06), (0, .12, 1), .98, .12, DARK, 36)
for n, f in (('fin', pfin), ('plate', pplate), ('hand', phand), ('lens', plens)): piece(n, f)

# ---- one mesh: round off the edges, remember what each face is
for o in parts:
    o.data['mat'] = 0; a = o.data.attributes.new('mat', 'INT', 'FACE'); a.data.foreach_set('value', [o['mat']] * len(o.data.polygons)); a = o.data.attributes.new('grp', 'INT', 'FACE'); a.data.foreach_set('value', [['fin', 'plate', 'hand', 'lens'].index(o['piece']) + 1 if 'piece' in o else 0] * len(o.data.polygons))
    if o['bevel'] > 0:
        m = o.modifiers.new('b', 'BEVEL'); m.width = o['bevel'] * .8; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = .45; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='b')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parts]; bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = 'head'; me = o.data
bm = bmesh.new(); bm.from_mesh(me); g = bm.faces.layers.int['grp']; r = bmesh.ops.bisect_plane(bm, geom=list({x for f in bm.faces if f[g] == 0 for x in [f, *f.edges, *f.verts]}), plane_co=(0, -1.1, 0), plane_no=(0, 1, 0), clear_inner=True)
bmesh.ops.dissolve_degenerate(bm, dist=1e-4, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() < 1e-6], context='FACES')
bm.to_mesh(me); bm.free(); print('TRIS', len(me.polygons))
# ---- unwrap: what you look at gets more of the picture than what you don't
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
me = o.data; uv = me.uv_layers.active; ids = np.zeros(len(me.loops) * 2, 'f'); uv.data.foreach_get('uv', ids); UV = ids.reshape(-1, 3, 2)
key = {}; par = list(range(len(me.polygons)))
def top(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for p in me.polygons:
    for j in range(3):
        a, b = p.loop_indices[j], p.loop_indices[(j + 1) % 3]; va, vb = me.loops[a].vertex_index, me.loops[b].vertex_index; k = tuple(sorted([(va, *np.round(ids[a * 2:a * 2 + 2], 5)), (vb, *np.round(ids[b * 2:b * 2 + 2], 5))]))
        if k in key: par[top(p.index)] = top(key[k])
        else: key[k] = p.index
isl = {}
for p in me.polygons: isl.setdefault(top(p.index), []).append(p.index)
def faces(n): a = np.zeros(len(me.polygons), 'i4'); me.attributes[n].data.foreach_get('value', a); return a
grp = faces('grp'); mt = faces('mat')
for fs in isl.values():
    A = sum(me.polygons[f].area for f in fs); n = sum((me.polygons[f].normal * me.polygons[f].area for f in fs), Vector()) / max(A, 1e-9); c = sum((me.polygons[f].center * me.polygons[f].area for f in fs), Vector()) / max(A, 1e-9)
    k = 1.0 if grp[fs[0]] == 0 and n.z > .1 and A > .25 else .34 if A < .25 else .5 if n.y > .3 or abs(n.x) > .75 else .42
    if grp[fs[0]]: k = .7
    if mt[fs[0]] == DARK: k = .18
    if mt[fs[0]] == LOUV: k = .5
    if c.y < -.6 and grp[fs[0]] == 0: k = .15
    UV[fs] *= k
uv.data.foreach_set('uv', UV.ravel()); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0016, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
me = o.data; uv = me.uv_layers.active
# ---- bake where every pixel is, which way it faces, how rounded its edge is, and how closed-in it sits
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 8; sc.render.bake.margin = 6; sc.render.bake.use_clear = True; sc.world = sc.world or bpy.data.worlds.new('w')
m = bpy.data.materials.new('bake'); m.use_nodes = True; me.materials.clear(); me.materials.append(m); N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); L.new(em.outputs[0], out.inputs[0]); tex = N.new('ShaderNodeTexImage')
geo = N.new('ShaderNodeNewGeometry'); bev = N.new('ShaderNodeBevel'); bev.samples = 8; bev.inputs[0].default_value = .11; ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 16; ao.inputs['Distance'].default_value = 1.6; ma = N.new('ShaderNodeAttribute'); ma.attribute_name = 'mat'; ga = N.new('ShaderNodeAttribute'); ga.attribute_name = 'grp'; cb = N.new('ShaderNodeCombineXYZ'); L.new(ma.outputs['Fac'], cb.inputs[0]); L.new(ga.outputs['Fac'], cb.inputs[1])
# pieces sit apart while the shadows are baked, so they do not darken each other
co = np.zeros(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vg = np.zeros(len(me.vertices), int)
for p in me.polygons: vg[list(p.vertices)] = grp[p.index]
me.vertices.foreach_set('co', (co + np.outer(vg, [60, 0, 0])).ravel().astype('f')); me.update()
for name, sock, spp in (('pos', geo.outputs['Position'], 1), ('nor', geo.outputs['True Normal'], 1), ('bev', bev.outputs[0], 12), ('ao', ao.outputs['AO'], 12), ('mat', cb.outputs[0], 1)):
    img = bpy.data.images.new(name, RES, RES, float_buffer=True, alpha=True); img.colorspace_settings.name = 'Non-Color'; tex.image = img; N.active = tex; tex.select = True; L.new(sock, em.inputs[0]); sc.cycles.samples = spp; bpy.ops.object.bake(type='EMIT'); a = np.zeros(RES * RES * 4, 'f'); img.pixels.foreach_get(a); np.save(os.path.join(OUT, name + '.npy'), a.reshape(RES, RES, 4)[::-1].astype('f2' if name != 'pos' else 'f4')); print('BAKED', name)
# ---- the shape itself, packed small: corners shared, 16 bits each
uv.data.foreach_get('uv', ids); vi = np.zeros(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); G = np.repeat([grp[i] for i in range(len(grp))], 3)
np.savez(os.path.join(OUT, 'mesh.npz'), p=co[vi], uv=ids.reshape(-1, 2), g=G, m=np.repeat([mt[i] for i in range(len(me.polygons))], 3))
json.dump({'glass': [[W(x, y, F(x, y, o)) for x, y in g] for o, g in ((1.3, [(600, 296), (760, 326), (739, 360), (632, 338)]), (1.42, [(630, 349), (735, 369), (697, 510), (627, 494)]))] + [RGL], 'eyes': eye, 'seg': SEG, 'torn': [T4(*p) for p in ((1100, 440, -1.9), (1090, 462, -1.7), (1112, 425, -2.3), (1075, 480, -2.0))], 'tips': [W(30, 17, -1.4), W(488, 14, -1), W(928, 136, -1.4), W(1096, 414, -2)]}, open(os.path.join(OUT, 'marks.json'), 'w'))
