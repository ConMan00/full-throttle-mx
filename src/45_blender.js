/* Loads the Blender models and dresses them */

const REST = {
  pel: [0, 1.235, -0.2],
  neck: [0, 1.5834, 0.1587],
  head: [0, 1.7484, 0.2287],
  shL: [0.185, 1.5381, 0.112],
  shR: [-0.185, 1.5381, 0.112],
  elL: [0.425, 1.3669, 0.1226],
  elR: [-0.425, 1.3669, 0.1226],
  haL: [0.355, 1.119, 0.219],
  haR: [-0.355, 1.119, 0.219],
  hiL: [0.09, 1.215, -0.2],
  hiR: [-0.09, 1.215, -0.2],
  knL: [0.1872, 0.8984, 0.0742],
  knR: [-0.1872, 0.8984, 0.0742],
  ftL: [0.2, 0.5, -0.1],
  ftR: [-0.2, 0.5, -0.1],
  toL: [0.23, 0.465, 0.1],
  toR: [-0.23, 0.465, 0.1],
};

const BONES = ['hip', 'torso', 'uaL', 'uaR', 'faL', 'faR', 'thL', 'thR', 'shL', 'shR'];

const MODEL_BYTES = 5264010;

/* bikes come in a compact format of their own, see tools/pack_models.py */
function readBike(buf) {
  let u = new Uint8Array(buf),
    hl = new DataView(buf).getUint32(4, !0),
    head = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + hl))),
    o = 8 + hl,
    out = {};
  for (let [name, mat, nv, ni] of head) {
    let P = new Float32Array(nv * 3),
      I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    for (let c = 0; c < 3; c++) {
      for (let i = 0, v = 0; i < nv; i++) ((v += ((u[o + i] | (u[o + nv + i] << 8)) << 16) >> 16), (P[i * 3 + c] = v / 8192));
      o += nv * 2;
    }
    for (let i = 0, v = 0; i < ni; i++) {
      let z = u[o + i] | (u[o + ni + i] << 8) | (u[o + ni * 2 + i] << 16);
      ((v += (z >>> 1) ^ -(z & 1)), (I[i] = v));
    }
    o += ni * 3;
    let g = new THREE.BufferGeometry();
    (g.setAttribute('position', new THREE.BufferAttribute(P, 3)), g.setIndex(new THREE.BufferAttribute(I, 1)), g.computeVertexNormals());
    ((g.shared = !0), (out[name + '__' + mat] = g));
  }
  return out;
}

async function loadAssets(progress) {
  let names = ['bike_hi', 'bike_lo', 'rider_hi', 'rider_lo'],
    L = new GLTFLoader(),
    out = {},
    data,
    inl = document.getElementById('models');
  if (inl) data = JSON.parse(inl.textContent);
  else {
    let r = await fetch('models.json');
    if (!r.ok) throw new Error('models ' + r.status);
    if (r.body?.getReader) {
      let rd = r.body.getReader(),
        parts = [],
        got = 0;
      for (;;) {
        let { done, value } = await rd.read();
        if (done) break;
        (parts.push(value), (got += value.length), progress(Math.min(95, (got / MODEL_BYTES) * 100)));
      }
      data = JSON.parse(await new Blob(parts).text());
    } else data = await r.json();
  }
  await Promise.all(
    names.map(async (n) => {
      let raw = Uint8Array.from(atob(data[n]), (c) => c.charCodeAt(0)),
        buf = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      if (n.startsWith('bike')) return void (out[n] = readBike(buf));
      let g = await L.parseAsync(buf, ''),
        m = (out[n] = {});
      g.scene.traverse((o) => {
        if (!o.isMesh) return;
        let mat = (o.material.name || '').replace(/\.?\d{3}$/, ''),
          nm = o.name.replace(/_low.*$/, '').split('__')[0];
        if (o.isSkinnedMesh) {
          nm = 'skin';
          let map = o.skeleton.bones.map((b) => BONES.indexOf(b.name)),
            a = o.geometry.attributes.skinIndex;
          for (let k = 0; k < a.count; k++) for (let q = 0; q < 4; q++) a.setComponent(k, q, Math.max(0, map[a.getComponent(k, q)]));
          let u = o.geometry.attributes.uv;
          // canvases run from the neck, shoulder or hip downwards
          if (mat !== 'sleeve') for (let k = 0; k < u.count; k++) (u.setY(k, 1 - u.getY(k)), mat === 'pants' && u.setX(k, 1 - u.getX(k)));
        }
        ((o.geometry.shared = !0), (m[nm + '__' + mat] = o.geometry));
      });
    }),
  );
  for (let n of ['bike_hi', 'bike_lo'])
    for (let k in out[n])
      if ((k.endsWith('__liv') && (out[n][k] = liveryUV(out[n][k], /^(nf|guard)/.test(k))), k.endsWith('__plate'))) {
        let g = out[n][k],
          p = g.attributes.position,
          u = new Float32Array(p.count * 2),
          b = new THREE.Box3().setFromBufferAttribute(p),
          x0 = b.min.x,
          y0 = b.min.y,
          pw = b.max.x - x0,
          ph = b.max.y - y0;
        for (let i = 0; i < p.count; i++)
          ((u[i * 2] = (p.getX(i) - x0) / pw),
            (u[i * 2 + 1] = (p.getY(i) - y0) / ph),
            g.attributes.normal.getZ(i) < 0.25 && ((u[i * 2] = 0.5), (u[i * 2 + 1] = 0.03)));
        g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      }
  for (let n of ['bike_hi', 'bike_lo'])
    Object.defineProperty(out[n], 'own', { value: new Set(Object.keys(out[n]).map((k) => k.split('__')[0])) });
  for (let n of ['rider_hi', 'rider_lo']) ((out[n].head__helmet = helmetUV(out[n].head__helmet)), strapUV(out[n].head__strap));
  ASSETS = out;
}

/* Loose cloth. The bottom of the jersey hangs on a soft spring, so it swings, lifts and settles with the bike. Wind puffs up the side that
   is turned away from it and sends ripples through the cloth. It is all done on the graphics card, on top of the pose */
const LOOSE = `
uniform vec3 jSway, jWind;
uniform vec4 jFlow; // time, ripple, puff, sleeve ripple
vec3 jMove(mat4 m, vec3 p, inout vec3 n) {
  vec4 arm = step(1.5, skinIndex) * step(skinIndex, vec4(5.5));
  float a = dot(arm, skinWeight), t = jFlow.x, down = 1. - uv.y; // collar to hem, shoulder to cuff
  #ifdef J_ARM
    float free = smoothstep(.65, 1., a) * smoothstep(.10, .24, down) * (1. - smoothstep(.66, .80, down)), tail = 0.;
    vec3 k1 = vec3(17., 46., 21.), k2 = vec3(-31., 63., 37.);
  #else
    float tail = smoothstep(.70, 1., down) * (1. - a), free = (smoothstep(.12, .40, down) * J_BODY + tail * 1.3) * (1. - smoothstep(.0, .25, a));
    vec3 k1 = vec3(13., 27., 25.), k2 = vec3(-34., 38., 33.);
  #endif
  vec3 q = position, w = normalize((m * vec4(n, 0.)).xyz);
  float lee = smoothstep(-.35, .75, dot(w, jWind)), amp = free * (.25 + .75 * lee);
  #ifdef J_ARM
    amp *= jFlow.w;
  #else
    amp *= jFlow.y;
  #endif
  float p1 = dot(k1, q) + t * 1., p2 = dot(k2, q) + t * 1.63 + 1.3 * sin(q.x * 21. + t * .37);
  float h = amp * (.62 * sin(p1) + .38 * sin(p2));
  vec3 g = amp * (.62 * cos(p1) * k1 + .38 * cos(p2) * k2);
  g = (m * vec4(g, 0.)).xyz;
  g -= w * dot(g, w);
  vec3 s = jSway * tail * tail;
  float into = dot(s, w);
  s -= w * min(into, 0.) * .85; // never pushed into the body
  n = normalize(w - g * .8);
  return p + w * (h + free * lee * jFlow.z) + s;
}
`;

function looseCloth(m, u, defs, more) {
  Object.assign((m.defines ||= {}), defs);
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, u);
    q.vertexShader = q.vertexShader
      .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + LOOSE)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 jN = objectNormal;')
      .replace('#include <skinnormal_vertex>', 'vec3 jD = jMove(skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW, vec3(0.), jN);\n#include <skinnormal_vertex>\nobjectNormal = jN;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += jD;');
    more && more(q);
  };
  m.customProgramCacheKey = () => 'loose' + JSON.stringify(defs) + !!more;
}

/* the same movement for the shadow, which has no normals of its own to start from */
function depthCloth(d, u, defs) {
  ((d.defines = Object.assign({ USE_UV: '' }, defs)),
    (d.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, u);
      q.vertexShader = q.vertexShader
        .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + LOOSE)
        .replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvec3 jN = normal;\ntransformed += jMove(skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW, vec3(0.), jN);');
    }));
  d.customProgramCacheKey = () => 'looseShadow' + JSON.stringify(defs);
}

const _w = V3();

/* where the jersey's hem is going, from how the rider is moving */
function swingCloth(r, b) {
  let c = r.cloth,
    p = r.j.pel,
    dt = clamp(r.clothDt || 0, 0, 0.05);
  r.clothDt = 0;
  if (!dt) return;
  let u = c.u,
    v = _w.copy(p).sub(c.p).multiplyScalar(1 / dt);
  c.p.copy(p);
  // put down somewhere else, not ridden there
  if (!c.on || v.length() > (r.calm ? 2.5 : 70)) return void ((c.on = !0), u.jSway.value.set(0, 0, 0), u.jWind.value.set(0, 0, 0), c.v.set(0, 0, 0), c.x.set(0, 0, 0), c.y.set(0, 0, 0));
  let a = c.a.copy(v).sub(c.v).multiplyScalar(1 / dt);
  c.v.lerp(v, Math.min(1, dt * 22));
  a.clampLength(0, r.calm ? 10 : 45);
  let sp = c.v.length(),
    air = Math.min(1, sp / 20),
    up = r.up,
    aim = c.t.copy(c.v).multiplyScalar(-Math.min(sp, 30) * 85e-6).addScaledVector(a, -0.0021);
  // leaned over, it hangs toward the low side
  up && ((aim.x += up.x * 0.035), (aim.y += (up.y - 1) * 0.035), (aim.z += up.z * 0.035));
  // wind tugs at it unevenly
  c.time += dt * lerp(1.6, 46, air);
  let g = air * 0.012;
  ((aim.x += g * Math.sin(c.time * 0.31)), (aim.y += g * (0.5 + 0.8 * Math.sin(c.time * 0.43 + 1))), (aim.z += g * Math.sin(c.time * 0.23 + 2)));
  aim.clampLength(0, 0.085);
  for (let i = 0, n = Math.ceil(dt * 120), h = dt / n; i < n; i++)
    for (let k of ['x', 'y', 'z']) ((c.y[k] += (150 * (aim[k] - c.x[k]) - 8.5 * c.y[k]) * h), (c.x[k] += c.y[k] * h));
  c.x.clampLength(0, 0.095);
  u.jSway.value.copy(c.x);
  sp > 0.5 ? u.jWind.value.copy(c.v).multiplyScalar(-1 / sp) : u.jWind.value.set(0, 0, 0);
  u.jFlow.value.set(c.time, 0.0008 + 0.0052 * air ** 1.2, 0.013 * air * air, 0.0004 + 0.0034 * air ** 1.2);
}

/* flat: parts that stay in the bike's main colour, all taken from one plain spot */
function liveryUV(g, flat) {
  g = g.toNonIndexed();
  let p = g.attributes.position,
    turn = !1,
    u = new Float32Array(p.count * 2);
  g.userData.turn = turn;
  for (let i = 0; i < p.count; i += 3) {
    let L = p.getX(i) + p.getX(i + 1) + p.getX(i + 2) >= 0,
      // the back of a panel is bare plastic, graphics only go on the outside
      nx = (p.getY(i + 1) - p.getY(i)) * (p.getZ(i + 2) - p.getZ(i)) - (p.getZ(i + 1) - p.getZ(i)) * (p.getY(i + 2) - p.getY(i)),
      ny = (p.getZ(i + 1) - p.getZ(i)) * (p.getX(i + 2) - p.getX(i)) - (p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)),
      nz = (p.getX(i + 1) - p.getX(i)) * (p.getY(i + 2) - p.getY(i)) - (p.getY(i + 1) - p.getY(i)) * (p.getX(i + 2) - p.getX(i)),
      bare = flat || (L ? -nx : nx) > 0.35 * Math.hypot(nx, ny, nz);
    for (let k = i; k < i + 3; k++) {
      let a = (p.getZ(k) - LZ0) / (LZ1 - LZ0);
      ((u[k * 2] = bare ? 0.6 : L ? 1 - a : a), (u[k * 2 + 1] = bare ? 0.06 : sideV(((p.getY(k) - LY0) / (LY1 - LY0)) * 0.5 + (L ? 0.5 : 0))));
    }
  }
  return (g.setAttribute('uv', new THREE.BufferAttribute(u, 2)), (g.shared = !0), g);
}

function helmetUV(g) {
  // crown to brow like a globe, then evenly down to the tip of the chin
  let down = (y) => (y > 0 ? Math.acos(Math.min(1, y / 0.152)) : 1.5708 - (y / 0.196) * 1.2);
  g = g.toNonIndexed();
  let p = g.attributes.position,
    u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    let a = [0, 1, 2].map((k) => (Math.atan2(p.getX(i + k), p.getZ(i + k)) / 6.28318 + 1) % 1),
      hi = Math.max(...a);
    for (let k = 0; k < 3; k++)
      ((u[(i + k) * 2] = hi - a[k] > 0.5 ? a[k] + 1 : a[k]), (u[(i + k) * 2 + 1] = 1 - down(p.getY(i + k)) / 2.827));
  }
  return (g.setAttribute('uv', new THREE.BufferAttribute(u, 2)), (g.shared = !0), g);
}

/* the goggle strap: once round the back of the helmet */
function strapUV(g) {
  let p = g.attributes.position,
    u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    let a = (Math.atan2(p.getX(i), p.getZ(i)) / 6.28318 + 1) % 1,
      t = clamp((a - 0.1944) / 0.6111, 0, 1);
    ((u[i * 2] = t), (u[i * 2 + 1] = clamp((p.getY(i) + 0.004 + 0.006 * Math.sin(t * Math.PI)) / 0.041 + 0.5, 0, 1)));
  }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
}

function fuse(list) {
  let n = 0,
    m = 0;
  for (let [g] of list) ((n += g.attributes.position.count), (m += g.index ? g.index.count : g.attributes.position.count));
  let P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    C = new Uint8Array(n * 3),
    K = list[0]?.[2] ? new Uint8Array(n) : null, // what each part is made of, for the rider's gear
    I = new Uint32Array(m),
    k = new THREE.Color(),
    o = 0,
    q = 0;
  for (let [g, c, kind] of list) {
    let a = g.attributes.position.count;
    K && K.fill(kind || 0, o, o + a);
    (P.set(g.attributes.position.array, o * 3), N.set(g.attributes.normal.array, o * 3), k.set(c));
    let R = Math.round(k.r * 255),
      G3 = Math.round(k.g * 255),
      B = Math.round(k.b * 255);
    // some models carry their own soft shading, which darkens the paint in the corners
    let ao = g.attributes.color;
    for (let i = 0; i < a; i++) {
      let s = ao ? ao.getX(i) : 1;
      ((C[(o + i) * 3] = R * s), (C[(o + i) * 3 + 1] = G3 * s), (C[(o + i) * 3 + 2] = B * s));
    }
    let ix = g.index;
    if (ix) for (let i = 0; i < ix.count; i++) I[q++] = ix.array[i] + o;
    else for (let i = 0; i < a; i++) I[q++] = i + o;
    o += a;
  }
  let G2 = new THREE.BufferGeometry();
  return (
    G2.setAttribute('position', new THREE.BufferAttribute(P, 3)),
    G2.setAttribute('normal', new THREE.BufferAttribute(N, 3)),
    G2.setAttribute('color', new THREE.BufferAttribute(C, 3, !0)),
    K && G2.setAttribute('kind', new THREE.BufferAttribute(K, 1)),
    G2.setIndex(new THREE.BufferAttribute(I, 1)),
    G2
  );
}

/* which set of parts a bike wears: the brand's own, or the electric or classic body */
const styleOf = (L) => (BIKES[L.bike] || BIKES[250]).style || (MAKES[L.make] || MAKES.rk).style;

/* a brand can have its own version of a shared part, named after its style: body4_C is TSURO's engine */
const ownPart = (S, n, st) => (S && S.own?.has(n + '_' + st) ? n + '_' + st : n);

const plateMatrix = () => new THREE.Matrix4().makeTranslation(0, 0.95, 0.39).multiply(new THREE.Matrix4().makeRotationX(-Math.atan2(0.33, 0.61)));

BikeModel.prototype.buildGlb = function (L) {
  let S = ASSETS[this.lod ? 'bike_lo' : 'bike_hi'],
    mk = MAKES[L.make] || MAKES.rk,
    bk = BIKES[L.bike] || BIKES[250],
    g = this.g;
  g.clear();
  let std = (o) =>
      this.lod ? new THREE.MeshStandardMaterial(o) : new THREE.MeshPhysicalMaterial(Object.assign({ clearcoat: 0.64, clearcoatRoughness: 0.18 }, o)),
    M = (this.mats = {
      liv: std({ map: liveryTex(L, this.lod), roughness: 0.32, side: THREE.DoubleSide }),
      metal: new THREE.MeshStandardMaterial({ vertexColors: !0, metalness: 0.85, roughness: 0.33, side: THREE.DoubleSide }),
      dark: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.66, metalness: 0.04, side: THREE.DoubleSide }),
      rim: new THREE.MeshStandardMaterial({
        color: bk.cat === 'r' && L.rim === mk.rim ? '#c9ced3' : L.rim,
        metalness: 0.6,
        roughness: 0.28,
        side: THREE.DoubleSide,
      }),
      tyre: new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.95 }),
      plate: new THREE.MeshStandardMaterial({ map: plateTex(L, this.lod), roughness: 0.4 }),
    }),
    ex = { ti: ['#b7a894', '#a3a6ab', '#26282c'], black: ['#3a3a3c', '#1f1f21', '#8a8d92'], polished: ['#d9dce0', '#e2e5e8', '#55585d'] }[
      L.exhaust
    ] || ['#b7a894', '#a3a6ab', '#26282c'],
    metal = {
      frame: C3(L.frame).getHSL({}).l < 0.12 ? mixHex(L.frame, '#9aa0a8', 0.12) : L.frame,
      alu: '#c8ccd2',
      engine: '#989da2',
      case: '#bfc3c7',
      gold: mk.fork || '#ab8c4d',
      gold2: '#7a5a48',
      steel: '#aeb2b8',
      exh0: ex[0],
      exh1: ex[1],
      exh2: ex[2],
      chain: '#8a7a48',
    },
    dark = { black: '#17181a', rubber: '#0f0f10', seat: L.seat, c1: L.c1, c3: L.c3 },
    put = (into, names) => {
      let me = [],
        da = [];
      for (let n of names.map((q) => ownPart(S, q, styleOf(L))))
        for (let k in S) {
          let [q, m] = k.split('__');
          if (q === n)
            if (metal[m]) me.push([S[k], metal[m]]);
            else if (dark[m]) da.push([S[k], dark[m]]);
            else {
              let o = new THREE.Mesh(S[k], M[m]);
              ((o.castShadow = o.receiveShadow = !0), into.add(o));
            }
        }
      for (let [da2, M2] of [
        [me, M.metal],
        [da, M.dark],
      ]) {
        if (!da2.length) continue;
        let o = new THREE.Mesh(fuse(da2), M2);
        ((o.castShadow = !0), into.add(o));
      }
    },
    body = (this.body = new THREE.Group());
  ((body.position.y = HY), g.add(body));
  let ST = styleOf(L),
    W = bk.sm ? 'S' : '',
    cc = parseInt(bk.code) || 450,
    motor =
      bk.drive === 'e'
        ? ['bodyE']
        : bk.twoStroke
          ? [cc < 200 ? 'body2s' : cc >= 300 ? 'body2b' : 'body2']
          : ['body4', 'mu' + ST];
  (put(body, ['body', 'fr' + ST, 'se' + ST, 's' + ST, ...motor]), (this.rake = Math.atan2(0.33, 0.61)));
  let st = (this.steer = new THREE.Group());
  (st.position.set(0, 0.95, 0.39), (st.rotation.x = -this.rake), body.add(st));
  let tn = (this.turn = new THREE.Group());
  (st.add(tn), put(tn, ['turn', 'nf' + ST]));
  let lo = (this.lower = new THREE.Group());
  (tn.add(lo), put(lo, L.guards ? ['lower', 'guard'] : ['lower']), (this.wf = new THREE.Group()), lo.add(this.wf), put(this.wf, ['wf' + W]));
  let sw = (this.swing = new THREE.Group());
  (sw.position.set(0, 0.46, -0.14),
    body.add(sw),
    (this.sl = Math.hypot(0.6, 0.12)),
    put(sw, ['swing', 'sw' + ST]),
    (this.wr = new THREE.Group()),
    (this.wr.position.z = -this.sl),
    sw.add(this.wr),
    put(this.wr, ['wr' + W]),
    this.lod || (BIKE_DETAIL.wheels(this, bk.sm), BIKE_DETAIL.surface(this)),
    // cast and brushed aluminium reads as pale silver, not chrome
    // and moulded plastic has a soft sheen, not a car's lacquer
    (M.metal.metalness = 0.5),
    (M.metal.roughness = 0.42),
    (M.liv.roughness = 0.44),
    (M.liv.clearcoat = 0.22),
    (M.liv.clearcoatRoughness = 0.36),
    this.pose({
      w: [
        { c: 0.09, spin: 0 },
        { c: 0.09, spin: 0 },
      ],
      delta: 0,
    }));
};

const _x = V3();

const _y = V3();

const _z = V3();

const segM = (a, b, z, m) => (
  _y.copy(b).sub(a).normalize(),
  _z.copy(z).addScaledVector(_y, -z.dot(_y)),
  _z.lengthSq() < 1e-6 && _z.set(0.01, 0.02, 1),
  _z.normalize(),
  _x.crossVectors(_y, _z),
  m.makeBasis(_x, _y, _z).setPosition(a)
);

function boneMats(j, out) {
  let side = V3().copy(j.shL).sub(j.shR).normalize(),
    up = V3().copy(j.neck).sub(j.pel).normalize(),
    fr = V3().crossVectors(side, up).normalize(),
    hs = V3().copy(j.hiL).sub(j.hiR).normalize(),
    km = V3().copy(j.knL).add(j.knR).multiplyScalar(0.5).sub(j.pel).normalize(),
    hu = V3().copy(up).addScaledVector(km, -0.35).normalize(),
    t = V3(),
    p = V3();
  (segM(j.pel, t.copy(j.pel).add(hu), V3().crossVectors(hs, hu), out[0]), segM(j.pel, j.neck, fr, out[1]));
  for (let [i, s] of [
    [0, 'L'],
    [1, 'R'],
  ]) {
    let sh = j['sh' + s],
      el = j['el' + s],
      ha = j['ha' + s],
      hi = j['hi' + s],
      kn = j['kn' + s],
      ft = j['ft' + s];
    (p.copy(el).sub(t.copy(sh).add(ha).multiplyScalar(0.5)),
      segM(sh, el, p, out[2 + i]),
      segM(el, ha, p, out[4 + i]),
      p.copy(kn).sub(t.copy(hi).add(ft).multiplyScalar(0.5)),
      segM(hi, kn, p, out[6 + i]),
      segM(kn, ft, p, out[8 + i]));
  }
  return { fr, up };
}

let RESTINV = null;

RiderModel.prototype.buildGlb = function (L) {
  let S = ASSETS[this.lod ? 'rider_lo' : 'rider_hi'],
    g = this.g;
  (g.clear(), (this.L = L));
  let cloth = (t) => ((t.wrapS = THREE.RepeatWrapping), this.lod
        ? new THREE.MeshStandardMaterial({ map: t, vertexColors: !0, roughness: 0.86, side: THREE.DoubleSide })
        : // light catches the edges of the cloth
          new THREE.MeshPhysicalMaterial({ map: t, vertexColors: !0, roughness: 0.86, side: THREE.DoubleSide, sheen: 0.25, sheenRoughness: 0.45, sheenColor: C3('#8c93a0') })),
    ht = helmetTex(L, this.lod);
  ht.wrapS = THREE.RepeatWrapping;
  let M = (this.mats = {
    jersey: cloth(kitTex(L, 'torso', this.lod)),
    sleeve: cloth(kitTex(L, 'arm', this.lod)),
    pants: cloth(kitTex(L, 'pants', this.lod)),
    hel: this.lod
      ? new THREE.MeshStandardMaterial({ map: ht, vertexColors: !0, roughness: 0.22, side: THREE.DoubleSide })
      : new THREE.MeshPhysicalMaterial({ map: ht, vertexColors: !0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide }),
    hard: new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.5, side: THREE.DoubleSide }),
    lens: new THREE.MeshStandardMaterial({ color: L.lens, roughness: 0.06, metalness: 0.9, side: THREE.DoubleSide }),
  });
  if (!RESTINV) {
    let r = {};
    for (let k in REST) r[k] = V3(...REST[k]);
    ((RESTINV = BONES.map(() => new THREE.Matrix4())), boneMats(r, RESTINV), RESTINV.forEach((m) => m.invert()));
  }
  // under a chest guard only the bottom of the jersey is free to move
  let body = L.chest ? '.0' : '1.',
    C1 = (this.cloth = {
      u: { jSway: { value: V3() }, jWind: { value: V3() }, jFlow: { value: new THREE.Vector4(0, 0, 0, 0) } },
      p: V3(),
      v: V3(),
      a: V3(),
      t: V3(),
      x: V3(),
      y: V3(),
      time: Math.random() * 50,
    });
  looseCloth(M.jersey, C1.u, { J_BODY: body });
  let bones = BONES.map(() => new THREE.Bone());
  this.skel = new THREE.Skeleton(
    bones,
    RESTINV.map((m) => m.clone()),
  );
  for (let m of ['jersey', 'sleeve', 'pants']) {
    let o = new THREE.SkinnedMesh(S['skin__' + m], M[m]);
    if (
      (o.bind(this.skel, new THREE.Matrix4()),
      (o.frustumCulled = !1),
      (o.castShadow = o.receiveShadow = !0),
      g.add(o),
      m === 'jersey' && (this.mBody = o),
      m === 'sleeve')
    ) {
      let u = (this.armCut = { value: 9 });
      looseCloth(M[m], C1.u, { J_ARM: 1 }, (q) => {
        ((q.uniforms.ac = u),
          (q.fragmentShader =
            `uniform float ac;
` +
            q.fragmentShader.replace(
              '#include <map_fragment>',
              `if (vMapUv.y > ac || (ac < 1. && length(vViewPosition) < .40)) discard;
#include <map_fragment>`,
            )));
      });
    }
    // its shadow moves with it
    if (m !== 'pants' && !this.lod) {
      let d = (o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }));
      depthCloth(d, C1.u, m === 'sleeve' ? { J_ARM: 1 } : { J_BODY: body });
      M[m].addEventListener('dispose', () => d.dispose());
    }
  }
  let col = {
      black: '#1a1b1d',
      bootA: L.b1,
      bootB: L.b2,
      bootC: mixHex(L.b1, '#000000', 0.5),
      glove: L.glove,
      gloveJ: L.kit === 'factory' || L.kit === 'pro' ? L.j3 : L.j1,
      j2: L.j2,
      gog: L.gog,
      peak: L.visor,
      metal: '#a9aeb6',
      skin: '#b98262',
      stitch: '#9b9da1',
      collar: L.kit === 'factory' ? L.j3 : L.j2,
    },
    part = (n, into = g) => {
      let l = [];
      for (let k in S) {
        let [q, m] = k.split('__');
        q === n && col[m] && l.push([S[k], col[m], GEAR_KIND[m]]);
      }
      let o = new THREE.Mesh(fuse(l), M.hard);
      return ((o.castShadow = !0), (o.frustumCulled = !1), into.add(o), o);
    };
  ((this.mBtL = part('bt')),
    (this.mBtR = part('bt')),
    (this.mFtL = part('ft')),
    (this.mFtR = part('ft')),
    (this.mHaL = part('haL')),
    (this.mHaR = part('haR')),
    (this.mNeck = part('neck')),
    (this.mBrace = L.brace ? part('brace') : null),
    (this.mChest = L.chest ? part('chest') : null));
  let H = (this.mHead = new THREE.Group());
  (g.add(H), part('head', H));
  for (let [k, m] of [
    ['head__helmet', M.hel],
    ['head__lens', M.lens],
    ['head__strap', (M.strap = new THREE.MeshStandardMaterial({ map: strapTex(L), roughness: 0.89, side: THREE.DoubleSide }))],
  ]) {
    let o = new THREE.Mesh(S[k], m);
    ((o.castShadow = !0), (o.frustumCulled = !1), H.add(o));
  }
  dressRider(this, L);
};

const NECK_BASE = 0.46;
const NECK_STAY = 0.38;
/* how far the helmet can tip on the neck, in degrees: forward and back, to the side, and turned */
const NECK_TIP = { lo: 12, hi: 25, side: 7, turn: 8, soft: 4 };

/* the rider tries to keep the helmet level, but past what a neck allows it goes along with the chest */
function capHead(r, j, up, fr, free) {
  let D = Math.PI / 180,
    { lo, hi, side, turn, soft } = NECK_TIP,
    lim = (v, a, b) => (v > b ? b + soft * Math.tanh((v - b) / soft) : v < a ? a - soft * Math.tanh((a - v) / soft) : v),
    H = r.mHead.quaternion,
    was = H.clone(),
    inv = _q.copy(H).invert(),
    n = V3().copy(j.head).sub(j.pel).addScaledVector(up, -NECK_BASE).normalize().applyQuaternion(inv),
    len = Math.hypot(n.y, n.z),
    p = Math.atan2(n.z, n.y) / D,
    s = Math.atan2(n.x, len) / D,
    p2 = lim(p, lo, hi) * D,
    s2 = lim(s, -side, side) * D,
    to = V3(Math.sin(s2), Math.cos(s2) * Math.cos(p2), Math.cos(s2) * Math.sin(p2));
  // the turn that puts the neck where it may be, seen from the helmet
  H.multiply(_q.setFromUnitVectors(to, n));
  let f = V3().copy(fr).applyQuaternion(_q.copy(H).invert());
  f.addScaledVector(to, -f.dot(to));
  let z = V3(0, 0, 1).addScaledVector(to, -to.z).normalize(),
    x = V3().crossVectors(to, z),
    y = Math.atan2(f.dot(x), f.dot(z)) / D;
  H.multiply(_q.setFromAxisAngle(to, (y - lim(y, -turn, turn)) * D)).normalize().slerp(was, free);
}

RiderModel.prototype.drawGlb = function (b) {
  swingCloth(this, b);
  let j = this.j,
    { fr, up } = boneMats(
      j,
      this.skel.bones.map((q) => q.matrixWorld),
    );
  for (let m of [this.mNeck, this.mBrace, this.mChest]) m && this.seg(m, j.pel, j.neck, fr);
  if (this.mNeck && b) {
    // the neck bends from its base inside the collar and always points up into the helmet
    let n = this.mNeck,
      base = V3().copy(j.pel).addScaledVector(up, NECK_BASE),
      was = V3().copy(up).multiplyScalar(0.18).addScaledVector(fr, 0.044).normalize(), // the way the neck was modelled
      is = V3().copy(j.head).sub(base).normalize(),
      // not all the way: the collar of the shirt stays with the chest
      q = _q.setFromUnitVectors(was, is.lerp(was, NECK_STAY).normalize());
    (n.position.sub(base).applyQuaternion(q).add(base), n.quaternion.premultiply(q));
  }
  for (let s of ['L', 'R']) {
    let el = V3().copy(j['el' + s]),
      ha = j['ha' + s],
      kn = j['kn' + s],
      ft = j['ft' + s],
      to = j['to' + s];
    this.seg(this['mBt' + s], ft, kn, V3().copy(to).sub(ft));
    let fd = V3().copy(to).sub(ft).normalize(),
      sd = V3().crossVectors(V3().copy(kn).sub(ft), fd).normalize(),
      uu = V3().crossVectors(fd, sd),
      F = this['mFt' + s];
    (_m.makeBasis(sd, uu, fd), F.quaternion.setFromRotationMatrix(_m), F.position.copy(ft));
    let v = this['mHa' + s],
      x = V3().copy(ha).sub(el).normalize(),
      y = fr;
    if (this.fd) {
      let b2 = V3().subVectors(j.haL, j.haR).normalize();
      let free = (b && !b.crashed && this.tr && this.tr['off' + s]) || 0,
        x0 = V3().copy(x);
      (x.lerp(this.fd, 0.36), x.addScaledVector(b2, -x.dot(b2)).normalize(), (y = V3().crossVectors(x, b2)));
      // a hand that let go of the bars follows its arm
      free && (x.lerp(x0, free).normalize(), y.lerp(fr, free * 0.6));
    }
    let he = V3().copy(ha).addScaledVector(x, -0.05);
    (this.seg(v, he, _d.copy(he).add(x), y), poseCuff(this, s, v, ha, el));
  }
  let f2 = !this.look,
    f = (this.look ||= V3());
  if (this.fd && b && !b.crashed) {
    let y = b.yaw + (this.hy || 0);
    f.set(Math.sin(y), clamp(b.v.y * 0.02 - 0.1, -0.35, 0.2), Math.cos(y)).normalize();
  } else f.copy(fr);
  let X = b && !b.crashed && this.tr?.m ? this.tr : null,
    way = X ? Math.max(X.k, X.inv) : 0;
  if (way) {
    let l = X.k ? V3().copy(X.look) : V3(0, 0.12, 1);
    f.lerp(l.transformDirection(X.m), way).normalize();
  }
  let u = V3()
      .copy(up)
      .lerp(_d.set(0, 1, 0), 0.75)
      .lerp(way ? _d.copy(X.up).multiplyScalar(X.k ? 1 : 0).add(_a.set(0, X.k ? 0 : 1, 0)).transformDirection(X.m) : _d, way)
      .normalize(),
    r = V3().crossVectors(u, f).normalize();
  (u.crossVectors(f, r),
    _m.makeBasis(r, u, f),
    isFinite(this.mHead.quaternion.x) || this.mHead.quaternion.identity(),
    this.mHead.quaternion.slerp(_q.setFromRotationMatrix(_m), !f2 && b && !b.crashed ? 0.35 : 1),
    // in a trick the head goes where the trick needs it
    b && capHead(this, j, up, fr, X ? smooth(0, 0.2, X.k) : 0),
    u.set(0, 1, 0).applyQuaternion(this.mHead.quaternion),
    f2 || f.set(0, 0, 1).applyQuaternion(this.mHead.quaternion),
    // the chin just clears the collar
    this.mHead.position.copy(j.head).addScaledVector(u, 0.008).addScaledVector(f, -0.004));
};
