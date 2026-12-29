/* Bike and rider looks, graphics kits and rider posing */

const DEFAULT_LOOK = {
  bike: '250',
  make: 'rk',
  c1: '#d7182a',
  c2: '#ffffff',
  c3: '#16161a',
  graphic: 'factory',
  rim: '#1b1b1e',
  frame: '#b9bdc2',
  seat: '#a3121f',
  plateBg: '#ffffff',
  plateNum: '#111111',
  num: '27',
  exhaust: 'ti',
  guards: !0,
  helmet: 'jet',
  h1: '#ffffff',
  h2: '#d7182a',
  h3: '#16161a',
  visor: '#d7182a',
  lens: '#e8742c',
  gog: '#16161a',
  kit: 'factory',
  j1: '#d7182a',
  j2: '#ffffff',
  j3: '#091837',
  p1: '#101c35',
  p2: '#d7182a',
  glove: '#ffffff',
  b1: '#ffffff',
  b2: '#d7182a',
  brace: !0,
  chest: !1,
  name: 'RIDER',
  setup: {},
};

const GRAPHICS = {
  factory: 'Factory race',
  shard: 'Shard',
  slash: 'Slash',
  retro: 'Retro stripe',
  lines: 'Speed lines',
  splat: 'Roost splatter',
  topo: 'Topo map',
  checker: 'Checker fade',
  plain: 'Plain',
};

const HELMETS = { jet: 'Jetstream', split: 'Split', star: 'Starburst', stripe: 'Centre stripe', camo: 'Camo', solid: 'Solid' };

const KITS = {
  factory: 'Factory race',
  chevron: 'Chevron',
  block: 'Colour block',
  stripes: 'Hoops',
  fade: 'Halftone fade',
  slash: 'Slash',
  solid: 'Solid',
};

const SUITS = {
  factory: ['Factory red', 'factory', '#d7182a', '#ffffff', '#091837', '#101c35', '#d7182a', '#ffffff'],
  cobalt: ['Cobalt', 'factory', '#1245b8', '#ff2339', '#091334', '#123e9e', '#ff2339', '#ff2339'],
  blackout: ['Blackout', 'solid', '#17181a', '#2b2e33', '#3d4147', '#17181a', '#2b2e33', '#17181a'],
  bone: ['Bone', 'block', '#e9e6de', '#17181a', '#c8c3b6', '#e9e6de', '#17181a', '#17181a'],
  volt: ['Volt', 'slash', '#17181a', '#c6f000', '#ffffff', '#17181a', '#c6f000', '#c6f000'],
  pacific: ['Pacific', 'fade', '#1473c9', '#ff6a1f', '#ffffff', '#1473c9', '#ffffff', '#ff6a1f'],
  ember: ['Ember', 'chevron', '#ff5a1f', '#1b1c20', '#ffffff', '#1b1c20', '#ff5a1f', '#ffffff'],
  mint: ['Mint', 'stripes', '#1bb39a', '#ffffff', '#17181a', '#ffffff', '#1bb39a', '#17181a'],
  royal: ['Royal', 'factory', '#1747d1', '#ffffff', '#ffd000', '#ffffff', '#1747d1', '#1747d1'],
  grape: ['Grape', 'slash', '#5b2bb5', '#ff4fa3', '#ffffff', '#17181a', '#5b2bb5', '#ff4fa3'],
  desert: ['Desert', 'block', '#b48a56', '#3a2f25', '#e9e1d2', '#3a2f25', '#b48a56', '#3a2f25'],
};

const LIDS = {
  jet: ['Jetstream', 'jet', '#ffffff', '#d7182a', '#16161a', '#d7182a', '#16161a', '#e8742c'],
  night: ['Night shift', 'solid', '#17181a', '#2b2e33', '#2b2e33', '#17181a', '#17181a', '#3a3f47'],
  hornet: ['Hornet', 'split', '#17181a', '#f2c500', '#ffffff', '#f2c500', '#17181a', '#f2c500'],
  reef: ['Reef', 'star', '#bfeef2', '#1473c9', '#ff6a1f', '#ffffff', '#ff6a1f', '#2c7be8'],
  patriot: ['Stripe', 'stripe', '#ffffff', '#1747d1', '#d7182a', '#1747d1', '#d7182a', '#c0c4ca'],
  recon: ['Recon', 'camo', '#6b6f4b', '#3a3c2a', '#9a9470', '#3a3c2a', '#17181a', '#e8742c'],
  lava: ['Lava', 'jet', '#17181a', '#ff5a1f', '#ffd000', '#ff5a1f', '#ffffff', '#e8432c'],
  ghost: ['Ghost', 'split', '#f4f4f2', '#c8ccd2', '#17181a', '#f4f4f2', '#f4f4f2', '#3bbd6e'],
};

const wearSuit = (L, k) => {
  let s = SUITS[k];
  return Object.assign(L, { kit: s[1], j1: s[2], j2: s[3], j3: s[4], p1: s[5], p2: s[6], glove: s[7] });
};

const wearLid = (L, k) => {
  let s = LIDS[k];
  return Object.assign(L, { helmet: s[1], h1: s[2], h2: s[3], h3: s[4], visor: s[5], gog: s[6], lens: s[7] });
};

function loft(rings, seg = 16, cap = !0) {
  let P = [],
    U = [],
    I = [],
    n = rings.length,
    y0 = rings[0][0],
    y1 = rings[n - 1][0];
  rings.forEach(([y, a, b, ox = 0, oz = 0, e = 2], r) => {
    for (let i = 0; i <= seg; i++) {
      let t = (i / seg) * Math.PI * 2,
        c = Math.cos(t),
        s = Math.sin(t),
        k = 2 / e;
      (P.push(ox + a * Math.sign(s) * Math.abs(s) ** k, y, oz + b * Math.sign(c) * Math.abs(c) ** k), U.push(i / seg, (y - y0) / (y1 - y0)));
    }
  });
  for (let r = 0; r < n - 1; r++)
    for (let i = 0; i < seg; i++) {
      let a = r * (seg + 1) + i,
        b = a + seg + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  if (cap)
    for (let [r, f] of [
      [0, 1],
      [n - 1, 0],
    ]) {
      let [y, , , ox = 0, oz = 0] = rings[r],
        c = P.length / 3;
      (P.push(ox, y, oz), U.push(0.5, r ? 1 : 0));
      for (let i = 0; i < seg; i++) {
        let a = r * (seg + 1) + i;
        f ? I.push(c, a + 1, a) : I.push(c, a, a + 1);
      }
    }
  let g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)),
    g.setIndex(I),
    g.computeVertexNormals());
  let N = g.attributes.normal;
  for (let r = 0; r < n; r++) {
    let a = r * (seg + 1),
      b = a + seg,
      x = N.getX(a) + N.getX(b),
      y = N.getY(a) + N.getY(b),
      z = N.getZ(a) + N.getZ(b),
      l = Math.hypot(x, y, z) || 1;
    (N.setXYZ(a, x / l, y / l, z / l), N.setXYZ(b, x / l, y / l, z / l));
  }
  return g;
}

const rod = (a, b, r0, r1 = r0, s = 10) => {
  let A = V3(...a),
    B = V3(...b),
    d = B.clone().sub(A),
    g = new THREE.CylinderGeometry(r1, r0, d.length(), s);
  return (
    g.applyMatrix4(
      new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1)),
    ),
    g
  );
};

const pipe = (pts, r, s = 8, seg = 26) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), seg, r, s);

const box = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).applyMatrix4(M4(x, y, z, rx, ry, rz));

function panel(pts, side, xAt, th = 0.012) {
  let s = new THREE.Shape(),
    c = new THREE.SplineCurve(pts.map((p2) => new THREE.Vector2(p2[0], p2[1])));
  s.setFromPoints(pts.length > 3 ? smoothLoop(pts) : c.getPoints(20));
  let g0 = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 8 }),
    g = tess(g0, 0.09),
    p = g.attributes.position,
    q = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let z = p.getX(i),
      y = p.getY(i),
      d = p.getZ(i);
    ((q[i * 3] = side * (xAt(z, y) + d)), (q[i * 3 + 1] = y), (q[i * 3 + 2] = z));
  }
  if ((p.array.set(q), side > 0)) {
    let a = p.array;
    for (let i = 0; i < a.length; i += 9)
      for (let k = 0; k < 3; k++) {
        let t = a[i + 3 + k];
        ((a[i + 3 + k] = a[i + 6 + k]), (a[i + 6 + k] = t));
      }
  }
  return (g.deleteAttribute('normal'), g.computeVertexNormals(), g);
}

function smoothLoop(p) {
  let o = [],
    n = p.length;
  for (let i = 0; i < n; i++) {
    let a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n],
      k = b[2] ?? 0.3,
      q0 = [lerp(b[0], a[0], k), lerp(b[1], a[1], k)],
      q1 = [lerp(b[0], c[0], k), lerp(b[1], c[1], k)];
    for (let t = 0; t <= 5; t++) {
      let f = t / 5;
      o.push(
        new THREE.Vector2(
          (1 - f) ** 2 * q0[0] + 2 * f * (1 - f) * b[0] + f * f * q1[0],
          (1 - f) ** 2 * q0[1] + 2 * f * (1 - f) * b[1] + f * f * q1[1],
        ),
      );
    }
  }
  return o;
}

function tess(g, max) {
  g = g.index ? g.toNonIndexed() : g;
  let P = Array.from(g.attributes.position.array);
  for (let it = 0; it < 4; it++) {
    let o = [],
      ch = !1;
    for (let i = 0; i < P.length; i += 9) {
      let v = [P.slice(i, i + 3), P.slice(i + 3, i + 6), P.slice(i + 6, i + 9)],
        d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
        e = [d(v[0], v[1]), d(v[1], v[2]), d(v[2], v[0])],
        m = e.indexOf(Math.max(...e));
      if (e[m] > max) {
        ch = !0;
        let a = v[m],
          b = v[(m + 1) % 3],
          c = v[(m + 2) % 3],
          q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        o.push(...a, ...q, ...c, ...q, ...b, ...c);
      } else o.push(...v[0], ...v[1], ...v[2]);
    }
    if (((P = o), !ch)) break;
  }
  let r = new THREE.BufferGeometry();
  return (r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), r);
}

function fender(path, arch = 0.035, th = 8e-3) {
  let P = [],
    I = [],
    n = path.length,
    m = 8;
  for (let o of [th, 0])
    path.forEach(([z, y, w2], i) => {
      let a = path[Math.max(0, i - 1)],
        b = path[Math.min(n - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        nz = (b[1] - a[1]) / l,
        ny = -(b[0] - a[0]) / l,
        f = ny < 0 ? -1 : 1;
      for (let k = 0; k <= m; k++) {
        let t = (k / m) * 2 - 1,
          d = -arch * t * t * Math.abs(t) + o + (Math.abs(t) < 0.3 ? 6e-3 : 0);
        P.push(t * w2, y + ny * f * d, z + nz * f * d);
      }
    });
  let w = m + 1;
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < n - 1; i++)
      for (let k = 0; k < m; k++) {
        let a = s * n * w + i * w + k,
          b = a + 1,
          c = a + w,
          d = c + 1;
        path[1][0] > path[0][0] != (s === 1) ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c);
      }
  let g = new THREE.BufferGeometry();
  return (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setIndex(I), g.toNonIndexed());
}

const LZ0 = -1.08;

const LZ1 = 1.12;

const LY0 = 0.4;

const LY1 = 1.14;

/* side pictures fill the top 712 rows of the 1024 square, decals sit below */
const sideV = (v) => 1 - ((1 - v) * 712) / 1024;

function soften(g, lim = 0.62) {
  (g.deleteAttribute('normal'), g.computeVertexNormals());
  let p = g.attributes.position,
    n = g.attributes.normal,
    M = /* @__PURE__ */ new Map(),
    k = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`,
    F = n.array.slice();
  for (let i = 0; i < p.count; i++) {
    let q = k(i);
    M.has(q) ? M.get(q).push(i) : M.set(q, [i]);
  }
  for (let l of M.values())
    for (let i of l) {
      let x = 0,
        y = 0,
        z = 0;
      for (let j of l)
        F[i * 3] * F[j * 3] + F[i * 3 + 1] * F[j * 3 + 1] + F[i * 3 + 2] * F[j * 3 + 2] > lim &&
          ((x += F[j * 3]), (y += F[j * 3 + 1]), (z += F[j * 3 + 2]));
      let d = Math.hypot(x, y, z) || 1;
      n.setXYZ(i, x / d, y / d, z / d);
    }
  return g;
}

function sideUV(g) {
  g = soften(g.index ? g.toNonIndexed() : g);
  let p = g.attributes.position,
    u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    let cx = p.getX(i) + p.getX(i + 1) + p.getX(i + 2),
      L = cx >= 0;
    for (let k = i; k < i + 3; k++) {
      let a = (p.getZ(k) - LZ0) / (LZ1 - LZ0);
      ((u[k * 2] = L ? 1 - a : a), (u[k * 2 + 1] = sideV(((p.getY(k) - LY0) / (LY1 - LY0)) * 0.5 + (L ? 0.5 : 0))));
    }
  }
  return (g.setAttribute('uv', new THREE.BufferAttribute(u, 2)), g);
}

function paintGraphic(c, w, h, k, L, seed = 5) {
  let R = rng(seed),
    X = (z) => ((z - LZ0) / (LZ1 - LZ0)) * w,
    Y = (y) => (1 - (y - LY0) / (LY1 - LY0)) * h,
    poly2 = (f, ...p) => {
      ((c.fillStyle = f), c.beginPath(), p.forEach(([z, y], i) => (i ? c.lineTo(X(z), Y(y)) : c.moveTo(X(z), Y(y)))), c.fill());
    };
  if (((c.fillStyle = L.c1), c.fillRect(0, 0, w, h), k === 'factory')) {
    let g = c.createLinearGradient(X(-0.2), 0, X(0.55), 0);
    (g.addColorStop(0, mixHex(L.c1, '#000000', 0.35)),
      g.addColorStop(0.45, L.c1),
      g.addColorStop(1, mixHex(L.c1, '#ffffff', 0.12)),
      (c.fillStyle = g),
      c.fillRect(0, 0, w, h),
      poly2(L.c3, [0.56, 0.8], [0.4, 0.46], [0.1, 0.46], [0.17, 0.68], [-0.02, 0.87], [0.2, 0.815]),
      poly2(L.c2, [0.56, 0.845], [0.22, 0.838], [-0.1, 0.905], [-0.16, 0.93], [0.18, 0.872], [0.56, 0.885]),
      poly2(L.c2, [0.47, 0.72], [0.36, 0.5], [0.335, 0.5], [0.44, 0.73]),
      poly2(L.c2, [0.42, 0.72], [0.325, 0.53], [0.31, 0.54], [0.395, 0.72]));
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 9; j++) {
        let q = 5.5 * (1 - i / 26);
        ((c.fillStyle = L.c1), c.beginPath(), c.arc(X(0.1 + i * 0.013 + (j % 2) * 6e-3), Y(0.66 - j * 0.02 + i * 4e-3), q, 0, 7), c.fill());
      }
    (poly2(L.c3, [-0.42, 1.14], [-0.52, 0.92], [-0.8, 0.92], [-1.1, 1], [-1.1, 1.14]),
      poly2(L.c2, [-0.46, 1.14], [-0.55, 0.94], [-0.575, 0.94], [-0.49, 1.14]),
      poly2(L.c1, [-0.86, 1.14], [-0.93, 1], [-1.1, 1.03], [-1.1, 1.14]),
      poly2(L.c3, [0.55, 1], [0.72, 0.8], [0.8, 0.8], [0.66, 1]),
      poly2(L.c2, [0.68, 1], [0.82, 0.8], [0.845, 0.8], [0.71, 1]),
      poly2(L.c3, [0.95, 1], [1, 0.7], [1.12, 0.7], [1.12, 1]));
  }
  if (
    (k === 'shard' &&
      (poly2(L.c2, [0.5, 0.98], [0.12, 0.5], [-0.02, 0.5], [0.2, 0.82], [-0.05, 0.98]),
      poly2(L.c3, [0.42, 0.74], [0.2, 0.5], [0.08, 0.5], [0.3, 0.86]),
      poly2(L.c2, [-0.3, 1.14], [-0.62, 0.8], [-1.1, 0.98], [-1.1, 1.14]),
      poly2(L.c3, [-0.72, 1.14], [-0.86, 0.96], [-1.1, 1.02], [-1.1, 1.14]),
      poly2(L.c3, [0.8, 1.1], [0.9, 0.7], [0.96, 0.7], [0.88, 1.1]),
      poly2(L.c2, [0.92, 1.1], [1, 0.7], [1.12, 0.7], [1.12, 1.1])),
    k === 'slash')
  ) {
    for (let i = 0; i < 5; i++)
      poly2(i % 2 ? L.c3 : L.c2, [0.55 - i * 0.1, 1.14], [0.3 - i * 0.1, 0.4], [0.25 - i * 0.1, 0.4], [0.5 - i * 0.1, 1.14]);
    (poly2(L.c2, [-0.6, 1.14], [-0.8, 0.8], [-0.95, 0.8], [-0.75, 1.14]), poly2(L.c3, [0.7, 1.1], [0.8, 0.7], [0.86, 0.7], [0.76, 1.1]));
  }
  if (
    (k === 'retro' &&
      [
        [L.c2, 0.9, 0.05],
        [L.c3, 0.835, 0.03],
        [L.c2, 0.79, 0.02],
      ].forEach(([f, y, t]) => poly2(f, [1.12, y - 0.1], [0.1, y], [-1.1, y + 0.16], [-1.1, y + 0.16 + t], [0.1, y + t], [1.12, y + t - 0.1])),
    k === 'lines')
  ) {
    for (let i = 0; i < 46; i++) {
      let y = 0.42 + R() * 0.7,
        z = -1.1 + R() * 1.7,
        l = 0.15 + R() * 0.7;
      ((c.globalAlpha = 0.55 + R() * 0.45), poly2(R() < 0.6 ? L.c2 : L.c3, [z, y], [z + l, y + 0.02 + l * 0.07], [z + l, y + 0.028 + l * 0.07]));
    }
    c.globalAlpha = 1;
  }
  if (k === 'splat')
    for (let i = 0; i < 230; i++) {
      let t = R(),
        z = -1.1 + t * 1.5,
        r = R() ** 3 * 34 * (1.2 - t);
      ((c.fillStyle = R() < 0.6 ? L.c3 : L.c2),
        c.beginPath(),
        c.ellipse(X(z), Y(0.42 + R() * (0.3 + (1 - t) * 0.5)), r * 1.9, r, -0.35, 0, 7),
        c.fill());
    }
  if (k === 'topo') {
    c.lineWidth = 3;
    for (let i = 0; i < 17; i++) {
      ((c.strokeStyle = i % 4 ? L.c2 : L.c3), (c.globalAlpha = i % 4 ? 0.75 : 1), c.beginPath());
      for (let x = 0; x <= w; x += 8) {
        let y = h * (i / 15) + (vnoise(x * 9e-3, i * 0.25, 7) - 0.5) * 150 + (vnoise(x * 0.025, i * 0.3, 8) - 0.5) * 40;
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  if (k === 'checker') {
    let s = w / 46;
    for (let i = 0; i < 46; i++)
      for (let j = 0; j < h / s; j++)
        if ((i + j) % 2) {
          let f = 1 - i / 30;
          if (f <= 0) continue;
          c.fillStyle = L.c2;
          let q = s * Math.min(1, f * 1.3);
          c.fillRect(i * s + (s - q) / 2, j * s + (s - q) / 2, q, q);
        }
    poly2(L.c3, [0.45, 0.98], [0.25, 0.5], [0.19, 0.5], [0.38, 0.98]);
  }
}

const mixHex = (a, b, t) => '#' + C3(a).lerp(C3(b), t).getHexString();

const DECAL_AREAS = {
  wing: [12, 880, 163, 141],
  tail: [12, 716, 384, 78],
  nose: [408, 716, 426, 78],
  can: [848, 716, 164, 78],
  fork: [12, 800, 346, 75],
  pad: [372, 800, 280, 75],
  arm: [668, 800, 344, 75],
};

const DECAL_FONT = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif';

const inkOn = (r) => (C3(r).getHSL({}).l > 0.36 ? '#101218' : '#ffffff');

function decalText(r, t, e, n, i, s, a, o, c = 0) {
  (r.save(),
    r.translate(e, n),
    r.rotate(c),
    (r.font = 'italic 900 ' + i + 'px ' + DECAL_FONT),
    (r.textAlign = 'center'),
    (r.textBaseline = 'middle'),
    o && ((r.lineWidth = i * 0.07), (r.lineJoin = 'round'), (r.strokeStyle = o), r.strokeText(t, 0, 0, s)),
    (r.fillStyle = a),
    r.fillText(t, 0, 0, s),
    r.restore());
}

function shape(r, t, ...e) {
  ((r.fillStyle = t), r.beginPath(), r.moveTo(e[0], e[1]));
  for (let n = 2; n < e.length; n += 2) r.lineTo(e[n], e[n + 1]);
  (r.closePath(), r.fill());
}

function bikeDecals(r, t, e) {
  let { c1: n, c2: i, c3: s } = t,
    a = inkOn(s),
    o = t.graphic === 'plain';
  for (let [A, [l, c, h, f]] of Object.entries(DECAL_AREAS)) {
    (r.save(), r.translate(l, c));
    let u = (p, g = 0, left = 0, d = h, v = f) => {
      ((r.fillStyle = p), r.fillRect(g, left, d, v));
    };
    if ((u(n, -3, -3, h + 6, f + 6), r.beginPath(), r.rect(0, 0, h, f), r.clip(), A === 'wing'))
      if (o) u(s);
      else {
        u('#17191e');
        for (let p = 0; p < 160; p += 4) shape(r, '#2b2d32', p, f, p + 2, f, p + 57, 0, p + 55, 0);
        (shape(r, n, 0, 12, 77, 97, 128, 76, 163, 15, 163, 141, 0, 141), shape(r, i, 0, 56, 116, 124, 161, 99, 161, 103, 110, 136, 0, 84));
        for (let p = 0; p < 4; p++) {
          let g = 85 + 13 * p;
          (shape(r, '#08090a', g, 42, g + 9, 42, g - 5, 88 - p * 5, g - 15, 93 - p * 5),
            shape(r, '#686869', g + 7, 42, g + 9, 42, g - 5, 88 - p * 5));
        }
      }
    else if (A === 'can') {
      u('#181a23');
      for (let p = 0; p < 240; p += 7) shape(r, '#2c2e34', p, 0, p + 3, 0, p - 73, f, p - 76, f);
      (shape(r, '#fe3526', 6, 63, 66, 6, 154, 6, 96, 63),
        decalText(r, 'TORQUE', 82, 34, 47, 147, '#fff', '#0b0c10'),
        decalText(r, t.exhaust === 'ti' ? 'T I T A N I U M' : 'F A C T O R Y', 80, 62, 14, 110, '#ffda54', '#10131a'));
    } else if (A === 'pad' || A === 'arm') {
      (u('#13151a'), u(n, 0, 4, h, 7), u(n, 0, f - 11, h, 7));
      for (let p = -1; p < 4; p++)
        for (let g of [0, h - 49]) shape(r, p % 2 ? n : i, g + p * 12, 7, g + 8 + p * 12, 7, g - 14 + p * 12, f - 7, g - 23 + p * 12, f - 7);
      decalText(r, A === 'pad' ? 'ROOST' : 'DIRTWORX', h / 2, f * 0.49, 65, h - 97, '#f8f9fa', '#090a0e');
    } else if (!o && A === 'fork') {
      shape(r, s, 0, 0, 322, 0, 258, f, 0, f);
      for (let p of [0, 16]) shape(r, i, 327 + p, 0, 335 + p, 0, 271 + p, f, 263 + p, f);
      (decalText(r, 'MOTOLITE', 181, 35, 51, 166, a), decalText(r, '• 48', 69, 35, 29, 54, a));
    } else if (!o) {
      let p = A === 'nose';
      for (let g = 0; g < 2; g++) {
        (r.save(),
          g && (r.translate(0, f), r.scale(1, -1)),
          shape(r, s, 0, 0, h, 0, h, 9, h * 0.15, f * 0.49, 0, f * 0.49),
          shape(r, i, h * 0.76, 9, h * 0.32, f * 0.37, h * 0.52, 7));
        for (let m = 0; m < 3; m++) {
          let c2 = h * 0.3 + m * 15;
          shape(r, n, c2, 0, c2 + 10, 0, c2 - 29, 26, c2 - 38, 26);
        }
        r.restore();
      }
      (r.translate(p ? h * 0.78 : h * 0.32, f / 2),
        r.rotate(Math.PI / 2),
        decalText(r, e.name, 0, -19, 30, 49, '#fff', '#121216'),
        decalText(r, p ? 'RACING' : 'TORQUE', 0, 6, 19, 44, '#fff', '#121216'),
        decalText(r, p ? 'MX' : 'MOTOLITE', 0, 23, 17, 44, '#fff', '#121216'));
    }
    r.restore();
  }
}

/* number panel on each side: outline, then where the number goes [z, y, size, width]. Left side first, then right, where the exhaust needs room */
const PANEL = {
  A: [
    [
      [-0.174, 0.929],
      [-0.195, 0.672],
      [-0.341, 0.664],
      [-0.537, 0.795],
      [-0.601, 0.948],
      [-0.52, 0.96],
    ],
    [-0.337, 0.816, 123, 120],
  ],
  B: [
    [
      [-0.205, 0.93],
      [-0.235, 0.735],
      [-0.425, 0.757],
      [-0.62, 0.9],
      [-0.7, 0.99],
      [-0.5, 0.968],
    ],
    [-0.39, 0.85, 92, 108],
  ],
  C: [
    [
      [-0.3, 0.928],
      [-0.228, 0.7],
      [-0.306, 0.625],
      [-0.462, 0.64],
      [-0.62, 0.8],
      [-0.665, 0.968],
      [-0.5, 0.958],
    ],
    [-0.43, 0.79, 135, 128],
  ],
  D: [
    [
      [-0.165, 0.915],
      [-0.162, 0.69],
      [-0.203, 0.625],
      [-0.456, 0.665],
      [-0.66, 0.892],
      [-0.66, 0.966],
      [-0.45, 0.95],
    ],
    [-0.36, 0.795, 138, 132],
  ],
  E: [
    [
      [-0.235, 0.928],
      [-0.186, 0.666],
      [-0.306, 0.638],
      [-0.49, 0.722],
      [-0.63, 0.86],
      [-0.62, 0.962],
      [-0.46, 0.956],
    ],
    [-0.39, 0.805, 118, 120],
  ],
  F: [
    [
      [-0.18, 0.934],
      [-0.166, 0.735],
      [-0.24, 0.69],
      [-0.395, 0.715],
      [-0.57, 0.857],
      [-0.62, 0.988],
      [-0.46, 0.972],
    ],
    [-0.36, 0.835, 108, 116],
  ],
  V: [
    [
      [-0.325, 0.938],
      [-0.17, 0.73],
      [-0.035, 0.632],
      [0.005, 0.72],
      [-0.035, 0.945],
    ],
    [-0.128, 0.832, 98, 96],
  ],
  R: [
    [
      [-0.174, 0.929],
      [-0.195, 0.672],
      [-0.341, 0.664],
      [-0.537, 0.795],
      [-0.601, 0.948],
      [-0.52, 0.96],
    ],
    [-0.337, 0.816, 123, 120],
  ],
};

const PANEL_R = [
  [
    [-0.176, 0.927],
    [-0.178, 0.765],
    [-0.3, 0.8],
    [-0.565, 0.918],
    [-0.641, 0.978],
    [-0.51, 0.961],
  ],
  [-0.3, 0.872, 57, 83],
];

/* each brand's team paint. c(colour, ...points in metres along and up the bike), t(text, z, y, size, width, colour, outline, tilt) */
const TEAM_PAINT = {
  rk(c, t, [a, b, k], code) {
    c(k, [0.017, 0.934], [0.108, 0.949], [0.493, 0.857], [0.388, 0.711], [0.158, 0.845]);
    c(b, [0.102, 0.96], [0.347, 0.946], [0.462, 0.886], [0.364, 0.907]);
    for (let i = 0; i < 3; i++) {
      let q = 0.49 - i * 0.02;
      c(a, [q, 0.875], [q - 0.01, 0.875], [q - 0.09, 0.767], [q - 0.072, 0.773]);
    }
    t('RK', 0.267, 0.851, 60, 113, inkOn(k), k, 0.277);
    t(code, 0.387, 0.757, 17, 39, inkOn(k), k, 0.37);
  },
  vantor(c, t, [a, b, k], code) {
    // three claw marks raked across the shroud
    for (let i = 0; i < 3; i++) {
      let q = 0.2 + i * 0.125;
      c(b, [q - 0.26, 0.99], [q - 0.17, 0.99], [q + 0.06, 0.66 - i * 0.02], [q + 0.1, 0.5], [q - 0.01, 0.64]);
      c(k, [q - 0.165, 0.99], [q - 0.15, 0.99], [q + 0.075, 0.665 - i * 0.02], [q + 0.1, 0.52]);
    }
    c(b, [-0.24, 0.965], [0.6, 0.9], [0.6, 0.875], [-0.24, 0.94]);
    t('VANTOR', 0.215, 0.868, 45, 168, k, b, 0.12);
    t(code, 0.49, 0.79, 19, 48, k, b, 0.3);
  },
  tsuro(c, t, [a, b, k], code) {
    // solid colour with one long wave and fine speed lines
    c(k, [-0.32, 0.86], [0.02, 0.79], [0.25, 0.68], [0.36, 0.59], [0.1, 0.55], [-0.2, 0.72]);
    c(b, [-0.32, 0.9], [0.06, 0.828], [0.3, 0.71], [0.47, 0.7], [0.35, 0.64], [0.2, 0.7], [0.0, 0.79], [-0.32, 0.875]);
    for (let i = 0; i < 5; i++)
      c(
        mixHex(a, '#ffffff', 0.35),
        [-0.28 + i * 0.05, 0.982 - i * 0.004],
        [0.1 + i * 0.03, 0.978 - i * 0.008],
        [0.1 + i * 0.03, 0.974 - i * 0.008],
        [-0.28 + i * 0.05, 0.979 - i * 0.004],
      );
    t('TSURO', 0.165, 0.888, 56, 152, b, k, 0.06);
    t(code, 0.4, 0.808, 22, 44, b, k, 0.05);
  },
  kestrel(c, t, [a, b, k], code) {
    // flat colour blocks, split straight across
    c(b, [-0.2, 0.862], [0.56, 0.79], [0.5, 0.5], [0.1, 0.5], [-0.2, 0.8]);
    c(k, [-0.2, 0.878], [0.56, 0.806], [0.56, 0.79], [-0.2, 0.862]);
    c(k, [0.24, 0.62], [0.42, 0.603], [0.41, 0.57], [0.25, 0.586]);
    c(a, [0.24, 0.578], [0.4, 0.562], [0.39, 0.53], [0.25, 0.545]);
    t('KESTREL', 0.272, 0.742, 48, 131, k, null, 0.09);
    t(code, 0.36, 0.665, 24, 60, a, null, 0.09);
    t('READY TO FLY', 0.15, 0.925, 17, 130, k, null, 0.05);
  },
  solara(c, t, [a, b, k], code) {
    // sunburst from the front corner over a dark belly
    c(b, [-0.24, 0.82], [0.04, 0.77], [0.3, 0.76], [0.53, 0.8], [0.53, 0.6], [0, 0.6]);
    for (let i = 0; i < 7; i++) {
      let q = 0.35 + i * 0.2;
      c(
        i % 2 ? b : k,
        [0.53, 0.82],
        [0.53 - 0.34 * Math.sin(q), 0.82 + 0.34 * Math.cos(q) * 0.62],
        [0.53 - 0.34 * Math.sin(q + 0.085), 0.82 + 0.34 * Math.cos(q + 0.085) * 0.62],
      );
    }
    c(k, [-0.24, 0.835], [0.04, 0.785], [0.3, 0.775], [0.53, 0.815], [0.53, 0.8], [0.3, 0.76], [0.04, 0.77], [-0.24, 0.82]);
    t('SOLARA', 0.13, 0.873, 47, 148, b, null, 0.02);
    t(code, 0.32, 0.708, 25, 60, a, null, 0);
  },
  borealis(c, t, [a, b, k], code) {
    // ice shards
    for (let [q, w, y] of [
      [0.02, 0.1, 0.94],
      [0.12, 0.13, 0.9],
      [0.24, 0.1, 0.93],
      [0.34, 0.15, 0.86],
      [0.47, 0.1, 0.88],
    ]) {
      c(b, [q, y + 0.05], [q + w, y + 0.02], [q + w * 0.4, y - 0.13]);
      c(mixHex(b, k, 0.55), [q + w, y + 0.02], [q + w * 0.4, y - 0.13], [q + w * 1.1, y - 0.07]);
    }
    c(k, [-0.19, 0.95], [0.58, 0.88], [0.6, 0.862], [0.1, 0.9], [-0.19, 0.93]);
    t('BOREALIS', 0.2, 0.905, 36, 176, k, a, 0.1);
    t(code, 0.475, 0.822, 18, 46, k, a, 0.16);
  },
  volta(c, t, [a, b, k], code) {
    // circuit lines
    for (let i = 0; i < 6; i++) {
      let y = 0.93 - i * 0.055,
        q = 0.05 + (i % 3) * 0.06;
      c(
        i % 2 ? mixHex(a, '#ffffff', 0.22) : b,
        [q, y],
        [q + 0.16, y - 0.012],
        [q + 0.23, y - 0.075],
        [0.5, y - 0.095],
        [0.5, y - 0.103],
        [q + 0.226, y - 0.084],
        [q + 0.156, y - 0.02],
        [q, y - 0.008],
      );
    }
    c(b, [0.3, 0.62], [0.44, 0.6], [0.4, 0.53], [0.27, 0.5]);
    t('VOLTA', 0.24, 0.79, 56, 152, k, a, 0.12);
    t(code, 0.345, 0.572, 22, 60, a, null, 0.05);
  },
};

function liveryTex(r, y = !1) {
  let e = y ? 1 : 2,
    make = MAKES[r.make] ? r.make : 'rk',
    n = MAKES[make],
    L = BIKES[r.bike],
    ST = L.style || n.style;
  return tex(
    canvas(1024 * e, 1024 * e, (s) => {
      s.scale(e, e);
      for (let a of [!0, !1]) {
        (s.save(), s.translate(0, a ? 0 : 356), s.beginPath(), s.rect(0, 0, 1024, 356), s.clip());
        let team = r.graphic === 'factory',
          { c1: u, c2: L2, c3: g, plateBg: m, plateNum: num } = r;
        if (team && make !== 'rk') ((s.fillStyle = u), s.fillRect(0, 0, 1024, 356));
        else (s.save(), a && (s.translate(1024, 0), s.scale(-1, 1)), paintGraphic(s, 1024, 356, r.graphic, r), s.restore());
        let o = (px) => {
            let b = (px - LZ0) / (LZ1 - LZ0);
            return (a ? 1 - b : b) * 1024;
          },
          A = (E) => (1 - (E - LY0) / (LY1 - LY0)) * 356,
          t = (st, z, y2, size, w, col, edge, tilt = 0) => decalText(s, st, o(z), A(y2), size, w, col, edge, a ? -tilt : tilt),
          c = (on, ...b) => shape(s, on, ...b.flatMap(([c1, S]) => [o(c1), A(S)])),
          full = ST === 'V' || (a && ST !== 'F') || ST === 'R',
          [area, spot] = full || (a && ST === 'F') ? PANEL[ST] : PANEL_R,
          mv = ST === 'C' && !full ? -0.07 : ST === 'B' && !full ? -0.03 : 0;
        if (team) TEAM_PAINT[make](c, t, [u, L2, g], L.code.toUpperCase());
        // side panel behind the number, then the number panel itself
        if (team && ST !== 'V')
          c(make === 'tsuro' || make === 'vantor' ? u : make === 'borealis' ? u : g, [-0.52, 1.1], [-0.6, 0.9], [-1.08, 0.94], [-1.08, 1.12]);
        (c(m, ...area.map(([z, y2]) => [z + mv, y2])),
          (s.lineJoin = 'round'),
          (s.lineWidth = 6),
          (s.strokeStyle = make === 'kestrel' ? '#ffffff' : g),
          s.stroke(),
          (s.lineWidth = 2),
          (s.strokeStyle = u),
          s.stroke());
        t(r.num, spot[0] + mv, spot[1], spot[2], spot[3], num, null, area === PANEL_R[0] ? 0.215 : 0.08);
        if (area !== PANEL_R[0] && ST !== 'V' && ST !== 'B') t('FULL THROTTLE', spot[0] + 0.05, area[2][1] + 0.034, 12, 70, inkOn(m));
        if (!team && r.graphic !== 'plain')
          (t(n.name, 0.25, 0.84, 46, 150, inkOn('#12131a'), '#12131a', 0.2),
            t(L.code.toUpperCase(), 0.387, 0.757, 17, 39, inkOn('#12131a'), '#12131a', 0.3));
        if (team && ST !== 'V')
          t('ROOST', -0.72, 1.0, 16, 50, inkOn(make === 'tsuro' || make === 'vantor' || make === 'borealis' ? u : g), null, 0.16);
        for (let [E, b] of ST === 'V'
          ? [
              [0.1, 0.94],
              [0.44, 0.8],
              [0.12, 0.55],
            ]
          : [
              [0.1, 0.887],
              [0.465, 0.805],
              [-0.208, 0.911],
              [-0.514, 0.909],
            ])
          for (let [T, S] of [
            [3.2, '#191a1f'],
            [2.4, '#c8cbd0'],
            [1.2, '#363940'],
          ])
            ((s.fillStyle = S), s.beginPath(), s.arc(o(E), A(b), T, 0, Math.PI * 2), s.fill());
        s.restore();
      }
      ASSETS && bikeDecals(s, r, n);
    }),
  );
}

function plateTex(r, t = !1) {
  let e = t ? 1 : 2;
  return tex(
    canvas(256 * e, 256 * e, (n) => {
      (n.scale(e, e), (n.fillStyle = r.plateBg), n.fillRect(0, 0, 256, 256));
      for (let i = 0; i < 2; i++)
        (n.save(),
          i && (n.translate(256, 0), n.scale(-1, 1)),
          shape(n, r.c3, 0, 0, 52, 0, 24, 56, 21, 133, 72, 235, 128, 250, 0, 256),
          shape(n, r.c1, 0, 0, 39, 0, 13, 70, 17, 128, 51, 207, 0, 225),
          n.restore());
      (shape(n, r.c3, 0, 0, 256, 0, 218, 40, 38, 40),
        shape(n, r.c1, 26, 37, 230, 37, 219, 43, 37, 43),
        decalText(n, 'FULL THROTTLE', 128, 21, 25, 150, inkOn(r.c3)),
        decalText(n, r.num, 124, 127, 181, 173, r.plateNum),
        decalText(n, (MAKES[r.make] || MAKES.rk).name, 128, 212, 24, 101, inkOn(r.plateBg)));
    }),
  );
}

const SHARED = {};

let ASSETS = null;

function wheelGeo(front) {
  let key = front ? 'wf' : 'wr';
  if (SHARED[key]) return SHARED[key];
  let R = 0.34,
    tw = front ? 0.043 : 0.057,
    tr = front ? 0.043 : 0.053,
    tyre = [],
    n = front ? 44 : 38,
    tg = new THREE.TorusGeometry(R - tr - 0.012, tr, 10, 40);
  (tg.applyMatrix4(M4(0, 0, 0, 0, Math.PI / 2)), tg.scale(tw / tr, 1, 1), tyre.push([tg, '#141414']));
  for (let i = 0; i < n; i++)
    for (let [x, off, w] of i % 2
      ? [[0, 0, 0.034]]
      : [
          [-tw * 0.62, 0, 0.024],
          [tw * 0.62, 0, 0.024],
        ]) {
      let a = (i / n) * Math.PI * 2,
        r = R - 6e-3 - Math.abs(x) * 0.28;
      tyre.push([box(w, 0.02, 0.02, 0, 0, 0), '#1c1c1c', M4(x, Math.cos(a) * r, Math.sin(a) * r, a, 0, 0)]);
    }
  for (let i = 0; i < n; i += 1)
    for (let s of [-1, 1]) {
      let a = ((i + 0.5) / n) * Math.PI * 2,
        r = R - 0.034;
      tyre.push([box(0.014, 0.024, 0.017), '#1a1a1a', M4(s * (tw + 1e-3), Math.cos(a) * r, Math.sin(a) * r, a, 0, s * -0.5)]);
    }
  let rr = R - tr * 2 - 8e-3,
    rim = new THREE.LatheGeometry(
      [
        [rr - 0.016, -0.02],
        [rr + 0.012, -0.03],
        [rr + 0.016, -0.026],
        [rr, -0.012],
        [rr, 0.012],
        [rr + 0.016, 0.026],
        [rr + 0.012, 0.03],
        [rr - 0.016, 0.02],
        [rr - 0.016, -0.02],
      ].map((p) => new THREE.Vector2(...p)),
      44,
    );
  rim.applyMatrix4(M4(0, 0, 0, 0, 0, Math.PI / 2));
  let metal = [
    [rod([-0.055, 0, 0], [0.055, 0, 0], 0.03, 0.03, 14), '#c8ccd2'],
    [rod([-0.09, 0, 0], [0.09, 0, 0], 0.012), '#999'],
  ];
  for (let i = 0; i < 32; i++) {
    let a = (i / 32) * 6.283,
      b = a + (i % 4 < 2 ? 0.42 : -0.42),
      s = i % 2 ? 0.04 : -0.04;
    metal.push([
      rod([s, Math.cos(b) * 0.03, Math.sin(b) * 0.03], [s * 0.12, Math.cos(a) * (rr - 0.01), Math.sin(a) * (rr - 0.01)], 18e-4, 18e-4, 4),
      '#d5d8dc',
    ]);
  }
  let dr = front ? 0.13 : 0.11,
    disc = new THREE.RingGeometry(dr - 0.035, dr, 30, 1),
    dx = front ? 0.07 : -0.07;
  for (let f of [1, -1]) metal.push([disc.clone(), '#aeb2b8', M4(dx + f * 15e-4, 0, 0, 0, (f * Math.PI) / 2)]);
  for (let i = 0; i < 5; i++) {
    let a = i * 1.2566;
    metal.push([rod([dx, 0, 0], [dx, Math.cos(a) * dr * 0.8, Math.sin(a) * dr * 0.8], 6e-3, 6e-3, 5), '#888']);
  }
  if (!front) {
    let sp = [];
    for (let i = 0; i < 48; i++) {
      let a = (i / 48) * 6.283,
        r = i % 2 ? 0.108 : 0.1;
      sp.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    let h = new THREE.Shape(sp);
    (h.holes.push(new THREE.Path().absarc(0, 0, 0.07, 0, 6.283)),
      metal.push([new THREE.ExtrudeGeometry(h, { depth: 6e-3, bevelEnabled: !1 }), '#d9b04a', M4(0.06, 0, 0, 0, Math.PI / 2)]));
  }
  return (SHARED[key] = { tyre: bake(tyre), rim, metal: bake(metal) });
}

const HY = -HB;

class BikeModel {
  constructor(L, lod = 0) {
    ((this.g = new THREE.Group()), (this.L = L), (this.lod = lod), ASSETS ? this.buildGlb(L) : this.build(L));
  }
  build(L) {
    let g = this.g;
    g.clear();
    let two = !!BIKES[L.bike].twoStroke;
    this.mats = {
      liv: new THREE.MeshStandardMaterial({ map: liveryTex(L), roughness: 0.34, metalness: 0.02, side: THREE.DoubleSide }),
      metal: new THREE.MeshStandardMaterial({ vertexColors: !0, metalness: 0.82, roughness: 0.34 }),
      dark: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.72, metalness: 0.05 }),
      rim: new THREE.MeshStandardMaterial({ color: L.rim, metalness: 0.55, roughness: 0.3, side: THREE.DoubleSide }),
      tyre: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.95 }),
      plate: new THREE.MeshStandardMaterial({ map: plateTex(L), roughness: 0.4 }),
    };
    let M = this.mats,
      add = (p, geo, mat) => {
        let m = new THREE.Mesh(geo, mat);
        return ((m.castShadow = !0), p.add(m), m);
      },
      body = new THREE.Group();
    ((body.position.y = HY), g.add(body), (this.body = body));
    let plastic = [],
      metal = [],
      dark = [],
      shr = (z, y) => 0.075 + 0.105 * smooth(-0.1, 0.34, z) * smooth(0.45, 0.74, y) - 0.05 * smooth(0.9, 1, y),
      sp = (z, y) => 0.072 + 0.045 * smooth(-0.05, -0.35, z) * smooth(0.98, 0.7, y);
    for (let s of [1, -1]) {
      (plastic.push(
        panel(
          [
            [0.43, 0.95, 0.2],
            [0.5, 0.8, 0.3],
            [0.42, 0.6, 0.3],
            [0.27, 0.5, 0.3],
            [0.12, 0.6, 0.35],
            [-0.03, 0.8, 0.3],
            [-0.06, 0.9, 0.2],
            [0.16, 0.985, 0.3],
          ],
          s,
          shr,
        ),
        panel(
          [
            [-0.12, 0.91, 0.2],
            [-0.15, 0.61, 0.25],
            [-0.4, 0.62, 0.3],
            [-0.68, 0.9, 0.3],
            [-0.62, 0.985, 0.2],
            [-0.3, 0.955, 0.3],
          ],
          s,
          sp,
        ),
      ),
        dark.push([box(0.035, 0.24, 0.13, s * 0.115, 0.72, 0.3, -0.16), '#202226']));
      for (let i = 0; i < 7; i++) dark.push([box(0.037, 6e-3, 0.128, s * 0.117, 0.63 + i * 0.03, 0.315 - i * 4e-3, -0.16), '#4a4d52']);
      L.guards &&
        plastic.push(
          panel(
            [
              [0.77, 0.56, 0.3],
              [0.8, 0.28, 0.3],
              [0.74, 0.27, 0.3],
              [0.66, 0.56, 0.3],
            ].map((p) => [p[0] - 0.72, p[1] - 0.34, p[2]]),
            s,
            () => 0.118,
            0.01,
          ),
        );
    }
    let guard = L.guards ? [plastic.splice(2, 1)[0], plastic.pop()] : [];
    (plastic.push(
      fender(
        [
          [-0.3, 0.975, 0.085],
          [-0.5, 1, 0.098],
          [-0.72, 1.04, 0.1],
          [-0.9, 1.072, 0.085],
          [-1.02, 1.085, 0.05],
        ],
        0.03,
      ),
      new THREE.CapsuleGeometry(0.075, 0.16, 4, 12).applyMatrix4(M4(0, 0.94, 0.2, Math.PI / 2 - 0.1, 0, 0, [1.25, 1, 0.7])),
    ),
      metal.push([rod([0, 0.985, 0.26], [0, 1.02, 0.255], 0.028, 0.024, 12), L.c1]));
    {
      let g2 = loft(
        [
          [-0.64, 0.062, 0.028, 0, 0.012, 3],
          [-0.6, 0.082, 0.045, 0, 0, 3],
          [-0.35, 0.085, 0.055, 0, -6e-3, 3],
          [-0.05, 0.07, 0.05, 0, -0.012, 3],
          [0.12, 0.055, 0.035, 0, -2e-3, 3],
          [0.17, 0.035, 0.015, 0, 4e-3, 3],
        ],
        18,
      );
      g2.applyMatrix4(new THREE.Matrix4().makeBasis(V3(1, 0, 0), V3(0, 0, 1), V3(0, 1, 0)));
      let ix = g2.index.array;
      for (let i = 0; i < ix.length; i += 3) {
        let t = ix[i];
        ((ix[i] = ix[i + 1]), (ix[i + 1] = t));
      }
      (g2.computeVertexNormals(), g2.translate(0, 0.985, 0), dark.push([g2, L.seat]));
      for (let i = 0; i < 5; i++)
        dark.push([box(0.13 - i * 4e-3, 6e-3, 0.012, 0, 1.034 + 3e-3 * (i === 4), -0.5 + i * 0.1), mixHex(L.seat, L.c1, 0.75)]);
    }
    for (let s of [1, -1]) {
      let b = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([V3(s * 0.03, 0.93, 0.38), V3(s * 0.09, 0.86, 0.24), V3(s * 0.1, 0.72, 0.02), V3(s * 0.095, 0.5, -0.14)]),
        16,
        0.032,
        6,
      );
      metal.push(
        [b, L.frame],
        [
          pipe(
            [
              [s * 0.03, 0.86, 0.4],
              [s * 0.07, 0.6, 0.33],
              [s * 0.08, 0.3, 0.2],
              [s * 0.08, 0.25, -0.02],
              [s * 0.09, 0.38, -0.15],
            ],
            0.016,
          ),
          L.frame,
        ],
        [
          pipe(
            [
              [s * 0.07, 0.86, -0.05],
              [s * 0.06, 0.93, -0.35],
              [s * 0.05, 0.97, -0.6],
            ],
            0.012,
            6,
            10,
          ),
          '#8d9197',
        ],
        [
          pipe(
            [
              [s * 0.09, 0.55, -0.15],
              [s * 0.07, 0.75, -0.38],
              [s * 0.05, 0.94, -0.55],
            ],
            0.011,
            6,
            10,
          ),
          '#8d9197',
        ],
        [box(0.1, 0.016, 0.05, s * 0.2, 0.42, -0.06), '#8b8f95'],
        [rod([s * 0.1, 0.42, -0.06], [s * 0.16, 0.42, -0.06], 0.012), '#777'],
      );
    }
    (metal.push([rod([0, 0.83, 0.425], [0, 1, 0.34], 0.036, 0.036, 12), L.frame]),
      metal.push(
        [
          loft(
            [
              [-0.115, 0.1, 0.1],
              [-0.1, 0.125, 0.12],
              [0.1, 0.125, 0.12],
              [0.115, 0.1, 0.1],
            ],
            18,
          ).applyMatrix4(M4(0, 0.4, 0.1, 0, 0, Math.PI / 2)),
          '#6f7378',
        ],
        [box(0.19, 0.16, 0.24, 0, 0.42, -0.06), '#666a6f'],
        [rod([-0.125, 0.41, -0.02], [-0.15, 0.41, -0.02], 0.082, 0.078, 20), '#9da1a6'],
        [rod([0.12, 0.4, 0.12], [0.142, 0.4, 0.12], 0.07, 0.066, 20), '#9da1a6'],
        [box(0.16, 0.035, 0.3, 0, 0.28, 0.06), '#55585d'],
      ));
    let tilt = -0.16,
      cy = (d, r, h, c) => {
        let m = M4(0, 0.5, 0.1, -tilt).multiply(M4(0, d, 0));
        return [new THREE.CylinderGeometry(r, r, h, 18), c, m];
      };
    for (let i = 0; i < 7; i++) metal.push(cy(0.045 + i * 0.022, 0.078 + (two ? 0.012 : 0), 9e-3, '#7e8287'));
    (metal.push(cy(0.11, 0.062, 0.17, '#5d6166'), cy(0.215, 0.072, 0.05, '#8b8f94')),
      two ||
        metal.push(
          [box(0.15, 0.06, 0.12, 0, 0.765, 0.14, 0.16), '#75797e'],
          [box(0.12, 0.022, 0.1, 0, 0.802, 0.146, 0.16), mixHex(L.c1, '#888', 0.3)],
        ));
    let ec = { ti: ['#b7a894', '#9aa0a8', '#30343a'], black: ['#3a3a3c', '#1c1c1e', '#8a8d92'], polished: ['#d9dce0', '#e2e5e8', '#55585d'] }[
      L.exhaust
    ] || ['#b7a894', '#9aa0a8', '#30343a'];
    if (two) {
      let pts = [
          [0.02, 0.66, 0.2],
          [0.05, 0.56, 0.38],
          [0.11, 0.36, 0.36],
          [0.13, 0.34, 0.16],
          [0.14, 0.5, -0.02],
          [0.13, 0.7, -0.2],
          [0.12, 0.82, -0.4],
        ].map((p2) => V3(-p2[0], p2[1], p2[2])),
        cu = new THREE.CatmullRomCurve3(pts),
        tb = new THREE.TubeGeometry(cu, 48, 1, 14),
        p = tb.attributes.position,
        c = V3(),
        rad = (t) => 0.02 + 0.052 * smooth(0.1, 0.4, t) * (1 - smooth(0.5, 0.8, t));
      for (let i = 0; i < p.count; i++) {
        let t = Math.floor(i / 15) / 48;
        cu.getPointAt(t, c);
        let r = rad(t);
        p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r);
      }
      metal.push([tb, ec[0]], [rod([-0.12, 0.82, -0.4], [-0.125, 0.92, -0.66], 0.03, 0.03, 12), ec[1]]);
    } else
      metal.push(
        [
          pipe(
            [
              [-0.01, 0.7, 0.2],
              [-0.05, 0.62, 0.34],
              [-0.12, 0.56, 0.3],
              [-0.14, 0.58, 0.1],
              [-0.13, 0.66, -0.12],
              [-0.12, 0.77, -0.34],
            ],
            0.021,
            10,
            34,
          ),
          ec[0],
        ],
        [
          loft(
            [
              [0, 0.03, 0.03],
              [0.03, 0.05, 0.058, 0, 0, 3],
              [0.33, 0.054, 0.064, 0, 0, 3],
              [0.37, 0.034, 0.036],
            ],
            14,
          ).applyMatrix4(M4(-0.125, 0.775, -0.35, -1.24, 0, 0)),
          ec[1],
        ],
        [
          loft(
            [
              [0, 0.035, 0.037],
              [0.03, 0.026, 0.028],
            ],
            12,
          ).applyMatrix4(M4(-0.125, 0.895, -0.7, -1.24, 0, 0)),
          ec[2],
        ],
      );
    metal.push([rod([0, 0.82, -0.12], [0, 0.42, -0.24], 0.016), '#c9ccd0']);
    {
      let h = [];
      for (let i = 0; i <= 90; i++) {
        let t = i / 90,
          a = t * 7 * 6.283;
        h.push(V3(Math.cos(a) * 0.036, 0.78 - t * 0.28, -0.132 - t * 0.085 + Math.sin(a) * 0.036));
      }
      dark.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h), 100, 7e-3, 5), L.c1]);
    }
    (dark.push(
      [box(0.11, 0.24, 0.24, 0, 0.78, -0.22), '#17181a'],
      [rod([0.15, 0.36, 0.06], [0.17, 0.4, 0.17], 8e-3), '#aaa'],
      [rod([-0.15, 0.34, -0.02], [-0.17, 0.39, 0.16], 8e-3), '#aaa'],
    ),
      plastic.push(
        panel(
          [
            [0.2, 0.33, 0.3],
            [0.25, 0.25, 0.3],
            [0.02, 0.22, 0.3],
            [-0.02, 0.3, 0.3],
          ],
          1,
          () => 0.06,
        ),
        panel(
          [
            [0.2, 0.33, 0.3],
            [0.25, 0.25, 0.3],
            [0.02, 0.22, 0.3],
            [-0.02, 0.3, 0.3],
          ],
          -1,
          () => 0.06,
        ),
      ),
      add(
        body,
        bake(
          plastic.map((p) => [sideUV(p)]),
          !1,
        ),
        M.liv,
      ),
      add(body, bake(metal), M.metal),
      add(body, bake(dark), M.dark));
    let rk = (this.rake = Math.atan2(0.72 - 0.39, 0.95 - 0.34)),
      st = (this.steer = new THREE.Group());
    (st.position.set(0, 0.95, 0.39), (st.rotation.x = -rk), body.add(st));
    let tn = (this.turn = new THREE.Group());
    st.add(tn);
    let len = Math.hypot(0.72 - 0.39, 0.95 - 0.34),
      sm = [],
      sd = [],
      spx = [],
      up = 0.06;
    for (let s of [1, -1])
      (sm.push(
        [rod([s * 0.095, up + 0.02, 0.02], [s * 0.095, -0.36, 0.02], 0.026, 0.026, 14), '#c9ab5a'],
        [rod([s * 0.095, up + 0.03, 0.02], [s * 0.095, up - 0.06, 0.02], 0.029, 0.029, 14), '#2a2c30'],
      ),
        sd.push(
          [rod([s * 0.3, up + 0.165, -0.055], [s * 0.405, up + 0.17, -0.085], 0.0175, 0.0175, 10), '#1d1d1f'],
          [rod([s * 0.405, up + 0.17, -0.085], [s * 0.412, up + 0.17, -0.087], 0.022, 0.022, 10), L.c1],
          [rod([s * 0.28, up + 0.155, -0.02], [s * 0.385, up + 0.15, -0.03], 6e-3, 5e-3, 6), '#9a9da2'],
          [box(0.03, 0.03, 0.03, s * 0.28, up + 0.16, -0.045), '#222'],
        ));
    (sm.push(
      [box(0.25, 0.035, 0.075, 0, up - 0.02, 0.01), L.frame],
      [box(0.25, 0.045, 0.08, 0, -0.13, 0.01), L.frame],
      [
        pipe(
          [
            [-0.31, up + 0.165, -0.055],
            [-0.2, up + 0.15, -0.03],
            [-0.13, up + 0.07, -0.01],
            [0, up + 0.055, -5e-3],
            [0.13, up + 0.07, -0.01],
            [0.2, up + 0.15, -0.03],
            [0.31, up + 0.165, -0.055],
          ],
          0.0145,
          10,
          40,
        ),
        '#3b3d42',
      ],
      [rod([-0.19, up + 0.145, -0.03], [0.19, up + 0.145, -0.03], 7e-3), '#3b3d42'],
    ),
      sd.push([new THREE.CapsuleGeometry(0.026, 0.15, 4, 10).applyMatrix4(M4(0, up + 0.118, -0.022, 0, 0, Math.PI / 2)), L.c3]));
    {
      let inv = new THREE.Matrix4().makeRotationX(rk).multiply(new THREE.Matrix4().makeTranslation(0, -0.95, -0.39)),
        f = fender(
          [
            [0.3, 0.86, 0.05],
            [0.42, 0.9, 0.075],
            [0.6, 0.915, 0.083],
            [0.8, 0.9, 0.083],
            [0.98, 0.85, 0.074],
            [1.08, 0.8, 0.05],
          ],
          0.03,
        ),
        uv = sideUV(f);
      (uv.applyMatrix4(inv), spx.push(uv));
    }
    (add(tn, bake(sm), M.metal),
      add(tn, bake(sd), M.dark),
      add(
        tn,
        bake(
          spx.map((p) => [p]),
          !1,
        ),
        M.liv,
      ));
    let ps = new THREE.Shape(
        smoothLoop([
          [-0.105, 0.14, 0.25],
          [0.105, 0.14, 0.25],
          [0.115, 0.02, 0.3],
          [0.075, -0.11, 0.3],
          [-0.075, -0.11, 0.3],
          [-0.115, 0.02, 0.3],
        ]),
      ),
      pg = new THREE.ExtrudeGeometry(ps, { depth: 0.01, bevelEnabled: !0, bevelSize: 4e-3, bevelThickness: 4e-3, bevelSegments: 1 });
    {
      let p = pg.attributes.position,
        u = pg.attributes.uv;
      for (let i = 0; i < p.count; i++)
        (u.setXY(i, (p.getX(i) + 0.125) / 0.25, (p.getY(i) + 0.125) / 0.28), p.setZ(i, p.getZ(i) - p.getX(i) ** 2 * 2.2));
      pg.computeVertexNormals();
    }
    let plate = add(tn, pg, M.plate);
    (plate.position.set(0, up + 0.015, 0.085), (plate.rotation.x = 0.1));
    let lo = (this.lower = new THREE.Group());
    (lo.position.set(0, -len, 0), tn.add(lo));
    let lm = [];
    for (let s of [1, -1])
      lm.push(
        [rod([s * 0.095, 0.4, 0.02], [s * 0.095, 0.02, 0.02], 0.021, 0.021, 12), '#d6d9dd'],
        [rod([s * 0.095, 0.06, 0.02], [s * 0.095, -0.03, 0], 0.027, 0.024, 12), '#8d9197'],
      );
    (lm.push([box(0.03, 0.08, 0.05, 0.1, 0.09, -0.05), '#c8a43c']),
      add(lo, bake(lm), M.metal),
      guard.length &&
        add(
          lo,
          bake(
            guard.map((p) => [sideUV(p)]),
            !1,
          ),
          M.liv,
        ));
    let mk = (f) => {
      let G2 = new THREE.Group(),
        w = wheelGeo(f);
      return (add(G2, w.tyre, M.tyre), add(G2, w.rim, M.rim), add(G2, w.metal, M.metal), G2);
    };
    ((this.wf = mk(!0)), lo.add(this.wf));
    let sw = (this.swing = new THREE.Group());
    (sw.position.set(0, 0.46, -0.14), body.add(sw));
    let am = [],
      sl = (this.sl = Math.hypot(0.6, 0.12));
    for (let s of [1, -1])
      am.push([
        loft(
          [
            [0, 0.02, 0.038, s * 0.095, 0, 3],
            [0.3, 0.018, 0.034, s * 0.1, 0, 3],
            [sl + 0.03, 0.014, 0.026, s * 0.088, 0, 3],
          ],
          10,
        ).applyMatrix4(M4(0, 0, 0, -Math.PI / 2)),
        L.frame,
      ]);
    (am.push(
      [box(0.2, 0.06, 0.07, 0, 0, -0.1), L.frame],
      [box(0.012, 0.02, sl, 0.06, 0.1, -sl / 2, 0.03), '#8a7a48'],
      [box(0.012, 0.02, sl, 0.06, -0.085, -sl / 2, -0.05), '#8a7a48'],
    ),
      add(sw, bake(am), M.metal),
      (this.wr = mk(!1)),
      this.wr.position.set(0, 0, -sl),
      sw.add(this.wr),
      this.pose({
        w: [
          { c: 0.09, spin: 0 },
          { c: 0.09, spin: 0 },
        ],
        delta: 0,
      }));
  }
  pose(s, dt = 0.016) {
    let clamp2 = (n, c) => {
        let o = this[n] ?? c.c,
          dt2 = c.on === !1 ? 1 - Math.exp(-dt * 18) : 1;
        return (this[n] = clamp(lerp(o, c.c, dt2), 0, 0.33));
      },
      cf = clamp2('vf', s.w[0]),
      cr = clamp2('vr', s.w[1]),
      len = Math.hypot(0.33, 0.61);
    ((this.lower.position.y = -len + cf / Math.cos(this.rake)), (this.turn.rotation.y = s.delta), (this.wf.rotation.x = s.w[0].spin % 6.283));
    let dy = 0.34 + cr - 0.46;
    ((this.swing.rotation.x = Math.asin(clamp(dy / this.sl, -0.9, 0.9))), (this.wr.rotation.x = s.w[1].spin % 6.283));
  }
  dispose() {
    this.g.traverse((o) => {
      o.geometry &&
        !o.geometry.shared &&
        !Object.values(SHARED).some((s) => s.tyre === o.geometry || s.rim === o.geometry || s.metal === o.geometry) &&
        o.geometry.dispose();
    });
    for (let m of Object.values(this.mats)) (m.map && m.map.dispose(), m.dispose());
  }
}

function partCanvas(r, part, e) {
  let n = part ? 0.5 : 1;
  return canvas(r * n, 512 * n, (i) => {
    (i.scale(n, n), e(i, r, 512));
  });
}

function kitTex(L, t, e = !1) {
  let [a, b, d] = t === 'pants' ? [L.p1, L.p2, L.j2] : [L.j1, L.j2, L.j3];
  return tex(
    partCanvas(t === 'torso' ? 1024 : 512, e, (c, w, h) => {
      ((c.fillStyle = a), c.fillRect(0, 0, w, h));
      let R = rng(3),
        k = L.kit,
        pl = (f, ...p) => {
          ((c.fillStyle = f), c.beginPath(), p.forEach(([x, y], i) => (i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h))), c.fill());
        };
      if ((k === 'factory' && kitPanels(c, w, h, L, t), k === 'chevron'))
        for (let o of [0, 0.5, 1])
          (pl(b, [o - 0.25, 0.1], [o, 0.42], [o + 0.25, 0.1], [o + 0.25, 0.24], [o, 0.56], [o - 0.25, 0.24]),
            pl(d, [o - 0.25, 0.28], [o, 0.6], [o + 0.25, 0.28], [o + 0.25, 0.32], [o, 0.64], [o - 0.25, 0.32]));
      if (
        (k === 'block' && ((c.fillStyle = b), c.fillRect(0, h * 0.5, w, h * 0.5), (c.fillStyle = d), c.fillRect(0, h * 0.47, w, h * 0.05)),
        k === 'stripes')
      )
        for (let i = 0; i < 4; i++) ((c.fillStyle = i % 2 ? d : b), c.fillRect(0, h * (0.12 + i * 0.22), w, h * 0.1));
      if (k === 'fade')
        for (let y = 0; y < 30; y++)
          for (let x = 0; x < 30; x++)
            ((c.fillStyle = b), c.beginPath(), c.arc(((x + (y % 2) / 2) * w) / 30, (y * h) / 30, (y / 30) * 13, 0, 7), c.fill());
      if (k === 'slash') for (let i = -3; i < 8; i++) pl(i % 2 ? b : d, [i * 0.2, 0], [i * 0.2 + 0.06, 0], [i * 0.2 + 0.4, 1], [i * 0.2 + 0.3, 1]);
      (t === 'torso' && !(L.chest && ASSETS) && backPrint(c, w, h, L), kitSeams(c, w, h, t));
    }),
  );
}

function helmetTex(L, c = !1) {
  return tex(
    partCanvas(1024, c, (c2, w, h) => {
      ((c2.fillStyle = L.h1), c2.fillRect(0, 0, w, h));
      let k = L.helmet,
        R = rng(9),
        pl = (f, ...p) => {
          for (let m of [0, 1])
            ((c2.fillStyle = f),
              c2.beginPath(),
              p.forEach(([x, y], i) => {
                let X = (m ? 1 - x : x) * w;
                i ? c2.lineTo(X, y * h) : c2.moveTo(X, y * h);
              }),
              c2.fill());
        };
      if (
        (k === 'jet' &&
          (pl(L.h2, [0.04, 0.3], [0.2, 0.16], [0.5, 0.3], [0.5, 0.44], [0.24, 0.36], [0.08, 0.62]),
          pl(L.h3, [0.06, 0.66], [0.24, 0.42], [0.5, 0.52], [0.5, 0.58], [0.26, 0.52], [0.1, 0.8]),
          pl(L.h2, [0.1, 0.95], [0.2, 0.68], [0.5, 0.75], [0.5, 0.95])),
        k === 'split' &&
          ((c2.fillStyle = L.h2),
          c2.fillRect(0, 0, w / 2, h),
          (c2.fillStyle = L.h3),
          c2.fillRect(w / 2 - 14, 0, 28, h),
          c2.fillRect(0, h * 0.62, w, 22)),
        k === 'star')
      )
        for (let i = 0; i < 22; i++) {
          let x = i / 22;
          ((c2.fillStyle = i % 2 ? L.h2 : L.h3),
            (i % 2 || i % 4 === 0) &&
              (c2.beginPath(), c2.moveTo(x * w, 0), c2.lineTo((x + 0.012) * w, h * (0.55 + R() * 0.4)), c2.lineTo((x + 0.04) * w, 0), c2.fill()));
        }
      if (k === 'stripe')
        for (let x of [0, 0.5, 1])
          ((c2.fillStyle = L.h2),
            c2.fillRect(x * w - 52, 0, 104, h),
            (c2.fillStyle = L.h3),
            c2.fillRect(x * w - 72, 0, 11, h),
            c2.fillRect(x * w + 61, 0, 11, h));
      if (k === 'camo')
        for (let i = 0; i < 90; i++)
          ((c2.fillStyle = [L.h2, L.h3, L.h1][i % 3]),
            c2.beginPath(),
            c2.ellipse(R() * w, R() * h, 24 + R() * 50, 14 + R() * 26, R() * 3, 0, 7),
            c2.fill());
      helmetShapes(c2, w, h, L);
    }),
  );
}

const JN = ['pel', 'neck', 'head', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'hiL', 'hiR', 'knL', 'knR', 'ftL', 'ftR', 'toL', 'toR'];

const UA = 0.295;

const FA = 0.275;

const TH = 0.43;

const SHN = 0.435;

const TOR = 0.5;

const _a = V3();

const _b = V3();

const _c = V3();

const _m = new THREE.Matrix4();

const _q = new THREE.Quaternion();

const _d = V3();

const _e = V3();

function ik(a, b, l1, l2, pole, out) {
  _d.copy(b).sub(a);
  let d = _d.length(),
    mx = (l1 + l2) * 0.998;
  (d > mx && (b.copy(a).addScaledVector(_d, mx / d), (d = mx), _d.copy(b).sub(a)), _d.multiplyScalar(1 / (d || 1)));
  let x = (l1 * l1 - l2 * l2 + d * d) / (2 * d || 1),
    h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return (
    _e.copy(pole).addScaledVector(_d, -pole.dot(_d)),
    _e.lengthSq() < 1e-6 && _e.set(0, 0, 1),
    _e.normalize(),
    out.copy(a).addScaledVector(_d, x).addScaledVector(_e, h)
  );
}

class RiderModel {
  constructor(L, lod = 0) {
    ((this.g = new THREE.Group()), (this.j = {}));
    for (let n of JN) this.j[n] = V3();
    ((this.vy = 0),
      (this.sy = 0),
      (this.legL = 0),
      (this.legR = 0),
      (this.sit = 0),
      (this.s = { by: 0, bx: 0, cr: 0 }),
      (this.lod = lod),
      ASSETS ? this.buildGlb(L) : this.build(L));
  }
  build(L) {
    let g = this.g;
    (g.clear(), (this.L = L));
    let cloth = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.82 }),
      M = (this.mats = {
        torso: cloth(kitTex(L, 'torso')),
        arm: cloth(kitTex(L, 'arm')),
        leg: cloth(kitTex(L, 'pants')),
        boot: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.45 }),
        glove: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.7 }),
        hel: new THREE.MeshStandardMaterial({ map: helmetTex(L), roughness: 0.2, side: THREE.DoubleSide }),
        hard: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.4, side: THREE.DoubleSide }),
        lens: new THREE.MeshStandardMaterial({ color: L.lens, roughness: 0.06, metalness: 0.85 }),
      }),
      mk = (n, geo, mat) => {
        let m = new THREE.Mesh(geo, mat);
        return ((m.castShadow = !0), (m.frustumCulled = !1), g.add(m), (this[n] = m));
      };
    (mk(
      'mTorso',
      loft(
        [
          [-0.06, 0.115, 0.09, 0, 0, 2.3],
          [0.02, 0.142, 0.102, 0, 0, 2.4],
          [0.12, 0.148, 0.102, 0, 4e-3, 2.4],
          [0.24, 0.168, 0.114, 0, 8e-3, 2.4],
          [0.36, 0.192, 0.122, 0, 4e-3, 2.5],
          [0.44, 0.19, 0.112, 0, -4e-3, 2.5],
          [0.495, 0.14, 0.09, 0, -6e-3],
          [0.53, 0.075, 0.07, 0, 0],
          [0.56, 0.06, 0.06],
        ],
        22,
      ),
      M.torso,
    ),
      mk(
        'mHip',
        loft(
          [
            [-0.13, 0.1, 0.09, 0, 0, 2.3],
            [-0.07, 0.158, 0.122, 0, -6e-3, 2.5],
            [0.02, 0.158, 0.12, 0, -8e-3, 2.4],
            [0.09, 0.147, 0.108, 0, 0, 2.4],
          ],
          20,
        ),
        M.leg,
      ));
    let ua = loft(
        [
          [-0.05, 0.03, 0.03],
          [-0.03, 0.062, 0.06],
          [0.03, 0.07, 0.068],
          [0.14, 0.058, 0.058],
          [0.25, 0.05, 0.052],
          [UA + 0.03, 0.044, 0.046],
        ],
        14,
      ),
      fa = loft(
        [
          [-0.045, 0.03, 0.03],
          [-0.02, 0.05, 0.052],
          [0.05, 0.054, 0.056],
          [0.16, 0.046, 0.046],
          [FA - 0.02, 0.036, 0.034],
          [FA, 0.038, 0.036],
        ],
        14,
      );
    (mk('mUaL', ua, M.arm), mk('mUaR', ua, M.arm), mk('mFaL', fa, M.arm), mk('mFaR', fa, M.arm));
    let th = loft(
        [
          [-0.08, 0.05, 0.05],
          [-0.04, 0.088, 0.092],
          [0.05, 0.1, 0.102],
          [0.2, 0.086, 0.092],
          [0.34, 0.072, 0.08],
          [TH + 0.01, 0.066, 0.074],
          [TH + 0.05, 0.045, 0.05],
        ],
        16,
      ),
      kn = loft(
        [
          [-0.07, 0.05, 0.05, 0, 0.01],
          [-0.03, 0.07, 0.072, 0, 0.014, 2.5],
          [0.05, 0.071, 0.074, 0, 0.014, 2.5],
          [0.12, 0.064, 0.066, 0, 4e-3],
        ],
        14,
      );
    (mk('mThL', th, M.leg), mk('mThR', th, M.leg), mk('mKnL', kn, M.leg), mk('mKnR', kn, M.leg));
    let dk = mixHex(L.b1, '#000', 0.55),
      boot = bake([
        [
          loft(
            [
              [0.07, 0.066, 0.072, 0, 2e-3, 2.6],
              [0.14, 0.07, 0.078, 0, -4e-3, 2.8],
              [0.26, 0.064, 0.068, 0, 0, 2.8],
              [0.36, 0.052, 0.056, 0, 4e-3, 2.8],
              [SHN + 0.02, 0.046, 0.052, 0, 0, 2.8],
            ],
            16,
          ),
          L.b1,
        ],
        [box(0.09, 0.24, 0.03, 0, 0.24, 0.06), L.b2],
        ...[0.15, 0.22, 0.29, 0.36].map((y) => [box(0.152 - y * 0.09, 0.017, 0.1, 0, y, 0.012), dk]),
      ]),
      foot = bake([
        [
          loft(
            [
              [-0.085, 0.042, 0.035, 0, 0, 2.6],
              [-0.05, 0.05, 0.058, 0, 0.012, 2.8],
              [0.05, 0.052, 0.05, 0, 4e-3, 2.8],
              [0.14, 0.053, 0.04, 0, -6e-3, 2.8],
              [0.19, 0.045, 0.032, 0, -0.012, 2.8],
              [0.21, 0.03, 0.02, 0, -0.016],
            ],
            14,
          )
            .applyMatrix4(M4(0, 0, 0, Math.PI / 2))
            .applyMatrix4(M4(0, 0, 0, 0, 0, Math.PI)),
          L.b1,
        ],
        [box(0.108, 0.02, 0.29, 0, -0.052, 0.06), '#141414'],
        [box(0.09, 0.045, 0.05, 0, 0, 0.175), L.b2],
      ]);
    (mk('mBtL', boot, M.boot), mk('mBtR', boot, M.boot), mk('mFtL', foot, M.boot), mk('mFtR', foot, M.boot));
    let gl = [
      [
        loft(
          [
            [-0.02, 0.036, 0.03, 0, 0, 2.6],
            [0.02, 0.046, 0.026, 0, 0, 3],
            [0.08, 0.048, 0.026, 0, 0, 3],
          ],
          12,
        ),
        L.glove,
      ],
      [box(0.07, 0.012, 0.04, 0, 0.045, -0.026), L.j1],
    ];
    for (let i = 0; i < 4; i++)
      gl.push(
        [new THREE.CapsuleGeometry(0.0115, 0.035, 3, 6).applyMatrix4(M4(-0.034 + i * 0.0225, 0.092, 0.012, 1, 0, 0)), L.glove],
        [new THREE.CapsuleGeometry(0.0105, 0.025, 3, 6).applyMatrix4(M4(-0.034 + i * 0.0225, 0.085, 0.042, 2.4, 0, 0)), '#1b1b1d'],
      );
    let gg = bake(gl);
    (mk('mHaL', gg, M.glove), mk('mHaR', gg, M.glove));
    let H = (this.mHead = new THREE.Group());
    g.add(H);
    let hm = (geo, mat) => {
        let m = new THREE.Mesh(geo, mat);
        return ((m.castShadow = !0), (m.frustumCulled = !1), H.add(m), m);
      },
      S = 44,
      T = 30,
      P = [],
      U = [],
      I = [],
      keep = [];
    for (let j = 0; j <= T; j++)
      for (let i = 0; i <= S; i++) {
        let u = i / S,
          v = j / T,
          a = u * Math.PI * 2,
          b = v * Math.PI * 0.9,
          sb = Math.sin(b),
          x = Math.sin(a) * sb * 0.134,
          y = Math.cos(b) * 0.148,
          z = Math.cos(a) * sb * 0.162,
          f = Math.max(0, Math.cos(a)),
          chin = smooth(-0.02, -0.09, y) * f ** 2.2;
        ((z += chin * 0.095),
          (x *= 1 - chin * 0.28),
          y < -0.09 && (y = -0.09 + (y + 0.09) * 0.75 - chin * 0.02),
          (z -= smooth(0, -1, Math.cos(a)) * 0.012),
          P.push(x, y, z),
          U.push(u, 1 - v));
        let eye = f > 0.56 && y < 0.052 && y > -0.058;
        keep.push(!eye);
      }
    for (let j = 0; j < T; j++)
      for (let i = 0; i < S; i++) {
        let a = j * (S + 1) + i,
          b = a + 1,
          c = a + S + 1,
          d = c + 1;
        ((keep[a] && keep[b]) || (keep[c] && keep[d])) && (keep[a] || keep[c]) && I.push(a, c, b, b, c, d);
      }
    let hg = new THREE.BufferGeometry();
    (hg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
      hg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)),
      hg.setIndex(I),
      hg.computeVertexNormals(),
      hm(hg, M.hel));
    let pk = [];
    {
      let p = new THREE.BufferGeometry(),
        Q = [],
        X = [],
        n = 6,
        m = 10;
      for (let i = 0; i <= n; i++)
        for (let k = 0; k <= m; k++) {
          let t = i / n,
            s = (k / m) * 2 - 1,
            w = lerp(0.112, 0.088, t);
          Q.push(s * w, 0.1 + t * 0.045 - s * s * (0.05 - t * 0.012) + 0.012 * (1 - Math.abs(s)), 0.085 + t * 0.175 - s * s * 0.035);
        }
      for (let i = 0; i < n; i++)
        for (let k = 0; k < m; k++) {
          let a = i * (m + 1) + k,
            b = a + 1,
            c = a + m + 1,
            d = c + 1;
          X.push(a, c, b, b, c, d);
        }
      (p.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)), p.setIndex(X), p.computeVertexNormals(), pk.push([p, L.visor]));
    }
    let strip = (r, y0, y1, a0, w, col, x = 1) => {
      let p = new THREE.CylinderGeometry(r, r, y1 - y0, 20, 1, !0, -w, w * 2);
      return (p.applyMatrix4(M4(0, (y0 + y1) / 2 - 3e-3, a0, 0, 0, 0, [x, 1, 1])), [p, col]);
    };
    pk.push(
      strip(0.121, -0.06, 0.054, 0.035, 1.02, '#0f0f10', 1),
      strip(0.127, 0.036, 0.054, 0.036, 1, L.gog, 1),
      strip(0.127, -0.058, -0.04, 0.036, 0.95, L.gog, 1),
      [box(0.022, 0.1, 0.03, 0.11, -3e-3, 0.104, 0, 0.75), L.gog],
      [box(0.022, 0.1, 0.03, -0.11, -3e-3, 0.104, 0, -0.75), L.gog],
      [box(0.268, 0.034, 0.16, 0, 0, -0.01), L.gog],
    );
    for (let i = -2; i <= 2; i++) pk.push([box(0.012, 0.035, 0.012, i * 0.02, -0.112, 0.243), '#17171a']);
    hm(bake(pk), M.hard);
    let ln = strip(0.1255, -0.042, 0.038, 0.036, 0.93, '#fff');
    if ((hm(ln[0], M.lens), L.brace)) {
      let b = new THREE.TorusGeometry(0.118, 0.024, 8, 26);
      (b.applyMatrix4(M4(0, 0.5, 4e-3, Math.PI / 2 - 0.1, 0, 0, [1.05, 0.95, 1])),
        mk(
          'mBrace',
          bake([
            [b, '#1d1d20'],
            [box(0.09, 0.05, 0.03, 0, 0.46, 0.12), L.j1],
            [box(0.07, 0.16, 0.03, 0, 0.42, -0.118), '#1d1d20'],
          ]),
          M.hard,
        ));
    } else this.mBrace = null;
    L.chest
      ? mk(
          'mChest',
          bake([
            [
              loft(
                [
                  [0.14, 0.11, 0.125, 0, 0.012, 3],
                  [0.24, 0.165, 0.138, 0, 0.012, 3],
                  [0.38, 0.178, 0.142, 0, 6e-3, 3],
                  [0.45, 0.13, 0.118, 0, 0, 3],
                ],
                20,
              ),
              '#232427',
            ],
            [box(0.16, 0.1, 0.02, 0, 0.34, 0.146), L.j2],
            [box(0.16, 0.13, 0.02, 0, 0.33, -0.138), L.j2],
          ]),
          M.hard,
        )
      : (this.mChest = null);
  }
  stand(b, dt) {
    let j = this.j,
      t = (this.stT = (this.stT || 0) + dt),
      br = Math.sin(t * 1.5) * 4e-3,
      sw = Math.sin(t * 0.55) * 0.01;
    (j.pel.set(sw, 0.955, -0.01),
      j.neck.set(sw * 0.6, 1.452 + br, 0.012),
      j.head.set(sw * 0.5, 1.604 + br, 0.045),
      j.shL.set(0.19 + sw * 0.7, 1.392 + br, 0),
      j.shR.set(-0.19 + sw * 0.7, 1.392 + br, 0),
      j.haL.set(-0.124, 1.16 + br, 0.192),
      j.haR.set(0.121, 1.257 + br, 0.144),
      _c.set(0.7, -1, 0.55),
      ik(j.shL, _b.copy(j.haL), UA, FA, _c, j.elL),
      _c.set(-0.7, -1, 0.55),
      ik(j.shR, _b.copy(j.haR), UA, FA, _c, j.elR));
    for (let [s, h, k, f, o] of [
      [1, 'hiL', 'knL', 'ftL', 'toL'],
      [-1, 'hiR', 'knR', 'ftR', 'toR'],
    ])
      (j[h].set(s * 0.09 + sw, 0.935, -0.01),
        j[f].set(s * 0.155, 0.087, s > 0 ? 0.06 : -0.03),
        j[o].set(s * 0.215, 0.062, j[f].z + 0.2),
        _c.set(s * 0.12, 0, 1),
        ik(j[h], j[f], TH, SHN, _c, j[k]));
    (_m.makeRotationY(b.syaw ?? b.yaw), b.at && _m.setPosition(b.at));
    for (let n of JN) j[n].applyMatrix4(_m);
    ((this.fd = null), (this.up = null), this.draw(null));
  }
  pose(b, mat, dt, ragless = !0) {
    if (b.stand) return this.stand(b, dt);
    let j = this.j,
      k = Math.min(1, dt * 9),
      s = this.s;
    ((s.by += (b.leanY - s.by) * k),
      (s.bx += ((b.steerV || 0) * (b.grounded ? 0.32 : 0.15) - b.lean - s.bx) * Math.min(1, dt * 7)),
      (s.cr += (b.crouch - s.cr) * Math.min(1, dt * 14)));
    let sp = b.speed,
      turning = b.grounded && Math.abs(b.roll) > 0.3 && sp < 17 && sp > 1.5 && !b.scrubbing;
    this.sit += ((turning || sp < 1.2 ? 1 : 0) - this.sit) * Math.min(1, dt * 5);
    let legL = turning && b.roll < 0 ? 1 : sp < 0.8 ? 0.8 : 0,
      legR = turning && b.roll > 0 ? 1 : 0;
    ((this.legL += (legL - this.legL) * Math.min(1, dt * 7)), (this.legR += (legR - this.legR) * Math.min(1, dt * 7)));
    let acc = clamp((b.v.y - (this.pv ?? b.v.y)) / Math.max(dt, 4e-3), -40, 60);
    ((this.pv = b.v.y), (this.vy += (-acc * 0.32 - this.sy * 190 - this.vy * 19) * dt), (this.sy = clamp(this.sy + this.vy * dt, -0.2, 0.1)));
    /* speeding up pulls the rider's weight back and slowing down throws it forward, so they lean against it */
    ((this.gs = (this.gs || 0) + (clamp((sp - (this.ps ?? sp)) / Math.max(dt, 4e-3), -14, 14) - (this.gs || 0)) * Math.min(1, dt * 7)), (this.ps = sp));
    let A = (this.a ||= { k: 0, p: b.pitch, r: b.roll, py: 0, br: 0, t: 0 });
    ((A.t += dt),
      (A.k += ((b.grounded ? 0 : 1) - A.k) * Math.min(1, dt * (b.grounded ? 9 : 4))),
      (A.p += (b.pitch - A.p) * Math.min(1, dt * 4.5)),
      (A.r += (b.roll - A.r) * Math.min(1, dt * 4)));
    let land = b.grounded ? 0 : smooth(0.42, 0.08, b.tl ?? 9),
      rise = b.grounded ? 0 : clamp(b.v.y / 7, -1, 1);
    ((A.br += (land - A.br) * Math.min(1, dt * 9)), (A.py += ((b.grounded ? 0 : 0.085) - A.py) * Math.min(1, dt * 5)));
    let lagP = clamp(b.pitch - A.p, -0.5, 0.5),
      lagR = clamp(b.roll - A.r, -0.7, 0.7) * 0.35,
      sway = Math.sin(A.t * 2.3) * 0.01 * A.k,
      st = 1 - this.sit,
      air = A.k,
      pit = b.pitch,
      gnd = b.grounded ? 1 : 0,
      acl = clamp(b.load * 0.22 + Math.max(0, this.gs) * 0.045, 0, 0.6) * gnd,
      brk = clamp(-this.gs * 0.11 - 0.15, 0, 1) * gnd,
      /* your own rider moves exactly as the riding simulation says: legs, reach and all */
      legs = b.live ? b.ry : this.sy - s.cr * 0.16,
      fore = b.live ? b.rx : s.by * 0.27 + acl * 0.1 - brk * 0.12,
      fold = clamp(-legs, 0, 0.34),
      roll = b.roll,
      O = HY,
      /* loose in the air. The bike goes over underneath and the rider stays more upright, leaning a little the other way. Each part
         of the body is on its own spring and follows the one before it, so hips, back, shoulders, knees and head never move as one */
      W = (this.wv ||= { hip: [0, 0], back: [0, 0], sho: [0, 0], knee: [0, 0], twist: [0, 0], head: [0, 0], up: [0, 0], fold: [0, 0] }),
      off = b.grounded || sp < 4 ? 0 : clamp(wrapPi(Math.atan2(b.v.x, b.v.z) - b.yaw), -1, 1),
      over = b.grounded ? 0 : Math.tanh(roll * 1.6),
      go = (q, to, w, z = 0.8) => {
        for (let i = 0, n = Math.ceil(dt * 120), h = dt / (n || 1); i < n; i++) ((q[1] += (w * w * (to - q[0]) - 2 * z * w * q[1]) * h), (q[0] += q[1] * h));
        return q[0];
      },
      wHip = go(W.hip, over, 14),
      wBack = go(W.back, over * 0.35 + wHip * 0.65, 12, 0.75),
      wSho = go(W.sho, wBack, 11, 0.7),
      wKnee = go(W.knee, wHip, 8, 0.7),
      wTwist = go(W.twist, off, 8, 0.85),
      wHead = go(W.head, b.grounded ? clamp(b.r * 0.28, -0.63, 0.63) : off * 0.85, b.grounded ? 14 : 11, 0.9),
      /* straight up and down too: tall off the lip, tucked in over the top, then the legs reach for the ground */
      tuck = b.grounded ? 0 : (1 - rise * rise) * (1 - land),
      wUp = go(W.up, tuck, 7, 0.8),
      wFold = go(W.fold, b.grounded ? 0 : 0.35 + wUp * 0.65 - land * 0.3, 6.5, 0.75),
      M = clamp(roll, -0.95, 0.95) * this.sit * smooth(1.2, 3, sp) * (1 - air),
      px = M * 0.225 - clamp(roll, -1, 1) * 0.1 * (1 - air) + wHip * 0.2 + s.bx * 0.13 - lagR * 0.17 * air + sway,
      py = Math.max(1.03, lerp(1.08, 1.235, st) + legs * lerp(0.3, 1, st) - Math.max(0, -fore) * 0.24 + A.py - wUp * 0.17 - A.br * 0.05),
      pz =
        Math.abs(M) * 0.08 +
        lerp(-0.1, -0.2, st) +
        fore -
        fold * 0.22 +
        clamp(pit, -0.6, 0.6) * 0.16 +
        lagP * 0.2 * air -
        0.045 * air -
        wUp * 0.07 -
        A.br * 0.05;
    j.pel.set(px, py + O, pz);
    let fw = clamp(
        lerp(0.42, 0.8, st) +
          Math.abs(M) * 0.18 +
          Math.max(fore, 0) * 0.9 +
          Math.max(-fore, 0) * 0.75 +
          acl * 0.3 +
          brk * 0.1 +
          fold * 1.15 -
          0.13 * air +
          wFold * 0.5 +
          A.br * 0.16 +
          clamp(pit, -0.5, 0.5) * lerp(0.35, 0.6, air) +
          lagP * 0.55 * air,
        0.1,
        1.25,
      ),
      sd = (px - wHip * 0.2) * 0.7 + clamp(roll, -1, 1) * -0.05 * (1 - air) + s.bx * 0.1 - lagR * 0.22 * air,
      O2 = M * 0.62 + wBack * 1.1,
      F = Math.sin(O2),
      L = Math.cos(O2),
      z = Math.cos(fw) * TOR;
    j.neck.set(px + sd * 0.5 + z * F, py + O + z * L, pz + Math.sin(fw) * TOR);
    let tw = b.delta * 0.35 * (1 - air * 0.5) + wTwist * 0.42,
      shw = 0.185,
      cx = Math.cos(tw),
      sx = Math.sin(tw),
      O3 = M * 0.62 + wSho * 0.9,
      Ls = Math.cos(O3),
      Fs = Math.sin(O3);
    this.hy = wHead;
    (_a.copy(j.neck).lerp(j.pel, 0.13),
      j.shL.set(_a.x + shw * cx * Ls, _a.y - shw * Fs, _a.z - shw * sx),
      j.shR.set(_a.x - shw * cx * Ls, _a.y + shw * Fs, _a.z + shw * sx),
      j.head.set(j.neck.x + sd * 0.2 + Math.sin(O3 * 1.1) * 0.16, j.neck.y + 0.155 * Math.cos(O3 * 1.1), j.neck.z + 0.07));
    let rk = Math.atan2(0.33, 0.61),
      gx = 0.355,
      gy = 0.06 + 0.17,
      gz = -0.07,
      cd = Math.cos(b.delta),
      sn = Math.sin(b.delta);
    for (let sgn of [1, -1]) {
      let X = sgn * gx * cd + gz * sn,
        Z = -sgn * gx * sn + gz * cd,
        Y = gy,
        cr = Math.cos(-rk),
        sr = Math.sin(-rk);
      (sgn > 0 ? j.haL : j.haR).set(X, 0.95 + Y * cr - Z * sr + O, 0.39 + Y * sr + Z * cr);
    }
    /* both hands stay on the bars: when one arm runs out of reach it holds the shoulder, then the whole upper body, back */
    for (let i = 0; i < 6; i++) {
      let [sh, ha] = i % 2 ? [j.shL, j.haL] : [j.shR, j.haR],
        d = sh.distanceTo(ha) - (UA + FA) * 0.985;
      if (d <= 0) continue;
      _b.copy(ha).sub(sh).setLength(d);
      sh.addScaledVector(_b, i < 2 ? 0.4 : 0.2);
      _b.multiplyScalar(i < 2 ? 0.6 : 0.8);
      for (let q of [j.shL, j.shR, j.neck, j.head]) q.add(_b);
      (_d.copy(j.neck).sub(j.pel).setLength(TOR).add(j.pel).sub(j.neck), j.neck.add(_d), j.head.add(_d), j.shL.addScaledVector(_d, 0.5), j.shR.addScaledVector(_d, 0.5));
    }
    if (this.fp) {
      for (let [q, h, g] of [
        [j.shL, j.haL, 1],
        [j.shR, j.haR, -1],
      ])
        q.set(g * 0.285, h.y + 0.1 + s.cr * 0.05, h.z - 0.43);
      (_c.set(0.9, -0.25, 0), ik(j.shL, _b.copy(j.haL), UA, FA, _c, j.elL), _c.set(-0.9, -0.25, 0), ik(j.shR, _b.copy(j.haR), UA, FA, _c, j.elR));
    } else
      (_c.set(1.2, 0.48 + M * 0.68 - wSho * 0.35, -0.4),
        ik(j.shL, _b.copy(j.haL), UA, FA, _c, j.elL),
        _c.set(-1.2, 0.48 - M * 0.68 + wSho * 0.35, -0.4),
        ik(j.shR, _b.copy(j.haR), UA, FA, _c, j.elR));
    (j.hiL.set(px + 0.09, py - 0.02 + O - wHip * 0.022, pz - wTwist * 0.03), j.hiR.set(px - 0.09, py - 0.02 + O + wHip * 0.022, pz + wTwist * 0.03));
    for (let sgn of [1, -1]) {
      let l = sgn > 0 ? this.legL : this.legR,
        f = sgn > 0 ? j.ftL : j.ftR,
        t = sgn > 0 ? j.toL : j.toR,
        kn = sgn > 0 ? j.knL : j.knR,
        h = sgn > 0 ? j.hiL : j.hiR,
        gr = sp < 0.8 && sgn > 0 ? 1 : 0;
      (f.set(sgn * lerp(0.2, gr ? 0.36 : 0.4, l), lerp(0.5, gr ? 0.12 : 0.46, l) + O, lerp(-0.1, gr ? -0.02 : 0.535, l)),
        t.set(f.x + sgn * 0.03, f.y + lerp(-0.035, 0.04, l * (1 - gr)), f.z + 0.2),
        _c.set(sgn * lerp(0.18, 0.5, l) + wKnee * (wKnee * sgn > 0 ? 0.6 : 0.22), 0.25, 1),
        ik(h, f, TH, SHN, _c, kn));
    }
    for (let n of JN) j[n].applyMatrix4(mat);
    ((this.up = _e.setFromMatrixColumn(mat, 1).clone()), (this.fd = _e.setFromMatrixColumn(mat, 2).clone()), this.draw(b));
  }
  seg(m, a, b, z, off = 0, L = 0) {
    _b.copy(b).sub(a);
    let l = _b.length() || 1;
    (_b.multiplyScalar(1 / l),
      _c.copy(z).addScaledVector(_b, -z.dot(_b)),
      _c.lengthSq() < 1e-6 && _c.set(0.01, 0.02, 1),
      _c.normalize(),
      _a.crossVectors(_b, _c),
      _m.makeBasis(_a, _b, _c),
      m.quaternion.setFromRotationMatrix(_m),
      m.position.copy(a).addScaledVector(_b, off),
      L && (m.scale.y = l / L));
  }
  draw(b) {
    if (this.skel) return this.drawGlb(b);
    let j = this.j,
      side = V3().copy(j.shL).sub(j.shR).normalize(),
      upT = V3().copy(j.neck).sub(j.pel).normalize(),
      fr = V3().crossVectors(side, upT).normalize();
    (this.seg(this.mTorso, j.pel, j.neck, fr),
      this.mBrace && this.seg(this.mBrace, j.pel, j.neck, fr),
      this.mChest && this.seg(this.mChest, j.pel, j.neck, fr));
    let hs = V3().copy(j.hiL).sub(j.hiR).normalize(),
      km = V3().copy(j.knL).add(j.knR).multiplyScalar(0.5).sub(j.pel).normalize(),
      hu = V3().copy(upT).addScaledVector(km, -0.8).normalize();
    this.seg(this.mHip, j.pel, _d.copy(j.pel).add(hu), V3().crossVectors(hs, hu));
    for (let s of ['L', 'R']) {
      let el = V3().copy(j['el' + s]),
        sh = j['sh' + s],
        ha = j['ha' + s],
        hi = j['hi' + s],
        kn = j['kn' + s],
        ft = j['ft' + s],
        to = j['to' + s],
        pz = V3().copy(el).sub(_d.copy(sh).add(ha).multiplyScalar(0.5));
      (this.seg(this['mUa' + s], sh, el, pz), this.seg(this['mFa' + s], el, ha, pz));
      let kz = V3().copy(kn).sub(_d.copy(hi).add(ft).multiplyScalar(0.5));
      (this.seg(this['mTh' + s], hi, kn, kz), this.seg(this['mKn' + s], kn, ft, kz), this.seg(this['mBt' + s], ft, kn, V3().copy(to).sub(ft)));
      let fd = V3().copy(to).sub(ft).normalize(),
        sd = V3().crossVectors(V3().copy(kn).sub(ft), fd).normalize(),
        uu = V3().crossVectors(fd, sd);
      (_m.makeBasis(sd, uu, fd), this['mFt' + s].quaternion.setFromRotationMatrix(_m), this['mFt' + s].position.copy(ft));
      let hd = V3()
          .copy(ha)
          .sub(el)
          .normalize()
          .lerp(this.fd || fr, 0.55),
        he = V3().copy(ha).addScaledVector(hd, -0.05);
      this.seg(this['mHa' + s], he, _d.copy(he).add(hd), this.up || upT);
    }
    let f = this.look || V3();
    if (this.fd && b && !b.crashed) {
      let y = b.yaw + (this.hy || 0);
      f.set(Math.sin(y), clamp(b.v.y * 0.02 - 0.1, -0.35, 0.2), Math.cos(y)).normalize();
    } else f.copy(fr);
    this.look = f;
    let u = V3()
        .copy(upT)
        .lerp(_d.set(0, 1, 0), 0.75)
        .normalize(),
      r = V3().crossVectors(u, f).normalize();
    (u.crossVectors(f, r),
      _m.makeBasis(r, u, f),
      isFinite(this.mHead.quaternion.x) || this.mHead.quaternion.identity(),
      this.mHead.quaternion.slerp(_q.setFromRotationMatrix(_m), b && !b.crashed ? 0.35 : 1),
      this.mHead.position.copy(j.head));
  }
  startRag(v, ang) {
    ((this.old = {}), (this.ragT = 0), (this.lim = null));
    let c = this.j.pel;
    for (let n of JN) {
      let p = this.j[n],
        o = V3().copy(p).sub(c),
        w = V3().crossVectors(ang, o);
      this.old[n] = V3()
        .copy(p)
        .addScaledVector(V3(v.x + w.x, v.y + w.y, v.z + w.z), -1 / 120);
    }
    let B = [
      ['pel', 'neck', 1],
      ['neck', 'shL', 1],
      ['neck', 'shR', 1],
      ['shL', 'shR', 1],
      ['pel', 'shL', 1],
      ['pel', 'shR', 1],
      ['neck', 'head', 1],
      ['head', 'shL', 0.6],
      ['head', 'shR', 0.6],
      ['shL', 'elL', 1],
      ['shR', 'elR', 1],
      ['elL', 'haL', 1],
      ['elR', 'haR', 1],
      ['pel', 'hiL', 1],
      ['pel', 'hiR', 1],
      ['hiL', 'hiR', 1],
      ['neck', 'hiL', 1],
      ['neck', 'hiR', 1],
      ['hiL', 'knL', 1],
      ['hiR', 'knR', 1],
      ['knL', 'ftL', 1],
      ['knR', 'ftR', 1],
      ['ftL', 'toL', 1],
      ['ftR', 'toR', 1],
      ['knL', 'toL', 0.4],
      ['knR', 'toR', 0.4],
    ];
    ((this.bones = B.map(([a, b, k]) => [this.j[a], this.j[b], this.j[a].distanceTo(this.j[b]), k])), (this.fd = null), (this.up = null));
  }
  rag(dt, t) {
    let J = this.j,
      O = this.old,
      n = Math.max(1, Math.round(dt * 120)),
      LIM = (this.lim ||= [
        ['hiL', 'ftL', 0.36],
        ['hiR', 'ftR', 0.36],
        ['shL', 'haL', 0.24],
        ['shR', 'haR', 0.24],
        ['pel', 'head', 0.56],
        ['knL', 'knR', 0.17],
        ['ftL', 'ftR', 0.17],
        ['neck', 'knL', 0.3],
        ['neck', 'knR', 0.3],
        ['haL', 'pel', 0.22],
        ['haR', 'pel', 0.22],
        ['elL', 'elR', 0.34],
        ['head', 'haL', 0.2],
        ['head', 'haR', 0.2],
      ].map(([a, b, d]) => [J[a], J[b], d])),
      sd = (this.r1 ||= V3()),
      up = (this.r2 ||= V3()),
      fr = (this.r3 ||= V3()),
      nm = (this.r4 ||= { x: 0, y: 1, z: 0 }),
      hit = 0;
    for (let s = 0; s < n; s++) {
      this.ragT = (this.ragT || 0) + 1 / 120;
      let stiff = Math.max(0.05, 0.6 - this.ragT * 0.5);
      for (let k of JN) {
        let p = J[k],
          o = O[k],
          vx = (p.x - o.x) * 0.999,
          vy = (p.y - o.y) * 0.999,
          vz = (p.z - o.z) * 0.999,
          v = Math.hypot(vx, vy, vz);
        if (v > 0.28) {
          let f = 0.28 / v;
          ((vx *= f), (vy *= f), (vz *= f));
        }
        (o.copy(p), (p.x += vx), (p.y += vy - 9.81 / 14400), (p.z += vz));
      }
      (sd.copy(J.shL).sub(J.shR), up.copy(J.neck).sub(J.pel), fr.crossVectors(sd, up).normalize());
      for (let q of ['L', 'R']) {
        let hi = J['hi' + q],
          kn = J['kn' + q],
          ft = J['ft' + q],
          sh = J['sh' + q],
          el = J['el' + q],
          ha = J['ha' + q],
          d = _d.copy(hi).add(ft).multiplyScalar(0.5).sub(kn).dot(fr);
        if (d > -0.03) {
          let f = (d + 0.03) * 0.3;
          (kn.addScaledVector(fr, f), hi.addScaledVector(fr, -f * 0.5), ft.addScaledVector(fr, -f * 0.5));
        }
        if (((d = _d.copy(sh).add(ha).multiplyScalar(0.5).sub(el).dot(fr)), d < 0.02)) {
          let f = (0.02 - d) * 0.25;
          (el.addScaledVector(fr, -f), sh.addScaledVector(fr, f * 0.5), ha.addScaledVector(fr, f * 0.5));
        }
        (_d
          .copy(kn)
          .sub(J['to' + q])
          .normalize(),
          J['to' + q].addScaledVector(fr, stiff * 4e-3),
          this.ragT < 0.55 && (_d.copy(sh).addScaledVector(fr, 0.42).addScaledVector(up, 0.15).sub(ha), ha.addScaledVector(_d, 0.02 * stiff)));
      }
      for (let i = 0; i < 7; i++) {
        for (let [a, b, l, k] of this.bones) {
          _d.copy(b).sub(a);
          let d = _d.length() || 1,
            f = ((d - l) / d) * 0.5 * (k < 1 ? k * stiff : 1);
          (a.addScaledVector(_d, f), b.addScaledVector(_d, -f));
        }
        for (let [a, b, m] of LIM) {
          _d.copy(b).sub(a);
          let d = _d.length() || 0.01;
          if (d < m) {
            let f = ((d - m) / d) * 0.5 * 0.6;
            (a.addScaledVector(_d, f), b.addScaledVector(_d, -f));
          }
        }
      }
      for (let k of JN) {
        let p = J[k],
          o = O[k],
          r = k === 'head' ? 0.15 : k === 'pel' || k === 'neck' ? 0.13 : k.startsWith('sh') || k.startsWith('hi') ? 0.1 : 0.065,
          h = t.h(p.x, p.z) + r;
        if (p.y >= h) continue;
        t.normal(p.x, p.z, nm);
        let vx = p.x - o.x,
          vy = p.y - o.y,
          vz = p.z - o.z,
          vn = vx * nm.x + vy * nm.y + vz * nm.z;
        -vn > hit && (k === 'pel' || k === 'neck' || k === 'head') && (hit = -vn);
        let tx = vx - nm.x * vn,
          ty = vy - nm.y * vn,
          tz = vz - nm.z * vn,
          sp = Math.hypot(tx, ty, tz),
          keep = sp < 4e-3 ? 0.55 : 0.955,
          b = vn < -0.02 ? -vn * 0.28 : 0;
        ((p.y = h), (o.x = p.x - tx * keep - nm.x * b), (o.y = p.y - ty * keep - nm.y * b), (o.z = p.z - tz * keep - nm.z * b));
      }
    }
    return (this.draw({ crashed: !0 }), hit * 120);
  }
  dispose() {
    (this.g.traverse((o) => o.geometry && !o.geometry.shared && o.geometry.dispose()), this.skel?.dispose());
    for (let m of Object.values(this.mats)) (m.map && m.map.dispose(), m.dispose());
  }
}
