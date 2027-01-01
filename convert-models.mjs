// Turns the gallery's GLB keepsakes into one light file the game can carry: node convert-models.mjs <deps folder>
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { pathToFileURL, fileURLToPath } from 'url';
const dep = process.argv[2],
  req = createRequire(path.join(dep, 'x.js')),
  imp = n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await imp('@gltf-transform/core'),
  { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions'),
  F = await imp('@gltf-transform/functions'),
  draco = req('draco3dgltf'),
  sharp = req('sharp'),
  { MeshoptSimplifier } = await imp('meshoptimizer');
MeshoptSimplifier.useExperimentalFeatures = true;
await MeshoptSimplifier.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'draco3d.decoder': await draco.createDecoderModule() });
const here = path.dirname(fileURLToPath(import.meta.url)),
  src = path.join(here, '../fort-gotten-gallery/models');
const want = {
  'wp-stash': 512,
  'ice-cream-truck': 512,
  'the-camps': 512,
  'sam-light-fort': 512,
  'sam-pink-mask': 512,
  'antenna-0001': 512,
  'burukat-radio': 512,
  'w-astros-beast': 768,
  'w-broken-mindbook': 768,
  'sg-misty-antennas': 256,
  'sg-playing-kidz': 256,
  'badge-half': 512,
  'wp-horizon': 512,
  'wp-stop': 512,
  'ld-kidz': 512,
  'ld-movement': 512,
  'card-junkyard': 512,
  'sam-helmet': 512
};
const out = {},
  b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
for (const k in want) {
  const f = fs.readdirSync(src).find(x => x.startsWith(k + '.')),
    doc = await io.read(path.join(src, f));
  for (const a of doc.getRoot().listAnimations()) a.dispose();
  const heavy = k.startsWith('sg-');
  if (heavy) {
    // the loose snowflakes are drawn live in the game instead
    const ns = doc
        .getRoot()
        .listNodes()
        .filter(n => n.getMesh()),
      use = new Map(),
      size = n => {
        const b = F.getBounds(n);
        return Math.max(...b.max.map((v, i) => v - b.min[i]));
      };
    const big = Math.max(...ns.map(size));
    let cut = 0;
    for (const n of ns) {
      const q = n.getMesh().listPrimitives()[0].getMaterial();
      use.set(q, (use.get(q) || 0) + 1);
    }
    for (const n of ns)
      if (use.get(n.getMesh().listPrimitives()[0].getMaterial()) > 100 && size(n) < big * 0.06) {
        n.setMesh(null);
        cut++;
      }
    console.log(k, 'flakes left out:', cut, 'kept:', ns.length - cut);
    await doc.transform(F.prune());
  }
  await doc.transform(
    F.dequantize(),
    F.flatten(),
    F.join({ keepNamed: false }),
    d => {
      for (const m of d.getRoot().listMeshes())
        for (const p of m.listPrimitives())
          for (const x of p.listSemantics()) {
            const t = p.getMaterial();
            if (
              /NORMAL|TANGENT|COLOR/.test(x) ||
              (/TEXCOORD/.test(x) && t && !t.getBaseColorTexture() && !t.getEmissiveTexture())
            )
              p.setAttribute(x, null);
          }
    },
    F.weld()
  );
  const tris = d =>
      d
        .getRoot()
        .listMeshes()
        .flatMap(m => m.listPrimitives())
        .reduce((s, p) => s + (p.getIndices()?.getCount() || 0) / 3, 0),
    t0 = tris(doc);
  if (t0 > 9000)
    await doc.transform(
      F.simplify({
        simplifier: MeshoptSimplifier,
        ratio: (heavy ? 22000 : 8000) / t0,
        error: heavy ? 0.05 : 0.006,
        lockBorder: false
      })
    );
  const M = { tex: [], prims: [] },
    seen = new Map(),
    mats = [];
  for (const n of doc.getRoot().listNodes()) {
    const mesh = n.getMesh();
    if (!mesh) continue;
    const m = n.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const mt = p.getMaterial(),
        P = p.getAttribute('POSITION'),
        T = p.getAttribute(`TEXCOORD_${mt?.getBaseColorTextureInfo()?.getTexCoord() || 0}`),
        I = p.getIndices(),
        n = P.getCount(),
        pos = new Float32Array(n * 3),
        uv = new Float32Array(n * 2),
        e = [];
      for (let i = 0; i < n; i++) {
        P.getElement(i, e);
        const [x, y, z] = e;
        for (let j = 0; j < 3; j++) pos[i * 3 + j] = m[j] * x + m[4 + j] * y + m[8 + j] * z + m[12 + j];
        if (T) {
          T.getElement(i, e);
          uv[i * 2] = e[0];
          uv[i * 2 + 1] = e[1];
        }
      }
      const xf = mt?.getBaseColorTextureInfo()?.getExtension('KHR_texture_transform');
      if (xf) {
        const [ox, oy] = xf.getOffset(),
          [sx, sy] = xf.getScale(),
          r = xf.getRotation(),
          c = Math.cos(r),
          s = Math.sin(r);
        for (let i = 0; i < n; i++) {
          const u = uv[i * 2] * sx,
            v = uv[i * 2 + 1] * sy;
          uv[i * 2] = c * u + s * v + ox;
          uv[i * 2 + 1] = -s * u + c * v + oy;
        }
      }
      const tx = async (t, q) => {
        if (!t) return -1;
        if (!seen.has(t)) {
          const b = await sharp(t.getImage())
            .resize(want[k], want[k], { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer();
          seen.set(t, M.tex.length);
          M.tex.push('data:image/webp;base64,' + b.toString('base64'));
        }
        return seen.get(t);
      };
      const tr = mt?.getExtension('KHR_materials_transmission')?.getTransmissionFactor() || 0,
        alpha = mt?.getAlphaMode() || 'OPAQUE',
        c = mt?.getBaseColorFactor() || [1, 1, 1, 1],
        em = mt?.getEmissiveFactor() || [0, 0, 0];
      const q = {
        pos,
        uv,
        idx: I ? Array.from(I.getArray()) : Array.from({ length: n }, (_, i) => i),
        c: c.slice(0, 3),
        a: tr > 0.3 ? 0.12 : alpha === 'BLEND' ? c[3] : 1,
        cut: alpha === 'MASK' ? 1 : 0,
        blend: alpha === 'BLEND' || tr > 0.3 ? 1 : 0,
        t: await tx(mt?.getBaseColorTexture()),
        e: em,
        et: em.some(v => v > 0) ? await tx(mt?.getEmissiveTexture()) : -1
      };
      const key = JSON.stringify([q.c, q.a, q.cut, q.blend, q.t, q.e, q.et]),
        g = M.prims.find(g => g.key === key);
      if (g) g.list.push(q);
      else M.prims.push({ key, list: [q], c: q.c, a: q.a, cut: q.cut, blend: q.blend, t: q.t, e: q.e, et: q.et });
      mats.push(`${mt?.getName()}:${alpha}${tr ? ' glass' : ''}`);
    }
  }
  // one buffer per look, positions packed to 16 bits
  let lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9];
  for (const g of M.prims)
    for (const q of g.list)
      for (let i = 0; i < q.pos.length; i++) {
        lo[i % 3] = Math.min(lo[i % 3], q.pos[i]);
        hi[i % 3] = Math.max(hi[i % 3], q.pos[i]);
      }
  M.lo = lo;
  M.hi = hi;
  for (const g of M.prims) {
    let P = [],
      T = [],
      X = [];
    for (const q of g.list) {
      const o = P.length / 3;
      for (let i = 0; i < q.pos.length; i++)
        P.push(Math.round(((q.pos[i] - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1)) * 65535));
      for (const v of q.uv) T.push(v);
      for (const v of q.idx) X.push(v + o);
    }
    if (X.length > 45000) {
      const [ix] = MeshoptSimplifier.simplifySloppy(
          Uint32Array.from(X),
          Float32Array.from(P, v => v / 65535),
          3,
          null,
          33000,
          0.02
        ),
        map = new Map(),
        p2 = [],
        t2 = [];
      X = Array.from(ix, v => {
        if (!map.has(v)) {
          map.set(v, map.size);
          p2.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
          t2.push(T[v * 2], T[v * 2 + 1]);
        }
        return map.get(v);
      });
      P = p2;
      T = t2;
    }
    M.tris = (M.tris || 0) + X.length / 3;
    g.p = b64(Uint16Array.from(P));
    g.u = b64(Float32Array.from(T));
    g.i = b64(Uint32Array.from(X));
    delete g.list;
    delete g.key;
  }
  out[k] = M;
  console.log(
    k,
    Math.round(t0),
    '->',
    M.tris,
    'tris',
    M.prims.length,
    'parts',
    M.tex.length,
    'images',
    Math.round(JSON.stringify(M).length / 1024) + ' KB',
    mats.slice(0, 6).join(', ')
  );
}
fs.writeFileSync(path.join(here, 'src/keepsakes.json'), JSON.stringify(out));
console.log(Math.round(fs.statSync(path.join(here, 'src/keepsakes.json')).size / 1024), 'KB');
