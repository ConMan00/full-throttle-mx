/* Start-up */

addEventListener(
  'keydown',
  (r) => {
    let t = window.game;
    !t ||
      t.mode !== 'race' ||
      t.input.capture ||
      r.repeat ||
      r.ctrlKey ||
      r.metaKey ||
      r.altKey ||
      (t.photo && (r.code === 'Escape' || r.code === 'KeyP')
        ? (r.preventDefault(), r.stopImmediatePropagation(), t.photo.close())
        : r.code === 'KeyP' &&
          !Object.values(t.input.keys).includes('KeyP') &&
          (!t.paused || t.ui.scr === 'pause') &&
          t.phase !== 'over' &&
          !t.o.net &&
          (r.preventDefault(), r.stopImmediatePropagation(), new PhotoMode(t.ui)));
  },
  !0,
);

(async () => {
  try {
    await Promise.race([
      Promise.all(['italic 900 40px "Barlow Condensed"', 'italic 800 40px "Barlow Condensed"', '500 16px Barlow'].map((f) => document.fonts.load(f))),
      new Promise((r2) => setTimeout(r2, 2500)),
    ]).catch(() => {});
    let r = loadSurfaces();
    try {
      await loadAssets((p) => {
        let e = $('#boot p');
        e && (e.textContent = `Rolling the bikes out: ${Math.round(p)}%`);
      });
    } catch (e) {
      console.error('models', e);
    }
    (await r,
      (window.AI2 = (s) => new AI(s, LEVELS.pro, 3, planFor(s.t, s.spec, 'pro', !!s.rain))),
      window.__test &&
        (window.__X = { THREE, BikeModel, RiderModel, MAKES, BIKES, makesOf, TRACKS, SUITS, LIDS, wearSuit, wearLid, DEFAULT_LOOK, C3, V3 }));
    let g = (window.game = new Game($('#gl')));
    (new UI(g), $('#boot').remove());
    let last = performance.now();
    window.__test ||
      (function loop(n) {
        requestAnimationFrame(loop);
        let dt = n - last;
        dt < 1e3 / 100 - 0.35 || ((last = n), document.hidden || g.frame(Math.min(0.1, dt / 1e3)));
      })(last);
  } catch (e) {
    console.error(e);
    let b = $('#boot');
    b &&
      (b.innerHTML =
        '<h1>Full Throttle MX</h1><p>This browser could not start 3D graphics. Turn on hardware acceleration, or try the latest Chrome, Edge, Firefox or Safari on a computer.</p>');
  }
})();
