/* Engine sound, made live instead of played from clips. No recordings are included.
   Each bike is a small working engine built from the numbers of the real bike it is modelled on: bore, stroke, compression, valve or port timing, header or expansion chamber, muffler, airbox.
   Gas burns in the cylinder, escapes through the valve or port and bounces along the pipe; what leaves the tailpipe and the airbox is what you hear.
   So two bikes sound different because their engines are different, not because of a pitch knob.

   Published numbers: bore, stroke, compression, the rpm of peak power and peak torque (magazine dyno tests), and the exhaust layout where the makers describe it.
   Worked out from those: pipe lengths (from the rpm the pipe is tuned for, with the usual tuning formulas). Estimates: rev limits, port timing, muffler packing, airbox. */

/* four-strokes: bore, stroke (mm), compression, rpm of peak torque, rev limit, muffler length and core (mm), resonator chambers in the header,
   pack: how much the muffler soaks up, air: how open the airbox is, box: airbox note (Hz), cams: valve gear noise */
const FOUR = {
  450: {
    // 2026 CRF450R: big bore, single cam, header and muffler both 9 cm longer than before, two resonators. Deep and rounded.
    rk: { b: 97, s: 60.8, cr: 13.8, tq: 7000, lim: 11300, can: 440, core: 46, res: 2, extra: 89, pack: 1.1, air: 0.8, box: 165, cams: 0.7 },
    // KX450: header with a chamber and a tight muffler, one of the quietest 450s
    vantor: { b: 96, s: 62.1, cr: 12.5, tq: 6900, lim: 11500, can: 420, core: 42, res: 1, extra: 0, pack: 1.45, air: 0.9, box: 190, cams: 1 },
    // YZ450F: cylinder turned round, so the engine breathes in right in front of the rider. Short muffler with a big core.
    tsuro: { b: 97, s: 60.8, cr: 13, tq: 7500, lim: 11600, can: 330, core: 48.6, res: 1, extra: 60, pack: 0.75, air: 1.9, box: 255, cams: 1 },
    // 450 SX-F: smaller bore, longer stroke, single cam, revs out
    kestrel: { b: 95, s: 63.4, cr: 13.1, tq: 7600, lim: 11600, can: 370, core: 45, res: 1, extra: -20, pack: 0.9, air: 1, box: 205, cams: 0.7 },
    // RM-Z450: older design, no resonator, done by 9000 and just makes noise after that. Raw and blatty.
    solara: { b: 96, s: 62.1, cr: 12.5, tq: 8100, lim: 11000, can: 350, core: 47, res: 0, extra: 0, pack: 0.6, air: 1.1, box: 180, cams: 1.2 },
    // FC 450: the 450 SX-F engine behind a closed airbox cover, tuned lower
    borealis: { b: 95, s: 63.4, cr: 13.1, tq: 7100, lim: 11500, can: 410, core: 45, res: 1, extra: -20, pack: 1.2, air: 0.5, box: 160, cams: 0.7 },
  },
  250: {
    rk: { b: 79, s: 50.9, cr: 13.9, tq: 9200, lim: 13600, can: 380, core: 41, res: 1, extra: 40, pack: 1.05, air: 0.8, box: 215, cams: 1 },
    vantor: { b: 78, s: 52.2, cr: 14.1, tq: 9900, lim: 14200, can: 370, core: 40, res: 1, extra: 0, pack: 1.1, air: 1, box: 235, cams: 0.9 },
    tsuro: { b: 77, s: 53.6, cr: 13.8, tq: 10000, lim: 14000, can: 320, core: 45, res: 0, extra: 50, pack: 0.6, air: 1.9, box: 300, cams: 1 },
    kestrel: { b: 81, s: 48.5, cr: 14.4, tq: 10600, lim: 14200, can: 340, core: 42, res: 1, extra: -20, pack: 0.85, air: 1, box: 250, cams: 0.9 },
    solara: { b: 77, s: 53.6, cr: 13.9, tq: 9300, lim: 13400, can: 330, core: 42, res: 0, extra: 0, pack: 0.65, air: 1.1, box: 225, cams: 1.2 },
    borealis: { b: 81, s: 48.5, cr: 14.4, tq: 10300, lim: 14100, can: 380, core: 42, res: 1, extra: -20, pack: 1.15, air: 0.5, box: 195, cams: 0.9 },
  },
};
FOUR.sm = FOUR[450];

/* two-strokes: bore, stroke, squeeze after the port shuts, rpm of peak power, rev limit, exhaust port open for (degrees) with the power valve up and down,
   header and belly width of the pipe (mm), steep: how short and sudden the end cone is, sil: silencer length, ring: how much the thin pipe rings, air, box */
const TWO = {
  125: {
    rk: { b: 54, s: 54.5, cr: 8.6, pk: 11300, lim: 12500, ex: [196, 172], hd: 37, belly: 108, steep: 1, sil: 290, ring: 1, air: 0.9, box: 300 },
    vantor: { b: 54, s: 54.5, cr: 8.8, pk: 11200, lim: 12300, ex: [198, 170], hd: 38, belly: 112, steep: 1.1, sil: 280, ring: 1.15, air: 1.1, box: 280 },
    tsuro: { b: 54, s: 54.5, cr: 9.6, pk: 11670, lim: 12600, ex: [196, 170], hd: 37, belly: 106, steep: 0.95, sil: 250, ring: 0.95, air: 1, box: 320 },
    kestrel: { b: 54, s: 54.5, cr: 9.4, pk: 11430, lim: 12500, ex: [198, 174], hd: 38, belly: 114, steep: 1.05, sil: 340, ring: 0.8, air: 1, box: 290 },
    solara: { b: 54, s: 54.5, cr: 8.7, pk: 11000, lim: 12200, ex: [194, 170], hd: 36, belly: 104, steep: 1.15, sil: 270, ring: 1.2, air: 1.1, box: 310 },
    borealis: { b: 54, s: 54.5, cr: 9.4, pk: 11430, lim: 12500, ex: [198, 174], hd: 38, belly: 114, steep: 0.9, sil: 370, ring: 0.75, air: 0.6, box: 250 },
  },
  '250t': {
    rk: { b: 66.4, s: 72, cr: 8.7, pk: 8100, lim: 9900, ex: [190, 166], hd: 39, belly: 118, steep: 1, sil: 300, ring: 0.95, air: 0.9, box: 230 },
    vantor: { b: 66.4, s: 72, cr: 8.6, pk: 8400, lim: 10100, ex: [194, 166], hd: 40, belly: 122, steep: 1.1, sil: 300, ring: 1.1, air: 1.15, box: 215 },
    tsuro: { b: 66.4, s: 72, cr: 8.9, pk: 8700, lim: 10200, ex: [192, 168], hd: 39, belly: 114, steep: 0.95, sil: 260, ring: 1, air: 1, box: 250 },
    kestrel: { b: 66.4, s: 72, cr: 8.5, pk: 8500, lim: 10000, ex: [192, 170], hd: 40, belly: 124, steep: 1, sil: 350, ring: 0.8, air: 1, box: 225 },
    solara: { b: 66.4, s: 72, cr: 8.7, pk: 8200, lim: 10000, ex: [190, 168], hd: 38, belly: 112, steep: 1.15, sil: 280, ring: 1.2, air: 1.1, box: 240 },
    borealis: { b: 66.4, s: 72, cr: 8.5, pk: 8300, lim: 10000, ex: [192, 170], hd: 40, belly: 124, steep: 0.88, sil: 380, ring: 0.75, air: 0.6, box: 195 },
  },
  '300t': {
    tsuro: { b: 72, s: 72, cr: 8.6, pk: 8100, lim: 9700, ex: [190, 168], hd: 39, belly: 114, steep: 0.95, sil: 260, ring: 1, air: 1, box: 235 }, // YZ250 with a 72 mm cylinder
    kestrel: { b: 72, s: 72, cr: 8.3, pk: 7900, lim: 9600, ex: [188, 168], hd: 41, belly: 126, steep: 0.98, sil: 350, ring: 0.8, air: 1, box: 210 },
    borealis: { b: 72, s: 72, cr: 8.3, pk: 7700, lim: 9500, ex: [188, 168], hd: 41, belly: 126, steep: 0.86, sil: 380, ring: 0.75, air: 0.6, box: 180 },
  },
  '500t': {
    rk: { b: 89, s: 79, cr: 6.8, pk: 6200, lim: 7900, ex: [176, 176], hd: 46, belly: 122, steep: 0.9, sil: 310, ring: 0.9, air: 1, box: 165 }, // CR500R: no power valve, smooth, sings
    vantor: { b: 86, s: 86, cr: 7, pk: 6700, lim: 8300, ex: [186, 164], hd: 48, belly: 130, steep: 1.15, sil: 300, ring: 1.15, air: 1.2, box: 150 }, // KX500: power valve, roars, shakes
    kestrel: { b: 92, s: 75, cr: 7, pk: 6400, lim: 8100, ex: [182, 168], hd: 47, belly: 124, steep: 1, sil: 330, ring: 1, air: 1, box: 175 },
  },
  // late nineties: thinner packing, louder pipes, carburettor honk
  r250: {
    rk: { b: 66.4, s: 72, cr: 8.8, pk: 8300, lim: 9500, ex: [194, 166], hd: 39, belly: 120, steep: 1.1, sil: 250, ring: 1.2, air: 1.2, box: 245 },
    vantor: { b: 67.4, s: 70, cr: 8.6, pk: 8000, lim: 9300, ex: [190, 164], hd: 40, belly: 122, steep: 1.05, sil: 250, ring: 1.3, air: 1.4, box: 210 },
    tsuro: { b: 68, s: 68.8, cr: 8.8, pk: 7800, lim: 9100, ex: [188, 166], hd: 38, belly: 112, steep: 0.95, sil: 230, ring: 1.15, air: 1.2, box: 255 },
    solara: { b: 66.4, s: 72, cr: 8.7, pk: 8100, lim: 9400, ex: [192, 166], hd: 38, belly: 114, steep: 1.2, sil: 240, ring: 1.35, air: 1.3, box: 235 },
  },
  r125: {
    rk: { b: 54, s: 54.5, cr: 8.7, pk: 11400, lim: 12000, ex: [200, 172], hd: 37, belly: 110, steep: 1.15, sil: 240, ring: 1.25, air: 1.2, box: 315 },
    vantor: { b: 54, s: 54.5, cr: 8.6, pk: 11000, lim: 11800, ex: [196, 168], hd: 38, belly: 112, steep: 1.1, sil: 240, ring: 1.35, air: 1.4, box: 275 },
    solara: { b: 54, s: 54.5, cr: 8.7, pk: 11200, lim: 11900, ex: [198, 170], hd: 36, belly: 104, steep: 1.25, sil: 230, ring: 1.4, air: 1.3, box: 325 },
  },
};

/* Overall balance for each engine class: [centre Hz, width, dB], and level. The engine model sets how bikes differ inside a class;
   this lines each class up with the octave balance measured from real 125, 250 and 450 motocross bikes. Made by tools/fit_engine_tone.mjs. */
const TONE = {
  125: { gain: 0.143, eq: [[75, 0.8, 13], [150, 0.8, 13], [300, 0.8, -8], [600, 0.8, -10.8], [1200, 0.8, 12.2], [2400, 0.8, -10.9], [5000, 0.8, -13]] },
  250: { gain: 0.0546, eq: [[75, 0.8, -4.3], [150, 0.8, 3.5], [300, 0.8, -8.8], [600, 0.8, 3.8], [1200, 0.8, 7.2], [5000, 0.8, -13]] },
  450: { gain: 0.0587, eq: [[75, 0.8, -9.8], [150, 0.8, 8], [300, 0.8, -13], [600, 0.8, 8.5], [1200, 0.8, 1.3], [2400, 0.8, 4.7], [5000, 0.8, -13]] },
  '500t': { gain: 0.0963, eq: [[75, 0.8, 12.8], [150, 0.8, 5.1], [300, 0.8, -13], [600, 0.8, 5.8], [1200, 0.8, 2.4], [2400, 0.8, -3.5], [5000, 0.8, -13]] },
  '300t': { gain: 0.121, eq: [[75, 0.8, 13], [150, 0.8, 9.9], [300, 0.8, -13], [600, 0.8, 3.3], [1200, 0.8, 1], [2400, 0.8, -3.2], [5000, 0.8, -13]] },
  '250t': { gain: 0.128, eq: [[75, 0.8, 13], [150, 0.8, 11.2], [300, 0.8, -13], [1200, 0.8, 3.5], [2400, 0.8, -3.1], [5000, 0.8, -13]] },
  'r250': { gain: 0.101, eq: [[75, 0.8, 13], [150, 0.8, 11.6], [300, 0.8, -13], [1200, 0.8, 4.4], [2400, 0.8, -5], [5000, 0.8, -13]] },
  'r125': { gain: 0.12, eq: [[75, 0.8, 13], [150, 0.8, 13], [300, 0.8, -10.7], [600, 0.8, -5.3], [1200, 0.8, 9.5], [2400, 0.8, -11.6], [5000, 0.8, -13]] },
};

/* what the audio thread needs to know about a bike. L is the bike's look: { bike, make } */
function engineOf(L) {
  const id = L.bike,
    B = BIKES[id];
  if (B.drive === 'e') return { kind: 'e', red: B.red, k: 1 };
  const T = (B.twoStroke ? TWO : FOUR)[id],
    e = T[L.make] || T[makesOf(id)[0]],
    out = { ...e, ...(TONE[id === 'sm' ? 450 : id] || { eq: [], gain: 0.1 }), kind: B.twoStroke ? '2' : '4', red: e.lim, k: e.lim / B.red }; // k: the real bike's rev limit against the one in the game
  // the pipe as a list of [length mm, width mm at the start, width at the end]
  if (B.twoStroke) {
    const long = ((e.ex[0] * 1700) / e.pk) * 25.4, // exhaust port to the middle of the end cone
      cone = (0.24 * long) / e.steep,
      head = 0.31 * long,
      open = 0.33 * long,
      st = e.hd * 0.6;
    out.pipe = [
      [head, e.hd, e.hd * 1.13],
      [open * 0.5, e.hd * 1.13, e.belly * 0.58],
      [open * 0.5, e.belly * 0.58, e.belly],
      [Math.max(40, long - head - open - cone / 2), e.belly, e.belly],
      [cone, e.belly, st],
      [190, st, st],
    ];
    out.can = [e.sil, st * 1.12];
    out.pack = B.cat === 'r' ? 0.6 : 0.95;
  } else {
    const big = e.b > 88,
      d = big ? 41 : 35.5,
      long = (204000 / e.tq - 3) * 25.4 + e.extra;
    out.pipe = [
      [75, d * 0.95, d],
      [long * 0.5, d, d],
      [long * 0.5, d * 1.08, d * 1.08],
    ];
    for (let i = 0; i < e.res; i++) out.pipe.push([80, d * 1.75, d * 1.75], [70, d * 1.12, d * 1.12]);
    out.pipe.push([big ? 300 : 260, d * 1.15, d * 1.15]);
    out.can = [e.can, e.core];
  }
  return out;
}

/* This function is sent to the audio thread as text, so it must not use anything outside itself. */
function engineDSP(SR) {
  const TAU = Math.PI * 2,
    RAD = Math.PI / 180,
    AIR = 1e5, // Pa
    GAM = 1.33,
    dt = 1 / SR,
    MASK = 2047;
  const smooth = (a, b, x) => ((x = x < a ? 0 : x > b ? 1 : (x - a) / (b - a)), x * x * (3 - 2 * x));
  class Biquad {
    constructor() {
      this.a = this.b = this.c1 = this.c2 = this.d1 = this.d2 = 0;
      this.c0 = 1;
    }
    set(b0, b1, b2, a0, a1, a2) {
      this.c0 = b0 / a0;
      this.c1 = b1 / a0;
      this.c2 = b2 / a0;
      this.d1 = a1 / a0;
      this.d2 = a2 / a0;
      return this;
    }
    band(f, q) {
      const w = (TAU * f) / SR,
        s = Math.sin(w) / (2 * q);
      return this.set(s, 0, -s, 1 + s, -2 * Math.cos(w), 1 - s);
    }
    peak(f, q, db) {
      const w = (TAU * f) / SR,
        A = 10 ** (db / 40),
        s = Math.sin(w) / (2 * q),
        c = -2 * Math.cos(w);
      return this.set(1 + s * A, c, 1 - s * A, 1 + s / A, c, 1 - s / A);
    }
    low(f, q = 0.707) {
      const w = (TAU * f) / SR,
        s = Math.sin(w) / (2 * q),
        c = Math.cos(w);
      return this.set((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + s, -2 * c, 1 - s);
    }
    high(f, q = 0.707) {
      const w = (TAU * f) / SR,
        s = Math.sin(w) / (2 * q),
        c = Math.cos(w);
      return this.set((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + s, -2 * c, 1 - s);
    }
    run(x) {
      const y = this.c0 * x + this.a;
      this.a = this.c1 * x - this.d1 * y + this.b;
      this.b = this.c2 * x - this.d2 * y;
      return y;
    }
  }
  /* gas pushed through a hole by a pressure difference D, against whatever Z pushes back. a: (hole size)^2 */
  const flow = (a, D, Z) => {
    if (a < 1e-14) return 0;
    const az = a * Z,
      q = (Math.sqrt(az * az + 4 * a * Math.abs(D)) - az) / 2;
    return D < 0 ? -q : q;
  };
  /* A pipe: pressure waves run both ways and partly turn back wherever the width changes. */
  class Pipe {
    /* parts: [mm, width, width], can: [mm, width] or null, c: speed of sound in the gas, rho: its density */
    constructor(parts, can, pack, c, rho) {
      this.F = new Float64Array(MASK + 1);
      this.B = new Float64Array(MASK + 1);
      const step = c * dt * 1000,
        A = [];
      let x = 0,
        end = 0;
      const all = can ? [...parts, [can[0], can[1], can[1]]] : parts;
      for (const [len, a, b] of all) {
        end += len;
        for (; x < end; x += step) {
          const d = b + ((a - b) * (end - x)) / len,
            area = (Math.PI * d * d) / 4e6,
            was = A[A.length - 1];
          A.push(Math.abs(area / was - 1) < 0.09 ? was : area); // cones become small steps
        }
      }
      this.N = A.length;
      this.J = [];
      this.K = [];
      for (let j = 1; j < A.length; j++) {
        const k = (A[j - 1] - A[j]) / (A[j - 1] + A[j]);
        if (Math.abs(k) > 1e-4) (this.J.push(j), this.K.push(k));
      }
      this.Z = (rho * c) / A[0];
      this.Zend = (rho * c) / A[A.length - 1];
      // packing in the muffler soaks up the sharp part of the waves
      this.S = [];
      if (can) {
        const from = this.N - Math.round(can[0] / step),
          every = Math.max(2, Math.round(55 / step));
        for (let j = from + 1; j < this.N - 1; j += every) this.S.push(j);
      }
      this.sf = new Float64Array(this.S.length);
      this.sb = new Float64Array(this.S.length);
      this.soak = Math.min(0.6, 0.21 * pack);
      this.kS = 1 - Math.exp(-TAU * 420 * dt);
      const r = Math.sqrt(A[A.length - 1] / Math.PI);
      this.kE = 1 - Math.exp((-0.75 * c * dt) / r); // small openings throw back more of the wave
      this.e = 0;
      this.w = 0;
      this.kW = 1 - Math.exp(-TAU * 5200 * dt);
      this.n = 0;
      this.steep = 0;
    }
    /* pressure coming back to the engine end */
    back() {
      return this.B[this.n & MASK];
    }
    push(p) {
      const { F, B, J, K, S, N } = this,
        n = this.n;
      F[n & MASK] = p;
      for (let i = 0; i < J.length; i++) {
        const a = (n - J[i]) & MASK,
          b = (n + J[i]) & MASK,
          t = K[i] * (F[a] - B[b]);
        F[a] += t;
        B[b] += t;
      }
      for (let i = 0; i < S.length; i++) {
        const a = (n - S[i]) & MASK,
          b = (n + S[i]) & MASK;
        this.sf[i] += this.kS * (F[a] - this.sf[i]);
        this.sb[i] += this.kS * (B[b] - this.sb[i]);
        F[a] += this.soak * (this.sf[i] - F[a]);
        B[b] += this.soak * (this.sb[i] - B[b]);
      }
      // strong waves catch up with themselves on the way out, which is where the crack of a wide-open bike comes from
      let f = F[(n - N) & MASK];
      if (this.steep) {
        const s = Math.max(-3, Math.min(6, (this.steep * N * f) / AIR)),
          g = N - 3 - s,
          j = Math.floor(g),
          u = g - j;
        f = F[(n - j) & MASK] * (1 - u) + F[(n - j - 1) & MASK] * u;
      }
      this.e += this.kE * (f - this.e);
      const r = -0.97 * this.e;
      this.w += this.kW * (r - this.w);
      B[(n + N) & MASK] = this.w * 0.994;
      this.n = (n + 1) & 0x3fffffff;
      return (f - r) / this.Zend; // gas leaving the open end, m3/s
    }
    kick(where, p) {
      const j = (this.N * where) | 0;
      this.F[(this.n - j) & MASK] += p;
      this.B[(this.n + j) & MASK] += p;
    }
  }
  class Engine {
    constructor(seed = 1) {
      this.s = (seed * 7919 + 13) | 0 || 1;
      this.rpm = this.want = 1800;
      this.load = this.wantL = 0;
      this.cut = 0;
      this.on = false;
    }
    rnd() {
      let s = this.s;
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      this.s = s;
      return s / 2147483648;
    }
    setup(p) {
      const B = () => new Biquad();
      this.p = p;
      this.on = true;
      this.elec = p.kind === 'e';
      this.two = p.kind === '2';
      this.env = 0;
      this.hp = B().high(this.elec ? 60 : 46);
      this.top = B().low(this.elec ? 5200 : this.two ? 4600 : 7000, 0.65);
      this.y1 = 0;
      this.n1 = this.n2 = 0;
      this.e1 = this.e2 = this.e3 = 0;
      if (this.elec) {
        this.clat = B().band(1500, 0.8);
        return;
      }
      const two = this.two,
        area = (Math.PI * p.b * p.b) / 4e6;
      this.Vd = (area * p.s) / 1000;
      this.Vc = this.Vd / (p.cr - 1);
      this.cyc = two ? 360 : 720;
      this.ph = Math.abs(this.rnd()) * this.cyc;
      this.vol = this.tf = 0;
      this.P = AIR;
      this.Pk = AIR; // crankcase
      this.x = 0.5; // burnt gas left in the cylinder
      this.dr = 0; // fresh gas pushed in this turn
      this.heat = 0;
      this.pop = 0;
      this.fuel = 0;
      this.m = 0; // gas trapped in the cylinder, 1 = full
      this.ex = new Pipe(p.pipe, p.can, p.pack, two ? 518 : 575, two ? 0.5 : 0.42);
      this.ex.steep = two ? 0.3 : 0.34;
      const bell = two ? p.b * 0.57 : p.b * 0.5;
      this.inn = new Pipe([[two ? 110 : 125, bell, bell]], null, 0, 345, 1.18);
      this.out = new Pipe([[two ? 90 : 110, bell, bell * 1.25]], null, 0, 345, 1.18);
      this.ta = 0; // wave between the two halves of the intake, either side of the throttle
      // piston position over one turn
      this.X = new Float64Array(721);
      const l = 1.85; // connecting rod against stroke
      for (let i = 0; i <= 720; i++) {
        const a = (i / 2) * RAD;
        this.X[i] = (1 + 2 * l - (Math.cos(a) + 2 * l * Math.sqrt(1 - (Math.sin(a) / (2 * l)) ** 2))) / 2;
      }
      const big = area / 0.00739; // against a 97 mm piston
      this.kx = (two ? 2.7e-3 : 1.05e-3) * big * 0.72 * 1.25;
      this.ki = (two ? 2.0e-3 : (1.3e-3 * p.tq) / 7300) * big * 0.7 * 1.29;
      this.kr = (Math.PI * bell * bell) / 4e6 / 1.6;
      this.dox = 0;
      this.dix = 0;
      this.box = B().low(p.box * 1.9, 1.1);
      this.honk = B().band(p.box, 2.2);
      this.hiss = B().band(two ? 2600 : 1900, 0.55);
      this.skin = [B().band(two ? 760 * (110 / p.belly) : 1350, 7), B().band(two ? 1730 * (110 / p.belly) : 3100, 6)];
      this.tone = p.eq.map(([f, q, db]) => B().peak(f, q, db));
      this.last = 0;
      this.slow = 0;
      this.vol2 = 0;
      this.drift = 0;
      this.jit = 1;
    }
    electric() {
      // Stark Varg: motor, one 3.29:1 gear and a 14 tooth sprocket pulling the chain. Mostly chain and a soft whirr that climbs with speed.
      const f = this.rpm / 60,
        L = this.load,
        v = Math.min(1, this.rpm / 9000),
        n = this.rnd();
      this.e1 = (this.e1 + f / SR) % 1; // motor shaft
      this.e2 = (this.e2 + (f * 14) / 3.29 / SR) % 1; // chain links meeting the sprocket
      this.e3 = (this.e3 + (f * 17) / SR) % 1; // gear teeth
      this.n1 += 0.03 * (n - this.n1);
      const a = this.e1 * TAU,
        link = this.e2,
        tick = Math.exp(-link * 7) * (0.6 + 0.4 * Math.sin(a / 1)),
        w = 0.35 + 0.65 * L;
      return (
        v ** 0.8 *
        (0.24 * w * (Math.sin(a + 0.3 * Math.sin(2 * a)) + 0.6 * Math.sin(2 * a)) +
          0.11 * w * Math.sin(this.e2 * TAU + 0.7 * Math.sin(a)) +
          0.035 * (0.3 + L) * Math.sin(this.e3 * TAU + 0.5 * Math.sin(a)) +
          0.8 * this.clat.run(n * tick) * (0.5 + 0.5 * L) +
          0.5 * this.n1)
      );
    }
    burn(fresh) {
      // spark: how much gas is in there, and does it catch
      const L = this.load,
        m = this.m,
        r = this.rnd(),
        q = Math.abs(this.rnd());
      const g = Math.sqrt(L);
      // off the gas a two-stroke cannot clear its own smoke, so it misses beats: ring-ding-ding
      let ok = this.two ? fresh > (0.55 + 0.35 * q) * (1 - g) + (0.16 + 0.12 * q) * g : m * fresh > 0.07 + 0.06 * q;
      if (this.cut && q < 0.62) ok = false;
      if (!ok) {
        this.fuel = Math.min(1.5, this.fuel + m * fresh * 0.5);
        this.heat = 0;
        return;
      }
      this.heat = Math.min(1.25, m * fresh) * 3.3e6 * this.Vd * (1 + r * (0.05 + (this.two ? 0.16 : 0.12) * (1 - L)));
      this.x = 1;
      this.jit = 1 + this.rnd() * (0.004 + 0.012 * (1 - L));
      if (!this.two && this.fuel > 0.1 && q < 0.5) {
        this.pop = Math.min(1, 0.25 + this.fuel) * (0.5 + q); // unburnt fuel lights in the hot header
        this.fuel = 0;
      } else if (this.fuel > 0) this.fuel *= 0.6;
    }
    /* things that move slowly enough to work out every 16th sample */
    control() {
      const p = this.p,
        L = this.load,
        two = this.two;
      if (two) {
        const up = smooth(0.52, 0.76, this.rpm / p.red) * smooth(0.05, 0.4, L + 0.1), // power valve
          dur = p.ex[1] + (p.ex[0] - p.ex[1]) * up;
        this.hx = this.X[((180 - dur / 2) * 2) | 0];
      }
      this.shut = 0.12 + (two ? 34 : 38) * Math.exp(-7.5 * L);
      this.lev = p.gain * Math.pow(this.env + 0.5, -0.45);
    }
    next() {
      this.rpm += (this.want * this.p.k - this.rpm) * this.kv;
      this.load += (this.wantL - this.load) * this.kl;
      if (this.elec) return this.top.run(this.hp.run(this.electric())) * 0.62;
      const p = this.p,
        two = this.two,
        L = this.load,
        n = this.rnd();
      this.drift += this.rnd() * 2e-5 - this.drift * 4e-4;
      if (!(this.slow++ & 15)) this.control();
      const was = this.ph,
        dph = this.rpm * 6 * dt * this.jit * (1 + this.drift);
      let ph = was + dph;
      if (ph >= this.cyc) ph -= this.cyc;
      this.ph = ph;
      const turn = ph >= 360 ? ph - 360 : ph,
        i = turn * 2,
        i0 = i | 0,
        x = this.X[i0] + (this.X[i0 + 1] - this.X[i0]) * (i - i0),
        V = this.Vc + this.Vd * x,
        dV = V - (this.vol || V);
      this.vol = V;
      let P = this.P;
      P -= (GAM * P * dV) / V;
      // valve or port just shut: this is what there is to burn
      if (two ? was < 360 - 95 && ph >= 360 - 95 : was < 604 && ph >= 604) this.m = (P * V) / (AIR * this.Vd);
      // fire
      if (two ? was < 344 && ph >= 344 : was < 696 && ph >= 696) this.burn(1 - this.x);
      const since = ph >= this.cyc - 24 ? ph - this.cyc + 24 : ph + 24;
      if (this.heat && since < 72) P += (((GAM - 1) * this.heat * (dph / 72)) / V) * 2 * Math.sin((since / 72) * Math.PI) ** 2;
      P += ((AIR * 1.2 - P) * dt * this.rpm) / 60 / 9; // heat soaking into the metal
      // how far open everything is
      let ae = 0,
        ai = 0;
      if (two) {
        const hx = this.hx,
          ht = this.X[232]; // transfers open 116 degrees after the top
        ae = this.kx * Math.max(0, x - hx);
        ai = this.ki * Math.max(0, x - ht) * 2.2;
      } else {
        if (ph > 122 && ph < 392) ae = this.kx * Math.min(1, 1.25 * Math.sin(((ph - 122) / 270) * Math.PI) ** 2);
        if (ph > 330 && ph < 604) ai = this.ki * Math.min(1, 1.25 * Math.sin(((ph - 330) / 274) * Math.PI) ** 2);
      }
      // out through the exhaust. The rush through the gap is rough, not smooth.
      const ex = this.ex,
        b = ex.back(),
        soft = (GAM * P * dt) / V;
      this.n2 += 0.5 * (n - this.n2);
      ae *= 1 + 0.35 * this.n2;
      let D = P - AIR - 2 * b;
      D = Math.min(D, 0.5 * P);
      const qe = flow(ae * ae, D, ex.Z + soft);
      P -= soft * qe;
      if (this.pop > 0.003) {
        ex.kick(0.35, this.pop * 9000 * (n + 0.6));
        this.pop *= Math.exp(-dt / 0.0045);
      }
      const tail = ex.push(b + ex.Z * qe);
      // in through the throttle
      const I = this.inn,
        O = this.out,
        ib = I.back();
      let qi;
      if (two) {
        const Vk = this.Vd * (3.4 - x), // crankcase, squeezed as the piston comes down
          dVk = -this.Vd * (dV / this.Vd);
        let Pk = this.Pk - (1.35 * this.Pk * dVk) / Vk;
        const sk = (1.35 * Pk * dt) / Vk,
          qt = flow(ai * ai, Math.max(-0.1 * P, Math.min(Pk - P, 0.5 * Pk)), sk + (1.33 * P * dt) / V);
        Pk -= sk * qt;
        P += ((GAM * P * dt) / V) * qt;
        if (qt > 0) this.dr += (qt * dt) / this.Vd;
        const Dr = AIR + 2 * ib - Pk; // reeds only let gas in
        qi = Dr > 0 ? flow(this.kr * this.kr * 1.6, Dr, I.Z + sk) : 0;
        Pk += sk * qi;
        this.Pk = Pk;
        if (x < 0.5 && this.dr) {
          this.x *= Math.exp(-3.2 * this.dr); // fresh gas mixes with what is left and pushes some out
          this.dr = 0;
        }
      } else {
        const si = (GAM * P * dt) / V;
        qi = flow(ai * ai, AIR + 2 * ib - P, I.Z + si);
        P += si * qi;
        if (was < 604 && ph >= 604) this.x = Math.min(0.9, 0.055 / Math.max(0.06, (P * V) / (AIR * this.Vd)));
      }
      this.P = Math.max(8e3, P);
      // the two halves of the intake meet at the throttle
      const shut = this.shut,
        fl = this.tf || 0,
        q = (2 * (fl - O.back())) / (2 * I.Z + shut * I.Z);
      const N = I.N,
        zq = I.Z * q;
      // I's far end is the throttle: replace its open-end reflection with the throttle's
      I.push(ib - I.Z * qi);
      this.tf = I.F[(I.n - N) & MASK];
      I.B[(I.n - 1 + N) & MASK] = fl - zq;
      const mouth = O.push(O.back() + zq);
      // what a microphone picks up is how fast the flow changes
      const de = tail - this.dox,
        di = mouth - this.dix;
      this.dox = tail;
      this.dix = mouth;
      const pe = de * SR * 0.095,
        pi = di * SR * 0.095 * p.air;
      let y = pe * 0.62;
      y += (this.box.run(pi) * 0.5 + this.honk.run(pi) * 0.8) * (two ? 0.75 : 0.8);
      const jet = Math.min(3, Math.abs(tail) * ex.Zend * 1e-4);
      y += this.hiss.run(n) * jet * jet * (two ? 0.45 : 1.5);
      // thin pipe ringing on a two-stroke, valve gear and piston on a four-stroke
      const near = (P - this.last) * 1e-5;
      this.last = P;
      const hit = two ? b * 2.2e-4 * p.ring + near * 0.5 : near * 1.1 + (ph > 392 && ph < 398) * n * 2.2 * p.cams + (ph > 604 && ph < 610) * n * 2.2 * p.cams;
      y += this.skin[0].run(hit) * (two ? 2.2 : 1) + this.skin[1].run(hit) * (two ? 1.3 : 0.8);
      for (const e of this.tone) y = e.run(y);
      y = this.top.run(this.hp.run(y));
      // real bikes go from a mutter to painfully loud. Keep the order, shrink the range.
      const a = Math.abs(y);
      this.env += (a > this.env ? this.ka : this.kd) * (a - this.env);
      this.vol2 += 0.004 * (this.lev - this.vol2);
      y *= this.vol2;
      // rounds off the tallest peaks only
      const z = Math.abs(y);
      return z < 0.5 ? y : (y < 0 ? -1 : 1) * (0.5 + 0.46 * Math.tanh((z - 0.5) * 2.17));
    }
    set(rpm, load, cut) {
      this.want = rpm;
      this.wantL = load;
      this.cut = cut;
    }
    fill(out) {
      if (!this.on) return out.fill(0);
      this.kv = 1 - Math.exp(-dt / 0.014);
      this.kl = 1 - Math.exp(-dt / 0.02);
      this.ka = 1 - Math.exp(-dt / 0.02);
      this.kd = 1 - Math.exp(-dt / 0.16);
      for (let k = 0; k < out.length; k++) {
        const y = this.next();
        if (y > -4 && y < 4) out[k] = y;
        else {
          out[k] = 0;
          this.setup(this.p); // never let one bad number silence the bike
        }
      }
    }
  }
  return Engine;
}

/* One engine for you at full quality and n - 1 for rivals at half the sample rate, which is plenty from a distance and half the work.
   Also sent to the audio thread as text. */
function engineBank(DSP, SR, n) {
  class Double {
    // fills in every other sample
    constructor(e) {
      this.e = e;
      this.h = new Float32Array(3);
      this.x = new Float32Array(0);
    }
    setup(p) {
      this.e.setup(p);
    }
    set(rpm, load, cut) {
      this.e.set(rpm, load, cut);
    }
    fill(out) {
      const m = out.length >> 1,
        h = this.h;
      if (this.x.length !== m) this.x = new Float32Array(m);
      const x = this.x;
      this.e.fill(x);
      let [a, b, c] = h;
      for (let k = 0; k < m; k++) {
        const d = x[k];
        out[2 * k] = b;
        out[2 * k + 1] = (9 * (b + c) - a - d) / 16;
        a = b;
        b = c;
        c = d;
      }
      ((h[0] = a), (h[1] = b), (h[2] = c));
    }
  }
  const kinds = {},
    make = (rate, half, seed) => (half ? new Double(make(rate / 2, half - 1, seed)) : new (kinds[rate] ||= DSP(rate))(seed)),
    hi = SR > 60000 ? 1 : 0;
  return Array.from({ length: n }, (_, i) => make(SR, hi + (i ? 1 : 0), i + 3));
}
