/* الشخصية: «يوسف» مدرب شاب عصري. رسم SVG أصلي بطبقات قابلة للتحريك (رمش، كلام، تفكير). */
(function () {
  const SK = '#C68E64', SK2 = '#A9734D', HAIR = '#1E1611', HAIR2 = '#2E231B';
  let n = 0;
  window.CoachFace = (cls = '') => { const u = 'cf' + (++n); return `<svg class="cface ${cls}" viewBox="14 10 92 122" aria-hidden="true">
  <defs><radialGradient id="${u}sk" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#D9A27A"/><stop offset=".75" stop-color="${SK}"/><stop offset="1" stop-color="${SK2}"/></radialGradient>
  <linearGradient id="${u}jk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3A52"/><stop offset="1" stop-color="#172233"/></linearGradient></defs>
  <g class="cf-body">
    <path d="M6 132C8 110 24 99 46 96L60 112L74 96C96 99 112 110 114 132Z" fill="url(#${u}jk)"/>
    <path d="M46 96L60 112L74 96C68 94 52 94 46 96Z" fill="#E9EDF2"/>
    <path d="M50 96L60 112L56 118L46 101Z M70 96L60 112L64 118L74 101Z" fill="#DCE2EA"/>
    <path d="M44 97L58 120L48 132H36L38 106Z" fill="#111A27"/><path d="M76 97L62 120L72 132H84L82 106Z" fill="#111A27"/>
    <circle cx="84" cy="114" r="3.4" fill="#C9A96E"/><path d="M84 110.6v6.8M81.4 113h5.2" stroke="#7a5f2e" stroke-width="1"/>
  </g>
  <path d="M51 80H69L70 98C65 103 55 103 50 98Z" fill="${SK2}"/>
  <g class="cf-head">
    <ellipse cx="35.5" cy="58" rx="5" ry="7.5" fill="${SK2}"/><ellipse cx="84.5" cy="58" rx="5" ry="7.5" fill="${SK2}"/>
    <path d="M36 52C36 31 46 21 60 21C74 21 84 31 84 52C84 72 74 88 60 88C46 88 36 72 36 52Z" fill="url(#${u}sk)"/>
    <path d="M37 60C38 76 48 89 60 89C72 89 82 76 83 60C81 69 77 75 72 77C66 80 54 80 48 77C43 75 39 69 37 60Z" fill="${HAIR}" opacity=".62"/>
    <path d="M50.5 71.6C52.6 68.2 57.4 67.6 60 69.4C62.6 67.6 67.4 68.2 69.5 71.6C66.2 72.3 63 72 60 70.9C57 72 53.8 72.3 50.5 71.6Z" fill="${HAIR}"/>
    <path d="M35.5 53C33 32 44 18 61 17.5C78 17 88 30 84.5 53C83 45 80.5 40 77 37C70 32 51 31 44 36C40 39 37 45 35.5 53Z" fill="${HAIR}"/>
    <path d="M42 35C46 21 68 14 81 27C76 24 70 23.5 63 25C56 26.5 49 29.5 42 35Z" fill="${HAIR2}"/>
    <path d="M47 31C53 26 62 24 70 25.5" stroke="#3A2D23" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <g class="cf-brows" stroke="${HAIR}" stroke-width="2.6" stroke-linecap="round" fill="none"><path class="bl" d="M42.5 47.5Q48.5 43.6 55 46.4"/><path class="br" d="M65 46.4Q71.5 43.6 77.5 47.5"/></g>
    <g class="cf-eyes"><ellipse cx="49" cy="54.5" rx="4.4" ry="3" fill="#FBF8F3"/><ellipse cx="71" cy="54.5" rx="4.4" ry="3" fill="#FBF8F3"/>
      <g class="cf-pupils" fill="#2E1D12"><circle cx="49.4" cy="54.6" r="2.3"/><circle cx="71.4" cy="54.6" r="2.3"/></g>
      <g fill="#fff"><circle cx="50.3" cy="53.7" r=".7"/><circle cx="72.3" cy="53.7" r=".7"/></g></g>
    <path d="M60 56Q57.2 64.5 58.6 66.6Q60.4 67.8 62.6 66.4" stroke="#8E5C3C" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path class="cf-m cf-m0" d="M53.5 75Q60 79.6 66.5 75" stroke="#5B2E22" stroke-width="2.1" fill="none" stroke-linecap="round"/>
    <path class="cf-m cf-m1" d="M53.5 74.2Q60 82.5 66.5 74.2Q60 76.6 53.5 74.2Z" fill="#5B2E22"/>
    <path class="cf-m cf-m2" d="M55 74.6Q60 79 65 74.6Q60 76 55 74.6Z" fill="#5B2E22"/>
  </g>
  <g class="cf-think" fill="#8FA9C4"><circle cx="94" cy="30" r="2.4"/><circle cx="101" cy="22" r="3.2"/><circle cx="109" cy="12" r="4"/></g>
</svg>`; };
})();
