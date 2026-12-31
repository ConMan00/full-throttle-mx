/* Menus, garage and race display */

const $ = (s) => document.querySelector(s);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const SW = ['#d7182a', '#e8590c', '#f2c500', '#8bc220', '#0d9a55', '#27b3c9', '#1a5fd0', '#6a2fb0', '#e24a94', '#f4f4f2', '#9aa0a8', '#16161a'];

const ORD = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');

class UI {
  constructor(g) {
    ((this.g = g),
      (g.ui = this),
      (this.el = $('#ui')),
      (this.tab = ''),
      (this.main = 'bike'),
      (this.ev = Object.assign(
        { mode: 'race', track: 'clover', n: 7, laps: 4, skill: 'amateur', rain: !1, auto: !0, layout: 'mix' },
        store.get('event', {}),
      )),
      (this.join = ''),
      (this.note = ''),
      (this.champ = null),
      (this.thumbs = {}),
      this.el.addEventListener('click', (e) => {
        let b = e.target.closest('[data-a]');
        b && (g.snd.start(), g.snd.beep(520, 0.05, 0.08), this.act(b.dataset.a, b.dataset.v, b));
      }),
      this.el.addEventListener('input', (e) => {
        let i = e.target;
        i.dataset.i && this.change(i.dataset.i, i.type === 'range' ? +i.value : i.value, i, !1);
      }),
      this.el.addEventListener('change', (e) => {
        let i = e.target;
        i.dataset.i && this.change(i.dataset.i, i.type === 'range' ? +i.value : i.value, i, !0);
      }));
    let cv = $('#gl');
    (cv.addEventListener('pointerdown', (e) => {
      if (g.mode === 'menu') ((g.dragging = !0), (this.dx = e.clientX));
      else if (g.mode === 'race' && !g.paused && g.set.mouse && g.phase === 'grid' && document.pointerLockElement !== cv)
        try {
          cv.requestPointerLock?.()?.catch?.(() => {});
        } catch {}
    }),
      addEventListener('pointermove', (e) => {
        g.dragging && ((g.gy += (e.clientX - this.dx) * 9e-3), (this.dx = e.clientX));
      }),
      addEventListener('pointerup', () => {
        g.dragging = !1;
      }),
      document.addEventListener('pointerlockchange', () => {
        (!document.pointerLockElement && this.locked && g.mode === 'race' && !g.paused && g.phase !== 'over' && this.pause(!0),
          (this.locked = !!document.pointerLockElement));
      }),
      addEventListener('blur', () => {
        g.mode === 'race' && !g.o.net && g.phase !== 'over' && !g.paused && !window.__test && this.pause(!0);
      }),
      addEventListener('keydown', (e) => {
        e.code === 'Escape' && g.paused
          ? (e.stopImmediatePropagation(), this.pause(!1), g.input.hit.clear())
          : e.code === 'Escape' && g.mode === 'menu' && this.scr !== 'home' && (this.scr === 'garage' ? this.act('gback') : this.home());
      }),
      $('#reset').addEventListener('click', (e) => {
        (e.stopPropagation(), (g.clicked = !0), g.me && !g.me.s.crashed && g.respawn(g.me, !0));
      }));
    let inv = () => {
      let m = /room=([a-z0-9]{5})/i.exec(location.hash);
      if (!m) return !1;
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {}
      return g.net || g.mode !== 'menu' ? !1 : (this.online(cleanCode(m[1])), !0);
    };
    (addEventListener('hashchange', inv),
      addEventListener('mousedown', (e) => {
        g.mode === 'race' && !g.paused && document.pointerLockElement && g.me?.s.crashed && e.button === 0 && (g.clicked = !0);
      }),
      inv() || this.home());
  }
  show(h, cls = '') {
    ((this.el.className = cls),
      (this.el.innerHTML = h),
      (this.el.hidden = !h),
      (this.el.querySelector('[data-f]') || this.el.querySelector('button'))?.focus({ preventScroll: !0 }));
  }
  home() {
    if (this.g.net) return this.room();
    this.scr = 'home';
    {
      let g = this.g;
      ((g.gfocus = 'all'), (g.hide3d = !1), (g.onlyRider = !1), (g.soloBike = !1), (g.goff = 0.17), (g.gy = -1.03), (g.gyV = 0), g.garView());
    }
    let SOLO = ['race', 'champ', 'time', 'free'],
      P = [
        'M4 22V3m0 1 5-1 6 2 6-1v11l-6 1-6-2-5 1M9 4v10M15 5v10M5 9l4-1 6 2 6-1',
        'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 3.4a4 4 0 0 1 0 7.2M22 21v-2a5 5 0 0 0-4-4.9',
        'M6 3h12v6a6 6 0 1 1-12 0ZM6 5H2v2q0 5 5 5M18 5h4v2q0 5-5 5M12 16v5m-5 0h10',
        'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 14l4-4M9 2h6m-3 0v4m6 2 2-2',
        'M2 20l8-15 4 8 3-5 6 12ZM7 11l3 2 2-3',
        'M2 21V7l10-5 10 5v14H2Zm4 0V10h12v11M6 14h12M6 17h12',
        'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4h4V4ZM14 10v4h4v-4ZM6 16v4h4v-4Z',
      ],
      n = [
        ['race', 'Race'],
        ['online', 'Race with friends'],
        ['champ', 'Championship'],
        ['time', 'Time attack'],
        ['free', 'Free ride'],
        ['garage', 'Garage'],
        ['opts', 'Controls & settings'],
      ]
        .map(
          ([s, a], o) =>
            `<button data-a="${SOLO.includes(s) ? 'setup' : s}" data-v="${SOLO.includes(s) ? s : ''}" ${o === 0 ? 'data-f' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[o]}"/></svg>${a}</button>`,
        )
        .join(''),
      i = this.g.look;
    this.show(
      `<div class="side home"><h1><b>Full</b><br>Throttle <span>MX</span></h1><nav>${n}</nav>
      <p class="pad" id="padline">${this.padLine()}</p></div>
      ${this.g.software ? '<aside class="gpu-tip"><b>Software rendering</b>For smoother racing, turn on graphics acceleration in your browser.</aside>' : ''}
      <div class="bike-caption"><small>${esc(i.name || 'Rider')} &nbsp; / &nbsp; ${specOf(i).hp} HP &nbsp; / &nbsp; ${specOf(i).mass} KG</small><b><i>#${esc(i.num || '0')}</i> ${esc(specOf(i).name)}</b></div>`,
      'pit',
    );
  }
  padLine() {
    let i = this.g.input;
    return i.P
      ? (i.kind === 'ps' ? 'PlayStation' : 'Xbox') + ' controller'
      : i.blocked
        ? 'Keyboard & mouse • Controller blocked'
        : 'Keyboard & mouse';
  }
  thumb(id) {
    if (this.thumbs[id]) return this.thumbs[id];
    let t = Object.create(Track.prototype);
    ((t.def = TRACKS[id]), t.path(t.def));
    let a = 1e9,
      b = -1e9,
      c = 1e9,
      d = -1e9;
    for (let i = 0; i < t.N; i += 8) ((a = Math.min(a, t.X[i])), (b = Math.max(b, t.X[i])), (c = Math.min(c, t.Z[i])), (d = Math.max(d, t.Z[i])));
    let p = [];
    for (let i = 0; i < t.N; i += 8) p.push(`${(-t.X[i]).toFixed(1)},${(-t.Z[i]).toFixed(1)}`);
    let w = Math.max(b - a, (d - c) * 1.7) * 1.14,
      h = w / 1.7;
    return (this.thumbs[id] = {
      svg: `<svg viewBox="${-(a + b) / 2 - w / 2} ${-(c + d) / 2 - h / 2} ${w} ${h}" aria-hidden="true"><polygon points="${p.join(' ')}" fill="none" stroke="currentColor" stroke-width="${w * 0.032}" stroke-linejoin="round"/><circle cx="${-t.X[0]}" cy="${-t.Z[0]}" r="${w * 0.03}" fill="var(--red)"/></svg>`,
      len: Math.round(t.len),
    });
  }
  seg(key, opts, v) {
    return `<div class="seg" role="group">${opts.map(([k, n]) => `<button data-a="set" data-v="${key}:${k}" aria-pressed="${String(k) === String(v)}">${n}</button>`).join('')}</div>`;
  }
  bikePic(m, b) {
    let u = typeof PICS < 'u' && PICS.bikes[`${m}-${b}`];
    return u ? `<img src="${u}" alt="" loading="lazy">` : '<i class="nopic"></i>';
  }
  setup() {
    let g = this.g,
      e = this.ev,
      L = g.look;
    ((this.scr = 'setup'), (g.hide3d = !0), e.mode !== 'free' && TRACKS[e.track].open && (e.track = 'clover'));
    let race = e.mode === 'race' || e.mode === 'champ',
      T = TRACKS[e.track],
      bl = e.layout !== 'mix' && g.best[`${e.track}.${e.layout}.${L.bike}.${e.rain && !T.fmx ? 'w' : 'd'}.3`]?.t,
      title = { race: 'Race', champ: 'Championship', time: 'Time attack', free: 'Free ride' }[e.mode],
      sc = this.el.querySelector('.wall')?.scrollTop,
      fv = document.activeElement?.dataset?.v,
      keys = Object.keys(TRACKS)
        .filter((k) => e.mode === 'free' || !TRACKS[k].open)
        .sort((x, y) => (TRACKS[y].open ? 1 : 0) - (TRACKS[x].open ? 1 : 0));
    (this.show(
      `<div class="page"><header><button class="back" data-a="home">Back</button><h2>${title}</h2><button class="go" data-a="go" data-f>${e.mode === 'champ' ? 'Start round 1' : 'Ride'}</button></header><div class="cols"><div class="wall">
${e.mode === 'champ' ? '<p class="note">Five rounds on different tracks, with a new layout at each one. Points for every finisher: 25, 22, 20, 18 and down.</p>' : ''}<div class="tgrid">${keys
        .map((k) => {
          let t = TRACKS[k],
            q = this.thumb(k),
            pic = typeof PICS < 'u' && PICS.tracks[k];
          return `<${e.mode === 'champ' ? 'div' : 'button'} class="track" data-a="set" data-v="track:${k}" aria-pressed="${e.mode !== 'champ' && k === e.track}">${pic ? `<img src="${pic}" alt="">` : ''}${q.svg}<b>${t.name}</b><span>${t.kind}, ${q.len} m</span></${e.mode === 'champ' ? 'div' : 'button'}>`;
        })
        .join('')}</div></div>
<div class="optcol"><button class="mybike" data-a="garage" data-v="setup">${this.bikePic(L.make, L.bike)}<b>${specOf(L).name}</b><span>Change bike</span></button>
${e.mode === 'champ' ? '' : `<p class="note">${T.blurb}${bl ? ` Your best lap: <b>${fmt(bl)}</b>.` : ''}</p>`}<div class="rows">${e.mode === 'champ' || T.fmx ? '' : `<label>Layout</label>${this.seg('layout', [...(e.mode === 'time' ? [] : [['mix', 'New every time']]), ['std', 'Original'], ['rev', 'Reversed']], e.layout)}`}
${
  race
    ? `${
        e.mode === 'champ'
          ? ''
          : `<label>Laps</label>${this.seg(
              'laps',
              [2, 3, 4, 6, 10].map((n) => [n, n]),
              e.laps,
            )}`
      }<label>Rivals</label>${this.seg(
        'n',
        [3, 5, 7, 9, 11].map((n) => [n, n]),
        e.n,
      )}<label>Difficulty</label>${this.seg('skill', LEVEL_LIST, levelOf(e.skill))}`
    : ''
}
${
        BIKES[L.bike].ratios.length > 1
          ? `<label>Gearbox</label>${this.seg(
              'auto',
              [
                [!0, 'Automatic'],
                [!1, 'Manual'],
              ],
              e.auto,
            )}`
          : ''
      }${
        T.fmx
          ? '<label>Weather</label><p class="note">Always dry here. The jumps need full speed.</p>'
          : `<label>Weather</label>${this.seg(
        'rain',
        [
          [!1, 'Dry'],
          [!0, 'Rain and mud'],
        ],
        e.rain,
      )}`
      }</div></div></div></div>`,
      'dark',
    ),
      sc && (this.el.querySelector('.wall').scrollTop = sc),
      fv && this.el.querySelector(`[data-v="${CSS.escape(fv)}"]`)?.focus({ preventScroll: !0 }));
  }
  garage() {
    this.scr = 'garage';
    let g = this.g,
      L = g.look,
      sw = (k, n) =>
        `<div class="fld"><span>${n}</span><div class="sw">${SW.map((c) => `<button data-a="col" data-v="${k}:${c}" style="background:${c}" aria-label="${n} ${c}" aria-pressed="${L[k].toLowerCase() === c}"></button>`).join('')}<input type="color" data-i="${k}" value="${L[k]}" aria-label="${n}, any colour"></div></div>`,
      op = (k, n, o) =>
        `<div class="fld"><span>${n}</span><div class="chips">${Object.entries(o)
          .map(
            ([v, t]) =>
              `<button data-a="look" data-v="${k}:${v}" aria-pressed="${String(k.startsWith('setup.') ? L.setup[k.slice(6)] : L[k]) === v}">${t}</button>`,
          )
          .join('')}</div></div>`,
      sl = (k, n, a, b) =>
        `<div class="fld"><span>${n}</span><div class="rng"><i>${a}</i><input type="range" min="-3" max="3" step="1" data-i="setup.${k}" value="${L.setup[k]}" aria-label="${n}"><i>${b}</i></div></div>`,
      m = (this.main ||= 'bike'),
      B = specOf(L),
      bar = (n, v, x, u) => `<div class="stat"><span>${n}</span><b>${v}${u}</b><i style="--w:${(v / x) * 100}%"></i></div>`,
      tabs = `<div class="mains" role="tablist">${[
        ['bike', 'Bike'],
        ['rider', 'Rider'],
      ]
        .map(([k, n]) => `<button role="tab" data-a="main" data-v="${k}" aria-selected="${k === m}">${n}</button>`)
        .join('')}</div>`,
      head = `<header><button class="back" data-a="gback">Back</button><h2>Garage</h2>${tabs}<button class="back" data-a="rand">Randomise</button></header>`,
      SUB =
        m === 'bike'
          ? Object.assign({ graphics: 'Graphics', parts: 'Parts' }, Object.fromEntries(Object.entries(TUNE).map(([k, t]) => [k, t[0]])))
          : { helmet: 'Helmet', goggles: 'Goggles', suit: 'Suit', protection: 'Protection', gloves: 'Gloves', boots: 'Boots' };
    (this.tab && !SUB[this.tab] && !(m === 'bike' && this.tab === 'choose') && (this.tab = ''),
      BIKES[L.bike].drive === 'e' && delete SUB.engine,
      (g.soloBike = !0));
    let fv = document.activeElement?.dataset?.v,
      key = m + this.tab,
      sc = this.lastTab === key ? this.el.querySelector('.body,.wall')?.scrollTop : 0;
    if (((this.lastTab = key), (this.subs = Object.keys(SUB)), (g.onlyRider = m === 'rider'), m === 'bike' && this.tab === 'choose')) {
      g.hide3d = !0;
      let cat = (this.cat ||= BIKES[L.bike].cat),
        list = Object.values(BIKES).filter((b) => b.cat === cat);
      this.show(
        `<div class="page">${head}<div class="cats">${Object.entries(CATS)
          .map(([k, n]) => `<button data-a="cat" data-v="${k}" aria-pressed="${k === cat}">${n}</button>`)
          .join('')}</div><div class="wall">${list
          .map(
            (b) =>
              `<h3>${b.cls}</h3><p class="note">${b.note}</p><div class="bgrid">${makesOf(b.id)
                .map((k) => {
                  let on = L.make === k && L.bike === b.id,
                    q = specOf({ bike: b.id, make: k });
                  return `<button class="bk" data-a="pick" data-v="${k}:${b.id}" aria-pressed="${on}" title="${esc(MAKES[k].note)}">${this.bikePic(k, b.id)}${on ? '<em>Selected</em>' : ''}<b>${q.name}</b><span>${q.hp} hp, ${q.mass} kg</span></button>`;
                })
                .join('')}</div>`,
          )
          .join('')}</div></div>`,
        'dark',
      );
    } else if (!this.tab)
      ((g.hide3d = !1),
        (g.goff = 0),
        (g.gfocus = m === 'rider' ? 'man' : 'bikeC'),
        g.garView(),
        this.show(
          `<div class="page clear">${head}<svg id="lines" aria-hidden="true"></svg>${Object.entries(SUB)
            .map(([k, n]) => `<button class="tag" data-a="tab" data-v="${k}" id="tag-${k}">${n}</button>`)
            .join(
              '',
            )}<div class="foot">${m === 'bike' ? `<b>${B.name}</b><button class="back" data-a="rev" title="Hear this bike">Rev bike</button><button class="go" data-a="tab" data-v="choose" data-f>Change bike</button>` : 'Pick a piece of gear to change it. Drag to turn your rider.'}</div></div>`,
        ));
    else {
      ((g.hide3d = !1),
        (g.goff = 0.17),
        (g.gfocus =
          m === 'bike'
            ? ['graphics', 'parts'].includes(this.tab)
              ? 'bike'
              : 'bikeF'
            : { helmet: 'mhead', goggles: 'mhead', suit: 'man', protection: 'mtop', gloves: 'mglove', boots: 'mboot' }[this.tab]),
        g.garView());
      let body =
        {
          graphics: () =>
            op('graphic', 'Graphic kit', GRAPHICS) +
            op('deal', 'Sponsor', DEALS) +
            sw('c1', 'Main colour') +
            sw('c2', 'Second colour') +
            sw('c3', 'Accent') +
            `<div class="fld"><span>Race number</span><input type="text" id="num" data-i="num" maxlength="3" inputmode="numeric" value="${esc(L.num)}"></div>` +
            sw('plateBg', 'Number plate') +
            sw('plateNum', 'Number colour'),
          parts: () =>
            `<div class="stats">${bar('Power', B.hp, 72, ' hp')}${bar('Torque', B.tq.toFixed(1), 65, ' Nm')}${bar('Weight', B.mass, 120, ' kg')}</div>` +
            sw('frame', 'Frame') +
            sw('rim', 'Rims') +
            sw('seat', 'Seat cover') +
            (B.drive === 'e' ? '' : op('exhaust', 'Exhaust', { ti: 'Titanium', black: 'Black ceramic', polished: 'Polished' })) +
            op('guards', 'Fork guards', { true: 'On', false: 'Off' }),
          helmet: () =>
            this.gearCards('lid', LIDS) +
            '<h3>Make your own</h3>' +
            op('helmet', 'Design', HELMETS) +
            sw('h1', 'Shell') +
            sw('h2', 'Graphic') +
            sw('h3', 'Accent') +
            sw('visor', 'Peak'),
          goggles: () => sw('gog', 'Frame and strap') + sw('lens', 'Lens tint'),
          suit: () =>
            this.gearCards('suit', SUITS) +
            `<h3>Make your own</h3><div class="fld"><span>Name on jersey</span><input type="text" id="nm" data-i="name" maxlength="12" value="${esc(L.name)}"></div>` +
            op('kit', 'Pattern', KITS) +
            op('team', 'Sponsor', Object.fromEntries(Object.entries(DEALS).filter(([k]) => k !== 'none'))) +
            sw('j1', 'Jersey') +
            sw('j2', 'Jersey graphic') +
            sw('j3', 'Jersey accent') +
            sw('p1', 'Pants') +
            sw('p2', 'Pants graphic'),
          protection: () => op('chest', 'Chest protector', { true: 'On', false: 'Off' }) + op('brace', 'Neck brace', { true: 'On', false: 'Off' }),
          gloves: () => sw('glove', 'Gloves'),
          boots: () => sw('b1', 'Boots') + sw('b2', 'Boot plates'),
        }[this.tab]?.() ?? this.tunePanel(op, B);
      this.show(
        `<div class="page clear">${head}<div class="side wide"><div class="pager"><button data-a="page" data-v="-1" aria-label="Previous">‹</button><b>${SUB[this.tab]}</b><button data-a="page" data-v="1" aria-label="Next">›</button><button class="x" data-a="tab" data-v="">Done</button></div><div class="body">${body}</div><footer>Drag to turn the ${m}. Changes save as you go.</footer></div></div>`,
      );
    }
    let w = this.el.querySelector('.body,.wall');
    (w && sc && (w.scrollTop = sc), fv && this.el.querySelector(`[data-v="${CSS.escape(fv)}"]`)?.focus({ preventScroll: !0 }));
  }
  gearCards(kind, set) {
    return `<h3>Ready to race</h3><div class="ggrid">${Object.entries(set)
      .map(
        ([k, v]) =>
          `<button class="bk" data-a="${kind}" data-v="${k}">${typeof PICS < 'u' && PICS[kind]?.[k] ? `<img src="${PICS[kind][k]}" alt="">` : ''}<b>${v[0]}</b></button>`,
      )
      .join('')}</div>`;
  }
  tunePanel(op, B) {
    let t = TUNE[this.tab],
      S = Object.assign({}, STOCK, this.g.look.setup),
      sl = ([k, n, a, b, st, d, u]) =>
        `<div class="fld"><span>${n}<output id="o-${k}">${S[k]} ${u}</output></span><input type="range" min="${a}" max="${b}" step="${st}" data-i="setup.${k}" data-u="${u}" value="${S[k]}" aria-label="${n}"></div>`,
      T = store.get('tunes', []),
      sel = (this.slot ||= 0);
    return (
      `<p class="note">${t[2]}</p>` +
      (this.tab === 'tyres' && !B.sm ? op('setup.tyre', 'Tyre', Object.fromEntries(Object.entries(TYRES).map(([k, q]) => [k, q.name]))) : '') +
      (this.tab === 'engine' ? op('setup.map', 'Engine map', MAPS) : '') +
      t[1].map(sl).join('') +
      `<button class="plain" data-a="stock">Back to stock</button><h3>Saved tunes</h3><div class="slots">${[0, 1, 2, 3, 4].map((i) => `<button data-a="slot" data-v="${i}" aria-pressed="${i === sel}"><b>${i + 1}</b>${T[i] ? 'Saved' : 'Empty'}</button>`).join('')}</div><div class="chips"><button data-a="tsave">Save here</button><button data-a="tload" ${T[sel] ? '' : 'disabled'}>Load</button></div>`
    );
  }
  labels() {
    let sv = $('#lines');
    if (!sv) return;
    let g = this.g,
      j = g.gr.j,
      W = innerWidth,
      H = innerHeight,
      top = 104,
      cy = Math.cos(g.gy),
      sy = Math.sin(g.gy),
      R = this.main === 'rider',
      P = R
        ? {
            helmet: [j.head, 0, 0.1, 0],
            goggles: [j.head, 0, 0, 0.15],
            protection: [j.neck, 0, -0.12, 0.12],
            gloves: [j.haR, 0, 0, 0],
            suit: [j.pel, 0, -0.12, 0.05],
            boots: [j.ftL, 0, 0.12, 0.03],
          }
        : {
            graphics: [0, 0.13, 0.86, -0.4],
            rear: [0, 0.03, 0.62, -0.16],
            gearing: [0, 0.06, 0.36, -0.66],
            parts: [0, 0.1, 0.6, -0.03],
            engine: [0, 0.12, 0.42, 0.06],
            tyres: [0, 0.03, 0.62, 0.74],
            front: [0, 0.1, 0.62, 0.53],
            geometry: [0, 0.1, 0.9, 0.42],
          },
      side = { helmet: -1, goggles: 1, protection: -1, gloves: 1, suit: -1, boots: 1 },
      y0 = { helmet: 0.17, goggles: 0.2, protection: 0.38, gloves: 0.45, suit: 0.62, boots: 0.8 },
      L = [];
    for (let k in P) {
      let [q, x, y, z] = P[k],
        b = this.el.querySelector('#tag-' + k);
      b &&
        (R ? _a.set(q.x + x * cy + z * sy, q.y + y, q.z - x * sy + z * cy) : _a.set(x, y, z).applyMatrix4(g.gb.body.matrixWorld),
        _a.project(g.cam),
        L.push({ k, b, px: ((_a.x + 1) / 2) * W, py: ((1 - _a.y) / 2) * H }));
    }
    let dx = Math.min(W * (R ? 0.3 : 0.33), R ? 300 : 470);
    if (R) for (let l of L) ((l.s = side[l.k]), (l.y = Math.max(top, H * y0[l.k])));
    else {
      let o = L.slice().sort((a, b) => a.px - b.px),
        m = Math.ceil(o.length / 2);
      o.forEach((l, i) => {
        ((Math.abs(l.px - W / 2) > 24 || !l.b.dataset.s) && (l.b.dataset.s = i < m ? -1 : 1), (l.s = i < m ? -1 : 1));
      });
      for (let s of [-1, 1])
        L.filter((l) => l.s === s)
          .sort((a, b) => a.py - b.py)
          .forEach((l, i, a) => {
            l.y = lerp(H * 0.24, H * 0.74, a.length > 1 ? i / (a.length - 1) : 0.5);
          });
    }
    let h = '';
    for (let l of L) {
      let m = (this.lp ||= {}),
        tx = W / 2 + l.s * dx,
        q = (m[l.k] ||= [tx, l.y]);
      ((q[0] += (tx - q[0]) * 0.14),
        (q[1] += (l.y - q[1]) * 0.14),
        (l.b.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(${q[0] < W / 2 ? '-100%' : '0'},-50%)`),
        (h += `<path d="M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${l.px.toFixed(1)} ${l.py.toFixed(1)}"/><circle cx="${l.px.toFixed(1)}" cy="${l.py.toFixed(1)}" r="5"/>`));
    }
    sv.innerHTML = h;
  }
  opts() {
    this.scr = 'opts';
    let g = this.g,
      i = g.input,
      s = g.set,
      kn = i.kind,
      kb = Object.entries(KEYS)
        .map(([k, [, n]]) => `<tr><td>${n}</td><td><button class="key" data-a="bindk" data-v="${k}">${esc(keyName(i.keys[k]))}</button></td></tr>`)
        .join(''),
      pd = Object.entries(PADS)
        .map(
          ([k, [, n]]) =>
            `<tr><td>${n}</td><td><button class="key" data-a="bindp" data-v="${k}">${GLYPH.ps[i.pads[k]] ?? '–'}</button></td><td>${GLYPH.xb[i.pads[k]] ?? '–'}</td></tr>`,
        )
        .join('');
    this
      .show(`<div class="side wide"><header><button class="back" data-a="${g.mode === 'race' ? 'unopts' : 'home'}" data-f>Back</button><h2>Controls</h2></header><div class="body"><p class="note">Select a control to change it.</p>
<h3>Controller</h3><table><thead><tr><th>Action</th><th>PlayStation</th><th>Xbox</th></tr></thead><tbody><tr><td>Steer and lean, whip in the air</td><td>Left stick</td><td>Left stick</td></tr><tr><td>Rider body: forward, back, side</td><td>Right stick</td><td>Right stick</td></tr>${pd}</tbody></table>
<h3>Keyboard and mouse</h3><table><tbody><tr><td>Rider body: forward, back, side</td><td>Mouse</td></tr><tr><td>Clutch, rear brake</td><td>Left, right click</td></tr>${kb}</tbody></table><button class="plain" data-a="unbind">Restore default controls</button>
<h3>Settings</h3><div class="rows"><label>Mouse body control</label>${this.seg(
      's.mouse',
      [
        [!0, 'On'],
        [!1, 'Off'],
      ],
      s.mouse,
    )}<label>Vibration</label>${this.seg(
      's.rumble',
      [
        [!0, 'On'],
        [!1, 'Off'],
      ],
      s.rumble,
    )}<label>Graphics</label>${this.seg(
      's.q',
      [
        [0, 'Low'],
        [1, 'Medium'],
        [2, 'High'],
      ],
      s.q,
    )}<label>Race display</label>${this.seg(
      's.hud',
      [
        ['full', 'Full'],
        ['clean', 'Clean'],
      ],
      s.hud || 'full',
    )}<label>Speed</label>${this.seg(
      's.units',
      [
        ['mph', 'mph'],
        ['kmh', 'km/h'],
      ],
      s.units,
    )}
<label>Master volume</label><input type="range" min="0" max="1" step=".05" data-i="s.vol" value="${s.vol}" aria-label="Sound volume"><label>Your bike</label><input type="range" min="0" max="1" step=".05" data-i="s.motor" value="${s.motor}" aria-label="Your bike volume"><label>Rival bikes</label><input type="range" min="0" max="1" step=".05" data-i="s.rivals" value="${s.rivals}" aria-label="Rival bikes volume"><label>Track and weather</label><input type="range" min="0" max="1" step=".05" data-i="s.world" value="${s.world}" aria-label="Track and weather volume"><label>Mouse speed</label><input type="range" min=".3" max="2.5" step=".1" data-i="s.sens" value="${s.sens}" aria-label="Mouse speed"><label>Steering smoothness</label><input type="range" min="0" max="1" step=".05" data-i="s.ease" value="${s.ease ?? 0.3}" aria-label="Steering smoothness"><label>Stick dead zone</label><input type="range" min="0" max=".35" step=".01" data-i="s.dz" value="${s.dz}" aria-label="Stick dead zone"><label>Camera shake</label><input type="range" min="0" max="1" step=".1" data-i="s.shake" value="${s.shake}" aria-label="Camera shake"><label>Field of view</label><input type="range" min="-10" max="20" step="1" data-i="s.fov" value="${s.fov || 0}" aria-label="Field of view"></div>
<p class="note"><b id="renderSize">${g.renderSize()}</b> · High keeps the resolution fixed. Start a new race to apply all scene changes.</p>
<h3>How to go fast</h3><p class="note">Nothing rides the bike for you. No steering help, no balance help, no braking help.</p><ul><li><b>Throttle.</b> Full throttle in a low gear lifts the front and can loop you out. Put your weight forward, or roll off for a moment. A tap of rear brake drops the front.</li><li><b>Brakes.</b> Do your braking upright, with your weight back. Too much front brake while leaned over folds the front wheel. Too much on the way down a hill sends you over the bars.</li><li><b>Leaning.</b> Full steer leans the bike to the limit of the dirt. On flat ground that is the edge of a slide, so ease off if the back steps out. A berm lets you lean further.</li><li><b>Starts.</b> Hold the clutch and keep the revs around two thirds. Let the clutch out as the gate drops.</li><li><b>Jumps.</b> Hold preload on the way up the face and let go just before the lip. Your legs push off and the bike goes higher.</li><li><b>In the air.</b> Hold the gas to bring the front up, hold the brake to drop it. Leaning back or forward does the same, only quicker. Match the landing slope, and let off the brake before the nose drops too far.</li><li><b>Scrubs.</b> Steer with your weight forward as you leave the lip to stay low.</li><li><b>Whips.</b> Start steering while you are still on the jump face. The bike rolls into the whip and keeps turning in the air. Let go near the top and it swings back for the landing, quicker with the throttle open. Hold it too long and you land sideways.</li><li><b>Turns.</b> Every turn has two lines. The small inside berm is shorter and quicker, but it is easy to blow over. The big outside berm is longer and holds you in. Aim for one before the turn starts, brake upright, then squeeze the throttle on.</li></ul></div></div>`);
  }
  set(k, v) {
    let e = this.ev,
      g = this.g;
    if ((v === 'true' && (v = !0), v === 'false' && (v = !1), k.startsWith('s.')))
      return ((k = k.slice(2)), (g.set[k] = isNaN(v) || typeof v == 'boolean' ? v : +v), g.applySettings(), g.size(), this.opts());
    ((e[k] = typeof v == 'boolean' || isNaN(v) ? v : +v), k === 'track' && (e.laps = TRACKS[v].laps), store.set('event', e), this.setup());
  }
  setMake(v) {
    let L = this.g.look,
      m = MAKES[v];
    (Object.assign(L, {
      make: v,
      c1: m.c[0],
      c2: m.c[1],
      c3: m.c[2],
      frame: m.frame,
      rim: m.rim,
      seat: m.seat,
      plateBg: m.plate[0],
      plateNum: m.plate[1],
      j1: m.c[0],
      j2: m.c[1],
      j3: m.c[2],
      h2: m.c[0],
      h3: m.c[2] === '#ffffff' ? '#16161a' : m.c[2],
      visor: m.c[0],
      p1: '#16161a',
      p2: m.c[0],
      b2: m.c[0],
    }),
      this.g.refit());
  }
  setLook(k, v) {
    if (k === 'make') return this.setMake(v);
    let L = this.g.look;
    (v === 'true' && (v = !0),
      v === 'false' && (v = !1),
      k.startsWith('setup.') ? ((L.setup[k.slice(6)] = v), store.set('look', L)) : ((L[k] = v), this.g.refit()));
  }
  change(k, v, el, done) {
    let g = this.g;
    if (k.startsWith('setup.')) {
      let o = $('#o-' + k.slice(6));
      o && (o.textContent = `${v} ${el.dataset.u}`);
    }
    if (k.startsWith('s.')) {
      ((g.set[k.slice(2)] = v), g.applySettings());
      return;
    }
    if (k === 'code') {
      ((this.join = cleanCode(v)), el.value !== this.join && (el.value = this.join));
      return;
    }
    (k === 'num' && ((v = v.replace(/\D/g, '').slice(0, 3)), (el.value = v)),
      k === 'name' && (v = v.slice(0, 12)),
      clearTimeout(this.tm),
      (this.tm = setTimeout(() => this.setLook(k, v), done ? 0 : 90)));
  }
  act(a, v, el) {
    let g = this.g;
    if (g.photo) return g.photo.action(a, el);
    if (a === 'photo') return new PhotoMode(this);
    if (a === 'rev') return g.snd.rev(g.look);
    if (a === 'home') return this.home();
    if (a === 'setup')
      return (
        (this.ev.mode = v),
        (this.champ = null),
        v === 'time' && this.ev.layout === 'mix' ? (this.ev.layout = 'std') : v !== 'time' && (this.ev.layout = 'mix'),
        this.setup()
      );
    if (a === 'garage')
      return (
        (g.gyV = 0),
        (this.from = v),
        (this.main = 'bike'),
        (this.tab = v === 'setup' ? 'choose' : ''),
        (g.gy = -1.35),
        (this.cat = null),
        this.garage()
      );
    if (a === 'gback')
      return this.from === 'room'
        ? this.tab && this.tab !== 'choose'
          ? ((this.tab = ''), this.garage())
          : ((this.from = ''), (g.onlyRider = !1), g.net ? (g.net.myLook(), this.room()) : this.home())
        : this.from
          ? ((this.from = ''), (g.onlyRider = !1), this.setup())
          : this.tab
            ? ((this.tab = ''), this.garage())
            : this.from
              ? ((this.from = ''), (g.onlyRider = !1), this.setup())
              : this.home();
    if (a === 'main') return ((this.main = v), (this.tab = ''), (g.gyV = 0), (g.gy = v === 'rider' ? 0.5 : -1.35), this.garage());
    if (a === 'cat') return ((this.cat = v), this.garage());
    if (a === 'pick') {
      let [k, b] = v.split(':'),
        L = g.look;
      return ((L.bike = b), L.make !== k ? this.setMake(k) : g.refit(), this.from || ((this.tab = ''), (g.gy = -1.35)), this.garage());
    }
    if (a === 'suit') return (wearSuit(g.look, v), g.refit(), this.garage());
    if (a === 'lid') return (wearLid(g.look, v), g.refit(), this.garage());
    if (a === 'page') {
      let q = this.subs,
        n = q.length;
      return ((this.tab = q[(q.indexOf(this.tab) + +v + n) % n]), this.garage());
    }
    if (a === 'slot') return ((this.slot = +v), this.garage());
    if (a === 'tsave') {
      let T = store.get('tunes', []);
      return ((T[this.slot || 0] = Object.assign({}, g.look.setup)), store.set('tunes', T), this.garage());
    }
    if (a === 'tload') {
      let q = store.get('tunes', [])[this.slot || 0];
      return (q && (g.look.setup = Object.assign({}, q)), store.set('look', g.look), this.garage());
    }
    if (a === 'stock') return ((g.look.setup = {}), store.set('look', g.look), this.garage());
    if (a === 'opts') return this.opts();
    if (a === 'unopts') return this.pause(!0);
    if (a === 'tab') return ((this.tab = v), this.garage());
    if (a === 'set') {
      let i = v.indexOf(':');
      return this.set(v.slice(0, i), v.slice(i + 1));
    }
    if (a === 'col' || a === 'look') {
      let i = v.indexOf(':');
      return (this.setLook(v.slice(0, i), v.slice(i + 1)), this.garage());
    }
    if (a === 'rand') {
      let r = Math.random,
        ms = makesOf(g.look.bike),
        p = PAL[(r() * PAL.length) | 0],
        q = r() < 0.7 ? p : PAL[(r() * PAL.length) | 0];
      return (
        Object.assign(g.look, {
          make: ms[(r() * ms.length) | 0],
          c1: p[0],
          c2: p[1],
          c3: p[2],
          graphic: pickOf(GRAPHICS, r),
          rim: r() < 0.5 ? '#16161a' : p[0],
          helmet: pickOf(HELMETS, r),
          h1: q[1],
          h2: q[0],
          h3: q[2],
          visor: q[0],
          gog: q[2],
          lens: SW[(r() * 8) | 0],
          kit: pickOf(KITS, r),
          j1: q[0],
          j2: q[1],
          j3: q[2],
          p1: r() < 0.5 ? '#16161a' : q[0],
          p2: q[1],
          glove: q[1],
          b1: r() < 0.5 ? '#f4f4f2' : '#16161a',
          b2: q[0],
        }),
        g.refit(),
        this.garage()
      );
    }
    if (!this.netAct(a, v)) {
      if (a === 'go') return this.go();
      if (a === 'resume') return this.pause(!1);
      if (a === 'track') {
        (this.pause(!1), g.T > 1 && !g.me.fin && g.respawn(g.me, !0));
        return;
      }
      if (a === 'restart') return this.go(!0);
      if (a === 'quit')
        return (
          g.net?.close(),
          (this.champ = null),
          (g.paused = !1),
          document.exitPointerLock?.(),
          g.endRace(),
          (g.mode = 'menu'),
          ($('#hud').hidden = !0),
          g.garView(),
          this.home()
        );
      if (a === 'next') return (this.champ.i++, this.go(!0));
      if (a === 'bindk') {
        ((el.textContent = 'Press a key'),
          (g.input.capture = {
            kb: (c) => {
              ((g.input.keys[v] = c), freeKeys(g.input.keys, 'None', v), store.set('keys', g.input.keys), this.opts());
            },
          }));
        return;
      }
      if (a === 'bindp') {
        ((el.textContent = 'Press a button'),
          (g.input.capture = {
            pad: (c) => {
              ((g.input.pads[v] = c), freeKeys(g.input.pads, -1, v), store.set('pads', g.input.pads), this.opts());
            },
          }));
        return;
      }
      if (a === 'unbind') {
        (store.set('keys', {}), store.set('pads', {}));
        for (let k in KEYS) g.input.keys[k] = KEYS[k][0];
        for (let k in PADS) g.input.pads[k] = PADS[k][0];
        return this.opts();
      }
      if (a === 'full')
        try {
          document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()?.catch?.(() => {});
        } catch {}
    }
  }
  async go(again) {
    let g = this.g,
      e = this.ev;
    ((g.paused = !1),
      e.mode === 'champ' &&
        (this.champ ||
          (this.champ = {
            i: 0,
            pts: {},
            order: Object.keys(TRACKS)
              .filter((k) => !TRACKS[k].open)
              .map((k) => [Math.random(), k])
              .sort((a, b) => a[0] - b[0])
              .map((x) => x[1])
              .slice(0, 5),
          })));
    let track = e.mode === 'champ' ? this.champ.order[this.champ.i] : e.track;
    (($('#hud').hidden = !0),
      this.show(`<div class="load"><h2>${TRACKS[track].name}</h2><p>Shaping the dirt</p></div>`, 'full'),
      await g.startRace(
        Object.assign({}, e, {
          seed: 1 + Math.floor(Math.random() * 9999),
          layout: e.mode === 'champ' ? 'mix' : e.mode === 'time' && e.layout === 'mix' ? 'std' : e.layout,
          track,
          laps: e.mode === 'champ' ? TRACKS[track].laps : e.laps,
        }),
      ),
      this.show(''),
      this.hudInit());
  }
  hudInit() {
    let g = this.g,
      t = g.t,
      race = g.R.length > 1 && g.o.mode !== 'free',
      i = g.input;
    (($('#hud').hidden = !1),
      ($('#hud').className = g.set.hud === 'clean' || t.def.open ? 'clean' : ''),
      ($('#toast').innerHTML = ''),
      this.crash(!1),
      ($('#pos').hidden = !race),
      ($('#board').hidden = !race),
      ($('#style').textContent = ''),
      ($('#air').hidden = !0),
      (this.bh = null));
    let L = (n) => `<kbd>${esc(i.label(n))}</kbd>`,
      pad = i.last === 'pad';
    (($('#tips').innerHTML =
      `${L('thr')} throttle &nbsp; ${L('brk')} brakes &nbsp; ${pad ? '<kbd>Left stick</kbd>' : L('left') + L('right')} steer &nbsp; ${pad ? '<kbd>Right stick</kbd>' : '<kbd>Mouse</kbd> or ' + L('fwd') + L('back')} body &nbsp; ${L('pre')} preload &nbsp; ${L('clutch')} clutch &nbsp; ${pad ? '<kbd>D-pad</kbd>' : '<kbd>1</kbd> to <kbd>9</kbd>'} tricks &nbsp; ${L('flip')} backflip &nbsp; ${L('reset')} reset &nbsp; ${L('cam')} camera &nbsp; ${L('pause')} pause ${Object.values(i.keys).includes('KeyP') || pad || g.o.net ? '' : '<kbd>P</kbd> photo'}`),
      ($('#tips').hidden = !1),
      clearTimeout(this.tipT),
      (this.tipT = setTimeout(() => {
        $('#tips').hidden = !0;
      }, 6800)));
    let a = 1e9,
      b = -1e9,
      c = 1e9,
      d = -1e9;
    for (let k = 0; k < t.N; k += 8) ((a = Math.min(a, t.X[k])), (b = Math.max(b, t.X[k])), (c = Math.min(c, t.Z[k])), (d = Math.max(d, t.Z[k])));
    let cv = $('#map'),
      W = 400,
      H = 300,
      s = Math.min((W - 40) / (b - a), (H - 40) / (d - c));
    ((this.mp = (x, z) => [W / 2 - (x - (a + b) / 2) * s, H / 2 - (z - (c + d) / 2) * s]),
      (this.mapBg = canvas(W, H, (k) => {
        ((k.lineJoin = 'round'), k.beginPath());
        for (let q = 0; q <= t.N; q += 6) {
          let [x2, y2] = this.mp(t.X[q % t.N], t.Z[q % t.N]);
          q ? k.lineTo(x2, y2) : k.moveTo(x2, y2);
        }
        (k.closePath(),
          (k.strokeStyle = 'rgba(12,10,8,.55)'),
          (k.lineWidth = 17),
          k.stroke(),
          (k.strokeStyle = '#f3efe6'),
          (k.lineWidth = 8),
          k.stroke());
        let [x, y] = this.mp(t.X[0], t.Z[0]);
        ((k.fillStyle = '#d7182a'), k.fillRect(x - 4, y - 11, 8, 22));
      })));
  }
  hud(dt) {
    let g = this.g,
      me = g.me,
      s = me.s,
      race = g.R.length > 1 && g.o.mode !== 'free',
      tx = (q, v) => {
        let e = (this['_' + q] ||= $(q));
        e.textContent !== v && (e.textContent = v);
      };
    if (!s) return;
    let T = Math.max(0, g.T),
      A = !s.crashed && !s.grounded && s.air > 0.22;
    (($('#air').hidden = !A),
      A && tx('#air b', (s.tu > 0.2 && TRICKS[s.tk] ? TRICKS[s.tk].name + '  /  ' : s.spun > 1.5 ? 'Backflip  /  ' : '') + s.air.toFixed(2) + ' s  /  ' + Math.round((Math.abs(s.roll) * 180) / Math.PI) + '°'),
      tx('#spd', s.crashed ? '0' : String(Math.round(Math.hypot(s.v.x, s.v.y, s.v.z) * (g.set.units === 'mph' ? 2.237 : 3.6)))),
      tx('#unit', g.set.units === 'mph' ? 'mph' : 'km/h'),
      tx('#gear', s.spec.ratios.length > 1 ? String(s.gear + 1) : 'E'));
    let f = clamp(s.rpm / s.spec.red, 0, 1),
      rb = (this.rb ||= $('#rpm'));
    ((rb.style.transform = `scaleX(${f.toFixed(3)})`),
      (rb.style.background = f > 0.92 ? 'var(--red)' : '#fff'),
      ((this.pb ||= $('#pre')).style.transform = `scaleX(${s.crouch.toFixed(2)})`),
      race && (tx('#pos b', String(me.rank)), tx('#pos i', '/' + g.R.length)));
    let rc = g.o.mode === 'race' || g.o.mode === 'champ';
    if (
      (tx('#lap', rc ? `Lap ${Math.min(me.lap + 1, g.o.laps)}/${g.o.laps}` : `Lap ${me.lap + 1}`),
      tx('#time', fmt(rc ? me.fin || T : T - me.lapT0)),
      tx('#blap', g.bestLap ? `Best ${fmt(g.bestLap)}` : ''),
      g.style && tx('#style', 'Style ' + g.style + (g.combo > 1 && g.T < g.comboUntil ? '  /  ×' + g.combo : '')),
      g.T < 0)
    ) {
      let r = s.rpm / s.spec.red;
      tx(
        '#mid',
        g.T <= -8.9
          ? 'Waiting for riders'
          : g.T < -0.05
            ? g.o.mode === 'race' || g.o.mode === 'champ'
              ? r > 0.55 && r < 0.8
                ? 'Watch the gate'
                : 'Hold ⅔ throttle'
              : 'Get ready'
            : '',
      );
    } else tx('#mid', g.wrong > 1.2 && !g.t.def.open ? 'Wrong way' : '');
    let L = s.loc;
    if (
      (L.s >= 0 && s.speed > 3 && Math.abs(wrapPi(Math.atan2(s.v.x, s.v.z) - g.t.yaw[g.t.ix(L.s)])) > 2.1
        ? (g.wrong = (g.wrong || 0) + dt)
        : (g.wrong = 0),
      (this.ht = (this.ht || 0) + dt),
      this.ht < 0.1)
    )
      return;
    this.ht = 0;
    let c = (this.mc ||= $('#map').getContext('2d'));
    (c.clearRect(0, 0, 400, 300), this.mapBg && c.drawImage(this.mapBg, 0, 0));
    for (let q of [...g.R].reverse()) {
      if (q.gone) continue;
      let [x, y] = this.mp(q.s.p.x, q.s.p.z);
      (c.beginPath(),
        c.arc(x, y, q === me ? 11 : 7.5, 0, 7),
        (c.fillStyle = q === me ? '#d7182a' : q.L.c1),
        c.fill(),
        (c.lineWidth = 3),
        (c.strokeStyle = q === me ? '#fff' : '#111'),
        c.stroke());
    }
    if (race && g.order) {
      let o = g.order,
        i = o.indexOf(me),
        a = Math.max(0, Math.min(i - 2, o.length - 5)),
        avg = Math.max(8, me.dist / Math.max(T, 1)),
        h = o
          .slice(a, a + 5)
          .map(
            (q, k) =>
              `<li class="${q === me ? 'me' : ''}"><b>${a + k + 1}</b><i style="background:${q.L.c1}"></i><span>${esc(q === me ? me.L.name || 'You' : q.short || q.name.split(' ')[1])}</span><em>${q === me ? '' : T > 2 ? ((me.dist - q.dist) / avg > 0 ? '+' : '−') + Math.abs((me.dist - q.dist) / avg).toFixed(1) : ''}</em></li>`,
          )
          .join('');
      h !== this.bh && ((this.bh = h), ($('#board').innerHTML = h));
    }
  }
  crash(on) {
    let b = $('#reset');
    if ((clearTimeout(this.crT), !on)) {
      b.hidden = !0;
      return;
    }
    let i = this.g.input;
    ((b.innerHTML = `Back on the track <kbd>${esc(i.label('reset'))}</kbd>`),
      (this.crT = setTimeout(() => {
        this.g.me?.s.crashed && (b.hidden = !1);
      }, 550)));
  }
  toast(t, sub, big) {
    let e = document.createElement('div');
    ((e.className = big ? 'big' : ''), (e.innerHTML = `<b>${esc(t)}</b><span>${esc(sub)}</span>`));
    let box2 = $('#toast');
    (box2.children.length > 1 && box2.firstChild.remove(),
      box2.append(e),
      setTimeout(() => e.classList.add('out'), big ? 1900 : 1300),
      setTimeout(() => e.remove(), big ? 2300 : 1700));
  }
  pause(on) {
    let g = this.g;
    ((g.paused = on),
      on
        ? (document.exitPointerLock?.(),
          g.o.net || g.snd.quiet(),
          (this.scr = 'pause'),
          this.show(
            `<div class="card"><h2>${g.o.net ? 'Menu' : 'Paused'}</h2>${g.o.net ? '<p class="note">The race is still going.</p>' : ''}<nav><button data-a="resume" data-f>Resume</button>${g.o.net ? '' : '<button data-a="photo">Photo mode</button>'}<button data-a="track">Reset to track</button>${g.o.net ? (g.net ? '<button data-a="toroom">Back to the room</button>' : '') : '<button data-a="restart">Restart</button>'}<button data-a="opts">Controls and settings</button><button data-a="full">Full screen</button><button data-a="quit">${g.net ? 'Leave the room' : 'Quit to menu'}</button></nav></div>`,
            'dim',
          ))
        : (this.show(''), (this.scr = '')));
  }
  results() {
    let g = this.g,
      f = g.finalOrder(),
      me = f.find((x) => x.q === g.me),
      lead = f[0].time || f[0].est;
    document.exitPointerLock?.();
    let champ = '';
    if (this.champ) {
      f.forEach((x, i) => {
        let n = x.q === g.me ? 'You' : x.q.name;
        this.champ.pts[n] = (this.champ.pts[n] || 0) + (POINTS[i] || 0);
      });
      let st = Object.entries(this.champ.pts).sort((a, b) => b[1] - a[1]),
        last = this.champ.i >= 4;
      ((champ = `<h3>${last ? 'Final standings' : `Standings after round ${this.champ.i + 1}`}</h3><table><tbody>${st.map(([n, p], i) => `<tr class="${n === 'You' ? 'me' : ''}"><td>${i + 1}</td><td>${esc(n)}</td><td>${p} pts</td></tr>`).join('')}</tbody></table>`),
        last && st[0][0] === 'You' && (champ = '<p class="crown">You are the champion.</p>' + champ));
    }
    let more = this.champ && this.champ.i < 4;
    ((this.scr = 'res'),
      this.show(
        `<div class="card res"><h2>${me.pos === 1 ? 'You won' : `${ORD(me.pos)} place`}</h2><p class="note">${TRACKS[g.o.track].name}. ${g.style ? `Style points: ${g.style}.` : ''}</p><div class="scroll"><table><thead><tr><th></th><th>Rider</th><th>Time</th><th>Best lap</th></tr></thead><tbody>${f.map((x) => `<tr class="${x.q === g.me ? 'me' : ''}"><td>${x.pos}</td><td>${esc(x.q === g.me ? 'You' : x.q.name)}</td><td>${g.o.net && !x.time ? 'Still riding' : x.pos === 1 ? fmt(x.time || x.est) : '+' + Math.max(0.01, (x.time || x.est) - lead).toFixed(2)}</td><td>${fmt(x.best)}</td></tr>`).join('')}</tbody></table>${champ}</div><nav class="row">${g.o.net ? (g.net ? '<button data-a="toroom" data-f>Back to the room</button>' : '') : more ? `<button data-a="next" data-f>Round ${this.champ.i + 2}: ${TRACKS[this.champ.order[this.champ.i + 1]].name}</button>` : this.champ ? '' : '<button data-a="restart" data-f>Race again</button>'}<button data-a="quit">${g.net ? 'Leave the room' : 'Main menu'}</button></nav></div>`,
        'dim',
      ),
      g.o.net
        ? (clearTimeout(this.rt),
          (this.rt = setTimeout(() => {
            if (this.scr === 'res' && g.mode === 'race' && g.o.net && f.some((x) => !x.time)) {
              let s = this.el.querySelector('.scroll')?.scrollTop,
                a = document.activeElement?.dataset?.a;
              (this.results(),
                (this.el.querySelector('.scroll').scrollTop = s),
                a && this.el.querySelector(`[data-a="${a}"]`)?.focus({ preventScroll: !0 }));
            }
          }, 1e3)))
        : this.g.snd.quiet());
  }
  pad(dt) {
    let g = this.g,
      P = g.input.P,
      pl = $('#padline');
    if (pl && this.scr === 'home') {
      let t = this.padLine();
      pl.textContent !== t && (pl.textContent = t);
    }
    if (!P || this.el.hidden || !this.el.innerHTML || g.input.capture) return;
    let e = P.edge,
      b = P.b,
      ax = P.ax;
    this.rp = (this.rp || 0) - dt;
    let x = (b[15] > 0.5) - (b[14] > 0.5),
      y = (b[13] > 0.5) - (b[12] > 0.5);
    (Math.abs(ax[0]) > 0.55 && (x = Math.sign(ax[0])),
      Math.abs(ax[1]) > 0.55 && (y = Math.sign(ax[1])),
      g.mode === 'menu' && Math.abs(ax[2]) > 0.2 && (g.gy += ax[2] * dt * 3),
      !x && !y && (this.rp = 0));
    let A = document.activeElement,
      all = [...this.el.querySelectorAll('button,input')].filter((q) => q.offsetParent);
    if ((x || y) && this.rp <= 0) {
      if (((this.rp = 0.2), A?.type === 'range' && x)) {
        ((A.value = +A.value + x * +A.step), A.dispatchEvent(new Event('input', { bubbles: !0 })));
        return;
      }
      let r = A && this.el.contains(A) ? A.getBoundingClientRect() : null;
      if (!r) return all[0]?.focus();
      let cx = r.x + r.width / 2,
        cy = r.y + r.height / 2,
        best = null,
        bd = 1e9;
      for (let q of all) {
        if (q === A) continue;
        let k = q.getBoundingClientRect(),
          dx = k.x + k.width / 2 - cx,
          dy = k.y + k.height / 2 - cy,
          f = dx * x + dy * y,
          sd = Math.abs(dx * y) + Math.abs(dy * x);
        if (f < 6 || (y && Math.abs(dy) < 8) || (x && Math.abs(dy) > r.height)) continue;
        let d = f + sd * (y ? 0.35 : 2.5);
        d < bd && ((bd = d), (best = q));
      }
      best && (best.focus(), best.scrollIntoView({ block: 'nearest' }));
    }
    e[0]
      ? (A && this.el.contains(A) && A.click(), (P.edge = []))
      : e[1]
        ? (g.photo
            ? g.photo.close()
            : this.scr === 'pause'
              ? this.pause(!1)
              : this.scr === 'garage'
                ? this.act('gback')
                : this.scr === 'opts' && g.mode === 'race'
                  ? this.pause(!0)
                  : g.mode === 'menu' && this.scr !== 'home' && this.home(),
          (P.edge = []))
        : e[9] && this.scr === 'pause'
          ? (this.pause(!1), (P.edge = []))
          : this.scr === 'garage' && (e[4] || e[5]) && this.act('main', this.main === 'bike' ? 'rider' : 'bike');
  }
}
