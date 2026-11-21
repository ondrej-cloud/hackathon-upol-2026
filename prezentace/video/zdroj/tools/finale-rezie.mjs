// Zkouška režie 3D finále (js/s10c-9-rezie.js) v náhledu snímku 10 (nahled-10.html, případně nahled-10-90.html se záložním snímkem).
//   node tools/finale-rezie.mjs [--stub] [--jen stavy,cteni,klavesy,odkaz,zaloha,2d,stub-false] [--out out/test/finale/rezie]
//   --stub: místo skutečného motoru (s10c-2-mesto.js) se podstrčí prázdný Finale.mesto, který si jen pamatuje poslední stav
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.resolve(ROOT, String(arg('out', 'out/test/finale/rezie'))); fs.mkdirSync(OUT, { recursive: true });
const STUB = !!arg('stub', false);
const JEN = String(arg('jen', 'stavy,cteni,klavesy,odkaz,zaloha,2d,stub-false')).split(',');
const spi = ms => new Promise(r => setTimeout(r, ms));

const browser = await launch({ w: 1920, h: 1080 });
let chyby = [];
async function stranka(stub) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') chyby.push(m.type() + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => chyby.push('VÝJIMKA ' + String(e).slice(0, 600)));
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) chyby.push('síť: ' + r.url()); });
  if (stub) await page.evaluateOnNewDocument(kind => {
    const F = window.Finale = window.Finale || {};
    const m = { vytvor: () => kind !== 'false', kresli(st) { window.__stav = { t: st.t, T: st.T, zjev: st.zjev, auta: st.auta, hned: st.hned, cas: st.cas, amp0: st.amp[0], ampMax: Math.max.apply(null, Array.from(st.amp.subarray(0, 4000))), ampSum: st.amp.reduce((a, b) => a + b, 0) }; window.__kresleni = (window.__kresleni || 0) + 1; }, smaz() { window.__smazano = (window.__smazano || 0) + 1; }, zije: () => true, info: () => ({ stub: true }) };
    Object.defineProperty(F, 'mesto', { get: () => m, set: () => {}, configurable: true });
  }, stub);
  return page;
}
const url = (file, q, hash) => pathToFileURL(path.join(DECK, file)).href + (q ? '?' + q : '') + '#' + hash;
const info = page => page.evaluate(() => {
  const s = document.getElementById('s-zaver');
  return { info: window.finaleInfo ? window.finaleInfo() : null, tridy: s.className, k: s.dataset.k, stav: window.__stav || null, smazano: window.__smazano || 0,
    nazevOpacity: getComputedStyle(s.querySelector('.za-nazev')).opacity, stozar: getComputedStyle(s.querySelector('.za-stozar')).opacity,
    cteni: Array.from(s.querySelectorAll('.fi-k-vpravo p')).map(p => p.textContent).join(' | '), gl: !!s.querySelector('canvas.fi-gl') };
});
async function arch(tiles, out) {
  const tw = 960, th = 540, cols = 2, rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="24"><rect width="560" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${tiles[i].q.replace(/&/g, ' ')}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(out);
  console.log('→', path.relative(ROOT, out));
}
const vypis = (co, x) => console.log(co.padEnd(26), JSON.stringify(x));

if (JEN.includes('stavy')) {
  const page = await stranka(STUB);
  const tiles = [];
  for (const q of ['finale=1&finale_t=0.5', 'finale=1&finale_t=2', 'finale=1&finale_t=5', 'finale=1&finale_t=9', 'finale=1&finale_hodina=17.5', 'finale=1&finale_hodina=21', 'finale=1&finale_hodina=23.5', 'finale=1&finale_hodina=3', 'finale=1&finale_hodina=6.9']) {
    await page.goto(url('nahled-10.html', q, '1.1'), { waitUntil: 'load' }); await spi(+arg('wait', 2600));
    const x = await info(page); vypis(q, { t: x.info && x.info.t, T: x.info && x.info.T, faze: x.info && x.info.faze, tridy: x.tridy, nazev: x.nazevOpacity, stozar: x.stozar, cteni: x.cteni, stav: x.stav, ms: x.info && x.info.msMotor, kv: x.info && x.info.kvalita });
    tiles.push({ buf: await page.screenshot(), q });
    if (arg('jednotlive', false)) fs.writeFileSync(path.join(OUT, q.replace(/[^a-z0-9.]+/gi, '_') + '.png'), tiles[tiles.length - 1].buf);
  }
  await arch(tiles.slice(0, 4), path.join(OUT, 'uvod.png'));
  await arch(tiles.slice(4), path.join(OUT, 'noc.png'));
  await page.close();
}
if (JEN.includes('cteni')) {
  const page = await stranka(true);
  console.log('hodina  ztlumeno  plán  úspora%   (N = 13 362)');
  for (const h of [17, 17.5, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 31.2]) {
    await page.goto(url('nahled-10.html', 'finale=1&finale_hodina=' + h, '1.1'), { waitUntil: 'load' }); await spi(900);
    const x = await info(page);
    console.log(String(h % 24).padEnd(7), String(x.info.ztlumeno).padEnd(9), String(x.info.plan).padEnd(5), String(x.info.uspora).padEnd(8), x.cteni);
  }
  await page.close();
}
if (JEN.includes('klavesy')) {
  const page = await stranka(STUB);
  await page.goto(url('nahled-10.html', '', '1'), { waitUntil: 'load' }); await spi(1500);
  vypis('krok 0', await info(page));
  await page.keyboard.press('Space');
  const tiles = [];
  for (const [ms, q] of [[1500, 'mezerník +1,5 s'], [1700, '+3,2 s'], [1800, '+5 s'], [2500, '+7,5 s'], [3500, '+11 s'], [10000, '+21 s']]) {
    await spi(ms); const x = await info(page);
    vypis(q, { t: x.info.t, T: x.info.T, faze: x.info.faze, tridy: x.tridy, nazev: x.nazevOpacity, stav: x.stav, fps: x.info.fps, ms: x.info.ms });
    tiles.push({ buf: await page.screenshot(), q });
  }
  await arch(tiles, path.join(OUT, 'klavesy.png'));
  await page.keyboard.press('ArrowLeft'); await spi(220);
  fs.writeFileSync(path.join(OUT, 'zpet-220ms.png'), await page.screenshot()); await spi(1000);
  const zpet = await info(page); vypis('šipka zpět', { tridy: zpet.tridy, k: zpet.k, nazev: zpet.nazevOpacity, bezi: zpet.info.bezi });
  fs.writeFileSync(path.join(OUT, 'zpet-krok0.png'), await page.screenshot());
  await page.keyboard.press('Space'); await spi(3600);
  const znovu = await info(page); vypis('znovu mezerník +3,6 s', { t: znovu.info.t, faze: znovu.info.faze, tridy: znovu.tridy, smazano: znovu.smazano, nazev: znovu.nazevOpacity });
  await page.close();
}
if (JEN.includes('odkaz')) {
  const page = await stranka(STUB);
  await page.goto(url('nahled-10.html', '', '1.1'), { waitUntil: 'load' }); await spi(3000);
  const x = await info(page); vypis('odkaz #1.1', { t: x.info.t, T: x.info.T, faze: x.info.faze, tridy: x.tridy, cteni: x.cteni });
  fs.writeFileSync(path.join(OUT, 'odkaz.png'), await page.screenshot());
  await page.close();
}
if (JEN.includes('zaloha')) {
  const page = await stranka(STUB);
  await page.goto(url('nahled-10-90.html', 'finale=0', '1.1'), { waitUntil: 'load' });
  await page.goto(url('nahled-10-90.html', '', '1.1'), { waitUntil: 'load' }); await spi(6000);
  const a = await info(page); vypis('před zálohou', { T: a.info.T, cas: a.info.cas, faze: a.info.faze });
  await page.keyboard.press('Space'); await spi(2500);
  const b = await info(page); vypis('na záloze', { k: b.k, bezi: b.info.bezi, tridy: b.tridy });
  await page.keyboard.press('ArrowLeft'); await spi(1500);
  const c = await info(page); vypis('zpět ze zálohy', { T: c.info.T, cas: c.info.cas, t: c.info.t, faze: c.info.faze, tridy: c.tridy, smazano: c.smazano });
  fs.writeFileSync(path.join(OUT, 'zpet-ze-zalohy.png'), await page.screenshot());
  await page.close();
}
if (JEN.includes('svitani')) {
  /* svítání -> tma -> soumrak -> další noc v reálném čase (první noc začne v 6:36) */
  const page = await stranka(STUB);
  await page.goto(url('nahled-10.html', 'finale_od=30.6', '1.1'), { waitUntil: 'load' });
  const tiles = [];
  for (const [ms, q] of [[2500, '6:4x svítání'], [2600, 'konec noci'], [2200, 'tma'], [1600, 'soumrak'], [2400, 'nová noc']]) {
    await spi(ms); const x = await info(page);
    vypis(q, { t: x.info.t, T: x.info.T, faze: x.info.faze, cteni: x.cteni, stav: x.stav, fps: x.info.fps, ms: x.info.ms, kv: x.info.kvalita });
    tiles.push({ buf: await page.screenshot(), q });
  }
  await arch(tiles, path.join(OUT, 'svitani.png'));
  await page.close();
}
if (JEN.includes('redukce')) {
  const page = await stranka(STUB);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url('nahled-10.html', '', '1'), { waitUntil: 'load' }); await spi(1500);
  await page.keyboard.press('Space'); await spi(2500);
  const x = await info(page); vypis('omezený pohyb', { t: x.info.t, T: x.info.T, faze: x.info.faze, tridy: x.tridy, cteni: x.cteni, stav: x.stav });
  fs.writeFileSync(path.join(OUT, 'redukce.png'), await page.screenshot());
  await page.emulateMediaType('print'); await page.evaluate(() => window.deck.tisk()); await spi(500);
  const y = await info(page); vypis('tisk', { tridy: y.tridy, gl: await page.evaluate(() => getComputedStyle(document.querySelector('canvas.fi-gl')).display) });
  fs.writeFileSync(path.join(OUT, 'tisk.png'), await page.screenshot());
  await page.close();
}
if (JEN.includes('vydrz')) {
  /* klidné město přes celou noc a kus další (asi 110 s): fps, nejdelší snímek, čísla, žádné chyby */
  const page = await stranka(STUB);
  await page.goto(url('nahled-10.html', '', '1.1'), { waitUntil: 'load' });
  for (let i = 0; i < 11; i++) {
    await spi(10000); const x = await info(page);
    vypis('+' + (i + 1) * 10 + ' s', { T: x.info.T, faze: x.info.faze, fps: x.info.fps, ms: x.info.ms, kv: x.info.kvalita, msMotor: x.info.msMotor, cteni: x.cteni, heap: await page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0) });
    if (i === 4) fs.writeFileSync(path.join(OUT, 'vydrz-50s.png'), await page.screenshot());
  }
  await page.close();
}
if (JEN.includes('2d')) {
  const page = await stranka(false);
  await page.goto(url('nahled-10.html', 'finale=1&finale_2d=1&finale_hodina=21', '1.1'), { waitUntil: 'load' }); await spi(3000);
  const x = await info(page); vypis('?finale_2d=1', { rezim: x.info.rezim, tridy: x.tridy, gl: x.gl });
  fs.writeFileSync(path.join(OUT, '2d.png'), await page.screenshot());
  await page.close();
}
if (JEN.includes('stub-false')) {
  const page = await stranka('false');
  await page.goto(url('nahled-10.html', 'finale=1&finale_hodina=21', '1.1'), { waitUntil: 'load' }); await spi(3000);
  const x = await info(page); vypis('vytvor() = false', { rezim: x.info.rezim, tridy: x.tridy, gl: x.gl });
  await page.close();
}
console.log('chyby:', chyby.length ? chyby : 'žádné');
await browser.close();
