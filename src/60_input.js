/* Keyboard, mouse and controllers */

const KEYS = {
  thr: ['KeyW', 'Throttle'],
  brk: ['KeyS', 'Brakes'],
  left: ['KeyA', 'Steer / lean left'],
  right: ['KeyD', 'Steer / lean right'],
  fwd: ['ArrowUp', 'Rider weight forward'],
  back: ['ArrowDown', 'Rider weight back'],
  bl: ['ArrowLeft', 'Body left'],
  br: ['ArrowRight', 'Body right'],
  pre: ['Space', 'Preload (hold, release just before the lip)'],
  clutch: ['ShiftLeft', 'Clutch'],
  rb: ['KeyF', 'Rear brake only'],
  up: ['KeyE', 'Shift up'],
  down: ['KeyQ', 'Shift down'],
  cam: ['KeyC', 'Camera'],
  reset: ['KeyR', 'Reset to track'],
  t1: ['Digit1', 'Nac-Nac (hold in the air)'],
  t2: ['Digit2', 'Heelclicker (hold in the air)'],
  t3: ['Digit3', 'Superman (hold in the air)'],
  t4: ['Digit4', 'Seat Grab Indian Air (hold in the air)'],
  t5: ['Digit5', 'Cliffhanger (hold in the air)'],
  t6: ['Digit6', 'Hart Attack (hold in the air)'],
  t7: ['Digit7', 'Lazy Boy (hold in the air)'],
  t8: ['Digit8', 'Rock Solid (hold in the air)'],
  t9: ['Digit9', 'Kiss of Death (hold in the air)'],
  flip: ['KeyX', 'Backflip (hold in the air)'],
  look: ['KeyV', 'Look back'],
  pause: ['Escape', 'Pause'],
};

const PADS = {
  thr: [7, 'Throttle'],
  brk: [6, 'Front brake'],
  pre: [0, 'Preload (hold, release just before the lip)'],
  rb: [1, 'Rear brake'],
  clutch: [4, 'Clutch'],
  up: [5, 'Shift up'],
  down: [2, 'Shift down'],
  cam: [3, 'Camera'],
  reset: [8, 'Reset to track'],
  t1: [12, 'Nac-Nac in the air, Cliffhanger with the clutch held'],
  t2: [15, 'Heelclicker in the air, Hart Attack with the clutch held'],
  t3: [13, 'Superman in the air, Lazy Boy with the clutch held, Kiss of Death with preload held'],
  t4: [14, 'Seat Grab Indian Air in the air, Rock Solid with the clutch held'],
  flip: [10, 'Backflip (hold in the air)'],
  look: [11, 'Look back'],
  pause: [9, 'Pause'],
};

const GLYPH = {
  ps: [
    'Cross',
    'Circle',
    'Square',
    'Triangle',
    'L1',
    'R1',
    'L2',
    'R2',
    'Create',
    'Options',
    'L3',
    'R3',
    'Up',
    'Down',
    'Left',
    'Right',
    'PS',
    'Touchpad',
  ],
  xb: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', 'Up', 'Down', 'Left', 'Right', 'Xbox'],
};

const keyName = (c) =>
  ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', Escape: 'Esc' })[c] ||
  c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ');

/* A trick never shares its key or button with another control. The one the player just set wins; without one, the other control
   wins, because the player had it there before there were tricks. Pause always stays */
const isTrick = (n) => n === 'flip' || /^t\d$/.test(n);

function freeKeys(map, none, set) {
  for (let a in map)
    for (let b in map) {
      if (a === b || map[a] === none || map[a] !== map[b] || !isTrick(a)) continue;
      map[set === a && b !== 'pause' ? b : a] = none;
    }
}

/* Keys are on or off, so they ease in and out like a wrist and a finger do. Tap them to feather the throttle and brakes.
   Front brake on the keys stops short of the point where the back wheel lifts on the flat; a trigger has the full range. */
const HANDS = { thrOn: 3.4, thrOff: 10, brkOn: 3.6, brkOff: 12, front: 0.45, rear: 0.55 };

class Input {
  constructor() {
    ((this.k = {}),
      (this.hit = /* @__PURE__ */ new Set()),
      (this.keys = Object.fromEntries(Object.entries(KEYS).map(([a, b]) => [a, b[0]]))),
      (this.pads = Object.fromEntries(Object.entries(PADS).map(([a, b]) => [a, b[0]]))),
      (this.mx = 0),
      (this.my = 0),
      (this.mb = 0),
      (this.mouse = !0),
      (this.sens = 1),
      (this.last = 'kb'),
      (this.kind = 'xb'),
      (this.prev = []),
      (this.dz = 0.1),
      (this.rumbleOn = !0),
      (this.game = !1),
      (this.st = 0),
      (this.bx = 0),
      (this.by = 0),
      (this.thr = 0),
      (this.brk = 0),
      (this.capture = null),
      addEventListener('keydown', (e) => {
        if (this.capture?.kb) {
          (e.preventDefault(), this.capture.kb(e.code), (this.capture = null));
          return;
        }
        e.target.matches?.('input[type=text]') ||
          (this.game && !e.ctrlKey && !e.metaKey && Object.values(this.keys).includes(e.code) && e.preventDefault(),
          e.repeat || ((this.k[e.code] = 1), this.hit.add(e.code), (this.last = 'kb')));
      }),
      addEventListener('keyup', (e) => {
        this.k[e.code] = 0;
      }),
      addEventListener('blur', () => {
        ((this.k = {}), (this.mb = 0));
      }),
      addEventListener('mousemove', (e) => {
        !this.game ||
          !this.mouse ||
          ((this.mx = clamp(this.mx + e.movementX * 45e-4 * this.sens, -1, 1)), (this.my = clamp(this.my - e.movementY * 45e-4 * this.sens, -1, 1)));
      }),
      addEventListener('mousedown', (e) => {
        this.game && this.mouse && ((this.mb |= 1 << e.button), e.button && e.preventDefault(), (this.last = 'kb'));
      }),
      addEventListener('mouseup', (e) => {
        this.mb &= ~(1 << e.button);
      }),
      addEventListener('contextmenu', (e) => {
        this.game && e.preventDefault();
      }));
  }
  pad() {
    let g = null;
    try {
      for (let p of navigator.getGamepads?.() || []) p && p.connected && (!g || p.timestamp > g.timestamp) && (g = p);
    } catch {
      this.blocked = !0;
    }
    if (!g) return ((this.P = null), null);
    let id = g.id.toLowerCase(),
      ps = /054c|playstation|dualsense|dualshock|sony|ps[345]/.test(id) || (/wireless controller/.test(id) && !/xbox/.test(id));
    this.kind = ps ? 'ps' : 'xb';
    let P = (this.P = { raw: g, b: [], ax: [] });
    if (g.mapping === 'standard' || !ps) {
      if (
        ((P.b = g.buttons.map((b) => b.value)),
        (P.ax = [g.axes[0] || 0, g.axes[1] || 0, g.axes[2] || 0, g.axes[3] || 0]),
        g.mapping !== 'standard' && g.axes.length >= 6 && g.buttons.length < 16)
      ) {
        P.ax = [g.axes[0], g.axes[1], g.axes[3], g.axes[4]];
        let v = P.b.slice();
        P.b = [v[0], v[1], v[2], v[3], v[4], v[5], (g.axes[2] + 1) / 2, (g.axes[5] + 1) / 2, v[6], v[7], v[9], v[10]];
      }
    } else {
      let v = (i) => g.buttons[i]?.value || 0;
      ((P.b = [v(1), v(2), v(0), v(3), v(4), v(5), v(6), v(7), v(8), v(9), v(10), v(11), 0, 0, 0, 0, v(12)]),
        (P.ax = [g.axes[0] || 0, g.axes[1] || 0, g.axes[2] || 0, g.axes[5] || 0]));
      let h = g.axes[9];
      if (h !== void 0 && h <= 1) {
        let d = Math.round((h + 1) * 3.5);
        ((P.b[12] = +(d === 0 || d === 1 || d === 7)),
          (P.b[15] = +(d >= 1 && d <= 3)),
          (P.b[13] = +(d >= 3 && d <= 5)),
          (P.b[14] = +(d >= 5 && d <= 7)));
      }
    }
    if (
      ((P.edge = P.b.map((v, i) => v > 0.5 && !((this.prev[i] || 0) > 0.5))),
      (this.prev = P.b),
      (P.edge.some(Boolean) || P.ax.some((a) => Math.abs(a) > 0.4)) && (this.last = 'pad'),
      this.capture?.pad)
    ) {
      let i = P.edge.indexOf(!0);
      i >= 0 && (this.capture.pad(i), (this.capture = null), (P.edge = []));
    }
    return P;
  }
  dead(v) {
    let a = Math.abs(v);
    return a < this.dz ? 0 : Math.sign(v) * ((a - this.dz) / (1 - this.dz)) ** 1.25;
  }
  pressed(n) {
    return this.hit.has(this.keys[n]) || !!(this.P && this.P.edge[this.pads[n]]);
  }
  read(I, dt, air) {
    let k = (n) => (this.k[this.keys[n]] ? 1 : 0),
      P = this.P,
      go = (c, t, u, d) => c + clamp(t - c, -d * dt, u * dt);
    ((this.thr = go(this.thr, k('thr'), HANDS.thrOn, HANDS.thrOff)), (this.brk = go(this.brk, k('brk'), HANDS.brkOn, HANDS.brkOff)));
    let s = k('right') - k('left');
    // on the ground a steer key bites sooner and lets go slower, so a tap still turns the bike. In the air it stays gentle for whips
    let flip = s && Math.sign(s) !== Math.sign(this.st),
      on = air ? 8.5 : 10,
      off = air ? 9 : 6.5;
    ((this.st = go(this.st, s, flip ? 13 : on, flip ? 13 : s ? 6.5 : off)),
      (this.mx *= Math.exp(-dt * 1.5)),
      (this.my *= Math.exp(-dt * 1.5)),
      (this.bx = go(this.bx, k('br') - k('bl'), 6, 6)),
      (this.by = go(this.by, k('fwd') - k('back'), 6, 6)));
    let m = this.mouse;
    if (
      ((I.thr = this.thr),
      (I.fb = this.brk * HANDS.front),
      (I.rb = Math.max(this.brk * HANDS.rear, k('rb'), m && this.mb & 4 ? 1 : 0)),
      (I.steer = this.st),
      (I.bx = clamp(this.bx + (m ? this.mx : 0), -1, 1)),
      (I.by = clamp(this.by + (m ? this.my : 0), -1, 1)),
      (I.pre = !!k('pre')),
      (I.flip = !!k('flip')),
      (I.tk = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((i) => k('t' + i)) || 0),
      (I.clutch = Math.max(k('clutch'), m && this.mb & 1 ? 1 : 0)),
      P)
    ) {
      let b = (n) => P.b[this.pads[n]] || 0;
      ((I.thr = Math.max(I.thr, b('thr'))),
        (I.fb = Math.max(I.fb, b('brk'))),
        (I.rb = Math.max(I.rb, b('rb'))),
        (I.clutch = Math.max(I.clutch, b('clutch'))),
        (I.pre = I.pre || b('pre') > 0.5),
        (I.flip = I.flip || b('flip') > 0.5),
        (I.tk ||= this.padTrick([1, 2, 3, 4].find((i) => b('t' + i) > 0.5) || 0, b('clutch') > 0.5, b('pre') > 0.5)),
        // that button is part of the trick now, not a preload for the landing
        this.pt === 9 && (I.pre = !1),
        (I.steer = clamp(I.steer + this.dead(P.ax[0]), -1, 1)),
        (I.bx = clamp(I.bx + this.dead(P.ax[2]), -1, 1)),
        (I.by = clamp(I.by - this.dead(P.ax[3]), -1, 1)));
    }
    return (this.pressed('up') && (I.up = !0), this.pressed('down') && (I.down = !0), I);
  }
  /* four buttons, nine tricks: with the clutch held it is another one, and the Superman goes on into a Kiss of Death with the preload
     button. Which one it is gets settled when the button goes down */
  padTrick(i, other, more) {
    (i !== this.pi && (this.pt = !i ? 0 : i === 3 && more ? 9 : i + (other ? 4 : 0)), (this.pi = i));
    return this.pt;
  }
  rumble(a, b, ms) {
    if (!(!this.rumbleOn || !this.P || this.last !== 'pad'))
      try {
        this.P.raw.vibrationActuator
          ?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(a, 0, 1), weakMagnitude: clamp(b, 0, 1) })
          ?.catch?.(() => {});
      } catch {}
  }
  end() {
    this.hit.clear();
  }
  label(n) {
    return this.last === 'pad' ? GLYPH[this.kind][this.pads[n]] ?? 'None' : keyName(this.keys[n] || '');
  }
}
