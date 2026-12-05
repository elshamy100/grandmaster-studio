/* نظرة عامة: ما الذي يجب أن تفعله الآن، على رقعة تفاعلية حقيقية. */
(function () {
  const { icon, esc, L, T2, san, pct, ring, D } = App; const A = ACADEMY; const DAY = Store.DAY;
  const dayIdx = n => Math.floor(Store.startOfDay(Date.now()) / DAY) % n;

  /* الخطوة التالية: مراجعة مستحقة، ثم آخر تفريعة، ثم أول تفريعة جديدة في الذخيرة */
  App.nextStep = function () {
    const due = Store.dueLines(); if (due.length) return { o: due[0].op.id, l: due[0].l.id, mode: 'recall', why: L('مراجعة مستحقة', 'Review due') };
    if (Store.s.lastOpening) { const op = Store.op(Store.s.lastOpening); const nl = op && Store.lines(op).find(l => Store.lineStats(op, l).status !== 'mastered');
      if (nl) return { o: op.id, l: nl.id, mode: Store.lineStats(op, nl).started ? 'recall' : 'guided', why: L('تابع من حيث توقفت', 'Continue where you left off') }; }
    const ids = Store.s.repertoire.length ? Store.s.repertoire : [A.openings[dayIdx(A.openings.length)].id];
    for (const id of ids) { const op = Store.op(id); const nl = Store.lines(op).find(l => !Store.lineStats(op, l).started); if (nl) return { o: op.id, l: nl.id, mode: 'guided', why: L('تفريعة جديدة', 'New line') }; }
    const op = A.openings[0]; return { o: op.id, l: op.lines[0].id, mode: 'recall', why: L('ثبّت ما تعلمته', 'Reinforce') };
  };
  function dailyPosition(step) {
    const op = Store.op(step.o), line = Store.line(op, step.l); const mv = line.moves.split(' ');
    const plies = Store.userPlies(op, line); const now = Store.endOfDay(Date.now());
    let p = plies.find(x => { const n = Store.s.srs[Store.key(op.id, line.id, x)]; return !n || !n.s || n.d <= now; }); if (p == null) p = plies[0];
    return { op, line, ply: p, moves: mv.slice(0, p), expected: mv[p] };
  }

  App.views.overview = function (el) {
    const s = Store.s.settings; const step = App.nextStep(); const dp = dailyPosition(step); const live = App.live;
    const ood = A.openings[dayIdx(A.openings.length)]; const due = Store.dueCount(); const overall = Store.overall();
    const today = Store.today().filter(e => (e.k === 'mv' || e.k === 'pz') && e.ok).length;
    const allLines = A.openings.flatMap(o => Store.lines(o).map(l => ({ o, l, st: Store.lineStats(o, l) })));
    const mastered = allLines.filter(x => x.st.status === 'mastered').length;
    const wk = Store.ev.filter(e => e.k === 'mv' && e.t > Date.now() - 7 * DAY); const wacc = wk.length ? wk.filter(e => e.ok).length / wk.length : null;
    const tried = allLines.filter(x => x.st.attempts >= 3).sort((a, b) => b.st.acc - a.st.acc);
    const strong = tried.filter(x => x.st.acc >= .85).slice(0, 3), weak = tried.filter(x => x.st.acc < .85).reverse().slice(0, 3);
    const days = Store.perDay(7); const mx = Math.max(1, ...days.map(d => d.n));
    const h = new Date().getHours(); const greet = h < 12 ? L('صباح الخير', 'Good morning') : L('مساء الخير', 'Good evening');
    const headline = due ? L(`عندك <em>${due}</em> نقلة محتاجة مراجعة قبل ما تتنسي.`, `<em>${due}</em> moves are due before they fade.`) : today >= s.goal ? L('خلّصت هدف النهارده. <em>نزوّد حبة؟</em>', 'Today’s goal is done. <em>One more step?</em>') : L('نقلتك الجاية <em>مستنياك</em> على الرقعة.', 'Your next move is <em>waiting</em> on the board.');

    el.innerHTML = `
    <div class="ov">
      <div>
        <div class="greet"><div class="emblem" id="emb"></div><div><div class="kicker">${greet}${s.name ? '، ' + esc(s.name) : ''}</div><div class="sm muted">${L('مستواك', 'Your level')}: <b style="color:var(--ink)">${esc(Store.level().name)}</b></div></div></div>
        <h1>${headline}</h1>
        <p class="lead muted" style="margin-top:10px">${L('الرقعة اللي جنبك فيها موقف النهارده من ذخيرتك. العب النقلة الصح عليها على طول.', 'The board shows today’s training position from your repertoire. Play the right move on it directly.')}</p>
        <div class="next">
          <div class="goalrow">${ring(Math.min(1, today / s.goal), 78, 7, String(today), L(`من ${s.goal}`, `of ${s.goal}`))}<div><b>${L('هدف التدريب الحالي', 'Current training goal')}</b><p class="sm muted">${L(`${s.goal} نقلة صحيحة يوميًا في التدريب والألغاز.`, `${s.goal} correct moves a day across training and puzzles.`)} ${due ? L(`${due} مستحقة الآن.`, `${due} due now.`) : ''}</p></div></div>
          <div class="row" style="border:0;padding:0"><span class="ico" style="color:var(--acc)">${icon('library')}</span><div><div class="xs muted">${L('افتتاحية اليوم', 'Opening of the day')}</div><a href="#opening-${ood.id}" style="text-decoration:none"><b>${esc(D.name(ood))}</b> <span class="xs muted num">${esc(ood.eco)}</span></a><div class="sm muted">${App.rich(D.f(ood, 'summary'))}</div></div></div>
          <div class="tags"><button class="btn pri" id="cont">${icon('play')} ${L('تابع التدريب', 'Continue Training')}</button><a class="btn" href="#opening-${ood.id}">${L('ادرس افتتاحية اليوم', 'Study today’s opening')}</a><button class="btn" id="dailyBtn">☀️ ${(Store.s.daily || {})[new Date(Store.startOfDay(Date.now())).toISOString().slice(0, 10)] != null ? L('جلسة اليوم ✅', "Today's session ✅") : L('جلسة اليوم (5 د)', "Today's session (5 min)")}</button></div>
          <p class="xs muted">${esc(step.why)} · ${esc(D.name(dp.op))} — ${App.rich(D.ln(dp.op, dp.line))}</p>
        </div>
        <div class="metrics">
          <div class="metric"><b class="num">${overall == null ? '—' : pct(overall)}</b><span>${L('إتقان الافتتاحيات', 'Opening mastery')}</span></div>
          <div class="metric"><b class="num">${mastered}<span class="muted" style="font-size:.55em"> / ${allLines.length}</span></b><span>${L('تفريعات متقنة', 'Lines mastered')}</span></div>
          <div class="metric"><b class="num" style="color:${due ? 'var(--acc)' : 'inherit'}">${due}</b><span>${L('مراجعات مستحقة', 'Reviews due')}</span></div>
          <div class="metric"><b class="num">${pct(wacc)}</b><span>${L('دقة آخر 7 أيام', '7-day accuracy')}</span></div>
        </div>
        <div class="two">
          <div><div class="sect-h"><h3>${L('نقاط القوة والضعف', 'Strengths & weaknesses')}</h3></div>
            ${tried.length ? [...strong.map(x => [x, 'ok']), ...weak.map(x => [x, 'bad'])].map(([x, k]) => `<div class="row"><span class="tag ${k}">${k === 'ok' ? L('قوة', 'Strong') : L('ضعف', 'Weak')}</span><div><div class="sm">${App.rich(D.ln(x.o, x.l))}</div><div class="xs muted">${esc(D.name(x.o))}</div></div><div class="end"><b class="num sm">${pct(x.st.acc)}</b>${k === 'bad' ? `<br><button class="btn s ghost" data-train="${x.o.id}|${x.l.id}">${L('تدرّب', 'Train')}</button>` : ''}</div></div>`).join('')
            : `<p class="empty">${L('تظهر هنا التفريعات الأقوى والأضعف بعد ثلاث محاولات على الأقل في كل منها.', 'Your strongest and weakest lines appear after at least three attempts each.')}</p>`}</div>
          <div><div class="sect-h"><h3>${L('آخر 7 أيام', 'Last 7 days')}</h3><span class="more xs muted">${L('نقلات وألغاز', 'moves & puzzles')}</span></div>
            <div class="days" role="img" aria-label="${L('النشاط اليومي', 'Daily activity')}">${days.map((d, i) => `<div title="${App.fmtDate(d.day)}: ${d.n}"><b>${d.n || ''}</b><i class="${d.n ? (i === 6 ? 'today' : '') : 'z'}" style="height:${d.n ? Math.max(6, d.n / mx * 100) : 3}%"></i><span>${App.DAYS[App.lang()][new Date(d.day).getDay()]}</span></div>`).join('')}</div></div>
        </div>
      </div>
      <div class="bwrap">
        <div class="board-col"><div class="grow" id="ovB"></div></div>
        <div class="ov-board-cap"><span class="tag ${dp.op.side === 'w' ? '' : 'steel'}">${L('دورك', 'Your move')} · ${T2(D.SIDE[dp.op.side])}</span><span class="sm muted">${esc(D.name(dp.op))} · ${App.rich(D.ln(dp.op, dp.line))}</span><button class="btn s ghost" id="ovHint" style="margin-inline-start:auto">${icon('bulb')} ${L('تلميح', 'Hint')}</button></div>
        <div class="fb info" id="ovFb" style="margin-top:12px">${icon('info')}<div>${L('إيه النقلة الصح هنا؟ اسحب القطعة أو دوس عليها.', 'What is the theory move here? Drag or click a piece.')}</div></div>
      </div>
    </div>`;
    const $ = q => el.querySelector(q);
    const g = App.finalGame(dp.moves); let solved = false, tried2 = false; const t0 = Date.now();
    const last = g.history({ verbose: true }).slice(-1)[0];
    const b = App.board($('#ovB'), { orientation: dp.op.side, interactive: true, tools: true, movable: () => solved ? null : g.turn(), legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => play({ from: f, to: t, promotion: p || 'q' }) });
    b.position(g.fen(), Object.assign({ animate: false }, App.posMarks(g, last)));
    App.setCtx({ fen: g.fen(), moves: dp.moves, op: dp.op.id, line: dp.line.id, expected: dp.expected, mode: 'daily' });
    const fb = (k, html) => { const f = $('#ovFb'); f.className = 'fb ' + k; f.innerHTML = `${icon(k === 'ok' ? 'check' : k === 'bad' ? 'x' : 'info')}<div>${html}</div>`; };
    function play(mv) { const m = g.move(mv); if (!m) return; const ms = Date.now() - t0;
      if (m.san === dp.expected) { solved = true; const clean = !tried2; Store.lines(dp.op).filter(l => { const x = l.moves.split(' '); return dp.moves.every((y, i) => x[i] === y) && x[dp.ply] === dp.expected; }).forEach(l => Store.grade(dp.op.id, l.id, dp.ply, clean, ms));
        Store.log({ k: 'mv', o: dp.op.id, l: dp.line.id, p: dp.ply, ok: clean ? 1 : 0, ms, m: 'daily' }); if (!Store.inRep(dp.op.id)) Store.s.repertoire.push(dp.op.id); Store.save();
        b.position(g.fen(), App.posMarks(g, m)); b.flash(m.to, 'good'); b.mark({ hint: [] }); Coach.react(clean ? 'ok' : 'retry', { force: true });
        fb('ok', `${san(m.san)} ${L('صح 👌', 'is correct')}. ${App.rich(D.note(dp.op, dp.line, dp.ply) || App.describe(m, g))}<div class="tags" style="margin-top:10px"><button class="btn s pri" id="go2">${icon('play')} ${L('أكمل الخط في الساحة', 'Continue in the Arena')}</button></div>`);
        $('#go2').onclick = () => { App.pending = { o: dp.op.id, l: dp.line.id, mode: step.mode }; App.go('arena'); };
        App.setCtx({ fen: g.fen(), moves: g.history(), op: dp.op.id, line: dp.line.id }); return; }
      g.undo(); b.flash(m.to, 'bad'); if (!tried2) { tried2 = true; Store.lines(dp.op).filter(l => { const x = l.moves.split(' '); return dp.moves.every((y, i) => x[i] === y) && x[dp.ply] === dp.expected; }).forEach(l => Store.grade(dp.op.id, l.id, dp.ply, false, ms)); Store.log({ k: 'mv', o: dp.op.id, l: dp.line.id, p: dp.ply, ok: 0, ms, m: 'daily', pl: m.san }); Store.save(); }
      Coach.react('bad', { n: 1 });
      fb('bad', `${san(m.san)} ${L('دي مش النقلة بتاعتنا. جرّب تاني أو خد تلميح.', 'is not your repertoire move here. Try again or ask for a hint.')}`); }
    $('#ovHint').onclick = () => { if (solved) return; const m = g.move(dp.expected); g.undo(); b.mark({ hint: [m.from] }); fb('info', L(`حرّك ال${ChessUI.NAMES.ar[m.piece]} اللي على المربع المنوّر.`, `Move the ${ChessUI.NAMES.en[m.piece]} on the highlighted square.`)); };
    $('#cont').onclick = () => { App.pending = step; App.go('arena'); }; $('#dailyBtn').onclick = () => App.playGames.daily();
    el.addEventListener('click', e => { const t = e.target.closest('[data-train]'); if (t) { const [o, l] = t.dataset.train.split('|'); App.pending = { o, l, mode: 'guided' }; App.go('arena'); } });
    const emb = $('#emb'); if (!App.lite()) Studio3D.emblem(emb).catch(() => fallbackEmb(emb)); else fallbackEmb(emb);
  };
  function fallbackEmb(e) { e.innerHTML = '<svg viewBox="0 0 100 100" style="width:100%;height:100%;padding:8px"><use href="#P-k" fill="url(#gold-g)" stroke="#6b5329" stroke-width="2"/></svg>'; }
})();
