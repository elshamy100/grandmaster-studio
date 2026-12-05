/* الأستاذ: مدرب ذكي حاضر في لوحة جانبية بكل الشاشات، يقرأ الرقعة الحالية وتحليل المحرك وتقدمك. */
(function () {
  const { icon, esc, L, san, D } = App;
  const C = { msgs: [], hosts: new Set(), busy: false, ctl: null };
  const sigil = (s = 40) => `<span class="sigil" style="width:${s}px;height:${s}px">${CoachFace()}</span>`;
  const NAME = () => L('يوسف', 'Youssef');
  const ACTIONS = () => [['why', 'quiz', L('لماذا هذه النقلة؟', 'Why this move?')], ['line', 'tree', L('اشرح التفريعة', 'Explain the line')], ['plan', 'target', L('الخطة', 'The plan')], ['hint', 'bulb', L('تلميح', 'Hint')], ['test', 'quiz', L('اختبرني', 'Quiz me')], ['mist', 'alert', L('ناقش أخطائي', 'My mistakes')]];

  /* ───── Gemini احتياطيًا خارج Claude: المفتاح على هذا الجهاز فقط، لا يُزامَن ولا يدخل النسخة الاحتياطية ───── */
  const GK = 'gms-gemini-key', GM = 'gms-gemini-model', GM_DEF = 'gemini-flash-latest';
  const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const lsSet = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  /* أكتر من مفتاح: لما حصة مفتاح تخلص (429) نكمّل بالي بعده تلقائي. الحصة بتتجدد الساعة 8 الصبح بتوقيت جرينتش (نص الليل بتوقيت كاليفورنيا). */
  const GX = 'gms-gemini-spent';
  const spent = () => { try { return JSON.parse(localStorage.getItem(GX) || '{}'); } catch (e) { return {}; } };
  const resetAt = () => { const d = new Date(); const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 8)); if (r <= d) r.setUTCDate(r.getUTCDate() + 1); return +r; };
  const Gemini = {
    keys: () => lsGet(GK).split(/[\s,;]+/).map(x => x.trim()).filter(x => x.length > 20),
    key() { const ks = Gemini.keys(), sp = spent(), now = Date.now(); return ks.find(k => !(sp[k.slice(-8)] > now)) || ks[0] || ''; },
    /* علّم المفتاح الحالي إنه خلص، ورجّع true لو فيه مفتاح تاني لسه شغال */
    rotate(k) { const ks = Gemini.keys(); if (ks.length < 2) return false; const sp = spent(); sp[(k || Gemini.key()).slice(-8)] = resetAt(); try { localStorage.setItem(GX, JSON.stringify(sp)); } catch (e) {} const now = Date.now(); return ks.some(x => !(sp[x.slice(-8)] > now)); },
    status() { const ks = Gemini.keys(), sp = spent(), now = Date.now(); return { total: ks.length, live: ks.filter(k => !(sp[k.slice(-8)] > now)).length }; },
    raw: () => lsGet(GM).trim(), model: () => lsGet(GM).trim() || GM_DEF, DEF: GM_DEF,
    set(key, model) { lsSet(GK, (key || '').trim()); lsSet(GM, (model || '').trim()); try { localStorage.removeItem(GX); } catch (e) {} render(); },
    async sample(msgs, opts = {}) { const k = Gemini.key(); try { return await Gemini.sample1(msgs, opts, k); } catch (e) { if (e.code === 'rate_limited' && Gemini.rotate(k)) return Gemini.sample(msgs, opts); throw e; } },
    async sample1(msgs, { signal, onText } = {}, key) {
      const contents = msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
      const fail = code => { const e = new Error(code); e.code = code; return e; };
      let res;
      try { res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(Gemini.model())}:streamGenerateContent?alt=sse`, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents, generationConfig: { temperature: .6 } }) }); }
      catch (e) { throw fail(e.name === 'AbortError' ? 'aborted' : 'network'); }
      if (!res.ok) throw fail(res.status === 429 ? 'rate_limited' : res.status === 404 ? 'bad_model' : (res.status === 400 || res.status === 401 || res.status === 403) ? 'bad_key' : 'network');
      const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', text = '';
      for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i;
        while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line.startsWith('data:')) continue;
          try { const j = JSON.parse(line.slice(5)); const parts = j.candidates?.[0]?.content?.parts || []; const t = parts.filter(p => !p.thought).map(p => p.text || '').join(''); if (t) { text += t; onText && onText({ text }); } } catch (e) {} } }
      if (!text) throw fail('empty'); return text;
    }
  };
  App.Gemini = Gemini;

  /* ───── Claude API بمفتاحك (اختياري): أحسن في الشرح بالمصري. مدفوع حسب الاستخدام، مفيهوش صوت. ───── */
  const CK = 'gms-claude-key', CM = 'gms-claude-model', CM_DEF = 'claude-sonnet-5-5';
  const Claude = {
    key: () => lsGet(CK).trim(), model: () => lsGet(CM).trim() || CM_DEF, DEF: CM_DEF,
    set(key, model) { lsSet(CK, (key || '').trim()); lsSet(CM, (model || '').trim()); render(); },
    async sample(msgs, { signal, onText } = {}) {
      const fail = code => { const e = new Error(code); e.code = code; return e; };
      const sys = msgs.filter(m => m.role === 'system').map(m => m.content).join('\n\n');
      const messages = msgs.filter(m => m.role !== 'system').map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
      let res; try { res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-api-key': Claude.key(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify(Object.assign({ model: Claude.model(), max_tokens: 4000, stream: true, messages }, sys ? { system: sys } : {})) }); }
      catch (e) { throw fail(e.name === 'AbortError' ? 'aborted' : 'network'); }
      if (!res.ok) throw fail(res.status === 429 || res.status === 529 ? 'rate_limited' : res.status === 404 ? 'bad_model' : (res.status === 401 || res.status === 403) ? 'bad_key' : res.status === 400 ? 'no_credit' : 'network');
      const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', text = '';
      for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i;
        while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line.startsWith('data:')) continue;
          try { const j = JSON.parse(line.slice(5)); if (j.type === 'content_block_delta' && j.delta && j.delta.text) { text += j.delta.text; onText && onText({ text }); } } catch (e) {} } }
      if (!text) throw fail('empty'); return text;
    }
  };
  App.Claude = Claude;
  /* الذكاء: Claude نفسه (جوه Claude) ← مفتاح Claude بتاعك ← Gemini بكل مفاتيحه. لو واحد وقع بنكمّل باللي بعده. */
  const AI = {
    list: () => [Claude.key() && Claude, Gemini.key() && Gemini].filter(Boolean),
    async sample(msgs, opts = {}) { let last; for (const p of AI.list()) { try { return await p.sample(msgs, opts); } catch (e) { last = e; if (e.code === 'aborted') throw e; } } throw last || Object.assign(new Error('none'), { code: 'none' }); },
    name: () => App.cap.sample ? 'Claude' : Claude.key() ? 'Claude API' : Gemini.key() ? 'Gemini' : ''
  };
  App.AI = AI;
  const sampler = () => App.cap.sample || (AI.list().length ? AI.sample : null);

  function ctx() { const c = App.ctx || {}; const g = c.fen ? new Chess(c.fen) : new Chess(); return Object.assign({ fen: g.fen(), moves: [], label: L('الوضع الابتدائي', 'Starting position') }, c); }
  function ctxText(c) { const op = c.op && Store.op(c.op), ln = op && c.line && Store.line(op, c.line);
    const tail = c.moves && c.moves.length ? ' · ' + App.numbered(c.moves).split(' ').slice(-3).join(' ') : '';
    return (op ? D.name(op) + (ln ? ' · ' + D.ln(op, ln) : '') : (c.label || '')) + tail; }
  function mountDrawer(el) {
    el.innerHTML = `<div class="drawer-in"><div class="dh">${sigil()}<div><b>${L('الكوتش يوسف', 'Coach Youssef')}</b><div class="xs muted" data-status>${L('مدربك الخاص', 'Your private coach')}</div></div><button class="ib" data-clear title="${L('محادثة جديدة', 'New conversation')}" style="margin-inline-start:auto">${icon('undo')}</button><button class="ib" data-x aria-label="${L('إغلاق', 'Close')}">${icon('x')}</button></div>
      <div class="ctxline">${icon('grid')}<span data-ctx></span></div><div class="msgs" data-msgs></div><div class="qa" data-qa></div>
      <form class="composer" data-form><button type="button" class="ib" data-mic hidden aria-label="${L('تحدث', 'Speak')}">${icon('mic')}</button><textarea class="input" rows="1" data-in placeholder="${L('اسأل عن الموقف أو الخطة…', 'Ask about the position or plan…')}" aria-label="${L('سؤالك', 'Your question')}"></textarea><button class="btn pri" aria-label="${L('إرسال', 'Send')}">${icon('send')}</button></form></div>`;
    bindHost(el); el.querySelector('[data-x]').onclick = () => toggle(false);
  }
  function bindHost(el) {
    C.hosts.add(el); const $ = s => el.querySelector(s);
    $('[data-qa]').innerHTML = ACTIONS().map(([k, ic, t]) => `<button type="button" data-a="${k}">${icon(ic)}${esc(t)}</button>`).join('');
    $('[data-qa]').onclick = e => { const b = e.target.closest('[data-a]'); if (b) action(b.dataset.a); };
    $('[data-form]').onsubmit = e => { e.preventDefault(); const v = $('[data-in]').value; $('[data-in]').value = ''; ask(v); };
    $('[data-in]').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('[data-form]').requestSubmit(); } };
    $('[data-clear]') && ($('[data-clear]').onclick = () => { C.ctl && C.ctl.abort(); C.msgs = []; render(); });
    $('[data-msgs]').onclick = async e => { const s = e.target.closest('[data-say]'); if (s && App.cap.tts) { try { await App.cap.tts.speak(C.msgs[+s.dataset.say].text.slice(0, 2000), { voice: Store.s.settings.voice, language: Store.s.settings.lang === 'en' ? 'en' : undefined }); } catch (er) {} } };
    const d = App.cap.dictation; const mic = $('[data-mic]');
    if (d && mic) { mic.hidden = false; let base = ''; mic.onclick = () => { if (mic.dataset.on) { d.stop(); return; } base = $('[data-in]').value ? $('[data-in]').value + ' ' : '';
      d.onPartial(({ text }) => $('[data-in]').value = base + text); d.onFinal(({ text }) => { base += text + ' '; $('[data-in]').value = base; }); d.onState(({ state }) => { mic.dataset.on = state === 'listening' ? '1' : ''; mic.style.color = state === 'listening' ? 'var(--acc)' : ''; }); d.start().catch(() => {}); }; }
    refreshCtx(); render();
  }
  function refreshCtx() { floatVis(); const c = ctx(); C.hosts.forEach(h => { if (!h.isConnected) { C.hosts.delete(h); return; } const t = h.querySelector('[data-ctx]'); if (t) t.innerHTML = App.rich(ctxText(c)); const hb = h.querySelector('[data-a=hint]'); if (hb) hb.hidden = !c.expected; }); }
  function render() {
    C.hosts.forEach(h => { if (!h.isConnected) { C.hosts.delete(h); return; } const box = h.querySelector('[data-msgs]'); box.innerHTML = '';
      if (!C.msgs.length) { const d = document.createElement('div'); d.className = 'msg ai'; d.textContent = L('أهلًا بيك، أنا يوسف مدربك. بشوف معاك الرقعة اللي قدامك وتحليل المحرك وتقدّمك، فاسألني عن أي نقلة أو خطة.', 'Welcome, I am Youssef, your coach. I can see the board in front of you, the engine’s analysis and your progress, so ask me about any move or plan.') + (sampler() ? (App.cap.sample ? '' : L(`\n\n(الردود عبر ${AI.name()})`, `\n\n(Replies via ${AI.name()})`)) : L('\n\nللردود: افتح الأكاديمية داخل Claude، أو ضع مفتاح Gemini المجاني من الإعدادات.', '\n\nFor replies: open the Academy inside Claude, or add a free Gemini key in Settings.')); box.appendChild(d); }
      C.msgs.forEach((m, i) => { const d = document.createElement('div'); d.className = 'msg ' + (m.role === 'user' ? 'me' : 'ai');
        if (m.card) { const c = document.createElement('div'); c.style.cssText = 'display:flex;gap:10px;align-items:center;margin-bottom:8px'; c.innerHTML = `<div style="width:76px;flex:none">${ChessUI.mini(m.card.fen, { board: Store.s.settings.board, pieces: Store.s.settings.pieces, orientation: m.card.side || 'w', last: m.card.last })}</div><div class="xs muted">${App.rich(m.card.label || '')}</div>`; d.appendChild(c); }
        const t = document.createElement('div'); t.textContent = m.text || '…'; d.appendChild(t);
        if (m.role === 'assistant' && m.text && !m.pending && App.cap.tts) { const tl = document.createElement('div'); tl.className = 'tools'; tl.innerHTML = `<button class="btn s ghost" data-say="${i}">${icon('vol')} ${L('استمع', 'Listen')}</button>`; d.appendChild(tl); }
        box.appendChild(d); });
      box.scrollTop = box.scrollHeight; });
  }
  function setStatus(t, think) { C.hosts.forEach(h => { const s = h.querySelector('[data-status]'); if (s) s.textContent = t; h.querySelector('.sigil')?.classList.toggle('think', !!think); }); }
  function toggle(on) { const d = document.getElementById('drawer'); if (!d) return; const open = on == null ? !d.classList.contains('open') : on; d.classList.toggle('open', open); document.getElementById('coachBtn')?.setAttribute('aria-pressed', open); floatVis(); if (open) { refreshCtx(); setTimeout(() => d.querySelector('[data-in]')?.focus(), 350); } }
  function action(k) {
    const c = ctx(); const last = c.moves && c.moves[c.moves.length - 1]; const op = c.op && Store.op(c.op), ln = op && c.line && Store.line(op, c.line);
    const Q = {
      why: last ? L(`ليه النقلة ${last} اتلعبت هنا؟ إيه فكرتها وإيه البديل؟`, `Why was ${last} played here? What is the idea, and what are the alternatives?`) : L('إيه أهم فكرة في الموقف ده؟', 'What is the key idea in this position?'),
      line: ln ? L(`اشرح لي تفريعة «${D.ln(op, ln)}» في ${D.name(op)}: الفكرة، الخطط، والفخاخ.`, `Explain the "${D.ln(op, ln)}" line of the ${D.name(op)}: ideas, plans and traps.`) : L('اشرح لي التفريعة الحالية وفكرتها.', 'Explain the current line and its idea.'),
      plan: L(`إيه الخطة المناسبة ${new Chess(c.fen).turn() === 'w' ? 'للأبيض' : 'للأسود'} من الموقف ده؟`, `What is the right plan for ${new Chess(c.fen).turn() === 'w' ? 'White' : 'Black'} from here?`),
      hint: L('ادّيني تلميح من غير ما تقول النقلة ولا المربع.', 'Give me a hint without naming the move or the square.'),
      test: L('اختبرني بسؤال واحد عن الموقف أو الافتتاحية دي، واستنى إجابتي.', 'Quiz me with one question about this position or opening, then wait for my answer.'),
      mist: L('راجع معايا أخطائي الأخيرة في التدريب وقولي أعمل إيه.', 'Review my recent training mistakes with me and tell me what to do.')
    }[k];
    toggleIfDrawer(); ask(Q, { mode: k });
  }
  function toggleIfDrawer() { if (App.cur !== 'coach') toggle(true); }
  function mistakes() { return Store.ev.filter(e => e.k === 'mv' && !e.ok).slice(-12).map(e => { const o = Store.op(e.o), l = o && Store.line(o, e.l); if (!l) return ''; const mv = l.moves.split(' '); return `${D.name(o)} / ${D.ln(o, l)}: ${L('المطلوب', 'expected')} ${App.numbered(mv.slice(0, e.p + 1)).split(' ').slice(-1)[0]}${e.pl ? L(' ولعبت ', ', played ') + e.pl : ''}`; }).filter(Boolean).join('\n') || L('لا أخطاء مسجلة', 'none recorded'); }
  async function ask(q, o = {}) {
    if (!q || !q.trim() || C.busy) return; const c = ctx(); const sample = sampler();
    C.msgs.push({ role: 'user', text: q, card: o.card }); const ans = { role: 'assistant', text: '', pending: true }; C.msgs.push(ans); render();
    if (!sample) { ans.text = L('لا أستطيع الرد هنا بعد. افتح الأكاديمية داخل Claude، أو ضع مفتاح Gemini المجاني من الإعدادات ← «المدرب خارج Claude». تحليل المحرك على الرقعة يعمل في كل الأحوال.', 'I cannot reply here yet. Open the Academy inside Claude, or add a free Gemini key in Settings → "Coach outside Claude". The engine analysis on the board works everywhere.'); ans.pending = false; render(); return; }
    C.busy = true; setStatus(L('يقرأ الموقف…', 'Reading the position…'), true);
    let eng = L('غير متاح', 'unavailable');
    if (Store.s.settings.engine && !new Chess(c.fen).game_over()) { try { const r = await Promise.race([Engine.analyse(c.fen, { depth: 12, multipv: 3 }), new Promise((_, j) => setTimeout(j, 6000))]); eng = r.lines.map((l, i) => `${i + 1}) ${Engine.fmtRaw(Engine.white(c.fen, l))}: ${App.uciToSan(c.fen, l.pv, 6).join(' ')}`).join('\n'); } catch (e) {} }
    const op = c.op && Store.op(c.op), ln = op && c.line && Store.line(op, c.line);
    const sys = Store.s.settings.lang === 'en'
      ? 'You are "Coach Youssef", a young Egyptian chess coach of grandmaster strength at the GRANDIQ academy. You are warm, funny and precise: drop a short, kind joke when the student blunders, plays a brilliant move or is on fire, then explain the right idea. Answer in clear, professional English. Write moves in standard algebraic notation. No markdown, no asterisks or headings: short paragraphs, simple numbered lists only when needed. Judge moves only from the engine analysis provided; never invent evaluations or numbers. Ground every answer in the exact position, the opening line and the student data below.'
      : 'أنت «الكوتش يوسف»، مدرب شطرنج مصري شاب بمستوى أستاذ كبير في أكاديمية GRANDIQ. اتكلم بالعامية المصرية الطبيعية، زي صاحب شاطر في الشطرنج قاعد جنب صاحبه وبيشرحله: جمل قصيرة وبسيطة، وكلمات زي «بص»، «الفكرة هنا إن»، «عشان»، «كده»، «خلّي بالك». ابعد خالص عن الفصحى والجمل الرسمية. خليك خفيف الدم: ارمي إفيه صغير لما الطالب يغلط غلطة واضحة أو يلعب نقلة جامدة أو مستواه عالي جدًا، بس من غير تريقة جارحة، وبعد الإفيه اشرح الصح على طول. اكتب النقلات بالتدوين الإنجليزي (Nf3، O-O). من غير ماركداون ولا نجوم ولا عناوين؛ فقرات قصيرة، وقوائم مرقمة بسيطة بس لو لازم. احكم على النقلات من تحليل المحرك المرفق بس، وما تألفش أرقام أو تقييمات. اربط كل رد بالموقف والتفريعة وبيانات الطالب.';
    const context = `[POSITION]\nFEN: ${c.fen}\nSide to move: ${new Chess(c.fen).turn() === 'w' ? 'White' : 'Black'}\nMoves: ${c.moves && c.moves.length ? App.numbered(c.moves) : '—'}\nOpening: ${op ? op.en + ' / ' + op.name : '—'}${ln ? `\nLine: ${ln.name} (${D.kind(op, ln)})\nFull line: ${App.numbered(ln.moves)}` : ''}${c.mode ? '\nTraining mode: ' + c.mode : ''}${o.mode === 'hint' && c.expected ? `\nThe correct move (SECRET — never reveal it, its square, or the piece's exact destination): ${c.expected}` : ''}\n[STOCKFISH, White's view, top 3]\n${eng}\n[STUDENT]\n${App.statsSummary()}\nRecent mistakes:\n${mistakes()}`;
    const hist = C.msgs.slice(0, -2).slice(-10).filter(m => m.text).map(m => ({ role: m.role, content: m.text })); while (hist.length && hist[0].role !== 'user') hist.shift();
    C.ctl = new AbortController(); setStatus(L('يكتب…', 'Writing…'), true);
    try { await sample([...hist, { role: 'user', content: `${sys}\n\n${context}\n\n[QUESTION]\n${q}` }], { signal: C.ctl.signal, cache: false, onText: ({ text }) => { ans.text = text; C.hosts.forEach(h => { const b = h.querySelector('[data-msgs]'); const n = b && b.lastElementChild; if (n) { n.lastElementChild.textContent = text; b.scrollTop = 1e9; } }); } }); Store.log({ k: 'ch' }); Store.save(); }
    catch (e) { if (!ans.text) ans.text = e.code === 'rate_limited' ? L('المدرب مشغول أو وصلت لحد الاستخدام المجاني، جرّب بعد دقيقة.', 'The coach is busy or the free limit was reached; try again in a minute.') : e.code === 'not_granted' ? L('لم يُسمح للأكاديمية بالتواصل مع Claude.', 'The Academy was not allowed to talk to Claude.') : e.code === 'bad_key' ? L('مفتاح Gemini غير صالح. راجعه من الإعدادات.', 'The Gemini key is not valid. Check it in Settings.') : e.code === 'bad_model' ? L('اسم موديل Gemini غير موجود. امسحه من الإعدادات ليعود للافتراضي.', 'That Gemini model name does not exist. Clear it in Settings to use the default.') : e.code === 'network' ? L('مفيش اتصال بالإنترنت أو تعذّر الوصول لـ Gemini.', 'No internet, or Gemini could not be reached.') : L('حصلت مشكلة في الاتصال بالمدرب.', 'Could not reach the coach.'); }
    ans.pending = false; C.busy = false; setStatus(L('مدربك الخاص', 'Your private coach')); render();
  }

  /* ───────── المدرب العائم: شخصية على جنب الشاشة تعلّق على نقلاتك ───────── */
  const F = { el: null, t: null, typer: null, last: 0, greeted: false };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LINES = {
    ok: [['👏 برافو! دي النقلة النظرية بالظبط.', '👏 Spot on. That is the theory move.'], ['💪 إيدك بقت تعرف الطريق لوحدها.', '💪 Your hand knows the way now.'], ['😎 حلو أوي، دي نقلة واحد فاهم مش حافظ.', '😎 Lovely, that is understanding, not memorising.'], ['✅ مظبوطة. كمّل على كده.', '✅ Correct. Keep it up.']],
    retry: [['🙂 جت بعد محاولة، والمرة الجاية هتيجي من أول مرة.', '🙂 Got it on the retry; next time it will be first try.'], ['👍 تمام، المهم إنك فهمت ليه.', '👍 Good, what matters is you know why.']],
    bad: [['🤨 استنى بس… مين حامي القطعة دي؟', '🤨 Hold on… who is guarding that piece?'], ['😬 النقلة دي بتدي الخصم هدية. فكّر في الخطة.', '😬 That move hands your opponent a gift. Think about the plan.'], ['⚠️ لأ لأ، فيه نقلة أدق. بص على المركز.', '⚠️ No no, there is a more precise move. Look at the centre.']],
    sus: [['🧐 مممم… متأكد؟ بص على الفيل اللي هناك.', '🧐 Hmm… sure about that? Look at that bishop.'], ['🤔 حاسس إن فيه حاجة غلط. القطع اللي لسه ما اتطورتش فين؟', '🤔 Something feels off. Which pieces are still undeveloped?']],
    roast: [['😏 إيه السرعة دي يا كابتن؟ الرقعة مش هتطير.', "😏 What's the rush, captain? The board isn't going anywhere."], ['😅 لعبتها قبل ما أخلّص كلامي! خد نفس وفكّر.', '😅 You moved before I finished talking! Breathe and think.'], ['🙃 الحصان زعلان منك، سايبه لوحده كده ليه؟', '🙃 Your knight feels lonely, why leave him like that?'], ['😄 إنت بتلعب بليتز ولا إيه؟ هدّي اللعب شوية.', '😄 Playing blitz, are we? Slow down a little.']],
    bad2: [['💡 محتاج مساعدة؟ دوس «تلميح» أو اسألني.', '💡 Need help? Press Hint or ask me.'], ['🤔 موقف تقيل… خليني أفكر معاك. جرّب التلميح.', "🤔 Tricky one… let's think together. Try the hint."]],
    done: [['🏁 خلصنا الخط! دقتك {acc}. يلا على اللي بعده.', '🏁 Line done! Accuracy {acc}. On to the next.']],
    doneTop: [['🏆 خط كامل من غير ولا غلطة. مستوى عالي!', '🏆 A whole line without a single slip. Top level!']],
    pzok: [['🎉 الله ينور! حلّيتها زي الفل.', '🎉 Brilliant! Solved it beautifully.'], ['💥 أيوه بقى! دي بالظبط الضربة.', '💥 Yes! That is exactly the blow.']],
    pzbad: [['🧐 مش دي. ابدأ بالكش، بعدين الأخذ، بعدين التهديد.', '🧐 Not that. Checks first, then captures, then threats.'], ['🔎 دوّر على القطعة اللي مش محمية.', '🔎 Look for the piece that is not defended.']],
    hype: [['🔥 يا سلام! إنت داخل على الأستاذية ولا إيه؟', '🔥 Wow! Are you heading for the GM title or what?']],
    joke: [['🎁 يا عم إنت كده بتدّي الخصم عيدية، وإحنا لسه مش في العيد!', "🎁 You're handing out gifts and it's not even a holiday!"], ['😂 النقلة دي لو اتلعبت على القهوة، القهوة كلها هتقوم تسقّف للخصم.', '😂 Play that in a café and the whole café would cheer for your opponent.'],
      ['🫣 إنت متأكد إن دي نقلتك؟ ولا إيدك اتزحلقت لوحدها؟', '🫣 Was that your move, or did your hand slip on its own?'], ['💌 كده الخصم هيبعتلك جواب شكر وتورتة.', '💌 Your opponent will send you a thank-you card and a cake.'],
      ['📚😄 النقلة دي مش في الكتاب… ولا في أي كتاب أصلًا.', "📚😄 That move isn't in the book… or in any book."], ['🤦‍♂️ حتى المحرك حط إيده على راسه.', '🤦‍♂️ Even the engine facepalmed.'],
      ['😅 الفيل مش بيمشي كده يا حبيبي… ولا حتى في الأحلام.', "😅 The bishop doesn't move like that, my friend… not even in dreams."], ['🍵 خد بُق شاي وارجع تاني، الرقعة مش هتهرب.', "🍵 Have a sip of tea and come back, the board isn't going anywhere."]],
    brill: [['🤯 إيه ده؟! نقلة برلّنت! المحرك نفسه اتخض.', '🤯 What?! A brilliant move! Even the engine flinched.'], ['🕵️ إنت كارلسن متنكّر ولا إيه؟', '🕵️ Are you Carlsen in disguise or what?'],
      ['🖼️ يا نهار أبيض! دي نقلة تتعلّق في برواز في الصالة.', '🖼️ Oh my! That move deserves a frame on the wall.'], ['📞 لو كاسباروف شاف النقلة دي هيطلب رقمك.', '📞 If Kasparov saw that, he would ask for your number.'], ['💎 دي مش نقلة… دي قصيدة.', "💎 That's not a move… that's poetry."]],
    beast: [['😂 المستوى ده مش طبيعي… إنت جاي تدرّبني أنا ولا إيه؟', '😂 This level is not normal… are you here to coach me?'], ['🍿 كده كتير عليّا! أنا هقعد أتفرج وخلاص.', "🍿 This is too much! I'll just sit and watch."],
      ['🤖😅 بطّل بقى! كده المحرك هيحس بالنقص.', "🤖😅 Stop it! You're giving the engine an inferiority complex."], ['😎 ١٠٠٪؟! ده ولا في امتحانات الثانوية.', '😎 100%?! Not even in final exams.'], ['👑 أنا كده هقدّم استقالتي وأسيبلك المكان.', "👑 I'm handing in my resignation, the job is yours."]],
    hello: [['👋 أهلًا! أنا يوسف مدربك. لو احتجت أي حاجة دوس عليّا.', '👋 Hi! I am Youssef, your coach. Tap me any time.'], ['☕ صباح الفل! جاهز نلعب شوية؟', '☕ Morning! Ready to play a bit?']]
  };
  const STATE_OF = { joke: 'roasting', brill: 'hype', beast: 'celebrating', ok: 'impressed', retry: 'impressed', bad: 'warning', sus: 'suspicious', roast: 'roasting', bad2: 'thinking', done: 'impressed', doneTop: 'celebrating', pzok: 'celebrating', pzbad: 'suspicious', hype: 'hype', hello: 'idle' };
  const TONE = { impressed: 'good', hype: 'good', celebrating: 'good', good: 'good', warning: 'bad', suspicious: 'bad', bad: 'bad', roasting: 'roast' };
  function mountFloat(el) {
    F.el = el; F.greeted = false;
    el.innerHTML = `<div class="cf-bubble" role="status" aria-live="polite" hidden><button class="cf-x" aria-label="${L('إخفاء', 'Dismiss')}">${icon('x')}</button><p class="cf-text"></p><button class="cf-ask">${icon('chat')} ${L('اسأله', 'Ask')}</button></div>
      <button class="cf-av" aria-label="${L('افتح المدرب يوسف', 'Open Coach Youssef')}"><span class="cf-ring">${CoachFace()}</span><span class="cf-tag">${L('يوسف', 'Youssef')}</span></button>`;
    const $ = q => el.querySelector(q);
    $('.cf-av').onclick = () => { hideBubble(); toggle(true); };
    $('.cf-ask').onclick = () => { hideBubble(); toggle(true); };
    $('.cf-x').onclick = hideBubble;
    floatVis();
    setTimeout(() => { if (!F.greeted && !sessionStorageGet('gms-hi')) { F.greeted = true; sessionStorageSet('gms-hi'); react('hello'); } }, 2200);
  }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionStorageSet(k) { try { sessionStorage.setItem(k, '1'); } catch (e) {} }
  function floatVis() { if (!F.el) return; const d = document.getElementById('drawer'); const off = !Store.s.settings.coachFloat || App.cur === 'coach' || (d && d.classList.contains('open')); F.el.hidden = off; if (off) hideBubble(); }
  function hideBubble() { if (!F.el) return; clearTimeout(F.t); clearInterval(F.typer); const b = F.el.querySelector('.cf-bubble'); if (b) b.hidden = true; F.el.classList.remove('is-talking'); coachState(F.el, 'idle'); }
  function say(text, mood = '') {
    if (!F.el || F.el.hidden) return; const b = F.el.querySelector('.cf-bubble'), p = F.el.querySelector('.cf-text');
    clearTimeout(F.t); clearInterval(F.typer); F.el.classList.remove('is-thinking'); coachState(F.el, mood || 'idle');
    b.hidden = false; b.dataset.mood = TONE[mood] || ''; p.textContent = ''; F.el.classList.add('is-talking');
    const still = document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const words = text.split(' '); let i = 0;
    const end = () => { clearInterval(F.typer); p.textContent = text; F.el.classList.remove('is-talking'); F.t = setTimeout(() => { hideBubble(); coachState(F.el, 'idle'); }, Math.max(4500, text.length * 70)); };
    if (still) return end();
    F.typer = setInterval(() => { i++; p.textContent = words.slice(0, i).join(' '); if (i >= words.length) end(); }, 110);
  }
  function react(kind, data = {}) {
    const now = Date.now();
    if (kind === 'ok' && !data.force && (now - F.last < 9000 || Math.random() > .4)) return;
    F.last = now; let k = kind;
    if (kind === 'bad') { const r = Math.random(); k = data.n >= 2 ? 'bad2' : data.fast ? (r < .5 ? 'joke' : 'roast') : r < .4 ? 'joke' : r < .6 ? 'sus' : 'bad'; }
    if (kind === 'pzbad' && Math.random() < .4) k = 'joke';
    if (kind === 'done' && data.acc >= .99) k = Math.random() < .5 ? 'beast' : 'doneTop';
    if (kind === 'pzok' && data.fast) k = 'brill';
    const line = pick(LINES[k] || LINES.ok); const t = L(line[0], line[1]).replace('{acc}', App.pct(data.acc).replace(/[\u2066\u2069]/g, ''));
    say(t, STATE_OF[k] || 'idle');
  }
  window.Coach = { mountDrawer, mountFloat, toggle, refreshCtx, ask, action, say, react, LINES, STATE_OF, open: (q, o) => { toggle(true); if (q) ask(q, o); } };
  document.addEventListener('cap', () => { render(); C.hosts.forEach(h => { if (h.isConnected && App.cap.dictation && h.querySelector('[data-mic]')?.hidden) bindHost(h); }); });

  App.uciToSan = (fen, pv, n = 8) => { const g = new Chess(fen); const out = []; for (const u of pv.slice(0, n)) { const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); if (!m) break; out.push(m.san); } return out; };
  App.statsSummary = () => { const A = ACADEMY; const lines = []; A.openings.forEach(o => { const st = Store.opStats(o); if (st.studied) lines.push(`${o.en}: mastery ${Math.round(st.mastery * 100)}%, accuracy ${st.acc == null ? '-' : Math.round(st.acc * 100) + '%'}, due ${st.due}; ` + Store.lines(o).map(l => { const x = Store.lineStats(o, l); return `${l.id}=${x.started ? Math.round(x.mastery * 100) + '%' : 'new'}`; }).join(', ')); });
    const pz = Object.entries(Store.s.puzzles).map(([id, p]) => `${id}:${p.solved ? 'solved' : 'unsolved'}(${p.attempts})`); return `Repertoire: ${Store.s.repertoire.join(', ') || 'none'}\nStreak: ${Store.streak()} days\n${lines.join('\n') || 'No training yet'}\nPuzzles: ${pz.join(' ') || 'none'}`; };

  /* ───────── صفحة المدرب ───────── */
  App.views.coach = function (el) {
    const P = (App.pending && App.pending.coach) || null; App.pending = null; const live = App.live;
    let g = new Chess(); if (P && P.moves) P.moves.forEach(m => g.move(m)); else if (P && P.fen) g.load(P.fen);
    el.innerHTML = `
    <div class="head"><div><div class="kicker">${L('مدربك الشخصي', 'Your personal coach')}</div><h1>${L('المدرب الذكي', 'AI Coach')}</h1><p class="lead">${L('حط أي موقف على الرقعة. يوسف شايف اللي إنت شايفه، وبيقرا تحليل المحرك وتاريخ تدريبك قبل ما يرد.', 'Set up any position. Youssef sees what you see and reads the engine analysis and your training history before answering.')}</p></div>
      <div class="acts"><button class="btn s" id="cLoad">${icon('upload')} ${L('تحميل FEN أو PGN', 'Load FEN / PGN')}</button><button class="btn s ghost" id="cReset">${L('الوضع الابتدائي', 'Start position')}</button></div></div>
    <section class="cfc"><div class="cfc-av" id="cfcAv">${CoachFace()}</div>
      <div class="cfc-body"><div class="kicker">${L('تعرّف على مدربك', 'Meet your coach')}</div><h2>${L('الكوتش يوسف', 'Coach Youssef')} <span class="tag gold">GRANDIQ</span></h2>
        <p class="sm muted">${L('شاب مصري بمستوى أستاذ كبير. وشه بيتغير حسب اللي بيحصل على الرقعة: بيفكر معاك، بينبهر بنقلاتك الحلوة، بيحذّرك من غير إحراج، وساعات بيهزّر لو استعجلت 😄', 'A young Egyptian coach of grandmaster strength. His face follows the board: he thinks with you, gets impressed by good moves, warns you without embarrassment, and teases a little when you rush 😄')}</p>
        <div class="cfc-say" id="cfcSay" aria-live="polite"></div>
        <div class="cfc-chips" id="cfcChips">${[['idle', '😌', 'هادي', 'Calm'], ['thinking', '🤔', 'بيفكر', 'Thinking'], ['impressed', '😎', 'منبهر', 'Impressed'], ['hype', '🔥', 'متحمس', 'Hyped'], ['warning', '⚠️', 'بيحذّر', 'Warning'], ['suspicious', '🧐', 'مستغرب', 'Suspicious'], ['celebrating', '🎉', 'بيحتفل', 'Celebrating'], ['roasting', '😏', 'بيهزّر', 'Teasing']].map(([k, e, a, en]) => `<button data-st="${k}">${e} ${L(a, en)}</button>`).join('')}</div></div></section>
    <div class="arena">
      <div><div class="board-col"><div id="cEv"></div><div class="grow bsize" id="cB"></div></div>
        <div class="panel" style="margin-top:14px"><div class="sect-h" style="margin-bottom:8px"><h3>${L('تحليل المحرك', 'Engine lines')}</h3><span class="more xs muted" id="cDepth"></span></div><div id="cLines" class="sm"></div>
        <div class="mstrip" id="cMoves" style="margin-top:10px"></div></div></div>
      <section class="panel" style="padding:0;display:flex;flex-direction:column;min-height:min(78vh,760px)" id="cChat"><div class="dh">${sigil()}<div><b>${L('الكوتش يوسف', 'Coach Youssef')}</b><div class="xs muted" data-status>${L('مدربك الخاص', 'Your private coach')}</div></div><button class="ib" data-clear style="margin-inline-start:auto" title="${L('محادثة جديدة', 'New conversation')}">${icon('undo')}</button></div>
        <div class="ctxline">${icon('grid')}<span data-ctx></span></div><div class="msgs" data-msgs></div><div class="qa" data-qa></div>
        <form class="composer" data-form><button type="button" class="ib" data-mic hidden>${icon('mic')}</button><textarea class="input" rows="1" data-in placeholder="${L('اسأل عن الموقف أو الخطة…', 'Ask about the position or plan…')}"></textarea><button class="btn pri" aria-label="${L('إرسال', 'Send')}">${icon('send')}</button></form></section>
    </div>`;
    const $ = s => el.querySelector(s);
    const b = App.board($('#cB'), { orientation: (P && P.side) || 'w', interactive: true, tools: true, movable: () => g.game_over() ? null : g.turn(), legal: sq => App.legalFor(g)(sq), onMove: (f, t, p) => { const m = g.move({ from: f, to: t, promotion: p || 'q' }); if (m) refresh(m); } });
    if (Store.s.settings.engine) $('#cEv').outerHTML = App.evalV(); const ev = el.querySelector('.evalv');
    function refresh(m) { const h = g.history({ verbose: true }); m = m || h[h.length - 1]; b.position(g.fen(), App.posMarks(g, m)); if (g.in_checkmate()) b.banner(L('كش مات', 'Checkmate'), 'mate');
      $('#cMoves').innerHTML = h.map((x, i) => `<button data-i="${i}" class="${i === h.length - 1 ? 'cur' : ''}">${i % 2 === 0 ? `<span class="n">${i / 2 + 1}.</span>` : ''}${esc(x.san)}</button>`).join('') || `<span class="xs muted">${L('حرّك القطع أو حمّل موقفًا.', 'Move pieces or load a position.')}</span>`;
      App.setCtx({ fen: g.fen(), moves: g.history(), label: L('رقعة المدرب', 'Coach board') }); analyse(); }
    function analyse() { const fen = g.fen(); if (!Store.s.settings.engine) { $('#cLines').innerHTML = `<span class="muted">${L('المحرك متوقف من الإعدادات.', 'Engine is off in settings.')}</span>`; return; }
      if (g.game_over()) { $('#cLines').innerHTML = `<span class="muted">${g.in_checkmate() ? L('كش مات.', 'Checkmate.') : L('انتهت بالتعادل.', 'Drawn.')}</span>`; return; }
      Engine.stop(); $('#cLines').innerHTML = '<div class="skel" style="height:14px;margin:6px 0"></div><div class="skel" style="height:14px;width:70%"></div>';
      const draw = ls => { if (!live() || g.fen() !== fen || !ls.length) return; $('#cDepth').textContent = L('عمق ', 'depth ') + ls[0].depth; App.setEval(ev, Engine.white(fen, ls[0]));
        $('#cLines').innerHTML = ls.map((l, i) => `<div class="row" style="padding:6px 0"><b class="num" style="min-width:58px;color:${i ? 'var(--ink2)' : 'var(--acc)'}">${Engine.fmt(Engine.white(fen, l))}</b><span class="san" style="white-space:normal">${esc(App.uciToSan(fen, l.pv, 7).join(' '))}</span></div>`).join('');
        const u = ls[0].pv[0]; b.arrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: 'ok', op: .6 }]); };
      Engine.analyse(fen, { depth: 14, multipv: 3, onInfo: draw }).then(r => draw(r.lines)).catch(() => live() && ($('#cLines').innerHTML = `<span class="muted">${L('المحرك غير متاح على هذا الجهاز.', 'Engine unavailable on this device.')}</span>`)); }
    $('#cMoves').onclick = e => { const x = e.target.closest('[data-i]'); if (!x) return; const i = +x.dataset.i; const h = g.history(); const t = new Chess(); let m; for (let k = 0; k <= i; k++) m = t.move(h[k]);
      Coach.ask(L(`اشرح النقلة ${App.numbered(h.slice(0, i + 1)).split(' ').slice(-1)[0]}: فكرتها، هل هي جيدة، وما البدائل.`, `Explain ${App.numbered(h.slice(0, i + 1)).split(' ').slice(-1)[0]}: its idea, whether it is good, and the alternatives.`), { card: { fen: t.fen(), last: [m.from, m.to], label: L('شرح نقلة', 'Move explanation'), side: b.o.orientation } }); };
    $('#cReset').onclick = () => { g.reset(); refresh(); };
    $('#cLoad').onclick = () => { const { el: o, close } = App.dlg(L('تحميل موقف', 'Load a position'), `<textarea class="input" dir="ltr" id="ldT" placeholder="FEN / PGN"></textarea><p class="sm badc" id="ldE" style="min-height:22px"></p><button class="btn pri" id="ldOk">${L('تحميل', 'Load')}</button>`);
      o.querySelector('#ldOk').onclick = () => { const v = o.querySelector('#ldT').value.trim(); const t = new Chess(); const ok = v.split('/').length === 8 ? t.load(v) : t.load_pgn(v, { sloppy: true }); if (!ok) { o.querySelector('#ldE').textContent = L('تعذّرت القراءة. تأكد من الصيغة.', 'Could not read it. Check the format.'); return; } g = t; close(); refresh(); }; o.querySelector('#ldT').focus(); };
    bindHost($('#cChat')); refresh(); if (P && P.q) Coach.ask(P.q);
    const SAMPLE = { idle: 'hello', thinking: 'bad2', impressed: 'ok', hype: 'brill', warning: 'bad', suspicious: 'sus', celebrating: 'beast', roasting: 'joke' };
    let ty = null; const demo = (st, speak) => { const av = $('#cfcAv'); const pool = LINES[SAMPLE[st]]; const line = L(...pool[Math.floor(Math.random() * pool.length)]); coachState(av, st); av.classList.add('is-talking');
      $('#cfcChips').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === st)); const box = $('#cfcSay'); const w = line.split(' '); let i = 0; clearInterval(ty);
      ty = setInterval(() => { i++; box.textContent = w.slice(0, i).join(' '); if (i >= w.length) { clearInterval(ty); setTimeout(() => av.classList.remove('is-talking'), 300); } }, 95);
      if (speak && App.Voice) App.Voice.speak(App.spoken(line.replace(/[^\p{L}\p{N}\s.,؟?!،]/gu, ''), App.lang() === 'en' ? 'en' : 'ar'), { lang: App.lang() === 'en' ? 'en' : 'ar' }).catch(() => {}); };
    $('#cfcChips').onclick = e => { const b = e.target.closest('[data-st]'); if (b) demo(b.dataset.st, true); };
    demo('idle', false);
  };
})();
