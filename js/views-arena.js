/* ساحة التدريب بأربعة أنماط، ومختبر التكتيك. */
(function () {
  const { icon, esc, L, T2, san, pct, secs, D } = App; const A = ACADEMY;
  const MODES = { guided: ['موجَّه', 'Guided', 'bulb', 'يوسف يوريك المربع والفكرة قبل كل نقلة.', 'The coach shows the target and idea before each move.'], recall: ['استرجاع', 'Recall', 'target', 'العب من دماغك. مفيش إجابات قبل ما تحاول.', 'Play from memory. No answers before you try.'], opponent: ['ضد الخصم', 'Vs Opponent', 'swords', 'الخصم بيختار ردود مختلفة من الشجرة كل مرة.', 'The opponent picks different replies from the tree each time.'], blind: ['معصوب العينين', 'Blindfold', 'eyeoff', 'القطع مستخبية. تخيّل الرقعة في دماغك.', 'Pieces are hidden. Visualise the board.'], clock: ['ساعة', 'Clock', 'clock', 'كل نقلة ليها وقت. لو الوقت خلص تتحسب غلطة.', 'Each move has a time limit. Time out = mistake.'] };

  App.views.arena = function (el) {
    const P = App.pending || {}; App.pending = null; const live = App.live;
    const queue = () => { const out = []; Store.dueLines().forEach(d => out.push({ o: d.op.id, l: d.l.id, mode: 'recall' }));
      Store.s.repertoire.forEach(id => { const o = Store.op(id); Store.lines(o).forEach(l => { const st = Store.lineStats(o, l); if (st.status !== 'mastered' && !out.some(x => x.o === o.id && x.l === l.id)) out.push({ o: o.id, l: l.id, mode: st.started ? 'recall' : 'guided' }); }); }); return out; };
    let sel = P.o ? P : (queue()[0] || App.nextStep()); let mode = P.mode || sel.mode || 'recall';
    let op = Store.op(sel.o), line = Store.line(op, sel.l); if (!line || line.kind === 'mistake') line = Store.lines(op)[0];
    let g, ply, waiting, t0, marks, errAt, hint, res, done, timers = [], analyzed = false, clk = null, fbBusy = false;
    const stopClock = () => { if (clk) { clearInterval(clk); clk = null; } };
    el.innerHTML = `
    <div class="head"><div><div class="kicker" id="aKick"></div><h1 id="aTitle"></h1><p class="lead" id="aSub"></p></div>
      <div class="acts"><button class="btn s" id="aLesson">🎧 ${L('درس يوسف', 'Lesson')}</button><button class="ib" id="aTalk" aria-pressed="${!!Store.s.settings.commentary}" title="${L('يوسف يعلّق بصوته', 'Youssef commentates aloud')}">🎙️</button><div class="seg" id="aMode">${Object.entries(MODES).map(([k, m]) => `<button data-m="${k}" aria-pressed="${k === mode}">${icon(m[2])}${L(m[0], m[1])}</button>`).join('')}</div></div></div>
    <div class="arena">
      <div><div class="board-col"><div id="aEv"></div><div class="grow bsize" id="aB"></div></div></div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="panel"><div class="opp"><span class="av" id="aAv"></span><div><b id="aOppN"></b><div class="xs muted" id="aOppS"></div></div><span class="mode-pill" id="aPill" style="margin-inline-start:auto"></span></div>
          <div style="display:flex;justify-content:space-between;margin:14px 0 6px" class="sm"><span class="muted">${L('التقدم في الخط', 'Line progress')}</span><b class="num" id="aProg"></b></div><div class="bar"><i id="aBar" style="width:0"></i></div><div class="pathbar" id="aPath"></div><div class="clockrow" id="aClock" hidden><span class="cl-t num" id="aClkT"></span><div class="bar warn"><i id="aClkB"></i></div><div class="seg" id="aClkS">${[5, 8, 12].map(n => `<button data-s="${n}" aria-pressed="${(Store.s.settings.clockSec || 8) === n}">${n}${L('ث', 's')}</button>`).join('')}</div></div></div>
        <div class="les-invite" id="aLes" hidden></div>
        <div class="fb info" id="aFb" aria-live="polite"></div>
        <div class="acts4"><button class="btn" id="bHint">${icon('bulb')}${L('تلميح', 'Hint')}</button><button class="btn" id="bExp">${icon('spark')}${L('اشرح', 'Explain')}</button><button class="btn" id="bRe">${icon('undo')}${L('أعد', 'Restart')}</button><button class="btn" id="bAn">${icon('cpu')}${L('حلّل', 'Analyze')}</button></div>
        <div class="tags"><button class="btn s" id="bShow" hidden>${icon('eye')} ${L('أظهر النقلة', 'Show the move')}</button><button class="btn s" id="bPeek" hidden>${icon('eye')} ${L('اختلس النظر', 'Peek')}</button></div>
        <form id="aForm" style="display:flex;gap:8px"><input class="input" id="aIn" dir="ltr" placeholder="${L('اكتب النقلة: Nf3', 'Type a move: Nf3')}" autocomplete="off" aria-label="${L('اكتب النقلة', 'Type a move')}"><button class="btn" aria-label="${L('العب', 'Play')}">${icon('send')}</button></form>
        <div class="panel"><div class="sect-h" style="margin-bottom:6px"><h3>${L('سجل النقلات', 'Moves')}</h3></div><div class="mlist" id="aMoves"></div></div>
        <div class="panel" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select class="input" id="aOp" aria-label="${L('الافتتاحية', 'Opening')}">${A.openings.map(o => `<option value="${o.id}">${esc(D.name(o))}</option>`).join('')}</select><select class="input" id="aLine" aria-label="${L('التفريعة', 'Line')}"></select></div>
      </div></div>`;
    const $ = q => el.querySelector(q);
    const b = App.board($('#aB'), { orientation: op.side, interactive: true, tools: true, movable: () => waiting ? g.turn() : null, legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => attempt({ from: f, to: t, promotion: p || 'q' }) });
    if (Store.s.settings.engine) $('#aEv').outerHTML = App.evalV(); const ev = el.querySelector('.evalv');
    const userTurn = () => (ply % 2 === 0) === (op.side === 'w');
    const cand = () => { const h = g.history(); return Store.lines(op).filter(l => { const m = l.moves.split(' '); return m.length > h.length && h.every((x, i) => x === m[i]); }); };
    const expected = () => [...new Set(cand().map(l => l.moves.split(' ')[ply]))].filter(m => mode === 'opponent' || m === line.moves.split(' ')[ply]);
    const shared = s => { const h = g.history(); return Store.lines(op).filter(l => { const m = l.moves.split(' '); return m.length > ply && h.every((x, i) => x === m[i]) && m[ply] === s; }); };
    const fb = (k, html) => { const f = $('#aFb'); f.className = 'fb ' + k; f.innerHTML = `${icon(k === 'ok' ? 'check' : k === 'bad' ? 'x' : 'info')}<div>${html}</div>`; };
    const probe = s => { const m = g.move(s); g.undo(); return m; };
    const canReveal = () => mode === 'guided' || !waiting || errAt[ply] > 0;
    function ctx() { App.setCtx({ fen: g.fen(), moves: g.history(), op: op.id, line: line.id, mode, expected: waiting ? expected()[0] : null }); }
    function start() {
      timers.forEach(clearTimeout); timers = []; stopClock(); $('#aClock').hidden = mode !== 'clock'; g = new Chess(); ply = 0; marks = {}; errAt = {}; hint = 0; res = { ok: 0, n: 0, ms: 0 }; done = false; analyzed = false;
      b.set({ orientation: op.side, blind: mode === 'blind' }); b.arrows([]); b.mark({ target: [], hint: [] }); b.position(g.fen(), { animate: false });
      Store.s.lastOpening = op.id; Store.s.lastLine = line.id; if (!Store.inRep(op.id)) { Store.s.repertoire.push(op.id); Store.notify(L(`أُضيفت «${op.name}» إلى ذخيرتك.`, `${op.en} was added to your repertoire.`)); } Store.save();
      $('#aKick').textContent = L('ساحة التدريب', 'Training Arena'); $('#aTitle').textContent = D.name(op);
      $('#aSub').innerHTML = `${mode === 'opponent' ? L('الخصم يختار التفريعة', 'The opponent chooses the line') : App.rich(D.ln(op, line))} · ${L('تلعب', 'You play')} ${T2(D.SIDE[op.side])} · ${T2(D.LEVEL[op.level])}`;
      el.querySelectorAll('#aMode button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === mode));
      const m = MODES[mode]; $('#aPill').className = 'mode-pill m-' + mode; $('#aPill').innerHTML = `${icon(m[2])}${L(m[0], m[1])}`;
      const oc = op.side === 'w' ? 'b' : 'w'; $('#aAv').innerHTML = `<svg viewBox="0 0 100 100" width="34" height="34" class="pt-${Store.s.settings.pieces}"><use href="#P-${mode === 'guided' ? 'k' : 'n'}" class="${oc}"/><use href="#P-${mode === 'guided' ? 'k' : 'n'}" class="sh"/></svg>`;
      $('#aOppN').textContent = mode === 'guided' ? L('يوسف بيوجّهك', 'Youssef guides you') : mode === 'opponent' ? L('خصم الأكاديمية', 'Academy opponent') : L('ذاكرتك', 'Your memory');
      $('#aOppS').textContent = L(MODES[mode][3], MODES[mode][4]);
      $('#bHint').hidden = mode === 'guided'; $('#bPeek').hidden = mode !== 'blind'; $('#aLine').disabled = mode === 'opponent'; if (ev) ev.style.visibility = mode === 'blind' ? 'hidden' : '';
      $('#aOp').value = op.id; $('#aLine').innerHTML = Store.lines(op).map(l => `<option value="${l.id}" ${l === line ? 'selected' : ''}>${esc(D.ln(op, l))}${l.kind === 'trap' ? ' ⚑' : ''} ${FX.badge(op.id, l.id)}</option>`).join('');
      moves(); prog(); pathbar(); fb('info', mode === 'guided' ? L('بص على السهم وافهم الفكرة، وبعدين العب النقلة.', 'Follow the arrow and the idea, then play the move.') : L('يلا بينا، العب نقلات الخطة بتاعتك.', 'Begin. Play your repertoire moves.'));
      const inv = $('#aLes'); inv.hidden = !(mode === 'guided' && !App.lessonSeen(op.id, line.id));
      if (!inv.hidden) { inv.innerHTML = `<div class="ls-mini">${CoachFace()}</div><div><b>🎧 ${L('أول مرة مع التفريعة دي؟', 'First time with this line?')}</b><div class="sm muted">${L('خلّي يوسف يشرحهالك بصوته الأول، والقطع بتتحرك مع كلامه.', 'Let Youssef explain it first, with the pieces moving as he talks.')}</div>
        <div class="tags" style="margin-top:8px"><button class="btn s pri" id="fLes">🎧 ${L('اسمع الدرس', 'Hear the lesson')}</button><button class="btn s ghost" id="fSkip">${L('لأ، يلا نلعب', 'Skip')}</button></div></div>`;
        $('#fLes').onclick = () => openLesson(); $('#fSkip').onclick = () => { inv.hidden = true; }; }
      evalNow(); advance();
    }
    function prog() { const tot = (mode === 'opponent' ? (cand()[0] || line) : line).moves.split(' ').length; $('#aProg').textContent = `${Math.min(ply, tot)} / ${tot}`; $('#aBar').style.width = Math.min(100, ply / tot * 100) + '%'; }
    function startClock() {
      stopClock(); const T = (Store.s.settings.clockSec || 8) * 1000; const st = Date.now(); const myPly = ply; let ticked = 0;
      const draw = () => { const left = Math.max(0, T - (Date.now() - st)); $('#aClkT').textContent = (left / 1000).toFixed(1); $('#aClkB').style.width = (left / T * 100) + '%'; $('#aClock').classList.toggle('low', left < 3000);
        if (left < 3000 && Math.floor(left / 1000) !== ticked) { ticked = Math.floor(left / 1000); FX.sound('tick'); }
        if (left <= 0) { stopClock(); if (!waiting || ply !== myPly || done) return; timeout(); } };
      draw(); clk = setInterval(draw, 100);
    }
    function timeout() { const e = expected()[0]; const m = probe(e); if (!errAt[ply]) { errAt[ply] = 1; res.n++; shared(e).forEach(l => Store.grade(op.id, l.id, ply, false, (Store.s.settings.clockSec || 8) * 1000)); Store.log({ k: 'mv', o: op.id, l: line.id, p: ply, ok: 0, ms: (Store.s.settings.clockSec || 8) * 1000, m: mode, pl: '⏱' }); Store.save(); }
      hint = 2; FX.sound('bad'); FX.hit(false, $('#aB')); b.arrows([{ from: m.from, to: m.to, color: 'gold' }]); b.mark({ target: [m.to] }); fb('bad', `⏰ ${L('الوقت خلص! النقلة كانت', "Time's up! It was")} ${san(e)}. ${L('العبها عشان تكمّل.', 'Play it to continue.')}`); }
    async function flashback(wrong) {
      if (fbBusy || !waiting) return; fbBusy = true; const keep = waiting; waiting = false; stopClock(); const t = new Chess(g.fen()); const w = t.move(wrong); if (!w) { fbBusy = false; waiting = keep; return; }
      fb('info', `⏪ ${L('لو لعبت', 'If you play')} ${san(wrong)}${L('… خليني أوريك اللي هيحصل', '… let me show you what happens')}`); b.position(t.fen(), App.posMarks(t, w)); b.arrows([]);
      let r = null; try { r = await Engine.analyse(t.fen(), { depth: 13 }); } catch (e) {}
      if (!live()) return;
      if (r && r.lines[0]) { const pv = r.lines[0].pv.slice(0, 4); const sans = []; const ev = Engine.white(t.fen(), r.lines[0]);
        for (const u of pv) { await new Promise(x => setTimeout(x, 800)); if (!live()) return; const mm = t.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); if (!mm) break; sans.push(mm.san); b.position(t.fen(), App.posMarks(t, mm)); b.arrows([{ from: mm.from, to: mm.to, color: 'bad', op: .7 }]); }
        const sideV = op.side === 'w' ? ev : -ev; const verdict = sideV < -150 ? L('😱 هتخسر مادة أو موقفك هيبوظ.', '😱 You lose material or your position collapses.') : sideV < 0 ? L('😕 موقفك بيبقى أسوأ.', '😕 Your position gets worse.') : L('🤔 مش كارثة، بس النظرية أحسن.', "🤔 Not a disaster, but theory is better.");
        fb('bad', `⏪ ${san(wrong)} → ${sans.map(x => san(x)).join(' ')}<br>${L('التقييم بعدها', 'Evaluation after')}: <b class="num">${Engine.fmt(ev)}</b>. ${verdict}<div class="tags" style="margin-top:8px"><button class="btn s pri" id="fBack">↩️ ${L('رجّعني وأجرّب تاني', 'Take me back')}</button></div>`);
        Coach.say(verdict, 'warning'); await new Promise(x => { const bb = $('#fBack'); if (bb) bb.onclick = x; else x(); }); }
      else await new Promise(x => setTimeout(x, 1200));
      if (!live()) return; const last = g.history({ verbose: true }).slice(-1)[0]; b.position(g.fen(), App.posMarks(g, last)); b.arrows([]); waiting = keep; fbBusy = false; fb('info', L('يلا، جرّب النقلة الصح.', 'Go on, find the right move.')); if (mode === 'clock') startClock();
    }
    function pathbar() { const p = FX.path(op.id, line.id); const nx = FX.nextStep(op.id, line.id);
      $('#aPath').innerHTML = FX.STEPS.map(([k, m, t, e]) => `<button class="pstep ${p[k] ? 'done' : ''} ${nx && nx[0] === k ? 'next' : ''} ${mode === m ? 'cur' : ''}" data-step="${m}" title="${App.T2(t)}"><span class="pe">${p[k] ? e : (nx && nx[0] === k ? '▶' : '·')}</span><span class="pt">${App.T2(t)}</span></button>`).join(''); }
    function openLesson() { App.lesson(op.id, line.id, { onDone: () => { mode = 'guided'; start(); } }); }
    function openExam() { App.exam(op.id, line.id, { onDone: (go, pass) => { if (go === 'recall') { mode = 'recall'; start(); } else if (go === 'next') afterStep(); } }); }
    function afterStep() { const nx = FX.nextStep(op.id, line.id); if (nx && nx[0] === 'x') return openExam(); if (nx) { mode = nx[1]; start(); return; } nextLine(); }
    function nextLine() { const ls = Store.lines(op); const nl = ls.find(l => l !== line && !FX.path(op.id, l.id).x);
      if (nl) { line = nl; mode = 'guided'; start(); Coach.say(L(`👉 يلا على التفريعة اللي بعدها: «${D.ln(op, nl)}».`, `👉 On to the next line: "${D.ln(op, nl)}".`), 'good'); return; }
      const fresh = A.openings.filter(o => !Store.opStats(o).studied).sort((a, b) => a.level - b.level)[0];
      FX.burst(['🏆', '👑', '🎉'], 36); Coach.say(L(`🏆 خلّصت كل تفريعات ${D.name(op)}! ${fresh ? `اقتراحي الجاي: ${D.name(fresh)}.` : ''}`, `🏆 You finished every line of the ${D.name(op)}! ${fresh ? `Next I suggest: ${D.name(fresh)}.` : ''}`), 'celebrating');
      if (fresh) { op = fresh; line = Store.lines(op)[0]; mode = 'guided'; start(); } }
    function moves() { $('#aMoves').innerHTML = App.moveList(g.history(), g.history().length - 1, marks) || `<span class="xs muted" style="grid-column:1/-1">${L('لم تُلعب نقلات بعد.', 'No moves yet.')}</span>`; }
    function evalNow(force) { if (!ev || mode === 'blind') return; if (!force && !canReveal()) return; const fen = g.fen(); Engine.analyse(fen, { depth: 11 }).then(r => { if (live() && g.fen() === fen && r.lines[0]) { App.setEval(ev, Engine.white(fen, r.lines[0])); if (force) { const u = r.best; b.arrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: 'ok', op: .7 }]); if (force !== 'quiet') fb('info', `${L('المحرك', 'Engine')}: <b class="num">${Engine.fmt(Engine.white(fen, r.lines[0]))}</b> · ${L('الأفضل', 'best')} ${san(App.uciToSan(fen, [u], 1)[0] || '')}`); } } }).catch(() => {}); }
    function advance() {
      const c = cand(); prog(); if (!c.length || (mode !== 'opponent' && ply >= line.moves.split(' ').length)) return finish();
      if (mode === 'opponent' && !c.includes(line)) line = c[Math.floor(Math.random() * c.length)];
      if (userTurn()) { waiting = true; t0 = Date.now(); hint = 0; b.mark({ target: [], hint: [] }); b.arrows([]); $('#bShow').hidden = true;
        if (mode === 'guided') { const e = expected()[0]; const m = probe(e); if (Store.s.settings.commentary) App.say(L('العب ', 'Play ') + e + (D.note(op, line, ply) ? '. ' + D.note(op, line, ply) : '')); b.mark({ target: [m.to] }); b.arrows([{ from: m.from, to: m.to, color: 'ok' }]); const note = D.note(op, line, ply); fb('info', `${L('دورك', 'Your move')}: ${san(e)}${note ? `<br><span class="muted">${App.rich(note)}</span>` : ''}`); }
        else if (ply > 0 && !$('#aFb').classList.contains('ok')) fb('info', L('دورك. إيه النقلة الصح هنا؟', 'Your move. What does theory say?'));
        if (mode === 'clock') startClock();
        ctx();
      } else { waiting = false; ctx(); timers.push(setTimeout(() => { const opts = [...new Set(c.map(l => l.moves.split(' ')[ply]))];
        const mv = mode === 'opponent' ? opts[Math.floor(Math.random() * opts.length)] : line.moves.split(' ')[ply];
        if (mode === 'opponent') { const lc = c.filter(l => l.moves.split(' ')[ply] === mv); if (!lc.includes(line)) line = lc[Math.floor(Math.random() * lc.length)]; }
        const m = g.move(mv); ply++; b.position(g.fen(), App.posMarks(g, m)); moves(); evalNow();
        if (Store.s.settings.commentary && mode !== 'guided') { const n = D.note(op, line, ply - 1); App.say(L('الخصم لعب ', 'Opponent plays ') + m.san + (n ? '. ' + n.split(/[.:،]/)[0] : '')); }
        advance(); }, ply === 0 ? 450 : 600)); }
    }
    function attempt(mv) {
      if (!waiting || done) return; const m = g.move(mv); if (!m) return; g.undo(); const exp = expected(); const ms = Date.now() - t0;
      if (exp.includes(m.san)) { stopClock(); g.move(m.san); waiting = false; const clean = !errAt[ply] && hint < 2; if (Store.s.settings.commentary && mode !== 'guided') App.say(clean ? L(['تمام', 'برافو', 'ممتاز', 'صح'][ply % 4], ['Good', 'Bravo', 'Excellent', 'Right'][ply % 4]) : L('أيوه كده', 'There you go'));
        if (mode !== 'guided') shared(m.san).forEach(l => Store.grade(op.id, l.id, ply, clean, ms)); if (mode === 'opponent') { const lc = shared(m.san); if (!lc.includes(line)) line = lc[0]; }
        Store.log(mode === 'guided' ? { k: 'gd', o: op.id, l: line.id, p: ply } : { k: 'mv', o: op.id, l: line.id, p: ply, ok: clean ? 1 : 0, ms, m: mode }); res.n++; if (clean) { res.ok++; res.ms += ms; } marks[ply] = clean ? 'ok' : 'x';
        if (mode !== 'guided') { FX.hit(clean, $('#aB')); if (clean) FX.xp(mode === 'blind' ? 8 : 5, $('#aB')); } FX.sound('good');
        b.position(g.fen(), App.posMarks(g, m)); b.flash(m.to, 'good'); b.mark({ target: [], hint: [] }); b.arrows([]);
        fb('ok', `${san(m.san)} ${clean ? L('صح 👌', 'correct') : L('صح بعد محاولة', 'correct after a retry')}${mode !== 'guided' ? ` · ${secs(ms)}` : ''}<br><span class="muted">${App.rich(D.note(op, line, ply) || App.describe(m, g))}</span>`);
        ply++; moves(); Store.save(); evalNow(); Coach.react(clean ? 'ok' : 'retry'); advance(); return; }
      if (!errAt[ply]) { errAt[ply] = 1; res.n++; if (mode !== 'guided') { shared(exp[0]).forEach(l => Store.grade(op.id, l.id, ply, false, ms)); Store.log({ k: 'mv', o: op.id, l: line.id, p: ply, ok: 0, ms, m: mode, pl: m.san }); } Store.save(); } else errAt[ply]++;
      FX.sound('bad'); if (mode !== 'guided') FX.hit(false, $('#aB'));
      b.flash(m.to, 'bad'); b.flash(m.from, 'bad'); $('#bShow').hidden = false; Coach.react('bad', { n: errAt[ply], fast: ms < 1500 });
      fb('bad', `${san(m.san)} ${L('دي مش النقلة بتاعتنا هنا.', 'is not your repertoire move.')} ${errAt[ply] >= 2 ? L('خد تلميح أو خليني أوريك النقلة.', 'Use a hint or show the move.') : L('فكّر في خطة الافتتاحية وجرّب تاني.', 'Think about the plan and try again.')}${Store.s.settings.engine && mode !== 'blind' ? `<div class="tags" style="margin-top:8px"><button class="btn s" id="fFlash">⏪ ${L('وريني ليه غلط', 'Show me why')}</button></div>` : ''}`);
      const fl = $('#fFlash'); if (fl) { const wrongSan = m.san; fl.onclick = () => flashback(wrongSan); }
      if (Store.s.settings.commentary) App.say(L('لأ، مش دي. فكّر تاني', 'No, not that one. Think again'));
    }
    function finish() {
      done = true; waiting = false; stopClock(); b.mark({ target: [], hint: [] }); ctx(); const st = Store.lineStats(op, line); const acc = res.n ? res.ok / res.n : 1;
      if (st.status === 'mastered' && !Store.s.ach['m-' + op.id + line.id]) { Store.s.ach['m-' + op.id + line.id] = Date.now(); Store.notify(L(`أتقنت «${line.name}».`, `You mastered "${D.ln(op, line)}".`)); b.banner(L('تفريعة متقنة', 'Line mastered'), 'win'); }
      const stepK = { guided: 'g', recall: 'r', opponent: 'o', blind: 'b' }[mode]; const earned = stepK && (stepK === 'g' || (stepK === 'r' ? acc >= .99 : acc >= .8)) && FX.mark(op.id, line.id, stepK);
      if (earned) { FX.sound('win'); FX.burst(stepK === 'b' ? ['👑', '✨', '🎉'] : ['⭐', '✨', '🎉'], 30); FX.xp(stepK === 'b' ? 60 : 30); } else if (acc >= .99 && mode !== 'guided') { FX.sound('win'); FX.burst(['🎉', '✨'], 18); }
      const nx = FX.nextStep(op.id, line.id); const nxt = nx ? (nx[0] === 'x' ? `📝 ${L('ادخل الامتحان', 'Take the exam')}` : `${nx[3]} ${L('الخطوة الجاية', 'Next step')}: ${App.T2(nx[2])}`) : `👉 ${L('التفريعة اللي بعدها', 'Next line')}`;
      const why = !earned && stepK && stepK !== 'g' && !FX.path(op.id, line.id)[stepK] ? (stepK === 'r' ? L('عشان تاخد النجمة لازم تلعبها كلها من غير غلط.', 'To earn the star, play it all with no mistakes.') : L('عشان تاخد النجمة محتاج دقة 80% أو أكتر.', 'To earn the star you need 80%+ accuracy.')) : '';
      setTimeout(() => Coach.say(earned ? L(`${stepK === 'b' ? '👑' : '⭐'} برافو! خدت نجمة «${App.T2(FX.STEPS.find(x => x[0] === stepK)[2])}». ${nx ? 'الخطوة الجاية: ' + App.T2(nx[2]) + '.' : ''}`, `${stepK === 'b' ? '👑' : '⭐'} Bravo! You earned the "${App.T2(FX.STEPS.find(x => x[0] === stepK)[2])}" star. ${nx ? 'Next: ' + App.T2(nx[2]) + '.' : ''}`) : why ? '💡 ' + why : L('👍 خلصنا الخط.', '👍 Line done.'), earned ? 'celebrating' : why ? 'thinking' : 'impressed'), 700);
      Store.save(); pathbar(); const q = queue().filter(x => !(x.o === op.id && x.l === line.id)); const nd = Math.min(...Store.userPlies(op, line).map(p => (Store.s.srs[Store.key(op.id, line.id, p)] || {}).d || Infinity));
      fb(acc >= .99 ? 'ok' : 'info', `<b>${L('خلصنا الخط', 'Line complete')}: ${App.rich(D.ln(op, line))}</b><br>${L('الدقة', 'Accuracy')} ${pct(acc)} · ${L('متوسط الزمن', 'avg time')} ${secs(res.ok ? res.ms / res.ok : null)}<br><span class="muted">${L('إتقان الخط', 'Line mastery')} ${pct(st.mastery)}${isFinite(nd) ? ` · ${L('المراجعة القادمة', 'next review')} ${App.fmtDate(nd)}` : ''}</span>
        ${why ? `<br><span class="sm">💡 ${why}</span>` : ''}<div class="tags" style="margin-top:10px"><button class="btn s pri" id="fStep">${nxt}</button><button class="btn s" id="fPlay">♟️ ${L('كمّل الماتش ضد المحرك', 'Play it out vs engine')}</button><button class="btn s" id="fA">${icon('undo')} ${L('أعد', 'Again')}</button>${q.length && nx ? `<button class="btn s" id="fN">${icon('play')} ${L('التالي', 'Next')}: ${App.rich(D.ln(Store.op(q[0].o), Store.line(q[0].o, q[0].l)))}</button>` : ''}</div>`);
      $('#fStep').onclick = afterStep; $('#fA').onclick = start; $('#fPlay').onclick = () => App.match({ moves: g.history(), side: op.side, title: D.name(op) + ' · ' + D.ln(op, line) }); const n = $('#fN'); if (n) n.onclick = () => { op = Store.op(q[0].o); line = Store.line(op, q[0].l); if (mode !== 'opponent') mode = q[0].mode; start(); }; const r = $('#fR'); if (r) r.onclick = () => { mode = 'recall'; start(); };
      prog(); evalNow('quiet');
    }
    $('#bHint').onclick = () => { if (!waiting) return; const m = probe(expected()[0]); hint = Math.max(hint, 1); b.mark({ hint: [m.from] }); if (mode === 'blind') { b.peek(true); timers.push(setTimeout(() => b.peek(false), 900)); }
      fb('info', L(`حرّك ال${ChessUI.NAMES.ar[m.piece]} اللي على المربع المنوّر.`, `Move the ${ChessUI.NAMES.en[m.piece]} on the highlighted square.`)); };
    $('#bShow').onclick = () => { if (!waiting || !errAt[ply]) return; const e = expected()[0]; const m = probe(e); hint = 2; b.arrows([{ from: m.from, to: m.to, color: 'gold' }]); b.mark({ target: [m.to] }); fb('info', `${L('النقلة الصح', 'The theory move')}: ${san(e)}. ${L('العبها دلوقتي عشان تثبت في دماغك.', 'Play it now to lock it in.')}`); };
    $('#bPeek').onclick = () => { b.peek(true); hint = Math.max(hint, 1); timers.push(setTimeout(() => b.peek(false), 1500)); };
    $('#bRe').onclick = start; $('#aLesson').onclick = openLesson;
    $('#aTalk').onclick = e => { const on = !Store.s.settings.commentary; Store.s.settings.commentary = on; Store.save(); e.currentTarget.setAttribute('aria-pressed', on); if (on) App.say(L('أنا معاك، هعلّق على كل نقلة 🎙️', "I'm with you, I'll call every move")); else App.Voice.stop(); App.toast(on ? L('🎙️ يوسف هيعلّق بصوته', '🎙️ Youssef will commentate') : L('🔇 التعليق الصوتي اتقفل', '🔇 Commentary off')); };
    $('#aClkS').onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; Store.s.settings.clockSec = +x.dataset.s; Store.save(); $('#aClkS').querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); if (waiting && mode === 'clock') startClock(); };
    $('#aPath').onclick = e => { const x = e.target.closest('[data-step]'); if (!x) return; if (x.dataset.step === 'exam') return openExam(); mode = x.dataset.step; start(); };
    $('#bAn').onclick = () => { if (!canReveal()) { fb('info', L('جرّب الأول، والتحليل هيتفتح بعد ما تحاول.', 'Try the move first; analysis unlocks after your attempt.')); return; } evalNow(true); };
    $('#bExp').onclick = () => { const h = g.history(); const last = h[h.length - 1];
      Coach.open(waiting && !canReveal() ? L('اشرح لي الموقف الحالي وما الذي يجب أن أفكر فيه، من غير ما تقول النقلة.', 'Explain the current position and what I should think about, without revealing the move.') : last ? L(`اشرح النقلة ${last} وفكرتها في هذه التفريعة.`, `Explain ${last} and its idea in this line.`) : L('اشرح فكرة هذه التفريعة.', 'Explain the idea of this line.'), { mode: 'hint' }); };
    $('#aForm').onsubmit = e => { e.preventDefault(); const v = $('#aIn').value.trim(); if (!v) return; const m = g.moves({ verbose: true }).find(x => x.san.replace(/[+#]/g, '') === v.replace(/[+#]/g, '')); if (!m) { fb('bad', `${san(v)} ${L('ليست نقلة قانونية هنا.', 'is not legal here.')}`); return; } $('#aIn').value = ''; attempt({ from: m.from, to: m.to, promotion: m.promotion }); };
    $('#aMode').onclick = e => { const x = e.target.closest('[data-m]'); if (x) { mode = x.dataset.m; start(); } };
    $('#aOp').onchange = e => { op = Store.op(e.target.value); line = Store.lines(op).find(l => Store.lineStats(op, l).status !== 'mastered') || Store.lines(op)[0]; start(); };
    $('#aLine').onchange = e => { line = Store.line(op, e.target.value); start(); };
    start(); return () => { timers.forEach(clearTimeout); stopClock(); App.Voice && App.Voice.stop(); };
  };

  /* ───────── مختبر التكتيك ───────── */
  const PC = ['potd', 'fork', 'pin', 'skewer', 'discovered', 'double', 'mate', 'defense'];
  App.views.tactics = function (el) {
    const P = App.pending || {}; App.pending = null; const day = Math.floor(Store.startOfDay(Date.now()) / Store.DAY);
    const potd = A.puzzles[day % A.puzzles.length]; let cat = 'potd', pz = P.puzzle ? A.puzzles.find(p => p.id === P.puzzle) : potd; if (P.puzzle) cat = pz.cat;
    let g, step, sol, failed, t0, tick, done, timers = [];
    el.innerHTML = `
    <div class="head"><div><div class="kicker">${L('المختبر', 'The lab')}</div><h1>${L('مختبر التكتيك', 'Tactical Lab')}</h1><p class="lead">${L('حركات بتتكرر في كل ماتش. كل حل هنا متراجع بمحرك Stockfish، وأي نقلة بتحقق الهدف بتتقبل.', 'Patterns that recur in every game. Every solution is verified with Stockfish, and any move that achieves the goal is accepted.')}</p></div></div>
    <div class="lab">
      <div class="shelfwrap"><div class="shelfv" id="tCats"></div></div>
      <div class="lab-bg"><div class="board-col"><div class="grow bsize" id="tB"></div></div></div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="panel"><div class="xs muted" id="tCat"></div><h2 id="tTheme" style="margin:4px 0 6px"></h2><p id="tGoal"></p>
          <div style="display:flex;align-items:center;gap:14px;margin-top:14px"><span class="timer num" id="tTime">0.0</span><span id="tDiff"></span><span class="tag" id="tSide" style="margin-inline-start:auto"></span></div></div>
        <div class="fb info" id="tFb" aria-live="polite"></div>
        <div class="tags"><button class="btn s" id="tHint">${icon('bulb')} ${L('تلميح', 'Hint')}</button><button class="btn s" id="tSol">${icon('eye')} ${L('الحل', 'Solution')}</button><button class="btn s ghost" id="tRe">${icon('undo')} ${L('أعد', 'Retry')}</button><button class="btn s pri" id="tNext">${L('التالي', 'Next')} ${icon(App.lang() === 'ar' ? 'left' : 'right')}</button></div>
        <div class="panel"><div class="sect-h" style="margin-bottom:8px"><h3>${L('ألغاز هذا القسم', 'Puzzles in this set')}</h3></div><div class="plist" id="tList"></div></div>
        <div class="panel"><div class="sect-h" style="margin-bottom:6px"><h3>${L('سجل الأداء', 'Performance history')}</h3></div><div id="tHist" class="sm"></div></div>
      </div></div>`;
    const $ = q => el.querySelector(q);
    const b = App.board($('#tB'), { interactive: true, tools: true, movable: () => (!done && g && g.turn() === pz.fen.split(' ')[1]) ? g.turn() : null, legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => move({ from: f, to: t, promotion: p || 'q' }) });
    const fb = (k, h) => { const f = $('#tFb'); f.className = 'fb ' + k; f.innerHTML = `${icon(k === 'ok' ? 'check' : k === 'bad' ? 'x' : 'info')}<div>${h}</div>`; };
    const setOf = () => cat === 'potd' ? [potd] : A.puzzles.filter(p => p.cat === cat);
    function mates(game, n) { const out = []; for (const m of game.moves()) { game.move(m); let ok = game.in_checkmate(); if (!ok && n > 1 && !game.game_over()) { ok = true; for (const r of game.moves()) { game.move(r); const w = mates(game, 1).length > 0; game.undo(); if (!w) { ok = false; break; } } } game.undo(); if (ok) out.push(m); } return out; }
    const accepted = () => pz.sol ? (step === 0 ? Object.keys(pz.sol) : (pz.sol[g.history()[0]] || {}).a || []) : (step === 0 ? sol : mates(g, 1));
    function cats() { $('#tCats').innerHTML = `<div class="potd"><div class="xs muted">${L('لغز اليوم', 'Puzzle of the day')}</div><button data-c="potd" aria-pressed="${cat === 'potd'}" style="width:100%;margin-top:6px">${icon('trophy')}<span>${esc(D.pz(potd, 'theme'))}</span>${(Store.s.puzzles[potd.id] || {}).solved ? `<small class="okc">${icon('check')}</small>` : ''}</button></div>` +
      PC.slice(1).map(c => { const ps = A.puzzles.filter(p => p.cat === c); const sv = ps.filter(p => (Store.s.puzzles[p.id] || {}).solved).length; return `<button data-c="${c}" aria-pressed="${cat === c}">${T2(D.PCAT[c])}<small>${sv}/${ps.length}</small></button>`; }).join(''); }
    function list() { $('#tList').innerHTML = setOf().map(p => `<button data-p="${p.id}" aria-pressed="${p === pz}" title="${esc(D.pz(p, 'theme'))}">${ChessUI.mini(p.fen, { orientation: p.fen.split(' ')[1], board: Store.s.settings.board, pieces: Store.s.settings.pieces })}${(Store.s.puzzles[p.id] || {}).solved ? `<span class="s">${icon('check')}</span>` : ''}</button>`).join('');
      const h = []; A.puzzles.forEach(p => (Store.s.puzzles[p.id]?.hist || []).forEach(x => h.push({ ...x, p }))); h.sort((a, c) => c.t - a.t);
      $('#tHist').innerHTML = h.length ? h.slice(0, 7).map(x => `<div class="row" style="padding:7px 0"><span class="${x.ok ? 'okc' : 'badc'}">${icon(x.ok ? 'check' : 'x')}</span><span>${esc(D.pz(x.p, 'theme'))}</span><span class="end num xs muted">${secs(x.ms)}</span></div>`).join('') : `<p class="empty">${L('لم تحاول أي لغز بعد.', 'No attempts yet.')}</p>`; }
    function load(p) {
      timers.forEach(clearTimeout); timers = []; pz = p; g = new Chess(pz.fen); step = 0; failed = false; done = false; sol = pz.sol ? null : mates(g, pz.mate);
      b.set({ orientation: pz.fen.split(' ')[1] }); b.position(g.fen(), Object.assign({ animate: false }, App.posMarks(g))); b.arrows([]); b.mark({ hint: [], target: [] });
      $('#tCat').textContent = T2(D.PCAT[pz.cat]); $('#tTheme').textContent = D.pz(pz, 'theme'); $('#tGoal').textContent = D.pz(pz, 'goal');
      $('#tDiff').innerHTML = `${App.diff(pz.level)} <span class="xs muted">${T2(D.LEVEL[pz.level])}</span>`; $('#tSide').textContent = pz.fen.split(' ')[1] === 'w' ? L('الأبيض يلعب', 'White to play') : L('الأسود يلعب', 'Black to play');
      fb('info', pz.def ? L('شوف الخصم ناوي على إيه الأول، وبعدين اقفله.', 'Find the opponent’s threat first, then stop it.') : L('دوّر على الكش الأول، بعدين الأخذ، بعدين التهديد.', 'Checks first, then captures, then threats.'));
      t0 = Date.now(); clearInterval(tick); tick = setInterval(() => { if (!done) $('#tTime').textContent = ((Date.now() - t0) / 1000).toFixed(1); }, 100);
      App.setCtx({ fen: g.fen(), moves: [], label: L('لغز: ', 'Puzzle: ') + D.pz(pz, 'theme'), expected: accepted()[0] }); cats(); list();
    }
    function record(ok) { const ms = Date.now() - t0; const r = Store.s.puzzles[pz.id] || { attempts: 0, solved: false, best: null, hist: [] }; r.attempts++; if (ok) { r.solved = true; r.best = r.best ? Math.min(r.best, ms) : ms; }
      r.hist = [...(r.hist || []), { t: Date.now(), ok: ok ? 1 : 0, ms }].slice(-20); Store.s.puzzles[pz.id] = r; Store.log({ k: 'pz', id: pz.id, ok: ok ? 1 : 0, ms, th: pz.cat }); Store.save(); list(); cats(); }
    function move(mv) {
      const m = g.move(mv); if (!m) return; const ok = accepted().includes(m.san) || g.in_checkmate();
      if (ok) { b.position(g.fen(), App.posMarks(g, m)); b.flash(m.to, 'good'); b.mark({ hint: [] }); b.arrows([]);
        const fin = g.in_checkmate() || (pz.sol ? (step === 1 || pz.sol[m.san] == null) : (pz.mate === 1 || step === 1));
        if (fin) return solved();
        step = 1; fb('ok', `${san(m.san)} ${L('حلوة! استنى الخصم يرد…', 'is strong. Wait for the reply…')}`);
        timers.push(setTimeout(() => { let r; if (pz.sol) r = g.move(pz.sol[m.san].r); else { const rs = g.moves({ verbose: true }); r = g.move(rs[Math.floor(Math.random() * rs.length)].san); }
          b.position(g.fen(), App.posMarks(g, r)); fb('info', `${L('الخصم لعب', 'Opponent played')} ${san(r.san)}. ${L('كمّل وخلّصها.', 'Finish it.')}`); App.setCtx({ fen: g.fen(), moves: g.history(), label: D.pz(pz, 'theme'), expected: accepted()[0] }); }, 650)); return; }
      g.undo(); b.flash(m.to, 'bad'); if (!failed) { failed = true; record(false); } FX.sound('bad'); Coach.react('pzbad');
      fb('bad', `${san(m.san)} ${pz.def ? L('مش بتوقف التهديد.', 'does not stop the threat.') : L('مش هي. فين القطعة اللي مش متحمية؟', 'does not achieve the goal. Which piece is loose?')}`);
    }
    function solved() { done = true; if (!failed) { record(true); FX.xp(20); FX.burst(['🎯', '💥', '⭐'], 22); } FX.sound('win'); Coach.react('pzok', { fast: !failed && Date.now() - t0 < 7000 }); b.banner(g.in_checkmate() ? L('كش مات', 'Checkmate') : L('أحسنت', 'Well done'), 'win');
      fb('ok', `<b>${failed ? L('اتحلّت بعد محاولة', 'Solved after a retry') : L('حل نضيف 👌', 'Clean solve')}</b> · ${((Date.now() - t0) / 1000).toFixed(1)}${L(' ث', 's')}<br><span class="muted">${App.rich(D.pz(pz, 'explain'))}</span>`); }
    $('#tHint').onclick = () => { if (done) return; const s = accepted()[0]; if (!s) return; const m = g.move(s); g.undo(); b.mark({ hint: [m.from] }); fb('info', L(`القطعة المهمة: ال${ChessUI.NAMES.ar[m.piece]} اللي على المربع المنوّر.`, `Key piece: the ${ChessUI.NAMES.en[m.piece]} on the highlighted square.`)); };
    $('#tSol').onclick = () => { if (done) return; const s = accepted()[0]; const m = g.move(s); g.undo(); if (!failed) { failed = true; record(false); } b.arrows([{ from: m.from, to: m.to, color: 'gold' }]); fb('info', `${L('الحل', 'Solution')}: ${san(s)}. ${App.rich(D.pz(pz, 'explain'))}`); };
    $('#tRe').onclick = () => load(pz);
    $('#tNext').onclick = () => { const s = cat === 'potd' ? A.puzzles : setOf(); const i = s.indexOf(pz); load(s[(i + 1) % s.length]); };
    $('#tCats').onclick = e => { const x = e.target.closest('[data-c]'); if (!x) return; cat = x.dataset.c; load(setOf()[0]); };
    $('#tList').onclick = e => { const x = e.target.closest('[data-p]'); if (x) load(A.puzzles.find(p => p.id === x.dataset.p)); };
    load(pz); return () => { clearInterval(tick); timers.forEach(clearTimeout); };
  };
})();
