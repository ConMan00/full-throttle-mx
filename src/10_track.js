/* Maths helpers, the nine tracks, and the ground they are cut into */

const G = 9.81;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const lerp = (a, b, t) => a + (b - a) * t;

const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v));

const wrapPi = (a) => {
  for (; a > Math.PI;) a -= 2 * Math.PI;
  for (; a < -Math.PI;) a += 2 * Math.PI;
  return a;
};

const rng = (seed) => () => {
  ((seed |= 0), (seed = (seed + 1831565813) | 0));
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  return ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
};

function hash2(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 69069)) | 0;
  return ((h = Math.imul(h ^ (h >>> 13), 1274126177)), ((h ^ (h >>> 16)) >>> 0) / 4294967296);
}

function vnoise(x, y, s = 1) {
  let xi = Math.floor(x),
    yi = Math.floor(y),
    a = x - xi,
    b = y - yi,
    u = a * a * (3 - 2 * a),
    v = b * b * (3 - 2 * b);
  return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v);
}

function fbm(x, y, s = 1, o = 4) {
  let a = 0.5,
    r = 0,
    n = 0;
  for (let i = 0; i < o; i++) ((r += a * vnoise(x, y, s + i)), (n += a), (a *= 0.5), (x *= 2.03), (y *= 2.03));
  return r / n;
}

const TRACKS = {
  arena: {
    env: 'stadium',
    name: 'Ironwood Arena',
    kind: 'Supercross',
    blurb: 'Night race under the lights. Tight bowl turns, whoops and a big triple.',
    pts: [
      [-106, -69, 18],
      [102, -69, 13],
      [102, -43, 13],
      [-63, -43, 13],
      [-63, -16, 13],
      [102, -16, 13],
      [102, 10, 13],
      [-63, 10, 13],
      [-63, 36, 13],
      [102, 36, 15],
      [102, 66, 15],
      [-106, 66, 18],
    ],
    size: [314, 231],
    width: 6,
    /* sized for full gas, like the outdoor maps, but for a stadium's shorter straights. grow: how much the floor picture is stretched */
    fast: !0,
    grow: 1.65,
    /* its hairpins are as tight as the lanes allow */
    bend: 1,
    startAt: 6,
    hills: 0,
    blend: 2.4,
    ang: 27,
    seed: 3,
    night: !0,
    soil: 'clay',
    laps: 4,
    seq: ['', '.14 D .16 W9', '.14 T', '.14 L', '.14 X', '.14 R .22 B', '.14 U', ''],
  },
  mesa: {
    env: 'desert',
    real: !0,
    name: 'Red Mesa',
    kind: 'National',
    blurb: 'Wide and fast across the desert floor, then up onto the mesa and back down off the edge. Long straights and big jumps.',
    pts: [
      [-321, -219, 24],
      [21, -221, 26],
      [80, -134, 24],
      [209, -214, 26],
      [332, -177, 29],
      [334, 182, 35],
      [150, 212, 26],
      [193, -32, 26],
      [27, -32, 24],
      [16, 118, 24],
      [-59, 214, 26],
      [-326, 219, 34],
      [-332, 43, 30],
      [-177, 91, 22],
      [-91, -32, 22],
      [-160, -134, 22],
      [-332, -96, 24],
    ],
    size: [800, 625],
    width: 8,
    startAt: 95,
    hills: 5,
    /* the last number makes a hill flat on top, with steep sides */
    land: [
      [230, 160, 16, 160, 120, 2.2],
      [-332, 134, 9, 91, 91],
      [86, -150, -3, 86, 54],
      [-96, 96, -4, 80, 70],
    ],
    blend: 14,
    ang: 23,
    seed: 11,
    soil: 'desert',
    laps: 2,
    big: 1.3,
    yards: [
      [-96, -276, 360, 28, 'pits'],
      [-380, 21, 30, 220, 'cars'],
    ],
    seq: [
      '',
      '',
      '.20 B',
      '',
      '.40 L',
      '.20 D',
      '',
      '.20 S',
      '.22 B',
      '.18 U',
      '.40 T',
      '',
      '.20 S',
      '.20 R',
      '',
      '.22 B',
      '',
      '',
    ],
  },
  timber: {
    env: 'forest',
    real: !0,
    level: !0,
    name: 'Timberline',
    kind: 'National',
    blurb: 'A track cut through a mountain forest. A hard climb between the pines, dark soft dirt, and a fast run back down.',
    pts: [
      [-232, -270, 28],
      [114, -270, 26],
      [167, -198, 25],
      [34, -163, 24],
      [57, -91, 24],
      [266, -118, 30],
      [289, 61, 32],
      [141, 15, 24],
      [95, 95, 24],
      [251, 179, 28],
      [175, 274, 30],
      [-65, 232, 32],
      [-38, 99, 25],
      [-118, -42, 24],
      [-243, 42, 25],
      [-312, -110, 36],
    ],
    size: [760, 690],
    width: 8,
    startAt: 90,
    hills: 8,
    land: [
      [200, 120, 25, 170, 150],
      [-215, -40, 11, 100, 95],
      [20, -20, -6, 90, 80],
      [-60, 215, 6, 90, 70],
    ],
    blend: 14,
    ang: 23,
    seed: 27,
    soil: 'desert',
    laps: 2,
    yards: [
      [-60, -324, 350, 28, 'pits'],
      [346, -30, 28, 220, 'cars'],
    ],
    seq: [
      '',
      '',
      '',
      '',
      '.30 L',
      '.16 U',
      '',
      '',
      '.16 S',
      '',
      '.34 D',
      '',
      '.20 B',
      '',
      '.18 R',
      '.24 T',
      '',
    ],
  },
  colossus: {
    env: 'stadium',
    name: 'Colossus Stadium',
    kind: 'Supercross',
    blurb: 'Our biggest stadium. Diagonal lanes, a sweeping centre section and triples you feel in your stomach.',
    pts: [
      [-147, -108, 20],
      [147, -108, 20],
      [147, -30, 16],
      [12, -69, 16],
      [-90, -69, 15],
      [-90, -39, 15],
      [60, -12, 21],
      [147, 9, 16],
      [147, 105, 20],
      [90, 105, 15],
      [90, 42, 15],
      [30, 42, 15],
      [30, 105, 15],
      [-45, 105, 15],
      [-45, 33, 15],
      [-96, 15, 15],
      [-96, 105, 15],
      [-147, 105, 15],
    ],
    size: [393, 309],
    width: 6.4,
    /* sized for full gas, like the outdoor maps, but for a stadium's shorter straights. grow: how much the floor picture is stretched */
    fast: !0,
    grow: 1.5,
    startAt: 8,
    hills: 0,
    blend: 2.4,
    ang: 27,
    seed: 5,
    night: !0,
    soil: 'clay',
    laps: 3,
    seq: ['', '', '.14 T', '.20 W11', '.14 L .24 D', '.14 Y4', '', '', '', '', '.8 V3', '', '', '.10 Y3', '', '.14 X .24 B'],
  },
  dunes: {
    env: 'coast',
    real: !0,
    name: 'Dune Point',
    kind: 'National',
    blurb: 'A beach race by the ocean. Up and over the dunes, through the palms, then flat out along the sand.',
    pts: [
      [-304, -208, 34],
      [96, -224, 30],
      [176, -152, 28],
      [304, -179, 32],
      [314, 35, 38],
      [179, -29, 28],
      [96, -99, 28],
      [-51, -83, 28],
      [-16, 32, 30],
      [160, 93, 32],
      [237, 173, 30],
      [96, 218, 32],
      [-64, 144, 30],
      [-163, 0, 28],
      [-240, 96, 28],
      [-195, 214, 28],
      [-312, 202, 32],
    ],
    size: [760, 590],
    width: 8,
    startAt: 95,
    hills: 6,
    land: [
      [-70, 70, 9, 70, 150],
      [260, -60, 10, 60, 120],
      [-250, -20, 8, 95, 60],
      [70, -150, -3, 90, 50],
    ],
    /* where the beach starts to run down into the sea */
    shore: 222,
    blend: 14,
    ang: 23,
    seed: 41,
    soil: 'sand',
    laps: 2,
    big: 1.25,
    yards: [
      [-90, -270, 350, 28, 'pits'],
      [361, -80, 26, 200, 'cars'],
    ],
    seq: [
      '',
      '',
      '',
      '.18 S',
      '',
      '',
      '.16 D',
      '',
      '.32 L',
      '',
      '',
      '.28 U',
      '.20 T',
      '',
      '',
      '',
      '.20 X .44 L .44 D',
      '',
    ],
  },
  quarry: {
    env: 'quarry',
    /* the brow before a slow turn, rounded off: x, z, how far around it */
    ease: [[232, -67, 60], [140, 70, 60]],
    real: !0,
    name: 'Copper Pit',
    kind: 'National',
    blurb: 'An old open mine. Down into the pit, across the bottom, and back up over the terraces the diggers left behind.',
    pts: [
      [-272, -240, 30],
      [195, -240, 28],
      [266, -147, 30],
      [75, -157, 25],
      [75, -80, 25],
      [266, -64, 30],
      [266, 99, 30],
      [131, 67, 24],
      [90, -4, 24],
      [-64, -112, 28],
      [-179, -96, 28],
      [-96, 35, 28],
      [48, 144, 28],
      [240, 189, 26],
      [195, 258, 26],
      [-96, 243, 30],
      [-160, 131, 28],
      [-272, 163, 34],
    ],
    size: [700, 650],
    width: 8,
    startAt: 95,
    hills: 6,
    land: [
      [30, -20, -13, 170, 120, 2],
      [-260, 60, 10, 110, 130, 2],
      [230, 200, 9, 120, 80, 2],
    ],
    /* the ground goes up in steps this high */
    terrace: 4,
    blend: 13,
    ang: 24,
    seed: 63,
    soil: 'desert',
    laps: 2,
    big: 1.4,
    yards: [
      [-70, -298, 350, 28, 'pits'],
      [324, 20, 26, 200, 'cars'],
    ],
    seq: [
      '',
      '',
      '.22 S',
      '',
      '.32 U',
      '.20 D',
      '',
      '',
      '.20 X',
      '',
      '.20 B',
      '.28 T',
      '.24 R',
      '',
      '.36 L .44 S',
      '',
      '',
      '.30 B .46 L',
      '',
    ],
  },
  /* `real` maps are shaped like a real outdoor national: proper hills, a dirt track worn wide, ruts in the turns, braking bumps
     before them and choppy ground after them, banks along the edge and a race village. Size rules follow the FIM motocross
     standards: 80 to 120 m from the gate to the first turn with no jump in between, rolling waves 8 to 10 m
     apart and no whoops. */
  clover: {
    env: 'meadow',
    real: !0,
    name: 'Clover Ridge',
    kind: 'National',
    blurb: 'Farmland national on a big hill. A steep climb, a long downhill, deep ruts and braking bumps you have to stand up for.',
    pts: [
      [-275, -225, 24],
      [40, -225, 26],
      [46, -150, 22],
      [-125, -152, 24],
      [-120, -72, 24],
      [85, -78, 30],
      [165, -185, 26],
      [290, -178, 30],
      [295, 62, 30],
      [92, 18, 26],
      [80, 128, 26],
      [240, 165, 24],
      [225, 238, 26],
      [-55, 230, 30],
      [-78, 95, 28],
      [-285, 122, 34],
      [-222, -8, 40],
      [-290, -112, 40],
    ],
    size: [700, 600],
    width: 8,
    startAt: 112,
    hills: 5,
    /* the big shapes of the land: x, z, height, how wide each way */
    land: [
      [165, 145, 30, 130, 95],
      [-225, 110, 14, 88, 85],
      [292, -60, 7, 65, 72],
      [-10, -40, -4, 92, 66],
      [0, 350, 22, 380, 85],
    ],
    blend: 15,
    ang: 24,
    seed: 88,
    soil: 'desert',
    laps: 2,
    big: 1.4,
    /* flat ground beside the track: the race village and the car park */
    yards: [
      [-90, -276, 360, 28, 'pits'],
      [-332, 0, 30, 240, 'cars'],
    ],
    /* one line for each straight: '.14' is a run of 14 m, then what is built there */
    seq: [
      '',
      '',
      '.20 B',
      '',
      '.34 L',
      '.18 S',
      '',
      '.20 T',
      '.16 X',
      '',
      '.22 D',
      '',
      '.22 R .36 L',
      '',
      '.24 U',
      '',
      '',
      '',
      '',
    ],
  },
  frost: {
    ease: [[60, 236, 70]],
    env: 'snow',
    real: !0,
    level: !0,
    name: 'Whiteout Pass',
    kind: 'National',
    blurb: 'A ski hill in winter. Switchbacks up through the pines, over the summit, then a long run back down between the snow banks.',
    pts: [
      [260, -235, 26],
      [-60, -235, 28],
      [-110, -150, 28],
      [-265, -165, 30],
      [-275, -50, 28],
      [-120, -40, 26],
      [-125, 42, 26],
      [-285, 47, 28],
      [-285, 132, 28],
      [-95, 140, 28],
      [-60, 240, 30],
      [100, 235, 30],
      [60, 110, 28],
      [-20, 30, 28],
      [40, -75, 28],
      [170, -20, 30],
      [175, 110, 30],
      [270, 215, 34],
      [275, -20, 40],
      [225, -130, 30],
    ],
    size: [675, 625],
    width: 8,
    startAt: 90,
    hills: 6,
    /* a chairlift, from its bottom station to the top one */
    lift: [90, 30, -200, 215],
    land: [
      [-190, 200, 38, 190, 150],
      [250, 150, 10, 80, 85],
      [40, -60, -4, 90, 70],
    ],
    blend: 14,
    ang: 23,
    seed: 19,
    soil: 'snow',
    laps: 2,
    big: 1.1,
    yards: [
      [90, -290, 360, 28, 'pits'],
      [318, 60, 28, 220, 'cars'],
    ],
    seq: [
      '',
      '',
      '.20 T',
      '',
      '.20 D',
      '',
      '.22 B',
      '',
      '.18 X',
      '',
      '.18 S',
      '',
      '',
      '',
      '.18 R',
      '.20 B',
      '',
      '.36 L',
      '.20 U',
      '',
      '',
    ],
  },
  freestyle: {
    env: 'desert',
    real: !0,
    name: 'Big Air Park',
    kind: 'Freestyle park',
    open: !0,
    /* always the same layout: these jumps only work in this order and direction */
    fmx: !0,
    blurb: 'A freestyle park in the desert, built for tricks. Every jump is huge. Hold it wide open, and save something for the big one: over three seconds in the air.',
    pts: [
      [-290, -230, 34],
      [290, -230, 34],
      [290, -80, 34],
      [-190, -80, 34],
      [-190, 70, 34],
      [290, 70, 34],
      [290, 230, 34],
      [-290, 230, 34],
    ],
    size: [775, 625],
    width: 10.5,
    startAt: 60,
    hills: 2,
    land: [
      [0, 420, 16, 420, 110],
      [0, -420, 10, 420, 80],
    ],
    level: !0,
    blend: 15,
    ang: 24,
    seed: 77,
    soil: 'desert',
    laps: 3,
    big: 1.5,
    yards: [
      [-60, -286, 360, 28, 'pits'],
      [356, 0, 26, 200, 'cars'],
    ],
    seq: ['.150 F0 .110 F1', '', '.100 F2 .90 F3', '', '.100 F4 .90 F5', '', '.150 F6', '.110 F7'],
    /* the big ramps: speed at the lip in m/s with the gas held, lip angle, and how round the ramp is (radius in m) */
    kicks: [
      [25, 24.5, 55],
      [27.5, 19, 58],
      [26.5, 22, 52],
      [27, 22.5, 52],
      [26.5, 24, 50],
      [26.5, 25, 50],
      [27.5, 37, 48],
      [27.5, 25, 50],
    ],
  },
  compound: {
    env: 'meadow',
    real: !0,
    name: 'The Compound',
    kind: 'Free ride park',
    open: !0,
    blurb: 'A private ride park with no lap timer pressure. Ride the big loop, or cut across the field and send the ramps. They get bigger from one side to the other.',
    pts: [
      [-285, -225, 32],
      [70, -235, 30],
      [120, -190, 30],
      [285, -222, 34],
      [300, -25, 38],
      [262, 60, 34],
      [298, 222, 34],
      [70, 236, 30],
      [0, 198, 30],
      [-285, 228, 36],
      [-300, 70, 36],
      [-262, -40, 36],
    ],
    size: [700, 600],
    width: 8,
    startAt: 112,
    hills: 4,
    land: [
      [0, 380, 16, 420, 110],
      [340, -60, 9, 90, 120],
      [-350, 40, 8, 95, 130],
    ],
    blend: 15,
    ang: 24,
    seed: 52,
    soil: 'desert',
    laps: 3,
    big: 1.5,
    yards: [
      [-90, -280, 340, 26, 'pits'],
    ],
    seq: ['', '', '.20 D', '.20 B', '.20 T', '.20 L', '.20 S', '.20 L', '.20 X', '.20 R', '', '.20 U'],
    /* ramps in the field: x, z, direction, height, gap, half width, kind, how drawn out the ramp is. Sized for full gas with a 60 m run-up. Each lane has 100 m of run-up and is ridden one way */
    park: [
      [-215, -26, 0, 2, 22, 5.5, 'B', 7.8],
      [-155, 30, Math.PI, 2.4, 28, 5.5, 'D', 6.4],
      [-95, -35, 0, 3, 34, 6, 'B', 5.3],
      [-35, 40, Math.PI, 3.6, 40, 6, 'D', 4.5],
      [25, -44, 0, 4.3, 46, 6.5, 'B', 3.8],
      [90, 50, Math.PI, 5.2, 52, 7, 'D', 3.24],
      [160, -55, 0, 6, 58, 7.5, 'B', 2.8],
    ],
  },
};

const DS = 0.25;

const CELL = 0.5;

/* how sharp the turns are: share of the radius drawn in the map, and the least and most it may be, outdoors and in the stadiums */
const BEND = { out: [0.58, 13.5, 20], in: [0.76, 10, 14] };

for (let k in TRACKS) TRACKS[k].size = TRACKS[k].size.map((v) => Math.ceil(v / 25) * 25);

class Track {
  constructor(id, layout = 'std', seed = 1) {
    let d = TRACKS[id];
    d.fmx && ((layout = 'std'), (seed = 1));
    ((this.id = id),
      (this.layout = layout),
      (layout === 'rev' || (layout === 'mix' && seed % 2)) &&
        (d = Object.assign({}, d, { pts: [d.pts[1], d.pts[0], ...d.pts.slice(2).reverse()], rev: !0 })),
      (this.def = d),
      this.path(d),
      this.ground(d));
    let st = this.findStraights(),
      seq =
        !d.rev && layout === 'std' && d.seq
          ? d.seq.map((l) => l.split(' ').filter(Boolean))
          : this.deal(d, st, layout === 'mix' ? seed * 31 + 7 : d.seed * 13 + (d.rev ? 5 : 1));
    let big = d.real || d.fast;
    for (let k = 0; k < 14; k++) {
      (this.features(d, seq), this.profile());
      let ok = !0;
      for (let j of this.jumps)
        if (!(big && j.type === 'S') && j.type !== 'F' && this.V[this.ix(j.lip - 0.6)] < j.v - 0.35) {
          let l = seq[j.si],
            v = parseFloat(l[j.ti].slice(1)) - 2;
          if (big) {
            ((v = (parseFloat(l[j.ti].slice(1)) || 0) - 2), (l[j.ti] = v < -14 ? 'S' : l[j.ti][0] + v), (ok = !1));
            continue;
          }
          ((l[j.ti] = v < 7 ? 'S' : l[j.ti][0] === 'T' && v < 17 ? 'D' + v : l[j.ti][0] + v), (ok = !1));
        }
      if (ok) break;
    }
    ((this.seq = seq), this.field(d));
  }
  ground(d) {
    let N = this.N,
      nat = (x, z) =>
        d.land
          ? this.hills(d, x, z)
          : d.env === 'coast'
          ? (Math.sin(x * 0.022 + fbm(x * 8e-3, z * 8e-3, 41, 3) * 7) * 0.5 + fbm(x * 0.012 + 9, z * 0.012, d.seed, 3) * 1.4 - 0.7) * d.hills -
            smooth(120, 215, z) * 15 +
            (fbm(x * 0.06, z * 0.06, 50, 2) - 0.5) * 0.7
          : d.env === 'quarry'
            ? (() => {
                let v = fbm(x * 75e-4 + 11, z * 75e-4 + 5, d.seed, 3) * 5.2,
                  f = Math.floor(v),
                  t = v - f;
                return ((f + smooth(0.4, 0.6, t)) / 5.2 - 0.5) * d.hills * 2.1 + (fbm(x * 0.09, z * 0.09, 3, 2) - 0.5) * 0.8;
              })()
            : d.hills
              ? (fbm(x * 85e-4 + 40, z * 85e-4 + 40, d.seed, 4) - 0.5) * d.hills * 2 + (fbm(x * 0.05, z * 0.05, d.seed + 9, 3) - 0.5) * 1.1
              : 0;
    this.nat = nat;
    let B = new Float64Array(N);
    for (let i = 0; i < N; i++) B[i] = nat(this.X[i], this.Z[i]);
    this.B = d.land ? this.blur(B, 20, 3) : this.blur(B, 26, 3);
    /* brows where bikes brake hard, made longer and rounder */
    if (d.ease) {
      let far = this.blur(this.B, 70, 3);
      for (let [x, z, r] of d.ease) for (let i = 0; i < N; i++) this.B[i] = lerp(this.B[i], far[i], 1 - smooth(r * 0.45, r, Math.hypot(this.X[i] - x, this.Z[i] - z)));
    }
    /* a level piece of ground for the gate */
    if (d.level)
      for (let i = 0, b0 = this.B[0], B1 = this.B.slice(); i < N; i++) this.B[i] = lerp(b0, B1[i], smooth(12, 62, Math.min(i, N - i) * this.ds));
    /* swells: long natural rolls the whole track goes over */
    for (let [at, h, l] of (!d.rev && d.swells) || [])
      for (let x = -l / 2; x < l / 2; x += this.ds) this.B[this.ix(at + x)] += h * Math.cos((Math.PI * x) / l) ** 2;
  }
  hills(d, x, z) {
    let y = (fbm(x * 0.011 + 40, z * 0.011 + 40, d.seed, 3) - 0.5) * d.hills * 2 + (fbm(x * 0.06, z * 0.06, d.seed + 9, 2) - 0.5) * 0.7;
    for (let [a, b, h, rx, rz, p = 1] of d.land) y += h * Math.exp(-((((x - a) / rx) ** 2 + ((z - b) / rz) ** 2) ** p));
    if (d.terrace) {
      let v = y / d.terrace,
        f = Math.floor(v);
      y = lerp(y, (f + smooth(0.2, 0.8, v - f)) * d.terrace, 0.8);
    }
    return d.shore ? Math.max(y, -5) - smooth(d.shore, d.shore + 90, z) * 15 : y;
  }
  /* how much a spot belongs to one of the yards, 0 to 1 */
  yard(x, z) {
    let m = 0;
    for (let [a, b, w, l] of this.def.yards || []) {
      let e = Math.max(Math.abs(x - a) - w / 2, Math.abs(z - b) - l / 2) + (vnoise(x * 0.12, z * 0.12, 21) - 0.5) * 5;
      m = Math.max(m, 1 - smooth(-3, 4, e));
    }
    return m;
  }
  findStraights() {
    let N = this.N,
      ds = this.ds,
      st = [],
      i = 0;
    for (; i < N;) {
      if (Math.abs(this.K[i]) < 0.012) {
        let j = i;
        for (; j < N && Math.abs(this.K[j]) < 0.012;) j++;
        ((j - i) * ds > 12 && st.push([i * ds, j * ds]), (i = j));
      }
      i++;
    }
    return (this.straights = st);
  }
  deal(d, st, seed) {
    let R = rng(seed),
      sx = d.kind === 'Supercross',
      b = d.big || 1,
      big = d.real || d.fast,
      ri = (a, c) => Math.round(a + R() * (c - a)),
      last = '',
      whoops = 0,
      bigs = 0;
    return st.map(([a, e], si) => {
      let out = [],
        s = si ? ri(d.fast ? 13 : sx ? 5 : d.real ? 18 : 8, d.fast ? 18 : sx ? 9 : d.real ? 27 : 18) : sx ? 60 : 84,
        L = e - a;
      /* real maps: no jump before the first turn, and room to land and brake on the ground before every other one */
      if (L < 24 || (big && !si)) return out;
      /* the short straights of a stadium: a few small bumps, or nothing */
      if (d.fast && L < 66) return L > 34 && R() < 0.75 ? ['.10', (R() < 0.5 ? 'Y' : 'V') + Math.min(5, Math.floor((L - 14) / 9))] : out;
      out.push('.' + s);
      for (let k = 0; k < 9; k++) {
        let room = L - s;
        if (room < 15) break;
        let run = si ? s : 60,
          opt = [
            ['S', 11, sx ? 1.1 : 0.8],
            ['R' + ri(3, 5), 34, sx ? 1.2 : 0.5],
          ],
          D = sx ? ri(8, 13) : ri(12, d.real ? 20 : 19 * b);
        opt.push(['D' + D, 13 + D + 8, 2]);
        let Bt = sx ? ri(8, 15) : ri(13, 24 * b);
        opt.push(['B' + Bt, 14 + Bt + 9, 2]);
        let T = sx ? ri(18, 25) : ri(20, d.real ? 25 : 28 * b);
        run > 14 && opt.push(['T' + T, 16 + T + 10, 2.4]);
        let Up = sx ? ri(8, 11) : ri(12, 18 * b);
        (opt.push(['U' + Up, 14 + Up + 12, 1.4]), d.real ? opt.push(['V' + ri(3, 4), 38, 1], ['Y3', 28, 1]) : whoops < (sx ? 2 : 1) && room > 40 && opt.push(['W' + ri(8, 12), 42, sx ? 2 : 1]));
        /* on real maps only the kind is dealt, the size comes from the run-up. At most two big ones a lap */
        if (d.fast)
          opt = [
            ['L', 66, bigs < 1 && L > 90 ? 4 : 0],
            ['B', 56, 1.6],
            ['D', 54, 1.8],
            ['T', 60, 1.6],
            ['U', 58, 1.3],
            ['X', 72, 1.2],
            ['S', 48, 1.2],
            ['R', 58, 1.5],
            ['W' + ri(8, 12), 56, whoops ? 0 : 1.6],
          ];
        else if (d.real)
          opt = [
            ['L', 104, bigs < 2 ? 5 : 0],
            ['B', 84, 1.6],
            ['D', 82, 1.8],
            ['T', 88, 1.6],
            ['U', 86, 1.3],
            ['X', 96, 1.5],
            ['S', 78, 1.2],
            ['R', 80, 1.3],
          ];
        let fit = opt.filter((o) => o[1] < room + (big ? 6 : -4) && o[0][0] !== last);
        if (!fit.length) break;
        let w = R() * fit.reduce((q, o) => q + o[2], 0),
          p = fit[0];
        for (let o of fit)
          if (((w -= o[2]), w <= 0)) {
            p = o;
            break;
          }
        (out.push(p[0]), (last = p[0][0]), last === 'W' && whoops++, last === 'L' && bigs++);
        let gap = ri(d.fast ? 20 : sx ? 5 : d.real ? 38 : 11, d.fast ? 28 : sx ? 11 : d.real ? 52 : 20);
        (out.push('.' + gap), (s += (d.real ? p[1] - 34 : d.fast ? p[1] - 20 : p[1]) + gap));
      }
      return out;
    });
  }
  path(d) {
    let P = d.pts,
      n = P.length,
      raw = [];
    for (let i = 0; i < n; i++) {
      let a = P[(i + n - 1) % n],
        b = P[i],
        c = P[(i + 1) % n],
        ux = a[0] - b[0],
        uz = a[1] - b[1],
        vx = c[0] - b[0],
        vz = c[1] - b[1],
        lu = Math.hypot(ux, uz),
        lv = Math.hypot(vx, vz);
      ((ux /= lu), (uz /= lu), (vx /= lv), (vz /= lv));
      let half = Math.acos(clamp(ux * vx + uz * vz, -1, 1)) / 2,
        t = Math.min(this.sharp(b[2], d) / Math.tan(half), lu * 0.5, lv * 0.5),
        r = t * Math.tan(half),
        bx = ux + vx,
        bz = uz + vz,
        bl = Math.hypot(bx, bz),
        dist = r / Math.sin(half),
        cx = b[0] + (bx / bl) * dist,
        cz = b[1] + (bz / bl) * dist,
        a0 = Math.atan2(b[1] + uz * t - cz, b[0] + ux * t - cx),
        da = wrapPi(Math.atan2(b[1] + vz * t - cz, b[0] + vx * t - cx) - a0),
        m = Math.max(6, Math.ceil((Math.abs(da) * r) / 0.4));
      for (let k = 0; k <= m; k++) raw.push([cx + Math.cos(a0 + (da * k) / m) * r, cz + Math.sin(a0 + (da * k) / m) * r]);
    }
    let L = 0,
      acc = [0];
    for (let i = 1; i <= raw.length; i++) {
      let p = raw[i - 1],
        q = raw[i % raw.length];
      ((L += Math.hypot(q[0] - p[0], q[1] - p[1])), acc.push(L));
    }
    let N = (this.N = Math.round(L / DS));
    ((this.ds = L / N), (this.len = L));
    let X = new Float64Array(N),
      Z = new Float64Array(N);
    for (let i = 0, j = 0; i < N; i++) {
      let s = i * this.ds;
      for (; acc[j + 1] < s;) j++;
      let f = (s - acc[j]) / (acc[j + 1] - acc[j] || 1),
        p = raw[j],
        q = raw[(j + 1) % raw.length];
      ((X[i] = lerp(p[0], q[0], f)), (Z[i] = lerp(p[1], q[1], f)));
    }
    let off = Math.round((d.pts[0][2] + d.startAt) / this.ds),
      X2 = new Float64Array(N),
      Z2 = new Float64Array(N);
    for (let i = 0; i < N; i++) ((X2[i] = X[(i + off) % N]), (Z2[i] = Z[(i + off) % N]));
    ((this.X = this.blur(X2, 6, 3)), (this.Z = this.blur(Z2, 6, 3)));
    let yaw = (this.yaw = new Float64Array(N)),
      K = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let a = (i + N - 1) % N,
        b = (i + 1) % N;
      yaw[i] = Math.atan2(this.X[b] - this.X[a], this.Z[b] - this.Z[a]);
    }
    for (let i = 0; i < N; i++) K[i] = wrapPi(yaw[(i + 4) % N] - yaw[(i + N - 4) % N]) / (8 * this.ds);
    ((this.K = this.blur(K, 8, 2)), (this.W = new Float64Array(N).fill(d.width)));
    for (let i = 0; i < N; i++) {
      let s = i * this.ds,
        t = s > L / 2 ? s - L : s;
      this.W[i] = d.real
        ? d.width * (0.92 + 0.34 * vnoise(s * 0.021, 3.7, d.seed)) + 6.5 * smooth(-16, -7, t) * (1 - smooth(8, 92, t))
        : d.width + 4.6 * smooth(-14, -6, t) * (1 - smooth(10, 46, t));
    }
    {
      /* every turn is the same width, a little wider than the lane, so it stays a turn and not an open field */
      let a = new Float64Array(N);
      for (let i = 0; i < N; i++) a[i] = smooth(0.01, 0.04, Math.abs(this.K[i]));
      let b = this.blur(a, Math.round(4 / this.ds), 2);
      for (let i = 0; i < N; i++) this.W[i] = lerp(this.W[i], d.width + 0.6, b[i]);
    }
    this.W = this.blur(this.W, 10, 2);
  }
  sharp(r, d) {
    let [k, lo, hi] = d.real ? BEND.out : BEND.in;
    return clamp(r * (d.bend || k), Math.min(lo, r), hi);
  }
  blur(A, r, p) {
    let N = A.length,
      a = Float64Array.from(A);
    for (let k = 0; k < p; k++) {
      let o = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        let s = 0;
        for (let j = -r; j <= r; j++) s += a[(i + j + N) % N];
        o[i] = s / (2 * r + 1);
      }
      a = o;
    }
    return a;
  }
  features(d, seq) {
    let N = this.N,
      ds = this.ds,
      f = (this.F = new Float64Array(N));
    ((this.jumps = []), (this.whoops = []));
    let st = this.straights,
      big = d.real || d.fast,
      si = 0,
      ti = 0,
      put = (s, fn, len) => {
        for (let k = Math.ceil(s / ds); k * ds < s + len; k++) f[(k + N) % N] = Math.max(f[(k + N) % N], fn(k * ds - s));
      },
      tan = Math.tan((d.ang * Math.PI) / 180),
      P = 1.7,
      face = (h) => (P * h) / tan,
      /* Real maps: every jump is made for full speed. A 250 that carries its speed through the turn and holds the gas open comes down
         at the start of the landing, and a 450 further down the same slope. After it there is room to brake for the next turn */
      sx = !!d.fast,
      out = sx ? 145 : 195,
      room = sx ? 30 : 50,
      from = [0, out],
      climb = (s) => this.B[this.ix(s)] - this.B[this.ix(from[0])],
      /* going down helps a bike at full speed much less than going up costs it */
      held = (s) => Math.sqrt(clamp(from[1] + (sx ? 9 : 6) * (s - from[0]) - climb(s) * (climb(s) > 0 ? 14 : 5), sx ? 100 : 150, sx ? 680 : 820)),
      need = (lip, a, dh, D, type) => {
        let B = this.B,
          bl = B[this.ix(lip)],
          a2 = Math.atan((Math.tan(a) + (bl - B[this.ix(lip - 4)]) / 4) * 0.87),
          dh2 = dh + B[this.ix(lip + D - 1)] - bl;
        return Math.sqrt((G * D * D) / (2 * Math.cos(a2) ** 2 * Math.max(0.6, D * Math.tan(a2) * 0.96 - dh2))) * (type === 'B' || type === 'L' ? 0.92 : 0.96);
      },
      /* The kinds of jump on real maps, so that no two in a row ride the same.
         h ramp, hl landing (both grow with the gap), deck: ground the ramp stands on, dn: length of the landing slope,
         on: how far past the start of the landing the full gas rider comes down, k: ramp angles to try, steepest first */
      KIND = {
        /* the big one: a tabletop with a long landing slope */
        L: { h: [1.25, 0.055], hl: [1.25, 0.055], dn: (y) => y * 4.6 + 4, on: 5, far: 50, k: [1, 0.84, 0.72, 0.62] },
        /* tabletop with a short, steep back side */
        B: { h: [1.25, 0.05], hl: [1.2, 0.045], dn: (y) => y * 4.4 + 4.5, on: 3, far: 46, k: [1, 0.84, 0.7, 0.58, 0.5] },
        /* open double: nothing in between */
        D: { h: [1.2, 0.055], hl: [1.2, 0.05], dn: (y) => y * 4.8 + 4.5, on: 3, far: 34, k: [0.92, 0.8, 0.68, 0.58, 0.5], back: 11 },
        /* triple: open, with one or two smaller humps in the hole */
        T: { h: [1.6, 0.043], hl: [1.5, 0.043], dn: (y) => y * 4.8 + 4.5, on: 4, far: 34, k: [0.9, 0.78, 0.66, 0.56], back: 11 },
        /* step-up: onto a bank that stays high for a while and then runs out */
        U: { h: [1.6, 0.02], hl: [1.9, 0.035], dn: () => 30, on: 2, far: 30, k: [1, 0.84, 0.7, 0.58], back: 12 },
        /* step-down: off a raised deck to a low landing */
        X: { h: [0.9, 0.02], hl: [1.1, 0.012], dn: (y) => y * 6 + 5, on: 9, far: 32, k: [0.8, 0.66, 0.54], back: 6, deck: 1.3 },
        /* single: one ramp, land on the flat */
        S: { h: [1.25, 0], hl: [0, 0], dn: () => 6, on: 0, far: 44, k: [0.5] },
        /* rhythm: four humps in a row. Full gas clears the second one, a slower rider takes them one by one */
        R: { h: [1.3, 0], hl: [1.15, 0], dn: (y) => y * 4 + 1, on: 2, far: 34, k: [0.66, 0.56, 0.47], back: 6 },
      },
      fitted = (s, e, type, less) => {
        let K = KIND[type],
          deck = K.deck || 0,
          s0 = deck ? s + 34 : s,
          long = !1;
        /* a step-down on ground that already falls away drops too far to be cleared */
        if (type === 'X' && this.B[this.ix(s)] - this.B[this.ix(s + 75)] > 3) return fitted(s, e, 'T', less);
        /* a short straight gets a flatter ramp, which throws the bike less far */
        for (let k of K.k) {
          let ang = (d.ang * k * Math.PI) / 180,
            m = K.k.length > 1 ? lerp(1, k, 0.7) : 1,
            of = (g) => [(K.h[0] + K.h[1] * g) * m, (K.hl[0] + K.hl[1] * g) * m],
            best = 0;
          for (let gap = sx ? 7 : 12; gap <= 66; gap += 0.5) {
            let [h, hl] = of(gap),
              lip = s0 + (P * h) / Math.tan(ang);
            if (need(lip, ang, hl * 0.6 - h - deck, gap + K.on, type) > held(lip)) break;
            best = gap;
          }
          if (!best) continue;
          /* too long to leave open: try a flatter ramp, and after that make it a tabletop */
          if (best > K.far) {
            long = !0;
            if ((type !== 'B' && type !== 'L') || k !== K.k[K.k.length - 1]) continue;
            best = K.far;
          }
          let gap = Math.max(sx ? 7 : 10, best + less),
            [h, hl] = of(gap),
            up = (P * h) / Math.tan(ang),
            lip = s0 + up,
            land = lip + gap,
            /* a jump that follows another one is reached much faster, by some bikes more than others: a longer landing and more room to brake */
            next = from[0] > this.straights[si][0] + 5,
            dn = K.dn(hl) * (next && hl && type !== 'U' ? 1.35 : 1) + (hl && type !== 'U' ? -less + clamp(this.B[this.ix(land)] - this.B[this.ix(lip)], 0, 2.5) * 2.5 : 0),
            stop = Math.max(0, held(lip) ** 2 - (sx ? 420 : 560)) * 0.065,
            end = land + (type === 'R' ? gap / 2 + 7 : dn);
          /* a fast rider lands about 10 m down the slope and needs 40 m more to slow down */
          if (Math.max(end + (type === 'R' ? room * 0.7 : room * 0.28), land + (type === 'S' ? room * 0.84 : room)) + stop > e) continue;
          if (deck) (put(s, (x) => deck * smooth(0, 30, x), 34), put(s0, () => deck, up), put(lip, (x) => deck * Math.pow(1 - x / 5, 2), 5));
          put(s0, (x) => deck + h * Math.pow(x / up, P), up);
          if (type === 'B' || type === 'L') put(lip, (x) => lerp(h, hl, x / gap), gap);
          else {
            put(lip, (x) => h * Math.pow(1 - x / 4, 2), 4);
            K.back && put(land - K.back, (x) => hl * Math.sin((Math.PI * x) / K.back / 2), K.back);
          }
          let hump = (at, y, w) => put(at - w / 2, (x) => y * Math.sin((Math.PI * x) / w) ** 2, w);
          if (type === 'T') for (let q = 1, n = gap > 30 ? 2 : 1; q <= n; q++) hump(lip + ((gap - 4) * q) / (n + 1), h * 0.6, 8);
          if (type === 'R') (hump(lip + gap / 2, 1.05, 10), hump(land + gap / 2, 0.8, 11));
          if (type === 'U') put(land, (x) => hl * (1 - smooth(13, 30, x)), 30);
          else if (hl) put(land, (x) => hl * Math.pow(1 - x / dn, 1.35), dn);
          let fast = held(lip) * (type === 'R' || type === 'X' ? 0.84 : 0.93);
          from = [end + 2, fast * fast];
          this.jumps.push({ si, ti, s, lip, land, end, h: h + deck, gap, v: type === 'S' ? fast * 0.92 : need(lip, ang, hl - h - deck, gap + Math.min(4, K.on * 0.6), type), type });
          return end;
        }
        return long && type !== 'B' ? fitted(s, e, 'B', less) : 0;
      },
      /* freestyle: a round ramp, an open hole, and a landing as high as the ramp that runs out long and gently. In front of the slope
         there is a flat deck for whoever comes up a little short */
      kick = (s, [v, deg, R]) => {
        let a = (deg * Math.PI) / 180,
          up = R * Math.sin(a),
          h = R * (1 - Math.cos(a)),
          lip = s + up,
          gap = ((v * v * Math.sin(2 * a)) / G) * 0.95,
          land = lip + gap,
          dn = h * 3.4 + 12,
          deck = 11,
          back = 9 + h;
        put(s, (x) => R - Math.sqrt(R * R - x * x), up);
        put(lip, (x) => h * Math.pow(1 - x / 7, 2), 7);
        put(land - deck - back, (x) => h * smooth(0, back, x), back);
        put(land - deck, () => h, deck);
        put(land, (x) => h * Math.pow(1 - x / dn, 1.35), dn);
        this.jumps.push({ si, ti, s, lip, land, end: land + dn, h, gap, v, type: 'F' });
        return land + dn;
      },
      jump = (s, h, gap, hl, type) => {
        let ang = (d.ang * Math.PI) / 180,
          up = face(h),
          lip = s + up,
          D = gap * 1.05 + 2.4,
          dh = hl - h,
          dn = hl * 2.9 + 1.5;
        if ((put(s, (x) => h * Math.pow(x / up, P), up), type === 'B')) put(lip, (x) => lerp(h, hl, x / gap), gap);
        else {
          let back = Math.min(3, gap * 0.3);
          if (
            (put(lip, (x) => h * Math.pow(1 - x / 2.2, 2) * (x < 2.2), 2.2),
            put(lip + gap - back, (x) => hl * Math.pow(x / back, 1.4), back),
            type === 'T')
          ) {
            let n = gap > 27 ? 2 : 1;
            for (let q = 1; q <= n; q++) put(lip + (gap * q) / (n + 1) - 3, (x) => h * 0.58 * Math.pow(Math.sin((Math.PI * x) / 6), 2), 6);
          }
        }
        put(lip + gap, (x) => hl * Math.pow(1 - x / dn, 1.35), dn);
        let B = this.B,
          bl = B[this.ix(lip)],
          sl = (bl - B[this.ix(lip - 4)]) / 4,
          a2 = Math.atan((Math.tan(ang) + sl) * 0.87),
          dh2 = dh + B[this.ix(lip + gap + 1)] - bl,
          v = Math.sqrt((G * D * D) / (2 * Math.cos(a2) ** 2 * Math.max(0.6, D * Math.tan(a2) * 0.96 - dh2)));
        return (this.jumps.push({ si, ti, s, lip, land: lip + gap, end: lip + gap + dn, h, gap, v, type }), lip + gap + dn);
      };
    (seq.forEach((line, q) => {
      if (((si = q), !st[si])) return;
      let [s, e] = st[si];
      for (si === 0 && (s = 0), from = [s, out], s += 3, ti = 0; ti < line.length; ti++) {
        let tok = line[ti],
          c = tok[0],
          v = parseFloat(tok.slice(1)),
          est;
        if (c === '.') {
          s += +tok.slice(1);
          continue;
        }
        let at = s;
        if (c === 'F') {
          s = kick(at, d.kicks[v]);
          continue;
        }
        if (big && KIND[c]) {
          /* a stadium step-up leaves the bike bouncing, and off a short tabletop a pinned 450 lands nose high at low speed: before another jump it is a single */
          sx && c === 'U' && line.slice(ti + 1).some((o) => KIND[o[0]]) && (c = e - at > 150 && !this.jumps.some((j) => j.si === si) ? 'S' : 'B');
          /* too little room: start the ramp earlier, where the bikes are slower, or else build a simpler jump */
          let first = this.jumps.length && this.jumps[this.jumps.length - 1].si === si ? Math.max(this.jumps[this.jumps.length - 1].end + (sx ? 14 : 24), at - (sx ? 12 : 30)) : Math.max(st[si][0] + (sx ? 6 : 13), at - (sx ? 9 : 30)),
            /* the last jump of a straight goes as far down it as the braking room allows: a longer run-up evens out the speed */
            last = line.slice(ti + 1).some((o) => KIND[o[0]]) ? at : at + (c === 'X' ? -6 : sx ? 6 : c === 'L' ? 6 : 15),
            done = 0;
          for (let kind of [c, 'D', 'B', 'S']) for (let q = Math.max(at, last); q >= first && !done; q -= 3) done = fitted(q, e, kind, Math.min(0, v || 0));
          s = done || s;
          continue;
        }
        if (c === 'D') {
          if (((est = face(1.9) + v + 7), at + est > e + 3)) continue;
          s = jump(at, 1.2 + v * 0.06, v, 1.15 + v * 0.06, 'D');
        }
        if (c === 'T') {
          if (((est = face(2.7) + v + 9), at + est > e + 3)) continue;
          s = jump(at, 1.75 + v * 0.043, v, 1.65 + v * 0.043, 'T');
        }
        if (c === 'B') {
          if (((est = face(2.3) + v + 8), at + est > e + 3)) continue;
          s = jump(at, 1.35 + v * 0.062, v, 1.35 + v * 0.062, 'B');
        }
        if (c === 'U') {
          if (((est = face(2) + v + 12), at + est > e + 3)) continue;
          s = jump(at, 1.7 + v * 0.02, v, 2.5 + v * 0.045, 'U');
        }
        if (c === 'S') {
          if (at + 12 > e + 3) continue;
          let h = 1.05;
          (put(at, (x) => h * Math.sin(Math.PI * clamp(x / 9, 0, 1)) ** 1.5, 9), (s = at + 9));
        }
        if (c === 'R') for (let k = 0; k < v && s + 7 < e + 3; k++) (put(s, (x) => 0.75 * Math.sin((Math.PI * x) / 7) ** 2, 7), (s += 7));
        /* rhythm: a row of steep little jumps, 8.5 m from top to top, to take one by one or two at a time */
        if (c === 'Y') for (let k = 0; k < v && s + 8.5 < e + 3; k++) (put(s, (x) => 0.98 * Math.sin((Math.PI * x) / 8.5) ** 2, 8.5), (s += 8.5));
        /* rolling waves: 9 m apart and 80 cm high */
        if (c === 'V') for (let k = 0; k < v && s + 9 < e + 3; k++) (put(s, (x) => 0.8 * Math.sin((Math.PI * x) / 9) ** 2, 9), (s += 9));
        if (c === 'W') {
          let s0 = s;
          for (let k = 0; k < v && s + 3.6 < e + 3; k++) (put(s, (x) => 0.52 * Math.sin((Math.PI * x) / 3.6) ** 2, 3.6), (s += 3.6));
          this.whoops.push([s0, s]);
        }
      }
    }),
      (this.F = this.blur(f, 1, 2)));
  }
  /* where wheels chew up the ground: bumps where riders brake, chop where they get on the gas, ruts where they lean */
  chew() {
    let N = this.N,
      br = new Float64Array(N),
      ac = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let a = this.V[i],
        b = this.V[(i + 8) % N],
        g = (b * b - a * a) / (16 * this.ds),
        flat = 1 - smooth(0.03, 0.12, this.F[i]);
      ((br[i] = flat * smooth(1.6, 4.6, -g)), (ac[i] = flat * smooth(1.5, 4, g) * smooth(19, 11, a)));
    }
    for (let j of this.jumps) for (let s = j.s - 9; s < j.end + 7; s += this.ds) br[this.ix(s)] = ac[this.ix(s)] = 0;
    /* the gate and the first metres after it are raked flat */
    for (let s = -8; s < 26; s += this.ds) br[this.ix(s)] = ac[this.ix(s)] = 0;
    ((this.brake = this.blur(br, 9, 2)), (this.gas = this.blur(ac, 9, 2)));
  }
  rough(i, s, u, w) {
    let au = Math.abs(u);
    if (au > w + 2.4) return 0;
    let bk = this.bank[i],
      turn = Math.abs(bk),
      inside = 1 - smooth(w - 0.9, w, au),
      jump = smooth(0.05, 0.3, this.F[i]),
      wob = vnoise(u * 0.55, s * 0.09, 31),
      y = 0;
    /* braking bumps are longer than the chop the back wheel digs */
    y += this.brake[i] * (1 - turn) * 0.11 * (0.35 + 0.65 * vnoise(u * 0.3 + 5, s * 0.05, 32)) * (0.5 + 0.5 * Math.sin((2 * Math.PI * s) / 2.7 + wob * 3.4)) * inside;
    y += this.gas[i] * 0.085 * (0.3 + 0.7 * vnoise(u * 0.4 + 9, s * 0.07, 33)) * (0.5 + 0.5 * Math.sin((2 * Math.PI * s) / 2.05 + wob * 4)) * inside;
    /* ruts follow the bend. Between turns only shallow ones are left */
    let o = turn > 0.05 ? u * Math.sign(bk) : u,
      way = (vnoise(s * 0.035, 1.3, 34) - 0.5) * 2.6,
      g = Math.max(0, Math.cos((2 * Math.PI * (o + way)) / 1.85)) ** 1.6,
      deep = (0.35 + 0.65 * vnoise(s * 0.06, Math.round((o + way) / 1.85) * 3.1, 35)) * (0.03 * (1 - turn) + 0.115 * turn) * (1 - 0.8 * jump);
    y -= g * deep * inside;
    /* loose soil thrown to the side builds a low bank along the edge. Snow gets ploughed into a higher one */
    y += (this.def.env === 'snow' ? 0.62 : 0.34) * Math.exp(-(((au - w - 0.75) / 0.62) ** 2)) * (0.35 + 0.65 * vnoise(s * 0.13, u > 0 ? 2 : 8, 36)) * (1 - turn) * (1 - jump);
    return y;
  }
  field(d) {
    let nx = (this.nx = Math.round(d.size[0] / CELL) + 1),
      nz = (this.nz = Math.round(d.size[1] / CELL) + 1);
    ((this.x0 = -d.size[0] / 2), (this.z0 = -d.size[1] / 2));
    let H = (this.H = new Float32Array(nx * nz)),
      S = (this.S = new Float32Array(nx * nz).fill(-1)),
      U = (this.U = new Float32Array(nx * nz).fill(99)),
      N = this.N,
      ds = this.ds,
      nat = this.nat;
    {
      let a = new Float64Array(N);
      for (let i = 0; i < N; i++) a[i] = Math.sign(this.K[i]) * smooth(d.night ? 0.02 : 0.01, d.night ? 0.055 : 0.03, Math.abs(this.K[i]));
      this.bank = this.blur(a, Math.round((d.hills ? 5 : 3) / ds), 2);
    }
    d.real && (this.chew(), (this.E = new Float32Array(nx * nz)));
    d.yards && (this.P = new Float32Array(nx * nz));
    let best = new Float32Array(nx * nz).fill(1e9),
      R = d.width + Math.max(16, d.blend + 6);
    for (let i = 0; i < N; i += 2) {
      let cx = this.X[i],
        cz = this.Z[i],
        a0 = Math.max(0, Math.floor((cx - R - this.x0) / CELL)),
        a1 = Math.min(nx - 1, Math.ceil((cx + R - this.x0) / CELL)),
        b0 = Math.max(0, Math.floor((cz - R - this.z0) / CELL)),
        b1 = Math.min(nz - 1, Math.ceil((cz + R - this.z0) / CELL));
      for (let b = b0; b <= b1; b++) {
        let dz = b * CELL + this.z0 - cz;
        for (let a = a0; a <= a1; a++) {
          let dx = a * CELL + this.x0 - cx,
            q = dx * dx + dz * dz,
            k = b * nx + a;
          q < best[k] && ((best[k] = q), (S[k] = i));
        }
      }
    }
    for (let b = 0; b < nz; b++)
      for (let a = 0; a < nx; a++) {
        let k = b * nx + a,
          x = a * CELL + this.x0,
          z = b * CELL + this.z0,
          n0 = nat(x, z),
          i = S[k];
        this.P && (this.P[k] = this.yard(x, z));
        if (i < 0) {
          H[k] = n0;
          continue;
        }
        let ty = this.yaw[i],
          tx = Math.sin(ty),
          tz = Math.cos(ty),
          dx = x - this.X[i],
          dz = z - this.Z[i],
          sf = i + (dx * tx + dz * tz) / ds,
          u = -tz * dx + tx * dz;
        sf < 0 && (sf += N);
        let i0 = Math.floor(sf) % N,
          i1 = (i0 + 1) % N,
          fr = sf - Math.floor(sf),
          w = this.W[i0],
          au = Math.abs(u),
          kk = this.K[i0],
          ak = Math.abs(kk),
          out = u * Math.sign(kk);
        ((S[k] = (i0 + fr) * ds), (U[k] = u));
        let taper = 1 - smooth(w, w + 2.6 + (d.fmx ? this.F[i0] * 1.1 : 0), au),
          bk = this.bank[i0],
          bo = u * Math.sign(bk),
          berm = Math.abs(bk) * this.lines(bo / w, bo - w),
          on =
            lerp(this.B[i0], this.B[i1], fr) +
            lerp(this.F[i0], this.F[i1], fr) * taper +
            berm +
            (au < w ? (vnoise(x * 0.9, z * 0.9, 5) - 0.5) * 0.05 : 0);
        d.real && (on += this.E[k] = this.rough(i0, (i0 + fr) * ds, u, w));
        H[k] = lerp(on, n0, smooth(w + (d.hills ? 1.5 : 0.2), w + d.blend + 1.5, au));
      }
    (d.park && this.stamp(d), (this.H0 = Float32Array.from(H)), (this.wear = new Float32Array(nx * nz)), (this.dirty = null));
  }
  stamp(d) {
    let D = (this.D = new Float32Array(this.nx * this.nz)),
      run = d.real ? 80 : 34;
    this.ramps = [];
    for (let [px, pz, yaw, h, gap, w, type, long = 3.1] of d.park) {
      let F = h * long,
        dn = d.real ? h * 2 + 24 : h * 5 + 5,
        L = F + gap + dn,
        sy = Math.sin(yaw),
        cy = Math.cos(yaw),
        R = (L + run * 2) / 2 + w + 6,
        mx = px + (sy * L) / 2,
        mz = pz + (cy * L) / 2,
        base = this.nat(px, pz),
        end = this.nat(px + sy * L, pz + cy * L);
      this.ramps.push({ x: px, z: pz, yaw, F, w, h, gap });
      for (let b = Math.max(0, Math.floor((mz - R - this.z0) / CELL)); b <= Math.min(this.nz - 1, (mz + R - this.z0) / CELL); b++)
        for (let a = Math.max(0, Math.floor((mx - R - this.x0) / CELL)); a <= Math.min(this.nx - 1, (mx + R - this.x0) / CELL); a++) {
          let dx = a * CELL + this.x0 - px,
            dz = b * CELL + this.z0 - pz,
            l = dx * sy + dz * cy,
            u = Math.abs(dx * cy - dz * sy);
          if (l < -run - 6 || l > L + run + 6 || u > w + 8) continue;
          let k = b * this.nx + a;
          if (Math.abs(this.U[k]) < d.width + 3) continue;
          let f = 0;
          l > 0 && l <= F
            ? (f = h * Math.pow(l / F, 1.65))
            : l > F && l < F + gap
              ? (f =
                  type === 'B'
                    ? h
                    : l < F + 3
                      ? h * Math.pow(1 - (l - F) / 3, 2)
                      : l > F + gap - 4
                        ? h * 0.96 * Math.pow((l - F - gap + 4) / 4, 1.4)
                        : 0.15)
              : l >= F + gap && l < L && (f = h * 0.96 * Math.pow(1 - (l - F - gap) / dn, 1.35));
          let flat = lerp(base, end, clamp(l / L, 0, 1)),
            edge = 1 - smooth(w + 1, w + 7, u),
            ends = smooth(-run - 5, -run * 0.3, l) * (1 - smooth(L + run * 0.3, L + run + 5, l));
          this.H[k] = lerp(this.H[k], flat, edge * ends) + f * (1 - smooth(w, w + 3.2, u));
          let m = (1 - smooth(w - 0.5, w + 4, u)) * smooth(-run - 5, -run + 6, l) * (1 - smooth(L + run - 6, L + run + 5, l));
          m > D[k] && (D[k] = m);
        }
    }
  }
  /* across a turn, x from -1 at the inside edge to 1 at the outside: a low ridge that splits the two lines, and a bank that starts flat
     and gets steeper all the way out, so a bike that runs wide is turned back instead of thrown off */
  lines(x, past) {
    let h = this.def.hills;
    return (
      (h ? 0.3 : 0.26) * smooth(-0.42, -0.12, x) * (1 - smooth(-0.12, 0.2, x)) +
      ((h ? 1.5 : 1.15) * clamp((x + 0.1) / 1.1, 0, 1) ** 2 + (h ? 1.5 : 0.95) * smooth(-1.4, 2, past)) * (1 - smooth(h ? 2.6 : 2.4, h ? 13 : 7.5, past))
    );
  }
  tint(x) {
    let g = (a, b) => Math.exp(-(((x - a) / b) ** 2));
    return 0.55 * g(-0.12, 0.1) + 0.75 * g(1.32, 0.12) - 0.95 * g(-0.4, 0.15) - 0.95 * g(0.62, 0.22);
  }
  line(k, w, inner) {
    let x = inner ? -0.3 : 0.68,
      r = 1 / Math.max(0.02, Math.abs(k));
    return { u: Math.sign(k) * w * x, v: Math.sqrt(clamp((r + w * x) / r, 0.5, 1.8)) * (inner ? 1.1 : 1.06) };
  }
  resetWear() {
    (this.H.set(this.H0), this.wear.fill(0));
  }
  h(x, z) {
    let a = (x - this.x0) / CELL,
      b = (z - this.z0) / CELL;
    ((a = clamp(a, 0, this.nx - 1.001)), (b = clamp(b, 0, this.nz - 1.001)));
    let i = a | 0,
      j = b | 0,
      u = a - i,
      v = b - j,
      k = j * this.nx + i,
      H = this.H,
      n = this.nx;
    return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + n] * (1 - u) + H[k + n + 1] * u) * v;
  }
  normal(x, z, o, e = 0.35) {
    let dx = (this.h(x + e, z) - this.h(x - e, z)) / (2 * e),
      dz = (this.h(x, z + e) - this.h(x, z - e)) / (2 * e),
      l = 1 / Math.sqrt(1 + dx * dx + dz * dz);
    return ((o.x = -dx * l), (o.y = l), (o.z = -dz * l), o);
  }
  cell(x, z) {
    let a = clamp(Math.round((x - this.x0) / CELL), 0, this.nx - 1);
    return clamp(Math.round((z - this.z0) / CELL), 0, this.nz - 1) * this.nx + a;
  }
  locate(x, z, o) {
    let k = this.cell(x, z);
    return ((o.s = this.S[k]), (o.u = this.U[k]), (o.w = o.s < 0 ? 0 : this.W[this.ix(o.s)]), o);
  }
  ix(s) {
    let i = Math.floor(s / this.ds) % this.N;
    return i < 0 ? i + this.N : i;
  }
  at(s, u, o) {
    let i = this.ix(s),
      y = this.yaw[i];
    return ((o.x = this.X[i] - Math.cos(y) * u), (o.z = this.Z[i] + Math.sin(y) * u), (o.yaw = y), (o.y = this.h(o.x, o.z)), o);
  }
  dig(x, z, yaw, amt) {
    let lim = this.def.real || this.def.soil === 'loam' || this.def.soil === 'sand' ? 0.17 : this.def.soil === 'clay' ? 0.1 : 0.12,
      rx = -Math.cos(yaw) * 0.75,
      rz = Math.sin(yaw) * 0.75,
      k = this.cell(x, z);
    if (Math.abs(this.U[k]) > 12 && !(this.D?.[k] > 0.4)) return;
    let room = this.H[k] - this.H0[k] + lim;
    (room > 0 && (this.H[k] -= (amt * room) / lim), (this.wear[k] = Math.min(1, this.wear[k] + amt * 9)), this.mark(k));
    for (let q of [1, -1]) {
      k = this.cell(x + rx * q, z + rz * q);
      let up = this.H0[k] + 0.07 - this.H[k];
      up > 0 && (this.H[k] += amt * 0.3 * Math.min(1, up / 0.07));
    }
  }
  mark(k) {
    if (this.dirty) {
      let a = k % this.nx,
        b = (k / this.nx) | 0;
      this.dirty.add(((b / CH) | 0) * 1e3 + ((a / CH) | 0));
    }
  }
  profile() {
    let N = this.N,
      ds = this.ds,
      v = (this.V = new Float64Array(N));
    for (let i = 0; i < N; i++) v[i] = Math.min(31, Math.sqrt(7.5 / Math.max(4e-3, Math.abs(this.K[i]))));
    for (let [a, b] of this.whoops) for (let s = a - 3; s < b; s += ds) v[this.ix(s)] = Math.min(v[this.ix(s)], 14.5);
    for (let j of this.jumps)
      for (let s = j.s - 2; s < j.lip; s += ds) {
        let i = this.ix(s),
          up = this.F[this.ix(j.lip - 0.3)] + this.B[this.ix(j.lip)] - this.F[i] - this.B[i];
        v[i] = Math.min(v[i], Math.sqrt(Math.max(9, j.v * j.v + 2 * G * up * 0.9)));
      }
    for (let i = 0; i < N; i++)
      if (this.F[i] > 0.3) {
        let j = !1;
        for (let q of this.jumps) i * ds > q.s - 2 && i * ds < q.end && (j = !0);
        j || (v[i] = Math.min(v[i], this.def.real ? 13 : 15.5));
      }
    let fly = new Uint8Array(N);
    for (let j of this.jumps) for (let s = j.lip; s < j.land + 2; s += ds) fly[this.ix(s)] = 1;
    for (let p = 0; p < 2; p++)
      for (let i = N - 1; i >= 0; i--) {
        let nx = v[(i + 1) % N];
        v[i] = Math.min(v[i], Math.sqrt(nx * nx + 2 * (fly[i] ? 0 : 5.2) * ds));
      }
    for (let p = 0; p < 2; p++)
      for (let i = 0; i < N; i++) {
        let pv = v[(i + N - 1) % N],
          c = Math.min(1, (pv * pv * Math.abs(this.K[i])) / 9.6);
        v[i] = Math.min(v[i], Math.sqrt(pv * pv + 2 * (0.6 + 5.4 * Math.sqrt(1 - c * c)) * ds));
      }
  }
}

const CH = 50;
