# GRANDIQ · Think Beyond The Board

أكاديمية شطرنج ذكية ثنائية اللغة (كانت باسم Grandmaster Studio).

أكاديمية شطرنج ذكية ثنائية اللغة (عربي/إنجليزي). صفحة ويب ثابتة بلا خطوة بناء.

## التشغيل محليًا
افتح المجلد بخادم محلي (المحرك يعمل كـ Web Worker ولا يعمل من file://):

    python3 -m http.server 8000
    # ثم افتح http://localhost:8000

## الهوية (GRANDIQ)
- الشعار في `brand/` (emblem-96/192 للهيدر، logo-640 للعرض) والأيقونات في `icons/` وشاشة البداية في أندرويد.
- الألوان في أول `css/app.css`: Obsidian `#060911`، لوحات `#0D1424`/`#141E33`، حدود `#1E2E4A`، Cyan `#22D3EE`، Emerald `#10B981`، Gold `#EAB308`.
- الخطوط: IBM Plex Sans Arabic + Space Grotesk. الرقعة الافتراضية «GRANDIQ» (`#DCE6F2` / `#1E2D47`) وقطع «بلاتين وأوبسيديان».

## المدرب يوسف وتعبيراته
الوجه مرسوم بطبقات SVG في `js/coach-face.js` بثماني حالات: idle, thinking, impressed, hype, warning, suspicious, celebrating, roasting.
تتغير تلقائيًا حسب اللعب (نقلة قوية، غلطة، نقلة متسرعة، حل لغز، فوز…). تقدر تجرّبها كلها من صفحة «المدرب الذكي».

**صور حقيقية بدل الرسم (اختياري):** حط صورة لكل حالة في `brand/coach/` (مثلًا `idle.webp`, `thinking.webp`…) ومعاها ملف `brand/coach/coach.json`:

    {"idle":"idle.webp","thinking":"thinking.webp","impressed":"impressed.webp","hype":"hype.webp","warning":"warning.webp","suspicious":"suspicious.webp","celebrating":"celebrating.webp","roasting":"roasting.webp"}

التطبيق هيستخدمها تلقائيًا بنفس نظام الحالات. استخدم صور شخص موافق، أو صور مولّدة لشخصية خيالية بنفس الملامح في كل الحالات.

## تطبيق الموبايل

### تطبيق ويب قابل للتثبيت (أندرويد وآيفون)
يُنشر تلقائيًا على GitHub Pages عند كل دفع إلى main:
https://elshamy100.github.io/grandmaster-studio/

- آيفون: افتحه في Safari ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية».
- أندرويد: افتحه في Chrome ← القائمة ⋮ ← «تثبيت التطبيق».
- يعمل بدون إنترنت بعد أول فتح.

### ملف APK لأندرويد
يُبنى تلقائيًا بـ GitHub Actions (Capacitor 8) عند كل دفع إلى main:
- تبويب Actions ← «Build Android APK» ← آخر تشغيل ← Artifacts ← GrandmasterStudio-apk.
- أو ادفع وسمًا مثل v1.0.0 فيُرفق الـ APK بصفحة Releases.
- عند التثبيت اسمح بـ «تثبيت من مصادر غير معروفة». كل بناء جديد يُثبَّت فوق القديم مع الحفاظ على تقدمك.
- التوقيع بمفتاح debug ثابت (android/app/debug.keystore) مناسب للتثبيت المباشر فقط، وليس للنشر على Google Play.

### البناء محليًا
    npm install
    npm run sync          # ينسخ ملفات الويب إلى www ثم إلى مشروع أندرويد
    cd android && ./gradlew assembleDebug   # يتطلب Java 21 وAndroid SDK

### المدرب الذكي خارج Claude (Gemini مجاني)
داخل Claude يرد المدرب تلقائيًا. في تطبيق الموبايل أو المتصفح:
1. خذ مفتاحًا مجانيًا من https://aistudio.google.com/apikey
2. في التطبيق: الإعدادات ← «المدرب خارج Claude» ← الصق المفتاح ← «احفظ واختبر».

المفتاح يُحفظ على الجهاز فقط ولا يدخل الكود ولا النسخة الاحتياطية. الموديل الافتراضي gemini-flash-latest ويتحدث تلقائيًا. في الخطة المجانية حدود يومية للاستخدام، وقد تستخدم Google المحادثات لتحسين خدماتها.

### حدود خارج Claude
الصوت والإملاء والمزامنة بين الأجهزة تعمل داخل Claude فقط. في تطبيق الموبايل يُحفظ التقدم على الجهاز، وتعمل الرقعة والمحرك والتدريب والألغاز والمدرب (عبر Gemini) بالكامل. لنقل التقدم استخدم الإعدادات ← «انسخ نسخة احتياطية» ثم «استعادة».

## النشر في حساب Claude آخر
1. ارفع هذا الملف المضغوط في محادثة جديدة.
2. اطلب: «فك الضغط وانشر المجلد grandmaster-studio كـ artifact بكل ملفاته (publish_files)، ثم صرّح بالقدرات: db و user (scopes: profile) و sample و tts و dictation».
3. لنقل تقدمك: في النسخة القديمة الإعدادات ← «انسخ نسخة احتياطية»، وفي الجديدة الإعدادات ← «استعادة».

## البنية
- index.html: نقطة الدخول.
- css/app.css: نظام التصميم (الثيمان، الرقعة، التخطيطات).
- js/data.js و js/data-en.js: الافتتاحيات والتفريعات والألغاز (عربي + إنجليزي).
- js/board.js: نظام الرقعة والقطع (مستقل عن منطق اللعب). js/board3d.js: العرض ثلاثي الأبعاد.
- js/store.js: الحفظ والتكرار المتباعد. js/engine.js: غلاف Stockfish.
- js/core.js: القشرة والموجّه والإعدادات. js/views-*.js: الشاشات.
- engine/stockfish.asm.js: Stockfish 10 (GPL-3). js/three.min.js: Three.js r128 (MIT). js/chess.js: chess.js 0.10.3 (BSD-2).
- docs/: ملفا التوجيه الأصليان.
- manifest.webmanifest وsw.js وicons/: تطبيق الويب القابل للتثبيت والعمل بدون إنترنت.
- android/ وcapacitor.config.json وscripts/build-www.mjs: تطبيق أندرويد.
- .github/workflows/: النشر على Pages وبناء الـ APK.

## ملاحظات
- المدرب الذكي والصوت والإملاء تعمل فقط داخل Claude (قدرات sample و tts و dictation).
- خارج Claude يُحفظ التقدم في المتصفح فقط (localStorage).
