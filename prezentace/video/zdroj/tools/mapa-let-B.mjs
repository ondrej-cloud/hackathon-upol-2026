// Builder B (kamera, fakulta) snímku 05: zmrazené stavy a přelety přes ladicí parametry, nebo skutečné stisky kláves.
//   node tools/mapa-let-B.mjs --sada B/x --stavy "jmeno|?q|hash|ms;jmeno2|..."      -> out/test/mapa/<sada>/jmeno.png + _arch.jpg
//   node tools/mapa-let-B.mjs --sada B/x --let "1.4|0,0.2,0.4,0.6,0.8,0.95,1" [--q "&klid=1"]
//   node tools/mapa-let-B.mjs --sada B/x --klavesy "0:3000,1:2000,..." (stisky mezerníku od #1 a čas snímků po nich)
//   --nahled nahled-05-B.html (výchozí) · --log (vypíše konzoli) · --fps
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch, CHROME } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const sada = String(arg('sada', 'B/x')), NAHLED = String(arg('nahled', 'nahled-05-B.html')), extra = String(arg('q', '')), LOG = !!arg('log', false);
const dir = path.join(ROOT, 'out/test/mapa', sada); fs.mkdirSync(dir, { recursive: true });
const base = pathToFileURL(path.join(DECK, NAHLED)).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* --bezvsync: Chrome bez omezení snímkové frekvence, doba snímku z ?fps=1 pak odpovídá skutečné ceně (porovnání variant) */
const BEZV = !!arg('bezvsync', false);
const browser = BEZV
  ? await (await import('puppeteer-core')).default.launch({
    executablePath: CHROME, headless: true, defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 }, protocolTimeout: 0,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--enable-webgl', '--hide-scrollbars', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--window-size=1920,1080'],
  })
  : await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = [], logy = [];
page.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + t.slice(0, 300)); else if (LOG || /^mapa:/.test(t)) logy.push(t.slice(0, 300)); });
page.on('pageerror', e => errs.push(String(e).slice(0, 600)));
page.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) errs.push('síť: ' + u); });
if (arg('redukce', false)) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
const tiles = [];
const shot = async jm => { const buf = await page.screenshot(); fs.writeFileSync(path.join(dir, jm + '.png'), buf); tiles.push({ buf, jm }); };
const otevri = async (q, hash) => { await page.goto('about:blank'); await page.goto(base + '?snimek=1' + q + extra + '#' + hash, { waitUntil: 'load' }); };

if (arg('stavy', null)) {
  for (const s of String(arg('stavy')).split(';').filter(Boolean)) {
    const [jm, q, hash, ms] = s.split('|');
    await otevri(q || '', hash || '1'); await sleep(+ms || 3500); await shot(jm);
  }
}
if (arg('let', null)) {
  const [hash, us] = String(arg('let')).split('|');
  for (const u of us.split(',')) { await otevri('&let=' + u, hash); await sleep(3500); await shot(`let-${hash}-${u}`); }
}
if (arg('klavesy', null)) {
  await otevri('', '1'); await sleep(300);
  let i = 0;
  for (const s of String(arg('klavesy')).split(',')) {
    const [stisk, ms] = s.split(':').map(Number);
    for (let n = 0; n < stisk; n++) await page.keyboard.press('Space');
    const t0 = Date.now(); await sleep(+ms); await shot(`klavesa-${String(i++).padStart(2, '0')}-${Date.now() - t0}ms`);
  }
}
if (arg('vstup', null)) {          /* příchod z předchozího snímku (vstup dopredu): sestup kamery, snímky v časech od vstupu */
  await otevri('', '1'); await sleep(2500);
  await page.evaluate(() => document.getElementById('s-mapa').dispatchEvent(new CustomEvent('vstup', { detail: { dopredu: true } })));
  const t0 = Date.now();
  for (const ms of String(arg('vstup')).split(',').map(Number)) { await sleep(Math.max(0, ms - (Date.now() - t0))); await shot(`vstup-${ms}ms`); }
}
if (arg('mys', null)) {            /* myš a rychlé stisky: tah, kolečko, klik, dvojí mezerník za letu (hledá chyby v konzoli) */
  await otevri('', '1.3'); await sleep(2500);
  await page.mouse.move(900, 500); await page.mouse.down(); await page.mouse.move(1100, 560, { steps: 12 }); await page.mouse.up(); await sleep(600); await shot('mys-tah');
  await page.mouse.move(800, 600); for (let i = 0; i < 6; i++) { await page.mouse.wheel({ deltaY: -200 }); await sleep(60); } await sleep(800); await shot('mys-kolecko');
  await page.mouse.click(820, 540); await sleep(1800); await shot('mys-klik');
  await page.mouse.click(1000, 40); await sleep(800); await shot('mys-prazdno');
  await page.keyboard.press('Space'); await sleep(900); await page.keyboard.press('Space'); await sleep(700); await shot('rychle-za-letu-0.7s'); await sleep(3500); await shot('rychle-po-4.2s');
  await page.keyboard.press('ArrowLeft'); await sleep(500); await page.keyboard.press('ArrowLeft'); await sleep(4500); await shot('zpet-k3');
}
const tw = 640, th = 360, cols = 3, rows = Math.ceil(tiles.length / cols), comps = [];
for (let i = 0; i < tiles.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="24"><rect width="260" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].jm}</text></svg>`), left: x, top: y });
}
if (tiles.length) await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(dir, '_arch.jpg'));
console.log('→', path.relative(ROOT, dir), tiles.length, 'snímků');
if (logy.length) console.log(logy.join('\n'));
console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close();
