// Snímky titulu (snímek 2 náhledu 00-01-02) ve zmrazeném čase přes ladicí parametry ?titul=K&titult=T.
//   node tools/titul-shot.mjs --k 0 --t 0,0.3,0.8 --out out/test/titul/k0.png [--f 8] [--hash 2]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const K = String(arg('k', '0')), times = String(arg('t', '')).split(',').filter(x => x !== ''), F = arg('f', null), hash = String(arg('hash', '2'));
const out = path.resolve(ROOT, String(arg('out', 'out/test/titul/shot.png'))); fs.mkdirSync(path.dirname(out), { recursive: true });
const extra = String(arg('q', ''));
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + m.text().slice(0, 300)); }); page.on('pageerror', e => errs.push(String(e).slice(0, 600)));
page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) errs.push('síť: ' + r.url()); });
const tiles = [];
for (const t of (times.length ? times : [''])) {
  const q = `?zvuk=0&titul=${K}` + (t !== '' ? `&titult=${t}` : '') + (F !== null ? `&titulf=${F}` : '') + extra;
  await page.goto(pathToFileURL(path.join(DECK, 'nahled-00-01-02.html')).href + q + '#' + hash, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 700));
  const buf = await page.screenshot();
  tiles.push({ buf, t });
  if (times.length <= 1) fs.writeFileSync(out, buf);
}
if (times.length > 1) {
  const tw = 640, th = 360, cols = Math.min(4, tiles.length), rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="24"><rect width="120" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">k=${K} t=${tiles[i].t}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(out);
}
console.log('→', path.relative(ROOT, out), 'info:', JSON.stringify(await page.evaluate(() => window.titulInfo ? { gl: titulInfo.gl(), hodina: titulInfo.hodina, fs: titulInfo.geom().fs, w: titulInfo.geom().width } : null)));
console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close();
