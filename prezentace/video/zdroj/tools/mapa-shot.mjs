// Snímky mapy (snímek 05, náhled nahled-05.html) ve zmrazených stavech přes ladicí parametry. Otevírá z file://.
//   node tools/mapa-shot.mjs --sada pred            -> out/test/mapa/pred/*.png + out/test/mapa/pred/_arch.jpg
//   node tools/mapa-shot.mjs --sada po [--jen k3-2230,k4-fakulta] [--q "&aa=0"] [--http]  (--http: přes místní server, načte se i prf.glb)
//   --nahled nahled-05-A.html: jiný náhled (soukromý build z tools/mapa-build.mjs --kdo A)
//   node tools/mapa-shot.mjs --sada x --fps         -> vypíše měření ?fps=1 z konzole pro každý stav (6 s)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch, startServer } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK_REL = (process.env.DECK || '_repo-push/repo/prezentace/deck');
const DECK = path.join(ROOT, DECK_REL);
const sada = String(arg('sada', 'pred')), jen = arg('jen', null), extra = String(arg('q', '')), FPS = !!arg('fps', false), HTTP = !!arg('http', false), NAHLED = String(arg('nahled', 'nahled-05.html'));
const dir = path.join(ROOT, 'out/test/mapa', sada); fs.mkdirSync(dir, { recursive: true });
/* jméno, hash kroku, parametry, čekání v ms */
const STAVY = [
  ['k0-senzory', '1', '', 3500],
  ['k1-merene', '1.1', '', 3500],
  ['k2-model', '1.2', '', 3500],
  ['k3-1700', '1.3', '&hodina=17', 3000],
  ['k3-1930', '1.3', '&hodina=19.5', 3000],
  ['k3-2230', '1.3', '&hodina=22.5', 3000],
  ['k3-0300', '1.3', '&hodina=3', 3000],
  ['k3-0730', '1.3', '&hodina=7.5', 3000],
  ['k4-fakulta', '1.4', '', 3500],
  ['k5-stadion', '1.5', '', 4500],
  ['k3-vyber', '1.3', '&hodina=20&vyber=150', 3000],
  ['pohled-bez', '1.4', '&pohled=bez', 3000],
  ['pohled-celek', '1.3', '&pohled=celek&hodina=21', 3000],
];
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = [], logy = [];
page.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + t.slice(0, 300)); else if (/^mapa:/.test(t)) logy.push(t); });
page.on('pageerror', e => errs.push(String(e).slice(0, 600)));
page.on('request', r => { const u = r.url(); if (!HTTP && !u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) errs.push('síť: ' + u); });
let base = pathToFileURL(path.join(DECK, NAHLED)).href, srv = null;
if (HTTP) { srv = await startServer(); base = `http://127.0.0.1:${srv.port}/${DECK_REL}/${NAHLED}`; }
const tiles = [];
for (const [jm, hash, q, ms] of STAVY) {
  if (jen && !String(jen).split(',').includes(jm)) continue;
  logy.length = 0;
  await page.goto('about:blank');
  await page.goto(base + '?snimek=1' + (FPS ? '&fps=1' : '') + q + extra + '#' + hash, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, FPS ? 7000 : ms));
  const buf = await page.screenshot();
  fs.writeFileSync(path.join(dir, jm + '.png'), buf);
  tiles.push({ buf, jm });
  if (FPS) console.log(jm, '\n  ' + logy.join('\n  '));
}
const tw = 640, th = 360, cols = 3, rows = Math.ceil(tiles.length / cols), comps = [];
for (let i = 0; i < tiles.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="24"><rect width="200" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].jm}</text></svg>`), left: x, top: y });
}
if (tiles.length) await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(dir, '_arch.jpg'));
console.log('→', path.relative(ROOT, dir), tiles.length, 'snímků');
console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close(); if (srv) srv.srv.close();
