/* Open hands. The gloves are modelled round a grip; off the bars the same glove is straightened out: each finger is unrolled from the arc it
   was wrapped along, and the thumb is laid out to the side. In the hand's own space y runs to the fingers, z out of the back of the hand */
const OPEN_HAND = {
  y: 0.05, // middle of the grip the fingers were wrapped round
  r: 0.029, // and how far from it they run
  from: 1.97, // angle where a finger leaves the hand
  long: [0.93, 1.04, 0.98, 0.8], // index, middle, ring, little
  fan: 0.1, // how far they spread
  thumb: [
    [0.0264, -0.004, 0.01],
    [0.0404, 0.012, -0.006],
    [0.0442, 0.032, -0.024],
    [0.0391, 0.056, -0.0315],
    [0.0306, 0.074, -0.026],
  ],
  flat: [
    [0.0264, -0.004, 0.0115],
    [0.045, 0.012, 0.0175],
    [0.059, 0.032, 0.0245],
    [0.068, 0.054, 0.0335],
    [0.073, 0.073, 0.041],
  ],
  slope: 0.4, // how much the palm slopes against the hand's own axis
  wrist: 0.055, // from the middle of the glove back to the wrist
  arm: 0.13, // the forearm is measured to the grip, that is this much past the wrist
};

/* bend: 0 is dead straight fingers, 1 is a closed fist */
function openHand(geo, m, bend) {
  let g = geo.clone(),
    P = g.attributes.position,
    N = g.attributes.normal,
    ix = g.index,
    n = P.count,
    up = Int32Array.from({ length: n }, (_, i) => i),
    top = (i) => {
      for (; up[i] !== i; ) i = up[i] = up[up[i]];
      return i;
    },
    seen = new Map();
  // the separate pieces of the glove
  for (let i = 0; i < n; i++) {
    let k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 5e4)).join();
    seen.has(k) ? (up[top(i)] = top(seen.get(k))) : seen.set(k, i);
  }
  for (let i = 0, c = ix ? ix.count : n; i < c; i += 3) {
    let a = ix ? ix.getX(i) : i;
    for (let q = 1; q < 3; q++) up[top(ix ? ix.getX(i + q) : i + q)] = top(a);
  }
  let parts = new Map();
  for (let i = 0; i < n; i++) {
    let k = top(i),
      b = parts.get(k);
    b || parts.set(k, (b = { n: 0, x: 0, y: 0, z: -1, lo: 1, hi: -1, id: [] }));
    (b.n++, (b.x += P.getX(i)), (b.y += P.getY(i)), (b.z = Math.max(b.z, P.getZ(i))), (b.lo = Math.min(b.lo, P.getY(i))), (b.hi = Math.max(b.hi, P.getY(i))), b.id.push(i));
  }
  let H = OPEN_HAND,
    curve = (l) => new THREE.CatmullRomCurve3(l.map((q) => V3(q[0] * m, q[1], q[2]))),
    was = curve(H.thumb),
    now = curve(H.flat),
    S = Array.from({ length: 41 }, (_, i) => was.getPoint(i / 40)),
    ends = [],
    p = V3(),
    v = V3(),
    q = new THREE.Quaternion();
  for (let b of parts.values()) {
    let x = (b.x / b.n) * m,
      y = b.y / b.n;
    if (x > 0.022 && b.z < 0.027 && b.hi - b.lo > 0.04) {
      let tip = [];
      for (let i of b.id) {
        p.fromBufferAttribute(P, i);
        let t = 0;
        for (let k = 1; k < 41; k++) S[k].distanceToSquared(p) < S[t].distanceToSquared(p) && (t = k);
        q.setFromUnitVectors(was.getTangent(t / 40), now.getTangent(t / 40));
        (p.sub(S[t]).applyQuaternion(q).add(now.getPoint(t / 40)), P.setXYZ(i, p.x, p.y, p.z));
        (v.fromBufferAttribute(N, i).applyQuaternion(q), N.setXYZ(i, v.x, v.y, v.z));
        t === 40 && tip.push(i);
      }
      ends.push([tip, now.getTangent(1)]);
    } else if (y > 0.042) {
      let f = clamp(Math.round((0.0325 - x) / 0.0215), 0, 3),
        mid = 0.0325 - f * 0.0215,
        last = 9,
        tip = [];
      for (let i of b.id) last = Math.min(last, ang(P.getY(i) - H.y, P.getZ(i)));
      for (let i of b.id) {
        let dy = P.getY(i) - H.y,
          dz = P.getZ(i),
          a = ang(dy, dz),
          off = Math.hypot(dy, dz) - H.r,
          s = (H.from - a) * H.r * (a > H.from ? 1 : H.long[f]),
          // a finger bends more towards its tip
          turn = (bend * s) / H.r,
          an = H.from - turn * 0.5,
          e = H.from - turn;
        a < last + 0.075 && (tip.push(i), (tip.e = e));
        P.setXYZ(i, P.getX(i) + Math.max(0, s) * H.fan * (mid / 0.0325) * m, H.y + Math.cos(H.from) * H.r + Math.sin(an) * s + Math.cos(e) * off, Math.sin(H.from) * H.r - Math.cos(an) * s + Math.sin(e) * off);
        let c = Math.cos(e - a),
          k = Math.sin(e - a),
          ny = N.getY(i),
          nz = N.getZ(i);
        N.setXYZ(i, N.getX(i), ny * c - nz * k, ny * k + nz * c);
      }
      b.hi - b.lo > 0.04 && ends.push([tip, V3((mid / 0.0325) * m * H.fan, Math.sin(tip.e), -Math.cos(tip.e)).normalize()]);
    }
  }
  return roundEnds(g, ends);
}

/* the ends of the fingers were tucked under the grip and cut off flat: give them round tips */
function roundEnds(g, ends) {
  let R = 5,
    K = 14,
    out = new THREE.BufferGeometry(),
    old = g.attributes.position,
    n = old.count,
    more = ends.length * (R + 1) * K,
    A = {},
    idx = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i);
  for (let k in g.attributes) {
    let a = g.attributes[k],
      q = new a.array.constructor((n + more) * a.itemSize);
    (q.set(a.array), (A[k] = new THREE.BufferAttribute(q, a.itemSize, a.normalized)));
  }
  let at = n,
    p = V3(),
    c = V3(),
    sd = V3(),
    u = V3();
  for (let [ids, d] of ends) {
    c.set(0, 0, 0);
    for (let i of ids) c.add(p.fromBufferAttribute(old, i));
    c.multiplyScalar(1 / ids.length);
    // the round part starts at the last ring, and is a touch wider so that its edge doesn't show
    let far = -1;
    for (let i of ids) far = Math.max(far, p.fromBufferAttribute(old, i).sub(c).dot(d));
    c.addScaledVector(d, far - 0.0012);
    (u.set(0, 0, 1).addScaledVector(d, -d.z).normalize(), sd.crossVectors(u, d));
    let a = 0,
      b = 0;
    for (let i of ids) (p.fromBufferAttribute(old, i).sub(c), (a = Math.max(a, Math.abs(p.dot(sd)))), (b = Math.max(b, Math.abs(p.dot(u)))));
    ((a *= 1.035), (b *= 1.035));
    for (let r = 0; r <= R; r++)
      for (let k = 0; k < K; k++) {
        let f = (r / R) * Math.PI * 0.5,
          w = (k / K) * Math.PI * 2,
          i = at + r * K + k,
          x = Math.cos(f) * Math.cos(w),
          y = Math.cos(f) * Math.sin(w),
          z = Math.sin(f);
        for (let q in A) for (let e = 0; e < A[q].itemSize; e++) A[q].array[i * A[q].itemSize + e] = A[q].array[ids[0] * A[q].itemSize + e];
        (p.copy(c).addScaledVector(sd, x * a).addScaledVector(u, y * b).addScaledVector(d, z * (a + b) * 0.55), A.position.setXYZ(i, p.x, p.y, p.z));
        (p.set(0, 0, 0).addScaledVector(sd, x).addScaledVector(u, y).addScaledVector(d, z).normalize(), A.normal.setXYZ(i, p.x, p.y, p.z));
        if (r < R) {
          let i2 = at + r * K + ((k + 1) % K);
          idx.push(i, i2, i + K, i2, i2 + K, i + K);
        }
      }
    at += (R + 1) * K;
  }
  for (let k in A) out.setAttribute(k, A[k]);
  out.setIndex(idx);
  return out;
}

/* angle round the grip, counted from the back of the hand to the fingertips */
function ang(y, z) {
  let a = Math.atan2(z, y);
  return a < -2.4 ? a + 2 * Math.PI : a;
}

/* Where a hand rests: feels for the seat under the palm and the fingers, so that the hand lies flat on whichever bike is showing.
   at is the middle of the hand and d the way the fingers point, both in the rider's space; m takes that space to the garage */
function restHand(bike, m, at, d) {
  let H = OPEN_HAND,
    f = V3(d[0], 0, d[2]).normalize(),
    side = V3(-f.z, 0, f.x),
    rc = new THREE.Raycaster(),
    down = V3(0, -1, 0),
    pts = [];
  for (let s of [-0.045, -0.01, 0.03, 0.07, 0.105, 0.135])
    for (let u of [-0.032, 0, 0.032]) {
      let p = V3(at[0], 1.35, at[2]).addScaledVector(f, s).addScaledVector(side, u);
      rc.set(p.applyMatrix4(m), down);
      let hit = rc.intersectObject(bike, true).find((q) => q.object.visible);
      hit && pts.push([s, u, hit.point.y]);
    }
  let mid = pts.map((q) => q[2]).sort((a, b) => a - b)[pts.length >> 1] ?? at[1];
  pts = pts.filter((q) => Math.abs(q[2] - mid) < 0.07);
  let palm = pts.filter((q) => q[0] < 0.05),
    tilt = (i, cap) => {
      let n = palm.length || 1,
        a = palm.reduce((v, q) => v + q[i], 0) / n,
        b = palm.reduce((v, q) => v + q[2], 0) / n,
        v = palm.reduce((v, q) => v + (q[i] - a) ** 2, 0);
      return v ? clamp(palm.reduce((v, q) => v + (q[i] - a) * (q[2] - b), 0) / v, -cap, cap) : 0;
    },
    ks = tilt(0, 0.35),
    ku = tilt(1, 0.3),
    // high enough that nothing of the seat comes through the hand
    c = pts.reduce((v, q) => Math.max(v, q[2] - ks * q[0] - ku * q[1]), -1),
    bend = 0.3;
  c < 0 && (c = at[1]);
  for (let q of pts) q[0] > 0.06 && (bend = Math.min(bend, ((c + ks * q[0] + ku * q[1] - q[2]) * 2 * H.r) / (q[0] - 0.035) ** 2));
  let T = V3().copy(f).setY(ks).normalize(),
    n = V3().copy(T).cross(V3().copy(side).setY(ku)).normalize();
  n.y < 0 && n.negate();
  return { o: V3(at[0], c + 0.002, at[2]), x: T.addScaledVector(n, -H.slope).normalize(), n, bend: Math.max(0.02, bend) };
}
