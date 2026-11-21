// Svítání → tma → soumrak na konečném souboru: jedna stránka, snímky po 1,5 s. Výstup out/test/finale/sousede/svitani-arch.png
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck')); const OUT = path.join(ROOT, 'out/test/finale/sousede'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await launch({ w: 1920, h: 1080 }); const page = await browser.newPage(); const nal = [];
page.on('console', m => { if (/error|warn/.test(m.type()) && !/GPU stall|favicon/i.test(m.text())) nal.push(m.text().slice(0, 200)); });
page.on('pageerror', e => nal.push(String(e)));
await page.goto(pathToFileURL(path.join(DECK, 'nahled-10.html')).href + '?finale=1&finale_od=30.5#1.1', { waitUntil: 'load' });
const t0 = Date.now(); const tiles = [];
for (let i = 0; i < 12; i++) {
  const dt = 2500 + i * 1500 - (Date.now() - t0); if (dt > 0) await sleep(dt);
  const buf = await page.screenshot(); const fi = await page.evaluate(() => window.finaleInfo());
  const l = `+${((Date.now() - t0) / 1000).toFixed(1)} s  ${fi.faze}  T=${(+fi.T).toFixed(2)}  zt ${fi.ztlumeno}  fps ${fi.fps}`; console.log(l); tiles.push({ buf, l });
}
const cols = 4, tw = 480, th = 270, comps = [];
for (let i = 0; i < tiles.length; i++) { const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).removeAlpha().toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="22"><rect width="${tw}" height="20" fill="#000" opacity=".65"/><text x="6" y="15" font-family="monospace" font-size="13" fill="#7fffd4">${tiles[i].l}</text></svg>`), left: x, top: y }); }
await sharp({ create: { width: tw * cols, height: th * 3, channels: 3, background: '#000' } }).composite(comps).png().toFile(path.join(OUT, 'svitani-arch.png'));
console.log('nálezy:', nal.length ? nal : 'žádné'); await browser.close();
