/* المشهد ثلاثي الأبعاد: قطع Staunton مخروطة (Lathe) وحصان مبثوق، رقعة خشبية، إضاءة ناعمة وظلال.
   يُحمَّل Three.js عند الطلب فقط، والرسم يحدث عند التغيير لا في حلقة دائمة. */
(function () {
  let loading = null;
  const load = () => loading || (loading = new Promise((res, rej) => { if (window.THREE) return res(); const s = document.createElement('script'); s.src = 'js/three.min.js'; s.onload = () => res(); s.onerror = rej; document.head.appendChild(s); }));
  const FILES = 'abcdefgh';
  const HEIGHT = { p: .62, r: .7, n: .78, b: .86, q: .98, k: 1.08 };

  function profile(type) {
    const P = []; const add = (r, y) => P.push(new THREE.Vector2(Math.max(0.0001, r), y));
    const arc = (cx, cy, rad, a0, a1, n = 14) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; add(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } };
    const base = () => { add(0, 0); add(.36, 0); add(.37, .02); add(.36, .05); add(.32, .07); add(.33, .09); add(.30, .11); add(.27, .12); };
    base();
    if (type === 'p') { add(.22, .15); add(.15, .24); add(.12, .32); add(.2, .34); add(.2, .37); add(.11, .39); arc(0, .49, .125, -Math.PI / 2 + .55, Math.PI / 2); }
    if (type === 'r') { add(.26, .16); add(.24, .3); add(.23, .48); add(.29, .5); add(.29, .54); add(.27, .55); add(.27, .66); add(.19, .66); add(.19, .61); add(0, .61); }
    if (type === 'b') { add(.22, .16); add(.15, .3); add(.12, .44); add(.2, .46); add(.2, .49); add(.12, .51); arc(0, .65, .155, -Math.PI / 2 + .35, Math.PI / 2 - .25, 16); add(.03, .8); arc(0, .83, .045, -Math.PI / 2, Math.PI / 2, 8); }
    if (type === 'q') { add(.24, .16); add(.16, .34); add(.13, .54); add(.22, .56); add(.22, .6); add(.14, .62); add(.17, .74); add(.24, .86); add(.2, .87); add(.12, .84); add(.05, .86); arc(0, .9, .05, -Math.PI / 2, Math.PI / 2, 8); }
    if (type === 'k') { add(.25, .16); add(.17, .36); add(.14, .58); add(.23, .6); add(.23, .64); add(.15, .66); add(.19, .8); add(.22, .88); add(.16, .9); add(.06, .9); add(.06, .93); add(0, .93); }
    if (type === 'n') { add(.24, .16); add(.24, .2); add(0, .2); }
    return P;
  }
  function knightHead(mat) {
    const s = new THREE.Shape(); const k = .0085, X = x => (x - 50) * k, Y = y => (76 - y) * k + .18;
    const C = [[29.5, 64.5, 34, 57, 41.5, 51], [37, 52.5, 33, 54.5, 28.5, 56.5], [23, 58.5, 18.5, 54, 20.5, 48], [21.5, 44, 24.5, 41, 28, 37.5], [32, 32.5, 36, 28, 40, 23.5], [41, 19, 41, 15, 42, 10.5], [45, 13.5, 47, 15.5, 49, 17.5], [51, 14.5, 53.5, 12.5, 56.5, 11.5], [56.5, 15.5, 55.5, 18.5, 56.5, 21], [67, 25, 75, 35.5, 75.5, 49.5], [76, 60, 72.5, 68.5, 70.5, 76]];
    s.moveTo(X(29.5), Y(76)); C.forEach(c => s.bezierCurveTo(X(c[0]), Y(c[1]), X(c[2]), Y(c[3]), X(c[4]), Y(c[5]))); s.lineTo(X(29.5), Y(76));
    const g = new THREE.ExtrudeGeometry(s, { depth: .24, bevelEnabled: true, bevelThickness: .05, bevelSize: .035, bevelSegments: 4, curveSegments: 18 }); g.translate(0, 0, -.12);
    return new THREE.Mesh(g, mat);
  }
  function makePiece(type, mat) {
    const grp = new THREE.Group();
    const lathe = new THREE.Mesh(new THREE.LatheGeometry(profile(type), 48), mat); grp.add(lathe);
    if (type === 'r') for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .07, .1), mat); const a = i * Math.PI / 2 + Math.PI / 4; m.position.set(Math.cos(a) * .22, .695, Math.sin(a) * .22); m.rotation.y = -a; grp.add(m); }
    if (type === 'q') for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.033, 12, 10), mat); const a = i * Math.PI / 4; m.position.set(Math.cos(a) * .22, .885, Math.sin(a) * .22); grp.add(m); }
    if (type === 'k') { const a = new THREE.Mesh(new THREE.BoxGeometry(.05, .2, .05), mat); a.position.y = 1.02; const b = new THREE.Mesh(new THREE.BoxGeometry(.15, .05, .05), mat); b.position.y = 1.04; grp.add(a, b); }
    if (type === 'n') { const h = knightHead(mat); grp.add(h); }
    grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return grp;
  }
  function materials(theme) {
    const p = ChessUI.PIECES[theme] || ChessUI.PIECES.wood; const metal = theme === 'metal', marble = theme === 'marble';
    const mk = (c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: metal ? .32 : marble ? .22 : .42, metalness: metal ? .75 : .05 });
    return { w: mk(p.w[1]), b: mk(p.b[2]) };
  }
  function boardTexture(theme) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); const sq = ChessUI.BOARDS[theme].sq; const s = 128;
    for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const dark = (f + r) % 2 === 0; x.fillStyle = dark ? sq[1] : sq[0]; x.fillRect(f * s, (7 - r) * s, s, s);
      x.globalAlpha = dark ? .08 : .05; for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? '#000' : '#fff'; x.fillRect(f * s, (7 - r) * s + Math.random() * s, s, 1 + Math.random() * 2); } x.globalAlpha = 1; }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
  }
  const sqPos = (sq) => ({ x: FILES.indexOf(sq[0]) - 3.5, z: 3.5 - (+sq[1] - 1) });

  async function board(host, B) {
    await load(); const T = THREE;
    host.innerHTML = '';
    const R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; host.appendChild(R.domElement);
    const scene = new T.Scene(); const cam = new T.PerspectiveCamera(33, 1, .1, 100);
    const hemi = new T.HemisphereLight(0xfff4e2, 0x141a26, .32); scene.add(hemi);
    const key = new T.DirectionalLight(0xfff1dc, 1.05); key.position.set(-5, 11, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); key.shadow.bias = -.0008; key.shadow.radius = 4; scene.add(key);
    const rim = new T.DirectionalLight(0x8fa9c4, .35); rim.position.set(6, 5, -7); scene.add(rim);
    const frameMat = new T.MeshStandardMaterial({ color: 0x30291f, roughness: .7 }); const frame = new T.Mesh(new T.BoxGeometry(9.1, .32, 9.1), frameMat); frame.position.y = -.17; frame.receiveShadow = true; scene.add(frame);
    const topMat = new T.MeshStandardMaterial({ roughness: .5, metalness: 0 }); const top = new T.Mesh(new T.PlaneGeometry(8, 8), topMat); top.rotation.x = -Math.PI / 2; top.position.y = .001; top.receiveShadow = true; scene.add(top);
    const marksG = new T.Group(); scene.add(marksG); const arrowsG = new T.Group(); scene.add(arrowsG); const piecesG = new T.Group(); scene.add(piecesG);
    let mats, pcs = {}, raf = 0, anims = [], camT = null; const ray = new T.Raycaster(), v2 = new T.Vector2();
    const restyle = () => { const sc = window.App && App.Scenes ? App.Scenes.SCENES[App.Scenes.cur()] : null; if (sc) { key.color.set(sc.key); hemi.color.set(sc.hemiSky); hemi.groundColor.set(sc.hemiGround); rim.color.set(sc.rim); R.toneMappingExposure = sc.exp; }
      mats = materials(B.o.pieces); if (topMat.map) topMat.map.dispose(); topMat.map = boardTexture(B.o.board); topMat.needsUpdate = true;
      frameMat.color.set(B.o.board === 'grandiq' ? 0x0d1424 : B.o.board === 'marble' || B.o.board === 'graphite' ? 0x1a212c : B.o.board === 'tournament' ? 0x2e3826 : B.o.board === 'rosewood' ? 0x46281c : 0x30291f).convertSRGBToLinear();
      Object.values(pcs).forEach(g => { const m = mats[g.userData.p[0]]; g.traverse(o => { if (o.isMesh) o.material = m; }); }); inval(); };
    const camGoal = () => { const s = B.o.orientation === 'w' ? 1 : -1; return new T.Vector3(0, 12.6, 10.2 * s); };
    cam.position.copy(camGoal()).multiplyScalar(1.25); cam.lookAt(0, -.9, 0); camT = { from: cam.position.clone(), to: camGoal(), t0: performance.now(), d: 900 };
    function resize() { const w = host.clientWidth, h = host.clientHeight || w; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); inval(); }
    const ro = new ResizeObserver(resize); ro.observe(host);
    function inval() { if (!raf) raf = requestAnimationFrame(frameFn); }
    function frameFn(now) { raf = 0; let more = false;
      anims = anims.filter(a => { const k = Math.min(1, (now - a.t0) / a.d); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; a.step(e); if (k < 1) { more = true; return true; } a.done && a.done(); return false; });
      if (camT) { const k = Math.min(1, (now - camT.t0) / camT.d); const e = 1 - Math.pow(1 - k, 3); cam.position.lerpVectors(camT.from, camT.to, e); cam.lookAt(0, -.9, 0); if (k < 1) more = true; else camT = null; }
      R.render(scene, cam); if (more) inval(); }
    restyle();
    const speed = () => (ChessUI.SPEED[B.o.speed] ?? 240) * 1.6;
    function position(fen, marks, animate = true) {
      const N = ChessUI.parseFen(fen); const O = Object.assign({}, pcs); const next = {}; const need = [];
      for (const s in N) { if (O[s] && O[s].userData.p === N[s]) { next[s] = O[s]; delete O[s]; } else need.push(s); }
      for (const s of need) { let best = null, bd = 99;
        for (const os in O) if (O[os].userData.p === N[s] || (marks.last && marks.last[0] === os && marks.last[1] === s)) { const a = sqPos(os), b = sqPos(s); const d = Math.abs(a.x - b.x) + Math.abs(a.z - b.z); if (d < bd) { bd = d; best = os; } }
        let g; const p = sqPos(s);
        if (best && animate && O[best].userData.p === N[s]) { g = O[best]; delete O[best]; const from = g.position.clone(); const lift = N[s][1] === 'n' ? .7 : .15;
          anims.push({ t0: performance.now(), d: speed(), step: e => { g.position.set(from.x + (p.x - from.x) * e, Math.sin(Math.PI * e) * lift, from.z + (p.z - from.z) * e); } }); }
        else { if (best) { piecesG.remove(O[best]); delete O[best]; } g = makePiece(N[s][1], mats[N[s][0]]); g.userData.p = N[s]; g.rotation.y = N[s][1] === 'n' ? (N[s][0] === 'w' ? .55 : Math.PI - .55) : 0; g.position.set(p.x, 0, p.z); piecesG.add(g); }
        next[s] = g; }
      for (const os in O) { const g = O[os]; if (animate) anims.push({ t0: performance.now(), d: 260, step: e => g.scale.setScalar(1 - e * .9), done: () => piecesG.remove(g) }); else piecesG.remove(g); }
      pcs = next; marks3(marks); inval();
    }
    const plane = (sq, color, op, y = .004, size = 1) => { const p = sqPos(sq); const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, y, p.z); marksG.add(m); return m; };
    let sel = null, destMeshes = [];
    function marks3(m) { marksG.clear(); (m.last || []).forEach(s => plane(s, 0x22d3ee, .4)); if (m.check) plane(m.check, 0xd9464a, m.mate ? .75 : .55); (m.target || []).forEach(s => plane(s, 0x8fa9c4, .45)); (m.hint || []).forEach(s => plane(s, 0x46b98a, .45)); if (sel) plane(sel, 0x8fa9c4, .5);
      destMeshes.forEach(d => marksG.add(d)); inval(); }
    function clearSel() { sel = null; destMeshes = []; marks3(B.marks); }
    function select(sq) { const g = pcs[sq]; const c = B.movableColor(); if (!g || !c || g.userData.p[0] !== c) { clearSel(); return false; }
      sel = sq; destMeshes = B.o.dests ? B.dests(sq).map(d => { const p = sqPos(d.to); const m = new T.Mesh(new T.CircleGeometry(pcs[d.to] ? .46 : .14, 28), new T.MeshBasicMaterial({ color: 0x1b2230, transparent: true, opacity: pcs[d.to] ? .25 : .45, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .006, p.z); return m; }) : [];
      marks3(B.marks); return true; }
    function pick(e) { const r = R.domElement.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam);
      const hit = ray.intersectObjects([top, ...piecesG.children], true)[0]; if (!hit) return null; const x = Math.floor(hit.point.x + 4), z = Math.floor(4 - hit.point.z); if (x < 0 || x > 7 || z < 0 || z > 7) return null; return FILES[x] + (z + 1); }
    const onDown = e => { if (!B.o.interactive) return; const sq = pick(e); if (!sq) return;
      if (sel && sel !== sq) { const own = pcs[sq] && pcs[sq].userData.p[0] === B.movableColor(); if (!own) { const from = sel; clearSel(); B.attempt(from, sq); return; } }
      if (sel === sq) { clearSel(); return; } select(sq); };
    R.domElement.addEventListener('pointerdown', onDown);
    function arrows(list) { arrowsG.clear(); const col = { gold: 0xeab308, ok: 0x10b981, bad: 0xf87171, steel: 0x38bdf8, user: 0x22d3ee, userR: 0xf87171, userB: 0xeab308 };
      list.forEach(a => { const p1 = sqPos(a.from), p2 = sqPos(a.to); const dx = p2.x - p1.x, dz = p2.z - p1.z, L = Math.hypot(dx, dz); const mat = new T.MeshBasicMaterial({ color: col[a.color || 'gold'], transparent: true, opacity: .8, depthWrite: false });
        const shaft = new T.Mesh(new T.PlaneGeometry(.16, L - .45), mat); shaft.rotation.x = -Math.PI / 2; const ang = Math.atan2(dx, dz); shaft.rotation.z = ang + Math.PI; shaft.position.set(p1.x + dx * (L - .45) / 2 / L, .02, p1.z + dz * (L - .45) / 2 / L);
        const head = new T.Mesh(new T.CircleGeometry(.3, 3), mat); head.rotation.x = -Math.PI / 2; head.rotation.z = ang - Math.PI / 2 + Math.PI; head.position.set(p2.x - dx * .3 / L, .021, p2.z - dz * .3 / L); arrowsG.add(shaft, head); }); inval(); }
    return {
      position, marks: m => marks3(m), arrows, restyle, flash: (sq, k) => { const m = plane(sq, k === 'good' ? 0x46b98a : 0xd96d70, .6, .008); anims.push({ t0: performance.now(), d: 1100, step: e => m.material.opacity = .6 * (1 - e), done: () => marksG.remove(m) }); inval(); },
      flip: () => { camT = { from: cam.position.clone(), to: camGoal(), t0: performance.now(), d: 900 }; inval(); },
      dispose: () => { cancelAnimationFrame(raf); ro.disconnect(); R.domElement.removeEventListener('pointerdown', onDown); R.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    };
  }

  /* شعار ثلاثي الأبعاد: ملك Staunton يدور ببطء ويتوقف خارج الشاشة أو مع تقليل الحركة */
  async function emblem(host, piece = 'k') {
    await load(); const T = THREE; const R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping;
    host.innerHTML = ''; host.appendChild(R.domElement); const scene = new T.Scene(); const cam = new T.PerspectiveCamera(30, 1, .1, 20); cam.position.set(0, .9, 3.1); cam.lookAt(0, .5, 0);
    scene.add(new T.HemisphereLight(0xfff4e2, 0x202838, .7)); const d = new T.DirectionalLight(0xfff1dc, 1.1); d.position.set(-2, 3, 2.5); scene.add(d); const r = new T.DirectionalLight(0x8fa9c4, .6); r.position.set(2.5, 1.5, -2); scene.add(r);
    const mat = new T.MeshStandardMaterial({ color: new T.Color(0xc9a96e).convertSRGBToLinear(), metalness: .85, roughness: .28 }); const k = makePiece(piece, mat); k.scale.setScalar(1.1); scene.add(k);
    const size = () => { const w = host.clientWidth || 64; R.setSize(w, w, false); };
    size(); let vis = true, t0 = performance.now(), raf = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf && !still) raf = requestAnimationFrame(loop); }); io.observe(host);
    function loop(now) { raf = 0; k.rotation.y = (now - t0) / 2600; R.render(scene, cam); if (vis && host.isConnected) raf = requestAnimationFrame(loop); else if (!host.isConnected) { io.disconnect(); R.dispose(); } }
    if (still) { k.rotation.y = .6; R.render(scene, cam); } else raf = requestAnimationFrame(loop);
  }
  window.Studio3D = { load, board, emblem };
})();
