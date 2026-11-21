// Zkouška přehrávání úvodu ve webu prezentace s videem po krocích (skutečné stisky kláves, měření času videa a jasu).
//   node tools/test-uvod-web.mjs --video media/uvod-draft.mp4 [--rychle]
// Předpoklad: video leží v _repo-push/repo/prezentace/deck/<video>. Výstup: out/test/web/*.png + výpis.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, process.env.DECK || '_repo-push/repo/prezentace/deck');
const video = String(arg('video', 'media/uvod-draft.mp4'));
const OUT = path.join(ROOT, 'out', 'test', 'web'); fs.mkdirSync(OUT, { recursive: true });
spawnSync('python', ['build.py', '00', '01'], { cwd: DECK, stdio: 'inherit' });
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); }); page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
await page.goto(pathToFileURL(path.join(DECK, 'nahled-00-01.html')).href + `?video=${video}&zvuk=0`, { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 1500));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const st = () => page.evaluate(() => { const s = document.getElementById('s-uvod'), v = s.querySelector('.uv-video'); const pr = s.querySelector('.uv-prolnuti');
  return { k: s.dataset.k, t: +v.currentTime.toFixed(3), paused: v.paused, ready: v.readyState, hod: s.querySelector('.uv-hodiny').textContent, hodO: getComputedStyle(s.querySelector('.uv-hodiny')).opacity, poc: s.querySelector('.uv-cislo').textContent, pocO: getComputedStyle(s.querySelector('.uv-pocitadlo')).opacity, prol: pr ? getComputedStyle(pr).opacity : '-', aktivni: document.querySelector('.slajd.aktivni') ? document.querySelector('.slajd.aktivni').id : '?' }; });
const jas = async (name) => { const f = path.join(OUT, name + '.png'); await page.screenshot({ path: f }); const { channels } = await sharp(f).stats(); return +((channels[0].mean + channels[1].mean + channels[2].mean) / 3).toFixed(1); };
const log = async (label, name) => { const s = await st(); const j = name ? await jas(name) : ''; console.log(label.padEnd(34), JSON.stringify(s), name ? 'jas ' + j : ''); return s; };
const key = (k) => page.keyboard.press(k);
const fast = !!arg('rychle', false);
await log('start (krok 0)', 'k0');
// vpřed: každý krok nechat doběhnout děj a kus dojezdu, pak stisk UPROSTŘED dojezdu (zkouška prolnutí)
const AKCE = [0, 1.0, 3.0, 5.8, 3.5, 8.0, 6.0, 9.0];
for (let k = 1; k <= 7; k++) {
  await key('ArrowRight'); await sleep(120);
  await log(`krok ${k}: +0,12 s po stisku`, `k${k}_a`);
  await sleep(380);
  await log(`krok ${k}: +0,5 s`, `k${k}_b`);
  await sleep(fast ? 800 : AKCE[k] * 1000 - 300);
  await log(`krok ${k}: konec děje`, `k${k}_c`);
  await sleep(fast ? 300 : 1500);
  await log(`krok ${k}: v dojezdu`, `k${k}_d`);
}
await key('ArrowRight'); await sleep(900);
await log('po kroku 7 další stisk (má být titul)', 'titul');
// zpět přes všechny kroky
for (let i = 0; i < 9; i++) { await key('ArrowLeft'); await sleep(700); await log(`zpět ${i + 1}`, `zpet${i + 1}`); }
console.log('chyby konzole:', errs.length ? errs : 'žádné');
await browser.close(); process.exit(0);
