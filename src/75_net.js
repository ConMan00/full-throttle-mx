/* ───────────────────────── ONLINE ROOMS ─────────────────────────
   One player hosts. Friends connect straight to the host's browser (WebRTC, found through the free PeerJS service).
   Every player runs their own bike and sends it out about 20 times a second. The host also runs any AI riders and passes messages on. */
const PEERJS = ['https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js', 'sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'];
const PLAY = 'https://conman00.github.io/full-throttle-mx/', ROOM = 'ftmx-room-', CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MAXP = 8;
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), num = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d;
const cleanName = n => String(n ?? '').replace(/[^\p{L}\p{N} ._'-]/gu, '').trim().slice(0, 12) || 'Rider';
const cleanCode = c => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
/* never trust what another browser sends: keep only values the game itself could have made */
function cleanLook(o) {
  const L = Object.assign({}, DEFAULT_LOOK, { setup: {} }); if (!o || typeof o !== 'object') return L; const pick = (k, set) => { if (has(set, o[k])) L[k] = o[k]; };
  for (const k in DEFAULT_LOOK) if (typeof DEFAULT_LOOK[k] === 'string' && DEFAULT_LOOK[k][0] === '#' && /^#[0-9a-f]{6}$/i.test(o[k])) L[k] = o[k]; else if (typeof DEFAULT_LOOK[k] === 'boolean') L[k] = !!o[k];
  pick('bike', BIKES); pick('make', MAKES); if (!makesOf(L.bike).includes(L.make)) L.make = makesOf(L.bike)[0]; pick('graphic', GRAPHICS); pick('helmet', HELMETS); pick('kit', KITS); pick('team', TEAMS); pick('deal', DEALS); if (['ti', 'black', 'polished'].includes(o.exhaust)) L.exhaust = o.exhaust; L.num = String(o.num ?? '').replace(/\D/g, '').slice(0, 3); L.name = cleanName(o.name); return L;
}
function cleanSet(o) {
  o = o && typeof o === 'object' ? o : {}; const mode = o.mode === 'free' ? 'free' : 'race'; let track = has(TRACKS, o.track) ? o.track : 'clover'; if (mode === 'race' && TRACKS[track].open) track = 'clover';
  return { mode, track, layout: ['mix', 'std', 'rev'].includes(o.layout) ? o.layout : 'std', laps: Math.round(num(o.laps, 1, 10, 3)), bots: Math.round(num(o.bots, 0, 7, 0)), skill: levelOf(o.skill), rain: !!o.rain };
}
const lookOut = L => { const o = {}; for (const k in DEFAULT_LOOK) if (k !== 'setup') o[k] = L[k]; o.name = cleanName(L.name); return o; };
const gameVersion = () => { let h = 7; const s = (document.querySelector('script[type=module]')?.textContent || '').replace(/\s+/g, ''); for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
const inviteLink = code => (/^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) ? location.origin + location.pathname : PLAY) + '#room=' + code;
let peerLib; const loadPeer = () => window.Peer ? Promise.resolve() : peerLib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = PEERJS[0]; s.integrity = PEERJS[1]; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { peerLib = null; no(new Error('blocked')); }; document.head.append(s); });

class Net {
  constructor(g) { this.g = g; this.players = []; this.me = 0; this.host = false; this.n = 0; this.rtt = .08; this.v = gameVersion(); this.last = 0; this.seq = 0; this.set = cleanSet({}); this.live = false; }
  get mine() { return this.players.find(p => p.id === this.me); }
  who(id) { return this.players.find(p => p.id === id); }
  /* ── getting connected ── */
  async create(set) {
    await this.lib(); this.host = true; this.set = cleanSet(set); const L = this.g.look; this.players = [{ id: 0, name: cleanName(L.name), look: cleanLook(L), st: 'room' }]; this.nextId = 1; this.kicked = new Set();
    for (let go = 0; go < 4; go++) { const b = crypto.getRandomValues(new Uint8Array(5)), code = [...b].map(x => CODE[x % CODE.length]).join(''); try { await this.open(ROOM + code); this.code = code; break; } catch (e) { if (e.type !== 'unavailable-id' || go === 3) throw this.say(e); } }
    this.peer.on('connection', c => this.guest(c)); this.ready();
  }
  async join(code) {
    await this.lib(); this.code = code; try { await this.open(); } catch (e) { throw this.say(e); }
    await new Promise((ok, no) => {
      const c = this.up = this.peer.connect(ROOM + code, { reliable: false, serialization: 'json' }), t = setTimeout(() => no(new Error('Could not connect to your friend. A school, work or phone network may be blocking it. Try another network, or have someone else make the room.')), 20000), fail = m => { clearTimeout(t); no(new Error(m)); };
      this.peer.on('error', e => { if (!this.live) fail(this.say(e).message); }); c.on('open', () => c.send({ t: 'hi', v: this.v, look: lookOut(this.g.look) })); c.on('close', () => { fail('The room closed.'); this.lost('The host closed the room, or the connection dropped.'); });
      this.first = () => { clearTimeout(t); ok(); }; this.refuse = fail; c.on('data', m => { try { this.fromHost(m); } catch (e) { console.warn('net', e); } });
    }).catch(e => { this.close(); throw e; }); this.ready();
  }
  async lib() { try { await loadPeer(); } catch (e) { throw new Error(`Online rooms could not start here. Open the game from ${PLAY} and try again.`); } }
  open(id) { return new Promise((ok, no) => { const opt = Object.assign({ debug: 0 }, window.__peer || {}), p = this.peer = id ? new Peer(id, opt) : new Peer(opt), t = setTimeout(() => { p.destroy(); no(new Error('slow')); }, 15000); p.on('open', () => { clearTimeout(t); ok(); }); p.on('error', e => { if (!p.open) { clearTimeout(t); p.destroy(); no(e); } }); p.on('disconnected', () => { if (!this.dead && !p.destroyed) setTimeout(() => { if (!this.dead && !p.destroyed && p.disconnected) p.reconnect(); }, 2000); }); }); }
  say(e) { return new Error({ 'peer-unavailable': 'No room has that code. Check it with your friend, and make sure their room is still open.', 'browser-incompatible': 'This browser cannot join online rooms. Try the latest Chrome.' }[e.type] || 'The room service did not answer. Check your internet and try again.'); }
  ready() { this.live = true; this.g.net = this; this.beat = setInterval(() => this.pulse(), 2000); this.bye = () => this.close(); addEventListener('pagehide', this.bye); }
  close() { if (this.dead) return; this.dead = true; this.live = false; clearInterval(this.beat); clearTimeout(this.goT); removeEventListener('pagehide', this.bye); try { this.host ? this.all({ t: 'end' }) : this.up?.open && this.up.send({ t: 'bye' }); } catch (e) { } const p = this.peer; setTimeout(() => p?.destroy(), 250); if (this.g.net === this) this.g.net = null; }
  lost(why) { if (this.dead || !this.live) return; this.close(); this.g.ui.roomLost(why); }
  pulse() { const now = performance.now(); if (this.host) { for (const p of [...this.players]) if (p.c && now - p.seen > 30000) this.drop(p); } else { if (now - (this.heard || now) > 30000) return this.lost('The connection to the host dropped.'); this.send({ t: 'ping', c: now }); } }
  /* ── messages ── */
  put(c, m) { if (c?.open) try { c.send(m); } catch (e) { } }
  send(m) { this.put(this.up, m); }
  all(m, but) { for (const p of this.players) if (p.c && p !== but) this.put(p.c, m); }
  busy(c) { return (c?.dataChannel?.bufferedAmount || 0) > 24000; }
  guest(c) { // host: someone is at the door
    let p = null; const no = why => { this.put(c, { t: 'no', why }); setTimeout(() => c.close(), 600); }; setTimeout(() => { if (!p) c.close(); }, 15000);
    c.on('close', () => p && this.drop(p)); c.on('error', () => { }); c.on('data', m => {
      if (this.dead || !m || typeof m !== 'object') return; if (!p) { if (m.t !== 'hi') return; if (m.v !== this.v) return no('You and the host have different versions of the game. Both refresh the page (Ctrl + Shift + R), then try again.'); if (this.kicked.has(c.peer)) return no('The host removed you from this room.'); if (this.players.length >= MAXP) return no(`That room is full. ${MAXP} riders is the most.`); const look = cleanLook(m.look); p = { id: this.nextId++, c, look, name: look.name, st: 'room', seen: performance.now() }; this.players.push(p); this.g.snd.beep?.(660, .12); return this.sync(); }
      p.seen = performance.now(); try { this.fromGuest(p, m); } catch (e) { console.warn('net', e); }
    });
  }
  fromGuest(p, m) {
    if (m.t === 's') { const a = this.state(m, p.id); if (a) { this.take(p.id, a); const o = { t: 's', n: this.n, a: [[p.id, ...a]] }; for (const q of this.players) if (q.c && q !== p && q.st !== 'room' && !this.busy(q.c)) this.put(q.c, o); } }
    else if (m.t === 'ping') this.put(p.c, { t: 'pong', c: m.c }); else if (m.t === 'look') { p.look = cleanLook(m.look); p.name = p.look.name; this.sync(); } else if (m.t === 'st' && ['room', 'load', 'ride', 'done'].includes(m.st)) { p.st = m.st; this.sync(); } else if (m.t === 'loaded' && m.n === this.n) { p.st = 'ride'; this.sync(); this.tryGo(); } else if (m.t === 'bye') this.drop(p);
  }
  fromHost(m) {
    if (this.dead || !m || typeof m !== 'object') return; this.heard = performance.now();
    if (m.t === 'room') { if (m.q < (this.rq || 0)) return; this.rq = m.q; this.me = m.you; this.set = cleanSet(m.set); this.players = (Array.isArray(m.p) ? m.p : []).slice(0, MAXP).map(p => { const look = cleanLook(p.look); return { id: p.id | 0, look, name: look.name, st: ['room', 'load', 'ride', 'done'].includes(p.st) ? p.st : 'room' }; }); this.first?.(); this.first = null; this.g.ui.roomChanged(); }
    else if (m.t === 's' && m.n === this.n && Array.isArray(m.a)) { for (const r of m.a.slice(0, 20)) if (Array.isArray(r) && r[0] !== this.me) { const a = this.state({ n: m.n, d: r.slice(1) }); if (a) this.take(r[0], a); } }
    else if (m.t === 'pong') { const r = (performance.now() - m.c) / 1000; if (r >= 0 && r < 3) this.rtt = Math.min(r, this.rtt * .8 + r * .2); } else if (m.t === 'start') this.begin(m.n | 0, cleanSet(m.o), m.seed >>> 0, (Array.isArray(m.grid) ? m.grid : []).slice(0, 12).map(x => x | 0), has(BIKES, m.cls) ? m.cls : '250');
    else if (m.t === 'go' && m.n === this.n) this.clock(num(m.T, -9, 60, -4) + this.rtt / 2); else if (m.t === 'no') { const w = String(m.why).slice(0, 200); this.refuse?.(w); this.lost(w); } else if (m.t === 'end') this.lost('The host closed the room.');
  }
  sync() { if (!this.host || this.dead) return; const p = this.players.map(q => ({ id: q.id, look: lookOut(q.look), st: q.st })), q = ++this.seq; for (const x of this.players) if (x.c) this.put(x.c, { t: 'room', q, you: x.id, set: this.set, p }); this.g.ui.roomChanged(); }
  drop(p) { const i = this.players.indexOf(p); if (i < 0) return; this.players.splice(i, 1); p.c.close(); this.sync(); this.tryGo(); }
  kick(id) { const p = this.who(id); if (!this.host || !p?.c) return; this.kicked.add(p.c.peer); this.put(p.c, { t: 'no', why: 'The host removed you from this room.' }); const c = p.c; setTimeout(() => c.close(), 500); this.players.splice(this.players.indexOf(p), 1); this.sync(); }
  status(st) { const m = this.mine; if (m) m.st = st; this.host ? this.sync() : this.send({ t: 'st', st }); }
  myLook() { const m = this.mine; if (!m) return; m.look = cleanLook(this.g.look); m.name = m.look.name; this.host ? this.sync() : this.send({ t: 'look', look: lookOut(this.g.look) }); }
  change(k, v) { if (!this.host) return; this.set = cleanSet(Object.assign({}, this.set, { [k]: v })); if (k === 'track') this.set.laps = TRACKS[this.set.track].laps; this.sync(); }
  /* ── a race ── */
  start() { // host only: shuffle the gate, tell everyone, load
    if (!this.host) return; const n = this.n + 1, bots = this.set.mode === 'race' ? Math.min(this.set.bots, 12 - this.players.length) : 0, ids = [...this.players.map(p => p.id), ...Array.from({ length: bots }, (_, i) => -1 - i)]; for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const seed = 1 + Math.floor(Math.random() * 9999), cls = this.g.look.bike; for (const p of this.players) p.st = 'load'; this.all({ t: 'start', n, o: this.set, seed, grid: ids, cls }); this.begin(n, this.set, seed, ids, cls);
  }
  async begin(n, set, seed, grid, cls) {
    if (n <= this.n) return; this.n = n; this.t0 = null; this.wentT = null; this.buf = new Map(); this.inRace = true; const g = this.g, e = g.ui.ev; for (const p of this.players) p.st = 'load'; if (!this.host) this.send({ t: 'st', st: 'load' });
    await g.ui.goOnline(Object.assign({}, set, { n: 0, seed, auto: e.auto, net: true, me: this.me, cls, grid: grid.filter(i => i < 0 || this.who(i)).map(i => i < 0 ? { id: i, bot: -1 - i } : { id: i, look: this.who(i).look, name: this.who(i).name }) }));
    if (this.dead || this.n !== n) return; if (this.host) { this.mine.st = 'ride'; this.goT = setTimeout(() => this.tryGo(true), 25000); this.sync(); this.tryGo(); } else this.send({ t: 'loaded', n });
  }
  tryGo(force) { if (!this.host || this.t0 != null || !this.inRace || this.mine.st !== 'ride' || (!force && this.players.some(p => p.st === 'load'))) return; clearTimeout(this.goT); const T = -4.4 - Math.random() * 1.2; this.clock(T); this.all({ t: 'go', n: this.n, T }); }
  clock(T) { this.t0 = performance.now() - T * 1000; for (const q of this.g.R) q.seen = performance.now(); }
  get T() { return this.t0 == null ? null : (performance.now() - this.t0) / 1000; }
  /* one rider as a short list of numbers */
  pack(q) { const s = q.s, r = (v, k = 100) => Math.round((v || 0) * k) / k, c = s.crashed; return [r(this.g.T, 1000), r(s.p.x), r(s.p.y), r(s.p.z), r(s.v.x), r(s.v.y), r(s.v.z), r(s.yaw, 1000), r(s.pitch, 1000), r(s.roll, 1000), r(s.r), r(s.delta, 1000), r(s.lean), r(s.leanY), r(s.crouch), r(s.steerV), Math.round(s.rpm), r(s.load), (s.grounded ? 1 : 0) + (c ? 2 : 0) + (q.ghost > 0 ? 4 : 0) + (s.w[0].on ? 8 : 0) + (s.w[1].on ? 16 : 0) + (s.tk || 0) * 32 + Math.round(clamp(s.tu || 0, 0, 1) * 31) * 512, r(s.w[0].c, 1000), r(s.w[1].c, 1000), r(s.w[1].slip), r(q.dist), q.lap, r(q.fin, 1000), r(q.laps.length ? Math.min(...q.laps) : 0, 1000), c ? String(q.why || 'Crash').slice(0, 24) : '']; }
  state(m) { const d = m.d; if (m.n !== this.n || !Array.isArray(d) || d.length !== 27) return null; for (let i = 0; i < 26; i++) if (typeof d[i] !== 'number' || !isFinite(d[i]) || Math.abs(d[i]) > 1e5) return null; d[26] = String(d[26]).slice(0, 24); return d; }
  take(id, d) { const o = this.buf?.get(id); if (!this.buf || (o && d[0] < o[0])) return; this.buf.set(id, d); const q = this.g.R.find(x => x.id === id && x.net); if (q) q.seen = performance.now(); }
  tick() { const now = performance.now(), g = this.g; if (now - this.last < 45 || !this.inRace) return; this.last = now; if (this.host) { const a = g.R.filter(q => !q.net).map(q => [q.id, ...this.pack(q)]); for (const p of this.players) if (p.c && p.st !== 'room' && !this.busy(p.c)) this.put(p.c, { t: 's', n: this.n, a }); } else if (!this.busy(this.up)) this.send({ t: 's', n: this.n, d: this.pack(g.me) }); }
  /* show a rider who lives in another browser: guess where they are right now from the last news, and glide there */
  drive(q, dt) {
    const g = this.g, s = q.s, t = g.t, d = this.buf?.get(q.id); if (!d) return; const f = d[18], down = !!(f & 2); q.dist = d[22]; q.lap = d[23]; if (d[24] > 0 && !q.fin) { q.fin = d[24]; q.pos = g.R.filter(x => x.fin).length; } q.bestLap = d[25]; q.ghost = f & 4 ? .2 : 0;
    if (down) { if (!s.crashed) { this.snap(q, d); s.crash(d[26]); } return; } if (s.crashed) { s.crashed = false; q.bk = null; s.ev.length = 0; q.rd.legL = q.rd.legR = 0; q.rd.pv = undefined; this.snap(q, d); }
    const age = clamp(g.T - d[0], 0, .4), gr = !!(f & 1), p = s.p, a = d[10] * age * .5, cs = Math.cos(a), sn = Math.sin(a), vx = d[4] * cs + d[6] * sn, vz = d[6] * cs - d[4] * sn, x = d[1] + vx * age, z = d[3] + vz * age; let y = d[2] + d[5] * age - (gr ? 0 : 4.9 * age * age); if (gr) y = t.h(x, z) + d[2] - t.h(d[1], d[3]); else y = Math.max(y, t.h(x, z) + HB - .25);
    const far = Math.hypot(x - p.x, y - p.y, z - p.z), k = 1 - Math.exp(-dt * 11), k2 = 1 - Math.exp(-dt * 14); if (far > 7) { p.x = x; p.y = y; p.z = z; s.yaw = d[7]; q.rd.pv = undefined; } else { p.x += vx * dt; p.z += vz * dt; if (!gr) p.y += (d[5] - 9.8 * age) * dt; p.x += (x - p.x) * k; p.z += (z - p.z) * k; p.y += (y - p.y) * (gr ? 1 - Math.exp(-dt * 30) : k); }
    s.v.x = vx; s.v.z = vz; s.v.y = d[5] - (gr ? 0 : 9.8 * age); s.yaw += wrapPi(d[7] + d[10] * age - s.yaw) * k2; s.pitch = wrapPi(s.pitch + wrapPi(d[8] - s.pitch) * k2); s.roll += wrapPi(d[9] - s.roll) * k2; s.r = d[10]; for (const [n, i] of [['delta', 11], ['lean', 12], ['leanY', 13], ['crouch', 14], ['steerV', 15]]) s[n] += (d[i] - s[n]) * k2; s.we += (d[16] * .10472 - s.we) * k; s.load = d[17];
    if (gr && !s.grounded && s.v.y < -1.5) g.puff(s, 4 + clamp(-s.v.y / 9, 0, 1) * 14, clamp(-s.v.y / 9, 0, 1)); s.grounded = gr; const tk = (f >> 5) & 15; if (TRICKS[tk]) { s.tk !== tk && (s.tk = tk, s.tu = 0); s.tu += (((f >> 9) & 31) / 31 - s.tu) * k2; } else s.tk = s.tu = 0; s.w.forEach((w, i) => { w.on = !!(f & (8 << i)); w.c += (d[19 + i] - w.c) * k2; w.om = Math.hypot(vx, vz) / RW * (i ? 1 + d[21] : 1); w.spin += w.om * dt; w.slip = i ? d[21] : 0; w.N = 900; w.cx = p.x + Math.sin(s.yaw) * w.x; w.cz = p.z + Math.cos(s.yaw) * w.x; w.cy = t.h(w.cx, w.cz); }); t.locate(p.x, p.z, s.loc); if (!gr) s.predict();
  }
  snap(q, d) { const s = q.s; Object.assign(s.p, { x: d[1], y: d[2], z: d[3] }); Object.assign(s.v, { x: d[4], y: d[5], z: d[6] }); s.yaw = d[7]; s.pitch = d[8]; s.roll = d[9]; s.grounded = !!(d[18] & 1); q.why = d[26]; }
}
/* floating name over a friend's head */
function nameTag(name, col) {
  const c = canvas(512, 96, (k, w, h) => { k.font = 'italic 800 58px "Barlow Condensed", Impact, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; const tw = Math.min(480, k.measureText(name).width + 44), x = (w - tw) / 2; k.fillStyle = 'rgba(14,16,18,.78)'; k.fillRect(x, 10, tw, 76); k.fillStyle = col; k.fillRect(x, 80, tw, 6); k.fillStyle = '#fff'; k.fillText(name, w / 2, 47, 440); }), t = tex(c), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, sizeAttenuation: false, toneMapped: false, fog: false })); s.scale.set(.30, .0563, 1); s.renderOrder = 5; return s;
}
