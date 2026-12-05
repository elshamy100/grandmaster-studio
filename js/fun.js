/* المتعة: أصوات مُولّدة (بلا ملفات)، احتفالات بالإيموجي، نقاط ومستويات، سلسلة نقلات صحيحة، ومسار النجوم لكل تفريعة. */
(function () {
  const { L } = App;
  /* ───────── أصوات WebAudio ───────── */
  let ctx = null;
  const ac = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; };
  function tone(f, t0, d, { type = 'sine', vol = .16, slide = 0 } = {}) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, a.currentTime + t0 + d);
    g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + d); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d + .05); }
  function knock(t0 = 0, vol = .5, f = 900) { const a = ac(); if (!a) return; const len = .06, buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6); const s = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.4; g.gain.value = vol; s.connect(bp).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
  const SND = {
    move: () => knock(0, .55, 1100), capture: () => { knock(0, .7, 700); knock(.05, .4, 500); },
    good: () => { tone(660, 0, .18, { vol: .12 }); tone(990, .09, .26, { vol: .1 }); },
    bad: () => tone(220, 0, .28, { type: 'triangle', vol: .12, slide: .8 }),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .35, { vol: .11 })),
    level: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .07, .45, { type: 'triangle', vol: .1 })),
    tick: () => tone(1800, 0, .04, { type: 'square', vol: .03 }),
    pop: () => tone(880, 0, .08, { vol: .08, slide: 1.6 })
  };
  const sound = k => { if (Store.s.settings.sounds === false) return; try { SND[k] && SND[k](); } catch (e) {} };

  /* ───────── احتفال بالإيموجي ───────── */
  function burst(emojis = ['🎉', '⭐', '✨'], n = 26, origin) {
    if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = document.createElement('div'); host.className = 'fx-burst'; document.body.appendChild(host);
    const ox = origin ? origin.x : innerWidth / 2, oy = origin ? origin.y : innerHeight * .42;
    for (let i = 0; i < n; i++) { const e = document.createElement('span'); e.textContent = emojis[i % emojis.length];
      const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 220; e.style.left = ox + 'px'; e.style.top = oy + 'px';
      e.style.setProperty('--dx', Math.cos(a) * r + 'px'); e.style.setProperty('--dy', Math.sin(a) * r - 120 + 'px'); e.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      e.style.fontSize = (18 + Math.random() * 18) + 'px'; e.style.animationDelay = Math.random() * .12 + 's'; host.appendChild(e); }
    setTimeout(() => host.remove(), 1900);
  }
  function float(text, el, cls = '') { const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 }; const f = document.createElement('div'); f.className = 'fx-float ' + cls; f.textContent = text;
    f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + 10) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1300); }

  /* ───────── النقاط والمستويات ───────── */
  const lvl = xp => Math.floor(Math.sqrt((xp || 0) / 60)) + 1;
  const lvlStart = n => 60 * (n - 1) * (n - 1);
  const TITLES = [['مبتدئ', 'Newcomer'], ['هاوي', 'Amateur'], ['لاعب نادي', 'Club player'], ['منافس', 'Contender'], ['خبير', 'Expert'], ['مرشح أستاذ', 'Candidate Master'], ['أستاذ', 'Master'], ['أستاذ دولي', 'International Master'], ['أستاذ كبير', 'Grandmaster']];
  function xp(n, el) {
    if (!n) return; const before = lvl(Store.s.xp); Store.s.xp = (Store.s.xp || 0) + n; const after = lvl(Store.s.xp);
    float('+' + n + ' XP', el || document.querySelector('.xpchip'), 'xp');
    if (after > before) setTimeout(() => { sound('level'); burst(['🏆', '⭐', '🎉', '👑'], 34); const t = FX.title(after);
      Store.notify(L(`🏆 وصلت للمستوى ${after}: ${t}!`, `🏆 You reached level ${after}: ${t}!`));
      window.Coach && Coach.say(L(`🏆 مبروك! وصلت للمستوى ${after}، لقبك دلوقتي «${t}».`, `🏆 Congrats! Level ${after}, you're now a "${t}".`), 'celebrating');
      const sc = App.Scenes && Object.values(App.Scenes.SCENES).find(x => x.lvl === after); if (sc) setTimeout(() => App.toast(L(`🔓 اتفتح مشهد جديد: ${sc.emoji} ${sc.ar}`, `🔓 New scene unlocked: ${sc.emoji} ${sc.en}`)), 2500); }, 400);
    Store.save(); FX.chip();
  }
  /* ───────── سلسلة النقلات الصحيحة ───────── */
  let combo = 0;
  function hit(ok, el) {
    if (!ok) { if (combo >= 3) float(L('💔 السلسلة انقطعت', '💔 Streak broken'), el, 'bad'); combo = 0; FX.chip(); return 0; }
    combo++; Store.s.bestCombo = Math.max(Store.s.bestCombo || 0, combo); FX.chip();
    if ([3, 5, 10, 15, 20, 30].includes(combo)) { burst(combo >= 10 ? ['🔥', '⚡', '💥'] : ['🔥'], combo >= 10 ? 26 : 14, el && (r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(el.getBoundingClientRect()));
      window.Coach && (combo >= 10 ? Coach.react('beast') : combo >= 5 && Math.random() < .5 ? Coach.react('brill') : Coach.say(combo >= 10 ? L(`🏆 ${combo} ورا بعض؟! ده مش تدريب، ده عرض 🎆`, `🏆 ${combo} in a row?! That's not training, that's a show 🎆`) : L(`🔥 ${combo} نقلات صح ورا بعض! حد يوقفه ده 😄`, `🔥 ${combo} correct in a row! Someone stop this player 😄`), combo >= 10 ? 'celebrating' : 'hype')); xp(combo, el); }
    return combo;
  }
  /* ───────── مسار التفريعة: موجَّه ← استرجاع ← ضد الخصم ← امتحان ← معصوب العينين ───────── */
  const STEPS = [['g', 'guided', ['موجَّه', 'Guided'], '⭐'], ['r', 'recall', ['استرجاع', 'Recall'], '⭐'], ['o', 'opponent', ['ضد الخصم', 'Vs opponent'], '⭐'], ['x', 'exam', ['الامتحان', 'Exam'], '✅'], ['b', 'blind', ['معصوب العينين', 'Blindfold'], '👑']];
  const path = (o, l) => (Store.s.path = Store.s.path || {})[o + '|' + l] || {};
  function mark(o, l, k) { Store.s.path = Store.s.path || {}; const p = Store.s.path[o + '|' + l] = Store.s.path[o + '|' + l] || {}; if (p[k]) return false; p[k] = Date.now(); Store.save(); return true; }
  const stars = (o, l) => { const p = path(o, l); return ['g', 'r', 'o'].filter(k => p[k]).length; };
  const badge = (o, l) => { const p = path(o, l); const s = stars(o, l); return (s ? '⭐'.repeat(s) : '') + (p.x ? ' ✅' : '') + (p.b ? ' 👑' : ''); };
  const nextStep = (o, l) => { const p = path(o, l); const s = STEPS.find(x => !p[x[0]]); return s || null; };

  const FX = {
    sound, burst, float, xp, hit, lvl, lvlStart, STEPS, path, mark, stars, badge, nextStep, combo: () => combo,
    title: n => App.T2(TITLES[Math.min(TITLES.length - 1, n - 1)]),
    chip() { const c = document.querySelector('.xpchip'); if (!c) return; const x = Store.s.xp || 0, n = lvl(x), a = lvlStart(n), b = lvlStart(n + 1); const st = Store.streak();
      c.innerHTML = `<span class="lv">⭐ ${n}</span><span class="xpbar"><i style="width:${Math.round((x - a) / (b - a) * 100)}%"></i></span>${st ? `<span class="fl">🔥${st}</span>` : ''}${combo >= 2 ? `<span class="cb">⚡${combo}</span>` : ''}`;
      c.title = `${FX.title(n)} · ${x - a}/${b - a} XP${st ? ' · ' + L(`${st} يوم ورا بعض`, `${st}-day streak`) : ''}`; }
  };
  window.FX = FX;
})();
