/* What the rider's gear is made of: leather, knit, rubber and cloth, worked out on the graphics card from two small repeating pictures */

const GEAR_KIND = { bootA: 1, bootB: 1, bootC: 2, black: 2, glove: 3, gloveJ: 4, collar: 5, j2: 4, gog: 6, peak: 6, metal: 7, skin: 8 };

const gearMaps = (() => {
  let made;
  return () => {
    if (made) return made;
    let n = 256,
      R = rng(71),
      wrap = (v, m) => ((v % m) + m) % m,
      // smooth noise that repeats every `c` cells
      noise = (c) => {
        let g = Float32Array.from({ length: c * c }, () => R());
        return (x, y) => {
          let a = (x / n) * c,
            b = (y / n) * c,
            i = Math.floor(a),
            j = Math.floor(b),
            u = a - i,
            v = b - j;
          ((u = u * u * (3 - 2 * u)), (v = v * v * (3 - 2 * v)));
          let q = (p, r) => g[wrap(j + r, c) * c + wrap(i + p, c)];
          return lerp(lerp(q(0, 0), q(1, 0), u), lerp(q(0, 1), q(1, 1), u), v);
        };
      },
      n1 = noise(5),
      n2 = noise(11),
      n3 = noise(23),
      n4 = noise(47),
      w1 = noise(4),
      w2 = noise(9),
      cells = 26,
      pt = Array.from({ length: cells * cells }, () => [R(), R()]),
      a = new Uint8Array(n * n * 4),
      b = new Uint8Array(n * n * 4),
      scr = new Float32Array(n * n);
    // fine scratches
    for (let k = 0; k < 150; k++) {
      let x = R() * n,
        y = R() * n,
        t = R() * 6.28,
        l = 8 + R() ** 2 * 70,
        s = 0.25 + R() * 0.6,
        bend = (R() - 0.5) * 0.02;
      for (let i = 0; i < l; i += 0.7) {
        let at = wrap(Math.floor(y), n) * n + wrap(Math.floor(x), n);
        scr[at] = Math.max(scr[at], s * Math.sin((i / l) * Math.PI));
        ((x += Math.cos(t) * 0.7), (y += Math.sin(t) * 0.7), (t += bend));
      }
    }
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let o = (y * n + x) * 4,
          // leather: little pebbles with creases between them
          cx = ((x + n3(x, y) * 5) / n) * cells,
          cy = ((y + n3(y, x) * 5) / n) * cells,
          f1 = 9,
          f2 = 9;
        for (let j = -1; j < 2; j++)
          for (let i = -1; i < 2; i++) {
            let gx = Math.floor(cx) + i,
              gy = Math.floor(cy) + j,
              p = pt[wrap(gy, cells) * cells + wrap(gx, cells)],
              d = Math.hypot(gx + p[0] - cx, gy + p[1] - cy);
            d < f1 ? ((f2 = f1), (f1 = d)) : d < f2 && (f2 = d);
          }
        let grain = smooth(0, 0.42, f2 - f1),
          // knit: rows of small V shaped loops
          kx = (x % 16) / 16,
          ky = (y + Math.abs(kx - 0.5) * 16) % 8,
          knit = Math.sin((ky / 8) * Math.PI) ** 0.7 * (0.45 + 0.55 * Math.abs(Math.sin(kx * Math.PI * 2)) ** 0.6),
          dust = n1(x, y) * 0.42 + n2(x, y) * 0.3 + n3(x, y) * 0.18 + n4(x, y) * 0.1,
          fold = 1 - Math.abs(w1(x, y) * 2 - 1),
          fold2 = 1 - Math.abs(w2(x, y) * 2 - 1);
        ((a[o] = grain * 255), (a[o + 1] = knit * 255), (a[o + 2] = scr[y * n + x] * 255), (a[o + 3] = dust * 255));
        // jersey: an open mesh with small round holes, in staggered rows
        let hx = ((x + (Math.floor(y / 16) % 2) * 8) % 16) - 7.5,
          hy = (y % 16) - 7.5,
          hole = smooth(2.6, 5.2, Math.hypot(hx, hy * 0.85)),
          thread = 0.86 + 0.14 * Math.sin((x + y) * 0.785),
          // pants: a tight canvas, with a thicker thread every so often
          over = (Math.floor(x / 4) + Math.floor(y / 4)) % 2,
          canv = over ? Math.sin((((x % 4) + 0.5) / 4) * Math.PI) : 0.82 * Math.sin((((y % 4) + 0.5) / 4) * Math.PI),
          rip = Math.max(x % 32 < 3 ? 1 : 0, y % 32 < 3 ? 1 : 0);
        ((b[o] = hole * thread * 255), (b[o + 1] = Math.min(1, canv * 0.75 + rip * 0.3) * 255), (b[o + 2] = (fold ** 3 * 0.62 + fold2 ** 3 * 0.38) * 255), (b[o + 3] = dust * 255));
      }
    made = [a, b].map((d) => {
      let t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
      return ((t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.magFilter = THREE.LinearFilter), (t.minFilter = THREE.LinearMipmapLinearFilter), (t.generateMipmaps = !0), (t.anisotropy = 8), (t.needsUpdate = !0), t);
    });
    return made;
  };
})();

/* tilt the surface by how the height changes across the screen */
const GEAR_BUMP = `
vec3 gearTilt(vec3 n, float h){
  vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,n), r2=cross(n,px);
  float d=dot(px,r1)*(gl_FrontFacing?1.:-1.);
  vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(abs(d)*n-g);
}
`;

function gearShader(m, name, change) {
  let before = m.onBeforeCompile,
    key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '-' + name;
  m.onBeforeCompile = function (q, r) {
    (before.call(this, q, r), change(q));
  };
}

/* boots, gloves, goggle frame, neck brace: each part knows what it is made of */
function gearHard(m) {
  gearShader(m, 'gear', (q) => {
    Object.assign(q.uniforms, { gearA: { value: gearMaps()[0] } });
    q.vertexShader =
      'attribute float kind;varying float vKind;varying vec3 vRest,vRestN;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind;vRest=position;vRestN=normal;');
    q.fragmentShader =
      'varying float vKind;varying vec3 vRest,vRestN;uniform sampler2D gearA;\n' +
      q.fragmentShader
        .replace(
          '#include <clipping_planes_pars_fragment>',
          `#include <clipping_planes_pars_fragment>
vec4 gearAt(vec3 p, vec3 w){ return texture2D(gearA,p.zy)*w.x+texture2D(gearA,p.xz)*w.y+texture2D(gearA,p.xy)*w.z; }
// the weave fades out before it gets too small to draw
float gearSee(vec2 u, float c){ vec2 f=fwidth(u)*c; return 1.-smoothstep(.28,.75,max(f.x,f.y)); }
float gearIs(float k){ return 1.-step(.5,abs(vKind-k)); }
${GEAR_BUMP}`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
  vec3 gw=pow(abs(normalize(vRestN)),vec3(4.)); gw/=gw.x+gw.y+gw.z;
  float leather=gearIs(1.), rubber=gearIs(2.), knit=gearIs(3.), pad=gearIs(4.), rib=gearIs(5.), shell=gearIs(6.), steel=gearIs(7.), flesh=gearIs(8.);
  vec4 gFine=gearAt(vRest*17.,gw), gWide=gearAt(vRest*4.3+.37,gw), gKnit=gearAt(vRest*30.,gw);
  float gSee=gearSee(vRest.xy+vRest.z,17.*26.), gSeeK=gearSee(vRest.xy+vRest.z,30.*24.);
  gFine.r=mix(.8,gFine.r,gSee); gKnit.g=mix(.5,gKnit.g,gSeeK);
  // gloves have a dark palm of thin suede, all the parts that face the grip
  vec2 gGrip=vRest.y>-.005?vec2(.05,0.)-vRest.yz:vec2(0.,-1.);
  float palm=knit*smoothstep(.05,.45,dot(normalize(vRestN.yz+1e-4),normalize(gGrip)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.055,.062)*(.8+.5*gFine.a),palm*.92);
  float gDust=smoothstep(.40,.72,gWide.a), gWorn=gWide.b*smoothstep(.36,.62,gFine.a);
  float gH=leather*(gFine.r*.00015-gWorn*.0003)+rubber*(gFine.a*.00030+gFine.r*.00008)+(knit+rib)*gKnit.g*.00042+pad*gFine.a*.00020+shell*(-gWorn*.00012)+flesh*gFine.r*.00006;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.80,.74),flesh*smoothstep(.35,.7,gWide.a)*.7);
  // creases hold a little dirt, high spots are rubbed
  diffuseColor.rgb*=1.-leather*(1.-gFine.r)*.13-(knit+rib)*(1.-gKnit.g)*.26-rubber*gDust*.10;
  float gLum=dot(diffuseColor.rgb,vec3(.3,.6,.1));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.19,.145),leather*(gDust*.17+gWorn*.34*smoothstep(.02,.3,gLum))+knit*gDust*.13+rubber*gDust*.11+pad*gDust*.08);
  diffuseColor.rgb+=leather*gWorn*.05*(1.-smoothstep(.02,.3,gLum));`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
  roughnessFactor=leather*mix(.40,.60,gDust)+rubber*.74+(knit+rib)*.94+pad*.50+shell*.34+steel*.30+flesh*.58+(1.-min(1.,leather+rubber+knit+rib+pad+shell+steel+flesh))*roughnessFactor;
  roughnessFactor=clamp(roughnessFactor+gWorn*.25+(gFine.a-.5)*.12,.08,1.);`,
        )
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor=mix(metalnessFactor,.85,steel);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal=gearTilt(normal,gH);');
  });
}

/* helmet: fine flakes in the paint, hairline scratches in the lacquer and a film of dust low down */
function gearShell(m) {
  gearShader(m, 'shell', (q) => {
    Object.assign(q.uniforms, { gearA: { value: gearMaps()[0] } });
    q.fragmentShader =
      'uniform sampler2D gearA;\n' +
      q.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
  vec2 sUv=vMapUv*vec2(1.0,.42);
  vec4 sA=texture2D(gearA,sUv*3.), sB=texture2D(gearA,sUv*7.3+.4);
  float sScr=max(sA.b,sB.b*.7), sDust=smoothstep(.42,.75,sA.a)*(.25+.75*smoothstep(.55,.15,vMapUv.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.24,.18),sDust*.10);
  diffuseColor.rgb*=1.-sScr*.10;`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor=clamp(roughnessFactor+sScr*.2+sDust*.12,.04,1.);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.clearcoatRoughness=clamp(material.clearcoatRoughness+sScr*.35+sDust*.16,.03,1.);');
  });
}

/* cloth: size is how many metres the artwork covers, round the body and along it */
function gearCloth(m, name, size, weave, depth) {
  let ch = weave === 'mesh' ? 'r' : 'g',
    rep = weave === 'mesh' ? 27 : 13;
  gearShader(m, 'cloth' + name, (q) => {
    Object.assign(q.uniforms, { gearB: { value: gearMaps()[1] } });
    q.fragmentShader =
      'uniform sampler2D gearB;\n' +
      q.fragmentShader
        .replace('#include <clipping_planes_pars_fragment>', '#include <clipping_planes_pars_fragment>\n' + GEAR_BUMP)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
  vec2 cUv=vMapUv*vec2(${size[0].toFixed(3)},${size[1].toFixed(3)});
  vec2 cS=fwidth(cUv)*${(rep * (weave === 'mesh' ? 16 : 64)).toFixed(1)};
  float cW=mix(${weave === 'mesh' ? '.69' : '.48'},texture2D(gearB,cUv*${rep.toFixed(1)}).${ch},1.-smoothstep(.28,.75,max(cS.x,cS.y)));
  vec4 cF=texture2D(gearB,cUv*vec2(1.7,3.4)+vec2(.21,.21)+cUv.yx*vec2(.9,-.6)), cF2=texture2D(gearB,cUv*vec2(2.3,5.6)-cUv.yx*vec2(1.3,.4)+.63);
  float cH=cW*${depth.toFixed(6)}+cF.b*.0026+cF2.b*.0011;
  diffuseColor.rgb*=(${weave === 'mesh' ? '.86+.20*cW' : '.87+.27*cW'})*(.93+.14*cF.a);
  diffuseColor.rgb*=.86+.17*smoothstep(.0,.55,cF.b)+.09*cF2.b;`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor=clamp(roughnessFactor+.10-.12*cW,.5,1.);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal=gearTilt(normal,cH);');
  });
}

/* a row of thread along a line on the artwork */
function sewn(r, path, two = 0) {
  (r.save(), (r.lineCap = 'round'));
  for (let k = 0; k <= (two ? 1 : 0); k++) {
    (r.save(), r.translate(k * two, 0), r.beginPath(), path());
    (r.setLineDash([]), (r.strokeStyle = 'rgba(0,0,0,.22)'), (r.lineWidth = 2.2), r.stroke());
    (r.setLineDash([3.4, 2.4]), (r.strokeStyle = 'rgba(235,235,240,.42)'), (r.lineWidth = 0.9), r.stroke(), r.restore());
  }
  r.restore();
}
