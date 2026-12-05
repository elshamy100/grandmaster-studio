/* النواة: اللغة والاتجاه، الأيقونات، المحتوى ثنائي اللغة، القشرة، الموجّه، الإعدادات، البحث. */
(function () {
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    library: '<path d="M4 4v16M9 4v16"/><path d="m14 4.5 4.5 15.5"/><path d="M3 20h18"/>',
    swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6M16 16l4 4M19 21l2-2"/><path d="M9.5 6.5 14 2h3v3l-4.5 4.5"/><path d="m5 14 4 4M3 19l2 2"/>',
    tree: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10"/><path d="M18 10c0 4-6 3-11 8"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    games: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M8 4v5M8 13h8M8 16.5h5"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    play: '<path d="M7 4v16l13-8z"/>', flip: '<path d="M7 16V4m0 0L3 8m4-4 4 4"/><path d="M17 8v12m0 0 4-4m-4 4-4-4"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/>', vol: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', first: '<path d="m11 18-6-6 6-6M18 18l-6-6 6-6"/>', last: '<path d="m13 18 6-6-6-6M6 18l6-6-6-6"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>', plus: '<path d="M12 5v14M5 12h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18v.5"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>', pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', panel: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M15 3v18"/>', chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    crown: '<path d="M3 7.5l4.5 4L12 4.5l4.5 7L21 7.5l-2 11.5H5z"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>', upload: '<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>', mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/>', more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
  };
  const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => (window.Store && Store.s.settings.lang) || 'ar';
  const L = (ar, en) => lang() === 'en' ? en : ar;
  const LAT = /(?:\.\.\.|…)?[A-Za-z0-9][A-Za-z0-9.+#=\-–…]*(?:\s+(?:\.\.\.|…)?[A-Za-z0-9][A-Za-z0-9.+#=\-–…]*)*/g;
  const rich = s => lang() === 'en' ? esc(s) : esc(s).replace(LAT, m => `<bdi dir="ltr">${m}</bdi>`);
  const san = s => `<bdi class="san" dir="ltr">${esc(s)}</bdi>`;
  const pct = v => v == null ? '—' : '⁦' + Math.round(v * 100) + '%⁩';
  const secs = ms => ms == null ? '—' : (ms / 1000).toFixed(1) + L(' ث', 's');
  const MONTHS = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  const DAYS = { ar: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
  const fmtDate = t => { const d = new Date(t); return lang() === 'en' ? `${MONTHS.en[d.getMonth()]} ${d.getDate()}` : `${d.getDate()} ${MONTHS.ar[d.getMonth()]}`; };
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return L('الآن', 'now'); if (m < 60) return L(`قبل ${m} د`, `${m}m ago`); const h = Math.round(m / 60); if (h < 24) return L(`قبل ${h} س`, `${h}h ago`); const d = Math.round(h / 24); return d === 1 ? L('أمس', 'yesterday') : L(`قبل ${d} أيام`, `${d}d ago`); };

  /* المحتوى ثنائي اللغة */
  const EN = () => window.ACADEMY_EN || {};
  const D = {
    name: o => L(o.name, o.en), other: o => L(o.en, o.name),
    f: (o, k) => (lang() === 'en' && EN()[o.id] && EN()[o.id][k]) || o[k],
    ln: (o, l) => (lang() === 'en' && EN()[o.id]?.lines[l.id]?.name) || l.name,
    note: (o, l, p) => { const e = lang() === 'en' && EN()[o.id]?.lines[l.id]?.notes; return (e ? e[p] : l.notes && l.notes[p]) || null; },
    pz: (p, k) => (lang() === 'en' && window.PUZZLES_EN?.[p.id]?.[k]) || p[k],
    kind: (o, l) => l.kind || (o.lines[0] === l ? 'main' : 'alt'),
    CAT: { open: ['الافتتاحيات المفتوحة', 'Open Games', '1.e4 e5: تطوير سريع وصراع مباشر على المركز.', '1.e4 e5: fast development and a direct fight for the centre.'], semi: ['شبه المفتوحة', 'Semi-Open Games', 'ردود غير متماثلة على 1.e4 تمنح الأسود لعبًا مضادًا.', 'Asymmetrical replies to 1.e4 that give Black counterplay.'], closed: ['المغلقة', 'Closed Games', '1.d4 d5 وأنظمة بناء هادئة وخطط استراتيجية.', '1.d4 d5 and calm set-ups with strategic plans.'], indian: ['الدفاعات الهندية', 'Indian Defenses', '1.d4 Nf6: فيانكيتو وضربات متأخرة للمركز.', '1.d4 Nf6: fianchettos and delayed central strikes.'], flank: ['افتتاحيات الجناح', 'Flank Openings', 'السيطرة على المركز من الأطراف.', 'Controlling the centre from the wings.'] },
    STYLE: { attacking: ['هجومي', 'Attacking'], positional: ['موضعي', 'Positional'], sharp: ['حاد', 'Sharp'], solid: ['صلب', 'Solid'], system: ['نظام ثابت', 'System'], flexible: ['مرن', 'Flexible'] },
    KIND: { main: ['الخط الرئيسي', 'Main line'], critical: ['تفريعة حرجة', 'Critical'], alt: ['بديل', 'Alternative'], trap: ['فخ للخصم', 'Trap'], mistake: ['خطأ شائع', 'Mistake'], resp: ['رد شائع', 'Common response'], mine: ['🍳 من اختراعي', '🍳 My idea'] },
    PCAT: { fork: ['الشوكة', 'Fork'], pin: ['التثبيت', 'Pin'], skewer: ['السيخ', 'Skewer'], discovered: ['الهجوم المكشوف', 'Discovered Attack'], double: ['الهجوم المزدوج', 'Double Attack'], mate: ['أنماط المات', 'Checkmate Patterns'], defense: ['التكتيك الدفاعي', 'Defensive Tactics'] },
    LEVEL: [null, ['مبتدئ', 'Beginner'], ['متوسط', 'Intermediate'], ['متقدم', 'Advanced']], SIDE: { w: ['بالأبيض', 'White'], b: ['بالأسود', 'Black'] }
  };
  const T2 = a => a ? L(a[0], a[1]) : '';

  function describe(m, g) {
    const N = ChessUI.NAMES[lang()]; let t;
    if (m.flags.includes('k')) t = L('تبييت قصير: الملك بيستخبى في الركن والطابية بتدخل اللعب.', 'Short castling: the king is safe and the rook enters play.');
    else if (m.flags.includes('q')) t = L('تبييت طويل: الملك بيروح ناحية الوزير والطابية بتقعد على العمود d.', 'Long castling: the king goes queenside and the rook reaches the d-file.');
    else if (m.captured) t = L(`ال${N[m.piece]} بياخد ال${N[m.captured]} اللي على ${m.to}.`, `The ${N[m.piece]} captures the ${N[m.captured]} on ${m.to}.`);
    else if (m.piece === 'p' && 'de'.includes(m.to[0])) t = L(`بيدق في النص بياخد مساحة على ${m.to}.`, `A central pawn claims space on ${m.to}.`);
    else if (m.piece === 'p') t = L(`البيدق بيتقدم لـ ${m.to}.`, `Pawn advance to ${m.to}.`);
    else if ((m.piece === 'n' || m.piece === 'b') && /[18]/.test(m.from[1])) t = L(`بنطلّع ال${N[m.piece]} على ${m.to}، تطوير طبيعي.`, `Develops the ${N[m.piece]} to ${m.to}.`);
    else t = L(`ال${N[m.piece]} بيتحرك لـ ${m.to}.`, `The ${N[m.piece]} moves to ${m.to}.`);
    if (g && g.in_checkmate()) t += L(' وكش مات!', ' Checkmate.'); else if (m.san.includes('+')) t += L(' وكمان كش.', ' With check.');
    return t;
  }
  function ring(v, size = 84, sw = 7, label = '', sub = '', color = 'var(--acc)') {
    const r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - (v || 0));
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${off}"/></svg><div class="l"><div><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</div></div></div>`;
  }
  const animateRings = root => requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll('.ring circle[data-off]').forEach(c => c.style.strokeDashoffset = c.dataset.off)));
  const diff = n => `<span class="diff" title="${T2(D.LEVEL[n])}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function toast(t) { const w = document.querySelector('.toasts'); if (!w) return; const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; w.appendChild(e); setTimeout(() => e.remove(), 3200); }
  function moveList(mv, cur, marks = {}) { let h = ''; for (let i = 0; i < mv.length; i += 2) { h += `<span class="n">${i / 2 + 1}.</span>`; for (const j of [i, i + 1]) h += j < mv.length ? `<button data-ply="${j}" class="${j === cur ? 'cur' : ''} ${marks[j] || ''}">${esc(mv[j])}</button>` : '<span></span>'; } return h; }
  const numbered = mv => (Array.isArray(mv) ? mv : mv.split(' ')).map((m, i) => (i % 2 === 0 ? (i / 2 + 1) + '.' : '') + m).join(' ');
  const finalGame = moves => { const g = new Chess(); (Array.isArray(moves) ? moves : moves.split(' ')).forEach(m => m && g.move(m)); return g; };
  const checkSq = g => { if (!g.in_check()) return null; const t = g.turn(), b = g.board(); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === 'k' && p.color === t) return 'abcdefgh'[f] + (8 - r); } return null; };
  const legalFor = g => sq => g.moves({ square: sq, verbose: true }).map(m => ({ to: m.to, promotion: m.promotion }));
  const posMarks = (g, m) => ({ last: m ? [m.from, m.to] : null, check: checkSq(g), mate: g.in_checkmate() });
  const lite = () => { const s = Store.s.settings.lite; if (s != null) return s; return innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4 || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  const boardOpts = (x = {}) => { const s = Store.s.settings; return Object.assign({ board: s.board, pieces: s.pieces, speed: s.speed, coords: s.coords, dests: s.dests, mode: s.view3d && !lite() ? '3d' : '2d' }, x); };
  const evalV = () => `<div class="evalv" title="${L('تقييم المحرك', 'Engine evaluation')}"><i style="height:50%"></i></div>`;
  const setEval = (el, cpW) => { if (!el) return; const v = Math.max(-1000, Math.min(1000, cpW)); const h = 50 + 50 * (2 / (1 + Math.exp(-.004 * v)) - 1); const i = el.querySelector('i'); if (el.classList.contains('evalh')) i.style.width = h + '%'; else i.style.height = h + '%'; el.title = Engine.fmt(cpW); };

  /* ───────── الموجّه والقشرة ───────── */
  const NAV = [['overview', 'home', 'نظرة عامة', 'Overview'], ['academy', 'library', 'أكاديمية الافتتاحيات', 'Opening Academy'], ['arena', 'swords', 'ساحة التدريب', 'Training Arena'], ['explorer', 'tree', 'مستكشف التفريعات', 'Variation Explorer'], ['tactics', 'flask', 'مختبر التكتيك', 'Tactical Lab'], ['play', 'trophy', 'العب 🎮', 'Play 🎮'], ['coach', 'spark', 'المدرب الذكي', 'AI Grandmaster'], ['games', 'games', 'مبارياتي', 'My Games'], ['performance', 'chart', 'مركز الأداء', 'Performance Center']];
  const ALIAS = { training: 'arena', mastery: 'performance', calendar: 'performance', analysis: 'games', repertoire: 'academy', opening: 'opening' };
  const App = { views: {}, cleanup: null, pending: null, cap: {}, ctx: null };
  App.go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
  function route() {
    let h = (location.hash || '#overview').slice(1); if (h === 'prefs' || h === 'settings') { settings(); h = 'overview'; }
    const [n0, ...rest] = h.split('-'); const param = rest.join('-'); const name = ALIAS[n0] || n0; const view = App.views[name] ? name : 'overview';
    if (App.cleanup) { try { App.cleanup(); } catch (e) {} App.cleanup = null; }
    if (App.boards) App.boards.forEach(b => b.destroy()); App.boards = [];
    window.Engine && Engine.stop(); App.ctx = null;
    const navName = view === 'opening' ? 'academy' : view; App.cur = view;
    document.querySelectorAll('[data-v]').forEach(a => a.dataset.v === navName ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const at = document.querySelector('.tabs [aria-current]'); if (at) { const t = at.parentElement; t.scrollTo({ left: at.offsetLeft - (t.clientWidth - at.offsetWidth) / 2, behavior: 'smooth' }); }
    const t = NAV.find(n => n[0] === navName); document.querySelector('.crumb').textContent = t ? L(t[2], t[3]) : '';
    document.title = (t ? L(t[2], t[3]) + ' · ' : '') + 'GRANDIQ';
    const el = document.getElementById('view'); el.innerHTML = ''; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    App.tok = (App.tok || 0) + 1; const tk = App.tok; App.live = () => App.tok === tk;
    const r = App.views[view](el, param); App.cleanup = typeof r === 'function' ? r : null; animateRings(el); scrollTo({ top: 0 });
    window.Coach && Coach.refreshCtx();
  }
  App.route = route;
  App.board = (host, o) => { const b = new ChessUI.Board(host, boardOpts(o)); (App.boards = App.boards || []).push(b); return b; };
  App.setCtx = c => { App.ctx = c; window.Coach && Coach.refreshCtx(); };

  function shell() {
    const s = Store.s.settings;
    document.getElementById('app').className = 'app';
    document.getElementById('app').innerHTML = `
    <div class="main">
      <div class="chrome">
        <header class="top">
          <a class="logo" href="#overview" aria-label="GRANDIQ"><img class="logo-mark" src="brand/emblem-96.png" width="38" height="38" alt=""><div><b class="wordmark">GRAND<span>IQ</span></b><small>${L('فكّر أبعد من الرقعة', 'Think beyond the board')}</small></div></a>
          <button class="search" id="searchBtn">${icon('search')}<span class="lbl">${L('ابحث: افتتاحية، تفريعة، لغز', 'Search openings, lines, puzzles')}</span><kbd>Ctrl K</kbd></button>
          <button class="ib lang" id="langBtn" aria-label="${L('English', 'العربية')}">${L('EN', 'ع')}</button>
          <button class="ib" id="themeBtn" aria-label="${L('المظهر', 'Theme')}"></button>
          <button class="xpchip" id="xpChip"></button>
          <button class="ib" id="bellBtn" aria-label="${L('الإشعارات', 'Notifications')}">${icon('bell')}<i class="dot" id="bellDot" hidden></i></button>
          <button class="ib" id="setBtn" aria-label="${L('الإعدادات', 'Settings')}">${icon('gear')}</button>
          <button class="coach-btn" id="coachBtn" aria-pressed="false">${icon('spark')}<span>${L('المدرب', 'Coach')}</span></button>
          <button class="avatar" id="avatarBtn" aria-label="${L('الإعدادات والملف', 'Profile & settings')}"><i class="syncdot" id="syncDot"></i></button>
        </header>
        <nav class="tabs" aria-label="${L('التنقل', 'Navigation')}">${NAV.map(n => `<a href="#${n[0]}" data-v="${n[0]}">${icon(n[1])}<span>${L(n[2], n[3])}</span>${n[0] === 'arena' ? '<b class="cnt" id="dueCnt" hidden></b>' : ''}</a>`).join('')}</nav>
      </div>
      <div class="crumb" hidden></div>
      <main class="view" id="view" tabindex="-1"></main>
    </div>
    <aside class="drawer" id="drawer" aria-label="${L('المدرب الذكي', 'AI Grandmaster')}"></aside>
    <div class="coachfloat" id="coachFloat"></div>
    <div class="toasts" aria-live="polite"></div>`;
    const $ = id => document.getElementById(id);
    $('searchBtn').onclick = palette; $('setBtn').onclick = settings; $('avatarBtn').onclick = settings; $('bellBtn').onclick = notifications;
    $('themeBtn').onclick = () => setLook(document.documentElement.dataset.look === 'light' ? 'dark' : 'light');
    $('langBtn').onclick = () => setLang(lang() === 'ar' ? 'en' : 'ar');
    $('coachBtn').onclick = () => Coach.toggle(); $('xpChip').onclick = () => App.go('performance');
    Coach.mountFloat($('coachFloat'));
    Coach.mountDrawer($('drawer'));
    refreshShell();
  }
  function refreshShell() {
    const s = Store.s.settings; const av = document.getElementById('avatarBtn'); if (!av) return;
    av.innerHTML = (s.name ? esc(s.name.trim()[0]) : '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>') + '<i class="syncdot" id="syncDot"></i>';
    const due = Store.dueCount(); const c = document.getElementById('dueCnt'); if (c) { c.hidden = !due; c.textContent = due; }
    document.getElementById('bellDot').hidden = !(Store.s.notes.some(n => !n.read) || due > 0);
    const dot = document.getElementById('syncDot'); dot.classList.toggle('on', !!(Store.db && Store.synced));
    av.title = Store.db ? (Store.synced ? L('متزامن مع حسابك', 'Synced to your account') : L('جارٍ الحفظ…', 'Saving…')) : L('محفوظ على هذا الجهاز', 'Saved on this device');
    window.FX && FX.chip();
    document.getElementById('themeBtn').innerHTML = icon(document.documentElement.dataset.look === 'light' ? 'moon' : 'sun');
  }
  App.refreshShell = refreshShell;
  function applyLook() {
    const s = Store.s.settings; let look = s.look; if (look === 'system') look = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const H = document.documentElement; H.dataset.look = look; window.App && App.Scenes && App.Scenes.apply(); H.dataset.motion = s.motion; H.lang = s.lang; H.dir = s.lang === 'en' ? 'ltr' : 'rtl'; H.style.setProperty('--dir', H.dir);
  }
  function setLook(l) { Store.s.settings.look = l; applyLook(); Store.save(); refreshShell(); }
  function setLang(l) { Store.s.settings.lang = l; applyLook(); Store.save(); shell(); route(); }
  Object.assign(App, { setLook, setLang, applyLook });

  /* ───────── حوارات ───────── */
  function overlay(inner) { const o = document.createElement('div'); o.className = 'overlay'; o.innerHTML = inner; document.body.appendChild(o);
    const close = () => { o.remove(); document.removeEventListener('keydown', k); }; const k = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', k); o.addEventListener('pointerdown', e => { if (e.target === o) close(); }); o.querySelectorAll('[data-close]').forEach(b => b.onclick = close); return { el: o, close }; }
  App.overlay = overlay;
  const dlg = (title, body) => overlay(`<div class="dialog" role="dialog" aria-label="${esc(title)}"><div class="dh"><b>${esc(title)}</b><button class="ib" data-close style="margin-inline-start:auto" aria-label="${L('إغلاق', 'Close')}">${icon('x')}</button></div><div class="db">${body}</div></div>`);
  App.dlg = dlg;
  function palette() {
    const items = [];
    NAV.forEach(n => items.push({ t: L(n[2], n[3]), s: L('صفحة', 'Page'), ic: n[1], go: () => App.go(n[0]) }));
    ACADEMY.openings.forEach(o => { items.push({ t: D.name(o), s: D.other(o) + ' · ' + o.eco, ic: 'library', go: () => App.go('opening-' + o.id) });
      Store.lines(o).forEach(l => items.push({ t: L('تدريب: ', 'Train: ') + D.ln(o, l), s: D.name(o), ic: 'swords', go: () => { App.pending = { o: o.id, l: l.id, mode: 'recall' }; App.go('arena'); } })); });
    ACADEMY.puzzles.forEach(p => items.push({ t: D.pz(p, 'theme'), s: T2(D.PCAT[p.cat]), ic: 'flask', go: () => { App.pending = { puzzle: p.id }; App.go('tactics'); } }));
    items.push({ t: L('الإعدادات', 'Settings'), s: L('إجراء', 'Action'), ic: 'gear', go: settings });
    const { el, close } = overlay(`<div class="dialog palette" role="dialog"><input placeholder="${L('اكتب للبحث…', 'Type to search…')}" aria-label="${L('بحث', 'Search')}"><ul role="listbox"></ul></div>`);
    const inp = el.querySelector('input'), ul = el.querySelector('ul'); let sel = 0, cur = [];
    const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const draw = () => { const q = norm(inp.value.trim()); cur = items.filter(i => !q || norm(i.t + ' ' + i.s).includes(q)).slice(0, 40); sel = Math.max(0, Math.min(sel, cur.length - 1));
      ul.innerHTML = cur.length ? cur.map((i, n) => `<li><button role="option" aria-selected="${n === sel}" data-n="${n}">${icon(i.ic)}<span>${esc(i.t)}</span><small>${esc(i.s)}</small></button></li>`).join('') : `<li class="empty" style="padding:14px">${L('لا نتائج', 'No results')}</li>`; };
    inp.oninput = () => { sel = 0; draw(); };
    inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(cur.length - 1, sel + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } if (e.key === 'Enter' && cur[sel]) { close(); cur[sel].go(); } };
    ul.onclick = e => { const b = e.target.closest('button'); if (b) { close(); cur[+b.dataset.n].go(); } };
    draw(); inp.focus();
  }
  App.palette = palette;
  function more() {
    const { el, close } = dlg(L('كل الأقسام', 'All sections'), `<div class="nav">${NAV.map(n => `<a href="#${n[0]}" data-v="${n[0]}">${icon(n[1])}<span>${L(n[2], n[3])}</span></a>`).join('')}<a href="#" id="mSet">${icon('gear')}<span>${L('الإعدادات', 'Settings')}</span></a><a href="#" id="mLang">${icon('library')}<span>${L('English', 'العربية')}</span></a></div>`);
    el.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => close()));
    el.querySelector('#mSet').onclick = e => { e.preventDefault(); settings(); }; el.querySelector('#mLang').onclick = e => { e.preventDefault(); setLang(lang() === 'ar' ? 'en' : 'ar'); };
  }
  function notifications() {
    const due = Store.dueCount(); const list = []; if (due) list.push({ text: L(`لديك ${due} نقلة مستحقة للمراجعة.`, `You have ${due} moves due for review.`), act: true });
    Store.s.notes.forEach(n => list.push(n));
    const { el, close } = dlg(L('الإشعارات', 'Notifications'), list.length ? list.map(n => `<div class="row"><span class="ico">${icon(n.act ? 'clock' : 'trophy')}</span><div><div>${esc(n.text)}</div>${n.t ? `<small class="muted">${ago(n.t)}</small>` : ''}</div>${n.act ? `<button class="btn s end" data-go>${L('راجع الآن', 'Review now')}</button>` : ''}</div>`).join('') : `<p class="empty">${L('لا إشعارات بعد. ستظهر هنا مواعيد المراجعة وإنجازاتك.', 'Nothing yet. Reviews due and achievements will appear here.')}</p>`);
    el.onclick = e => { if (e.target.closest('[data-go]')) { close(); App.pending = { auto: true, mode: 'recall' }; App.go('arena'); } };
    Store.s.notes.forEach(n => n.read = true); Store.save();
  }
  function settings() {
    const s = Store.s.settings; const B = ChessUI.BOARDS, P = ChessUI.PIECES;
    const sw = (k, t, sub) => `<div class="set"><div>${t}<small>${sub}</small></div><button class="switch" role="switch" aria-checked="${!!s[k]}" data-k="${k}" aria-label="${t}"></button></div>`;
    const seg = (k, opts) => `<div class="seg" data-seg="${k}">${opts.map(([v, t]) => `<button data-v="${v}" aria-pressed="${String(s[k]) === String(v)}">${t}</button>`).join('')}</div>`;
    const { el, close } = dlg(L('الإعدادات', 'Settings'), `
      <h3 style="margin-bottom:10px">${L('الملف الشخصي', 'Profile')}</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="sm muted">${L('الاسم', 'Name')}<input class="input" id="sName" value="${esc(s.name)}" maxlength="30"></label><label class="sm muted">${L('هدف النقلات اليومي', 'Daily move goal')}<input class="input num" id="sGoal" type="number" min="5" max="200" value="${s.goal}"></label></div>
      <h3 style="margin:22px 0 10px">${L('اللغة والمظهر', 'Language & appearance')}</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${seg('lang', [['ar', 'العربية'], ['en', 'English']])}${seg('look', [['dark', L('داكن', 'Dark')], ['light', L('عاجي فاتح', 'Ivory light')], ['system', L('حسب الجهاز', 'System')]])}</div>
      <h3 style="margin:22px 0 10px">${L('الرقعة', 'Board')}</h3>
      <div class="swatches" data-pick="board">${Object.entries(B).map(([k, v]) => `<button class="swatch" data-v="${k}" aria-pressed="${s.board === k}"><div class="sq4"><i style="background:${v.sq[0]}"></i><i style="background:${v.sq[1]}"></i><i style="background:${v.sq[1]}"></i><i style="background:${v.sq[0]}"></i></div>${L(v.ar, v.en)}</button>`).join('')}</div>
      <h3 style="margin:18px 0 10px">${L('القطع', 'Pieces')}</h3>
      <div class="swatches" data-pick="pieces">${Object.entries(P).map(([k, v]) => `<button class="swatch pt-${k}" data-v="${k}" aria-pressed="${s.pieces === k}"><div style="display:flex;gap:2px;background:${B[s.board].sq[0]};border-radius:6px;padding:4px">${ChessUI.pieceSVG('w', 'n')}${ChessUI.pieceSVG('b', 'n')}</div>${L(v.ar, v.en)}</button>`).join('')}</div>
      <div class="set" style="margin-top:8px"><div>${L('سرعة حركة القطع', 'Piece animation speed')}</div>${seg('speed', [['slow', L('بطيئة', 'Slow')], ['normal', L('عادية', 'Normal')], ['fast', L('سريعة', 'Fast')], ['off', L('فورية', 'Instant')]])}</div>
      <h3 style="margin:18px 0 10px">${L('المشهد (للعرض الثلاثي الأبعاد)', 'Scene (for the 3D view)')}</h3>
      <div class="swatches" data-scene>${Object.entries(App.Scenes.SCENES).map(([k, v]) => { const ok = App.Scenes.unlocked(k); return `<button class="swatch scn scn-${k}" data-v="${k}" aria-pressed="${App.Scenes.cur() === k}" ${ok ? '' : 'disabled'}><div class="scbg">${ok ? v.emoji : '🔒'}</div>${L(v.ar, v.en)}${ok ? '' : `<small class="muted" style="display:block">${L('مستوى', 'Level')} ${v.lvl}</small>`}</button>`; }).join('')}</div>
      ${sw('ambience', L('🎶 أصوات الجو', '🎶 Ambient sounds'), L('صوت خلفية هادي حسب المشهد', 'Gentle background sound for the scene'))}
      ${sw('coords', L('الإحداثيات', 'Coordinates'), L('حروف وأرقام على حواف الرقعة', 'Files and ranks on the board edge'))}
      ${sw('dests', L('إظهار النقلات القانونية', 'Show legal moves'), L('نقاط على المربعات المتاحة', 'Dots on available squares'))}
      ${sw('view3d', L('العرض ثلاثي الأبعاد افتراضيًا', '3D view by default'), L('يتطلب جهازًا قويًا؛ يمكن تبديله من أدوات الرقعة', 'Needs a capable device; toggle from the board tools'))}
      <div class="set"><div>${L('الوضع الخفيف', 'Lite mode')}<small>${L('يوقف المشاهد ثلاثية الأبعاد للأجهزة الضعيفة. تلقائي حسب الجهاز ما لم تختر.', 'Turns off 3D scenes for weaker devices. Automatic unless you choose.')}</small></div>${seg('lite', [['null', L('تلقائي', 'Auto')], ['true', L('تشغيل', 'On')], ['false', L('إيقاف', 'Off')]])}</div>
      <div class="set"><div>${L('الحركة في الواجهة', 'Interface motion')}</div>${seg('motion', [['on', L('عادية', 'On')], ['off', L('مخفضة', 'Reduced')]])}</div>
      <h3 style="margin:22px 0 10px">${L('المحرك والمدرب', 'Engine & coach')}</h3>
      ${sw('engine', 'Stockfish', L('تحليل وتقييم على جهازك', 'Analysis and evaluation on your device'))}
      ${sw('sounds', L('🔊 أصوات النقلات والاحتفالات', '🔊 Move and celebration sounds'), L('أصوات خفيفة للنقل والأخذ والنجاح', 'Soft sounds for moves, captures and wins'))}
      ${sw('coachFloat', L('المدرب على جنب الشاشة', 'Coach on the side of the screen'), L('يوسف يظهر في الركن ويعلّق على نقلاتك', 'Youssef appears in the corner and reacts to your moves'))}
      <div class="set" style="align-items:flex-start"><div>🎙️ ${L('صوت يوسف', "Youssef's voice")}<small id="vNow"></small></div><button class="btn s" id="vTest">🔊 ${L('جرّب صوت يوسف', 'Test the voice')}</button></div>
      ${App.lang() === 'en' ? '' : `<div class="set" style="align-items:flex-start"><div>📥 ${L('صوت يوسف جوه التطبيق', "Youssef's voice inside the app")}<small id="vpInfo">${L('كل درس بيتسجّل بصوت Gemini المصري مرة واحدة ويتحفظ على جهازك، وبعدها يشتغل من غير نت ومن غير مفتاح.', 'Each lesson is recorded once and saved on this device.')}</small><small id="vpProg"></small></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn s pri" id="vpGo">📥 ${L('سجّل كل الدروس', 'Record all lessons')}</button><button class="btn s" id="vpDel">${L('امسح', 'Clear')}</button></div></div>`}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:4px 0 8px">
        <label class="sm muted">${L('مصدر الصوت', 'Voice source')}<select class="input" id="vEng">${[['auto', L('تلقائي (المصري الأول)', 'Auto (Egyptian first)')], ['device', L('صوت الجهاز بس', 'Device voice only')]].map(([v, t]) => `<option value="${v}" ${(s.voiceEngine || 'auto') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="sm muted">${L('صوت Gemini', 'Gemini voice')}<select class="input" id="vG">${[['Puck', L('شاب متحمس', 'Upbeat young')], ['Orus', L('شاب هادي', 'Calm young')], ['Charon', L('رخيم وواثق', 'Deep, confident')], ['Fenrir', L('حماسي', 'Excitable')]].map(([v, t]) => `<option value="${v}" ${(s.gVoice || 'Puck') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="sm muted">${L('صوت الجهاز', 'Device voice')}<select class="input" id="vW"><option value="">${L('تلقائي', 'Auto')}</option></select></label>
        ${App.cap.tts ? `<label class="sm muted">${L('صوت Claude', 'Claude voice')}<select class="input" id="sVoice">${[['buttery', L('دافئ', 'Warm')], ['airy', L('خفيف', 'Airy')], ['glassy', L('واضح', 'Clear')], ['rounded', L('عميق', 'Deep')]].map(([v, t]) => `<option value="${v}" ${s.voice === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}
      </div>
      <p class="xs muted">${L('🇪🇬 عشان صوت مصري بجد: حط مفتاح Gemini تحت (مجاني)، أو استخدم متصفح Edge (فيه صوتين مصريين: شاكر وسلمى). جوه Claude بيستخدم صوت Claude.', '🇪🇬 For a truly Egyptian voice: add a Gemini key below, or use the Edge browser (it has Egyptian voices Shakir and Salma). Inside Claude, the Claude voice is used.')}</p>
      <h3 style="margin:22px 0 6px">${L('المدرب خارج Claude + صوته المصري (Gemini)', 'Coach outside Claude + Egyptian voice (Gemini)')}</h3>
      <p class="sm muted" style="margin-bottom:10px">${L('داخل Claude يرد يوسف تلقائيًا. في تطبيق الموبايل أو المتصفح العادي ضع مفتاح Gemini مجانيًا من', 'Inside Claude the coach replies on its own. In the mobile app or a normal browser, add a free Gemini key from')} <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--steel)">aistudio.google.com/apikey</a>. ${L('يُحفظ المفتاح على هذا الجهاز فقط ولا يدخل النسخة الاحتياطية. في الخطة المجانية قد تستخدم Google المحادثات لتحسين خدماتها.', 'The key stays on this device only and is not included in backups. On the free tier Google may use conversations to improve its products.')}</p>
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:10px"><label class="sm muted">${L('مفاتيح Gemini API (كل مفتاح في سطر)', 'Gemini API keys (one per line)')}<textarea class="input" id="gKey" dir="ltr" autocomplete="off" spellcheck="false" rows="3" placeholder="AIza…&#10;AIza…" style="font-family:monospace;font-size:12px;-webkit-text-security:disc">${esc(App.Gemini ? App.Gemini.keys().join('\n') : '')}</textarea></label><label class="sm muted">${L('الموديل (اختياري)', 'Model (optional)')}<input class="input" id="gModel" dir="ltr" placeholder="${App.Gemini ? App.Gemini.DEF : ''}" value="${esc(App.Gemini ? App.Gemini.raw() : '')}"></label></div>
      <div class="tags" style="margin-top:10px;align-items:center"><button class="btn s" id="gSave">${icon('check')} ${L('احفظ واختبر', 'Save & test')}</button><button class="btn s ghost" id="gClear">${L('امسح المفتاح', 'Remove key')}</button><span class="sm" id="gSt"></span></div>
      <p class="xs muted" style="margin-top:8px">${L('🔁 لو حطيت أكتر من مفتاح، لما حصة واحد تخلص التطبيق بيكمّل بالي بعده لوحده، وبيرجع للأول لما الحصة تتجدد. كل مفتاح لازم يكون من مشروع Google مختلف، لأن الحصة محسوبة على المشروع مش على المفتاح.', '🔁 With several keys, when one runs out the app moves to the next automatically. Each key must come from a different Google project: the quota is per project.')} <span id="gKs"></span></p>
      <h3 style="margin:22px 0 6px">${L('مفتاح Claude API (اختياري)', 'Claude API key (optional)')}</h3>
      <p class="sm muted" style="margin-bottom:10px">${L('شرح أذكى وبمصري أظبط في الدروس وفي الشات. مدفوع على قد استخدامك (مفيش خطة مجانية)، والصوت برضه بيفضل من Gemini. لو مفتاح Claude وقف لأي سبب، التطبيق بيرجع لـ Gemini لوحده. هات المفتاح من', 'Smarter lessons and chat. Paid per use (no free tier); the voice still comes from Gemini. If Claude fails, the app falls back to Gemini. Get a key at')} <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener" style="color:var(--steel)">console.anthropic.com</a>.</p>
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:10px"><label class="sm muted">${L('مفتاح Claude API', 'Claude API key')}<input class="input" id="cKey" type="password" dir="ltr" autocomplete="off" placeholder="sk-ant-…" value="${esc(App.Claude ? App.Claude.key() : '')}"></label><label class="sm muted">${L('الموديل', 'Model')}<select class="input" id="cModel">${[['claude-sonnet-5-5', L('Sonnet (أحسن شرح)', 'Sonnet (best)')], ['claude-haiku-5-5', L('Haiku (أرخص وأسرع)', 'Haiku (cheaper)')]].map(([v, t]) => `<option value="${v}" ${(App.Claude && App.Claude.model()) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <div class="tags" style="margin-top:10px;align-items:center"><button class="btn s" id="cSave">${icon('check')} ${L('احفظ واختبر', 'Save & test')}</button><button class="btn s ghost" id="cClear">${L('امسح المفتاح', 'Remove key')}</button><span class="sm" id="cSt"></span></div>
      <h3 style="margin:22px 0 10px">${L('بياناتك', 'Your data')}</h3>
      <p class="sm muted">${L(`${Object.keys(Store.s.srs).length} نقلة في جدول المراجعة · ${Store.ev.length} حدث مسجّل · ${Store.s.games.length} مباراة`, `${Object.keys(Store.s.srs).length} moves scheduled · ${Store.ev.length} events · ${Store.s.games.length} games`)}</p>
      <div class="set"><div>${L('الإصدار', 'Version')}<small class="num" dir="ltr">build ${(window.APP_BUILD || {}).n || 0} · ${(window.APP_BUILD || {}).sha || ''}</small></div><button class="btn s" id="sUpd">🔄 ${L('دوّر على تحديث', 'Check for updates')}</button></div>
      <div class="tags" style="margin-top:10px"><button class="btn s" id="sExp">${icon('copy')} ${L('انسخ نسخة احتياطية', 'Copy backup')}</button><button class="btn s" id="sImp">${icon('upload')} ${L('استعادة', 'Restore')}</button><button class="btn s ghost" id="sReset" style="color:var(--bad)">${icon('trash')} ${L('مسح التقدم', 'Reset progress')}</button></div>`);
    const save = (re) => { Store.save(); if (re) { applyLook(); route(); } refreshShell(); };
    el.querySelector('#sName').oninput = e => { s.name = e.target.value.trim(); save(); };
    el.querySelector('#sGoal').onchange = e => { s.goal = Math.max(5, Math.min(200, +e.target.value || 20)); save(); };
    el.querySelectorAll('[data-seg]').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = g.dataset.seg; let v = b.dataset.v; if (v === 'null') v = null; else if (v === 'true') v = true; else if (v === 'false') v = false;
      s[k] = v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (k === 'lang') { close(); setLang(v); return; } if (k === 'look') { setLook(v); return; } save(true); });
    el.querySelectorAll('[data-pick]').forEach(g => g.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; s[g.dataset.pick] = b.dataset.v; g.querySelectorAll('.swatch').forEach(x => x.setAttribute('aria-pressed', x === b)); save(true); });
    el.querySelectorAll('.switch[data-k]').forEach(b => b.onclick = () => { s[b.dataset.k] = !s[b.dataset.k]; b.setAttribute('aria-checked', s[b.dataset.k]); if (b.dataset.k === 'ambience') { s.ambience ? App.Scenes.start() : App.Scenes.stop(); } save(true); });
    el.querySelector('[data-scene]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; s.scene = b.dataset.v; el.querySelectorAll('[data-scene] .swatch').forEach(x => x.setAttribute('aria-pressed', x === b)); App.Scenes.apply(); if (s.ambience) { App.Scenes.stop(); App.Scenes.start(); } save(true); };
    const sv = el.querySelector('#sVoice'); if (sv) sv.onchange = e => { s.voice = e.target.value; save(); };
    const vNow = () => { el.querySelector('#vNow').textContent = App.Voice ? App.Voice.describe(App.lang() === 'en' ? 'en' : 'ar') : ''; };
    const fillW = () => { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices().filter(v => /^ar/i.test(v.lang)).sort((a, b) => (/EG/i.test(b.lang) ? 1 : 0) - (/EG/i.test(a.lang) ? 1 : 0)); const w = el.querySelector('#vW');
      w.innerHTML = `<option value="">${L('تلقائي', 'Auto')}</option>` + vs.map(v => `<option value="${esc(v.name)}" ${s.webVoice === v.name ? 'selected' : ''}>${/EG/i.test(v.lang) ? '🇪🇬 ' : ''}${esc(v.name)}</option>`).join(''); vNow(); };
    fillW(); if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = fillW;
    el.querySelector('#vEng').onchange = e => { s.voiceEngine = e.target.value; save(); vNow(); };
    el.querySelector('#vG').onchange = e => { s.gVoice = e.target.value; save(); };
    el.querySelector('#vW').onchange = e => { s.webVoice = e.target.value; save(); vNow(); };
    const vp = el.querySelector('#vpGo');
    if (vp) { const prog = el.querySelector('#vpProg'); const all = () => ACADEMY.openings.flatMap(o => Store.lines(o).map(l => [o, l]));
      const info = async () => { const st = await App.VoicePack.stats(); prog.textContent = L(`متسجّل: ${st.lessons} درس من ${all().length}`, `Recorded: ${st.lessons} of ${all().length} lessons`); };
      info();
      let busy = false;
      vp.onclick = async () => { if (busy) { busy = false; vp.textContent = '📥 ' + L('سجّل كل الدروس', 'Record all lessons'); return; }
        if (!App.Gemini.key()) { toast(L('حط مفتاح Gemini الأول في «المدرب خارج Claude».', 'Add a Gemini key first.')); return; }
        busy = true; vp.textContent = '⏸ ' + L('وقّف', 'Stop'); let n = 0, made = 0; const list = all();
        for (const [o, l] of list) { if (!busy) break; n++;
          prog.textContent = L(`بيسجّل ${n} من ${list.length}: ${D.name(o)}…`, `Recording ${n}/${list.length}…`);
          try { const texts = await App.lessonTexts(o, l); if (await App.VoicePack.has(texts, 'ar')) continue;
            await App.VoicePack.lesson(texts, 'ar'); made++; await new Promise(r => setTimeout(r, 21000)); /* 3 طلبات في الدقيقة على الخطة المجانية */ }
          catch (e) { busy = false; toast(e && e.code === 'rate_limited' ? L(`سجّلت ${made} درس النهارده. الحصة المجانية خلصت، دوس تاني بكرة ويكمّل من مكانه.`, `Recorded ${made} today; free quota used up. Tap again tomorrow.`) : L('وقف التسجيل: ', 'Stopped: ') + ((e && (e.code || e.message)) || '')); }
        }
        if (busy) toast(L('✅ كل الدروس متسجّلة بصوت يوسف المصري على جهازك', '✅ All lessons recorded on this device'));
        busy = false; vp.textContent = '📥 ' + L('سجّل كل الدروس', 'Record all lessons'); info(); };
      el.querySelector('#vpDel').onclick = async () => { await App.VoicePack.clear(); toast(L('اتمسحت التسجيلات', 'Recordings cleared')); info(); };
    }
    el.querySelector('#vTest').onclick = async () => { const b = el.querySelector('#vTest'); b.disabled = true; const t = L('أهلًا يا معلم! أنا يوسف، مدربك في GRANDIQ. يلا بينا نلعب شطرنج ونتعلم حاجات حلوة، ولو غلطت ما تزعلش، هضحك عليك شوية بس وبعدين أشرحلك 😄', "Hey there! I'm Youssef, your GRANDIQ coach. Let's play some chess and learn cool stuff.");
      try { await App.Voice.speak(App.spoken(t.replace(/[^\p{L}\p{N}\s.,؟?!،]/gu, ''), App.lang() === 'en' ? 'en' : 'ar'), { lang: App.lang() === 'en' ? 'en' : 'ar' }); } catch (er) { toast(L('مفيش صوت متاح هنا.', 'No voice available here.')); } b.disabled = false; vNow();
      const V = App.Voice, le = V.lastErr, sm = el.querySelector('#vNow'); if (V.kind === 'gemini' && V.gModel && !le) sm.textContent = L(`🇪🇬 شغال بصوت Gemini المصري (${V.gModel})`, `🇪🇬 Using the Gemini Egyptian voice (${V.gModel})`);
      else if (le) sm.textContent = L(`⚠️ صوت Gemini ما اشتغلش: ${le.status === 429 ? 'الحصة المجانية للصوت خلصت أو الموديل محتاج حساب بفلوس' : le.status === 404 ? 'الموديل مش متاح' : le.msg || le.status}. شغال بصوت الجهاز.`, `⚠️ Gemini voice failed: ${le.msg || le.status}. Using the device voice.`); };
    const gSt = (t, ok) => { const e = el.querySelector('#gSt'); e.textContent = t; e.className = 'sm ' + (ok ? 'okc' : ok === false ? 'badc' : 'muted'); };
    el.querySelector('#gSave').onclick = async () => { App.Gemini.set(el.querySelector('#gKey').value, el.querySelector('#gModel').value); if (!App.Gemini.key()) { gSt(L('اكتب المفتاح أولًا.', 'Enter a key first.'), false); return; } gSt(L('جارٍ الاختبار…', 'Testing…'));
      try { for (const k of App.Gemini.keys()) await App.Gemini.sample1([{ role: 'user', content: 'Reply with the single word: OK' }], {}, k); gSt(L(`شغال ✓ (${App.Gemini.keys().length} مفتاح)`, `Works ✓ (${App.Gemini.keys().length} keys)`), true); gKs(); }
      catch (e) { gSt(e.code === 'bad_key' ? L('المفتاح غير صالح.', 'Invalid key.') : e.code === 'bad_model' ? L('اسم الموديل غير موجود.', 'Unknown model name.') : e.code === 'rate_limited' ? L('المفتاح صحيح لكن الحد المجاني ممتلئ الآن.', 'Key works, but the free limit is full right now.') : L('تعذّر الاتصال. هل أنت داخل Claude أو بدون إنترنت؟', 'Could not connect. Are you inside Claude or offline?'), false); } };
    const gKs = () => { const e = el.querySelector('#gKs'); const st = App.Gemini.status(); if (e) e.textContent = st.total > 1 ? L(`عندك ${st.total} مفاتيح، ${st.live} منهم شغالين دلوقتي.`, `${st.total} keys, ${st.live} available now.`) : ''; }; gKs();
    const cSt = (t, ok) => { const e = el.querySelector('#cSt'); e.textContent = t; e.className = 'sm ' + (ok ? 'okc' : ok === false ? 'badc' : 'muted'); };
    el.querySelector('#cSave').onclick = async () => { App.Claude.set(el.querySelector('#cKey').value, el.querySelector('#cModel').value); if (!App.Claude.key()) { cSt(L('اكتب المفتاح الأول.', 'Enter a key first.'), false); return; } cSt(L('بيجرّب…', 'Testing…'));
      try { await App.Claude.sample([{ role: 'user', content: 'Reply with the single word: OK' }]); cSt(L('شغال ✓ يوسف هيشرح بـ Claude.', 'Works ✓'), true); }
      catch (e) { cSt(e.code === 'bad_key' ? L('المفتاح مش صح.', 'Invalid key.') : e.code === 'no_credit' ? L('المفتاح صح بس الحساب محتاج رصيد (Billing).', 'Key works but the account needs credit.') : e.code === 'rate_limited' ? L('Claude مشغول دلوقتي، جرّب كمان شوية.', 'Busy right now, try later.') : e.code === 'bad_model' ? L('الموديل مش متاح لحسابك.', 'Model not available.') : L('مفيش اتصال.', 'Could not connect.'), false); } };
    el.querySelector('#cClear').onclick = () => { App.Claude.set('', ''); el.querySelector('#cKey').value = ''; cSt(L('اتمسح المفتاح.', 'Key removed.')); };
    el.querySelector('#gClear').onclick = () => { App.Gemini.set('', ''); el.querySelector('#gKey').value = ''; el.querySelector('#gModel').value = ''; gSt(L('حُذف المفتاح.', 'Key removed.')); };
    el.querySelector('#sUpd').onclick = () => App.update && App.update.check(true);
    el.querySelector('#sExp').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify({ s: Store.s, ev: Store.ev })); toast(L('نُسخت البيانات.', 'Backup copied.')); } catch (e) { toast(L('تعذّر النسخ هنا.', 'Copy is blocked here.')); } };
    el.querySelector('#sImp').onclick = () => { const db = el.querySelector('.db'); db.innerHTML = `<p class="sm muted" style="margin-bottom:10px">${L('الصق النسخة الاحتياطية. ستستبدل تقدمك الحالي.', 'Paste your backup. It replaces your current progress.')}</p><textarea class="input" dir="ltr" id="iT"></textarea><p class="sm badc" id="iE" style="min-height:22px"></p><button class="btn pri" id="iOk">${L('استعادة', 'Restore')}</button>`;
      db.querySelector('#iOk').onclick = () => { try { const d = JSON.parse(db.querySelector('#iT').value); if (!d.s || !Array.isArray(d.ev)) throw 0; Store.s = Object.assign(Store.s, d.s); Store.ev = d.ev; Store.inject(); Store.save(); close(); applyLook(); shell(); route(); toast(L('استُعيدت بياناتك.', 'Restored.')); } catch (e) { db.querySelector('#iE').textContent = L('النص غير صالح.', 'Invalid backup.'); } }; };
    el.querySelector('#sReset').onclick = () => { const db = el.querySelector('.db'); db.innerHTML = `<p>${L('سيُحذف جدول المراجعة وسجل التدريب والألغاز والمباريات والذخيرة. لا يمكن التراجع.', 'Your review schedule, training history, puzzles, games and repertoire will be deleted. This cannot be undone.')}</p><div class="tags" style="margin-top:16px"><button class="btn" id="rOk" style="color:var(--bad);border-color:var(--bad)">${L('نعم، امسح', 'Yes, reset')}</button><button class="btn ghost" data-close2>${L('إلغاء', 'Cancel')}</button></div>`;
      db.querySelector('[data-close2]').onclick = close; db.querySelector('#rOk').onclick = () => { const keep = { lang: s.lang, look: s.look }; Store.reset(); Object.assign(Store.s.settings, keep); Store.save(); close(); applyLook(); shell(); App.go('overview'); }; };
  }
  App.settings = settings;

  Object.assign(App, { icon, esc, L, T2, lang, rich, san, pct, secs, fmtDate, ago, DAYS, MONTHS, D, describe, ring, animateRings, diff, toast, moveList, numbered, finalGame, checkSq, legalFor, posMarks, lite, boardOpts, evalV, setEval, NAV });
  window.App = App;
  App.start = function () {
    ChessUI.defs(); Store.load(); applyLook(); shell(); route();
    addEventListener('hashchange', route);
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(); } });
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => Store.s.settings.look === 'system' && applyLook());
    Store.on(refreshShell);
    Store.connect().then(() => { applyLook(); if (Store.changed) { shell(); if (!['arena', 'tactics', 'coach', 'games'].includes(App.cur)) route(); } });
    ['sample', 'tts', 'dictation'].forEach(n => window.claude?.use?.(n).then(v => { App.cap[n] = v; document.dispatchEvent(new CustomEvent('cap', { detail: n })); }).catch(() => {}));
  };
})();
