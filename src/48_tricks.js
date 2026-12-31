/* Freestyle tricks. Hold the button in the air to stretch the trick out, let go to get back on the bike. Land while still off it and you crash.

   A trick is a set of paths for the hips, neck, feet and hands, in metres in the bike's own space (x to the rider's left, y up from the ground, z forward).
   They start from wherever the rider is at that moment (0) and end in the full trick (1). `both` is written for the left side and mirrored.
   'on' keeps that hand on the bars or that foot on the peg */
const TRICKS = [
  null,
  {
    id: 'nac',
    name: 'Nac-Nac',
    pts: 300,
    w: 10,
    pel: [[0.5, 0.08, 1.33, -0.22], [1, 0.19, 1.24, -0.28]],
    neck: [[1, 0.17, 1.66, 0.02]],
    ftR: [[0.3, -0.32, 0.88, -0.6], [0.6, -0.06, 1.32, -0.98], [1, 0.52, 1.06, -1.0]],
    knR: [[1, 0.3, -0.5, 0.6]],
    toR: [[1, 0.5, -0.35, -0.6]],
    look: [[1, 0.75, -0.12, 0.5]],
  },
  {
    id: 'heel',
    name: 'Heelclicker',
    pts: 350,
    w: 10,
    pel: [[0.5, 0, 1.3, -0.24], [1, 0, 1.27, -0.18]],
    neck: [[1, 0, 1.73, -0.02]],
    both: {
      ft: [[0.3, 0.44, 0.86, 0.04], [0.6, 0.6, 1.3, 0.3], [0.85, 0.36, 1.54, 0.55], [1, 0.05, 1.56, 0.56]],
      kn: [[0.4, 1, 0.4, 0.3], [1, 1, 0.5, -0.1]],
      to: [[0.6, 0.2, 0.5, 0.8], [1, -0.25, 0.75, 0.5]],
    },
    look: [[1, 0, -0.12, 1]],
  },
  {
    id: 'superman',
    name: 'Superman',
    pts: 450,
    w: 9.5,
    pel: [[0.35, 0, 1.42, -0.42], [1, 0, 1.72, -0.8]],
    neck: [[0.35, 0, 1.64, -0.04], [1, 0, 1.6, -0.31]],
    both: {
      ft: [[0.3, 0.24, 1.0, -0.58], [0.6, 0.2, 1.48, -1.2], [1, 0.1, 1.9, -1.62]],
      kn: [[0.4, 0.4, -0.6, 0.5], [1, 0.2, -1, 0.2]],
      to: [[0.4, 0, -0.6, -0.6], [1, 0, 0.1, -1]],
    },
    look: [[1, 0, -0.2, 1]],
  },
  {
    id: 'grab',
    name: 'Seat Grab Indian Air',
    pts: 650,
    w: 8.8,
    pel: [[0.35, 0, 1.42, -0.42], [1, 0.04, 1.74, -0.82]],
    neck: [[0.35, 0, 1.62, -0.06], [1, 0.02, 1.47, -0.38]],
    both: {
      ft: [[0.3, 0.24, 1.0, -0.58], [0.6, 0.24, 1.5, -1.2]],
      kn: [[0.4, 0.4, -0.6, 0.5], [1, 0.5, -1, 0.2]],
      to: [[0.4, 0, -0.6, -0.6], [1, 0, 0.1, -1]],
    },
    ftL: [[0.3, 0.24, 1.0, -0.58], [0.6, 0.24, 1.5, -1.2], [1, -0.17, 2.02, -1.56]],
    ftR: [[0.3, -0.24, 1.0, -0.58], [0.6, -0.24, 1.5, -1.2], [1, 0.17, 1.86, -1.6]],
    haR: [[0.45, 'on'], [0.72, -0.24, 1.08, -0.2], [1, -0.16, 0.99, -0.42]],
    look: [[1, 0.1, -0.2, 1]],
  },
  {
    id: 'cliff',
    name: 'Cliffhanger',
    pts: 700,
    w: 8.6,
    pel: [[0.35, 0, 1.24, -0.36], [0.6, 0, 1.45, -0.3], [1, 0, 1.92, -0.13]],
    neck: [[0.35, 0, 1.66, -0.08], [0.6, 0, 1.9, -0.12], [1, 0, 2.41, -0.05]],
    both: {
      ft: [[0.25, 0.36, 0.8, 0.02], [0.45, 0.27, 1.05, 0.06], [0.6, 0.21, 1.1, 0.09], [1, 0.21, 1.1, 0.09]],
      kn: [[0.3, 0.8, 0.3, 0.7], [1, 0.35, 0, 1]],
      to: [[0.5, 0.1, 0.2, 1], [1, 0.05, 0.25, 1]],
      ha: [[0.56, 'on'], [0.76, 0.46, 1.78, 0.16], [1, 0.56, 2.76, 0.02]],
      el: [[0.6, 1, 0, -0.4], [1, 0.6, -0.4, -0.6]],
    },
    look: [[1, 0, -0.35, 1]],
  },
  {
    id: 'hart',
    name: 'Hart Attack',
    pts: 800,
    w: 8.6,
    pel: [[0.4, 0, 1.47, -0.45], [1, 0.03, 1.83, -0.5]],
    neck: [[0.4, 0, 1.58, -0.08], [1, 0.02, 1.36, -0.33]],
    both: {
      ft: [[0.32, 0.22, 1.12, -0.82], [0.68, 0.17, 2.0, -1.2], [1, 0.09, 2.67, -0.66]],
      kn: [[0.4, 0.4, -0.6, 0.2], [1, 0.3, -0.2, -1]],
      to: [[0.4, 0, -0.5, -0.7], [1, 0, 1, -0.15]],
    },
    haR: [[0.45, 'on'], [0.72, -0.24, 1.08, -0.2], [1, -0.16, 0.99, -0.42]],
    look: [[1, 0, -0.1, 1]],
  },
  {
    id: 'lazy',
    name: 'Lazy Boy',
    pts: 600,
    w: 8.8,
    pel: [[0.4, 0, 1.3, -0.24], [1, 0, 1.13, -0.16]],
    neck: [[0.4, 0, 1.68, -0.2], [1, 0, 1.27, -0.64]],
    both: {
      ft: [[0.3, 0.36, 0.76, 0.14], [0.6, 0.34, 0.98, 0.46], [1, 0.2, 1.2, 0.64]],
      kn: [[1, 0.35, 1, 0]],
      to: [[1, 0.15, 0.9, 0.45]],
      ha: [[0.4, 'on'], [0.66, 0.54, 1.5, -0.24], [1, 0.4, 1.36, -1.02]],
      el: [[0.45, 0.9, -0.5, -0.5], [0.66, 0.4, -1, -0.3], [1, 0.7, -0.7, 0]],
    },
    look: [[1, 0, 0.5, 0.86]],
  },
  {
    id: 'solid',
    name: 'Rock Solid',
    pts: 1000,
    w: 8.2,
    pel: [[0.3, 0, 1.42, -0.42], [0.6, 0, 1.72, -0.78], [1, 0, 2.06, -0.92]],
    neck: [[0.3, 0, 1.64, -0.04], [0.6, 0, 1.6, -0.31], [1, 0, 1.92, -0.44]],
    both: {
      ft: [[0.26, 0.24, 1.0, -0.58], [0.45, 0.2, 1.48, -1.2], [0.62, 0.12, 1.86, -1.6], [1, 0.22, 2.2, -1.74]],
      kn: [[0.4, 0.4, -0.6, 0.5], [1, 0.3, -1, 0.2]],
      to: [[0.4, 0, -0.6, -0.6], [1, 0, 0.1, -1]],
      ha: [[0.6, 'on'], [1, 0.72, 2.02, -0.3]],
      el: [[0.6, 1, 0, -0.4], [1, 0.4, -0.5, -0.6]],
    },
    look: [[1, 0, -0.3, 1]],
  },
  {
    // out of a superman and on up into a handstand on the bars, back arched, helmet down at the front fender
    id: 'kiss',
    name: 'Kiss of Death',
    pts: 950,
    w: 8.4,
    pel: [[0.32, 0, 1.45, -0.42], [0.62, 0, 1.9, -0.36], [1, 0, 1.99, 0.33]],
    neck: [[0.32, 0, 1.64, -0.04], [0.62, 0, 1.66, 0.08], [1, 0, 1.51, 0.5]],
    both: {
      ft: [[0.28, 0.24, 1.0, -0.58], [0.5, 0.2, 1.62, -1.2], [0.76, 0.13, 2.5, -0.85], [1, 0.07, 2.79, 0.46]],
      kn: [[0.4, 0.4, -0.6, 0.5], [0.7, 0.3, -0.6, -0.8], [1, 0.25, 0, -1]],
      to: [[0.4, 0, -0.6, -0.6], [0.75, 0, 0.5, -0.85], [1, 0, 1, 0.12]],
      el: [[0.5, 1.2, 0.3, -0.3], [1, 1, 0, -0.7]],
    },
    look: [[0.6, 0, -0.45, 1], [1, 0, -0.77, -0.5]],
    crown: [[0.6, 0, 1, 0.45], [1, 0, -0.5, 0.86]],
  },
];

for (let t of TRICKS)
  if (t?.both) for (let k in t.both) ((t[k + 'L'] ||= t.both[k]), (t[k + 'R'] ||= t.both[k].map((q) => (q[1] === 'on' ? q : [q[0], -q[1], q[2], q[3]]))));

/* how a trick feels, in the riding simulation */
const TRICK = {
  back: 10.5, // how quickly the rider gets back on
  off: 0.3, // still this far off the bike at touchdown is a crash
  done: 0.85, // stretched out this far, it counts
  flip: 5, // rad/s of a backflip
  pull: 8, // how quickly it winds up
  open: 5, // and how quickly the rider slows it down by stretching out again
};

/* smooth path through the points of one track, starting at `o` */
function trickPath(tr, u, o, out) {
  let n = tr.length,
    P = (i) => (i < 0 || tr[i][1] === 'on' ? o : _tp[i & 1].set(tr[i][1], tr[i][2], tr[i][3])),
    U = (i) => (i < 0 ? 0 : tr[i][0]),
    i = 0;
  while (i < n - 1 && u > U(i)) i++;
  if (u >= U(n - 1)) return out.copy(P(n - 1));
  let c = ['x', 'y', 'z'],
    h = U(i) - U(i - 1),
    t = clamp((u - U(i - 1)) / h, 0, 1),
    val = (k, a) => (k < 0 || tr[k][1] === 'on' ? o[a] : tr[k][c.indexOf(a) + 1]),
    // speed at a point: none at either end or where it doesn't move on, else no faster than keeps it from swinging past
    sl = (k, a) => {
      if (k < 0 || k >= n - 1) return 0;
      let d0 = (val(k, a) - val(k - 1, a)) / (U(k) - U(k - 1)),
        d1 = (val(k + 1, a) - val(k, a)) / (U(k + 1) - U(k));
      return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
    };
  let r = {};
  for (let a of c) {
    let t2 = t * t,
      t3 = t2 * t;
    r[a] = (2 * t3 - 3 * t2 + 1) * val(i - 1, a) + (t3 - 2 * t2 + t) * h * sl(i - 1, a) + (3 * t2 - 2 * t3) * val(i, a) + (t3 - t2) * h * sl(i, a);
  }
  return out.set(r.x, r.y, r.z);
}
const _tp = [V3(), V3()];

/* takes the riding pose, still in the bike's space, and moves it into the trick */
RiderModel.prototype.trickPose = function (b, dt) {
  let T = TRICKS[b.tk || 0],
    u = clamp(b.tu || 0, 0, 1),
    j = this.j,
    X = (this.tr ||= { k: 0, offL: 0, offR: 0, look: V3(0, 0, 1), up: V3(0, 1, 0), t: 0, inv: 0 });
  X.k = X.offL = X.offR = 0;
  // upside down in a flip the head goes round with the bike
  X.inv = b.grounded ? 0 : smooth(0.5, 1.1, Math.abs(wrapPi(b.pitch)));
  if (!T || u < 0.002) return;
  X.t += dt;
  let k = smooth(0, 0.3, u),
    O = HY,
    hold = smooth(0.7, 1, u),
    o = V3(),
    at = (tr, base) => {
      o.copy(base);
      o.y -= O;
      let v = trickPath(tr, u, o, V3());
      return ((v.y += O), v);
    },
    // hanging in the wind nobody is quite still
    wave = (f, p, a) => Math.sin(X.t * f + p) * a * hold,
    bar = { L: j.haL.clone(), R: j.haR.clone() },
    peg = { L: j.ftL.clone(), R: j.ftR.clone() },
    pel = at(T.pel, j.pel),
    neck = at(T.neck, j.neck),
    toe = { L: j.toL.clone().sub(j.ftL), R: j.toR.clone().sub(j.ftR) },
    hold2 = {},
    move = (v, w) => {
      (pel.addScaledVector(v, w), neck.addScaledVector(v, w));
    };
  ((pel.y += wave(2.3, 0, 0.012)), (pel.x += wave(1.7, 1, 0.012)));
  for (let s of ['L', 'R']) {
    T['ft' + s] && j['ft' + s].copy(at(T['ft' + s], peg[s])).add(o.set(wave(3.1, s === 'L' ? 0 : 2.1, 0.014), wave(3.7, s === 'L' ? 1 : 2.6, 0.02), 0).multiplyScalar(T.id === 'cliff' ? 0 : 1));
    T['ha' + s] && j['ha' + s].copy(at(T['ha' + s], bar[s]));
    hold2['ha' + s] = 1 - smooth(0.01, 0.32, j['ha' + s].distanceTo(bar[s]));
    hold2['ft' + s] = 1 - smooth(0.01, 0.12, j['ft' + s].distanceTo(peg[s]));
    X['off' + s] = smooth(0.01, 0.14, j['ha' + s].distanceTo(bar[s]));
  }
  /* the back keeps its length, and hands that hold on hold the body back. Feet still on their peg do too */
  let side = V3(),
    up = V3(),
    sh = { L: V3(), R: V3() },
    hi = { L: V3(), R: V3() },
    build = () => {
      (up.copy(neck).sub(pel).normalize(), neck.copy(pel).addScaledVector(up, TOR));
      (side.copy(j.shL).sub(j.shR).normalize().lerp(o.set(1, 0, 0), k), side.addScaledVector(up, -side.dot(up)).normalize());
      for (let [s, g] of [['L', 1], ['R', -1]]) {
        sh[s].copy(neck).lerp(pel, 0.13).addScaledVector(side, g * 0.185);
        hi[s].copy(pel).addScaledVector(side, g * 0.09).addScaledVector(up, -0.02);
      }
    };
  let v = V3();
  for (let i = 0; i < 10; i++) {
    build();
    for (let s of ['L', 'R']) {
      let d = sh[s].distanceTo(j['ha' + s]) - (UA + FA) * 0.985;
      d > 0 && hold2['ha' + s] > 0 && move(v.copy(j['ha' + s]).sub(sh[s]).setLength(d * hold2['ha' + s]), 0.6);
      d = hi[s].distanceTo(j['ft' + s]) - (TH + SHN) * 0.985;
      d > 0 && hold2['ft' + s] > 0 && move(v.copy(j['ft' + s]).sub(hi[s]).setLength(d * hold2['ft' + s]), 0.6);
    }
  }
  build();
  let b0 = smooth(0, 0.12, u);
  (j.pel.lerp(pel, b0), j.neck.lerp(neck, b0));
  for (let s of ['L', 'R']) {
    let g = s === 'L' ? 1 : -1;
    (j['sh' + s].lerp(sh[s], b0), j['hi' + s].lerp(hi[s], b0));
    // free hands and feet go only as far as the arm or leg is long
    for (let [a, c, l] of [['sh', 'ha', UA + FA], ['hi', 'ft', TH + SHN]]) {
      let p = j[c + s];
      (v.copy(p).sub(j[a + s]), v.length() > l * 0.985 && p.copy(j[a + s]).add(v.setLength(l * 0.985)));
    }
    let kp = V3(g * 0.18, 0.25, 1),
      ep = V3(g * 1.2, 0.48, -0.4);
    T['kn' + s] && trickPath(T['kn' + s], u, V3().copy(kp), kp);
    T['el' + s] && trickPath(T['el' + s], u, V3().copy(ep), ep);
    ik(j['hi' + s], j['ft' + s], TH, SHN, kp, j['kn' + s]);
    this.fp || ik(j['sh' + s], _b.copy(j['ha' + s]), UA, FA, ep, j['el' + s]);
    let l = toe[s].length();
    T['to' + s] && trickPath(T['to' + s], u, V3().copy(toe[s]).normalize(), toe[s]);
    j['to' + s].copy(j['ft' + s]).add(toe[s].setLength(l));
  }
  /* the head looks where the trick says and sits on a neck that bends that way */
  X.k = k;
  trickPath(T.look, u, V3(0, -0.1, 1), X.look).normalize();
  T.crown ? trickPath(T.crown, u, V3(0, 1, 0), X.up) : X.up.set(0, 1, 0);
  X.up.addScaledVector(X.look, -X.look.dot(X.up)).normalize();
  v.copy(up).multiplyScalar(0.7).addScaledVector(X.up, 0.45).addScaledVector(X.look, 0.25).setLength(NECK.long);
  j.head.lerp(v.add(j.neck), k);
};

/* the trick a rider has just landed, as words and points */
function trickScore(did, flips) {
  let names = did.map((d) => TRICKS[d.id].name),
    pts = did.reduce((n, d) => n + TRICKS[d.id].pts * (1 + Math.min(d.held, 1.5) * 0.6) * (d.flip ? 1.5 : 1), 0),
    fl = ['', 'Backflip', 'Double Backflip', 'Triple Backflip'][Math.min(flips, 3)];
  flips && (pts += [0, 900, 3500, 9000][Math.min(flips, 3)]);
  names.length > 1 && (pts *= 1 + 0.25 * (names.length - 1));
  return { name: [names.join(' + '), fl].filter(Boolean).join(' '), pts: Math.round(pts / 10) * 10 };
}
