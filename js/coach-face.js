/* الكوتش يوسف — بورتريه واقعي مرسوم بطبقات SVG (ظلال، ملمس لحية، قزحية، جفون) بنفس الملامح في كل الحالات.
   الحالات (على أي عنصر أب): st-idle · st-thinking · st-impressed · st-hype · st-warning · st-suspicious · st-celebrating · st-roasting
   والكلام: is-talking. وللتوافق: mood-good = impressed، mood-bad = warning، is-thinking = thinking.
   لو حطيت صور حقيقية في brand/coach/ مع coach.json، بتتعرض بدل الرسم (صورة لكل حالة). */
(function () {
  let n = 0;
  const SK = '#C98F63', SK2 = '#A86F46', SK3 = '#8A5536', HAIR = '#16110D', HAIR2 = '#2A1F17';
  const svg = (cls = '') => { const u = 'cf' + (++n); return `<svg class="cface ${cls}" viewBox="0 0 200 220" aria-hidden="true">
  <defs>
    <radialGradient id="${u}sk" cx=".4" cy=".36" r=".72"><stop offset="0" stop-color="#E2AE86"/><stop offset=".55" stop-color="${SK}"/><stop offset="1" stop-color="${SK2}"/></radialGradient>
    <linearGradient id="${u}nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK3}"/><stop offset=".5" stop-color="${SK2}"/></linearGradient>
    <linearGradient id="${u}hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2B20"/><stop offset=".6" stop-color="${HAIR}"/></linearGradient>
    <linearGradient id="${u}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HAIR}" stop-opacity=".95"/><stop offset="1" stop-color="${HAIR}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}jk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C2B47"/><stop offset="1" stop-color="#0A1222"/></linearGradient>
    <radialGradient id="${u}ir" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#7A4A26"/><stop offset=".7" stop-color="#4A2A14"/><stop offset="1" stop-color="#22130A"/></radialGradient>
    <pattern id="${u}st" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${HAIR2}" opacity=".55"/><circle cx=".8" cy=".9" r=".55" fill="${HAIR}"/><circle cx="2.2" cy="2.1" r=".45" fill="${HAIR}"/></pattern>
    <filter id="${u}bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>
    <filter id="${u}bs" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>
  <g class="cf-body">
    <path d="M8 220C12 186 42 170 74 165L100 196L126 165C158 170 188 186 192 220Z" fill="url(#${u}jk)"/>
    <path d="M74 165L100 196L92 220H58L64 184Z" fill="#0E1830"/><path d="M126 165L100 196L108 220H142L136 184Z" fill="#0E1830"/>
    <path d="M74 165L64 184L72 220" stroke="#2E4670" stroke-width="1.2" fill="none" opacity=".8"/><path d="M126 165L136 184L128 220" stroke="#2E4670" stroke-width="1.2" fill="none" opacity=".8"/>
    <path d="M80 164C86 172 114 172 120 164L113 160H87Z" fill="#1A1F2A"/>
    <path d="M84 166C90 173 110 173 116 166" stroke="#2B3242" stroke-width="2" fill="none"/>
    <g transform="translate(140 186)"><circle r="6.2" fill="#0B1322" stroke="#22D3EE" stroke-width="1.2"/><path d="M-3.2 1.8L-2.4-2.4L-.9-.2L0-3.1L.9-.2L2.4-2.4L3.2 1.8Z" fill="#EAB308"/></g>
  </g>
  <path d="M84 138H116L118 172C111 179 89 179 82 172Z" fill="url(#${u}nk)"/>
  <ellipse cx="100" cy="150" rx="20" ry="7" fill="#3A2216" opacity=".45" filter="url(#${u}bl)"/>
  <g class="cf-hand"><path d="M116 222L127 170L152 173L156 222Z" fill="url(#${u}jk)"/><path d="M122 172C122 166 126 163 131 163" stroke="#2E4670" stroke-width="1.2" fill="none"/>
    <path d="M112 160C108 150 113 142 121 142C129 142 135 148 135 156C135 165 127 171 118 168Z" fill="url(#${u}sk)"/><path d="M121 145C122 134 124 126 126.5 120C128 117 132 118 131.2 121.6C129.6 128 128.6 136 128 146Z" fill="url(#${u}sk)"/>
    <path d="M114 154C119 156 126 156 132 153M115 160C120 162 126 162 131 159" stroke="${SK3}" stroke-width=".9" fill="none" opacity=".6"/></g>
  <g class="cf-head">
    <ellipse cx="61" cy="101" rx="6.5" ry="11" fill="${SK2}"/><path d="M60 95C63 97 63 105 60 108" stroke="${SK3}" stroke-width="1.4" fill="none" opacity=".7"/>
    <ellipse cx="139" cy="101" rx="6.5" ry="11" fill="${SK2}"/><path d="M140 95C137 97 137 105 140 108" stroke="${SK3}" stroke-width="1.4" fill="none" opacity=".7"/>
    <path d="M62 90C62 56 78 38 100 38C122 38 138 56 138 90C138 122 124 149 100 152C76 149 62 122 62 90Z" fill="url(#${u}sk)"/>
    <path d="M118 44C132 56 138 74 137 96C136 122 124 146 102 151C118 140 128 118 129 94C130 72 126 56 118 44Z" fill="#5A321C" opacity=".16"/>
    <ellipse cx="78" cy="114" rx="9" ry="6" fill="#D2675A" opacity=".08" filter="url(#${u}bs)"/><ellipse cx="122" cy="114" rx="9" ry="6" fill="#D2675A" opacity=".07" filter="url(#${u}bs)"/>
    <ellipse cx="100" cy="58" rx="34" ry="9" fill="#3A2216" opacity=".28" filter="url(#${u}bl)"/>
    <path d="M64 104C64 130 80 152 100 154C120 152 136 130 136 104C133 118 128 128 121 134C116 138 112 140 108 141C104 145 96 145 92 141C88 140 84 138 79 134C72 128 67 118 64 104Z" fill="url(#${u}st)"/>
    <path d="M70 128C78 145 90 152 100 153C110 152 122 145 130 128C124 142 112 150 100 150C88 150 76 142 70 128Z" fill="${HAIR}" opacity=".35"/>
    <path d="M97 143.5C98.5 146 101.5 146 103 143.5C101.5 144.5 98.5 144.5 97 143.5Z" fill="${HAIR}" opacity=".8"/>
    <g class="cf-nose"><path d="M96.5 98C96 108 93.5 116 92.5 121" stroke="${SK3}" stroke-width="1.3" fill="none" opacity=".35"/>
      <path d="M92 121.5C94 126.5 106 126.5 108 121.5" stroke="${SK3}" stroke-width="1.5" fill="none" opacity=".55" stroke-linecap="round"/>
      <ellipse cx="95.3" cy="122.6" rx="2.2" ry="1.3" fill="#3A1D10" opacity=".45"/><ellipse cx="104.7" cy="122.6" rx="2.2" ry="1.3" fill="#3A1D10" opacity=".45"/><ellipse cx="100.5" cy="117.5" rx="3" ry="2" fill="#fff" opacity=".13"/></g>
    <g class="cf-lines" opacity="0"><path d="M84 122C81 128 82 134 85 138" stroke="${SK3}" stroke-width="1.2" fill="none" opacity=".5"/><path d="M116 122C119 128 118 134 115 138" stroke="${SK3}" stroke-width="1.2" fill="none" opacity=".5"/></g>
    <g class="cf-mouth">
      <g class="m m-neutral"><path d="M90 135.5Q100 139.5 110 135.5" stroke="#5A2A20" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M93 138Q100 141.5 107 138" stroke="#9A4E3E" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/></g>
      <g class="m m-smile"><path d="M88 134Q100 142.5 112 134" stroke="#5A2A20" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M92 138.5Q100 143 108 138.5" stroke="#9A4E3E" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/></g>
      <g class="m m-talk"><path d="M91 134Q100 132.6 109 134Q107.5 143.5 100 144Q92.5 143.5 91 134Z" fill="#3D1712"/><path d="M92.5 134.6Q100 133.6 107.5 134.6L107 136.3Q100 137 93 136.3Z" fill="#F4EFE8"/><path d="M95 141.5Q100 143 105 141.5" stroke="#B8564A" stroke-width="1.6" fill="none" opacity=".6"/></g>
      <g class="m m-grin"><path d="M86.5 133Q100 135 113.5 133Q110.5 146 100 147Q89.5 146 86.5 133Z" fill="#3D1712"/><path d="M88.5 133.8Q100 135.8 111.5 133.8L110.6 137.6Q100 139.4 89.4 137.6Z" fill="#F7F3EE"/><path d="M93 143Q100 145.5 107 143" stroke="#B8564A" stroke-width="1.8" fill="none" opacity=".55"/></g>
      <g class="m m-flat"><path d="M90.5 137L109.5 136.2" stroke="#5A2A20" stroke-width="2.3" fill="none" stroke-linecap="round"/></g>
      <g class="m m-smirk"><path d="M90 137.2Q100 139 111.5 131.5" stroke="#5A2A20" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M110.5 131.8Q113 131 113.6 129" stroke="#5A2A20" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/></g>
      <g class="m m-wow"><ellipse cx="100" cy="138.5" rx="4.6" ry="5.8" fill="#3D1712"/><ellipse cx="100" cy="141.5" rx="2.6" ry="1.6" fill="#B8564A" opacity=".55"/></g>
      <path class="cf-stache" d="M87 130.6C91 127.4 96.5 127.2 100 128.8C103.5 127.2 109 127.4 113 130.6C109.5 131.4 104 131.1 100 130.3C96 131.1 90.5 131.4 87 130.6Z" fill="url(#${u}st)"/><path d="M88 130.4C92 128 97 128 100 129.3C103 128 108 128 112 130.4" stroke="${HAIR}" stroke-width="1.1" fill="none" opacity=".7"/>
    </g>
    <g class="cf-eyes">
      <g class="eye L"><path d="M71.5 96Q82 88.6 92.5 96Q82 101.6 71.5 96Z" fill="#F6F1EA"/><g class="pu"><circle cx="82.4" cy="95.6" r="5.1" fill="url(#${u}ir)"/><circle cx="82.4" cy="95.6" r="2.3" fill="#0B0705"/><circle cx="84" cy="94" r="1.2" fill="#fff" opacity=".9"/></g>
        <path class="lid" d="M70 96Q82 88.4 94 96L94.5 82L69.5 82Z" fill="url(#${u}sk)"/><path class="lash" d="M71.5 96Q82 88.4 92.5 96" stroke="#140C07" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M73 91Q82 85.5 91.5 91" stroke="${SK3}" stroke-width="1" fill="none" opacity=".55"/><path d="M74 98.4Q82 101.8 90 98.4" stroke="${SK3}" stroke-width=".9" fill="none" opacity=".45"/></g>
      <g class="eye R"><path d="M107.5 96Q118 88.6 128.5 96Q118 101.6 107.5 96Z" fill="#F6F1EA"/><g class="pu"><circle cx="117.6" cy="95.6" r="5.1" fill="url(#${u}ir)"/><circle cx="117.6" cy="95.6" r="2.3" fill="#0B0705"/><circle cx="119.2" cy="94" r="1.2" fill="#fff" opacity=".9"/></g>
        <path class="lid" d="M106 96Q118 88.4 130 96L130.5 82L105.5 82Z" fill="url(#${u}sk)"/><path class="lash" d="M107.5 96Q118 88.4 128.5 96" stroke="#140C07" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M108.5 91Q118 85.5 127 91" stroke="${SK3}" stroke-width="1" fill="none" opacity=".55"/><path d="M110 98.4Q118 101.8 126 98.4" stroke="${SK3}" stroke-width=".9" fill="none" opacity=".45"/></g>
    </g>
    <g class="cf-happy" opacity="0" stroke="#140C07" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M72.5 97Q82 89 91.5 97"/><path d="M108.5 97Q118 89 127.5 97"/></g>
    <g class="cf-brows" fill="${HAIR}"><path class="bl" d="M69 85.5C75 79.4 86 78 94.5 81.2L94 85C86 82.4 76.5 82.8 70.5 87.6Z"/><path class="br" d="M131 85.5C125 79.4 114 78 105.5 81.2L106 85C114 82.4 123.5 82.8 129.5 87.6Z"/></g>
    <path d="M60 92C56 58 72 31 100 30C128 29 144 56 140 92C138.5 80 135 70 130 63C124 55 112 51 100 51C86 51 75 55 69 63C64.5 70 61.5 80 60 92Z" fill="url(#${u}hr)"/>
    <path d="M60 92C58.5 84 59.5 74 63 66L67 70C64 77 62.5 85 62.5 93Z" fill="url(#${u}fade)"/><path d="M140 92C141.5 84 140.5 74 137 66L133 70C136 77 137.5 85 137.5 93Z" fill="url(#${u}fade)"/>
    <path d="M67 53C70 31 95 19 120 25C135 29 142 41 139 55C133 45 121 40 106 41.5C93 42.6 79 46.5 67 53Z" fill="#2B2018"/>
    <g stroke="#4A3829" stroke-width="1" fill="none" opacity=".75" stroke-linecap="round"><path d="M76 45C86 36 100 32 112 33"/><path d="M84 42C94 35 106 33 118 35"/><path d="M95 38C106 33 120 34 130 40"/><path d="M72 49C80 42 90 39 98 38"/></g>
    <g class="cf-spark" fill="#EAB308" opacity="0"><path d="M38 50l2.4 5.6 5.6 2.4-5.6 2.4L38 66l-2.4-5.6-5.6-2.4 5.6-2.4z"/><path d="M162 44l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z"/><path d="M168 96l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" fill="#22D3EE"/></g>
    <g class="cf-think" fill="#38BDF8"><circle cx="150" cy="60" r="3"/><circle cx="160" cy="48" r="4"/><circle cx="172" cy="34" r="5"/></g>
    <g class="cf-warn" opacity="0"><path d="M152 70c-2-4 0-9 3-9s5 5 3 9z" fill="#7DD3FC" opacity=".85"/></g>
  </g>
</svg>`; };

  /* صور حقيقية اختيارية: brand/coach/coach.json = {"idle":"idle.webp","thinking":"thinking.webp",...} */
  let photos = null;
  fetch('brand/coach/coach.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.idle) { photos = j; document.documentElement.classList.add('coach-photo'); document.querySelectorAll('.cface-wrap').forEach(w => { w.outerHTML = photoHTML(); }); } }).catch(() => {});
  const STATES = ['idle', 'thinking', 'impressed', 'hype', 'warning', 'suspicious', 'celebrating', 'roasting'];
  const photoHTML = () => `<div class="cphoto">${STATES.map(s => photos[s] ? `<img data-s="${s}" src="brand/coach/${photos[s]}" alt="" loading="lazy">` : '').join('')}</div>`;
  window.CoachFace = cls => photos ? photoHTML() : `<span class="cface-wrap">${svg(cls)}</span>`;
  window.CoachStates = STATES;
  /* يضبط حالة الوجه على عنصر الحاوية */
  window.coachState = (el, state) => { if (!el) return; const s = { good: 'impressed', bad: 'warning' }[state] || state || 'idle';
    el.classList.remove('mood-good', 'mood-bad', ...STATES.map(x => 'st-' + x)); if (s !== 'idle') el.classList.add('st-' + s); el.dataset.cstate = s; };
})();
