/* نظام الرقعة: مستقل عن منطق اللعب. قطع Staunton مرسومة يدويًا بأربع خامات، خمس رقع،
   أسهم المستخدم بالنقر الأيمن، سرعة حركة، تدوير، ملء الشاشة، وعرض ثلاثي الأبعاد اختياري. */
(function () {
  const BOARDS = {
    grandiq: { ar: 'GRANDIQ', en: 'GRANDIQ', sq: ['#DCE6F2', '#1E2D47'] },
    walnut: { ar: 'عاج وجوز', en: 'Ivory & Walnut', sq: ['#E8DCC5', '#78634E'] },
    marble: { ar: 'رخام', en: 'Marble', sq: ['#E9EBEE', '#6E7C8F'] },
    rosewood: { ar: 'خشب الورد', en: 'Rosewood', sq: ['#F0D9B5', '#A9744F'] },
    graphite: { ar: 'جرافيت', en: 'Graphite', sq: ['#C9D0D9', '#4A586C'] },
    tournament: { ar: 'البطولة', en: 'Tournament', sq: ['#EEEED2', '#769656'] }
  };
  const PIECES = {
    grandiq: { ar: 'بلاتين وأوبسيديان', en: 'Platinum & Obsidian', w: ['#FFFFFF', '#E2E8F0', '#94A3B8'], ws: '#334155', b: ['#3A4A6B', '#1B2538', '#070B14'], bs: '#9FC3E6' },
    wood: { ar: 'خشب البقس والأبنوس', en: 'Boxwood & Ebony', w: ['#FBF6EC', '#E9DCC2', '#BFA47A'], ws: '#5E4A30', b: ['#565B66', '#2C3039', '#121419'], bs: '#07080A' },
    ivory: { ar: 'عاج وجوز', en: 'Ivory & Walnut', w: ['#FFFDF8', '#F1E8D6', '#CDBB98'], ws: '#6B5638', b: ['#7A5E47', '#45331F', '#1F160E'], bs: '#120C07' },
    metal: { ar: 'معدن مصقول', en: 'Brushed Metal', w: ['#FFFFFF', '#D6DCE3', '#8C97A5'], ws: '#46505D', b: ['#6A707A', '#33373E', '#111317'], bs: '#8FA9C4' },
    marble: { ar: 'رخام', en: 'Marble', w: ['#FFFFFF', '#EEF0F2', '#B8C0C9'], ws: '#56606C', b: ['#4A5262', '#232934', '#0B0E13'], bs: '#9AA6B5' }
  };
  const BASE = '<path d="M21 91C21 85 26 82.5 32 82.5H68C74 82.5 79 85 79 91Z"/><path d="M27 83C27 78 31.5 75.5 37 75.5H63C68.5 75.5 73 78 73 83Z"/>';
  const SHAPES = {
    p: BASE + '<path d="M37.5 76C41 69 43 63 42 58H58C57 63 59 69 62.5 76Z"/><path d="M32.5 59C32.5 54 40 52.5 50 52.5C60 52.5 67.5 54 67.5 59C67.5 62 60 63.5 50 63.5C40 63.5 32.5 62 32.5 59Z"/><path d="M43 53.5C44 50.5 45 49 46.5 47.5H53.5C55 49 56 50.5 57 53.5Z"/><circle cx="50" cy="36.5" r="12.5"/>',
    r: BASE + '<path d="M33 76C35 65 36 55 36 47H64C64 55 65 65 67 76Z"/><path d="M31 50C31 46 34.5 44.5 38 44.5H62C65.5 44.5 69 46 69 50Z"/><path d="M29.5 45V21.5H38.5V28.5H45.5V21.5H54.5V28.5H61.5V21.5H70.5V45Z"/><path d="M35.5 64.5H64.5" fill="none"/>',
    b: BASE + '<path d="M39 76C42 68 44 62 43 57H57C56 62 58 68 61 76Z"/><path d="M33.5 58C33.5 53 41 51.5 50 51.5C59 51.5 66.5 53 66.5 58C66.5 61 59 62.5 50 62.5C41 62.5 33.5 61 33.5 58Z"/><path d="M50 15.5C61.5 22.5 67.5 32.5 64.5 42C62.5 48.5 57 51.5 50 51.5C43 51.5 37.5 48.5 35.5 42C32.5 32.5 38.5 22.5 50 15.5Z"/><path d="M56.5 24.5L45.5 36.5" fill="none"/><circle cx="50" cy="12" r="4.6"/>',
    n: BASE + '<path d="M29.5 76C29.5 64.5 34 57 41.5 51C37 52.5 33 54.5 28.5 56.5C23 58.5 18.5 54 20.5 48C21.5 44 24.5 41 28 37.5C32 32.5 36 28 40 23.5C41 19 41 15 42 10.5C45 13.5 47 15.5 49 17.5C51 14.5 53.5 12.5 56.5 11.5C56.5 15.5 55.5 18.5 56.5 21C67 25 75 35.5 75.5 49.5C76 60 72.5 68.5 70.5 76Z"/><path d="M57.5 22.5C64.5 28.5 69 38.5 69 50C69 60 66.5 68 64.5 76" fill="none"/><path d="M22 51.5L30 50.5" fill="none"/><circle cx="44" cy="30.5" r="2.7" class="eye"/><circle cx="25.5" cy="48.8" r="1.6" class="eye"/>',
    q: BASE + '<path d="M34 76C36 66 38 58.5 38 52.5L26 33.5L37.5 42.5L40 25.5L47 40.5L50 22.5L53 40.5L60 25.5L62.5 42.5L74 33.5L62 52.5C62 58.5 64 66 66 76Z"/><path d="M33 64C33 59.5 40.5 58 50 58C59.5 58 67 59.5 67 64C67 67 59.5 68.5 50 68.5C40.5 68.5 33 67 33 64Z"/><circle cx="26" cy="31" r="3.9"/><circle cx="40" cy="22.5" r="3.9"/><circle cx="50" cy="18.5" r="4.3"/><circle cx="60" cy="22.5" r="3.9"/><circle cx="74" cy="31" r="3.9"/>',
    k: BASE + '<path d="M35 76C37 66 38 58 37 51H63C62 58 63 66 65 76Z"/><path d="M33 64C33 59.5 40.5 58 50 58C59.5 58 67 59.5 67 64C67 67 59.5 68.5 50 68.5C40.5 68.5 33 67 33 64Z"/><path d="M31 51C26.5 42.5 30 33 38 32C42 31.5 46 34 50 38C54 34 58 31.5 62 32C70 33 73.5 42.5 69 51Z"/><path d="M33.5 52.5C33.5 48.5 41 47.5 50 47.5C59 47.5 66.5 48.5 66.5 52.5C66.5 55.5 59 56.5 50 56.5C41 56.5 33.5 55.5 33.5 52.5Z"/><path d="M47.5 8.5H52.5V14.5H58.5V19.5H52.5V30.5H47.5V19.5H41.5V14.5H47.5Z"/>'
  };
  const NAMES = { ar: { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'طابية', q: 'وزير', k: 'ملك' }, en: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' } };
  function defs() {
    let g = '<radialGradient id="shine" cx=".32" cy=".22" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>';
    g += '<linearGradient id="gold-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3E3BE"/><stop offset=".5" stop-color="#C9A96E"/><stop offset="1" stop-color="#8E6F37"/></linearGradient>';
    let css = '';
    for (const id in PIECES) { const p = PIECES[id];
      g += `<linearGradient id="m-${id}-w" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${p.w[0]}"/><stop offset=".5" stop-color="${p.w[1]}"/><stop offset="1" stop-color="${p.w[2]}"/></linearGradient><linearGradient id="m-${id}-b" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${p.b[0]}"/><stop offset=".5" stop-color="${p.b[1]}"/><stop offset="1" stop-color="${p.b[2]}"/></linearGradient>`;
      css += `.pt-${id} .w{fill:url(#m-${id}-w);stroke:${p.ws};color:${p.ws}}.pt-${id} .b{fill:url(#m-${id}-b);stroke:${p.bs};color:${id === 'metal' || id === 'grandiq' ? '#c9d6e3' : '#d9cdb8'}}`; }
    css += 'use.w,use.b{stroke-width:2;stroke-linejoin:round;paint-order:stroke}use.sh{fill:url(#shine);stroke:none}.eye{fill:currentColor;stroke:none}';
    let sym = ''; for (const t in SHAPES) sym += `<symbol id="P-${t}" viewBox="0 0 100 100">${SHAPES[t]}</symbol>`;
    const el = document.createElement('div'); el.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${g}</defs>${sym}</svg><style>${css}</style>`; document.body.prepend(el);
  }
  const pieceSVG = (c, t) => `<svg viewBox="0 0 100 100"><use href="#P-${t}" class="${c}"/><use href="#P-${t}" class="sh"/></svg>`;
  const FILES = 'abcdefgh';
  const xy = (sq, o) => { const f = FILES.indexOf(sq[0]), r = +sq[1] - 1; return o === 'w' ? [f, 7 - r] : [7 - f, r]; };
  const parseFen = fen => { const m = {}; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) f += +ch; else { m[FILES[f] + (8 - i)] = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toLowerCase(); f++; } } }); return m; };
  const SPEED = { slow: 420, normal: 240, fast: 120, off: 0 };

  class Board {
    constructor(host, o = {}) {
      this.host = host; this.o = Object.assign({ orientation: 'w', interactive: false, coords: true, board: 'walnut', pieces: 'wood', mode: '2d', blind: false, tools: false, speed: 'normal', dests: true }, o);
      this.pcs = {}; this.sel = null; this.marks = {}; this.sysArrows = []; this.userArrows = []; this.userRings = []; this.fen = '8/8/8/8/8/8/8/8 w - - 0 1';
      this.build();
    }
    cls() { return `bd th-${this.o.board} pt-${this.o.pieces}`; }
    build() {
      if (this.b3) { this.b3.dispose(); this.b3 = null; }
      const o = this.o; const T = window.App ? App.L : (a) => a;
      this.host.innerHTML = `<div class="${this.cls()}" style="--pc-dur:${SPEED[o.speed] ?? 240}ms"><div class="bd-inner"></div>${o.tools ? '<div class="bd-tools"></div>' : ''}</div>`;
      this.root = this.host.firstChild; this.inner = this.root.firstChild;
      if (o.mode === '3d' && window.Studio3D) { this.inner.innerHTML = `<div class="bd3"><div class="load">${T('جارٍ تجهيز المشهد ثلاثي الأبعاد…', 'Preparing the 3D scene…')}</div></div>`;
        Studio3D.board(this.inner.firstChild, this).then(b => { this.b3 = b; b.position(this.fen, this.marks); }).catch(() => { this.o.mode = '2d'; this.build(); this.position(this.fen, { animate: false }); }); }
      else this.build2d();
      if (o.tools) this.buildTools();
    }
    build2d() {
      const o = this.o;
      this.inner.innerHTML = `<div class="bd-frame"><div class="board${o.blind ? ' blind' : ''}" role="grid"></div></div>`;
      this.boardEl = this.inner.querySelector('.board'); let h = '';
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const f = o.orientation === 'w' ? x : 7 - x, r = o.orientation === 'w' ? 7 - y : y; const sq = FILES[f] + (r + 1);
        h += `<div class="sq${(f + r) % 2 === 0 ? ' d' : ''}" data-sq="${sq}">${o.coords && y === 7 ? `<span class="co f">${FILES[f]}</span>` : ''}${o.coords && x === 0 ? `<span class="co r">${r + 1}</span>` : ''}</div>`; }
      this.boardEl.innerHTML = h + '<div class="pcs"></div><svg class="arw" viewBox="0 0 8 8"></svg>';
      this.layer = this.boardEl.querySelector('.pcs'); this.arrowEl = this.boardEl.querySelector('.arw');
      this.sqEls = {}; this.boardEl.querySelectorAll('.sq').forEach(e => this.sqEls[e.dataset.sq] = e); this.pcs = {};
      this.bind();
    }
    buildTools() {
      const T = App.L, I = App.icon, o = this.o; const tb = this.root.querySelector('.bd-tools');
      tb.innerHTML = `<button class="ib" data-t="flip" title="${T('تدوير الرقعة', 'Flip board')}" aria-label="${T('تدوير الرقعة', 'Flip board')}">${I('flip')}</button>
        ${!App.lite() ? `<button class="ib" data-t="3d" aria-pressed="${o.mode === '3d'}" title="${T('عرض ثلاثي الأبعاد', '3D view')}" aria-label="${T('عرض ثلاثي الأبعاد', '3D view')}">${I('cube')}</button>` : ''}
        ${o.onBest ? `<button class="ib" data-t="best" aria-pressed="${!!o.bestOn}" title="${T('أفضل نقلة للمحرك', 'Engine best move')}" aria-label="${T('أفضل نقلة للمحرك', 'Engine best move')}">${I('cpu')}</button>` : ''}
        <button class="ib" data-t="clear" title="${T('مسح الأسهم (انقر بالزر الأيمن واسحب لرسم سهم)', 'Clear arrows (right-drag to draw)')}" aria-label="${T('مسح الأسهم', 'Clear arrows')}">${I('pen')}</button>
        <span class="sepv"></span>
        <button class="ib" data-t="full" title="${T('ملء الشاشة', 'Fullscreen')}" aria-label="${T('ملء الشاشة', 'Fullscreen')}">${I('expand')}</button>
        ${o.extraTools || ''}`;
      tb.onclick = async e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
        if (t === 'flip') this.set({ orientation: this.o.orientation === 'w' ? 'b' : 'w' });
        if (t === '3d') { const m = this.o.mode === '3d' ? '2d' : '3d'; if (m === '3d') await Studio3D.load().catch(() => {}); Store.s.settings.view3d = m === '3d'; Store.save(); this.set({ mode: m }); }
        if (t === 'best') { this.o.bestOn = !this.o.bestOn; b.setAttribute('aria-pressed', this.o.bestOn); this.o.onBest(this.o.bestOn); }
        if (t === 'clear') { this.userArrows = []; this.userRings = []; this.drawArrows(); }
        if (t === 'full') this.full();
        if (this.o.onTool) this.o.onTool(t, b); };
    }
    full() {
      const r = this.root; const exit = () => { r.classList.remove('focus'); document.removeEventListener('keydown', k); };
      const k = e => { if (e.key === 'Escape') exit(); };
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (r.classList.contains('focus')) { exit(); return; }
      const p = r.requestFullscreen ? r.requestFullscreen() : Promise.reject();
      Promise.resolve(p).catch(() => { r.classList.add('focus'); document.addEventListener('keydown', k); });
    }
    set(opts) {
      if (this.b3 && Object.keys(opts).length === 1 && 'orientation' in opts) { this.o.orientation = opts.orientation; this.b3.flip(); return; }
      const rebuild = ['orientation', 'coords', 'mode'].some(k => k in opts && opts[k] !== this.o[k]); Object.assign(this.o, opts);
      if (rebuild) { const f = this.fen; this.build(); this.position(f, { animate: false, last: this.marks.last, check: this.marks.check, mate: this.marks.mate }); return; }
      this.root.className = this.cls(); this.root.style.setProperty('--pc-dur', (SPEED[this.o.speed] ?? 240) + 'ms');
      if (this.boardEl) this.boardEl.classList.toggle('blind', !!this.o.blind);
      if (this.b3) this.b3.restyle();
    }
    place(el, sq) { const [x, y] = xy(sq, this.o.orientation); const t = `translate(${x * 100}%,${y * 100}%)`; el.style.transform = t; el.style.setProperty('--t', t); }
    position(fen, { animate = true, last = null, check = null, mate = false } = {}) {
      this.fen = fen; this.marks.last = last; this.marks.check = check; this.marks.mate = mate;
      if (this.o.mode === '3d') { this.b3 && this.b3.position(fen, this.marks, animate); return; }
      const N = parseFen(fen); const O = Object.assign({}, this.pcs); const next = {}; const need = [];
      for (const s in N) { if (O[s] && O[s].dataset.p === N[s]) { next[s] = O[s]; delete O[s]; } else need.push(s); }
      for (const s of need) {
        let best = null, bd = 99; const [x1, y1] = xy(s, 'w');
        for (const os in O) if (O[os].dataset.p === N[s] || (last && last[1] === s && last[0] === os && O[os].dataset.p === N[s][0] + 'p')) { const [x2, y2] = xy(os, 'w'); const d = Math.abs(x1 - x2) + Math.abs(y1 - y2); if (d < bd) { bd = d; best = os; } }
        let el;
        if (best && animate) { el = O[best]; delete O[best]; if (el.dataset.p !== N[s]) { el.dataset.p = N[s]; el.innerHTML = pieceSVG(N[s][0], N[s][1]); } }
        else { el = document.createElement('div'); el.className = 'pc'; el.dataset.p = N[s]; el.innerHTML = pieceSVG(N[s][0], N[s][1]); this.layer.appendChild(el); }
        if (!animate) { el.style.transition = 'none'; requestAnimationFrame(() => el.style.transition = ''); }
        this.place(el, s); next[s] = el;
      }
      if (animate && need.length && window.FX) FX.sound(Object.keys(O).length > 0 && Object.keys(N).length < Object.keys(this.pcs).length ? 'capture' : 'move');
      for (const os in O) { const el = O[os]; if (animate) { el.classList.add('gone'); setTimeout(() => el.remove(), 260); } else el.remove(); }
      this.pcs = next; this.clearSel(); this.applyMarks();
    }
    mark(m) { Object.assign(this.marks, m); if (this.b3) this.b3.marks(this.marks); else this.applyMarks(); }
    applyMarks() {
      if (!this.sqEls) return; const m = this.marks;
      for (const s in this.sqEls) this.sqEls[s].classList.remove('last', 'chk', 'mate', 'tgt', 'hnt');
      (m.last || []).forEach(s => this.sqEls[s] && this.sqEls[s].classList.add('last'));
      if (m.check && this.sqEls[m.check]) this.sqEls[m.check].classList.add(m.mate ? 'mate' : 'chk');
      (m.target || []).forEach(s => this.sqEls[s] && this.sqEls[s].classList.add('tgt'));
      (m.hint || []).forEach(s => this.sqEls[s] && this.sqEls[s].classList.add('hnt'));
    }
    flash(sq, k) { if (this.b3) return this.b3.flash(sq, k); const e = this.sqEls && this.sqEls[sq]; if (!e) return; const c = k === 'good' ? 'good' : 'badm'; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), 1300); }
    banner(text, kind = '') { const host = this.inner; const b = document.createElement('div'); b.className = 'banner ' + kind; b.innerHTML = '<span></span>'; b.firstChild.textContent = text; host.style.position = 'relative'; host.appendChild(b); setTimeout(() => b.remove(), 2300); }
    arrows(list = []) { this.sysArrows = list; this.drawArrows(); }
    drawArrows() {
      if (this.b3) { this.b3.arrows([...this.sysArrows, ...this.userArrows]); return; } if (!this.arrowEl) return;
      const o = this.o.orientation; const col = { gold: '#EAB308', ok: '#10B981', bad: '#F87171', steel: '#38BDF8', user: '#22D3EE', userR: '#F87171', userB: '#EAB308' };
      const all = [...this.sysArrows, ...this.userArrows];
      this.arrowEl.innerHTML = '<defs>' + Object.entries(col).map(([k, c]) => `<marker id="ah-${k}" markerWidth="3.4" markerHeight="3.4" refX="1.7" refY="1.7" orient="auto"><path d="M0 0L3.4 1.7L0 3.4Z" fill="${c}"/></marker>`).join('') + '</defs>' +
        all.map(a => { const [x1, y1] = xy(a.from, o), [x2, y2] = xy(a.to, o); const c = a.color || 'gold'; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, k = (L - .4) / L;
          return `<line x1="${x1 + .5}" y1="${y1 + .5}" x2="${x1 + .5 + dx * k}" y2="${y1 + .5 + dy * k}" stroke="${col[c]}" stroke-width=".17" stroke-linecap="round" opacity="${a.op || .82}" marker-end="url(#ah-${c})"/>`; }).join('') +
        this.userRings.map(r => { const [x, y] = xy(r.sq, o); return `<circle cx="${x + .5}" cy="${y + .5}" r=".43" fill="none" stroke="${col[r.color]}" stroke-width=".08" opacity=".85"/>`; }).join('');
    }
    peek(on) { Object.values(this.pcs).forEach(e => e.classList.toggle('peek', on)); }
    clearSel() { this.sel = null; if (!this.boardEl) return; this.boardEl.querySelectorAll('.dot,.cap').forEach(e => e.remove()); Object.values(this.sqEls).forEach(e => e.classList.remove('sel')); Object.values(this.pcs).forEach(p => p.classList.remove('lift')); }
    movableColor() { return this.o.interactive && this.o.movable ? this.o.movable() : null; }
    dests(sq) { return this.o.legal ? this.o.legal(sq) : []; }
    select(sq) {
      this.clearSel(); const p = this.pcs[sq]; const c = this.movableColor(); if (!p || !c || p.dataset.p[0] !== c) return false;
      this.sel = sq; this.sqEls[sq].classList.add('sel'); p.classList.add('lift');
      if (this.o.dests) for (const m of this.dests(sq)) { const d = document.createElement('span'); d.className = this.pcs[m.to] ? 'cap' : 'dot'; this.sqEls[m.to].appendChild(d); }
      return true;
    }
    attempt(from, to) {
      const ls = this.dests(from).filter(m => m.to === to); if (!ls.length) { this.clearSel(); return false; }
      if (ls.some(m => m.promotion)) return this.promo(from, to);
      this.clearSel(); this.o.onMove && this.o.onMove(from, to); return true;
    }
    promo(from, to) {
      const color = (this.pcs[from] ? this.pcs[from].dataset.p[0] : this.movableColor()); const box = document.createElement('div'); box.className = 'promo';
      box.innerHTML = '<div>' + ['q', 'r', 'b', 'n'].map(t => `<button data-t="${t}" class="pt-${this.o.pieces}" aria-label="${NAMES[App.lang()][t]}">${pieceSVG(color, t)}</button>`).join('') + '</div>';
      this.inner.style.position = 'relative'; this.inner.appendChild(box);
      box.addEventListener('pointerdown', e => { e.stopPropagation(); const b = e.target.closest('button'); box.remove(); this.clearSel(); if (b) this.o.onMove && this.o.onMove(from, to, b.dataset.t); });
      return true;
    }
    bind() {
      const B = this.boardEl; let down = null, ghost = null, rdown = null;
      const sqAt = (x, y) => { const el = document.elementFromPoint(x, y); const s = el && el.closest && el.closest('.sq'); return s && B.contains(s) ? s.dataset.sq : null; };
      B.addEventListener('contextmenu', e => e.preventDefault());
      B.addEventListener('pointerdown', e => {
        const s = e.target.closest('.sq'); if (!s) return; const sq = s.dataset.sq;
        if (e.button === 2) { rdown = { sq, color: e.shiftKey ? 'userR' : e.altKey ? 'userB' : 'user' }; return; }
        if (e.button > 0) return;
        if (this.userArrows.length || this.userRings.length) { this.userArrows = []; this.userRings = []; this.drawArrows(); }
        if (!this.o.interactive) return;
        if (this.sel && this.sel !== sq) { const own = this.pcs[sq] && this.pcs[sq].dataset.p[0] === this.movableColor(); if (!own) { this.attempt(this.sel, sq); return; } }
        if (this.sel === sq) { this.clearSel(); return; }
        if (this.select(sq)) { down = { sq, x: e.clientX, y: e.clientY, moved: false }; B.setPointerCapture(e.pointerId); e.preventDefault(); }
      });
      B.addEventListener('pointermove', e => {
        if (!down) return;
        if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down.moved = true; const p = this.pcs[down.sq]; ghost = document.createElement('div'); ghost.className = 'dragghost ' + this.cls();
          const sz = B.getBoundingClientRect().width / 8; ghost.style.width = ghost.style.height = sz + 'px'; ghost.innerHTML = p.innerHTML; document.body.appendChild(ghost); p.classList.add('drag'); }
        if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
      });
      const end = e => {
        if (rdown && e.button === 2) { const to = sqAt(e.clientX, e.clientY) || rdown.sq; const r = rdown; rdown = null;
          if (to === r.sq) { const i = this.userRings.findIndex(x => x.sq === to); if (i >= 0) this.userRings.splice(i, 1); else this.userRings.push({ sq: to, color: r.color }); }
          else { const i = this.userArrows.findIndex(a => a.from === r.sq && a.to === to); if (i >= 0) this.userArrows.splice(i, 1); else this.userArrows.push({ from: r.sq, to, color: r.color }); }
          this.drawArrows(); return; }
        if (!down) return; const d = down; down = null;
        if (d.moved) { const p = this.pcs[d.sq]; p && p.classList.remove('drag'); ghost && ghost.remove(); ghost = null; const to = sqAt(e.clientX, e.clientY); if (to && to !== d.sq) this.attempt(d.sq, to); else this.select(d.sq); }
      };
      B.addEventListener('pointerup', end); B.addEventListener('pointercancel', () => { if (ghost) ghost.remove(); ghost = null; down = null; });
    }
    destroy() { if (this.b3) this.b3.dispose(); }
  }

  function mini(fen, { orientation = 'w', board = 'walnut', pieces = 'wood', last = null } = {}) {
    const m = parseFen(fen); const c = BOARDS[board].sq; let h = `<div class="mini th-${board} pt-${pieces}">`;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const f = orientation === 'w' ? x : 7 - x, r = orientation === 'w' ? 7 - y : y; const sq = FILES[f] + (r + 1); const p = m[sq];
      h += `<div style="background:${(f + r) % 2 === 0 ? c[1] : c[0]}">${last && last.includes(sq) ? '<i style="position:absolute;inset:0;background:var(--hl-last)"></i>' : ''}${p ? pieceSVG(p[0], p[1]) : ''}</div>`; }
    return h + '</div>';
  }
  window.ChessUI = { Board, BOARDS, PIECES, NAMES, defs, mini, pieceSVG, parseFen, SPEED };
})();
