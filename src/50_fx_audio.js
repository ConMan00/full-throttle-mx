/* Dirt, dust, tyre marks, camera lens, mud, shadows and sound */

class Puffs {
  constructor(scene, n, solid) {
    ((this.n = n),
      (this.i = 0),
      (this.solid = solid),
      (this.P = new Float32Array(n * 3)),
      (this.V = new Float32Array(n * 3)),
      (this.A = new Float32Array(n * 3)),
      (this.C = new Float32Array(n * 3)),
      (this.L = new Float32Array(n)),
      (this.M = new Float32Array(n).fill(1)),
      (this.S = new Float32Array(n * 2)));
    let g = (this.geo = new THREE.BufferGeometry());
    (g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)),
      g.setAttribute('a', new THREE.BufferAttribute(this.A, 3)),
      g.setAttribute('c', new THREE.BufferAttribute(this.C, 3)));
    let m = new THREE.ShaderMaterial({
      transparent: !0,
      depthWrite: solid,
      uniforms: { h: { value: 700 }, grain: { value: noiseTex() } },
      vertexShader:
        'attribute vec3 a; attribute vec3 c; varying vec3 vc; varying vec2 va; uniform float h; void main(){ vc=c; va=a.yz; vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=a.x*h/max(.3,-q.z); if(a.y<=0.) gl_Position=vec4(9.,9.,9.,1.); }',
      fragmentShader: `
        varying vec3 vc; varying vec2 va; uniform sampler2D grain;
        void main() {
          vec2 p=gl_PointCoord-.5;
          vec3 n=texture2D(grain,p*.6+va.y*7.).rgb;
          float r=length(p);
          ${
            solid
              ? `
          float lobe=sin(atan(p.y,p.x)*3.+va.y*20.);
          r*=.98+.17*lobe+.32*(n.g-.5);
          if(r>.41)discard;
          float light=.55+1.35*va.y;
          gl_FragColor=vec4(vc*light*(1.45-gl_PointCoord.y*1.2)*(.62+.76*n.r),1.);
          `
              : `
          float edge=1.-smoothstep(.06,.5,r*(.76+.5*n.b));
          gl_FragColor=vec4(vc*(.72+.56*n.b),edge*va.x*(.14+.78*n.g));
          `
          }
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mat = m;
    let o = (this.o = new THREE.Points(g, m));
    ((o.frustumCulled = !1), (o.renderOrder = solid ? 0 : 5), scene.add(o));
  }
  add(x, y, z, vx, vy, vz, size, life, c, al = 1) {
    let i = (this.i = (this.i + 1) % this.n),
      k = i * 3;
    ((this.P[k] = x),
      (this.P[k + 1] = y),
      (this.P[k + 2] = z),
      (this.V[k] = vx),
      (this.V[k + 1] = vy),
      (this.V[k + 2] = vz),
      (this.S[i * 2] = size),
      (this.S[i * 2 + 1] = al),
      (this.L[i] = life),
      (this.M[i] = life),
      (this.C[k] = c.r),
      (this.C[k + 1] = c.g),
      (this.C[k + 2] = c.b),
      (this.A[k + 2] = Math.random()));
  }
  update(dt, t) {
    let { P, V, A, L, M, S, n, solid } = this;
    for (let i = 0; i < n; i++) {
      let k = i * 3;
      if (L[i] <= 0) {
        A[k + 1] = 0;
        continue;
      }
      L[i] -= dt;
      let f = Math.max(0, L[i] / M[i]);
      if (solid)
        ((V[k + 1] -= 9.81 * dt),
          P[k + 1] < t.h(P[k], P[k + 2]) && ((V[k] *= 0.4), (V[k + 2] *= 0.4), (V[k + 1] = Math.abs(V[k + 1]) * 0.15), (P[k + 1] += 0.02)),
          (A[k] = S[i * 2]),
          (A[k + 1] = f > 0 ? 1 : 0));
      else {
        let d = 1 - dt * 2.1;
        ((V[k] *= d),
          (V[k + 1] *= d),
          (V[k + 2] *= d),
          (A[k] = S[i * 2] * (1 + (1 - f) * 3.4)),
          (A[k + 1] = S[i * 2 + 1] * f * f * Math.min(1, (1 - f) * 9)));
      }
      ((P[k] += V[k] * dt), (P[k + 1] += V[k + 1] * dt), (P[k + 2] += V[k + 2] * dt));
    }
    for (let a of ['position', 'a', 'c']) this.geo.attributes[a].needsUpdate = !0;
  }
}

class TyreMarks {
  constructor(scene, n = 5200) {
    ((this.n = n), (this.i = 0), (this.P = new Float32Array(n * 12)), (this.U = new Float32Array(n * 8)));
    let I = new Uint32Array(n * 6);
    for (let i = 0; i < n; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6);
    let g = (this.g = new THREE.BufferGeometry());
    (g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)), g.setAttribute('uv', new THREE.BufferAttribute(this.U, 2)));
    let N = new Float32Array(n * 12);
    for (let i = 1; i < N.length; i += 3) N[i] = 1;
    (g.setAttribute('normal', new THREE.BufferAttribute(N, 3)), g.setIndex(new THREE.BufferAttribute(I, 1)));
    let t = tex(
      canvas(64, 128, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        let gr = c.createLinearGradient(0, 0, w, 0);
        (gr.addColorStop(0, 'rgba(0,0,0,0)'),
          gr.addColorStop(0.25, 'rgba(0,0,0,.5)'),
          gr.addColorStop(0.75, 'rgba(0,0,0,.5)'),
          gr.addColorStop(1, 'rgba(0,0,0,0)'),
          (c.fillStyle = gr),
          c.fillRect(0, 0, w, h),
          (c.fillStyle = 'rgba(0,0,0,.6)'));
        for (let y = 0; y < 4; y++) (c.fillRect(22, y * 32, 20, 13), c.fillRect(8, y * 32 + 16, 13, 13), c.fillRect(43, y * 32 + 16, 13, 13));
      }),
    );
    t.wrapT = THREE.RepeatWrapping;
    let m = (this.mat = new THREE.MeshBasicMaterial({
        map: t,
        transparent: !0,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
        color: '#1a0f08',
        opacity: 0.42,
        side: THREE.DoubleSide,
      })),
      o = new THREE.Mesh(g, m);
    ((o.frustumCulled = !1), (o.renderOrder = 1), scene.add(o), (this.last = /* @__PURE__ */ new Map()));
  }
  mark(id, x, z, yaw, t, wide) {
    let l = this.last.get(id),
      rx = Math.cos(yaw) * wide,
      rz = -Math.sin(yaw) * wide;
    if (l && l.on) {
      let d = Math.hypot(x - l.x, z - l.z);
      if (d < 0.42) return;
      if (d < 2.5) {
        let i = (this.i = (this.i + 1) % this.n),
          h = (a, b) => t.h(a, b) + 0.012;
        this.P.set([l.a, h(l.a, l.b), l.b, l.c, h(l.c, l.d), l.d, x + rx, h(x + rx, z + rz), z + rz, x - rx, h(x - rx, z - rz), z - rz], i * 12);
        let v = l.v + d * 2.4;
        (this.U.set([0, l.v, 1, l.v, 0, v, 1, v], i * 8),
          (l.v = v % 1),
          (this.lo = Math.min(this.lo ?? i, i)),
          (this.hi = Math.max(this.hi ?? i, i)));
      }
    }
    let o = l || { v: 0 };
    ((o.x = x), (o.z = z), (o.a = x + rx), (o.b = z + rz), (o.c = x - rx), (o.d = z - rz), (o.on = !0), l || this.last.set(id, o));
  }
  lift(id) {
    let l = this.last.get(id);
    l && (l.on = !1);
  }
  update() {
    if (this.lo === void 0) return;
    let p = this.g.attributes.position,
      u = this.g.attributes.uv,
      n = this.hi - this.lo + 1;
    (p.clearUpdateRanges?.(),
      u.clearUpdateRanges?.(),
      p.addUpdateRange?.(this.lo * 12, n * 12),
      u.addUpdateRange?.(this.lo * 8, n * 8),
      (p.needsUpdate = u.needsUpdate = !0),
      (this.lo = this.hi = void 0));
  }
}

class Lens {
  constructor(t) {
    ((this.r = t), (this.size = new THREE.Vector2()));
    let e = t.getContext(),
      n = t.extensions.has('EXT_color_buffer_float') ? e.getInternalformatParameter(e.RENDERBUFFER, e.RGBA16F, e.SAMPLES) : [],
      i = e.getInternalformatParameter(e.RENDERBUFFER, e.DEPTH_COMPONENT24, e.SAMPLES),
      s = [4, 2].find((o) => n?.includes(o) && i?.includes(o));
    if (((this.hdr = !!s), !this.hdr)) return;
    ((this.buffer = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      generateMipmaps: !0,
      minFilter: THREE.LinearMipmapLinearFilter,
      samples: s,
      depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType),
    })),
      (this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)),
      (this.uniforms = {
        picture: { value: this.buffer.texture },
        depthMap: { value: this.buffer.depthTexture },
        pixel: { value: new THREE.Vector2() },
        range: { value: new THREE.Vector2() },
        focus: { value: 0 },
        aperture: { value: 0 },
        rush: { value: 0 },
        night: { value: 0 },
      }));
    let a = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      depthTest: !1,
      depthWrite: !1,
      vertexShader: `varying vec2 st;
        void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
        varying vec2 st;
        uniform sampler2D picture,depthMap;
        uniform vec2 pixel,range;
        uniform float focus,aperture,rush,night;
        float distanceAt(vec2 at){
          float d=texture2D(depthMap,at).x;
          return range.x*range.y/(range.y-d*(range.y-range.x));
        }
        float cavity(vec2 delta,float z,float radius) {
          float a=z-distanceAt(st+delta), b=z-distanceAt(st-delta);
          float m=max(z*.001,.002);
          float v=smoothstep(m,4.*m,a)*(1.-smoothstep(radius*.45,radius,a));
          float w=smoothstep(m,4.*m,b)*(1.-smoothstep(radius*.45,radius,b));
          float slope=max(a,b)+min(a,b)*.88;
          return max(v,w)*smoothstep(m,4.*m,slope);
        }
        void main(){
          vec3 rgb=texture2D(picture,st).rgb;
          float z=distanceAt(st);
          vec2 p=st-.5;
          float edge=dot(p,p);
          float occ=0.;
          vec3 glow=vec3(0.);
          vec2 dir=vec2(.94,.342);
          float scale=clamp(8./z,.39,1.45)*clamp(.001/pixel.y,.8,1.55);
          for(int i=0;i<9;i++){
            float t=float(i)+1.;
            dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
            vec2 stepUV=pixel*dir;
            occ+=cavity(stepUV*scale*t*1.32,z, .065+.03*t);
            vec3 hi=textureLod(picture,st+stepUV*t*t*.28,1.+t*.29).rgb;
            glow+=min(vec3(4.),max(hi-1.16,vec3(0.)))*(.145-.009*t);
          }
          if(aperture>.0){
            float blur=aperture*smoothstep(.12,.87,abs(1.-focus/z));
            if(blur>.1){
              float weight=1.;
              for(int j=0;j<24;j++){
                dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
                vec2 q=st+pixel*dir*blur*sqrt((float(j)+.5)/24.);
                float take=smoothstep(.12,.47,abs(1.-focus/distanceAt(q)));
                rgb+=textureLod(picture,q,clamp(log2(blur)-2.2,0.,2.4)).rgb*take;
                weight+=take;
              }
              rgb/=weight;
            }
          }
          if(rush>.001 && edge>.056){
            vec2 d=p*rush*.006*smoothstep(.056,.43,edge);
            vec3 streak=vec3(0.);
            for(int j=1;j<=4;j++) streak+=texture2D(picture,st-d*float(j)).rgb;
            rgb=mix(rgb,streak*.25,rush*.57*smoothstep(.056,.37,edge));
          }
          rgb*=1.-min(.57,occ*.092)*(1.-smoothstep(13.,64.,z));
          rgb+=glow*(.09+.18*night);
          rgb*=1.04-edge*(.55+.3*night);
          rgb=mix(vec3(dot(rgb,vec3(.2126,.7152,.0722))),rgb,1.08);
          rgb+=vec3(.001,.002,.004);
          gl_FragColor=vec4(max(vec3(0.),rgb),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    ((this.screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), a)), (this.screen.frustumCulled = !1));
  }
  draw(t, e, n, i = 0, s = 0) {
    let a = this.r;
    if (!this.hdr || t.software || t.set.q < 2) return (this.buffer?.width > 1 && this.buffer.setSize(1, 1), a.render(e, n));
    let o = this.uniforms,
      { x: A, y: l } = a.getDrawingBufferSize(this.size);
    (this.buffer.setSize(A, l),
      o.pixel.value.set(1 / A, 1 / l),
      o.range.value.set(n.near, n.far),
      (o.night.value = t.w?.night ? 1 : 0),
      (o.rush.value = i || !t.me || t.me.s.crashed ? 0 : smooth(11, 31, t.me.s.speed) * t.set.shake),
      (o.focus.value = i),
      (o.aperture.value = (s * l) / 900),
      a.setRenderTarget(this.buffer),
      a.render(e, n),
      a.setRenderTarget(null),
      a.render(this.screen, this.camera));
  }
}

function addMud(r, t) {
  let k = (r.mud = { value: 0 }),
    n = t.rain,
    i = C3(t.L.dA).multiplyScalar(n ? 0.65 : 1.25);
  for (let s of [r.m, r.rd])
    for (let [a, o] of Object.entries(s.mats)) {
      if (!o.isMeshStandardMaterial || a === 'lens') continue;
      let A = { tyre: 1.1, metal: 0.81, dark: 0.84, rim: 0.93, plate: 0.27, jersey: 0.48, hel: 0.29, strap: 0.24, pants: 0.88, hard: 0.8 }[a] || 0.62,
        l = o.onBeforeCompile,
        c = o.customProgramCacheKey();
      ((o.customProgramCacheKey = () => c + '-soil'),
        (o.onBeforeCompile = function (h, f) {
          (l.call(this, h, f),
            Object.assign(h.uniforms, { coat: k, earth: { value: i }, coverage: { value: A }, specks: { value: noiseTex() } }),
            (h.vertexShader =
              `varying vec3 restPoint;
` +
              h.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
restPoint=position;`,
              )),
            (h.fragmentShader =
              `varying vec3 restPoint;uniform float coat,coverage;uniform vec3 earth;uniform sampler2D specks;
` +
              h.fragmentShader
                .replace(
                  '#include <color_fragment>',
                  `#include <color_fragment>
            vec2 point=restPoint.xy+restPoint.z*vec2(.69,.74);
            vec3 dirt1=texture2D(specks,point*.37).rgb;
            vec3 dirt2=texture2D(specks,point*1.9).rgb;
            float fleck=dirt1.b*.28+dirt1.g*.28+dirt2.g*.3+dirt2.r*.14;
            float amount=coat*coverage;
            float stain=smoothstep(.79-amount*.35,.84-amount*.35,fleck)*smoothstep(.0,.16,amount);
            diffuseColor.rgb=mix(diffuseColor.rgb,earth*(.46+1.2*dirt2.r),min(.95,stain*.9+amount*.14));
          `,
                )
                .replace(
                  '#include <roughnessmap_fragment>',
                  `#include <roughnessmap_fragment>
            roughnessFactor=mix(roughnessFactor,${n ? '.44' : '.91'},stain);`,
                )
                .replace(
                  '#include <metalnessmap_fragment>',
                  `#include <metalnessmap_fragment>
metalnessFactor*=1.-stain;`,
                )));
        }));
    }
}

function contactShadows(r, t) {
  let e = tex(
      canvas(128, 256, (o, A, l) => {
        o.scale(A, l);
        let c = o.createRadialGradient(0.5, 0.5, 0.01, 0.5, 0.5, 0.5);
        (c.addColorStop(0, '#000'), c.addColorStop(0.52, '#0007'), c.addColorStop(1, '#0000'), (o.fillStyle = c), o.fillRect(0, 0, 1, 1));
      }),
    ),
    n = new THREE.MeshBasicMaterial({ map: e, transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -1 }),
    i = new THREE.PlaneGeometry(1.5, 2.95, 4, 10).rotateX(-Math.PI / 2),
    s = (r.shadow = new THREE.Mesh(i, n));
  ((s.frustumCulled = !1), t.g.add(s));
  let a = i.attributes.position;
  s.follow = () => {
    let o = r.s,
      A = t.t,
      l = o.p,
      c = A.h(l.x, l.z),
      h = 1 - smooth(0.93, 3.1, l.y - c);
    if (((s.visible = s.onGround = h > 0 && !o.crashed), !s.visible)) return;
    ((n.opacity = 0.69 * h), s.position.set(l.x, c, l.z), (s.rotation.y = o.yaw));
    let f = Math.cos(o.yaw),
      u = Math.sin(o.yaw);
    for (let p = 0; p < a.count; p++) {
      let g = a.getX(p),
        m = a.getZ(p);
      a.setY(p, A.h(l.x + g * f + m * u, l.z + m * f - g * u) - c + 0.016);
    }
    a.needsUpdate = !0;
  };
}

const SFX = {
  fourLo: [3600, 124800, 1],
  fourHi: [135600, 21120, 1],
  intake: [163920, 75e3, 1],
  twoLo: [246120, 67200, 1],
  twoMid: [320520, 31680, 1],
  twoHi: [359400, 94080, 1],
  gravel: [460680, 144960, 0],
  mud: [612840, 164640, 0],
  air: [784680, 180480, 0],
  rain: [972360, 192480, 0],
  stands: [1172040, 159840, 0],
  drive: [1339080, 96480, 1],
  chain: [1442760, 123840, 1],
  cheer: [1573800, 203520, 0],
  gate: [1784520, 42624, 0],
  up: [1834344, 19008, 0],
  down: [1860552, 19296, 0],
  land: [1887048, 39360, 0],
  crash: [1933608, 62016, 0],
  stones: [2002824, 35856, 0],
  splash: [2045880, 64176, 0],
};

class Sound {
  constructor() {
    ((this.vol = 0.7),
      (this.v = []),
      (this.samples = {}),
      (this.beds = {}),
      (this.last = {}),
      (this.active = /* @__PURE__ */ new Set()),
      (this.mix = { motor: 1, rivals: 1, world: 1 }));
  }
  start() {
    if (this.c) {
      this.c.state === 'suspended' && this.c.resume().catch(() => {});
      return;
    }
    let t = window.AudioContext || window.webkitAudioContext;
    if (!t || this.unavailable) return;
    try {
      this.c = new t({ latencyHint: 'interactive' });
    } catch {
      this.unavailable = !0;
      return;
    }
    let e = this.c,
      n = e.createDynamicsCompressor();
    ((n.threshold.value = -11),
      (n.knee.value = 10),
      (n.ratio.value = 5),
      (n.attack.value = 3e-3),
      (n.release.value = 0.135),
      (this.out = this.gain(document.hidden ? 0 : this.vol, e.destination)),
      n.connect(this.out),
      (this.bus = this.filter('highpass', 29, n)),
      (this.race = this.gain(1, this.bus)),
      (this.motor = this.gain(this.mix.motor, this.race)),
      (this.rivals = this.gain(this.mix.rivals, this.race)),
      (this.world = this.gain(this.mix.world, this.race)),
      document.addEventListener('visibilitychange', () => {
        this.glide(this.out.gain, document.hidden ? 0 : this.vol, 0.018);
      }),
      this.room(),
      this.buffers());
    for (let i = 0; i < 4; i++) this.v.push(this.voice(i));
    this.ready = this.load().catch((nz) => console.warn('Using synthesized engine fallback', nz.message));
  }
  gain(t, e) {
    let n = this.c.createGain();
    return ((n.gain.value = t), n.connect(e), n);
  }
  filter(nz, e, n) {
    let i = this.c.createBiquadFilter();
    return ((i.type = nz), (i.frequency.value = e), (i.Q.value = 0.55), i.connect(n), i);
  }
  glide(t, e, n = 0.035) {
    !Number.isFinite(e) || t.mxTarget === e || ((t.mxTarget = e), t.setTargetAtTime(e, this.c.currentTime, n));
  }
  volume(t, e = {}) {
    ((this.vol = t), this.out && this.glide(this.out.gain, document.hidden ? 0 : t, 0.012));
    for (let n of Object.keys(this.mix)) ((this.mix[n] = e[n] ?? this.mix[n]), this[n] && this.glide(this[n].gain, this.mix[n]));
  }
  async load() {
    let c = document.getElementById('sfx'),
      sr = c ? Uint8Array.from(atob(c.textContent), (f) => f.charCodeAt(0)).buffer : await (await fetch('assets/motocross.ogg')).arrayBuffer(),
      n = this.c,
      i = await n.decodeAudioData(sr),
      b = i.sampleRate / 48e3,
      a = {};
    for (let [o, [len, n2, sr2]] of Object.entries(SFX)) {
      let h = Math.round(len * b),
        f = Math.round(n2 * b),
        u = (a[o] = n.createBuffer(sr2 ? 1 : 2, f, i.sampleRate));
      if (h + f > i.length) throw Error('Truncated sample bank');
      for (let k = 0; k < u.numberOfChannels; k++) {
        let g = i.getChannelData(k),
          m = u.getChannelData(k),
          d = 96;
        m.set(g.subarray(h, h + f));
        for (let v = 0; v < d; v++) m[f - d + v] = lerp(m[f - d + v], g[h - d + v], (v + 1) / d);
      }
    }
    this.samples = a;
    for (let o of ['air', 'gravel', 'mud', 'rain', 'stands', 'chain']) {
      let A = this.filter('lowpass', 12e3, o === 'chain' ? this.motor : this.world);
      this.beds[o] = { ...this.loop(a[o], A), f: A };
    }
    for (let o of this.v) o.kind !== void 0 && this.layers(o, o.kind);
  }
  room() {
    let t = this.c,
      e = t.sampleRate,
      n = t.createBuffer(2, Math.floor(e * 0.82), e),
      i = rng(412);
    for (let o = 0; o < 2; o++) {
      let A = n.getChannelData(o);
      for (let l = 0; l < A.length; l++) {
        let c = l / e;
        c > 0.045 && (A[l] = (i() - 0.5) * 0.039 * Math.exp(-7.2 * c));
      }
      for (let [len, v] of [
        [0.033, 0.32],
        [0.076, 0.24],
        [0.114, -0.15],
        [0.172, 0.1],
      ])
        A[Math.floor((len + i() * 0.012) * e)] = v;
    }
    let s = t.createConvolver();
    ((s.normalize = !1), (s.buffer = n), (this.wet = this.gain(0, this.race)), s.connect(this.wet));
    let m = this.filter('lowpass', 3900, s);
    (this.motor.connect(m), this.rivals.connect(m), (this.fx = this.gain(1, this.world)), this.world.connect(m));
  }
  buffers() {
    let t = this.c,
      e = 48e3,
      n = rng(94832);
    this.noise = t.createBuffer(1, e, e);
    let i = this.noise.getChannelData(0);
    for (let i2 = 0; i2 < e; i2++) i[i2] = 2 * n() - 1;
    this.core = {};
    for (let s of [!1, !0, 'e']) {
      let c = s === 'e',
        o = c ? 480 : s ? 320 : 600,
        n2 = (this.core[s] = t.createBuffer(1, o * 32, e)),
        l = n2.getChannelData(0);
      for (let c2 = 0; c2 < 32; c2++) {
        let h = Math.floor(n() * o * 0.022),
          f = 0.82 + 0.26 * n();
        for (let u = 0; u < o * 3; u++) {
          let p = u / o,
            t2 = 2 * Math.PI * p,
            m = (c2 * o + u + h) % l.length;
          if (c)
            u < o &&
              (l[c2 * o + u] =
                0.19 * Math.sin(t2 * 6 + 0.3 * Math.sin(t2)) + 0.075 * Math.sin(t2 * 12) + 0.08 * Math.sin(2 * t2) + 0.045 * Math.sin(17 * t2));
          else {
            let d = Math.sin(t2 * (s ? 2.8 : 1.48) + 0.95 * (1 - Math.exp(-7 * p))) + 0.51 * Math.sin(t2 * (s ? 6.3 : 3.7));
            l[m] += f * (d * Math.exp(-(s ? 3.1 : 2.6) * p) + 0.52 * i[(c2 * o + u) % e] * Math.exp(-8 * p));
          }
        }
      }
      if (!c) for (let c2 = 0; c2 < l.length; c2++) l[c2] = 0.61 * Math.tanh(1.85 * l[c2]);
    }
  }
  loop(buf, type) {
    let c = this.c,
      s = c.createBufferSource(),
      s2 = this.gain(0, type);
    return ((s.buffer = buf), (s.loop = !0), s.connect(s2), s.start(c.currentTime, Math.random() * buf.duration), { src: s, g: s2 });
  }
  voice(g) {
    let g2 = this.c,
      n = this.gain(0, g ? this.rivals : this.motor),
      i = g2.createStereoPanner();
    i.connect(n);
    let s = this.filter('lowpass', 6e3, i),
      a = this.filter('peaking', 156, s);
    return ((a.Q.value = 0.82), { g: n, pan: i, lp: s, body: a, parts: [], load: 0, kind: void 0 });
  }
  layers(t, e) {
    let c = this.c.currentTime;
    for (let s of t.parts)
      (this.glide(s.g.gain, 0, 9e-3),
        s.src.stop(c + 0.06),
        (s.src.onended = () => {
          (s.src.disconnect(), s.g.disconnect());
        }));
    if (((t.kind = e), (t.parts = [this.loop(this.core[e], t.body)]), e === 'e')) {
      this.samples.drive && t.parts.push(this.loop(this.samples.drive, t.body));
      return;
    }
    let lp = e ? ['twoLo', 'twoMid', 'twoHi'] : ['fourLo', 'fourHi', 'intake'];
    for (let s of lp) this.samples[s] && t.parts.push(this.loop(this.samples[s], t.body));
  }
  drive(t, e, n) {
    t && (this.glide(t.src.playbackRate, clamp(e, 0.12, 5.5), 0.019), this.glide(t.g.gain, n, 0.029));
  }
  setEngine(t2, e, n, load, s, pan = 0, o = 1, A = !1, l) {
    let c = this.v[t2];
    if (!c) return;
    c.kind !== e && (this.layers(c, e), (c.load = 0));
    let h = this.c.currentTime,
      t = BIKES[l],
      u = e === 'e',
      p = t?.red || (u ? 14600 : e ? 11e3 : 12400),
      g = clamp(n / p, 0, 1.08),
      m = clamp(load, 0, 1),
      d = clamp((13100 - p) / 4400, 0, 1),
      v = m ** 0.68,
      x = (Math.max(500, n) * clamp(o, 0.66, 1.52)) / (e ? 60 : 120),
      [y, E, b, T] = c.parts,
      S = c.parts.length > 1;
    if (u) (this.drive(y, x / 100, S ? 0.16 : 0.71), this.drive(E, (0.26 + 1.49 * g) * o, 1.15), (s *= smooth(0.043, 0.16, g) * (0.39 + 0.53 * m)));
    else {
      let M = 1 - smooth(e ? 53 : 30, e ? 97 : 66, x),
        w = smooth(e ? 110 : 53, e ? 180 : 102, x);
      (this.drive(y, x / (e ? 150 : 80), S ? (e ? 0.38 : 0.52) + d * 0.14 + v * 0.24 : 1.28),
        this.drive(E, x / (e ? 40 : 25), Math.sqrt(M) * (0.97 - 0.2 * m)),
        this.drive(b, x / (e ? 100 : 75), Math.sqrt(1 - M) * (1 - w * (e ? 0.84 : 0.43)) * (0.71 + 0.39 * v)),
        this.drive(T, x / (e ? 200 : 80), Math.sqrt(w) * (0.28 + 0.56 * v)),
        (s *= (0.51 + 0.67 * v + 0.14 * g) * (1 - 0.11 * d)),
        t2 || (m > 0.54 && (c.openAt = h), m < 0.18 && c.load >= 0.18 && h - c.openAt < 0.28 && g > 0.45 && !this.cut && !A && this.pop(e, g)),
        A && Math.sin(2 * Math.PI * (h * 13.7 + 0.06 * Math.sin(39 * h))) > 0.05 && (s *= 0.29));
    }
    ((c.load = m),
      this.glide(c.body.frequency, u ? 680 : (e ? 275 : 168) - d * 62 + g * 45),
      this.glide(c.body.gain, u ? 1 : 1.5 + d * 1.9 + (this.helmet && !t2 ? 1.1 : 0)),
      this.glide(
        c.lp.frequency,
        Math.min(15300, (820 + g * 2480 + v * (e ? 9900 : 7700)) * (this.helmet && !t2 ? 0.53 : 1) * (t2 ? clamp(s * 3.9 + 0.11, 0.14, 0.86) : 1)),
      ),
      this.glide(c.pan.pan, clamp(pan, -1, 1), 0.036),
      this.glide(c.g.gain, s, A ? 6e-3 : 0.026));
  }
  ambience(t) {
    if (!this.c) return;
    (this.glide(this.race.gain, 1, 0.018),
      (this.helmet = t.set.cam === 3 && !t.me.s.crashed),
      (this.cut = t.me.s.cut > 0),
      this.glide(this.wet.gain, t.w.night ? 0.49 : 0.039, 0.11));
    let e = t.me.s,
      n = e.crashed ? 0 : Math.abs(e.speed),
      i = clamp(n / 32, 0, 1.3),
      s = e.w[1],
      a = e.w[0],
      o = e.grounded && !e.crashed,
      A = clamp(Math.abs(s.side) * 1.55 + Math.abs(s.slip) * 0.87 + Math.abs(a.slip) * 0.55, 0, 1),
      l = o ? smooth(0.35, 7, n) * (0.076 + 0.2 * i + 0.32 * A) : 0,
      c = t.t.def.soil,
      h = t.o.rain,
      f = c === 'snow' || c === 'sand',
      u = 0.69 + 0.62 * i + 0.17 * A;
    this.bed('air', (0.186 + 0.136 * Number(this.helmet)) * i ** 1.45 * (o ? 1 : 1.26), 0.84 + 0.3 * i, 1550 + 4700 * i);
    let p = clamp(Math.abs(s.om || 0) * 0.0105, 0, 1);
    (this.bed('chain', p * (0.075 + 0.084 * e.load), 0.47 + p * 0.96, 6700),
      this.bed('gravel', l * (h ? 0.25 : f ? 0.62 : 0.86), u * (f ? 0.76 : 1), f ? 2600 : 8e3),
      this.bed('mud', h ? l * 1.15 : c === 'loam' ? l * 0.28 : 0, u, 5500),
      this.bed('rain', h ? 0.125 + 0.065 * i : 0, 1, this.helmet ? 7300 : 4900),
      this.bed('stands', (t.w.night ? 0.112 : 0.019) + (t.w.cheer > 0.5 ? 0.044 : 0), 1, t.w.night ? 5400 : 2100),
      o && n > 4 && A > 0.46 && this.scatter(h, A));
  }
  bed(t, g, f, f2) {
    let s = this.beds[t];
    s && (this.glide(s.g.gain, g, t === 'stands' ? 0.2 : 0.043), this.glide(s.src.playbackRate, f, 0.085), this.glide(s.f.frequency, f2, 0.08));
  }
  allowed(t, e) {
    let n = this.c.currentTime;
    return n - (this.last[t] ?? -10) < e ? !1 : ((this.last[t] = n), !0);
  }
  shot(f, e, g = 1, type = 0, body = 0, a = this.fx) {
    let c = this.c,
      A = this.samples[f];
    if (!A || !c || e <= 0 || this.active.size > 25) return;
    let l = c.createBufferSource(),
      c2 = this.gain(e, a),
      h = c.createStereoPanner();
    ((l.buffer = A),
      (l.playbackRate.value = g),
      (h.pan.value = clamp(type, -1, 1)),
      l.connect(h).connect(c2),
      this.active.add(l),
      (l.onended = () => {
        (this.active.delete(l), l.disconnect(), h.disconnect(), c2.disconnect());
      }),
      l.start(c.currentTime + body));
  }
  hit(t2, dur, n, s = 'lowpass', body = 0, a = this.fx, o = 0) {
    let A = this.c;
    if (!A) return;
    let t = A.currentTime + o,
      c = this.gain(0, a),
      h = this.filter(s, t2, c),
      f = A.createBufferSource();
    if (
      ((f.buffer = this.noise),
      f.connect(h),
      c.gain.setValueAtTime(n, t),
      c.gain.exponentialRampToValueAtTime(1e-4, t + dur),
      f.start(t, Math.random() * 0.35, dur),
      body)
    ) {
      let o2 = A.createOscillator(),
        b = this.gain(0, a);
      (o2.frequency.setValueAtTime(body, t),
        o2.frequency.exponentialRampToValueAtTime(body * 0.39, t + dur),
        b.gain.setValueAtTime(n, t),
        b.gain.exponentialRampToValueAtTime(1e-4, t + dur),
        o2.connect(b),
        o2.start(t),
        o2.stop(t + dur));
    }
  }
  pop(t, d) {
    if (!this.allowed('pop', 0.32)) return;
    let n = 0.045 + Math.random() * 0.048;
    (this.hit(t ? 2800 : 1540, 0.097, 0.12 + 0.16 * d, 'lowpass', t ? 220 : 153, this.motor, n),
      Math.random() < 0.5 && this.hit(1130, 0.062, 0.096, 'bandpass', 120, this.motor, n + 0.085));
  }
  scatter(t, e) {
    !this.c ||
      !this.allowed('spray', t ? 0.64 : 0.36) ||
      this.shot(t ? 'splash' : 'stones', e * (t ? 0.54 : 0.34), 0.84 + Math.random() * 0.45, Math.random() - 0.5);
  }
  gate(t) {
    this.c &&
      (t
        ? (this.shot('gate', 0.71, 1.12),
          this.shot('gate', 0.33, 0.84, 0.64, 0.033),
          this.shot('cheer', 0.26, 1, 0, 0, this.world),
          this.hit(1400, 0.145, 0.31, 'highpass', 126))
        : this.beep(880, 0.17, 0.16));
  }
  shift(t) {
    !this.c ||
      !this.allowed('gear', 0.08) ||
      (this.shot(t ? 'up' : 'down', 0.65, 0.92 + Math.random() * 0.15, -0.14, 0, this.motor),
      this.hit(1350, 0.065, 0.15, 'lowpass', 114, this.motor));
  }
  landing(t, e) {
    !this.c ||
      !this.allowed('land', 0.115) ||
      (this.shot('land', 0.18 + t * 0.55, 1.17 - 0.25 * t + Math.random() * 0.1),
      this.shot('down', 0.12 + 0.37 * t, 1.05 + 0.2 * Math.random(), 0.16, 0.052),
      this.hit(460, 0.17 + t * 0.15, 0.11 + t * 0.38, 'lowpass', 92 - 22 * t),
      t > 0.18 && this.scatter(e, t));
  }
  impact(t, e = !1) {
    !this.c ||
      !this.allowed(e ? 'fall' : 'impact', 0.12) ||
      (this.shot(e ? 'crash' : 'land', 0.25 + 0.55 * t, 0.8 + 0.32 * Math.random(), Math.random() * 0.42 - 0.21),
      this.hit(540, e ? 0.43 : 0.19, 0.43 * t, 'lowpass', e ? 77 : 112),
      e && this.shot('stones', 0.63, 0.65, -0.35, 0.09));
  }
  beep(t2, a = 0.12, c = 0.18) {
    let i = this.c;
    if (!i) return;
    if (t2 === 520) {
      this.samples.up ? this.shot('up', 0.26, 1.34, 0, 0, this.bus) : this.hit(1650, 0.055, 0.09, 'bandpass', 240, this.bus);
      return;
    }
    let s = i.createOscillator(),
      a2 = this.gain(0, this.bus),
      t = i.currentTime;
    ((s.frequency.value = t2),
      (s.type = 'triangle'),
      a2.gain.setValueAtTime(0, t),
      a2.gain.linearRampToValueAtTime(c, t + 4e-3),
      a2.gain.exponentialRampToValueAtTime(1e-4, t + a),
      s.connect(a2),
      s.start(t),
      s.stop(t + a));
  }
  rev(t) {
    this.c && ((this.demo = { bike: t, start: this.c.currentTime }), this.glide(this.race.gain, 1, 0.02), this.glide(this.wet.gain, 0.16));
  }
  garage(t) {
    let { bike: e, start: n } = this.demo,
      i = this.c.currentTime - n,
      s = BIKES[e];
    if (i >= 2.7 || t.mode !== 'menu' || t.ui.scr !== 'garage' || t.ui.main !== 'bike' || t.look.bike !== e || t.ui.tab) {
      ((this.demo = null), this.quiet());
      return;
    }
    let a = (l, c) => (l < 0 ? 0 : l < c ? Math.sin((Math.PI * 0.5 * l) / c) : Math.exp((c - l) * 3.5)),
      o = Math.min(1, 0.64 * a(i - 0.19, 0.22) + a(i - 1.09, 0.35)),
      A = s.idle + (s.red - s.idle) * o * 0.93;
    this.setEngine(0, noteOf(e), A, o, 0.65, 0, 1, !1, e);
  }
  quiet() {
    if (!this.c) return;
    let v = this.c.currentTime;
    this.glide(this.race.gain, 0, 0.022);
    for (let e of this.v) (this.glide(e.g.gain, 0, 0.02), (e.load = 0), (e.rider = null));
    for (let l of Object.values(this.beds)) this.glide(l.g.gain, 0, 0.02);
    for (let e of this.active) e.stop(v + 0.085);
    ((this.last = {}), (this.helmet = !1), (this.cut = !1), (this.demo = null));
  }
}
