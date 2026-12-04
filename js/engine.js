/* محرك Stockfish 10 (نسخة asm.js، رخصة GPL-3) يعمل في Web Worker داخل المتصفح. */
(function () {
  let w = null, ready = null, job = null; const queue = [];
  function boot() {
    if (ready) return ready;
    ready = new Promise((res, rej) => {
      try { w = new Worker('engine/stockfish.asm.js'); } catch (e) { rej(e); return; }
      const t = setTimeout(() => rej(new Error('timeout')), 20000);
      w.onmessage = e => { const l = typeof e.data === 'string' ? e.data : ''; if (l === 'uciok') { clearTimeout(t); w.postMessage('setoption name Hash value 32'); res(); } else if (job) job.line(l); };
      w.onerror = e => { clearTimeout(t); rej(e); };
      w.postMessage('uci');
    });
    return ready;
  }
  function run() {
    if (job || !queue.length) return; const j = queue.shift(); job = j; const lines = {};
    j.line = l => {
      if (l.startsWith('info') && l.includes(' pv ')) {
        const g = k => { const m = l.match(new RegExp(' ' + k + ' (\\S+)')); return m && m[1]; };
        const mpv = +(g('multipv') || 1), depth = +g('depth'); const sm = l.match(/score (cp|mate) (-?\d+)/); if (!sm) return;
        const pv = l.split(' pv ')[1].split(' ');
        lines[mpv] = { depth, [sm[1]]: +sm[2], pv }; j.onInfo && j.onInfo(Object.values(lines));
      } else if (l.startsWith('bestmove')) { const r = Object.keys(lines).sort().map(k => lines[k]); job = null; j.res({ best: l.split(' ')[1], lines: r }); run(); }
    };
    w.postMessage('setoption name MultiPV value ' + (j.multipv || 1)); w.postMessage('setoption name Skill Level value ' + (j.skill == null ? 20 : j.skill));
    w.postMessage('position fen ' + j.fen); w.postMessage(j.movetime ? 'go depth ' + (j.depth || 12) + ' movetime ' + j.movetime : 'go depth ' + (j.depth || 12));
  }
  window.Engine = {
    available: () => typeof Worker !== 'undefined',
    async analyse(fen, o = {}) { await boot(); return new Promise(res => { queue.push(Object.assign({ fen, res }, o)); run(); }); },
    stop() { queue.length = 0; if (job && w) w.postMessage('stop'); },
    /* يعيد التقييم من منظور الأبيض بالسنتيبيدق، والمات يُحوَّل إلى ±10000 */
    white(fen, line) { const stm = fen.split(' ')[1]; let v = line.mate != null ? (line.mate > 0 ? 10000 - line.mate : -10000 - line.mate) : line.cp; if (line.mate === 0) v = -10000; return stm === 'w' ? v : -v; },
    fmt(cpWhite) { return '\u2066' + this.fmtRaw(cpWhite) + '\u2069'; },
    fmtRaw(cpWhite) { if (Math.abs(cpWhite) >= 10000) return cpWhite > 0 ? '1-0' : '0-1'; if (Math.abs(cpWhite) >= 9000) { const n = 10000 - Math.abs(cpWhite); return (cpWhite > 0 ? '' : '-') + 'M' + Math.max(1, n); } return (cpWhite > 0 ? '+' : '') + (cpWhite / 100).toFixed(1); }
  };
})();
