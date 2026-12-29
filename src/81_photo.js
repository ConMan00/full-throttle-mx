/* Photo mode */

class PhotoMode {
  constructor(t) {
    let e = (this.g = t.g);
    ((this.ui = t),
      (this.fromPause = e.paused),
      e.paused || t.pause(!0),
      (t.scr = 'photo'),
      (e.photo = this),
      (e.input.game = !1),
      ($('#hud').hidden = !0),
      (this.c = e.cam.clone()),
      this.c.clearViewOffset(),
      (this.c.fov = 34),
      this.c.updateProjectionMatrix(),
      (this.azimuth = e.me.s.yaw + 1.1),
      (this.elevation = 0.09),
      (this.distance = 4.45),
      (this.aperture = 12),
      (this.roll = 0),
      this.showRider());
    let n = e.w.sun.shadow.camera;
    ((this.shadow = { left: n.left, right: n.right, top: n.top, bottom: n.bottom, far: n.far }),
      (this.center = V3(0, e.t.h(0, 0), 0)),
      (this.span = Math.max(...e.t.def.size)),
      (this.aerial = { azimuth: 0.08, elevation: 0.98, distance: this.span * 0.84, aperture: 0, roll: 0 }));
    let i = e.lens.hdr && !e.software && e.set.q === 2;
    (t.show(
      `<div class="photo-controls">
      <b>Photo mode</b><span>Drag to orbit · Scroll to zoom</span>
      <button data-a="drone">Drone</button>
      <button data-a="angle">Angle</button>
      ${i ? '<button data-a="focus">Blur · High</button>' : ''}
      <button data-a="tilt">Tilt</button>
      <button data-a="save" data-f>Save PNG</button>
      <button data-a="leave">Back</button>
    </div>`,
      'photo',
    ),
      (this.events = new AbortController()));
    let s = { signal: this.events.signal },
      a = e.r.domElement;
    (a.addEventListener(
      'pointerdown',
      (o) => {
        ((this.drag = { x: o.clientX, y: o.clientY, pan: this.drone && (o.shiftKey || o.button === 2) }), a.setPointerCapture(o.pointerId));
      },
      s,
    ),
      a.addEventListener('contextmenu', (o) => o.preventDefault(), s),
      a.addEventListener(
        'pointermove',
        (o) => {
          if (!this.drag) return;
          let A = o.clientX - this.drag.x,
            l = o.clientY - this.drag.y;
          if (this.drag.pan) {
            let c = this.distance / a.clientHeight,
              h = this.azimuth,
              f = this.center,
              [u, p] = e.t.def.size;
            ((f.x = clamp(f.x - c * (A * Math.cos(h) + l * Math.sin(h)), -u * 0.5, u * 0.5)),
              (f.z = clamp(f.z + c * (A * Math.sin(h) - l * Math.cos(h)), -p * 0.5, p * 0.5)),
              (f.y = e.t.h(f.x, f.z)));
          } else ((this.azimuth -= A * 8e-3), (this.elevation = clamp(this.elevation + l * 7e-3, this.drone ? 0.24 : -1.28, 1.56)));
          ((this.drag.x = o.clientX), (this.drag.y = o.clientY));
        },
        s,
      ));
    for (let o of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(o, () => (this.drag = null), s);
    (a.addEventListener(
      'wheel',
      (o) => {
        let A = this.distance * Math.exp(o.deltaY * 1e-3);
        this.distance = this.drone ? clamp(A, 12, this.span * 1.15) : clamp(A, 1.8, 48);
      },
      s,
    ),
      this.draw());
  }
  showRider() {
    let t = this.g,
      e = t.me,
      n = e.rd;
    this.previous = [];
    for (let i of [n.mHead, n.mNeck, n.mChest, n.mBody, n.mBrace]) i && (this.previous.push([i, i.visible]), (i.visible = !0));
    ((this.fp = n.fp),
      (this.cut = n.armCut?.value),
      n.armCut && (n.armCut.value = 9),
      n.fp && !e.s.crashed && ((n.fp = !1), n.pose(e.s, e.m.g.matrixWorld, 0)));
  }
  draw() {
    let t = this.g,
      e = this.c,
      n = t.me.s,
      i = this.drone ? this.center : t.me.s.crashed ? t.me.rd.j.pel : n.p,
      s = e.position,
      a = this.distance,
      o = this.azimuth,
      A = this.elevation;
    (s.set(i.x + a * Math.sin(o) * Math.cos(A), i.y + a * Math.sin(A), i.z + a * Math.cos(o) * Math.cos(A)),
      (s.y = Math.max(s.y, t.t.h(s.x, s.z) + 0.13)),
      (e.fov = this.drone ? 54 : 34),
      (e.near = this.drone ? 1 : 0.08),
      (e.aspect = t.cam.aspect),
      e.updateProjectionMatrix(),
      e.lookAt(i.x, i.y - 0.045, i.z),
      e.rotateZ(this.roll),
      t.clearChaseView(e, !0));
    let l = t.scene.fog,
      c = l.near,
      h = l.far;
    if ((this.drone && ((l.near += a * 0.81), (l.far += a)), t.w.update(0, e, this.drone ? i : n.p), t.w.detail(e, !0), this.drone)) {
      let f = t.w.sun,
        u = f.shadow.camera,
        p = clamp(a * 1.15, 22, this.span * 0.77);
      (f.position.copy(f.target.position).addScaledVector(t.w.dir, p + 72),
        Object.assign(u, { left: -p, right: p, top: p, bottom: -p, far: 2 * p + 144 }),
        u.updateProjectionMatrix());
    }
    try {
      t.lens.draw(t, t.scene, e, s.distanceTo(i), this.aperture);
    } finally {
      if (((l.near = c), (l.far = h), this.drone)) {
        let f = t.w.sun.shadow.camera;
        (Object.assign(f, this.shadow), f.updateProjectionMatrix(), t.w.update(0, t.cam, n.p));
      }
    }
  }
  action(t, e) {
    if (t === 'drone') {
      for (let i of Object.keys(this.aerial)) [this[i], this.aerial[i]] = [this.aerial[i], this[i]];
      ((this.drone = !this.drone),
        (e.textContent = this.drone ? 'Rider' : 'Drone'),
        ($('.photo-controls span').textContent = this.drone
          ? 'Drag to orbit · Shift-drag to pan · Scroll to zoom'
          : 'Drag to orbit · Scroll to zoom'));
      let n = $('.photo-controls [data-a=focus]');
      n && (n.textContent = 'Blur · ' + (this.aperture === 12 ? 'High' : this.aperture ? 'Low' : 'Off'));
    }
    if (
      (t === 'angle' && (this.azimuth += Math.PI * 0.5),
      t === 'focus' &&
        ((this.aperture = this.aperture === 12 ? 0 : this.aperture === 0 ? 5 : 12),
        (e.textContent = 'Blur · ' + (this.aperture === 12 ? 'High' : this.aperture ? 'Low' : 'Off'))),
      t === 'tilt' && (this.roll = this.roll === 0 ? 0.13 : this.roll > 0 ? -0.13 : 0),
      t === 'save')
    ) {
      this.draw();
      let n = document.createElement('a');
      ((n.download = 'Full Throttle MX - ' + this.g.t.def.name + '.png'), (n.href = this.g.r.domElement.toDataURL('image/png')), n.click());
    }
    t === 'leave' && this.close();
  }
  close() {
    let t = this.g;
    this.events.abort();
    for (let [n, i] of this.previous) n.visible = i;
    let e = t.me.rd;
    (e.armCut && (e.armCut.value = this.cut),
      (e.fp = this.fp),
      e.fp && !t.me.s.crashed && e.pose(t.me.s, t.me.m.g.matrixWorld, 0),
      (t.photo = null),
      t.clearChaseView(t.cam),
      t.w.update(0, t.cam, t.me.s.p),
      (t.input.game = !0),
      t.input.hit.clear(),
      ($('#hud').hidden = !1),
      this.ui.pause(this.fromPause));
  }
}
