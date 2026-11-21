// Rychlá zkouška snímku 00-uvod BEZ videa (stupeň C: plátno): proklikání 7 kroků tam a zpět, chyby konzole, snímky obrazovky.
//   node tools/test-uvod-c.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, process.env.DECK || '_repo-push/repo/prezentace/deck');
const OUT = path.join(ROOT, 'out', 'test', 'web-c'); fs.mkdirSync(OUT, { recursive: true });
spawnSync('python', ['build.py', '00', '01'], { cwd: DECK, stdio: 'inherit' });
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(String(e)));
await page.goto(pathToFileURL(path.join(DECK, 'nahled-00-01.html')).href + '?zvuk=0', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 1200));
const stav = () => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni, .slajd.je-aktivni, section.slajd[data-aktivni]') || document.querySelector('#s-uvod'); const s = document.getElementById('s-uvod');
  return { krok: s && s.dataset.krok, hod: (s.querySelector('.uv-hodiny') || {}).textContent, poc: (s.querySelector('.uv-pocet, .uv-cislo') || {}).textContent, hash: location.hash }; });
for (let k = 1; k <= 7; k++) { await page.keyboard.press('Space'); await new Promise(r => setTimeout(r, k === 5 ? 9000 : k === 7 ? 9500 : k === 6 ? 6500 : k === 3 ? 5500 : 4200)); await page.screenshot({ path: path.join(OUT, `c_krok${k}.png`) }); console.log('krok', k, JSON.stringify(await stav())); }
await page.keyboard.press('Space'); await new Promise(r => setTimeout(r, 1500)); console.log('po kroku 7:', JSON.stringify(await stav()));
for (let k = 0; k < 3; k++) { await page.keyboard.press('ArrowLeft'); await new Promise(r => setTimeout(r, 700)); } console.log('po třech krocích zpět:', JSON.stringify(await stav()));
console.log('chyby konzole:', errs.length ? errs.join(' | ') : 'žádné');
await browser.close(); process.exit(0);
