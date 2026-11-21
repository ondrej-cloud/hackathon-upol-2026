// Skutečné promítání snímků 3 a 4 (ulice) se skutečnými stisky kláves: node tools/ulice-nav.mjs
// Postaví nahled-01-02-03.html (titul = #1, snímek 3 = #2, snímek 4 = #3), jde na poslední krok titulu a mezerníkem projde
// nalití částic do lamp, krok 1 a 2 snímku 3, vstup do snímku 4, dělicí čáru a návrat světla; pak ArrowLeft zpět přes všechny stavy,
// rychlé stisky, měření snímkové doby (rAF) a výpis chyb. Archy: out/test/ulice/C-nav-*.jpg, jednotlivé zpětné snímky C-nav-zpet-*.jpg.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? d); };
const pre = String(arg('prefix', 'C')), extra = String(arg('q', '')).replace(/^[?&]/, '');
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'ulice'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sb = spawnSync('python', ['build.py', '01', '02', '03'], { cwd: DECK, encoding: 'utf-8' });
if (sb.status !== 0) { console.log('build.py selhal:', sb.stdout, sb.stderr); process.exit(1); }
const URL0 = pathToFileURL(path.join(DECK, 'nahled-01-02-03.html')).href + (extra ? '?' + extra : '');
const maData = fs.existsSync(path.join(DECK, 'media', 'ulice', 'ulice-data.js')) && !/ulice=2d/.test(extra);

const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const problemy = []; let faze = 'start';
page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') problemy.push(`[${faze}] ${t}: ${m.text().slice(0, 400)}`); });
page.on('pageerror', e => problemy.push(`[${faze}] VYJIMKA: ${String(e.stack || e).slice(0, 700)}`));
page.on('requestfailed', r => problemy.push(`[${faze}] selhal pozadavek: ${r.url().slice(0, 200)}`));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problemy.push(`[${faze}] SIT: ${r.url()}`); });

const stav = () => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni'); return a ? `${a.id} k=${a.dataset.k}` : '?'; });
const foto = () => page.screenshot({ type: 'jpeg', quality: 86 });
async function jas(buf) {                                   // průměrný jas celého snímku (0-255) a oblasti nad lampami
  const { data, info } = await sharp(buf).greyscale().raw().toBuffer({ resolveWithObject: true });
  let s = 0; for (let i = 0; i < data.length; i++) s += data[i];
  return +(s / data.length).toFixed(2);
}
async function arch(name, dl) {
  const tw = 640, th = 360, cols = 4, rows = Math.ceil(dl.length / cols), comps = [];
  for (let i = 0; i < dl.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(dl[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="24"><rect width="420" height="22" fill="#000" opacity=".65"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${String(dl[i].l).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 84 }).toFile(path.join(OUT, `${pre}-nav-${name}.jpg`));
  console.log(`  arch -> out/test/ulice/${pre}-nav-${name}.jpg  (jasy: ${dl.map(d => d.jas).join(' ')})`);
}
// stisk klávesy a snímky v zadaných časech od stisku; do archu jde skutečný čas
async function casy(name, klavesa, casyS) {
  faze = name; const dl = []; const t0 = Date.now();
  await page.keyboard.press(klavesa);
  for (const t of casyS) {
    const zb = t * 1000 - (Date.now() - t0); if (zb > 0) await sleep(zb);
    const sk = (Date.now() - t0) / 1000, buf = await foto();
    dl.push({ buf, l: `${name} t=${t} (skut. ${sk.toFixed(2)}) ${''}`, jas: await jas(buf) });
  }
  const s = await stav(); dl.forEach(d => (d.l += s)); console.log(`${name}: ${s}`);
  await arch(name, dl); return dl;
}
const frameTime = ms => page.evaluate(ms => new Promise(ok => { const d = []; let p = performance.now(); const st = p; const f = t => { d.push(t - p); p = t; if (t - st < ms) requestAnimationFrame(f); else { d.shift(); d.sort((a, b) => a - b); ok({ snimku: d.length, prumer_ms: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), p95_ms: +d[Math.floor(d.length * 0.95)].toFixed(2), max_ms: +d[d.length - 1].toFixed(2) }); } }; requestAnimationFrame(f); }), ms);
async function otevri(hash, cekej = 2500) {
  await page.goto('about:blank'); await page.goto(URL0 + hash, { waitUntil: 'load' });
  if (maData) await page.waitForFunction(() => !!document.documentElement.dataset.ulice, { timeout: 8000 }).catch(() => problemy.push(`[${faze}] dataset.ulice se do 8 s neobjevil`));
  await sleep(cekej);
}

// 1) titul -> snímek 3 -> snímek 4 po jednotlivých krocích
await otevri('#1.2');
console.log('start:', await stav(), '| S02.rezim =', await page.evaluate(() => (window.S02 && window.S02.rezim) || '(neexistuje)'));
await casy('01-titul-do-lamp', 'Space', [0.2, 0.5, 0.8, 1.1, 1.4, 1.8, 2.4, 3.2]);
await casy('02-s3-krok1', 'Space', [0.2, 0.4, 0.7, 1.0, 1.3, 1.6]);
await casy('03-s3-krok2', 'Space', [0.5, 1.5, 2.5, 3.5, 4.6, 5.2]);
await casy('04-s4-vstup', 'Space', [0.1, 0.4, 0.8, 1.5]);
await casy('05-s4-deleni', 'Space', [0.2, 0.6, 1.0, 1.6]);
await casy('06-s4-navrat', 'Space', [0.5, 1.5, 3.0]);

// 2) zpět: ArrowLeft přes všechny stavy, po každém snímek (nesmí být černý, nesmí poskočit)
faze = 'zpet';
const zpet = [];
for (let i = 0; i < 7; i++) {
  await page.keyboard.press('ArrowLeft'); await sleep(i === 0 ? 400 : 700);
  const buf = await foto(); const s = await stav(), j = await jas(buf);
  zpet.push({ buf, l: `zpet ${i + 1}: ${s}`, jas: j });
  console.log(`  zpet ${i + 1}: ${s}  jas ${j}${j < 2 ? '  <-- CERNY SNIMEK?' : ''}`);
}
await arch('07-zpet', zpet);

// 3) rychlé stisky (3 mezerníky po 120 ms) na začátku snímku 3 a zpět
faze = 'rychle'; await otevri('#2', 1200);
const ry = [];
for (let i = 0; i < 3; i++) { await page.keyboard.press('Space'); await sleep(120); }
ry.push({ buf: await foto(), l: 'rychle 3x Space +0.1s ' + await stav() }); await sleep(1500);
ry.push({ buf: await foto(), l: 'rychle +1.6s ' + await stav() });
await page.keyboard.press('ArrowLeft'); await sleep(90); await page.keyboard.press('Space'); await sleep(90); await page.keyboard.press('ArrowLeft'); await sleep(900);
ry.push({ buf: await foto(), l: 'rychle zpet-dal-zpet ' + await stav() });
for (let i = 0; i < 3; i++) { await page.keyboard.press('Space'); await sleep(120); }
await sleep(3300);
ry.push({ buf: await foto(), l: 'rychle 3x Space +3.4s ' + await stav() });
for (const r of ry) r.jas = await jas(r.buf); console.log('rychle:', ry.map(r => r.l).join(' | ')); await arch('08-rychle', ry);

// 4) snímková doba: snímek 3 krok 2 a snímek 4 krok 1 (4 s od stisku)
faze = 'vykon';
await otevri('#2.1', 1800); await page.keyboard.press('Space');
console.log('snimkova doba, snimek 3 krok 2 (4 s od stisku):', await frameTime(4000));
await otevri('#3', 1800); await page.keyboard.press('Space');
console.log('snimkova doba, snimek 4 krok 1 (4 s od stisku, vc. nájezdu čáry):', await frameTime(4000));
await otevri('#3.1', 1500);
console.log('snimkova doba, snimek 4 krok 1 v klidu (4 s):', await frameTime(4000));

console.log('\nproblemy:', problemy.length ? '\n  ' + [...new Set(problemy)].join('\n  ') : 'zadne');
await browser.close();
