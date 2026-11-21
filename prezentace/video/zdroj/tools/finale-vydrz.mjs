// Zkouška výdrže finále (#s-zaver) ve VIDITELNÉM okně na GPU: fps, nejhorší snímky, JS halda, chyby, síť.
//   node tools/finale-vydrz.mjs [--min=3] [--klavesy] [--kvalita=0|1|2] [--hash=1.1] [--file=nahled-10.html] [--extra="finale_od=17"]
//   výchozí: otevře #1.1?finale=1 (finále hned). --klavesy: otevře #1 a stiskne Space (zahrnuje úvodní průlet).
// Každých 10 s: průměrný a nejhorší interval snímku (rAF), halda (po window.gc()), window.finaleInfo(). Každou minutu snímek obrazovky.
// Verdikt: průměr >= 58 fps, nejhorší 1 % snímků >= 30 fps, růst haldy od 1. minuty do konce < 8 MB, žádné chyby konzole, žádná síť.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';

const arg = (n, d) => { const a = process.argv.find(x => x === '--' + n || x.startsWith('--' + n + '=')); if (a) return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; const i = process.argv.indexOf('--' + n); if (i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--')) return process.argv[i + 1]; return d; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const MIN = +arg('min', 3), KLAVESY = !!arg('klavesy', false), KV = arg('kvalita', null), FILE = String(arg('file', 'nahled-10.html')), EXTRA = String(arg('extra', ''));
const HASH = String(arg('hash', KLAVESY ? '1' : '1.1'));
const stitek = (KLAVESY ? 'klavesy' : 'finale1') + (KV !== null ? '-q' + KV : '');
const OUT = path.join(ROOT, 'out/test/finale/vydrz', stitek); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const qs = [KLAVESY ? '' : 'finale=1', KV !== null ? 'finale_kvalita=' + KV : '', EXTRA].filter(Boolean).join('&');
const URL = pathToFileURL(path.join(DECK, FILE)).href + (qs ? '?' + qs : '') + '#' + HASH;

const browser = await launch({ w: 1920, h: 1080, headful: true });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
const chyby = [], sit = [];
page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') { const tx = m.text(); if (!/GPU stall/i.test(tx)) chyby.push(t + ': ' + tx.slice(0, 300)); } });
page.on('pageerror', e => chyby.push('výjimka: ' + String(e.stack || e).slice(0, 500)));
page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about|chrome):/.test(u)) sit.push(u); });
await page.evaluateOnNewDocument(() => {
  window.__vz = []; let p = 0;
  const f = t => { if (p) window.__vz.push(t - p); p = t; requestAnimationFrame(f); };
  const start = () => requestAnimationFrame(f); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
});
console.log(`Výdrž: ${URL}\n  délka ${MIN} min, ${KLAVESY ? 'klávesy (Space na #1)' : 'finále hned'}, kvalita ${KV === null ? 'auto' : KV}, výstup ${path.relative(ROOT, OUT)}`);
await page.goto(URL, { waitUntil: 'load' });
await page.bringToFront();
if (KLAVESY) { await sleep(3000); await page.keyboard.press('Space'); }
const t0 = Date.now();
await sleep(1500);

const okna = [], vse = []; let posledniSnimek = 0, cisloSn = 0;
const odber = async () => {
  const d = await page.evaluate(async () => {
    const a = window.__vz.splice(0, window.__vz.length);
    if (typeof window.gc === 'function') window.gc();
    const mem = performance.memory ? performance.memory.usedJSHeapSize : null;
    let fi = null; try { fi = typeof window.finaleInfo === 'function' ? window.finaleInfo() : null; } catch (e) { fi = { chyba: String(e) }; }
    return { a, mem, fi };
  });
  return d;
};
await odber();                                     // zahodí rozjezd
while ((Date.now() - t0) / 1000 < MIN * 60) {
  await sleep(10000);
  const t = (Date.now() - t0) / 1000, d = await odber();
  const a = d.a.slice().sort((x, y) => x - y);
  const prum = d.a.length ? d.a.reduce((s, v) => s + v, 0) / d.a.length : NaN;
  const p99 = a.length ? a[Math.min(a.length - 1, Math.floor(a.length * 0.99))] : NaN, max = a.length ? a[a.length - 1] : NaN;
  const sn = Math.floor(t / 60) > posledniSnimek;
  const w = { t, n: d.a.length, fps: 1000 / prum, p99fps: 1000 / p99, maxMs: max, mem: d.mem, fi: d.fi, snimek: sn };
  okna.push(w); if (!sn) vse.push(...d.a);   // okno se snímkem obrazovky se do souhrnu nezapočítá (snímek zdrží vykreslení)
  console.log(`  t=${t.toFixed(0).padStart(4)} s  snímků ${String(w.n).padStart(4)}  fps ${w.fps.toFixed(1).padStart(5)}  1% nejhorších ${w.p99fps.toFixed(1).padStart(5)} fps  nejhorší ${w.maxMs.toFixed(1).padStart(6)} ms  halda ${d.mem === null ? '–' : (d.mem / 1048576).toFixed(1) + ' MB'}  ${d.fi ? JSON.stringify(d.fi) : 'finaleInfo: –'}`);
  if (sn) { posledniSnimek = Math.floor(t / 60); cisloSn++; await page.screenshot({ path: path.join(OUT, `min-${String(posledniSnimek).padStart(2, '0')}.png`) }); await odber(); }
}
await page.screenshot({ path: path.join(OUT, 'konec.png') });
await browser.close();

/* souhrn */
const srt = vse.slice().sort((x, y) => x - y), prum = vse.reduce((s, v) => s + v, 0) / vse.length;
const p99ms = srt[Math.min(srt.length - 1, Math.floor(srt.length * 0.99))];
const fps = 1000 / prum, fps99 = 1000 / p99ms;
const h1 = okna.find(w => w.t >= 60 && w.mem !== null), hK = okna[okna.length - 1];
const rust = h1 && hK && hK !== h1 ? (hK.mem - h1.mem) / 1048576 : null;
console.log('\n  okno   t[s]   fps   1% fps  nejhorší[ms]  halda[MB]');
for (const w of okna) console.log(`  ${String(okna.indexOf(w) + 1).padStart(3)}  ${w.t.toFixed(0).padStart(5)}  ${w.fps.toFixed(1).padStart(5)}  ${w.p99fps.toFixed(1).padStart(6)}  ${w.maxMs.toFixed(1).padStart(10)}  ${w.mem === null ? '–' : (w.mem / 1048576).toFixed(1).padStart(8)}${w.snimek ? '  (snímek obrazovky, nezapočteno)' : ''}`);
const ver = [
  ['průměr >= 58 fps', fps >= 58, fps.toFixed(1) + ' fps'],
  ['nejhorší 1 % >= 30 fps', fps99 >= 30, fps99.toFixed(1) + ' fps (' + p99ms.toFixed(1) + ' ms)'],
  ['růst haldy od 1. min < 8 MB', rust !== null && rust < 8, rust === null ? 'nelze změřit (min < 2 nebo bez performance.memory)' : rust.toFixed(1) + ' MB'],
  ['žádné chyby konzole', chyby.length === 0, chyby.length + ' hlášení'],
  ['žádná síť', sit.length === 0, sit.length + ' požadavků'],
];
console.log(`\nVERDIKT (${stitek}, ${MIN} min, ${vse.length} snímků v souhrnu):`);
for (const [n, ok, v] of ver) console.log(`  ${ok ? 'OK   ' : 'SELHÁNÍ'} ${n}: ${v}`);
if (chyby.length) console.log('  chyby:\n   ' + [...new Set(chyby)].slice(0, 10).join('\n   '));
if (sit.length) console.log('  síť:\n   ' + [...new Set(sit)].slice(0, 10).join('\n   '));
console.log('  celkem: ' + (ver.every(v => v[1]) ? 'PROŠLO' : 'NEPROŠLO'));
