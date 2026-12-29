/* Engine sound, made live instead of played from clips.
   Every firing sends a pressure pulse down a header pipe, where it bounces around the way it does on a real bike and leaves through the muffler.
   The revs change how often the engine fires; the pipe stays the same size, so the bark stays deep at any speed.
   Tone balance was fitted to measurements of real 125, 250 and 450 motocross bikes. No recordings are included. */

/* tone per engine: [centre Hz, width, dB]. Fitted so the balance across the octaves matches the measured bikes. */
const ENGINE_TONE = {
  big4: {
    eq: [
      [95, 0.8, -4],
      [215, 0.9, 3],
      [1700, 0.7, 4],
      [4200, 0.6, 5.5],
    ],
    top: 9000,
    gain: 1.0,
  },
  small4: {
    eq: [
      [95, 0.8, -3],
      [230, 0.9, 3],
      [1300, 0.7, 2.5],
      [3800, 0.6, 3],
    ],
    top: 8200,
    gain: 0.95,
  },
  mid2: {
    eq: [
      [120, 0.8, -2],
      [240, 0.8, 4.5],
      [760, 0.7, 2.5],
      [1900, 0.7, 4],
      [4200, 0.7, 5],
    ],
    top: 8200,
    gain: 0.82,
  },
  small2: {
    eq: [
      [200, 0.8, -1.5],
      [430, 0.8, 3],
      [900, 0.7, 1.5],
      [1900, 0.7, 1.5],
    ],
    top: 6600,
    gain: 0.72,
  },
  big2: {
    eq: [
      [115, 0.8, -2.5],
      [230, 0.8, 5],
      [700, 0.7, 3],
      [1800, 0.7, 4],
      [4200, 0.7, 4],
    ],
    top: 8000,
    gain: 0.86,
  },
  electric: {
    eq: [
      [230, 0.8, 2],
      [1500, 0.7, -3],
    ],
    hp: 60,
    top: 5200,
    gain: 0.6,
  },
};
/* what the audio thread needs to know about a bike */
function engineOf(id) {
  const b = BIKES[id],
    two = !!b.twoStroke,
    el = b.drive === 'e',
    cc = el ? 450 : clamp(parseFloat(/\d{2,4}/.exec(b.cls + ' ' + b.code)?.[0] || b.tq * (two ? 5.6 : 9)), 60, 700);
  return {
    kind: el ? 'e' : two ? '2' : '4',
    cc,
    red: b.red,
    ...ENGINE_TONE[el ? 'electric' : two ? (cc < 170 ? 'small2' : cc > 290 ? 'big2' : 'mid2') : cc > 340 ? 'big4' : 'small4'],
  };
}

/* This function is sent to the audio thread as text, so it must not use anything outside itself. */
function engineDSP(SR) {
  const TAU = Math.PI * 2;
  // two-pole resonator / peak / shelf filters
  class Biquad {
    constructor() {
      this.a = 0;
      this.b = 0;
      this.c0 = 1;
      this.c1 = this.c2 = this.d1 = this.d2 = 0;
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
  class Engine {
    constructor(seed = 1) {
      this.s = (seed * 7919 + 13) | 0 || 1;
      this.rpm = this.want = 1800;
      this.load = this.wantL = 0;
      this.cut = 0;
      this.ph = Math.random();
      this.drift = 0;
      this.buf = new Float32Array(4096);
      this.ret = new Float32Array(4096);
      this.box = new Float32Array(1024);
      this.i = 0;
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
    /* p: kind '4' | '2' | 'e', cc, red */
    setup(p) {
      this.p = p;
      this.on = true;
      const two = p.kind === '2',
        big = Math.cbrt(p.cc / (two ? 250 : 450)); // bigger engine, longer and fatter pipe
      this.two = two;
      this.elec = p.kind === 'e';
      this.L = ((two ? 1.55 : 2.05) * big) / 1000; // one-way time down the pipe, seconds
      this.d = Math.min(4000, Math.max(8, Math.round(this.L * SR)));
      this.dm = Math.round((0.00125 / big) * SR * big * big); // muffler can
      this.refl = two ? -0.52 : -0.5;
      this.port = two ? 0.62 : 0.58;
      this.lpR = 0;
      this.lpP = 0;
      this.kR = 1 - Math.exp((-TAU * (two ? 2100 : 1500)) / SR);
      this.lpM = 0;
      this.pulse = 0;
      this.amp = 0;
      this.t = 1;
      this.noi = 0;
      this.pop = 0;
      this.tick = 0;
      this.dc = 0;
      this.dcx = 0;
      this.env = 0;
      const B = () => new Biquad();
      this.air = B().band((two ? 330 : 235) / big, 1.1);
      this.metal = [B().band((two ? 880 : 1250) / big, 5), B().band((two ? 2150 : 2900) / big, 4)];
      this.hiss = B().band(two ? 2600 : 2100, 0.6);
      this.eq = (p.eq || []).map(([f, q, db]) => B().peak(f, q, db));
      this.hp = B().high(p.hp || (two ? 55 : 48));
      this.top = B().low(p.top || 7600, 0.6);
      this.gain = p.gain || 1;
      this.e1 = this.e2 = this.e3 = 0;
    }
    fire() {
      const L = this.load,
        x = this.rpm / this.p.red,
        r = this.rnd(),
        q = Math.abs(this.rnd());
      let a = 0.24 + 0.1 * x + (0.76 - 0.1 * x) * Math.pow(L, 0.7);
      if (this.two) {
        // two-strokes miss beats when they are not pulling: the "ring-ding" at idle and the crackle as the gas shuts
        const lazy = (1 - L) * (1 - 0.35 * x);
        this.skip = !this.skip;
        a *= q < lazy * 0.62 || (this.skip && lazy > 0.55) ? 0.28 : 1 + lazy * 0.55;
        a *= 1 + r * (0.05 + 0.13 * lazy);
      } else a *= 1 + r * (0.055 + 0.1 * (1 - L));
      if (this.cut) a *= q < 0.55 ? 0.05 : 1.1; // rev limiter drops sparks
      if (!this.two && L < 0.12 && x > 0.42 && q < 0.075) this.pop = 0.5 + Math.abs(this.rnd()) * 0.6; // decel pop
      this.amp = a;
      this.t = 0;
      this.jit = 1 + r * (this.two ? 0.006 : 0.008) * (1 + 1.6 * (1 - x));
    }
    electric() {
      // straight-cut gears and motor hum: soft, mostly low
      const f = this.rpm / 60,
        L = this.load,
        g = Math.min(1, this.rpm / 5200);
      this.e1 = (this.e1 + f / SR) % 1;
      this.e2 = (this.e2 + (f * 7.37) / SR) % 1;
      this.lpM += 0.02 * (this.rnd() - this.lpM);
      const a = this.e1 * TAU,
        b = this.e2 * TAU;
      return (
        g *
        (0.34 + 0.66 * L) *
        (0.36 * Math.sin(a) +
          0.25 * Math.sin(2 * a + 0.4 * Math.sin(a)) +
          0.09 * Math.sin(3 * a) +
          0.045 * Math.sin(b + 0.5 * Math.sin(a)) +
          0.55 * this.lpM)
      );
    }
    next() {
      this.rpm += (this.want - this.rpm) * this.kr;
      this.load += (this.wantL - this.load) * this.kl;
      if (this.elec) return this.hp.run(this.electric()) * this.gain;
      const p = this.p,
        x = this.rpm / p.red,
        L = this.load,
        two = this.two;
      this.drift += this.rnd() * 0.00002 - this.drift * 0.0004;
      this.ph += ((this.rpm / (two ? 60 : 120)) * (this.jit || 1) * (1 + this.drift)) / SR;
      if (this.ph >= 1) {
        this.ph -= 1;
        this.fire();
      }
      // pressure leaving the cylinder: a sharp blow-down, then the slower push of the piston
      const ms = (this.t += 1000 / SR),
        ph = this.ph,
        w = two ? 1.02 - 0.42 * x : 1.25 - 0.55 * x,
        rise = 0.16 + 0.34 * (1 - L);
      const blow = (1 - Math.exp(-ms / rise)) * Math.exp(-ms / w),
        push = ph < (two ? 0.5 : 0.27) ? Math.sin((ph / (two ? 0.5 : 0.27)) * Math.PI) : 0;
      const n = this.rnd();
      this.noi += 0.42 * (n - this.noi);
      let src = this.amp * (blow * 1.5 + push * (two ? 0.44 : 0.2)) - this.amp * 0.13;
      src += this.noi * this.amp * (blow * 0.6 + push * 0.16) * (0.35 + 0.65 * L);
      if (this.pop > 0.002) {
        src += this.pop * n * 1.5 + this.pop * Math.exp(-ms / 1.6);
        this.pop *= Math.exp(-1 / (SR * 0.0065));
      }
      // the pipe: pulses travel out, part comes back upside down, bounces off the valve or port, and goes out again
      const i = this.i & 4095,
        back = this.ret[(i - this.d) & 4095];
      this.lpP += this.kR * 1.6 * (back - this.lpP);
      this.buf[i] = src + this.lpP * this.port * (ph < 0.2 ? 0.55 : 1);
      const out = this.buf[(i - this.d) & 4095];
      this.lpR += this.kR * (out - this.lpR);
      this.ret[i] = this.lpR * this.refl;
      // muffler: soft packing and a short can
      const kM = 0.13 + 0.33 * L + 0.1 * x;
      this.lpM += kM * (out - this.lpM);
      const j = this.i & 1023,
        can = this.box[(j - this.dm) & 1023];
      this.box[j] = this.lpM + can * -0.33;
      let y = this.box[j] * 0.8 + can * 0.35;
      this.i++;
      // what you hear is the change in flow, more than the flow
      const dy = y - this.dcx;
      this.dcx += (two ? 0.03 : 0.036) * dy;
      y = 0.55 * dy + 0.45 * y;
      // airbox honk, ringing metal, valve gear
      const suck = ph > 0.45 && ph < 0.8 ? Math.sin(((ph - 0.45) / 0.35) * Math.PI) : 0;
      y += this.air.run(suck * (0.5 + 0.5 * n) * (0.08 + 0.75 * L)) * 0.55;
      const hit = ph < 0.02 || (!two && ph > 0.5 && ph < 0.515) ? n : 0;
      y += (this.metal[0].run(hit + src * 0.13) + this.metal[1].run(hit * 0.7 + src * 0.05)) * (two ? 0.34 : 0.22);
      y += this.hiss.run(n * Math.abs(out)) * 0.12 * (0.2 + L);
      y = Math.tanh(y * (1.25 + 0.75 * L)) * 0.8;
      for (const e of this.eq) y = e.run(y);
      y = this.top.run(this.hp.run(y));
      return y * this.gain * (this.two ? 1.18 - 0.62 * x : 0.92 + 0.12 * x);
    }
    fill(out) {
      if (!this.on) return out.fill(0);
      this.kr = 1 - Math.exp(-1 / (SR * 0.014));
      this.kl = 1 - Math.exp(-1 / (SR * 0.02));
      for (let k = 0; k < out.length; k++) {
        const y = this.next();
        out[k] = y > -4 && y < 4 ? y : 0;
      }
    }
  }
  return Engine;
}
