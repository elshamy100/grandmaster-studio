/* التحديث التلقائي.
   الويب وتطبيق الويب المثبّت: يقرأ version.json من الموقع؛ لو فيه إصدار أحدث وقت الفتح يحدّث نفسه بهدوء، وإلا يظهر «حدّث الآن».
   تطبيق أندرويد: يسأل GitHub عن آخر إصدار (build-N)؛ لو أحدث يظهر «حدّث الآن» ويحمّل الـ APK الجديد ليتثبّت فوق القديم.
   داخل Claude: لا شيء (Claude نفسه بيعرض آخر نسخة منشورة). */
(function () {
  const { L, icon } = App; const REPO = 'elshamy100/grandmaster-studio';
  const cur = () => (window.APP_BUILD && +window.APP_BUILD.n) || 0;
  const native = () => { const C = window.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform()); };
  const mode = () => native() ? 'native' : /github\.io$/.test(location.host) || location.protocol === 'https:' && !/claude|anthropic|claudeusercontent/.test(location.host) ? 'web' : (location.hostname === 'localhost' ? 'web' : 'off');
  const boot = Date.now(); let touched = false, last = 0, shown = 0;
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { touched = true; }, { once: true, capture: true }));

  async function latest() {
    if (mode() === 'web') { const r = await fetch('version.json?ts=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return null; const v = await r.json(); return { n: +v.n || 0 }; }
    if (mode() === 'native') { const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) return null; const j = await r.json();
      const n = +((j.tag_name || '').match(/build-(\d+)/) || [])[1] || 0; const a = (j.assets || []).find(x => /\.apk$/i.test(x.name)); return a ? { n, url: a.browser_download_url, notes: j.body } : null; }
    return null;
  }
  async function check(manual) {
    if (mode() === 'off') { if (manual) App.toast(L('التحديثات هنا بتيجي تلقائي من Claude.', 'Updates arrive automatically inside Claude.')); return; }
    if (!manual && Date.now() - last < 10 * 60e3) return; last = Date.now();
    let v = null; try { v = await latest(); } catch (e) {}
    if (!v || !v.n) { if (manual) App.toast(L('تعذّر الفحص دلوقتي. جرّب تاني بعدين.', 'Could not check right now. Try later.')); return; }
    if (v.n <= cur()) { if (manual) App.toast(L(`✅ عندك آخر إصدار (${cur()})`, `✅ You're on the latest build (${cur()})`)); return; }
    /* ويب: تحديث صامت لو التطبيق لسه فاتح ومحدش لمسه */
    let tried = null; try { tried = sessionStorage.getItem('gms-tried'); } catch (e) {}
        if (mode() === 'web' && !touched && Date.now() - boot < 8000 && tried !== String(v.n)) { try { sessionStorage.setItem('gms-tried', String(v.n)); } catch (e) {} hardReload(v.n); return; }
    banner(v);
  }
  function banner(v) {
    if (shown === v.n) return; shown = v.n; document.querySelector('.upd')?.remove();
    const d = document.createElement('div'); d.className = 'upd'; d.setAttribute('role', 'status');
    d.innerHTML = `<span class="ue">🎉</span><div><b>${L('تحديث جديد متاح', 'A new update is available')}</b><div class="xs muted">${L(`إصدار ${v.n} · إنت على ${cur()}`, `Build ${v.n} · you have ${cur()}`)}${mode() === 'native' ? ' · ' + L('هيتحمّل ملف التحديث، افتحه وثبّته فوق القديم وتقدمك محفوظ.', 'The update file will download; open it to install over the old one. Your progress stays.') : ''}</div></div>
      <button class="btn s pri" data-u="go">${icon('upload')} ${L('حدّث الآن', 'Update now')}</button><button class="ib" data-u="later" aria-label="${L('بعدين', 'Later')}">${icon('x')}</button>`;
    document.body.appendChild(d); FX && FX.sound('pop');
    d.onclick = e => { const x = e.target.closest('[data-u]'); if (!x) return; if (x.dataset.u === 'later') { d.remove(); return; }
      x.disabled = true; x.textContent = L('بيتحدّث…', 'Updating…');
      if (mode() === 'web') hardReload(v.n);
      else openApk(v, d, x); };
  }
  /* ويب: الملفات القديمة كانت بتفضل محفوظة في كاش المتصفح (GitHub Pages بيخزّنها 10 دقايق)، فالصفحة ترجع بنفس الإصدار و«حدّث الآن» يفضل يطلع.
     دلوقتي بنجيب كل ملف من الشبكة غصب ونمسح الكاش قبل إعادة التحميل. */
  async function hardReload(n) {
    try { sessionStorage.setItem('gms-updated', String(n)); } catch (e) {}
    const urls = new Set([location.pathname, 'index.html', 'version.json', 'sw.js']);
    document.querySelectorAll('script[src],link[rel=stylesheet][href],link[rel=manifest][href]').forEach(e => { const u = e.src || e.href; if (u && new URL(u, location.href).origin === location.origin) urls.add(u); });
    try { await Promise.all([...urls].map(u => fetch(u, { cache: 'reload' }).catch(() => {}))); } catch (e) {}
    try { if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } } catch (e) {}
    try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch (e) {}
    location.reload();
  }
  /* أندرويد: الـ WebView ما بيعرفش ينزّل ملفات، فبنفتح رابط الـ APK في المتصفح (Chrome) وهو ينزّله. */
  async function openApk(v, d, x) {
    const C = window.Capacitor; let ok = false;
    try { const B = C && (C.Plugins.Browser || (C.registerPlugin && C.registerPlugin('Browser'))); if (B && B.open) { await B.open({ url: v.url }); ok = true; } } catch (e) {}
    if (!ok) { try { ok = !!window.open(v.url, '_system'); } catch (e) {} }
    if (!ok) location.href = v.url;
    d.querySelector('.xs').innerHTML = L(`لو التحميل ما بدأش، افتح الرابط ده من Chrome: <a href="${v.url}" target="_blank" rel="noopener">GRANDIQ.apk</a>. بعد ما يخلص افتح الملف ← ثبّت.`, `If the download didn't start, open this link in Chrome: <a href="${v.url}" target="_blank" rel="noopener">GRANDIQ.apk</a>, then open the file → Install.`);
    x.disabled = false; x.textContent = L('حمّل تاني', 'Download again');
  }
  function welcome() { let n = null; try { n = sessionStorage.getItem('gms-updated'); sessionStorage.removeItem('gms-updated'); } catch (e) {}
    if (n) setTimeout(() => { if (cur() >= +n) App.toast(L(`✨ اتحدّث للإصدار ${n}`, `✨ Updated to build ${n}`)); else { shown = +n; App.toast(L('التحديث لسه بيتنشر على السيرفر، هيوصلك لوحده كمان دقيقة.', 'The update is still being published; it will arrive in a minute.')); } }, 1200); }
  App.update = { check, cur, mode };
  App.updateInit = () => { if (mode() === 'off') return; welcome(); setTimeout(() => check(), 2500); setInterval(() => check(), 30 * 60e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); }); };
})();
