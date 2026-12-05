/* مركز الأداء ومبارياتي (تحليل المحرك). كل رقم مشتق من سجل المستخدم الفعلي. */
(function () {
  const { icon, esc, L, T2, san, pct, secs, ring, D } = App; const A = ACADEMY; const DAY = Store.DAY;
  const empty = t => `<p class="empty">${t}</p>`;
  /* رسم خطي بنقرة واحدة: سلسلة واحدة، خط 2px، تلميح عند التمرير */
  function lineChart(fig, pts, { yFmt = v => v, yMax = 1, label = p => '' } = {}) {
    const draw = () => { const W = fig.clientWidth, H = fig.clientHeight; if (!W) return; const pl = 40, pr = 10, pt = 10, pb = 24; const n = pts.length;
      const x = i => pl + (n < 2 ? 0 : i / (n - 1)) * (W - pl - pr), y = v => pt + (1 - v / yMax) * (H - pt - pb);
      const d = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join('');
      fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${[0, .5, 1].map(f => `<line x1="${pl}" x2="${W - pr}" y1="${y(yMax * f)}" y2="${y(yMax * f)}" stroke="var(--line)"/><text x="${pl - 6}" y="${y(yMax * f) + 4}" text-anchor="end" font-size="11" fill="var(--muted)" font-family="Space Grotesk">${yFmt(yMax * f)}</text>`).join('')}
        <path d="${d}" fill="none" stroke="var(--steel)" stroke-width="2" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="${n > 30 ? 0 : 4}" fill="var(--steel)" stroke="var(--bg)" stroke-width="2"/>`).join('')}
        ${W > 420 && n ? `<text x="${x(0)}" y="${H - 4}" font-size="11" fill="var(--muted)" font-family="Space Grotesk">${App.fmtDate(pts[0].t)}</text><text x="${x(n - 1)}" y="${H - 4}" font-size="11" fill="var(--muted)" text-anchor="end" font-family="Space Grotesk">${App.fmtDate(pts[n - 1].t)}</text>` : ''}
        <line id="cx" y1="${pt}" y2="${H - pb}" stroke="var(--line2)" opacity="0"/><rect x="${pl}" y="0" width="${W - pl - pr}" height="${H}" fill="transparent" id="hit"/></svg><div class="tip" hidden></div>`;
      const tip = fig.querySelector('.tip'), cx = fig.querySelector('#cx');
      fig.querySelector('#hit').onmousemove = e => { const i = Math.max(0, Math.min(n - 1, Math.round((e.offsetX - pl) / (W - pl - pr) * (n - 1)))); const p = pts[i]; cx.setAttribute('x1', x(i)); cx.setAttribute('x2', x(i)); cx.setAttribute('opacity', 1);
        tip.hidden = false; tip.innerHTML = label(p); tip.style.left = Math.min(W - 160, Math.max(0, x(i) - 60)) + 'px'; tip.style.top = Math.max(0, y(p.v) - 44) + 'px'; };
      fig.querySelector('#hit').onmouseleave = () => { tip.hidden = true; cx.setAttribute('opacity', 0); }; };
    const ro = new ResizeObserver(draw); ro.observe(fig); return () => ro.disconnect();
  }

  App.views.performance = function (el) {
    const mv = Store.moveEvents(); const ok = mv.filter(e => e.ok); const acc = mv.length ? ok.length / mv.length : null; const avg = ok.length ? ok.reduce((a, e) => a + e.ms, 0) / ok.length : null;
    const pzE = Store.ev.filter(e => e.k === 'pz'); const pzRate = pzE.length ? pzE.filter(e => e.ok).length / pzE.length : null;
    const act30 = new Set(Store.ev.filter(e => e.t > Date.now() - 30 * DAY).map(e => Store.startOfDay(e.t))).size;
    const started = A.openings.filter(o => Store.opStats(o).studied);
    const sess = Store.sessions().filter(s => s.ev.some(e => e.k === 'mv')).slice(0, 24).reverse().map(s => { const m = s.ev.filter(e => e.k === 'mv'); const k = m.filter(e => e.ok); return { t: s.start, v: k.length / m.length, n: m.length, ms: k.length ? k.reduce((a, e) => a + e.ms, 0) / k.length : null }; });
    const phase = [[0, 5, L('النقلات 1–3', 'Moves 1–3')], [6, 11, L('النقلات 4–6', 'Moves 4–6')], [12, 17, L('النقلات 7–9', 'Moves 7–9')], [18, 99, L('النقلة 10+', 'Move 10+')]].map(([a, b, t]) => { const x = mv.filter(e => e.p >= a && e.p <= b); return { t, n: x.length, err: x.filter(e => !e.ok).length }; });
    const byOp = {}; mv.filter(e => !e.ok).forEach(e => byOp[e.o] = (byOp[e.o] || 0) + 1);
    const missed = Object.entries(Store.s.srs).filter(([, n]) => n.x > 0).sort((a, b) => b[1].x - a[1].x).slice(0, 6).map(([k, n]) => { const [o, l, p] = k.split('|'); const op = Store.op(o), ln = op && Store.line(op, l); return ln ? { op, ln, p: +p, n } : null; }).filter(Boolean);
    const byCat = {}; pzE.forEach(e => { const c = e.th && D.PCAT[e.th] ? e.th : (A.puzzles.find(p => p.id === e.id) || {}).cat || 'mate'; byCat[c] = byCat[c] || { n: 0, ok: 0 }; byCat[c].n++; if (e.ok) byCat[c].ok++; });
    const first = {}; mv.filter(e => e.ok).forEach(e => { const k = e.o + '|' + e.l + '|' + e.p; if (!first[k]) first[k] = e.t; });
    const learned = [...Array(30)].map((_, i) => { const t = Store.startOfDay(Date.now() - (29 - i) * DAY) + DAY; return { t: t - DAY, v: Object.values(first).filter(x => x < t).length }; });
    const sched = [...Array(14)].map((_, i) => ({ d: Date.now() + i * DAY, n: i === 0 ? Store.dueCount() : Store.dueOn(Date.now() + i * DAY) })); const smx = Math.max(1, ...sched.map(s => s.n));
    const heat = Store.perDay(140);
    el.innerHTML = `
    <div class="head"><div><div class="kicker">${L('ذكاء التطور', 'Progress intelligence')}</div><h1>${L('مركز الأداء', 'Performance Center')}</h1><p class="lead">${L(`كل رقم هنا من نشاطك المسجّل فعليًا: ${mv.length} نقلة تدريب و${pzE.length} محاولة لغز.`, `Every number here comes from your recorded activity: ${mv.length} training moves and ${pzE.length} puzzle attempts.`)}</p></div></div>
    <div class="ticker">
      <div class="metric"><b class="num">${Store.overall() == null ? '—' : pct(Store.overall())}</b><span>${L('إتقان الافتتاحيات', 'Opening mastery')}</span></div>
      <div class="metric"><b class="num">${pct(acc)}</b><span>${L('دقة التذكّر', 'Recall accuracy')}</span></div>
      <div class="metric"><b class="num">${pct(pzRate)}</b><span>${L('نجاح التكتيك', 'Tactics success')}</span></div>
      <div class="metric"><b class="num">${act30}<span class="muted" style="font-size:.55em"> / 30</span></b><span>${L('أيام نشاط', 'Active days')}</span></div>
      <div class="metric"><b class="num">${avg == null ? '—' : (avg / 1000).toFixed(1) + L('ث', 's')}</b><span>${L('زمن الاستجابة', 'Response time')}</span></div>
    </div>
    <div class="perf">
      <section class="p6"><div class="sect-h"><h2>${L('إتقان الافتتاحيات', 'Opening mastery')}</h2></div>${started.length ? started.map(o => { const s = Store.opStats(o); return `<div class="hb"><a href="#opening-${o.id}" style="text-decoration:none" class="sm">${esc(D.name(o))}</a><div class="bar"><i style="width:${s.mastery * 100}%"></i></div><b class="num">${pct(s.mastery)}</b></div>`; }).join('') : empty(L('ابدأ أول تدريب لتظهر نسب الإتقان.', 'Start training to see mastery.'))}</section>
      <section class="p6"><div class="sect-h"><h2>${L('الدقة عبر الجلسات', 'Accuracy by session')}</h2><span class="more xs muted">${sess.length} ${L('جلسة', 'sessions')}</span></div>${sess.length >= 2 ? '<div class="fig" id="fAcc"></div>' : empty(L('يظهر المنحنى بعد جلستي تدريب.', 'The curve appears after two sessions.'))}</section>
      <section class="p8"><div class="sect-h"><h2>${L('تقدّم التعلّم', 'Learning progress')}</h2><span class="more xs muted">${L('نقلات تعلّمتها، آخر 30 يومًا', 'Moves learned, last 30 days')}</span></div>${Object.keys(first).length ? '<div class="fig" id="fLearn"></div>' : empty(L('لا نقلات متعلَّمة بعد.', 'No moves learned yet.'))}</section>
      <section class="p4"><div class="sect-h"><h2>${L('الأداء التكتيكي', 'Tactical performance')}</h2><a class="more" href="#tactics">${L('المختبر', 'Lab')}</a></div>${Object.keys(byCat).length ? Object.entries(byCat).map(([c, x]) => `<div class="hb" style="grid-template-columns:110px minmax(0,1fr) 44px"><span class="sm">${T2(D.PCAT[c])}</span><div class="bar ok"><i style="width:${x.ok / x.n * 100}%"></i></div><b class="num xs">${x.ok}/${x.n}</b></div>`).join('') : empty(L('لم تحاول أي لغز بعد.', 'No puzzles attempted yet.'))}</section>
      <section class="p6"><div class="sect-h"><h2>${L('أنماط الأخطاء', 'Mistake patterns')}</h2></div>${mv.length ? phase.map(p => `<div class="hb" style="grid-template-columns:110px minmax(0,1fr) 48px"><span class="sm">${p.t}</span><div class="bar bad"><i style="width:${p.n ? p.err / p.n * 100 : 0}%"></i></div><b class="num xs">${p.n ? pct(p.err / p.n) : '—'}</b></div>`).join('') + `<p class="xs muted" style="margin:6px 0 12px">${L('نسبة الأخطاء حسب مرحلة الافتتاحية.', 'Error rate by opening phase.')}</p>` + Object.entries(byOp).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="row sm" style="padding:7px 0"><span>${esc(D.name(Store.op(k)))}</span><b class="num end">${n} ${L('أخطاء', 'errors')}</b></div>`).join('') : empty(L('لا بيانات بعد.', 'No data yet.'))}</section>
      <section class="p12"><div class="sect-h"><h2>🧠 ${L('خريطة أخطائك', 'Your mistake map')}</h2><span class="more xs muted">${L('المربعات اللي بتنسى تلعب عليها', 'Squares you forget to play to')}</span></div><div id="heat"></div></section>
      <section class="p6"><div class="sect-h"><h2>${L('أكثر المواقف تعثرًا', 'Most-missed positions')}</h2></div>${missed.length ? `<div class="missed">${missed.map(x => { const mvs = x.ln.moves.split(' '); return `<button data-t="${x.op.id}|${x.ln.id}">${ChessUI.mini(App.finalGame(mvs.slice(0, x.p)).fen(), { orientation: x.op.side, board: Store.s.settings.board, pieces: Store.s.settings.pieces })}<div style="margin-top:6px">${App.rich(D.ln(x.op, x.ln))}</div><div class="muted">${L('المطلوب', 'Answer')} ${san(mvs[x.p])} · ${x.n.x}×</div></button>`; }).join('')}</div>` : empty(L('لا مواقف متكررة الخطأ.', 'No repeatedly missed positions.'))}</section>
      <section class="p6"><div class="sect-h"><h2>${L('انتظام المراجعة', 'Review consistency')}</h2><span class="more xs muted">${L('آخر 20 أسبوعًا', 'Last 20 weeks')}</span></div><div class="heat" role="img" aria-label="${L('النشاط اليومي', 'Daily activity')}">${heat.map(d => `<i class="${d.n ? 'l' + Math.min(4, Math.ceil(d.n / 8)) : ''}" title="${App.fmtDate(d.day)}: ${d.n}"></i>`).join('')}</div>
        <div class="sect-h" style="margin-top:20px"><h3>${L('المراجعات المجدولة', 'Scheduled reviews')}</h3><span class="more xs muted">${L('14 يومًا', '14 days')}</span></div>${sched.some(s => s.n) ? `<div class="days" style="grid-template-columns:repeat(14,1fr);height:110px">${sched.map((s, i) => `<div title="${App.fmtDate(s.d)}: ${s.n}"><b>${s.n || ''}</b><i class="${s.n ? (i ? '' : 'today') : 'z'}" style="height:${s.n ? Math.max(6, s.n / smx * 100) : 3}%"></i><span>${new Date(s.d).getDate()}</span></div>`).join('')}</div>` : empty(L('لا مراجعات مجدولة بعد.', 'Nothing scheduled yet.'))}</section>
      <section class="p6"><div class="sect-h"><h2>${L('تقويم التعلّم', 'Learning calendar')}</h2><span class="more" id="calNav"></span></div><div id="cal"></div><div id="calDay" style="margin-top:14px"></div></section>
    </div>`;
    const cl = [];
    (function heatmap() { const host = el.querySelector('#heat'); const miss = mv.filter(e => !e.ok); const sq = {}, pc = {}; let n = 0;
      miss.forEach(e => { const op = Store.op(e.o), ln = op && Store.line(op, e.l); if (!ln) return; const m = ln.moves.split(' '); const g = App.finalGame(m.slice(0, e.p)); const x = g.move(m[e.p]); if (!x) return; n++; sq[x.to] = (sq[x.to] || 0) + 1; pc[x.piece] = (pc[x.piece] || 0) + 1; });
      if (!n) { host.innerHTML = empty(L('لما تغلط في التدريب، هتظهر هنا المربعات والقطع اللي بتتلخبط فيها.', 'When you make training mistakes, the squares and pieces you mix up appear here.')); return; }
      const mx = Math.max(...Object.values(sq)); const F = 'abcdefgh'; let cells = '';
      for (let r = 8; r >= 1; r--) for (let f = 0; f < 8; f++) { const k = F[f] + r, v = sq[k] || 0; cells += `<div class="hm ${(f + r) % 2 ? 'l' : 'd'}" style="--h:${v / mx}" title="${k}: ${v}">${v ? `<b>${v}</b>` : ''}<i>${f === 0 ? r : ''}</i><u>${r === 1 ? F[f] : ''}</u></div>`; }
      const N = ChessUI.NAMES[App.lang()]; const pcs = Object.entries(pc).sort((a, b) => b[1] - a[1]); const top = pcs[0]; const hot = Object.entries(sq).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
      host.innerHTML = `<div class="heatwrap"><div class="hmboard">${cells}</div><div><h3 style="margin-bottom:10px">${L('القطع اللي بتغلط فيها', 'Pieces you miss with')}</h3>${pcs.map(([k, v]) => `<div class="hb" style="grid-template-columns:90px minmax(0,1fr) 44px"><span class="sm">${ChessUI.pieceSVG('w', k).replace('<svg', '<svg class="pt-' + Store.s.settings.pieces + '" style="width:22px;height:22px;vertical-align:middle"')} ${N[k]}</span><div class="bar bad"><i style="width:${v / n * 100}%"></i></div><b class="num xs">${Math.round(v / n * 100)}%</b></div>`).join('')}
        <div class="fb info" style="margin-top:14px"><span class="sigil" style="width:40px;height:40px">${CoachFace()}</span><div>${L(`🧠 يوسف: أكتر حاجة بتنساها هي نقلات ${N[top[0]]}، وخصوصًا على ${hot.join(' و')}. عملتلك تمرين مخصوص على المواقف دي.`, `🧠 Youssef: you most often forget ${N[top[0]]} moves, especially to ${hot.join(', ')}. I built you a drill for exactly these.`)}</div></div>
        <button class="btn pri" id="weakDrill" style="margin-top:12px">🎯 ${L('تمرين على نقاط ضعفك', 'Drill your weak spots')}</button></div></div>`;
      host.querySelector('#weakDrill').onclick = () => { const seen = new Set(); const tasks = Object.entries(Store.s.srs).filter(([, x]) => x.x > 0).sort((a, b) => b[1].x - a[1].x).map(([k]) => { const [o, l, p] = k.split('|'); const op = Store.op(o), ln = op && Store.line(op, l); if (!ln) return null; const m = ln.moves.split(' '); const key = o + m.slice(0, +p).join(' '); if (seen.has(key)) return null; seen.add(key);
        const exp = [...new Set(Store.lines(op).filter(y => { const z = y.moves.split(' '); return z.length > +p && m.slice(0, +p).every((q, i) => z[i] === q); }).map(y => y.moves.split(' ')[+p]))]; return { t: 'pos', op, line: ln, p: +p, moves: m.slice(0, +p), expect: exp }; }).filter(Boolean).slice(0, 10);
        if (!tasks.length) return App.toast(L('مفيش مواقف كفاية لسه', 'Not enough positions yet'));
        App.drill({ title: L('تمرين نقاط الضعف', 'Weak-spot drill'), kicker: '🎯', kind: 'daily', tasks, intro: L('دي المواقف اللي غلطت فيها أكتر. يلا نثبّتها!', 'These are the positions you missed most. Let’s lock them in!'), onEnd: st => ({ xp: st.score * 8, emojis: ['🎯', '💪', '🧠'] }) }); };
    })();
    const fa = el.querySelector('#fAcc'); if (fa) cl.push(lineChart(fa, sess, { yFmt: v => Math.round(v * 100) + '%', label: p => `${App.fmtDate(p.t)} · ${L('دقة', 'accuracy')} ${pct(p.v)} · ${p.n} ${L('نقلة', 'moves')}` }));
    const fl = el.querySelector('#fLearn'); if (fl) { const mx = Math.max(4, ...learned.map(p => p.v)); cl.push(lineChart(fl, learned, { yMax: mx, yFmt: v => Math.round(v), label: p => `${App.fmtDate(p.t)} · ${p.v} ${L('نقلة', 'moves')}` })); }
    el.querySelector('.missed')?.addEventListener('click', e => { const x = e.target.closest('[data-t]'); if (x) { const [o, l] = x.dataset.t.split('|'); App.pending = { o, l, mode: 'recall' }; App.go('arena'); } });
    let base = new Date(); base.setDate(1);
    const cal = () => { const y = base.getFullYear(), m = base.getMonth(); const st = new Date(y, m, 1); st.setDate(1 - st.getDay()); const today = Store.startOfDay(Date.now());
      el.querySelector('#calNav').innerHTML = `<button class="ib" data-m="-1" aria-label="${L('السابق', 'Previous')}">${icon(App.lang() === 'ar' ? 'right' : 'left')}</button><b class="sm">${App.MONTHS[App.lang()][m]} ${y}</b><button class="ib" data-m="1" aria-label="${L('التالي', 'Next')}">${icon(App.lang() === 'ar' ? 'left' : 'right')}</button>`;
      el.querySelector('#calNav').style.cssText = 'display:flex;align-items:center;gap:4px';
      const cells = [...Array(42)].map((_, i) => { const d = new Date(st); d.setDate(st.getDate() + i); return d; });
      el.querySelector('#cal').innerHTML = `<div class="cal">${App.DAYS[App.lang()].map(d => `<div class="h">${d}</div>`).join('')}${cells.map(d => { const t = d.getTime(); const a = t <= today ? Store.ev.filter(e => e.t >= t && e.t < t + DAY && (e.k === 'mv' || e.k === 'pz')).length : 0; const du = t >= today ? (t === today ? Store.dueCount() : Store.dueOn(t)) : 0;
        return `<button class="d ${d.getMonth() !== m ? 'out' : ''} ${t === today ? 'today' : ''}" data-t="${t}"><b>${d.getDate()}</b>${a ? `<span class="done">${a}</span>` : ''}${du ? `<span class="due">${du}</span>` : ''}</button>`; }).join('')}</div>`; day(today); };
    const day = t => { const evs = Store.ev.filter(e => e.t >= t && e.t < t + DAY); const today = Store.startOfDay(Date.now()); const ln = {}; evs.filter(e => e.k === 'mv').forEach(e => { const k = e.o + '|' + e.l; ln[k] = ln[k] || { n: 0, ok: 0 }; ln[k].n++; if (e.ok) ln[k].ok++; });
      const due = t === today ? Store.dueLines() : [];
      el.querySelector('#calDay').innerHTML = `<b class="sm">${t === today ? L('اليوم', 'Today') : App.fmtDate(t)}</b>${due.map(x => `<div class="row sm" style="padding:7px 0"><span class="acc">${icon('clock')}</span><span>${App.rich(D.ln(x.op, x.l))}</span><button class="btn s end" data-tr="${x.op.id}|${x.l.id}">${L('راجع', 'Review')}</button></div>`).join('')}${Object.entries(ln).map(([k, v]) => { const [o, l] = k.split('|'); const op = Store.op(o); return `<div class="row sm" style="padding:7px 0"><span class="okc">${icon('check')}</span><span>${App.rich(D.ln(op, Store.line(op, l)))}</span><b class="num end">${v.ok}/${v.n}</b></div>`; }).join('')}${!due.length && !evs.length ? `<p class="xs muted">${t < today ? L('لا نشاط في هذا اليوم.', 'No activity that day.') : L('لا مراجعات لهذا اليوم.', 'Nothing due that day.')}</p>` : ''}`; };
    el.querySelector('#calNav').onclick = e => { const x = e.target.closest('[data-m]'); if (x) { base.setMonth(base.getMonth() + +x.dataset.m); cal(); } };
    el.querySelector('#cal').onclick = e => { const x = e.target.closest('[data-t]'); if (x) day(+x.dataset.t); };
    el.querySelector('#calDay').onclick = e => { const x = e.target.closest('[data-tr]'); if (x) { const [o, l] = x.dataset.tr.split('|'); App.pending = { o, l, mode: 'recall' }; App.go('arena'); } };
    cal(); return () => cl.forEach(f => f());
  };

  /* ───────── مبارياتي ───────── */
  const OPERA = '[Event "Paris Opera"]\n[White "Paul Morphy"]\n[Black "Duke Karl / Count Isouard"]\n[Date "1858"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
  const wp = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
  const CLS = [[20, 'blunder', ['خطأ فادح', 'Blunder'], '??'], [10, 'mistake', ['خطأ', 'Mistake'], '?'], [5, 'inacc', ['عدم دقة', 'Inaccuracy'], '?!']];
  App.views.games = function (el, gid) {
    const live = App.live; let roRef = null; let curId = gid || (Store.s.games[0] && Store.s.games[0].id) || null;
    el.innerHTML = `<div class="head"><div><div class="kicker">${L('أرشيفك', 'Your archive')}</div><h1>${L('مبارياتي', 'My Games')}</h1><p class="lead">${L('الصق مباراتك بصيغة PGN. يحللها Stockfish نقلة نقلة على جهازك ويحفظها هنا مع دقة كل طرف ولحظاتها الحاسمة.', 'Paste a game in PGN. Stockfish analyses it move by move on your device and saves it here with each side’s accuracy and key moments.')}</p></div></div>
    <div class="games"><aside><button class="btn pri" id="gNew" style="width:100%">${icon('plus')} ${L('تحليل مباراة جديدة', 'Analyse a new game')}</button><div class="glist" id="gList" style="margin-top:14px"></div></aside><div id="gMain"></div></div>`;
    const $ = q => el.querySelector(q);
    const listDraw = () => { $('#gList').innerHTML = Store.s.games.length ? Store.s.games.map(g => `<div class="row" data-g="${g.id}" aria-pressed="${g.id === curId}" role="button" tabindex="0"><span class="ico">${icon('games')}</span><div style="min-width:0"><div class="sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(g.white)} — ${esc(g.black)}</div><div class="xs muted">${esc(g.date || '')} · ${g.plies} ${L('نقلة', 'plies')}</div></div><div class="end xs num" dir="ltr">${Math.round(g.accW)}% / ${Math.round(g.accB)}%</div></div>`).join('') : `<p class="empty">${L('لا مباريات محفوظة بعد.', 'No saved games yet.')}</p>`; };
    const importer = () => { curId = null; listDraw(); $('#gMain').innerHTML = `<div class="panel"><h3 style="margin-bottom:10px">${L('الصق PGN', 'Paste PGN')}</h3><textarea class="input" dir="ltr" id="gPgn" placeholder="1. e4 e5 2. Nf3 …"></textarea>
      <div class="tags" style="margin-top:12px;align-items:center"><button class="btn pri" id="gGo">${icon('cpu')} ${L('حلّل واحفظ', 'Analyse & save')}</button><button class="btn" id="gEx">${L('مثال: مباراة الأوبرا 1858', 'Example: the Opera Game, 1858')}</button><select class="input" id="gDepth" style="width:auto"><option value="9">${L('سريع', 'Quick')}</option><option value="12" selected>${L('متوازن', 'Balanced')}</option><option value="15">${L('عميق', 'Deep')}</option></select><span class="sm badc" id="gErr"></span></div></div>`;
      $('#gEx').onclick = () => $('#gPgn').value = OPERA;
      $('#gGo').onclick = () => { const t = new Chess(); if (!t.load_pgn($('#gPgn').value.trim(), { sloppy: true }) || !t.history().length) { $('#gErr').textContent = L('تعذّرت قراءة الـ PGN.', 'Could not read the PGN.'); return; } run(t, +$('#gDepth').value); }; };
    async function run(t, depth) {
      if (!Store.s.settings.engine) { $('#gErr').textContent = L('فعّل المحرك من الإعدادات أولًا.', 'Turn the engine on in settings first.'); return; }
      const h = t.header(); const hist = t.history({ verbose: true }); const x = new Chess(); const fens = [x.fen()]; hist.forEach(m => { x.move(m.san); fens.push(x.fen()); });
      $('#gMain').innerHTML = `<div class="panel"><b>${esc(h.White || L('الأبيض', 'White'))} — ${esc(h.Black || L('الأسود', 'Black'))}</b><div class="sm muted" style="margin:10px 0 6px" id="gP"></div><div class="bar steel"><i id="gPB" style="width:0"></i></div></div>`;
      const ev = [], best = [];
      for (let i = 0; i < fens.length; i++) { if (!live()) return; $('#gP').textContent = L(`يحلل المحرك ${i} من ${fens.length}`, `Analysing ${i} of ${fens.length}`); $('#gPB').style.width = i / fens.length * 100 + '%';
        const tg = new Chess(fens[i]); if (tg.in_checkmate()) { ev[i] = tg.turn() === 'w' ? -10000 : 10000; continue; } if (tg.game_over()) { ev[i] = 0; continue; }
        try { const r = await Engine.analyse(fens[i], { depth }); if (!live()) return; ev[i] = Engine.white(fens[i], r.lines[0] || { cp: 0 }); best[i] = r.best; } catch (e) { $('#gP').textContent = L('المحرك غير متاح.', 'Engine unavailable.'); return; } }
      const cls = [], acc = { w: [], b: [] };
      hist.forEach((m, i) => { const s = m.color === 'w' ? 1 : -1; const bf = wp(s * ev[i]), af = Math.max(wp(s * ev[i + 1]), ev[i + 2] != null && s * ev[i + 2] >= 9000 ? wp(s * ev[i + 2]) : 0); const drop = bf - af;
        acc[m.color].push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * Math.max(0, drop)) - 3.1669))); const c = best[i] === m.from + m.to + (m.promotion || '') ? null : CLS.find(c => drop >= c[0]); cls.push(c ? c[1] : null); });
      const av = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : 0;
      const game = { id: 'g' + Date.now().toString(36), t: Date.now(), white: h.White || L('الأبيض', 'White'), black: h.Black || L('الأسود', 'Black'), event: h.Event || '', date: h.Date || App.fmtDate(Date.now()), pgn: t.pgn(), plies: hist.length, ev, best, cls, accW: av(acc.w), accB: av(acc.b) };
      Store.s.games.unshift(game); Store.s.games = Store.s.games.slice(0, 40); Store.log({ k: 'an', n: hist.length }); Store.save(); curId = game.id; listDraw(); view(game);
    }
    function view(G) {
      const t = new Chess(); t.load_pgn(G.pgn, { sloppy: true }); const hist = t.history({ verbose: true }); let cur = hist.length; const fens = (() => { const y = new Chess(); const f = [y.fen()]; hist.forEach(m => { y.move(m.san); f.push(y.fen()); }); return f; })();
      $('#gMain').innerHTML = `<div class="arena"><div><div class="board-col"><div id="gEv"></div><div class="grow bsize" id="gB"></div></div>
          <div class="bd-tools" id="gNav" style="margin-top:6px">${['first', 'prev', 'next', 'last'].map(k => `<button class="ib" data-n="${k}" aria-label="${k}">${icon(App.lang() === 'ar' ? { first: 'last', prev: 'right', next: 'left', last: 'first' }[k] : { first: 'first', prev: 'left', next: 'right', last: 'last' }[k])}</button>`).join('')}</div>
          <div class="panel" style="margin-top:12px"><div class="sect-h" style="margin-bottom:6px"><h3>${L('منحنى التقييم', 'Evaluation graph')}</h3><span class="more xs muted">${L('من منظور الأبيض', 'White’s view')}</span></div><div class="fig" id="gFig" style="min-height:170px"></div></div></div>
        <div style="display:flex;flex-direction:column;gap:14px"><div class="panel"><b>${esc(G.white)} — ${esc(G.black)}</b><div class="xs muted">${esc([G.event, G.date].filter(Boolean).join(' · '))}</div>
          <div style="display:flex;justify-content:space-around;margin:16px 0">${ring(G.accW / 100, 80, 7, Math.round(G.accW) + '%', L('الأبيض', 'White'))}${ring(G.accB / 100, 80, 7, Math.round(G.accB) + '%', L('الأسود', 'Black'), 'var(--steel)')}</div>
          ${CLS.map(c => `<div class="row sm" style="padding:6px 0"><span>${T2(c[2])} <span class="san muted">${c[3]}</span></span><span class="end num">${G.cls.filter((x, i) => x === c[1] && i % 2 === 0).length} · ${G.cls.filter((x, i) => x === c[1] && i % 2 === 1).length}</span></div>`).join('')}</div>
          <div class="fb info" id="gNote"></div>
          <div class="panel"><div class="sect-h" style="margin-bottom:6px"><h3>${L('اللحظات الحاسمة', 'Key moments')}</h3></div><div id="gKey"></div></div>
          <div class="panel"><div class="mlist" id="gMoves"></div></div>
          <button class="btn s ghost" id="gDel" style="color:var(--bad);align-self:flex-start">${icon('trash')} ${L('احذف المباراة', 'Delete game')}</button></div></div>`;
      const b = App.board($('#gB'), { tools: true }); if (Store.s.settings.engine) $('#gEv').outerHTML = App.evalV(); const evb = el.querySelector('.evalv'); App.animateRings(el);
      const fig = $('#gFig'); if (roRef) roRef.disconnect();
      const show = () => { const x = new Chess(); for (let i = 0; i < cur; i++) x.move(hist[i].san); const m = hist[cur - 1]; b.position(x.fen(), App.posMarks(x, m)); App.setEval(evb, G.ev[cur] || 0);
        b.arrows(G.best[cur] ? [{ from: G.best[cur].slice(0, 2), to: G.best[cur].slice(2, 4), color: 'ok', op: .55 }] : []);
        const marks = {}; G.cls.forEach((c, i) => { if (c === 'blunder' || c === 'mistake') marks[i] = 'x'; }); $('#gMoves').innerHTML = App.moveList(hist.map(h => h.san), cur - 1, marks);
        const c = cur ? G.cls[cur - 1] : null; const cc = CLS.find(k => k[1] === c); const bs = cur && G.best[cur - 1] ? App.uciToSan(fens[cur - 1], [G.best[cur - 1]], 1)[0] : null;
        $('#gNote').className = 'fb ' + (cc && cc[0] >= 10 ? 'bad' : 'info'); $('#gNote').innerHTML = `${icon(cc ? 'alert' : 'info')}<div>${cur ? `${san(m.san)} ${cc ? `<b>${T2(cc[2])}</b> · ${L('الأفضل', 'best')} ${san(bs || '—')}` : `· ${Engine.fmt(G.ev[cur])}`}` : L('بداية المباراة', 'Start of the game')}</div>`;
        App.setCtx({ fen: x.fen(), moves: x.history(), label: `${G.white} — ${G.black}` }); chart(); };
      const chart = () => { const W = fig.clientWidth, H = fig.clientHeight; if (!W) return; const n = hist.length; const X = i => 6 + i / n * (W - 12), Y = v => H / 2 - (wp(v) - 50) / 50 * (H / 2 - 8);
        const d = G.ev.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
        fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="var(--line2)"/><path d="${d}L${X(n)} ${H / 2}L${X(0)} ${H / 2}Z" fill="var(--ink)" opacity=".07"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2"/>${G.cls.map((c, i) => c === 'blunder' || c === 'mistake' ? `<circle cx="${X(i + 1)}" cy="${Y(G.ev[i + 1])}" r="${c === 'blunder' ? 5 : 4}" fill="${c === 'blunder' ? 'var(--bad)' : 'var(--warn)'}" stroke="var(--bg2)" stroke-width="2"/>` : '').join('')}<line x1="${X(cur)}" x2="${X(cur)}" y1="0" y2="${H}" stroke="var(--steel)" stroke-dasharray="3 3"/><rect width="${W}" height="${H}" fill="transparent" id="hit"/></svg><div class="tip" hidden></div>`;
        const tip = fig.querySelector('.tip'); const at = e => Math.max(0, Math.min(n, Math.round((e.offsetX - 6) / (W - 12) * n)));
        fig.querySelector('#hit').onmousemove = e => { const i = at(e); tip.hidden = false; tip.style.left = Math.min(W - 140, X(i) + 8) + 'px'; tip.style.top = '4px'; tip.innerHTML = `${i ? App.numbered(hist.slice(0, i).map(h => h.san)).split(' ').slice(-1)[0] : L('البداية', 'Start')} · <span class="num">${Engine.fmt(G.ev[i])}</span>`; };
        fig.querySelector('#hit').onmouseleave = () => tip.hidden = true; fig.querySelector('#hit').onclick = e => { cur = at(e); show(); }; };
      roRef = new ResizeObserver(chart); roRef.observe(fig);
      const key = G.cls.map((c, i) => c === 'blunder' || c === 'mistake' ? i : -1).filter(i => i >= 0);
      $('#gKey').innerHTML = key.length ? key.map(i => `<div class="row sm" style="padding:7px 0"><span class="${G.cls[i] === 'blunder' ? 'badc' : ''}" style="color:${G.cls[i] === 'mistake' ? 'var(--warn)' : ''}">${icon('alert')}</span><button class="btn s ghost" data-go="${i + 1}" style="padding:0 6px">${san(App.numbered(hist.slice(0, i + 1).map(h => h.san)).split(' ').slice(-1)[0])}</button><span class="muted">${T2(CLS.find(c => c[1] === G.cls[i])[2])}</span><button class="ib end" data-ask="${i}" aria-label="${L('اسأل يوسف', 'Ask Youssef')}">${icon('spark')}</button></div>`).join('') : `<p class="empty">${L('لا أخطاء جسيمة.', 'No serious mistakes.')}</p>`;
      $('#gKey').onclick = e => { const g2 = e.target.closest('[data-go]'); if (g2) { cur = +g2.dataset.go; show(); } const a = e.target.closest('[data-ask]'); if (a) { cur = +a.dataset.ask + 1; show(); const i = +a.dataset.ask; Coach.open(L(`النقلة ${hist[i].san} اتصنفت ${T2(CLS.find(c => c[1] === G.cls[i])[2])}. اشرح ليه، وإيه كانت الفكرة الصح.`, `${hist[i].san} was rated a ${T2(CLS.find(c => c[1] === G.cls[i])[2])}. Explain why, and what the right idea was.`)); } };
      $('#gMoves').onclick = e => { const x = e.target.closest('[data-ply]'); if (x) { cur = +x.dataset.ply + 1; show(); } };
      $('#gNav').onclick = e => { const x = e.target.closest('[data-n]'); if (!x) return; cur = { first: 0, prev: Math.max(0, cur - 1), next: Math.min(hist.length, cur + 1), last: hist.length }[x.dataset.n]; show(); };
      $('#gDel').onclick = () => { Store.s.games = Store.s.games.filter(x => x.id !== G.id); Store.save(); curId = Store.s.games[0] && Store.s.games[0].id; listDraw(); curId ? view(Store.s.games[0]) : importer(); };
      show();
    }
    $('#gNew').onclick = importer;
    $('#gList').onclick = e => { const x = e.target.closest('[data-g]'); if (!x) return; curId = x.dataset.g; listDraw(); view(Store.s.games.find(g => g.id === curId)); };
    const PP = App.pending && App.pending.pgn; App.pending = null;
    listDraw(); const G = Store.s.games.find(g => g.id === curId);
    if (PP) { importer(); $('#gPgn').value = PP; const t = new Chess(); if (t.load_pgn(PP, { sloppy: true }) && t.history().length) run(t, 12); } else G ? view(G) : importer();
    return () => roRef && roRef.disconnect();
  };
})();
