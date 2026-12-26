# Turns the baked shape into painted metal: sun-worn paint, chips down to steel on every edge, rust that runs, grime where water sits, and what the crew drew on it.
import numpy as np, sys, os, json
D = sys.argv[1]; A = lambda n: np.load(os.path.join(D, n + '.npy')).astype('f4'); pos, nor, bev, ao, mt = [A(n)[..., :3] for n in ('pos', 'nor', 'bev', 'ao', 'mat')]; R = pos.shape[0]
# the baked margin is kept; the rest of the picture is skipped
lin = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)], 'f4')
on = (np.abs(nor).sum(-1) > .1); P = pos[on]; Ng = nor[on]; Nb = bev[on]; Ng /= np.linalg.norm(Ng, axis=1, keepdims=True); Nb /= np.maximum(np.linalg.norm(Nb, axis=1, keepdims=True), 1e-4); O = np.clip(ao[on][:, 0], 0, 1); M = np.rint(mt[on][:, 0]).astype(int); GR = np.rint(mt[on][:, 1]).astype(int); P = P - np.outer(GR, [60, 0, 0]).astype('f4')
rs = np.random.RandomState(4); LAT = rs.rand(64, 64, 64).astype('f4')
TURN = np.array([[.76, .41, -.5], [-.56, .81, -.18], [.33, .42, .85]], 'f4')
def ns(p):   # turned off the axes, so nothing lines up with the plates
    return raw(p @ TURN)
def raw(p):
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); i &= 63; j = (i + 1) & 63; X, Y, Z = f.T; a = lambda x, y, z: LAT[x, y, z]
    return ((a(i[:, 0], i[:, 1], i[:, 2]) * (1 - X) + a(j[:, 0], i[:, 1], i[:, 2]) * X) * (1 - Y) + (a(i[:, 0], j[:, 1], i[:, 2]) * (1 - X) + a(j[:, 0], j[:, 1], i[:, 2]) * X) * Y) * (1 - Z) + ((a(i[:, 0], i[:, 1], j[:, 2]) * (1 - X) + a(j[:, 0], i[:, 1], j[:, 2]) * X) * (1 - Y) + (a(i[:, 0], j[:, 1], j[:, 2]) * (1 - X) + a(j[:, 0], j[:, 1], j[:, 2]) * X) * Y) * Z
def fbm(p, o=4, g=.5):
    s = 0; w = 0; k = 1
    for i in range(o): s = s + ns(p * 2.03 ** i + 7.3 * i) * k; w += k; k *= g
    return s / w
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); mix = lambda a, b, t: a + (b - a) * t[:, None]
# ---- what the drawing says: stickers, writing, cracks and rust are read from it, at the very spot they are drawn
J = json.load(open(os.path.join(D, 'marks.json'))); SW, SH = 1134, 1032; SP = np.fromfile(os.path.join(D, 'head.rgba'), 'u1').reshape(SH, SW, 4).astype('f4') / 255; EX = np.fromfile(os.path.join(D, 'marks.rgba'), 'u1').reshape(SH * 2, SW * 2, 4).astype('f4') / 255; YY, XX = np.mgrid[0:SH, 0:SW].astype('f4'); A0 = SP[..., 3]; SP = SP[..., :3]; lum = SP @ np.array([.3, .59, .11], 'f4')
def dist(seg):
    d = np.full((SH, SW), 99, 'f4')
    for a, b, c, e in seg:
        x0, x1 = max(0, int(min(a, c)) - 14), min(SW, int(max(a, c)) + 15); y0, y1 = max(0, int(min(b, e)) - 14), min(SH, int(max(b, e)) + 15)
        if x0 >= x1 or y0 >= y1: continue
        X = XX[y0:y1, x0:x1]; Y = YY[y0:y1, x0:x1]; L = max((c - a) ** 2 + (e - b) ** 2, 1e-3); t = np.clip(((X - a) * (c - a) + (Y - b) * (e - b)) / L, 0, 1); d[y0:y1, x0:x1] = np.minimum(d[y0:y1, x0:x1], np.hypot(X - a - (c - a) * t, Y - b - (e - b) * t))
    return d
def blur(a, k):
    for ax in (0, 1):
        for _ in range(2): c = np.cumsum(np.pad(a, [(k + 1, k) if i == ax else (0, 0) for i in (0, 1)], mode='edge'), ax); a = (np.take(c, range(2 * k + 1, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - 2 * k - 1), ax)) / (2 * k + 1)
    return a
def poly(P):
    m = np.zeros((SH, SW), bool); n = len(P)
    for i in range(n):
        (a, b), (c, e) = P[i], P[(i + 1) % n]
        if b != e: m ^= ((b > YY) != (e > YY)) & (XX < (c - a) * (YY - b) / (e - b) + a)
    return m
oval = lambda x, y, a, b=None: ((XX - x) / a) ** 2 + ((YY - y) / (b or a)) ** 2 < 1
ED = dist(J['seg']); skip = np.zeros((SH, SW), bool)   # glass, grille, eyes, vents and leaves are not writing
for q in ([(592, 285), (766, 318), (742, 365), (702, 515), (672, 632), (608, 620), (628, 500), (622, 343)], [(430, 560), (600, 590), (605, 680), (520, 755), (440, 660)], [(662, 640), (800, 645), (800, 705), (766, 736), (712, 736), (664, 705)], [(400, 740), (500, 762), (436, 830), (425, 930), (340, 930), (362, 800)], [(705, 810), (795, 826), (790, 1000), (720, 1000)], [(0, 520), (262, 500), (262, 610), (315, 640), (325, 720), (240, 730), (245, 760), (300, 840), (440, 860), (470, 1032), (0, 1032)], [(480, 1032), (640, 850), (680, 840), (760, 930), (780, 835), (850, 830), (900, 745), (912, 600), (1134, 600), (1134, 1032)], [(590, 200), (770, 220), (770, 320), (590, 282)]): skip |= poly(q)
ink = (1 - sm(.11, .22, lum)) * sm(5.5, 9.0, ED) * ~skip * (A0 > .9)
rst = sm(.10, .24, SP[..., 0] - SP[..., 1]) * (1 - sm(.42, .52, SP[..., 0] - SP[..., 1])) * ~skip; rst = blur(rst.astype('f4'), 2)
stick = np.zeros((SH, SW), 'f4'); keepink = np.zeros((SH, SW), bool)
def lift(m, how, lo=.10, hi=.22):   # full: all of it. diff: whatever is not the plate it sits on
    global stick
    if how == 'full': a = blur(m.astype('f4'), 1)
    else: ring = (blur(m.astype('f4'), 3) > .02) & ~m & (lum > .2); base = np.median(SP[ring], 0); a = sm(lo, hi, np.linalg.norm(SP - base, axis=2)) * m * (lum > .13)
    stick = np.maximum(stick, a); rst[m] *= 1 - np.clip(a[m] * 2, 0, 1)
lift(poly([(143, 200), (165, 192), (194, 194), (190, 215), (184, 240), (150, 243), (146, 225)]), 'diff'); lift(poly([(186, 238), (196, 233), (236, 268), (228, 276)]), 'diff'); lift(poly([(262, 262), (282, 259), (298, 272), (352, 325), (345, 332), (318, 331), (280, 314), (262, 290)]), 'diff', .16, .26); lift(oval(303, 369, 9), 'full'); lift(poly([(258, 376), (270, 372), (300, 380), (326, 400), (322, 410), (296, 408), (262, 390)]), 'diff', .14, .24); lift(poly([(338, 350), (352, 397), (312, 381)]), 'diff')
lift(oval(761, 562, 19), 'full'); lift(oval(557, 547, 14, 15), 'full'); lift(poly([(769, 530), (780, 527), (786, 541), (801, 545), (804, 562), (796, 581), (788, 579), (779, 556), (768, 545)]), 'full'); lift(poly([(526, 502), (536, 502), (536, 514), (530, 535), (522, 536), (522, 522)]), 'full'); lift(oval(901, 457, 12, 16) & (XX > 893), 'diff'); lift(poly([(914, 424), (950, 408), (972, 401), (981, 425), (962, 440), (950, 452), (920, 448)]), 'diff', .2, .32)
lift(poly([(1020, 392), (1034, 382), (1054, 382), (1064, 400), (1030, 412), (1022, 408)]), 'diff', .2, .32); lift(poly([(966, 470), (985, 428), (1055, 430), (1066, 470), (1045, 494), (990, 505)]), 'diff', .10, .2); lift(poly([(902, 480), (930, 480), (950, 520), (944, 535), (906, 542)]), 'diff', .08, .2); lift(poly([(345, 472), (388, 478), (386, 512), (350, 502)]), 'diff', .08, .18); lift(poly([(368, 588), (400, 580), (400, 602), (378, 614)]), 'diff', .08, .18); lift(poly([(460, 672), (486, 676), (482, 708), (462, 704)]), 'diff', .10, .2); lift(poly([(733, 757), (756, 766), (752, 776), (732, 764)]), 'diff', .10, .2); lift(poly([(360, 418), (396, 432), (396, 450), (382, 468), (362, 440)]), 'diff', .08, .18)
def samp(I, p, k=1):
    x = np.clip((p[:, 0] * 60 + 640) * k - .5, 0, I.shape[1] - 2.01); y = np.clip((950 - p[:, 1] * 60) * k - .5, 0, I.shape[0] - 2.01); i = x.astype(int); j = y.astype(int); f = x - i; g = y - j
    if I.ndim == 3: f = f[:, None]; g = g[:, None]
    return (I[j, i] * (1 - f) + I[j, i + 1] * f) * (1 - g) + (I[j + 1, i] * (1 - f) + I[j + 1, i + 1] * f) * g
unlin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 1e-6) + .055) / 1.055) ** 2.4)
front = sm(.10, .22, Ng[:, 2]) * (GR == 0) * ~np.isin(M, (3, 5)); side = (1 - sm(.3, .5, Ng[:, 2])) * (GR == 0) * (M < 3)
# seams and rivets where nobody drew any: the sides, the back and the pieces lying about
def seams(p):
    s = np.abs(Ng[:, 0]) > .55; u = np.where(s, p[:, 2], p[:, 0]); v = p[:, 1]; a = u * .62 + np.floor(v / 2.3) * .37; d = np.minimum(np.abs((a + .5) % 1 - .5) / .62, np.abs((v / 2.3 + .5) % 1 - .5) * 2.3); r = np.hypot((u / .5 % 1 - .5) * .5, np.abs(np.abs((v / 2.3 + .5) % 1 - .5) * 2.3 - .17)); return -.03 * (1 - sm(.012, .034, d)) + .03 * (1 - sm(.018, .046, r))
edge = np.clip(1 - (Nb * Ng).sum(1), 0, 1) * 5.0
def chips(p): return fbm(p * 7.1, 5, .62) + .34 * (ns(p * .9 + 3) - .5)
def height(p):
    h = -front * .03 * sm(.35, .65, samp(ink, p)) + side * seams(p) + (GR > 0) * (M < 3) * seams(p * 1.7) * .5; c = np.clip(edge, 0, 1); k = sm(.795, .82, chips(p) + c * .35); return h - .018 * k * (M < 3) + (fbm(p * 1.25, 2) - .5) * .09 * (M < 3) + (ns(p * 26) - .5) * .004 + (fbm(p * np.array([9, 34, 9], 'f4'), 2) - .5) * .035 * (M == 6)
C = np.stack([lin(c) for c in ('#a42a23', '#bfae92', '#736a63', '#14100f', '#9a9793', '#641310', '#bfb191')])[np.clip(M, 0, 6)]
turned = (M == 1) * (GR == 0) * sm(-.25, -.5, Ng[:, 0]) * sm(-.5, .0, P[:, 0] * 0 + Ng[:, 2]); C = mix(C, lin('#7d7269') + 0 * C, turned * .8)   # the drawing has every cream block grey on its left side
paint = (M < 3) | (M == 5); n1 = fbm(P * .7, 4); n2 = fbm(P * 3.1 + 5, 3); C = C * (.74 + .52 * n1 + .16 * (n2 - .5))[:, None]
C = np.where(((M == 0) | (M == 5))[:, None], mix(C, C * [1.16, 1.5, 1.42], sm(.5, .72, n1) * sm(-.1, .8, Ng[:, 1]) * .55), C)          # sun has bleached the red that faces up
d = samp(EX, P, 2); st = sm(.35, .65, samp(stick, P)) * front; wear = .97 - .35 * sm(.60, .72, fbm(P * 7, 3)); C = mix(C, unlin(d[:, :3]), d[:, 3] * front * wear); C = mix(C, unlin(samp(SP, P)), st * wear)
iw = sm(.35, .62, samp(ink, P)) * front; C = mix(C, lin('#1a1210') + 0 * C, iw * .86); seam = side * np.clip(-seams(P) * 34, 0, 1); C *= (1 - .78 * seam)[:, None]
ed = np.clip(edge, 0, 1); ch = chips(P) - st * .3; k0 = sm(.77, .795, ch + ed * .35) * (M < 3); k1 = sm(.795, .82, ch + ed * .35) * (M < 3); C = mix(C, lin('#4d3a32') + 0 * C, k0 * .75); steel = lin('#8b8580') * (.6 + .7 * n2)[:, None]; C = mix(C, steel, k1 * .9)
# rust: out of the chips and seams, down the plates, thickest where the painting has it
spots = np.zeros(len(P), 'f4')
spots = np.where(M != 0, samp(rst, P) * 1.5, 0) * front * (M != 5) * (1 - st)
run = sum(raw(P * np.array([4.2, .42, 4.2], 'f4') * 2 ** i + 5 * i) * .5 ** i for i in range(3)) / 1.75; wall = 1 - np.abs(Ng[:, 1]); ru = fbm(P * 2.3 + 11, 5, .6); rust = (1 - .85 * st) * sm(.60, .76, ru * .72 + run * .34 * wall + spots * .30 + k1 * .06 + seam * .07 - .02 + .05 * sm(3, 0, P[:, 1])) * (M != 3) * (M != 6)
rc = mix(lin('#3a1a0e') + 0 * C, lin('#94481f') + 0 * C, np.clip(n2 * 1.5 - .25, 0, 1)); C = mix(C, rc * (.7 + .6 * fbm(P * 11, 2))[:, None], rust * .9); stain = sm(.5, .7, run) * wall * (.35 + spots) * (1 - rust) * (M < 3); C = mix(C, C * lin('#d09a70') * 1.25, np.clip(stain, 0, 1) * .75)
# grime where it is closed in, soot-dark drips, mud and green at the foot
C *= (.30 + .70 * O ** .85)[:, None]; C = mix(C, lin('#3b3024') + 0 * C, (1 - sm(.35, .85, O)) * .5 * (M != 3)); drip = sm(.60, .76, sum(raw(P * np.array([6.5, .3, 6.5], 'f4') * 2 ** i + 21) * .5 ** i for i in range(3)) / 1.75) * wall; C *= (1 - .42 * drip * (M < 3))[:, None]
low = np.where(GR == 0, sm(2.4, -.4, P[:, 1] + (n1 - .5) * 3.2), sm(.9, -.3, P[:, 1] + (n1 - .5) * 1.6)); C = mix(C, lin('#4a3b29') * (.6 + .8 * n2)[:, None], low * .72); up = sm(.35, .9, Ng[:, 1]); mo = np.clip(up * sm(.46, .62, fbm(P * 1.7 + 40, 4)) * .8 * (.35 + .65 * sm(1.0, 0, np.abs(P[:, 2] + 1.5) - 3)) + low * sm(.5, .62, ru) * .7, 0, 1) * (M != 3); C = mix(C, lin('#4f5a22') * (.45 + 1.1 * fbm(P * 9, 3))[:, None], mo)
ro = np.full(len(P), .42, 'f4'); ro = np.where(M == 3, .8, np.where(M == 4, .34, np.where(M == 6, .95, ro))) + (n2 - .5) * .22 + low * .3; ro = ro + (.95 - ro) * np.maximum(rust, mo); ro = ro + (.3 - ro) * k1 * (1 - rust) * .7; ro += drip * .1
# the lie of the surface: rounded edges, plus the slope of everything above
T = np.cross(Ng, np.where(np.abs(Ng[:, 1:2]) > .9, [[1, 0, 0]], [[0, 1, 0]])); T /= np.linalg.norm(T, axis=1, keepdims=True); B = np.cross(Ng, T); e = .014; h0 = height(P); rough = lambda p: h0 * 0
gx = (height(P + T.astype('f4') * e) - height(P - T.astype('f4') * e)) / (2 * e); gy = (height(P + B.astype('f4') * e) - height(P - B.astype('f4') * e)) / (2 * e); lim = np.maximum(1, np.hypot(gx, gy) / 1.1); N = Nb - T * (gx / lim)[:, None] - B * (gy / lim)[:, None]; N /= np.linalg.norm(N, axis=1, keepdims=True)
enc = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
def out(name, v, bg):
    I = np.empty((R, R, 3), 'u1'); I[:] = bg; I[on] = np.clip(v * 255 + .5, 0, 255).astype('u1'); I.tofile(os.path.join(D, name))
out('color.rgb', enc(np.clip(C, 0, 1)), (60, 45, 38)); out('normal.rgb', N * .5 + .5, (128, 128, 255)); out('rough.rgb', np.repeat(np.clip(ro, 0, 1)[:, None], 3, 1), (128, 128, 128)); print('painted', R, on.mean())
