/* ───────────────────────── MOTORCYCLE PHYSICS ─────────────────────────
   One body with two sprung wheels. Every force comes from a tyre contact patch: springs push along the
   ground normal, tyres share grip between driving and cornering, the engine reaches the rear wheel through
   a slipping clutch and gearbox, and wheel spin reacts on the chassis (so throttle and rear brake pitch the
   bike in the air). The rider is an active weight: leaning, crouching, balancing. */
const BIKES = {
  '450': { id: '450', code: '450F', cls: '450 four-stroke', cat: 'mx', mass: 109, hp: 61, tq: 50, peak: .62, width: .46, red: 11400, idle: 1800, ratios: [25, 20, 16.4, 13.7, 11.5], Je: .0068, note: 'Brutal torque from anywhere. Will loop out if you are greedy with the throttle.' },
  '250': { id: '250', code: '250F', cls: '250 four-stroke', cat: 'mx', mass: 104, hp: 46, tq: 29.5, peak: .72, width: .34, red: 13800, idle: 2000, ratios: [30.5, 24.2, 19.8, 16.6, 14], Je: .0046, note: 'The balanced one. Revs hard, forgives mistakes, corners clean.' },
  '500t': { id: '500t', code: '500T', cls: '500 two-stroke', cat: '2t', mass: 106, hp: 68, tq: 62, peak: .66, width: .34, red: 8600, idle: 1500, ratios: [19, 15.2, 12.4, 10.3, 8.7], Je: .0082, twoStroke: true, makes: ['rk', 'vantor', 'kestrel'], note: 'The widow maker. Nothing, then everything. Not a beginner bike.' },
  '300t': { id: '300t', code: '300T', cls: '300 two-stroke', cat: '2t', mass: 101, hp: 56, tq: 46, peak: .7, width: .36, red: 9800, idle: 1500, ratios: [22, 17.5, 14.3, 12, 10.2], Je: .0056, twoStroke: true, makes: ['kestrel', 'borealis', 'tsuro'], note: 'Huge grunt and a light front end. Made to wheelie.' },
  '250t': { id: '250t', code: '250T', cls: '250 two-stroke', cat: '2t', mass: 98, hp: 50, tq: 39, peak: .78, width: .24, red: 10200, idle: 1700, ratios: [23, 18.2, 14.9, 12.5, 10.7], Je: .0048, twoStroke: true, note: 'Snappy and loud. Hits hard when it comes on the pipe.' },
  '125': { id: '125', code: '125T', cls: '125 two-stroke', cat: '2t', mass: 88, hp: 39, tq: 27, peak: .86, width: .16, red: 12400, idle: 1900, ratios: [27.5, 21.8, 17.8, 15, 12.8], Je: .0036, twoStroke: true, note: 'Light and flickable. All the power lives at the top, so keep it screaming.' },
  e: { id: 'e', code: 'E', cls: 'Electric', cat: 'e', mass: 116, hp: 64, tq: 58, peak: 0, width: 1, red: 14600, idle: 600, ratios: [16.8], Je: .0050, drive: 'e', makes: ['volta', 'borealis', 'kestrel'], note: 'No gears, no clutch and instant torque. You hear the chain and the dirt.' },
  sm: { id: 'sm', code: '450 SM', cls: 'Supermoto', cat: 'sm', mass: 112, hp: 61, tq: 50, peak: .62, width: .46, red: 11400, idle: 1800, ratios: [23.5, 18.8, 15.4, 12.9, 10.8], Je: .0068, sm: true, mu: .93, roll: .8, makes: ['rk', 'tsuro', 'vantor', 'kestrel'], note: 'Street tyres, 17-inch wheels and a giant front brake. Slides everywhere on dirt.' },
  r250: { id: 'r250', code: '250 Classic', cls: 'Classic 250', cat: 'r', mass: 101, hp: 47, tq: 37, peak: .8, width: .2, red: 9400, idle: 1700, ratios: [22, 17.4, 14.2, 11.9, 10.2], Je: .0050, twoStroke: true, style: 'R', makes: ['rk', 'vantor', 'tsuro', 'solara'], note: 'Straight out of the nineties. Peaky engine, tall seat, no excuses.' },
  r125: { id: 'r125', code: '125 Classic', cls: 'Classic 125', cat: 'r', mass: 90, hp: 36, tq: 25, peak: .88, width: .14, red: 11800, idle: 1900, ratios: [27, 21.3, 17.4, 14.6, 12.5], Je: .0037, twoStroke: true, style: 'R', makes: ['rk', 'vantor', 'solara'], note: 'The bike everyone learned on. Flat out or nothing.' }
};
const CATS = { mx: 'Motocross', '2t': 'Two-stroke', e: 'Electric', sm: 'Supermoto', r: 'Classic' };
const makesOf = b => BIKES[b].makes || ['rk', 'vantor', 'tsuro', 'kestrel', 'solara', 'borealis'];
/* Invented manufacturers. Each has its own bodywork, exhaust and character on track. */
const MAKES = {
  rk: { name: 'RK', style: 'A', muf: 'mS', c: ['#d7182a', '#ffffff', '#16161a'], frame: '#b9bdc2', pw: 1, dm: 0, turn: 1, susp: 0, note: 'The all-rounder. Balanced power and predictable handling.' },
  vantor: { name: 'VANTOR', style: 'B', muf: 'mS', c: ['#58c322', '#101213', '#ffffff'], frame: '#1f2226', pw: 1.06, dm: 3, turn: .97, susp: .5, note: 'The horsepower bike. Rips down straights, needs muscle in turns.' },
  tsuro: { name: 'TSURO', style: 'C', muf: 'mT', c: ['#1747d1', '#ffffff', '#0c1430'], frame: '#c4c8cd', pw: .98, dm: -1, turn: 1.05, susp: 0, note: 'The corner carver. Twin pipes, planted front end, sticks to a rut.' },
  kestrel: { name: 'KESTREL', style: 'D', muf: 'mS', c: ['#f0641a', '#14203a', '#ffffff'], frame: '#1c1e22', pw: 1.03, dm: -3, turn: 1, susp: 1, note: 'European race bike. Light, stiff and quick to change direction.' },
  solara: { name: 'SOLARA', style: 'B', muf: 'mT', c: ['#f7cf00', '#1b1b1f', '#ffffff'], frame: '#a8adb3', pw: 1.01, dm: 1, turn: 1.02, susp: -1, note: 'Plush and forgiving. Soaks up big landings and rough ground.' },
  borealis: { name: 'BOREALIS', style: 'D', muf: 'mT', c: ['#f2f4f6', '#1aa6b8', '#12181f'], frame: '#8f979f', pw: 1.04, dm: 1, turn: 1.01, susp: .5, note: 'The boutique factory build. A bit of everything, and it looks it.' },
  volta: { name: 'VOLTA', style: 'D', muf: 'mS', c: ['#17191c', '#c6f000', '#ffffff'], frame: '#3a3e44', pw: 1.05, dm: 0, turn: 1, susp: 0, note: 'Electric only. Quiet, brutal and quick out of every turn.' }
};
const specOf = L => { const b = BIKES[L.bike], m = MAKES[L.make] || MAKES.rk; return Object.assign({}, b, { name: `${m.name} ${b.code}`, mass: b.mass + m.dm, tq: b.tq * m.pw, hp: Math.round(b.hp * m.pw), turn: m.turn, ks: m.susp }); };
const SOILS = { clay: { mu: 1.02, drag: .022, dust: .5 }, desert: { mu: .94, drag: .025, dust: 1 }, loam: { mu: 1.06, drag: .036, dust: .3 }, sand: { mu: .97, drag: .046, dust: .7 }, meadow: { mu: 1.05, drag: .027, dust: .45 }, snow: { mu: .985, drag: .032, dust: .8 } };
const TYRES = { soft: { name: 'Soft terrain', dry: .97, wet: 1.0 }, mid: { name: 'Intermediate', dry: 1.0, wet: .9 }, hard: { name: 'Hard pack', dry: 1.03, wet: .8 } };
/* what the garage lets you adjust: [key, name, min, max, step, stock, unit, hint] */
const TUNE = {
  tyres: ['Tyres and brakes', [['pf', 'Front tyre pressure', 65, 105, 2.5, 85, 'kPa'], ['pr', 'Rear tyre pressure', 65, 105, 2.5, 85, 'kPa'], ['brk', 'Front brake power', 12, 20, 1, 16, 'mm piston']], 'Low pressure grips harder and rolls slower. High pressure is quicker on hard ground.'],
  front: ['Front suspension', [['fs', 'Spring rate', 4, 6.2, .1, 5, 'N/mm'], ['fp', 'Spring preload', 0, 15, 1, 6, 'mm'], ['fc', 'Compression', 0, 24, 1, 12, 'clicks'], ['fr', 'Rebound', 0, 24, 1, 12, 'clicks']], 'Stiffer springs and more compression stop the fork bottoming on big landings. Softer settings hold the ground in chop.'],
  rear: ['Rear suspension', [['rs', 'Spring rate', 34, 56, 1, 44, 'N/mm'], ['rp', 'Spring preload', 0, 15, 1, 6, 'mm'], ['rc', 'Compression', 0, 24, 1, 12, 'clicks'], ['rr', 'Rebound', 0, 24, 1, 12, 'clicks']], 'Too little rebound and the rear kicks off jump faces. Too much and it packs down in whoops.'],
  gearing: ['Gearing', [['sf', 'Front sprocket', 11, 16, 1, 13, 'teeth'], ['sr', 'Rear sprocket', 42, 56, 1, 48, 'teeth']], 'A smaller front or bigger rear sprocket pulls harder. The other way round gives more top speed.'],
  geometry: ['Geometry', [['fh', 'Fork height', 0, 12, 1, 5, 'mm'], ['ax', 'Rear axle position', -15, 15, 1, 0, 'mm']], 'Raise the forks or pull the axle forward to turn quicker. Go the other way for stability at speed.'],
  engine: ['Engine', [], 'Soft is easy to ride in the wet. Aggressive snaps to full power.']
};
const MAPS = { soft: 'Soft', std: 'Standard', hard: 'Aggressive' }, STOCK = { tyre: 'mid', map: 'std' }; for (const k in TUNE) for (const q of TUNE[k][1]) STOCK[q[0]] = q[5];
const HB = .98, RW = .34, XF = .72, XR = -.74, TRAVEL = .30;
const ENV = [[-.26, .219], [-.13, .3142], [0, .34], [.13, .3142], [.26, .219]];
const newInput = () => ({ thr: 0, fb: 0, rb: 0, clutch: 0, steer: 0, bx: 0, by: 0, pre: false, up: false, down: false });

class Sim {
  constructor(track, spec, setup = {}, assist = 2, rain = false) {
    this.t = track; this.spec = spec; this.assist = assist; this.auto = true;
    const S = this.set = Object.assign({}, STOCK, setup); this.rain = rain;
    const so = SOILS[track.def.soil], ty = TYRES[this.set.tyre] || TYRES.mid;
    this.mu = so.mu * (rain ? .8 * ty.wet : ty.dry) * (spec.mu || 1) * [1, 1.1, 1.2][assist]; this.drag = so.drag * (rain ? 1.5 : 1) * (spec.roll || 1);
    this.m = spec.mass + 82; const base = 8600 * (1 + (spec.ks || 0) * .12) * this.m / 188, dp = v => 860 * (1 + (v - 12) * .035);
    this.gr = spec.ratios.map(r => r * (S.sr / S.sf) / (48 / 13)); const pa = ((S.pf + S.pr) / 2 - 85) / 20; this.mu *= 1 - pa * .035; this.drag *= 1 - pa * .16; this.turn = (spec.turn || 1) * (1 + (S.fh - 5) * .007 - S.ax * .003) * (1 - (S.pf - S.pr) * .001); this.yd = clamp((S.ax - (S.fh - 5)) * .03, -.5, .7); this.bk = S.brk / 16; this.tq = spec.tq;
    this.p = { x: 0, y: 0, z: 0 }; this.v = { x: 0, y: 0, z: 0 }; this.w = [this.wheel(XF), this.wheel(XR)]; Object.assign(this.w[0], { kS: base * S.fs / 5, dC: dp(S.fc), dR: dp(S.fr), pl: (S.fp - 6) * .0022 }); Object.assign(this.w[1], { kS: base * S.rs / 44, dC: dp(S.rc), dR: dp(S.rr), pl: (S.rp - 6) * .0022 }); this.n = { x: 0, y: 1, z: 0 }; this.loc = { s: 0, u: 0, w: 0 };
    this.ev = []; this.place(0, 0);
  }
  wheel(x) { return { x, c: 0, N: 0, om: 0, spin: 0, slip: 0, side: 0, on: false, cx: 0, cy: 0, cz: 0, n: { x: 0, y: 1, z: 0 }, dug: 0 }; }
  place(s, u, spd = 0) { this.placeAt(this.t.at(s, u, {}), spd); }
  placeAt(o, spd = 0) {
    Object.assign(this.p, { x: o.x, y: o.y + HB - .09, z: o.z }); this.yaw = o.yaw;
    const a = this.t.h(o.x + Math.sin(o.yaw) * .7, o.z + Math.cos(o.yaw) * .7), b = this.t.h(o.x - Math.sin(o.yaw) * .7, o.z - Math.cos(o.yaw) * .7);
    this.pitch = Math.atan((a - b) / 1.4); this.p.y = (a + b) / 2 + HB - .09; this.roll = 0; this.q = 0; this.r = 0; this.pr = 0; this.wy = 0;
    this.v.x = Math.sin(o.yaw) * spd; this.v.z = Math.cos(o.yaw) * spd; this.v.y = Math.tan(this.pitch) * spd;
    for (const w of this.w) { w.om = spd / RW; w.c = .09; } this.gear = spd > 9 ? Math.min(1, this.gr.length - 1) : 0; this.setup = 0; this.we = this.spec.idle * .1047; this.cut = 0; this.sh = 0; this.air = 0; this.airT = 0; this.landT = 0; this.crouch = 0; this.ext = 0; this.extK = 0; this.lean = 0; this.leanY = 0; this.steerV = 0; this.delta = 0; this.fall = 0; this.crashed = false; this.tl = 9; this.pl = 0; this.pt = 0; this.maxW = 0; this.rmax = 1; this.scr = 0; this.off = 0; this.style = 0; this.takeS = 0; this.hit = 0;
    this.grounded = true; this.load = 0; this.wh = 0; this.pT = this.pitch; this.slide = 0; this.rel = 0;
  }
  get speed() { return Math.hypot(this.v.x, this.v.y, this.v.z); }
  get rpm() { return this.we / .10472; }
  torque(rpm) { const s = this.spec, x = rpm / s.red; if (s.drive === 'e') return x > 1.01 ? 0 : s.tq * Math.min(1, .44 / Math.max(x, .01)); const d = (x - s.peak) / s.width; if (x > 1.01) return 0; const b = Math.exp(-d * d * (d < 0 ? .5 : 1.6)); return s.tq * (s.twoStroke ? .28 + .72 * b : .42 + .58 * b) * smooth(.02, .12, x); }
  crash(why, sev = 1) { if (this.crashed) return; this.crashed = true; this.ev.push({ t: 'crash', why, sev }); }
  predict() { // ballistic look-ahead: when and on what slope do we land
    const { p, v, t } = this; const vh = Math.hypot(v.x, v.z); let k = 0; const hh = HB - .15;
    for (k = .04; k < 3.4; k += .04) { const x = p.x + v.x * k, z = p.z + v.z * k, y = p.y + v.y * k - .5 * G * k * k - hh; if (y < t.h(x, z)) break; }
    this.tl = k; if (vh < 1) { this.pl = 0; return; }
    const x = p.x + v.x * k, z = p.z + v.z * k, dx = v.x / vh, dz = v.z / vh; this.pl = Math.atan((t.h(x + dx * .9, z + dz * .9) - t.h(x - dx * .9, z - dz * .9)) / 1.8);
  }
  step(dt, I) {
    if (this.crashed) return; const { p, v, t, spec: sp, m } = this, A = this.assist;
    // rider inputs move at human speed
    const ks = 1 - Math.exp(-dt * 13), kb = 1 - Math.exp(-dt * 10); this.steerV += (I.steer - this.steerV) * ks; this.lean += (I.bx - this.lean) * kb; this.leanY += (I.by - this.leanY) * kb;
    const st = this.steerV, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), sp1 = Math.sin(this.pitch), cp = Math.cos(this.pitch);
    const Fx = sy * cp, Fy = sp1, Fz = cy * cp, Ux = -sy * sp1, Uy = cp, Uz = -cy * sp1, Rx = -cy, Rz = sy;
    const wasG = this.grounded; let ax = 0, ay = -G * m, az = 0, tp = 0, tyaw = 0, Nt = 0, latF = 0;
    const [wf, wr] = this.w; t.locate(p.x, p.z, this.loc); const offT = !t.def.open && (this.loc.s < 0 || Math.abs(this.loc.u) > this.loc.w + 1.4);
    const bk = this.loc.s >= 0 ? t.bank[t.ix(this.loc.s)] : 0, crest = Math.abs(bk) > .1 ? Math.abs(bk) * t.tint(this.loc.u * Math.sign(bk) / this.loc.w) : 0; // packed grooves grip, loose crests do not
    const mu = this.mu * (offT ? .72 : 1) * (1 - (crest > 0 ? .2 : .04) * crest), sp2 = Math.hypot(v.x, v.z);
    let vnMax = 0;
    // suspension: wheel circle against the ground
    for (const w of this.w) {
      const hx = p.x + Fx * w.x - Ux * (HB - RW), hy = p.y + Fy * w.x - Uy * (HB - RW), hz = p.z + Fz * w.x - Uz * (HB - RW); let best = -9, bd = 0;
      for (const [dx, h] of ENV) { const c = t.h(hx + sy * dx, hz + cy * dx) + h - hy; if (c > best) { best = c; bd = dx; } }
      w.cx = hx + sy * bd; w.cz = hz + cy * bd; w.on = best > 0; w.pc = w.c;
      if (!w.on) { w.c = Math.max(0, w.c - dt * 3); w.N = 0; continue; }
      t.normal(w.cx, w.cz, w.n); const n = w.n; w.c = best * n.y; w.cy = hy + best - RW;
      const rx = w.cx - p.x, ry = w.cy - p.y, rz = w.cz - p.z, fw = rx * sy + rz * cy;
      const ox = v.x + (this.q * -Fx) * 0 + this.r * rz, oz = v.z - this.r * rx, oy = v.y + this.q * fw, vr = -this.q * ry; // point velocity
      w.vx = ox + sy * vr; w.vz = oz + cy * vr; w.vy = oy; const vn = -(w.vx * n.x + w.vy * n.y + w.vz * n.z); if (vn > vnMax) vnMax = vn;
      let N = w.kS * (w.c * (1 + w.c * 1.3) + w.pl * smooth(0, .03, w.c)) + (vn > 0 ? w.dC * (vn < 1.6 ? vn : 1.6 + (vn - 1.6) * .75) : w.dR * vn * 1.35);
      if (w.c > TRAVEL) { N += 62000 * (w.c - TRAVEL) + (vn > 0 ? 2200 * vn : 0); if (w.c > TRAVEL + .06) this.bottom = Math.max(this.bottom || 0, vn); }
      w.N = clamp(N, 0, 21000); Nt += w.N;
    }
    this.grounded = wf.on || wr.on; const sn = w => Math.atan2(-(w.n.x * sy + w.n.z * cy), w.n.y), slopeG = wf.on && wr.on ? Math.atan2(wf.cy - wr.cy, 1.46) : wr.on ? sn(wr) : wf.on ? sn(wf) : this.grounded ? 0 : 0, rel = this.pitch - slopeG; this.rel = rel;
    const jf = this.loc.s >= 0 && Math.abs(this.loc.u) < this.loc.w + 2 ? t.F[t.ix(this.loc.s + 1)] > t.F[t.ix(this.loc.s - 1)] + .25 : t.D ? t.D[t.cell(p.x, p.z)] > .5 : false, onFace = jf ? smooth(.16, .36, slopeG) * smooth(6, 11, sp2) : 0, sg = st * (1 - .6 * onFace); // on a jump face the bars set up the whip instead of changing your line
    // engine, clutch, gearbox
    let thr = clamp(I.thr, 0, 1), fbk = clamp(I.fb, 0, 1), rbk = clamp(I.rb, 0, 1); if (this.cut > 0) { this.cut -= dt; thr *= .15; }
    const turnIn = Math.abs(sg) * smooth(2, 5, sp2) * (1 - onFace); // rider slides forward to load the front wheel in a turn
    if (A && turnIn > .25 && !wf.on && wr.on) thr *= lerp(1, [1, .75, .62][A], turnIn);
    const wl = [.18, .18, .09][A]; if (A && wr.on && !wf.on && rel > wl) thr *= clamp(1 - (rel - wl) * (A === 2 ? 2.4 : 2) - Math.max(0, this.q) * .4, .05, 1);
    if (A && !wr.on && wf.on) fbk *= clamp(1 + rel * 3 + this.q * .3, .1, 1);
    if (A === 2 && wr.on && wr.slip > .3) thr *= clamp(1.25 - wr.slip * .7, .45, 1);
    this.sh -= dt; const gN = this.gr, rpmW = wr.om * gN[this.gear] / .10472;
    if (this.auto) {
      if (this.sh < 0 && this.gear < gN.length - 1 && rpmW > sp.red * .93 && wr.on && wr.slip < .55) this.shift(1);
      else if (this.sh < 0 && this.gear > 0 && rpmW * gN[this.gear - 1] / gN[this.gear] < sp.red * (.62 + .2 * thr)) this.shift(-1);
    } else { if (I.up && this.gear < gN.length - 1) this.shift(1); if (I.down && this.gear > 0) this.shift(-1); } I.up = I.down = false;
    const g = gN[this.gear], rpm = this.we / .10472, Jw = .95;
    const mp = this.set.map, th2 = mp === 'soft' ? thr ** 1.5 * .93 : mp === 'hard' ? thr ** .72 * 1.03 : thr; let Te = this.torque(rpm) * th2; Te -= (1.6 + 3.8 * rpm / sp.red * (sp.twoStroke ? .6 : 1)) * (1 - thr) * (rpm > sp.idle ? 1 : 0); if (rpm < sp.idle) Te += 14 * (1 - rpm / sp.idle) + 1;
    if (rpm > sp.red) Te = -8; this.limiter = rpm > sp.red * .985;
    const eng = Math.max(smooth(sp.idle + 300, sp.red * lerp(.45, sp.twoStroke ? .86 : .74, thr), rpm), smooth(sp.red * .3, sp.red * .48, rpmW)) * (1 - smooth(.15, .85, I.clutch));
    const cap = sp.tq * 2.1 * eng, dO = this.we - wr.om * g, Jf = 1 / (1 / sp.Je + g * g / Jw); const Tc = clamp(dO * Jf / dt * .6, -cap, cap);
    this.we = Math.max(60, this.we + (Te - Tc) / sp.Je * dt); this.load = thr;
    const Iair = 46 * 5; // spin reaction is felt, not kicked
    // tyres
    if (!wf.on) this.aMax = mu * G * .8; this.rmax = Math.min(Math.max(sp2, .6) / 2.4, (this.aMax || 9) / Math.max(sp2, 1.5));
    const rough = t.wear[t.cell(p.x, p.z)];
    for (const w of this.w) {
      const front = w === wf, om0 = w.om; let Fl = 0, Fs = 0;
      if (w.on) {
        const n = w.n; let fx = sy, fz = cy, d = fx * n.x + fz * n.z, tx = fx - n.x * d, ty = -n.y * d, tz = fz - n.z * d, l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l;
        const lx = n.y * tz - n.z * ty, ly = n.z * tx - n.x * tz, lz = n.x * ty - n.y * tx; // left
        const vl = w.vx * tx + w.vy * ty + w.vz * tz, vs = w.vx * lx + w.vy * ly + w.vz * lz, den = Math.max(Math.abs(vl), 2.6), muN = mu * w.N * (front ? 1.24 * this.turn : 1.04) * (1 + Math.abs(this.lean) * .05), roll = this.drag * w.N * (offT ? 2.6 : 1) * clamp(vl, -1, 1);
        if (front) {
          const want = fbk * 2150 * this.bk, fbF = Math.min(want, muN * .97); this.lock = want > muN * 1.02 && sp2 > 3;
          const lim = Math.sqrt(Math.max(.05, 1 - (fbF / (muN + 1)) ** 2)) * muN * (this.lock ? .55 : 1);
          // steering: ask the front tyre for the yaw the rider wants, up to its grip
          const Ncap = Math.max(Nt, m * G * .45), bank = -(n.x * Rx + n.z * Rz) * 0, aMax = mu * .97 * Ncap / m + Math.abs(n.x * Rx + n.z * Rz) * G * .9 + bank;
          this.aMax = aMax; const rd = -sg * this.rmax + (sp2 > 2 ? clamp(this.slide, -.6, .6) * [0, 2.6, 4.2][A] * (1 - Math.min(1, Math.abs(sg) * 1.25)) : 0); // bars come back to centre: the nose follows the way the bike is travelling
          const T = 42 * 15 * (rd - this.r) - XR * (wr.Fs || 0); Fs = clamp(T / XF, -lim, lim); if (sp2 < 3) Fs = clamp(Fs, -m * sp2 * 9, m * sp2 * 9);
          if (sp2 < 1.2) Fs = lerp(-vs * m * 4, Fs, sp2 / 1.2);
          this.delta += (clamp(Math.atan2(vs, Math.max(vl, 1)) + Fs / (muN + 60) * .16, -.65, .65) - this.delta) * Math.min(1, dt * 18);
          Fl = -fbF * clamp(vl * 1.5, -1, 1) - roll; w.om += (vl / RW * (this.lock ? .15 : 1) - w.om) * Math.min(1, dt * 60); w.side = vs / den; w.slip = this.lock ? .8 : 0; this.vl = vl;
        } else {
          const kx = (w.om * RW - vl) / den, sx = kx / .21, sy2 = (vs / den) / .17, s = Math.hypot(sx, sy2), f = s < 1 ? s * (2 - s) : 1 - .1 * smooth(1, 6, s), q = s > 1e-4 ? f / s : 2;
          Fl = muN * sx * q; Fs = -muN * sy2 * q; const stiff = RW * RW * muN * q / .21 / den, Tb = rbk * 330 * clamp(w.om * .4, -1, 1);
          w.om += dt * (Tc * g - Tb - Fl * RW) / (Jw + dt * stiff + dt * rbk * 330 * .4 * (Math.abs(w.om) < 2.5 ? 1 : 0)); Fl -= roll; w.slip = Math.abs(kx); w.side = vs / den; w.Fs = Fs;
        }
        const X = n.x * w.N + tx * Fl + lx * Fs, Y = n.y * w.N + ty * Fl + ly * Fs, Z = n.z * w.N + tz * Fl + lz * Fs; ax += X; ay += Y; az += Z;
        const rx = w.cx - p.x, ry = w.cy - p.y, rz = w.cz - p.z, fw = rx * sy + rz * cy, Ff = X * sy + Z * cy; tp += fw * Y - ry * Ff; tyaw += w.x * Fs * cp; latF += X * Rx + Z * Rz;
        // ruts
        w.dug += sp2 * dt; if (w.dug > .28) { w.dug = 0; t.dig(w.cx, w.cz, this.yaw, (.0022 + (front ? 0 : Math.min(.014, w.slip * .012))) * clamp(w.N / 900, 0, 2) * (this.rain ? 1.6 : 1)); }
      } else {
        w.Fs = 0; w.slip = 0; if (front) { w.om *= 1 - fbk * dt * 14; this.delta += ((this.wh || 0) * .42 - this.delta) * dt * 4.5; } else { const Tb = rbk * 330 * clamp(w.om * .3, -1, 1); w.om += dt * (Tc * g - Tb) / (Jw + dt * 100 * rbk); }
      }
      w.spin += w.om * dt; if (!front) tp += w.on ? (w.om - om0) / dt * Jw : clamp((w.om - om0) / dt * Jw * 1.15, -Iair, Iair);
    }
    // riders also steer with hips and pegs, which matters most when the front is light
    const hip = [120, 230, 330][A] * (wf.on ? [1, 1.3, 1.6][A] : [1.2, 3, 4.5][A]) * clamp(1.6 - Math.abs(this.slide) * 2.4, .15, 1); if (wr.on && sp2 > 2) tyaw += clamp(42 * (wf.on || !A ? 9 : 24) * (-sg * this.rmax - this.r), -hip, hip);
    if (A && sp2 > 3) { const sl = this.slide, a = Math.abs(sl); if (a > .3) tyaw += 42 * [0, 9, 20][A] * Math.sign(sl) * (a - .3) - 42 * [0, 1.5, 3.5][A] * smooth(.3, .7, a) * this.r; } // help catches a slide before it becomes a spin
    // skid plate
    const bx = p.x - Ux * .6, by = p.y - Uy * .6, bz = p.z - Uz * .6, pen = t.h(bx, bz) - by; this.skid = pen > 0 && !(!wf.on && !wr.on && false);
    if (pen > 0) { const vn = -v.y + Math.tan(slopeG) * sp2; ay += clamp(52000 * pen + 2600 * vn, 0, 26000); ax -= v.x / (sp2 + 1) * 900; az -= v.z / (sp2 + 1) * 900; this.grounded = true; }
    // drag
    const V = this.speed, D = .5 * 1.2 * .62 * V; ax -= D * v.x; ay -= D * v.y; az -= D * v.z;
    // rider weight on the ground
    const Iy = 46;
    if (this.grounded) {
      tp += -((this.leanY + turnIn * [.2, .85, 1.2][A]) * .19 + (wr.on ? thr * .15 : 0) - (wf.on ? fbk * .1 : 0)) * Math.max(Nt, 300); // riders brace forward on the gas and back on the brakes
      const D1 = [70, 210, 330][A], K1 = [0, 200, 430][A]; if (wf.on !== wr.on) tp += -K1 * (1 + (wr.on ? turnIn * 6 : 0)) * (rel - (wr.on ? .06 * (1 - turnIn) - turnIn * .05 : 0)) - D1 * this.q; else tp -= D1 * .3 * this.q;
    } else {
      const want = -this.leanY * 1.75, auto = [0, .65, 1][A] * (1 - Math.min(1, Math.abs(this.leanY) * 1.6)); this.pt -= dt; if (this.pt <= 0) { this.predict(); this.pt = .06; }
      tp += Iy * (Math.abs(this.leanY) > .05 ? 4.2 * (want - this.q) * Math.min(1, Math.abs(this.leanY) * 2) : 0);
      const near = smooth(.95, .15, this.tl), tgt = clamp(this.pl, -.6, .45) * smooth(1.8, .35, this.tl) + .03; this.pT += (tgt - this.pT) * Math.min(1, dt * (4 + 10 * near)); const kp = lerp(2.2, 13, near); tp += auto * Iy * (kp * (this.pT - this.pitch) - 2 * Math.sqrt(kp) * .95 * this.q); if (!A) tp -= Iy * .25 * this.q;
    }
    // preload: compress, then drive up through the legs
    if (I.pre) { this.crouch = Math.min(1, this.crouch + dt * 3.6); if (this.grounded && this.crouch < 1) ay -= 520; }
    else if (this.crouch > 0) { if (this.crouch > .25 && this.ext <= 0) { this.ext = .17; this.extK = this.crouch; this.pop = this.grounded; } this.crouch = Math.max(0, this.crouch - dt * 6); }
    if (this.ext > 0) { this.ext -= dt; if (Nt > 200) ay += 1750 * this.extK * m / 188; }
    // integrate
    v.x += ax / m * dt; v.y += ay / m * dt; v.z += az / m * dt; p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
    this.q = clamp(this.q + tp / Iy * dt, -7, 7); this.pitch += this.q * dt;
    const latA = latF / m, slide = sp2 > 3 ? wrapPi(Math.atan2(v.x, v.z) - this.yaw) : 0; this.slide = slide; this.latA = latA;
    if (Nt > 0) {
      this.r += tyaw / 42 * dt; this.r *= 1 - dt * ((A ? 1.2 : .5) + this.yd); this.yaw = wrapPi(this.yaw + this.r * dt);
      const eq = Math.atan2(latA, Math.max(5, ay / m + G)), face = onFace; // the rider tips the bike in on the way up the jump, so the turn is already rolling when it leaves the ground
      this.setup += ((clamp((I.raw ?? st) + this.lean * .7, -1, 1) * face) - this.setup) * Math.min(1, dt * (face > .05 ? 6 : 4)); const tgt = clamp(eq * 1.05 * lerp(.42, 1, Math.min(1, Math.abs(st) * 1.9)) + st * .1 * Math.min(1, sp2 / 6) - this.lean * .12 * (1 - face) + this.setup * .30, -1.02, 1.02);
      this.pr += (52 * (tgt - this.roll) - 14 * this.pr) * dt; this.roll += this.pr * dt; this.wy *= 1 - dt * 6;
      // washing out
      const bad = Math.abs(slide) > (A === 2 ? 1.3 : .95) && sp2 > 5 || (this.lock && Math.abs(st) > .5 && !A && sp2 > 7); this.fall = bad ? this.fall + dt : Math.max(0, this.fall - dt * 2); if (this.fall > (A === 2 ? .5 : .28)) this.crash('Washed out', .6);
    } else {
      // in the air: one slow rotation out and one slow rotation back, never a snap
      const room = clamp((this.airT + this.tl - .35) / .75, 0, 1), home = A ? smooth(.10, .72, this.tl) : smooth(.02, .2, this.tl), whT = clamp((I.raw ?? st) + this.lean * .6, -1, 1) * room * home; this.wh += (whT - this.wh) * Math.min(1, dt * (Math.abs(whT) > Math.abs(this.wh) ? 4 : 4.6)); const wh = this.whip = this.wh, near = smooth(.62, .06, this.tl);
      const yT = wrapPi(Math.atan2(v.x, v.z) - wh * 1.02), ey = wrapPi(yT - this.yaw), k = lerp([4, 5.5, 6][A], [6, 19, 34][A], near), c = 2 * Math.sqrt(k) * .96;
      this.r += (k * ey - c * this.r) * dt; this.yaw = wrapPi(this.yaw + this.r * dt); this.pr += (k * 1.1 * (wh * 1.28 - this.roll) - c * 1.05 * this.pr) * dt; this.roll += this.pr * dt; this.maxW = Math.max(this.maxW, Math.abs(this.roll) * .6 + Math.abs(slide) * .6);
    }
    // take-off and landing
    if (this.grounded) {
      if (!wasG || this.landT > 0) {
        if (!wasG && this.air > .12) {
          const vI = Math.max(0, -(this.v0y * Math.cos(slopeG) - (this.v0h || 0) * Math.sin(slopeG))), lim = [.62, .78, 1.0][A];
          this.ev.push({ t: 'land', v: vI, air: this.air, whip: this.maxW, rel, dist: this.dist0 ? Math.hypot(p.x - this.dist0.x, p.z - this.dist0.z) : 0 });
          if (Math.abs(slide) > lim || Math.abs(this.roll) > lim + .1) this.crash('Landed sideways', .9);
          else if (rel < -[.75, .95, 1.2][A]) this.crash('Nosedived', 1); else if (rel > [1, 1.15, 1.35][A]) this.crash('Looped out', 1);
          else if (vI > [10.5, 12.5, 14.5][A] + (t.def.open ? 5 : 0)) this.crash('Landed flat', 1);
        }
      }
      this.air = 0; this.airT = 0; this.maxW = 0;
      if (wr.on && !wf.on && rel > 1.2 && this.pitch > 1.1) this.crash('Looped out', .9); if (wf.on && !wr.on && rel < -1.1 && this.pitch < -.95) this.crash('Over the bars', 1);
    } else {
      if (wasG) { this.pT = this.pitch; this.wh = this.setup * .55; this.setup = 0; this.predict(); this.dist0 = { x: p.x, z: p.z }; const sc = Math.min(1, Math.abs(st)) * clamp(this.leanY + (I.pre ? .8 : 0), 0, 1); this.scr = v.y > 1.6 ? sc : 0; if (this.scr > .35) { v.y *= 1 - .22 * this.scr; this.pr += st * 3; this.ev.push({ t: 'scrub' }); } this.predict(); this.ev.push({ t: 'jump', tl: this.tl, pop: this.ext > 0 }); }
      this.air += dt; this.airT = this.air; this.v0y = v.y; this.v0h = sp2; this.tl -= dt;
    }
    if (this.bottom) { this.ev.push({ t: 'bottom', v: this.bottom }); if (this.bottom > [8.5, 11, 14][A] + (t.def.open ? 5 : 0)) this.crash('Bottomed out hard', 1); this.bottom = 0; }
    if (!isFinite(p.x + p.y + p.z + this.yaw + this.pitch)) this.place(this.t.def.startAt, 0);
  }
  shift(d) { this.gear += d; this.sh = .32; this.cut = d > 0 ? .07 : 0; this.ev.push({ t: 'shift', d }); }
}

/* ───────────────────────── AI RIDER ───────────────────────── */
class AI {
  constructor(sim, skill, seed) { this.b = sim; this.k = skill; this.r = rng(seed); this.u = 0; this.uT = 0; this.tT = 0; this.I = newInput(); this.o = {}; this.err = 0; this.re = .12 + this.r() * .25; this.stuck = 0; }
  think(dt, others, race) {
    const b = this.b, I = this.I, t = b.t, L = b.loc, sp = Math.hypot(b.v.x, b.v.z); if (L.s < 0) { I.thr = .4; I.fb = 0; this.stuck += dt * 3; return I; }
    this.tT -= dt; if (this.tT < 0) { this.tT = 1.2 + this.r() * 2.4; this.lane = (this.r() - .5) * 1.7; this.err = (this.r() - .5) * (1 - this.k) * .5; }
    // line choice: use the berm in turns, dodge riders ahead
    const i2 = t.ix(L.s + 7 + sp * .5), k = t.K[i2], w = t.W[i2]; const bend = smooth(.018, .05, Math.abs(k)); if (bend < .1) this.ln = 0; else if (!this.ln) this.ln = this.r() < .22 + Math.max(0, this.k) * .3 ? 1 : 2; const LN = t.line(k, w, this.ln === 1); let u = clamp(lerp(this.lane, LN.u + this.lane * .25, bend), -w * .72, w * .74); // pick the inside or the outside berm for this turn
    if (others) for (const q of others) { if (q === b || q.crashed && 0) continue; const ds = ((q.loc.s - L.s + t.len * 1.5) % t.len) - t.len / 2; if (ds > .5 && ds < 7 && Math.abs(q.loc.u - L.u) < 1.5) { const side = L.u >= q.loc.u ? 1 : -1; u = clamp(q.loc.u + side * 2.1, -w * .8, w * .8); } }
    if (race < 9) u = lerp(L.u, u, clamp((race - 1.5) / 5, 0, 1)); const J = this.jumpAt(L.s + 2 + sp * .5), wh = this.inWhoops(L.s + 4), hold = J || wh || !b.grounded; // commit to a lane before a take-off
    this.uT += clamp((hold ? clamp(L.u, -w * .6, w * .6) * .6 + this.uT * .4 : u) - this.uT, -2.4 * dt, 2.4 * dt) * (hold ? .5 : 1);
    const Ld = (Math.abs(k) > .03 ? 3.6 + sp * .36 : 6 + sp * .8), o = t.at(L.s + Ld, this.uT, this.o), dx = o.x - b.p.x, dz = o.z - b.p.z, e = wrapPi(Math.atan2(dx, dz) - (sp > 2 ? Math.atan2(b.v.x, b.v.z) : b.yaw)), rd = 2 * sp * Math.sin(e) / Math.hypot(dx, dz);
    I.steer = b.grounded ? clamp(-rd / Math.max(.3, b.rmax) * 1.08, -1, 1) * (J && L.s > J.s ? .5 : 1) : 0;
    if (J !== this.lj) { if (J) this.flair = J.gap > 13 && J.gap < 27 && this.r() < .36 ? (this.r() < .5 ? -1 : 1) * (.35 + this.r() * .55) : 0; this.lj = J; } I.raw = b.grounded ? (J && L.s > J.s ? this.flair * .8 : 0) : b.tl > .7 ? this.flair || 0 : 0;
    // speed: follow the reference with skill and small errors
    const near = t.V[t.ix(L.s + 1 + sp * .1)], fac = .86 + this.k * .15 + this.err * .16, tgt = near * lerp(1, Math.min(LN.v, 1.12), J ? 0 : bend) * (J ? 1.015 + Math.max(0, this.k) * .02 + this.err * .04 : fac), d = tgt - (J ? b.speed : sp);
    if (b.grounded) { const wide = Math.abs(L.u) > w * .8 && L.u * Math.sign(k || 1) > 0; I.thr = (J ? clamp(d * 1.7 + .5, 0, 1) : clamp(d * .75 + .3, 0, 1)) * (Math.abs(I.steer) > .8 && sp > 6 ? (wide ? .1 : .4) : 1); I.fb = d < -.7 ? clamp(-d * .22, 0, .85) : 0; I.rb = d < -.4 && Math.abs(I.steer) < .6 ? clamp(-d * .15, 0, .5) : 0; } else { I.thr = .25; I.fb = I.rb = 0; }
    I.by = b.w[1].slip > .6 ? -.3 : 0; I.clutch = race < 0 ? 1 : race < this.re ? 1 : 0; if (race < this.re) { I.thr = clamp((b.spec.red * .62 - b.rpm) / 2500 + .2, 0, 1); I.fb = 1; I.steer = 0; }
    this.stuck = (sp < 1.2 || Math.abs(L.u) > w + 5) && race > 3 ? this.stuck + dt : 0; return I;
  }
  inWhoops(s) { for (const w of this.b.t.whoops) if (s > w[0] && s < w[1]) return true; return false; }
  jumpAt(s) { for (const j of this.b.t.jumps) if (s > j.s - 4 && s < j.lip) return j; return null; }
}
