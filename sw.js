/* عامل الخدمة: يحفظ ملفات التطبيق للعمل بدون إنترنت.
   ملفات التطبيق: الشبكة أولًا ثم النسخة المحفوظة (تصل التحديثات فورًا).
   الخطوط والمكتبات الثقيلة: المحفوظ أولًا. غيّر VERSION عند كل إصدار. */
const VERSION = 'gms-v9';
const CORE = [
  './', './index.html', './js/version.js', './manifest.webmanifest', './css/app.css',
  './js/chess.js', './js/data.js', './js/data-en.js', './js/board.js', './js/board3d.js', './js/store.js',
  './js/engine.js', './js/core.js', './js/ambience.js', './js/coach-face.js', './js/views-coach.js', './js/fun.js', './js/lesson.js', './js/exam.js', './js/match.js', './js/views-home.js', './js/views-academy.js',
  './js/views-arena.js', './js/views-perf.js', './js/views-play.js', './js/update.js', './icons/icon-192.png', './icons/icon-512.png', './brand/emblem-96.png', './brand/emblem-192.png'
];
const HEAVY = ['./js/three.min.js', './engine/stockfish.asm.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE).then(() => c.addAll(HEAVY).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const heavy = HEAVY.some(p => u.pathname.endsWith(p.slice(1)));
  const fonts = u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !fonts) return;
  if (u.pathname.endsWith('version.json')) return; /* فحص التحديث يروح للشبكة دايمًا */
  if (heavy || fonts) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; })));
    return;
  }
  /* no-cache: نسأل السيرفر كل مرة بدل ما ناخد نسخة قديمة من كاش المتصفح */
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
