/* Works out the TONE table in src/49_engine.js and writes it back there.
   Every engine is run from low revs to the limiter at full throttle. Each class then gets one broad correction, shared by all its brands,
   so its octave balance matches TARGET. Differences between brands are left alone.
   Usage: node tools/fit_engine_tone.mjs */
import fs from 'fs';
import vm from 'vm';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const at = (p) => fileURLToPath(new URL('../src/' + p, import.meta.url)),
  SR = 48000,
  OCT = [63, 125, 250, 500, 1000, 2000, 4000, 8000],
  /* dB in each octave during a full-throttle pull. Taken from the earlier engine, which was fitted to measurements of real 125, 250 and 450 bikes. */
  TARGET = {"125":[-13,-3.6,-6.2,-7.7,-11.1,-16.6,-21.5,-30.7],"250":[-12.1,-5.8,-5,-7.7,-9.2,-13.5,-16.6,-25.3],"450":[-10.1,-7.4,-5.9,-7.5,-9,-10.2,-12.8,-22.1],"500t":[-9.8,-4.7,-8.6,-5.8,-10.4,-13.6,-17.5,-27.1],"300t":[-11.7,-3.6,-9.4,-6.8,-9.4,-13.7,-17.7,-27.5],"250t":[-12,-3.3,-9.4,-7.6,-9.6,-13,-16.7,-26.3],"r250":[-11,-4.1,-8.6,-7.3,-9.2,-12.5,-16.1,-25.6],"r125":[-12.3,-3.4,-7.3,-7.5,-10.9,-16.4,-21.2,-30.5]};
export const load = (file) => {
  const ph = fs.readFileSync(at('20_physics.js'), 'utf8');
  return vm.runInNewContext(
    'const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));' + ph.slice(ph.indexOf('const BIKES'), ph.indexOf('const specOf')) + fs.readFileSync(file, 'utf8') + ';({BIKES,makesOf,engineOf,engineDSP,TONE:typeof TONE=="undefined"?null:TONE})',
    { console, Math },
  );
};
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) ([re[i], re[j]] = [re[j], re[i]]), ([im[i], im[j]] = [im[j], im[i]]);
  }
  for (let l = 2; l <= n; l <<= 1)
    for (let i = 0; i < n; i += l)
      for (let k = 0; k < l / 2; k++) {
        const a = (-2 * Math.PI * k) / l, c = Math.cos(a), s = Math.sin(a), p = i + k, q = p + l / 2,
          x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c;
        (re[q] = re[p] - x), (im[q] = im[p] - y), (re[p] += x), (im[p] += y);
      }
}
export function octaves(x) {
  const n = 8192, P = new Float64Array(n / 2);
  for (let o = 0; o + n <= x.length; o += n / 2) {
    const re = Float64Array.from({ length: n }, (_, i) => x[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n))), im = new Float64Array(n);
    fft(re, im);
    for (let i = 0; i < n / 2; i++) P[i] += re[i] ** 2 + im[i] ** 2;
  }
  const f = (i) => (i * SR) / n, all = P.reduce((a, b) => a + b, 0);
  return OCT.map((c) => 10 * Math.log10(P.reduce((a, v, i) => (f(i) > c / Math.SQRT2 && f(i) < c * Math.SQRT2 ? a + v : a), 0) / all + 1e-9));
}
export function pull(X, p, b, sec = 5) {
  const e = new (X.engineDSP(SR))(4), out = [];
  e.setup(p);
  e.load = 1;
  const N = (sec * SR) / 128;
  for (let i = -100; i < N; i++) {
    const o = new Float32Array(128);
    e.want = b.red * (0.3 + (0.68 * Math.max(0, i)) / N);
    e.wantL = 1;
    e.fill(o);
    if (i >= 0) out.push(...o);
  }
  return out;
}
const resp = ([f, q, db], x) => {
  const A = 10 ** (db / 40), w = (2 * Math.PI * f) / SR, s = Math.sin(w) / (2 * q), c = -2 * Math.cos(w), z = (2 * Math.PI * x) / SR,
    m = (a, b, d) => Math.hypot(a + b * Math.cos(z) + d * Math.cos(2 * z), b * Math.sin(z) + d * Math.sin(2 * z));
  return 20 * Math.log10(m(1 + s * A, c, 1 - s * A) / m(1 + s / A, c, 1 - s / A));
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = at('49_engine.js'), X = load(file), out = {};
  const only = process.argv[2],
    ids = Object.keys(X.BIKES).filter((id) => X.BIKES[id].drive !== 'e' && id !== 'sm');
  if (!only) {
    // one process per class
    await Promise.all(ids.map((id) => new Promise((done) => {
      let s = '';
      const c = spawn(process.execPath, [fileURLToPath(import.meta.url), id], { stdio: ['ignore', 'pipe', 'inherit'] });
      c.stdout.on('data', (d) => (s += d));
      c.on('close', () => { const [say, json] = s.trim().split('\n'); console.log(say); out[id] = JSON.parse(json); done(); });
    })));
  } else for (const id of [only]) {
    const b = X.BIKES[id];
    const makes = X.makesOf(id), P = makes.map((make) => ({ ...X.engineOf({ bike: id, make }), eq: [], gain: 0.1 })),
      avg = (eq, gain) => { const o = P.map((p) => { const x = pull(X, { ...p, eq, gain }, b, 2); return [octaves(x), Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length)]; });
        return [OCT.map((_, i) => o.reduce((a, v) => a + v[0][i], 0) / o.length), o.reduce((a, v) => a + v[1], 0) / o.length]; };
    const F = [75, 150, 300, 600, 1200, 2400, 5000], want = TARGET[id];
    let g = F.map(() => 0), gain = 0.05, got;
    for (let round = 0; round < 5; round++) {
      const [o, rms] = avg(F.map((f, i) => [f, 0.8, g[i]]), gain);
      got = o;
      gain *= (b.twoStroke ? 0.17 : 0.18) / rms;
      if (round === 4) break;
      // nudge the bands until the filters' own curve gives the change we need
      const now = OCT.map((c) => F.reduce((a, f, i) => a + resp([f, 0.8, g[i]], c), 0)), aim = OCT.map((_, i) => now[i] + 0.8 * (want[i] - o[i]) * (i ? 1 : 0.3)), mid = aim.slice(1, 6).reduce((a, v) => a + v, 0) / 5;
      for (let k = 0; k < 400; k++) {
        const d = OCT.map((c, i) => aim[i] - mid - F.reduce((a, f, j) => a + resp([f, 0.8, g[j]], c), 0));
        g = g.map((v, j) => Math.max(-13, Math.min(13, v + 0.05 * OCT.reduce((a, c, i) => a + d[i] * resp([F[j], 0.8, 1], c), 0))));
      }
    }
    out[id] = { eq: F.map((f, i) => [f, 0.8, +g[i].toFixed(1)]).filter((e) => Math.abs(e[2]) > 0.7), gain: +gain.toPrecision(3) };
    console.log(id.padEnd(5), 'want', want.map((v) => v.toFixed(0)).join(' '), '| got', got.map((v) => v.toFixed(0)).join(' '), '|', g.map((v) => v.toFixed(0)).join(' '), gain.toFixed(3));
  }
  if (only) console.log(JSON.stringify(out[only]));
  else {
  const s = fs.readFileSync(file, 'utf8'), a = s.indexOf('const TONE = {'), z = s.indexOf('};', a) + 2;
  fs.writeFileSync(file, s.slice(0, a) + 'const TONE = {\n' + ids.map((k) => [k, out[k]]).map(([k, v]) => `  ${/^[1-9]\d*$/.test(k) ? k : `'${k}'`}: { gain: ${v.gain}, eq: ${JSON.stringify(v.eq).replace(/,/g, ', ')} },\n`).join('') + '};' + s.slice(z));
  }
}
