/* الحفظ والتقدم: كل رقم في الواجهة يُحسب من هذا السجل فقط.
   يُحفظ في قاعدة بيانات Claude الخاصة بكل مستخدم (يتزامن بين الأجهزة) مع نسخة محلية احتياطية. */
(function () {
  const A = window.ACADEMY; const LS = 'cai-state-v1', LSE = 'cai-events-v1';
  const DAY = 864e5;
  const defaults = () => ({
    v: 1, updated: 0,
    settings: { look: 'dark', lang: 'ar', board: 'grandiq', pieces: 'grandiq', speed: 'normal', view3d: false, lite: null, rail: false, coords: true, motion: 'on', engine: true, goal: 20, name: '', voice: 'buttery', dests: true, coachFloat: true, sounds: true, lessonSound: true, lessonRate: 1, scene: 'studio', ambience: false },
    repertoire: [], games: [], srs: {}, puzzles: {}, notes: [], lastOpening: null, lastLine: null, ach: {}, xp: 0, path: {}, bestCombo: 0, custom: []
  });
  const S = {
    s: defaults(), ev: [], db: null, uid: null, synced: false, subs: new Set(), _t: null, _busy: false, _again: false,
    on(fn) { this.subs.add(fn); return () => this.subs.delete(fn); },
    emit() { this.subs.forEach(f => { try { f(); } catch (e) { console.error(e); } }); },
    load() {
      try { const a = JSON.parse(localStorage.getItem(LS)); if (a && a.v) this.s = merge(defaults(), a); } catch (e) {}
      if (this.s.settings.skin) { delete this.s.settings.skin; delete this.s.settings.tilt; }
      /* هوية GRANDIQ: نقل الرقعة والقطع الافتراضية القديمة للجديدة مرة واحدة */
      if (!this.s.settings.brand) { if (this.s.settings.board === 'walnut') this.s.settings.board = 'grandiq'; if (this.s.settings.pieces === 'wood') this.s.settings.pieces = 'grandiq'; this.s.settings.brand = 'grandiq'; }
      try { const b = JSON.parse(localStorage.getItem(LSE)); if (Array.isArray(b)) this.ev = b; } catch (e) {}
      this.inject();
    },
    /* تفريعات «من اختراعي» تُدمج في شجرة الافتتاحية */
    inject() { A.openings.forEach(o => { o.lines = o.lines.filter(l => !l.custom); }); (this.s.custom || []).forEach(c => { const o = A.openings.find(x => x.id === c.op); if (o) o.lines.push({ id: c.id, name: c.name, moves: c.moves, kind: 'mine', custom: true, notes: {} }); }); },
    async connect() {
      try {
        const db = await window.claude?.use?.('db'); const user = await window.claude?.use?.('user');
        if (!db || !user) return; const id = await user.id(); if (!id) return;
        this.db = db; this.uid = id; this.user = user;
        const timer = setTimeout(() => this.emit(), 10000);
        const [a, b] = await Promise.all([db.doc(`data/users/${id}/state`).get(), db.doc(`data/users/${id}/events`).get()]);
        clearTimeout(timer);
        const remote = a.exists ? a.data() : null; const rev = b.exists ? (b.data().list || []) : null;
        if (remote && (remote.updated || 0) > (this.s.updated || 0)) { this.s = merge(defaults(), JSON.parse(JSON.stringify(remote))); if (rev) this.ev = rev.slice(); this.local(); this.inject(); this.changed = true; }
        else if (this.s.updated) this.queue();
        this.synced = true;
        if (!this.s.settings.name) { try { const me = await user.me(); if (me && me.name) this.s.settings.name = me.name.split(' ')[0]; } catch (e) {} }
        this.emit();
      } catch (e) { console.warn('db', e); }
    },
    local() { try { localStorage.setItem(LS, JSON.stringify(this.s)); localStorage.setItem(LSE, JSON.stringify(this.ev)); } catch (e) {} },
    save() { this.s.updated = Date.now(); this.local(); this.queue(); this.emit(); },
    queue() { clearTimeout(this._t); this._t = setTimeout(() => this.flush(), 1200); },
    async flush() {
      if (!this.db || !this.uid) return; if (this._busy) { this._again = true; return; }
      this._busy = true;
      try {
        await this.db.doc(`data/users/${this.uid}/state`).set(JSON.parse(JSON.stringify(this.s)));
        await this.db.doc(`data/users/${this.uid}/events`).set({ list: this.ev });
        this.synced = true;
      } catch (e) { this.synced = false; console.warn('save', e); }
      this._busy = false; if (this._again) { this._again = false; this.flush(); }
      this.emit();
    },
    log(e) { e.t = Date.now(); this.ev.push(e); if (this.ev.length > 4000) this.ev.splice(0, this.ev.length - 4000); },
    notify(text, kind = 'info') { this.s.notes.unshift({ t: Date.now(), text, kind, read: false }); this.s.notes = this.s.notes.slice(0, 40); },
    reset() { this.s = defaults(); this.ev = []; this.inject(); this.save(); },

    /* ───── المحتوى ───── */
    op(id) { return A.openings.find(o => o.id === id); },
    lines(op) { return op.lines.filter(l => l.kind !== 'mistake'); },
    line(o, l) { const op = typeof o === 'string' ? this.op(o) : o; return op && op.lines.find(x => x.id === l); },
    userPlies(op, line) { const n = line.moves.split(' ').length, r = []; for (let i = op.side === 'w' ? 0 : 1; i < n; i += 2) r.push(i); return r; },
    key(o, l, p) { return `${o}|${l}|${p}`; },

    /* ───── التكرار المتباعد (SM-2 مبسّط) لكل نقلة يلعبها المستخدم ───── */
    grade(o, l, p, ok, ms) {
      const k = this.key(o, l, p); const n = this.s.srs[k] || { e: 2.5, i: 0, d: 0, r: 0, x: 0, s: 0, c: 0 };
      n.s++; const now = Date.now();
      if (ok) { n.c++; n.r++; n.i = n.r === 1 ? 1 : n.r === 2 ? 3 : Math.round(n.i * n.e); n.e = Math.min(3, n.e + (ms < 5000 ? .1 : 0)); }
      else { n.x++; n.r = 0; n.i = 0; n.e = Math.max(1.3, n.e - .2); }
      n.d = ok ? startOfDay(now) + n.i * DAY : now; n.l = now;
      this.s.srs[k] = n; return n;
    },
    nodeLevel(n) { if (!n || !n.s) return 0; if (n.r === 0) return .15; return Math.min(1, n.r / 3); },
    lineStats(op, line) {
      const ps = this.userPlies(op, line); let lv = 0, seen = 0, due = 0, s = 0, c = 0, last = 0; const now = Date.now();
      for (const p of ps) { const n = this.s.srs[this.key(op.id, line.id, p)]; lv += this.nodeLevel(n);
        if (n && n.s) { seen++; s += n.s; c += n.c; last = Math.max(last, n.l || 0); if (n.d <= endOfDay(now)) due++; } }
      return { mastery: ps.length ? lv / ps.length : 0, seen, total: ps.length, started: seen > 0, due: seen ? due : 0, acc: s ? c / s : null, attempts: s, last,
        status: !seen ? 'new' : lv / ps.length >= .99 ? 'mastered' : (s >= 4 && c / s < .7) ? 'weak' : 'learning' };
    },
    opStats(op) {
      const ls = this.lines(op).map(l => this.lineStats(op, l)); const started = ls.filter(x => x.started).length;
      const s = ls.reduce((a, x) => a + x.attempts, 0); const c = ls.reduce((a, x) => a + (x.acc != null ? x.acc * x.attempts : 0), 0);
      return { mastery: ls.reduce((a, x) => a + x.mastery, 0) / ls.length, studied: started, remaining: ls.length - ls.filter(x => x.status === 'mastered').length, total: ls.length,
        mastered: ls.filter(x => x.status === 'mastered').length, due: ls.reduce((a, x) => a + x.due, 0), acc: s ? c / s : null, last: Math.max(0, ...ls.map(x => x.last)), lines: ls };
    },
    inRep(id) { return this.s.repertoire.includes(id); },
    addRep(id) { if (!this.inRep(id)) { this.s.repertoire.push(id); this.save(); } },
    dueLines(day = Date.now()) {
      const out = []; const lim = endOfDay(day);
      for (const op of A.openings) for (const l of this.lines(op)) { let d = 0; for (const p of this.userPlies(op, l)) { const n = this.s.srs[this.key(op.id, l.id, p)]; if (n && n.s && n.d <= lim) d++; } if (d) out.push({ op, l, count: d }); }
      return out;
    },
    /* المواقف المشتركة بين عدة تفريعات تُعدّ مرة واحدة */
    uniqueNodes(test) { const seen = new Set(); for (const op of A.openings) for (const l of this.lines(op)) { const mv = l.moves.split(' ');
      for (const p of this.userPlies(op, l)) { const k = op.id + '|' + mv.slice(0, p + 1).join(' '); if (seen.has(k)) continue; const n = this.s.srs[this.key(op.id, l.id, p)]; if (n && n.s && test(n)) seen.add(k); } } return seen.size; },
    dueCount(day = Date.now()) { const lim = endOfDay(day); return this.uniqueNodes(n => n.d <= lim); },
    dueOn(dayTs) { const a = startOfDay(dayTs), b = endOfDay(dayTs); return this.uniqueNodes(n => n.d >= a && n.d <= b); },
    overall() {
      const ids = this.s.repertoire.length ? this.s.repertoire : A.openings.filter(o => this.opStats(o).studied).map(o => o.id);
      if (!ids.length) return null; return ids.reduce((a, id) => a + this.opStats(this.op(id)).mastery, 0) / ids.length;
    },
    moveEvents() { return this.ev.filter(e => e.k === 'mv'); },
    today() { const a = startOfDay(Date.now()); return this.ev.filter(e => e.t >= a); },
    perDay(days) { const out = []; for (let i = days - 1; i >= 0; i--) { const a = startOfDay(Date.now() - i * DAY), b = a + DAY; out.push({ day: a, n: this.ev.filter(e => e.t >= a && e.t < b && (e.k === 'mv' || e.k === 'pz')).length }); } return out; },
    streak() { let n = 0; for (let i = 0; i < 400; i++) { const a = startOfDay(Date.now() - i * DAY), b = a + DAY; if (this.ev.some(e => e.t >= a && e.t < b)) n++; else if (i > 0) break; } return n; },
    sessions() {
      const out = []; let cur = null;
      for (const e of this.ev) { if (!cur || e.t - cur.end > 20 * 60e3) { cur = { start: e.t, end: e.t, ev: [] }; out.push(cur); } cur.end = e.t; cur.ev.push(e); }
      return out.reverse();
    },
    level() {
      const m = this.overall() || 0; const solved = Object.values(this.s.puzzles).filter(p => p.solved).length; const score = m * 70 + Math.min(30, solved * 3);
      const tiers = ['مستكشف', 'متعلّم', 'لاعب متمكّن', 'خبير افتتاحيات', 'أستاذ الأكاديمية'];
      return { score: Math.round(score), name: tiers[Math.min(4, Math.floor(score / 20))] };
    }
  };
  function merge(d, a) { for (const k in a) { if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) merge(d[k], a[k]); else d[k] = a[k]; } return d; }
  function startOfDay(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function endOfDay(t) { return startOfDay(t) + DAY - 1; }
  S.startOfDay = startOfDay; S.endOfDay = endOfDay; S.DAY = DAY;
  window.Store = S;
})();
