/* Scenery: terrain, skies, trees, stadiums, barriers and the garage set */

function terrainMat(r, t, e, n, i, real) {
  let s = new THREE.MeshStandardMaterial({ roughness: 0.9 }),
    a = { snow: 'snow', desert: 'rock', coast: 'sand', quarry: 'rock', stadium: 'mud' }[e] || 'meadow',
    o = e === 'coast' ? 'sand' : 'loam',
    A = {
      tN: noiseTex(),
      tBed: SURF[o],
      tCrust: SURF.mud,
      tField: e === 'stadium' ? trackPaint(i) : SURF[a],
      bNormal: SURF[o + '-n'],
      cNormal: SURF['mud-n'],
      fNormal: SURF[a + '-n'],
      dA: C3(r.dA),
      dB: C3(r.dB),
      gA: C3(r.gA),
      gB: C3(r.gB),
      wet: t ? 1 : 0,
      arena: e === 'stadium' ? 1 : 0,
    };
  return (
    (s.defines = Object.assign({}, n && { SOIL_RELIEF: 1 }, real && { REAL: 1 })),
    (s.onBeforeCompile = (l) => {
      for (let [h, f] of Object.entries(A)) l.uniforms[h] = { value: f };
      let c = 'varying vec3 vM, vWp; varying float vNy, vR;';
      ((l.vertexShader =
        'attribute vec3 aM; attribute float aR; ' +
        c +
        `
` +
        l.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        vM=aM; vR=aR; vWp=position; vNy=normal.y;`,
        )),
        (l.fragmentShader =
          c +
          `
      uniform sampler2D tN, tBed, tCrust, tField, bNormal, cNormal, fNormal;
      uniform vec3 dA, dB, gA, gB;
      uniform float wet, arena;
      ` +
          l.fragmentShader
            .replace(
              '#include <color_fragment>',
              `
        vec2 xz = vWp.xz;
        vec3 broad = texture2D(tN,xz*.011).rgb;
        vec3 mid = texture2D(tN,xz*.072).rgb;
        vec2 uvBed = xz*.25;
        vec2 uvCrust = mat2(.8,.6,-.6,.8)*xz*.153 + .11*broad.bg;
        vec2 uvField = xz*.108;
        vec3 stones = texture2D(tBed,uvBed).rgb;
        vec3 clay = texture2D(tCrust,uvCrust).rgb;
        vec4 field = texture2D(tField,arena>.5 ? vec2(.5)+xz*vec2(1.,-1.)/${(288 * (TRACKS[i]?.grow || 1)).toFixed(1)} : uvField);
        vec3 grass = field.rgb;
        #ifdef REAL
          // the same grass picture at two sizes and angles, and softer far away, so it never looks like tiles
          float farAway = smoothstep(28.,150.,length(vViewPosition));
          vec3 wide = texture2D(tField,mat2(.6,.8,-.8,.6)*xz*.041+broad.rg*.08).rgb;
          vec3 calm = texture2D(tField,uvField*.13,3.).rgb;
          grass = mix(mix(grass,wide,.28+.44*mid.g),mix(vec3(dot(calm,vec3(.33))),calm,.6),farAway*.86);
        #endif
        float trk = smoothstep(.21,.78,vM.x+(mid.g-.5)*.6+(broad.b-.5)*.36);
        // vM.y follows the surveyed centreline around each berm. Two packed lines,
        // tender shoulders, and short wandering grooves, broken up by the churn layer.
        float lateral = vM.y + .46*(broad.g-.5) + .095*(mid.b-.5);
        float channel = texture2D(tN,vec2(lateral*.063,dot(xz,vec2(.0023,.0016)))).g;
        float teeth = texture2D(tN,vec2(lateral*.099+.26,dot(xz,vec2(-.0014,.0021)))).r;
        float wear = clamp(vM.z + max(0.,-vR)*.73,0.,1.);
        float pack = clamp(.56 + .62*(broad.b-.5) + .4*(mid.g-.5) + wear*.5 - max(0.,vR)*.6,0.,1.);
        float mixSoil = smoothstep(.12,.95,pack + .24*(clay.r-.5) + wet*.24);
        float lane = arena>.5 ? smoothstep(18.5,20.,vM.x) : 1.;
        float groove = (.62*channel+.38*teeth-.5)*(1.-wear*.47)*lane;
        float furrow = smoothstep(.04,.26,-groove);
        vec3 pigment = mix(dB,dA,clamp(pack*.91+furrow*.33+.18*(mid.b-.5),0.,1.));
        vec3 tooth = mix(stones,clay,mixSoil)*2.;
        vec3 dirt = pigment*pow(max(tooth,vec3(.03)),vec3(1.22));
        dirt *= (1. + 1.25*groove - .22*furrow) * (1. - wear*.41 + .35*max(vR,0.));
        dirt *= .77 + .45*mid.b;
        vec3 turf = mix(gA,gB,clamp(broad.b*1.25+mid.b*.6-.48,0.,1.))*pow(max(grass*2.,vec3(.02)),vec3(1.5));
        turf = mix(turf,mix(dA,gA,.36)*clay*1.8,1.-smoothstep(.68,.9,vNy));
        #ifdef REAL
          // dry, bleached patches in the grass, and pale loose soil where the track ends and nobody rides
          vec3 dry = texture2D(tN,xz*.0043+.3).rgb;
          turf = mix(turf,mix(gB,dB,.42)*(.55+grass*1.05),smoothstep(.47,.72,dry.b*.62+mid.b*.38)*.72);
          float loose = 1.-smoothstep(.72,.995,vM.x+(mid.g-.5)*.1);
          dirt = mix(dirt,dB*(.55+.85*stones*1.15)*(.86+.3*mid.b),loose*.72*(1.-wet*.6));
          // the middle is watered and stays darker
          dirt *= mix(1.,.8+.3*broad.r,(1.-loose)*.75);
        #endif
        float edge = vM.x-20.;
        if(arena>.5) {
          trk=1.;
          float line = (1.-smoothstep(.08,.15,abs(edge-.32)))*smoothstep(.16,.48,stones.g)*(1.-vM.z*.74);
          dirt = mix(dirt,vec3(.84,.81,.7),line*.92);
          dirt *= mix(.56,1.,smoothstep(-1.5,1.,edge));
          dirt *= .90+.17*sin(xz.x*.14)*sin(xz.y*.127);
          float paint=field.a * (1.-smoothstep(-2.,-1.,edge)) * smoothstep(.12,.64,stones.r+.24*mid.g);
          dirt=mix(dirt,field.rgb*(.35+.54*clay.g),paint*.87);
        }
        float puddle = wet * (1.-smoothstep(.31,.51,mid.b*.45+broad.b*.55+.13*(stones.g-.5)-wear*.11))
                        * trk * smoothstep(.95,.999,vNy);
        diffuseColor.rgb=mix(turf,dirt,trk)*(1.-wet*.28)*(1.-puddle*.35);
      `,
            )
            .replace(
              '#include <roughnessmap_fragment>',
              `
        float roughnessFactor=mix(.95,mix(.84,.54,wet)-wear*.12+(tooth.g-.95)*.09,trk);
        roughnessFactor=mix(roughnessFactor,.095,puddle);
      `,
            )
            .replace(
              '#include <normal_fragment_maps>',
              `
        #ifdef SOIL_RELIEF
        vec2 clayN=mat2(.8,-.6,.6,.8)*(texture2D(cNormal,uvCrust).rg-.5);
        vec2 soilN=mix(texture2D(bNormal,uvBed).rg-.5,clayN,mixSoil);
        vec2 micro=mix((texture2D(fNormal,uvField).rg-.5)*1.55,soilN*2.32,trk);
        vec3 dpdx=dFdx(-vViewPosition), dpdy=dFdy(-vViewPosition);
        vec3 tx=cross(dpdy,normal), ty=cross(normal,dpdx);
        float det=dot(dpdx,tx);
        float rib=(groove-.22*furrow)*.036;
        vec3 perturb=(tx*dFdx(rib)+ty*dFdy(rib))*sign(det)/max(abs(det),1.e-8);
        vec3 bump=mat3(viewMatrix)*vec3(micro.x,0.,micro.y)-clamp(perturb,vec3(-.5),vec3(.5))*trk;
        normal=normalize(normal+bump*(1.-.98*puddle)*(1.-smoothstep(25.,105.,length(vViewPosition))));
        #endif
      `,
            )));
    }),
    s
  );
}

function dirtMaterial(r, t, e) {
  for (let n of [SURF.loam, SURF.mud])
    n.anisotropy !== 1 && ((n.anisotropy = 1), (n.minFilter = THREE.LinearMipmapNearestFilter), (n.needsUpdate = !0));
  return new THREE.ShaderMaterial({
    uniforms: {
      dirt: { value: C3(r.dB).lerp(C3(r.dA), t ? 0.66 : 0.38) },
      grass: { value: C3(r.gB) },
      haze: { value: C3(r.fog).convertLinearToSRGB() },
      clay: { value: SURF[t ? 'mud' : 'loam'] },
      grain: { value: SURF.mud },
      fade: { value: e === 'stadium' ? r.fogR : [38, 102] },
      stadium: { value: e === 'stadium' ? 1 : 0 },
    },
    vertexShader: `attribute vec3 aM;
      varying vec3 ground,wear;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        ground=vec3(position.xz,-p.z);
        wear=vec3(aM.x,aM.y,.6+max(0.,dot(normal,normalize(vec3(.45,1.,.3))))*.76-aM.z*.23);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `varying vec3 ground,wear;
      uniform vec3 dirt,grass,haze;
      uniform sampler2D clay,grain;
      uniform vec2 fade;
      uniform float stadium;
      void main(){
        float track=max(stadium,smoothstep(.13,.83,wear.x));
        float soil=texture2D(clay,ground.xy*.24).r;
        float grit=texture2D(grain,mat2(.8,.6,-.6,.8)*ground.xy*.37).g;
        float line=stadium*(1.-smoothstep(.06,.15,abs(wear.x-20.32)))*smoothstep(.1,.46,soil);
        float rut=1.-.34*pow(abs(sin(wear.y*1.8+grit*.47)),10.);
        vec3 base=mix(grass,dirt*rut,track);
        vec3 color=base*wear.z*(.06+soil*1.24+grit*.8);
        color*=1.-stadium*.38*(1.-smoothstep(18.5,21.,wear.x));
        color=mix(color,vec3(.78,.75,.65),line*.85);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // the haze goes on last, the same way it does on everything else, so far away things match the ground
        gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,smoothstep(fade.x,fade.y,ground.z));
      }`,
  });
}

const V3 = (c = 0, t = 0, e = 0) => new THREE.Vector3(c, t, e);

const C3 = (THREE2) => new THREE.Color(THREE2);

const canvas = (w, h, fn) => {
  let c = document.createElement('canvas');
  return ((c.width = w), (c.height = h), fn(c.getContext('2d'), w, h), c);
};

const tex = (c, srgb = !0) => {
  let t = new THREE.CanvasTexture(c);
  return (srgb && (t.colorSpace = THREE.SRGBColorSpace), (t.anisotropy = 8), t);
};

const SPONSORS = [
  ['KLODDERS', '#d7182a', '#fff'],
  ['KNOBBY JACK', '#111', '#f4f1ea'],
  ['TORQUE LAB', '#f4f1ea', '#111'],
  ['BRAAP FUEL', '#1a5fd0', '#fff'],
  ['GRUDWICK', '#f2c500', '#111'],
  ['CASE & SEND', '#0d7a4a', '#fff'],
  ['VOLTIBB', '#fff', '#d7182a'],
  ['BIG AIR CO', '#e8590c', '#fff'],
];

function bake(parts, colored = !0) {
  let n = 0,
    gs = parts.map(([g, c, m]) => {
      let q = g.index ? g.toNonIndexed() : g;
      return (
        m && (q === g && (q = g.clone()), q.applyMatrix4(m)),
        q.attributes.normal || q.computeVertexNormals(),
        (n += q.attributes.position.count),
        [q, c]
      );
    }),
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    U = new Float32Array(n * 2),
    C = new Float32Array(n * 3),
    o = 0,
    k = new THREE.Color();
  for (let [g, c] of gs) {
    let m = g.attributes.position.count;
    if (
      (P.set(g.attributes.position.array, o * 3),
      N.set(g.attributes.normal.array, o * 3),
      g.attributes.uv && U.set(g.attributes.uv.array, o * 2),
      g.attributes.color)
    )
      C.set(g.attributes.color.array, o * 3);
    else {
      k.set(c || '#fff');
      for (let i = 0; i < m; i++) ((C[(o + i) * 3] = k.r), (C[(o + i) * 3 + 1] = k.g), (C[(o + i) * 3 + 2] = k.b));
    }
    o += m;
  }
  let G2 = new THREE.BufferGeometry();
  return (
    G2.setAttribute('position', new THREE.BufferAttribute(P, 3)),
    G2.setAttribute('normal', new THREE.BufferAttribute(N, 3)),
    G2.setAttribute('uv', new THREE.BufferAttribute(U, 2)),
    colored && G2.setAttribute('color', new THREE.BufferAttribute(C, 3)),
    G2
  );
}

const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(
    V3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    typeof s == 'number' ? V3(s, s, s) : V3(...s),
  );

let NOISE;

function noiseTex() {
  if (NOISE) return NOISE;
  let S = 256,
    d = new Uint8Array(S * S * 4),
    tn = (x, y, f, s) => {
      let X = (x / S) * f,
        Y = (y / S) * f,
        a = Math.floor(X),
        b = Math.floor(Y),
        u = X - a,
        v = Y - b,
        w = u * u * (3 - 2 * u),
        q = v * v * (3 - 2 * v),
        h = (i, j) => hash2((i + f) % f, (j + f) % f, s);
      return lerp(lerp(h(a, b), h(a + 1, b), w), lerp(h(a, b + 1), h(a + 1, b + 1), w), q);
    };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let i = (y * S + x) * 4;
      ((d[i] = 255 * (tn(x, y, 128, 1) * 0.5 + tn(x, y, 64, 2) * 0.5)),
        (d[i + 1] = 255 * (tn(x, y, 32, 3) * 0.45 + tn(x, y, 64, 4) * 0.35 + tn(x, y, 16, 5) * 0.2)),
        (d[i + 2] = 255 * (tn(x, y, 4, 6) * 0.5 + tn(x, y, 8, 7) * 0.3 + tn(x, y, 16, 8) * 0.2)),
        (d[i + 3] = 255));
    }
  return (
    (NOISE = new THREE.DataTexture(d, S, S)),
    (NOISE.wrapS = NOISE.wrapT = THREE.RepeatWrapping),
    (NOISE.magFilter = THREE.LinearFilter),
    (NOISE.minFilter = THREE.LinearMipmapLinearFilter),
    (NOISE.generateMipmaps = !0),
    (NOISE.anisotropy = 8),
    (NOISE.needsUpdate = !0),
    NOISE
  );
}

function leafTex(snow) {
  let c = canvas(1024, 512, (c2, w, h) => {
      let R = rng(12);
      c2.clearRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) {
        let a = R() * 6.283,
          d2 = Math.sqrt(R()) * 218,
          x2 = 256 + Math.cos(a) * d2,
          y = 256 + Math.sin(a) * d2 * 0.92,
          l = R(),
          s = 9 + R() * 12;
        (vnoise(x2 * 0.022, y * 0.022, 5) < 0.34 && d2 > 90) ||
          ((c2.fillStyle = `hsl(${78 + l * 26},${38 + R() * 18}%,${17 + l * 25}%)`),
          c2.beginPath(),
          c2.ellipse(x2, y, s, s * 0.5, R() * 6.3, 0, 7),
          c2.fill());
      }
      (drawConifer(c2, R, snow), (c2.fillStyle = '#4b3a2b'), c2.fillRect(0, 480, 512, 32));
      for (let i = 0; i < 260; i++)
        ((c2.fillStyle = `rgba(${R() < 0.5 ? '20,14,9' : '120,96,72'},.4)`), c2.fillRect(R() * 512, 480 + R() * 32, 2 + R() * 14, 2));
    }),
    x = c.getContext('2d'),
    im = x.getImageData(0, 0, 1024, 512),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) d[i + 3] < 8 && ((d[i] = snow ? 170 : 40), (d[i + 1] = snow ? 185 : 58), (d[i + 2] = snow ? 200 : 26));
  return (x.putImageData(im, 0, 0), tex(c));
}

function cards(list, trunk) {
  let P = [],
    N = [],
    U = [],
    I = [];
  for (let [c, r, u, uv, o] of list) {
    let b = P.length / 3;
    for (let [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      let p = V3().copy(c).addScaledVector(r, i).addScaledVector(u, j),
        n = V3().copy(p).sub(o).normalize();
      ((n.y += 0.35),
        n.normalize(),
        P.push(p.x, p.y, p.z),
        N.push(n.x, n.y, n.z),
        U.push(lerp(uv[0], uv[2], (i + 1) / 2), lerp(uv[1], uv[3], (j + 1) / 2)));
    }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  let g = new THREE.BufferGeometry();
  (g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)),
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)),
    g.setIndex(I));
  for (let [t] of trunk) {
    let u = t.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, 0.02 + u.getX(i) * 0.4, 8e-3 + u.getY(i) * 0.045);
  }
  return bake([[g], ...trunk.map(([t, m]) => [t, null, m])], !1);
}

const LEAF = [5e-3, 0.07, 0.495, 0.995];

const BOUGH = [0.505, 0.07, 0.995, 0.985];

function pineGeo(R) {
  let L = [],
    O = V3(0, 5.2, 0);
  for (let i = 0; i < 30; i++) {
    let y = 1 - ((i + 0.5) / 30) * 1.72,
      r = Math.sqrt(Math.max(0, 1 - y * y)),
      a = i * 2.39996,
      d = V3(Math.cos(a) * r, y * 0.82, Math.sin(a) * r),
      c = V3()
        .copy(O)
        .addScaledVector(d, 1.9 + R() * 0.55),
      t = V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(),
      x = V3().crossVectors(d, t).normalize(),
      u = V3().crossVectors(x, V3().copy(d).addScaledVector(t, 0.7).normalize()).normalize(),
      s = 1.15 + R() * 0.55;
    L.push([c, x.multiplyScalar(s), u.multiplyScalar(s), LEAF, O]);
  }
  return cards(L, [
    [new THREE.CylinderGeometry(0.16, 0.3, 4.4, 7), M4(0, 2, 0)],
    [new THREE.CylinderGeometry(0.06, 0.13, 2.6, 5), M4(0.7, 4.3, 0.2, 0, 0, -0.6)],
    [new THREE.CylinderGeometry(0.06, 0.13, 2.4, 5), M4(-0.6, 4.2, -0.3, 0.3, 0, 0.6)],
  ]);
}

function bushGeo(R) {
  let L = [],
    O = V3(0, 0.4, 0);
  for (let i = 0; i < 9; i++) {
    let a = i * 2.4,
      d = V3(Math.cos(a) * 0.55, 0.5 + R() * 0.35, Math.sin(a) * 0.55),
      s = 0.55 + R() * 0.3;
    L.push([d, V3(-Math.sin(a) * s, 0, Math.cos(a) * s), V3(-Math.cos(a) * s * 0.3, s, -Math.sin(a) * s * 0.3), LEAF, O]);
  }
  return cards(L, []);
}

const LOOKS = {
  clover: {
    dA: '#4b2f1d',
    dB: '#a87a4e',
    gA: '#44561f',
    gB: '#7f8440',
    fog: '#c6d5e0',
    fogR: [110, 860],
    sun: '#fff1d6',
    sunI: 3.4,
    hemi: ['#a9caee', '#6d6a3c', 1],
    dir: [-0.55, 0.55, 0.6],
    top: '#1f58a8',
    mid: '#6ea3d8',
    low: '#d5e4ee',
  },
  freestyle: {
    dA: '#6a3a20',
    dB: '#bd7c4a',
    gA: '#b98352',
    gB: '#d6a878',
    fog: '#f0cfa8',
    fogR: [170, 1000],
    sun: '#ffd08e',
    sunI: 3.5,
    hemi: ['#a4bfe6', '#8a6440', 0.95],
    dir: [0.6, 0.4, 0.62],
    top: '#24559f',
    mid: '#86add9',
    low: '#ffd6a4',
  },
  compound: {
    dA: '#5c3521',
    dB: '#ae6d42',
    gA: '#56822c',
    gB: '#93ab45',
    fog: '#e6cfb2',
    fogR: [150, 950],
    sun: '#ffd49a',
    sunI: 3.4,
    hemi: ['#a8c2e4', '#75643a', 0.95],
    dir: [0.68, 0.34, -0.5],
    top: '#2b62ab',
    mid: '#8db4dc',
    low: '#ffdcae',
  },
  frost: {
    dA: '#5e4838',
    dB: '#b9a998',
    gA: '#dfe8f1',
    gB: '#fafcff',
    fog: '#d6e2ec',
    fogR: [90, 700],
    sun: '#fff4e2',
    sunI: 2.7,
    hemi: ['#bcd4ee', '#a9b4c2', 1.1],
    dir: [0.5, 0.42, 0.6],
    top: '#3a78bd',
    mid: '#96bfe2',
    low: '#e9f0f5',
  },
  colossus: {
    dA: '#402116',
    dB: '#945939',
    gA: '#4a382a',
    gB: '#5e4836',
    fog: '#0b0f1a',
    fogR: [120, 560],
    sun: '#f4f7ff',
    sunI: 3.5,
    hemi: ['#b9c9ee', '#6f584a', 2.2],
    dir: [-0.3, 1, 0.3],
    top: '#060a18',
    mid: '#0f1830',
    low: '#1b2747',
  },
  dunes: {
    dA: '#c39a66',
    dB: '#e2c391',
    gA: '#dcc193',
    gB: '#c9b878',
    fog: '#f0d3b4',
    fogR: [160, 1e3],
    sun: '#ffd9a6',
    sunI: 3.2,
    hemi: ['#a9cdee', '#c8a878', 0.95],
    dir: [0.72, 0.42, 0.5],
    top: '#2a76c4',
    mid: '#8fc0e4',
    low: '#ffdcb4',
  },
  quarry: {
    dA: '#8d7560',
    dB: '#b39a80',
    gA: '#a29a8e',
    gB: '#c2baac',
    fog: '#cfd6da',
    fogR: [170, 950],
    sun: '#fff3df',
    sunI: 3.3,
    hemi: ['#b6d0ea', '#8f8578', 1],
    dir: [-0.5, 0.7, -0.5],
    top: '#2f73c0',
    mid: '#93bfe2',
    low: '#e6ebec',
  },
  arena: {
    dA: '#492a1b',
    dB: '#a3643d',
    gA: '#54402f',
    gB: '#5e4836',
    fog: '#0b0d12',
    fogR: [90, 420],
    sun: '#fff4e0',
    sunI: 3.4,
    hemi: ['#b9c6e4', '#7a5f4a', 2.1],
    dir: [0.35, 1, -0.25],
    top: '#070b16',
    mid: '#101728',
    low: '#1c2438',
  },
  mesa: {
    dA: '#8a4526',
    dB: '#cf8f5e',
    gA: '#b07a4d',
    gB: '#9a8f5c',
    fog: '#d9c3a8',
    fogR: [160, 1100],
    sun: '#ffe2b8',
    sunI: 3.3,
    hemi: ['#a8c8ee', '#a8744c', 0.95],
    dir: [-0.62, 0.62, 0.5],
    top: '#2f6fbd',
    mid: '#86b4dd',
    low: '#ecd7b8',
  },
  timber: {
    dA: '#341e13',
    dB: '#835030',
    gA: '#3f5a25',
    gB: '#66803a',
    fog: '#b9c9d0',
    fogR: [80, 560],
    sun: '#fff0d2',
    sunI: 2.9,
    hemi: ['#b4cfe6', '#3e4a2c', 1],
    dir: [0.55, 0.6, 0.58],
    top: '#3a7cc2',
    mid: '#9cc3e2',
    low: '#e6ebe6',
  },
};

class World {
  constructor(track, rain, q, C32, m = !1) {
    ((this.software = m), (this.scenery = []), (this.t = track), (this.q = q), (this.rain = rain));
    let L = (this.L = Object.assign({}, LOOKS[track.id]));
    ((this.g = new THREE.Group()),
      (this.obst = []),
      (this.anim = []),
      (this.night = !!track.def.night),
      rain &&
        !this.night &&
        ((L.top = '#6f7c87'),
        (L.mid = '#8b979f'),
        (L.low = '#a3abaf'),
        (L.fog = '#98a1a6'),
        (L.fogR = [30, 330]),
        (L.sunI = 1.1),
        (L.sun = '#e4ecf2'),
        (L.hemi = ['#c2ced8', '#5c5348', 1.7])),
      (this.fog = new THREE.Fog(L.fog, ...(this.software && !this.night ? [38, 102] : L.fogR))),
      this.sky(C32));
    let s = (this.sun = new THREE.DirectionalLight(L.sun, L.sunI));
    ((this.dir = V3(...L.dir).normalize()), (s.castShadow = q > 0));
    let sz = q > 1 ? 2048 : 1024,
      R = 21;
    (s.shadow.mapSize.set(sz, sz),
      Object.assign(s.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 190 }),
      (s.shadow.bias = -4e-4),
      (s.shadow.normalBias = 0.018),
      this.g.add(s, s.target, new THREE.HemisphereLight(...L.hemi)),
      (this.soft = { stadium: 2.6, desert: 3.4, coast: 3.4, quarry: 3.6 }[track.def.env] || (track.def.real ? 8.5 : 5.6)),
      this.terrain(),
      this.props(),
      rain && this.rainFx());
  }
  sky(renderer) {
    let L = this.L,
      m = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: !1,
        fog: !1,
        uniforms: {
          a: { value: C3(L.top) },
          b: { value: C3(L.mid) },
          c: { value: C3(L.low) },
          sd: { value: V3(...L.dir).normalize() },
          sc: { value: C3(L.sun) },
          alpine: { value: ['meadow', 'forest', 'snow'].includes(this.t.def.env) && (!this.t.def.real || this.t.def.env === 'snow') ? 1 : 0 },
          peaks: { value: SURF.alps },
          panorama: { value: SURF.sky },
          tN: { value: noiseTex() },
          cl: { value: this.night ? 0 : this.rain ? 1 : 0.55 },
          sn: { value: this.night || this.rain ? 0 : 1 },
          /* without a graphics card the ground stops at 112 m: haze stands in for the rest of it */
          low: { value: this.software && !this.night ? 1 : 0 },
          haze: { value: C3(L.fog).convertLinearToSRGB() },
        },
        vertexShader:
          'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
        fragmentShader: `
varying vec3 d;
uniform vec3 a,b,c,sd,sc;
uniform sampler2D tN, panorama, peaks;uniform float alpine;
uniform float cl,sn,low;uniform vec3 haze;
void main(){
  vec3 r=normalize(d);
  float h=max(r.y,0.);
  vec3 k=mix(c,b,smoothstep(0.,.18,h));
  k=mix(k,a,smoothstep(.12,.72,h));
  float s=max(dot(r,sd),0.);
  if(cl>0.){
    float angle=atan(r.z,r.x)-atan(sd.z,sd.x);
    float turn=.594+angle*.159155, turn2=fract(turn);
    /* the angle jumps where the circle closes, and that showed as a thin line in the sky */
    vec2 uv=vec2(fwidth(turn)<=fwidth(turn2)?turn:turn2,atan(h,length(r.xz))*.63662);
    vec3 photo=texture2D(panorama,uv).rgb;
    if(alpine>.5){
      vec3 valley=texture2D(peaks,vec2(uv.x,.157+uv.y*.75)).rgb;
      float mountain=1.-smoothstep(.12,.23,valley.b-valley.r);
      float blend=1.-smoothstep(.21,.32,uv.y);
      vec3 land=mix(valley,vec3(.49,.65,.85),.105);
      photo=mix(photo,land,blend*mix(.63,1.,mountain));
    }
    float lum=dot(photo,vec3(.21,.72,.07));
    vec3 exposure=mix(mix(b,c,.5)*(.36+lum*1.9),photo*vec3(.85,1.16,1.48)+k*.13,sn);
    k=mix(k,exposure,smoothstep(.0,.054,h));
    k+=sc*sn*(pow(s,2900.)*15.+pow(s,44.)*.34+pow(s,5.)*.12);
  }else{
    vec2 p=r.xz/(.2+h);
    k+=vec3(.023,.032,.062)*texture2D(tN,p*.15).b*(1.-h);
  }
  gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
  if(low>.5) gl_FragColor.rgb=mix(haze,gl_FragColor.rgb,smoothstep(.04,.1,r.y));
}`,
      });
    ((this.dome = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), m)),
      (this.dome.frustumCulled = !1),
      (this.dome.renderOrder = this.software ? 99 : -1));
    let sc = new THREE.Scene(),
      d2 = this.dome.clone();
    if ((sc.add(d2), this.night)) {
      let e = new THREE.MeshBasicMaterial({ color: C3('#fff').multiplyScalar(9) });
      for (let i = 0; i < 8; i++) {
        let b = new THREE.Mesh(new THREE.BoxGeometry(60, 16, 60), e);
        (b.position.set(Math.cos(i * 0.785) * 230, 210, Math.sin(i * 0.785) * 230), sc.add(b));
      }
      let f = new THREE.Mesh(new THREE.BoxGeometry(900, 1, 900), new THREE.MeshBasicMaterial({ color: '#3a2a1e' }));
      ((f.position.y = -60), sc.add(f));
    }
    if (!this.software) {
      let p = new THREE.PMREMGenerator(renderer);
      ((this.reflection = p.fromScene(sc, 0.02)), (this.env = this.reflection.texture), p.dispose());
    }
    this.g.add(this.dome);
  }
  terrain() {
    let t = this.t,
      m = (this.mat = this.software ? dirtMaterial(this.L, this.rain, t.def.env) : terrainMat(this.L, this.rain, t.def.env, this.q, t.id, t.def.real)),
      nx = Math.floor((t.nx - 1) / CH),
      nz = Math.floor((t.nz - 1) / CH);
    ((this.chunks = /* @__PURE__ */ new Map()), (this.idx = {}));
    for (let b = 0; b < nz; b++)
      for (let a = 0; a < nx; a++) {
        let min = 99;
        for (let j = 0; j <= CH; j += 2)
          for (let i = 0; i <= CH; i += 2) {
            let q = (b * CH + j) * t.nx + a * CH + i,
              u = t.D?.[q] > 0.01 ? 0 : Math.abs(t.U[q]);
            u < min && (min = u);
          }
        let step = min < 10 ? (this.q === 0 ? 2 : 1) : this.q < 2 ? 5 : min < 90 ? 2 : 5,
          n = CH / step + 1,
          tot = n * n + 4 * n,
          g = new THREE.BufferGeometry();
        (g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tot * 3), 3)),
          g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(tot * 3), 3)),
          g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(tot * 3), 3)),
          g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(tot), 1)),
          g.setIndex(this.index(n)));
        let c = { a, b, step, n, mesh: new THREE.Mesh(g, m) };
        ((c.mesh.receiveShadow = !0), this.fill(c), g.computeBoundingSphere(), this.g.add(c.mesh), this.chunks.set(b * 1e3 + a, c));
      }
    if (((t.dirty = /* @__PURE__ */ new Set()), !this.night)) {
      let X = t.def.size[0] / 2,
        Z = t.def.size[1] / 2,
        seg = 740,
        rings = [0, 10, 40, 80, 130, 180, 220, 260, 310, 370, 420, 480],
        pos = [],
        ix = [],
        aM = [],
        red = t.def.env === 'desert',
        coast = t.def.env === 'coast',
        quarry = t.def.env === 'quarry';
      for (let r = 0; r < rings.length; r++)
        for (let i = 0; i <= seg; i++) {
          let an = (i / seg) * Math.PI * 2,
            cx = Math.cos(an),
            sz = Math.sin(an),
            k = 1 / Math.max(Math.abs(cx) / X, Math.abs(sz) / Z),
            x = cx * (k + rings[r]),
            z = sz * (k + rings[r]),
            h = r ? t.nat(x, z) : t.h(x, z) - 0.02,
            d = smooth(60, 420, rings[r]);
          if (red) {
            let p = vnoise(cx * 5 + 9, sz * 5 + 9, 4);
            h += d * (18 + smooth(0.5, 0.56, p) * 62 + smooth(0.7, 0.74, p) * 26);
          } else
            coast
              ? (h += d * (1 - smooth(-0.25, 0.25, sz)) * (14 + fbm(cx * 4, sz * 4, 6) * 40))
              : quarry
                ? (h += d * (Math.floor(1 + fbm(cx * 3 + 5, sz * 3 + 5, 6) * 7) * 17))
                : (h += d * (t.def.env === 'meadow' ? 6 + fbm(cx * 6 + 5, sz * 6 + 5, 7) * 46 : 18 + fbm(cx * 3 + 5, sz * 3 + 5, 6) * 58));
          ((h += d * (fbm(x * 0.016, z * 0.016, 4) - 0.5) * (coast ? 0 : 48)), pos.push(x, h, z), aM.push(red ? smooth(0.02, 0.3, d) : 0, 0, 0));
        }
      for (let r = 0; r < rings.length - 1; r++)
        for (let i = 0; i < seg; i++) {
          let a = r * (seg + 1) + i,
            b = a + seg + 1;
          ix.push(a, a + 1, b, b, a + 1, b + 1);
        }
      let g = new THREE.BufferGeometry();
      (g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)),
        g.setAttribute('aM', new THREE.Float32BufferAttribute(aM, 3)),
        g.setAttribute('aR', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)),
        g.setIndex(ix),
        g.computeVertexNormals());
      let e = new THREE.Mesh(g, m);
      ((e.frustumCulled = !1), this.g.add(e));
    }
  }
  index(n) {
    if (this.idx[n]) return this.idx[n];
    let ix = [],
      N = n * n;
    for (let j = 0; j < n - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        let a = j * n + i,
          b = a + 1,
          c = a + n,
          d = c + 1;
        ix.push(a, c, b, b, c, d);
      }
    let edge = [(i) => i, (i) => (n - 1) * n + i, (i) => i * n, (i) => i * n + n - 1];
    for (let e = 0; e < 4; e++)
      for (let i = 0; i < n - 1; i++) {
        let a = edge[e](i),
          b = edge[e](i + 1),
          c = N + e * n + i,
          d = c + 1;
        e === 0 || e === 3 ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d);
      }
    return (this.idx[n] = new THREE.BufferAttribute(new Uint16Array(ix), 1));
  }
  fill(c) {
    let t = this.t,
      { n, step } = c,
      P = c.mesh.geometry.attributes.position.array,
      N = c.mesh.geometry.attributes.normal.array,
      A = c.mesh.geometry.attributes.aM.array,
      H = t.H,
      W = t.nx,
      Q = c.mesh.geometry.attributes.aR.array,
      v = 0,
      put = (gi2, gj2, dy) => {
        let k = gj2 * W + gi2,
          l = H[k - (gi2 > 0 ? 1 : 0)],
          r = H[k + (gi2 < W - 1 ? 1 : 0)],
          d = H[k - (gj2 > 0 ? W : 0)],
          u = H[k + (gj2 < t.nz - 1 ? W : 0)],
          dx = (r - l) / (2 * CELL),
          dz = (u - d) / (2 * CELL),
          q = 1 / Math.sqrt(1 + dx * dx + dz * dz),
          o = v * 3;
        ((P[o] = gi2 * CELL + t.x0), (P[o + 1] = H[k] - dy), (P[o + 2] = gj2 * CELL + t.z0), (N[o] = -dx * q), (N[o + 1] = q), (N[o + 2] = -dz * q));
        /* on real maps the dirt runs out wide in some places and stops short in others */
        let soft = t.def.real ? (t.def.env === 'snow' ? 1.6 : 4) + (t.def.env === 'snow' ? 5 : 13) * smooth(0.3, 0.75, vnoise(P[o] * 0.024, P[o + 2] * 0.024, 91)) : this.soft,
          uu = t.U[k],
          s = t.S[k],
          w = s < 0 ? 0 : t.W[t.ix(s)];
        if (
          ((A[o] = this.night
            ? s < 0
              ? 1
              : 20 + w - Math.abs(uu)
            : Math.max(s < 0 ? 0 : 1 - smooth(w + 0.2, w + soft, Math.abs(uu)), t.D ? t.D[k] : 0, t.P ? t.P[k] * 0.62 : 0)),
          (A[o + 1] = t.D && t.D[k] > 0.01 && Math.abs(uu) > w + 3 ? P[o] : uu),
          (A[o + 2] = t.wear[k]),
          s >= 0)
        ) {
          let b = t.bank[t.ix(s)];
          Q[v] = Math.abs(b) > 0.02 ? Math.abs(b) * t.tint((uu * Math.sign(b)) / w) : 0;
          t.E && (Q[v] = clamp(Q[v] * 0.55 + t.E[k] * 6.5, -1, 0.7));
        }
        v++;
      },
      gi = c.a * CH,
      gj = c.b * CH;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) put(gi + i * step, gj + j * step, 0);
    for (let i = 0; i < n; i++) put(gi + i * step, gj, 0.8);
    for (let i = 0; i < n; i++) put(gi + i * step, gj + CH, 0.8);
    for (let i = 0; i < n; i++) put(gi, gj + i * step, 0.8);
    for (let i = 0; i < n; i++) put(gi + CH, gj + i * step, 0.8);
  }
  refresh(max = 2) {
    for (let k of this.t.dirty) {
      this.t.dirty.delete(k);
      let c = this.chunks.get(k);
      if (c) {
        this.fill(c);
        for (let a of ['position', 'normal', 'aM']) c.mesh.geometry.attributes[a].needsUpdate = !0;
        if (--max <= 0) break;
      }
    }
  }
  free(x, z, m) {
    if (this.t.D && this.nearRamp(x, z, m)) return !1;
    let o = this.t.locate(x, z, {});
    return o.s < 0 || Math.abs(o.u) > o.w + m;
  }
  nearRamp(x, z, m) {
    let t = this.t;
    for (let [a, b] of [
      [0, 0],
      [m, 0],
      [-m, 0],
      [0, m],
      [0, -m],
    ])
      if (t.D[t.cell(x + a, z + b)] > 0.02) return !0;
    return !1;
  }
  props() {
    let t = this.t,
      R = rng(t.def.seed * 7 + 1),
      g = this.g,
      night = this.night,
      dm = new THREE.Object3D(),
      q = this.q,
      atlas = tex(
        canvas(1024, 1024, (c, w, h) =>
          SPONSORS.forEach(([n, b, f], i) => {
            let y = i * 128;
            ((c.fillStyle = b),
              c.fillRect(0, y, w, 128),
              (c.fillStyle = f),
              (c.font = 'italic 900 92px "Barlow Condensed", Impact, sans-serif'),
              (c.textAlign = 'center'),
              (c.textBaseline = 'middle'),
              c.fillText(n, w * 0.27, y + 68, 440),
              c.fillText(n, w * 0.76, y + 68, 440),
              c.fillRect(w / 2 - 3, y + 26, 6, 76));
          }),
        ),
      ),
      P = [],
      U = [],
      I = [],
      o1 = {},
      o2 = {},
      pick = 0;
    for (let side of [1, -1])
      for (let s = 0, run = 0; s < t.len - 6; s += 5) {
        let side0 = night ? 2.45 : t.def.real ? 4.6 : 3.1,
          w0 = t.W[t.ix(s)] + side0,
          w1 = t.W[t.ix(s + 4.9)] + side0;
        (t.at(s, side * w0, o1), t.at(s + 4.9, side * w1, o2));
        let k = t.K[t.ix(s + 2.5)],
          outer = -Math.sign(k) * -1 === side;
        if (Math.hypot(o1.x - o2.x, o1.z - o2.z) < 2.6 || !this.free(o1.x, o1.z, 2.3) || !this.free(o2.x, o2.z, 2.3)) {
          run = 0;
          continue;
        }
        if (t.def.real && !(s < 74 || s > t.len - 26) && !(outer && t.jumps.some((j) => j.gap > 17 && s > j.s - 4 && s < j.end - 4))) {
          run = 0;
          continue;
        }
        if (!night && !(s < 62 || s > t.len - 40) && !t.jumps.some((j) => s > j.s - 6 && s < j.end - 2) && !(Math.abs(k) > 0.02 && outer)) {
          run = 0;
          continue;
        }
        run++ % 8 === 0 && (pick = Math.floor(R() * 8));
        let hh = 0.92,
          y0 = t.h(o1.x, o1.z),
          y1 = t.h(o2.x, o2.z),
          v0 = 1 - pick / 8,
          v1 = 1 - (pick + 1) / 8;
        for (let f of [0, 1]) {
          let b = P.length / 3,
            a = 1 - f,
            c = f;
          (P.push(o1.x, y0 + 0.05, o1.z, o2.x, y1 + 0.05, o2.z, o1.x, y0 + hh, o1.z, o2.x, y1 + hh, o2.z),
            U.push(a, v1, c, v1, a, v0, c, v0),
            f ? I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2) : I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3));
        }
      }
    {
      let G2 = new THREE.BufferGeometry();
      (G2.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
        G2.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)),
        G2.setIndex(I),
        G2.computeVertexNormals());
      let nn = new Float32Array(P.length);
      for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
      let m = new THREE.Mesh(G2, new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.75 }));
      ((m.castShadow = !0), g.add(m));
    }
    {
      let pos = [],
        wall = [];
      for (let side of [1, -1])
        for (let s = 0; s < t.len; s += 1.75) {
          let i = t.ix(s),
            k = t.K[i],
            outer = Math.sign(k) * -1 !== side;
          if (Math.abs(k) < (t.def.real ? 0.05 : 0.035) || (outer && !night)) continue;
          let o = t.at(s, side * (t.W[i] + (outer ? 1.95 : 1.1)), {});
          if (outer) {
            ((o.k = ((1.03 * 1.75) / 1.92) * (1 + Math.abs(k) * (t.W[i] + 1.95))), this.free(o.x, o.z, 0.5) && wall.push(o));
            continue;
          }
          if (t.def.real && pos.length && Math.hypot(pos[pos.length - 1].x - o.x, pos[pos.length - 1].z - o.z) < 1.56) continue;
          this.free(o.x, o.z, 0.5) && pos.push(o);
        }
      let bm = tex(
        canvas(256, 128, (c, w, h) => {
          ((c.fillStyle = '#eee9df'),
            c.fillRect(0, 0, w, h),
            (c.fillStyle = '#d7182a'),
            c.fillRect(0, 88, w, 40),
            (c.font = 'italic 900 60px "Barlow Condensed", Impact'),
            (c.textAlign = 'center'),
            (c.fillStyle = '#16130f'),
            c.fillText('KLODDERS', w / 2, 66, 236));
        }),
      );
      if (wall.length) {
        let wt = tex(
            canvas(256, 64, (c, w, h) => {
              ((c.fillStyle = '#17181a'),
                c.fillRect(0, 0, w, h),
                (c.fillStyle = '#e9e6df'),
                c.fillRect(0, 0, w, 9),
                (c.font = 'italic 900 34px "Barlow Condensed", Impact'),
                (c.textAlign = 'center'),
                c.fillText('FULL THROTTLE', w / 2, 48));
            }),
          ),
          wm = new THREE.InstancedMesh(
            new THREE.BoxGeometry(1.92, 0.42, 0.42),
            new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 }),
            wall.length,
          );
        (wall.forEach((o, i) => {
          (dm.position.set(o.x, o.y + 0.19, o.z),
            dm.rotation.set(0, o.yaw + Math.PI / 2, 0),
            dm.scale.set(o.k, 1, 1),
            dm.updateMatrix(),
            wm.setMatrixAt(i, dm.matrix));
        }),
          (wm.castShadow = wm.receiveShadow = !0),
          g.add(wm));
      }
      let im = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1.5, 0.62, 0.55),
        new THREE.MeshStandardMaterial({ map: bm, roughness: 0.9 }),
        pos.length,
      );
      (pos.forEach((o, i) => {
        (dm.position.set(o.x, o.y + 0.27, o.z),
          dm.rotation.set(0, o.yaw + Math.PI / 2 + (R() - 0.5) * 0.2, 0),
          dm.scale.setScalar(1),
          dm.updateMatrix(),
          im.setMatrixAt(i, dm.matrix),
          this.obst.push({ x: o.x, z: o.z, r: 0.55, soft: !0 }));
      }),
        (im.castShadow = im.receiveShadow = !0),
        g.add(im));
    }
    {
      let fl = [],
        st = [],
        big = [];
      for (let j of t.jumps)
        for (let sd of [1, -1]) {
          let o = t.at(j.lip, sd * (t.W[t.ix(j.lip)] + 1.7), {});
          this.free(o.x, o.z, 0.6) && (j.gap >= 19 ? big : fl).push(o);
        }
      if (!night)
        for (let s = 0; s < t.len; s += 9)
          for (let sd of [1, -1]) {
            let o = t.at(s, sd * (t.W[t.ix(s)] + 1.35), {});
            this.free(o.x, o.z, 0.8) && !t.jumps.some((j) => Math.abs(j.lip - s) < 5) && st.push(o);
          }
      let put = (geo, mat, l, turn = 0) => {
          if (!l.length) return;
          let im = new THREE.InstancedMesh(geo, mat, l.length);
          (l.forEach((o, i) => {
            (dm.position.set(o.x, t.h(o.x, o.z) - 0.05, o.z),
              dm.rotation.set(0, o.yaw + Math.PI, 0),
              dm.scale.setScalar(1),
              dm.updateMatrix(),
              im.setMatrixAt(i, dm.matrix));
          }),
            (im.castShadow = !0),
            g.add(im));
        },
        sh = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.7 }),
        sh2 = new THREE.CylinderGeometry(0.016, 0.028, 3.32, 5).translate(0, 1.61, 0);
      (put(sh2, new THREE.MeshStandardMaterial({ color: 2303792 }), [...fl, ...big]),
        put(
          bake([
            [new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), t.def.real ? (t.def.env === 'snow' ? '#f0501a' : '#f0bd12') : '#f3f0ea', M4(0, 0.45, 0)],
            [new THREE.CylinderGeometry(0.034, 0.034, 0.16, 6), t.def.real ? '#fff3c4' : '#d7182a', M4(0, 0.8, 0)],
          ]),
          sh,
          st,
        ));
    }
    (this.gate(), this.stands(R), buildFences(this));
    let scatter = (n, m, sm) => {
        let a = [],
          tries = 0;
        for (; a.length < n && tries++ < n * 12;) {
          let x = (R() - 0.5) * t.def.size[0] * 0.98,
            z = (R() - 0.5) * t.def.size[1] * 0.98;
          this.free(x, z, m) &&
            !(t.P && t.P[t.cell(x, z)] > 0.05) &&
            (!sm || vnoise(x * 0.03, z * 0.03, 8) > sm) &&
            !this.keep.some((k) => Math.hypot(k[0] - x, k[1] - z) < k[2]) &&
            a.push([x, z]);
        }
        return a;
      },
      inst = (geo, mat, all, sc, solid, sink = 0, shadow = !0, hf = null) => {
        let cells = /* @__PURE__ */ new Map(),
          col = new THREE.Color();
        for (let p of all) {
          let k = `${Math.floor(p[0] / 65)},${Math.floor(p[1] / 65)}`;
          cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]);
        }
        for (let list of cells.values()) {
          let im = new THREE.InstancedMesh(geo, mat, list.length);
          (list.forEach(([x, z], i) => {
            let s = sc[0] + R() * (sc[1] - sc[0]);
            (dm.position.set(x, (hf ? hf(x, z) : t.h(x, z)) - sink, z),
              dm.rotation.set(0, R() * 6.28, 0),
              dm.scale.set(s, s * (0.85 + R() * 0.35), s),
              dm.updateMatrix(),
              im.setMatrixAt(i, dm.matrix),
              im.setColorAt(i, col.setScalar(0.72 + R() * 0.42)),
              solid && this.obst.push({ x, z, r: solid * s }));
          }),
            (im.castShadow = shadow),
            (im.receiveShadow = !0),
            g.add(im),
            im.computeBoundingSphere(),
            this.scenery.push([im, mat === this.grass ? 50 : shadow ? 190 : 260]));
        }
      },
      vc = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.95 }),
      env = t.def.env;
    if (
      (env === 'coast' && this.coast(inst, scatter, vc, R),
      env === 'quarry' && this.quarryKit(inst, scatter, vc, R),
      env === 'forest' || env === 'meadow' || env === 'snow')
    ) {
      let snow = env === 'snow',
        lm = new THREE.MeshStandardMaterial({ map: leafTex(snow), alphaTest: 0.45, roughness: 0.9, side: THREE.DoubleSide, color: t.def.real && !snow ? '#e3d3b4' : '#ffffff' }),
        hi = q > 1 ? 1 : 0.55,
        outer = (n) => {
          let a = [];
          for (let i = 0; i < n; i++) {
            let an = R() * 6.283,
              cx = Math.cos(an),
              cz = Math.sin(an),
              k = 1 / Math.max(Math.abs(cx) / (t.def.size[0] / 2), Math.abs(cz) / (t.def.size[1] / 2)) + 3 + R() * 62;
            a.push([cx * k, cz * k]);
          }
          return a;
        },
        pine = coniferGeo(R),
        oak = pineGeo(R),
        far = [],
        low = (x, z) => t.nat(x, z);
      if (t.def.real) woods(this, inst, scatter, outer, lm, hi, R);
      else (inst(pine, lm, scatter((env === 'forest' ? 900 : env === 'snow' ? 560 : 170) * hi, 9, env === 'meadow' ? 0.5 : 0.33), [0.7, 1.55], 0.3, 0.25),
        env !== 'snow' && inst(oak, lm, scatter((env === 'forest' ? 110 : 210) * hi, 10, 0.42), [0.75, 1.5], 0.35, 0.2),
        inst(pine, lm, outer(560 * hi), [0.8, 1.7], 0, 1, !1, low),
        env === 'meadow' &&
          (inst(oak, lm, outer(260 * hi), [0.8, 1.6], 0, 1, !1, low), inst(bushGeo(R), lm, scatter(260 * hi, 6.5, 0.4), [0.6, 1.5], 0, 0.1)),
        env !== 'meadow' &&
          inst(
            new THREE.DodecahedronGeometry(0.8, 0),
            new THREE.MeshStandardMaterial({ color: snow ? '#cfd6dd' : '#77756e', roughness: 0.95, flatShading: !0 }),
            scatter(120, 8),
            [0.4, 1.3],
            0.7,
            0.2,
          ));
    } else if (env === 'desert') {
      t.def.real && desertRocks(this, inst, scatter, vc, R);
      let arm = (x, s) => [
        [new THREE.CapsuleGeometry(0.15, 0.5, 3, 8), '#5b7044', M4(x * 0.55, 1.35, 0, 0, 0, Math.PI / 2)],
        [new THREE.CapsuleGeometry(0.15, s, 3, 8), '#5b7044', M4(x * 0.85, 1.4 + s / 2, 0)],
      ];
      inst(
        bake([[new THREE.CapsuleGeometry(0.23, 2.9, 4, 10), '#566b40', M4(0, 1.6, 0)], ...arm(1, 0.8), ...arm(-1, 1.1)]),
        vc,
        scatter(120, 8.5),
        [0.8, 1.6],
        0.3,
      );
      let bush = [];
      for (let i = 0; i < 18; i++) {
        let a = i * 2.4,
          k = new THREE.ConeGeometry(0.055, 0.75, 3, 1, !0);
        bush.push([k, i % 2 ? '#8a8550' : '#6f7244', M4(Math.cos(a) * 0.22, 0.3, Math.sin(a) * 0.22, Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7)]);
      }
      (inst(bake(bush), vc, scatter(q > 1 ? 1500 : 700, 2.6, 0.35), [0.6, 1.7], 0, 0, !1),
        inst(
          new THREE.DodecahedronGeometry(0.8, 0),
          new THREE.MeshStandardMaterial({ color: '#a8694a', roughness: 0.95, flatShading: !0 }),
          scatter(260, 7),
          [0.3, 1.9],
          0.7,
          0.25,
        ));
    }
    if (!night && q > 0 && env !== 'snow') {
      let bl = [];
      for (let i = 0; i < 9; i++) {
        let a = i * 0.7,
          h = 0.18 + (i % 4) * 0.071,
          k = new THREE.BufferGeometry(),
          x = Math.cos(a) * 0.12,
          z = Math.sin(a) * 0.12,
          lx = Math.cos(a * 2.3) * 0.14,
          lz = Math.sin(a * 1.7) * 0.14,
          wx = Math.sin(a) * 0.014,
          wz = Math.cos(a) * 0.014;
        (k.setAttribute('position', new THREE.Float32BufferAttribute([x - wx, 0, z - wz, x + wx, 0, z + wz, x + lx, h, z + lz], 3)),
          k.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)),
          bl.push([k, i % 3 ? '#425722' : '#8c8d49']));
      }
      let list = [],
        tim = env === 'forest' || env === 'meadow',
        n = tim ? (q > 1 ? 26e3 : 11e3) : env === 'quarry' ? 900 : t.def.real && env === 'coast' ? 9e3 : 4200;
      for (let i = 0; i < n; i++) {
        let s = R() * t.len,
          sd = R() < 0.5 ? 1 : -1,
          o = t.at(s, sd * (t.W[t.ix(s)] + (env === 'meadow' ? 3.6 : 1.9) + R() * R() * 16), {});
        this.free(o.x, o.z, 1.7) && !(t.P && t.P[t.cell(o.x, o.z)] > 0.2) && list.push([o.x, o.z]);
      }
      let gm = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 1, side: THREE.DoubleSide, color: tim ? '#fff' : '#ffd9a0' });
      this.grass = gm;
      let W = (this.wind = { value: 0 });
      ((gm.onBeforeCompile = (s) => {
        ((s.uniforms.wt = W),
          (s.vertexShader =
            `uniform float wt;
` +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
 vec2 gp=vec2(instanceMatrix[3][0],instanceMatrix[3][2]); transformed.xz+=vec2(sin(wt*1.7+gp.x*.35+gp.y*.2)+.4*sin(wt*4.1+gp.y),.5*cos(wt*1.3+gp.x*.3))*position.y*position.y*.38;`,
            )));
      }),
        inst(bake(bl), gm, list, [0.7, 1.9], 0, 0, !1));
    }
    if (!night && !t.def.real) {
      let [px, pz, py] = this.pit;
      ['#d7182a', '#1a5fd0', '#f2c500', '#111', '#0d7a4a'].forEach((c, i) => {
        let x = px + Math.sin(py) * (i - 2) * 13,
          z = pz + Math.cos(py) * (i - 2) * 13,
          y = t.h(x, z),
          s = SPONSORS[(i * 3) % 8],
          f = tex(
            canvas(512, 128, (k, w, h) => {
              ((k.fillStyle = c),
                k.fillRect(0, 0, w, h),
                (k.fillStyle = c === '#f2c500' ? '#111' : '#fff'),
                (k.font = 'italic 900 88px "Barlow Condensed", Impact'),
                (k.textAlign = 'center'),
                k.fillText(s[0] + ' RACING', w / 2, 94, 470));
            }),
          ),
          b = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 3, 11),
            [f, f, 0, 0, 0, 0].map((k) => new THREE.MeshStandardMaterial(k ? { map: k, roughness: 0.4 } : { color: c, roughness: 0.4 })),
          );
        (b.position.set(x, y + 2.2, z), (b.rotation.y = py), (b.castShadow = !0), g.add(b));
        let a = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 9), new THREE.MeshStandardMaterial({ color: c }));
        (a.position.set(x + Math.cos(py) * 4, y + 3, z - Math.sin(py) * 4), (a.rotation.y = py), (a.castShadow = !0), g.add(a));
      });
    }
  }
  coast(inst, scatter, vc, R) {
    let t = this.t,
      sea = new THREE.MeshStandardMaterial({ color: '#1d7f97', roughness: 0.16, metalness: 0.1, transparent: !0, opacity: 0.93 }),
      W = (this.wind = { value: 0 });
    sea.onBeforeCompile = (s) => {
      ((s.uniforms.wt = W),
        (s.uniforms.tN = { value: noiseTex() }),
        (s.vertexShader = s.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
varying vec2 vS;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
vS=vec2(position.x,-position.y);`,
          )),
        (s.fragmentShader = s.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
varying vec2 vS; uniform float wt; uniform sampler2D tN;`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            'vec2 w1=texture2D(tN,vS*.012+vec2(wt*.006,0.)).gb-.5, w2=texture2D(tN,vS*.041-vec2(0.,wt*.012)).gb-.5; vec2 wv=(w1+w2)*.5; normal=normalize(normal+(viewMatrix*vec4(wv.x,0.,wv.y,0.)).xyz);',
          )));
    };
    let o = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900), sea);
    ((o.rotation.x = -Math.PI / 2), o.position.set(0, -9.2, t.def.shore ? t.def.shore + 480 : 590), this.g.add(o));
    let p = [];
    for (let i = 0; i < 9; i++)
      p.push([
        new THREE.CylinderGeometry(0.13 - i * 6e-3, 0.15 - i * 6e-3, 0.82, 7),
        i % 2 ? '#8a6a48' : '#7a5c3d',
        M4(Math.sin(i * 0.16) * i * 0.13, 0.4 + i * 0.78, 0, 0, 0, -0.05 - i * 0.02),
      ]);
    let tx = Math.sin(9 * 0.16) * 9 * 0.13,
      ty = 7.3;
    for (let k = 0; k < 11; k++) {
      let a = (k / 11) * 6.283,
        V = [],
        I = [];
      for (let i = 0; i <= 7; i++) {
        let u = i / 7,
          r = u * 3,
          y = Math.sin(u * 2.3) * 0.75 - u * u * 1.7,
          w = Math.sin(u * 2.7 + 0.28) * 0.33;
        for (let s of [-1, 0, 1])
          V.push(tx + Math.cos(a) * r - Math.sin(a) * w * s, ty + y - Math.abs(s) * 0.13, Math.sin(a) * r + Math.cos(a) * w * s);
        if (i < 7)
          for (let s of [0, 1]) {
            let b = i * 3 + s;
            I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3);
          }
      }
      let f = new THREE.BufferGeometry();
      (f.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)),
        f.setIndex(I),
        f.computeVertexNormals(),
        p.push([f, k % 2 ? '#4f7d34' : '#5f8f3c']));
    }
    (inst(
      bake(p),
      new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.9, side: THREE.DoubleSide }),
      scatter(t.def.real ? 260 : 150, t.def.real ? 13 : 8).filter((q) => t.h(q[0], q[1]) > -7),
      [0.8, 1.25],
      0.3,
      0.2,
    ),
      inst(
        bake([
          [new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), '#f4f1ea', M4(0, 1.1, 0)],
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [
            new THREE.ConeGeometry(1.25, 0.5, 1, 1, !0, k * 0.785, 0.785),
            k % 2 ? '#ffffff' : '#e0483a',
            M4(0, 2.2, 0),
          ]),
        ]),
        new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.8, side: THREE.DoubleSide, flatShading: !0 }),
        scatter(t.def.real ? 240 : 60, 14).filter((q) => q[1] > (t.def.shore ? t.def.shore - 25 : 90) && t.h(q[0], q[1]) > -8),
        [0.9, 1.1],
        0,
      ));
  }
  quarryKit(inst, scatter, vc, R) {
    let t = this.t;
    inst(
      new THREE.DodecahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({ color: '#a9a194', roughness: 0.95, flatShading: !0 }),
      scatter(t.def.real ? 800 : 300, 7),
      [0.4, t.def.real ? 3 : 2.4],
      0.75,
      0.3,
    );
    let B = (w, h, d, x, y, z, c) => [new THREE.BoxGeometry(w, h, d), c, M4(x, y, z)],
      wheel = (x, z) => [new THREE.CylinderGeometry(1.05, 1.05, 0.8, 18), '#1b1b1c', M4(x, 1.05, z, 0, 0, Math.PI / 2)],
      hub = (x, z) => [new THREE.CylinderGeometry(0.5, 0.5, 0.84, 12), '#d9dcdf', M4(x, 1.05, z, 0, 0, Math.PI / 2)],
      truck = [
        B(3, 0.7, 8, 0, 1.6, 0, '#2a2c30'),
        B(2.6, 1.9, 2, 0, 3, 2.8, '#f0b400'),
        B(2.3, 0.8, 0.1, 0, 3.4, 3.82, '#1c2730'),
        B(3.4, 0.25, 5.4, 0, 2.4, -1.2, '#f0b400'),
        B(0.2, 1.5, 5.4, 1.65, 3.1, -1.2, '#e0a600'),
        B(0.2, 1.5, 5.4, -1.65, 3.1, -1.2, '#e0a600'),
        B(3.4, 1.7, 0.2, 0, 3.2, 1.4, '#f0b400'),
        B(3, 0.9, 4.8, 0, 3.2, -1.3, '#9a9184'),
      ];
    for (let x of [1.5, -1.5]) for (let z of [2.7, -1.1, -3]) truck.push(wheel(x, z), hub(x, z));
    inst(bake(truck), vc, scatter(t.def.real ? 18 : 9, 15), [1, 1.25], 3);
    let dig = [
      B(3.4, 0.9, 4.2, 0, 0.7, 0, '#232427'),
      B(0.8, 1, 4.6, 1.4, 0.6, 0, '#1a1a1b'),
      B(0.8, 1, 4.6, -1.4, 0.6, 0, '#1a1a1b'),
      B(2.9, 1.5, 3.2, 0, 2, -0.4, '#f0b400'),
      B(1.1, 1.6, 1.4, 0.8, 3, 0.5, '#1c2730'),
      [new THREE.BoxGeometry(0.5, 0.6, 4.6), '#f0b400', M4(-0.4, 4, 2.6, -0.75)],
      [new THREE.BoxGeometry(0.42, 0.5, 3.2), '#e0a600', M4(-0.4, 4, 5.2, 0.9)],
      [new THREE.BoxGeometry(1.3, 0.9, 0.9), '#55585c', M4(-0.4, 2.5, 6.2, 0.4)],
    ];
    inst(bake(dig), vc, scatter(t.def.real ? 12 : 6, 15), [1, 1.2], 2.6);
    let cols = ['#c23b2e', '#2c6fb3', '#d9dcdf', '#2f8f5b'];
    cols.forEach((c, i) => {
      let p = [B(2.5, 2.6, 6.2, 0, 1.3, 0, c)];
      for (let k = 0; k < 15; k++) for (let s of [1, -1]) p.push(B(0.06, 2.3, 0.16, s * 1.27, 1.3, -2.85 + k * 0.407, c));
      (i % 2 && p.push(B(2.5, 2.6, 6.2, 0.3, 3.92, 0.3, cols[(i + 2) % 4])), inst(bake(p), vc, scatter(5, 13), [1, 1], 2.6));
    });
  }
  gate() {
    let t = this.t,
      o = t.at(0.9, 0, {}),
      G2 = new THREE.Group();
    (G2.position.set(o.x, t.h(o.x, o.z), o.z), (G2.rotation.y = o.yaw));
    let w = t.W[0] - 0.3,
      bars = (this.bars = new THREE.Group()),
      m = new THREE.MeshStandardMaterial({ color: '#e9e4d8', metalness: 0.5, roughness: 0.4 }),
      pr = [];
    for (let x = -w; x < w; x += 0.5) pr.push([new THREE.CylinderGeometry(0.02, 0.02, 0.55, 5), '', M4(x, 0.28, 0)]);
    pr.push([new THREE.BoxGeometry(w * 2, 0.05, 0.05), '', M4(0, 0.55, 0)], [new THREE.BoxGeometry(w * 2, 0.05, 0.05), '', M4(0, 0.04, 0)]);
    let b = new THREE.Mesh(bake(pr, !1), m);
    ((b.castShadow = !0), bars.add(b), G2.add(bars));
    if (t.def.real) return (this.g.add(G2), (this.gy = G2), realGate(this));
    let a = t.at(5, 0, {}),
      A = new THREE.Group(),
      W = t.W[t.ix(5)] + 2.6;
    (A.position.set(a.x, 0, a.z), (A.rotation.y = a.yaw));
    let yb = Math.min(t.h(a.x, a.z), a.y) - 0.5,
      f = tex(
        canvas(2048, 256, (c, cw, ch) => {
          ((c.fillStyle = '#d7182a'), c.fillRect(0, 0, cw, ch));
          for (let i = 0; i < 32; i++)
            for (let j = 0; j < 8; j++) (i > 5 && i < 26) || ((c.fillStyle = (i + j) % 2 ? '#fff' : '#111'), c.fillRect(i * 64, j * 32, 64, 32));
          ((c.fillStyle = '#fff'),
            (c.font = 'italic 900 210px "Barlow Condensed", Impact'),
            (c.textAlign = 'center'),
            c.fillText('FULL THROTTLE MX', cw / 2, 200, 1100));
        }),
      ),
      dk = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.5, metalness: 0.4 }),
      fm = new THREE.MeshStandardMaterial({
        map: f,
        roughness: 0.6,
        emissive: '#fff',
        emissiveMap: f,
        emissiveIntensity: this.night ? 0.55 : 0.08,
      }),
      beam = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + 1, 1.7, 0.9), [dk, dk, dk, dk, fm, fm]);
    ((beam.position.y = yb + 7.85), A.add(beam));
    for (let s of [1, -1]) {
      let p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8, 0.9), dk);
      (p.position.set(s * W, yb + 3.4, 0), A.add(p));
      let c = t.at(5, s * W, {});
      this.obst.push({ x: c.x, z: c.z, r: 0.7 });
    }
    (A.children.forEach((c) => (c.castShadow = !0)), this.g.add(G2, A), (this.gy = G2));
  }
  setGate(k) {
    this.bars.rotation.x = -k * 1.52;
  }
  stands(R) {
    let t = this.t,
      night = this.night,
      crowd = tex(canvas(2048, 192, drawCrowd));
    crowd.wrapS = THREE.RepeatWrapping;
    let cm = (this.crowdMat = new THREE.MeshStandardMaterial({
        map: crowd,
        alphaTest: 0.5,
        roughness: 1,
        color: night ? '#79788a' : '#ddd8d2',
        side: THREE.DoubleSide,
      })),
      tU = { value: 0 };
    ((this.crowdT = tU),
      (this.crowdA = { value: 0.25 }),
      (cm.onBeforeCompile = (s) => {
        ((s.uniforms.tt = tU),
          (s.uniforms.ta = this.crowdA),
          (s.vertexShader =
            `uniform float tt,ta;
` +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
 transformed.y+=abs(sin(tt*7.+position.x*1.7+position.z*2.3+position.y*3.))*ta*.5;`,
            )));
      }));
    let block = (len, rows, base) => {
        let p = [],
          fr = [];
        for (let r = 0; r < rows; r++) {
          let y = base + r * 0.75,
            z = -r * 1.05,
            pl = new THREE.PlaneGeometry(len, 1.96),
            u = pl.attributes.uv,
            off = R();
          for (let i = 0; i < 4; i++) u.setX(i, (u.getX(i) * len) / 24 + off);
          (p.push([pl, '#fff', M4(0, y + 1.1, z)]),
            fr.push([new THREE.BoxGeometry(len, 0.75 + (r ? 0 : base), 1.05), r % 2 ? '#3a3d44' : '#44474f', M4(0, y - (r ? 0 : base / 2) + 0, z)]));
        }
        return [bake(p, !1), bake(fr)];
      },
      fm = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.9 }),
      place = (x, y, z, ry, len, rows, base) => {
        let [a, b] = block(len, rows, base),
          G2 = new THREE.Group(),
          f = new THREE.Mesh(b, fm);
        ((f.receiveShadow = !0), G2.add(new THREE.Mesh(a, cm), f), G2.position.set(x, y, z), (G2.rotation.y = ry), this.g.add(G2));
      };
    if (((this.keep = []), night)) {
      let X = t.def.size[0] / 2 - 14,
        Z = t.def.size[1] / 2 - 13;
      for (let [y, d, n] of [
        [0, 0, 13],
        [11.5, 9, 14],
      ])
        (place(0, y, -Z - d, 0, X * 2 + 10 + d * 2, n, 2),
          place(0, y, Z + d, Math.PI, X * 2 + 10 + d * 2, n, 2),
          place(-X - d - 1, y, 0, Math.PI / 2, Z * 2 + d * 2, n, 2),
          place(X + d + 1, y, 0, -Math.PI / 2, Z * 2 + d * 2, n, 2));
      buildStadium(this, X, Z);
      let bulbs = [],
        gl = tex(
          canvas(128, 128, (c) => {
            let r = c.createRadialGradient(64, 64, 0, 64, 64, 64);
            (r.addColorStop(0, 'rgba(255,255,255,1)'),
              r.addColorStop(0.15, 'rgba(235,242,255,.55)'),
              r.addColorStop(1, 'rgba(200,220,255,0)'),
              (c.fillStyle = r),
              c.fillRect(0, 0, 128, 128));
          }),
        ),
        sm = new THREE.SpriteMaterial({ map: gl, blending: THREE.AdditiveBlending, depthWrite: !1, fog: !1, opacity: 0.8 });
      for (let [x, z] of [
        [-X - 16, -Z - 16],
        [X + 16, -Z - 16],
        [-X - 16, Z + 16],
        [X + 16, Z + 16],
        [0, -Z - 24],
        [0, Z + 24],
      ]) {
        bulbs.push([new THREE.CylinderGeometry(0.5, 0.8, 46, 8), '#22252c', M4(x, 23, z)]);
        let e = new THREE.Mesh(new THREE.BoxGeometry(13, 5, 0.6), new THREE.MeshBasicMaterial({ color: C3('#fff').multiplyScalar(3), fog: !1 }));
        (e.position.set(x, 46, z), e.lookAt(0, 0, 0), this.g.add(e));
        for (let k of [-4, 0, 4]) {
          let s3 = new THREE.Sprite(sm);
          (s3.scale.setScalar(22), s3.position.set(x * 0.985 + k, 46, z * 0.985), this.g.add(s3));
        }
      }
      this.g.add(new THREE.Mesh(bake(bulbs), fm));
      let sc = tex(
          canvas(1024, 384, (c, w, h) => {
            ((c.fillStyle = '#0c0f16'),
              c.fillRect(0, 0, w, h),
              (c.fillStyle = '#d7182a'),
              c.fillRect(0, 0, w, 90),
              (c.fillStyle = '#fff'),
              (c.textAlign = 'center'),
              (c.font = 'italic 900 76px "Barlow Condensed", Impact'),
              c.fillText(t.def.name.toUpperCase(), w / 2, 72, 900),
              (c.font = 'italic 900 190px "Barlow Condensed", Impact'),
              c.fillText('FULL THROTTLE MX', w / 2, 270, 940),
              (c.font = '700 60px "Barlow Condensed", Impact'),
              (c.fillStyle = '#f2c500'),
              c.fillText('MAKE SOME NOISE', w / 2, 350));
          }),
        ),
        s = new THREE.Mesh(new THREE.PlaneGeometry(30, 11), new THREE.MeshBasicMaterial({ map: sc, fog: !1 }));
      (s.position.set(X + 12, 32, 0), (s.rotation.y = -Math.PI / 2), this.g.add(s));
      let s2 = s.clone();
      ((s2.position.x *= -1), (s2.rotation.y = Math.PI / 2), this.g.add(s2), (this.pit = [0, 0, 0]));
    } else if (t.def.real) raceDay(this, R, place);
    else {
      for (let [s, sd, len] of [
        [36, 1, 46],
        [t.len * 0.5, 1, 26],
        [t.len * 0.5, -1, 26],
        [t.len * 0.72, 1, 22],
        [t.len * 0.72, -1, 22],
      ])
        for (let d = 11; d < 26; d += 3) {
          let o = t.at(s, sd * (t.W[t.ix(s)] + d), {}),
            ok = !0;
          for (let q = -len / 2; q <= len / 2; q += 4)
            for (let e of [0, 10]) {
              let p = { x: o.x + Math.sin(o.yaw) * q - Math.cos(o.yaw) * sd * e, z: o.z + Math.cos(o.yaw) * q + Math.sin(o.yaw) * sd * e };
              (!this.free(p.x, p.z, 5) || Math.abs(p.x) > t.def.size[0] / 2 - 6 || Math.abs(p.z) > t.def.size[1] / 2 - 6) && (ok = !1);
            }
          if (ok) {
            (place(o.x, t.h(o.x, o.z) - 0.6, o.z, o.yaw + (sd > 0 ? Math.PI / 2 : -Math.PI / 2), len, 8, 2.4),
              this.keep.push([o.x, o.z, len * 0.5 + 9]));
            for (let q = -len / 2; q <= len / 2; q += 2) this.obst.push({ x: o.x + Math.sin(o.yaw) * q, z: o.z + Math.cos(o.yaw) * q, r: 1 });
            break;
          }
        }
      let c = this.t.at(this.t.len - 30, 0, {}),
        b = null;
      for (let k = 0; k < 400 && !b; k++) {
        let x = c.x + (R() - 0.5) * 180,
          z = c.z + (R() - 0.5) * 180;
        if (Math.abs(x) > t.def.size[0] / 2 - 36 || Math.abs(z) > t.def.size[1] / 2 - 36) continue;
        let ok = !0;
        for (let q = -32; q <= 32; q += 6)
          for (let e of [-7, 0, 7])
            this.free(x + Math.sin(c.yaw) * q + Math.cos(c.yaw) * e, z + Math.cos(c.yaw) * q - Math.sin(c.yaw) * e, 5) || (ok = !1);
        ok && !this.keep.some((k2) => Math.hypot(k2[0] - x, k2[1] - z) < k2[2] + 32) && (b = [x, z, c.yaw]);
      }
      ((this.pit = b || [t.def.size[0] / 2 + 60, 0, 0]), this.keep.push([this.pit[0], this.pit[1], 38]));
    }
  }
  rainFx() {
    let p = new Float32Array(14400),
      e = new Float32Array(2400 * 2);
    for (let i = 0; i < 2400; i++) {
      let x = Math.random() * 40,
        y = Math.random() * 20,
        z = Math.random() * 40;
      (p.set([x, y, z, x, y, z], i * 6), (e[i * 2 + 1] = 1));
    }
    let g = new THREE.BufferGeometry();
    (g.setAttribute('position', new THREE.BufferAttribute(p, 3)), g.setAttribute('e', new THREE.BufferAttribute(e, 1)));
    let m = (this.rm = new THREE.ShaderMaterial({
        transparent: !0,
        depthWrite: !1,
        uniforms: { t: { value: 0 }, c: { value: V3() } },
        vertexShader:
          'attribute float e; uniform float t; uniform vec3 c; varying float a; void main(){ vec3 o=c-vec3(20.,6.,20.); vec3 b=position; b.y-=t*17.; b.x+=t*2.; b=mod(b-o,vec3(40.,20.,40.))+o; b.y+=e*.7; b.x-=e*.08; vec4 q=viewMatrix*vec4(b,1.); a=clamp(1.-length(q.xyz)/24.,0.,1.); gl_Position=projectionMatrix*q; }',
        fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(.85,.9,.95,a*.4); }',
      })),
      o = new THREE.LineSegments(g, m);
    ((o.frustumCulled = !1), this.g.add(o));
  }
  detail(t, e = !1) {
    let n = t.position,
      i = this.q === 0,
      s = this.software ? 0.49 : i ? 0.68 : 1;
    for (let [a, o] of this.scenery) {
      let A = a.boundingSphere;
      a.visible = e || n.distanceToSquared(A.center) < (o * s + A.radius) ** 2;
    }
    for (let a of this.chunks.values()) {
      let o = a.mesh,
        A = n.distanceToSquared(o.geometry.boundingSphere.center);
      o.visible = e || !this.software || this.night || A < 12544;
      let l = e || A < (i ? 1764 : 4624) ? 1 : A < (i ? 1936 : 15625) ? 2 : 5,
        c = a.step === 2 && l === 5 ? 5 : l % a.step === 0 ? l / a.step : 1;
      c !== a.stride && ((a.stride = c), o.geometry.setIndex(c === 1 ? this.index(a.n) : this.coarse(a.n, c)));
    }
  }
  coarse(t, e) {
    let n = t + '-' + e;
    if (this.idx[n]) return this.idx[n];
    let i = (t - 1) / e + 1,
      a = this.index(i).array.map((o) => {
        if (o < i * i) return Math.floor(o / i) * e * t + (o % i) * e;
        let A = o - i * i;
        return t * t + Math.floor(A / i) * t + (A % i) * e;
      });
    return (this.idx[n] = new THREE.BufferAttribute(a, 1));
  }
  update(dt, cam, focus) {
    (this.detail(cam),
      this.dome.position.copy(cam.position),
      (this.crowdT.value += dt),
      this.wind && (this.wind.value += dt),
      (this.crowdA.value += ((this.cheer || 0.2) - this.crowdA.value) * dt * 1.5));
    let s = this.sun;
    if (focus) {
      let st = 42 / s.shadow.mapSize.x;
      (s.target.position.set(Math.round(focus.x / st) * st, focus.y, Math.round(focus.z / st) * st),
        s.position.copy(s.target.position).addScaledVector(this.dir, 90));
    }
    (this.rm && ((this.rm.uniforms.t.value += dt), this.rm.uniforms.c.value.copy(cam.position)), this.refresh());
  }
  dispose() {
    (this.g.traverse((o) => {
      o.geometry && o.geometry.dispose();
      let m = o.material;
      m &&
        (Array.isArray(m) ? m : [m]).forEach((k) => {
          (k.map && k.map.dispose(), k.dispose());
        });
    }),
      this.reflection?.dispose(),
      this.sun.shadow.dispose());
  }
}

function drawConifer(r, t, e) {
  let n = (i, s, a, o, A, l) => {
    ((r.lineWidth = A), (r.strokeStyle = l), r.beginPath(), r.moveTo(i, s), r.lineTo(a, o), r.stroke());
  };
  (r.save(), r.beginPath(), r.rect(514, 0, 510, 478), r.clip(), (r.lineCap = 'round'), n(768, 470, 768, 26, 7, '#584231'));
  for (let i = 0; i < 60; i++) {
    let s = (i + t()) / 60,
      a = 456 - s * 424,
      o = i % 2 ? 1 : -1,
      A = o * (0.36 + t() * 0.64) * 190 * (1 - s) ** 0.52,
      l = (t() - 0.45) * 74 + 30;
    n(768, a, 768 + A, a - l, 3, '#38412a');
    for (let c = 0; c < 16; c++) {
      let h = t(),
        f = 768 + A * h,
        u = a - l * h,
        p = 12 + 18 * h + 6 * s + t() * 9,
        g = o * (8 + t() * 32),
        m = (t() - 0.42) * 82,
        d = e && c % 2 ? 'hsl(207 18% ' + (p + 50) + '%)' : 'hsl(89 31% ' + p + '%)';
      n(f, u, f + g, u + m, 4, d);
      for (let v = 0; v < 14; v++) {
        let x = t(),
          y = f + g * x,
          E = u + m * x;
        n(y, E, y + o * (t() * 19 - 4), E - t() * 20, 1.2 + t() * 2.2, d);
      }
    }
  }
  r.restore();
}

function coniferGeo(r) {
  let t = [];
  for (let e = 0; e < 78; e++) {
    let n = e / 78,
      i = e * 2.4 + 0.43 * r(),
      s = Math.sin(i),
      a = Math.cos(i),
      o = 2.1 + n * 8.7,
      A = (0.24 + 2.8 * (1 - n) ** 0.74) * (0.49 + 0.64 * r()),
      l = A * (0.32 * n - 0.36 + 0.22 * r()) + 0.82 * n ** 6,
      c = A * 0.49 + 0.08,
      h = c * (r() - 0.5);
    t.push([V3(s * A * 0.42, o + l * 0.5, a * A * 0.42), V3(-a * c, h, s * c), V3(s * A * 0.58, l * 0.68, a * A * 0.58), BOUGH, V3(0, o - 1.6, 0)]);
  }
  return cards(t, [[new THREE.CylinderGeometry(0.028, 0.195, 10.7, 7), M4(0, 5.25, 0)]]);
}

function drawCrowd(r, t, e) {
  let n = rng(752),
    i = ['#923533', '#ad761f', '#233f7a', '#b8c2ca', '#ffc251', '#c4c5cb', '#a24326', '#263345', '#1b1d30', '#202838', '#597583', '#3d4853'],
    s = ['#d09969', '#ac7043', '#dcab88', '#7b472f', '#a16443'],
    a = (l) => l[Math.floor(n() * l.length)],
    o = (l, c, h, f, u, p) => {
      ((r.strokeStyle = p), (r.lineWidth = u), r.beginPath(), r.moveTo(l, c), r.lineTo(h, f), r.stroke());
    };
  r.lineCap = 'round';
  for (let l = 0; l < 47; l++) {
    if (l % 16 === 15 || n() < 0.08) continue;
    let c = l * 44 + 13 + n() * 13,
      h = 58 + n() * 44,
      f = a(s),
      u = a(i);
    ((r.fillStyle = '#10101c'), r.fillRect(c - 14, h + 56, 28, 90), r.save(), r.translate(c, h), r.rotate((n() - 0.5) * 0.25));
    for (let g of [-1, 1]) {
      let m = n() < 0.36 ? -n() * 54 : n() * 20 + 46;
      (o(14 * g, 27, 27 * g, m, 7, f), o(13 * g, 24, 19 * g, 24 + (m - 24) * 0.46, 11, u), o(27 * g, m, 28 * g, m - 3, 8, f));
    }
    let p = r.createLinearGradient(-18, 0, 18, 0);
    (p.addColorStop(0, '#171a24'),
      p.addColorStop(0.45, u),
      p.addColorStop(1, '#1c1b29'),
      (r.fillStyle = p),
      r.beginPath(),
      r.roundRect(-17, 13, 34, 57, 9),
      r.fill(),
      n() < 0.55 && ((r.fillStyle = '#fff9'), r.fillRect(-8, 26, 16, 4)),
      (r.fillStyle = f),
      r.beginPath(),
      r.ellipse(0, 5, 9.4, 12, 0, 0, 7),
      r.fill(),
      (r.fillStyle = n() < 0.6 ? '#271d1a' : a(i)),
      r.beginPath(),
      r.arc(0, 2, 10, Math.PI, 6.28),
      r.fill(),
      n() < 0.55 && r.fillRect(-9, 1, 21, 4),
      r.restore());
  }
  let A = r.createLinearGradient(0, 48, 0, e);
  (A.addColorStop(0, '#06091a00'),
    A.addColorStop(1, '#06091aed'),
    (r.globalCompositeOperation = 'source-atop'),
    (r.fillStyle = A),
    r.fillRect(0, 0, t, e));
}

function buildStadium(r, t, e) {
  let n = r.g,
    i = rng(810),
    s = tex(
      canvas(2048, 128, (m, d, v) => {
        ((m.fillStyle = '#090e19'),
          m.fillRect(0, 0, d, v),
          (m.fillStyle = '#ef3730'),
          m.fillRect(0, 7, 1050, 114),
          (m.font = 'italic 900 88px "Barlow Condensed"'),
          (m.textBaseline = 'middle'),
          (m.fillStyle = '#fff'),
          m.fillText('FULL THROTTLE   /   MX', 72, 66, 770),
          m.fillText('SUPERCROSS', 1240, 66));
        for (let x of [860, 1800])
          for (let y = 0; y < 4; y++) {
            m.beginPath();
            for (let [E, b] of [
              [0, 30],
              [21, 30],
              [-4, 98],
              [-25, 98],
            ])
              m.lineTo(x + E + y * 37, b);
            m.fill();
          }
        m.fillStyle = '#0005';
        for (let x = 0; x < v; x += 4) m.fillRect(0, x, d, 1);
      }),
    );
  s.wrapS = THREE.RepeatWrapping;
  let a = new THREE.MeshBasicMaterial({ map: s, color: C3('#fff').multiplyScalar(1.45) }),
    o = [],
    A = [],
    l = tex(
      canvas(256, 256, (m) => {
        let d = m.createRadialGradient(128, 128, 0, 128, 128, 128);
        for (let [v, x] of [
          [0, 1],
          [0.05, 0.87],
          [0.16, 0.42],
          [0.38, 0.1],
          [1, 0],
        ])
          d.addColorStop(v, 'rgba(184,210,255,' + x + ')');
        ((m.fillStyle = d), m.fillRect(0, 0, 256, 256));
      }),
    ),
    c = new THREE.SpriteMaterial({ map: l, transparent: !0, blending: THREE.AdditiveBlending, depthWrite: !1, opacity: 0.82 }),
    h = [];
  for (let [m, d, v, x] of [
    [0, -e, 0, t * 2],
    [0, e, Math.PI, t * 2],
    [-t - 1, 0, Math.PI / 2, e * 2],
    [t + 1, 0, -Math.PI / 2, e * 2],
  ]) {
    let y = M4(m, 0, d, 0, v, 0),
      E = (b, T, S, M, w, R) => o.push([new THREE.BoxGeometry(b, T, S), '#202636', y.clone().multiply(M4(M, w, R))]);
    for (let [b, T] of [
      [1.23, 0.66],
      [12.24, -8.1],
      [24.1, -21.9],
    ]) {
      let S = new THREE.PlaneGeometry(x + Math.max(0, -T * 2), 1.37),
        M = S.attributes.uv;
      for (let w = 0; w < 4; w++) M.setX(w, M.getX(w) * Math.round(x / 26));
      (S.translate(0, b, T), S.applyMatrix4(y), n.add(new THREE.Mesh(S, a)), E(x + Math.max(0, -T * 2), 1.59, 0.18, 0, b, T - 0.11));
    }
    E(x + 48, 1.1, 14, 0, 26, -19);
    for (let b = -x / 2; b <= x / 2; b += 8) E(0.25, 15, 0.25, b, 18, -19);
    for (let b = 0; b < Math.floor(x / 23); b++) {
      let T = ((b + 0.5) / Math.floor(x / 23) - 0.5) * x;
      E(8.8, 1.9, 1, T, 24.8, -12.7);
      for (let M = 0; M < 12; M++)
        for (let w = 0; w < 2; w++)
          A.push([new THREE.BoxGeometry(0.5, 0.42, 0.09), null, y.clone().multiply(M4(T + (M - 5.5) * 0.69, 24.4 + w * 0.73, -12.12))]);
      let S = new THREE.Sprite(c);
      (S.position.set(T, 24.8, -11.3).applyMatrix4(y), S.scale.set(33, 25, 1), n.add(S));
    }
    for (let b = 0; b < x * 2; b++) {
      let T = i() * 11,
        S = i() > 0.5,
        M = V3((i() - 0.5) * x, 3.3 + T * 0.75 + (S ? 11.5 : 0), 0.44 - T * 1.05 - (S ? 9 : 0)).applyMatrix4(y);
      h.push(M.x, M.y, M.z);
    }
  }
  let f = new THREE.Mesh(bake(A, !1), new THREE.MeshBasicMaterial({ color: C3('#eaf5ff').multiplyScalar(7) }));
  n.add(f, new THREE.Mesh(bake(o), new THREE.MeshStandardMaterial({ vertexColors: !0, metalness: 0.57 })));
  let u = new THREE.BufferGeometry();
  u.setAttribute('position', new THREE.Float32BufferAttribute(h, 3));
  let p = new THREE.ShaderMaterial({
    transparent: !0,
    depthWrite: !1,
    blending: THREE.AdditiveBlending,
    uniforms: { t: r.crowdT },
    vertexShader: `uniform float t; varying float light;
      void main(){ vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float beat=sin(t*2.+position.x*79.+position.z*34.+position.y*41.);
        light=.19+smoothstep(.998,1.,beat);
        gl_PointSize=clamp((.2+light)*300./max(1.,-p.z),1.,8.);
      }`,
    fragmentShader: `varying float light;void main(){
      gl_FragColor=vec4(.8,.93,1.,light*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));
    }`,
  });
  n.add(new THREE.Points(u, p));
  let g = new THREE.DirectionalLight('#b2d8ff', 1.5);
  (g.position.set(-4, 2, 3), n.add(g));
}

function buildFences(r) {
  let t = r.t,
    e = r.night,
    n = rng(3317),
    i = [],
    s = [],
    a = [],
    o = ['#194dc9', '#ffb510', '#ed2820', '#f7f6ed'],
    A = C3();
  for (let g of [-1, 1]) {
    for (let m = 0; m < t.len; m += 2.35) {
      let d = t.ix(m);
      if (!e || Math.abs(t.K[d]) > 0.034 || m < 10) continue;
      let v = t.at(m, (t.W[d] + 1.08) * g, {});
      if (!r.free(v.x, v.z, 0.55)) continue;
      let x = t.at(m + 1, (t.W[d] + 1.08) * g, {});
      s.push([M4(v.x, v.y + 0.185, v.z, 0, v.yaw).multiply(new THREE.Matrix4().makeRotationX(-Math.atan2(x.y - v.y, 1))), o[Math.floor(m / 18) % 4]]);
    }
    for (let m = 6; m < t.len; m += 0.41 + n() * 0.55) {
      let d = t.W[t.ix(m)] * (0.83 + n() * 0.36),
        v = t.at(m, d * g, {}),
        x = 0.014 + n() ** 3 * 0.075;
      a.push([
        M4(v.x, v.y, v.z, n(), n(), n(), x),
        A.copy(C3(r.L.dA))
          .lerp(C3(r.L.dB), n())
          .multiplyScalar(0.42 + n() * 0.52)
          .clone(),
      ]);
    }
    for (let m of t.jumps) {
      let d = t.at(m.lip, g * (t.W[t.ix(m.lip)] + 1.7), {});
      r.free(d.x, d.z, 0.6) && i.push([d, m.gap >= 19]);
    }
  }
  function l(g, m, d = null) {
    let v = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.85, map: d }), m.length);
    (m.forEach(([x, y], E) => {
      (v.setMatrixAt(E, x), v.setColorAt(E, C3(y)));
    }),
      (v.receiveShadow = !0),
      (v.castShadow = v.count < 2e3),
      r.g.add(v));
  }
  if (s.length) {
    let g = tex(
      canvas(512, 128, (m, d, v) => {
        ((m.fillStyle = '#eee'),
          m.fillRect(0, 0, d, v),
          (m.fillStyle = '#1d2029'),
          m.fillRect(12, 0, 12, v),
          m.fillRect(d - 24, 0, 12, v),
          (m.textAlign = 'center'),
          (m.font = 'italic 900 89px "Barlow Condensed"'),
          m.fillText('FT / MX', 256, 98));
        for (let x = 0; x < 1700; x++) ((m.fillStyle = '#24160940'), m.fillRect(n() * d, v - 34 * n() ** 2, 2, 2));
      }),
    );
    l(new THREE.BoxGeometry(0.56, 0.46, 2.04), s, g);
  }
  r.q > 0 && l(new THREE.IcosahedronGeometry(1, 0), a);
  let c = tex(
      canvas(256, 1024, (g, m, d) => {
        ((g.fillStyle = '#ffffff'),
          g.fillRect(0, 0, m, d),
          g.translate(128, 510),
          g.rotate(-Math.PI / 2),
          (g.textAlign = 'center'),
          (g.fillStyle = '#101522'),
          (g.font = 'italic 900 194px "Barlow Condensed"'),
          g.fillText('FT / MX', 0, 66),
          g.fillRect(-510, -125, 1024, 20),
          g.fillRect(-510, 105, 1024, 20));
        for (let v = -1; v <= 1; v += 2) for (let x = 0; x < 3; x++) g.fillRect(v * (333 + x * 43), -96, 24, 192);
      }),
    ),
    h = new THREE.PlaneGeometry(0.62, 2.75, 3, 10),
    f = h.attributes.position;
  for (let g = 0; g < f.count; g++) {
    let m = f.getX(g) + 0.31,
      d = f.getY(g) + 1.375;
    f.setXYZ(g, m, 0.54 + d - Math.max(d - 2.55, 0) * m * 2.7, m * m * 0.38);
  }
  h.computeVertexNormals();
  let u = new THREE.MeshStandardMaterial({ map: c, roughness: 0.68, side: THREE.DoubleSide });
  u.onBeforeCompile = (g) => {
    ((g.uniforms.time = r.crowdT),
      (g.vertexShader =
        `uniform float time;
` +
        g.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
      transformed.z+=position.x*.19*sin(time*3.7+position.y*4.+instanceMatrix[3].x);
    `,
        )));
  };
  let p = new THREE.InstancedMesh(h, u, i.length);
  (i.forEach(([g, m], d) => {
    (p.setMatrixAt(d, M4(g.x, g.y, g.z, 0, g.yaw + Math.PI - 0.36)), p.setColorAt(d, C3(m ? '#ff6731' : '#ffdf48')));
  }),
    (p.castShadow = !0),
    r.g.add(p));
}

function buildGarage(r) {
  let t = r.gs,
    e = [],
    n = [],
    i = [],
    s = [],
    a = (d, v, x, y, E, b, T, S, M = 0) => d.push([box(v, x, y, E, b, T, 0, 0, M), S]),
    o = SURF.floor.clone(),
    A = SURF['floor-n'].clone();
  for (let d of [o, A]) (d.repeat.set(6, 6), (d.needsUpdate = !0));
  let l = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({
      color: '#515867',
      map: o,
      normalMap: A,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: o,
      roughness: 0.69,
      metalness: 0.31,
    }),
  );
  ((l.rotation.x = -Math.PI / 2), (l.receiveShadow = !0), t.add(l));
  for (let d = -8; d <= 8; d += 0.48) a(n, 0.025, 7, 0.07, d, 3.5, -4.13, '#262c36');
  for (let d of [-1, 1]) {
    let v = 3.27 * d;
    for (let y = 0; y < 2; y++) {
      let E = v + d * y * 1.4;
      (a(e, 1.37, 1.14, 0.66, E, 0.64, -3.53, '#14171d'), a(n, 1.4, 0.059, 0.76, E, 1.24, -3.52, '#676d7a'));
      for (let b = 0; b < 6; b++)
        (a(e, 1.29, 0.15, 0.045, E, 0.2 + 0.172 * b, -3.19, b === 5 ? '#a32018' : '#222834'),
          a(n, 1.19, 0.019, 0.06, E, 0.25 + 0.172 * b, -3.153, '#747e8b'));
      for (let b = 0; b < 4; b++)
        (a(e, 0.13, 0.26, 0.17, E - 0.44 + b * 0.18, 1.4, -3.41, b % 2 ? '#202735' : '#91301d'),
          a(s, 0.072, 0.025, 0.1, E - 0.44 + b * 0.18, 1.54, -3.41, '#ec4b25'));
      (a(e, 1.38, 1.16, 0.47, E, 2.9, -3.64, '#202530'), a(i, 1.28, 0.025, 0.11, E, 2.31, -3.41, '#fff'));
    }
    for (let y = 0; y < 3; y++) {
      let E = d * (2.06 + 0.22 * y);
      (a(e, 0.145, 4.8, 0.22, E, 2.1, -3.96, '#11151d', -0.29),
        a(y ? s : i, y ? 0.057 : 0.083, 4.72, 0.02, E, 2.1, -3.837, y ? '#ff3310' : '#fff', -0.29));
    }
    let x = new THREE.PointLight(d > 0 ? '#ff3919' : '#69aaff', 6, 4, 2);
    (x.position.set(d * 2, 1.5, -2.7), t.add(x));
    for (let y = 0; y < 5; y++) a(e, 8e-3, 1e-3, 14, d * (0.5 + y * 1.6), 1e-3, 0, '#14181f');
    (a(s, 0.024, 2e-3, 8, d * 1.85, 3e-3, 0.5, '#ff3b20'), a(e, 0.095, 1e-3, 8, d * 1.93, 3e-3, 0.5, '#131720'));
  }
  for (let d = 0; d < 5; d++) (a(e, 13, 0.22, 0.33, 0, 3.65, -3 + d * 1.55, '#222936'), a(i, 4.2, 0.04, 0.16, 0, 3.525, -3 + d * 1.55, '#ecf5ff'));
  function c(d, v) {
    t.add(new THREE.Mesh(bake(d), v));
  }
  (c(e, new THREE.MeshStandardMaterial({ vertexColors: !0, metalness: 0.28, roughness: 0.44 })),
    c(n, new THREE.MeshStandardMaterial({ vertexColors: !0, metalness: 0.73, roughness: 0.32 })));
  for (let d of [i, s]) c(d, new THREE.MeshBasicMaterial({ vertexColors: !0, color: C3('#fff').multiplyScalar(d === i ? 4.3 : 1.9) }));
  let h = new THREE.DirectionalLight('#afceff', 2.4);
  (h.position.set(-2, 3, -5), t.add(h));
  let f = new THREE.SpotLight('#ff5421', 15, 7, 0.77, 0.6);
  (f.position.set(2, 2.3, -1.8), t.add(f));
  let u = tex(
      canvas(1024, 2048, (d, v, x) => {
        ((d.fillStyle = '#10141a'), d.fillRect(0, 0, v, x));
        let y = rng(121);
        for (let E = 0; E < 58e3; E++) ((d.fillStyle = y() < 0.5 ? '#0005' : '#ffffff09'), d.fillRect(y() * v, y() * x, 1 + y() * 8, 2));
        ((d.strokeStyle = '#383d46'),
          (d.lineWidth = 4),
          d.strokeRect(22, 22, v - 44, x - 44),
          (d.textAlign = 'center'),
          (d.font = 'italic 900 63px "Barlow Condensed"'));
        for (let E = 0; E < 2; E++) {
          (d.translate(0, x),
            d.rotate(-Math.PI / 2),
            d.save(),
            d.translate(x, 152),
            d.rotate(Math.PI),
            (d.fillStyle = '#ced1d5'),
            d.fillText('F U L L   T H R O T T L E      /      M X', x * 0.5, 96),
            d.restore());
          for (let b of [160, 1610]) for (let T = 0; T < 8; T++) ((d.fillStyle = T % 2 ? '#ff3b16' : '#aa2115'), d.fillRect(b + 34 * T, 52, 23, 46));
          ((d.fillStyle = '#cf2913'), d.fillRect(0, 0, x, 16), d.translate(0, v), d.rotate(-Math.PI / 2));
        }
      }),
    ),
    p = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.018, 2.91), new THREE.MeshStandardMaterial({ map: u, roughness: 0.8 }));
  ((p.position.y = 0.012), (p.receiveShadow = !0), r.table.add(p));
  let g = tex(
      canvas(256, 256, (d, v, x) => {
        let y = d.createRadialGradient(128, 128, 1, 128, 128, 128);
        (y.addColorStop(0, '#000d'), y.addColorStop(0.4, '#0009'), y.addColorStop(1, '#0000'), (d.fillStyle = y), d.fillRect(0, 0, v, x));
      }),
    ),
    m = new THREE.MeshBasicMaterial({ map: g, transparent: !0, depthWrite: !1 });
  for (let [d, v, x, y] of [
    [0, 0, 1.6, 2.7],
    [0, 0.75, 0.55, 0.84],
    [0, -0.74, 0.55, 0.84],
    [1.15, 0.36, 1, 0.5],
  ]) {
    let E = new THREE.Mesh(new THREE.PlaneGeometry(x, y), m);
    ((E.rotation.x = -Math.PI / 2), E.position.set(d, d ? 7e-3 : 0.025, v), (d ? t : r.table).add(E), d && (r.footShadow = E));
  }
}

function garageWall(r, t) {
  let e = r.wallC.getContext('2d'),
    n = r.wallC.width,
    i = r.wallC.height,
    s = e.createRadialGradient(n / 2, i * 0.62, 10, n / 2, i * 0.64, 633);
  (s.addColorStop(0, '#354259'),
    s.addColorStop(0.61, '#111824'),
    s.addColorStop(1, '#080910'),
    (e.fillStyle = s),
    e.fillRect(0, 0, n, i),
    (e.textAlign = 'center'),
    (e.textBaseline = 'middle'),
    (e.fillStyle = '#728099'),
    (e.font = 'italic 900 309px "Barlow Condensed"'),
    e.fillText(t.num || '0', n / 2, 584, 340),
    (e.font = 'italic 800 24px "Barlow Condensed"'),
    (e.fillStyle = '#cfdeee'),
    e.fillText('F T   /   M X      •      R A C E   D I V I S I O N', n / 2, 441),
    (r.wallT.needsUpdate = !0));
}
