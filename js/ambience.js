/* المشاهد: إضاءة وخلفية للرقعة الثلاثية الأبعاد + أصوات جو مُولّدة بـ WebAudio (بلا ملفات). تُفتح بالمستوى. */
(function () {
  const { L } = App;
  const SCENES = {
    studio: { lvl: 1, emoji: '🌙', ar: 'الاستوديو الليلي', en: 'Night studio', key: 0xfff1dc, hemiSky: 0xfff4e2, hemiGround: 0x141a26, rim: 0x8fa9c4, exp: .92 },
    cafe: { lvl: 3, emoji: '☕', ar: 'قهوة في وسط البلد', en: 'Downtown Cairo café', key: 0xffc48a, hemiSky: 0xffd9a8, hemiGround: 0x3a2415, rim: 0xff9a5a, exp: 1 },
    hall: { lvl: 5, emoji: '🏟️', ar: 'قاعة البطولة العالمية', en: 'World championship hall', key: 0xe6f0ff, hemiSky: 0xdfe9ff, hemiGround: 0x0e1424, rim: 0x6f8fbf, exp: .98 },
    garden: { lvl: 7, emoji: '🌳', ar: 'حديقة الصبح', en: 'Morning garden', key: 0xfff6d8, hemiSky: 0xd8f0ff, hemiGround: 0x2e4a24, rim: 0xb6e3a0, exp: 1.08 }
  };
  const cur = () => SCENES[Store.s.settings.scene] ? Store.s.settings.scene : 'studio';
  const unlocked = k => (window.FX ? FX.lvl(Store.s.xp) : 1) >= SCENES[k].lvl;

  /* ───── أصوات الجو ───── */
  let ctx = null, master = null, nodes = [], timers = [], playing = null;
  function noise(color = 'brown') { const len = ctx.sampleRate * 3, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (color === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w * .4; }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; return s; }
  function bed(color, type, f, q, vol, lfo) { const s = noise(color), fl = ctx.createBiquadFilter(), g = ctx.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol; s.connect(fl).connect(g).connect(master); s.start();
    if (lfo) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = lfo; og.gain.value = vol * .7; o.connect(og).connect(g.gain); o.start(); nodes.push(o); } nodes.push(s); }
  function blip(f1, f2, d, vol, type = 'sine') { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .05); }
  const every = (min, max, fn) => { const go = () => { fn(); timers.push(setTimeout(go, min + Math.random() * (max - min))); }; timers.push(setTimeout(go, min + Math.random() * (max - min))); };
  const PLAY = {
    studio: () => { bed('brown', 'lowpass', 180, .7, .05); every(120, 900, () => blip(2600 + Math.random() * 1500, 900, .03, .012, 'square')); },
    cafe: () => { bed('brown', 'lowpass', 700, .5, .05); bed('white', 'bandpass', 480, .8, .012, .3); every(2500, 7000, () => { blip(2900 + Math.random() * 600, 2700, .25, .03); blip(3800, 3600, .18, .015); }); every(4000, 9000, () => blip(180, 90, .12, .05, 'triangle')); },
    hall: () => { bed('brown', 'lowpass', 260, .6, .04); every(950, 1050, () => blip(1500, 1200, .025, .008, 'square')); every(5000, 12000, () => { blip(700, 500, .06, .03, 'square'); }); },
    garden: () => { bed('white', 'bandpass', 700, .5, .02, .08); every(1800, 5500, () => { const b = 2400 + Math.random() * 1800; const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) setTimeout(() => blip(b, b * (1.3 + Math.random() * .4), .09, .03), i * 120); }); }
  };
  function stop() { timers.forEach(clearTimeout); timers = []; nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = []; playing = null; }
  function start() {
    if (!Store.s.settings.ambience) return stop(); const k = cur(); if (playing === k) return; stop();
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); master = master || ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination); } catch (e) { return; }
    playing = k; PLAY[k] && PLAY[k]();
  }
  document.addEventListener('pointerdown', () => { if (Store.s.settings.ambience && !playing) start(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (Store.s.settings.ambience) start(); });

  App.Scenes = { SCENES, cur, unlocked, start, stop, apply() { document.documentElement.dataset.scene = cur(); if (playing && playing !== cur()) { stop(); start(); } } };
})();
