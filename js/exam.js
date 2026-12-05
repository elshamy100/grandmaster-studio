/* امتحان التفريعة: نقلاتك من مواقع عشوائية بلا تلميح، ثم أسئلة فهم. النجاح (80%+) يضع ✅ على التفريعة. */
(function () {
  const { icon, esc, L, T2, san, D } = App;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const PASS = .8;

  function build(op, line) {
    const mv = line.moves.split(' '); const mine = Store.userPlies(op, line);
    const qs = shuffle(mine).slice(0, Math.min(8, mine.length)).map(p => ({ t: 'move', p }));
    /* أسئلة فهم: «ليه بنلعب X؟» من ملاحظات التفريعة، والبدائل من ملاحظات تفريعات أخرى */
    const pool = []; ACADEMY.openings.forEach(o => o.lines.forEach(l => Object.keys(l.notes || {}).forEach(k => pool.push(D.note(o, l, +k)))));
    const withNotes = Object.keys(line.notes || {}).map(Number).filter(p => p < mv.length);
    shuffle(withNotes).slice(0, 2).forEach(p => { const right = D.note(op, line, p); const wrong = shuffle(pool.filter(x => x && x !== right)).slice(0, 2);
      qs.push({ t: 'why', p, right, opts: shuffle([right, ...wrong]) }); });
    /* «إيه الرد المتوقع؟» على نقلة من نقلاتك */
    const rep = mine.filter(p => p + 1 < mv.length); if (rep.length) { const p = rep[Math.floor(Math.random() * rep.length)]; const right = mv[p + 1];
      const g = App.finalGame(mv.slice(0, p + 1)); const others = shuffle(g.moves().filter(m => m !== right)).slice(0, 3);
      qs.push({ t: 'reply', p, right, opts: shuffle([right, ...others]) }); }
    return qs;
  }

  App.exam = function (opId, lineId, { onDone } = {}) {
    const op = Store.op(opId), line = Store.line(op, lineId); if (!op || !line) return;
    const mv = line.moves.split(' '); const qs = build(op, line); let k = 0, score = 0, t0 = Date.now(); const wrong = [];
    const { el, close } = App.overlay(`<div class="lesson exam" role="dialog" aria-label="${L('امتحان التفريعة', 'Line exam')}">
      <div class="ls-top"><div><div class="kicker">📝 ${L('امتحان التفريعة', 'Line exam')}</div><b>${esc(D.name(op))}</b> <span class="muted sm">· ${App.rich(D.ln(op, line))}</span></div><span class="tag num" id="exK" dir="ltr" style="margin-inline-start:auto"></span><button class="ib" data-close aria-label="${L('إغلاق', 'Close')}">${icon('x')}</button></div>
      <div class="ls-body"><div class="ls-board"><div id="exB"></div></div>
        <div class="ls-side"><div class="ls-coach"><div class="ls-av" id="exAv">${CoachFace()}</div><div><b>${L('الكوتش يوسف', 'Coach Youssef')}</b><div class="xs muted">${L(`محتاج ${Math.round(PASS * 100)}% عشان تنجح`, `You need ${Math.round(PASS * 100)}% to pass`)}</div></div></div>
          <div class="ls-cap"><p id="exQ"></p><div id="exOpts" class="ex-opts"></div></div>
          <div class="ls-prog"><i id="exBar"></i></div><div class="fb info" id="exFb" hidden></div><div id="exEnd"></div></div></div></div>`);
    const $ = q => el.querySelector(q);
    let g = null, wait = false;
    const b = new ChessUI.Board($('#exB'), Object.assign(App.boardOpts({ orientation: op.side }), { mode: '2d', interactive: true, movable: () => (!wait && qs[k] && qs[k].t === 'move') ? g.turn() : null, legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => answerMove({ from: f, to: t, promotion: p || 'q' }) }));
    const face = m => coachState($('#exAv'), m === 'good' ? 'impressed' : m === 'bad' ? 'suspicious' : m || 'idle');
    function ask() {
      const q = qs[k]; wait = false; $('#exK').textContent = `${k + 1} / ${qs.length}`; $('#exBar').style.width = (k / qs.length * 100) + '%'; $('#exFb').hidden = true; $('#exOpts').innerHTML = ''; face('');
      const upto = q.t === 'move' ? q.p : q.p + 1; g = App.finalGame(mv.slice(0, upto)); const last = g.history({ verbose: true }).slice(-1)[0];
      b.position(g.fen(), Object.assign({ animate: false }, App.posMarks(g, last))); b.arrows([]);
      if (q.t === 'move') { $('#exQ').innerHTML = `♟️ ${L('العب نقلتك هنا من غير مساعدة.', 'Play your move here, no help.')} ${last ? `<span class="muted sm">${L('آخر نقلة', 'Last move')}: ${san(last.san)}</span>` : ''}`; t0 = Date.now(); return; }
      if (q.t === 'why') $('#exQ').innerHTML = `🤔 ${L('ليه بنلعب', 'Why do we play')} ${san(mv[q.p])}${L('؟', '?')}`;
      else $('#exQ').innerHTML = `🎯 ${L('بعد', 'After')} ${san(mv[q.p])}${L('، إيه الرد المتوقع من الخصم؟', ', what is the expected reply?')}`;
      if (q.t === 'why') b.arrows([(m => ({ from: m.from, to: m.to, color: 'gold', op: .8 }))(App.finalGame(mv.slice(0, q.p)).move(mv[q.p]))]);
      $('#exOpts').innerHTML = q.opts.map((o, i) => `<button class="btn ex-opt" data-i="${i}">${q.t === 'reply' ? san(o) : App.rich(o)}</button>`).join('');
    }
    function result(ok, detail) {
      wait = true; if (ok) score++; else wrong.push(qs[k]); face(ok ? 'good' : 'bad'); FX.sound(ok ? 'good' : 'bad'); FX.hit(ok, $('#exB'));
      const f = $('#exFb'); f.hidden = false; f.className = 'fb ' + (ok ? 'ok' : 'bad'); f.innerHTML = `${icon(ok ? 'check' : 'x')}<div>${ok ? L(['✅ مظبوط!', '👏 برافو!', '💪 كده صح!'][k % 3], ['✅ Correct!', '👏 Bravo!', '💪 Spot on!'][k % 3]) : L('❌ لأ.', '❌ Not quite.')} ${detail || ''}</div>`;
      setTimeout(() => { k++; k < qs.length ? ask() : end(); }, ok ? 1100 : 2300);
    }
    function answerMove(m0) {
      const q = qs[k]; const m = g.move(m0); if (!m) return; const ok = m.san === mv[q.p]; const ms = Date.now() - t0;
      Store.lines(op).filter(l => { const x = l.moves.split(' '); return mv.slice(0, q.p).every((y, i) => x[i] === y) && x[q.p] === mv[q.p]; }).forEach(l => Store.grade(op.id, l.id, q.p, ok, ms));
      Store.log({ k: 'mv', o: op.id, l: line.id, p: q.p, ok: ok ? 1 : 0, ms, m: 'exam', pl: ok ? undefined : m.san });
      if (!ok) { g.undo(); const r = g.move(mv[q.p]); b.position(g.fen(), App.posMarks(g, r)); b.arrows([{ from: r.from, to: r.to, color: 'gold' }]); }
      else { b.position(g.fen(), App.posMarks(g, m)); b.flash(m.to, 'good'); }
      result(ok, ok ? '' : L(`الصح كان ${san(mv[q.p])}.`, `It was ${san(mv[q.p])}.`));
    }
    $('#exOpts').onclick = e => { const x = e.target.closest('[data-i]'); if (!x || wait) return; const q = qs[k]; const ok = q.opts[+x.dataset.i] === q.right;
      el.querySelectorAll('.ex-opt').forEach((y, i) => { y.disabled = true; if (q.opts[i] === q.right) y.classList.add('right'); else if (y === x) y.classList.add('wrong'); });
      result(ok, ok ? '' : ''); };
    function end() {
      const pct = score / qs.length; const pass = pct >= PASS; $('#exBar').style.width = '100%'; el.querySelector('.ls-cap').hidden = true; $('#exQ').innerHTML = ''; $('#exOpts').innerHTML = ''; $('#exFb').hidden = true;
      Store.log({ k: 'ex', o: op.id, l: line.id, ok: pass ? 1 : 0, sc: pct });
      if (pass) { const first = FX.mark(op.id, line.id, 'x'); FX.sound('win'); FX.burst(['✅', '🎉', '⭐', '🏆'], 36); FX.xp(first ? 100 : 25); Store.notify(L(`✅ نجحت في امتحان «${D.ln(op, line)}»`, `✅ Passed the "${D.ln(op, line)}" exam`)); }
      else FX.sound('bad');
      face(pass ? 'celebrating' : 'thinking');
      $('#exEnd').innerHTML = `<div class="ex-res ${pass ? 'pass' : 'fail'}"><div class="big">${pass ? '✅' : '📚'}</div><b>${pass ? L('نجحت! التفريعة اتعلّم عليها ✅', 'Passed! The line is now marked ✅') : L('لسه شوية', 'Not yet')}</b>
        <div class="num" style="font-size:28px;margin:6px 0">${Math.round(pct * 100)}%</div><p class="sm muted">${L(`${score} من ${qs.length} صح`, `${score} of ${qs.length} correct`)}</p>
        ${!pass && wrong.length ? `<p class="sm" style="margin-top:8px">${L('راجع دول:', 'Review these:')} ${wrong.map(q => san(mv[q.p] + (q.t === 'reply' ? ' → ' + q.right : ''))).join('، ')}</p>` : ''}
        <div class="tags" style="justify-content:center;margin-top:14px">${pass ? `<button class="btn pri" data-go="next">${icon('play')} ${L('كمّل', 'Continue')}</button>` : `<button class="btn pri" data-go="recall">${icon('target')} ${L('اتدرب استرجاع وارجع', 'Practise recall and retry')}</button><button class="btn" data-go="again">${icon('undo')} ${L('امتحان تاني', 'Retake')}</button>`}</div></div>`;
      if (pct === 1 && window.Coach) { setTimeout(() => Coach.react('beast'), 500); } else window.Coach && setTimeout(() => Coach.say(pass ? L(`🎉 ${Math.round(pct * 100)}%! أنا فخور بيك. التفريعة دي بقت بتاعتك.`, `🎉 ${Math.round(pct * 100)}%! Proud of you. This line is yours now.`) : L('😅 ولا يهمك، راجع النقلات اللي غلطت فيها وهتعديه المرة الجاية.', '😅 No worries, review the moves you missed and you will pass next time.'), pass ? 'good' : 'bad'), 500);
      $('#exEnd').onclick = e => { const x = e.target.closest('[data-go]'); if (!x) return; const go = x.dataset.go; b.destroy(); close(); if (go === 'again') App.exam(opId, lineId, { onDone }); else onDone && onDone(go, pass); };
    }
    el.querySelectorAll('[data-close]').forEach(x => x.addEventListener('click', () => b.destroy()));
    App._ex = { cur: () => qs[k], mv };
    ask();
  };
})();
