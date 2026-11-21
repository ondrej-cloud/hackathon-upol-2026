// Kontrola skladače ulice (snímek 3 = #1, snímek 4 = #2 náhledu 02 03): snímky stavů, test linearity, měření snímkové frekvence.
//   node tools/ulice-b-shot.mjs [--ulice zkouska|gen|rt|2d] [--pre B] [--jen prichod,vykon,...] [--bez-fps] [--bez-lin] [--bez-buildu]
//     [--q maska=zk] (přidá parametry ke všem adresám, i k měření fps a ztrátě kontextu)
//   Siluety aut: stavy maska-zk-* (zkušební silueta) a maska-data-* (maska z ULICE_DATA); k nim výřez pásu y 860..1080 1:1
//   jako <pre>-<stav>-pas-L.png / -pas-R.png (dvě poloviny šířky).
// Výstup: out/test/ulice/<pre>-*.png + <pre>-arch.jpg; do konzole režim, linearita, rAF p50/p95, chyby a síťové požadavky.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'ulice'); fs.mkdirSync(OUT, { recursive: true });
const pre = String(arg('pre', 'B')), ulice = arg('ulice', ''), jen = arg('jen', '') ? String(arg('jen')).split(',') : null;
if (!arg('bez-buildu', false)) spawnSync('python', ['build.py', '02', '03'], { cwd: DECK, stdio: 'inherit' });
const URL0 = pathToFileURL(path.join(DECK, 'nahled-02-03.html')).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const U = (ulice ? `ulice=${ulice}&` : '') + (arg('q', '') ? String(arg('q')) + '&' : '');
const browser = await launch({ w: 1920, h: 1080 });
const errs = [];
async function stranka(redukce) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 600)));
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) errs.push('síť: ' + r.url()); });
  if (redukce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  return page;
}
async function otevri(page, q, hash, cekat = 900) {
  await page.goto('about:blank');
  await page.goto(URL0 + '?' + (/(^|&)ulice=/.test(q) ? '' : U) + q + '#' + hash, { waitUntil: 'load' });
  await page.waitForFunction('document.documentElement.dataset.ulice', { timeout: 20000 }).catch(() => errs.push('nedočkal se data-ulice: ' + q));
  await sleep(cekat);
  return page.evaluate(() => ({ rezim: document.documentElement.dataset.ulice, chyba: window.S02 && S02._rt.chyba, fb16: S02._rt.fb16, autaGL: S02._rt.autaGL, maska: S02._rt.maska, maskaZk: S02._rt.maskaZk, exp: S02._rt.exp, ms: S02._rt.hotovoMs }));
}
const stavy = [
  ['prichod-0p4', 'ubrat=0&prichod=0.4', '1'], ['prichod-0p75', 'ubrat=0&prichod=0.75', '1'], ['prichod-1p0', 'ubrat=0&prichod=1.0', '1'],
  ['prichod-1p4', 'ubrat=0&prichod=1.4', '1'], ['prichod-2p0', 'ubrat=0&prichod=2.0', '1'],
  ['vykon-100', 'ubrat=0&vykon=100', '1.1'], ['vykon-75', 'ubrat=0&vykon=75', '1.1'], ['vykon-50', 'ubrat=0&vykon=50', '1.1'],
  ['hodina-17', 'ubrat=0&hodina=17', '1.2'], ['hodina-19p5', 'ubrat=10&hodina=19.5', '1.2'], ['hodina-22', 'ubrat=25&hodina=22', '1.2'],
  ['lampy-100000', 'ubrat=0&lampy=1,0,0,0,0,0', '1'], ['ulice-2d', 'ubrat=0&ulice=2d', '1'],
  ['s4-k1', 'ubrat=25', '2.1'], ['s4-k2', 'ubrat=0', '2.2'],
  ['maska-zk-prichod', 'maska=zk&ubrat=0&prichod=0.4', '1'], ['maska-zk-hodina-17', 'maska=zk&ubrat=0&hodina=17', '1.2'], ['maska-zk-s4-k1', 'maska=zk&ubrat=25', '2.1'],
  ['maska-vyp-hodina-17', 'maska=0&ubrat=0&hodina=17', '1.2'], ['maska-0p7-hodina-17', 'maska=0.7&ubrat=0&hodina=17', '1.2'],
  ['maska-data-prichod', 'ubrat=0&prichod=0.4', '1'], ['maska-data-hodina-17', 'ubrat=0&hodina=17', '1.2'], ['maska-data-s4-k1', 'ubrat=25', '2.1'],
];
const page = await stranka(false);
const tiles = [];
for (const [n, q, h] of stavy) {
  if (jen && !jen.some(j => n.startsWith(j))) continue;
  const info = await otevri(page, q, h);
  const buf = await page.screenshot(); fs.writeFileSync(path.join(OUT, `${pre}-${n}.png`), buf); tiles.push({ buf, l: `${n} [${info.rezim}]` });
  if (n.startsWith('maska')) for (const [s2, left] of [['L', 0], ['R', 960]]) await sharp(buf).extract({ left, top: 860, width: 960, height: 220 }).toFile(path.join(OUT, `${pre}-${n}-pas-${s2}.png`));
  console.log(n, JSON.stringify(info));
}
if (!jen || jen.includes('redukce')) {
  const pr = await stranka(true);
  const info = await otevri(pr, 'ubrat=0', '1', 1500);
  const buf = await pr.screenshot(); fs.writeFileSync(path.join(OUT, `${pre}-redukce.png`), buf); tiles.push({ buf, l: `redukce [${info.rezim}]` });
  await pr.close();
}
if (tiles.length > 1) {
  const tw = 640, th = 360, cols = 3, rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="24"><rect width="260" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].l}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(OUT, `${pre}-arch.jpg`));
}

/* linearita: lin(50 %) − noc = ½ (lin(100 %) − noc) v cíli 16F, bez aut */
if (!arg('bez-lin', false)) {
  const body = [[178 + 314 * 2, 700], [178 + 314 * 3, 860], [178 + 314 * 1, 930], [178 + 314 * 4, 610]];
  const cti = async q => { await otevri(page, 'ubrat=0&auta=0&' + q, '1.1', 600); return page.evaluate(b => b.map(([x, y]) => S02._rt.ctiLin(x, y)), body); };
  const a = await cti('vykon=100'), b = await cti('vykon=50'), z = await cti('vykon=100&lampy=0,0,0,0,0,0');
  if (a[0]) body.forEach(([x, y], i) => {
    const r = [0, 1, 2].map(c => (b[i][c] - z[i][c]) / Math.max(1e-9, a[i][c] - z[i][c]));
    console.log(`linearita (${x},${y}): 100 % ${a[i].map(v => v.toFixed(4)).join('/')}  50 % ${b[i].map(v => v.toFixed(4)).join('/')}  noc ${z[i].map(v => v.toFixed(4)).join('/')}  poměr ${r.map(v => v.toFixed(4)).join('/')}`);
  });
  else console.log('linearita: cíl 16F není (režim 2d nebo bez float rozšíření)');
}
/* barva nahoře (má být --stranka #030509 ± 1), ztráta a obnova kontextu WebGL, tisk */
if (!arg('bez-ztraty', false)) {
  const vzorek = async () => { const { data, info } = await sharp(await page.screenshot()).raw().toBuffer({ resolveWithObject: true }); const px = (x, y) => { const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]].join(','); }; return { nahore: px(1700, 300), lampa: px(806, 640), silnice: px(900, 960) }; };
  await otevri(page, 'ubrat=0&auta=0&ztrata=1', '1.1', 600);
  console.log('obraz rt:', JSON.stringify(await vzorek()));
  const r1 = await page.evaluate(() => new Promise(ok => { const e = S02._rt.ztrata(); if (!e) return ok('bez rozšíření'); e.loseContext(); setTimeout(() => ok(document.documentElement.dataset.ulice), 300); }));
  console.log('po ztrátě kontextu režim:', r1, JSON.stringify(await vzorek()));
  fs.writeFileSync(path.join(OUT, `${pre}-ztrata.png`), await page.screenshot());
  const r2 = await page.evaluate(() => new Promise(ok => { S02._rt.ztrata().restoreContext(); setTimeout(() => ok(document.documentElement.dataset.ulice), 800); }));
  console.log('po obnově kontextu režim:', r2, JSON.stringify(await vzorek()));
  await otevri(page, 'tisk=1', '1', 600);
  await page.emulateMediaType('print');
  fs.writeFileSync(path.join(OUT, `${pre}-tisk.png`), await page.screenshot());
  await page.emulateMediaType(null);
}
/* snímková frekvence: krok 2 s hustým provozem, intervaly rAF 5 s */
if (!arg('bez-fps', false)) {
  await otevri(page, 'ubrat=0&aut=851', '1.2', 1500);
  const r = await page.evaluate(() => new Promise(ok => {
    const d = []; let t0 = performance.now(), t1 = t0;
    const f = t => { d.push(t - t1); t1 = t; if (t - t0 < 5000) requestAnimationFrame(f); else ok(d); };
    requestAnimationFrame(f);
  }));
  const s = r.slice(1).sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  const nErr = errs.length;
  const bench = await page.evaluate(() => {
    const c = document.querySelector('#s-problem .p2-platno'), g = c.getContext('2d'), N = 120;
    g.getImageData(0, 0, 1, 1); const t0 = performance.now();
    for (let i = 0; i < N; i++) { S02.provoz.tik(1 / 60, 851); S02.kresli(g, 0.5 + 0.5 * (i % 2), null); if (i % 10 === 9) g.getImageData(960, 700, 1, 1); }
    g.getImageData(960, 700, 1, 1); return (performance.now() - t0) / N;
  });
  errs.length = nErr;                                                  /* varování o čtení z plátna patří jen k tomuto měření */
  console.log(`kresli() v těsné smyčce (s vyčkáním na GPU každých 10 snímků): ${bench.toFixed(2)} ms na snímek, režim ${await page.evaluate(() => S02.rezim)}`);
  console.log(`rAF ${s.length} snímků: p50 ${q(0.5).toFixed(2)} ms, p95 ${q(0.95).toFixed(2)} ms, max ${s[s.length - 1].toFixed(2)} ms, aut na plátně ${await page.evaluate(() => S02.provoz.auta.length)}`);
}
/* šev z titulu: náhled 01 02 03, titul v posledním kroku, mezerník, snímky v čase (skutečné klávesy) */
if (arg('sev', false)) {
  spawnSync('python', ['build.py', '01', '02', '03'], { cwd: DECK, stdio: 'inherit' });
  const U3 = pathToFileURL(path.join(DECK, 'nahled-01-02-03.html')).href, st = [];
  await page.goto('about:blank');
  await page.goto(U3 + '?' + U + 'zvuk=0#1.2', { waitUntil: 'load' });
  await page.waitForFunction('document.documentElement.dataset.ulice', { timeout: 20000 }).catch(() => {});
  await sleep(2500);
  const t0 = Date.now(); await page.keyboard.press('Space');
  for (const t of [0.3, 0.7, 1.0, 1.4, 2.0, 3.0]) { await sleep(Math.max(0, t * 1000 - (Date.now() - t0))); const buf = await page.screenshot(); st.push({ buf, l: `sev t=${((Date.now() - t0) / 1000).toFixed(2)}` }); }
  const tw = 640, th = 360, cols = 3, comps = [];
  for (let i = 0; i < st.length; i++) { const x = (i % cols) * tw, y = Math.floor(i / cols) * th; comps.push({ input: await sharp(st[i].buf).resize(tw, th).toBuffer(), left: x, top: y }); comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="24"><rect width="200" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${st[i].l}</text></svg>`), left: x, top: y }); }
  await sharp({ create: { width: tw * cols, height: th * Math.ceil(st.length / cols), channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(OUT, `${pre}-sev.jpg`));
  fs.writeFileSync(path.join(OUT, `${pre}-sev-konec.png`), st[st.length - 1].buf);
}
console.log('chyby:', errs.length ? errs : 'žádné');
await browser.close();
