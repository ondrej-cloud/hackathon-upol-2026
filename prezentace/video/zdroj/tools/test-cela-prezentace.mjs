// Zkouška celé prezentace sestavené z větve dan (jako po sloučení do main): úvod s videem, přechod na titul a dál, chyby konzole.
//   node tools/test-cela-prezentace.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, process.env.DECK || '_repo-push/repo/prezentace/deck');
const OUT = path.join(ROOT, 'out', 'test', 'cela'); fs.mkdirSync(OUT, { recursive: true });
const b = spawnSync('python', ['build.py'], { cwd: DECK, encoding: 'utf8' }); console.log((b.stdout || '').trim().split('\n').slice(-2).join(' | '), b.status);
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); }); page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('requestfailed', r => errs.push('nenačteno: ' + r.url().slice(-80)));
await page.goto(pathToFileURL(path.join(DECK, 'index.html')).href + '?zvuk=0', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 1500));
const stav = () => page.evaluate(() => { const v = document.querySelector('#s-uvod .uv-video'); return { hash: location.hash, slajdu: document.querySelectorAll('section.slajd').length, video: v ? { src: v.currentSrc.slice(-20), t: +v.currentTime.toFixed(2), ready: v.readyState, hidden: v.hidden } : null }; });
console.log('start', JSON.stringify(await stav()));
for (let k = 1; k <= 7; k++) { await page.keyboard.press('Space'); await new Promise(r => setTimeout(r, 1300)); }
console.log('po 7 stiscích (rychle)', JSON.stringify(await stav())); await page.screenshot({ path: path.join(OUT, 'uvod_k7.png') });
for (let i = 0; i < 4; i++) { await page.keyboard.press('Space'); await new Promise(r => setTimeout(r, 1500)); console.log('další stisk', JSON.stringify((await stav()).hash)); }
await page.screenshot({ path: path.join(OUT, 'po_titulu.png') });
console.log('chyby:', errs.length ? errs.join(' | ') : 'žádné');
await browser.close(); process.exit(0);
