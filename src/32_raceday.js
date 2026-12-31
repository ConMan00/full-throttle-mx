/* Everything around the track on the `real` maps: fences, crowd, race village, start and finish, woods and farm */

const slab = (w, h, d, x, y, z, c, ry = 0) => [new THREE.BoxGeometry(w, h, d), c, M4(x, y, z, 0, ry)];

const pole = (a, b, r, c) => [rod(a, b, r, r, 6), c];

/* draws many copies of one shape. `list` holds {x, y, z, ry, s, c}. White parts of the shape take the colour c */
function many(w, geo, mat, list, far = 330, shadow = !0) {
  let cells = new Map(),
    m = new THREE.Object3D(),
    col = new THREE.Color();
  for (let p of list) {
    let k = Math.floor(p.x / 70) + ',' + Math.floor(p.z / 70);
    cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]);
  }
  for (let l of cells.values()) {
    let im = new THREE.InstancedMesh(geo, mat, l.length);
    l.forEach((p, i) => {
      m.position.set(p.x, p.y, p.z);
      m.rotation.set(0, p.ry || 0, 0);
      m.scale.setScalar(p.s || 1);
      m.updateMatrix();
      im.setMatrixAt(i, m.matrix);
      im.setColorAt(i, col.set(p.c || '#ffffff'));
    });
    im.castShadow = shadow;
    im.receiveShadow = !0;
    im.computeBoundingSphere();
    w.g.add(im);
    w.scenery.push([im, far]);
  }
}

/* a strip of cloth, mesh or board standing on the ground along a list of points */
function ribbon(pts, y0, y1, wide) {
  let P = [],
    U = [],
    I = [],
    d = 0;
  pts.forEach((p, i) => {
    i && (d += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z));
    P.push(p.x, p.y + y0, p.z, p.x, p.y + y1, p.z);
    U.push(d / wide, 0, d / wide, 1);
    let b = i * 2;
    i && I.push(b - 2, b, b - 1, b - 1, b, b + 1);
  });
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

const wheelsAt = (l, r, w) => l.flatMap(([x, z]) => [[new THREE.CylinderGeometry(r, r, w, 10), '#151515', M4(x, r, z, 0, 0, Math.PI / 2)]]);

function truckShape() {
  let p = [slab(2.55, 2.9, 12.6, 0, 2.55, -1.6, '#ffffff'), slab(2.6, 0.5, 12.65, 0, 1.6, -1.6, '#23252a'), slab(1.1, 0.3, 11, 0, 0.95, -1.6, '#1b1c1f')];
  p.push(slab(2.45, 2.3, 2.1, 0, 1.95, 6.9, '#ffffff'), slab(2.2, 0.85, 0.08, 0, 2.55, 7.97, '#1a242c'), slab(2.3, 1.1, 1.5, 0, 1.25, 8.6, '#ffffff'));
  p.push(slab(1.4, 0.7, 0.06, 0, 1.25, 9.38, '#8b9096'), slab(2.5, 0.25, 3.4, 0, 0.75, 7.7, '#8b9096'));
  p.push(...wheelsAt([[1.05, 8.5], [-1.05, 8.5], [1.05, 5.6], [-1.05, 5.6], [1.05, -5.6], [-1.05, -5.6], [1.05, -6.8], [-1.05, -6.8]], 0.52, 0.42));
  return bake(p);
}

function vanShape() {
  return bake([
    slab(1.95, 1.75, 4, 0, 1.4, -0.6, '#ffffff'),
    slab(1.9, 1.1, 1.3, 0, 1.05, 2, '#ffffff'),
    slab(1.75, 0.75, 0.1, 0, 1.85, 1.45, '#1a242c'),
    slab(1.97, 0.5, 0.8, 0, 1.75, 0.9, '#1a242c'),
    slab(1.98, 0.28, 5.2, 0, 0.55, -0.02, '#26282c'),
    ...wheelsAt([[0.85, 1.8], [-0.85, 1.8], [0.85, -1.7], [-0.85, -1.7]], 0.36, 0.26),
  ]);
}

function carShape(pickup) {
  let p = [slab(1.8, 0.62, 4.4, 0, 0.72, 0, '#ffffff'), slab(1.82, 0.2, 4.42, 0, 0.42, 0, '#202226')];
  pickup
    ? p.push(slab(1.62, 0.62, 1.7, 0, 1.33, 0.25, '#1b242b'), slab(1.66, 0.1, 1.5, 0, 1.68, 0.2, '#ffffff'), slab(1.5, 0.05, 1.8, 0, 1.05, -1.25, '#1a1a1c'))
    : p.push(slab(1.58, 0.58, 2.4, 0, 1.3, -0.35, '#1b242b'), slab(1.5, 0.08, 1.9, 0, 1.62, -0.4, '#ffffff'));
  p.push(...wheelsAt([[0.82, 1.35], [-0.82, 1.35], [0.82, -1.35], [-0.82, -1.35]], 0.35, 0.24));
  return bake(p);
}

/* pop-up canopy, 3 by 3 m */
function canopyShape() {
  let p = [],
    roof = new THREE.ConeGeometry(2.2, 0.95, 4, 1, !0).rotateY(Math.PI / 4);
  for (let x of [-1.5, 1.5]) for (let z of [-1.5, 1.5]) p.push(pole([x, 0, z], [x, 2.25, z], 0.03, '#c9ccd0'));
  p.push([roof, '#ffffff', M4(0, 2.88, 0)]);
  for (let [x, z, r] of [[0, 1.54, 0], [0, -1.54, 0], [1.54, 0, 1], [-1.54, 0, 1]]) p.push(slab(3.1, 0.26, 0.03, x, 2.3, z, '#ffffff', (r * Math.PI) / 2));
  p.push(slab(1.8, 0.06, 0.7, 0, 0.78, 0.6, '#d9d6cf'), slab(1.7, 0.72, 0.6, 0, 0.38, 0.6, '#2a2c31'));
  return bake(p);
}

/* big event tent: arched cloth that touches the ground on six legs */
function starShape() {
  let P = [],
    I = [],
    n = 72,
    m = 9;
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      let a = (i / n) * Math.PI * 2,
        k = (0.5 + 0.5 * Math.cos(a * 6)) ** 1.5,
        r = j / m,
        R = 5 + 2.8 * k,
        e = (1 - k) * 2.3;
      P.push(Math.cos(a) * R * r, e + (4.7 - e) * (1 - r ** 1.75), Math.sin(a) * R * r);
    }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      let a = j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, a + 1, b, b, a + 1, b + 1);
    }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return bake([[g, '#ffffff'], pole([0, 0, 0], [0, 4.7, 0], 0.06, '#c9ccd0')]);
}

/* a standing person in two parts, so only the shirt changes colour */
function personShape() {
  let limb = (a, b, r, c) => [rod(a, b, r, r * 0.85, 5), c];
  return [
    bake([
      [new THREE.CylinderGeometry(0.2, 0.15, 0.6, 7), '#ffffff', M4(0, 1.13, 0, 0, 0, 0, [1, 1, 0.65])],
      limb([0.21, 1.38, 0], [0.27, 1.08, 0.05], 0.055, '#ffffff'),
      limb([-0.21, 1.38, 0], [-0.27, 1.08, 0.05], 0.055, '#ffffff'),
    ]),
    bake([
      limb([0.09, 0.86, 0], [0.11, 0, 0.02], 0.085, '#2c3445'),
      limb([-0.09, 0.86, 0], [-0.11, 0, 0.02], 0.085, '#2c3445'),
      limb([0.27, 1.08, 0.05], [0.2, 0.9, 0.2], 0.042, '#c08c68'),
      limb([-0.27, 1.08, 0.05], [-0.2, 0.9, 0.2], 0.042, '#c08c68'),
      [new THREE.SphereGeometry(0.115, 8, 7), '#c08c68', M4(0, 1.6, 0)],
      [new THREE.SphereGeometry(0.125, 8, 4, 0, 6.3, 0, 1.5), '#33271f', M4(0, 1.62, -0.01)],
    ]),
  ];
}

const SHIRTS = ['#c8372d', '#2450a8', '#f0f0ec', '#1c1d21', '#e08a1e', '#3f7d46', '#8d95a0', '#d9c23a', '#5a2f6e', '#f0f0ec', '#1c1d21'];

function raceDay(w, R, place) {
  let t = w.t,
    g = w.g,
    q = w.q,
    paint = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.75 }),
    cloth = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.85, side: THREE.DoubleSide }),
    spot = (x, z, ry = 0, c, s) => ({ x, z, y: t.h(x, z), ry, c, s }),
    pick = (l) => l[Math.floor(R() * l.length)],
    crowd = [],
    X = t.def.size[0] / 2,
    Z = t.def.size[1] / 2,
    inside = (x, z, m = 4) => Math.abs(x) < X - m && Math.abs(z) < Z - m;
  w.pit = [t.def.yards[0][0], t.def.yards[0][1], Math.PI / 2];
  w.keep.push(...(w.huts || []));

  /* grandstands: only where the ground beside the track is free and close to level */
  for (let s = 24, last = -300; s < t.len - 30; s += 6)
    for (let sd of [1, -1]) {
      if (s - last < 210) continue;
      let len = 24,
        o = t.at(s, sd * (t.W[t.ix(s)] + 14), {}),
        lo = 99,
        hi = -99,
        ok = Math.abs(t.K[t.ix(s)]) < 0.01;
      for (let a = -len / 2 - 1; ok && a <= len / 2 + 1; a += 3)
        for (let e of [-1, 4, 9]) {
          let x = o.x + Math.sin(o.yaw) * a - Math.cos(o.yaw) * sd * e,
            z = o.z + Math.cos(o.yaw) * a + Math.sin(o.yaw) * sd * e,
            y = t.h(x, z);
          (lo = Math.min(lo, y)), (hi = Math.max(hi, y));
          if (!inside(x, z, 6) || !w.free(x, z, 5) || t.P[t.cell(x, z)] > 0.1) ok = !1;
        }
      if (!ok || hi - lo > 1.5) continue;
      place(o.x, lo - 0.3, o.z, o.yaw + (sd > 0 ? Math.PI / 2 : -Math.PI / 2), len, 7, hi - lo + 1.1);
      w.keep.push([o.x, o.z, len * 0.5 + 9]);
      for (let a = -len / 2; a <= len / 2; a += 2) w.obst.push({ x: o.x + Math.sin(o.yaw) * a, z: o.z + Math.cos(o.yaw) * a, r: 1 });
      last = s;
    }

  /* spectator fence: white pipe with wire mesh, with people standing behind it */
  let mesh = tex(
      canvas(128, 128, (c) => {
        c.clearRect(0, 0, 128, 128);
        c.strokeStyle = '#c9cdd0';
        c.lineWidth = 3.4;
        for (let i = -128; i < 256; i += 32)
          for (let k of [1, -1]) (c.beginPath(), c.moveTo(i, k > 0 ? 0 : 128), c.lineTo(i + 128, k > 0 ? 128 : 0), c.stroke());
      }),
    ),
    wire = new THREE.MeshStandardMaterial({ map: mesh, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.6 }),
    white = new THREE.MeshStandardMaterial({ color: '#e8e9e6', roughness: 0.5 }),
    posts = [],
    rails = [],
    wires = [];
  mesh.wrapS = THREE.RepeatWrapping;
  for (let sd of [1, -1]) {
    let run = [],
      flush = () => {
        if (run.length > 4) {
          wires.push([ribbon(run, 0.08, 1.02, 0.94)]);
          rails.push([ribbon(run, 1.0, 1.07, 1)]);
          run.forEach((p) => (posts.push(p), w.obst.push({ x: p.x, z: p.z, r: 0.9, soft: !0 })));
        }
        run = [];
      };
    for (let s = 0; s < t.len; s += 2.5) {
      let i = t.ix(s),
        near = t.jumps.some((j) => j.gap > 14 && s > j.s - 12 && s < j.end + 12),
        zone = vnoise(s * 0.014, sd * 4.2 + 9, 61) + (near ? 0.2 : 0) + (s < 100 ? 0.2 : 0),
        o = t.at(s, sd * (t.W[i] + 7.6), {}),
        b = t.at(s, sd * (t.W[i] + 11.6), {});
      if (zone < 0.5 || (t.def.fmx && t.F[i] > 1) || !inside(b.x, b.z) || !w.free(o.x, o.z, 3) || !w.free(b.x, b.z, 4) || w.keep.some((k) => Math.hypot(k[0] - o.x, k[1] - o.z) < k[2] - 4)) {
        flush();
        continue;
      }
      run.push(o);
      if (zone > 0.62)
        for (let n = R() * (near ? 6 : 3.4); n > 0.7; n--) {
          let p = t.at(s + (R() - 0.5) * 2.4, sd * (t.W[i] + 8.2 + R() ** 1.7 * 3.6), {});
          crowd.push(spot(p.x, p.z, p.yaw + (sd > 0 ? Math.PI / 2 : -Math.PI / 2) + (R() - 0.5) * 0.9, pick(SHIRTS), 0.9 + R() * 0.16));
        }
    }
    flush();
  }
  if (wires.length) {
    g.add(new THREE.Mesh(bake(wires, !1), wire));
    white.side = THREE.DoubleSide;
    g.add(new THREE.Mesh(bake(rails, !1), white));
    many(w, new THREE.CylinderGeometry(0.035, 0.035, 1.2, 6).translate(0, 0.55, 0), white, posts, 240);
  }

  /* flag marshals on a small stand beside every big jump */
  let marshal = [];
  for (let j of t.jumps) {
    if (j.gap < 12 || j.h > 4) continue;
    for (let sd of R() < 0.5 ? [1, -1] : [-1, 1]) {
      let p = t.at(j.lip + 2, sd * (t.W[t.ix(j.lip)] + 3.1), {});
      if (!w.free(p.x, p.z, 1.2)) continue;
      marshal.push(spot(p.x, p.z, p.yaw + Math.PI));
      w.obst.push({ x: p.x, z: p.z, r: 0.7, soft: !0 });
      break;
    }
  }
  let stand = [slab(1.3, 0.12, 1.3, 0, 0.6, 0, '#a98a60'), slab(0.6, 1, 0.05, 0.62, 2.1, 0.55, '#f5d21f')];
  for (let x of [-0.55, 0.55]) for (let z of [-0.55, 0.55]) stand.push(pole([x, -0.5, z], [x, 0.6, z], 0.05, '#8c7049'));
  stand.push(pole([0.34, 1.6, 0.5], [0.34, 2.65, 0.55], 0.015, '#d8d8d8'));
  let [shirt, rest] = personShape();
  many(w, bake(stand), paint, marshal);
  let up = marshal.map((p) => Object.assign({}, p, { y: p.y + 0.66, c: '#ff6a13' }));
  crowd.push(...up);

  /* race village and car park */
  let trucks = [],
    vans = [],
    tents = [],
    stars = [],
    cars = [],
    ute = [],
    team = ['#c9252d', '#1f55b5', '#e9bf12', '#1a1b1e', '#1c7a4c', '#e2641b', '#eef0f0', '#23a0b4'];
  for (let [cx, cz, wx, wz, kind] of t.def.yards) {
    w.keep.push([cx, cz, 4]);
    if (kind === 'pits')
      for (let x = cx - wx / 2 + 9, n = 0; x < cx + wx / 2 - 8; n++) {
        let c = pick(team),
          big = n % 5 !== 4;
        if (big) {
          trucks.push(spot(x, cz - 3, 0, c));
          tents.push(spot(x + 4.1, cz + 1.5, 0, c), spot(x + 4.1, cz - 2.1, 0, c));
          R() < 0.6 && tents.push(spot(x + 4.1, cz - 5.7, 0, '#f1f1ee'));
          for (let k = 0; k < 3; k++) crowd.push(spot(x + 3 + R() * 3, cz + 4 + R() * 4, R() * 6.28, R() < 0.5 ? c : pick(SHIRTS), 0.95));
          x += 10.5;
        } else {
          stars.push(spot(x + 6, cz + 1, R(), pick(['#1f6fd0', '#c9252d', '#eef0f0'])));
          vans.push(spot(x + 13.5, cz - 2, 0.1, '#eef0f0'), spot(x + 16.4, cz - 2.4, -0.05, pick(team)));
          x += 21;
        }
      }
    else
      for (let z = cz - wz / 2 + 5, row = 0; z < cz + wz / 2 - 4; z += 2.9, row++)
        for (let k = 0; k < 4; k++) {
          if (R() < 0.2 || row % 16 > 13) continue;
          (R() < 0.35 ? ute : cars).push(
            spot(cx - wx / 2 + 4.5 + k * 7 + R() * 0.5, z + R() * 0.3, Math.PI / 2 + (R() < 0.5 ? Math.PI : 0) + (R() - 0.5) * 0.1, pick(['#d9dadb', '#222428', '#8b9096', '#7e1f1f', '#24406e', '#ececea', '#4a5a48', '#b9a77f'])),
          );
        }
  }
  many(w, truckShape(), paint, trucks, 420);
  many(w, canopyShape(), cloth, tents, 380);
  many(w, starShape(), cloth, stars, 460);
  many(w, vanShape(), paint, vans, 360);
  many(w, carShape(), paint, cars, 340);
  many(w, carShape(!0), paint, ute, 340);
  for (let p of [...trucks, ...vans, ...stars]) for (let z of [-5, 0, 5]) w.obst.push({ x: p.x, z: p.z + z, r: 2 });

  /* a few event tents and vans in the open ground beside the track, where people watch from */
  let field = [];
  for (let k = 0; k < 500 && field.length < 9; k++) {
    let x = (R() - 0.5) * (X * 2 - 40),
      z = (R() - 0.5) * (Z * 2 - 40),
      slope = Math.abs(t.h(x + 5, z) - t.h(x - 5, z)) + Math.abs(t.h(x, z + 5) - t.h(x, z - 5));
    if (slope > 1.6 || !w.free(x, z, 17) || t.P[t.cell(x, z)] > 0.02 || field.some((p) => Math.hypot(p.x - x, p.z - z) < 80) || w.keep.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + 9)) continue;
    field.push(spot(x, z, R() * 3, pick(['#1f6fd0', '#1f6fd0', '#d8dadb', '#c9252d'])));
    w.keep.push([x, z, 10]);
    w.obst.push({ x, z, r: 4 });
    for (let n = 0; n < 9; n++) crowd.push(spot(x + (R() - 0.5) * 15, z + (R() - 0.5) * 15, R() * 6.28, pick(SHIRTS), 0.92 + R() * 0.12));
  }
  many(w, starShape(), cloth, field, 460);

  let people = q > 0 ? crowd : crowd.filter((p, i) => i % 3 === 0);
  many(w, shirt, new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.95 }), people, 170);
  many(
    w,
    rest,
    new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.95 }),
    people.map((p) => Object.assign({}, p, { c: pick(['#ffffff', '#c9b6a8', '#e9e0d8', '#8f8078']) })),
    170,
  );
  ({ meadow: farm, snow: skiHill, desert: outpost, forest: loggers })[t.def.env]?.(w, R, spot, paint);
}

/* the farm the track is built on */
function farm(w, R, spot, paint) {
  let t = w.t,
    [x, z] = [t.def.size[0] / 2 + 34, 12],
    low = Math.min(t.nat(x - 10, z - 12), t.nat(x + 10, z + 12), t.nat(x, z)),
    A = [
      slab(13, 6.4, 22, 0, 2.9, 0, '#8e2b22'),
      slab(13.2, 0.35, 22.2, 0, 6.1, 0, '#e6e2d8'),
      slab(0.12, 4, 4, -6.56, 2, 0, '#e6e2d8'),
      slab(0.14, 3.6, 3.6, -6.6, 1.9, 0, '#6d1f18'),
      slab(3.4, 0.35, 4, -6, 0.2, 9, '#8b9096'),
    ];
  for (let s of [1, -1]) {
    A.push([new THREE.BoxGeometry(7.9, 0.22, 23), '#5d6167', M4(s * 3.35, 8.1, 0, 0, 0, -s * 0.62)]);
    let f = new THREE.BufferGeometry();
    f.setAttribute('position', new THREE.Float32BufferAttribute(s > 0 ? [-6.5, 6.1, 11, 6.5, 6.1, 11, 0, 10.5, 11] : [6.5, 6.1, -11, -6.5, 6.1, -11, 0, 10.5, -11], 3));
    f.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    A.push([f, '#8e2b22']);
  }
  for (let k of [0, 1])
    A.push([new THREE.CylinderGeometry(2.6, 2.6, 13 + k * 3, 18), '#b9bfc3', M4(3 + k * 6.4, 6, 17)], [new THREE.SphereGeometry(2.6, 18, 6, 0, 6.3, 0, 1.57), '#8f979d', M4(3 + k * 6.4, 12.5 + k * 1.5, 17)]);
  let m = new THREE.Mesh(bake(A), paint);
  m.position.set(x, low - 0.2, z);
  m.castShadow = !0;
  w.g.add(m);
  w.keep.push([x, z, 24]);
  /* round hay bales left in the field */
  let bales = [];
  for (let k = 0; k < 900 && bales.length < 34; k++) {
    let a = (R() - 0.5) * t.def.size[0] * 0.96,
      b = (R() - 0.5) * t.def.size[1] * 0.96;
    if (vnoise(a * 0.012, b * 0.012, 77) < 0.56 || !w.free(a, b, 8) || t.P[t.cell(a, b)] > 0.02 || w.keep.some((p) => Math.hypot(p[0] - a, p[1] - b) < p[2] + 2)) continue;
    bales.push(spot(a, b, R() * 3));
    w.obst.push({ x: a, z: b, r: 0.8, soft: !0 });
  }
  many(w, bake([[new THREE.CylinderGeometry(0.75, 0.75, 1.3, 16), '#b99b55', M4(0, 0.7, 0, 0, 0, Math.PI / 2)]]), paint, bales, 300);
}

/* the start: a wide gate with a wall behind it, and a steel truss arch over the finish line */
function realGate(w) {
  let t = w.t,
    A = [],
    dark = '#24262b',
    steel = '#c4c8cc',
    s0 = 5,
    a = t.at(s0, 0, {}),
    W = t.W[t.ix(s0)] + 2.4,
    lo = Math.min(t.at(s0, W, {}).y, t.at(s0, -W, {}).y),
    H = 7.4;
  for (let sd of [1, -1]) {
    let x = sd * W;
    for (let i of [-0.4, 0.4]) for (let j of [-0.4, 0.4]) A.push(pole([x + i, -1, j], [x + i, H, j], 0.05, steel));
    for (let y = 0; y < H - 0.5; y += 0.8)
      for (let [p, r] of [
        [[-0.4, -0.4], [0.4, -0.4]],
        [[0.4, -0.4], [0.4, 0.4]],
        [[0.4, 0.4], [-0.4, 0.4]],
        [[-0.4, 0.4], [-0.4, -0.4]],
      ])
        A.push(pole([x + p[0], y, p[1]], [x + r[0], y + 0.8, r[1]], 0.022, steel));
    A.push(slab(1.3, 1.3, 1.3, x, 0.4, 0, dark));
    let c = t.at(s0, x, {});
    w.obst.push({ x: c.x, z: c.z, r: 0.9 });
  }
  for (let j of [-0.4, 0.4]) for (let y of [H, H + 0.8]) A.push(pole([-W - 0.4, y, j], [W + 0.4, y, j], 0.05, steel));
  for (let x = -W; x < W - 0.4; x += 0.8) for (let j of [-0.4, 0.4]) A.push(pole([x, H, j], [x + 0.8, H + 0.8, j], 0.022, steel), pole([x + 0.8, H, j], [x + 0.8, H + 0.8, j], 0.022, steel));
  let arch = new THREE.Group(),
    body = new THREE.Mesh(bake(A), new THREE.MeshStandardMaterial({ vertexColors: !0, metalness: 0.35, roughness: 0.45 })),
    f = tex(
      canvas(2048, 256, (c, cw, ch) => {
        c.fillStyle = '#14161a';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) (i > 5 && i < 26) || ((c.fillStyle = (i + j) % 2 ? '#fff' : '#111'), c.fillRect(i * 64, j * 64, 64, 64));
        c.fillStyle = '#d7182a';
        c.fillRect(390, 0, 1268, 22);
        c.fillRect(390, ch - 22, 1268, 22);
        c.fillStyle = '#fff';
        c.font = 'italic 900 178px "Barlow Condensed", Impact';
        c.textAlign = 'center';
        c.fillText(t.def.name.toUpperCase(), cw / 2, 190, 1180);
      }),
    ),
    cloth = new THREE.MeshStandardMaterial({ map: f, roughness: 0.7 });
  arch.position.set(a.x, lo, a.z);
  arch.rotation.y = a.yaw;
  arch.add(body);
  for (let k of [0, 1]) {
    let b = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 - 1, 1.75), cloth);
    b.position.set(0, H - 0.75, k ? 0.48 : -0.48);
    b.rotation.y = k ? 0 : Math.PI;
    b.castShadow = !0;
    arch.add(b);
  }
  body.castShadow = !0;
  w.g.add(arch);
  /* timing hut on legs beside the line */
  let sd = [1, -1].find((k) => {
    let p = t.at(16, k * (W + 6), {});
    return w.free(p.x, p.z, 4) && Math.abs(p.z) < t.def.size[1] / 2 - 8;
  });
  if (!sd) return;
  let p = t.at(16, sd * (t.W[t.ix(16)] + 8), {}),
    B = [slab(5, 0.2, 3.6, 0, 3.1, 0, '#6b6f76'), slab(4.8, 2.3, 3.4, 0, 4.3, 0, '#e9e9e4'), slab(4.9, 1, 3.5, 0, 4.6, 0, '#1d2830'), slab(5.8, 0.2, 4.4, 0, 5.6, 0, '#c9252d'), slab(4.9, 0.7, 0.08, 0, 3.5, 1.78, '#c9252d')];
  for (let x of [-2.2, 2.2]) for (let z of [-1.5, 1.5]) B.push(pole([x, -1, z], [x, 3.1, z], 0.09, '#6b6f76'));
  for (let k = 0; k < 9; k++) B.push(slab(1, 0.06, 0.3, 3.1, 0.35 + k * 0.33, 2.4 - k * 0.38, '#8b9096'));
  let hut = new THREE.Mesh(bake(B), new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.7 }));
  hut.position.set(p.x, p.y, p.z);
  hut.rotation.y = p.yaw + (sd > 0 ? Math.PI / 2 : -Math.PI / 2);
  hut.castShadow = !0;
  w.g.add(hut);
  w.obst.push({ x: p.x, z: p.z, r: 3 });
  w.huts = [[p.x, p.z, 7]];
}

/* a tall leafy tree with a bare lower trunk, like the ones along a field */
function treeGeo(R, tall) {
  let L = [],
    top = tall ? 7.4 : 5.6,
    O = V3(0, top, 0),
    n = 60;
  for (let i = 0; i < n; i++) {
    let y = 1 - ((i + 0.5) / n) * 1.86,
      r = Math.sqrt(Math.max(0, 1 - y * y)),
      a = i * 2.39996 + R() * 0.5,
      d = V3(Math.cos(a) * r, y, Math.sin(a) * r),
      k = i % 3 ? 0.78 + R() * 0.3 : 0.3 + R() * 0.4,
      c = V3(d.x * 2.1 * k, top + d.y * (tall ? 3.3 : 2.4) * k, d.z * 2.1 * k),
      v = V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(),
      x = V3().crossVectors(d, v).normalize(),
      u = V3().crossVectors(x, V3().copy(d).addScaledVector(v, 0.8).normalize()).normalize(),
      s = 0.72 + R() * 0.38;
    L.push([c, x.multiplyScalar(s), u.multiplyScalar(s), LEAF, O]);
  }
  let limbs = [[new THREE.CylinderGeometry(0.09, 0.24, top, 7), M4(0, top / 2 - 0.2, 0)]];
  for (let i = 0; i < 6; i++) {
    let a = i * 1.9,
      y = top * (0.5 + i * 0.08);
    limbs.push([rod([0, y, 0], [Math.cos(a) * 1.4, y + 1.5, Math.sin(a) * 1.4], 0.07, 0.03, 5)]);
  }
  return cards(L, limbs);
}

/* the ski hill: a chairlift up to the summit, log cabins and a big lodge */
function cabinShape(big, roof = '#f4f8fc') {
  let p = [],
    [x, y, z] = big ? [22, 6.4, 13] : [7, 2.9, 6],
    logs = Math.round(y / 0.32),
    a = 0.66,
    half = z / 2 + (big ? 1.6 : 0.9);
  for (let i = 0; i < logs; i++) p.push(slab(x + (i % 2) * 0.12, 0.31, z + (i % 2) * 0.12, 0, i * 0.32 - 0.4, 0, i % 2 ? '#6d4527' : '#7d5130'));
  let top = y - 0.45,
    rise = Math.tan(a) * (z / 2),
    len = half / Math.cos(a);
  for (let s of [1, -1]) {
    let c = [top + rise - (Math.sin(a) * len) / 2, (s * half) / 2];
    p.push([new THREE.BoxGeometry(x + 1.8, 0.2, len), '#4a3626', M4(0, c[0], c[1], s * a)], [new THREE.BoxGeometry(x + 1.7, big ? 0.7 : 0.45, len * 0.97), roof, M4(0, c[0] + (big ? 0.5 : 0.36), c[1], s * a)]);
    let g = new THREE.BufferGeometry(),
      e = (s * x) / 2,
      tri = [e, top, s * (z / 2), e, top, -s * (z / 2), e, top + rise, 0];
    g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    p.push([g, '#7d5130']);
  }
  for (let k = -(big ? 4 : 1); k <= (big ? 4 : 1); k++)
    for (let f = 0; f < (big ? 2 : 1); f++) for (let s of [1, -1]) p.push(slab(1.25, 1.3, 0.1, k * 2.3, 1.35 + f * 2.9, s * (z / 2 + 0.07), '#e9e2d2'), slab(1.05, 1.1, 0.12, k * 2.3, 1.35 + f * 2.9, s * (z / 2 + 0.08), '#e8b866'));
  p.push(slab(big ? 1.8 : 0.9, y + rise + 1.6, 1.1, x * 0.3, (y + rise + 1.6) / 2 - 0.6, z * 0.12, '#77716a'));
  big && p.push(slab(x + 4, 0.3, 4, 0, 0.5, z / 2 + 2, '#6a4a2e'));
  return bake(p);
}

function skiHill(w, R, spot, paint) {
  let t = w.t,
    [ax, az, bx, bz] = t.def.lift,
    L = Math.hypot(bx - ax, bz - az),
    ry = Math.atan2(bx - ax, bz - az),
    sx = Math.cos(ry),
    sz = -Math.sin(ry),
    on = (k) => [lerp(ax, bx, k), lerp(az, bz, k)],
    tops = [],
    kit = [],
    cable = [],
    seat = [],
    n = Math.round(L / 36);
  for (let i = 0; i <= n; i++) {
    /* a pylon moves along the line until it stands clear of the track */
    for (let d of [0, 5, -5, 10, -10, 15, -15]) {
      let k = i / n + (i && i < n ? d / L : 0),
        [x, z] = on(k);
      if (i && i < n && !w.free(x, z, 5)) continue;
      let y = t.h(x, z),
        h = i && i < n ? 11 : 6.2;
      kit.push(pole([x, y - 1.5, z], [x, y + h, z], i && i < n ? 0.3 : 0.42, '#5f6b73'), slab(6, 0.34, 0.5, x, y + h, z, '#5f6b73', ry));
      for (let s of [1, -1]) kit.push(slab(0.4, 0.3, 2.4, x + sx * s * 2.6, y + h + 0.28, z + sz * s * 2.6, '#24282c', ry));
      tops.push([x, y + h + 0.42, z]);
      w.obst.push({ x, z, r: 0.7 });
      w.keep.push([x, z, i && i < n ? 4 : 12]);
      break;
    }
  }
  for (let i = 1; i < tops.length; i++)
    for (let s of [1, -1]) {
      let [a, b] = [tops[i - 1], tops[i]].map((p) => [p[0] + sx * s * 2.6, p[1], p[2] + sz * s * 2.6]),
        sag = (k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - 4 * k * (1 - k) * 0.9, lerp(a[2], b[2], k)];
      for (let k = 0; k < 6; k++) cable.push(pole(sag(k / 6), sag((k + 1) / 6), 0.035, '#1c1f22'));
      let m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 13));
      for (let k = 0; k < m; k++) {
        let p = sag((k + 0.5) / m);
        seat.push({ x: p[0], y: p[1], z: p[2], ry: ry + (s > 0 ? 0 : Math.PI), c: k % 2 ? '#d0312a' : '#2a62b8' });
      }
    }
  for (let [k, e] of [[0, 1], [1, -1]]) {
    let [x, z] = on(k),
      y = t.h(x, z);
    kit.push(slab(7.6, 3, 9, x, y + 7.6, z, '#b3382c', ry), slab(8, 0.5, 9.4, x, y + 9.3, z, '#f4f8fc', ry), slab(2.6, 2.6, 2.6, x + sx * 6.5, y + 1, z + sz * 6.5, '#7d5130', ry), slab(3, 0.4, 3, x + sx * 6.5, y + 2.5, z + sz * 6.5, '#f4f8fc', ry));
    for (let q of [-3.2, 3.2]) for (let u of [-3.6, 3.6]) kit.push(pole([x + sx * q + Math.sin(ry) * u, y - 1, z + sz * q + Math.cos(ry) * u], [x + sx * q + Math.sin(ry) * u, y + 6.2, z + sz * q + Math.cos(ry) * u], 0.16, '#5f6b73'));
    w.obst.push({ x, z, r: 4 });
  }
  let m = new THREE.Mesh(bake([...kit, ...cable]), paint);
  m.castShadow = !0;
  w.g.add(m);
  many(w, bake([pole([0, 0, 0], [0, -2.1, 0], 0.035, '#3a4046'), slab(1.9, 0.09, 0.5, 0, -2.75, 0.1, '#ffffff'), slab(1.9, 0.62, 0.07, 0, -2.4, -0.16, '#ffffff'), pole([-0.95, -2.1, -0.1], [0.95, -2.1, -0.1], 0.03, '#3a4046'), pole([-0.95, -2.1, -0.1], [-0.95, -2.7, -0.1], 0.03, '#3a4046'), pole([0.95, -2.1, -0.1], [0.95, -2.7, -0.1], 0.03, '#3a4046')]), paint, seat, 420);
  let huts = [];
  for (let k = 0; k < 900 && huts.length < 6; k++) {
    let x = (R() - 0.5) * (t.def.size[0] - 30),
      z = (R() - 0.5) * (t.def.size[1] - 30),
      ys = [[-5, -4], [5, -4], [5, 4], [-5, 4]].map(([a, b]) => t.h(x + a, z + b));
    if (Math.max(...ys) - Math.min(...ys) > 2 || !w.free(x, z, 13) || t.P[t.cell(x, z)] > 0.02 || huts.some((p) => Math.hypot(p.x - x, p.z - z) < 45) || w.keep.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + 9)) continue;
    huts.push(Object.assign(spot(x, z, R() * 6.28), { y: Math.min(...ys) + 0.35 }));
    w.keep.push([x, z, 9]);
    w.obst.push({ x, z, r: 4.2 });
  }
  many(w, cabinShape(!1), paint, huts, 480);
  let X = -t.def.size[0] / 2 - 26,
    lodge = new THREE.Mesh(cabinShape(!0), paint);
  lodge.position.set(X, Math.min(t.nat(X - 8, -112), t.nat(X + 8, -88), t.nat(X, -100)) + 0.4, -100);
  lodge.rotation.y = Math.PI / 2;
  lodge.castShadow = !0;
  w.g.add(lodge);
  w.keep.push([X, -100, 20]);
}

/* the forest: log cabins, and stacks of cut logs along the edge of the trees */
function loggers(w, R, spot, paint) {
  let t = w.t,
    find = (n, clear, apart) => {
      let l = [];
      for (let k = 0; k < 1200 && l.length < n; k++) {
        let x = (R() - 0.5) * (t.def.size[0] - 40),
          z = (R() - 0.5) * (t.def.size[1] - 40),
          ys = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([a, b]) => t.h(x + a, z + b));
        if (Math.max(...ys) - Math.min(...ys) > 1.8 || !w.free(x, z, clear) || t.P[t.cell(x, z)] > 0.02 || l.some((p) => Math.hypot(p.x - x, p.z - z) < apart) || w.keep.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + 8)) continue;
        l.push(Object.assign(spot(x, z, R() * 6.28), { y: Math.min(...ys) + 0.2 }));
        w.keep.push([x, z, 7]);
        w.obst.push({ x, z, r: 3.4 });
      }
      return l;
    };
  many(w, cabinShape(!1, '#4d5b3c'), paint, find(5, 15, 70), 480);
  let pile = [];
  for (let row = 0; row < 4; row++)
    for (let k = 0; k < 6 - row; k++) {
      let y = 0.2 + row * 0.62,
        z = (k - (5 - row) / 2) * 0.72,
        x = ((k * 7 + row * 3) % 5) * 0.12 - 0.24;
      pile.push([new THREE.CylinderGeometry(0.35, 0.37, 7, 9), ['#5a4231', '#674c38', '#4e3a2c'][(k + row) % 3], M4(x, y, z, 0, 0, Math.PI / 2)]);
      for (let e of [1, -1]) pile.push([new THREE.CylinderGeometry(0.33, 0.33, 0.04, 9), '#c79a62', M4(x + e * 3.51, y, z, 0, 0, Math.PI / 2)]);
    }
  many(w, bake(pile), paint, find(12, 11, 34), 360);
}

/* the desert: a water tower, a wind pump and an old wooden shed */
function outpost(w, R, spot, paint) {
  let t = w.t,
    find = (clear) => {
      for (let k = 0; k < 900; k++) {
        let x = (R() - 0.5) * (t.def.size[0] - 50),
          z = (R() - 0.5) * (t.def.size[1] - 50),
          d = Math.abs(t.h(x + 5, z) - t.h(x - 5, z)) + Math.abs(t.h(x, z + 5) - t.h(x, z - 5));
        if (d > 1.3 || !w.free(x, z, clear) || t.P[t.cell(x, z)] > 0.02 || w.keep.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + clear - 3)) continue;
        w.keep.push([x, z, clear - 2]);
        return spot(x, z, R() * 6.28);
      }
    },
    put = (geo, p, r) => {
      if (!p) return;
      let m = new THREE.Mesh(geo, paint);
      m.position.set(p.x, p.y, p.z);
      m.rotation.y = p.ry;
      m.castShadow = !0;
      w.g.add(m);
      w.obst.push({ x: p.x, z: p.z, r });
    },
    tank = [[new THREE.CylinderGeometry(2.5, 2.5, 4, 18), '#8b5c3a', M4(0, 10.2, 0)], [new THREE.ConeGeometry(2.9, 1.5, 18), '#5d4a3c', M4(0, 12.95, 0)], slab(5.6, 0.24, 5.6, 0, 8.1, 0, '#5a3d28')];
  for (let y of [8.9, 10.2, 11.5]) tank.push([new THREE.CylinderGeometry(2.54, 2.54, 0.12, 18), '#3a3431', M4(0, y, 0)]);
  for (let [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    tank.push(pole([a * 2.7, -0.8, b * 2.7], [a * 1.9, 8.1, b * 1.9], 0.15, '#6a4a30'));
    tank.push(pole([a * 2.5, 1.2, b * 2.5], [-b * 2.1, 5.6, a * 2.1], 0.06, '#4b3626'), pole([-b * 2.5, 1.2, a * 2.5], [a * 2.1, 5.6, b * 2.1], 0.06, '#4b3626'));
  }
  put(bake(tank), find(16), 3);
  let pump = [[new THREE.CylinderGeometry(1.7, 1.7, 0.9, 16, 1, !1), '#7d8488', M4(4, 0.4, 0)]];
  for (let [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) pump.push(pole([a * 1.3, -0.5, b * 1.3], [a * 0.12, 9.6, b * 0.12], 0.05, '#a9adae'));
  for (let y = 1; y < 9; y += 1.6) {
    let k = lerp(1.3, 0.12, (y + 0.5) / 10.1);
    for (let [a, b, c, d] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) pump.push(pole([a * k, y, b * k], [c * k, y, d * k], 0.03, '#a9adae'));
  }
  for (let i = 0; i < 14; i++) pump.push([new THREE.BoxGeometry(0.42, 1.25, 0.03), i % 2 ? '#c6cacb' : '#a9adae', M4(0, 9.7, 0.55, 0, 0, (i / 14) * 6.283).multiply(M4(0, 0.95, 0, 0, 0.45))]);
  pump.push(slab(0.05, 0.9, 1.6, 0, 9.7, -1.5, '#b3382c'), pole([0, 9.7, 0.55], [0, 9.7, -1.2], 0.05, '#7d8488'));
  put(bake(pump), find(15), 1.8);
  let shed = [];
  for (let i = 0; i < 18; i++) for (let s of [1, -1]) shed.push(slab(0.46, 3.1 + (i % 3) * 0.05, 0.1, -4.3 + i * 0.5, 1.2, s * 2.6, ['#7a604a', '#8c705a', '#6b5442'][i % 3]));
  for (let i = 0; i < 10; i++) for (let s of [1, -1]) shed.push(slab(0.1, 3.9, 0.5, s * 4.45, 1.5, -2.4 + i * 0.52, ['#8c705a', '#6b5442'][i % 2]));
  for (let s of [1, -1]) shed.push([new THREE.BoxGeometry(9.8, 0.1, 3.4), '#8d5236', M4(0, 3.35, s * 1.45, s * 0.36)]);
  shed.push(slab(2.4, 2.4, 0.14, 0, 0.9, 2.64, '#2b221c'));
  put(bake(shed), find(17), 4.5);
}

/* sandstone: towers with bands of colour, and weathered boulders at their feet */
function desertRocks(w, inst, scatter, vc, R) {
  let bands = ['#a65c3a', '#b0683f', '#99502f', '#bd7a50', '#a9623c', '#c48a60'],
    /* a blocky cliff with cracks down it, standing on a slope of its own rubble */
    tower = (H, r0, seed) => {
      let n = 26,
        m = 30,
        ring = [],
        P = [],
        C = [],
        c = new THREE.Color(),
        tall = H > 6;
      for (let j = 0; j <= m; j++) {
        let k = j / m,
          foot = tall ? 0.3 : 0,
          y = H * Math.min(1, k * (m / (m - 1))) - 1,
          up = clamp((k - foot) / (1 - foot), 0, 1),
          step = Math.floor(vnoise(Math.floor(k * 11), seed, 3) * 4) / 4,
          base = k < foot ? 1.9 - 0.95 * (k / foot) ** 0.6 : (tall ? 0.95 - 0.2 * up : 1 - 0.45 * k * k) + 0.09 * (step - 0.5),
          row = [];
        for (let i = 0; i < n; i++) {
          let a = (i / n) * 6.283,
            sq = 1 / Math.max(Math.abs(Math.cos(a + seed)), Math.abs(Math.sin(a + seed)), 0.76),
            crack = k < foot ? 0 : 0.2 * Math.max(0, vnoise(i * 0.95, seed, 1) - 0.55) * 2.2,
            rr = j === m ? 0 : r0 * (base * (0.62 + 0.24 * sq + 0.3 * vnoise(Math.cos(a) * 1.7 + 7, Math.sin(a) * 1.7 + seed, 5)) - crack + 0.09 * (vnoise(i * 1.7, j * 1.3, seed) - 0.5));
          row.push([Math.cos(a) * rr, y + (j > m - 3 && j < m ? 0.5 * vnoise(i, seed, 2) : 0), Math.sin(a) * rr]);
        }
        ring.push(row);
      }
      for (let j = 0; j < m; j++)
        for (let i = 0; i < n; i++) {
          let i2 = (i + 1) % n,
            q = [ring[j][i], ring[j + 1][i], ring[j][i2], ring[j + 1][i], ring[j + 1][i2], ring[j][i2]],
            k = j / m;
          c.set(tall && k < 0.28 ? '#b87a50' : bands[Math.floor(vnoise(k * 17 + 3, seed, 8) * 5.99)]).multiplyScalar(0.84 + 0.3 * vnoise(i * 1.9, j * 1.7, seed));
          for (let p of q) P.push(...p), C.push(c.r, c.g, c.b);
        }
      let g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
      g.computeVertexNormals();
      return bake([[g]]);
    };
  for (let [H, r, n, clear, s] of [[19, 5.6, 8, 24, 2], [11, 4, 10, 20, 5], [4.2, 3, 26, 11, 9], [2, 1.7, 90, 8, 13]]) inst(tower(H, r, s), vc, scatter(n, clear), [0.75, 1.3], r * 0.95, 0.3);
}

function woods(w, inst, scatter, outer, lm, hi, R) {
  let t = w.t,
    low = (x, z) => t.nat(x, z),
    X = t.def.size[0] / 2,
    Z = t.def.size[1] / 2,
    tall = treeGeo(R, !0),
    wide = treeGeo(R, !1),
    pine = coniferGeo(R),
    rim = (l) => l.filter(([x, z]) => Math.max(Math.abs(x) - X + 52, Math.abs(z) - Z + 40) > 0 || R() < 0.3);
  if (t.def.env === 'snow') {
    inst(pine, lm, scatter(760 * hi, 14, 0.42), [0.6, 1.5], 0.3, 0.25);
    inst(pine, lm, scatter(220 * hi, 11), [0.25, 0.6], 0.2, 0.15);
    inst(pine, lm, outer(1000 * hi), [0.8, 1.7], 0, 1, !1, low);
    return inst(new THREE.DodecahedronGeometry(0.8, 0), new THREE.MeshStandardMaterial({ color: '#8d9298', roughness: 0.95, flatShading: !0 }), scatter(110, 8), [0.4, 1.7], 0.7, 0.35);
  }
  if (t.def.env === 'forest') {
    inst(pine, lm, scatter(1300 * hi, 14, 0.4), [0.8, 1.75], 0.3, 0.25);
    inst(pine, lm, scatter(260 * hi, 12), [0.35, 0.7], 0.2, 0.15);
    inst(tall, lm, scatter(150 * hi, 15, 0.5), [0.85, 1.4], 0.28, 0.15);
    inst(pine, lm, outer(1000 * hi), [1, 1.9], 0, 1, !1, low);
    inst(bushGeo(R), lm, scatter(500 * hi, 10, 0.45), [0.5, 1.3], 0, 0.1);
    return inst(new THREE.DodecahedronGeometry(0.8, 0), new THREE.MeshStandardMaterial({ color: '#77756e', roughness: 0.95, flatShading: !0 }), scatter(140, 8), [0.4, 1.7], 0.7, 0.35);
  }
  /* a bigger piece of land gets more trees, and they stand well back from the track */
  let area = (X * Z) / 50000,
    room = 15;
  inst(tall, lm, rim(scatter(330 * hi * area, room, 0.5)), [0.85, 1.5], 0.28, 0.15);
  inst(wide, lm, rim(scatter(230 * hi * area, room, 0.46)), [0.8, 1.35], 0.28, 0.15);
  inst(pine, lm, rim(scatter(110 * hi * area, room, 0.56)), [0.8, 1.35], 0.3, 0.25);
  inst(tall, lm, outer(620 * hi), [1, 1.7], 0, 0.8, !1, low);
  inst(wide, lm, outer(420 * hi), [1, 1.7], 0, 0.6, !1, low);
  inst(pine, lm, outer(260 * hi), [0.9, 1.6], 0, 1, !1, low);
  inst(bushGeo(R), lm, scatter(300 * hi * area, 10, 0.45), [0.5, 1.4], 0, 0.1);
}
