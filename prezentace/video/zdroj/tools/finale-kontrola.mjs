// Kontrola závěrečného snímku (#s-zaver, nahled-10.html): ladicí stavy, kamera, záložní režimy, skutečné klávesy.
// Nic nestaví (před během: cd DECK && python build.py 10). Výstup: out/test/finale/kontrola/*.png + souhrn chyb.
//   node tools/finale-kontrola.mjs                    všechno
//   node tools/finale-kontrola.mjs --only=uvod,noc    jen skupiny: krok0, uvod, noc, kamera, zaloha, klavesy
//   --file nahled-10.html  --wait 5000 (ms; po 2,5 s se překryv ještě prolíná čekání po načtení před snímkem ladicího stavu)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';

const arg = (n, d) => { const a = process.argv.find(x => x === '--' + n || x.startsWith('--' + n + '=')); if (!a) { const i = process.argv.indexOf('--' + n); if (i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--')) return process.argv[i + 1]; return d; } return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const FILE = String(arg('file', 'nahled-10.html')), WAIT = +arg('wait', 5000);
const SKUPINY = String(arg('only', 'krok0,uvod,noc,kamera,zaloha,klavesy')).split(',');
const OUT = path.join(ROOT, 'out/test/finale/kontrola'); fs.mkdirSync(OUT, { recursive: true });
const URL0 = pathToFileURL(path.join(DECK, FILE)).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hlasit = [];                      // souhrn všech nálezů: { stav, druh, text }
let aktStav = '';

const browser = await launch({ w: 1920, h: 1080 });

async function otevri(stav, url, { bezWebgl = false, redukce = false } = {}) {
  aktStav = stav;
  const page = await browser.newPage();
  const nal = (druh, text) => { hlasit.push({ stav, druh, text: String(text).slice(0, 400) }); };
  page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') { const tx = m.text(); if (!/GPU stall|Failed to load resource.*favicon/i.test(tx)) nal('console.' + t, tx); } });
  page.on('pageerror', e => nal('výjimka', e.stack || e));
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about|chrome):/.test(u)) nal('síť', u); });
  page.on('requestfailed', r => { if (!/favicon/.test(r.url())) nal('požadavek selhal', r.url()); });
  if (bezWebgl) await page.evaluateOnNewDocument(() => {
    const o = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...r) { if (/webgl/i.test(t)) return null; return o.call(this, t, ...r); };
  });
  if (redukce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'load' });
  return page;
}
const info = page => page.evaluate(() => { try { return typeof window.finaleInfo === 'function' ? window.finaleInfo() : null; } catch (e) { return { chyba: String(e) }; } });
const dom = page => page.evaluate(() => {
  const s = document.getElementById('s-zaver'); if (!s) return { chyba: 'chybí #s-zaver' };
  const cv = s.querySelector('canvas.fi-gl');
  const r = el => { if (!el) return null; const c = getComputedStyle(el); return { display: c.display, opacity: +(+c.opacity).toFixed(2), vis: c.visibility }; };
  return { trida: s.className, k: s.dataset.k, gl: r(cv), glRozmer: cv ? cv.width + 'x' + cv.height : null, nazev: r(s.querySelector('.za-nazev')), platno: r(s.querySelector('.za-platno')), tym: r(s.querySelector('.za-tym')), ptejte: r(s.querySelector('.za-ptejte')), lampa: r(s.querySelector('.za-lampa')) };
});
async function snimek(page, soubor) {
  const buf = await page.screenshot(); const f = path.join(OUT, soubor + '.png'); fs.writeFileSync(f, buf);
  const st = await sharp(buf).stats();
  const luma = (st.channels[0].mean * 0.2126 + st.channels[1].mean * 0.7152 + st.channels[2].mean * 0.0722);
  const p99 = Math.max(...st.channels.map(c => c.max));
  return { buf, f, luma: +luma.toFixed(1), max: p99 };
}
async function male(buf) { return sharp(buf).resize(480, 270).removeAlpha().raw().toBuffer(); }
async function rozdil(a, b) { const x = await male(a), y = await male(b); let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return +(s / x.length).toFixed(3); }

async function arch(tiles, soubor, cols = 3, tw = 640) {
  const th = Math.round(tw * 9 / 16), rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).removeAlpha().toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="24"><rect width="${Math.min(tw, 14 + tiles[i].l.length * 9)}" height="22" fill="#000" opacity=".65"/><text x="6" y="16" font-family="monospace" font-size="15" fill="#7fffd4">${tiles[i].l.replace(/&/g, '+')}</text></svg>`), left: x, top: y });
  }
  const f = path.join(OUT, soubor + '.png');
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(f);
  console.log('  arch →', path.relative(ROOT, f));
}
const radek = (l, s, i, extra = '') => console.log(`  ${l.padEnd(34)} luma ${String(s.luma).padStart(5)} max ${String(s.max).padStart(3)} ${i ? 'info ' + JSON.stringify(i) : 'finaleInfo: –'} ${extra}`);

/* jeden ladicí stav: otevře, počká, uloží, vrátí { buf, l } */
async function stav(label, qs, hash, soubor, opts = {}) {
  const page = await otevri(label, URL0 + (qs ? '?' + qs : '') + '#' + hash, opts);
  await sleep(WAIT);
  const s = await snimek(page, soubor); const i = await info(page);
  let extra = '';
  if (opts.flicker) { await sleep(200); const s2 = await page.screenshot(); extra = 'rozdíl dvou snímků po 200 ms: ' + await rozdil(s.buf, s2); }
  radek(label, s, i, extra);
  if (opts.dom) console.log('    DOM', JSON.stringify(await dom(page)));
  await page.close();
  return { buf: s.buf, l: label, luma: s.luma, i };
}

const t0 = Date.now();
console.log('Kontrola finále: ' + URL0);

/* (1) krok 0 */
if (SKUPINY.includes('krok0')) {
  console.log('\n[krok0] graf ve kroku 0');
  await stav('krok 0 (?graf=9)', 'graf=9', '1', '01-krok0', { dom: true });
}

/* (2) úvod */
if (SKUPINY.includes('uvod')) {
  console.log('\n[uvod] otevření: ?finale=1&finale_t=S na #1.1');
  const tiles = [];
  for (const S of [0.3, 0.9, 1.8, 2.6, 3.5, 4.5, 6, 8, 10]) tiles.push(await stav('t=' + S + ' s', 'finale=1&finale_t=' + S, '1.1', '02-uvod-t' + String(S).replace('.', '_'), { dom: S === 0.9 || S === 10 }));
  await arch(tiles, '02-uvod-arch');
}

/* (3) noc */
if (SKUPINY.includes('noc')) {
  console.log('\n[noc] ?finale=1&finale_hodina=H');
  const tiles = [];
  for (const H of [17.5, 19.5, 21, 22.5, 23.5, 3, 5.5, 6.9]) tiles.push(await stav('hodina ' + H, 'finale=1&finale_hodina=' + H, '1.1', '03-noc-h' + String(H).replace('.', '_'), { flicker: H === 21 || H === 3, dom: H === 21 }));
  await arch(tiles, '03-noc-arch', 4, 480);
}

/* (4) kamera */
if (SKUPINY.includes('kamera')) {
  console.log('\n[kamera] ?finale=1&finale_hodina=21&finale_kam=S');
  const tiles = [];
  for (const S of [0, 60, 150, 300, 600, 900]) tiles.push(await stav('kamera ' + S + ' s', 'finale=1&finale_hodina=21&finale_kam=' + S, '1.1', '04-kamera-' + S));
  await arch(tiles, '04-kamera-arch');
}

/* (5) záložní režimy */
if (SKUPINY.includes('zaloha')) {
  console.log('\n[zaloha] záložní režimy');
  const tiles = [];
  tiles.push(await stav('2D (?finale_2d=1, hodina 21)', 'finale=1&finale_2d=1&finale_hodina=21', '1.1', '05-zaloha-2d', { dom: true }));
  tiles.push(await stav('snížený pohyb #1.1', '', '1.1', '05-zaloha-redukce', { redukce: true, dom: true }));
  tiles.push(await stav('bez WebGL ?finale=1&hodina=21', 'finale=1&finale_hodina=21', '1.1', '05-zaloha-bezwebgl', { bezWebgl: true, dom: true }));
  tiles.push(await stav('bez WebGL, #1.1 bez ladění', '', '1.1', '05-zaloha-bezwebgl-hash', { bezWebgl: true, dom: true }));
  await arch(tiles, '05-zaloha-arch', 2, 960);
}

/* (6) skutečné klávesy */
if (SKUPINY.includes('klavesy')) {
  console.log('\n[klavesy] skutečné klávesy bez ladění');
  const page = await otevri('klávesy', URL0 + '#1');
  await sleep(4000);
  const tiles = []; const zakl = await snimek(page, '06-klavesy-k0-pred'); tiles.push({ buf: zakl.buf, l: 'krok 0 před stiskem' });
  radek('krok 0 před stiskem', zakl, await info(page)); console.log('    DOM', JSON.stringify(await dom(page)));
  await page.keyboard.press('Space'); const tp = Date.now();
  for (const S of [1, 3, 5, 8, 12, 20]) {
    const dt = S * 1000 - (Date.now() - tp); if (dt > 0) await sleep(dt);
    const s = await snimek(page, '06-klavesy-po-' + S + 's'); tiles.push({ buf: s.buf, l: 'po ' + S + ' s' });
    radek('po stisku +' + S + ' s', s, await info(page), 'skutečně ' + ((Date.now() - tp) / 1000).toFixed(1) + ' s');
    if (S === 8 || S === 20) console.log('    DOM', JSON.stringify(await dom(page)));
  }
  { /* řada 10 po sobě jdoucích snímků: rozdíl sousedních dvojic v dolních dvou třetinách (město); skoky = blikání */
    const rada = []; const casy = []; for (let i = 0; i < 10; i++) { casy.push(Date.now()); rada.push(await page.screenshot({ clip: { x: 0, y: 360, width: 1920, height: 720 } })); }
    const d = []; for (let i = 1; i < rada.length; i++) d.push(await rozdil(rada[i - 1], rada[i]));
    const dt = casy.slice(1).map((c, i) => c - casy[i]);
    console.log('  stabilita (+20 s): rozdíl sousedních snímků města [8bit]: ' + d.join(' ') + ' | odstupy ms: ' + dt.join(' '));
    const prum = d.reduce((a, b) => a + b, 0) / d.length, mx = Math.max(...d);
    console.log('    průměr ' + prum.toFixed(3) + ', max ' + mx.toFixed(3) + (mx > 3 * prum + 0.5 ? '  <-- SKOK, PROVĚŘIT BLIKÁNÍ' : '  (plynulé)'));
  }
  await page.keyboard.press('ArrowLeft'); await sleep(1500);
  const zpet = await snimek(page, '06-klavesy-zpet-k0'); tiles.push({ buf: zpet.buf, l: 'ArrowLeft +1,5 s' });
  const d0 = await rozdil(zakl.buf, zpet.buf); const dz = await dom(page);
  radek('ArrowLeft +1,5 s (krok 0 znovu)', zpet, await info(page), 'rozdíl proti kroku 0 před stiskem: ' + d0); console.log('    DOM', JSON.stringify(dz));
  const ok = d0 < 2 && (!dz.gl || dz.gl.display === 'none' || dz.gl.opacity < 0.02);
  console.log('  ArrowLeft obnovil krok 0: ' + (ok ? 'ANO' : 'NE / PROVĚŘIT OČIMA (rozdíl ' + d0 + ', gl ' + JSON.stringify(dz.gl) + ')'));
  await page.keyboard.press('Space'); const tp2 = Date.now(); await sleep(12000 - (Date.now() - tp2));
  const znovu = await snimek(page, '06-klavesy-znovu-12s'); tiles.push({ buf: znovu.buf, l: 'znovu Space +12 s' });
  radek('znovu Space +12 s', znovu, await info(page)); console.log('    DOM', JSON.stringify(await dom(page)));
  await page.close();
  await arch(tiles, '06-klavesy-arch');
  /* hluboký odkaz */
  const p2 = await otevri('hluboký odkaz #1.1', URL0 + '#1.1'); await sleep(1500);
  const dl = await snimek(p2, '06-hluboky-odkaz-1_5s'); radek('hluboký odkaz #1.1 +1,5 s', dl, await info(p2)); console.log('    DOM', JSON.stringify(await dom(p2)));
  await sleep(2500); const dl2 = await snimek(p2, '06-hluboky-odkaz-4s'); radek('hluboký odkaz #1.1 +4 s', dl2, await info(p2), 'rozdíl +1,5 s vs +4 s: ' + await rozdil(dl.buf, dl2.buf));
  await p2.close();
}

/* souhrn nálezů */
console.log('\n=== SOUHRN (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s) ===');
if (!hlasit.length) console.log('Žádné chyby, varování, výjimky ani síťové požadavky.');
else {
  const sk = new Map(); for (const h of hlasit) { const k = h.druh + ' | ' + h.text; if (!sk.has(k)) sk.set(k, []); sk.get(k).push(h.stav); }
  for (const [k, v] of sk) console.log(`- ${k}\n    ve stavech: ${[...new Set(v)].join('; ')} (${v.length}×)`);
}
console.log('snímky: ' + path.relative(ROOT, OUT));
await browser.close();
