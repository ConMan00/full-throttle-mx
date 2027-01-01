/* The race itself: starting, riding, crashes, cameras */

const store = {
  get(k, d) {
    try {
      let v = localStorage.getItem('fullroost.' + k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('fullroost.' + k, JSON.stringify(v));
    } catch {}
  },
};

const RIVALS = [
  ['Cole Maddox', '3'],
  ['Jett Sandoval', '18'],
  ['Remy Duchamp', '51'],
  ['Tuck Hollis', '94'],
  ['Nico Ferrante', '21'],
  ['Wyatt Boone', '7'],
  ['Kai Lindqvist', '243'],
  ['Dax Okafor', '66'],
  ['Levi Crane', '32'],
  ['Mateo Rios', '115'],
  ['Finn Gallagher', '45'],
];

const POINTS = [25, 22, 20, 18, 16, 15, 14, 13, 12, 11, 10, 9];

const fmt = (t) => (t == null || !isFinite(t) ? '–' : `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`);

const PAL = [
  ['#1a5fd0', '#ffffff', '#101014'],
  ['#f2c500', '#101014', '#1a5fd0'],
  ['#0d9a55', '#ffffff', '#101014'],
  ['#e8590c', '#101014', '#ffffff'],
  ['#f4f4f2', '#d7182a', '#101014'],
  ['#18181b', '#f2c500', '#ffffff'],
  ['#27b3c9', '#101014', '#ffffff'],
  ['#d7182a', '#ffffff', '#101014'],
  ['#6a2fb0', '#f2c500', '#ffffff'],
  ['#f4f4f2', '#1a5fd0', '#d7182a'],
  ['#8bc220', '#101014', '#ffffff'],
];

const pickOf = (o, r) => {
  let k = Object.keys(o);
  return k[Math.floor(r() * k.length)];
};

function rivalLook(i, cls) {
  let mk = Object.keys(MAKES)[(i * 5 + 1) % 6],
    r = rng(i * 97 + 5),
    p = i < 7 ? MAKES[mk].c : PAL[i % PAL.length],
    q = r() < 0.6 ? p : PAL[(i + 4) % PAL.length];
  return Object.assign({}, DEFAULT_LOOK, {
    bike: cls,
    make: mk,
    frame: MAKES[mk].frame,
    c1: p[0],
    c2: p[1],
    c3: p[2],
    graphic: r() < 0.75 ? 'factory' : pickOf(GRAPHICS, r),
    team: anyTeam(rng(i * 31 + 7)),
    deal: anyTeam(rng(i * 53 + 11)),
    rim: r() < 0.7 ? MAKES[mk].rim : p[1],
    seat: MAKES[mk].seat,
    num: RIVALS[i][1],
    name: RIVALS[i][0].split(' ')[1],
    exhaust: ['ti', 'black', 'polished'][i % 3],
    plateBg: MAKES[mk].plate[0],
    plateNum: MAKES[mk].plate[1],
    helmet: pickOf(HELMETS, r),
    h1: q[1],
    h2: q[0],
    h3: q[2],
    visor: q[0],
    lens: ['#e8742c', '#2c7be8', '#3bbd6e', '#c0c4ca'][i % 4],
    gog: q[2],
    kit: r() < 0.5 ? 'factory' : pickOf(KITS, r),
    j1: q[0],
    j2: q[1],
    j3: q[2],
    p1: r() < 0.5 ? q[0] : '#1b1b1f',
    p2: q[1],
    b1: r() < 0.5 ? '#f2f2f0' : '#1b1b1f',
    b2: q[0],
    glove: q[1],
    brace: r() < 0.2,
    chest: r() < 0.3,
  });
}

/* bikes saved before each brand had its own parts: pick up the brand's frame, rims, seat and plate colours, unless they were changed by hand */
function newColours(L) {
  let m = MAKES[L.make],
    old = { rk: '#b9bdc2', vantor: '#1f2226', tsuro: '#c4c8cd', kestrel: '#1c1e22', solara: '#a8adb3', borealis: '#8f979f', volta: '#3a3e44' }[L.make];
  if (m && L.frame === old && L.seat === '#17171a' && L.rim === '#1b1b1e' && L.plateBg === '#ffffff')
    Object.assign(L, { frame: m.frame, rim: m.rim, seat: m.seat, plateBg: m.plate[0], plateNum: m.plate[1] });
  return L;
}

/* riders still wearing every piece of the old standard gear get the new one. This happens once, so the same colours picked later on stay */
const OLD_GEAR = { kit: 'factory', j1: '#d7182a', j2: '#ffffff', j3: '#091837', p1: '#101c35', p2: '#d7182a', glove: '#ffffff', b1: '#ffffff', b2: '#d7182a', brace: !0 };

function newGear(L) {
  if (store.get('gear', 1) >= 2) return L;
  if (Object.keys(OLD_GEAR).every((k) => L[k] === OLD_GEAR[k])) {
    for (let k in OLD_GEAR) L[k] = DEFAULT_LOOK[k];
    store.set('look', L);
  }
  store.set('gear', 2);
  return L;
}

/* a stock helmet with its old goggles gets the new frame and lens colours, once. Goggle colours somebody picked stay */
const OLD_GOGGLES = { jet: ['#16161a', '#e8742c'], night: ['#17181a', '#3a3f47'], hornet: ['#17181a', '#f2c500'], recon: ['#17181a', '#e8742c'] };

function newGoggles(L) {
  if (store.get('goggles', 0) >= 1) return L;
  for (let k in OLD_GOGGLES) {
    let s = LIDS[k],
      o = OLD_GOGGLES[k];
    if (L.gog === o[0] && L.lens === o[1] && L.helmet === s[1] && L.h1 === s[2] && L.h2 === s[3] && L.h3 === s[4] && L.visor === s[5]) {
      ((L.gog = s[6]), (L.lens = s[7]), store.set('look', L));
      break;
    }
  }
  store.set('goggles', 1);
  return L;
}

class Game {
  constructor(el) {
    ((this.set = Object.assign(
      { q: 1, vol: 0.7, motor: 1, rivals: 0.8, world: 1, mouse: !0, sens: 1, rumble: !0, dz: 0.1, cam: 0, shake: 1, units: 'mph' },
      store.get('settings', {}),
    )),
      (this.look = newGoggles(newGear(newColours(Object.assign({}, DEFAULT_LOOK, store.get('look', {})))))));
    {
      let o = this.look.setup || {},
        n2 = (this.look.setup = {});
      for (let k in STOCK) o[k] !== void 0 && (n2[k] = o[k]);
    }
    // everybody starts with sponsors of their own
    store.get('look', {}).team || Object.assign(this.look, { team: anyTeam(), deal: anyTeam() });
    ((this.look.team = sponsorKey(this.look.team)), (this.look.deal = sponsorKey(this.look.deal, DEALS)));
    (this.look.v2 || Object.assign(this.look, { v2: 1, graphic: 'factory', kit: 'factory' }),
      BIKES[this.look.bike] || (this.look.bike = '250'),
      makesOf(this.look.bike).includes(this.look.make) || (this.look.make = makesOf(this.look.bike)[0]),
      (this.best = store.get('best', {})));
    let r = (this.r = new THREE.WebGLRenderer({ canvas: el, antialias: !1, powerPreference: 'high-performance' })),
      n = r.getContext(),
      i = n.getExtension('WEBGL_debug_renderer_info'),
      s = i ? String(n.getParameter(i.UNMASKED_RENDERER_WEBGL)) : '';
    this.software = /swiftshader|llvmpipe|software|basic render|warp/i.test(s);
    let THREE2 = /GeForce RTX|Radeon RX [6-9]\d{3}|Apple M\d+ (?:Pro|Max|Ultra)/i.test(s),
      r2 = this.software ? 'softwareQuality' : 'gpuQuality';
    if (
      ((!(this.set.renderVersion >= 2) || (this.set.wasSoftware != null && this.set.wasSoftware !== this.software)) &&
        (this.set.q = this.set[r2] ?? (this.software ? 0 : THREE2 ? 2 : 1)),
      (this.set.renderVersion = 2),
      (this.set.wasSoftware = this.software),
      location.protocol === 'file:' && new URLSearchParams(location.search).has('window'))
    ) {
      let A = s.match(/GeForce [A-Z]+ \d+(?: Ti)?|Radeon RX \d+\w*/i);
      document.title = 'Full Throttle MX · ' + (this.software ? 'Software rendering' : A?.[0] || 'GPU');
    }
    ((r.toneMapping = THREE.ACESFilmicToneMapping),
      (r.toneMappingExposure = 1),
      (r.shadowMap.enabled = !0),
      (r.shadowMap.type = THREE.PCFSoftShadowMap),
      (this.cam = new THREE.PerspectiveCamera(62, 1, 0.08, 1100)),
      (this.pr = 1),
      (this.ft = 16),
      (this.input = new Input()),
      (this.snd = new Sound()),
      this.applySettings(),
      (this.mode = 'menu'),
      (this.time = 0),
      (this.lens = new Lens(r)),
      this.garage(),
      addEventListener('resize', () => this.size()),
      this.size(),
      el.addEventListener('webglcontextlost', (e) => e.preventDefault()));
  }
  applySettings() {
    let s = this.set,
      i = this.input;
    ((i.mouse = s.mouse),
      (i.sens = s.sens),
      (i.rumbleOn = s.rumble),
      (i.dz = s.dz),
      Object.assign(i.keys, store.get('keys', {})),
      Object.assign(i.pads, store.get('pads', {})),
      freeKeys(i.keys, 'None'),
      freeKeys(i.pads, -1),
      this.quality !== s.q &&
        ((s[this.software ? 'softwareQuality' : 'gpuQuality'] = s.q),
        (this.quality = s.q),
        (this.pr = 1),
        (this.sampleTime = 0),
        (this.frames = 0),
        (this.headroom = 0),
        (this.r.shadowMap.enabled = s.q > 0),
        (this.r.shadowMap.type = s.q === 2 ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap),
        (this.r.shadowMap.needsUpdate = !0)),
      this.snd.volume(s.vol, s),
      store.set('settings', s));
  }
  size() {
    let w = Math.max(innerWidth, 1),
      h = Math.max(innerHeight, 1),
      n = this.software ? [108e4, 1658880, 2304e3] : [1658880, 2304e3, 4194304];
    this.maxPR = Math.min(devicePixelRatio || 1, Math.sqrt(n[this.set.q] / (w * h)));
    let i = this.maxPR * this.pr;
    this.r.setDrawingBufferSize(w, h, i);
    let s = document.getElementById('renderSize');
    if ((s && (s.textContent = this.renderSize()), (this.cam.aspect = w / h), this.cam.updateProjectionMatrix(), this.garView(), this.dust))
      for (let d of [this.dust, this.clod]) d.mat.uniforms.h.value = h * i * 0.8;
    this.still = !1;
  }
  tuneTextures(t) {
    this.software &&
      t.traverse((e) => {
        let n = e.material?.map;
        n?.anisotropy > 1 && ((n.anisotropy = 1), (n.needsUpdate = !0));
      });
  }
  renderSize() {
    let t = this.r.getContext();
    return (this.software ? 'Software' : 'GPU') + ' · ' + t.drawingBufferWidth + ' × ' + t.drawingBufferHeight;
  }
  pace(t) {
    if (this.set.q === 2 || document.hidden || this.photo || this.paused || ((this.sampleTime += t), this.frames++, this.sampleTime < 1.2)) return;
    let e = this.sampleTime / this.frames;
    ((this.sampleTime = 0), (this.frames = 0));
    let n = this.pr;
    (e > (this.software ? 0.037 : 0.024)
      ? ((this.pr = Math.max(0.9, this.pr - 0.05)), (this.headroom = 0))
      : e < (this.software ? 0.027 : 0.019)
        ? ++this.headroom >= 2 && ((this.pr = Math.min(1, this.pr + 0.05)), (this.headroom = 0))
        : (this.headroom = 0),
      this.pr !== n && this.size());
  }
  garView() {
    let w = innerWidth,
      h = innerHeight;
    this.mode === 'menu' || this.mode === 'garage'
      ? this.gfocus === 'all'
        ? this.cam.setViewOffset(w, h, w / h < 0.8 ? 0 : -w * 0.168, w / h < 0.8 ? h * 0.07 : 0, w, h)
        : w > 900
          ? this.cam.setViewOffset(w, h, -w * (this.goff ?? 0.17), 0, w, h)
          : this.cam.setViewOffset(w, h, 0, h * 0.2, w, h)
      : this.cam.clearViewOffset();
  }
  garage() {
    let s = (this.gs = new THREE.Scene());
    s.background = C3('#101214');
    let env = new THREE.Scene();
    env.background = C3('#6d6f72');
    let lit = (x, y, z, w2, h, i) => {
      let m = new THREE.Mesh(
        new THREE.PlaneGeometry(w2, h),
        new THREE.MeshBasicMaterial({ color: C3('#fff').multiplyScalar(i), side: THREE.DoubleSide }),
      );
      (m.position.set(x, y, z), m.lookAt(0, 0, 0), env.add(m));
    };
    (lit(0, 6, 0, 7, 1.2, 4), lit(-6, 3, 3, 1.4, 5, 5), lit(6, 3, 2, 1.4, 5, 4), lit(0, 2, 7, 8, 0.8, 2));
    let fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#4a3b2f' }));
    if (((fl.rotation.x = -Math.PI / 2), (fl.position.y = -1), env.add(fl), !this.software)) {
      let pm = new THREE.PMREMGenerator(this.r);
      ((s.environment = pm.fromScene(env, 0.03).texture), pm.dispose());
    }
    let k = new THREE.DirectionalLight('#fff6ea', 2.6);
    (k.position.set(3.5, 6, 4), (k.castShadow = !0));
    let a = this.set.q === 2 ? 2048 : 1024;
    (k.shadow.mapSize.set(a, a),
      Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }),
      (k.shadow.bias = -4e-4),
      (k.shadow.normalBias = 0.02),
      (k.shadow.radius = 5),
      s.add(k, new THREE.HemisphereLight('#fff', '#8c7a68', 0.5)),
      (this.wallC = canvas(2048, 1024, () => {})),
      (this.wallT = tex(this.wallC)));
    let w = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), new THREE.MeshStandardMaterial({ map: this.wallT, roughness: 0.9, envMapIntensity: 0.5 }));
    (w.position.set(0, 3.2, -4.2), (w.receiveShadow = !0), s.add(w), (s.fog = new THREE.Fog('#101214', 7, 17)));
    let T = (this.table = new THREE.Group());
    (s.add(T), buildGarage(this));
    let st = new THREE.Mesh(
      bake([
        [box(0.34, 0.03, 0.42, 0, 0.235, 0.02), '#c4152a'],
        [box(0.4, 0.03, 0.5, 0, 0.035, 0.02), '#c4152a'],
        ...[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([a2, b]) => [rod([a2 * 0.18, 0.04, 0.02 + b * 0.22], [a2 * 0.14, 0.235, 0.02 + b * 0.17], 0.016), '#c4152a']),
      ]),
      new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.5 }),
    );
    ((st.castShadow = !0), T.add((this.lift = st)));
    let tyre = wheelGeo(!1),
      tm = new THREE.MeshStandardMaterial(ASSETS ? { color: '#161616', roughness: 0.95 } : { vertexColors: !0, roughness: 0.95 });
    for (let [x, y, z] of [
      [-3.1, 0.06, -3],
      [-3.05, 0.175, -3.02],
      [-3.12, 0.29, -2.98],
      [-3.1, 0.405, -3],
      [3.3, 0.06, -3.3],
      [3.32, 0.175, -3.3],
    ]) {
      let m = new THREE.Mesh(ASSETS ? ASSETS.bike_lo.wr__tyre : tyre.tyre, tm);
      (m.position.set(x, y, z), (m.rotation.z = Math.PI / 2), (m.castShadow = !0), s.add(m));
    }
    ((this.gy = -0.62), (this.gyV = 0.12), this.refit());
  }
  refit() {
    let L = this.look;
    (this.gb && (this.gb.g.removeFromParent(), this.gb.dispose(), this.gr.g.removeFromParent(), this.gr.dispose()),
      (this.gb = new BikeModel(L, this.set.q === 0 ? 1 : 0)),
      (this.gr = new RiderModel(L, this.set.q === 0 ? 1 : 0)),
      this.table.add(this.gb.g),
      this.gs.add(this.gr.g),
      (this.gb.g.position.y = HB + 0.02 - 0),
      (this.lift.scale.y = ASSETS ? 1.46 : 1),
      garageWall(this, L),
      this.tuneTextures(this.gs),
      store.set('look', L));
  }
  drawGarage(dt) {
    ((this.spin = (this.spin || 0) + dt), this.dragging || (this.gy += this.gyV * dt));
    let T = this.table;
    T.rotation.y = this.gy;
    let focus = this.gfocus || 'all',
      fs = (this.fsim ||= {
        p: V3(),
        v: { x: 0, y: 0, z: 0 },
        leanY: 0,
        lean: 0,
        crouch: 0,
        speed: 0,
        grounded: !0,
        roll: 0,
        pitch: 0,
        delta: 0,
        load: 0,
        yaw: 0,
        r: 0,
        w: [
          { c: 0.06, spin: 0 },
          { c: 0.06, spin: 0 },
        ],
        legpose: 1,
      });
    ((fs.delta = Math.sin(this.spin * 0.5) * 0.08),
      (fs.yaw = this.gy),
      (fs.stand = !0),
      (fs.bike = this.gb.g),
      (fs.bikeKey = [this.look.make, this.look.bike, this.look.v2, this.set.q === 0].join()),
      // the rider leans on the bike, so they turn round with it
      (fs.at = this.onlyRider ? null : (fs.a1 ||= V3()).set(PERCH.x, 0, PERCH.z).applyAxisAngle(THREE.Object3D.DEFAULT_UP, this.gy - PERCH.bike)),
      (fs.syaw = this.onlyRider ? this.gy : PERCH.yaw + this.gy - PERCH.bike),
      (this.footShadow.visible = !this.soloBike || this.onlyRider),
      (this.footShadow.position.x = this.onlyRider ? 0 : fs.at.x + Math.sin(fs.syaw) * 0.25),
      (this.footShadow.position.z = this.onlyRider ? 0 : fs.at.z + Math.cos(fs.syaw) * 0.25),
      (T.visible = !this.onlyRider),
      (this.gr.g.visible = this.onlyRider || !this.soloBike),
      T.updateMatrixWorld(!0),
      this.gb.pose(fs, dt),
      this.gr.pose(fs, this.gb.g.matrixWorld, Math.min(dt, 0.03)));
    let V = {
        all: [
          [0.22, 0.94, 3.96],
          [0.22, 0.876, 0],
        ],
        bike: [
          [0, 1.05, 3.9],
          [0, 0.72, 0],
        ],
        bikeC: [
          [0, 0.98, 4],
          [0, 0.6, 0],
        ],
        bikeF: [
          [0, 0.75, 2.7],
          [0, 0.58, 0],
        ],
        head: [
          [0, 1.85, 1.75],
          [0, 1.66, 0],
        ],
        kit: [
          [0, 1.4, 3],
          [0, 1.15, 0],
        ],
        man: [
          [0, 1.05, 4.1],
          [0, 0.88, 0],
        ],
        mhead: [
          [0, 1.68, 1.75],
          [0, 1.6, 0],
        ],
        mtop: [
          [0, 1.35, 2.35],
          [0, 1.2, 0],
        ],
        mglove: [
          [0, 1.25, 1.7],
          [0, 1.18, 0],
        ],
        mboot: [
          [0, 0.55, 1.9],
          [0, 0.28, 0],
        ],
      }[focus],
      a = Math.min(1, dt * 4),
      nar = focus === 'all' ? Math.max(1, ((innerWidth / innerHeight < 0.8 ? 1.13 : 1.72) * innerHeight) / innerWidth) : innerWidth < 900 ? 1.5 : 1;
    ((this.gc ||= V3(V[0][0], V[0][1], V[0][2] * nar)).lerp(_a.set(V[0][0], V[0][1], V[0][2] * nar), a),
      (this.gt ||= V3(...V[1])).lerp(_b.set(...V[1]), a),
      this.cam.position.copy(this.gc),
      (this.cam.fov = 38),
      this.cam.updateProjectionMatrix(),
      this.cam.lookAt(this.gt),
      (this.r.toneMappingExposure = 1.02),
      this.hide3d || (this.lens.draw(this, this.gs, this.cam, this.cam.position.distanceTo(this.gt), 6.5), this.ui?.labels()));
  }
  async startRace(o) {
    /* the freestyle park is always dry: in the wet no bike reaches the landings */
    TRACKS[o.track].fmx && o.rain && (o = Object.assign({}, o, { rain: !1 }));
    (this.endRace(), (this.o = o), (this.mode = 'load'), await new Promise((r2) => setTimeout(r2, 40)));
    let t = (this.t = new Track(o.track, o.layout, o.seed));
    this.scene = new THREE.Scene();
    let w = (this.w = new World(t, o.rain, this.set.q, this.r, this.software));
    (this.scene.add(w.g),
      (this.scene.fog = w.fog),
      (this.scene.environment = w.env),
      (this.scene.environmentIntensity = w.night ? 0.8 : 0.6),
      (this.clod = new Puffs(this.scene, 2600, !0)),
      (this.dust = new Puffs(this.scene, 700, !1)),
      (this.marks = new TyreMarks(this.scene)),
      (this.cD = C3(w.L.dA).lerp(C3(w.L.dB), 0.3).multiplyScalar(0.8)),
      (this.cL = C3(w.L.dB).lerp(C3('#fff0dc'), w.night ? 0.22 : 0.14)),
      (this.clock0 = null),
      (this.R = []));
    let n = o.net ? 0 : o.mode === 'race' || o.mode === 'champ' ? o.n : 0,
      cls = this.look.bike,
      slots = o.net ? Math.max(o.grid.length, 1) : n + 1,
      gap = Math.min(2.1, (t.W[0] * 2 - 2.4) / slots),
      order = [...Array(slots).keys()],
      r = rng(((Date.now() / 1e3) | 0) + 7),
      mine = o.net
        ? Math.max(
            0,
            o.grid.findIndex((x) => x.id === o.me),
          )
        : Math.floor(slots * 0.4);
    order.splice(order.indexOf(mine), 1);
    let rivals = o.net ? (this.net?.host ? o.grid.filter((x) => x.bot !== void 0).length : 0) : n,
      level = levelOf(o.skill),
      /* the computer riders practise here, on the bike they will race */
      plan = rivals ? await trainRivals(t, specOf({ bike: o.net ? o.cls : cls, make: 'rk' }), level, !!o.rain) : null,
      /* who is quick and who is slow changes every race */
      places = [...Array(slots).keys()].map((i) => (slots > 1 ? i / (slots - 1) : 0)).sort(() => r() - 0.5);
    let mk = (L, name, u, ai) => {
      let s = new Sim(t, specOf(L), L.setup, ai, o.rain);
      ((s.auto = ai || o.auto), s.place(t.len - 1.15, u));
      let q = {
        s,
        L,
        name,
        num: L.num,
        m: new BikeModel(L, ai || this.set.q < 2 ? 1 : 0),
        rd: new RiderModel(L, ai || this.set.q === 0 ? 1 : 0),
        dist: -1.15,
        ls: t.len - 1.15,
        lap: 0,
        lapT0: 0,
        laps: [],
        fin: 0,
        crT: 0,
        goodS: 0,
        ghost: 0,
        I: newInput(),
        ai: ai && plan ? makeRival(s, level, places[this.R.length] ?? r(), 1 + Math.floor(r() * 1e6), plan) : null,
        k: 1,
        spl: [],
      };
      return (
        trimForQuality(q, this.set.q, this.software),
        this.set.q > 0 && (!ai || this.set.q === 2) && addMud(q, w),
        contactShadows(q, w),
        this.scene.add(q.m.g, q.rd.g),
        this.R.push(q),
        q
      );
    };
    this.me = mk(this.look, this.look.name || 'You', (mine - (slots - 1) / 2) * gap, !1);
    for (let i = 0; i < n; i++) mk(rivalLook(i, cls), RIVALS[i][0], (order[i] - (slots - 1) / 2) * gap, !0);
    (this.tuneTextures(this.scene),
      (this.me.id = o.net ? o.me : 0),
      o.net &&
        o.grid.forEach((x, i) => {
          if (x.id === o.me) return;
          let L = x.bot === void 0 ? x.look : rivalLook(x.bot % RIVALS.length, o.cls),
            hosted = this.net?.host && x.bot !== void 0,
            q = mk(L, x.bot === void 0 ? x.name : RIVALS[x.bot % RIVALS.length][0], (i - (slots - 1) / 2) * gap, !0);
          ((q.id = x.id),
            (q.short = x.bot === void 0 ? x.name : RIVALS[x.bot % RIVALS.length][0].split(' ')[1]),
            hosted || ((q.ai = null), (q.net = !0), (q.seen = performance.now())),
            x.bot === void 0 && ((q.tag = nameTag(x.name, L.c1)), this.scene.add(q.tag)));
        }),
      (this.T = -4.2 - r() * 1.2),
      (this.running = !1),
      (this.done = !1),
      (this.msg = []),
      (this.holes = !1),
      (this.phase = 'grid'),
      (this.impact = 0),
      (this.air = 0),
      (this.sh = 0),
      (this.style = 0),
      (this.combo = 0),
      (this.comboUntil = 0),
      (this.cheerUntil = 0),
      (this.camP = null),
      (this.ghostRec = []),
      (this.gh = null));
    let gk = (this.gk = `${t.id}.${o.layout || 'std'}.${cls}.${o.rain ? 'w' : 'd'}.3`);
    if (
      (o.layout === 'mix' && delete this.best[gk],
      (this.bestLap = this.best[gk]?.t || null),
      (this.bestSpl = this.best[gk]?.spl || null),
      o.mode === 'time' && this.best[gk]?.g)
    ) {
      this.gh = this.best[gk].g;
      let m = (this.ghM = new BikeModel(Object.assign({}, this.look, { c1: '#ffffff', c2: '#cfd8e6', c3: '#9fb0c8', graphic: 'plain' }), 1));
      for (let k of Object.values(m.mats)) ((k.transparent = !0), (k.opacity = 0.28), (k.depthWrite = !1));
      (m.g.traverse((q) => (q.castShadow = !1)), (m.g.visible = !1), this.scene.add(m.g));
    }
    ((o.mode === 'free' || o.mode === 'time') && (this.T = -2.2),
      (this.still = !1),
      (this.headroom = 0),
      (this.sampleTime = 0),
      (this.frames = 0),
      (this.pr = 1),
      o.net && (this.T = -9),
      (this.mode = 'race'),
      (this.input.game = !0),
      this.snd.start(),
      this.size());
    for (let q of this.R) this.place(q, 0.016);
    (this.camera(0), this.w.update(0, this.cam, this.me.s.p), this.render());
  }
  endRace() {
    if (this.w) {
      for (let q of this.R) (q.m.dispose(), q.rd.dispose(), q.tag && (q.tag.material.map.dispose(), q.tag.material.dispose()));
      (this.ghM?.dispose(), (this.ghM = null), this.w.dispose());
      for (let x of [this.clod, this.dust]) (x.geo.dispose(), x.mat.dispose());
      (this.marks.g.dispose(),
        this.marks.mat.map.dispose(),
        this.marks.mat.dispose(),
        (this.w = null),
        (this.scene = null),
        (this.me = null),
        (this.R = []),
        (this.input.game = !1),
        this.snd.quiet());
    }
  }
  say(t, sub = '', big = !1) {
    this.ui?.toast(t, sub, big);
  }
  update(dt) {
    let { t, me } = this,
      I = me.I;
    (this.input.read(I, dt, !me.s.grounded), this.paused && Object.assign(I, newInput()));
    {
      let Z = (this.ease ||= { x: 0, v: 0 }),
        back = Math.abs(I.steer) < Math.abs(Z.x) - 0.05 || I.steer * Z.x < 0,
        w = lerp(26, 6, this.set.ease ?? 0.3) * (back ? 1.45 : 1) * (me.s.grounded ? 1.3 : 1),
        n = Math.max(1, Math.ceil(dt * 240)),
        h2 = dt / n;
      for (let i = 0; i < n; i++) ((Z.v += (w * w * (I.steer - Z.x) - 2 * w * Z.v) * h2), (Z.x += Z.v * h2));
      I.raw = I.steer = clamp(Z.x, -1, 1);
    }
    (this.input.pressed('cam') && ((this.set.cam = (this.set.cam + 1) % 4), (this.camP = null), store.set('settings', this.set)),
      this.T > 1 &&
        (this.input.pressed('reset') || (me.s.crashed && me.crA > 0.6 && (this.input.pressed('pre') || this.clicked))) &&
        this.respawn(me, !0),
      (this.clicked = !1));
    let T0 = this.T;
    if (this.o.net) {
      let c = this.net?.T;
      c != null
        ? ((this.T = c), (this.clock0 = performance.now() - c * 1e3))
        : this.clock0 != null && (this.T = (performance.now() - this.clock0) / 1e3);
    } else this.T += dt;
    if (T0 < 0)
      if (this.T >= 0)
        ((this.running = !0),
          this.snd.gate(this.o.mode === 'race' || this.o.mode === 'champ'),
          this.input.rumble(0.6, 0.4, 160),
          this.say(this.o.mode === 'race' || this.o.mode === 'champ' ? 'Gate drop' : 'Go', '', !0),
          (this.w.cheer = 1),
          (this.cheerUntil = this.T + 3.5));
      else for (let c of [-3, -2, -1]) T0 < c && this.T >= c && (this.o.mode === 'time' || this.o.mode === 'free') && this.snd.beep(440);
    (this.cheerUntil && this.T > this.cheerUntil && this.phase !== 'done' && ((this.w.cheer = 0.25), (this.cheerUntil = 0)),
      this.w.setGate(clamp(this.T * 7, 0, 1)));
    let sims = this.R.filter((q) => !q.gone).map((q) => q.s),
      sub = Math.max(1, Math.ceil(dt * 240)),
      h = dt / sub;
    for (let q of this.R) {
      let s = q.s;
      if (q.net) {
        (this.T > 1 && (q.gone = !this.net || performance.now() - q.seen > 7e3),
          this.net && !q.gone && this.net.drive(q, dt),
          s.crashed && (q.bk || this.events(q), this.tumble(q, dt)),
          (s.ev.length = 0));
        continue;
      }
      if (s.crashed) {
        (q.bk || this.events(q), this.tumble(q, dt), (q.crT -= dt), q.crT <= 0 && this.respawn(q));
        continue;
      }
      if ((q.ai || q.auto) && (q.ai.think(dt, sims, this.T), q.fin && (q.ai.easy = !0), q.ai.stuck > 3.5)) {
        this.respawn(q, !0);
        continue;
      }
      let N = q.ai && q !== me ? Math.max(1, Math.ceil(dt * 150)) : sub,
        hh = dt / N,
        cl = (q.I2 = q.ai ? q.ai.I : I),
        keep = cl.clutch;
      this.T < 0 && (cl.clutch = 1);
      for (let i = 0; i < N && (s.step(hh, cl), this.T < 0 && ((s.v.x = s.v.z = 0), (s.r = 0), (s.steerV *= 0.9)), !s.crashed); i++);
      ((cl.clutch = keep), (q.ghost = Math.max(0, q.ghost - dt)), this.obstacles(q, dt), this.events(q), this.progress(q));
    }
    (this.T > 0 && this.contacts(), this.lost(dt), this.rank(), this.effects(dt));
    for (let q of this.R) this.place(q, dt);
    (this.ghostStep(dt),
      this.clod.update(dt, t),
      this.dust.update(dt, t),
      this.marks.update(),
      this.net?.tick(),
      this.camera(dt),
      this.clearChaseView(this.cam),
      this.w.update(dt, this.cam, me.s.p),
      this.sound());
  }
  progress(q) {
    let s = q.s,
      t = this.t,
      L = s.loc;
    if (
      (t.def.open &&
        s.grounded &&
        s.speed > 3 &&
        Math.abs(s.roll) < 0.5 &&
        this.T - (q.safeT || -9) > 0.8 &&
        ((q.safeT = this.T), (q.safe2 = q.safe), (q.safe = { x: s.p.x, z: s.p.z, y: t.h(s.p.x, s.p.z), yaw: s.yaw })),
      L.s < 0)
    )
      return;
    let d = L.s - q.ls;
    if ((d < -t.len / 2 && (d += t.len), d > t.len / 2 && (d -= t.len), Math.abs(d) < 40))
      ((q.dist += d), (q.ls = L.s), s.grounded && Math.abs(L.u) < L.w && s.speed > 2 && (q.goodS = L.s));
    else if (t.def.open) Math.abs(L.u) < L.w && (q.ls = L.s);
    else if (Math.abs(L.u) < L.w) {
      ((q.cut = (q.cut || 0) + 1),
        q.cut > 20 && ((q.cut = 0), q === this.me && this.say('Track limits', 'Back to where you left it'), this.respawn(q, !0)));
      return;
    }
    q.cut = 0;
    let lap = Math.floor(q.dist / t.len),
      third = Math.floor((q.dist / t.len - lap) * 3);
    if (q === this.me && this.T > 0) {
      if (third > (q.third ?? 0) && lap === q.lap) {
        let st = this.T - q.lapT0;
        if (((q.spl[third] = st), this.bestSpl?.[third])) {
          let df = st - this.bestSpl[third];
          this.say((df < 0 ? '−' : '+') + Math.abs(df).toFixed(2), df < 0 ? 'Ahead of your best' : 'Behind your best');
        }
      }
      q.third = third;
    }
    if (lap > q.lap) {
      q.lap = lap;
      let lt = this.T - q.lapT0;
      if (((q.lapT0 = this.T), q.laps.push(lt), (q.third = 0), q === this.me)) {
        let pb = !this.bestLap || lt < this.bestLap;
        (pb &&
          ((this.bestLap = lt),
          (this.bestSpl = q.spl.slice()),
          (this.best[this.gk] = { t: lt, spl: this.bestSpl, g: this.ghostRec }),
          (this.gh = this.ghostRec),
          this.o.layout !== 'mix' && store.set('best', this.best)),
          this.say(fmt(lt), pb ? 'New personal best' : `Lap ${lap}`, !0),
          this.snd.beep(880, 0.2),
          (this.ghostRec = []),
          (q.spl = []));
      }
      if (
        !q.fin &&
        (this.o.mode === 'race' || this.o.mode === 'champ') &&
        lap >= this.o.laps &&
        ((q.fin = this.T), (q.pos = this.R.filter((x) => x.fin).length), q === this.me)
      ) {
        (this.net?.status('done'),
          (this.w.cheer = 1),
          this.snd.shot('cheer', 0.54, 0.96, 0, 0, this.snd.world),
          (this.phase = 'done'),
          (this.doneT = 3.4),
          (q.ai = new AI(q.s, LEVELS.rookie, 3, this.R.find((x) => x.ai?.plan)?.ai.plan)),
          (q.ai.easy = !0),
          (q.s.auto = !0),
          (q.s.bot = !0),
          (q.s.live = !1),
          (q.s.mu *= BOT.grip / YOU.grip),
          this.say(['Winner', '2nd place', '3rd place'][q.pos - 1] || `Finished ${q.pos}th`, `${fmt(this.T)} race time`, !0));
        for (let i = 0; i < 160; i++) {
          let o = this.t.at(5, (Math.random() - 0.5) * 16, {});
          this.dust.add(
            o.x,
            o.y + 6,
            o.z,
            (Math.random() - 0.5) * 9,
            3 + Math.random() * 4,
            (Math.random() - 0.5) * 9,
            0.05,
            2.6,
            C3(['#d7182a', '#f2c500', '#ffffff', '#1a5fd0'][i % 4]),
          );
        }
      }
    }
    !this.holes &&
      q.dist > this.t.straights[0][1] + 24 &&
      this.R.length > 1 &&
      ((this.holes = !0), q === this.me && this.say('Holeshot!', 'First out of turn one', !0));
  }
  lost(dt) {
    let s = this.me.s,
      L = s.loc;
    ((this.offT = !this.t.def.open && !s.crashed && s.grounded && (L.s < 0 || Math.abs(L.u) > L.w + 9) ? (this.offT || 0) + dt : 0),
      this.offT > 2.5 && ((this.offT = -6), this.say('Off the track', `Press ${this.input.label('reset')} to get back on`)));
  }
  rank() {
    let a = this.R.filter((q) => !q.gone || q.fin).sort((a2, b) => (a2.fin && b.fin ? a2.fin - b.fin : a2.fin ? -1 : b.fin ? 1 : b.dist - a2.dist));
    (a.forEach((q, i) => (q.rank = i + 1)), (this.order = a));
  }
  obstacles(q, dt) {
    let s = q.s,
      p = s.p,
      L = s.loc;
    if (this.w.night && L.s >= 0 && Math.abs(L.u) > L.w + 1.7 && Math.abs(L.u) < L.w + 4.4 && p.y - this.t.h(p.x, p.z) < 5) {
      let y = this.t.yaw[this.t.ix(L.s)],
        sd = Math.sign(L.u),
        nx = -Math.cos(y) * sd,
        nz = Math.sin(y) * sd,
        vn = s.v.x * nx + s.v.z * nz,
        o = Math.min(0.25, Math.abs(L.u) - L.w - 1.7);
      ((p.x -= nx * o),
        (p.z -= nz * o),
        vn > 0 &&
          (vn > (s.bot ? 10 : 7) && s.crash('Into the barrier', 0.8),
          (s.v.x -= nx * vn * 1.3),
          (s.v.z -= nz * vn * 1.3),
          vn > 1 &&
            ((s.v.x *= 0.93), (s.v.z *= 0.93), q === this.me && (this.snd.impact(clamp(vn * 0.12, 0.1, 0.9)), this.input.rumble(0.5, 0.4, 110)))));
    }
    if (s.loc.s >= 0 && Math.abs(s.loc.u) < s.loc.w + 0.3) return;
    for (let o of this.w.obst) {
      let dx = p.x - o.x,
        dz = p.z - o.z,
        r = o.r + 0.35,
        d2 = dx * dx + dz * dz;
      if (d2 > r * r || p.y - this.t.h(o.x, o.z) > (o.soft ? 1.5 : 5)) continue;
      let d = Math.sqrt(d2) || 0.01,
        nx = dx / d,
        nz = dz / d,
        vn = s.v.x * nx + s.v.z * nz;
      ((p.x = o.x + nx * r),
        (p.z = o.z + nz * r),
        vn < 0 &&
          (-vn > (o.soft ? (s.bot ? 18 : 9) : s.bot ? 11 : 5) && s.crash('Hit ' + (o.soft ? 'the blocks' : 'something solid'), 1),
          (s.v.x -= nx * vn * 1.25),
          (s.v.z -= nz * vn * 1.25),
          q === this.me && (this.snd.impact(0.65), this.input.rumble(0.7, 0.4, 120))));
    }
    let X = this.t.def.size[0] / 2 - 2.5,
      Z = this.t.def.size[1] / 2 - 2.5;
    (Math.abs(p.x) > X || Math.abs(p.z) > Z) && this.respawn(q, !0);
  }
  contacts() {
    let R = this.R;
    for (let i = 0; i < R.length; i++)
      for (let j = i + 1; j < R.length; j++) {
        let A = R[i],
          B = R[j],
          a = A.s,
          b = B.s;
        if (a.crashed || b.crashed || A.ghost || B.ghost || A.gone || B.gone || (A.net && B.net)) continue;
        let dx = b.p.x - a.p.x,
          dz = b.p.z - a.p.z;
        if (dx * dx + dz * dz > 5 || Math.abs(a.p.y - b.p.y) > 1.3) continue;
        let f = Math.sin(a.yaw),
          g = Math.cos(a.yaw),
          lo = dx * f + dz * g,
          la = dx * g - dz * f,
          e = (lo / 1.95) ** 2 + (la / 0.72) ** 2;
        if (e >= 1) continue;
        let l = Math.hypot(lo / 3.8, la / 0.52) || 1,
          nl = lo / 3.8 / l,
          na = la / 0.52 / l,
          nx = nl * f + na * g,
          nz = nl * g - na * f,
          m = Math.hypot(nx, nz) || 1,
          ux = nx / m,
          uz = nz / m,
          pen = (1 - Math.sqrt(e)) * 0.42;
        ((a.p.x -= ux * pen), (a.p.z -= uz * pen), (b.p.x += ux * pen), (b.p.z += uz * pen));
        let rv = (b.v.x - a.v.x) * ux + (b.v.z - a.v.z) * uz;
        if (rv < 0) {
          let k = rv * 0.6;
          if (
            ((a.v.x += ux * k),
            (a.v.z += uz * k),
            (b.v.x -= ux * k),
            (b.v.z -= uz * k),
            (a.pr += na * rv * 0.35),
            (b.pr -= na * rv * 0.35),
            (A === this.me || B === this.me) &&
              (this.snd.impact(clamp(-rv * 0.14, 0.12, 0.82)), this.input.rumble(-rv * 0.12, 0.4, 110), -rv > 9))
          ) {
            let z = Math.abs(lo) > 1.2 ? (lo > 0 ? A : B) : a.speed > b.speed ? B : A;
            z.net || z.s.crash('Contact', 0.7);
          }
        }
      }
  }
  trick(t, e, n) {
    ((this.combo = this.T < this.comboUntil ? Math.min(this.combo + 1, 5) : 1), (this.comboUntil = this.T + 7));
    let i = n * this.combo;
    ((this.style += i),
      this.say(t, e + ' · +' + i + ' style' + (this.combo > 1 ? '  ×' + this.combo + ' chain' : '')),
      this.input.rumble(0.18, 0.28, 80),
      (this.w.cheer = 1),
      (this.cheerUntil = this.T + 1.6));
  }
  events(q) {
    let s = q.s,
      me = q === this.me;
    for (let e of s.ev) {
      if (e.t === 'land') {
        let k = clamp(e.v / 9, 0, 1);
        if (
          (this.puff(s, 4 + k * 16, k),
          me &&
            ((this.sh = Math.max(this.sh, k * 0.28)),
            (this.impact = clamp(k * e.air, 0, 1)),
            this.snd.landing(k, this.o.rain),
            this.input.rumble(k, k * 0.5, 120 + k * 160),
            !s.crashed && !q.fin))
        ) {
          let a = Math.round(e.dist) + ' m';
          let tr = e.did?.length || e.flips ? trickScore(e.did, e.flips) : null;
          if (tr) this.trick(tr.name, a + ' · ' + e.air.toFixed(2) + ' s', tr.pts + (e.whip > 0.55 ? Math.round(e.whip * 900) : 0));
          else if (e.whip > 0.55) {
            let pt = Math.round(e.whip * 90);
            this.trick(e.whip > 1.05 ? 'Huge whip' : 'Whip', a + ' · ' + e.air.toFixed(2) + ' s', pt * 10);
          } else
            e.air > 0.68 && e.v < 4.2 && Math.abs(e.rel) < 0.3
              ? this.trick('Butter landing', a, 150)
              : e.v > 10
                ? ((this.comboUntil = 0), this.say('Cased it', 'Carry more speed off the lip'))
                : e.air > 0.8 && e.dist > 10 && e.v < 8 && this.trick('Big air', a + ' · ' + e.air.toFixed(2) + ' s', Math.round(e.dist) * 5);
        }
      }
      if (
        (e.t === 'jump' && me && e.pop && e.tl > 0.5 && this.say('Preload', 'Extra lift'),
        e.t === 'scrub' && me && this.trick('Scrub', 'Low and fast', 200),
        e.t === 'shift' && me && this.snd.shift(e.d > 0),
        e.t === 'bottom' && me && ((this.sh = Math.max(this.sh, 0.5)), this.snd.impact(0.76)),
        e.t === 'crash')
      ) {
        ((q.shadow.visible = !1), (q.crT = q === this.me ? 9 : 3), (q.crA = 0), (q.hitT = 0), (q.why = e.why));
        let f = V3(Math.sin(s.yaw), 0, Math.cos(s.yaw)),
          r = V3(-f.z, 0, f.x),
          sp = s.speed,
          w = r
            .clone()
            .multiplyScalar(/Nose|bars|flat|short|out hard/i.test(e.why) ? -4 : /Looped/.test(e.why) ? 3 : -0.5)
            .addScaledVector(f, clamp(s.roll * 4, -4, 4)),
          thrown = /Nose|bars|short|Bottomed|Hit|barrier/i.test(e.why);
        q.rd.startRag(
          { x: s.v.x * (thrown ? 1.08 : 0.95), y: s.v.y + (thrown ? 2.6 : 1.2), z: s.v.z * (thrown ? 1.08 : 0.95) },
          w
            .clone()
            .multiplyScalar(thrown ? 1.15 : 0.7)
            .add(f.clone().multiplyScalar((Math.random() - 0.5) * 3)),
        );
        let M = q.m.g;
        ((q.bk = {
          p: M.position.clone(),
          q: M.quaternion.clone(),
          v: V3(s.v.x * 0.8, s.v.y + 1, s.v.z * 0.8),
          w: w.multiplyScalar(1.1).add(V3(0, (Math.random() - 0.5) * 3, 0)),
        }),
          this.puff(s, 26, 1),
          me &&
            ((this.comboUntil = 0),
            (this.sh = 1),
            this.snd.impact(1, !0),
            this.input.rumble(1, 1, 420),
            this.say(e.why, '', !0),
            this.ui?.crash(!0)));
      }
    }
    s.ev.length = 0;
  }
  tumble(q, dt) {
    let b = q.bk,
      t = this.t,
      n = Math.max(1, Math.round(dt * 180)),
      h = dt / n,
      pts = (this.bpts ||= [
        [0, -0.98, 0.73],
        [0, -0.64, 1.06],
        [0, -0.98, -0.74],
        [0, -0.64, -1.06],
        [0.4, 0.22, 0.3],
        [-0.4, 0.22, 0.3],
        [0, 0.1, -0.9],
        [0.22, -0.5, 0],
        [-0.22, -0.5, 0],
        [0, 0.1, 0.1],
      ].map((p) => V3(...p)));
    for (let i = 0; i < n; i++) {
      b.v.y -= 9.81 * h;
      for (let p of pts) {
        let r = _a.copy(p).applyQuaternion(b.q),
          x = b.p.x + r.x,
          y = b.p.y + r.y,
          z = b.p.z + r.z,
          pen = t.h(x, z) - y;
        if (pen <= 0) continue;
        let v = _b.crossVectors(b.w, r).add(b.v),
          J = V3(-v.x * 1.1, clamp(pen * 160 - v.y * 5, 0, 60), -v.z * 1.1).multiplyScalar(h * 1.6);
        (b.v.add(J),
          b.w.add(_c.crossVectors(r, J).multiplyScalar(3.4)),
          Math.random() < 0.08 && this.puff({ p: { x, y: y + HB, z }, v: b.v, yaw: 0 }, 1, 0.3));
      }
      (b.w.multiplyScalar(1 - h * 0.8), b.p.addScaledVector(b.v, h));
      let w = b.w.length();
      w > 1e-3 && b.q.premultiply(_q.setFromAxisAngle(_c.copy(b.w).multiplyScalar(1 / w), w * h)).normalize();
    }
    (q.m.g.position.copy(b.p), q.m.g.quaternion.copy(b.q));
    let im = q.rd.rag(dt, t);
    if (((q.crA += dt), (q.hitT -= dt), im > 2.2 && q.hitT < 0)) {
      q.hitT = 0.16;
      let p = q.rd.j.pel,
        k = clamp(im / 9, 0.15, 1);
      (this.puff({ p: { x: p.x, y: p.y, z: p.z }, v: { x: 0, y: 0, z: 0 } }, 5 + k * 12, k * 0.8),
        q === this.me && (this.snd.impact(k), this.input.rumble(k, k * 0.6, 110), (this.sh = Math.max(this.sh, k * 0.6))));
    }
  }
  respawn(q, soft) {
    if ((q === this.me && (this.comboUntil = 0), q === this.me && this.ease && (this.ease.x = this.ease.v = 0), this.t.def.open && q.safe)) {
      let s2 = q.s,
        o = q.safe2 || q.safe;
      (s2.placeAt(o, 6),
        (q.ghost = 2),
        (q.bk = null),
        (s2.ev.length = 0),
        (q.rd.legL = q.rd.legR = 0),
        (q.rd.ez = q.vr = null),
        (q.rd.pv = void 0),
        (this.camP = null),
        (this.input.thr = 0),
        this.ui?.crash(!1));
      return;
    }
    let s = q.s,
      at = Math.max(0, q.goodS) - 1;
    for (let j of this.t.jumps) at > j.s - 18 && at < j.end && (at = j.end + 1);
    let d = at - q.ls,
      L = this.t.len;
    ((q.dist += ((d + L * 1.5) % L) - L / 2),
      (q.ls = ((at % L) + L) % L),
      s.place(q.ls, 0, Math.min(9, this.t.V[this.t.ix(at)] * 0.7)),
      (q.ghost = 2),
      (q.bk = null),
      (s.ev.length = 0),
      (q.goodS = q.ls),
      q.ai && (q.ai.stuck = 0),
      (q.rd.legL = q.rd.legR = 0),
        (q.rd.ez = q.vr = null),
      (q.rd.pv = void 0),
      q === this.me && ((this.camP = null), (this.input.thr = 0), this.ui?.crash(!1)));
  }
  puff(s, n, k) {
    let p = s.p,
      gy = this.t.h(p.x, p.z),
      D = SOILS[this.t.def.soil].dust * (this.o.rain ? 0.1 : 1);
    for (let i = 0; i < n; i++) {
      let a = Math.random() * 6.28,
        r = Math.random() * 0.5;
      (this.clod.add(
        p.x + Math.cos(a) * r,
        gy + 0.1,
        p.z + Math.sin(a) * r,
        s.v.x * 0.35 + Math.cos(a) * 2.4 * k,
        1 + Math.random() * 3 * k,
        s.v.z * 0.35 + Math.sin(a) * 2.4 * k,
        0.03 + Math.random() * 0.05,
        1.4,
        this.cD,
      ),
        i % 2 &&
          Math.random() < D &&
          this.dust.add(
            p.x + Math.cos(a) * r,
            gy + 0.15,
            p.z + Math.sin(a) * r,
            s.v.x * 0.2 + Math.cos(a) * 1.6,
            0.5 + Math.random(),
            s.v.z * 0.2 + Math.sin(a) * 1.6,
            0.4,
            1.3,
            this.cL,
            0.24,
          ));
    }
  }
  effects(dt) {
    let D = SOILS[this.t.def.soil].dust * (this.o.rain ? 0.05 : 1),
      wet = this.o.rain,
      cp = this.cam.position;
    for (let q of this.R) {
      let s = q.s;
      if (s.crashed || q.gone) {
        this.marks.lift(q);
        continue;
      }
      let w = s.w[1],
        f = s.w[0],
        far = (s.p.x - cp.x) ** 2 + (s.p.z - cp.z) ** 2 > 6400;
      if (
        (w.on ? this.marks.mark(q, w.cx, w.cz, s.yaw, this.t, 0.055) : this.marks.lift(q),
        f.on ? this.marks.mark(f, f.cx, f.cz, s.yaw + s.delta, this.t, 0.045) : this.marks.lift(f),
        !far && w.on && this.T > 0)
      ) {
        let sl = w.slip * clamp(Math.abs(w.om) * 0.05, 0, 1.4) + Math.abs(w.side) * 0.65,
          sp = s.speed,
          sy = Math.sin(s.yaw),
          cy = Math.cos(s.yaw),
          big = (s.load || 0) * smooth(0.7, 5, sp) * (1 - smooth(23, 32, sp)),
          g = clamp(sl * 2.4 + 0.42 * big + 0.15 * smooth(3, 15, sp), 0, 1.65) * clamp(w.N / 900, 0.3, 1.36),
          m = this.set.q === 0 ? 0.52 : 1,
          d = (q === this.me ? 315 : 200) * g * m * (this.t.def.soil === 'clay' ? 0.83 : 1);
        for (let x = 0, big2 = d * dt + Math.random(); x < Math.floor(big2); x++) {
          let E = Math.random() < 0.24,
            sd = (Math.random() - 0.5) * (1.8 + g) - w.side * 5,
            k = 2.4 + Math.random() * 6 + g * 1.5,
            S = (E ? 2.6 : 1) + Math.random() * (1.9 + 1.5 * g),
            M = (E ? 0.027 : 8e-3) + Math.random() ** 2 * (E ? 0.054 : 0.026);
          this.clod.add(
            w.cx - sy * 0.18,
            w.cy + 0.085,
            w.cz - cy * 0.18,
            s.v.x * 0.48 - sy * k + cy * sd,
            S,
            s.v.z * 0.48 - cy * k - sy * sd,
            M,
            1.25,
            this.cD,
          );
        }
        let n = (g * 58 + sp * 1.4) * D * m;
        for (let x = 0, n2 = n * dt + Math.random(); x < Math.floor(n2); x++) {
          let E = (Math.random() - 0.5) * 2.85 - w.side * 3;
          this.dust.add(
            w.cx - sy * 0.26,
            w.cy + 0.18,
            w.cz - cy * 0.26,
            s.v.x * 0.34 + cy * E - sy * 2,
            0.47 + Math.random() * (1.3 + g),
            s.v.z * 0.34 - sy * E - cy * 2,
            0.46 + g * 0.34,
            1.1 + Math.random() * 0.87,
            this.cL,
            0.17 + 0.17 * g,
          );
        }
        wet &&
          f.on &&
          Math.random() < sp * dt * 3 &&
          this.clod.add(
            f.cx,
            f.cy + 0.05,
            f.cz,
            s.v.x * 0.5 + (Math.random() - 0.5) * 4,
            1 + Math.random() * 2,
            s.v.z * 0.5 + (Math.random() - 0.5) * 4,
            0.024,
            0.7,
            this.cL,
          );
      }
    }
  }
  place(q, dt) {
    let s = q.s,
      M = q.m.g;
    if ((q.shadow.follow(), q.mud && s.grounded && !s.crashed)) {
      let A = this.o.rain ? 53e-4 : this.t.def.env === 'coast' ? 38e-5 : 115e-5;
      q.mud.value = Math.min(this.o.rain ? 0.98 : 0.72, q.mud.value + dt * s.speed * A * (1 + Math.min(1, Math.abs(s.w[1].slip || 0))));
    }
    if (q.tag) {
      let o = s.crashed ? q.rd.j.pel : s.p,
        d = this.cam.position.distanceTo(o);
      ((q.tag.visible = !q.gone && d > 5 && d < 170), q.tag.position.set(o.x, o.y + 1.35 + d * 0.012, o.z));
    }
    if (q.gone) {
      M.visible = q.rd.g.visible = q.shadow.visible = !1;
      return;
    }
    if (s.crashed) {
      M.visible = q.rd.g.visible = !0;
      q.vr = null;
      return;
    }
    /* the lean you see is the real one with the sharp edges taken off. In the air it is followed closely, so whips look as they are ridden */
    q.vr ||= { x: s.roll, v: 0, w: 11.5, b: Object.create(s) };
    {
      let R = q.vr,
        n = Math.ceil(Math.min(dt, 0.1) * 120),
        h = Math.min(dt, 0.1) / (n || 1);
      R.w += ((s.grounded ? 11.5 : 45) - R.w) * Math.min(1, dt * 8);
      for (let i = 0; i < n; i++) ((R.v += (R.w * R.w * (s.roll - R.x) - 2 * R.w * R.v) * h), (R.x += R.v * h));
      ((R.b.roll = R.x), (R.b.turn = s.roll));
    }
    q.k += ((s.grounded ? 1 : 0) - q.k) * Math.min(1, dt * (s.grounded ? 12 : 5));
    let h = (HB - (s.w[0].c + s.w[1].c) / 2 - 0.05) * q.k;
    M.quaternion.setFromAxisAngle(_a.set(0, 1, 0), s.yaw).multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), -s.pitch));
    let U = _b.set(0, 1, 0).applyQuaternion(M.quaternion);
    (M.position.set(s.p.x, s.p.y, s.p.z).addScaledVector(U, -h),
      M.quaternion.multiply(_q.setFromAxisAngle(_a.set(0, 0, 1), q.vr.x)),
      U.set(0, 1, 0).applyQuaternion(M.quaternion),
      M.position.addScaledVector(U, h),
      M.updateMatrixWorld(!0),
      q.m.pose(q.vr.b, dt),
      q.rd.pose(q.vr.b, M.matrixWorld, Math.min(dt, 0.033)));
    M.visible = q.rd.g.visible = !0;
  }
  clearChaseView(M, near = !1) {
    let n = this.me.m.g.position,
      i = M.position,
      s = n.x - i.x,
      a = n.z - i.z,
      o = s * s + a * a,
      A = !near && this.set.cam !== 3 && !this.me.s.crashed && o > 1;
    for (let l of this.R) {
      if (l === this.me) continue;
      let c = l.m.g.position,
        h = c.x - i.x,
        f = c.z - i.z,
        u = (h * s + f * a) / Math.max(0.01, o),
        p = 0.54 + 0.23 * u + (l.occluding ? 0.11 : 0),
        g = A && u > 0 && u < 0.96 && (h * a - f * s) ** 2 < p * p * o && Math.abs(lerp(i.y, n.y + 0.24, u) - c.y - 0.32) < 1.15;
      l.occluding = g || c.distanceToSquared(i) < (A ? 3.2 : 0.41);
      let m = !l.occluding;
      ((l.m.g.visible = l.rd.g.visible = m), (l.shadow.visible = m && l.shadow.onGround));
    }
  }
  ghostStep(dt) {
    let s = this.me.s,
      T = this.T - this.me.lapT0;
    if (this.T < 0) return;
    this.ghostRec.length < 2600 &&
      T >= this.ghostRec.length * 0.1 &&
      this.ghostRec.push([s.p.x, s.p.y, s.p.z, s.yaw, s.pitch, s.roll].map((v) => Math.round(v * 100) / 100));
    let g = this.gh,
      m = this.ghM;
    if (!m || !g) return;
    let i = Math.floor(T / 0.1),
      a = g[i],
      b = g[i + 1];
    if (((m.g.visible = !!b), !b)) return;
    let f = T / 0.1 - i;
    (m.g.position.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)),
      m.g.rotation.set(-lerp(a[4], b[4], f), a[3] + wrapPi(b[3] - a[3]) * f, lerp(a[5], b[5], f), 'YXZ'));
  }
  camera(dt) {
    let q = this.me,
      s = q.s,
      c = this.cam,
      t = this.t,
      v = s.v,
      sp = s.speed,
      mode = this.set.cam,
      look = this.input.k[this.input.keys.look] || this.input.P?.b[this.input.pads.look] > 0.5,
      tgt = s.crashed ? q.rd.j.pel : _d.set(s.p.x, s.p.y, s.p.z);
    ((this.r.toneMappingExposure = this.w.night ? 0.89 : 0.95), (this.sh = Math.max(0, this.sh - dt * 2.4)));
    let sk = this.sh * this.sh * 0.22 * this.set.shake,
      head = sp > 2.5 && !s.crashed ? Math.atan2(v.x, v.z) : s.yaw;
    ((this.cy === void 0 || !this.camP) && ((this.cy = head), (this.cv = 0), (this.ch = head), (this.cr = 0)));
    /* the chase view swings round like something with weight. It eases in and out of a turn, and follows how fast the bike is
       really turning, so the bike stays near the middle instead of sliding across the screen */
    {
      let g = s.grounded && !s.crashed,
        w = g ? 6.5 : 3.6,
        n = Math.ceil(dt * 120),
        h = dt / (n || 1);
      dt > 0 && ((this.cr += (clamp(wrapPi(head - this.ch) / dt, -3.5, 3.5) * (g ? 0.62 : 0.2) - this.cr) * (1 - Math.exp(-dt * 7))), (this.ch = head));
      for (let i = 0; i < n; i++) ((this.cv += (w * w * wrapPi(head - this.cy) - 2 * w * (this.cv - this.cr)) * h), (this.cy += this.cv * h));
    }
    /* a trick is worth seeing: the chase view drifts out to the side while one is on, and is back behind the bike for the landing */
    {
      let on = !s.grounded && !s.crashed && s.tl > 0.4 && (s.tu > 0.15 || Math.abs(s.pitch) > 1),
        n = Math.ceil(dt * 120),
        h = dt / (n || 1);
      this.tc ||= [0, 0];
      for (let i = 0, w = on ? 4 : 5.5; i < n; i++) ((this.tc[1] += (w * w * ((on ? 1 : 0) - this.tc[0]) - 2 * w * this.tc[1]) * h), (this.tc[0] += this.tc[1] * h));
    }
    let tc = mode === 3 ? 0 : this.tc[0],
      hd = this.cy + (look ? Math.PI : 0) + tc * 0.75;
    if (
      ((q.rd.mHead.visible = !0),
      q.rd.mNeck && (q.rd.mNeck.visible = !0),
      q.rd.mChest && (q.rd.mChest.visible = !0),
      q.rd.mBody && (q.rd.mBody.visible = !0),
      (q.rd.fp = !1),
      q.rd.armCut && (q.rd.armCut.value = 9),
      q.rd.mBrace && (q.rd.mBrace.visible = !0),
      mode === 3 && !s.crashed)
    ) {
      let R = q.rd,
        M = q.m.g;
      ((R.mHead.visible = !1),
        R.mNeck && (R.mNeck.visible = !1),
        R.mChest && (R.mChest.visible = !1),
        R.mBody && (R.mBody.visible = !1),
        (R.fp = !0),
        R.armCut && (R.armCut.value = 0.52),
        R.mBrace && (R.mBrace.visible = !1));
      let Q = (this.fq ||= new THREE.Quaternion()),
        air = (this.fa = (this.fa || 0) + ((s.grounded ? 0 : 1) - (this.fa || 0)) * Math.min(1, dt * 4)),
        into = (this.fi =
          (this.fi || 0) + (clamp(s.r * 0.26 - s.steerV * 0.06, -0.4, 0.4) * (1 - air * 0.6) - (this.fi || 0)) * Math.min(1, dt * 3.5));
      (_a
        .set(-s.roll * 0.04 - s.lean * 0.08, 0.6 + clamp(s.ry, -0.3, 0.15) * 0.5, -0.1 + s.rx * 0.35)
        .applyQuaternion(M.quaternion)
        .add(M.position),
        c.position.copy(_a),
        (c.position.y = Math.max(c.position.y, t.h(c.position.x, c.position.z) + 0.4)),
        _q.setFromEuler(
          (this.fe ||= new THREE.Euler()).set(
            s.pitch * lerp(lerp(0.62, 0.8, air), 1, smooth(0.5, 1.2, Math.abs(s.pitch))) - 0.4,
            s.yaw + Math.PI + (look ? Math.PI : 0) + into,
            -s.roll * lerp(0.32, 0.5, air),
            'YXZ',
          ),
        ),
        this.camP || Q.copy(_q),
        Q.slerp(_q, 1 - Math.exp(-dt * 13)),
        c.quaternion.copy(Q),
        (this.camP = c.position.clone()));
    } else {
      let [D, H, A, fv] = [
          [4.06, 1.26, 2.14, 54],
          [2.88, 0.99, 2.6, 66],
          [7.2, 3, 2.6, 52],
          [4.5, 1.55, 3.2, 60],
        ][mode],
        d = D + clamp(sp * 0.012, 0, 0.39) + tc * 0.9,
        w = _a.set(tgt.x - Math.sin(hd) * d, tgt.y + H, tgt.z - Math.cos(hd) * d),
        pk = clamp(v.y * 0.055, -0.55, 0.5);
      ((w.y -= pk * d * 0.55), (w.y = Math.max(w.y, t.h(w.x, w.z) + 0.75)), this.camP || (this.camP = w.clone()));
      let k = 1 - Math.exp(-dt * (s.crashed ? 2.5 : 16)),
        ky = 1 - Math.exp(-dt * (s.crashed ? 2.5 : 8));
      ((this.camP.x += (w.x - this.camP.x) * k),
        (this.camP.z += (w.z - this.camP.z) * k),
        (this.camP.y += (w.y - this.camP.y) * ky),
        look && this.camP.copy(w),
        (this.camP.y = Math.max(this.camP.y, t.h(this.camP.x, this.camP.z) + 0.5)),
        c.position.copy(this.camP),
        (this.cl ||= V3()));
      let l = _b.set(
        tgt.x + Math.sin(hd) * A * (s.crashed ? 0 : 1 - tc * 0.7),
        tgt.y + (s.crashed ? 0.1 : 0.27),
        tgt.z + Math.cos(hd) * A * (s.crashed ? 0 : 1 - tc * 0.7),
      );
      (c.up.set(0, 1, 0), c.lookAt(l), c.rotateZ(clamp(-s.roll * 0.09, -0.09, 0.09) * (s.crashed ? 0 : 1)));
    }
    // the view sinks with a landing and comes back, it doesn't jump
    this.imp = (this.imp || 0) + ((this.impact || 0) - (this.imp || 0)) * (1 - Math.exp(-dt * 13));
    if (this.impact > 0 || this.imp > 0.002) {
      let g = this.imp * this.set.shake;
      ((c.position.y -= 0.085 * g), c.rotateX(-0.014 * g), (this.impact = Math.max(0, this.impact - dt * 4)));
    }
    sk && ((c.position.x += (Math.random() - 0.5) * sk), (c.position.y += (Math.random() - 0.5) * sk), c.rotateZ((Math.random() - 0.5) * sk * 0.2));
    let F =
      (mode === 3 ? 76 : mode === 1 ? 66 : mode === 2 ? 52 : 54) + (this.set.fov || 0) + clamp(sp * 0.35, 0, 11) + this.imp * this.set.shake * 3.2;
    ((c.fov += (F - c.fov) * Math.min(1, dt * 4)), c.updateProjectionMatrix());
  }
  sound() {
    let S = this.snd;
    if (!S.c) return;
    S.ambience(this);
    let me = this.me,
      n = me.s,
      cp = this.cam.position,
      two = [0.58, 0.62, 0.46, 0.58][this.set.cam];
    S.setEngine(0, me.L, n.crashed ? n.spec.idle : n.rpm, n.crashed ? 0 : n.load, n.crashed ? 0.33 : two, 0, 1, n.limiter && !n.crashed);
    let a = this.R.filter((q) => q !== me && !q.gone)
        .map((q) => [q.m.g.position.distanceTo(cp), q])
        .filter(([cp2]) => cp2 < 60)
        .sort((a2, b) => a2[0] - b[0])
        .slice(0, 3),
      o = S.v.slice(1);
    for (let s of o) a.some(([, s2]) => s.rider === s2) || (s.rider = null);
    this.cam.getWorldDirection(_a);
    for (let [A, q] of a) {
      let c = o.find((q22) => q22.rider === q) || o.find((d2) => !d2.rider);
      c.rider = q;
      let q2 = q.s,
        f = q2.p.x - cp.x,
        u = q2.p.z - cp.z,
        x = (-f * _a.z + u * _a.x) / (A + 0.52),
        rv = ((q2.v.x - n.v.x) * f + (q2.v.z - n.v.z) * u + (q2.v.y - n.v.y) * (q2.p.y - cp.y)) / (A + 0.1),
        d = (0.41 / (1 + A * A * 0.031)) * (S.helmet ? 0.68 : 1);
      S.setEngine(
        S.v.indexOf(c),
        q.L,
        q2.crashed ? q2.spec.idle : q2.rpm,
        q2.crashed ? 0 : q2.load,
        d,
        x,
        343 / (343 + clamp(rv, -95, 95)),
        q2.limiter,
      );
    }
    for (let i of o) i.rider || S.glide(i.g.gain, 0, 0.07);
    S.flushEngines();
  }
  render() {
    if (this.photo) return this.photo.draw();
    this.lens.draw(this, this.scene, this.cam);
  }
  frame(dt) {
    if (((this.time += dt), this.snd.demo && this.snd.garage(this), this.input.pad(), this.ui?.pad(dt), this.mode === 'menu'))
      ((this.menuDt = (this.menuDt || 0) + dt),
        !this.hide3d &&
          (this.dragging || this.menuDt >= 1 / 36 || this.lastScreen !== this.ui?.scr) &&
          (this.drawGarage(Math.min(0.08, this.menuDt)), (this.menuDt = 0), (this.lastScreen = this.ui?.scr)));
    else if (this.mode === 'race' && (!this.paused || this.o.net)) {
      this.still = !1;
      let d = Math.min(dt, 0.085);
      (this.update(d),
        this.render(),
        (this.hudTime = (this.hudTime || 0) + d),
        this.hudTime >= 1 / 60 && (this.ui?.hud(this.hudTime), (this.hudTime = 0)),
        this.phase === 'done' && (this.doneT -= d) <= 0 && ((this.phase = 'over'), (this.paused = !1), this.ui.results()),
        this.input.pressed('pause') && !this.paused && this.phase !== 'over' && this.ui.pause(!0),
        this.pace(dt));
    } else this.mode === 'race' && (this.photo || !this.still) && (this.render(), (this.still = !this.photo));
    this.input.end();
  }
  finalOrder() {
    let L = this.o.laps * this.t.len;
    return this.order.map((q, i) => ({
      q,
      pos: i + 1,
      time: q.fin || null,
      est: q.fin ? null : this.T + (L - q.dist) / Math.max(5, q.dist / Math.max(this.T, 1)),
      best: q.net ? q.bestLap || 1 / 0 : Math.min(...q.laps),
    }));
  }
}
