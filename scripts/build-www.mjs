// ينسخ ملفات الويب فقط إلى www/ ليغلّفها Capacitor داخل تطبيق أندرويد.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const out = 'www';
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
for (const p of ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'engine', 'icons']) cpSync(p, `${out}/${p}`, { recursive: true });
console.log('www/ ready');
