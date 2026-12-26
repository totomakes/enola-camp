# Packs the baked helmet into src/helmet.json: welded 16-bit shape, and three webp pictures (colour, surface direction, shine).
#   python pack.py OUTDIR ../../src/helmet.json      (needs numpy, and cwebp or magick)
import numpy as np, json, sys, os, base64, subprocess
D, OUT = sys.argv[1], sys.argv[2]; Z = np.load(os.path.join(D, 'mesh.npz')); J = json.load(open(os.path.join(D, 'marks.json'))); p, uv, g = Z['p'].astype('f8'), Z['uv'].astype('f8'), Z['g'].ravel()
if len(g) * 3 == len(p): g = np.repeat(g, 3)
lo, hi = p.min(0), p.max(0); P = np.round((p - lo) / (hi - lo) * 16383).astype('u2'); T = np.round(np.clip(uv, 0, 1) * 4095).astype('u2'); parts = []; V = []; I = []; n = 0
for k in range(int(g.max()) + 1):
    m = g == k; a = np.concatenate([P[m], T[m]], 1).reshape(-1, 3, 5); q = a[..., :3].astype('i8'); c = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); a = a[np.abs(c).sum(1) > 0]
    u, inv = np.unique(a.reshape(-1, 5), axis=0, return_inverse=True); inv = inv.ravel()
    # first use first: neighbours sit together, which packs smaller
    order = np.full(len(u), -1, 'i8'); _, f = np.unique(inv, return_index=True); r = np.argsort(f); order[r] = np.arange(len(u)); V.append(u[r]); I.append(order[inv]); parts.append([n, len(u), len(inv)]); n += len(u); b = p[m]; print(k, 'corners', len(u), 'tris', len(inv) // 3, b.min(0).round(2), b.max(0).round(2))
V = np.concatenate(V); d = np.diff(V.astype('i4'), axis=0, prepend=np.zeros((1, 5), 'i4')).astype('i2'); I = np.concatenate(I)
planes = d.T.astype('<i2').tobytes(); planes = np.frombuffer(planes, 'u1').reshape(-1, 2).T.tobytes()   # low bytes, then high bytes
di = []
for _, _, k in parts:   # each part counts from zero
    a = I[len(di):len(di) + k]; di += (np.concatenate([[0], np.maximum.accumulate(a)[:-1] + 1]) - a).tolist()
di = np.array(di)
print('index steps up to', di.max()); ib = np.frombuffer(di.astype('<u4').tobytes(), 'u1').reshape(-1, 4)[:, :3].T.tobytes()
B = lambda b: base64.b64encode(b).decode(); pic = {}
for name, size, q in (('color', 2048, 62), ('normal', 1024, 60), ('rough', 768, 40)):
    f = os.path.join(D, name + '.webp'); subprocess.run(['magick', os.path.join(D, name + '.png'), '-resize', f'{size}x{size}', '-quality', str(q), f], check=True); pic[name] = B(open(f, 'rb').read()); print(name, os.path.getsize(f) // 1024, 'KB')
json.dump({'lo': lo.round(4).tolist(), 'hi': hi.round(4).tolist(), 'n': len(V), 'parts': parts, 'v': B(planes), 'i': B(ib), 'pic': pic, 'glass': J['glass'], 'eyes': J['eyes'], 'torn': J['torn'], 'tips': J['tips']}, open(OUT, 'w')); print('total', os.path.getsize(OUT) // 1024, 'KB'); os.system(f'gzip -c "{OUT}" | wc -c')
