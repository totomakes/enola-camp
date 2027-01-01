// The six records of Ripio. Each is a small piece of its own: a bass, warm chords in the middle, a tune on top, a little sparkle above that, and soft drums where they suit. Every instrument is worked out here, sample by sample, and the whole side is pressed once into memory when you put it on, so playing it costs next to nothing. All the tunes were written for this game.
// The keys all share the five notes that the rest of the game chimes in (D F G A C), so finding a cap never sounds wrong over a record.
const RATE = 24000,
  TAU = Math.PI * 2,
  hz = n => 440 * 2 ** ((n - 69) / 12),
  cl = (v, a, b) => Math.max(a, Math.min(b, v));
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
  acc = s => (s === '#' ? 1 : s === 'b' ? -1 : 0);
export const pitch = s => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s);
  return STEPS[m[1]] + acc(m[2]) + 12 * (+m[3] + 1);
};
const KINDS = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  7: [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  m7b5: [0, 3, 6, 10],
  sus: [0, 5, 7, 10]
};
export const chord = s => {
  const m = /^([A-G])([#b]?)(.*)$/.exec(s);
  return { root: (STEPS[m[1]] + acc(m[2]) + 12) % 12, iv: KINDS[m[3]] };
};
// A bar is its chord, then the tune: a note and how many beats it lasts; r is a rest.
// tempo is beats a minute, per is beats in a bar, swing is where the off-beat falls inside the beat
export const SONGS = [
  {
    n: 'Rust lullaby',
    key: 'F',
    tempo: 84,
    per: 3,
    swing: 0.5,
    form: 'ABCB',
    parts: {
      A: [
        'F | A4 2 C5 1',
        'Am | E5 2 C5 1',
        'Bb | D5 1.5 C5 .5 Bb4 1',
        'F | A4 3',
        'Dm | F4 1 A4 1 D5 1',
        'Gm | D5 2 Bb4 1',
        'C7 | C5 1 Bb4 1 G4 1',
        'C7 | G4 2 r 1'
      ],
      B: [
        'F | A4 2 C5 1',
        'Am | E5 2 C5 1',
        'Bb | F5 1.5 D5 .5 Bb4 1',
        'F | A4 1 C5 2',
        'Dm | D5 1 A4 1 F4 1',
        'Gm | G4 1 Bb4 1 D5 1',
        'C7 | E5 1 C5 1 Bb4 1',
        'F | A4 2 r 1'
      ],
      C: [
        'Bb | D5 1 F5 2',
        'C | E5 2 C5 1',
        'Am | C5 2 A4 1',
        'Dm | D5 3',
        'Bb | D5 1 F5 1 Bb5 1',
        'F | A5 2 F5 1',
        'Gm | G5 1.5 F5 .5 D5 1',
        'C7 | E5 1 C5 1 Bb4 1'
      ]
    },
    bass: 'waltz',
    comp: 'arp',
    mid: 'nylon',
    pad: 'reeds',
    lead: 'box',
    high: 'glass',
    drums: 'hush',
    mix: { bass: 0.5, mid: 0.87, pad: 0.07, lead: 0.66, high: 0.26, drums: 1.13, room: 0.3 },
    top: 8200
  },
  {
    n: 'Catwalk two-step',
    key: 'Dm',
    tempo: 116,
    per: 4,
    swing: 0.64,
    form: 'ABCB',
    parts: {
      A: [
        'Dm | r .5 A4 .5 D5 .5 E5 .5 F5 1 D5 1',
        'Dm | A4 2 r 2',
        'Gm7 | r .5 Bb4 .5 D5 .5 F5 .5 G5 1 F5 1',
        'C7 | E5 2 r 1 C5 1',
        'F | A4 .5 C5 .5 F5 1 E5 .5 C5 .5 A4 1',
        'Bb | Bb4 .5 D5 .5 F5 1 D5 2',
        'Em7b5 | G4 .5 Bb4 .5 D5 1 E5 .5 D5 .5 Bb4 1',
        'A7 | A4 1 C#5 1 r 2'
      ],
      B: [
        'Dm | r .5 A4 .5 D5 .5 E5 .5 F5 1 D5 1',
        'Dm | A5 1.5 F5 .5 D5 1 r 1',
        'Gm7 | r .5 Bb4 .5 D5 .5 F5 .5 G5 1 F5 1',
        'C7 | E5 1 G5 1 E5 .5 C5 .5 Bb4 1',
        'F | A4 .5 C5 .5 F5 1 E5 .5 C5 .5 A4 1',
        'Em7b5 | Bb4 .5 D5 .5 E5 1 D5 2',
        'A7 | C#5 .5 E5 .5 G5 1 E5 .5 C#5 .5 A4 1',
        'Dm | D5 2 r 2'
      ],
      C: [
        'Gm7 | D5 1 F5 1 G5 1.5 F5 .5',
        'C7 | E5 1 G5 1 Bb5 1 G5 1',
        'F | A5 1.5 F5 .5 C5 2',
        'Dm | D5 1 F5 1 A5 2',
        'Gm7 | Bb5 1.5 A5 .5 G5 1 D5 1',
        'Em7b5 | E5 1 G5 1 Bb5 1 G5 1',
        'A7 | A5 1 E5 1 C#5 1 E5 1',
        'A7 | A4 2 r 2'
      ]
    },
    bass: 'walk',
    comp: 'chop',
    mid: 'steel',
    pad: null,
    lead: 'reed',
    high: 'vibes',
    drums: 'brush',
    mix: { bass: 1.59, mid: 2.97, pad: 0, lead: 0.66, high: 0.92, drums: 2.3, room: 0.2 },
    top: 8000
  },
  {
    n: 'Seven o\u2019clock at the gate',
    key: 'C',
    tempo: 112,
    per: 4,
    swing: 0.54,
    form: 'ABCB',
    parts: {
      A: [
        'C | G4 1 C5 1 E5 1.5 D5 .5',
        'F | C5 1 A4 1 C5 2',
        'C | E5 1 G5 1 E5 1 C5 1',
        'G | D5 3 r 1',
        'Am | E5 1 C5 1 A4 1 C5 1',
        'F | F5 1.5 E5 .5 C5 2',
        'Dm | D5 1 F5 1 A5 1 F5 1',
        'G | G5 2 D5 1 r 1'
      ],
      B: [
        'C | G4 1 C5 1 E5 1.5 D5 .5',
        'F | C5 1 A4 1 F5 2',
        'C | E5 1 G5 1 E5 1 C5 1',
        'G | D5 1 B4 1 G4 1 r 1',
        'Am | E5 1.5 D5 .5 C5 1 A4 1',
        'F | A4 1 C5 1 F5 2',
        'G | D5 1 G5 1 D5 1 B4 1',
        'C | C5 3 r 1'
      ],
      C: [
        'F | A5 1.5 G5 .5 F5 2',
        'G | G5 1 D5 1 B4 2',
        'Em | E5 1 G5 1 B5 2',
        'Am | A5 1.5 G5 .5 E5 2',
        'F | F5 1 A5 1 C6 2',
        'C | G5 2 E5 2',
        'Dm | F5 1.5 E5 .5 D5 1 A4 1',
        'G | B4 1 D5 1 G5 1 r 1'
      ]
    },
    bass: 'two',
    comp: 'strum',
    mid: 'uke',
    pad: 'reeds',
    lead: 'whistle',
    high: 'bells',
    drums: 'march',
    mix: { bass: 1.87, mid: 3.22, pad: 0.21, lead: 0.66, high: 1.2, drums: 1.94, room: 0.24 },
    top: 9000
  },
  {
    n: 'Static, side B',
    key: 'Gm',
    tempo: 78,
    per: 4,
    swing: 0.57,
    form: 'AB',
    parts: {
      A: [
        'Ebmaj7 | r 1 G4 .5 Bb4 .5 D5 2',
        'Dm7 | C5 1.5 A4 .5 F4 2',
        'Cm7 | r 1 G4 1 Bb4 1 C5 1',
        'F7 | A4 3 r 1',
        'Ebmaj7 | r 1 Bb4 .5 D5 .5 G5 2',
        'Dm7 | F5 1.5 D5 .5 A4 2',
        'Gm7 | Bb4 1 D5 1 F5 .5 D5 .5 Bb4 1',
        'Gm7 | G4 3 r 1'
      ],
      B: [
        'Cm7 | Eb5 1.5 D5 .5 C5 2',
        'Dm7 | F5 1.5 C5 .5 A4 2',
        'Ebmaj7 | G5 1.5 F5 .5 Eb5 1 Bb4 1',
        'F7 | C5 1 Eb5 1 A5 2',
        'Cm7 | Bb5 1 G5 1 Eb5 2',
        'Dm7 | A5 1 F5 1 D5 2',
        'Gm7 | r 1 D5 .5 F5 .5 Bb5 1 G5 1',
        'F7 | F5 1 Eb5 1 C5 1 A4 1'
      ]
    },
    bass: 'slow',
    comp: 'push',
    mid: 'tines',
    pad: 'reeds',
    lead: 'vibes',
    high: 'glass',
    drums: 'dusk',
    mix: { bass: 0.75, mid: 0.33, pad: 0.09, lead: 0.66, high: 0.4, drums: 0.66, room: 0.3 },
    top: 7200
  },
  {
    n: 'Higher, higher',
    key: 'Bb',
    tempo: 124,
    per: 4,
    swing: 0.52,
    form: 'ABCB',
    parts: {
      A: [
        'Bb | F4 .5 Bb4 .5 D5 1 r .5 Bb4 .5 D5 .5 F5 .5',
        'Eb | G5 1.5 Eb5 .5 Bb4 1 r 1',
        'F | A4 .5 C5 .5 F5 1 r .5 C5 .5 F5 .5 A5 .5',
        'Bb | Bb5 1.5 F5 .5 D5 1 r 1',
        'Gm | D5 .5 G5 .5 Bb5 1 G5 .5 D5 .5 Bb4 1',
        'Eb | Eb5 .5 G5 .5 Bb5 1 G5 .5 Eb5 .5 Bb4 1',
        'F | C5 1 F5 .5 A5 .5 C6 1 A5 1',
        'F7 | F5 1.5 C5 .5 A4 1 r 1'
      ],
      B: [
        'Bb | F4 .5 Bb4 .5 D5 1 r .5 Bb4 .5 D5 .5 F5 .5',
        'Eb | G5 1.5 Eb5 .5 Bb4 1 r 1',
        'F | A4 .5 C5 .5 F5 1 r .5 C5 .5 F5 .5 A5 .5',
        'Gm | Bb5 1.5 G5 .5 D5 1 r 1',
        'Eb | Eb5 .5 G5 .5 Bb5 1 G5 .5 Eb5 .5 Bb4 1',
        'F7 | A4 .5 C5 .5 F5 1 A5 .5 F5 .5 C5 1',
        'Bb | D5 .5 F5 .5 Bb5 1 F5 .5 D5 .5 Bb4 1',
        'Bb | Bb4 2 r 2'
      ],
      C: [
        'Eb | G5 1 Bb5 1 G5 .5 F5 .5 Eb5 1',
        'F | F5 1 A5 1 C6 1 A5 1',
        'Dm | A5 1.5 F5 .5 D5 2',
        'Gm | Bb5 1.5 G5 .5 D5 2',
        'Eb | Eb5 .5 G5 .5 Bb5 1.5 G5 .5 Eb5 1',
        'F | F5 .5 A5 .5 C6 1.5 A5 .5 F5 1',
        'Cm | Eb5 1 G5 1 C6 1 G5 1',
        'F7 | A5 1 F5 1 C5 1 r 1'
      ]
    },
    bass: 'hop',
    comp: 'skank',
    mid: 'nylon',
    pad: 'reeds',
    lead: 'pan',
    high: 'marimba',
    drums: 'yard',
    mix: { bass: 0.45, mid: 0.7, pad: 0.05, lead: 0.66, high: 0.38, drums: 0.57, room: 0.18 },
    top: 9000
  },
  {
    n: 'Ten tins',
    key: 'Am',
    tempo: 136,
    per: 4,
    swing: 0.56,
    form: 'ABCB',
    parts: {
      A: [
        'Am | A4 .5 A4 .5 C5 .5 A4 .5 E5 1 C5 1',
        'Am | C5 .5 E5 .5 A5 1 E5 1 r 1',
        'Dm | D5 .5 D5 .5 F5 .5 D5 .5 A5 1 F5 1',
        'Am | E5 .5 C5 .5 A4 1 C5 1 r 1',
        'F | A4 .5 C5 .5 F5 1 A5 .5 F5 .5 C5 1',
        'C | G4 .5 C5 .5 E5 1 G5 .5 E5 .5 C5 1',
        'E7 | E5 1 D5 .5 B4 .5 G#4 1 B4 1',
        'E7 | E5 2 r 2'
      ],
      B: [
        'Am | A4 .5 A4 .5 C5 .5 A4 .5 E5 1 C5 1',
        'Am | C5 .5 E5 .5 A5 1 E5 1 r 1',
        'Dm | D5 .5 D5 .5 F5 .5 D5 .5 A5 1 F5 1',
        'Am | E5 .5 C5 .5 A4 1 C5 1 r 1',
        'F | A5 .5 F5 .5 C5 1 F5 1 A5 1',
        'E7 | G#5 1 E5 1 D5 1 B4 1',
        'Am | C5 .5 B4 .5 A4 1 E5 1 C5 1',
        'Am | A4 1 r 1 A5 1 r 1'
      ],
      C: [
        'C | G5 1.5 E5 .5 C5 1 E5 1',
        'G | D5 1.5 B4 .5 G4 1 B4 1',
        'Am | C5 1 E5 1 A5 2',
        'Em | G5 1.5 E5 .5 B4 2',
        'F | F5 1 A5 1 C6 1 A5 1',
        'C | G5 1 E5 1 C5 2',
        'Dm | D5 1 F5 1 A5 1 F5 1',
        'E7 | E5 1 G#5 1 B5 1 r 1'
      ]
    },
    bass: 'two',
    comp: 'oom',
    mid: 'banjo',
    pad: null,
    lead: 'horn',
    high: 'bells',
    drums: 'tins',
    mix: { bass: 1.13, mid: 1.59, pad: 0, lead: 0.66, high: 0.63, drums: 0.96, room: 0.17 },
    top: 7600
  }
];
// small numbers that come out the same every time, so a record never changes
const dice = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
// ---- the instruments. Each gives one note, n, held for len seconds, at the rate R
const fade = (d, R, a, out) => {
  const n = d.length,
    i0 = Math.max(1, Math.round(a * R)),
    i1 = Math.round(out * R);
  for (let i = 0; i < i0 && i < n; i++) d[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / i0);
  for (let i = 0; i < i1 && i < n; i++) d[n - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / i1);
  return d;
};
// a string: a short burst of noise going round a loop that softens it each time
function string(n, len, R, { soft, ring, pick = 0.18, body = 0 }) {
  const f = hz(n),
    N = Math.round((len + 0.12) * R),
    d = new Float32Array(N),
    P = R / f - 0.5,
    L = Math.floor(P),
    fr = P - L,
    w = new Float32Array(L + 2),
    r = dice(n * 7919 + 13);
  let lp = 0,
    mean = 0;
  for (let i = 0; i < L + 1; i++) {
    lp += (r() * 2 - 1 - lp) * soft;
    w[i] = lp;
    mean += lp / (L + 1);
  }
  const k = Math.max(1, Math.round(L * pick)),
    e = new Float32Array(L + 1);
  let top = 0;
  for (let i = 0; i <= L; i++) {
    e[i] = w[i] - mean - 0.85 * (w[(i - k + L + 1) % (L + 1)] - mean);
    top = Math.max(top, Math.abs(e[i]));
  }
  const g = Math.pow(0.001, 1 / (f * ring));
  let b1 = 0,
    b2 = 0;
  for (let i = 0; i < N; i++) {
    let v;
    if (i <= L) v = e[i] / top;
    else {
      const a = d[i - L],
        b = d[i - L - 1],
        c = i - L - 2 >= 0 ? d[i - L - 2] : 0;
      v = g * 0.5 * ((1 - fr) * (a + b) + fr * (b + c));
    }
    d[i] = v;
  }
  if (body)
    for (let i = 0; i < N; i++) {
      b1 += (d[i] - b1) * 0.09;
      b2 += (b1 - b2) * 0.09;
      d[i] = d[i] * (1 - body) + b2 * body * 2.4;
    }
  return fade(d, R, 0.002, 0.1);
}
// things you hit: a few pure tones, each dying at its own speed
function struck(n, len, R, parts, { a = 0.002, trem = 0, out = 0.12 } = {}) {
  const f = hz(n),
    N = Math.round((len + out) * R),
    d = new Float32Array(N);
  for (const [m, v, t] of parts) {
    const w = (TAU * f * m) / R;
    if (w > 2.4) continue;
    // a tone that turns by itself: no sine to look up
    const c = 2 * Math.cos(w),
      k = Math.pow(0.001, 1 / (t * R));
    let y1 = -Math.sin(w),
      y2 = -Math.sin(2 * w),
      e = v;
    for (let i = 0; i < N; i++) {
      const y = c * y1 - y2;
      y2 = y1;
      y1 = y;
      d[i] += y * e;
      e *= k;
    }
  }
  if (trem) for (let i = 0; i < N; i++) d[i] *= 1 - trem * (0.5 - 0.5 * Math.cos((TAU * 4.6 * i) / R));
  return fade(d, R, a, out);
}
// things you blow: one wave drawn from its overtones, with breath, and a slow shake once the note has settled
const waves = new Map();
const wave = H => {
  const k = H.join();
  if (!waves.has(k)) {
    const t = new Float32Array(1025);
    let top = 0;
    for (let i = 0; i <= 1024; i++) {
      let v = 0;
      H.forEach((h, j) => (v += h * Math.sin((TAU * (j + 1) * i) / 1024)));
      t[i] = v;
      top = Math.max(top, Math.abs(v));
    }
    for (let i = 0; i <= 1024; i++) t[i] /= top;
    waves.set(k, t);
  }
  return waves.get(k);
};
function blown(n, len, R, { H, dull, a, rel, vib, rate = 5.1, air, scoop = 0, off = [0], swell = 0 }) {
  const f = hz(n),
    N = Math.round((len + rel) * R),
    d = new Float32Array(N),
    t1 = wave(H.slice(0, Math.max(1, Math.floor((R * 0.42) / f)))),
    t0 = wave((dull || H).slice(0, Math.max(1, Math.floor((R * 0.42) / f)))),
    r = dice(n * 104729 + 7),
    ph = off.map((_, i) => i * 0.37),
    nA = a * R,
    nR = rel * R,
    bw = (TAU * f) / R;
  let s1 = 0,
    s2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / R,
      up = i < nA ? 0.5 - 0.5 * Math.cos((Math.PI * i) / nA) : 1,
      dn = N - i < nR ? 0.5 - 0.5 * Math.cos((Math.PI * (N - i)) / nR) : 1,
      on = cl((t - 0.22) / 0.35, 0, 1),
      bend = vib * on * Math.sin(TAU * rate * t) - scoop * Math.exp(-t * 38),
      step = (f * (1 + bend * 0.0578)) / R,
      hot = cl(t / (a * 2.5), 0, 1) * (1 - swell * (1 - dn));
    let v = 0;
    for (let j = 0; j < off.length; j++) {
      ph[j] += step * (1 + off[j] * 0.000578);
      ph[j] -= Math.floor(ph[j]);
      const x = ph[j] * 1024,
        q = x | 0,
        u = x - q,
        y1 = t1[q] + (t1[q + 1] - t1[q]) * u,
        y0 = t0[q] + (t0[q + 1] - t0[q]) * u;
      v += y0 + (y1 - y0) * hot;
    }
    v /= off.length;
    if (air) {
      // breath: noise let through only round the note
      s1 += bw * (r() * 2 - 1 - s1 * 0.5 - s2);
      s2 += bw * s1;
      v += s1 * air;
    }
    d[i] = v * up * dn;
  }
  return d;
}
const PLAY = {
  // a big bass with a thumb on it: a string, and under it the round part that the string alone lacks
  bass: (n, len, R) => {
    const d = string(n, len, R, { soft: 0.14, ring: 2.6, pick: 0.3 }),
      f = hz(n),
      b = struck(
        n,
        len,
        R,
        [
          [1, 0.62, 1.9],
          [2, 0.3, 1.1],
          [3, 0.12, 0.6]
        ],
        { a: 0.008, out: 0.12 }
      );
    for (let i = 0; i < d.length; i++) d[i] = Math.tanh((d[i] * 0.55 + b[i] * 1.05) * 1.25) * 0.8;
    return f ? fade(d, R, 0.005, 0.1) : d;
  },
  nylon: (n, len, R) => string(n, len, R, { soft: 0.32, ring: 2.6, pick: 0.24, body: 0.35 }),
  steel: (n, len, R) => string(n, len, R, { soft: 0.5, ring: 1.3, pick: 0.15, body: 0.3 }),
  uke: (n, len, R) => string(n, len, R, { soft: 0.42, ring: 1.1, pick: 0.28, body: 0.25 }),
  banjo: (n, len, R) => string(n, len, R, { soft: 0.55, ring: 0.75, pick: 0.13, body: 0.2 }),
  tines: (n, len, R) =>
    struck(
      n,
      len,
      R,
      [
        [1, 0.7, 2.6],
        [2, 0.16, 1.2],
        [3, 0.07, 0.6],
        [7.03, 0.05, 0.12],
        [1.002, 0.2, 3]
      ],
      { a: 0.005, trem: 0.22 }
    ),
  box: (n, len, R) =>
    struck(
      n,
      len + 0.5,
      R,
      [
        [1, 0.62, 1.7],
        [2.003, 0.16, 1.1],
        [3.98, 0.09, 0.4],
        [6.3, 0.05, 0.14]
      ],
      { a: 0.003, out: 0.3 }
    ),
  vibes: (n, len, R) =>
    struck(
      n,
      len + 0.25,
      R,
      [
        [1, 0.75, 2.4],
        [3.99, 0.13, 0.7],
        [9.9, 0.03, 0.12]
      ],
      { a: 0.003, trem: 0.35, out: 0.25 }
    ),
  glass: (n, len, R) =>
    struck(
      n,
      len + 0.6,
      R,
      [
        [1, 0.8, 1.9],
        [2.01, 0.1, 0.9],
        [1.004, 0.2, 1.6]
      ],
      { a: 0.02, out: 0.5 }
    ),
  bells: (n, len, R) =>
    struck(
      n,
      len + 0.4,
      R,
      [
        [1, 0.7, 1.5],
        [2.76, 0.12, 0.5],
        [5.4, 0.04, 0.15]
      ],
      { a: 0.002, out: 0.3 }
    ),
  marimba: (n, len, R) =>
    struck(
      n,
      len + 0.1,
      R,
      [
        [1, 0.85, 0.55],
        [3.93, 0.16, 0.16],
        [9.2, 0.04, 0.05]
      ],
      { a: 0.002 }
    ),
  pan: (n, len, R) =>
    struck(
      n,
      len + 0.15,
      R,
      [
        [1, 0.62, 0.95],
        [2.004, 0.34, 0.7],
        [3.01, 0.13, 0.4],
        [4.03, 0.07, 0.25],
        [1.006, 0.16, 0.8]
      ],
      { a: 0.006, out: 0.15 }
    ),
  reed: (n, len, R) =>
    blown(n, len, R, {
      H: [1, 0.06, 0.52, 0.05, 0.27, 0.05, 0.13, 0.04, 0.06, 0.02, 0.03],
      dull: [1, 0.02, 0.2, 0.01, 0.05],
      a: 0.035,
      rel: 0.07,
      vib: 0.16,
      air: 0.02,
      scoop: 0.25
    }),
  whistle: (n, len, R) =>
    blown(n, len, R, {
      H: [1, 0.07, 0.02],
      a: 0.05,
      rel: 0.09,
      vib: 0.26,
      rate: 5.6,
      air: 0.09,
      scoop: 0.55
    }),
  horn: (n, len, R) =>
    blown(n, len, R, {
      H: [0.9, 0.85, 0.72, 0.48, 0.28, 0.16, 0.09, 0.05],
      dull: [1, 0.5, 0.25, 0.1, 0.03],
      a: 0.028,
      rel: 0.06,
      vib: 0.14,
      air: 0.012,
      scoop: 0.18,
      swell: 0.5
    }),
  reeds: (n, len, R) =>
    blown(n, len, R, {
      H: [1, 0.5, 0.3, 0.2, 0.1, 0.07, 0.03],
      a: 0.22,
      rel: 0.35,
      vib: 0.03,
      rate: 3.1,
      air: 0,
      off: [-7, 6]
    })
};
// what you tap, brush and shake
const KIT = {
  kick: R => {
    const N = Math.round(0.26 * R),
      d = new Float32Array(N);
    let p = 0;
    for (let i = 0; i < N; i++) {
      const t = i / R;
      p += (54 + 70 * Math.exp(-t * 42)) / R;
      d[i] = Math.sin(TAU * p) * Math.exp(-t * 17);
    }
    return fade(d, R, 0.003, 0.05);
  },
  brush: (R, r) => noise(R, r, 0.17, 0.34, 0.06, 0.035, 22),
  sweep: (R, r) => noise(R, r, 0.34, 0.3, 0.05, 0.12, 9),
  hat: (R, r) => noise(R, r, 0.05, 0.9, 0.55, 0.002, 80),
  shaker: (R, r) => noise(R, r, 0.09, 0.85, 0.5, 0.025, 42),
  clap: (R, r) => noise(R, r, 0.14, 0.42, 0.13, 0.004, 32),
  rim: R =>
    struck(
      83,
      0.05,
      R,
      [
        [1, 0.5, 0.06],
        [1.72, 0.35, 0.04]
      ],
      { a: 0.001, out: 0.02 }
    ),
  tin: R =>
    struck(
      88,
      0.22,
      R,
      [
        [1, 0.34, 0.24],
        [1.47, 0.3, 0.17],
        [2.09, 0.18, 0.12],
        [2.83, 0.1, 0.07]
      ],
      { a: 0.001, out: 0.05 }
    ),
  tin2: R =>
    struck(
      83,
      0.2,
      R,
      [
        [1, 0.38, 0.2],
        [1.52, 0.3, 0.14],
        [2.21, 0.16, 0.1]
      ],
      { a: 0.001, out: 0.05 }
    )
};
function noise(R, r, len, hi, lo, a, die) {
  const N = Math.round(len * R),
    d = new Float32Array(N);
  let x = 0,
    y = 0;
  for (let i = 0; i < N; i++) {
    const n = r() * 2 - 1;
    x += (n - x) * hi;
    y += (x - y) * lo;
    d[i] = (x - y) * Math.exp((-i / R) * die);
  }
  return fade(d, R, a, len * 0.3);
}
// one bar of each groove: what, which beat, how hard
const GROOVE = {
  hush: [
    ['sweep', 0, 0.5],
    ['brush', 1, 0.28],
    ['brush', 2, 0.34]
  ],
  brush: [
    ['kick', 0, 0.55],
    ['kick', 2, 0.5],
    ['sweep', 0, 0.5],
    ['brush', 1, 0.8],
    ['hat', 1.5, 0.22],
    ['sweep', 2, 0.5],
    ['brush', 3, 0.85],
    ['hat', 3.5, 0.26]
  ],
  march: [
    ['kick', 0, 0.8],
    ['clap', 1, 0.5],
    ['kick', 2, 0.7],
    ['clap', 3, 0.55],
    ['shaker', 0.5, 0.3],
    ['shaker', 1.5, 0.34],
    ['shaker', 2.5, 0.3],
    ['shaker', 3.5, 0.38]
  ],
  dusk: [
    ['kick', 0, 0.95],
    ['kick', 1.5, 0.4],
    ['kick', 2.5, 0.7],
    ['clap', 1, 0.6],
    ['rim', 1, 0.3],
    ['clap', 3, 0.62],
    ['rim', 3, 0.3],
    ...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(t => ['hat', t, t % 1 ? 0.2 : 0.3])
  ],
  yard: [
    ['kick', 0, 0.8],
    ['kick', 1.5, 0.45],
    ['kick', 2, 0.7],
    ['rim', 1, 0.4],
    ['rim', 2.5, 0.34],
    ['rim', 3, 0.42],
    ...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(t => ['shaker', t, t % 1 ? 0.5 : 0.28])
  ],
  tins: [
    ['kick', 0, 0.8],
    ['tin', 1, 0.6],
    ['kick', 2, 0.75],
    ['tin2', 3, 0.62],
    ['tin', 3.5, 0.26],
    ['brush', 0.5, 0.3],
    ['brush', 1.5, 0.3],
    ['brush', 2.5, 0.3]
  ]
};
// ---- who plays what, and when: every note as [voice, pitch, beat, beats, how hard]
export function score(S) {
  const out = [],
    bars = [...S.form].flatMap((p, k) => S.parts[p].map(t => [t, p, k])),
    per = S.per,
    C = bars.map(([t]) => chord(t.split('|')[0].trim())),
    put = (v, n, t, l, g) =>
      // what holds the chord stops with the bar, so two chords never lie on top of each other
      out.push([
        v,
        n,
        t,
        v === 'mid' || v === 'bass' || v === 'high' ? Math.min(l, (Math.floor(t / per + 1e-6) + 1) * per - t) : l,
        g
      ]);
  // the chord in the middle of the keyboard, moving as little as it can from one bar to the next
  let last = [57, 60, 64];
  const mids = C.map(c => {
    let best = null,
      bd = 1e9;
    const tones = c.iv.length > 3 ? [c.iv[1], c.iv[2], c.iv[3]] : c.iv,
      pcs = tones.map(i => (c.root + i) % 12);
    for (let lo = 53; lo <= 62; lo++) {
      if (!pcs.includes(lo % 12)) continue;
      const v = [lo];
      for (let n = lo + 1; v.length < 3; n++) if (pcs.includes(n % 12) && !v.some(q => q % 12 === n % 12)) v.push(n);
      const d = v.reduce((s, q, i) => s + Math.abs(q - last[i]), 0) + (v[2] > 70 ? 6 : 0);
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
    return (last = best);
  });
  bars.forEach(([text, part, k], b) => {
    const T = b * per,
      c = C[b],
      nx = C[(b + 1) % bars.length],
      lows = pc => 28 + ((((pc - 28) % 12) + 12) % 12),
      r = lows(c.root),
      five = r + (c.iv[2] === 6 ? 6 : r + 7 > 45 ? -5 : 7),
      three = r + c.iv[1] > 46 ? r + c.iv[1] - 12 : r + c.iv[1],
      m = mids[b],
      late = k > 1,
      end = b % 8 === 7;
    // the tune
    let t = T;
    const w = text.split('|')[1].trim().split(/\s+/);
    for (let i = 0; i < w.length; i += 2) {
      const l = +w[i + 1];
      if (w[i] !== 'r') put('lead', pitch(w[i]), t, l, t % per === 0 ? 1 : 0.88);
      t += l;
    }
    // the bass
    if (S.bass === 'waltz') {
      put('bass', r, T, 1.8, 1);
      put('bass', b % 2 ? three : five, T + 2, 0.9, 0.66);
    } else if (S.bass === 'walk') {
      const nr = lows(nx.root);
      put('bass', r, T, 0.92, 1);
      put('bass', three, T + 1, 0.92, 0.8);
      put('bass', five, T + 2, 0.92, 0.9);
      put('bass', nx.root === c.root ? three : Math.abs(r + 12 - nr) < Math.abs(r - nr) ? r + 12 : r, T + 3, 0.9, 0.78);
    } else if (S.bass === 'two') {
      put('bass', r, T, 1.3, 1);
      put('bass', five, T + 2, 1.3, 0.85);
      if (end) put('bass', three, T + 3, 0.8, 0.7);
    } else if (S.bass === 'slow') {
      put('bass', r, T, 1.4, 1);
      put('bass', r, T + 1.5, 0.45, 0.6);
      put('bass', five, T + 2.5, 1.3, 0.8);
    } else if (S.bass === 'hop') {
      put('bass', r, T, 1.1, 1);
      put('bass', five, T + 1.5, 0.45, 0.8);
      put('bass', r + 12 > 46 ? r : r + 12, T + 2, 0.9, 0.85);
      put('bass', five, T + 3, 0.8, 0.8);
    }
    // the chords
    const strum = (at, l, g, up) =>
      m.forEach((n, i) => put('mid', n, at + (up ? 2 - i : i) * 0.022, l, g * (1 - i * 0.06)));
    if (S.comp === 'arp') [0, 1, 2, 1, 2, 1].forEach((i, j) => put('mid', m[i], T + j * 0.5, 1.2, j ? 0.6 : 0.8));
    else if (S.comp === 'chop') for (const q of [1, 3]) strum(T + q, 0.3, 0.9);
    else if (S.comp === 'strum')
      for (const [q, g, up] of [
        [0, 0.8, 0],
        [1, 0.6, 0],
        [1.5, 0.45, 1],
        [2.5, 0.45, 1],
        [3, 0.65, 0],
        [3.5, 0.4, 1]
      ])
        strum(T + q, 0.7, g, up);
    else if (S.comp === 'push') {
      strum(T, 1.35, 0.85);
      strum(T + 1.5, 2.2, 0.65);
    } else if (S.comp === 'skank') for (const q of [0.5, 1.5, 2.5, 3.5]) strum(T + q, 0.35, q % 2 > 1 ? 0.75 : 0.6);
    else if (S.comp === 'oom')
      for (const q of [0, 1, 2, 3]) {
        if (q % 2) strum(T + q, 0.5, 0.8);
        else {
          put('mid', m[0], T + q, 0.45, 0.6);
          put('mid', m[2], T + q + 0.5, 0.45, 0.5);
        }
      }
    if (S.pad && S.mix.pad) for (const n of m) put('pad', n, T, per - 0.15, late ? 1 : 0.8);
    // the sparkle: rolls up through the chord where the tune rests, and all through the later half
    const up = m.map(n => n + 24).concat(m[0] + 36);
    if (S.high === 'marimba') {
      if (late)
        [0, 1, 2, 1, 3, 2, 1, 2].forEach((i, j) => put('high', up[i] - 12, T + j * 0.5, 0.45, j % 2 ? 0.55 : 0.8));
      else if (b % 2) [0, 1, 2].forEach((i, j) => put('high', up[i] - 12, T + per - 1 + j * 0.25, 0.4, 0.7));
    } else if (b % 4 === 3) up.forEach((n, j) => put('high', n, T + per - 2 + j * 0.5, 0.9, 0.8 - j * 0.08));
    else if (late) put('high', up[b % 3], T, per - 1, 0.8);
    else if (b % 2) put('high', up[1], T + per - 1, 1, 0.6);
    // the drums, which sit out the very first bars and leave a hole at the end of each part
    for (const [q, at, g] of GROOVE[S.drums])
      if (k || b > 1 || S.drums === 'dusk') if (!(end && at >= per - 1 && q !== 'brush')) put(q, 0, T + at, 0, g);
    if (end && S.drums === 'tins')
      for (const j of [0, 0.5, 1]) put(j % 1 ? 'tin2' : 'tin', 0, T + per - 1.5 + j, 0, 0.5 + j * 0.2);
  });
  return { notes: out, beats: bars.length * per, bars: bars.length };
}
// dust in the groove
function* dust(d, R, r) {
  const N = d.length;
  let s1 = 0,
    s2 = 0;
  for (let k = 0; k < N; k++) {
    if (!(k & 16383)) yield;
    s1 += (r() * 2 - 1 - s1) * 0.5;
    s2 += (s1 - s2) * 0.1;
    d[k] += (s1 - s2) * 0.006 * Math.min(1, k / 600, (N - 1 - k) / 600);
  }
  for (let t = 0.1; t < N / R - 0.1; t += 0.06 + r() * r() * 0.9) {
    const o = Math.round(t * R),
      v = 0.012 + 0.05 * r() ** 5,
      l = 6 + Math.round(r() * 26),
      w = 0.5 + r() * 0.9;
    for (let j = 0; j < l * 3; j++) d[o + j] += v * Math.sin(w * j + 0.4) * Math.min(1, j / 3) * Math.exp(-j / l);
  }
  return d;
}
// ---- press one: a generator, so that a phone can do a little of it in every frame
export function* press(i, R = RATE) {
  const S = SONGS[i],
    { notes, beats } = score(S),
    beat = 60 / S.tempo,
    N = Math.round(beats * beat * R),
    dry = new Float32Array(N),
    wet = new Float32Array(N),
    made = new Map(),
    r = dice(4001 + i * 977),
    M = S.mix,
    LATE = { lead: 0.006, mid: 0.004, pad: 0, high: 0.005, bass: 0 };
  let c = 0;
  for (const [v, n, t, l, g] of notes) {
    if (!(++c % 12)) yield;
    const drum = KIT[v],
      whole = Math.floor(t),
      f = t - whole,
      // the off-beat leans back by the swing
      at = (whole + (f < 0.5 ? f * 2 * S.swing : S.swing + (f - 0.5) * 2 * (1 - S.swing))) * beat,
      kind = v === 'bass' ? 'bass' : S[v],
      key = drum ? v : `${v}${n}/${l}`;
    let d = made.get(key);
    if (!d) {
      d = drum
        ? drum(R, dice(91 + v.length * 31))
        : PLAY[kind](n, Math.min(l * beat * (v === 'lead' ? 0.95 : 1), 4.2), R);
      made.set(key, d);
      yield;
    }
    const G = (drum ? M.drums : M[v]) * g * (0.93 + 0.14 * r()),
      room = (drum ? 0.5 : v === 'bass' ? 0.12 : v === 'high' ? 1.7 : 1) * M.room;
    let o = Math.round((at + (drum ? 0 : LATE[v] * (r() * 2 - 1))) * R) % N;
    if (o < 0) o += N;
    for (let j = 0; j < d.length; j++) {
      const x = d[j] * G;
      dry[o] += x;
      wet[o] += x * room;
      if (++o === N) o = 0; // what rings on past the end belongs to the start
    }
  }
  made.clear();
  yield;
  // the room: four echoes that feed themselves, and two that blur them. It goes round once before it counts, so the end runs into the start
  const combs = [0.0297, 0.0371, 0.0411, 0.0437].map(s => ({ b: new Float32Array(Math.round(s * R)), p: 0, l: 0 })),
    alls = [0.005, 0.0017].map(s => ({ b: new Float32Array(Math.round(s * R)), p: 0 })),
    warm = Math.min(N, Math.round(1.6 * R));
  for (let k = -warm; k < N; k++) {
    if (!(k & 8191)) yield;
    const x = wet[k < 0 ? k + N : k] * 0.3;
    let v = 0;
    for (const c of combs) {
      const q = c.b[c.p];
      c.l += (q - c.l) * 0.45;
      c.b[c.p] = x + c.l * 0.8;
      if (++c.p === c.b.length) c.p = 0;
      v += q;
    }
    for (const c of alls) {
      const q = c.b[c.p],
        y = v + q * -0.6;
      c.b[c.p] = y;
      v = q + y * 0.6;
      if (++c.p === c.b.length) c.p = 0;
    }
    if (k >= 0) dry[k] += v;
  }
  // an old record: no deep rumble, a soft top, a little warmth where it is loud
  let sum = 0;
  for (let k = 0; k < N; k += 4) sum += dry[k] * dry[k];
  const gain = 0.17 / Math.sqrt((sum * 4) / N),
    hp = Math.exp((-TAU * 55) / R),
    lp = 1 - Math.exp((-TAU * S.top) / R);
  let h = 0,
    px = 0,
    a = 0,
    b = 0;
  for (let k = -4800; k < N; k++) {
    if (!(k & 16383)) yield;
    const x = dry[k < 0 ? k + N : k] * gain;
    h = hp * (h + x - px);
    px = x;
    a += (h - a) * lp;
    b += (a - b) * lp;
    if (k >= 0) wet[k] = Math.tanh(b * 1.15);
  }
  // the hole is never quite in the middle: the pitch leans up and down once every turn of the plate, a whole number of turns to a side
  const turns = Math.round((N / R) * 0.55),
    deep = (0.0021 / (TAU * 0.55)) * R;
  let top = 0;
  for (let k = 0; k < N; k++) {
    if (!(k & 16383)) yield;
    const x = k + deep * (1 + Math.sin((TAU * turns * k) / N)),
      q = Math.floor(x),
      u = x - q,
      w = j => wet[(q + j + N) % N],
      y0 = w(-1),
      y1 = w(0),
      y2 = w(1),
      y3 = w(2),
      v = y1 + 0.5 * u * (y2 - y0 + u * (2 * y0 - 5 * y1 + 4 * y2 - y3 + u * (3 * (y1 - y2) + y3 - y0)));
    dry[k] = v;
  }
  yield* dust(dry, R, r);
  yield;
  for (let k = 0; k < N; k++) top = Math.max(top, Math.abs(dry[k]));
  const fit = Math.min(1, 0.82 / top);
  for (let k = 0; k < N; k++) dry[k] *= fit;
  return { data: dry, rate: R, beat, beats, top: top * fit };
}
// ---- the player: one record at a time, pressed while the needle crackles in the empty groove, and forgotten when it stops
export function makeRecords(snd, small) {
  const LOUD = small ? 0.5 : 0.72;
  let now = null,
    lull = 1,
    wait = 0;
  const out = (o, slow) => {
      const { A } = snd.tap;
      if (!o || !o.g) return;
      const t = A.currentTime;
      o.g.gain.cancelScheduledValues(t);
      o.g.gain.setTargetAtTime(0, t, slow / 4);
      for (const s of [o.src, o.dust])
        if (s)
          try {
            s.stop(t + slow * 1.6);
          } catch {}
      const last = o.src || o.dust;
      if (last) last.onended = () => o.f.disconnect();
      o.src = o.dust = o.g = null;
    },
    loop = (o, d, rate, into) => {
      const { A } = snd.tap,
        b = A.createBuffer(1, d.length, rate),
        s = A.createBufferSource();
      b.copyToChannel(d, 0);
      s.buffer = b;
      s.loop = true;
      s.connect(into);
      return s;
    },
    begin = o => {
      const { A, out: to } = snd.tap;
      if (!A || !to) return false;
      o.f = A.createBiquadFilter();
      o.f.type = 'lowpass';
      o.f.frequency.value = 9000;
      o.g = A.createGain();
      o.g.gain.value = 0;
      o.at = -1;
      o.g.connect(o.f).connect(to);
      const hush = new Float32Array(RATE * 2);
      for (const _ of dust(hush, RATE, dice(77)));
      o.dust = loop(o, hush, RATE, o.g);
      o.dust.start();
      const g = press(o.i),
        work = () => {
          if (now !== o || !o.g) return;
          const t0 = performance.now();
          let q;
          do q = g.next();
          while (!q.done && performance.now() - t0 < 4);
          if (!q.done) return void setTimeout(work, 4);
          const { data, rate, beat } = q.value,
            t = A.currentTime + 0.06,
            rise = A.createGain();
          rise.gain.setValueAtTime(0, t);
          rise.gain.linearRampToValueAtTime(1, t + 0.05);
          rise.connect(o.g);
          o.src = loop(o, data, rate, rise);
          o.src.start(t);
          o.dust.stop(t + 0.3);
          o.dust = null;
          o.t0 = t;
          o.beat = beat;
        };
      setTimeout(work, 60);
      return true;
    };
  const quiet = k => {
    k = Math.round(k * 20) / 20;
    if (k !== lull) snd.lull((lull = k));
  };
  return {
    get on() {
      return !!now;
    },
    get live() {
      return now && now.g ? { i: now.i, ready: !!now.src, at: now.at, beat: now.beat } : null;
    },
    play(i) {
      out(now, 0.5);
      now = { i, g: null, src: null, far: 0, beat: 60 / SONGS[i].tempo, k: 0, free: 0 };
      wait = 0;
    },
    stop() {
      out(now, 0.8);
      now = null;
      quiet(1);
    },
    // near: how close you are, 0 to 1. under: how much something else wants to be heard. Gives back the number of the beat
    tick(dt, near, under = 0) {
      if (!now) return -1;
      const o = now,
        A = snd.tap.A;
      if (near > 0.01) {
        o.far = 0;
        if (!o.g && (wait -= dt) <= 0) {
          wait = 1;
          begin(o);
        }
      } else if ((o.far += dt) > 4 && o.g) out(o, 0.4);
      const v = near * near * (3 - 2 * near) * (1 - 0.72 * under);
      if (o.g && Math.abs(v - o.at) > 0.004) {
        o.at = v;
        o.g.gain.setTargetAtTime(v * LOUD, A.currentTime, 0.16);
        // from far away only the low half of it gets through
        o.f.frequency.setTargetAtTime(700 * (9000 / 700) ** near, A.currentTime, 0.2);
      }
      quiet(1 - 0.75 * v);
      o.free += dt;
      const t = o.src && A.state === 'running' ? A.currentTime - o.t0 : -1;
      if (t >= 0) o.k = Math.floor(t / o.beat);
      else if (!o.src && o.free > o.beat) {
        o.free = 0;
        if (!A || snd.muted) o.k++;
      }
      return t >= 0 || !A ? o.k : -1;
    }
  };
}
