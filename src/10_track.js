/* ───────────────────────── MATH + TRACK GENERATION ─────────────────────────
   Axes: x/z are ground, y is up. Heading yaw=0 looks down +z; +yaw turns left.
   u is the sideways offset from the racing centreline (+u is rider's right). */
const G = 9.81, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const wrapPi = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function hash2(x, y, s) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 69069) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y, s = 1) { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v); }
function fbm(x, y, s = 1, o = 4) { let a = .5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * vnoise(x, y, s + i); n += a; a *= .5; x *= 2.03; y *= 2.03; } return r / n; }

/* Obstacle codes, laid out per straight:
   D# double (gap m) · T# triple (gap m) · B# tabletop (flat m) · S single · W# whoops · R# rollers
   U# step-up · N# step-down · .# plain ground (m) */
const TRACKS = {
  arena: {
    env: 'stadium', name: 'Ironwood Arena', kind: 'Supercross', blurb: 'Night race under the lights. Tight bowl turns, whoops and a big triple.',
    pts: [[-64, -42, 11], [62, -42, 8], [62, -26, 8], [-38, -26, 8], [-38, -10, 8], [62, -10, 8], [62, 6, 8], [-38, 6, 8], [-38, 22, 8], [62, 22, 9], [62, 40, 9], [-64, 40, 11]],
    size: [190, 140], width: 4.9, startAt: 6, hills: 0, blend: 2.4, ang: 27, seed: 3, night: true, soil: 'clay', laps: 4,
    seq: ['.62 S .6 B6', 'D9 .5 D9 .6 S', 'W11 .12 D8', '.6 T19 .9 S', 'R4 .8 B9', '.6 D10 .6 D10 .7 S', '.12 R3']
  },
  mesa: {
    env: 'desert', name: 'Red Mesa', kind: 'National', blurb: 'Wide, fast desert track. Long straights, huge tabletops and dry blue-groove turns.',
    pts: [[-160, -120, 20], [120, -120, 15], [122, -86, 15], [-16, -80, 13], [-28, -46, 13], [60, -34, 24], [150, -44, 22], [166, 60, 26], [100, 112, 20], [44, 72, 18], [-18, 14, 16], [-92, 2, 16], [-112, 52, 15], [-42, 84, 14], [-52, 122, 15], [-168, 118, 22]],
    size: [400, 310], width: 6.2, startAt: 14, hills: 11, blend: 9, ang: 23, seed: 11, soil: 'desert', laps: 3,
    seq: ['.115 B14 .22 D12', '.30 T20 .12 D10', '.16 B13', '.10 D13', '.12 S .12 S', '.18 U12', '.12 R3', '.16 D13', '.10 D14', '', '.10 S', '.12 D11', '.18 W10 .24 D15 .22 T20']
  },
  timber: {
    env: 'forest', name: 'Timberline', kind: 'National', blurb: 'Deep dark loam in a mountain forest. Big elevation, soft ruts and off-camber turns.',
    pts: [[-122, -142, 20], [60, -142, 17], [88, -104, 16], [18, -86, 14], [30, -48, 14], [140, -62, 20], [152, 32, 22], [74, 8, 14], [50, 50, 14], [132, 94, 17], [92, 144, 20], [-34, 122, 22], [-20, 52, 15], [-62, -22, 14], [-128, 22, 15], [-164, -58, 24]],
    size: [390, 350], width: 5.8, startAt: 14, hills: 19, blend: 9, ang: 23, seed: 27, soil: 'loam', laps: 3,
    seq: ['.100 D12', '', '.20 T18', '.10 S', '', '', '.12 B10', '.10 S', '.14 D12 .14 S', '', '.22 T18', '.12 S', '.10 U12', '.14 W8']
  },
  colossus: {
    env: 'stadium', name: 'Colossus Stadium', kind: 'Supercross', blurb: 'Our biggest stadium. Diagonal lanes, a sweeping centre section and triples you feel in your stomach.',
    pts: [[-98, -72, 13], [98, -72, 13], [98, -20, 11], [8, -46, 11], [-60, -46, 10], [-60, -26, 10], [40, -8, 14], [98, 6, 11], [98, 70, 13], [60, 70, 10], [60, 28, 10], [20, 28, 10], [20, 70, 10], [-30, 70, 10], [-30, 22, 10], [-64, 10, 10], [-64, 70, 10], [-98, 70, 10]],
    size: [262, 206], width: 5.4, startAt: 8, hills: 0, blend: 2.4, ang: 27, seed: 5, night: true, soil: 'clay', laps: 3
  },
  dunes: {
    env: 'coast', name: 'Dune Point', kind: 'National', blurb: 'A beach race by the ocean. Fast sweepers, deep sand and the longest tabletops we could build.',
    pts: [[-190, -130, 30], [60, -140, 26], [110, -95, 24], [190, -112, 28], [196, 22, 34], [112, -18, 24], [60, -62, 22], [-32, -52, 24], [-10, 20, 26], [100, 58, 28], [148, 108, 26], [60, 136, 28], [-40, 90, 26], [-102, 0, 24], [-150, 60, 24], [-122, 136, 24], [-195, 126, 28]],
    size: [470, 370], width: 7.2, startAt: 14, hills: 9, blend: 11, ang: 23, seed: 41, soil: 'sand', laps: 2, big: 1.25
  },
  quarry: {
    env: 'quarry', name: 'Copper Pit', kind: 'National', blurb: 'An old open mine. Long run-ups, monster gaps and step-ups carved between the terraces.',
    pts: [[-170, -150, 24], [122, -150, 20], [166, -92, 22], [40, -92, 16], [40, -56, 16], [166, -40, 22], [166, 62, 22], [82, 42, 17], [60, -10, 17], [-40, -70, 20], [-112, -60, 20], [-60, 22, 20], [30, 90, 20], [150, 118, 18], [122, 160, 18], [-60, 152, 22], [-100, 82, 20], [-170, 102, 24]],
    size: [430, 400], width: 6.8, startAt: 14, hills: 15, blend: 9, ang: 24, seed: 63, soil: 'desert', laps: 2, big: 1.4
  },
  clover: {
    env: 'meadow', name: 'Clover Ridge', kind: 'National', blurb: 'Rolling green farmland with a wide, freshly groomed track. Big natural hills, long tables and room to pass.',
    pts: [[-200, -160, 30], [70, -160, 26], [104, -112, 24], [196, -126, 28], [206, 20, 34], [122, 34, 24], [104, -48, 24], [30, -84, 24], [-24, -30, 26], [44, 36, 26], [100, 96, 24], [190, 84, 26], [186, 164, 28], [20, 156, 28], [-40, 84, 26], [-96, 150, 26], [-206, 140, 30], [-196, 60, 26], [-104, 26, 24], [-120, -62, 26], [-204, -70, 26]],
    size: [490, 400], width: 8, startAt: 16, hills: 17, blend: 13, ang: 23, seed: 88, soil: 'meadow', laps: 2, big: 1.35
  },
  frost: {
    env: 'snow', name: 'Whiteout Pass', kind: 'National', blurb: 'A frozen mountain track in fresh snow. Slippery, bright and quicker than it looks.',
    pts: [[-160, -140, 26], [110, -140, 24], [176, -96, 26], [170, 30, 28], [96, 20, 22], [84, -66, 22], [-20, -84, 24], [-60, -20, 24], [30, 10, 22], [56, 84, 24], [160, 96, 24], [150, 160, 24], [-30, 150, 26], [-70, 70, 24], [-150, 130, 26], [-176, 20, 28], [-124, -40, 24], [-176, -86, 24]],
    size: [430, 390], width: 6.8, startAt: 14, hills: 20, blend: 11, ang: 23, seed: 19, soil: 'snow', laps: 2, big: 1.2
  },
  compound: {
    env: 'meadow', name: 'The Compound', kind: 'Free ride park', open: true, blurb: 'A private ride park with no lap timer pressure. Ride the loop, or cut across the field and send the big ramps.',
    pts: [[-170, -140, 34], [150, -140, 34], [176, -40, 34], [168, 128, 36], [20, 140, 40], [-40, 122, 36], [-172, 132, 36], [-180, 0, 40]],
    size: [430, 350], width: 8, startAt: 16, hills: 7, blend: 13, ang: 24, seed: 52, soil: 'meadow', laps: 3, big: 1.5,
    park: [ // x, z, heading, height, gap or table length, half width, type
      [-90, -70, 0, 3.0, 20, 5, 'B'], [-62, 62, Math.PI, 3.0, 20, 5, 'B'], [-28, -78, 0, 4.4, 27, 5.5, 'D'], [2, 74, Math.PI, 4.4, 27, 5.5, 'D'], [40, -84, 0, 5.8, 36, 6.5, 'D'], [76, 78, Math.PI, 2.2, 13, 5, 'B'], [104, -62, 0, 2.2, 13, 5, 'B'], [-126, 40, Math.PI, 1.7, 9, 4.5, 'D'], [118, 66, Math.PI, 3.6, 22, 5, 'D']
    ]
  }
};
const DS = .25, CELL = .5;
for (const k in TRACKS) TRACKS[k].size = TRACKS[k].size.map(v => Math.ceil(v / 25) * 25); // terrain is built in 25 m tiles, so the map has to be a whole number of them

class Track {
  /* layout: 'std' as designed, 'rev' runs the other way, 'mix' deals new obstacles from the seed */
  constructor(id, layout = 'std', seed = 1) {
    let d = TRACKS[id]; this.id = id; this.layout = layout; if (layout === 'rev' || (layout === 'mix' && seed % 2)) d = Object.assign({}, d, { pts: [d.pts[1], d.pts[0], ...d.pts.slice(2).reverse()], rev: true }); this.def = d; this.path(d);
    this.ground(d); const st = this.findStraights(); const seq = !d.rev && layout === 'std' && d.seq ? d.seq.map(l => l.split(' ').filter(Boolean)) : this.deal(d, st, layout === 'mix' ? seed * 31 + 7 : d.seed * 13 + (d.rev ? 5 : 1));
    for (let k = 0; k < 14; k++) { // every jump must be clearable with the run-up it has: shrink the ones that are not
      this.features(d, seq); this.profile(); let ok = true; for (const j of this.jumps) if (this.V[this.ix(j.lip - .6)] < j.v - .35) { const l = seq[j.si], v = parseFloat(l[j.ti].slice(1)) - 2; l[j.ti] = v < 7 ? 'S' : l[j.ti][0] === 'T' && v < 17 ? 'D' + v : l[j.ti][0] + v; ok = false; } if (ok) break;
    }
    this.seq = seq; this.field(d);
  }
  ground(d) { const N = this.N;
    const nat = (x, z) => d.env === 'coast' ? (Math.sin(x * .022 + fbm(x * .008, z * .008, 41, 3) * 7) * .5 + fbm(x * .012 + 9, z * .012, d.seed, 3) * 1.4 - .7) * d.hills - smooth(120, 215, z) * 15 + (fbm(x * .06, z * .06, 50, 2) - .5) * .7 : d.env === 'quarry' ? (() => { const v = fbm(x * .0075 + 11, z * .0075 + 5, d.seed, 3) * 5.2, f = Math.floor(v), t = v - f; return ((f + smooth(.40, .60, t)) / 5.2 - .5) * d.hills * 2.1 + (fbm(x * .09, z * .09, 3, 2) - .5) * .8; })() : d.hills ? (fbm(x * .0085 + 40, z * .0085 + 40, d.seed, 4) - .5) * d.hills * 2 + (fbm(x * .05, z * .05, d.seed + 9, 3) - .5) * 1.1 : 0; this.nat = nat;
    let B = new Float64Array(N); for (let i = 0; i < N; i++) B[i] = nat(this.X[i], this.Z[i]); this.B = this.blur(B, 26, 3);
  }
  findStraights() { const N = this.N, ds = this.ds, st = []; let i = 0; while (i < N) { if (Math.abs(this.K[i]) < .012) { let j = i; while (j < N && Math.abs(this.K[j]) < .012) j++; if ((j - i) * ds > 12) st.push([i * ds, j * ds]); i = j; } i++; } return this.straights = st; }
  deal(d, st, seed) { // pick obstacles that suit each straight's length and avoid repeating the last one
    const R = rng(seed), sx = d.kind === 'Supercross', b = d.big || 1, ri = (a, c) => Math.round(a + R() * (c - a)); let last = '', whoops = 0;
    return st.map(([a, e], si) => {
      const out = []; let s = si ? ri(sx ? 5 : 8, sx ? 9 : 18) : (sx ? 60 : 84); const L = e - a; if (L < 24) return out; out.push('.' + s);
      for (let k = 0; k < 9; k++) {
        const room = L - s; if (room < 15) break; const run = si ? s : 60, opt = [['S', 11, sx ? 1.1 : .8], ['R' + ri(3, 5), 34, sx ? 1.2 : .5]]; const D = sx ? ri(8, 13) : ri(12, 19 * b); opt.push(['D' + D, 13 + D + 8, 2]); const Bt = sx ? ri(8, 15) : ri(13, 24 * b); opt.push(['B' + Bt, 14 + Bt + 9, 2]); const T = sx ? ri(18, 25) : ri(20, 28 * b); if (run > 14) opt.push(['T' + T, 16 + T + 10, 2.4]); const Up = sx ? ri(8, 11) : ri(12, 18 * b); opt.push(['U' + Up, 14 + Up + 12, 1.4]); if (whoops < (sx ? 2 : 1) && room > 40) opt.push(['W' + ri(8, 12), 42, sx ? 2 : 1]);
        const fit = opt.filter(o => o[1] < room - 4 && o[0][0] !== last); if (!fit.length) break; let w = R() * fit.reduce((q, o) => q + o[2], 0), p = fit[0]; for (const o of fit) { w -= o[2]; if (w <= 0) { p = o; break; } } out.push(p[0]); last = p[0][0]; if (last === 'W') whoops++; const gap = ri(sx ? 5 : 11, sx ? 11 : 20); out.push('.' + gap); s += p[1] + gap;
      } return out;
    });
  }
  /* polyline with filleted corners, resampled by arc length */
  path(d) {
    const P = d.pts, n = P.length, raw = [];
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
      let ux = a[0] - b[0], uz = a[1] - b[1], vx = c[0] - b[0], vz = c[1] - b[1];
      const lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz); ux /= lu; uz /= lu; vx /= lv; vz /= lv;
      const half = Math.acos(clamp(ux * vx + uz * vz, -1, 1)) / 2, t = Math.min(b[2] / Math.tan(half), lu * .5, lv * .5), r = t * Math.tan(half);
      let bx = ux + vx, bz = uz + vz; const bl = Math.hypot(bx, bz), dist = r / Math.sin(half);
      const cx = b[0] + bx / bl * dist, cz = b[1] + bz / bl * dist;
      const a0 = Math.atan2(b[1] + uz * t - cz, b[0] + ux * t - cx), da = wrapPi(Math.atan2(b[1] + vz * t - cz, b[0] + vx * t - cx) - a0), m = Math.max(6, Math.ceil(Math.abs(da) * r / .4));
      for (let k = 0; k <= m; k++) raw.push([cx + Math.cos(a0 + da * k / m) * r, cz + Math.sin(a0 + da * k / m) * r]);
    }
    let L = 0; const acc = [0];
    for (let i = 1; i <= raw.length; i++) { const p = raw[i - 1], q = raw[i % raw.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); acc.push(L); }
    const N = this.N = Math.round(L / DS); this.ds = L / N; this.len = L;
    let X = new Float64Array(N), Z = new Float64Array(N);
    for (let i = 0, j = 0; i < N; i++) { const s = i * this.ds; while (acc[j + 1] < s) j++; const f = (s - acc[j]) / (acc[j + 1] - acc[j] || 1), p = raw[j], q = raw[(j + 1) % raw.length]; X[i] = lerp(p[0], q[0], f); Z[i] = lerp(p[1], q[1], f); }
    // rotate so s=0 is the start/finish line
    const off = Math.round((d.pts[0][2] + d.startAt) / this.ds);
    const X2 = new Float64Array(N), Z2 = new Float64Array(N); for (let i = 0; i < N; i++) { X2[i] = X[(i + off) % N]; Z2[i] = Z[(i + off) % N]; }
    this.X = this.blur(X2, 6, 3); this.Z = this.blur(Z2, 6, 3);
    const yaw = this.yaw = new Float64Array(N), K = new Float64Array(N);
    for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N; yaw[i] = Math.atan2(this.X[b] - this.X[a], this.Z[b] - this.Z[a]); }
    for (let i = 0; i < N; i++) K[i] = wrapPi(yaw[(i + 4) % N] - yaw[(i + N - 4) % N]) / (8 * this.ds);
    this.K = this.blur(K, 8, 2);
    this.W = new Float64Array(N).fill(d.width);
    for (let i = 0; i < N; i++) { const s = i * this.ds, t = s > L / 2 ? s - L : s; this.W[i] = d.width + 4.6 * smooth(-14, -6, t) * (1 - smooth(10, 46, t)); }
    { const wide = d.night ? 1.3 : 2; const a = new Float64Array(N); for (let i = 0; i < N; i++) a[i] = wide * smooth(d.night ? .02 : .010, d.night ? .055 : .030, Math.abs(this.K[i])); const b = this.blur(a, Math.round(4 / this.ds), 2); for (let i = 0; i < N; i++) this.W[i] += b[i]; } // room for two lines in the turns
    this.W = this.blur(this.W, 10, 2);
  }
  blur(A, r, p) { const N = A.length; let a = Float64Array.from(A); for (let k = 0; k < p; k++) { const o = new Float64Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let j = -r; j <= r; j++) s += a[(i + j + N) % N]; o[i] = s / (2 * r + 1); } a = o; } return a; }
  features(d, seq) {
    const N = this.N, ds = this.ds, f = this.F = new Float64Array(N); this.jumps = []; this.whoops = [];
    const st = this.straights; let si = 0, ti = 0;
    const put = (s, fn, len) => { for (let k = Math.ceil(s / ds); k * ds < s + len; k++) f[(k + N) % N] = Math.max(f[(k + N) % N], fn(k * ds - s)); };
    const tan = Math.tan(d.ang * Math.PI / 180), P = 1.7, face = h => P * h / tan;
    const jump = (s, h, gap, hl, type, base) => {
      const up = face(h), ang = d.ang * Math.PI / 180, lip = s + up, D = gap * 1.05 + 2.4, dh = hl - h, dn = hl * 2.9 + 1.5;
      put(s, x => h * Math.pow(x / up, P), up);
      if (type === 'B') { put(lip, x => lerp(h, hl, x / gap), gap); }
      else { const back = Math.min(3, gap * .3); put(lip, x => h * Math.pow(1 - x / 2.2, 2) * (x < 2.2), 2.2); put(lip + gap - back, x => hl * Math.pow(x / back, 1.4), back); if (type === 'T') { const n = gap > 27 ? 2 : 1; for (let q = 1; q <= n; q++) put(lip + gap * q / (n + 1) - 3, x => h * .58 * Math.pow(Math.sin(Math.PI * x / 6), 2), 6); } }
      put(lip + gap, x => hl * Math.pow(1 - x / dn, 1.35), dn);
      const B = this.B, bl = B[this.ix(lip)], sl = (bl - B[this.ix(lip - 4)]) / 4, a2 = Math.atan((Math.tan(ang) + sl) * .87), dh2 = dh + B[this.ix(lip + gap + 1)] - bl, v = Math.sqrt(G * D * D / (2 * Math.cos(a2) ** 2 * Math.max(.6, D * Math.tan(a2) * .96 - dh2)));
      this.jumps.push({ si, ti, s, lip, land: lip + gap, end: lip + gap + dn, h, gap, v, type }); return lip + gap + dn;
    };
    seq.forEach((line, q) => {
      si = q; if (!st[si]) return; let [s, e] = st[si]; if (si === 0) s = 0; s += 3;
      for (ti = 0; ti < line.length; ti++) {
        const tok = line[ti]; const c = tok[0], v = parseFloat(tok.slice(1)); let est;
        if (c === '.') { s += +tok.slice(1) ; continue; }
        const at = s;
        if (c === 'D') { est = face(1.9) + v + 7; if (at + est > e + 3) continue; s = jump(at, 1.2 + v * .06, v, 1.15 + v * .06, 'D'); }
        if (c === 'T') { est = face(2.7) + v + 9; if (at + est > e + 3) continue; s = jump(at, 1.75 + v * .043, v, 1.65 + v * .043, 'T'); }
        if (c === 'B') { est = face(2.3) + v + 8; if (at + est > e + 3) continue; s = jump(at, 1.35 + v * .062, v, 1.35 + v * .062, 'B'); }
        if (c === 'U') { est = face(2) + v + 12; if (at + est > e + 3) continue; s = jump(at, 1.7 + v * .02, v, 2.5 + v * .045, 'U'); }
        if (c === 'S') { if (at + 12 > e + 3) continue; const h = 1.05; put(at, x => h * Math.sin(Math.PI * clamp(x / 9, 0, 1)) ** 1.5, 9); s = at + 9; }
        if (c === 'R') { for (let k = 0; k < v && s + 7 < e + 3; k++) { put(s, x => .75 * Math.sin(Math.PI * x / 7) ** 2, 7); s += 7; } }
        if (c === 'W') { const s0 = s; for (let k = 0; k < v && s + 3.6 < e + 3; k++) { put(s, x => .52 * Math.sin(Math.PI * x / 3.6) ** 2, 3.6); s += 3.6; } this.whoops.push([s0, s]); }
      }
    });
    this.F = this.blur(f, 1, 2);
  }
  field(d) {
    const nx = this.nx = Math.round(d.size[0] / CELL) + 1, nz = this.nz = Math.round(d.size[1] / CELL) + 1; this.x0 = -d.size[0] / 2; this.z0 = -d.size[1] / 2;
    const H = this.H = new Float32Array(nx * nz), S = this.S = new Float32Array(nx * nz).fill(-1), U = this.U = new Float32Array(nx * nz).fill(99), N = this.N, ds = this.ds;
    const nat = this.nat;
    { const a = new Float64Array(N); for (let i = 0; i < N; i++) a[i] = Math.sign(this.K[i]) * smooth(d.night ? .02 : .010, d.night ? .055 : .030, Math.abs(this.K[i])); this.bank = this.blur(a, Math.round((d.hills ? 5 : 3) / ds), 2); }
    const best = new Float32Array(nx * nz).fill(1e9), R = d.width + 16;
    for (let i = 0; i < N; i += 2) {
      const cx = this.X[i], cz = this.Z[i], a0 = Math.max(0, Math.floor((cx - R - this.x0) / CELL)), a1 = Math.min(nx - 1, Math.ceil((cx + R - this.x0) / CELL)), b0 = Math.max(0, Math.floor((cz - R - this.z0) / CELL)), b1 = Math.min(nz - 1, Math.ceil((cz + R - this.z0) / CELL));
      for (let b = b0; b <= b1; b++) { const dz = b * CELL + this.z0 - cz; for (let a = a0; a <= a1; a++) { const dx = a * CELL + this.x0 - cx, q = dx * dx + dz * dz, k = b * nx + a; if (q < best[k]) { best[k] = q; S[k] = i; } } }
    }
    for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) {
      const k = b * nx + a, x = a * CELL + this.x0, z = b * CELL + this.z0, n0 = nat(x, z); let i = S[k];
      if (i < 0) { H[k] = n0; continue; }
      const ty = this.yaw[i], tx = Math.sin(ty), tz = Math.cos(ty), dx = x - this.X[i], dz = z - this.Z[i];
      let sf = i + (dx * tx + dz * tz) / ds, u = -tz * dx + tx * dz; if (sf < 0) sf += N; const i0 = Math.floor(sf) % N, i1 = (i0 + 1) % N, fr = sf - Math.floor(sf);
      const w = this.W[i0], au = Math.abs(u), kk = this.K[i0], ak = Math.abs(kk), out = u * Math.sign(kk); S[k] = (i0 + fr) * ds; U[k] = u;
      const taper = 1 - smooth(w, w + 2.6, au), bk = this.bank[i0], bo = u * Math.sign(bk), berm = Math.abs(bk) * this.lines(bo / w, bo - w); // two berms per turn
      const on = lerp(this.B[i0], this.B[i1], fr) + lerp(this.F[i0], this.F[i1], fr) * taper + berm + (au < w ? (vnoise(x * .9, z * .9, 5) - .5) * .05 : 0);
      H[k] = lerp(on, n0, smooth(w + (d.hills ? 1.5 : .2), w + d.blend + 1.5, au));
    }
    if (d.park) this.stamp(d);
    this.H0 = Float32Array.from(H); this.wear = new Float32Array(nx * nz); this.dirty = null;
  }
  /* free-ride ramps standing in the open field, each with a groomed run-in and run-out */
  stamp(d) {
    const D = this.D = new Float32Array(this.nx * this.nz), run = 34; this.ramps = [];
    for (const [px, pz, yaw, h, gap, w, type] of d.park) {
      const F = h * 3.1, dn = h * 3.4 + 2, L = F + gap + dn, sy = Math.sin(yaw), cy = Math.cos(yaw), R = (L + run * 2) / 2 + w + 6, mx = px + sy * L / 2, mz = pz + cy * L / 2, base = this.nat(px, pz), end = this.nat(px + sy * L, pz + cy * L); this.ramps.push({ x: px, z: pz, yaw, F, w, h, gap });
      for (let b = Math.max(0, Math.floor((mz - R - this.z0) / CELL)); b <= Math.min(this.nz - 1, (mz + R - this.z0) / CELL); b++) for (let a = Math.max(0, Math.floor((mx - R - this.x0) / CELL)); a <= Math.min(this.nx - 1, (mx + R - this.x0) / CELL); a++) {
        const dx = a * CELL + this.x0 - px, dz = b * CELL + this.z0 - pz, l = dx * sy + dz * cy, u = Math.abs(dx * cy - dz * sy); if (l < -run - 6 || l > L + run + 6 || u > w + 8) continue; const k = b * this.nx + a; if (Math.abs(this.U[k]) < d.width + 3) continue;
        let f = 0; if (l > 0 && l <= F) f = h * Math.pow(l / F, 1.65); else if (l > F && l < F + gap) f = type === 'B' ? h : l < F + 3 ? h * Math.pow(1 - (l - F) / 3, 2) : l > F + gap - 4 ? h * .96 * Math.pow((l - F - gap + 4) / 4, 1.4) : .15; else if (l >= F + gap && l < L) f = h * .96 * Math.pow(1 - (l - F - gap) / dn, 1.35);
        const flat = lerp(base, end, clamp(l / L, 0, 1)), edge = 1 - smooth(w + 1, w + 7, u), ends = smooth(-run - 5, -run * .3, l) * (1 - smooth(L + run * .3, L + run + 5, l)); this.H[k] = lerp(this.H[k], flat, edge * ends) + f * (1 - smooth(w, w + 3.2, u));
        const m = (1 - smooth(w - .5, w + 4, u)) * smooth(-run - 5, -run + 6, l) * (1 - smooth(L + run - 6, L + run + 5, l)); if (m > D[k]) D[k] = m;
      }
    }
  }
  /* cross-section of a turn, x = -1 at the inside edge, +1 at the outside: a small tight berm to square off against, a dip, then the big sweeping one behind it */
  lines(x, past) { const h = this.def.hills; return (h ? .90 : .78) * smooth(-.50, -.06, x) * (1 - smooth(-.01, .36, x)) + (h ? 1.45 : 1.25) * smooth(.26, 1, x) * (1 - smooth(h ? 2 : 2.8, h ? 13 : 7.5, past)); }
  /* dirt colour across a turn: packed and dark where bikes run, loose and pale on the crests */
  tint(x) { const g = (a, b) => Math.exp(-(((x - a) / b) ** 2)); return 1.0 * g(-.03, .085) + .75 * g(.97, .10) - .95 * g(-.36, .15) - .95 * g(.60, .17); }
  /* centre of each racing line through a turn (as a share of the half width) and how its speed compares with the middle of the track */
  line(k, w, inner) { const x = inner ? -.30 : .68, r = 1 / Math.max(.02, Math.abs(k)); return { u: Math.sign(k) * w * x, v: Math.sqrt(clamp((r + w * x) / r, .5, 1.8)) * (inner ? 1.1 : 1.06) }; }
  resetWear() { this.H.set(this.H0); this.wear.fill(0); }
  /* bilinear ground height */
  h(x, z) {
    let a = (x - this.x0) / CELL, b = (z - this.z0) / CELL; a = clamp(a, 0, this.nx - 1.001); b = clamp(b, 0, this.nz - 1.001);
    const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * this.nx + i, H = this.H, n = this.nx;
    return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + n] * (1 - u) + H[k + n + 1] * u) * v;
  }
  normal(x, z, o, e = .35) { const dx = (this.h(x + e, z) - this.h(x - e, z)) / (2 * e), dz = (this.h(x, z + e) - this.h(x, z - e)) / (2 * e), l = 1 / Math.sqrt(1 + dx * dx + dz * dz); o.x = -dx * l; o.y = l; o.z = -dz * l; return o; }
  cell(x, z) { const a = clamp(Math.round((x - this.x0) / CELL), 0, this.nx - 1), b = clamp(Math.round((z - this.z0) / CELL), 0, this.nz - 1); return b * this.nx + a; }
  /* where on the lap is this point (uses the baked map, so it is instant) */
  locate(x, z, o) { const k = this.cell(x, z); o.s = this.S[k]; o.u = this.U[k]; o.w = o.s < 0 ? 0 : this.W[this.ix(o.s)]; return o; }
  ix(s) { const i = Math.floor(s / this.ds) % this.N; return i < 0 ? i + this.N : i; }
  at(s, u, o) { const i = this.ix(s), y = this.yaw[i]; o.x = this.X[i] - Math.cos(y) * u; o.z = this.Z[i] + Math.sin(y) * u; o.yaw = y; o.y = this.h(o.x, o.z); return o; }
  /* wheels cut ruts and push dirt aside; everyone rides the changed ground */
  dig(x, z, yaw, amt) {
    const lim = this.def.soil === 'loam' || this.def.soil === 'sand' ? .17 : this.def.soil === 'clay' ? .1 : .12, rx = -Math.cos(yaw) * .75, rz = Math.sin(yaw) * .75;
    let k = this.cell(x, z); if (Math.abs(this.U[k]) > 12 && !(this.D?.[k] > .4)) return; const room = this.H[k] - this.H0[k] + lim; if (room > 0) this.H[k] -= amt * room / lim; this.wear[k] = Math.min(1, this.wear[k] + amt * 9); this.mark(k);
    for (const q of [1, -1]) { k = this.cell(x + rx * q, z + rz * q); const up = this.H0[k] + .07 - this.H[k]; if (up > 0) this.H[k] += amt * .3 * Math.min(1, up / .07); }
  }
  mark(k) { if (this.dirty) { const a = k % this.nx, b = (k / this.nx) | 0; this.dirty.add((b / CH | 0) * 1000 + (a / CH | 0)); } }
  /* reference speed for every metre: corner limits + jump take-off speeds, then feasible braking/driving */
  profile() {
    const N = this.N, ds = this.ds, v = this.V = new Float64Array(N);
    for (let i = 0; i < N; i++) v[i] = Math.min(31, Math.sqrt(7.5 / Math.max(.004, Math.abs(this.K[i]))));
    for (const [a, b] of this.whoops) for (let s = a - 3; s < b; s += ds) v[this.ix(s)] = Math.min(v[this.ix(s)], 14.5);
    for (const j of this.jumps) for (let s = j.s - 2; s < j.lip; s += ds) { const i = this.ix(s); const up = this.F[this.ix(j.lip - .3)] + this.B[this.ix(j.lip)] - this.F[i] - this.B[i]; v[i] = Math.min(v[i], Math.sqrt(Math.max(9, j.v * j.v + 2 * G * up * .9))); } // carry enough to climb the face
    for (let i = 0; i < N; i++) if (this.F[i] > .3) { let j = false; for (const q of this.jumps) if (i * ds > q.s - 2 && i * ds < q.end) j = true; if (!j) v[i] = Math.min(v[i], 15.5); }
    const fly = new Uint8Array(N); for (const j of this.jumps) for (let s = j.lip; s < j.land + 2; s += ds) fly[this.ix(s)] = 1; // no brakes in the air
    for (let p = 0; p < 2; p++) for (let i = N - 1; i >= 0; i--) { const nx = v[(i + 1) % N]; v[i] = Math.min(v[i], Math.sqrt(nx * nx + 2 * (fly[i] ? 0 : 5.2) * ds)); }
    for (let p = 0; p < 2; p++) for (let i = 0; i < N; i++) { const pv = v[(i + N - 1) % N]; const c = Math.min(1, pv * pv * Math.abs(this.K[i]) / 9.6); v[i] = Math.min(v[i], Math.sqrt(pv * pv + 2 * (.6 + 5.4 * Math.sqrt(1 - c * c)) * ds)); }
  }
}
const CH = 50; // cells per terrain chunk
