// Snímky závěru (snímek 10, náhled nahled-10.html) přes ladicí parametry.
//   node tools/finale-shot.mjs --q "finale=1&finale_hodina=22.5" --hash 1.1 --wait 1500 --out out/test/finale/x.png
//   více stavů: --qs "a=1|b=2" udělá kontaktní arch
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const file = String(arg('file', 'nahled-10.html')), hash = String(arg('hash', '1.1')), wait = +arg('wait', 1500);
const qs = String(arg('qs', arg('q', ''))).split('|');
const out = path.resolve(ROOT, String(arg('out', 'out/test/finale/shot.png'))); fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + m.text().slice(0, 300)); }); page.on('pageerror', e => errs.push(String(e).slice(0, 600)));
page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) errs.push('síť: ' + r.url()); });
const tiles = [];
for (const q of qs) {
  await page.goto(pathToFileURL(path.join(DECK, file)).href + (q ? '?' + q : '') + '#' + hash, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, wait));
  const buf = await page.screenshot(); tiles.push({ buf, q });
  if (qs.length === 1) fs.writeFileSync(out, buf);
}
if (qs.length > 1) {
  const tw = 960, th = 540, cols = Math.min(2, tiles.length), rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="24"><rect width="420" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].q.replace(/&/g, ' ')}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(out);
}
console.log('→', path.relative(ROOT, out)); console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close();
