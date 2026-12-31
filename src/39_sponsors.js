/* Made-up sponsors for the jerseys and the bikes. Every one has its own badge and its own way of filling the shirt.
   name, badge, colour, edge colour, layout, smaller sponsors */
const TEAMS = {
  klodders: ['KLODDERS', 'roost', '#ff4a1f', '#101319', 0, ['TORQUE LAB', 'VOLTIBB', 'MULCHIVO', 'GRITTLE OIL']],
  zapjax: ['ZAPJAX', 'bolt', '#c8f000', '#101319', 1, ['GRITTLE OIL', 'KNUBBLO', 'PEAKWELL', 'VOLTIBB']],
  grittle: ['GRITTLE OIL', 'flame', '#ff7a00', '#1a0d05', 2, ['TORQUE LAB', 'SLAPDIRT', 'ZAPJAX', 'BURLAP BREW']],
  peakwell: ['PEAKWELL', 'peak', '#1f6bff', '#ffffff', 1, ['MULCHIVO', 'MUDHEN', 'TORQUE LAB', 'KNUBBLO']],
  slapdirt: ['SLAPDIRT', 'splat', '#e3122c', '#ffffff', 3, ['KNUBBLO', 'ZAPJAX', 'VOLTIBB', 'PEAKWELL']],
  mulchivo: ['MULCHIVO', 'hex', '#19a35b', '#ffffff', 0, ['BURLAP BREW', 'PEAKWELL', 'GRITTLE OIL', 'KLODDERS']],
  mudhen: ['MUDHEN', 'wing', '#ffc400', '#17181b', 2, ['VOLTIBB', 'SLAPDIRT', 'KLODDERS', 'TORQUE LAB']],
  knubblo: ['KNUBBLO', 'arrow', '#00b7c8', '#0b1a2a', 3, ['KLODDERS', 'GRITTLE OIL', 'MUDHEN', 'MULCHIVO']],
  burlap: ['BURLAP BREW', 'hex', '#8a4b22', '#f4e6cf', 1, ['SLAPDIRT', 'MULCHIVO', 'KNUBBLO', 'ZAPJAX']],
  ripcurrant: ['RIPCURRANT', 'flame', '#a326c9', '#ffffff', 3, ['PEAKWELL', 'MUDHEN', 'BURLAP BREW', 'SLAPDIRT']],
};

// saves from before a sponsor was renamed carry on with the new one. Only the lists' own names count
const RENAMED = { roost: 'klodders', knobtown: 'knubblo', loamco: 'mulchivo' };
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const sponsorKey = (k, list = TEAMS) => (own(list, k) ? k : own(RENAMED, k) ? RENAMED[k] : 'klodders');

const teamOf = (k) => TEAMS[sponsorKey(k)];

const DEALS = Object.assign(Object.fromEntries(Object.entries(TEAMS).map(([k, v]) => [k, v[0][0] + v[0].slice(1).toLowerCase()])), { none: 'None' });

const anyTeam = (r = Math.random) => {
  let k = Object.keys(TEAMS);
  return k[Math.floor(r() * k.length)];
};

const EMBLEMS = {
  bolt: [[0.15, -1, -0.62, 0.18, -0.06, 0.18, -0.26, 1, 0.62, -0.28, 0.06, -0.28, 0.5, -1]],
  peak: [[-1, 0.7, -0.32, -0.45, -0.08, -0.08, 0.28, -0.85, 1, 0.7, 0.52, 0.7, 0.24, 0.02, -0.04, 0.55, -0.32, 0.12, -0.6, 0.7]],
  splat: [[0.12, -0.99, 0.21, -0.37, 0.63, -0.49, 0.48, -0.13, 1.01, 0.12, 0.35, 0.20, 0.53, 0.68, 0.12, 0.44, -0.12, 0.97, -0.22, 0.38, -0.58, 0.46, -0.48, 0.13, -1.03, -0.13, -0.35, -0.20, -0.52, -0.66, -0.13, -0.46]],
  flame: [[0.05, -1, 0.5, -0.25, 0.4, 0.12, 0.72, -0.1, 0.66, 0.55, 0.25, 1, -0.3, 1, -0.68, 0.5, -0.55, -0.12, -0.26, 0.2]],
  hex: [
    [-1, 0, -0.5, -0.87, 0.5, -0.87, 0.74, -0.45, 0.28, -0.45, 0, -0.45, -0.28, -0.45, -0.52, 0, -0.76, 0.42],
    [1, 0, 0.5, 0.87, -0.5, 0.87, -0.66, 0.58, -0.26, 0.45, 0.26, 0.45, 0.52, 0, 0.8, -0.35],
  ],
  wing: [[-1, -0.6, 1, -0.6, 0.72, -0.2, -0.12, -0.2, 0.04, 0.08, 0.56, 0.08, 0.3, 0.42, 0.02, 0.42, -0.16, 0.8, -0.52, 0.12]],
  arrow: [
    [-1, -0.7, -0.45, -0.7, 0.05, 0, -0.45, 0.7, -1, 0.7, -0.5, 0],
    [-0.05, -0.7, 0.5, -0.7, 1, 0, 0.5, 0.7, -0.05, 0.7, 0.45, 0],
  ],
};

/* a sponsor's badge, with an outline when there is an edge colour */
function emblem(r, k, x, y, s, c, edge, turn = 0) {
  (r.save(), r.translate(x, y), r.rotate(turn));
  if (k === 'roost') mark(r, 0, 0, s, c, edge || clearOn(c));
  else {
    r.scale(s, s);
    if (edge)
      for (let p of EMBLEMS[k]) {
        (r.beginPath(), r.moveTo(p[0], p[1]));
        for (let i = 2; i < p.length; i += 2) r.lineTo(p[i], p[i + 1]);
        (r.closePath(), (r.lineJoin = 'round'), (r.lineWidth = 0.34), (r.strokeStyle = edge), r.stroke());
      }
    for (let p of EMBLEMS[k]) poly(r, c, ...p);
  }
  r.restore();
}

/* the sponsor's own colour if it stands out on this cloth, otherwise plain black or white */
function popOn(c, bg) {
  let a = C3(c),
    b = C3(bg),
    l = (q) => (q.r * 0.3 + q.g * 0.6 + q.b * 0.1) ** 0.45;
  return Math.abs(l(a) - l(b)) > 0.27 ? c : clearOn(bg);
}

/* sponsors on the jersey and pants. part is torso, arm or pants */
function sponsorPrint(r, w, n, part, plain, ink) {
  let [name, em, c, c2, own4, small] = teamOf(n.team),
    busy = plain && n.kit !== 'solid', // loud patterns get a solid band behind the name
    lay = busy ? 3 : own4,
    bg = part === 'pants' ? n.p1 : n.j1,
    col = plain ? ink : popOn(c, bg),
    own = col === c && !plain,
    edge = own ? popOn(c2, c) : busy ? clearOn(ink) : '',
    long = Math.min(1, 0.55 + name.length * 0.065);
  if (part === 'torso')
    for (let m of [0, w]) {
      if (lay === 0) {
        (emblem(r, em, m, 146, 15, col, edge), fitText(r, name, m, 196, 190 * long, 40, col, edge, 6), fitText(r, small[0], m, 234, 74, 9, ink));
      } else if (lay === 1) {
        (r.save(), r.translate(m, 186), r.rotate(-0.2), emblem(r, em, -58, -4, 42, col, edge), fitText(r, name, 44, 8, 132 * long, 38, col, edge, 7), r.restore());
        small.slice(0, 3).forEach((q, i) => fitText(r, q, m + 46, 226 + i * 13, 54, 8.5, ink));
      } else if (lay === 2) {
        (emblem(r, em, m, 172, 38, col, edge), fitText(r, name, m, 232, 168 * long, 24, ink));
        for (let d of [-1, 1]) fitText(r, small[d < 0 ? 0 : 1], m + d * 72, 160, 48, 8, ink);
      } else {
        let band = own ? c : ink,
          on = popOn(own ? c2 : bg, band);
        (poly(r, band, m - 128, 220, m - 116, 170, m + 128, 170, m + 116, 220), poly(r, on, m - 131, 226, m - 129.6, 222, m + 115, 222, m + 114, 226));
        (fitText(r, name, m + 14, 195, 160 * long, 34, on), emblem(r, em, m - 90, 195, 15, on, ''));
        small.slice(0, 3).forEach((q, i) => fitText(r, q, m + (i - 1) * 68, 240, 52, 8, ink, busy ? edge : '', 3));
      }
    }
  else if (part === 'arm') {
    let low = n.kit === 'factory' ? n.j3 : n.kit === 'pro' ? n.j1 : bg,
      lowInk = plain ? ink : clearOn(low);
    for (let m of [0, w])
      if (lay % 2) (emblem(r, em, m, 150, 34, col, edge, 1.25), sideText(r, name, m, 252, 84 * long, 22, ink, 1, busy ? edge : ''), sideText(r, small[1], m, 374, 74, 15, lowInk, 1));
      else (emblem(r, em, m, 56, 15, col, edge), sideText(r, name, m, 162, 118 * long, 42, col, 1), sideText(r, small[0], m, 372, 76, 17, lowInk, 1));
  } else
    for (let m of [138, 374]) {
      let d = m < 256 ? -1 : 1;
      if (lay % 2) (emblem(r, em, m, 112, 32, col, edge, d * 0.35), sideText(r, name, m, 198, 92 * long, 28, ink, d, busy ? edge : ''));
      else (sideText(r, name, m, 150, 148 * long, 44, col, d), emblem(r, em, m, 246, 14, col, edge));
      busy || sideText(r, small[2], m + 36, 176, 72, 10, ink, d);
    }
}

/* patches of camouflage that carry on round the seams */
function camoPatches(r, w, h, cols, seed) {
  let R = rng(seed);
  for (let k = 0; k < 74; k++) {
    let x = R() * w,
      y = R() * h,
      s = 14 + R() * 34,
      a = Array.from({ length: 11 }, () => 0.5 + R() * 0.75),
      lean = R() * 6.28;
    for (let o of [-w, 0, w]) {
      ((r.fillStyle = cols[k % cols.length]), r.beginPath());
      for (let i = 0; i <= 11; i++) {
        let q = (i / 11) * 6.283,
          b = q + 0.2856,
          p = (t, m) => [x + o + Math.cos(t + lean) * s * 1.5 * m, y + Math.sin(t + lean) * s * 0.75 * m],
          [ax, ay] = p(q, a[i % 11]),
          [bx, by] = p(b, (a[i % 11] + a[(i + 1) % 11]) / 2);
        i ? r.quadraticCurveTo(ax, ay, bx, by) : r.moveTo(bx, by);
      }
      r.fill();
    }
  }
}

/* where sponsors fit on each body shape: [along, up, size, width, tilt], the big one on the tail first */
const DEAL_SPOT = {
  A: [[-0.75, 0.945, 17, 66, 0.12], [0.11, 0.925, 12, 50, 0.04]],
  B: [[-0.76, 0.988, 14, 66, 0.08], [-0.31, 0.69, 11, 50, -0.25]],
  C: [[-0.79, 0.972, 16, 70, 0.08], [0.255, 0.755, 12, 46, 0.1]],
  D: [[-0.77, 0.99, 15, 70, 0.08], [0.235, 0.745, 11, 36, 0], [-0.29, 0.72, 12, 50, -0.1]],
  E: [[-0.79, 0.965, 16, 68, 0.08], [-0.42, 0.715, 12, 50, -0.1]],
  F: [[-0.77, 0.965, 16, 70, 0.08], [0.1, 0.755, 13, 58, 0.1], [-0.36, 0.675, 12, 48, -0.1]],
  V: [[-0.72, 1.0, 12, 50, 0.1]],
  R: [[-0.76, 1.015, 15, 66, 0.06]],
};
