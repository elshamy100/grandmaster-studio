/* درس يوسف: يشرح الافتتاحية بصوته قبل التدريب، والقطع تتحرك على الرقعة مع كلامه، والنص يظهر كترجمة.
   الصوت: صوت Claude داخل Claude، ومحرك الموبايل في تطبيق أندرويد، وصوت المتصفح خارجهما، وإلا فالترجمة وحدها. */
(function () {
  const { icon, esc, L, T2, san, D } = App;

  /* ───────── الصوت ─────────
     الأولوية: صوت Claude داخل Claude ← صوت Gemini المصري (لو فيه مفتاح) ← صوت مصري على الجهاز (Shakir/Salma ar-EG) ← أي صوت عربي ← ترجمة بس. */
  const GTTS = ['gemini-3.8-flash-lite-tts', 'gemini-2.5-flash-preview-tts', 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview'];
  const EG_STYLE = 'Say in natural Egyptian Arabic with a Cairo accent, like a warm, playful young Egyptian chess coach chatting with his friend';
  const cache = new Map(); let actx = null, src = null;
  const Voice = {
    kind: null, stopFn: null, gOk: true, gModel: null,
    gemini() { return !!(App.Gemini && App.Gemini.key()) && Store.s.settings.voiceEngine !== 'device' && this.gOk && !App.cap.tts; },
    detect() {
      if (App.cap.tts) return 'claude';
      if (this.gemini()) return 'gemini';
      const C = window.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform()) return 'native';
      if ('speechSynthesis' in window) return 'web';
      return 'none';
    },
    native() { const C = window.Capacitor; if (!C) return null; try { return C.Plugins.TextToSpeech || (C.registerPlugin && C.registerPlugin('TextToSpeech')); } catch (e) { return null; } },
    webVoices(lang) { const vs = speechSynthesis.getVoices(); const want = lang === 'en' ? /^en/i : /^ar/i; return vs.filter(v => want.test(v.lang)); },
    webVoice(lang) { const vs = this.webVoices(lang); const pick = Store.s.settings.webVoice; if (lang !== 'en' && pick) { const v = vs.find(x => x.name === pick); if (v) return v; }
      if (lang === 'en') return vs[0] || null; const eg = vs.filter(v => /EG/i.test(v.lang)); return eg.find(v => /shakir/i.test(v.name)) || eg.find(v => /natural|online/i.test(v.name)) || eg[0] || vs.find(v => /natural|online/i.test(v.name)) || vs[0] || null; },
    isEgyptian(lang) { const k = this.detect(); if (k === 'gemini') return true; if (k === 'web') { const v = this.webVoice(lang); return !!(v && /EG/i.test(v.lang)); } return k === 'native' ? !!this.nativeEG : false; },
    describe(lang = 'ar') { const k = this.detect(); const L2 = App.L;
      if (k === 'claude') return L2('صوت Claude (بيقرا الكلام المصري، بس النطق مش مضمون يبقى مصري 100%)', 'Claude voice');
      if (k === 'gemini') return L2('🇪🇬 صوت Gemini المصري (أحسن اختيار)', '🇪🇬 Gemini Egyptian voice (best)');
      if (k === 'native') return this.nativeEG ? L2('🇪🇬 صوت الموبايل المصري', '🇪🇬 Phone voice (Egyptian)') : L2('صوت الموبايل العربي (مش مصري). حط مفتاح Gemini عشان صوت مصري.', 'Phone Arabic voice (not Egyptian). Add a Gemini key for an Egyptian voice.');
      if (k === 'web') { const v = this.webVoice(lang); return v ? (/EG/i.test(v.lang) ? L2(`🇪🇬 ${v.name} (مصري)`, `🇪🇬 ${v.name} (Egyptian)`) : L2(`${v.name} (عربي مش مصري). جرّب متصفح Edge أو حط مفتاح Gemini.`, `${v.name} (Arabic, not Egyptian). Try Edge or add a Gemini key.`)) : L2('مفيش صوت عربي على الجهاز ده', 'No Arabic voice on this device'); }
      return L2('مفيش صوت متاح', 'No voice available'); },
    async hasVoice(lang) {
      const k = this.detect(); if (k === 'claude' || k === 'native' || k === 'gemini') return true; if (k !== 'web') return false;
      if (!speechSynthesis.getVoices().length) await new Promise(r => { speechSynthesis.onvoiceschanged = r; setTimeout(r, 1200); });
      return !!this.webVoice(lang);
    },
    async geminiAudio(text, lang) {
      const key = lang + '|' + text; if (cache.has(key)) return cache.get(key);
      const models = this.gModel ? [this.gModel] : GTTS; let last = null;
      for (const m of models) {
        // Arabic: send ONLY the Arabic words + languageCode ar-EG. An English style line made the model answer/read in English.
        const sc = { voiceConfig: { prebuiltVoiceConfig: { voiceName: Store.s.settings.gVoice || 'Puck' } } }; if (lang !== 'en' && this.gLang !== false) sc.languageCode = 'ar-EG';
        const body = { contents: [{ role: 'user', parts: [{ text: lang === 'en' ? 'Say in a warm, upbeat young coach voice: ' + text : text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: sc } };
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': App.Gemini.key() }, body: JSON.stringify(body) });
        if (!r.ok) { let msg = ''; try { msg = ((await r.json()).error || {}).message || ''; } catch (e) {} if (r.status === 400 && sc.languageCode && /language/i.test(msg)) { this.gLang = false; return this.geminiAudio(text, lang); } last = r.status === 404 ? 'bad_model' : r.status === 429 ? 'rate_limited' : r.status === 401 || /API key/i.test(msg) ? 'bad_key' : 'gemini_' + r.status; this.lastErr = { model: m, status: r.status, msg: msg.slice(0, 160) }; if (last === 'bad_key') break; continue; }
        const j = await r.json(); const d = j.candidates?.[0]?.content?.parts?.find(x => x.inlineData)?.inlineData; if (!d) { last = 'empty'; continue; }
        this.gModel = m; this.lastErr = null; const rate = +((d.mimeType || '').match(/rate=(\d+)/) || [])[1] || 24000; const out = { b64: d.data, rate }; cache.set(key, out); if (cache.size > 80) cache.delete(cache.keys().next().value); return out;
      }
      throw { code: last || 'gemini_failed' };
    },
    playPCM({ b64, rate }, speed = 1) { return new Promise((res, rej) => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      const bin = atob(b64); const n = bin.length >> 1; const buf = actx.createBuffer(1, n, rate); const ch = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; ch[i] = v / 32768; }
      src = actx.createBufferSource(); src.buffer = buf; src.playbackRate.value = speed; src.connect(actx.destination); src.onended = () => res(); src.start(); this.stopFn = () => { try { src.stop(); } catch (e) {} rej({ code: 'viewer_stopped' }); }; } catch (e) { rej({ code: 'audio' }); } }); },
    async speak(text, { lang = 'ar', rate = 1 } = {}) {
      const k = this.detect(); this.kind = k;
      if (k === 'claude') { const t = App.cap.tts; this.stopFn = () => { try { t.stop(); } catch (e) {} }; return t.speak(text.slice(0, 1990), { voice: Store.s.settings.voice, rate: Math.max(.7, Math.min(1.5, rate)), language: lang === 'en' ? 'en' : undefined }); }
      if (k === 'gemini') { try { const a = await this.geminiAudio(text.slice(0, 1500), lang); return await this.playPCM(a, rate); }
        catch (e) { if (e && e.code === 'viewer_stopped') throw e; this.gOk = false; const why = e && e.code === 'rate_limited' ? App.L('خلصت الحصة المجانية للصوت أو صوت Gemini محتاج حساب بفلوس', 'the free voice quota is used up or needs billing') : e && e.code === 'bad_key' ? App.L('المفتاح مش شغال', 'the key is not valid') : App.L('مش متاح دلوقتي', 'it is unavailable right now');
          App.toast && App.toast(App.L(`⚠️ صوت Gemini المصري مش شغال (${why}). هكمّل بصوت الجهاز مؤقتًا.`, `⚠️ Gemini Egyptian voice failed (${why}). Using the device voice for now.`)); setTimeout(() => { this.gOk = true; }, 5 * 60e3); return this.speak(text, { lang, rate }); } }
      if (k === 'native') { const t = this.native(); if (!t) return Promise.reject({ code: 'none' }); this.stopFn = () => { try { t.stop(); } catch (e) {} };
        if (this.nativeEG == null) { try { const l = await t.getSupportedLanguages(); const ls = l.languages || []; this.nativeEG = ls.some(x => /ar[-_]EG/i.test(x)); this.nativeAR = !ls.length || ls.some(x => /^ar/i.test(x)); } catch (e) { this.nativeEG = false; this.nativeAR = true; } }
        if (lang !== 'en' && this.nativeAR === false) { if (!this.warnedAR) { this.warnedAR = true; App.toast && App.toast(App.L('⚠️ موبايلك مفيهوش صوت عربي، فكان هيقرا بالإنجليزي. نزّل العربي من: الإعدادات ← تحويل النص لكلام ← Google ← تثبيت بيانات الصوت ← العربية.', '⚠️ No Arabic voice on this phone. Install Arabic in Settings → Text-to-speech → Google → Install voice data.')); } return Promise.reject({ code: 'no_voice' }); }
        return t.speak({ text, lang: lang === 'en' ? 'en-US' : this.nativeEG ? 'ar-EG' : 'ar', rate, pitch: 1, volume: 1, category: 'playback' }); }
      if (k === 'web') return new Promise((res, rej) => { const v = this.webVoice(lang); if (!v) return rej({ code: 'no_voice' });
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = rate;
        u.onend = () => res(); u.onerror = e => rej({ code: e.error || 'error' }); this.stopFn = () => speechSynthesis.cancel(); speechSynthesis.speak(u); });
      return Promise.reject({ code: 'none' });
    },
    stop() { if (this.stopFn) { const f = this.stopFn; this.stopFn = null; try { f(); } catch (e) {} } }
  };
  App.Voice = Voice;
  App.say = (text, lang) => { if (!Store.s.settings.commentary) return; const lg = lang || (App.lang() === 'en' ? 'en' : 'ar'); Voice.stop(); Voice.speak(App.spoken(text, lg), { lang: lg, rate: Store.s.settings.lessonRate || 1 }).catch(() => {}); };

  /* ───────── تحويل التدوين إلى كلام منطوق ───────── */
  const FA = { a: 'إيه', b: 'بي', c: 'سي', d: 'دي', e: 'إي', f: 'إف', g: 'جي', h: 'إتش' };
  const PN = { ar: { K: 'الملك', Q: 'الوزير', R: 'الطابية', B: 'الفيل', N: 'الحصان' }, en: { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' } };
  const SAN_RE = /(?:\d+\.+\s*)?(?:\.\.\.|…)?(O-O-O|O-O|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?)(?![A-Za-z0-9])/g;
  function sayMove(s, lang) {
    const ar = lang !== 'en';
    if (/^O-O-O/.test(s)) return (ar ? 'تبييت طويل' : 'long castling') + (s.includes('#') ? (ar ? '، كش مات' : ', checkmate') : s.includes('+') ? (ar ? '، كش' : ', check') : '');
    if (/^O-O/.test(s)) return (ar ? 'تبييت قصير' : 'short castling') + (s.includes('+') ? (ar ? '، كش' : ', check') : '');
    const m = s.match(/^([KQRBN])?([a-h])?([1-8])?(x)?([a-h])([1-8])(?:=([QRBN]))?([+#])?$/); if (!m) return s;
    const sq = (f, r) => ar ? `${FA[f]} ${r}` : `${f} ${r}`;
    let t = m[1] ? PN[ar ? 'ar' : 'en'][m[1]] + ' ' : (m[4] ? (ar ? 'البيدق ' : 'pawn ') : '');
    if (m[4]) t += (ar ? 'ياخد على ' : 'takes on ');
    else if (!m[1]) t += ar ? 'بيدق ' : 'pawn to ';
    else t += ar ? 'على ' : 'to ';
    t += sq(m[5], m[6]);
    if (m[7]) t += ar ? ' ويترقّى ' + PN.ar[m[7]] : ' promotes to ' + PN.en[m[7]];
    if (m[8] === '#') t += ar ? '، كش مات' : ', checkmate'; else if (m[8] === '+') t += ar ? '، كش' : ', check';
    return t;
  }
  const spoken = (text, lang) => text.replace(/[⁦-⁩]/g, '').replace(/[–—]/g, (lang === 'en' ? ' then ' : ' ثم ')).replace(SAN_RE, (_, mv) => ' ' + sayMove(mv, lang) + ' ').replace(/\s{2,}/g, ' ').trim();

  App.spoken = (t, lg) => spoken(t, lg);
  /* ───────── نص الدرس ───────── */
  function script(op, line, ai) {
    const en = App.lang() === 'en'; const name = Store.s.settings.name;
    const mv = line.moves.split(' '); const g = new Chess(); const steps = [];
    const add = (text, ply, extra = {}) => steps.push(Object.assign({ text, ply }, extra));
    const ideas = D.f(op, 'ideas') || [], plans = D.f(op, 'plans') || [], mist = D.f(op, 'mistakes') || [];
    add(L(`أهلًا${name ? ' يا ' + name : ''}! أنا يوسف، والنهارده هنتعلم مع بعض ${D.name(op)}.`, `Hi${name ? ' ' + name : ''}! I'm Youssef, and today we're learning the ${D.name(op)} together.`), 0, { part: 'intro' });
    if (ai) { (ai.intro || []).forEach(t => add(t, 0, { part: 'intro' })); add(L(`هتلعب ${T2(D.SIDE[op.side])}، والتفريعة اسمها «${D.ln(op, line)}». ركّز معايا على الرقعة.`, `You'll play ${T2(D.SIDE[op.side])}; the line is "${D.ln(op, line)}". Watch the board.`), 0, { part: 'line' });
      mv.forEach((s, i) => { const m = g.move(s); if (!m) return; const num = Math.floor(i / 2) + 1; add(`${s}. ${ai.moves[i] || D.note(op, line, i) || App.describe(m, g)}`, i + 1, { part: 'moves', san: s, cap: `${num}${i % 2 ? '…' : '.'} ${s}`, from: m.from, to: m.to, mine: (i % 2 === 0) === (op.side === 'w') }); });
      (ai.outro || []).forEach((t, k, a) => add(t, mv.length, { part: 'outro', last: k === a.length - 1 })); if (!(ai.outro || []).length) add(L('يلا دلوقتي دورك!', 'Your turn now!'), mv.length, { part: 'outro', last: true }); return steps; }
    add(D.f(op, 'summary'), 0, { part: 'intro' });
    if (D.f(op, 'history')) add(L('حتة تاريخ صغيرة: ', 'A bit of history: ') + D.f(op, 'history'), 0, { part: 'intro' });
    if (ideas.length) add(L('خلّي في دماغك الأفكار دي: ', 'Keep these ideas in mind: ') + ideas[0], 0, { part: 'ideas' });
    ideas.slice(1).forEach((x, i) => add((i === ideas.length - 2 ? L('وآخر حاجة: ', 'And finally: ') : L('كمان: ', 'Also: ')) + x, 0, { part: 'ideas' }));
    add(L(`هتلعب ${T2(D.SIDE[op.side])}، والتفريعة اللي هنشتغل عليها اسمها «${D.ln(op, line)}». ركّز معايا على الرقعة.`, `You'll play ${T2(D.SIDE[op.side])}, and our line is "${D.ln(op, line)}". Watch the board with me.`), 0, { part: 'line' });
    const mine = p => (p % 2 === 0) === (op.side === 'w');
    mv.forEach((s, i) => { const m = g.move(s); if (!m) return;
      const note = D.note(op, line, i); const num = Math.floor(i / 2) + 1;
      const lead = mine(i) ? L(['دلوقتي إنت تلعب', 'وهنا نقلتك', 'دورك، العب'][i % 3], ['You play', 'Your move', 'Now you play'][i % 3]) : L(['والخصم هيرد بـ', 'والرد المشهور هنا', 'الخصم بيلعب'][i % 3], ['The opponent replies', 'The usual reply is', 'The opponent plays'][i % 3]);
      const kind = (line.kind === 'trap' || line.kind === 'mistake') && line.err === i ? L(' (خلّي بالك: هي دي الغلطة!)', ' (careful: this is the mistake!)') : '';
      add(`${lead} ${s}${kind}. ${note || App.describe(m, g)}`, i + 1, { part: 'moves', san: s, cap: `${num}${i % 2 ? '…' : '.'} ${s}`, from: m.from, to: m.to, mine: mine(i) });
    });
    if (plans.length) add(L('بعد ما الافتتاحية تخلص، خطتك ببساطة: ', 'Once the opening is over, your plan: ') + plans.slice(0, 2).join(L('، وكمان ', ', and also ')), mv.length, { part: 'outro' });
    if (mist.length) add(L('وخلّي بالك من الغلطة دي: ', 'And watch out for this mistake: ') + mist[0], mv.length, { part: 'outro' });
    add(L('كده فهمت الفكرة. يلا دلوقتي دورك: هنلعبها مع بعض، وأنا هوريك كل نقلة.', "That's the idea. Now it's your turn: we'll play it together and I'll show you every move."), mv.length, { part: 'outro', last: true });
    return steps;
  }

  /* ───────── درس ذكي: يوسف يكتب الشرح بنفسه بالمصري (Claude أو Gemini) ويتحفظ ───────── */
  const LS_KEY = (o, l, lg) => `gms-lesson2-${o}-${l}-${lg}`;
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const aiSampler = () => App.cap.sample || (App.Gemini && App.Gemini.key() ? App.Gemini.sample : null);
  async function aiScript(op, line) {
    const lg = App.lang() === 'en' ? 'en' : 'ar'; const key = LS_KEY(op.id, line.id, lg); const hit = lsGet(key); if (hit && hit.moves) return hit;
    const sample = aiSampler(); if (!sample) return null;
    const mv = line.moves.split(' '); const notes = mv.map((m, i) => `${i}: ${Math.floor(i / 2) + 1}${i % 2 ? '...' : '.'}${m}${D.note(op, line, i) ? ' — ' + D.note(op, line, i) : ''}`).join('\n');
    const sideAr = op.side === 'w' ? 'الأبيض' : 'الأسود';
    const prompt = lg === 'en' ? `You are Coach Youssef, a friendly young chess coach. Write a spoken lesson for the ${op.en} — line "${D.ln(op, line)}". The student plays ${op.side === 'w' ? 'White' : 'Black'}.\nMoves (index: move — note):\n${notes}\nIdeas: ${(D.f(op, 'ideas') || []).join(' | ')}\nPlans: ${(D.f(op, 'plans') || []).join(' | ')}\nReturn ONLY JSON: {"intro":["2-3 short sentences"],"moves":["one entry per move index, 1-2 short spoken sentences explaining WHY the move is played, what it attacks or prepares"],"outro":["2 sentences: the plan after the opening and one warning"]}. Exactly ${mv.length} items in "moves". Moves in SAN like Nf3. No markdown.`
      : `إنت «الكوتش يوسف»، مدرب شطرنج مصري شاب ودمه خفيف. اكتب درس صوتي هيتقري بصوت عالي عن ${D.name(op)}، التفريعة «${D.ln(op, line)}». الطالب بيلعب ب${sideAr}.
النقلات (رقم: نقلة — ملاحظة):
${notes}
أفكار الافتتاحية: ${(D.f(op, 'ideas') || []).join(' | ')}
الخطط: ${(D.f(op, 'plans') || []).join(' | ')}
اكتب بالعامية المصرية القاهرية الطبيعية بالظبط زي ما مدرب مصري بيتكلم مع صاحبه وهو قاعد جنبه: جمل قصيرة ومفهومة، وكلمات زي «بص»، «شايف؟»، «الفكرة هنا إن»، «عشان كده»، «خلّي بالك». ممنوع الفصحى خالص (ما تقولش: يقوم، يهدف، حيث، لذلك، إذ، سوف). لكل نقلة اشرح ليه بتتلعب: بتهاجم إيه، بتجهّز لإيه، أو بتمنع إيه. ممكن إفيه صغير كل كام نقلة. اكتب النقلات بالحروف الإنجليزي زي Nf3.
رجّع JSON بس من غير أي كلام تاني:
{"intro":["2 أو 3 جمل تعريف بالافتتاحية بأسلوب لطيف"],"moves":["جملة أو جملتين لكل نقلة بالترتيب"],"outro":["جملتين: الخطة بعد الافتتاحية وتحذير من غلطة مشهورة"]}
لازم "moves" يكون فيها ${mv.length} عنصر بالظبط.`;
    let txt = ''; await sample([{ role: 'user', content: prompt }], { cache: false, onText: ({ text }) => { txt = text; } }).then(t => { if (typeof t === 'string') txt = t; else if (t && t.text) txt = t.text; });
    const j = JSON.parse((txt.match(/\{[\s\S]*\}/) || ['{}'])[0]);
    if (!Array.isArray(j.moves) || j.moves.length < mv.length * .8) throw new Error('bad script');
    lsSet(key, j); return j;
  }
  App.lessonAI = aiScript;

  /* ───────── مشغّل الدرس ───────── */
  App.lesson = function (opId, lineId, { onDone } = {}) {
    const op = Store.op(opId), line = Store.line(op, lineId); if (!op || !line) return;
    let steps = script(op, line); const lang = App.lang() === 'en' ? 'en' : 'ar'; let aiState = aiSampler() ? 'loading' : 'off';
    const s = Store.s.settings; let i = 0, playing = false, tok = 0, sound = s.lessonSound !== false, rate = s.lessonRate || 1;
    const mv = line.moves.split(' ');
    const PART = { intro: L('مقدمة', 'Intro'), ideas: L('الأفكار', 'Ideas'), line: L('التفريعة', 'The line'), moves: L('النقلات', 'Moves'), outro: L('الخطة', 'The plan') };
    const { el, close } = App.overlay(`<div class="lesson" role="dialog" aria-label="${L('درس يوسف', 'Lesson with Youssef')}">
      <div class="ls-top"><div><div class="kicker">${L('درس يوسف', 'Lesson with Youssef')}</div><b>${esc(D.name(op))}</b> <span class="muted sm">· ${App.rich(D.ln(op, line))}</span></div><button class="ib" data-close aria-label="${L('إغلاق', 'Close')}" style="margin-inline-start:auto">${icon('x')}</button></div>
      <div class="ls-body"><div class="ls-board"><div id="lsB"></div></div>
        <div class="ls-side"><div class="ls-coach"><div class="ls-av" id="lsAv">${CoachFace()}</div><div><b>${L('الكوتش يوسف', 'Coach Youssef')}</b><div class="xs muted" id="lsPart"></div></div></div>
          <div class="ls-cap" aria-live="polite"><div class="san ls-move" id="lsMove"></div><p id="lsText"></p></div>
          <div class="ls-prog"><i id="lsBar"></i></div>
          <div class="ls-ctl"><button class="ib" id="lsPrev" aria-label="${L('السابق', 'Previous')}">${icon(lang === 'ar' ? 'right' : 'left')}</button><button class="btn pri ls-play" id="lsPlay"></button><button class="ib" id="lsNext" aria-label="${L('التالي', 'Next')}">${icon(lang === 'ar' ? 'left' : 'right')}</button>
            <span class="sepv"></span><button class="ib" id="lsSnd" aria-label="${L('الصوت', 'Sound')}"></button><button class="ib lsrate" id="lsRate" aria-label="${L('السرعة', 'Speed')}"></button></div>
          <p class="xs muted" id="lsNote" hidden></p><p class="xs" id="lsAi"></p>
          <button class="btn" id="lsSkip">${icon('swords')} ${L('ابدأ التدريب', 'Start training')}</button></div></div></div>`);
    const $ = q => el.querySelector(q);
    const b = new ChessUI.Board($('#lsB'), Object.assign(App.boardOpts({ orientation: op.side }), { mode: '2d', interactive: false, coords: true }));
    const finish = () => { stop(); Store.s.ach['lesson-' + op.id + line.id] = Date.now(); Store.save(); close(); onDone && onDone(); };
    const closeAll = () => { stop(); b.destroy(); };
    el.querySelectorAll('[data-close]').forEach(x => x.addEventListener('click', closeAll));
    el.addEventListener('pointerdown', e => { if (e.target === el) closeAll(); });
    const keyEsc = e => { if (e.key === 'Escape') { closeAll(); removeEventListener('keydown', keyEsc); } }; addEventListener('keydown', keyEsc);

    function show(k, animate) {
      const st = steps[k]; const g = App.finalGame(mv.slice(0, st.ply)); const last = g.history({ verbose: true }).slice(-1)[0];
      b.position(g.fen(), Object.assign({ animate }, App.posMarks(g, last)));
      b.arrows(st.from ? [{ from: st.from, to: st.to, color: st.mine ? 'ok' : 'steel', op: .75 }] : []);
      $('#lsMove').textContent = st.cap || ''; $('#lsMove').hidden = !st.cap; $('#lsText').innerHTML = App.rich(st.cap ? st.text.replace(/^[^.]*\.\s*/, '') : st.text);
      $('#lsPart').textContent = PART[st.part] || ''; $('#lsBar').style.width = ((k + 1) / steps.length * 100) + '%';
      $('#lsNext').disabled = k >= steps.length - 1; $('#lsPrev').disabled = k <= 0;
    }
    const ui = () => { $('#lsPlay').innerHTML = playing ? `${icon('pause')} ${L('إيقاف مؤقت', 'Pause')}` : (i >= steps.length - 1 && !playing && steps[i].done ? `${icon('play')} ${L('من الأول', 'Replay')}` : `${icon('play')} ${i === 0 && !steps[0].done ? L('ابدأ الدرس', 'Start lesson') : L('كمّل', 'Resume')}`);
      $('#lsSnd').innerHTML = icon(sound ? 'vol' : 'mute'); $('#lsSnd').setAttribute('aria-pressed', sound); $('#lsSnd').title = sound ? L('الصوت شغال', 'Sound on') : L('ترجمة بس', 'Captions only');
      $('#lsRate').textContent = '×' + rate; };
    const talk = on => $('#lsAv').classList.toggle('is-talking', on);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    function stop() { tok++; playing = false; Voice.stop(); talk(false); ui(); }
    async function run() {
      const my = ++tok; playing = true; ui();
      if (sound && !(await Voice.hasVoice(lang))) { sound = false; const n = $('#lsNote'); n.hidden = false; n.textContent = L('مفيش صوت عربي متاح على الجهاز ده، فالدرس هيكمّل بالكلام المكتوب.', 'No voice is available on this device, so the lesson continues with captions.'); ui(); }
      while (my === tok && i < steps.length) {
        const st = steps[i]; show(i, true); talk(true);
        const said = spoken(st.text, lang);
        if (sound && Voice.detect() === 'gemini' && steps[i + 1]) Voice.geminiAudio(spoken(steps[i + 1].text, lang), lang).catch(() => {});
        try { if (sound) await Voice.speak(said, { lang, rate }); else await wait(Math.max(1800, said.split(' ').length * 330 / rate)); }
        catch (e) { if (my !== tok) return; if (e && (e.code === 'not_granted' || e.code === 'none' || e.code === 'no_voice')) { sound = false; ui(); await wait(Math.max(1800, said.split(' ').length * 330 / rate)); } else if (e && e.code === 'viewer_stopped') { stop(); return; } else await wait(800); }
        if (my !== tok) return; talk(false); st.done = true;
        if (st.last) { coachState($('#lsAv'), 'celebrating'); playing = false; ui(); $('#lsSkip').classList.add('pri'); $('#lsSkip').innerHTML = `${icon('swords')} ${L('يلا نتدرب', "Let's train")}`; return; }
        await wait(st.part === 'moves' ? 500 : 350); if (my !== tok) return; i++;
      }
      playing = false; ui();
    }
    $('#lsPlay').onclick = () => { if (playing) { stop(); return; } if (i >= steps.length - 1 && steps[i].done) { steps.forEach(x => x.done = false); i = 0; } run(); };
    $('#lsNext').onclick = () => { const was = playing; stop(); if (i < steps.length - 1) i++; show(i, true); if (was) run(); };
    $('#lsPrev').onclick = () => { const was = playing; stop(); if (i > 0) i--; show(i, false); if (was) run(); };
    $('#lsSnd').onclick = () => { sound = !sound; s.lessonSound = sound; Store.save(); if (!sound) Voice.stop(); $('#lsNote').hidden = true; ui(); };
    $('#lsRate').onclick = () => { rate = rate === 1 ? 1.25 : rate === 1.25 ? .85 : 1; s.lessonRate = rate; Store.save(); ui(); };
    $('#lsSkip').onclick = finish;
    show(0, false); ui();
    const aiNote = t => { const n = $('#lsAi'); if (n) n.innerHTML = t; };
    if (aiState === 'loading') { coachState($('#lsAv'), 'thinking'); $('#lsPlay').disabled = true; aiNote(`🧠 ${L('يوسف بيحضّرلك شرح مخصوص بالمصري… ثواني', 'Youssef is preparing a custom lesson… a few seconds')}`);
      aiScript(op, line).then(ai => { if (!el.isConnected) return; if (ai) { steps = script(op, line, ai); i = 0; show(0, false); aiNote(`✨ ${L('شرح يوسف المخصوص جاهز', "Youssef's custom lesson is ready")}`); } }).catch(() => aiNote(`<span class="muted">${L('استخدمت الشرح العادي (ما قدرتش أحضّر شرح مخصوص دلوقتي).', 'Using the standard lesson (could not prepare a custom one now).')}</span>`))
        .finally(() => { if (!el.isConnected) return; coachState($('#lsAv'), 'idle'); $('#lsPlay').disabled = false; ui(); }); }
  };
  App.lessonSeen = (o, l) => !!Store.s.ach['lesson-' + o + l];
})();
