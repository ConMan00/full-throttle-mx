/* Loads the ground, rock and sky pictures from assets/ */

const SURF = {};

const texLoader = new THREE.TextureLoader();

async function loadSurfaces() {
  let r = JSON.parse(document.getElementById('surfaces')?.textContent || '{}'),
    x = ['sky', 'alps', ...['floor', 'loam', 'mud', 'rock', 'meadow', 'sand', 'snow'].flatMap((e) => [e, e + '-n'])];
  await Promise.all(
    x.map(async (e) => {
      let n = e + '.webp',
        i;
      try {
        i = await texLoader.loadAsync(r[n] || 'assets/' + n);
      } catch {
        console.warn('Missing texture', n);
        let s = e === 'sky' || e === 'alps' ? [132, 175, 218, 255] : [128, 128, e.endsWith('-n') ? 255 : 128, 255];
        ((i = new THREE.DataTexture(new Uint8Array(s), 1, 1)), (i.needsUpdate = !0));
      }
      ((i.name = e),
        (i.wrapS = THREE.RepeatWrapping),
        (i.wrapT = e === 'sky' || e === 'alps' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping),
        (e === 'sky' || e === 'alps') && (i.colorSpace = THREE.SRGBColorSpace),
        (i.anisotropy = e === 'sky' || e === 'alps' ? 1 : 4),
        (SURF[e] = i));
    }),
  );
}

function trackPaint(r) {
  return (SURF[r + 'Paint'] ||= tex(
    canvas(2048, 2048, (t, e, n) => {
      (t.translate(e / 2, n / 2), t.scale(e / 288, n / 288), (t.textAlign = 'center'), (t.font = 'italic 900 96px "Barlow Condensed"'));
      function i(s, a, o, A, l, c) {
        (t.save(), t.translate(s, a), t.rotate(A), t.scale(o / 580, o / 580), (t.fillStyle = c));
        for (let h of [-1, 1])
          for (let f = 0; f < 3; f++)
            (t.save(), t.translate(h * (224 + f * 24), 0), t.transform(1, 0, -0.32, 1, 0, 0), t.fillRect(-7, -34, 14, 68), t.restore());
        ((t.fillStyle = '#fff3d3'), t.fillText(l, 0, 34, 398), t.restore());
      }
      r === 'arena'
        ? (i(-51, -2, 53, -Math.PI / 2, 'KLODDERS', '#ff5525'),
          i(8, 55, 70, 0, 'FULL THROTTLE MX', '#ff4c22'),
          i(78, 0, 49, Math.PI / 2, 'GRUDWICK', '#ffd21c'))
        : (i(-20, -59, 64, 0, 'KLODDERS', '#ff5525'),
          i(-6, 5, 73, 0.18, 'FULL THROTTLE MX', '#ff4c22'),
          i(-81, 14, 54, -Math.PI / 2, 'GRUDWICK', '#ffd21c'),
          i(79, 39, 35, Math.PI / 2, 'FT / MX', '#ff5525'),
          i(-5, 46, 36, Math.PI / 2, 'TORQUE', '#ffd21c'));
    }),
  ));
}
