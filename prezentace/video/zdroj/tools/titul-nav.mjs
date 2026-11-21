// Titul ve skutečném promítání: šev z úvodu (#1.7 + mezerník), vstup, kroky, odchod do snímku 02, návrat zpět, rychlé stisky,
// měření snímkové doby (rAF uvnitř stránky) a verze bez pohybu. Výstup: out/test/titul/nav-*.png + výpis.
//   node tools/titul-nav.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'titul'); fs.mkdirSync(OUT, { recursive: true });
spawnSync('python', ['build.py', '00', '01', '02'], { cwd: DECK, stdio: 'inherit' });
const URL0 = pathToFileURL(path.join(DECK, 'nahled-00-01-02.html')).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 600)));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) errs.push('síť: ' + r.url()); });
const shot = async name => { const b = await page.screenshot(); fs.writeFileSync(path.join(OUT, name + '.png'), b); return b; };
const stav = () => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni'); return (a ? a.id : '?') + ' k=' + (a ? a.dataset.k : '?') + ' platno:' + (document.querySelector('.ti-gl').parentNode.className); });
async function arch(name, tiles) {
  const tw = 640, th = 360, cols = 4, rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="24"><rect width="200" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].l}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(path.join(OUT, name + '.png'));
}
async function rozdil(a, b) {
  const A = await sharp(a).raw().toBuffer(), B = await sharp(b).raw().toBuffer();
  let s = 0, mx = 0, n99 = 0; for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i] - B[i]); s += d; if (d > mx) mx = d; if (d > 24) n99++; }
  return { prumer: +(s / A.length).toFixed(3), max: mx, nad24: n99 };
}
async function casy(name, body, t0key) {          // stisk + snímky v zadaných časech (skutečný čas od stisku zapsán)
  const tiles = [];
  const t0 = Date.now();
  if (t0key) await page.keyboard.press(t0key);
  for (const t of body) {
    const zb = t * 1000 - (Date.now() - t0); if (zb > 0) await sleep(zb);
    const sk = (Date.now() - t0) / 1000;
    const buf = await page.screenshot();
    tiles.push({ buf, l: `${name} t=${t} (${sk.toFixed(2)})` });
  }
  await arch(name, tiles);
}
const frameTime = ms => page.evaluate(ms => new Promise(ok => { const d = []; let p = performance.now(); const st = p; const f = t => { d.push(t - p); p = t; if (t - st < ms) requestAnimationFrame(f); else { d.shift(); d.sort((a, b) => a - b); ok({ n: d.length, prumer: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), p95: +d[Math.floor(d.length * 0.95)].toFixed(2), max: +d[d.length - 1].toFixed(2) }); } }; requestAnimationFrame(f); }), ms);

// 1) šev: konec úvodu a 50 ms po stisku
await page.goto(URL0 + '?zvuk=0#1.7', { waitUntil: 'load' });
await sleep(3000);
console.log('úvod:', await stav(), await page.evaluate(() => document.querySelector('#s-uvod .uv-video').currentTime));
const pred = await shot('nav-sev-pred');
await page.keyboard.press('Space'); await sleep(50);
const po = await shot('nav-sev-po');
console.log('šev rozdíl (0–255 na kanál):', await rozdil(pred, po), await stav());
// 2) vstup (nový průchod pro přesné časy)
await page.goto(URL0 + '?zvuk=0#1.7', { waitUntil: 'load' }); await sleep(3000);
await casy('nav-vstup', [0, 0.3, 0.8, 1.4, 2.2, 3.2, 4.5, 8], 'Space');
console.log('krok 0 snímková doba (ms):', await frameTime(4000));
// 3) krok 1
await casy('nav-krok1', [0.2, 0.6, 1.0, 1.5, 2.0, 2.6, 4], 'Space');
await page.keyboard.press('ArrowLeft'); await sleep(2600); await page.keyboard.press('Space');
console.log('krok 1 snímková doba (ms):', await frameTime(2500));
await sleep(1500);
// 4) krok 2
await casy('nav-krok2', [0.4, 1.0, 2.0], 'Space');
// 5) odchod do snímku 02
await casy('nav-odchod', [0.2, 0.5, 0.8, 1.1, 1.4, 1.8, 2.4, 3.2], 'Space');
console.log('po odchodu:', await stav());
// 6) zpět
await page.keyboard.press('ArrowLeft'); await sleep(150); await shot('nav-zpet-02-01'); console.log('zpět ze 02:', await stav());
await page.keyboard.press('ArrowLeft'); await sleep(1500); await shot('nav-zpet-k1'); console.log('zpět krok 1:', await stav());
await page.keyboard.press('ArrowLeft'); await sleep(2500); await shot('nav-zpet-k0'); console.log('zpět krok 0:', await stav());
await page.keyboard.press('ArrowLeft'); await sleep(1200); await shot('nav-zpet-uvod'); console.log('zpět do úvodu:', await stav());
// 7) rychlé stisky
await page.keyboard.press('Space'); await sleep(400);
for (let i = 0; i < 3; i++) { await page.keyboard.press('Space'); await sleep(120); }
await shot('nav-rychle-a'); console.log('rychle:', await stav());
await page.keyboard.press('ArrowLeft'); await sleep(90); await page.keyboard.press('Space'); await sleep(90); await page.keyboard.press('ArrowLeft'); await sleep(90); await page.keyboard.press('ArrowLeft');
await sleep(800); await shot('nav-rychle-b'); console.log('rychle zpět:', await stav());
// 8) skoky adresou
for (const h of ['2', '2.1', '2.2']) { await page.goto('about:blank'); await page.goto(URL0 + '?zvuk=0#' + h, { waitUntil: 'load' }); await sleep(900); await shot('nav-skok-' + h.replace('.', '_')); console.log('skok #' + h, await stav()); }
// 9) bez pohybu
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
const red = [];
for (const h of ['2', '2.1', '2.2']) { await page.goto('about:blank'); await page.goto(URL0 + '?zvuk=0#' + h, { waitUntil: 'load' }); await sleep(800); red.push({ buf: await page.screenshot(), l: 'redukce #' + h }); }
await arch('nav-redukce', red);
console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close();
