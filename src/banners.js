// What is painted on the flags of the other camps. Every flag is a real piece of cloth (flag.js); these are its pictures, by hand: brush strokes, patches, stitches, worn places.
const TAU = Math.PI * 2;
// letters as a brush would pull them, in a box one wide and one high
const L = {
  F: [
    [
      [0.72, 1],
      [0, 1],
      [0, 0]
    ],
    [
      [0, 0.54],
      [0.56, 0.54]
    ]
  ],
  I: [
    [
      [0.36, 1],
      [0.36, 0]
    ]
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.98],
      [0.68, 0.76],
      [0.5, 0.53],
      [0, 0.5]
    ],
    [
      [0.34, 0.5],
      [0.74, 0]
    ]
  ],
  S: [
    [
      [0.7, 0.86],
      [0.42, 1],
      [0.08, 0.88],
      [0.1, 0.64],
      [0.6, 0.42],
      [0.68, 0.16],
      [0.36, 0],
      [0, 0.14]
    ]
  ],
  T: [
    [
      [0, 1],
      [0.78, 1]
    ],
    [
      [0.39, 1],
      [0.39, 0]
    ]
  ],
  C: [
    [
      [0.74, 0.82],
      [0.42, 1],
      [0.08, 0.76],
      [0.02, 0.4],
      [0.2, 0.06],
      [0.5, 0],
      [0.76, 0.16]
    ]
  ],
  A: [
    [
      [0, 0],
      [0.38, 1],
      [0.76, 0]
    ],
    [
      [0.16, 0.34],
      [0.6, 0.34]
    ]
  ],
  M: [
    [
      [0, 0],
      [0.06, 1],
      [0.4, 0.4],
      [0.74, 1],
      [0.8, 0]
    ]
  ],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.52, 0.98],
      [0.7, 0.72],
      [0.5, 0.46],
      [0, 0.44]
    ]
  ],
  O: [
    [
      [0.4, 0],
      [0.08, 0.2],
      [0, 0.5],
      [0.08, 0.8],
      [0.4, 1],
      [0.72, 0.8],
      [0.8, 0.5],
      [0.72, 0.2],
      [0.4, 0]
    ]
  ]
};
const shape = (x, P, col) => {
  x.beginPath();
  P.forEach((p, i) => (p.length > 2 ? x.bezierCurveTo(...p) : x[i ? 'lineTo' : 'moveTo'](...p)));
  x.closePath();
  x.fillStyle = col;
  x.fill();
};
const line = (x, P, w, col) => {
  x.beginPath();
  P.forEach((p, i) => (p.length > 2 ? x.bezierCurveTo(...p) : x[i ? 'lineTo' : 'moveTo'](...p)));
  x.lineWidth = w;
  x.strokeStyle = col;
  x.stroke();
};
// a word, centred on cx. On the back of the cloth it is painted the other way round, so that it reads from there too
const word = (x, s, cx, y, h, w, col, back, R, gap = 1.06) => {
  const wide = [...s].map(c => (c === ' ' ? 0.55 : c === 'I' ? 0.72 : 0.8) * h * gap * 0.92),
    all = wide.reduce((a, b) => a + b, 0) - h * 0.14;
  x.save();
  x.translate(cx, y);
  if (back) x.scale(-1, 1);
  x.lineCap = x.lineJoin = 'round';
  let at = -all / 2;
  [...s].forEach((c, i) => {
    const up = (R() - 0.5) * h * 0.09,
      lean = (R() - 0.5) * 0.07;
    for (const l of L[c] || []) {
      x.save();
      x.translate(at, up);
      x.rotate(lean);
      line(
        x,
        l.map(([a, b]) => [a * h * 0.84, -b * h]),
        w * (0.92 + R() * 0.16),
        col
      );
      x.restore();
    }
    at += wide[i];
  });
  x.restore();
};
const stitches = (x, P, col, w = 5, a = 17, b = 12) => {
  x.save();
  x.setLineDash([a, b]);
  x.lineCap = 'round';
  line(x, P, w, col);
  x.restore();
};
const sprig = (x, px, py, a, s, col) => {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  x.lineCap = 'round';
  line(
    x,
    [
      [0, 0],
      [0, -s]
    ],
    s * 0.05,
    col
  );
  for (let i = 1; i < 8; i++)
    for (const k of [-1, 1]) {
      const y = -s * (i / 8),
        l = s * 0.34 * (1 - (i / 8) * 0.72);
      line(
        x,
        [
          [0, y],
          [k * l * 0.5, y - l * 0.1, k * l * 0.9, y - l * 0.5, k * l, y - l * 0.72]
        ],
        s * 0.055,
        col
      );
    }
  x.restore();
};
// a fox looking straight at you: s half as wide as its head
const fox = (x, cx, cy, s, c, asleep) => {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  const both = f => [-1, 1].forEach(k => (x.save(), x.scale(k, 1), f(), x.restore()));
  both(() => {
    shape(
      x,
      [
        [0.12, -0.42],
        [0.3, -0.72, 0.55, -1.0, 0.82, -1.14],
        [0.98, -0.78, 0.98, -0.4, 0.86, -0.1]
      ],
      c.fur
    );
    shape(
      x,
      [
        [0.38, -0.5],
        [0.5, -0.7, 0.64, -0.86, 0.77, -0.95],
        [0.84, -0.7, 0.84, -0.48, 0.76, -0.26]
      ],
      c.dark
    );
  });
  shape(
    x,
    [
      [0, -0.58],
      [0.5, -0.6, 0.94, -0.36, 1.02, 0.08],
      [0.84, 0.3, 0.5, 0.52, 0.2, 0.9],
      [0.1, 1.0, -0.1, 1.0, -0.2, 0.9],
      [-0.5, 0.52, -0.84, 0.3, -1.02, 0.08],
      [-0.94, -0.36, -0.5, -0.6, 0, -0.58]
    ],
    c.fur
  );
  both(() => {
    shape(
      x,
      [
        [0.0, 0.3],
        [0.14, 0.12, 0.46, 0.02, 1.02, 0.08],
        [0.82, 0.32, 0.5, 0.52, 0.2, 0.9],
        [0.12, 0.98, 0.04, 0.98, 0, 0.98]
      ],
      c.pale
    );
    // tufts where the cheek ends
    line(
      x,
      [
        [0.74, 0.24],
        [0.66, 0.28, 0.6, 0.3, 0.54, 0.38]
      ],
      0.035,
      c.fur
    );
    line(
      x,
      [
        [0.6, 0.36],
        [0.54, 0.4, 0.48, 0.44, 0.44, 0.52]
      ],
      0.035,
      c.fur
    );
    x.lineCap = 'round';
    if (asleep)
      line(
        x,
        [
          [0.24, 0.0],
          [0.32, 0.12, 0.5, 0.1, 0.58, -0.04]
        ],
        0.07,
        c.ink
      );
    else {
      shape(
        x,
        [
          [0.22, 0.02],
          [0.28, -0.16, 0.5, -0.2, 0.62, -0.08],
          [0.54, 0.1, 0.34, 0.14, 0.22, 0.02]
        ],
        c.ink
      );
      x.beginPath();
      x.arc(0.4, -0.08, 0.045, 0, TAU);
      x.fillStyle = c.pale;
      x.fill();
    }
  });
  shape(
    x,
    [
      [-0.06, -0.5],
      [-0.03, -0.3, -0.02, -0.2, 0, -0.1],
      [0.02, -0.2, 0.03, -0.3, 0.06, -0.5]
    ],
    c.dark
  );
  shape(
    x,
    [
      [-0.17, 0.72],
      [-0.1, 0.62, 0.1, 0.62, 0.17, 0.72],
      [0.14, 0.86, 0.06, 0.94, 0, 0.95],
      [-0.06, 0.94, -0.14, 0.86, -0.17, 0.72]
    ],
    c.ink
  );
  x.restore();
};
// the brush runs dry: long streaks along the weave, and damp marks
const wear = (x, W, H, R, dark, light) => {
  for (let i = 0; i < 130; i++) {
    x.globalAlpha = 0.05 + R() * 0.1;
    const y = R() * H,
      a = R() * W;
    line(
      x,
      [
        [a, y],
        [a + 60, y + R() * 6, a + 120, y - R() * 6, a + 120 + R() * 200, y]
      ],
      2 + R() * 9,
      R() > 0.5 ? dark : light
    );
  }
  for (let i = 0; i < 7; i++) {
    x.globalAlpha = 0.1;
    x.beginPath();
    x.ellipse(R() * W, R() * H, 30 + R() * 70, 20 + R() * 50, R() * 3, 0, TAU);
    x.fillStyle = dark;
    x.fill();
  }
  x.globalAlpha = 1;
};
const patch = (x, cx, cy, w, h, a, col, thread, R) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  const q = () => (R() - 0.5) * 8,
    P = [
      [-w, -h + q()],
      [w + q(), -h],
      [w, h + q()],
      [-w + q(), h],
      [-w, -h]
    ];
  shape(x, P, col);
  for (let i = 0; i < 4; i++) {
    const [a0, b0] = P[i],
      [a1, b1] = P[i + 1],
      n = Math.round(Math.hypot(a1 - a0, b1 - b0) / 19),
      l = Math.hypot(a1 - a0, b1 - b0);
    for (let k = 1; k < n; k++) {
      const u = a0 + ((a1 - a0) * k) / n,
        v = b0 + ((b1 - b0) * k) / n,
        nx = ((b1 - b0) / l) * 9,
        ny = (-(a1 - a0) / l) * 9;
      line(
        x,
        [
          [u - nx, v - ny],
          [u + nx + q() * 0.5, v + ny]
        ],
        4.5,
        thread
      );
    }
  }
  x.restore();
};
// edge: the outline of the cloth, from the pole round and back. draw: everything on it
export const BANNERS = {
  // the big one of the First Camp, raised with the rope: a fox between two firs, and who it belongs to
  first: {
    ink: [58, 30, 22],
    edge(x, W, H) {
      x.moveTo(0, 14);
      x.bezierCurveTo(W * 0.3, 26, W * 0.7, 20, W - 14, 40);
      x.lineTo(W - 150, H / 2);
      x.lineTo(W - 14, H - 40);
      x.bezierCurveTo(W * 0.7, H - 20, W * 0.3, H - 26, 0, H - 14);
    },
    draw(x, W, H, back, R) {
      x.fillStyle = '#cf5a26';
      x.fillRect(0, 0, W, H);
      shape(
        x,
        [
          [W - 290, 0],
          [W - 240, H / 3, W - 320, H / 1.5, W - 280, H],
          [W, H],
          [W, 0]
        ],
        '#256f78'
      );
      wear(x, W, H, R, '#8f3516', '#ee8a48');
      shape(
        x,
        [
          [W - 306, 0],
          [W - 256, H / 3, W - 336, H / 1.5, W - 296, H],
          [W - 270, H],
          [W - 310, H / 1.5, W - 230, H / 3, W - 280, 0]
        ],
        '#f3dfb2'
      );
      // the hem, in cream, with a thread of its own
      for (const y of [0, H - 48]) {
        x.fillStyle = '#f3dfb2';
        x.fillRect(0, y, W, 48);
      }
      for (const y of [58, H - 58])
        stitches(
          x,
          [
            [40, y],
            [W - 320, y]
          ],
          '#7c2f16'
        );
      x.fillStyle = '#8a5c40';
      x.fillRect(0, 0, 32, H);
      x.beginPath();
      x.arc(372, 208, 138, 0, TAU);
      x.fillStyle = '#f0b54a';
      x.fill();
      x.lineCap = 'round';
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU,
          r = 152 + (i % 2) * 6;
        line(
          x,
          [
            [372 + Math.cos(a) * r, 208 + Math.sin(a) * r],
            [372 + Math.cos(a) * (r + 15), 208 + Math.sin(a) * (r + 15)]
          ],
          7,
          '#f0b54a'
        );
      }
      for (const k of [-1, 1])
        for (const [d, s, a] of [
          [196, 176, 0.06],
          [250, 130, 0.16]
        ])
          sprig(x, 372 + k * d, 352, k * a, s, '#1f5a4c');
      fox(x, 372, 212, 108, { fur: '#b8431c', dark: '#5a2415', pale: '#fbeed0', ink: '#2b1712' });
      word(x, 'FIRST CAMP', 372, 436, 62, 15, '#5a2415', back, R);
      word(x, 'FIRST CAMP', 372, 433, 62, 11, '#fbeed0', back, R);
      patch(x, W - 190, 138, 40, 32, 0.14, '#e0a53a', '#f3dfb2', R);
    }
  },
  // the small one by the path: an old bedsheet, chewed at the far end, with a fox asleep on it
  sheet: {
    ink: [70, 24, 28],
    edge(x, W, H) {
      x.moveTo(0, 14);
      x.lineTo(W - 90, 30);
      let y = 30;
      for (const [a, b] of [
        [-14, 74],
        [-96, 104],
        [-30, 150],
        [-130, 186],
        [-46, 232],
        [-104, 268],
        [-20, 316],
        [-120, 352],
        [-52, 404],
        [-98, 436],
        [-40, H - 26]
      ])
        x.lineTo(W + a, (y = b));
      x.lineTo(0, H - 14);
    },
    draw(x, W, H, back, R) {
      x.fillStyle = '#bd3f48';
      x.fillRect(0, 0, W, H);
      // the old sheet was striped
      for (let i = 0; i < 9; i++) {
        x.globalAlpha = 0.34;
        x.fillStyle = '#dd7a72';
        x.fillRect(70 + i * 112, 0, 34, H);
      }
      x.globalAlpha = 1;
      wear(x, W, H, R, '#7c2230', '#e78d80');
      for (const y of [0, H - 56]) {
        x.fillStyle = '#f2dfb8';
        x.fillRect(0, y, W, 56);
      }
      for (const y of [68, H - 68])
        stitches(
          x,
          [
            [30, y],
            [W - 90, y]
          ],
          '#f2dfb8',
          5,
          14,
          12
        );
      x.fillStyle = '#7c5a40';
      x.fillRect(0, 0, 30, H);
      for (const k of [-1, 1]) {
        sprig(x, 430 + k * 196, 330, k * 0.95, 130, '#f2dfb8');
        sprig(x, 430 + k * 206, 250, k * 0.5, 100, '#f2dfb8');
      }
      fox(x, 430, 244, 146, { fur: '#f7ead0', dark: '#c8707a', pale: '#fffaf0', ink: '#4a1a22' }, true);
      patch(x, 760, 336, 46, 40, -0.16, '#3f8f88', '#f2dfb8', R);
      patch(x, 176, 128, 30, 26, 0.2, '#e0a53a', '#7c2230', R);
    }
  },
  // Ripio: what was left of four tarpaulins, and a wheel
  ripio: {
    ink: [44, 26, 20],
    edge(x, W, H) {
      x.moveTo(0, 14);
      x.lineTo(W * 0.42, 24);
      x.lineTo(W * 0.44, 46);
      x.lineTo(W - 36, 34);
      x.lineTo(W - 12, 150);
      x.lineTo(W - 74, 196);
      x.lineTo(W - 24, 262);
      x.lineTo(W - 40, H - 62);
      x.lineTo(W * 0.66, H - 30);
      x.lineTo(W * 0.63, H - 58);
      x.lineTo(0, H - 14);
    },
    draw(x, W, H, back, R) {
      x.fillStyle = '#9a4422';
      x.fillRect(0, 0, W, H);
      shape(
        x,
        [
          [W * 0.43, 0],
          [W, 0],
          [W, 210],
          [W * 0.45, 190]
        ],
        '#c57a2c'
      );
      shape(
        x,
        [
          [W * 0.62, 188],
          [W, 200],
          [W, H],
          [W * 0.65, H]
        ],
        '#3d6a70'
      );
      shape(
        x,
        [
          [0, 320],
          [W * 0.3, 330],
          [W * 0.28, H],
          [0, H]
        ],
        '#7c5a72'
      );
      wear(x, W, H, R, '#4c2014', '#e8a060');
      for (const P of [
        [
          [W * 0.43, 0],
          [W * 0.45, 190],
          [W, 210]
        ],
        [
          [W * 0.62, 190],
          [W * 0.65, H]
        ],
        [
          [0, 320],
          [W * 0.3, 330],
          [W * 0.28, H]
        ]
      ])
        stitches(x, P, '#f0dbb4', 7, 15, 12);
      x.fillStyle = '#4f4038';
      x.fillRect(0, 0, 34, H);
      x.save();
      x.translate(800, 250);
      x.beginPath();
      x.arc(0, 0, 104, 0, TAU);
      x.lineWidth = 42;
      x.strokeStyle = '#2a211e';
      x.stroke();
      x.lineCap = 'butt';
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        line(
          x,
          [
            [Math.cos(a) * 116, Math.sin(a) * 116],
            [Math.cos(a + 0.07) * 134, Math.sin(a + 0.07) * 134]
          ],
          15,
          '#2a211e'
        );
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        line(
          x,
          [
            [0, 0],
            [Math.cos(a) * 84, Math.sin(a) * 84]
          ],
          15,
          '#f0dbb4'
        );
      }
      x.beginPath();
      x.arc(0, 0, 27, 0, TAU);
      x.fillStyle = '#f0b83a';
      x.fill();
      x.restore();
      word(x, 'RIPIO', 352, 318, 138, 42, '#2a1712', back, R);
      word(x, 'RIPIO', 346, 311, 138, 29, '#f6e3ba', back, R);
      patch(x, 120, 92, 42, 30, 0.1, '#e0a53a', '#2a1712', R);
    }
  }
};
