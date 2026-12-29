/* Extra bike hardware, decals, helmet, boots, gloves and body armour */

const BIKE_DETAIL = (() => {
  let r = 2 * Math.PI,
    t = '#b7bec4',
    e = '#282c33',
    n = '#f0b541';
  function i(y, E, b) {
    let [T, S, M, w] = DECAL_AREAS[E],
      R = y.attributes.position,
      B = y.attributes.uv,
      C = V3();
    for (let H = 0; H < R.count; H++) {
      C.fromBufferAttribute(R, H);
      let [O, F] = b(C);
      B.setXY(H, (T + M * clamp(O, 0, 1)) / 1024, 1 - (S + w * clamp(F, 0, 1)) / 712);
    }
    B.needsUpdate = !0;
  }
  function s(y) {
    for (let S of ['sA', 'sB', 'sC', 'sE', 'sF']) {
      let M = S + '__c3',
        w = S + '__liv',
        R = y[M];
      (R.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(R.attributes.position.count * 2), 2)),
        i(R, 'wing', (B) => [(B.z - 0.08) / 0.45, (0.867 - B.y) / 0.38]),
        (y[w] = bake([[y[w]], [R]], !1)),
        (y[w].shared = !0),
        delete y[M]);
    }
    let E = plateMatrix();
    ([...'ABCDEFVR'].forEach((k) => i(y['se' + k + '__liv'], 'tail', (S) => [(S.z + 1) / 0.67, 0.5 - S.x / 0.2])),
      [...'ABCDEFVRSH'].forEach((k) => i(y['nf' + k + '__liv'], 'nose', (S) => [(S.applyMatrix4(E).z - 0.23) / 0.82, 0.5 - S.x / 0.175])),
      i(y.hg__liv, 'fork', (S) => [(Math.abs(S.x) - 0.25) / 0.6, (0.28 - S.y) / 0.11]),
      i(y.guard__liv, 'fork', (S) => [S.x > 0 ? (0.046 + S.y) / 0.382 : (0.336 - S.y) / 0.382, (S.z + 0.033) / 0.111]));
    let b = y.turn__black,
      T = b.attributes.position;
    for (let S = 0; S < T.count; S++) {
      let M = Math.abs(T.getX(S)),
        w = T.getY(S);
      w < -0.15 || M > 0.195 || T.setZ(S, T.getZ(S) - 0.085 * (1 - smooth(0.11, 0.195, M)) * smooth(-0.15, -0.04, w));
    }
    (b.computeVertexNormals(), b.computeBoundingSphere());
  }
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
      w.setXYZ(C, rt, rt, rt);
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
            ['ROOST', 0, 50, 0.061, '#ffd349'],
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
  function l(y, E, b, T, S = 10, M = 5) {
    let w = new THREE.PlaneGeometry(1, 1, S, M),
      R = w.attributes.position,
      B = w.attributes.uv,
      [C, H, O, F] = DECAL_AREAS[b];
    for (let z = 0; z < R.count; z++) {
      let G2 = B.getX(z),
        q = 1 - B.getY(z);
      (R.setXYZ(z, ...T(G2, q)), B.setXY(z, (C + G2 * O) / 1024, 1 - (H + q * F) / 712));
    }
    w.computeVertexNormals();
    let L = new THREE.Mesh(w, E);
    ((L.receiveShadow = !0), y.add(L));
  }
  let c = (y, E, b, T, S, M = r, w = 0) =>
    new THREE.TorusGeometry(T, S, 5, Math.ceil((72 * M) / r), M)
      .rotateY(Math.PI / 2)
      .rotateX(w)
      .translate(y, E, b);
  function h(y, E, b, T, S) {
    let M = y.mats,
      w = E.c1,
      R = T === y.wf;
    R &&
      ((M.tyre.map = tex(A())),
      M.tyre.color.set('#fff'),
      (M.tyre.vertexColors = !0),
      (M.tyre.roughness = 0.88),
      (M.rim.metalness = 0.74),
      (M.rim.roughness = 0.24));
    let B = T.children.find((L) => L.material === M.tyre).geometry;
    a(B, R, b);
    let C = b ? 0.232 : R ? 0.261 : 0.241,
      H = b ? (R ? 0.048 : 0.0624) : R ? 0.026 : 0.034;
    for (let L of [-1, 1]) {
      let z = L * (H + 1e-3);
      for (let G2 = 0; G2 < 3; G2++) {
        let q = (G2 * r) / 3;
        S.push([c(z, 0, 0, C + 4e-3, 23e-4, 0.87, q), w], [c(z, 0, 0, C + 4e-3, 23e-4, 0.16, q + 0.93), t]);
      }
      S.push([c(L * (R ? 0.049 : 0.057), 0, 0, R ? 0.032 : 0.041, 3e-3), w]);
    }
    let O = b ? (R ? 0.081 : -0.083) : R ? 0.075 : -0.081,
      F = b && R ? 0.132 : R ? 0.099 : 0.084;
    for (let L = 0; L < 6; L++) {
      let z = (r * L) / 6 + 0.35,
        G2 = Math.cos(z) * F,
        q = Math.sin(z) * F;
      S.push([rod([O - 5e-3, G2, q], [O + 5e-3, G2, q], 7e-3, 7e-3, 10), n], [rod([O - 6e-3, G2, q], [O + 6e-3, G2, q], 35e-4, 35e-4, 6), e]);
    }
    S.push([rod([0, -C + 0.014, 0], [0, -C + 0.042, 0], 4e-3, 4e-3, 8), t], [rod([0, -C + 0.036, 0], [0, -C + 0.046, 0], 5e-3, 5e-3, 8), e]);
  }
  function f(y, E, b, T, S, M) {
    for (let w of T ? [-1, 1] : [-1]) {
      let R = T ? 0.8 : 1,
        B = (F) => (b ? [-0.122, 0.83 + 0.095 * F, -0.37 - 0.32 * F] : [w * (0.122 + 0.012 * F), 0.708 + 0.142 * F * R, -0.285 - 0.365 * F * R]),
        C = b ? 0.014 : 0.023,
        H = b ? 1.018 : 1.085;
      if ((S.push([rod(B(H - 0.03), B(H), C, C, 24), t]), M.push([rod(B(H), B(H + 3e-3), C * 0.81, C * 0.8, 24), '#030405']), b)) {
        for (let F of [0.14, 0.72]) S.push([rod(B(F), B(F + 0.025), 0.032, 0.032, 16), t]);
        continue;
      }
      let O = E.exhaust === 'black' ? e : '#75777e';
      for (let F of [0.36, 0.855]) {
        let [L, z, G2] = B(F);
        for (let q of [-1, 0, 1]) {
          let rt = z + q * 0.032,
            gt = G2 + q * 0.012;
          S.push([rod([L, rt, gt], [L + w * 0.055, rt, gt], 4e-3, 4e-3, 8), O]);
        }
      }
      l(y.body, y.mats.liv, 'can', (F, L) => {
        let [z, G2, q] = B(0.61 + w * (F - 0.5) * 0.41),
          rt = (L - 0.5) * 0.054;
        return [z + w * (0.0516 - 2e-3 * (2 * L - 1) ** 4), G2 - rt, q - rt * 0.39];
      });
    }
  }
  function u(y, E, b, T, S, M) {
    let w = b.drive === 'e',
      R = (B, C, H, O, F) => {
        S.push([rod([B * (C - 0.01), H, O], [B * C, H, O], F, F, 12), e], [rod([B * C, H, O], [B * (C + 4e-3), H, O], F * 0.68, F * 0.68, 6), t]);
      };
    for (let B of [-1, 1]) {
      (S.push(
        [rod([B * 0.082, 0.8, 0.02], [B * 0.1, 0.717, 0.043], 0.013, 0.017, 10), E.frame],
        [rod([B * 0.082, 0.3, -0.115], [B * 0.086, 0.335, -0.136], 0.019, 0.023, 10), E.frame],
      ),
        M.push([box(0.044, 0.078, 0.16, B * 0.048, 0.857, 0.032, -0.18), '#212329']));
      for (let L = 0; L < 7; L++) {
        let z = 0.584 + L * 0.036;
        (M.push([box(0.058, 9e-3, 0.086, B * 0.102, z, 0.368 + (z - 0.7) * 0.18, -0.2), '#20242a']),
          S.push([box(0.054, 3e-3, 6e-3, B * 0.102, z, 0.412 + (z - 0.7) * 0.18), '#868891']));
      }
      M.push([box(9e-3, 0.187, 0.063, B * 0.119, 0.507, -0.126, 0.235), '#28282d']);
      for (let L = 0; L < 5; L++) M.push([box(5e-3, 7e-3, 0.049, B * 0.124, 0.461 + L * 0.021, -0.138 + L * 5e-3, 0.25), '#47494e']);
      (R(B, 0.127, 0.58, -0.105, 0.011), R(B, 0.126, 0.433, -0.145, 0.012));
      let C = w ? 5e-3 : B < 0 ? -0.035 : 0.105,
        H = w ? 0.365 : 0.41,
        O = w ? 0.073 : B < 0 ? 0.071 : 0.058,
        F = w ? 0.12 : 0.15;
      S.push(
        [c(B * (F - 2e-3), H, C, O, 3e-3), t],
        [rod([B * (F - 7e-3), H, C], [B * (F + 2e-3), H, C], O * 0.59, O * 0.46, 28), '#596068'],
        [c(B * (F + 2e-3), H, C, O * 0.43, 25e-4), E.c1],
      );
      for (let L = 0; L < 8; L++) {
        let z = (L * r) / 8 + 0.2;
        R(B, F - 1e-3, H + Math.sin(z) * O * 0.87, C + Math.cos(z) * O * 0.87, 5e-3);
      }
      if (!w) for (let L = 0; L < 5; L++) S.push([box(0.028, 5e-3, 0.114, B * 0.073, 0.577 + L * 0.015, 0.093 + L * 2e-3, 0.17), '#84868b']);
      if (w) for (let L = 0; L < 3; L++) M.push([box(8e-3, 0.027, 0.017, B * 0.1, 0.632, 0.094 + 0.027 * L), E.c1]);
      (M.push([
        pipe(
          [
            [B * 0.106, 0.462, 0.03],
            [B * 0.115, 0.526, 0.118],
            [B * 0.112, 0.558, 0.196],
            [B * 0.116, 0.626, 0.252],
          ],
          6e-3,
          6,
          12,
        ),
        '#191a20',
      ]),
        S.push([box(0.034, 0.018, 0.047, B * 0.149, 0.419, -0.059), t]));
      for (let L = 0; L < 6; L++) S.push([rod([B * 0.146, 0.434, -0.078 + L * 7e-3], [B * 0.152, 0.434, -0.078 + L * 7e-3], 2e-3, 2e-3, 5), t]);
    }
    if (!w) {
      S.push([rod([0, 1.024, 0.268], [0, 1.026, 0.268], 0.014, 0.014, 16), e], [rod([0, 0.988, 0.268], [0, 0.996, 0.268], 0.036, 0.036, 24), e]);
      for (let B = 0; B < 12; B++) {
        let C = (B * r) / 12,
          H = Math.cos(C) * 0.027,
          O = 0.268 + Math.sin(C) * 0.027;
        M.push([rod([H, 0.996, O], [H, 1.014, O], 5e-3, 4e-3, 6), E.c1]);
      }
    }
    M.push([box(0.155, 0.245, 0.011, 0, 0.644, -0.38, -0.38), '#191b20']);
    for (let B = -2; B <= 2; B++) M.push([box(5e-3, 0.22, 0.012, B * 0.029, 0.644, -0.384, -0.38), '#33353a']);
    let ST = styleOf(E);
    !w && (b.twoStroke || 'AFR'.includes(ST)) && f(y, E, b.twoStroke, !b.twoStroke && ST === 'F', S, M);
  }
  function p(y, E, b) {
    let T = y.mats;
    for (let S of [-1, 1]) {
      let M = S * 0.095;
      for (let [R, B, C, H] of [
        [-0.26, 0.028, 0.013, e],
        [-0.28, 0.028, 4e-3, t],
        [0.077, 0.021, 0.012, t],
        [0.086, 0.015, 7e-3, e],
        [0.093, 9e-3, 4e-3, n],
      ])
        E.push([rod([M, R, 0.02], [M, R + C, 0.02], B, B, 16), H]);
      (E.push(
        [rod([S * 0.244, 0.225, -0.041], [S * 0.257, 0.225, -0.046], 0.018, 0.018, 12), t],
        [rod([S * 0.288, 0.225, -0.05], [S * 0.293, 0.225, -0.052], 0.025, 0.025, 12), n],
      ),
        b.push(
          [box(0.038, 0.029, 0.031, S * 0.235, 0.228, -0.046), e],
          [box(0.017, 9e-3, 0.018, S * 0.235, 0.242, -0.057), S > 0 ? '#ff3321' : '#ffb81e'],
        ));
      let w = S * 0.072;
      (b.push([rod([w, 0.064, 0.018], [w, 0.158, 0.079], 8e-3, 8e-3, 8), e]),
        E.push(
          [rod([w, 0.158, 0.069], [w, 0.158, 0.078], 8e-3, 8e-3, 6), t],
          [rod([S * 0.241, 0.241, -0.032], [S * 0.241, 0.246, -0.032], 4e-3, 4e-3, 6), t],
        ),
        b.push([
          pipe(
            [
              [S * 0.231, 0.217, -0.051],
              [S * 0.18, 0.164, -0.058],
              [S * 0.1, 0.139, -0.021],
              [S * 0.088, 0.12, 0.027],
            ],
            4e-3,
            6,
            12,
          ),
          '#101116',
        ]));
    }
    l(
      y.turn,
      T.liv,
      'pad',
      (S, M) => {
        let w = 0.12 + M * 1.17;
        return [(S - 0.5) * -0.177, 0.182 + 0.03 * Math.cos(w) ** 0.57, -0.022 - 0.027 * Math.sin(w) ** 0.57];
      },
      6,
      8,
    );
  }
  function g(y, E, b, T) {
    let S = y.mats;
    for (let M of [-1, 1]) {
      let w = M * 0.095;
      (b.push(
        [rod([w, 0, -y.sl], [M * 0.117, 0, -y.sl], 0.02, 0.02, 16), E.c1],
        [rod([M * 0.117, 0, -y.sl], [M * 0.124, 0, -y.sl], 0.012, 0.012, 6), t],
      ),
        'AVF'.includes(styleOf(E)) &&
          l(
            y.swing,
            S.liv,
            'arm',
            (R, B) => {
              let C = -0.345 + M * (0.5 - R) * 0.295;
              return [M * (0.1234 - 4e-3 * ((C + 0.35) / 0.15) ** 2), 6e-3 + (0.5 - B) * 0.043, C];
            },
            12,
            3,
          ));
    }
    T.push([
      pipe(
        [
          [-0.1, 0.037, -0.14],
          [-0.11, 0.046, -0.32],
          [-0.11, 0.035, -0.53],
          [-0.093, -0.048, -0.57],
        ],
        45e-4,
        6,
        15,
      ),
      '#131418',
    ]);
    for (let M = 0; M < 30; M++) {
      let w = M / 29;
      for (let R of [-1, 1]) {
        let B = 0.012 * (1 - w) + R * (0.034 + 0.07 * w),
          C = -w * y.sl;
        b.push([rod([0.061, B, C], [0.069, B, C], 3e-3, 3e-3, 5), t]);
      }
    }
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
            let B = y ? (M() - 0.5) * 21 : 0;
            for (let C = 0; C < T; C++) {
              let H = (R * T + C) * 4,
                O = y ? 0 : (C + (R % 6 < 3 ? 2 : 0)) % 5 < 2 && R % 3 < 2 ? -40 : 0,
                F = 212 + B + O + (M() - 0.5) * (y ? 40 : 61);
              ((w.data[H] = w.data[H + 1] = w.data[H + 2] = F), (w.data[H + 3] = 255));
            }
          }
          if ((b.putImageData(w, 0, 0), y)) {
            b.lineWidth = 0.6;
            for (let R = 0; R < 340; R++) {
              let B = M() * T,
                C = M() * S;
              ((b.strokeStyle = R % 5 ? 'rgba(94,88,81,.28)' : 'rgba(255,251,251,.70)'),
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
        (b.bumpScale = T ? 0.058 : 0.12),
        (b.roughness = T ? 0.405 : 0.86),
        (b.metalness = T ? 0.72 : 0.04));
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
          let L = clamp((0.15 - Math.abs(H)) / 0.09, 0, 1),
            G2 = 1 - clamp((F + 0.33) / 0.11, 0, 1) * clamp((0.4 - F) / 0.16, 0, 1) * clamp((O - 0.185) / 0.15, 0, 1) * L * 0.7;
          M.setXYZ(C, M.getX(C) * G2, M.getY(C) * G2, M.getZ(C) * G2);
        }
      }
      T.setAttribute('uv', w);
    });
  }
  function x(y, E, b, T, S, M, w) {
    E === y.body
      ? u(y, b, T, S, M, w)
      : E === y.turn
        ? p(y, M, w)
        : E === y.swing
          ? g(y, b, M, w)
          : (E === y.wf || E === y.wr) && h(y, b, T.sm, E, M);
  }
  return { wraps: s, hardware: x, surface: v };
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

function kitPanels(r, t, e, n, i) {
  let { j1: s, j2: a, j3: o, p1: A, p2: l } = n,
    c = '#081020',
    h = '#f6f9ff',
    f = '#ffca2c',
    u = (...m) => poly(r, ...m),
    p = i === 'pants' ? A : s,
    g = r.createLinearGradient(0, 0, 0, e);
  if (
    (g.addColorStop(0, p),
    g.addColorStop(0.6, mixHex(p, '#000000', 0.36)),
    g.addColorStop(1, p),
    (r.fillStyle = g),
    r.fillRect(0, 0, t, e),
    i === 'torso')
  )
    for (let m of [0, t / 2, t]) {
      (r.save(), r.translate(m, 0));
      for (let d of [1, -1]) {
        (r.save(),
          r.scale(d, 1),
          u(o, 0, 0, 256, 0, 256, 148, 160, 123, 40, 106, 0, 108),
          u(a, 90, 106, 239, 16, 268, 50, 268, 125, 205, 102),
          u(a, 256, 207, 167, 377, 35, 414, 240, 400),
          u(o, 256, 248, 184, 377, 0, 425, 0, 512, 256, 512),
          u(o, 256, 158, 223, 226, 185, 272, 230, 200));
        for (let v = 0; v < 7; v++)
          ((r.fillStyle = a), (r.globalAlpha = 0.57 - 0.08 * v), r.transform(1, 0, -0.1, 1, 0, 0), r.fillRect(247, 392 + 7 * v, 125, 3));
        r.restore();
      }
      (m !== t / 2
        ? (badge(r, 'TORQUE', -74, 167, 86, 23, c),
          badge(r, 'MOTOLITE', 68, 167, 85, 23, '#163d9e'),
          badge(r, 'FT', 0, 157, 40, 32, f, c),
          badge(r, 'DIRTWORX', 0, 298, 123, 24, f, c),
          fitText(r, 'FACTORY RACING', 0, 338, 184, 15, h, c, 4))
        : n.chest || badge(r, 'TORQUE LAB', 0, 373, 123, 21, c),
        r.restore());
    }
  else if (i === 'arm') {
    (u(o, 0, 0, t, 0, t, 132, 372, 198, 151, 205, 0, 132),
      u(a, 0, 104, 246, 185, t, 104, t, 128, 246, 207, 0, 128),
      u(o, 0, 287, 260, 346, t, 287, t, 512, 0, 512),
      u(a, 0, 301, 260, 373, t, 301, t, 306, 260, 385, 0, 306));
    for (let m of [0, t / 2, t])
      (badge(r, 'MOTOLITE', m, 78, 140, 32, '#1f4bbc'),
        fitText(r, 'ROOST', m, 188, 145, 42, h, c, 8),
        fitText(r, 'FT', m, 249, 83, 38, h, c, 6),
        badge(r, 'TORQUE LAB', m, 353, 144, 29, c),
        badge(r, 'DIRTWORX', m, 396, 118, 22, f, c));
    ((r.fillStyle = s), r.fillRect(0, 429, t, 12));
  } else {
    ((r.fillStyle = c), r.fillRect(0, 0, t, 184), r.fillRect(0, 445, t, 67));
    for (let m of [0, t]) {
      (r.save(),
        r.translate(m, 0),
        r.scale(m ? -1 : 1, 1),
        u(c, 256, 0, 256, 501, 165, 435, 224, 311, 212, 0),
        u(l, 65, 136, 205, 260, 164, 416, 122, 447, 157, 285),
        u(h, 45, 155, 146, 274, 121, 400, 107, 423, 116, 284),
        u(l, 50, 188, 88, 292, 0, 218, 0, 195));
      for (let d = 0; d < 8; d++) u('#253043', 0, 130 + d * 7, 115, 141 + d * 7, 108, 145 + d * 7, 0, 134 + d * 7);
      r.restore();
    }
    for (let m of [88, t - 88])
      (r.save(), r.translate(m, 340), r.rotate(m > t / 2 ? 1.32 : -1.32), fitText(r, 'ROOST', 0, 0, 128, 38, h, c, 6), r.restore());
  }
}

function backPrint(r, t, e, n) {
  let i = '#080f1f',
    s = '#faffff';
  for (let l of [0, t]) fitText(r, 'ROOST', l, 237, 245, 63, s, i, 12);
  let a = n.name.toUpperCase(),
    o = Math.min(245, Math.max(80, a.length * 28)),
    A = [0, 116, 217, 263][n.num.length] || 217;
  (fitText(r, a, t / 2, 159, o, 35, s, i, 8), fitText(r, n.num, t / 2, 267, A, 134, s, s, 23), fitText(r, n.num, t / 2, 267, A, 134, s, i, 16));
}

function kitSeams(r, t, e, n) {
  r.save();
  let i = n === 'torso';
  for (let a of i ? [0.245, 0.755] : [0.29, 0.71])
    ((r.strokeStyle = 'rgba(0,0,0,.32)'),
      (r.lineWidth = 5),
      r.beginPath(),
      r.moveTo(a * t, 0),
      r.bezierCurveTo((a + 0.03) * t, e * 0.4, (a - 0.06) * t, e * 0.5, a * t, e),
      r.stroke(),
      r.setLineDash([3, 2]),
      (r.strokeStyle = 'rgba(255,255,255,.43)'),
      (r.lineWidth = 1),
      r.stroke(),
      r.setLineDash([]));
  r.fillStyle = 'rgba(0,0,0,.16)';
  let s = i ? 85 : 42;
  for (let a = 6; a < e; a += 6) for (let o = a % 12 ? 0 : 3; o < s; o += 6) for (let A of [0.25, 0.75]) r.fillRect(A * t + o - s / 2, a, 2.8, 2);
  r.restore();
}

function helmetShapes(r, t, e, n) {
  if (n.helmet !== 'solid') {
    if (n.helmet === 'jet')
      for (let i of [-1, 1])
        (r.save(),
          r.translate(t / 2, 0),
          r.scale(i, 1),
          poly(r, n.h3, 0, 16, 160, 35, 375, 160, 311, 157, 152, 77, 0, 94),
          poly(r, n.h2, 0, 58, 141, 46, 292, 128, 116, 76, 0, 108),
          poly(r, n.h3, 0, 118, 86, 131, 238, 69, 187, 101, 81, 149, 0, 132),
          poly(r, n.h3, 0, 358, 120, 322, 236, 393, 130, 341, 0, 384),
          poly(r, n.h2, 0, 364, 120, 344, 241, 419, 77, 365, 0, 405),
          r.restore());
    for (let i of [0.29, 0.71]) fitText(r, 'FT-X', i * t, 179, 112, 31, '#ffffff', '#071020', 7);
    (fitText(r, n.num, t / 2, 192, 115, 54, '#ffffff', '#071020', 10), badge(r, 'FT', t / 2, 346, 54, 37, '#0b1023'));
  }
}

function addParts(r, t, e = !1) {
  let n = r.geometry;
  (e || t.unshift([n, '#ffffff']),
    (r.geometry = fuse(t)),
    e || r.geometry.attributes.color.array.set(n.attributes.color.array),
    n.shared || n.dispose());
}

function braceParts(r, t) {
  let e = (i, s, a, o) => {
      let l = loft(
          [
            [-0.5, -7e-3],
            [-0.37, -1e-3],
            [0.1, 0],
            [0.45, -3e-3],
            [0.5, -0.013],
            [0.36, -0.029],
            [-0.26, -0.03],
            [-0.5, -7e-3],
          ].map(([h, f]) => [i + o * h, s + f, a + f, 0, -5e-3, 2.4]),
          28,
          !1,
        ),
        c = l.attributes.position;
      for (let h = 0; h < c.count; h++) c.setY(h, c.getY(h) - 0.027 * (c.getZ(h) / a) ** 2);
      return (l.computeVertexNormals(), l);
    },
    n = [
      [e(0.469, 0.139, 0.128, 0.048), '#121522'],
      [e(0.478, 0.141, 0.129, 9e-3), t.j2],
      [e(0.488, 0.132, 0.124, 0.024), '#262933'],
    ];
  for (let i of [-1, 1]) {
    let s = i < 0 ? -0.119 : 0.102;
    (n.push([
      loft(
        [
          [0.388, 0.032, 9e-3, 0, s, 3],
          [0.405, 0.053, 0.014, 0, s, 4],
          [0.453, 0.06, 0.017, 0, s * 0.96, 4],
        ],
        16,
      ),
      '#1a1c22',
    ]),
      n.push([box(0.059, 0.023, 9e-3, 0, 0.418, s + i * 0.015), t.j1]));
    for (let a of [-1, 1]) n.push([rod([a * 0.04, 0.414, s], [a * 0.04, 0.414, s + i * 0.018], 4e-3), '#adb4c1']);
  }
  addParts(r, n, !0);
}

function bootParts(r, t) {
  let e = [],
    n = [],
    i = '#1a1c23';
  for (let s of [0.085, 0.165, 0.245, 0.32]) {
    let a = (o, A, l) =>
      loft(
        [
          [-0.5, -7e-3],
          [-0.38, 0],
          [0.38, 0],
          [0.5, -7e-3],
        ].map(([c, h]) => [o + A * c, 0.069 + h + l, 0.083 + h + l, 0, -3e-3, 2.7]),
        20,
        !1,
      );
    e.push(
      [a(s, 0.023, 0), i],
      [a(s + 2e-3, 6e-3, 1e-3), t.b2],
      [box(0.014, 0.03, 0.049, -0.072, s, 0.017), '#30333c'],
      [box(9e-3, 0.018, 0.038, -0.08, s, 0.018, 0.07), '#a9afb9'],
      [box(8e-3, 0.011, 0.012, -0.085, s, 0.033, 0.07), i],
    );
  }
  for (let s = 0; s < 5; s++) {
    let a = 0.107 + s * 0.047;
    e.push([box(0.059, 0.023, 0.018, 0, a, -0.078, -0.03), s % 2 ? i : t.b2]);
  }
  for (let s of [-1, 1]) {
    let a = [
      [s * 0.033, 0.05, -0.058],
      [s * 0.038, 0.12, -0.074],
      [s * 0.038, 0.31, -0.071],
      [s * 0.027, 0.362, -0.064],
    ];
    (e.push([pipe(a, 7e-3, 6, 8), i]),
      n.push(
        [rod([s * 0.059, 0.018, -4e-3], [s * 0.068, 0.018, -4e-3], 0.015), i],
        [rod([s * 0.068, 0.018, -4e-3], [s * 0.07, 0.018, -4e-3], 7e-3, 7e-3, 6), '#adbbc9'],
      ));
  }
  n.push(
    [
      loft(
        [
          [-0.037, 0.047, 0.032, 0, -0.065, 3],
          [1e-3, 0.052, 0.041, 0, -0.055, 3],
          [0.042, 0.049, 0.037, 0, -0.04, 3],
        ],
        16,
      ),
      t.b2,
    ],
    [box(0.053, 0.016, 0.012, 0, -0.015, -0.095), i],
  );
  for (let s of ['R', 'L']) (addParts(r['mBt' + s], e.slice()), addParts(r['mFt' + s], n.slice()));
  r.mBtL.scale.x = r.mFtL.scale.x = -1;
}

function helmetParts(r, t) {
  let e = r.mHead,
    n = e.children.find((d) => d.material === r.mats.hard),
    i = [],
    s = '#0a0d16';
  i.push([
    loft(
      [
        [-0.134, 0.015, 7e-3, 0, 0.2, 2],
        [-0.116, 0.03, 0.012, 0, 0.217, 2],
        [-0.087, 0.047, 0.019, 0, 0.224, 2],
        [-0.073, 0.048, 0.022, 0, 0.219, 2],
        [-0.061, 0.049, 0.024, 0, 0.21, 2],
        [-0.048, 0.034, 0.023, 0, 0.197, 2],
      ],
      18,
    ),
    s,
  ]);
  for (let d of [-1, 1]) {
    i.push(
      [rod([d * 0.14, 0.051, 5e-3], [d * 0.146, 0.051, 5e-3], 65e-4, 65e-4, 8), '#99a3ae'],
      [rod([d * 0.144, 0.051, 5e-3], [d * 0.147, 0.051, 5e-3], 3e-3, 3e-3, 6), s],
    );
    for (let [v, x, y] of [
      [-0.071, 0.241, 0.037],
      [-0.085, 0.244, 0.032],
      [-0.099, 0.239, 0.028],
      [-0.112, 0.23, 0.021],
    ])
      i.push([
        pipe(
          [
            [d * 3e-3, v, x],
            [d * 0.016, v + 1e-3, x - 2e-3],
            [d * y, v + 6e-3, x - 0.011],
          ],
          24e-4,
          5,
          6,
        ),
        '#555e71',
      ]);
    (i.push([
      pipe(
        [
          [d * 0.107, 0.041, 0.048],
          [d * 0.083, 0.072, 0.109],
          [d * 0.065, 0.103, 0.2],
          [d * 0.046, 0.126, 0.254],
        ],
        5e-3,
        6,
        12,
      ),
      s,
    ]),
      i.push([
        pipe(
          [
            [d * 0.104, 3e-3, 0.098],
            [d * 0.124, 3e-3, 0.08],
            [d * 0.137, 2e-3, 0.042],
          ],
          0.016,
          8,
          8,
        ),
        t.gog,
      ]));
  }
  addParts(n, i);
  let a = tex(
      canvas(1024, 64, (d, v, x) => {
        ((d.fillStyle = t.gog), d.fillRect(0, 0, v, x), (d.fillStyle = t.h2), d.fillRect(0, 3, v, 5), d.fillRect(0, x - 8, v, 5));
        for (let y = 0; y < v; y += 15) poly(d, 'rgba(255,255,255,.09)', y, 8, y + 7, 8, y - 14, 56, y - 21, 56);
        for (let y of [166, 512, 858]) fitText(d, 'ROOST', y, 32, 173, 36, '#ffffff', '#0b1018', 6);
      }),
    ),
    o = new THREE.CylinderGeometry(1, 1, 0.042, 42, 1, !0, 1.085, Math.PI * 2 - 2.17);
  o.scale(0.144, 1, 0.183);
  let A = new THREE.Mesh(o, (r.mats.strap = new THREE.MeshStandardMaterial({ map: a, roughness: 0.89, side: THREE.DoubleSide })));
  (A.position.set(0, 2e-3, -2e-3), e.add(A));
  let l = e.children.find((d) => d.material === r.mats.lens),
    c = (l.geometry = l.geometry.clone()),
    h = c.attributes.position,
    f = new Float32Array(h.count * 3),
    u = C3(t.lens),
    p = C3('#fff'),
    g = C3('#ffe0aa'),
    m = C3('#34144f');
  for (let d = 0; d < h.count; d++) {
    let v = Math.abs(h.getX(d)) / 0.116,
      x = clamp(h.getY(d) / 0.07 + 0.5, 0, 1);
    (p
      .copy(u)
      .lerp(g, 0.48 * (1 - x) ** 3)
      .lerp(m, 0.55 * v ** 2)
      .multiplyScalar(1.2 - 0.95 * x ** 3),
      p.toArray(f, d * 3));
  }
  (c.setAttribute('color', new THREE.BufferAttribute(f, 3)),
    l.material.color.set('#ffffff'),
    (l.material.vertexColors = !0),
    (l.material.metalness = 0.68),
    (l.material.roughness = 0.11));
}

function gloveParts(r, t) {
  let n = loft(
      [
        [0, 0.039],
        [0.015, 0.041],
        [0.031, 0.038],
        [0.064, 0.035],
        [0.095, 0.03],
        [0.1, 0.024],
      ].map(([a, o]) => [a, o, o * 0.96, 0, 0, 2.35]),
      12,
    ),
    i = loft(
      [
        [0.011, 0.041, 0.041],
        [0.018, 0.042, 0.042],
        [0.022, 0.04, 0.04],
      ],
      12,
      !1,
    ),
    s = fuse([
      [n, '#1d2029'],
      [i, t.j2],
    ]);
  for (let a of ['L', 'R']) {
    let o = (r['cuff' + a] = new THREE.Mesh(a === 'L' ? s : s.clone(), r.mats.hard));
    r.g.add(o);
    let A = [[box(0.067, 0.028, 9e-3, 0, 0.013, 0.044, 0.22), t.j1]];
    for (let h = 0; h < 3; h++) A.push([box(0.011, 0.021, 8e-3, (h - 1) * 0.016, 0.016, 0.048, 0.22, 0, -0.24), t.glove]);
    let l = r['mHa' + a],
      c = l.geometry.attributes.position;
    for (let h = 0; h < c.count; h++) {
      if (c.getY(h) >= 0) continue;
      let f = 1 - 0.23 * smooth(0, -0.038, c.getY(h));
      c.setXYZ(h, c.getX(h) * f, c.getY(h) * 0.32, c.getZ(h) * f);
    }
    (l.geometry.computeVertexNormals(), addParts(l, A));
  }
  ((r.cuffStart = V3()), (r.cuffEnd = V3()), (r.cuffNormal = V3()));
}

function fabricTex() {
  let r = tex(
    canvas(128, 128, (t, e, n) => {
      ((t.fillStyle = '#999'), t.fillRect(0, 0, e, n));
      for (let i = 0; i < n; i += 4)
        for (let s = 0; s < e; s += 4)
          ((t.fillStyle = '#555'), t.fillRect(s + (i % 8) / 4, i, 2, 3), (t.fillStyle = '#ddd'), t.fillRect(s + (i % 8) / 4 + 1, i + 2, 2, 1));
    }),
    !1,
  );
  return ((r.wrapS = r.wrapT = THREE.RepeatWrapping), r.repeat.set(8, 6), r);
}

function dressRider(r, t) {
  if ((r.mHead.scale.set(0.96, 0.96, 0.96), r.mBrace && braceParts(r.mBrace, t), r.mChest && chestParts(r, t), r.lod)) return;
  (helmetParts(r, t), bootParts(r, t), gloveParts(r, t));
  let e = fabricTex();
  for (let n of [r.mats.jersey, r.mats.sleeve, r.mats.pants]) ((n.bumpMap = e), (n.bumpScale = 38e-5), (n.roughness = 0.76));
  r.mats.jersey.addEventListener('dispose', () => e.dispose());
}

function poseCuff(r, t, e, n, i) {
  let s = r.cuffStart,
    a = r.cuffEnd,
    o = r.cuffNormal;
  (s.copy(i).sub(n).setLength(0.135).add(n),
    a.set(0, -0.01, 6e-3).applyQuaternion(e.quaternion).add(e.position),
    o.set(0, 0, 1).applyQuaternion(e.quaternion),
    r.seg(r['cuff' + t], s, a, o, 0, 0.1));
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
        (badge(o, 'ROOST', 256, 127, 130, 53, t.j1),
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
