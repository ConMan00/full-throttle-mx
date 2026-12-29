/* The computer riders: four levels, the practice they do before a race, and how they ride.

   They have the same engine as you and never more grip than you. What a level changes is how much of that grip they use, how late
   they brake, how big they jump and how many mistakes they make. Nothing here touches the player's bike, and nobody waits for you
   or gets a boost when you are ahead. */
const LEVELS = {
  /* grip: share of the player's tyre grip. corner: share of that used in a turn. brake: m/s2. hard: hardest landing they accept, m/s.
     slip: size of their mistakes. gate: slowest reaction to the gate, s. pack: how far the slowest rider is behind the quickest */
  rookie: { name: 'Rookie', grip: 0.62, corner: 0.41, brake: 4.2, hard: 8, slip: 0.1, gate: 0.42, pack: 0.09 },
  amateur: { name: 'Amateur', grip: 0.74, corner: 0.45, brake: 5.2, hard: 9, slip: 0.06, gate: 0.3, pack: 0.07 },
  pro: { name: 'Pro', grip: 0.88, corner: 0.5, brake: 6.6, hard: 10, slip: 0.03, gate: 0.2, pack: 0.05 },
  legend: { name: 'Legend', grip: 1, corner: 0.56, brake: 7.4, hard: 11, slip: 0.012, gate: 0.12, pack: 0.03 },
};

const LEVEL_LIST = Object.keys(LEVELS).map((k) => [k, LEVELS[k].name]);

/* saved events and rooms from before the four levels hold a number */
const levelOf = (v) => (Object.prototype.hasOwnProperty.call(LEVELS, v) ? v : typeof v !== 'number' ? 'amateur' : v < 0.2 ? 'rookie' : v < 0.7 ? 'amateur' : v < 1 ? 'pro' : 'legend');

function rivalGrip(s, L) {
  s.mu *= (YOU.grip * L.grip) / BOT.grip;
  /* off the gate and out of turns their back tyre pushes as hard as yours, not harder */
  s.push = (YOU.drive / (BOT.drive * L.grip)) * lerp(0.88, 1, L.grip);
}

/* What the riders know about a track. They try every jump at every speed, then ride practice laps and slow down wherever one ends
   badly, so it works on any layout: nothing in here knows a certain track. */
class Plan {
  constructor(track, spec, level, rain) {
    let t = (this.t = Object.create(track));
    /* practice leaves no ruts */
    t.dig = () => {};
    ((this.L = LEVELS[level]), (this.spec = spec), (this.rain = rain));
    let probe = this.sim(),
      N = t.N;
    this.lat = this.L.corner * probe.mu * G;
    this.cap = new Float32Array(N).fill(40);
    for (let [a, b] of t.whoops) for (let s = a - 3; s < b; s += t.ds) this.cap[t.ix(s)] = 15.5;
    /* where rows of bumps keep the wheels off the ground, the brakes do little, and that lasts a few metres past the last one */
    this.bumpy = new Uint8Array(N);
    let near = Math.round(4 / t.ds);
    for (let i = 0; i < N; i++) {
      let lo = 9,
        hi = -9;
      for (let k = -near * 2; k <= near; k += 2) {
        let f = t.F[(i + k + N) % N];
        ((lo = Math.min(lo, f)), (hi = Math.max(hi, f)));
      }
      this.bumpy[i] = hi - lo > 0.35 ? 1 : 0;
    }
    for (let j of t.jumps) for (let s = j.s - 6; s < j.end + 6; s += t.ds) this.bumpy[t.ix(s)] = 0;
    this.pull = this.run();
    this.jumps = t.jumps.map((j) => this.tryJump(j));
    this.solve();
    ((this.runs = 0), (this.clean = 0), (this.trouble = []));
  }
  /* four clean runs in a row and they are ready. One run per call, so the loading screen stays alive. True while there is more to do */
  train() {
    return this.runs < 12 && this.clean < 4 && ((this.clean = this.practise(this.runs++) ? 0 : this.clean + 1), !0);
  }
  sim() {
    let s = new Sim(this.t, this.spec, {}, !0, this.rain);
    return (rivalGrip(s, this.L), s);
  }
  /* how hard this bike really pulls once it is rolling, m/s2 */
  run() {
    let s = this.sim(),
      I = newInput(),
      d = 0;
    (s.place(3, 0, 12), (I.thr = 1));
    for (let k = 0; k < 180 && !s.crashed; k++) ((d += s.speed / 120), s.step(1 / 120, I));
    return s.crashed ? 3 : clamp((s.speed ** 2 - 144) / (2 * d), 1.5, 6);
  }
  /* one jump at many speeds: which ones end well, and how far they fly */
  tryJump(j) {
    let t = this.t,
      tries = [],
      bad = 0;
    for (let v = 7; v < 33 && bad < 5; v += v < 11 ? 2 : 1) {
      let s = this.sim(),
        ai = new AI(s, this.L, 3, null),
        o = { v, at: 0, hit: 0, far: 0, ok: !0 },
        down = !1;
      s.place(j.s - 13, 0, v);
      for (let k = 0; k < 480; k++) {
        ai.think(1 / 60, null, 20);
        let I = ai.I,
          sp = s.speed;
        if (s.loc.s < j.lip) ((I.thr = clamp((v - sp) * 1.5 + 0.4, 0, 1)), (I.fb = clamp((sp - v - 0.7) * 0.2, 0, 0.5)), (I.rb = 0), (o.at = sp));
        for (let q = 0; q < 3 && !s.crashed; q++) s.step(1 / 180, I);
        for (let e of s.ev) e.t === 'land' && s.loc.s > j.lip - 2 && ((o.hit = Math.max(o.hit, e.v)), (o.far = Math.max(o.far, e.dist)));
        ((s.ev.length = 0), s.grounded && s.loc.s > j.land - 1 && s.loc.s < j.end + 8 && (down = !0));
        if (s.crashed || s.loc.s < 0 || s.loc.s > j.end + 18) break;
      }
      ((o.ok = !s.crashed && s.loc.s >= 0), (o.v = o.at));
      /* flying past the whole landing counts against it too */
      (o.far > j.end - j.lip + 14 || s.loc.s < j.land || !down) && (o.ok = !1);
      /* only the fast end can be cut short: a big jump has plenty of slow speeds that do not work */
      bad = o.ok || v < j.v ? 0 : bad + 1;
      tries.push(o);
    }
    let r = { j, tries };
    return (this.sort(r), r);
  }
  /* the speeds worth using, slowest first. The ones on either side must be fine as well, because nobody hits a speed exactly */
  sort(r) {
    let T = r.tries,
      len = r.j.land - r.j.lip,
      pick = (hard) => T.filter((o, i) => o.ok && o.hit <= hard && T[i - 1]?.ok !== !1 && T[i + 1]?.ok !== !1);
    r.good = pick(this.L.hard);
    for (let h = this.L.hard + 1; !r.good.length && h < 14; h++) r.good = pick(h);
    r.good.length || (r.good = [T.filter((o) => o.ok).sort((a, b) => a.hit - b.hit)[0] || T[0]]);
    /* best is to come down on the landing slope. When that never works out, stay short of it on purpose, and do not try to fly past */
    let on = r.good.filter((o) => o.far > len - 1 && o.far < r.j.end - r.j.lip + 3),
      short = r.good.filter((o) => o.far <= len - 1);
    r.top = on.length || short.length ? (on.length ? on : short).reduce((a, b) => (b.v > a.v ? b : a)) : r.good.reduce((a, b) => (b.v < a.v ? b : a));
  }
  /* quickest speed at every spot, for the middle, the inside and the outside line */
  solve() {
    let t = this.t,
      N = t.N,
      fly = new Uint8Array(N),
      cap = Float32Array.from(this.cap);
    for (let r of this.jumps) {
      for (let s = r.j.s - 1; s < r.j.lip; s += t.ds) cap[t.ix(s)] = Math.min(cap[t.ix(s)], r.top.v);
      for (let s = r.j.lip; s < r.j.lip + Math.max(3, r.top.far); s += t.ds) fly[t.ix(s)] = 1;
    }
    this.v = [0, 1, 2].map((line) => {
      let v = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let k = Math.abs(t.K[i]),
          r = 1 / Math.max(k, 1e-3),
          out = line && k > 0.015 ? t.line(t.K[i], t.W[i], line === 1).u * Math.sign(t.K[i]) : 0;
        v[i] = Math.min(cap[i], Math.sqrt(this.lat * Math.max(r + out, 5)));
      }
      for (let p = 0; p < 2; p++)
        for (let i = N - 1; i >= 0; i--) {
          /* braking takes longer down a hill and less long up one */
          let n = v[(i + 1) % N],
            hill = (t.B[(i + 8) % N] - t.B[i]) / (8 * t.ds),
            stop = clamp(this.L.brake + G * hill, 2, 9) * (this.bumpy[i] ? 0.15 : 1);
          v[i] = Math.min(v[i], Math.sqrt(n * n + (fly[i] ? 0 : 2 * stop * t.ds)));
        }
      return v;
    });
  }
  slower(a, b, k) {
    let t = this.t,
      v = this.v[2];
    for (let s = a; s < b; s += t.ds) {
      let i = t.ix(s);
      this.cap[i] = Math.min(this.cap[i], Math.max(6, v[i] * k));
    }
  }
  /* a standing start and a bit over one lap, as the quickest rider of the level. Returns how many things went wrong */
  practise(n) {
    let t = this.t,
      s = this.sim(),
      ai = new AI(s, this.L, 11 + n * 7, this),
      wrong = 0,
      went = 0,
      last = 0,
      lip = 0,
      wide = 0,
      T = 0,
      /* fine and coarse steps in turn, so a jump that only just works on one computer is not trusted */
      N = 3 - (n % 2);
    s.place(0.5, (n % 3) * 2.4 - 2.4, 0);
    for (let k = 0; k < 60 * 300 && went < t.len + 220; k++) {
      ((T += 1 / 60), ai.think(1 / 60, null, T));
      for (let q = 0; q < N && !s.crashed; q++) s.step(1 / 60 / N, ai.I);
      for (let e of s.ev) e.t === 'jump' && (lip = s.speed);
      s.ev.length = 0;
      let at = s.loc.s,
        out = at < 0 ? 9 : Math.abs(s.loc.u) - s.loc.w,
        d = at < 0 ? 0 : at - last;
      (d < -t.len / 2 && (d += t.len), d > t.len / 2 && (d -= t.len), at < 0 || ((went += d), (last = at)));
      wide = s.grounded && out > (t.def.night ? 0.8 : 0.5) ? wide + 1 : 0;
      /* stadiums have a wall just past the edge */
      if (!s.crashed && wide < 12 && out < (t.def.night ? 1.4 : 3) && ai.stuck < 2) continue;
      wrong++;
      let x = last,
        r = this.jumps.find((r2) => x > r2.j.s && x < r2.j.end + 16);
      if (r && s.crashed) {
        /* cross out the speed they aimed for as well as the one they got */
        let aim = r.aim ?? lip;
        for (let o of r.tries) (Math.abs(o.v - lip) < 0.8 || Math.abs(o.v - aim) < 0.6) && (o.ok = !1);
        this.sort(r);
      }
      /* the same spot again and again: slow down more each time */
      let again = this.trouble.filter((q) => Math.abs(q - x) < 35).length;
      this.trouble.push(x);
      (r && s.crashed && x < r.j.end) || this.slower(x - clamp(s.speed * 2, 14, 46), x + 3, (s.crashed ? 0.87 : 0.92) - Math.min(again, 3) * 0.035);
      this.solve();
      if (wrong > 14) break;
      /* carry on from just past the trouble */
      let on = x + 4;
      for (let r2 of this.jumps) on > r2.j.s - 18 && on < r2.j.end && (on = r2.j.end + 1);
      s.place(((on % t.len) + t.len) % t.len, 0, Math.min(9, this.v[2][t.ix(on)]));
      ((went += on - x), (last = on % t.len), (wide = 0), (ai.stuck = 0), (ai.uT = 0));
    }
    return wrong;
  }
}

/* one plan for each track, level and bike, made while the track loads */
function planFor(t, spec, level, rain) {
  let key = `${level}.${spec.cls}.${rain}`;
  return ((t.plans ||= {})[key] ||= new Plan(t, spec, level, rain));
}

async function trainRivals(t, spec, level, rain) {
  let P = planFor(t, spec, level, rain);
  for (let t0 = performance.now(); P.train();) performance.now() - t0 > 120 && (await new Promise((r) => setTimeout(r)), (t0 = performance.now()));
  return P;
}

/* a rider for the race. place: 0 is the quickest rider of the field, 1 the slowest */
function makeRival(s, level, place, seed, plan) {
  rivalGrip(s, LEVELS[level]);
  let ai = new AI(s, LEVELS[level], seed, plan);
  return ((ai.k = 1 - place * LEVELS[level].pack), ai);
}

class AI {
  constructor(sim, level, seed, plan) {
    ((this.b = sim),
      (this.L = level),
      (this.plan = plan),
      (this.k = 1),
      (this.easy = !1),
      (this.r = rng(seed)),
      (this.u = 0),
      (this.uT = 0),
      (this.tT = 0),
      (this.lane = 0),
      (this.I = newInput()),
      (this.err = 0),
      (this.re = 0.06 + this.r() * level.gate),
      (this.stuck = 0));
  }
  think(dt, others, race) {
    let b = this.b,
      I = this.I,
      t = b.t,
      L = b.loc,
      P = this.plan,
      sp = Math.hypot(b.v.x, b.v.z);
    if (L.s < 0) return ((I.thr = 0.4), (I.fb = 0), (this.stuck += dt * 3), I);
    ((this.tT -= dt),
      this.tT < 0 && ((this.tT = 1.2 + this.r() * 2.4), (this.lane = (this.r() - 0.5) * 1.7), (this.err = -this.r() * this.L.slip)));
    let i2 = t.ix(L.s + 7 + sp * 0.5),
      k = t.K[i2],
      w = t.W[i2],
      bend = smooth(0.018, 0.05, Math.abs(k));
    bend < 0.1 ? (this.ln = 0) : this.ln || (this.ln = this.r() < 0.35 ? 1 : 2);
    let LN = t.line(k, w, this.ln === 1),
      u = clamp(lerp(this.lane, LN.u + this.lane * 0.25, bend), -w * 0.72, w * 0.74),
      hold = 40;
    if (others)
      for (let q of others) {
        if (q === b || q.crashed) continue;
        let ds = ((q.loc.s - L.s + t.len * 1.5) % t.len) - t.len / 2,
          du = q.loc.u - L.u,
          gain = sp - Math.hypot(q.v.x, q.v.z);
        if (ds > 0.5 && ds < 5 + Math.max(0, gain) * 1.2 && Math.abs(du) < 1.5) {
          /* go round on the side with more room, and do not run into the back wheel while there is none */
          let side = Math.abs(du) > 0.5 ? -Math.sign(du) : q.loc.u > 0 ? -1 : 1;
          Math.abs(q.loc.u + side * 2.1) > w * 0.85 && (side = -side);
          u = clamp(q.loc.u + side * 2.1, -w * 0.8, w * 0.8);
          ds < 3.4 && Math.abs(du) < 0.9 && gain > 0 && (hold = Math.min(hold, sp - gain * 0.8));
        } else if (Math.abs(ds) < 2.2 && Math.abs(du) < 1.7) {
          /* side by side: leave each other room */
          let away = q.loc.u - Math.sign(du || 1) * 1.8;
          u = du > 0 ? Math.min(u, away) : Math.max(u, away);
          u = clamp(u, -w * 0.85, w * 0.85);
        }
      }
    race < 9 && (u = lerp(L.u, u, clamp((race - 1.5) / 5, 0, 1)));
    let J = this.jumpAt(L.s + 2 + sp * 0.5),
      wh = this.inWhoops(L.s + 4),
      keep = (J && Math.abs(L.u) < L.w) || wh || !b.grounded;
    this.uT += clamp((keep ? clamp(L.u, -w * 0.6, w * 0.6) * 0.6 + this.uT * 0.4 : u) - this.uT, -2.4 * dt, 2.4 * dt) * (keep ? 0.5 : 1);
    /* steer like a rider who looks ahead: follow the bend that is coming, and ease back to the wanted line without weaving */
    let ka = t.K[t.ix(L.s + sp * 0.32)],
      yaw = sp > 2 ? Math.atan2(b.v.x, b.v.z) : b.yaw,
      drift = -sp * Math.sin(wrapPi(yaw - t.yaw[t.ix(L.s)])),
      room = lerp(4, 7, bend),
      /* cross the track gently, and leave a ramp straight: any sideways drift there only grows in the air */
      lost = b.grounded && Math.abs(L.u) > L.w + 0.4,
      side = lost ? 4 : J || wh || this.jumpAt(L.s + 2 + sp) ? 0.4 : lerp(2.4, 4, bend),
      pullIn = clamp(2.4 * (clamp(0.75 * (this.uT - L.u), -side, side) - drift), -room, room),
      rd = (sp * ka) / clamp(1 + ka * this.uT, 0.5, 2) - pullIn / Math.max(sp, 3);
    ((I.steer = b.grounded
      ? b.lead(clamp(-rd / Math.max(0.3, b.rmax), -1, 1)) * (J && L.s > J.s ? 0.5 : 1)
      : b.airT + b.tl < 0.7
        ? I.steer
        : 0),
      J !== this.lj &&
        (J && (this.flair = others && J.gap > 13 && J.gap < 27 && this.r() < 0.36 ? (this.r() < 0.5 ? -1 : 1) * (0.35 + this.r() * 0.55) : 0), (this.lj = J)),
      (I.raw = b.grounded ? (J && L.s > J.s ? this.flair * 0.8 : 0) : (b.tl > 0.7 && this.flair) || 0));
    let way = P ? P.v[this.ln || 0][t.ix(L.s + 1 + sp * 0.1)] : 15,
      tgt = way * (this.k + this.err),
      R = P && this.next(L.s, sp);
    /* the speed for a jump is about landing it, so being a slower rider does not change it */
    R != null && (tgt = Math.min(way * 1.01, R));
    /* off the edge: gather it up before going for it again */
    lost && (tgt = Math.min(tgt, Math.max(8, Math.min(way * 0.75, 13))));
    this.easy && R == null && (tgt = Math.min(tgt, way * 0.8, 15));
    let d = Math.min(tgt, R != null ? 40 : hold) - (R != null ? b.speed : sp);
    if (b.grounded) {
      let wide = Math.abs(L.u) > w * 0.8 && L.u * Math.sign(k || 1) > 0;
      ((I.thr = clamp(R != null ? d * 1.7 + 0.5 : d * 0.9 + 0.35, 0, 1) * (wide && Math.abs(I.steer) > 0.8 && sp > 6 ? 0.25 : 1)),
        (I.fb = d < -0.7 ? clamp(-d * 0.22, 0, 0.85) : 0),
        (I.rb = d < -0.4 && Math.abs(I.steer) < 0.6 ? clamp(-d * 0.15, 0, 0.5) : 0));
      /* crawling up a steep face at full gas flips the bike over backwards */
      b.pitch > 0.25 && sp < 11 && (I.thr = Math.min(I.thr, 0.25 + sp * 0.045));
      /* the front is coming up too far: shut the gas and drag the back brake */
      !b.w[0].on && b.rel > 0.4 && ((I.thr = 0), (I.rb = 0.5));
    } else ((I.thr = 0.25), (I.fb = I.rb = 0));
    return (
      (I.by = b.w[1].slip > 0.6 ? -0.3 : 0),
      (I.clutch = race < 0 || race < this.re ? 1 : 0),
      race < this.re && ((I.thr = clamp((b.spec.red * 0.62 - b.rpm) / 2500 + 0.2, 0, 1)), (I.fb = 1), (I.steer = 0)),
      (this.stuck = (sp < 1.2 || Math.abs(L.u) > w + 5) && race > 3 ? this.stuck + dt : 0),
      I
    );
  }
  /* coming up to a jump: the best speed that practice says will land and that there is still room to reach. A rider who was held up
     takes it smaller instead of coming up short */
  next(s, sp) {
    let t = this.b.t;
    for (let r of this.plan.jumps) {
      let j = r.j;
      if (s < j.s - 24 || s > j.lip) continue;
      /* on the ramp the choice is made. Braking there is how you land short */
      if (s > j.s - 3 && this.go?.r === r) return this.go.v;
      let up = t.F[t.ix(j.lip - 0.3)] + t.B[t.ix(j.lip)] - t.F[t.ix(s)] - t.B[t.ix(s)],
        can = Math.sqrt(Math.max(16, sp * sp + 2 * this.plan.pull * (j.lip - s) - 2 * G * 0.6 * up)) + 0.2,
        v = 0;
      for (let o of r.good) o.v <= r.top.v && o.v <= can && o.v > v && (v = o.v);
      return ((r.aim = v || r.good[0].v), (this.go = { r, v: r.aim }), r.aim);
    }
    return ((this.go = null), null);
  }
  inWhoops(s) {
    for (let w of this.b.t.whoops) if (s > w[0] && s < w[1]) return !0;
    return !1;
  }
  jumpAt(s) {
    for (let j of this.b.t.jumps) if (s > j.s - 4 && s < j.lip) return j;
    return null;
  }
}
