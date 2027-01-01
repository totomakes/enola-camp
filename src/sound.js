// All sound is made here, live; no audio files.
export function makeSound(touch) {
  let A = null,
    out,
    bed,
    muted = false,
    tag = null;
  const LOUD = touch ? 1 : 0.55;
  // iPhones mute web sound with the silent switch unless the page says it plays media; older ones need a real (silent) track running
  const media = () => {
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = muted ? 'ambient' : 'playback';
        return;
      }
    } catch {}
    if (!touch || !/iP(hone|ad|od)|Mac/.test(navigator.userAgent)) return;
    if (!tag) {
      const n = 8000,
        b = new Uint8Array(44 + n),
        v = new DataView(b.buffer),
        w = (o, s) =>
          [...s].forEach((c, i) => {
            b[o + i] = c.charCodeAt(0);
          });
      w(0, 'RIFF');
      v.setUint32(4, 36 + n, true);
      w(8, 'WAVEfmt ');
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true);
      v.setUint32(28, 8000, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      w(36, 'data');
      v.setUint32(40, n, true);
      b.fill(128, 44);
      tag = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
      tag.loop = true;
      tag.setAttribute('playsinline', '');
    }
    if (muted) tag.pause();
    else {
      const p = tag.play();
      if (p) p.catch(() => {});
    }
  };
  const wake = () => {
    if (A && A.state !== 'running' && document.visibilityState === 'visible') {
      media();
      A.resume().catch(() => {});
    }
  };
  for (const e of ['touchend', 'pointerup', 'click', 'keydown'])
    addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (tag && document.hidden) tag.pause();
    wake();
  });
  const SC = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
  function start() {
    media();
    if (A) {
      wake();
      return;
    }
    const X = window.AudioContext || window.webkitAudioContext;
    if (!X) return;
    A = new X();
    out = A.createGain();
    out.gain.value = 0;
    {
      const c = A.createDynamicsCompressor();
      c.threshold.value = -16;
      c.ratio.value = 5;
      out.connect(c).connect(A.destination);
    }
    bed = A.createGain();
    bed.connect(out);
    A.resume().catch(() => {});
    out.gain.setTargetAtTime(muted ? 0 : LOUD, A.currentTime, 1.2);
    const n = A.createBuffer(1, A.sampleRate * 3, A.sampleRate),
      d = n.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
      d[i] = l * 5;
    }
    const s = A.createBufferSource(),
      f = A.createBiquadFilter(),
      g = A.createGain();
    s.buffer = n;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.value = 420;
    g.gain.value = 0.22;
    s.connect(f).connect(g).connect(bed);
    s.start();
    for (const [hz, v] of [
      [73.4, 0.05],
      [110, 0.035],
      [146.8, 0.02]
    ]) {
      const o = A.createOscillator(),
        q = A.createGain(),
        m = A.createOscillator(),
        mg = A.createGain();
      o.type = 'triangle';
      o.frequency.value = hz;
      q.gain.value = v;
      m.frequency.value = 0.05 + hz / 2000;
      mg.gain.value = v * 0.6;
      m.connect(mg).connect(q.gain);
      o.connect(q).connect(bed);
      o.start();
      m.start();
    }
    // a small speaker cannot play the low hum above, so phones also get wind and a soft chord it can
    if (touch) {
      const w = A.createBufferSource(),
        wf = A.createBiquadFilter(),
        wg = A.createGain(),
        lf = A.createOscillator(),
        lg = A.createGain();
      w.buffer = n;
      w.loop = true;
      wf.type = 'bandpass';
      wf.frequency.value = 850;
      wf.Q.value = 0.6;
      wg.gain.value = 0.3;
      lf.frequency.value = 0.09;
      lg.gain.value = 0.12;
      lf.connect(lg).connect(wg.gain);
      w.connect(wf).connect(wg).connect(bed);
      w.start();
      lf.start();
      for (const [hz, v] of [
        [293.7, 0.02],
        [440, 0.014],
        [587.3, 0.008]
      ]) {
        const o = A.createOscillator(),
          q = A.createGain(),
          m = A.createOscillator(),
          mg = A.createGain();
        o.type = 'triangle';
        o.frequency.value = hz;
        q.gain.value = v;
        m.frequency.value = 0.04 + hz / 9000;
        mg.gain.value = v * 0.7;
        m.connect(mg).connect(q.gain);
        o.connect(q).connect(bed);
        o.start();
        m.start();
      }
    }
    const bug = () => {
      if (A.state === 'running') {
        const t = A.currentTime + 0.05,
          hz = 3300 + Math.random() * 1100,
          n = 3 + Math.floor(Math.random() * 5),
          v = (0.006 + Math.random() * 0.01) * (touch ? 2 : 1);
        for (let i = 0; i < n; i++) tone(hz, t + i * 0.075, 0.035, v, 'sine');
        if (Math.random() < 0.2) {
          tone(150 + Math.random() * 50, t + 0.3, 0.16, 0.05, 'triangle', 95);
          tone(140, t + 0.56, 0.2, 0.05, 'triangle', 88);
        }
      }
      setTimeout(bug, 500 + Math.random() * 1500);
    };
    bug();
  }
  function tone(hz, t, len, v, type = 'sine', to) {
    if (!A) return;
    const o = A.createOscillator(),
      g = A.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.02, len / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  const note = (i, v = 0.09, len = 1.5, dl = 0) => {
    if (!A) return;
    const hz = 293.7 * Math.pow(2, SC[i % 10] / 12),
      t = A.currentTime + dl;
    tone(hz, t, len, v);
    tone(hz * 2.01, t, len * 0.6, v * 0.3);
  };
  const hiss = (len, v, f0, f1, q = 0.8, dl = 0) => {
    if (!A || v < 0.003) return;
    const t = A.currentTime + dl,
      n = Math.ceil(A.sampleRate * len),
      b = A.createBuffer(1, n, A.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = A.createBufferSource(),
      f = A.createBiquadFilter(),
      g = A.createGain();
    s.buffer = b;
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + len * 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(out);
    s.start(t);
  };
  const animals = {
    quack: v => {
      if (A && v > 0.03)
        for (let i = 0; i < 3; i++) {
          const t = A.currentTime + i * 0.15;
          tone(430 - i * 30, t, 0.11, 0.045 * v, 'sawtooth', 300);
          tone(860 - i * 50, t, 0.09, 0.02 * v, 'square', 640);
        }
    },
    hoot: v => {
      if (A && v > 0.03) {
        const t = A.currentTime;
        tone(392, t, 0.22, 0.06 * v, 'sine', 370);
        tone(349, t + 0.32, 0.6, 0.07 * v, 'sine', 330);
        tone(698, t + 0.32, 0.4, 0.008 * v, 'sine', 660);
      }
    },
    puff: v => {
      hiss(0.5, 0.09 * v, 2600, 700, 0.5);
    },
    ring: (i, v) => {
      if (!A) return;
      const hz = 587.3 * Math.pow(2, SC[i % 10] / 12),
        t = A.currentTime;
      tone(hz, t, 2.2, 0.035 * v);
      tone(hz * 2.76, t, 1.1, 0.013 * v);
      tone(hz * 5.4, t, 0.4, 0.005 * v);
    },
    clonk: v => {
      if (A) {
        tone(310, A.currentTime, 0.22, 0.05 * v, 'triangle', 255);
        tone(742, A.currentTime, 0.3, 0.016 * v);
      }
    },
    splash: v => {
      hiss(0.5, 0.2 * v, 1500, 380);
    },
    flap: v => {
      for (let i = 0; i < 5; i++) hiss(0.13, 0.1 * v, 500, 240, 0.7, i * 0.17);
    },
    croak: v => {
      if (A && v > 0.03)
        for (let i = 0; i < 2; i++)
          tone(170 + Math.random() * 30, A.currentTime + i * 0.24, 0.17, 0.07 * v, 'sawtooth', 105);
    },
    growl: v => {
      if (A && v > 0.03) {
        tone(62, A.currentTime, 1.1, 0.13 * v, 'sawtooth', 44);
        tone(47, A.currentTime + 0.05, 1.2, 0.12 * v, 'triangle', 36);
      }
    },
    snap: v => {
      hiss(0.07, 0.5 * v, 2600, 900, 0.6);
      if (A) tone(150, A.currentTime, 0.14, 0.2 * v, 'triangle', 60);
      hiss(0.7, 0.28 * v, 1300, 300, 0.7, 0.05);
    }
  };
  // the crew fort: torn cables, small motors, a big head shifting its weight, and the hum of old bulbs
  let humG = null;
  const metal = {
    crackle: v => {
      if (!A || v < 0.03) return;
      const t = A.currentTime;
      for (let i = 0; i < 5; i++)
        hiss(0.025 + Math.random() * 0.04, 0.32 * v, 5200, 2600, 0.9, i * 0.045 + Math.random() * 0.05);
      tone(118, t, 0.22, 0.035 * v, 'sawtooth', 96);
    },
    servo: v => {
      if (!A || v < 0.03) return;
      const t = A.currentTime;
      tone(410, t, 0.16, 0.03 * v, 'sawtooth', 690);
      tone(690, t + 0.15, 0.2, 0.024 * v, 'sawtooth', 520);
      tone(1240, t + 0.36, 0.05, 0.03 * v, 'square');
    },
    rumble: v => {
      if (!A) return;
      const t = A.currentTime;
      tone(44, t, 3.4, 0.2 * v, 'triangle', 31);
      tone(66, t + 0.1, 2.8, 0.07 * v, 'sawtooth', 39);
      hiss(3.2, 0.5 * v, 260, 120, 0.5);
      for (let i = 0; i < 4; i++) {
        tone(170 - i * 17, t + 0.5 + i * 0.62, 0.7, 0.045 * v, 'sawtooth', 120 - i * 14);
        hiss(0.3, 0.2 * v, 900, 300, 0.8, 0.5 + i * 0.62);
      }
    },
    hum: v => {
      if (!A) return;
      if (!humG) {
        if (v < 0.01) return;
        humG = A.createGain();
        humG.gain.value = 0;
        humG.connect(out);
        for (const [hz, g, ty] of [
          [60, 0.06, 'sine'],
          [120, 0.045, 'triangle'],
          [240.6, 0.012, 'sawtooth'],
          [361, 0.005, 'sawtooth']
        ]) {
          const o = A.createOscillator(),
            q = A.createGain();
          o.type = ty;
          o.frequency.value = hz;
          q.gain.value = g;
          o.connect(q).connect(humG);
          o.start();
        }
      }
      humG.gain.setTargetAtTime(v * 0.55, A.currentTime, 0.4);
    }
  };
  // the giant kat: paws, voice, and what its eyes do
  const works = {
    chant: v => {
      if (!A) return;
      const t = A.currentTime,
        f = A.createBiquadFilter(),
        g = A.createGain();
      f.type = 'bandpass';
      f.Q.value = 2.2;
      f.frequency.setValueAtTime(330, t);
      f.frequency.linearRampToValueAtTime(620, t + 0.45);
      f.frequency.setValueAtTime(700, t + 0.8);
      f.frequency.linearRampToValueAtTime(380, t + 1.8);
      g.gain.setValueAtTime(0, t);
      for (const [u, k] of [
        [0.12, 1],
        [0.55, 0.8],
        [0.74, 0.05],
        [0.95, 0.9],
        [1.5, 0.55],
        [2, 0]
      ])
        g.gain.linearRampToValueAtTime(k * v * 0.34, t + u);
      f.connect(g).connect(out);
      for (const [hz, a] of [
        [73.4, 0.5],
        [110, 0.34],
        [147.6, 0.2]
      ]) {
        const o = A.createOscillator(),
          q = A.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(hz, t);
        o.frequency.setValueAtTime(hz, t + 0.74);
        o.frequency.linearRampToValueAtTime(hz * 0.841, t + 0.95);
        q.gain.value = a;
        o.connect(q).connect(f);
        o.start(t);
        o.stop(t + 2.1);
      }
    },
    tink: v => {
      if (!A) return;
      const t = A.currentTime,
        r = 0.9 + Math.random() * 0.25;
      for (const [h, l, g] of [
        [523, 0.5, 0.07],
        [1327, 0.7, 0.05],
        [2093, 0.35, 0.035],
        [3180, 0.2, 0.02]
      ])
        tone(h * r, t, l, g * v, 'triangle', h * r * 0.985);
      hiss(0.03, 0.25 * v, 4200, 2400, 0.8);
    },
    rustle: v => {
      hiss(0.5, 0.2 * v, 3400, 1700, 0.5);
      hiss(0.35, 0.14 * v, 2600, 3900, 0.6, 0.18);
    },
    coin: v => {
      if (!A) return;
      const t = A.currentTime;
      tone(1760, t, 0.12, 0.06 * v, 'square', 1760);
      tone(2349, t + 0.08, 0.5, 0.06 * v, 'square', 2349);
    },
    clunk: v => {
      if (!A) return;
      const t = A.currentTime;
      tone(120, t, 0.16, 0.2 * v, 'triangle', 52);
      tone(410, t, 0.05, 0.06 * v, 'square', 260);
      hiss(0.09, 0.3 * v, 1800, 500, 0.8);
    },
    pop: v => {
      if (A) {
        tone(300, A.currentTime, 0.13, 0.12 * v, 'sine', 920);
        hiss(0.05, 0.12 * v, 2600, 1200, 0.7);
      }
    }
  };
  // small shoes: on earth, on boards, in the shallows
  const feet = {
    step: (k, v) => {
      if (!A || v < 0.02) return;
      const t = A.currentTime,
        r = 0.9 + Math.random() * 0.2;
      if (k === 'wood') {
        tone(190 * r, t, 0.07, 0.1 * v, 'triangle', 110);
        tone(96 * r, t, 0.11, 0.12 * v, 'sine', 62);
        hiss(0.04, 0.1 * v, 1500, 700, 0.8);
      } else if (k === 'water') {
        hiss(0.2, 0.22 * v, 900 * r, 2100, 0.7);
        hiss(0.24, 0.12 * v, 2400, 800, 0.6, 0.07);
      } else {
        tone(88 * r, t, 0.07, 0.07 * v, 'sine', 48);
        hiss(0.07, 0.13 * v, 760 * r, 320, 0.6);
      }
    }
  };
  let ray = null;
  const beast = {
    stomp: v => {
      if (!A || v < 0.03) return;
      const t = A.currentTime;
      tone(74, t, 0.5, 0.34 * v, 'sine', 30);
      tone(120, t, 0.16, 0.12 * v, 'triangle', 50);
      hiss(0.34, 0.34 * v, 520, 130, 0.6);
    },
    mew: (v, k = 1) => {
      if (!A || v < 0.03) return;
      const t = A.currentTime;
      tone(230 * k, t, 0.3, 0.1 * v, 'sawtooth', 390 * k);
      tone(392 * k, t + 0.26, 0.75, 0.11 * v, 'sawtooth', 165 * k);
      tone(196 * k, t + 0.26, 0.8, 0.08 * v, 'triangle', 84 * k);
    },
    purr: v => {
      if (!A || v < 0.03) return;
      const t = A.currentTime;
      for (let i = 0; i < 22; i++)
        tone(
          52 + (i < 11 ? 6 : 0),
          t + i * 0.072,
          0.07,
          0.1 * v * Math.sin((((i % 11) + 0.5) / 11) * Math.PI),
          'triangle',
          40
        );
    },
    munch: v => {
      for (let i = 0; i < 4; i++) hiss(0.09, 0.4 * v, 1500 - i * 160, 620, 0.8, i * 0.13);
      if (A) tone(180, A.currentTime, 0.12, 0.1 * v, 'triangle', 90);
    },
    charge: v => {
      if (!A) return;
      const t = A.currentTime;
      tone(110, t, 1.1, 0.07 * v, 'sawtooth', 880);
      tone(165, t + 0.1, 1, 0.05 * v, 'square', 1320);
    },
    laser: v => {
      if (!A) return;
      if (!ray) {
        if (v < 0.02) return;
        ray = A.createGain();
        ray.gain.value = 0;
        const f = A.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 1900;
        f.connect(ray).connect(out);
        for (const [hz, g, ty] of [
          [92, 0.16, 'sawtooth'],
          [184.7, 0.1, 'sawtooth'],
          [739, 0.035, 'square'],
          [1109, 0.02, 'sine']
        ]) {
          const o = A.createOscillator(),
            q = A.createGain(),
            m = A.createOscillator(),
            mg = A.createGain();
          o.type = ty;
          o.frequency.value = hz;
          q.gain.value = g;
          m.frequency.value = 23;
          mg.gain.value = hz * 0.035;
          m.connect(mg).connect(o.frequency);
          o.connect(q).connect(f);
          o.start();
          m.start();
        }
      }
      ray.gain.setTargetAtTime(v * 0.6, A.currentTime, 0.05);
    }
  };
  return {
    ...animals,
    ...metal,
    ...works,
    ...feet,
    ...beast,
    start,
    note,
    chord: (a, v = 0.08, gap = 0.09) => a.forEach((i, k) => note(i, v, 2.6, k * gap)),
    scatter: () => {
      if (A) {
        tone(900, A.currentTime, 0.18, 0.03, 'sine', 420);
        tone(1200, A.currentTime + 0.05, 0.16, 0.02, 'sine', 500);
      }
    },
    no: () => {
      if (A) tone(190, A.currentTime, 0.25, 0.07, 'triangle', 150);
    },
    get muted() {
      return muted;
    },
    get state() {
      return A ? A.state : 'off';
    },
    get tap() {
      return { A, out };
    },
    lull(v) {
      if (A) bed.gain.setTargetAtTime(v, A.currentTime, 0.5);
    }, // the wind drops while a song plays
    mute(m) {
      muted = m;
      if (A) media();
      wake();
      if (A) out.gain.setTargetAtTime(m ? 0 : LOUD, A.currentTime, 0.15);
    }
  };
}
