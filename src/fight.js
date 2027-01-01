// The kat's music: a dungeon march in D minor, eight bars that loop. It is played once into memory in two layers (the chase, and the heat on top), so it never stutters while you fight.
const STEP = 60 / 138 / 4,
  BARS = 8,
  LEN = STEP * 16 * BARS,
  hz = n => 440 * 2 ** ((n - 69) / 12);
const ROOT = [38, 38, 34, 36, 38, 38, 39, 33],
  THIRD = [3, 3, 4, 4, 3, 3, 4, 4];
const BASS = [0, null, 0, 0, 12, null, 0, null, 0, null, 0, 0, 10, null, 7, null];
const LEAD = [
  [0, 62, 6],
  [6, 65, 2],
  [8, 69, 8],
  [16, 68, 4],
  [20, 69, 4],
  [24, 65, 4],
  [28, 62, 4],
  [32, 70, 6],
  [38, 69, 2],
  [40, 67, 4],
  [44, 65, 4],
  [48, 64, 6],
  [54, 65, 2],
  [56, 67, 8],
  [64, 62, 4],
  [68, 69, 4],
  [72, 74, 8],
  [80, 72, 4],
  [84, 70, 4],
  [88, 69, 4],
  [92, 65, 4],
  [96, 67, 6],
  [102, 70, 2],
  [104, 75, 8],
  [112, 73, 6],
  [118, 69, 2],
  [120, 64, 4],
  [124, 61, 4]
];
async function layer(hot, sr) {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    A = new C(1, Math.ceil((LEN + 2) * sr), sr),
    out = A.createGain();
  out.connect(A.destination);
  const noise = A.createBuffer(1, sr, sr);
  {
    const d = noise.getChannelData(0);
    let s = 1;
    for (let i = 0; i < d.length; i++) {
      s = (s * 16807) % 2147483647;
      d[i] = s / 1073741823 - 1;
    }
  }
  const env = (t, a, v, len, end = 0.0001) => {
    const g = A.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(end, t + len);
    g.connect(out);
    return g;
  };
  const osc = (type, f, t, len, to, cents = 0) => {
    const o = A.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = cents;
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6);
    o.start(t);
    o.stop(t + len + 0.02);
    return o;
  };
  const low = (f0, f1, t, len, q = 1) => {
    const f = A.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + len);
    return f;
  };
  const drum = (t, f, v, len) => {
      osc('sine', f, t, len, f * 0.36).connect(env(t, 0.003, v, len));
    },
    puff = (t, v, len, type, f, q = 0.8) => {
      const s = A.createBufferSource(),
        b = A.createBiquadFilter();
      s.buffer = noise;
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      s.connect(b).connect(env(t, 0.002, v, len));
      s.start(t, (t * 7.3) % 0.5, len + 0.02);
    };
  for (let bar = 0; bar < BARS; bar++) {
    const r = ROOT[bar],
      T = bar * 16 * STEP,
      fill = bar % 4 === 3;
    if (!hot) {
      BASS.forEach((b, i) => {
        if (b === null) return;
        const t = T + i * STEP,
          n = r + b,
          L = STEP * 1.5,
          f = low(i % 4 ? 620 : 1100, 170, t, L, 3);
        f.connect(env(t, 0.005, i % 4 ? 0.15 : 0.2, L));
        for (const c of [-9, 9]) osc('sawtooth', hz(n), t, L, 0, c).connect(f);
        osc('triangle', hz(n - 12 < 26 ? n : n - 12), t, L).connect(env(t, 0.005, 0.16, L));
      });
      for (const i of [0, 6, 8, 14]) drum(T + i * STEP, 150, 0.5, 0.22);
      for (const i of [4, 12]) {
        drum(T + i * STEP, 230, 0.26, 0.16);
        puff(T + i * STEP, 0.3, 0.19, 'bandpass', 1500);
      }
      if (fill)
        [
          [11, 210],
          [13, 180],
          [14, 150],
          [15, 120]
        ].forEach(([i, f]) => drum(T + i * STEP, f, 0.42, 0.24));
      // a low choir, holding the chord
      for (const [iv, v] of [
        [12, 0.05],
        [12 + THIRD[bar], 0.034],
        [19, 0.04],
        [24, 0.018]
      ]) {
        const g = A.createGain(),
          f = low(900, 620, T, LEN / BARS);
        g.gain.setValueAtTime(0, T);
        g.gain.linearRampToValueAtTime(v, T + 0.28);
        g.gain.setValueAtTime(v, T + STEP * 14);
        g.gain.linearRampToValueAtTime(0, T + STEP * 17.5);
        f.connect(g).connect(out);
        for (const c of [-13, 0, 12]) osc('sawtooth', hz(r + iv), T, STEP * 17.6, 0, c).connect(f);
      }
    } else {
      const ch = [0, THIRD[bar], 7, 12, 7, THIRD[bar]];
      for (let i = 0; i < 16; i++) {
        const t = T + i * STEP,
          f = low(2600, 900, t, 0.12, 2);
        f.connect(env(t, 0.003, i % 4 ? 0.035 : 0.055, 0.15));
        osc('square', hz(r + 36 + ch[i % 6]), t, 0.15).connect(f);
        puff(t, i % 2 ? 0.035 : 0.07, i % 4 === 2 ? 0.11 : 0.04, 'highpass', 6500);
      }
      for (const i of [0, 3, 6, 10]) {
        const t = T + i * STEP;
        for (const iv of [12, 19, 24]) {
          const f = low(2400, 500, t, 0.2, 1.5);
          f.connect(env(t, 0.004, 0.055, 0.24));
          for (const c of [-8, 8]) osc('sawtooth', hz(r + iv), t, 0.24, 0, c).connect(f);
        }
      }
      for (const i of [2, 10]) drum(T + i * STEP, 110, 0.34, 0.2);
      if (!(bar % 4)) puff(T, 0.22, 1.3, 'highpass', 3800, 0.5);
    }
  }
  if (hot)
    for (const [i, n, l] of LEAD) {
      const t = i * STEP,
        L = l * STEP,
        f = low(3000, 1300, t, L, 1.2),
        g = A.createGain(),
        w = A.createOscillator(),
        wg = A.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.025);
      g.gain.linearRampToValueAtTime(0.085, t + L * 0.8);
      g.gain.linearRampToValueAtTime(0, t + L + 0.05);
      f.connect(g).connect(out);
      w.frequency.value = 5.7;
      wg.gain.setValueAtTime(0, t);
      wg.gain.linearRampToValueAtTime(l > 4 ? 17 : 5, t + L * 0.7);
      w.connect(wg);
      w.start(t);
      w.stop(t + L + 0.06);
      for (const [k, c, v] of [
        [1, -7, 1],
        [1, 7, 1],
        [0.5, 0, 0.6]
      ]) {
        const o = osc('sawtooth', hz(n) * k, t, L + 0.05, 0, c),
          q = A.createGain();
        q.gain.value = v * 0.5;
        wg.connect(o.detune);
        o.connect(q).connect(f);
      }
    }
  const b = await A.startRendering(),
    d = b.getChannelData(0),
    n = Math.round(LEN * sr);
  for (let i = n; i < d.length; i++) d[i - n] += d[i]; // what rings on past the end belongs to the start
  const loop = new Float32Array(d.buffer, 0, n);
  let top = 0;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(loop[i]));
  return { loop, top };
}
export function makeFight(snd) {
  let made = null,
    gains = null,
    bus = null,
    on = 0,
    src = null,
    ready = false;
  const make = () =>
    (made ||= (async () => {
      const sr = 24000,
        L = [await layer(0, sr), await layer(1, sr)];
      ready = true;
      return L.map(({ loop, top }) => ({ loop, top, sr }));
    })().catch(() => null));
  function play(L) {
    const { A, out } = snd.tap;
    if (!A || !L || src) return;
    bus = A.createGain();
    bus.gain.value = 0;
    bus.connect(out);
    const t = A.currentTime + 0.05;
    gains = L.map(() => {
      const g = A.createGain();
      g.gain.value = 0;
      g.connect(bus);
      return g;
    });
    src = L.map(({ loop, top, sr }, i) => {
      const b = A.createBuffer(1, loop.length, sr),
        s = A.createBufferSource();
      b.copyToChannel(loop, 0);
      s.buffer = b;
      s.loop = true;
      const g = A.createGain();
      g.gain.value = 0.5 / top;
      s.connect(g).connect(gains[i]);
      s.start(t);
      return s;
    });
  }
  function stop() {
    if (src) for (const s of src) s.stop();
    if (bus) bus.disconnect();
    src = bus = gains = null;
  }
  let quietFor = 0,
    tick = 0;
  return {
    make,
    layer,
    LEN,
    get ready() {
      return ready;
    },
    get on() {
      return on;
    },
    get playing() {
      return !!src;
    },
    // want: how loud (0 to 1). heat: how much of the upper layer
    set(want, heat, dt) {
      on += (want - on) * (1 - Math.exp(-(want > on ? 2.2 : 1.1) * dt));
      if (want > 0.02) {
        quietFor = 0;
        if (!src) {
          const { A } = snd.tap;
          if (A)
            make().then(L => {
              if (on > 0.02) play(L);
            });
        }
      }
      if (!src) return;
      if ((tick += dt) < 0.1) return;
      tick = 0;
      const { A } = snd.tap;
      bus.gain.setTargetAtTime(on * 0.62, A.currentTime, 0.08);
      gains[0].gain.setTargetAtTime(1, A.currentTime, 0.1);
      gains[1].gain.setTargetAtTime(heat * 0.85, A.currentTime, 0.45);
      if (want < 0.01 && on < 0.01 && (quietFor += 0.1) > 1.5) stop();
    }
  };
}
