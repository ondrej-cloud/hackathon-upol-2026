// Samostatná zkouška motoru 3D města finále (js/s10c-2-mesto.js, ?finale_test=mesto) v náhledu nahled-10.html.
//   node tools/finale-mesto.mjs                       snímky pro finale_kam = 0, 150, 400, 900 a pohled shora + měření snímkové doby
//   node tools/finale-mesto.mjs --kam 0,150 --shora 0 --q "mesto_hodina=23" --tag h23 --frames 300 --headful
// Výstup: out/test/finale/mesto/*.png; vypíše chyby konzole, síťové požadavky mimo file: a průměrnou dobu snímku (rAF).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/finale/mesto'); fs.mkdirSync(OUT, { recursive: true });
const kamy = String(arg('kam', '0,150,400,900')).split(',').filter(Boolean).map(Number);
const shora = String(arg('shora', '1')) !== '0', extra = String(arg('q', '')), tag = String(arg('tag', '')), frames = +arg('frames', 300), wait = +arg('wait', 2500);
const file = pathToFileURL(path.join(DECK, String(arg('file', 'nahled-10.html')))).href;
const browser = await launch({ w: 1920, h: 1080, headful: !!arg('headful', false) });
const page = await browser.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text().slice(0, 400)); });
page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 600)));
page.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) errs.push('síť: ' + u); });
const jdi = async (q) => {
  await page.goto(file + '?finale_test=mesto' + (q ? '&' + q : '') + (extra ? '&' + extra : '') + '#1', { waitUntil: 'load' });
  await page.waitForFunction('window.finaleMestoTest && window.finaleMestoTest.snimku > 3', { timeout: 60000, polling: 100 }).catch(() => errs.push('test se nerozběhl'));
  await new Promise(r => setTimeout(r, wait));
};
const jmeno = s => path.join(OUT, s + (tag ? '-' + tag : '') + '.png');
for (const k of kamy) {
  await jdi('finale_kam=' + k);
  const f = jmeno('kam' + k); await page.screenshot({ path: f });
  const info = await page.evaluate(() => ({ t: window.finaleMestoTest, i: window.Finale && Finale.mesto && Finale.mesto.info() }));
  console.log('→', path.relative(ROOT, f), JSON.stringify({ ok: info.t && info.t.ok, priprava: info.t && info.t.pripravaMs, info: info.i }));
}
if (shora) {
  for (const [n, q] of [['shora', 'pohled=shora'], ['shora-detail', 'pohled=shora&shora_m=500&shora_x=-1400&shora_y=-500']]) {
    await jdi('finale_kam=0&' + q); const f = jmeno(n); await page.screenshot({ path: f }); console.log('→', path.relative(ROOT, f));
  }
}
const vlna = String(arg('vlna', '')).split(',').filter(Boolean).map(Number);   // --vlna 1.5,3,4.5: snímky vlny rozsvícení (s od startu, t = 2 + s)
if (vlna.length) {
  await page.goto(file + '?finale_test=mesto&mesto_vlna=1&finale_kam=0' + (extra ? '&' + extra : '') + '#1', { waitUntil: 'load' });
  await page.waitForFunction('window.finaleMestoTest && window.finaleMestoTest.snimku > 0', { timeout: 60000, polling: 16 });
  const t0 = Date.now();
  for (const v of vlna) { const z = v * 1000 - (Date.now() - t0); if (z > 0) await new Promise(r => setTimeout(r, z)); const f = jmeno('vlna' + v); await page.screenshot({ path: f }); console.log('→', path.relative(ROOT, f), 'po', ((Date.now() - t0) / 1000).toFixed(2), 's'); }
}
if (arg('bench', false)) {
  for (const kv of [2, 1, 0]) {
    await jdi('finale_kam=0&finale_kvalita=' + kv);
    const ms = await page.evaluate(() => { window.finaleMestoBench(10); return window.finaleMestoBench(120); });
    console.log(`kvalita ${kv}: ${ms.toFixed(2)} ms na snímek (120 snímků za sebou, čeká se na GPU)`, JSON.stringify(await page.evaluate(() => Finale.mesto.info())));
  }
}
const soak = +arg('soak', 0);   // --soak 120: běh N sekund, každých 10 s průměrná doba snímku, kvalita a halda JS
if (soak > 0) {
  await jdi('');
  for (let k = 0; k < soak / 10; k++) {
    const r = await page.evaluate(() => new Promise(ok => { const d = []; let last = performance.now(); const t0 = last;
      const tik = now => { d.push(now - last); last = now; if (now - t0 < 10000) requestAnimationFrame(tik); else ok({ ms: d.reduce((a, b) => a + b, 0) / d.length, max: Math.max(...d), heap: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : -1, info: Finale.mesto.info(), zije: Finale.mesto.zije() }); };
      requestAnimationFrame(tik); }));
    console.log(`soak ${(k + 1) * 10} s: průměr ${r.ms.toFixed(2)} ms, nejdelší ${r.max.toFixed(1)} ms, halda ${r.heap.toFixed(1)} MB, kvalita ${r.info.kvalita}, žije ${r.zije}`);
  }
}
if (frames > 0) {
  await jdi('');
  const r = await page.evaluate(n => new Promise(ok => {
    const d = []; let last = performance.now();
    const tik = now => { d.push(now - last); last = now; if (d.length < n) requestAnimationFrame(tik); else ok(d); };
    requestAnimationFrame(tik);
  }), frames);
  const s = r.slice(5).sort((a, b) => a - b), mean = s.reduce((a, b) => a + b, 0) / s.length;
  console.log(`doba snímku přes ${s.length} snímků: průměr ${mean.toFixed(2)} ms, medián ${s[s.length >> 1].toFixed(2)} ms, 95 % ${s[Math.floor(s.length * 0.95)].toFixed(2)} ms`);
  console.log('info:', JSON.stringify(await page.evaluate(() => Finale.mesto.info())));
}
console.log('chyby:', errs.length ? [...new Set(errs)] : 'žádné');
await browser.close();
