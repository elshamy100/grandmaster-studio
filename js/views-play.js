/* قسم «العب»: بليتز 60 ثانية، جلسة اليوم 5 دقايق، ألعاب صغيرة (إيه الافتتاحية؟ / اقفش الفخ / العب زي مورفي)،
   البطولة (8 خصوم بشخصيات)، وتحدي صاحبك برابط. كلها مبنية على محرك تمارين واحد (App.drill). */
(function () {
  const { icon, esc, L, T2, san, D } = App; const A = ACADEMY;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuf = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const today = () => new Date(Store.startOfDay(Date.now())).toISOString().slice(0, 10);

  /* ───────── مصادر الأسئلة ───────── */
  function positions(onlyRep) {
    const out = [], seen = new Set(); const ops = onlyRep && Store.s.repertoire.length ? Store.s.repertoire.map(id => Store.op(id)) : A.openings;
    ops.forEach(op => Store.lines(op).forEach(l => { const mv = l.moves.split(' '); Store.userPlies(op, l).forEach(p => { const k = op.id + '|' + mv.slice(0, p).join(' '); if (seen.has(k)) return; seen.add(k);
      const exp = [...new Set(Store.lines(op).filter(x => { const y = x.moves.split(' '); return y.length > p && mv.slice(0, p).every((m, i) => y[i] === m); }).map(x => x.moves.split(' ')[p]))];
      out.push({ t: 'pos', op, line: l, p, moves: mv.slice(0, p), expect: exp }); }); }));
    return out;
  }
  function guessOpening(r = Math.random) {
    const op = A.openings[Math.floor(r() * A.openings.length)]; const l = op.lines[0]; const n = Math.min(l.moves.split(' ').length, 6 + Math.floor(r() * 4));
    const wrong = shuf(A.openings.filter(o => o !== op), r).slice(0, 3);
    return { t: 'mcq', moves: l.moves.split(' ').slice(0, n), side: 'w', prompt: `🕵️ ${L('إيه اسم الافتتاحية دي؟', 'Which opening is this?')}`, opts: shuf([op, ...wrong], r).map(o => D.name(o)), right: D.name(op), explain: D.f(op, 'summary') };
  }
  function traps() {
    const out = []; A.openings.forEach(op => op.lines.filter(l => (l.kind === 'trap' || l.kind === 'mistake') && l.err != null).forEach(l => { const mv = l.moves.split(' '); if (l.err + 1 >= mv.length) return;
      out.push({ t: 'pos', op, line: l, p: l.err + 1, moves: mv.slice(0, l.err + 1), expect: [mv[l.err + 1]], prompt: `🪤 ${L('الخصم لسه غلط بـ', 'The opponent just blundered with')} ${san(mv[l.err])}. ${L('عاقبه!', 'Punish it!')}`, explain: D.note(op, l, l.err + 1) || D.ln(op, l), noGrade: true }); }));
    return out;
  }
  const OPERA = 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'.split(' ');
  const OPERA_NOTES = { 4: L('مورفي بيضغط على المركز بسرعة.', 'Morphy hits the centre at once.'), 8: L('الوزير بياخد مع تطوير وتهديد.', 'The queen recaptures with development and threats.'), 12: L('Qb3 بتهاجم b7 وf7 مع بعض.', 'Qb3 eyes b7 and f7 at once.'), 18: L('تضحية الحصان: التطوير أهم من المادة!', 'Knight sac: development beats material!'), 22: L('التبييت الطويل بيجيب الطابية للعمود d المفتوح.', 'Long castling brings the rook to the open d-file.'), 30: L('تضحية الوزير الأسطورية!', 'The legendary queen sacrifice!'), 32: L('كش مات بالطابية. من أجمل الماتشات في التاريخ.', 'Mate by the rook. One of the most beautiful games ever.') };

  /* ───────── محرك التمارين ───────── */
  App.drill = function ({ title, kicker, tasks, time = 0, onEnd, intro, kind }) {
    let i = 0, score = 0, total = 0, wrongs = 0, best = 0, cmb = 0, wait = false, g = null, tEnd = 0, tick = null, endAt = 0; const isGen = typeof tasks === 'function'; const list = isGen ? [] : tasks;
    const task = k => isGen ? (list[k] = list[k] || tasks(k)) : list[k];
    const { el, close } = App.overlay(`<div class="lesson drill" role="dialog" aria-label="${esc(title)}">
      <div class="ls-top"><div><div class="kicker">${kicker || ''}</div><b>${esc(title)}</b></div><div class="dr-stats" style="margin-inline-start:auto"><span class="tag num" id="drS" dir="ltr"></span>${time ? `<span class="tag num dr-time" id="drT" dir="ltr"></span>` : ''}</div><button class="ib" data-close aria-label="${L('إغلاق', 'Close')}">${icon('x')}</button></div>
      <div class="ls-body"><div class="ls-board"><div id="drB"></div></div>
        <div class="ls-side"><div class="ls-coach"><div class="ls-av" id="drAv">${CoachFace()}</div><div><b>${L('الكوتش يوسف', 'Coach Youssef')}</b><div class="xs muted" id="drSub">${intro || ''}</div></div></div>
          <div class="ls-cap"><p id="drQ"></p><div id="drO" class="ex-opts"></div></div><div class="ls-prog"><i id="drBar"></i></div><div class="fb info" id="drFb" hidden></div><div id="drEnd"></div></div></div></div>`);
    const $ = q => el.querySelector(q);
    const b = new ChessUI.Board($('#drB'), Object.assign(App.boardOpts(), { mode: '2d', interactive: true, movable: () => (!wait && g && task(i) && task(i).t === 'pos') ? g.turn() : null, legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => answer({ from: f, to: t, promotion: p || 'q' }) }));
    const face = m => coachState($('#drAv'), m === 'good' ? (cmb >= 4 ? 'hype' : 'impressed') : m === 'bad' ? (Date.now() - t0 < 1200 ? 'roasting' : 'suspicious') : m || 'idle');
    const stats = () => { $('#drS').textContent = time ? `⚡ ${score}` : `${Math.min(i + 1, list.length)} / ${list.length}`; if (!time) $('#drBar').style.width = (i / list.length * 100) + '%'; };
    let t0 = 0;
    function show() {
      const q = task(i); if (!q) return end(); wait = false; face(''); $('#drFb').hidden = true; $('#drO').innerHTML = ''; stats();
      g = App.finalGame(q.moves); const last = g.history({ verbose: true }).slice(-1)[0]; b.set({ orientation: q.side || g.turn() }); b.position(g.fen(), Object.assign({ animate: false }, App.posMarks(g, last))); b.arrows([]); b.mark({ hint: [] });
      if (q.t === 'pos') { $('#drQ').innerHTML = q.prompt || `♟️ ${esc(D.name(q.op))} <span class="muted sm">· ${App.rich(D.ln(q.op, q.line))}</span><br>${L('إيه النقلة؟', 'Your move?')}`;
        if (q.hint) { const m = g.move(q.expect[0]); g.undo(); b.arrows([{ from: m.from, to: m.to, color: 'ok' }]); $('#drQ').innerHTML += `<br><span class="sm acc">🆕 ${L('نقلة جديدة: اتعلمها من السهم', 'New move: learn it from the arrow')}</span>`; } }
      else { $('#drQ').innerHTML = q.prompt; $('#drO').innerHTML = q.opts.map((o, k) => `<button class="btn ex-opt" data-i="${k}">${q.sanOpts ? san(o) : esc(o)}</button>`).join(''); }
      t0 = Date.now();
    }
    function result(ok, msg) {
      wait = true; total++; if (ok) { score++; cmb++; best = Math.max(best, cmb); } else { wrongs++; cmb = 0; } FX.sound(ok ? 'good' : 'bad'); FX.hit(ok, $('#drB')); face(ok ? 'good' : 'bad'); stats();
      const q = task(i); const f = $('#drFb'); f.hidden = false; f.className = 'fb ' + (ok ? 'ok' : 'bad'); f.innerHTML = `<div>${ok ? ['✅', '🔥', '💪', '👏'][score % 4] + ' ' + L('صح!', 'Correct!') : '❌ ' + (msg || '')}${q.explain && (!time || !ok) ? `<br><span class="sm muted">${App.rich(q.explain)}</span>` : ''}</div>`;
      setTimeout(() => { i++; if (time && Date.now() >= endAt) return end(); show(); }, time ? (ok ? 350 : 1100) : (ok ? 1100 : 2400));
    }
    function answer(mv) {
      const q = task(i); const m = g.move(mv); if (!m) return; const ok = q.expect.includes(m.san);
      if (q.op && !q.noGrade && kind === 'daily') { Store.lines(q.op).filter(l => { const y = l.moves.split(' '); return q.moves.every((x, k) => y[k] === x) && q.expect.includes(y[q.p]); }).forEach(l => Store.grade(q.op.id, l.id, q.p, ok, Date.now() - t0)); Store.log({ k: 'mv', o: q.op.id, l: q.line.id, p: q.p, ok: ok ? 1 : 0, ms: Date.now() - t0, m: kind }); }
      else Store.log({ k: 'pz', id: kind, ok: ok ? 1 : 0, ms: Date.now() - t0, th: kind });
      if (!ok) { g.undo(); const r = g.move(q.expect[0]); b.position(g.fen(), App.posMarks(g, r)); b.arrows([{ from: r.from, to: r.to, color: 'gold' }]); } else { b.position(g.fen(), App.posMarks(g, m)); b.flash(m.to, 'good'); }
      result(ok, L(`الصح: ${san(q.expect[0])}`, `Answer: ${san(q.expect[0])}`));
    }
    $('#drO').onclick = e => { const x = e.target.closest('[data-i]'); if (!x || wait) return; const q = task(i); const ok = q.opts[+x.dataset.i] === q.right;
      el.querySelectorAll('.ex-opt').forEach((y, k) => { y.disabled = true; if (q.opts[k] === q.right) y.classList.add('right'); else if (y === x) y.classList.add('wrong'); });
      Store.log({ k: 'pz', id: kind, ok: ok ? 1 : 0, th: kind }); result(ok, L(`الصح: ${q.right}`, `Answer: ${q.right}`)); };
    function end() {
      if (tick) clearInterval(tick); wait = true; Store.save(); $('#drBar').style.width = '100%'; el.querySelector('.ls-cap').hidden = true; $('#drFb').hidden = true;
      const st = { score, total, wrongs, best, pct: total ? score / total : 0 }; const r = onEnd ? onEnd(st) : {}; const xp = r.xp != null ? r.xp : score * 5; FX.xp(xp);
      const good = r.good != null ? r.good : st.pct >= .7; if (good) { FX.sound('win'); FX.burst(r.emojis || ['🎉', '⭐', '🔥'], 32); } face(good ? 'celebrating' : 'thinking');
      $('#drEnd').innerHTML = `<div class="ex-res ${good ? 'pass' : ''}"><div class="big">${r.emoji || (good ? '🏆' : '💪')}</div><b>${r.title || (good ? L('أداء ممتاز!', 'Great job!') : L('محاولة كويسة', 'Nice try'))}</b>
        <div class="num" style="font-size:30px;margin:6px 0">${time ? `⚡ ${score}` : `${score} / ${total}`}</div><p class="sm muted">${r.sub || ''} · +${xp} XP${best >= 3 ? ` · 🔥 ${best}` : ''}</p>${r.extra || ''}
        <div class="tags" style="justify-content:center;margin-top:12px">${r.buttons || ''}<button class="btn" data-a="again">${icon('undo')} ${L('تاني', 'Again')}</button><button class="btn ghost" data-a="close">${L('تمام', 'Done')}</button></div></div>`;
      $('#drEnd').onclick = e => { const x = e.target.closest('[data-a]'); if (!x) return; const a = x.dataset.a; if (r.on && r.on[a]) return r.on[a](); b.destroy(); close(); if (a === 'again') App.drill({ title, kicker, tasks: isGen ? tasks : list, time, onEnd, intro, kind }); };
    }
    el.querySelectorAll('[data-close]').forEach(x => x.addEventListener('click', () => { if (tick) clearInterval(tick); b.destroy(); }));
    if (time) { endAt = Date.now() + time * 1000; tick = setInterval(() => { const left = Math.max(0, endAt - Date.now()); const tt = $('#drT'); if (tt) { tt.textContent = '⏱ ' + Math.ceil(left / 1000); tt.classList.toggle('low', left < 10000); } if (left < 10000 && left % 1000 < 100) FX.sound('tick'); if (!left) { clearInterval(tick); if (!wait) end(); } }, 100); }
    show();
  };

  /* ───────── الألعاب ───────── */
  const encode = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const decode = s => { try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } };
  const shareBase = () => /github\.io$/.test(location.host) ? location.origin + location.pathname : 'https://elshamy100.github.io/grandmaster-studio/';
  function blitz(seed, challenge) {
    seed = seed || Math.floor(Math.random() * 1e9); const r = rng(seed); const order = shuf(positions(false), r);
    App.drill({ title: L('بليتز الافتتاحيات', 'Opening Blitz'), kicker: '⚡ 60 ' + L('ثانية', 'seconds'), time: 60, kind: 'blitz', intro: challenge ? L(`${challenge.n || 'صاحبك'} عمل ${challenge.s}. اكسره! 🔥`, `${challenge.n || 'Your friend'} scored ${challenge.s}. Beat it! 🔥`) : L('أكبر عدد نقلات صح في دقيقة!', 'Most correct moves in a minute!'),
      tasks: k => order[k % order.length], onEnd: st => { const prev = Store.s.blitzBest || 0; const rec = st.score > prev; if (rec) Store.s.blitzBest = st.score; Store.save(); if (st.score >= 15) setTimeout(() => Coach.react('beast'), 600);
        const link = shareBase() + '#play-ch' + encode({ s: st.score, n: Store.s.settings.name || '', seed });
        const vs = challenge ? (st.score > challenge.s ? L(`🏆 كسبت ${challenge.n || 'صاحبك'}! (${st.score} ضد ${challenge.s})`, `🏆 You beat ${challenge.n || 'your friend'}! (${st.score} vs ${challenge.s})`) : st.score === challenge.s ? L('🤝 تعادل!', '🤝 A tie!') : L(`😅 ${challenge.n || 'صاحبك'} لسه متقدم (${challenge.s} ضد ${st.score})`, `😅 ${challenge.n || 'Your friend'} is still ahead (${challenge.s} vs ${st.score})`)) : '';
        return { xp: st.score * 4, good: rec || st.score >= 8, emoji: rec ? '🏆' : '⚡', title: vs || (rec ? L('رقم قياسي جديد! 🎉', 'New record! 🎉') : L('خلص الوقت!', "Time's up!")), sub: L(`أفضل رقم: ${Math.max(prev, st.score)}`, `Best: ${Math.max(prev, st.score)}`),
          extra: `<p class="sm" style="margin-top:10px">🤝 ${L('ابعت التحدي لصاحبك، هيلعب نفس المواقف بالظبط:', 'Send the challenge, your friend gets the exact same positions:')}</p><div class="tags" style="justify-content:center;margin-top:6px"><button class="btn s pri" data-a="share">📤 ${L('شارك التحدي', 'Share challenge')}</button></div><input class="input" readonly dir="ltr" value="${esc(link)}" style="margin-top:8px;font-size:12px">`,
          on: { share: async () => { const txt = L(`عملت ${st.score} في بليتز الافتتاحيات ⚡ تقدر تكسرني؟`, `I scored ${st.score} in Opening Blitz ⚡ Can you beat me?`); try { if (navigator.share) await navigator.share({ title: 'GRANDIQ', text: txt, url: link }); else { await navigator.clipboard.writeText(txt + ' ' + link); App.toast(L('📋 الرابط اتنسخ', '📋 Link copied')); } } catch (e) { App.toast(L('انسخ الرابط من المربع', 'Copy the link from the box')); } } } }; } });
  }
  function daily() {
    const all = positions(true); const now = Store.endOfDay(Date.now());
    const due = shuf(all.filter(q => { const n = Store.s.srs[Store.key(q.op.id, q.line.id, q.p)]; return n && n.s && n.d <= now; })).slice(0, 3);
    const seen = shuf(all.filter(q => { const n = Store.s.srs[Store.key(q.op.id, q.line.id, q.p)]; return n && n.s; })).filter(q => !due.includes(q));
    const fresh = all.filter(q => { const n = Store.s.srs[Store.key(q.op.id, q.line.id, q.p)]; return !n || !n.s; }).sort((a, b) => a.p - b.p);
    const tasks = [...due, ...seen.slice(0, 3 - due.length)]; if (fresh[0]) tasks.push(Object.assign({}, fresh[0], { hint: true })); if (fresh[1]) tasks.push(fresh[1]);
    tasks.push(guessOpening()); const tr = shuf(traps())[0]; if (tr) tasks.push(tr);
    App.drill({ title: L('جلسة اليوم', "Today's session"), kicker: '☀️ ' + L('5 دقايق', '5 minutes'), kind: 'daily', tasks, intro: L('مراجعة، نقلة جديدة، ولغزين. يلا! ☕', 'Review, a new move, and two puzzles. Go! ☕'),
      onEnd: st => { const first = !(Store.s.daily || {})[today()]; (Store.s.daily = Store.s.daily || {})[today()] = st.score; Store.save(); Coach.say(L('☀️ خلّصت جلسة النهارده. نشوفك بكرة! 👋', '☀️ Today’s session is done. See you tomorrow! 👋'), 'good');
        return { xp: first ? 40 + st.score * 5 : st.score * 3, good: true, emoji: '☀️', title: L('جلسة النهارده خلصت! ✅', "Today's session done! ✅"), sub: L(`🔥 ${Store.streak()} يوم ورا بعض`, `🔥 ${Store.streak()}-day streak`) }; } });
  }
  function guessGame() { const r = Math.random; App.drill({ title: L('إيه الافتتاحية دي؟', 'Name that opening'), kicker: '🕵️', kind: 'guess', tasks: Array.from({ length: 8 }, () => guessOpening(r)), intro: L('بص على الرقعة وخمّن اسم الافتتاحية.', 'Look at the board and name the opening.') }); }
  function trapGame() { const t = shuf(traps()); App.drill({ title: L('اقفش الفخ', 'Punish the trap'), kicker: '🪤', kind: 'trap', tasks: t, intro: L('الخصم غلط. لاقي النقلة اللي تعاقبه!', 'The opponent erred. Find the punishment!'),
    onEnd: st => ({ xp: st.score * 10, emojis: ['🪤', '💥', '😈'] }) }); }
  function morphy() { const tasks = []; for (let p = 0; p < OPERA.length; p += 2) tasks.push({ t: 'pos', moves: OPERA.slice(0, p), expect: [OPERA[p]], side: 'w', prompt: `🎩 ${L('إنت بول مورفي، باريس 1858. إيه نقلتك؟', 'You are Paul Morphy, Paris 1858. Your move?')}`, explain: OPERA_NOTES[p] || '', noGrade: true });
    App.drill({ title: L('العب زي مورفي: ماتش الأوبرا', 'Play like Morphy: the Opera Game'), kicker: '🎩', kind: 'morphy', tasks, intro: L('خمّن نقلات مورفي واحدة واحدة.', "Guess Morphy's moves one by one."),
      onEnd: st => ({ xp: st.score * 8, emojis: ['🎩', '👑', '✨'], title: st.pct >= .8 ? L('بتفكر زي مورفي! 🎩', 'You think like Morphy! 🎩') : L('مورفي كان سابق عصره 😄', 'Morphy was ahead of his time 😄') }) }); }

  /* ───────── اعرف خصمك (Lichess) ───────── */
  const MAP = [[/Italian|Giuoco|Two Knights|Evans|Fried Liver/i, 'italian'], [/Ruy Lopez|Spanish|Berlin/i, 'ruy'], [/Sicilian/i, 'najdorf'], [/French/i, 'french'], [/Caro-Kann/i, 'caro'], [/Queen's Gambit|Slav/i, 'qgd'], [/King's Indian/i, 'kid'], [/London/i, 'london'], [/English/i, 'english']];
  const ourOp = name => { const m = MAP.find(([r]) => r.test(name || '')); return m ? Store.op(m[1]) : null; };
  function scout() {
    const { el, close } = App.dlg(L('🔍 اعرف خصمك', '🔍 Scout your opponent'), `<p class="sm muted" style="margin-bottom:10px">${L('اكتب اسم أي لاعب على Lichess. هحلل آخر 80 ماتش ليه وأقولك بيلعب إيه وتحضّر إيه.', 'Enter any Lichess username. I will analyse their last 80 games and tell you what they play and what to prepare.')}</p>
      <form id="scF" style="display:flex;gap:8px"><input class="input" id="scU" dir="ltr" placeholder="lichess username" autocomplete="off" required><button class="btn pri">${icon('search')}</button></form><div id="scR" style="margin-top:14px"></div>`);
    const $ = q => el.querySelector(q);
    $('#scF').onsubmit = async e => { e.preventDefault(); const u = $('#scU').value.trim(); if (!/^[\w-]{2,30}$/.test(u)) return; const R = $('#scR'); R.innerHTML = `<div class="skel" style="height:16px;margin:6px 0"></div><div class="skel" style="height:16px;width:70%"></div><p class="xs muted" style="margin-top:8px">${L('بجيب الماتشات من Lichess…', 'Fetching games from Lichess…')}</p>`;
      let games = []; try { const r = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(u)}?max=80&opening=true&moves=false&rated=true`, { headers: { Accept: 'application/x-ndjson' } }); if (r.status === 404) throw { code: 'nf' }; if (!r.ok) throw { code: 'net' }; games = (await r.text()).split('\n').filter(Boolean).map(x => { try { return JSON.parse(x); } catch (er) { return null; } }).filter(Boolean); }
      catch (er) { R.innerHTML = `<p class="fb bad sm">${er && er.code === 'nf' ? L('اللاعب ده مش موجود على Lichess.', 'That player does not exist on Lichess.') : L('تعذّر الوصول لـ Lichess. الميزة دي بتشتغل في الموقع وتطبيق الموبايل، مش جوه Claude.', 'Could not reach Lichess. This works on the website and the mobile app, not inside Claude.')}</p>`; return; }
      if (!games.length) { R.innerHTML = `<p class="muted sm">${L('مفيش ماتشات مقيّمة.', 'No rated games found.')}</p>`; return; }
      const agg = { white: {}, black: {} }; let wins = 0;
      games.forEach(g => { const col = (g.players.white.user || {}).name && g.players.white.user.name.toLowerCase() === u.toLowerCase() ? 'white' : 'black'; const name = (g.opening && g.opening.name || '?').split(':')[0]; agg[col][name] = (agg[col][name] || 0) + 1; if (g.winner === col) wins++; });
      const block = (col, title) => { const tot = Object.values(agg[col]).reduce((a, b) => a + b, 0); if (!tot) return ''; const top = Object.entries(agg[col]).sort((a, b) => b[1] - a[1]).slice(0, 4);
        return `<h3 style="margin:12px 0 8px">${title} <span class="xs muted">(${tot})</span></h3>${top.map(([n, c]) => { const op = ourOp(n); return `<div class="row sm" style="padding:7px 0"><span style="min-width:0;flex:1">${esc(n)}</span><b class="num">${Math.round(c / tot * 100)}%</b>${op ? `<button class="btn s" data-prep="${op.id}">🎯 ${esc(D.name(op))}</button>` : ''}</div>`; }).join('')}`; };
      const favW = Object.entries(agg.white).sort((a, b) => b[1] - a[1])[0], favB = Object.entries(agg.black).sort((a, b) => b[1] - a[1])[0];
      R.innerHTML = `<div class="fb info"><span class="sigil" style="width:40px;height:40px">${CoachFace()}</span><div>${L(`🔍 ${esc(u)} لعب ${games.length} ماتش وكسب ${Math.round(wins / games.length * 100)}%. بالأبيض بيحب ${esc(favW ? favW[0] : '؟')}، وبالأسود ${esc(favB ? favB[0] : '؟')}. حضّر الافتتاحيات اللي جنبها 🎯.`, `🔍 ${esc(u)} played ${games.length} games and won ${Math.round(wins / games.length * 100)}%. As White they love ${esc(favW ? favW[0] : '?')}, as Black ${esc(favB ? favB[0] : '?')}. Prepare the ones marked 🎯.`)}</div></div>
        ${block('white', L('لما بيلعب بالأبيض', 'When they play White'))}${block('black', L('لما بيلعب بالأسود', 'When they play Black'))}`;
      R.onclick = ev => { const x = ev.target.closest('[data-prep]'); if (!x) return; close(); App.go('opening-' + x.dataset.prep); };
      FX.sound('pop'); Store.log({ k: 'sc' }); };
    $('#scU').focus();
  }

  /* ───────── البطولة ───────── */
  const TOUR = [
    { id: 'omar', emoji: '🐣', name: ['عمر الصغير', 'Little Omar'], lvl: 1, op: 'italian', line: 'giuoco', opp: 'b', plies: 4, style: ['لسه بيتعلم، بيلعب e5 وبيطوّر بسرعة.', 'Still learning; plays e5 and develops fast.'] },
    { id: 'laila', emoji: '🙂', name: ['ليلى', 'Laila'], lvl: 1, op: 'london', line: 'main', opp: 'w', plies: 6, style: ['بتحب نظام لندن وبتلعبه في كل ماتش.', 'Loves the London System and plays it every game.'] },
    { id: 'hassan', emoji: '🧱', name: ['حسن الحيطة', 'Hassan the Wall'], lvl: 2, op: 'caro', line: 'advance', opp: 'b', plies: 6, style: ['دفاعي جدًا، بيلعب كارو-كان ومستني غلطتك.', 'Ultra-solid; plays the Caro-Kann and waits for your mistake.'] },
    { id: 'mazen', emoji: '🪤', name: ['مازن أبو الفخاخ', 'Mazen the Trapper'], lvl: 2, op: 'italian', line: 'twoknights', opp: 'b', plies: 8, style: ['بيعشق الفخاخ والهجوم على f7.', 'Loves traps and attacking f7.'] },
    { id: 'nader', emoji: '🥖', name: ['نادر الفرنساوي', 'Nader the Frenchman'], lvl: 3, op: 'french', line: 'winawer', opp: 'b', plies: 8, style: ['بيلعب الوينوار وبيكسر مركزك بـ c5.', 'Plays the Winawer and hits your centre with c5.'] },
    { id: 'tarek', emoji: '🏰', name: ['طارق الكلاسيكي', 'Tarek the Classic'], lvl: 3, op: 'qgd', line: 'qgd-main', opp: 'w', plies: 8, style: ['جامبيت الوزير بأسلوب المدرسة القديمة.', "Old-school Queen's Gambit."] },
    { id: 'sami', emoji: '⚔️', name: ['سامي الحاد', 'Sharp Sami'], lvl: 4, op: 'najdorf', line: 'english', opp: 'w', plies: 10, style: ['بيهاجم بالهجوم الإنجليزي وبيبيّت عكسك.', 'Storms with the English Attack and castles opposite.'] },
    { id: 'rashid', emoji: '👑', name: ['الجراند ماستر رشيد', 'Grandmaster Rashid'], lvl: 5, op: 'ruy', line: 'closed', opp: 'b', plies: 10, style: ['بطل البطولة. إسباني مغلق ونَفَس طويل.', 'The champion. Closed Ruy Lopez and endless patience.'] }];
  function tourState() { return Store.s.tour = Store.s.tour || { stage: 0, wins: {} }; }
  function playTour(k, el) {
    const o = TOUR[k]; const op = Store.op(o.op), line = Store.line(op, o.line); const me = o.opp === 'w' ? 'b' : 'w';
    App.match({ moves: line.moves.split(' ').slice(0, o.plies), side: me, level: o.lvl, title: L(`البطولة · الجولة ${k + 1}`, `Tournament · Round ${k + 1}`), opponent: { name: T2(o.name), emoji: o.emoji, intro: `${o.emoji} ${T2(o.name)}: «${L('يلا نشوف هتعمل إيه!', "Let's see what you've got!")}»` },
      onEnd: res => { const ts = tourState(); if (res === 'win') { ts.wins[o.id] = Date.now(); if (ts.stage === k) ts.stage = k + 1; Store.save(); if (k === TOUR.length - 1) { FX.burst(['👑', '🏆', '🎉', '🥇'], 60); Store.notify(L('👑 كسبت البطولة!', '👑 You won the tournament!')); Coach.say(L('👑 إنت بطل البطولة! أنا فخور بيك جدًا.', "👑 You're the champion! So proud of you."), 'good'); } else Coach.say(L(`🏆 كسبت ${T2(o.name)}! الجولة الجاية مستنياك.`, `🏆 You beat ${T2(o.name)}! The next round awaits.`), 'good'); }
        if (App.cur === 'play') App.route(); } });
  }

  /* ───────── الصفحة ───────── */
  App.views.play = function (el, param) {
    if (param && param.startsWith('ch')) { const c = decode(param.slice(2)); history.replaceState(null, '', '#play'); if (c) setTimeout(() => blitz(c.seed, c), 300); }
    const ts = tourState(); const d = (Store.s.daily || {})[today()] != null;
    const card = (id, emoji, t, sub, meta = '', cls = '') => `<button class="pcard ${cls}" data-g="${id}"><span class="pe">${emoji}</span><b>${t}</b><span class="sm muted">${sub}</span>${meta ? `<span class="pmeta">${meta}</span>` : ''}</button>`;
    el.innerHTML = `<div class="head"><div><div class="kicker">${L('العب واتعلم', 'Play to learn')}</div><h1>${L('ساحة الألعاب', 'Game Room')} 🎮</h1><p class="lead">${L('تمارين سريعة وممتعة مبنية على ذخيرتك. كل لعبة بتقوّي حاجة مختلفة.', 'Quick, fun drills built on your repertoire. Each game trains something different.')}</p></div></div>
      <div class="pgrid">
        ${card('daily', '☀️', L('جلسة اليوم', "Today's session"), L('مراجعة + نقلة جديدة + لغزين. 5 دقايق.', 'Review + a new move + two puzzles. 5 minutes.'), d ? '✅ ' + L('خلصت النهارده', 'Done today') : '🔥 ' + Store.streak() + ' ' + L('يوم', 'days'), d ? '' : 'hot')}
        ${card('blitz', '⚡', L('بليتز 60 ثانية', '60-second Blitz'), L('أكبر عدد نقلات صح في دقيقة. وتحدّى صحابك!', 'Most correct moves in a minute. Challenge friends!'), '🏆 ' + (Store.s.blitzBest || 0))}
        ${card('guess', '🕵️', L('إيه الافتتاحية دي؟', 'Name that opening'), L('بص على الموقف وخمّن اسمه.', 'Look at the position and name it.'))}
        ${card('trap', '🪤', L('اقفش الفخ', 'Punish the trap'), L('الخصم غلط غلطة مشهورة. عاقبه!', 'The opponent made a famous blunder. Punish it!'))}
        ${card('scout', '🔍', L('اعرف خصمك', 'Scout an opponent'), L('حلّل افتتاحيات أي لاعب على Lichess وحضّر ضده.', 'Analyse any Lichess player and prepare against them.'))}
        ${card('morphy', '🎩', L('العب زي مورفي', 'Play like Morphy'), L('خمّن نقلات ماتش الأوبرا 1858.', 'Guess the moves of the 1858 Opera Game.'))}
      </div>
      <section class="tour"><div class="sect-h" style="margin-top:34px"><h2>🏆 ${L('البطولة', 'The Tournament')}</h2><span class="more xs muted">${L(`${Object.keys(ts.wins).length} من ${TOUR.length} انتصارات`, `${Object.keys(ts.wins).length} of ${TOUR.length} wins`)}</span></div>
        <p class="sm muted" style="margin:-6px 0 16px">${L('8 خصوم، كل واحد بشخصية وافتتاحية مفضلة. اكسب عشان تفتح اللي بعده. يوسف هيقولك تحضّر إيه قبل كل ماتش.', 'Eight opponents, each with a personality and a pet opening. Win to unlock the next. Youssef tells you what to prepare.')}</p>
        <div class="ladder">${TOUR.map((o, k) => { const won = ts.wins[o.id], open = k <= ts.stage, op = Store.op(o.op), ln = Store.line(op, o.line);
          return `<div class="rung ${won ? 'won' : ''} ${open ? '' : 'locked'} ${k === ts.stage ? 'cur' : ''}"><span class="rk num">${k + 1}</span><span class="re">${open ? o.emoji : '🔒'}</span><div class="rb"><b>${T2(o.name)}</b> <span class="xs muted">${App.LEVELS[o.lvl].emoji} ${App.T2([App.LEVELS[o.lvl].ar, App.LEVELS[o.lvl].en])}</span>
            <div class="xs muted">${open ? T2(o.style) : L('اكسب الجولة اللي قبلها', 'Win the previous round')}</div>${open ? `<div class="xs" style="margin-top:4px">🎯 ${L('حضّر', 'Prepare')}: ${esc(D.name(op))} · ${App.rich(D.ln(op, ln))} ${FX.badge(op.id, ln.id)}</div>` : ''}</div>
            ${open ? `<div class="ra"><button class="btn s" data-prep="${k}">📚 ${L('حضّر', 'Prep')}</button><button class="btn s ${won ? '' : 'pri'}" data-tour="${k}">${won ? '🔁' : '⚔️'} ${won ? L('تاني', 'Replay') : L('العب', 'Play')}</button></div>` : ''}</div>`; }).join('')}</div></section>`;
    el.querySelector('.pgrid').onclick = e => { const x = e.target.closest('[data-g]'); if (!x) return; ({ daily, blitz: () => blitz(), guess: guessGame, trap: trapGame, morphy, scout })[x.dataset.g](); };
    el.querySelector('.ladder').onclick = e => { const p = e.target.closest('[data-prep]'), t = e.target.closest('[data-tour]');
      if (p) { const o = TOUR[+p.dataset.prep]; App.pending = { o: o.op, l: o.line, mode: Store.lineStats(Store.op(o.op), Store.line(Store.op(o.op), o.line)).started ? 'recall' : 'guided' }; App.go('arena'); }
      if (t) { const k = +t.dataset.tour; const o = TOUR[k]; const op = Store.op(o.op); Coach.say(L(`${o.emoji} ${T2(o.name)} ${T2(o.style)} خلّي بالك واكسبه! 💪`, `${o.emoji} ${T2(o.name)}: ${T2(o.style)} Stay sharp and win! 💪`), ''); playTour(k, el); } };
  };
  App.playGames = { blitz, daily, guessGame, trapGame, morphy };
})();
