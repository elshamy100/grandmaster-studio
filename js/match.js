/* ماتش كامل ضد Stockfish من أي موقف: بعد الافتتاحية، أو في البطولة. خمسة مستويات، تلميح، تراجع، استسلام، وحفظ للتحليل. */
(function () {
  const { icon, esc, L, san } = App;
  const LEVELS = [null,
    { skill: 0, depth: 1, ar: 'مبتدئ', en: 'Beginner', elo: '~800', emoji: '🐣' },
    { skill: 4, depth: 3, ar: 'هاوي', en: 'Casual', elo: '~1100', emoji: '🙂' },
    { skill: 9, depth: 6, ar: 'لاعب نادي', en: 'Club', elo: '~1500', emoji: '😎' },
    { skill: 14, depth: 9, ar: 'قوي', en: 'Strong', elo: '~1900', emoji: '🦁' },
    { skill: 20, depth: 13, ar: 'وحش', en: 'Monster', elo: '2400+', emoji: '🤖' }];
  App.LEVELS = LEVELS;

  App.match = function ({ fen, moves = [], side = 'w', level = Store.s.settings.matchLevel || 3, title, opponent, onEnd } = {}) {
    const g = new Chess(fen || undefined); if (!fen) moves.forEach(m => g.move(m));
    const startFen = fen || new Chess().fen(); const pre = [];
    let over = false, busy = false, hints = 0, undos = 0, lvl = level, played = 0; const opp = opponent || { name: L('Stockfish', 'Stockfish'), emoji: LEVELS[lvl].emoji };
    const { el, close } = App.overlay(`<div class="lesson match" role="dialog" aria-label="${L('ماتش ضد المحرك', 'Game vs engine')}">
      <div class="ls-top"><div><div class="kicker">♟️ ${title ? esc(title) : L('كمّل الماتش', 'Play it out')}</div><b>${L('إنت', 'You')} (${side === 'w' ? L('أبيض', 'White') : L('أسود', 'Black')}) ${L('ضد', 'vs')} <span id="mOpp"></span></b></div><button class="ib" data-close aria-label="${L('إغلاق', 'Close')}" style="margin-inline-start:auto">${icon('x')}</button></div>
      <div class="ls-body"><div class="ls-board"><div class="board-col"><div class="evalv" id="mEv"><i style="height:50%"></i></div><div class="grow" id="mB"></div></div></div>
        <div class="ls-side"><div class="ls-coach"><div class="ls-av" id="mAv">${CoachFace()}</div><div><b>${L('الكوتش يوسف', 'Coach Youssef')}</b><div class="xs muted" id="mSt"></div></div></div>
          ${opponent ? '' : `<div><div class="xs muted" style="margin-bottom:6px">${L('مستوى الخصم', 'Opponent level')}</div><div class="seg" id="mLv">${[1, 2, 3, 4, 5].map(n => `<button data-l="${n}" aria-pressed="${n === lvl}">${LEVELS[n].emoji} ${App.T2([LEVELS[n].ar, LEVELS[n].en])}</button>`).join('')}</div></div>`}
          <div class="fb info" id="mFb"></div>
          <div class="tags"><button class="btn s" id="mHint">${icon('bulb')} ${L('تلميح', 'Hint')}</button><button class="btn s" id="mUndo">${icon('undo')} ${L('تراجع', 'Take back')}</button><button class="btn s ghost" id="mRes" style="color:var(--bad)">🏳️ ${L('استسلم', 'Resign')}</button></div>
          <div class="panel" style="padding:10px 12px"><div class="mlist" id="mMoves" style="max-height:180px"></div></div><div id="mEnd"></div></div></div></div>`);
    const $ = q => el.querySelector(q);
    const b = new ChessUI.Board($('#mB'), Object.assign(App.boardOpts({ orientation: side }), { mode: '2d', interactive: true, tools: false, movable: () => (!over && !busy && g.turn() === side) ? side : null, legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => mine({ from: f, to: t, promotion: p || 'q' }) }));
    const say = (t, mood) => { const tone = { bad: 'bad', warning: 'bad', suspicious: 'bad', roasting: 'bad', good: 'ok', impressed: 'ok', hype: 'ok', celebrating: 'ok' }[mood] || 'info'; $('#mFb').className = 'fb ' + tone; $('#mFb').innerHTML = `<div>${t}</div>`; coachState($('#mAv'), mood === 'bad' ? 'warning' : mood === 'good' ? 'impressed' : mood || 'idle'); };
    let myT0 = Date.now();
    const oppName = () => opponent ? `${opp.emoji} ${esc(opp.name)}` : `${LEVELS[lvl].emoji} Stockfish · ${App.T2([LEVELS[lvl].ar, LEVELS[lvl].en])} <span class="muted xs num">${LEVELS[lvl].elo}</span>`;
    function draw(m) { b.position(g.fen(), App.posMarks(g, m)); const h = g.history(); $('#mMoves').innerHTML = App.moveList([...pre, ...h], pre.length + h.length - 1); $('#mMoves').scrollTop = 1e6; $('#mOpp').innerHTML = oppName(); }
    let lastEval = 0, lastBest = null;
    async function evalPos() { try { const r = await Engine.analyse(g.fen(), { depth: 10 }); if (!r.lines[0]) return null; const v = Engine.white(g.fen(), r.lines[0]); App.setEval($('#mEv'), v); lastBest = g.turn() === side ? r.best : null; return v; } catch (e) { return null; } }
    async function mine(mv) {
      const wasBest = lastBest; const m = g.move(mv); if (!m) return; played++; const fast = Date.now() - myT0 < 2500; const isBest = wasBest && wasBest === m.from + m.to + (m.promotion || ''); draw(m); if (end()) return; busy = true; $('#mSt').textContent = L('الخصم بيفكر…', 'Opponent is thinking…'); $('#mAv').parentElement.classList.add('is-thinking');
      const before = lastEval; const v = await evalPos(); if (v != null) { const s = side === 'w' ? 1 : -1; const drop = (before - v) * s; lastEval = v;
        const pick = k => { const P = Coach.LINES[k]; const x = P[Math.floor(Math.random() * P.length)]; return L(x[0], x[1]); };
        if (isBest && (m.captured || m.san.includes('+')) && drop <= 30 && Math.random() < .6) say(`${pick('brill')} <span class="san">${m.san}</span>`, 'hype');
        else if (drop > 250 && Math.random() < .45) say(`${pick('joke')} <span class="muted">(${Engine.fmt(v)})</span>`, 'roasting');
        else if (drop > 250 && fast) say(L(`😏 ${m.san} في ثانيتين؟ الخصم بيقولك شكرًا (${Engine.fmt(v)}). خد وقتك يا بطل.`, `😏 ${m.san} in two seconds? Your opponent says thanks (${Engine.fmt(v)}). Take your time, champ.`), 'roasting');
        else if (drop > 250) say(L(`😬 النقلة ${m.san} ضيّعت كتير (${Engine.fmt(v)}). شوف لو فيه تهديد.`, `😬 ${m.san} lost a lot (${Engine.fmt(v)}). Look for threats.`), 'warning');
        else if (drop > 120) say(L(`🧐 ${m.san}؟ مممم… مش أحسن حاجة (${Engine.fmt(v)}).`, `🧐 ${m.san}? Hmm… not the best (${Engine.fmt(v)}).`), 'suspicious');
        else if (drop < -150) say(L(`🔥 ${m.san}! يا سلام، دي نقلة كبار.`, `🔥 ${m.san}! Now that's a grown-up move.`), 'hype'); else say(L(`👍 ${m.san}. كمّل.`, `👍 ${m.san}. Carry on.`)); }
      await new Promise(r => setTimeout(r, 350));
      try { const L5 = LEVELS[lvl]; const r = await Engine.analyse(g.fen(), { depth: L5.depth, skill: L5.skill, movetime: 1500 }); if (over || !el.isConnected) return;
        const u = r.best; const em = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); draw(em); myT0 = Date.now(); evalPos().then(v => { if (v != null) lastEval = v; }); }
      catch (e) { say(L('المحرك مش متاح على الجهاز ده.', 'The engine is not available on this device.'), 'bad'); }
      busy = false; $('#mSt').textContent = ''; $('#mAv').parentElement.classList.remove('is-thinking'); end();
    }
    function end(resign) {
      let res = null; if (resign) res = 'loss'; else if (g.in_checkmate()) res = g.turn() === side ? 'loss' : 'win'; else if (g.in_draw() || g.in_stalemate() || g.in_threefold_repetition()) res = 'draw';
      if (!res) return false; over = true; const pts = { win: 25 * lvl, draw: 10 * lvl, loss: 5 }[res];
      Store.log({ k: 'gm', r: res, lv: lvl }); FX.xp(pts); FX.sound(res === 'win' ? 'win' : res === 'loss' ? 'bad' : 'good'); if (res === 'win') FX.burst(['🏆', '🎉', '👑', '⭐'], 40);
      if (res === 'win') b.banner(L('فزت!', 'You win!'), 'win'); else if (res === 'loss' && !resign) b.banner(L('كش مات', 'Checkmate'), 'mate');
      g.header('Event', title || 'GRANDIQ', 'White', side === 'w' ? (Store.s.settings.name || L('إنت', 'You')) : opp.name, 'Black', side === 'b' ? (Store.s.settings.name || L('إنت', 'You')) : opp.name, 'Result', res === 'draw' ? '1/2-1/2' : (res === 'win') === (side === 'w') ? '1-0' : '0-1'); if (fen) g.header('SetUp', '1', 'FEN', startFen); const pgn = g.pgn();
      $('#mEnd').innerHTML = `<div class="ex-res ${res === 'win' ? 'pass' : ''}"><div class="big">${{ win: '🏆', draw: '🤝', loss: '💪' }[res]}</div><b>${{ win: L('فزت! مبروك', 'You won! Congrats'), draw: L('تعادل محترم', 'A solid draw'), loss: L('خسرت المرة دي', 'Lost this time') }[res]}</b><p class="sm muted">+${pts} XP</p>
        <div class="tags" style="justify-content:center;margin-top:12px"><button class="btn pri" data-a="an">${icon('cpu')} ${L('حلّل الماتش', 'Analyse the game')}</button><button class="btn" data-a="again">${icon('undo')} ${L('ماتش تاني', 'Rematch')}</button><button class="btn ghost" data-a="close">${L('تمام', 'Done')}</button></div></div>`;
      if (res === 'win' && lvl >= 4) { const P = Coach.LINES.beast; const x = P[Math.floor(Math.random() * P.length)]; say(L(x[0], x[1]), 'celebrating'); } else say({ win: L('🏆 لعبت حلو! الافتتاحية اللي اتعلمتها ادّتك أفضلية.', '🏆 Well played! Your opening prep paid off.'), draw: L('🤝 تعادل كويس ضد المستوى ده.', '🤝 A good draw at this level.'), loss: L('💪 ولا يهمك. حلّل الماتش وشوف فين اتغيّر التقييم.', '💪 No worries. Analyse it and see where the evaluation swung.') }[res], res === 'win' ? 'celebrating' : res === 'loss' ? 'thinking' : 'impressed');
      $('#mEnd').onclick = e => { const x = e.target.closest('[data-a]'); if (!x) return; const a = x.dataset.a; b.destroy(); close(); onEnd && onEnd(res);
        if (a === 'an') { App.pending = { pgn }; App.go('games'); } if (a === 'again') App.match({ fen, moves, side, level: lvl, title, opponent, onEnd }); };
      return true;
    }
    $('#mHint').onclick = async () => { if (over || busy || g.turn() !== side) return; hints++; const r = await Engine.analyse(g.fen(), { depth: 12 }).catch(() => null); if (!r) return; const u = r.best; b.arrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: 'ok', op: .7 }]); say(L(`💡 المحرك بيقترح ${App.uciToSan(g.fen(), [u], 1)[0]}.`, `💡 The engine suggests ${App.uciToSan(g.fen(), [u], 1)[0]}.`)); };
    $('#mUndo').onclick = () => { if (over || busy || g.history().length < 2) return; g.undo(); g.undo(); undos++; draw(g.history({ verbose: true }).slice(-1)[0]); b.arrows([]); say(L('↩️ رجعنا نقلة. فكّر تاني.', '↩️ Taken back. Think again.')); };
    $('#mRes').onclick = () => { if (!over) end(true); };
    const lv = $('#mLv'); if (lv) lv.onclick = e => { const x = e.target.closest('[data-l]'); if (!x) return; if (played) { App.toast(L('المستوى بيتحدد قبل أول نقلة', 'Pick the level before your first move')); return; } lvl = +x.dataset.l; Store.s.settings.matchLevel = lvl; Store.save(); lv.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); draw(); };
    el.querySelectorAll('[data-close]').forEach(x => x.addEventListener('click', () => { over = true; Engine.stop(); b.destroy(); }));
    draw(); evalPos().then(v => { if (v != null) lastEval = v; });
    say(opponent ? (opponent.intro || L('يلا بينا! 💪', "Let's go! 💪")) : L('🎯 الافتتاحية خلصت. دلوقتي العب الماتش لآخره وشوف إزاي تستغل الموقف. اختار مستوى الخصم قبل أول نقلة.', '🎯 The opening is over. Now play it out and use your position. Pick the level before your first move.'));
    if (g.turn() !== side) { busy = true; setTimeout(async () => { const L5 = LEVELS[lvl]; const r = await Engine.analyse(g.fen(), { depth: L5.depth, skill: L5.skill, movetime: 1200 }).catch(() => null); busy = false; if (r && !over) { const u = r.best; const em = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); draw(em); } }, 600); }
  };
})();
