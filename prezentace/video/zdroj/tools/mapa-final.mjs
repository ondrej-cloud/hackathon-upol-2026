// Závěrečný průchod snímku 05 se sousedy (náhled 03+05+06) skutečnými klávesami: dopředu, zpět, znovu dopředu, rychlé stisky.
// Snímky v časech po stisku -> out/test/mapa/final-nav/*.png + _arch-*.jpg, doba snímku (rAF) při vstupu a přeletech, chyby konzole, síť.
//   node tools/mapa-final.mjs [--nahled nahled-03-05-06.html]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/mapa/final-nav'); fs.mkdirSync(OUT, { recursive: true });
const URL0 = pathToFileURL(path.join(DECK, arg('nahled', 'nahled-03-05-06.html'))).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await launch({ w: 1920, h: 1080 }); const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (['error', 'warn'].includes(m.type()) && !/GPU stall|swiftshader|Automatic fallback/i.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 400)));
page.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) errs.push('síť: ' + u); });
const stav = () => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni'); const h = a && a.querySelector('.mp-nadpisy h1.je'); const hod = a && a.querySelector('.mp-hodiny'); return (a ? a.id : '?') + ' ' + location.hash + (h ? ' „' + h.textContent + '“' : '') + (hod && a.id === 's-mapa' ? ' ' + hod.textContent : ''); });
const mereni = () => page.evaluate(() => { const d = window.__d = []; const z = window.__m = {}; let p = performance.now(); const f = t => { d.push(t - p); p = t; if (window.__m === z) requestAnimationFrame(f); }; requestAnimationFrame(f); });
const konec = () => page.evaluate(() => { window.__m = null; const d = window.__d.slice(2).sort((a, b) => a - b); if (!d.length) return null; return { n: d.length, prumer: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), p95: +d[Math.floor(d.length * 0.95)].toFixed(2), max: +d[d.length - 1].toFixed(2), nad25: d.filter(x => x > 25).length }; });
const vsechny = [];
async function arch(name, tiles) {
  const tw = 640, th = 360, cols = 4, rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="330" height="24"><rect width="330" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].l}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 86 }).toFile(path.join(OUT, name + '.jpg'));
}
/* stisk klávesy, snímky v časech (s) od stisku; bez měření doby snímku (screenshot ji ruší) */
async function stisk(name, key, casy) {
  const t0 = Date.now(); if (key) await page.keyboard.press(key);
  const tiles = [];
  for (const t of casy) { const z = t * 1000 - (Date.now() - t0); if (z > 0) await sleep(z); const buf = await page.screenshot(); fs.writeFileSync(path.join(OUT, `${name}-t${t}.png`), buf); tiles.push({ buf, l: `${name} ${key || ''} t=${t}s` }); }
  const s = await stav(); console.log(name.padEnd(14), (key || '-').padEnd(10), s); vsechny.push(...tiles); return s;
}
/* stisk klávesy a čisté měření doby snímku po dobu ms (bez screenshotů) */
async function plynulost(name, key, ms) { await mereni(); await sleep(60); await page.keyboard.press(key); await sleep(ms); const r = await konec(); console.log('  doba snímku', name.padEnd(12), JSON.stringify(r), await stav()); return r; }

/* 1) dopředu: snímek 03 -> mapa -> snímek 06, snímky v čase */
await page.goto(URL0 + '#1', { waitUntil: 'load' }); await sleep(2500);
const d = [];
d.push(...[await stisk('a0-s03', null, [0])]);
await stisk('a1-s03', 'Space', [1.2]); await stisk('a2-s03', 'Space', [1.2]);
await stisk('a3-vstup', 'Space', [0.4, 1.5, 4, 9.5]);          // vstup do mapy: kamera klesá 9 s, senzory naskakují
await stisk('a4-k1', 'Space', [0.6, 1.6, 4]);                  // měřené ulice
await stisk('a5-k2', 'Space', [0.8, 2, 4]);                    // model
await stisk('a6-k3', 'Space', [1, 3, 5, 8]);                   // noc 17 -> 7
await stisk('a7-k4', 'Space', [0.8, 2, 3.2, 4.2, 6]);          // přelet k fakultě
await stisk('a8-k5', 'Space', [1, 2.5, 4, 5.5, 8]);            // přelet ke stadionům
await stisk('a9-s06', 'Space', [0.3, 1.5]);                    // odchod na snímek 06
await arch('_arch-dopredu', vsechny); vsechny.length = 0;
/* 2) zpět šipkou přes celou mapu až na snímek 03 */
await stisk('b0-zpet-k5', 'ArrowLeft', [0.3, 2.5]);
await stisk('b1-zpet-k4', 'ArrowLeft', [0.6, 3]);
await stisk('b2-zpet-k3', 'ArrowLeft', [0.6, 3]);
await stisk('b3-zpet-k2', 'ArrowLeft', [2]);
await stisk('b4-zpet-k1', 'ArrowLeft', [2]);
await stisk('b5-zpet-k0', 'ArrowLeft', [2]);
await stisk('b6-zpet-s03', 'ArrowLeft', [1.5]);
/* 3) znovu dopředu do mapy (druhý vstup) a rychlé stisky: 5 mezerníků po 150 ms, pak snímek 06 a hned zpět */
await stisk('c0-vstup2', 'Space', [1.5, 5]);
for (let i = 0; i < 5; i++) { await page.keyboard.press('Space'); await sleep(150); }
await stisk('c1-rychle', null, [0.5, 3, 7]);
await page.keyboard.press('Space'); await sleep(200); await page.keyboard.press('ArrowLeft'); await sleep(120); await page.keyboard.press('ArrowLeft'); await sleep(120); await page.keyboard.press('Space');
await stisk('c2-tam-zpet', null, [0.5, 5]);
await arch('_arch-zpet-rychle', vsechny); vsechny.length = 0;
/* 4) plynulost při skutečném vstupu a přeletech (nové načtení, bez screenshotů během měření) */
await page.goto(URL0 + '#1.2', { waitUntil: 'load' }); await sleep(2500);
const pl = {};
pl.vstup = await plynulost('vstup', 'Space', 9500);
pl.k1 = await plynulost('k1', 'Space', 4000);
pl.k2 = await plynulost('k2', 'Space', 4000);
pl.k3 = await plynulost('k3 noc', 'Space', 8000);
pl.k4 = await plynulost('k4 přelet', 'Space', 6000);
pl.k5 = await plynulost('k5 přelet', 'Space', 8000);
pl.odchod = await plynulost('odchod', 'Space', 1500);
pl.navrat = await plynulost('návrat', 'ArrowLeft', 3000);
console.log('chyby:', errs.length ? '\n' + errs.join('\n') : 'žádné');
fs.writeFileSync(path.join(OUT, 'zprava.json'), JSON.stringify({ plynulost: pl, chyby: errs }, null, 1));
await browser.close();
