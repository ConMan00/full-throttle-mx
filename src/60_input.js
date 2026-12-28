/* ───────────────────────── INPUT: keyboard + mouse, PlayStation, Xbox ───────────────────────── */
const KEYS = { thr: ['KeyW', 'Throttle'], brk: ['KeyS', 'Brakes'], left: ['KeyA', 'Steer / lean left'], right: ['KeyD', 'Steer / lean right'], fwd: ['ArrowUp', 'Rider weight forward'], back: ['ArrowDown', 'Rider weight back'], bl: ['ArrowLeft', 'Body left'], br: ['ArrowRight', 'Body right'], pre: ['Space', 'Preload (hold, release at the lip)'], clutch: ['ShiftLeft', 'Clutch'], rb: ['KeyF', 'Rear brake only'], up: ['KeyE', 'Shift up'], down: ['KeyQ', 'Shift down'], cam: ['KeyC', 'Camera'], reset: ['KeyR', 'Reset to track'], look: ['KeyV', 'Look back'], pause: ['Escape', 'Pause'] };
const PADS = { thr: [7, 'Throttle'], brk: [6, 'Front brake'], pre: [0, 'Preload (hold, release at the lip)'], rb: [1, 'Rear brake'], clutch: [4, 'Clutch'], up: [5, 'Shift up'], down: [2, 'Shift down'], cam: [3, 'Camera'], reset: [8, 'Reset to track'], look: [11, 'Look back'], pause: [9, 'Pause'] };
const GLYPH = { ps: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right', 'PS', 'Touchpad'], xb: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', 'Up', 'Down', 'Left', 'Right', 'Xbox'] };
const keyName = c => ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', Escape: 'Esc' }[c] || c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num '));
class Input {
  constructor() {
    this.k = {}; this.hit = new Set(); this.keys = Object.fromEntries(Object.entries(KEYS).map(([a, b]) => [a, b[0]])); this.pads = Object.fromEntries(Object.entries(PADS).map(([a, b]) => [a, b[0]])); this.mx = 0; this.my = 0; this.mb = 0; this.mouse = true; this.sens = 1; this.last = 'kb'; this.kind = 'xb'; this.prev = []; this.dz = .1; this.rumbleOn = true; this.game = false; this.st = 0; this.bx = 0; this.by = 0; this.thr = 0; this.brk = 0; this.capture = null;
    addEventListener('keydown', e => { if (this.capture?.kb) { e.preventDefault(); this.capture.kb(e.code); this.capture = null; return; } if (e.target.matches?.('input[type=text]')) return; if (this.game && !e.ctrlKey && !e.metaKey && Object.values(this.keys).includes(e.code)) e.preventDefault(); if (!e.repeat) { this.k[e.code] = 1; this.hit.add(e.code); this.last = 'kb'; } });
    addEventListener('keyup', e => { this.k[e.code] = 0; }); addEventListener('blur', () => { this.k = {}; this.mb = 0; });
    addEventListener('mousemove', e => { if (!this.game || !this.mouse) return; this.mx = clamp(this.mx + e.movementX * .0045 * this.sens, -1, 1); this.my = clamp(this.my - e.movementY * .0045 * this.sens, -1, 1); });
    addEventListener('mousedown', e => { if (this.game && this.mouse) { this.mb |= 1 << e.button; if (e.button) e.preventDefault(); this.last = 'kb'; } }); addEventListener('mouseup', e => { this.mb &= ~(1 << e.button); }); addEventListener('contextmenu', e => { if (this.game) e.preventDefault(); });
  }
  pad() {
    let g = null; try { for (const p of navigator.getGamepads?.() || []) if (p && p.connected && (!g || p.timestamp > g.timestamp)) g = p; } catch (e) { this.blocked = true; } if (!g) { this.P = null; return null; }
    const id = g.id.toLowerCase(), ps = /054c|playstation|dualsense|dualshock|sony|ps[345]/.test(id) || (/wireless controller/.test(id) && !/xbox/.test(id)); this.kind = ps ? 'ps' : 'xb'; const P = this.P = { raw: g, b: [], ax: [] };
    if (g.mapping === 'standard' || !ps) { P.b = g.buttons.map(b => b.value); P.ax = [g.axes[0] || 0, g.axes[1] || 0, g.axes[2] || 0, g.axes[3] || 0]; if (g.mapping !== 'standard' && g.axes.length >= 6 && g.buttons.length < 16) { P.ax = [g.axes[0], g.axes[1], g.axes[3], g.axes[4]]; const v = P.b.slice(); P.b = [v[0], v[1], v[2], v[3], v[4], v[5], (g.axes[2] + 1) / 2, (g.axes[5] + 1) / 2, v[6], v[7], v[9], v[10]]; } }
    else { const v = i => g.buttons[i]?.value || 0; P.b = [v(1), v(2), v(0), v(3), v(4), v(5), v(6), v(7), v(8), v(9), v(10), v(11), 0, 0, 0, 0, v(12)]; P.ax = [g.axes[0] || 0, g.axes[1] || 0, g.axes[2] || 0, g.axes[5] || 0]; const h = g.axes[9]; if (h !== undefined && h <= 1) { const d = Math.round((h + 1) * 3.5); P.b[12] = +(d === 0 || d === 1 || d === 7); P.b[15] = +(d >= 1 && d <= 3); P.b[13] = +(d >= 3 && d <= 5); P.b[14] = +(d >= 5 && d <= 7); } }
    P.edge = P.b.map((v, i) => v > .5 && !((this.prev[i] || 0) > .5)); this.prev = P.b; if (P.edge.some(Boolean) || P.ax.some(a => Math.abs(a) > .4)) this.last = 'pad'; if (this.capture?.pad) { const i = P.edge.indexOf(true); if (i >= 0) { this.capture.pad(i); this.capture = null; P.edge = []; } } return P;
  }
  dead(v) { const a = Math.abs(v); return a < this.dz ? 0 : Math.sign(v) * ((a - this.dz) / (1 - this.dz)) ** 1.25; }
  pressed(n) { return this.hit.has(this.keys[n]) || !!(this.P && this.P.edge[this.pads[n]]); }
  /* fill the physics input for this frame */
  read(I, dt, air) {
    const k = n => this.k[this.keys[n]] ? 1 : 0, P = this.P, go = (c, t, u, d) => c + clamp(t - c, -d * dt, u * dt); this.thr = go(this.thr, k('thr'), 5.5, 11); this.brk = go(this.brk, k('brk'), 5, 12); const s = k('right') - k('left'); this.st = go(this.st, s, s && Math.sign(s) !== Math.sign(this.st) ? 13 : 6.5, s && Math.sign(s) !== Math.sign(this.st) ? 13 : (s ? 6.5 : 9));
    this.mx *= Math.exp(-dt * 1.5); this.my *= Math.exp(-dt * 1.5); this.bx = go(this.bx, k('br') - k('bl'), 6, 6); this.by = go(this.by, k('fwd') - k('back'), 6, 6); const m = this.mouse;
    I.thr = this.thr; I.fb = this.brk * .8; I.rb = Math.max(this.brk * .5, k('rb'), m && this.mb & 4 ? 1 : 0); I.steer = this.st; I.bx = clamp(this.bx + (m ? this.mx : 0), -1, 1); I.by = clamp(this.by + (m ? this.my : 0), -1, 1); I.pre = !!k('pre'); I.clutch = Math.max(k('clutch'), m && this.mb & 1 ? 1 : 0);
    if (P) { const b = n => P.b[this.pads[n]] || 0; I.thr = Math.max(I.thr, b('thr')); I.fb = Math.max(I.fb, b('brk')); I.rb = Math.max(I.rb, b('rb')); I.clutch = Math.max(I.clutch, b('clutch')); I.pre = I.pre || b('pre') > .5; I.steer = clamp(I.steer + this.dead(P.ax[0]), -1, 1); I.bx = clamp(I.bx + this.dead(P.ax[2]), -1, 1); I.by = clamp(I.by - this.dead(P.ax[3]), -1, 1); }
    if (this.pressed('up')) I.up = true; if (this.pressed('down')) I.down = true; return I;
  }
  rumble(a, b, ms) { if (!this.rumbleOn || !this.P || this.last !== 'pad') return; try { this.P.raw.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(a, 0, 1), weakMagnitude: clamp(b, 0, 1) })?.catch?.(() => { }); } catch (e) { } }
  end() { this.hit.clear(); }
  label(n) { return this.last === 'pad' ? GLYPH[this.kind][this.pads[n]] : keyName(this.keys[n] || ''); }
}
