// Závěr mezi sousedy (nahled-09-10-90.html): skutečné klávesy 09 → 10 krok 0 → krok 1 → záložní 90 → zpět → krok 0 → 09.
// Před během: cd DECK && python build.py 09 10 90. Výstup: out/test/finale/sousede/*.png + arch.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';

const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/finale/sousede'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const nal = [];
page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') { const tx = m.text(); if (!/GPU stall|favicon/i.test(tx)) nal.push('console.' + t + ': ' + tx.slice(0, 300)); } });
page.on('pageerror', e => nal.push('výjimka: ' + String(e.stack || e).slice(0, 400)));
page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about|chrome):/.test(u)) nal.push('síť: ' + u); });
await page.goto(pathToFileURL(path.join(DECK, 'nahled-09-10-90.html')).href + '#1', { waitUntil: 'load' });
await sleep(2500);
const tiles = [];
const stav = () => page.evaluate(() => {
  const a = document.querySelector('.slajd.aktivni'); let fi = null; try { fi = window.finaleInfo ? window.finaleInfo() : null; } catch (e) { fi = { chyba: String(e) }; }
  return { hash: location.hash, id: a && a.id, k: a && a.dataset.k, trida: a && a.className, fi: fi && { faze: fi.faze, bezi: fi.bezi, T: fi.T, rezim: fi.rezim, fps: fi.fps, kvalita: fi.kvalita } };
});
async function krok(l, klavesa, cekat) {
  if (klavesa) await page.keyboard.press(klavesa);
  await sleep(cekat);
  const buf = await page.screenshot(); fs.writeFileSync(path.join(OUT, String(tiles.length).padStart(2, '0') + '.png'), buf);
  const s = await stav(); console.log(l.padEnd(40), JSON.stringify(s)); tiles.push({ buf, l }); return s;
}
await krok('09 krok 0', null, 500);
await krok('09 → Space', 'Space', 1500);
await krok('09 → Space (poslední krok)', 'Space', 1500);
await krok('Space → 10 krok 0 (+6 s)', 'Space', 6000);
await krok('Space → finále +5 s', 'Space', 5000);
await krok('finále +14 s', null, 9000);
await krok('ArrowRight / Space dál (+2 s)', 'Space', 2000);
await krok('ArrowLeft zpět do finále +1,5 s', 'ArrowLeft', 1500);
await krok('finále po návratu +5 s', null, 3500);
await krok('ArrowLeft → 10 krok 0 (+2 s)', 'ArrowLeft', 2000);
await krok('ArrowLeft → 09 (+2 s)', 'ArrowLeft', 2000);
await krok('Space → 10 krok 0 znovu (+6 s)', 'Space', 6000);

const cols = 4, tw = 480, th = 270, comps = [];
for (let i = 0; i < tiles.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).removeAlpha().toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="22"><rect width="${tw}" height="20" fill="#000" opacity=".65"/><text x="6" y="15" font-family="monospace" font-size="13" fill="#7fffd4">${tiles[i].l.replace(/&/g, '+').replace(/</g, '')}</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: tw * cols, height: th * Math.ceil(tiles.length / cols), channels: 3, background: '#000' } }).composite(comps).png().toFile(path.join(OUT, 'arch.png'));
console.log('nálezy:', nal.length ? [...new Set(nal)] : 'žádné');
await browser.close();
