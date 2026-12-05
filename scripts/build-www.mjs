// ينسخ ملفات الويب إلى www/ ويكتب رقم الإصدار (عدد الـ commits) في js/version.js وversion.json.
import { cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const out = 'www';
const sh = c => { try { return execSync(c, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };
const n = +(process.env.BUILD_NUMBER || sh('git rev-list --count HEAD') || 0);
const ver = { n, sha: (process.env.GITHUB_SHA || sh('git rev-parse --short HEAD')).slice(0, 7), t: new Date().toISOString() };
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
for (const p of ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'engine', 'icons', 'brand']) cpSync(p, `${out}/${p}`, { recursive: true });
writeFileSync(`${out}/js/version.js`, `window.APP_BUILD = ${JSON.stringify(ver)};\n`);
writeFileSync(`${out}/version.json`, JSON.stringify(ver));
console.log('www/ ready · build', n);
