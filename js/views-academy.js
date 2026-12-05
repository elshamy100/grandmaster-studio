/* أكاديمية الافتتاحيات (معرض)، مساحة دراسة الافتتاحية، واستوديو التفريعات. */
(function () {
  const { icon, esc, L, T2, san, pct, D } = App; const A = ACADEMY;
  const CATS = ['open', 'semi', 'closed', 'indian', 'flank'];
  const TINT = { open: 'rgba(201,169,110,.16)', semi: 'rgba(143,169,196,.16)', closed: 'rgba(120,99,78,.22)', indian: 'rgba(70,185,138,.13)', flank: 'rgba(230,168,92,.13)' };
  const THEME = { open: 'walnut', semi: 'rosewood', closed: 'marble', indian: 'graphite', flank: 'walnut' };
  const F = { q: '', side: 'all', lvl: 0, st: 'all', cat: 'all' };
  const keyFen = o => App.finalGame(o.lines[0].moves.split(' ').slice(0, 8)).fen();
  const startTrain = o => { const ls = Store.lines(o); const l = ls.find(x => Store.lineStats(o, x).status !== 'mastered') || ls[0]; App.pending = { o: o.id, l: l.id, mode: Store.lineStats(o, l).started ? 'recall' : 'guided' }; App.go('arena'); };
  App.startTrain = startTrain;

  /* ───────── المعرض ───────── */
  App.views.academy = function (el) {
    el.innerHTML = `
    <div class="head"><div><div class="kicker">${L('مكتبة المعرفة', 'The library')}</div><h1>${L('أكاديمية الافتتاحيات', 'Opening Academy')}</h1><p class="lead">${L(`${A.openings.length} افتتاحيات و${A.openings.reduce((a, o) => a + o.lines.length, 0)} تفريعة، بينها فخاخ وأخطاء شائعة. كل نقلة فيها مُتحقَّق من قانونيتها.`, `${A.openings.length} openings and ${A.openings.reduce((a, o) => a + o.lines.length, 0)} lines, including traps and common mistakes. Every move is verified legal.`)}</p></div></div>
    <div class="filters">
      <input class="input" id="fQ" placeholder="${L('ابحث بالاسم أو الرمز (C50، Najdorf…)', 'Search by name or code (C50, Najdorf…)')}" style="max-width:320px" value="${esc(F.q)}">
      <div class="seg" data-f="side">${[['all', L('كل الألوان', 'Any colour')], ['w', L('الأبيض', 'White')], ['b', L('الأسود', 'Black')]].map(([v, t]) => `<button data-v="${v}" aria-pressed="${F.side === v}">${t}</button>`).join('')}</div>
      <div class="seg" data-f="lvl">${[[0, L('كل الصعوبات', 'Any difficulty')], [1, T2(D.LEVEL[1])], [2, T2(D.LEVEL[2])], [3, T2(D.LEVEL[3])]].map(([v, t]) => `<button data-v="${v}" aria-pressed="${F.lvl == v}">${t}</button>`).join('')}</div>
      <div class="seg" data-f="st">${[['all', L('الكل', 'All')], ['rep', L('ذخيرتي', 'My repertoire')], ['new', L('جديدة', 'New')], ['prog', L('قيد التعلم', 'In progress')], ['done', L('متقنة', 'Mastered')]].map(([v, t]) => `<button data-v="${v}" aria-pressed="${F.st === v}">${t}</button>`).join('')}</div>
    </div>
    <div class="cats" id="cats"></div><div id="shelves"></div>`;
    const draw = () => {
      const q = F.q.trim().toLowerCase();
      const pass = o => { const st = Store.opStats(o); return (!q || (o.name + ' ' + o.en + ' ' + o.eco).toLowerCase().includes(q)) && (F.side === 'all' || o.side === F.side) && (!+F.lvl || o.level === +F.lvl) &&
        (F.st === 'all' || (F.st === 'rep' && Store.inRep(o.id)) || (F.st === 'new' && !st.studied) || (F.st === 'prog' && st.studied && st.mastered < st.total) || (F.st === 'done' && st.total && st.mastered === st.total)); };
      const list = A.openings.filter(pass);
      el.querySelector('#cats').innerHTML = [['all', L('الكل', 'All')], ...CATS.map(c => [c, T2(D.CAT[c])])].map(([v, t]) => `<button data-c="${v}" aria-pressed="${F.cat === v}">${t}<small>${v === 'all' ? list.length : list.filter(o => o.cat === v).length}</small></button>`).join('');
      const cats = F.cat === 'all' ? CATS : [F.cat];
      el.querySelector('#shelves').innerHTML = cats.map(c => { const ops = list.filter(o => o.cat === c).sort((a, b) => b.pop - a.pop); if (!ops.length) return '';
        const size = ops.length === 1 ? ['feat'] : ops.length === 2 ? ['feat', 'w3'] : ['feat', 'w2', 'w2', 'w2', 'w2'];
        return `<section class="shelf"><div class="shelf-h"><h2>${T2(D.CAT[c])}</h2><p>${L(D.CAT[c][2], D.CAT[c][3])}</p></div><div class="gallery">${ops.map((o, i) => tile(o, i === 0 ? 'feat' : ops.length === 2 ? 'w3' : ops.length === 3 ? 'w3' : 'w2', c)).join('')}</div></section>`; }).join('') || `<p class="empty">${L('لا نتائج لهذه المرشحات.', 'No openings match these filters.')}</p>`;
    };
    const tile = (o, size, c) => { const st = Store.opStats(o);
      return `<a class="op ${size}" href="#opening-${o.id}" style="--tint:${TINT[c]}">
        <div class="pic">${ChessUI.mini(keyFen(o), { orientation: o.side, board: THEME[c], pieces: Store.s.settings.pieces })}</div>
        <div class="body"><div><h3>${esc(D.name(o))}</h3><div class="en">${esc(o.en)}</div></div>
          ${size === 'feat' ? `<p class="sum">${App.rich(D.f(o, 'summary'))}</p>` : ''}
          <div class="meta"><span class="tag num">${esc(o.eco)}</span><span class="tag">${T2(D.SIDE[o.side])}</span><span class="tag">${T2(D.STYLE[o.style])}</span><span class="tag">${App.diff(o.level)} ${T2(D.LEVEL[o.level])}</span>${Store.inRep(o.id) ? `<span class="tag acc">${icon('crown')} ${L('ذخيرتي', 'Repertoire')}</span>` : ''}</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline" class="sm muted"><span>${L(`${o.lines.length} تفريعات`, `${o.lines.length} lines`)} · ${L(`${st.mastered} متقنة`, `${st.mastered} mastered`)}${(n => n ? ` · ✅ ${n}` : '')(Store.lines(o).filter(l => FX.path(o.id, l.id).x).length)}</span><span class="pct" style="color:var(--ink)">${pct(st.mastery)}</span></div>
          <div class="bar"><i style="width:${st.mastery * 100}%"></i></div>
          <div class="foot"><span class="btn s ${size === 'feat' ? 'pri' : ''}" data-start="${o.id}">${icon('play')} ${st.studied ? L('تابع', 'Continue') : L('ابدأ التعلّم', 'Start Learning')}</span></div>
        </div></a>`; };
    el.querySelector('#fQ').oninput = e => { F.q = e.target.value; draw(); };
    el.querySelectorAll('[data-f]').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; F[g.dataset.f] = b.dataset.v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    el.querySelector('#cats').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { F.cat = b.dataset.c; draw(); } };
    el.querySelector('#shelves').onclick = e => { const b = e.target.closest('[data-start]'); if (b) { e.preventDefault(); startTrain(Store.op(b.dataset.start)); } };
    draw();
  };

  /* ───────── شجرة التفريعات ───────── */
  function buildTree(o) {
    const root = { san: null, ply: -1, kids: [], path: [], lines: [] };
    o.lines.forEach(l => { let n = root; l.moves.split(' ').forEach((m, i) => { let k = n.kids.find(x => x.san === m);
      if (!k) { k = { san: m, ply: i, kids: [], lines: [], path: [...n.path, m], parent: n }; n.kids.push(k); } k.lines.push(l); n = k; }); });
    const walk = n => { n.kids.forEach(k => { const ks = k.lines.map(l => D.kind(o, l));
      k.kind = ks.includes('main') ? 'main' : ks.every(x => x === 'mine') ? 'mine' : k.lines.some(l => (l.kind === 'trap' || l.kind === 'mistake') && l.err === k.ply) ? k.lines.find(l => l.err === k.ply).kind : ks.every(x => x === 'mistake') ? 'mistake' : ks.every(x => x === 'trap') ? 'trap' : ks.includes('critical') ? 'critical' : (k.ply % 2 === (o.side === 'w' ? 1 : 0) && n.kids.length > 1) ? 'resp' : 'alt';
      walk(k); }); }; walk(root); return root;
  }
  App.buildTree = buildTree;
  const nodeAt = (root, path) => { let n = root; for (const m of path) { n = n.kids.find(k => k.san === m); if (!n) return null; } return n; };
  const lineFor = (o, path, pref) => (pref && pref.moves.split(' ').slice(0, path.length).join(' ') === path.join(' ') ? pref : o.lines.find(l => l.moves.split(' ').slice(0, path.length).join(' ') === path.join(' ')));
  function status(o, n) { if (n.ply % 2 !== (o.side === 'w' ? 0 : 1)) return ''; let best = null; for (const l of n.lines) { const s = Store.s.srs[Store.key(o.id, l.id, n.ply)]; if (s && s.s) { const v = Store.nodeLevel(s); best = best == null ? v : Math.max(best, v); } } return best == null ? 'st' : best >= .99 ? 'st m' : best < .3 ? 'st w' : 'st l'; }
  function renderTree(host, o, cur, onPick) {
    const root = buildTree(o); const curS = cur.join(' ');
    const node = n => `<button class="node ${n.kind === 'main' ? 'ml' : ''} nk-${n.kind} ${curS === n.path.join(' ') ? 'cur' : ''}" data-p="${esc(n.path.join(' '))}" title="${esc(T2(D.KIND[n.kind]))}">${n.ply % 2 === 0 ? `<span class="n">${n.ply / 2 + 1}.</span>` : (n.parent.kids.length > 1 ? `<span class="n">${Math.floor(n.ply / 2) + 1}…</span>` : '')}${esc(n.san)}${status(o, n) ? `<i class="${status(o, n)}"></i>` : ''}</button>`;
    const branch = (n, d) => { let h = '', c = n; const seq = []; while (c.kids.length === 1) { c = c.kids[0]; seq.push(c); } h += seq.map(node).join('');
      if (c.kids.length > 1) h += `<ul>${c.kids.map(k => { const open = d < 2 || curS.startsWith(k.path.join(' ')); return `<li class="${open ? '' : 'fold'}">${k.kids.length ? `<button class="tw" aria-label="${L('طي أو توسيع', 'Fold or expand')}">${open ? '−' : '+'}</button>` : ''}${node(k)}<span class="rest">${k.kids.length ? branch(k, d + 1) : `<span class="lbl">${esc(D.ln(o, k.lines[0]))}</span>`}</span></li>`; }).join('')}</ul>`;
      else if (seq.length) h += `<span class="lbl">${esc(D.ln(o, c.lines[0]))}</span>`; return h; };
    host.innerHTML = `<ul><li>${branch(root, 0)}</li></ul>`;
    host.onclick = e => { const tw = e.target.closest('.tw'); if (tw) { const li = tw.parentElement; li.classList.toggle('fold'); tw.textContent = li.classList.contains('fold') ? '+' : '−'; return; } const b = e.target.closest('.node'); if (b) onPick(b.dataset.p.split(' ')); };
  }
  const legend = () => `<div class="legend">${['main', 'critical', 'alt', 'resp', 'trap', 'mistake', 'mine'].map(k => `<span><i class="k-${k}"></i>${T2(D.KIND[k])}</span>`).join('')}</div>`;

  /* ───────── مساحة الدراسة ───────── */
  App.views.opening = function (el, id) {
    const o = Store.op(id); if (!o) { App.go('academy'); return; } const live = App.live;
    let line = o.lines[0], path = line.moves.split(' ').slice(0, 0), tab = 'move', sandbox = null, bestOn = false; const st = Store.opStats(o);
    el.innerHTML = `
    <div class="head"><div><a href="#academy" class="xs muted" style="text-decoration:none">${L('الأكاديمية', 'Academy')} ›</a><h1 style="margin-top:4px">${esc(D.name(o))} <span class="muted" style="font-size:.5em;font-weight:500">${esc(D.other(o))}</span></h1>
      <div class="tags" style="margin-top:10px"><span class="tag num">${esc(o.eco)}</span><span class="tag">${T2(D.CAT[o.cat])}</span><span class="tag">${T2(D.SIDE[o.side])}</span><span class="tag">${T2(D.STYLE[o.style])}</span><span class="tag">${App.diff(o.level)} ${T2(D.LEVEL[o.level])}</span><span class="tag acc">${L('إتقانك', 'Mastery')} ${pct(st.mastery)}</span></div></div>
      <div class="acts"><button class="btn s" id="rep">${icon('crown')} <span>${Store.inRep(o.id) ? L('في ذخيرتي', 'In repertoire') : L('أضف إلى ذخيرتي', 'Add to repertoire')}</span></button><a class="btn s" href="#explorer-${o.id}">${icon('tree')} ${L('استوديو التفريعات', 'Variation Studio')}</a><button class="btn s" id="les">🎧 ${L('درس يوسف', 'Lesson')}</button><button class="btn s pri" id="train">${icon('play')} ${L('درّبني', 'Train me')}</button></div></div>
    <div class="studio">
      <aside class="pane t"><div class="panel"><div class="sect-h" style="margin-bottom:10px"><h3>${L('شجرة التفريعات', 'Variation tree')}</h3></div>${legend()}<div class="tree" id="wTree" style="margin-top:12px"></div></div></aside>
      <div class="center"><div class="board-col"><div id="wEv"></div><div class="grow bsize" id="wB"></div></div>
        <div class="bd-tools" style="margin-top:6px"><button class="ib" data-n="first" aria-label="${L('البداية', 'Start')}">${icon(App.lang() === 'ar' ? 'last' : 'first')}</button><button class="ib" data-n="prev" aria-label="${L('السابق', 'Previous')}">${icon(App.lang() === 'ar' ? 'right' : 'left')}</button><button class="ib" data-n="next" aria-label="${L('التالي', 'Next')}">${icon(App.lang() === 'ar' ? 'left' : 'right')}</button><button class="ib" data-n="last" aria-label="${L('النهاية', 'End')}">${icon(App.lang() === 'ar' ? 'first' : 'last')}</button></div>
        <div class="panel" style="margin-top:12px;padding:12px 14px"><div class="xs muted" id="wLn" style="margin-bottom:6px"></div><div class="mstrip" id="wMoves"></div></div></div>
      <aside class="pane e"><div class="seg" id="wTab" style="align-self:flex-start"><button data-t="move" aria-pressed="true">${L('النقلة', 'This move')}</button><button data-t="about" aria-pressed="false">${L('عن الافتتاحية', 'About')}</button></div><div id="wInfo"></div></aside>
    </div>`;
    const $ = q => el.querySelector(q);
    const b = App.board($('#wB'), { orientation: o.side, tools: true, interactive: true, movable: () => sandbox ? sandbox.turn() : null, legal: sq => sandbox ? App.legalFor(sandbox)(sq) : [], onMove: (f, t, p) => { const m = sandbox.move({ from: f, to: t, promotion: p || 'q' }); if (m) { b.position(sandbox.fen(), App.posMarks(sandbox, m)); info(); } }, onBest: on => { bestOn = on; evalNow(); } });
    if (Store.s.settings.engine) $('#wEv').outerHTML = App.evalV(); const ev = el.querySelector('.evalv');
    const root = buildTree(o);
    function show(animate = true) {
      const g = App.finalGame(path); const m = g.history({ verbose: true }).slice(-1)[0]; sandbox = null;
      b.position(g.fen(), Object.assign({ animate }, App.posMarks(g, m))); b.arrows([]);
      const mv = line.moves.split(' ');
      $('#wLn').innerHTML = `<span class="tag" style="height:22px"><i style="width:8px;height:8px;border-radius:50%" class="k-${D.kind(o, line)}"></i>${esc(T2(D.KIND[D.kind(o, line)]))}</span> ${App.rich(D.ln(o, line))}`;
      $('#wMoves').innerHTML = mv.map((x, i) => `<button data-i="${i}" class="${i === path.length - 1 ? 'cur' : ''}" style="${i >= path.length ? 'opacity:.55' : ''}">${i % 2 === 0 ? `<span class="n">${i / 2 + 1}.</span>` : ''}${esc(x)}</button>`).join('');
      renderTree($('#wTree'), o, path, p => { path = p; line = lineFor(o, p, line); show(); });
      App.setCtx({ fen: g.fen(), moves: path.slice(), op: o.id, line: line.id }); info(); evalNow();
    }
    let evalCur = null;
    function evalNow() { const g = sandbox || App.finalGame(path); const fen = g.fen(); evalCur = null; if (!Store.s.settings.engine || g.game_over()) { if (!bestOn) b.arrows([]); return; }
      Engine.stop(); Engine.analyse(fen, { depth: 12 }).then(r => { const cg = sandbox || App.finalGame(path); if (!live() || cg.fen() !== fen || !r.lines[0]) return; evalCur = { v: Engine.white(fen, r.lines[0]), best: App.uciToSan(fen, [r.best], 1)[0], u: r.best };
        App.setEval(ev, evalCur.v); b.arrows(bestOn ? [{ from: r.best.slice(0, 2), to: r.best.slice(2, 4), color: 'ok', op: .7 }] : []); const e = el.querySelector('#evalLine'); if (e) e.innerHTML = evalHtml(); }).catch(() => {}); }
    const evalHtml = () => evalCur ? `<b class="num">${Engine.fmt(evalCur.v)}</b> · ${L('الأفضل للمحرك', 'Engine best')} ${san(evalCur.best || '—')}` : `<span class="muted">${Store.s.settings.engine ? L('يحسب المحرك…', 'Engine thinking…') : L('المحرك متوقف', 'Engine off')}</span>`;
    function info() {
      const box = $('#wInfo');
      if (tab === 'about') { box.innerHTML = `<div class="panel" style="display:grid;gap:14px"><p>${App.rich(D.f(o, 'summary'))}</p><div><h3 class="acc" style="margin-bottom:6px">${L('الخلفية التاريخية', 'History')}</h3><p class="sm">${App.rich(D.f(o, 'history'))}</p></div>
        <div><h3 class="acc" style="margin-bottom:6px">${L('الأفكار الرئيسية', 'Key ideas')}</h3><ul class="sm" style="margin:0;padding-inline-start:18px">${D.f(o, 'ideas').map(x => `<li>${App.rich(x)}</li>`).join('')}</ul></div>
        <div><h3 class="acc" style="margin-bottom:6px">${L('الخطط الاستراتيجية', 'Strategic plans')}</h3><ul class="sm" style="margin:0;padding-inline-start:18px">${D.f(o, 'plans').map(x => `<li>${App.rich(x)}</li>`).join('')}</ul></div>
        <div><h3 class="acc" style="margin-bottom:6px">${L('أخطاء شائعة', 'Common mistakes')}</h3><ul class="sm" style="margin:0;padding-inline-start:18px">${D.f(o, 'mistakes').map(x => `<li>${App.rich(x)}</li>`).join('')}</ul></div>
        ${D.f(o, 'games').length ? `<div><h3 class="acc" style="margin-bottom:6px">${L('مباريات نموذجية', 'Model games')}</h3>${D.f(o, 'games').map(g => `<p class="sm"><b>${esc(g.t)}</b><br><span class="muted">${App.rich(g.d)}</span></p>`).join('')}</div>` : ''}</div>`; return; }
      if (sandbox) { const h = sandbox.history(); box.innerHTML = `<div class="panel" style="display:grid;gap:12px"><span class="tag steel" style="justify-self:start">${icon('pen')} ${L('وضع التجربة', 'Try-it mode')}</span><p class="sm">${L('العب أي نقلة للطرفين وراقب تقييم المحرك. لا يُسجَّل هذا في تقدمك.', 'Play any move for either side and watch the engine. This does not affect your progress.')}</p><div class="sm" id="evalLine">${evalHtml()}</div><div class="mstrip">${h.slice(path.length).map(x => `<span class="san" style="padding:3px 6px">${esc(x)}</span>`).join('')}</div>${h.length > path.length + 1 ? `<div class="cook"><b>🍳 ${L('عجبتك الفكرة؟ احفظها!', 'Like your idea? Save it!')}</b><p class="xs muted">${L('هتتضاف للشجرة كتفريعة من اختراعك وتقدر تتدرب عليها زي أي تفريعة.', 'It joins the tree as your own line and you can train it like any other.')}</p><div style="display:flex;gap:8px;margin-top:8px"><input class="input" id="ckName" maxlength="40" placeholder="${L('سمّيها… مثلًا: هجوم يوسف', 'Name it… e.g. My Attack')}"><button class="btn pri" id="ckSave">💾</button></div></div>` : ''}<button class="btn s" id="back">${icon('undo')} ${L('عودة إلى الخط', 'Back to the line')}</button></div>`;
        box.querySelector('#back').onclick = () => show(false);
        const ck = box.querySelector('#ckSave'); if (ck) ck.onclick = async () => { const name = box.querySelector('#ckName').value.trim() || L('فكرتي', 'My idea'); ck.disabled = true; let ev = null; try { const r = await Engine.analyse(sandbox.fen(), { depth: 12 }); if (r.lines[0]) ev = Engine.white(sandbox.fen(), r.lines[0]); } catch (e) {}
          const c = { id: 'c' + Date.now().toString(36), op: o.id, name, moves: sandbox.history().join(' '), ev, t: Date.now() }; Store.s.custom = [...(Store.s.custom || []), c]; Store.inject(); if (!Store.inRep(o.id)) Store.s.repertoire.push(o.id); Store.save();
          FX.burst(['🍳', '✨', '💡'], 26); FX.sound('win'); FX.xp(20); const verdict = ev == null ? '' : (o.side === 'w' ? ev : -ev) >= -30 ? L(`المحرك شايفها كويسة (${Engine.fmtRaw(ev)}) 👌`, `The engine likes it (${Engine.fmtRaw(ev)}) 👌`) : L(`المحرك شايفها مخاطرة (${Engine.fmtRaw(ev)})، بس جرّبها! 😄`, `The engine calls it risky (${Engine.fmtRaw(ev)}), but try it! 😄`);
          Coach.say(L(`🍳 «${name}» اتحفظت! ${verdict}`, `🍳 "${name}" saved! ${verdict}`), 'good'); line = Store.line(o, c.id); path = c.moves.split(' '); show(false); }; return; }
      const g = App.finalGame(path); const n = nodeAt(root, path); const m = g.history({ verbose: true }).slice(-1)[0]; const mv = line.moves.split(' ');
      const nextMv = mv[path.length]; const nextNote = nextMv && D.note(o, line, path.length);
      const parent = n ? n.parent : root; const alts = n ? parent.kids.filter(k => k !== n) : [];
      const children = (n || root).kids;
      box.innerHTML = `<div class="panel" style="display:grid;gap:16px">
        <div>${m ? `<div style="display:flex;align-items:baseline;gap:10px"><span class="san" style="font-size:26px">${esc(App.numbered(path).split(' ').slice(-1)[0])}</span>${n ? `<span class="tag" style="height:22px"><i style="width:8px;height:8px;border-radius:50%" class="k-${n.kind}"></i>${T2(D.KIND[n.kind])}</span>` : ''}</div>
          <h3 style="margin:10px 0 4px">${L('فكرة النقلة', 'The idea')}</h3><p class="sm">${App.rich(D.note(o, line, path.length - 1) || App.describe(m, g))}</p>` : `<h3>${L('الوضع الابتدائي', 'Starting position')}</h3><p class="sm muted">${L('اختر نقلة من الشجرة أو استخدم الأسهم.', 'Pick a move in the tree or use the arrows.')}</p>`}</div>
        ${nextMv ? `<div><h3 style="margin-bottom:4px">${(path.length % 2 === 0) === (o.side === 'w') ? L('نقلتك التالية في الخط', 'Your next move in the line') : L('الرد المتوقع', 'Expected reply')}</h3><button class="btn s" data-go="${esc([...path, nextMv].join(' '))}">${san(nextMv)}</button>${nextNote ? `<p class="sm muted" style="margin-top:6px">${App.rich(nextNote)}</p>` : ''}</div>` : `<p class="sm muted">${L('نهاية هذه التفريعة.', 'End of this line.')}</p>`}
        ${children.length > 1 ? `<div><h3 style="margin-bottom:6px">${L('البدائل المهمة هنا', 'Important alternatives here')}</h3>${children.map(k => `<button class="row" data-go="${esc(k.path.join(' '))}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);cursor:pointer;text-align:start;padding:8px 0"><span class="san">${esc(k.san)}</span><span class="tag" style="height:22px"><i style="width:8px;height:8px;border-radius:50%" class="k-${k.kind}"></i>${T2(D.KIND[k.kind])}</span><span class="xs muted end">${esc(D.ln(o, k.lines[0]))}</span></button>`).join('')}</div>` : ''}
        ${alts.length ? `<p class="xs muted">${L('بدلًا من هذه النقلة: ', 'Instead of this move: ')}${alts.map(k => `<button class="btn s ghost" data-go="${esc(k.path.join(' '))}" style="min-height:28px;padding:0 6px">${san(k.san)}</button>`).join('')}</p>` : ''}
        <div><h3 style="margin-bottom:4px">${L('تقييم المحرك', 'Engine evaluation')}</h3><div class="sm" id="evalLine">${evalHtml()}</div></div>
        <div class="tags"><button class="btn s" id="try">${icon('pen')} ${L('جرّب النقلة بنفسك', 'Try it yourself')}</button><button class="btn s ghost" id="ask">${icon('spark')} ${L('اسأل الأستاذ', 'Ask the Grandmaster')}</button>${line.custom ? `<button class="btn s ghost" id="delC" style="color:var(--bad)">🗑️ ${L('احذف فكرتي دي', 'Delete my idea')}</button>` : ''}</div></div>`;
      const dc = box.querySelector('#delC'); if (dc) dc.onclick = () => { Store.s.custom = (Store.s.custom || []).filter(c => c.id !== line.id); Store.inject(); Store.save(); line = o.lines[0]; path = line.moves.split(' ').slice(0, 6); show(false); };
      box.querySelectorAll('[data-go]').forEach(x => x.onclick = () => { path = x.dataset.go.split(' '); line = lineFor(o, path, line); show(); });
      box.querySelector('#try').onclick = () => { sandbox = App.finalGame(path); b.mark({}); info(); App.toast(L('حرّك أي قطعة للطرفين.', 'Move any piece for either side.')); };
      box.querySelector('#ask').onclick = () => Coach.open(L(`اشرح لي الموقف ده في ${D.name(o)} (${D.ln(o, line)}): فكرة آخر نقلة والخطة.`, `Explain this position in the ${D.name(o)} (${D.ln(o, line)}): the idea of the last move and the plan.`));
    }
    $('#wTab').onclick = e => { const x = e.target.closest('[data-t]'); if (!x) return; tab = x.dataset.t; $('#wTab').querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); info(); };
    el.querySelector('.center').addEventListener('click', e => { const n = e.target.closest('[data-n]'); const mv = line.moves.split(' ');
      if (n) { const L2 = mv.length; const k = { first: 0, prev: Math.max(0, path.length - 1), next: Math.min(L2, path.length + 1), last: L2 }[n.dataset.n]; path = mv.slice(0, k); show(); }
      const i = e.target.closest('[data-i]'); if (i) { path = mv.slice(0, +i.dataset.i + 1); show(); } });
    $('#rep').onclick = e => { if (Store.inRep(o.id)) { Store.s.repertoire = Store.s.repertoire.filter(x => x !== o.id); Store.save(); } else Store.addRep(o.id); e.currentTarget.querySelector('span').textContent = Store.inRep(o.id) ? L('في ذخيرتي', 'In repertoire') : L('أضف إلى ذخيرتي', 'Add to repertoire'); };
    $('#train').onclick = () => startTrain(o); $('#les').onclick = () => App.lesson(o.id, line.id, { onDone: () => { App.pending = { o: o.id, l: line.id, mode: 'guided' }; App.go('arena'); } });
    const key = e => { if (e.target.matches('input,textarea,select') || sandbox) return; const mv = line.moves.split(' '); const fwd = App.lang() === 'ar' ? 'ArrowLeft' : 'ArrowRight', bwd = App.lang() === 'ar' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd && path.length < mv.length) { path = mv.slice(0, path.length + 1); show(); } if (e.key === bwd && path.length) { path = mv.slice(0, path.length - 1); show(); } };
    addEventListener('keydown', key); path = line.moves.split(' ').slice(0, 6); show(false);
    return () => removeEventListener('keydown', key);
  };

  /* ───────── استوديو التفريعات ───────── */
  const KF = { main: true, critical: true, alt: true, resp: true, trap: true, mistake: true, mine: true };
  App.views.explorer = function (el, id) {
    let o = Store.op(id) || Store.op(Store.s.lastOpening) || A.openings[0]; let path = o.lines[0].moves.split(' ').slice(0, 4); const live = App.live; const evals = {};
    el.innerHTML = `
    <div class="head"><div><div class="kicker">${L('استوديو التفريعات', 'Variation Studio')}</div><h1>${L('مستكشف التفريعات', 'Variation Explorer')}</h1><p class="lead">${L('تقدّم عمودًا عمودًا: كل عمود يعرض الخيارات في الموقف الحالي فقط، فتبقى الشجرة واضحة مهما كبرت.', 'Move column by column: each column shows only the options in the current position, so the tree stays readable at any size.')}</p></div>
      <div class="acts"><select class="input" id="xOp" style="width:auto" aria-label="${L('الافتتاحية', 'Opening')}">${A.openings.map(x => `<option value="${x.id}" ${x.id === o.id ? 'selected' : ''}>${esc(D.name(x))}</option>`).join('')}</select></div></div>
    <div class="filters" id="xKinds">${Object.keys(KF).map(k => `<button class="tag" data-k="${k}" aria-pressed="${KF[k]}" style="cursor:pointer;background:${KF[k] ? 'var(--el)' : 'none'};opacity:${KF[k] ? 1 : .5}"><i style="width:9px;height:9px;border-radius:3px" class="k-${k}"></i>${T2(D.KIND[k])}</button>`).join('')}</div>
    <div class="cols" id="xCols" style="margin:14px 0 22px"></div>
    <div class="arena"><div><div class="board-col"><div class="grow bsize" id="xB" style="max-width:min(100%,calc(100vh - 260px))"></div></div></div><div id="xInfo"></div></div>`;
    const $ = q => el.querySelector(q);
    const b = App.board($('#xB'), { orientation: o.side, tools: true });
    function draw() {
      const root = buildTree(o); const cols = []; let n = root;
      for (let d = 0; d <= path.length; d++) { if (!n || !n.kids.length) break; cols.push({ n, d }); n = n.kids.find(k => k.san === path[d]); }
      $('#xCols').innerHTML = cols.map(({ n, d }) => `<div class="col"><h4>${d % 2 === 0 ? L(`نقلة الأبيض ${d / 2 + 1}`, `White, move ${d / 2 + 1}`) : L(`رد الأسود ${Math.floor(d / 2) + 1}`, `Black, move ${Math.floor(d / 2) + 1}`)}</h4>${n.kids.filter(k => KF[k.kind]).map(k => `<button class="opt ${path[d] === k.san ? 'on' : ''}" data-d="${d}" data-s="${esc(k.san)}"><span><span>${esc(k.san)}</span><small>${esc(k.kids.length && k.lines.length > 1 ? L(`${k.lines.length} تفريعات`, `${k.lines.length} lines`) : D.ln(o, k.lines[0]))}</small></span>${status(o, k) ? `<i class="${status(o, k)}" style="width:6px;height:6px;border-radius:50%;margin-left:auto"></i>` : ''}<i class="k k-${k.kind}" title="${T2(D.KIND[k.kind])}" ${status(o, k) ? 'style="margin-left:6px"' : ''}></i></button>`).join('') || `<p class="xs muted" style="padding:6px">${L('مخفي بالمرشحات', 'Hidden by filters')}</p>`}</div>`).join('');
      const g = App.finalGame(path); const m = g.history({ verbose: true }).slice(-1)[0]; b.position(g.fen(), App.posMarks(g, m));
      const node = path.length ? nodeAt(root, path) : null; const line = lineFor(o, path) || o.lines[0];
      App.setCtx({ fen: g.fen(), moves: path.slice(), op: o.id, line: line.id });
      const key = path.join(' ');
      $('#xInfo').innerHTML = `<div class="panel" style="display:grid;gap:14px">${node ? `<div style="display:flex;gap:10px;align-items:baseline"><span class="san" style="font-size:24px">${esc(App.numbered(path).split(' ').slice(-1)[0])}</span><span class="tag"><i style="width:8px;height:8px;border-radius:50%" class="k-${node.kind}"></i>${T2(D.KIND[node.kind])}</span></div>
        <p class="sm">${App.rich(D.note(o, line, path.length - 1) || App.describe(m, g))}</p>
        ${node.kind === 'trap' ? `<p class="fb ok sm">${icon('check')}<span>${L('هنا يخطئ الخصم. تعلّم الرد الذي يعاقبه.', 'Here the opponent errs. Learn the reply that punishes it.')}</span></p>` : node.kind === 'mistake' ? `<p class="fb bad sm">${icon('alert')}<span>${L('خطأ شائع: لا تلعبه. تابع الخط لترى العقاب.', 'A common mistake: do not play it. Follow the line to see the refutation.')}</span></p>` : ''}
        <div class="sm" id="xEval"><span class="muted">${Store.s.settings.engine ? L('يحسب المحرك…', 'Engine thinking…') : ''}</span></div>
        <div><div class="xs muted" style="margin-bottom:6px">${L('التفريعات المارة بهذه النقلة', 'Lines through this move')}</div>${node.lines.map(l => { const s = Store.lineStats(o, l); return `<div class="row" style="padding:7px 0"><i style="width:8px;height:8px;border-radius:50%" class="k-${D.kind(o, l)}"></i><span class="sm">${App.rich(D.ln(o, l))}</span><span class="end xs muted">${l.kind === 'mistake' ? '' : s.started ? pct(s.mastery) : L('جديدة', 'new')}</span></div>`; }).join('')}</div>` : `<p class="muted sm">${L('ابدأ باختيار نقلة من العمود الأول.', 'Start by choosing a move in the first column.')}</p>`}
        <div class="tags">${node && line.kind !== 'mistake' ? `<button class="btn s pri" id="xTrain">${icon('play')} ${L('تدرّب على هذا الخط', 'Train this line')}</button>` : ''}<a class="btn s" href="#opening-${o.id}">${icon('library')} ${L('مساحة الدراسة', 'Study workspace')}</a><button class="btn s ghost" id="xAsk">${icon('spark')} ${L('اسأل الأستاذ', 'Ask')}</button></div></div>`;
      const tr = $('#xTrain'); if (tr) tr.onclick = () => { App.pending = { o: o.id, l: line.id, mode: Store.lineStats(o, line).started ? 'recall' : 'guided' }; App.go('arena'); };
      $('#xAsk').onclick = () => Coach.open(L(`إيه أهمية النقلة دي في ${D.name(o)}، وإيه الردود الشائعة عليها؟`, `Why does this move matter in the ${D.name(o)}, and what are the common replies?`));
      if (node && Store.s.settings.engine) { const fen = g.fen(); const show = v => { const e = $('#xEval'); if (e) e.innerHTML = `${L('تقييم المحرك', 'Engine')}: <b class="num">${Engine.fmt(v)}</b>`; };
        if (evals[key] != null) show(evals[key]); else Engine.analyse(fen, { depth: 11 }).then(r => { if (!live() || !r.lines[0]) return; evals[key] = Engine.white(fen, r.lines[0]); if (path.join(' ') === key) show(evals[key]); }).catch(() => {}); }
      const c = $('#xCols'); c.scrollLeft = c.scrollWidth;
    }
    $('#xCols').onclick = e => { const x = e.target.closest('.opt'); if (!x) return; path = [...path.slice(0, +x.dataset.d), x.dataset.s]; const root = buildTree(o); let n = nodeAt(root, path); while (n && n.kids.length === 1 && KF[n.kids[0].kind]) { n = n.kids[0]; path.push(n.san); if (path.length > 40) break; } draw(); };
    $('#xOp').onchange = e => App.go('explorer-' + e.target.value);
    $('#xKinds').onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; KF[x.dataset.k] = !KF[x.dataset.k]; x.setAttribute('aria-pressed', KF[x.dataset.k]); x.style.background = KF[x.dataset.k] ? 'var(--el)' : 'none'; x.style.opacity = KF[x.dataset.k] ? 1 : .5; draw(); };
    draw();
  };
})();
