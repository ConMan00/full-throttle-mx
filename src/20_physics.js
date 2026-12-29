/* Bikes, soils, tuning, the riding simulation and the AI riders */

const BIKES = {
  450: {
    id: '450',
    code: '450F',
    cls: '450 four-stroke',
    cat: 'mx',
    mass: 109,
    hp: 61,
    tq: 50,
    peak: 0.62,
    width: 0.46,
    red: 11400,
    idle: 1800,
    ratios: [25, 20, 16.4, 13.7, 11.5],
    Je: 68e-4,
    note: 'Brutal torque from anywhere. Will loop out if you are greedy with the throttle.',
  },
  250: {
    id: '250',
    code: '250F',
    cls: '250 four-stroke',
    cat: 'mx',
    mass: 104,
    hp: 46,
    tq: 29.5,
    peak: 0.72,
    width: 0.34,
    red: 13800,
    idle: 2e3,
    ratios: [30.5, 24.2, 19.8, 16.6, 14],
    Je: 46e-4,
    note: 'The balanced one. Revs hard, forgives mistakes, corners clean.',
  },
  '500t': {
    id: '500t',
    code: '500T',
    cls: '500 two-stroke',
    cat: '2t',
    mass: 106,
    hp: 68,
    tq: 62,
    peak: 0.66,
    width: 0.34,
    red: 8600,
    idle: 1500,
    ratios: [19, 15.2, 12.4, 10.3, 8.7],
    Je: 82e-4,
    twoStroke: !0,
    makes: ['rk', 'vantor', 'kestrel'],
    note: 'The widow maker. Nothing, then everything. Not a beginner bike.',
  },
  '300t': {
    id: '300t',
    code: '300T',
    cls: '300 two-stroke',
    cat: '2t',
    mass: 101,
    hp: 56,
    tq: 46,
    peak: 0.7,
    width: 0.36,
    red: 9800,
    idle: 1500,
    ratios: [22, 17.5, 14.3, 12, 10.2],
    Je: 56e-4,
    twoStroke: !0,
    makes: ['kestrel', 'borealis', 'tsuro'],
    note: 'Huge grunt and a light front end. Made to wheelie.',
  },
  '250t': {
    id: '250t',
    code: '250T',
    cls: '250 two-stroke',
    cat: '2t',
    mass: 98,
    hp: 50,
    tq: 39,
    peak: 0.78,
    width: 0.24,
    red: 10200,
    idle: 1700,
    ratios: [23, 18.2, 14.9, 12.5, 10.7],
    Je: 48e-4,
    twoStroke: !0,
    note: 'Snappy and loud. Hits hard when it comes on the pipe.',
  },
  125: {
    id: '125',
    code: '125T',
    cls: '125 two-stroke',
    cat: '2t',
    mass: 88,
    hp: 39,
    tq: 27,
    peak: 0.86,
    width: 0.16,
    red: 12400,
    idle: 1900,
    ratios: [27.5, 21.8, 17.8, 15, 12.8],
    Je: 36e-4,
    twoStroke: !0,
    note: 'Light and flickable. All the power lives at the top, so keep it screaming.',
  },
  e: {
    id: 'e',
    code: 'E',
    cls: 'Electric',
    cat: 'e',
    mass: 116,
    hp: 64,
    tq: 58,
    peak: 0,
    width: 1,
    red: 14600,
    idle: 600,
    ratios: [16.8],
    Je: 5e-3,
    drive: 'e',
    style: 'V',
    makes: ['volta', 'borealis', 'kestrel'],
    note: 'No gears, no clutch and instant torque. You hear the chain and the dirt.',
  },
  sm: {
    id: 'sm',
    code: '450 SM',
    cls: 'Supermoto',
    cat: 'sm',
    mass: 112,
    hp: 61,
    tq: 50,
    peak: 0.62,
    width: 0.46,
    red: 11400,
    idle: 1800,
    ratios: [23.5, 18.8, 15.4, 12.9, 10.8],
    Je: 68e-4,
    sm: !0,
    mu: 0.93,
    roll: 0.8,
    makes: ['rk', 'tsuro', 'vantor', 'kestrel'],
    note: 'Street tyres, 17-inch wheels and a giant front brake. Slides everywhere on dirt.',
  },
  r250: {
    id: 'r250',
    code: '250 Classic',
    cls: 'Classic 250',
    cat: 'r',
    mass: 101,
    hp: 47,
    tq: 37,
    peak: 0.8,
    width: 0.2,
    red: 9400,
    idle: 1700,
    ratios: [22, 17.4, 14.2, 11.9, 10.2],
    Je: 5e-3,
    twoStroke: !0,
    style: 'R',
    makes: ['rk', 'vantor', 'tsuro', 'solara'],
    note: 'Straight out of the nineties. Peaky engine, tall seat, no excuses.',
  },
  r125: {
    id: 'r125',
    code: '125 Classic',
    cls: 'Classic 125',
    cat: 'r',
    mass: 90,
    hp: 36,
    tq: 25,
    peak: 0.88,
    width: 0.14,
    red: 11800,
    idle: 1900,
    ratios: [27, 21.3, 17.4, 14.6, 12.5],
    Je: 37e-4,
    twoStroke: !0,
    style: 'R',
    makes: ['rk', 'vantor', 'solara'],
    note: 'The bike everyone learned on. Flat out or nothing.',
  },
};

const CATS = { mx: 'Motocross', '2t': 'Two-stroke', e: 'Electric', sm: 'Supermoto', r: 'Classic' };

const makesOf = (b) => BIKES[b].makes || ['rk', 'vantor', 'tsuro', 'kestrel', 'solara', 'borealis'];

const MAKES = {
  rk: {
    name: 'RK',
    style: 'A',
    muf: 'mS',
    c: ['#d7182a', '#ffffff', '#16161a'],
    frame: '#b9bdc2',
    fork: '#ab8c4d',
    rim: '#1b1b1e',
    seat: '#c2162a',
    plate: ['#ffffff', '#111111'],
    pw: 1,
    dm: 0,
    turn: 1,
    susp: 0,
    note: 'The all-rounder. Balanced power and predictable handling.',
  },
  vantor: {
    name: 'VANTOR',
    style: 'B',
    muf: 'mS',
    c: ['#58c322', '#101213', '#ffffff'],
    frame: '#b9bdc2',
    fork: '#a98a5a',
    rim: '#1b1b1e',
    seat: '#3fa51d',
    plate: ['#ffffff', '#101213'],
    pw: 1.06,
    dm: 3,
    turn: 0.97,
    susp: 0.5,
    note: 'The horsepower bike. Rips down straights, needs muscle in turns.',
  },
  tsuro: {
    name: 'TSURO',
    style: 'C',
    muf: 'mS',
    c: ['#1747d1', '#ffffff', '#0c1430'],
    frame: '#c4c8cd',
    fork: '#94826a',
    rim: '#1747d1',
    seat: '#1537a8',
    plate: ['#ffffff', '#0c1430'],
    pw: 0.98,
    dm: -1,
    turn: 1.05,
    susp: 0,
    note: 'The corner carver. Twin pipes, planted front end, sticks to a rut.',
  },
  kestrel: {
    name: 'KESTREL',
    style: 'D',
    muf: 'mS',
    c: ['#f0641a', '#14203a', '#ffffff'],
    frame: '#2a2d31',
    fork: '#c9ccd0',
    rim: '#17181b',
    seat: '#1c1d20',
    plate: ['#14203a', '#ffffff'],
    pw: 1.03,
    dm: -3,
    turn: 1,
    susp: 1,
    note: 'European race bike. Light, stiff and quick to change direction.',
  },
  solara: {
    name: 'SOLARA',
    style: 'E',
    muf: 'mS',
    c: ['#f7cf00', '#1b1b1f', '#ffffff'],
    frame: '#b9bdc2',
    fork: '#c08a35',
    rim: '#1b1b1e',
    seat: '#1f4fb0',
    plate: ['#1b1b1f', '#f7cf00'],
    pw: 1.01,
    dm: 1,
    turn: 1.02,
    susp: -1,
    note: 'Plush and forgiving. Soaks up big landings and rough ground.',
  },
  borealis: {
    name: 'BOREALIS',
    style: 'F',
    muf: 'mT',
    c: ['#f2f4f6', '#1aa6b8', '#12181f'],
    frame: '#eef1f3',
    fork: '#c9ccd0',
    rim: '#1b1b1e',
    seat: '#0f6d7a',
    plate: ['#ffffff', '#0f6d7a'],
    pw: 1.04,
    dm: 1,
    turn: 1.01,
    susp: 0.5,
    note: 'The boutique factory build. A bit of everything, and it looks it.',
  },
  volta: {
    name: 'VOLTA',
    style: 'V',
    muf: 'mS',
    c: ['#17191c', '#c6f000', '#ffffff'],
    frame: '#3a3e44',
    fork: '#a98a5a',
    rim: '#1b1b1e',
    seat: '#17181a',
    plate: ['#c6f000', '#111111'],
    pw: 1.05,
    dm: 0,
    turn: 1,
    susp: 0,
    note: 'Electric only. Quiet, brutal and quick out of every turn.',
  },
};

const specOf = (L) => {
  let b = BIKES[L.bike],
    m = MAKES[L.make] || MAKES.rk;
  return Object.assign({}, b, {
    name: `${m.name} ${b.code}`,
    mass: b.mass + m.dm,
    tq: b.tq * m.pw,
    hp: Math.round(b.hp * m.pw),
    turn: m.turn,
    ks: m.susp,
  });
};

const SOILS = {
  clay: { mu: 1.02, drag: 0.022, dust: 0.5 },
  desert: { mu: 0.94, drag: 0.025, dust: 1 },
  loam: { mu: 1.06, drag: 0.036, dust: 0.3 },
  sand: { mu: 0.97, drag: 0.046, dust: 0.7 },
  meadow: { mu: 1.05, drag: 0.027, dust: 0.45 },
  snow: { mu: 0.985, drag: 0.032, dust: 0.8 },
};

const TYRES = {
  soft: { name: 'Soft terrain', dry: 0.97, wet: 1 },
  mid: { name: 'Intermediate', dry: 1, wet: 0.9 },
  hard: { name: 'Hard pack', dry: 1.03, wet: 0.8 },
};

const TUNE = {
  tyres: [
    'Tyres and brakes',
    [
      ['pf', 'Front tyre pressure', 65, 105, 2.5, 85, 'kPa'],
      ['pr', 'Rear tyre pressure', 65, 105, 2.5, 85, 'kPa'],
      ['brk', 'Front brake power', 12, 20, 1, 16, 'mm piston'],
    ],
    'Low pressure grips harder and rolls slower. High pressure is quicker on hard ground.',
  ],
  front: [
    'Front suspension',
    [
      ['fs', 'Spring rate', 4, 6.2, 0.1, 5, 'N/mm'],
      ['fp', 'Spring preload', 0, 15, 1, 6, 'mm'],
      ['fc', 'Compression', 0, 24, 1, 12, 'clicks'],
      ['fr', 'Rebound', 0, 24, 1, 12, 'clicks'],
    ],
    'Stiffer springs and more compression stop the fork bottoming on big landings. Softer settings hold the ground in chop.',
  ],
  rear: [
    'Rear suspension',
    [
      ['rs', 'Spring rate', 34, 56, 1, 44, 'N/mm'],
      ['rp', 'Spring preload', 0, 15, 1, 6, 'mm'],
      ['rc', 'Compression', 0, 24, 1, 12, 'clicks'],
      ['rr', 'Rebound', 0, 24, 1, 12, 'clicks'],
    ],
    'Too little rebound and the rear kicks off jump faces. Too much and it packs down in whoops.',
  ],
  gearing: [
    'Gearing',
    [
      ['sf', 'Front sprocket', 11, 16, 1, 13, 'teeth'],
      ['sr', 'Rear sprocket', 42, 56, 1, 48, 'teeth'],
    ],
    'A smaller front or bigger rear sprocket pulls harder. The other way round gives more top speed.',
  ],
  geometry: [
    'Geometry',
    [
      ['fh', 'Fork height', 0, 12, 1, 5, 'mm'],
      ['ax', 'Rear axle position', -15, 15, 1, 0, 'mm'],
    ],
    'Raise the forks or pull the axle forward to turn quicker. Go the other way for stability at speed.',
  ],
  engine: ['Engine', [], 'Soft is easy to ride in the wet. Aggressive snaps to full power.'],
};

const MAPS = { soft: 'Soft', std: 'Standard', hard: 'Aggressive' };

const STOCK = { tyre: 'mid', map: 'std' };

for (let k in TUNE) for (let q of TUNE[k][1]) STOCK[q[0]] = q[5];

const HB = 0.98;

const RW = 0.34;

const XF = 0.72;

const XR = -0.74;

const TRAVEL = 0.3;

const ENV = [
  [-0.26, 0.219],
  [-0.13, 0.3142],
  [0, 0.34],
  [0.13, 0.3142],
  [0.26, 0.219],
];

const newInput = () => ({ thr: 0, fb: 0, rb: 0, clutch: 0, steer: 0, bx: 0, by: 0, pre: !1, up: !1, down: !1 });

const LEAD = 1.5;

/* How the bike is ridden. There is one set of numbers for a person and one for the computer riders. A person gets no help:
   nothing steers, brakes, balances or lets off the throttle for them. The computer riders need a steady hand to follow a line. */
const YOU = {
  grip: 2.05, // how well the tyres bite
  back2: 0.2, // rad the back end hangs out when the gas is on in a turn, which points the bike round it
  stand: 0.6, // how far the bike is seen to lean for the turn it makes: wide tyres and a rider sitting tall need less
  tip: 1.35, // how quickly the bike drops into a lean
  ease: 2, // how softly the lean builds up and settles
  drive: 0.44, // and how much of that is left for speeding up: dirt gives way under the knobs
  cut: 0.25, // share of the drive a leaned over tyre loses
  steer: 26, // how fast the bars follow the hands
  cast: 1.5, // front wheel trail: a real fork turns itself into a slide a little
  hip: 130, // Nm the rider can twist the bike with
  cg: 0.82, // the real weight sits a bit lower than the point the bike turns around
  damp: 210, // Nm per rad/s the rider's arms and legs take out of a pitching bike
  hold: 170, // Nm per rad of balance on one wheel
  yaw: 0.8,
  float: 0.16, // how much the rider keeps the bike level in the air by feel
  react: 0.6, // how much a speeding up or slowing down back wheel tips the bike in the air
  stop: 0.45, // the same for a back wheel stopped by the brake: arms and legs take up part of the jerk
  loose: 1.1, // how much of the bike's pitching the rider's loose arms and legs soak up in the air
  kick: 1500, // Nm per rad/s the knees give when the back wheel kicks up off a jump
  sitBack: 0.26, // m the hips slide back under full front brake
  steady: 3000, // the same while springing up out of a preload
  buck: 3500, // and when it is hit hard from below at speed
  kickLo: 0.03, // rad of ramp where that starts to count, and where it counts in full
  kickHi: 0.14,
  pull: 0.5, // share of a preload's push the arms balance by pulling on the bars, so springing up lifts the whole bike and not just the back
  gasUp: 0.9, // rad/s2 the front keeps coming up in the air while the gas is held
  brakeDown: 0.6, // and going down while the brake is held
  spin: 1.65, // rad/s the rider's body can pitch the bike in the air
  whip: 1.3, // rad the bike can be laid over in the air
  lay: 6.6, // how quickly it goes over
  back: 5.4, // and comes back when the bars are let go. A handful of throttle helps it round
  tail: 0.74, // how far the back end swings out for each rad the bike is laid over
  swing: 34,
  slide: 1, // rad of slide that can still be saved
  slideT: 0.3,
  sideways: 0.72,
  nose: 0.85,
  loop: 1.05,
  flat: 13, // m/s straight into the ground
  bottom: 11,
};

const BOT = {
  grip: 1.2,
  drive: 1,
  steer: 13,
  cast: 4.2,
  hip: 330,
  cg: 1,
  damp: 330,
  hold: 430,
  yaw: 1.2,
  float: 1,
  react: 1.7,
  stop: 1.7,
  spin: 2.3,
  whip: 1.22,
  back: 1.5,
  swing: 24,
  slide: 1.3,
  slideT: 0.5,
  sideways: 1,
  nose: 1.2,
  loop: 1.35,
  flat: 14.5,
  bottom: 14,
};

/* The rider is a weight of their own, joined to the bike by legs that act as a second set of springs */
const BODY = { m: 70, k: 15500, c: 1150, kSeat: 30000, cSeat: 1900, low: -0.34, high: 0.15, reach: 0.27 };

class Sim {
  constructor(track, spec, setup = {}, bot = !1, rain = !1) {
    ((this.t = track), (this.spec = spec), (this.bot = bot), (this.auto = !0));
    let S = (this.set = Object.assign({}, STOCK, setup));
    this.rain = rain;
    let so = SOILS[track.def.soil],
      ty = TYRES[this.set.tyre] || TYRES.mid;
    ((this.mu = so.mu * (rain ? 0.8 * ty.wet : ty.dry) * (spec.mu || 1) * (bot ? BOT : YOU).grip),
      (this.drag = so.drag * (rain ? 1.5 : 1) * (spec.roll || 1)),
      (this.m = spec.mass + 82));
    let base = (8600 * (1 + (spec.ks || 0) * 0.12) * this.m) / 188,
      dp = (v) => 860 * (1 + (v - 12) * 0.035);
    this.gr = spec.ratios.map((r) => (r * (S.sr / S.sf)) / (48 / 13));
    let pa = ((S.pf + S.pr) / 2 - 85) / 20;
    ((this.mu *= 1 - pa * 0.035),
      (this.drag *= 1 - pa * 0.16),
      (this.turn = (spec.turn || 1) * (1 + (S.fh - 5) * 7e-3 - S.ax * 3e-3) * (1 - (S.pf - S.pr) * 1e-3)),
      (this.yd = clamp((S.ax - (S.fh - 5)) * 0.03, -0.5, 0.7)),
      (this.bk = S.brk / 16),
      (this.tq = spec.tq),
      (this.p = { x: 0, y: 0, z: 0 }),
      (this.v = { x: 0, y: 0, z: 0 }),
      (this.w = [this.wheel(XF), this.wheel(XR)]),
      Object.assign(this.w[0], { kS: (base * S.fs) / 5, dC: dp(S.fc), dR: dp(S.fr), pl: (S.fp - 6) * 22e-4 }),
      Object.assign(this.w[1], { kS: (base * S.rs) / 44, dC: dp(S.rc), dR: dp(S.rr), pl: (S.rp - 6) * 22e-4 }),
      (this.n = { x: 0, y: 1, z: 0 }),
      (this.loc = { s: 0, u: 0, w: 0 }),
      (this.ev = []),
      this.place(0, 0));
  }
  wheel(x) {
    return { x, c: 0, N: 0, om: 0, spin: 0, slip: 0, side: 0, on: !1, cx: 0, cy: 0, cz: 0, n: { x: 0, y: 1, z: 0 }, dug: 0 };
  }
  place(s, u, spd = 0) {
    this.placeAt(this.t.at(s, u, {}), spd);
  }
  placeAt(o, spd = 0) {
    (Object.assign(this.p, { x: o.x, y: o.y + HB - 0.09, z: o.z }), (this.yaw = o.yaw));
    let a = this.t.h(o.x + Math.sin(o.yaw) * 0.7, o.z + Math.cos(o.yaw) * 0.7),
      b = this.t.h(o.x - Math.sin(o.yaw) * 0.7, o.z - Math.cos(o.yaw) * 0.7);
    ((this.pitch = Math.atan((a - b) / 1.4)),
      (this.p.y = (a + b) / 2 + HB - 0.09),
      (this.roll = 0),
      (this.q = 0),
      (this.r = 0),
      (this.pr = 0),
      (this.wy = 0),
      (this.v.x = Math.sin(o.yaw) * spd),
      (this.v.z = Math.cos(o.yaw) * spd),
      (this.v.y = Math.tan(this.pitch) * spd));
    for (let w of this.w) ((w.om = spd / RW), (w.c = 0.09));
    ((this.gear = spd > 9 ? Math.min(1, this.gr.length - 1) : 0),
      (this.setup = 0),
      (this.tilt = 0),
      (this.tiltV = 0),
      (this.we = this.spec.idle * 0.1047),
      (this.cut = 0),
      (this.sh = 0),
      (this.air = 0),
      (this.airT = 0),
      (this.landT = 0),
      (this.crouch = 0),
      (this.ext = 0),
      (this.extK = 0),
      (this.lean = 0),
      (this.leanY = 0),
      (this.steerV = 0),
      (this.delta = 0),
      (this.fall = 0),
      (this.crashed = !1),
      (this.tl = 9),
      (this.pl = 0),
      (this.pt = 0),
      (this.maxW = 0),
      (this.rmax = 1),
      (this.scr = 0),
      (this.off = 0),
      (this.style = 0),
      (this.takeS = 0),
      (this.hit = 0),
      (this.grounded = !0),
      (this.load = 0),
      (this.wh = 0),
      (this.wg = 0), (this.sw = 1),
      (this.pT = this.pitch),
      (this.slide = 0),
      (this.rel = 0),
      (this.ry = this.rv = 0),
      (this.rx = this.rxv = 0),
      (this.legF = BODY.m * G),
      (this.aS = this.mu * G),
      (this.tuck = 0));
    this.rv = this.v.y;
  }
  get speed() {
    return Math.hypot(this.v.x, this.v.y, this.v.z);
  }
  get rpm() {
    return this.we / 0.10472;
  }
  torque(rpm) {
    let s = this.spec,
      x = rpm / s.red;
    if (s.drive === 'e') return x > 1.01 ? 0 : s.tq * Math.min(1, 0.44 / Math.max(x, 0.01));
    let d = (x - s.peak) / s.width;
    if (x > 1.01) return 0;
    let b = Math.exp(-d * d * (d < 0 ? 0.5 : 1.6));
    return s.tq * (s.twoStroke ? 0.28 + 0.72 * b : 0.42 + 0.58 * b) * smooth(0.02, 0.12, x);
  }
  crash(why, sev = 1) {
    this.crashed || ((this.crashed = !0), this.ev.push({ t: 'crash', why, sev }));
  }
  predict() {
    let { p, v, t } = this,
      vh = Math.hypot(v.x, v.z),
      k = 0,
      hh = HB - 0.15;
    for (k = 0.04; k < 3.4; k += 0.04) {
      let x2 = p.x + v.x * k,
        z2 = p.z + v.z * k;
      if (p.y + v.y * k - 0.5 * G * k * k - hh < t.h(x2, z2)) break;
    }
    if (((this.tl = k), vh < 1)) {
      this.pl = 0;
      return;
    }
    let x = p.x + v.x * k,
      z = p.z + v.z * k,
      dx = v.x / vh,
      dz = v.z / vh;
    this.pl = Math.atan((t.h(x + dx * 0.9, z + dz * 0.9) - t.h(x - dx * 0.9, z - dz * 0.9)) / 1.8);
  }
  step(dt, I) {
    if (this.crashed) return;
    let { p, v, t, spec: sp, m } = this,
      A = this.bot,
      R = A ? BOT : YOU,
      ks = 1 - Math.exp(-dt * R.steer),
      kb = 1 - Math.exp(-dt * 10);
    ((this.steerV += (I.steer - this.steerV) * ks), (this.lean += (I.bx - this.lean) * kb), (this.leanY += (I.by - this.leanY) * kb));
    let st = this.steerV,
      sy = Math.sin(this.yaw),
      cy = Math.cos(this.yaw),
      sp1 = Math.sin(this.pitch),
      cp = Math.cos(this.pitch),
      Fx = sy * cp,
      Fy = sp1,
      Fz = cy * cp,
      Ux = -sy * sp1,
      Uy = cp,
      Uz = -cy * sp1,
      Rx = -cy,
      Rz = sy,
      wasG = this.grounded,
      ax = 0,
      ay = -G * m,
      az = 0,
      tp = 0,
      tyaw = 0,
      Nt = 0,
      latF = 0,
      [wf, wr] = this.w;
    t.locate(p.x, p.z, this.loc);
    let offT = !t.def.open && (this.loc.s < 0 || Math.abs(this.loc.u) > this.loc.w + 1.4),
      bk = this.loc.s >= 0 ? t.bank[t.ix(this.loc.s)] : 0,
      crest = Math.abs(bk) > 0.1 ? Math.abs(bk) * t.tint((this.loc.u * Math.sign(bk)) / this.loc.w) : 0,
      mu = this.mu * (offT ? 0.72 : 1) * (1 - (crest > 0 ? 0.2 : 0.04) * crest),
      sp2 = Math.hypot(v.x, v.z),
      vnMax = 0;
    for (let w of this.w) {
      let hx = p.x + Fx * w.x - Ux * (HB - RW),
        hy = p.y + Fy * w.x - Uy * (HB - RW),
        hz = p.z + Fz * w.x - Uz * (HB - RW),
        best = -9,
        bd = 0;
      for (let [dx, h] of ENV) {
        let c = t.h(hx + sy * dx, hz + cy * dx) + h - hy;
        c > best && ((best = c), (bd = dx));
      }
      if (((w.cx = hx + sy * bd), (w.cz = hz + cy * bd), (w.on = best > 0), (w.pc = w.c), !w.on)) {
        ((w.c = Math.max(0, w.c - dt * 3)), (w.N = 0));
        continue;
      }
      t.normal(w.cx, w.cz, w.n);
      let n = w.n;
      ((w.c = best * n.y), (w.cy = hy + best - RW));
      let rx = w.cx - p.x,
        ry = w.cy - p.y,
        rz = w.cz - p.z,
        fw = rx * sy + rz * cy,
        ox = v.x + this.q * -Fx * 0 + this.r * rz,
        oz = v.z - this.r * rx,
        oy = v.y + this.q * fw,
        vr = -this.q * ry;
      ((w.vx = ox + sy * vr), (w.vz = oz + cy * vr), (w.vy = oy));
      let vn = -(w.vx * n.x + w.vy * n.y + w.vz * n.z);
      vn > vnMax && (vnMax = vn);
      let N =
        w.kS * (w.c * (1 + w.c * 1.3) + w.pl * smooth(0, 0.03, w.c)) + (vn > 0 ? w.dC * (vn < 1.6 ? vn : 1.6 + (vn - 1.6) * 0.75) : w.dR * vn * 1.35);
      (w.c > TRAVEL &&
        ((N += 62e3 * (w.c - TRAVEL) + (vn > 0 ? 2200 * vn : 0)), w.c > TRAVEL + 0.06 && (this.bottom = Math.max(this.bottom || 0, vn))),
        (w.N = clamp(N, 0, 21e3)),
        (Nt += w.N));
    }
    this.grounded = wf.on || wr.on;
    let sn = (w) => Math.atan2(-(w.n.x * sy + w.n.z * cy), w.n.y),
      slopeG = wf.on && wr.on ? Math.atan2(wf.cy - wr.cy, 1.46) : wr.on ? sn(wr) : wf.on ? sn(wf) : (this.grounded, 0),
      rel = this.pitch - slopeG;
    this.rel = rel;
    let jf =
        this.loc.s >= 0 && Math.abs(this.loc.u) < this.loc.w + 2
          ? t.F[t.ix(this.loc.s + 1)] > t.F[t.ix(this.loc.s - 1)] + 0.25
          : t.D
            ? t.D[t.cell(p.x, p.z)] > 0.5
            : !1,
      onFace = jf ? smooth(0.16, 0.36, slopeG) * smooth(6, 11, sp2) : 0,
      sg = A ? this.leanSteer(dt, st * (1 - 0.6 * onFace), sp2) : this.leanTurn(dt, st * (1 - 0.6 * onFace), sp2, I.thr),
      thr = clamp(I.thr, 0, 1),
      fbk = clamp(I.fb, 0, 1),
      rbk = clamp(I.rb, 0, 1);
    this.cut > 0 && ((this.cut -= dt), (thr *= 0.15));
    let turnIn = Math.abs(sg) * smooth(2, 5, sp2) * (1 - onFace);
    A && turnIn > 0.25 && !wf.on && wr.on && (thr *= lerp(1, 0.62, turnIn));
    (A && wr.on && !wf.on && rel > 0.09 && (thr *= clamp(1 - (rel - 0.09) * 2.4 - Math.max(0, this.q) * 0.4, 0.05, 1)),
      A && !wr.on && wf.on && (fbk *= clamp(1 + rel * 3 + this.q * 0.3, 0.1, 1)),
      A && wr.on && wr.slip > 0.3 && (thr *= clamp(1.25 - wr.slip * 0.7, 0.45, 1)),
      (this.sh -= dt));
    let gN = this.gr,
      rpmW = (wr.om * gN[this.gear]) / 0.10472;
    (this.auto
      ? this.sh < 0 && this.gear < gN.length - 1 && rpmW > sp.red * clamp(sp.peak + sp.width * 0.5, 0.82, 0.93) && wr.on && wr.slip < 0.55
        ? this.shift(1)
        : this.sh < 0 && this.gear > 0 && (rpmW * gN[this.gear - 1]) / gN[this.gear] < sp.red * (0.62 + 0.2 * thr) && this.shift(-1)
      : (I.up && this.gear < gN.length - 1 && this.shift(1), I.down && this.gear > 0 && this.shift(-1)),
      (I.up = I.down = !1));
    let g = gN[this.gear],
      rpm = this.we / 0.10472,
      Jw = 0.95,
      mp = this.set.map,
      th2 = mp === 'soft' ? thr ** 1.5 * 0.93 : mp === 'hard' ? thr ** 0.72 * 1.03 : thr,
      Te = this.torque(rpm) * th2;
    ((Te -= (1.6 + ((3.8 * rpm) / sp.red) * (sp.twoStroke ? 0.6 : 1)) * (1 - thr) * (rpm > sp.idle ? 1 : 0)),
      rpm < sp.idle && (Te += 14 * (1 - rpm / sp.idle) + 1),
      rpm > sp.red && (Te = -8),
      (this.limiter = rpm > sp.red * 0.985));
    let eng =
        Math.max(smooth(sp.idle + 300, sp.red * lerp(0.45, sp.twoStroke ? 0.86 : 0.74, thr), rpm), smooth(sp.red * 0.3, sp.red * 0.48, rpmW)) *
        (1 - smooth(0.15, 0.85, I.clutch)),
      cap = sp.tq * 2.1 * eng,
      dO = this.we - wr.om * g,
      Jf = 1 / (1 / sp.Je + (g * g) / Jw),
      Tc = clamp(((dO * Jf) / dt) * 0.6, -cap, cap);
    ((this.we = Math.max(60, this.we + ((Te - Tc) / sp.Je) * dt)), (this.load = thr));
    let Iair = 230;
    (wf.on || (this.aMax = mu * G * 0.8), (this.rmax = Math.min(Math.max(sp2, 0.6) / 2.4, (this.aMax || 9) / Math.max(sp2, 1.5))));
    let rough = t.wear[t.cell(p.x, p.z)];
    for (let w of this.w) {
      let front = w === wf,
        om0 = w.om,
        Fl = 0,
        Fs = 0;
      if (w.on) {
        let n = w.n,
          fx = sy,
          fz = cy,
          d = fx * n.x + fz * n.z,
          tx = fx - n.x * d,
          ty = -n.y * d,
          tz = fz - n.z * d,
          l = Math.hypot(tx, ty, tz);
        ((tx /= l), (ty /= l), (tz /= l));
        let lx = n.y * tz - n.z * ty,
          ly = n.z * tx - n.x * tz,
          lz = n.x * ty - n.y * tx,
          vl = w.vx * tx + w.vy * ty + w.vz * tz,
          vs = w.vx * lx + w.vy * ly + w.vz * lz,
          den = Math.max(Math.abs(vl), 2.6),
          muN = mu * w.N * (front ? 1.24 * this.turn : 1.04) * (1 + Math.abs(this.lean) * 0.05),
          roll = this.drag * w.N * (offT ? 2.6 : 1) * clamp(vl, -1, 1);
        if (front) {
          let want = fbk * 2150 * this.bk,
            fbF = Math.min(want, muN * 0.97);
          this.lock = want > muN * 1.02 && sp2 > 3;
          let lim = Math.sqrt(Math.max(0.05, 1 - (fbF / (muN + 1)) ** 2)) * muN * (this.lock ? 0.55 : 1),
            Ncap = Math.max(Nt, m * G * 0.45),
            bank = -(n.x * Rx + n.z * Rz) * 0,
            aMax = (mu * 0.97 * Ncap) / m + Math.abs(n.x * Rx + n.z * Rz) * G * 0.9 + bank;
          this.aMax = aMax;
          /* gas on while leaned over: the back steps out a little and helps the bike round */
          let hang = -clamp(sg, -1, 1) * thr * R.back2 * smooth(0.25, 0.6, Math.abs(this.tilt)) * smooth(3, 7, sp2);
          let T =
            630 *
              (-sg * this.rmax + (sp2 > 2 ? clamp(this.slide, -0.6, 0.6) * R.cast * (A ? 1 - Math.min(1, Math.abs(sg) * 1.25) : 1) : 0) +
              (A ? 0 : hang * R.cast) -
              this.r) -
            XR * (wr.Fs || 0);
          /* asked for more than the front tyre has while leaned over: it pushes. With the front brake on as well it soon tucks under */
          this.tuck = !A && sp2 > 5 && Math.abs(this.tilt) > 0.42 && w.N > 520 && Math.abs(T / XF) > lim * lerp(1.7, 1.12, smooth(0.05, 0.3, I.fb)) ? this.tuck + dt : Math.max(0, this.tuck - dt * 2.5);
          ((Fs = clamp(T / XF, -lim, lim)),
            sp2 < 3 && (Fs = clamp(Fs, -m * sp2 * 9, m * sp2 * 9)),
            sp2 < 1.2 && (Fs = lerp(-vs * m * 4, Fs, sp2 / 1.2)),
            (this.delta += (clamp(Math.atan2(vs, Math.max(vl, 1)) + (Fs / (muN + 60)) * 0.16, -0.65, 0.65) - this.delta) * Math.min(1, dt * 18)),
            (Fl = -fbF * clamp(vl * 1.5, -1, 1) - roll),
            (w.om += ((vl / RW) * (this.lock ? 0.15 : 1) - w.om) * Math.min(1, dt * 60)),
            (w.side = vs / den),
            (w.slip = this.lock ? 0.8 : 0),
            (this.vl = vl));
        } else {
          let kx = (w.om * RW - vl) / den,
            sx = kx / 0.21,
            sy2 = vs / den / 0.17,
            s = Math.hypot(sx, sy2),
            f = s < 1 ? s * (2 - s) : 1 - 0.1 * smooth(1, 6, s),
            q = s > 1e-4 ? f / s : 2,
            // a leaned over tyre has less left to push forward with
            dr = R.drive * (A ? 1 : 1 - R.cut * smooth(0.25, 0.8, Math.abs(this.tilt)));
          ((Fl = muN * dr * sx * q), (Fs = -muN * sy2 * q));
          let stiff = (RW * RW * muN * dr * q) / 0.21 / den,
            Tb = rbk * 330 * clamp(w.om * 0.4, -1, 1);
          ((w.om += (dt * (Tc * g - Tb - Fl * RW)) / (Jw + dt * stiff + dt * rbk * 330 * 0.4 * (Math.abs(w.om) < 2.5 ? 1 : 0))),
            (Fl -= roll),
            (w.slip = Math.abs(kx)),
            (w.side = vs / den),
            (w.Fs = Fs));
        }
        let X = n.x * w.N + tx * Fl + lx * Fs,
          Y = n.y * w.N + ty * Fl + ly * Fs,
          Z = n.z * w.N + tz * Fl + lz * Fs;
        ((ax += X), (ay += Y), (az += Z));
        let rx = w.cx - p.x,
          ry = w.cy - p.y,
          rz = w.cz - p.z,
          fw = rx * sy + rz * cy,
          Ff = X * sy + Z * cy;
        ((tp += fw * Y - ry * R.cg * Ff),
          (tyaw += w.x * Fs * cp),
          (latF += X * Rx + Z * Rz),
          (w.dug += sp2 * dt),
          w.dug > 0.28 &&
            ((w.dug = 0),
            t.dig(w.cx, w.cz, this.yaw, (22e-4 + (front ? 0 : Math.min(0.014, w.slip * 0.012))) * clamp(w.N / 900, 0, 2) * (this.rain ? 1.6 : 1))));
      } else if (((w.Fs = 0), (w.slip = 0), front)) {
        w.om *= 1 - fbk * dt * 14;
        /* a small turn of the bars into the whip starts it, then they cross up and keep pointing where the bike is flying */
        this.delta += ((A ? (this.wh || 0) * 0.42 : clamp(this.slide * 0.62, -0.6, 0.6) - st * 0.16 * (1 - Math.min(1, Math.abs(this.slide) * 2))) - this.delta) * dt * (A ? 4.5 : 7);
      }
      else {
        let Tb = rbk * 330 * clamp(w.om * 0.3, -1, 1);
        w.om += (dt * (Tc * g - Tb)) / (Jw + dt * 100 * rbk);
      }
      ((w.spin += w.om * dt), front || (tp += w.on ? ((w.om - om0) / dt) * Jw : clamp(((w.om - om0) / dt) * Jw * lerp(R.react, R.stop, rbk), -Iair, Iair)));
    }
    let hip = R.hip * (wf.on ? (A ? 1.6 : 1) : A ? 4.5 : 1.2) * clamp(1.6 - Math.abs(this.slide) * 2.4, 0.15, 1);
    if ((wr.on && sp2 > 2 && (tyaw += clamp(42 * (wf.on || !A ? 9 : 24) * (-sg * this.rmax - this.r), -hip, hip)), A && sp2 > 3)) {
      let sl = this.slide,
        a = Math.abs(sl);
      a > 0.3 && (tyaw += 42 * 20 * Math.sign(sl) * (a - 0.3) - 42 * 3.5 * smooth(0.3, 0.7, a) * this.r);
    }
    let bx = p.x - Ux * 0.6,
      by = p.y - Uy * 0.6,
      bz = p.z - Uz * 0.6,
      pen = t.h(bx, bz) - by;
    if (((this.skid = pen > 0 && !(!wf.on && !wr.on && !1)), pen > 0)) {
      let vn = -v.y + Math.tan(slopeG) * sp2;
      ((ay += clamp(52e3 * pen + 2600 * vn, 0, 26e3)), (ax -= (v.x / (sp2 + 1)) * 900), (az -= (v.z / (sp2 + 1)) * 900), (this.grounded = !0));
    }
    let V = this.speed,
      D = 0.5 * 1.2 * 0.62 * V;
    ((ax -= D * v.x), (ay -= D * v.y), (az -= D * v.z));
    let Iy = 46;
    if (this.grounded) {
      A && (tp += -((this.leanY + turnIn * 1.2) * 0.19 + (wr.on ? thr * 0.15 : 0) - (wf.on ? fbk * 0.1 : 0)) * Math.max(Nt, 300));
      let D1 = R.damp,
        K1 = R.hold;
      wf.on !== wr.on
        ? (tp += -K1 * (1 + (wr.on ? turnIn * 6 : 0)) * (rel - (wr.on ? 0.06 * (1 - turnIn) - turnIn * 0.05 : 0)) - D1 * this.q)
        : (tp -= D1 * 0.3 * this.q);
      /* the front has left the lip and the back wheel is still being pushed up the face: bent knees let it come up under the rider */
      A || wf.on || !wr.on || this.q > 0 || (tp -= R.kick * this.q * smooth(R.kickLo, R.kickHi, slopeG) * smooth(4, 8, sp2));
      /* springing up out of a preload the arms keep the front from being thrown up with it */
      A || this.ext <= 0 || this.q < 0 || (tp -= R.steady * this.q);
      /* the back wheel slams into something at speed, like the last bit of a ramp it was flying over: legs and arms soak up the buck.
         Not when the front is way up, then it is welcome to come down */
      A || !wr.on || this.q > 0 || (tp -= R.buck * this.q * smooth(2500, 6000, wr.N) * smooth(6, 11, sp2) * smooth(0.5, 0.25, rel));
    } else {
      let want = -this.leanY * R.spin,
        auto = R.float * (1 - Math.min(1, Math.abs(this.leanY) * 1.6));
      ((this.pt -= dt),
        this.pt <= 0 && (this.predict(), (this.pt = 0.06)),
        (tp += Iy * (Math.abs(this.leanY) > 0.05 ? (A ? 6.5 : 4.5) * (want - this.q) * Math.min(1, Math.abs(this.leanY) * 2) : 0)));
      let near = smooth(0.95, 0.15, this.tl),
        tgt = clamp(this.pl, -0.6, 0.45) * smooth(1.8, 0.35, this.tl) + 0.03;
      this.pT += (tgt - this.pT) * Math.min(1, dt * (4 + 10 * near));
      let kp = lerp(1.8, 13, near);
      ((tp += auto * Iy * (kp * (this.pT - this.pitch) - 2 * Math.sqrt(kp) * 0.95 * this.q)), A || (tp -= Iy * R.loose * this.q));
      if (!A) {
        /* gas held in the air brings the front up, brake held drops it. The gas runs out of push once the nose is well up, the brake
           once it is well down. What the bike already carries off the lip comes on top. Too short a hop to matter is left alone */
        let up = this.pitch - clamp(this.pl, -0.6, 0.45),
          brk = Math.min(1, Math.max(fbk * 2.2, rbk));
        tp += Iy * smooth(0.35, 0.7, this.airT + this.tl) * (thr * (1 - brk) * R.gasUp * smooth(0.36, 0.05, up) - brk * R.brakeDown * smooth(-0.35, 0, up));
      }
    }
    let mb = m,
      push = 0;
    if (!A) {
      this.live = !0;
      /* the rider: crouches, stands up, soaks up landings and shifts forward and back. All of it pushes on the bike through the legs */
      let B = BODY,
        sit = turnIn * (this.grounded ? 1 : 0) * (I.pre ? 0 : 1),
        load = B.m * G;
      (I.pre
        ? (this.crouch = Math.min(1, this.crouch + dt * 4.5))
        : this.crouch > 0 &&
          (this.crouch > 0.25 && this.ext <= 0 && ((this.ext = 0.2), (this.extK = this.crouch), (this.pop = this.grounded)),
          (this.crouch = Math.max(0, this.crouch - dt * 9))),
        this.ext > 0 && (this.ext -= dt));
      let rest = I.pre ? -0.27 * this.crouch : this.ext > 0 ? 0.08 * this.extK : -0.07 * sit,
        F = load + lerp(B.k, B.kSeat, sit) * (this.ext > 0 ? 2.2 : 1) * (rest - this.ry) - lerp(B.c, B.cSeat, sit) * (this.ext > 0 ? 0.2 : 1) * (this.rv - v.y);
      F = clamp(F, -1.1 * load, 6 * load);
      (this.ry < B.low && (F += 9e4 * (B.low - this.ry)), this.ry > B.high && (F -= 4e4 * (this.ry - B.high)));
      this.legF = F;
      let to =
        clamp(this.leanY, -1, 1) * B.reach + (this.grounded ? (wr.on ? thr * 0.1 : 0) - (wf.on ? fbk * R.sitBack + rbk * 0.03 : 0) + turnIn * 0.07 : 0);
      this.rxv += (90 * (clamp(to, -0.32, 0.32) - this.rx) - 17.5 * this.rxv) * dt;
      this.rx += this.rxv * dt;
      /* springing up out of a preload: the push above the rider's own weight goes through feet and hands together */
      this.grounded && (tp -= (this.ext > 0 ? Math.min(F, load) + Math.max(F - load, 0) * (1 - R.pull) : Math.max(F, 0)) * this.rx);
      ((mb = m - B.m), (push = load - F));
      this.rv += (F / B.m - G) * dt;
      this.ry = clamp(this.ry + (this.rv - v.y) * dt, -0.5, 0.3);
    }
    (!A
      ? 0
      : I.pre
      ? ((this.crouch = Math.min(1, this.crouch + dt * 3.6)), this.grounded && this.crouch < 1 && (ay -= 520))
      : this.crouch > 0 &&
        (this.crouch > 0.25 && this.ext <= 0 && ((this.ext = 0.17), (this.extK = this.crouch), (this.pop = this.grounded)),
        (this.crouch = Math.max(0, this.crouch - dt * 6))),
      A && this.ext > 0 && ((this.ext -= dt), Nt > 200 && (ay += (1750 * this.extK * m) / 188)),
      (v.x += (ax / m) * dt),
      (v.y += ((ay + push) / mb) * dt),
      (v.z += (az / m) * dt),
      (p.x += v.x * dt),
      (p.y += v.y * dt),
      (p.z += v.z * dt),
      (this.q = clamp(this.q + (tp / Iy) * dt, -7, 7)),
      (this.pitch += this.q * dt));
    let latA = latF / m,
      slide = sp2 > 3 ? wrapPi(Math.atan2(v.x, v.z) - this.yaw) : 0;
    if (((this.slide = slide), (this.latA = latA), Nt > 0)) {
      ((this.r += (tyaw / 42) * dt), (this.r *= 1 - dt * (R.yaw + this.yd)), (this.yaw = wrapPi(this.yaw + this.r * dt)));
      let eq = Math.atan2(latA, Math.max(5, ay / m + G)),
        face = onFace;
      this.setup += (clamp((I.raw ?? st) + this.lean * 0.7, -1, 1) * face - this.setup) * Math.min(1, dt * (face > 0.05 ? 6 : 4));
      let lead = smooth(2, 6, sp2) * (1 - face),
        tgt = clamp(
          lerp(eq * 1.05, A ? this.tilt * 0.82 + eq * 0.2 : (this.tilt * 0.92 + eq * 0.08) * R.stand, lead) - this.lean * (A ? 0.07 : 0.1) * (1 - face) + this.setup * 0.3,
          -1.08,
          1.08,
        );
      ((this.pr += (A ? 240 * (tgt - this.roll) - 27 * this.pr : 420 * (tgt - this.roll) - 36 * this.pr) * dt), (this.roll += this.pr * dt), (this.wy *= 1 - dt * 6));
      let bad = (Math.abs(slide) > R.slide && sp2 > 5) || (this.lock && Math.abs(this.tilt) > 0.4 && !A && sp2 > 7);
      ((this.fall = bad ? this.fall + dt : Math.max(0, this.fall - dt * 2)), this.fall > R.slideT && this.crash('Washed out', 0.6), this.tuck > 0.34 && this.crash('Lost the front', 0.6));
    } else {
      /* in the air the bike keeps the spin it left with. Input swings it, letting go lets it float, and the closer the ground
         the more a computer rider pulls it straight. A person has to bring it back in time */
      let hop = smooth(0.85, 0.45, this.airT + this.tl),
        a = clamp((I.raw ?? st) + this.lean * 0.6, -1, 1),
        room = clamp((this.airT + this.tl - 0.25) / 0.6, 0, 1),
        land = A ? smooth(0.66, 0.2, this.tl) : 0,
        go = a * room * (1 - land),
        far = R.whip * (this.spec.flick || 1) ** 0.5;
      // skipping over a bump mid-corner is not a jump: stay leaned over
      let stay = this.tilt * 0.82 - this.roll,
        tail,
        k;
      if (A) {
        let held = Math.abs(a) > 0.12,
          want = held && land < 0.95 ? clamp((go * far - this.roll) * 5, -4.6, 4.6) : -this.roll * R.back,
          acc = lerp(held ? 17 : 7, 60, land);
        want = lerp(lerp(want, clamp(-this.roll * 9, -7, 7), land), clamp(stay * 9, -7, 7), hop);
        this.pr += clamp(want - this.pr, -acc * dt, acc * dt);
        this.wh += (clamp(this.roll / 1.15, -1.1, 1.1) - this.wh) * Math.min(1, dt * lerp(7, 16, land));
        ((tail = this.wh * 1.12), (k = lerp(R.swing, 60, land)));
      } else {
        /* one flowing movement: the weight of the bike goes over first, the back end swings out after it, and it comes back the
           same way. The speed always builds up and dies down, it never starts or stops at once */
        this.wg += (a * room * far - this.wg) * Math.min(1, dt * 12);
        let out = this.wg * this.roll >= 0 && Math.abs(this.wg) > Math.abs(this.roll),
          w = (out ? R.lay : R.back * (1 + 0.22 * thr)) * (this.spec.flick || 1) ** 0.5;
        this.pr += lerp(w * w * (this.wg - this.roll) - 1.84 * w * this.pr, 90 * stay - 17 * this.pr, hop) * dt;
        this.wh += (this.roll * R.tail - this.wh) * Math.min(1, dt * (out ? 9 : 15));
        ((tail = this.wh), (this.sw += ((out ? 1 : 2.6) - this.sw) * Math.min(1, dt * 7)), (k = R.swing * this.sw));
      }
      this.roll += this.pr * dt;
      this.whip = this.wh;
      let path = Math.atan2(v.x, v.z),
        ey = wrapPi(path - tail - this.yaw);
      k *= 1 - hop;
      ((this.r += (k * ey - 1.75 * Math.sqrt(k) * this.r) * dt),
        (this.yaw = wrapPi(this.yaw + this.r * dt)),
        (this.tilt = lerp(this.roll * 0.6, this.tilt, hop)),
        (this.tiltV *= hop),
        (this.maxW = Math.max(this.maxW, Math.abs(this.roll) * 0.6 + Math.abs(slide) * 0.6)));
    }
    if (this.grounded) {
      if ((!wasG || this.landT > 0) && !wasG && this.air > 0.12) {
        let vI = Math.max(0, -(this.v0y * Math.cos(slopeG) - (this.v0h || 0) * Math.sin(slopeG))),
          lim = R.sideways;
        (this.ev.push({
          t: 'land',
          v: vI,
          air: this.air,
          whip: this.maxW,
          rel,
          dist: this.dist0 ? Math.hypot(p.x - this.dist0.x, p.z - this.dist0.z) : 0,
        }),
          Math.abs(slide) > lim || Math.abs(this.roll) > lim + 0.1
            ? this.crash('Landed sideways', 0.9)
            : rel < -R.nose
              ? this.crash('Nosedived', 1)
              : rel > R.loop
                ? this.crash('Looped out', 1)
                : vI > R.flat + (t.def.open ? 5 : 0) && this.crash('Landed flat', 1));
      }
      ((this.air = 0),
        (this.airT = 0),
        (this.maxW = 0),
        wr.on && !wf.on && rel > 1.2 && this.pitch > 1.1 && this.crash('Looped out', 0.9),
        wf.on && !wr.on && rel < -1.1 && this.pitch < -0.95 && this.crash('Over the bars', 1));
    } else {
      if (wasG) {
        ((this.pT = this.pitch),
          (this.wh = A ? this.roll * 0.6 + this.setup * 0.25 : 0),
          (this.wg = this.roll),
          (this.sw = 1),
          (this.pr += this.setup * (A ? 2.2 : 0.9)),
          (this.setup = 0),
          A || (this.pr = clamp(this.pr, -3, 3)),
          this.predict(),
          (this.dist0 = { x: p.x, z: p.z }));
        let sc = Math.min(1, Math.abs(st)) * clamp(this.leanY + (I.pre ? 0.8 : 0), 0, 1);
        ((this.scr = v.y > 1.6 ? sc : 0),
          this.scr > 0.35 && ((v.y *= 1 - 0.22 * this.scr), (this.pr += st * (A ? 3 : 1.6)), this.ev.push({ t: 'scrub' })),
          this.predict(),
          this.ev.push({ t: 'jump', tl: this.tl, pop: this.ext > 0 }));
      }
      ((this.air += dt), (this.airT = this.air), (this.v0y = v.y), (this.v0h = sp2), (this.tl -= dt));
    }
    (this.bottom &&
      (this.ev.push({ t: 'bottom', v: this.bottom }),
      this.bottom > R.bottom + (t.def.open ? 5 : 0) && this.crash('Bottomed out hard', 1),
      (this.bottom = 0)),
      isFinite(p.x + p.y + p.z + this.yaw + this.pitch) || this.place(this.t.def.startAt, 0));
  }
  /* A bike turns because it is leaned over. The rider's input asks for a lean angle, the bike tips toward it with some weight,
     and only the lean it really has makes it turn. Faster means more gyro, so it tips slower. Hanging off (body lean) helps it over.
     At walking pace the bars do the work instead. Returns how hard it is turning, -1 to 1. */
  leanSteer(dt, st, v) {
    let hang = clamp(this.lean * Math.sign(st || this.tilt), -1, 1),
      max = lerp(0.62, 0.98, smooth(3, 10, v)),
      want = clamp(st + this.lean * 0.16, -1, 1) * max,
      up = Math.abs(want) < Math.abs(this.tilt) - 0.02 || want * this.tilt < 0,
      w = lerp(12.5, 8.6, smooth(6, 24, v)) * (1 + 0.14 * hang) * (up ? 1.12 : 1) * (this.spec.flick || 1);
    this.tiltV += (w * w * (want - this.tilt) - 1.84 * w * this.tiltV) * dt;
    this.tilt += this.tiltV * dt;
    let k = Math.tan(clamp(this.tilt, -1.05, 1.05)) / Math.tan(max),
      by = clamp(k, -1, 1);
    return lerp(st, Math.sign(by) * Math.abs(by) ** 0.86, smooth(2, 5.5, v));
  }
  /* The same for a person, with nothing hidden: the lean itself decides the turn, by gravity (sideways pull = g x tan of the lean).
     Full stick leans as far as the ground can just hold, so on the flat it is right on the edge: add front brake and the front tucks,
     add throttle and the back steps out. A berm holds more, so there the bike leans further. */
  leanTurn(dt, st, v, thr) {
    this.aS += ((this.aMax || this.mu * G) - this.aS) * Math.min(1, dt * 6);
    let hang = clamp(this.lean * Math.sign(st || this.tilt), -1, 1),
      max = Math.atan((0.98 * this.aS) / G) * lerp(0.6, 1, smooth(2, 6, v)),
      want = clamp(st, -1, 1) * max,
      up = Math.abs(want) < Math.abs(this.tilt) - 0.02 || want * this.tilt < 0,
      w = lerp(22, 14, smooth(5, 26, v)) * YOU.tip * (1 + 0.16 * hang) * (up ? 1.1 + 0.12 * thr : 1) * (this.spec.flick || 1);
    this.tiltV += (w * w * (want - this.tilt) - YOU.ease * w * this.tiltV) * dt;
    this.tilt += this.tiltV * dt;
    let turn = (G * Math.tan(clamp(this.tilt, -1.15, 1.15))) / Math.max(v, 1.5) / Math.max(0.05, this.rmax);
    return lerp(st, clamp(turn, -1.15, 1.15), smooth(2, 5, v));
  }
  /* input that gets the bike to a wanted amount of turn sooner: push past it while the bike is still tipping over */
  lead(want, k = LEAD) {
    let now = Math.tan(clamp(this.tilt, -1, 1)) / 1.49;
    return clamp(want + (want - now) * k - this.tiltV * 0.07 * k, -1, 1);
  }
  shift(d) {
    ((this.gear += d), (this.sh = 0.32), (this.cut = d > 0 ? 0.07 : 0), this.ev.push({ t: 'shift', d }));
  }
}

class AI {
  constructor(sim, skill, seed) {
    ((this.b = sim),
      (this.k = skill),
      (this.r = rng(seed)),
      (this.u = 0),
      (this.uT = 0),
      (this.tT = 0),
      (this.I = newInput()),
      (this.o = {}),
      (this.err = 0),
      (this.re = 0.12 + this.r() * 0.25),
      (this.stuck = 0));
  }
  think(dt, others, race) {
    let b = this.b,
      I = this.I,
      t = b.t,
      L = b.loc,
      sp = Math.hypot(b.v.x, b.v.z);
    if (L.s < 0) return ((I.thr = 0.4), (I.fb = 0), (this.stuck += dt * 3), I);
    ((this.tT -= dt),
      this.tT < 0 && ((this.tT = 1.2 + this.r() * 2.4), (this.lane = (this.r() - 0.5) * 1.7), (this.err = (this.r() - 0.5) * (1 - this.k) * 0.5)));
    let i2 = t.ix(L.s + 7 + sp * 0.5),
      k = t.K[i2],
      w = t.W[i2],
      bend = smooth(0.018, 0.05, Math.abs(k));
    bend < 0.1 ? (this.ln = 0) : this.ln || (this.ln = this.r() < 0.22 + Math.max(0, this.k) * 0.3 ? 1 : 2);
    let LN = t.line(k, w, this.ln === 1),
      u = clamp(lerp(this.lane, LN.u + this.lane * 0.25, bend), -w * 0.72, w * 0.74);
    if (others)
      for (let q of others) {
        if (q === b || (q.crashed && !1)) continue;
        let ds = ((q.loc.s - L.s + t.len * 1.5) % t.len) - t.len / 2;
        if (ds > 0.5 && ds < 7 && Math.abs(q.loc.u - L.u) < 1.5) {
          let side = L.u >= q.loc.u ? 1 : -1;
          u = clamp(q.loc.u + side * 2.1, -w * 0.8, w * 0.8);
        }
      }
    race < 9 && (u = lerp(L.u, u, clamp((race - 1.5) / 5, 0, 1)));
    let J = this.jumpAt(L.s + 2 + sp * 0.5),
      wh = this.inWhoops(L.s + 4),
      hold = J || wh || !b.grounded;
    this.uT += clamp((hold ? clamp(L.u, -w * 0.6, w * 0.6) * 0.6 + this.uT * 0.4 : u) - this.uT, -2.4 * dt, 2.4 * dt) * (hold ? 0.5 : 1);
    let Ld = Math.abs(k) > 0.03 ? 3.6 + sp * 0.42 : 6 + sp * 0.8,
      o = t.at(L.s + Ld, this.uT, this.o),
      dx = o.x - b.p.x,
      dz = o.z - b.p.z,
      e = wrapPi(Math.atan2(dx, dz) - (sp > 2 ? Math.atan2(b.v.x, b.v.z) : b.yaw)),
      rd = (2 * sp * Math.sin(e)) / Math.hypot(dx, dz);
    ((I.steer = b.grounded
      ? b.lead(clamp((-rd / Math.max(0.3, b.rmax)) * 1.08, -1, 1)) * (J && L.s > J.s ? 0.5 : 1)
      : b.airT + b.tl < 0.7
        ? I.steer
        : 0),
      J !== this.lj &&
        (J && (this.flair = J.gap > 13 && J.gap < 27 && this.r() < 0.36 ? (this.r() < 0.5 ? -1 : 1) * (0.35 + this.r() * 0.55) : 0), (this.lj = J)),
      (I.raw = b.grounded ? (J && L.s > J.s ? this.flair * 0.8 : 0) : (b.tl > 0.7 && this.flair) || 0));
    let near = t.V[t.ix(L.s + 1 + sp * 0.1)],
      fac = 0.86 + this.k * 0.15 + this.err * 0.16,
      tgt = near * lerp(1, Math.min(LN.v, 1.12), J ? 0 : bend) * (J ? 1.015 + Math.max(0, this.k) * 0.02 + this.err * 0.04 : fac),
      d = tgt - (J ? b.speed : sp);
    if (b.grounded) {
      let wide = Math.abs(L.u) > w * 0.8 && L.u * Math.sign(k || 1) > 0;
      ((I.thr = clamp(J ? d * 1.7 + 0.5 : d * 0.75 + 0.3, 0, 1) * (Math.abs(I.steer) > 0.8 && sp > 6 ? (wide ? 0.1 : 0.4) : 1)),
        (I.fb = d < -0.7 ? clamp(-d * 0.22, 0, 0.85) : 0),
        (I.rb = d < -0.4 && Math.abs(I.steer) < 0.6 ? clamp(-d * 0.15, 0, 0.5) : 0));
    } else ((I.thr = 0.25), (I.fb = I.rb = 0));
    return (
      (I.by = b.w[1].slip > 0.6 ? -0.3 : 0),
      (I.clutch = race < 0 || race < this.re ? 1 : 0),
      race < this.re && ((I.thr = clamp((b.spec.red * 0.62 - b.rpm) / 2500 + 0.2, 0, 1)), (I.fb = 1), (I.steer = 0)),
      (this.stuck = (sp < 1.2 || Math.abs(L.u) > w + 5) && race > 3 ? this.stuck + dt : 0),
      I
    );
  }
  inWhoops(s) {
    for (let w of this.b.t.whoops) if (s > w[0] && s < w[1]) return !0;
    return !1;
  }
  jumpAt(s) {
    for (let j of this.b.t.jumps) if (s > j.s - 4 && s < j.lip) return j;
    return null;
  }
}
