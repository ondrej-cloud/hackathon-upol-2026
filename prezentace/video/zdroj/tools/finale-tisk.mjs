// Tisk: emulace média print na nahled-10.html, snímek první stránky. Výstup out/test/finale/sousede/tisk.png
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck')); const OUT = path.join(ROOT, 'out/test/finale/sousede'); fs.mkdirSync(OUT, { recursive: true });
const browser = await launch({ w: 1920, h: 1080 }); const page = await browser.newPage(); const nal = [];
page.on('console', m => { if (/error|warn/.test(m.type()) && !/GPU stall|favicon/i.test(m.text())) nal.push(m.text().slice(0, 200)); });
page.on('pageerror', e => nal.push(String(e)));
await page.goto(pathToFileURL(path.join(DECK, 'nahled-10.html')).href + '#1', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 3000));
await page.emulateMediaType('print'); await new Promise(r => setTimeout(r, 800));
fs.writeFileSync(path.join(OUT, 'tisk.png'), await page.screenshot({ fullPage: true }));
console.log(await page.evaluate(() => { const s = document.getElementById('s-zaver'); const g = s.querySelector('canvas.fi-gl'); const k = s.querySelector('.fi-k'); return { gl: g && getComputedStyle(g).display, fik: k && getComputedStyle(k).display, vyska: document.documentElement.scrollHeight }; }));
console.log('nálezy:', nal.length ? nal : 'žádné'); await browser.close();
