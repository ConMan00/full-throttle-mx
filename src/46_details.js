/* Tyre markings, metal and plastic surfaces, helmet, boots, gloves and body armour */

const BIKE_DETAIL = (() => {
  let r = 2 * Math.PI;
  function a(y, E, b) {
    if (y.userData.mxTyre) return;
    y.index && y.copy(y.toNonIndexed());
    let T = y.attributes.position,
      S = T.count,
      M = new THREE.BufferAttribute(new Float32Array(S * 2), 2),
      w = new THREE.BufferAttribute(new Float32Array(S * 3), 3),
      R = b ? 0.244 : E ? 0.272 : 0.252,
      B = b ? 0.312 : 0.309;
    for (let C = 0; C < S; C++) {
      let H = C - (C % 3),
        O = T.getX(H) + T.getX(H + 1) + T.getX(H + 2),
        F = T.getY(C),
        L = T.getZ(C),
        z = Math.hypot(F, L),
        G2 = clamp((z - R) / (B - R), 0, 1),
        q = (0.384 + G2 * 0.072 + Math.max(0, z - B) * 1.25) / z;
      M.setXY(C, 0.5 + (O > 0 ? -L : L) * q, 0.5 + F * q);
      let rt = 0.62 + 0.38 * Math.sin(G2 * Math.PI) + 1.6 * clamp((z - 0.316) / 0.022, 0, 1);
      // dirt works its way into the tread
      let du = clamp((z - 0.312) / 0.02, 0, 1);
      w.setXYZ(C, rt * (1 + 0.1 * du), rt * (1 - 0.1 * du), rt * (1 - 0.3 * du));
    }
    (y.setAttribute('uv', M), y.setAttribute('color', w), (y.userData.mxTyre = !0));
  }
  let o;
  function A() {
    return (
      o ||
      ((o = canvas(1024, 1024, (y, E, b) => {
        ((y.fillStyle = '#252526'), y.fillRect(0, 0, E, b), y.translate(512, 512));
        for (let S of [397, 402, 410, 449, 456, 460])
          ((y.strokeStyle = S % 2 ? '#17181a' : '#414144'), (y.lineWidth = 2), y.beginPath(), y.arc(0, 0, S, 0, r), y.stroke());
        for (let S = 0; S < 180; S++) (y.rotate(r / 180), (y.fillStyle = '#353638'), y.fillRect(0, -462, 2, 54));
        for (let S = 0; S < 2; S++) {
          y.rotate(Math.PI);
          for (let [M, w, R, B, C] of [
            ['KLODDERS', 0, 44, 0.054, '#8f9192'],
            ['MX SERIES', 0.76, 24, 0.026, '#aba8a0'],
            ['COMPETITION', -0.76, 22, 0.027, '#989790'],
            ['///', 1.58, 39, 0.031, '#e4e3dc'],
          ]) {
            (y.save(), y.rotate(w - (M.length - 1) * B * 0.5));
            for (let H of M) (decalText(y, H, 0, -430, R, B * 493, C, '#151618'), y.rotate(B));
            y.restore();
          }
        }
        let T = rng(37);
        for (let S = 0; S < 32e3; S++) {
          let M = T() * r,
            w = 390 + T() * 122;
          ((y.fillStyle = S % 3 ? 'rgba(0,0,0,.23)' : 'rgba(233,225,218,.095)'), y.fillRect(Math.cos(M) * w, Math.sin(M) * w, 1 + T() * 2, 1 + T()));
        }
      })),
      o)
    );
  }
  /* tyre lettering, worn-in dirt and the rim finish */
  function h(y, b, T) {
    let M = y.mats,
      R = T === y.wf;
    R &&
      ((M.tyre.map = tex(A())),
      M.tyre.color.set('#fff'),
      (M.tyre.vertexColors = !0),
      (M.tyre.roughness = 0.88),
      (M.rim.metalness = 0.74),
      (M.rim.roughness = 0.24));
    a(T.children.find((L) => L.material === M.tyre).geometry, R, b);
  }
  let m = /* @__PURE__ */ new Map();
  function d(y) {
    m.has(y) ||
      m.set(
        y,
        canvas(256, 256, (b, T, S) => {
          let M = rng(y ? 122 : 127),
            w = b.createImageData(T, S);
          for (let R = 0; R < S; R++) {
            let B = y ? (M() - 0.5) * 4 : 0;
            for (let C = 0; C < T; C++) {
              let H = (R * T + C) * 4,
                O = y ? 0 : (C + (R % 6 < 3 ? 2 : 0)) % 5 < 2 && R % 3 < 2 ? -40 : 0,
                F = (y ? 236 : 212) + B + O + (M() - 0.5) * (y ? 16 : 40);
              ((w.data[H] = w.data[H + 1] = w.data[H + 2] = F), (w.data[H + 3] = 255));
            }
          }
          if ((b.putImageData(w, 0, 0), y)) {
            b.lineWidth = 0.6;
            for (let R = 0; R < 340; R++) {
              let B = M() * T,
                C = M() * S;
              ((b.strokeStyle = R % 5 ? 'rgba(120,116,110,.10)' : 'rgba(255,253,252,.30)'),
                b.beginPath(),
                b.moveTo(B, C),
                b.lineTo(B + 3 + M() ** 3 * 60, C + (M() - 0.5) * 12),
                b.stroke());
            }
          }
        }),
      );
    let E = tex(m.get(y), !1);
    return ((E.wrapS = E.wrapT = THREE.RepeatWrapping), (E.anisotropy = 2), E);
  }
  function v(y) {
    let E = y.mats;
    for (let b of [E.metal, E.dark]) {
      let T = b === E.metal;
      ((b.map = b.roughnessMap = b.bumpMap = d(T)),
        (b.bumpScale = T ? 0.012 : 0.07),
        (b.roughness = T ? 0.36 : 0.86),
        (b.metalness = T ? 0.82 : 0.04));
    }
    y.g.traverse((b) => {
      if (b.material !== E.metal && b.material !== E.dark) return;
      let T = b.geometry,
        S = T.attributes.position,
        M = T.attributes.color,
        w = new THREE.BufferAttribute(new Float32Array(S.count * 2), 2),
        R = b.material === E.metal,
        B = R ? 3.8 : 5.1;
      b.receiveShadow = !0;
      for (let C = 0; C < S.count; C++) {
        let H = S.getX(C),
          O = S.getY(C),
          F = S.getZ(C);
        if ((w.setXY(C, (F + H * 0.7) * B, (O + 0.42 * H) * B), b.parent === y.body && O < 0.85)) {
          let L = clamp((0.12 - Math.abs(H)) / 0.09, 0, 1),
            G2 = 1 - clamp((F + 0.33) / 0.11, 0, 1) * clamp((0.4 - F) / 0.16, 0, 1) * clamp((O - 0.185) / 0.15, 0, 1) * L * 0.35;
          M.setXYZ(C, M.getX(C) * G2, M.getY(C) * G2, M.getZ(C) * G2);
        }
      }
      T.setAttribute('uv', w);
    });
  }
  return { wheels: (y, sm) => [y.wf, y.wr].forEach((E) => h(y, sm, E)), surface: v };
})();

function poly(r, t, ...e) {
  r.beginPath();
  for (let n = 0; n < e.length; n += 2) r.lineTo(e[n], e[n + 1]);
  ((r.fillStyle = t), r.fill());
}

function fitText(r, t, e, n, i, s, a, o, A = 3) {
  if (!t) return;
  (r.save(), (r.font = 'italic 900 100px "Barlow Condensed", Impact, sans-serif'), (r.textAlign = 'center'));
  let l = r.measureText(t),
    c = l.actualBoundingBoxAscent || 72;
  (r.translate(e, n),
    r.scale(i / Math.max(1, l.width), s / c),
    o && ((r.lineJoin = 'round'), (r.lineWidth = (A * c) / s), (r.strokeStyle = o), r.strokeText(t, 0, c / 2)),
    (r.fillStyle = a),
    r.fillText(t, 0, c / 2),
    r.restore());
}

function badge(r, t, e, n, i, s, a, o = '#ffffff') {
  (r.save(),
    r.translate(e, n),
    r.transform(1, 0, -0.18, 1, 0, 0),
    (r.fillStyle = '#f6f7ff'),
    r.fillRect(-i / 2 - 1, -s / 2 - 1, i + 2, s + 2),
    (r.fillStyle = a),
    r.fillRect(-i / 2, -s / 2, i, s),
    r.transform(1, 0, 0.18, 1, 0, 0),
    fitText(r, t, 0, 0, i * 0.82, s * 0.73, o),
    r.restore());
}

/* black or white, whichever reads on this colour */
const clearOn = (c) => {
  let k = C3(c);
  return k.r * 0.3 + k.g * 0.6 + k.b * 0.1 > 0.32 ? '#101319' : '#f7f8fa';
};

/* lettering that runs along an arm or a leg */
function sideText(r, t, x, y, len, high, col, turn, edge = '') {
  (r.save(), r.translate(x, y), r.rotate((turn * Math.PI) / 2), fitText(r, t, 0, 0, len, high, col, edge, 5), r.restore());
}

/* a touch darker, or a touch lighter when it is already nearly black */
const shadeOf = (c, k) => (C3(c).getHSL({}).l < 0.03 ? mixHex(c, '#ffffff', k * 0.7) : mixHex(c, '#000000', k));

function kitPanels(r, t, e, n, i) {
  let { j1: s, j2: a, j3: o, p1: A } = n,
    main = i === 'pants' ? A : s,
    u = (c, ...m) => poly(r, c, ...m),
    tone = shadeOf(main, 0.07),
    shape = (c, f) => ((r.fillStyle = c), r.beginPath(), f(), r.fill()),
    mirror = (at, f) => {
      for (let m of at)
        for (let d of [1, -1]) (r.save(), r.translate(m, 0), r.scale(d, 1), f(), r.restore());
    };
  ((r.fillStyle = main), r.fillRect(0, 0, t, e));
  if (n.kit === 'camo') return camoPatches(r, t, e, i === 'pants' ? [a, o, shadeOf(main, 0.22)] : [a, o, shadeOf(main, 0.12)], i === 'torso' ? 5 : i === 'arm' ? 8 : 13);
  if (n.kit === 'pro') {
    if (i === 'torso')
      mirror([0, t / 2, t], () => {
        // sharp cut panels: colour over the shoulders, a step in at the ribs and a shield point above a coloured hem, with open mesh in the middle
        let side = (d) => () => (r.moveTo(92 - d, -9), r.lineTo(128 - d, 84), r.lineTo(196 - d, 128), r.lineTo(172 - d, 262), r.lineTo(204 - d, 336), r.lineTo(-2, 470 - d), r.lineTo(-2, 520), r.lineTo(266, 520), r.lineTo(266, -9));
        (shape(o, side(6)), shape(a, side(0)));
        for (let y = 262; y < 400; y += 7) for (let x = y % 14 ? 0 : 3.5; x < 96 - Math.abs(y - 330) * 0.6; x += 7) ((r.fillStyle = 'rgba(0,0,0,.20)'), r.fillRect(x, y, 2.6, 2.2));
      });
    else if (i === 'arm')
      mirror([0, t], () => {
        let inner = (d) => () => (r.moveTo(-2, -9), r.lineTo(-2, 30 + d), r.lineTo(120 - d, 92 + d), r.lineTo(196 - d, 190), r.lineTo(176 - d, 300), r.lineTo(-2, 416 - d), r.lineTo(-2, 520), r.lineTo(266, 520), r.lineTo(266, -9));
        (shape(o, inner(6)), shape(a, inner(0)));
      });
    else
      mirror([128, 384], () => {
        let low = (d) => () => (r.moveTo(-1, 268 - d), r.bezierCurveTo(26 + d, 290, 30 + d, 360, 44 + d, 520), r.lineTo(-1, 520));
        (shape(n.j3, low(6)), shape(n.p2, low(0)), shape(n.j3, () => (r.moveTo(-1, 330), r.lineTo(14, 350), r.lineTo(18, 440), r.lineTo(-1, 440))));
      });
    return;
  }
  if (i === 'torso')
    mirror([0, t / 2, t], () => {
      // quiet print low on the body
      for (let q = 0; q < 4; q++) u(tone, 24 + q * 44, 420, 50 + q * 44, 420, 118 + q * 44, 270 + q * 14, 100 + q * 44, 270 + q * 14);
      // yoke over the shoulders, with a thin accent under it
      let yoke = (d) => () => {
        (r.moveTo(-2, -9), r.lineTo(264, -9), r.lineTo(264, 150 + d), r.bezierCurveTo(206, 146 + d, 178, 112 + d, 132, 100 + d), r.lineTo(-2, 78 + d));
      };
      (shape(a, yoke(5)), shape(o, yoke(0)));
      let line = () => (r.moveTo(264, 157), r.bezierCurveTo(206, 153, 178, 119, 132, 107), r.lineTo(-2, 85));
      (sewn(r, line), r.save(), r.translate(0, 4), sewn(r, line), r.restore());
      // stretch panel down each side
      shape(shadeOf(main, 0.16), () => (r.moveTo(264, 236), r.bezierCurveTo(232, 262, 222, 330, 216, 520), r.lineTo(264, 520)));
    });
  else if (i === 'arm')
    mirror([0, t], () => {
      let cap = (d) => () => (r.moveTo(-2, -8), r.lineTo(204 + d, -8), r.bezierCurveTo(186 + d, 58 + d, 100, 84 + d, -2, 84 + d));
      (shape(a, cap(5)), shape(o, cap(0)));
      shape(o, () => (r.moveTo(262, 236), r.bezierCurveTo(170, 262, 140, 330, 118, 520), r.lineTo(262, 520)));
      u(a, -2, 428, 150, 428, 150, 433, -2, 433);
    });
  else
    mirror([0, t], () => {
      // seams that follow the leg, a stretch panel behind
      shape(shadeOf(A, 0.1), () => (r.moveTo(196, 60), r.bezierCurveTo(184, 180, 206, 260, 196, 420), r.lineTo(262, 420), r.lineTo(262, 60)));
    });
}

/* the maker's mark: a six sided badge with three roost streaks */
function mark(r, x, y, s, c, c2) {
  (r.save(), r.translate(x, y), r.scale(s, s), poly(r, c, -1, 0, -0.55, -0.8, 0.55, -0.8, 1, 0, 0.55, 0.8, -0.55, 0.8));
  for (let q = 0; q < 3; q++) poly(r, c2, -0.55 + q * 0.12, 0.42 - q * 0.36, 0.3 + q * 0.12, 0.2 - q * 0.36, 0.42 + q * 0.12, 0 - q * 0.36, -0.43 + q * 0.12, 0.22 - q * 0.36);
  r.restore();
}

/* what every set of gear has, whatever its pattern: logos, a padded knee, stretch panels and a waist fastening */
function kitTrim(r, t, e, n, i) {
  let fac = OWN_PANELS[n.kit],
    solid = n.kit === 'solid';
  if (fac) {
    let ink = clearOn(n.j1);
    if (i === 'torso') {
      sponsorPrint(r, t, n, i, 0, ink);
      ((r.fillStyle = 'rgba(0,0,0,.30)'), r.fillRect(0, 34, t, 3));
    } else if (i === 'arm') {
      sponsorPrint(r, t, n, i, 0, ink);
      ((r.fillStyle = 'rgba(0,0,0,.24)'), r.fillRect(0, 440, t, 4));
    } else {
      let ink3 = clearOn(n.p1);
      sponsorPrint(r, t, n, i, 0, ink3);
      // knee: a tougher fabric in nearly the same colour, with a stitched edge
      for (let m of [0, t])
        for (let d of [1, -1]) {
          (r.save(), r.translate(m, 0), r.scale(d, 1), poly(r, shadeOf(n.p1, 0.13), -1, 252, 40, 258, 78, 306, 76, 376, 46, 424, -1, 430));
          ((r.strokeStyle = 'rgba(0,0,0,.35)'), (r.lineWidth = 2), r.stroke());
          for (let q of [0, 5]) sewn(r, () => [[0, 257 + q], [38 - q * 0.6, 263 + q], [73 - q, 308], [71 - q, 374], [43 - q * 0.6, 419 - q], [0, 425 - q]].forEach(([x, y], i) => (i ? r.lineTo(x, y) : r.moveTo(x, y))));
          for (let q = 0; q < 5; q++) poly(r, 'rgba(0,0,0,.16)', 0, 296 + q * 22, 50, 288 + q * 22, 52, 291 + q * 22, 0, 300 + q * 22);
          r.restore();
        }
      for (let k = 0; k < 13; k++) ((r.fillStyle = k % 2 ? 'rgba(0,0,0,.20)' : 'rgba(255,255,255,.10)'), r.fillRect(194, 276 + k * 6, 124, 3));
    }
    return;
  }
  if (i === 'torso') {
    let ink = solid ? n.j2 : clearOn(fac || n.kit === 'chevron' ? n.j1 : n.kit === 'block' ? n.j1 : n.j2);
    sponsorPrint(r, t, n, i, 1, ink);
    ((r.fillStyle = 'rgba(0,0,0,.35)'), r.fillRect(0, 34, t, 4));
    n.chest || fitText(r, teamOf(n.team)[5][0], t / 2, 362, 112, 14, clearOn(n.j1), clearOn(clearOn(n.j1)), 5);
  } else if (i === 'arm') {
    let ink = solid ? n.j2 : clearOn(fac ? n.j1 : n.kit === 'slash' || n.kit === 'fade' ? n.j2 : n.j1);
    sponsorPrint(r, t, n, i, 1, ink);
    // elbow
    for (let m of [0, t])
      for (let q = 0; q < 5; q++) ((r.fillStyle = 'rgba(0,0,0,.20)'), r.beginPath(), r.roundRect(m - 46 + q * 3, 272 + q * 8, 92 - q * 6, 4, 2), r.fill());
    // cuff
    ((r.fillStyle = 'rgba(0,0,0,.28)'), r.fillRect(0, 440, t, 5));
    for (let x = 0; x < t; x += 7) ((r.fillStyle = 'rgba(0,0,0,.13)'), r.fillRect(x, 446, 3, 30));
  } else {
    let pad = mixHex(n.p1, '#17191e', 0.72),
      c = fac ? n.p2 : n.kit === 'slash' || n.kit === 'fade' ? n.p1 : n.p1;
    sponsorPrint(r, t, n, i, 1, solid ? n.p2 : clearOn(c));
    // the seat stays plain, patterns would bunch up there
    fac || ((r.fillStyle = n.p1), r.fillRect(0, 0, t, 64));
    // knee panel, front
    for (let m of [0, t])
      for (let d of [1, -1]) {
        (r.save(), r.translate(m, 0), r.scale(d, 1), poly(r, pad, -1, 262, 44, 270, 80, 316, 76, 372, 40, 420, -1, 424));
        for (let q of [0, 5]) sewn(r, () => [[0, 267 + q], [42 - q * 0.6, 275 + q], [75 - q, 318], [71 - q, 370], [37 - q * 0.6, 415 - q], [0, 419 - q]].forEach(([x, y], i) => (i ? r.lineTo(x, y) : r.moveTo(x, y))));
        for (let q = 0; q < 8; q++) poly(r, 'rgba(255,255,255,.10)', 0, 286 + q * 15, 46, 280 + q * 15, 50, 284 + q * 15, 0, 291 + q * 15);
        r.restore();
      }
    // stretch ribs behind the knee and over the seat
    for (let [y, q, w] of [[276, 13, 62]])
      for (let k = 0; k < q; k++) ((r.fillStyle = k % 2 ? 'rgba(0,0,0,.30)' : 'rgba(255,255,255,.13)'), r.fillRect(256 - w, y + k * 6, w * 2, 3));
  }
}

function backPrint(r, t, e, n) {
  let i = '#080f1f',
    s = '#faffff';
  let a = n.name.toUpperCase(),
    o = Math.min(245, Math.max(80, a.length * 28)),
    A = [0, 116, 217, 263][n.num.length] || 217;
  if (OWN_PANELS[n.kit]) {
    let c = clearOn(n.j1),
      [name, em, tc] = teamOf(n.team);
    fitText(r, name, t / 2, 352, Math.min(150, name.length * 15), 20, popOn(tc, n.j1));
    (fitText(r, a, t / 2, 140, o * 0.8, 24, c), fitText(r, n.num, t / 2, 256, A * 0.92, 140, c), emblem(r, em, t / 2, 66, 12, clearOn(n.kit === 'factory' ? n.j2 : n.j1), ''));
    return;
  }
  (fitText(r, a, t / 2, 159, o, 35, s, i, 8), fitText(r, n.num, t / 2, 267, A, 134, s, s, 23), fitText(r, n.num, t / 2, 267, A, 134, s, i, 16));
}

function kitSeams(r, t, e, n) {
  r.save();
  let i = n === 'torso';
  for (let a of i ? [0.245, 0.755] : [0.29, 0.71])
    ((r.strokeStyle = 'rgba(0,0,0,.26)'),
      (r.lineWidth = 2.5),
      r.beginPath(),
      r.moveTo(a * t, 0),
      r.bezierCurveTo((a + 0.03) * t, e * 0.4, (a - 0.06) * t, e * 0.5, a * t, e),
      r.stroke(),
      r.setLineDash([3, 2]),
      (r.strokeStyle = 'rgba(255,255,255,.20)'),
      (r.lineWidth = 1),
      r.stroke(),
      r.setLineDash([]));
  // the hem of the jersey: a double row of stitching
  if (i) for (let y of [13, 18]) for (let x = 0; x < t; x += 5) ((r.fillStyle = 'rgba(0,0,0,.30)'), r.fillRect(x, e - y, 3, 1.4));
  r.fillStyle = 'rgba(0,0,0,.16)';
  let s = i ? 85 : 42;
  for (let a = 6; a < e; a += 6) for (let o = a % 12 ? 0 : 3; o < s; o += 6) for (let A of [0.25, 0.75]) r.fillRect(A * t + o - s / 2, a, 2.8, 2);
  r.restore();
}

function helmetShapes(r, t, e, n) {
  if (n.helmet !== 'solid') {
    for (let i of [0.305, 0.695]) fitText(r, 'FT-X', i * t, 150, 70, 18, clearOn(n.helmet === 'jet' ? n.h1 : n.h2));
    (fitText(r, n.num, t / 2, 186, 92, 44, clearOn(n.helmet === 'jet' ? n.h1 : n.h2)), badge(r, 'FT', t / 2, 346, 54, 37, '#0b1023'));
  }
  // small print, a maker's sticker at the back and thin panel lines
  let ink = clearOn(n.h1);
  for (let i of [0.235, 0.765]) fitText(r, 'KLODDERS HELMET LAB', i * t, 304, 74, 6, ink);
  ((r.fillStyle = '#e9ebee'), r.beginPath(), r.ellipse(t / 2 + 74, 352, 15, 10, 0, 0, 7), r.fill());
  (fitText(r, 'SIZE M', t / 2 + 74, 350, 22, 6, '#20242c'), fitText(r, '1380 G', t / 2 + 74, 357, 16, 4, '#20242c'));
  for (let [x0, y0, x1, y1] of [
    [0.13, 338, 0.4, 322],
    [0.4, 322, 0.6, 322],
    [0.6, 322, 0.87, 338],
  ])
    for (let [q, c, w] of [
      [0, 'rgba(0,0,0,.55)', 1.5],
      [1.5, 'rgba(255,255,255,.30)', 0.8],
    ])
      ((r.strokeStyle = c), (r.lineWidth = w), r.beginPath(), r.moveTo(x0 * t, y0 + q), r.lineTo(x1 * t, y1 + q), r.stroke());
}

function strapTex(t) {
  return tex(
    canvas(1024, 64, (d, v, x) => {
      ((d.fillStyle = t.gog), d.fillRect(0, 0, v, x), (d.fillStyle = t.h2), d.fillRect(0, 3, v, 5), d.fillRect(0, x - 8, v, 5));
      for (let y = 0; y < v; y += 15) poly(d, 'rgba(255,255,255,.09)', y, 8, y + 7, 8, y - 14, 56, y - 21, 56);
      for (let y of [150, 512, 874]) fitText(d, teamOf(t.team)[0], y, 32, Math.min(210, 50 + teamOf(t.team)[0].length * 20), 34, '#ffffff', '#0b1018', 6);
    }),
  );
}

/* mirrored goggle lens: the coating's colour with the sky, a treeline and the ground caught in it */
function lensTint(r, t) {
  let l = r.mHead.children.find((d) => d.material === r.mats.lens),
    c = (l.geometry = l.geometry.clone()),
    h = c.attributes.position,
    f = new Float32Array(h.count * 2);
  for (let d = 0; d < h.count; d++) ((f[d * 2] = h.getX(d) / 0.24 + 0.5), (f[d * 2 + 1] = clamp(h.getY(d) / 0.1 + 0.5, 0, 1)));
  (c.setAttribute('uv', new THREE.BufferAttribute(f, 2)), (c.shared = !1));
  let map = tex(
    canvas(512, 256, (d, w, x) => {
      // the coating shifts in colour from top to bottom and toward the sides, with a soft, blurred view of the outdoors in it
      let h = C3(t.lens).getHSL({}),
        hue = (a, l) => '#' + new THREE.Color().setHSL((h.h + a + 1) % 1, Math.min(1, h.s * 0.95), clamp(h.l * l, 0, 1)).getHexString(),
        g = d.createLinearGradient(0, 0, 0, x);
      for (let [a, s, l] of [
        [0, -0.05, 0.42],
        [0.3, -0.02, 0.95],
        [0.52, 0.02, 1.25],
        [0.66, 0.03, 0.95],
        [1, 0.06, 0.5],
      ])
        g.addColorStop(a, hue(s, l));
      ((d.fillStyle = g), d.fillRect(0, 0, w, x));
      let e = d.createLinearGradient(0, 0, w, 0);
      for (let [a, c] of [
        [0, 'rgba(24,8,52,.82)'],
        [0.16, 'rgba(60,20,80,.32)'],
        [0.34, 'rgba(0,0,0,0)'],
        [0.7, 'rgba(0,0,0,0)'],
        [0.86, 'rgba(16,60,70,.30)'],
        [1, 'rgba(8,16,40,.82)'],
      ])
        e.addColorStop(a, c);
      ((d.fillStyle = e), d.fillRect(0, 0, w, x));
    }),
  );
  let m = l.material;
  (m.color.set('#ffffff'), (m.map = map), (m.metalness = 0.72), (m.roughness = 0.05), (m.envMapIntensity = 1.5), (m.needsUpdate = !0));
}

/* the glove's stretchy cuff: it runs from the wrist up inside the sleeve, whichever way the hand is turned */
function gloveCuffs(r, t) {
  let g = fuse([
    [
      loft(
        [
          [0, 0.027, 0.028],
          [0.05, 0.0305, 0.031],
          [0.08, 0.0325, 0.031],
          [0.1, 0.031, 0.028],
        ],
        r.lod ? 9 : 18,
      ),
      '#1b1d22',
      5,
    ],
  ]);
  for (let a of ['L', 'R']) {
    let m = (r['cuff' + a] = new THREE.Mesh(g, r.mats.hard));
    ((m.castShadow = !0), (m.frustumCulled = !1), r.g.add(m));
  }
  ((r.cuffStart = V3()), (r.cuffEnd = V3()), (r.cuffNormal = V3()));
}

function poseCuff(r, t, e, n, i) {
  let s = r.cuffStart,
    a = r.cuffEnd,
    o = r.cuffNormal;
  (s.copy(i).sub(n).setLength(0.13).add(n),
    a.set(0, -0.047, 4e-3).applyQuaternion(e.quaternion).add(e.position),
    o.set(0, 0, 1).applyQuaternion(e.quaternion),
    r.seg(r['cuff' + t], s, a, o, 0, 0.1));
}

function dressRider(r, t) {
  // the boots are modelled as a right foot
  ((r.mBtL.scale.x = r.mFtL.scale.x = -1), r.mHead.scale.setScalar(0.84), r.mChest && chestParts(r, t));
  gloveCuffs(r, t);
  if (r.lod) return;
  lensTint(r, t);
  gearHard(r.mats.hard);
  gearShell(r.mats.hel);
  gearCloth(r.mats.jersey, 'body', [1.04, 0.66], 'mesh', 0.00026);
  gearCloth(r.mats.sleeve, 'arm', [0.44, 0.56], 'mesh', 0.00026);
  gearCloth(r.mats.pants, 'leg', [0.56, 0.92], 'canvas', 0.00032);
  for (let n of [r.mats.jersey, r.mats.sleeve, r.mats.pants]) n.roughness = 0.8;
}

function chestParts(r, t) {
  let e = r.mChest,
    n = e.geometry.attributes.position,
    i = new Float32Array(n.count * 2);
  for (let o = 0; o < n.count; o++) {
    let A = n.getZ(o) < 0;
    ((i[2 * o] = (A ? 0.75 : 0.25) + ((A ? -1 : 1) * n.getX(o)) / 0.8), (i[2 * o + 1] = n.getY(o) / 0.5));
  }
  (e.geometry.setAttribute('uv', new THREE.BufferAttribute(i, 2)), e.scale.set(1.055, 1, 1.12));
  let s = r.lod ? 256 : 512,
    a = tex(
      canvas(s * 2, s, (o) => {
        o.scale(s / 512, s / 512);
        let A = '#0b0f19',
          l = '#262c34',
          c = '#f4f8ff';
        ((o.fillStyle = l), o.fillRect(0, 0, 1024, 512));
        for (let h = 0; h < 8; h++) {
          let f = h * 77;
          for (let u of [256, 768]) poly(o, A, u - 206, f - 13, u, f + 37, u + 206, f - 13, u + 206, f - 6, u, f + 44, u - 206, f - 6);
        }
        for (let h of [256, 768])
          for (let f of [-1, 1])
            (o.save(),
              o.translate(h, 0),
              o.scale(f, 1),
              poly(o, t.j1, 167, 114, 201, 92, 162, 269, 116, 369, 145, 254),
              poly(o, t.j2, 159, 128, 165, 121, 146, 212),
              o.restore());
        (badge(o, 'KLODDERS', 256, 127, 130, 53, t.j1),
          fitText(o, 'FACTORY RACING', 256, 180, 169, 20, c),
          fitText(o, t.name.toUpperCase(), 768, 143, Math.min(254, t.name.length * 27), 35, c, A, 9),
          fitText(o, t.num, 768, 248, t.num.length === 1 ? 104 : 220, 130, c, A, 12),
          badge(o, 'TORQUE LAB', 768, 349, 143, 28, A));
      }),
    );
  e.material = r.mats.armor = new THREE.MeshStandardMaterial({ map: a, side: THREE.DoubleSide, roughness: 0.52 });
}

const slimCache = /* @__PURE__ */ new WeakMap();

function slimGeo(r, t) {
  if (!r.shared || r.groups.length || r.attributes.position.count < 120) return r;
  let e = slimCache.get(r);
  if ((e || slimCache.set(r, (e = [])), e[t])) return e[t];
  let n = r.attributes,
    i = n.position,
    s = t === 1 ? 0.016 : 0.029,
    a = /* @__PURE__ */ new Map(),
    o = [],
    A = [],
    l = [],
    c = /* @__PURE__ */ new Map();
  for (let p = 0; p < i.count; p++) {
    let g = i.getX(p),
      m = i.getY(p),
      d = i.getZ(p),
      v = Math.round(g / s) + Math.round(m / s) * 1024 + Math.round(d / s) * 1048576,
      x = a.get(v);
    (x || a.set(v, (x = { x: 0, y: 0, z: 0, n: 0 })), (x.x += g), (x.y += m), (x.z += d), x.n++, o.push(x));
  }
  let h = r.index?.array,
    f = (p) => (c.has(p) || (c.set(p, l.length), l.push(p)), c.get(p));
  for (let p = 0; p < (h?.length ?? i.count); p += 3) {
    let g = h ? h[p] : p,
      m = h ? h[p + 1] : p + 1,
      d = h ? h[p + 2] : p + 2;
    o[g] !== o[m] && o[m] !== o[d] && o[g] !== o[d] && A.push(f(g), f(m), f(d));
  }
  if (A.length < 6 || A.length > (h?.length ?? i.count) * 0.85) return (e[t] = r);
  let u = new THREE.BufferGeometry();
  for (let [p, g] of Object.entries(n)) {
    let m = g.itemSize,
      d = new g.array.constructor(m * l.length),
      v = new THREE.BufferAttribute(d, m, g.normalized);
    (l.forEach((x, y) => {
      if (p === 'position') {
        let E = o[x];
        v.setXYZ(y, E.x / E.n, E.y / E.n, E.z / E.n);
      } else for (let E = 0; E < m; E++) v.setComponent(y, E, g.getComponent(x, E));
    }),
      u.setAttribute(p, v));
  }
  return (u.setIndex(A), (u.shared = !0), (e[t] = u));
}

function trimForQuality(r, t, e) {
  for (let n of [r.m.g, r.rd.g])
    n.traverse((i) => {
      if (
        i.isMesh &&
        (r.ai && t === 1 && (i.castShadow = !1),
        (t === 0 || (r.ai && t === 1)) && (i.geometry = slimGeo(i.geometry, r.ai && t === 0 ? 2 : 1)),
        e && i.material.isMeshStandardMaterial)
      ) {
        let s = i.material;
        ((s.metalness = 0), (s.roughness = 1));
      }
    });
}
