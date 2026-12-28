/* ───────────────────────── BOOT ───────────────────────── */
(async () => {
  try {
    await Promise.race([Promise.all(['italic 900 40px "Barlow Condensed"', 'italic 800 40px "Barlow Condensed"', '500 16px Barlow'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
    try { await loadAssets(p => { const e = $('#boot p'); if (e) e.textContent = `Rolling the bikes out: ${Math.round(p)}%`; }); } catch (e) { console.error('models', e); } // falls back to the built-in models
    window.AI2 = s => new AI(s, .9, 3); if (window.__test) window.__X = { THREE, BikeModel, RiderModel, MAKES, BIKES, makesOf, TRACKS, SUITS, LIDS, wearSuit, wearLid, DEFAULT_LOOK, C3, V3 }; const g = window.game = new Game($('#gl')); new UI(g); $('#boot').remove(); let last = performance.now();
    if (!window.__test) (function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.1, Math.max(0, (n - last) / 1000)); last = n; if (dt) g.frame(dt); })(last);
  } catch (e) { console.error(e); const b = $('#boot'); if (b) b.innerHTML = '<h1>Full Throttle MX</h1><p>This browser could not start 3D graphics. Turn on hardware acceleration, or try the latest Chrome, Edge, Firefox or Safari on a computer.</p>'; }
})();
