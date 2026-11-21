// Snímky současných stavů snímků 3 a 4 (náhled 02 03): node tools/ulice-stav.mjs [prefix]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'ulice'); fs.mkdirSync(OUT, { recursive: true });
const pre = process.argv[2] || 'pred';
spawnSync('python', ['build.py', '02', '03'], { cwd: DECK, stdio: 'inherit' });
const URL0 = pathToFileURL(path.join(DECK, 'nahled-02-03.html')).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 600)));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) errs.push('síť: ' + r.url()); });
const stavy = [['s3-k0', '?ubrat=0#1'], ['s3-k1-50', '?ubrat=0&vykon=50#1.1'], ['s3-k2-1930', '?ubrat=10&hodina=19.5#1.2'], ['s3-k2-konec', '?ubrat=25#1.2'],
  ['s4-k0', '?ubrat=25#2'], ['s4-k1', '?ubrat=25#2.1'], ['s4-k2', '?ubrat=0#2.2']];
const tiles = [];
for (const [n, q] of stavy) {
  await page.goto(URL0 + q, { waitUntil: 'load' }); await sleep(900);
  const buf = await page.screenshot(); fs.writeFileSync(path.join(OUT, `${pre}-${n}.png`), buf); tiles.push({ buf, l: n });
}
const tw = 960, th = 540, cols = 2, rows = Math.ceil(tiles.length / cols), comps = [];
for (let i = 0; i < tiles.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="24"><rect width="200" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].l}</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(OUT, `${pre}-arch.jpg`));
console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close();
