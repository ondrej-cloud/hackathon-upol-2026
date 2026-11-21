// Zálohy a poznámky snímků 3 a 4: node tools/ulice-zalohy.mjs [--prefix Z]
// 1) prohlížeč bez WebGL2 (getContext('webgl2') vrací null): musí zůstat kreslená ulice (S02.rezim = 2d), bez chyb
// 2) omezený pohyb (prefers-reduced-motion): každý krok obou snímků rovnou v konečném stavu, přechod 3 -> 4 -> 3 klávesami
// 3) poznámky řečníka po načtení: platný JSON, stejný formát (pole řetězců), co říkají o obrazu v režimu rt a 2d
// Arch: out/test/ulice/<prefix>-zalohy.jpg
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? d); };
const pre = String(arg('prefix', 'Z'));
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'ulice'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sb = spawnSync('python', ['build.py', '02', '03'], { cwd: DECK, encoding: 'utf-8' });
if (sb.status !== 0) { console.log('build.py selhal:', sb.stdout, sb.stderr); process.exit(1); }
const URL0 = pathToFileURL(path.join(DECK, 'nahled-02-03.html')).href;
const browser = await launch({ w: 1920, h: 1080 });
const problemy = [], dl = [];
let faze = '';
async function stranka({ bezGL = false, redukce = false } = {}) {
  const page = await browser.newPage();
  page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') problemy.push(`[${faze}] ${t}: ${m.text().slice(0, 400)}`); });
  page.on('pageerror', e => problemy.push(`[${faze}] VYJIMKA: ${String(e.stack || e).slice(0, 700)}`));
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problemy.push(`[${faze}] SIT: ${r.url()}`); });
  if (redukce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (bezGL) await page.evaluateOnNewDocument(() => {
    const puvodni = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (typ, ...a) { return /webgl/i.test(typ) ? null : puvodni.call(this, typ, ...a); };
  });
  return page;
}
async function otevri(page, q, hash, cekej = 1000) {
  await page.goto('about:blank'); await page.goto(URL0 + (q ? '?' + q : '') + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => !!document.documentElement.dataset.ulice, { timeout: 8000 }).catch(() => problemy.push(`[${faze}] dataset.ulice se neobjevil`));
  await sleep(cekej);
}
const stav = page => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni'); return `${a ? a.id + ' k=' + a.dataset.k : '?'} rezim=${window.S02 && S02.rezim}`; });
async function foto(page, l) { const s = await stav(page); dl.push({ buf: await page.screenshot({ type: 'jpeg', quality: 88 }), l: `${l} | ${s}` }); console.log(`  ${l}: ${s}`); }
const poznamky = page => page.evaluate(() => ['s-problem', 's-vsimli'].map(id => {
  const t = document.querySelector('#' + id + ' script.poznamky-data').textContent; let p;
  try { p = JSON.parse(t); } catch (e) { return { id, chyba: String(e) }; }
  return { id, pole: Array.isArray(p), retezce: p.every(r => typeof r === 'string'), pocet: p.length, obraz: p.filter(r => /Na dotaz, jak je ulice|Obraz ulice|polovina světla|tolik aut/.test(r)).map(r => r.length > 330 ? '…' + r.slice(-330) : r) };
}));

// 1) bez WebGL2
faze = 'bez WebGL2'; console.log(faze);
let page = await stranka({ bezGL: true });
await otevri(page, 'ubrat=0', '#1.1'); await foto(page, 'bez WebGL2 s3 k1');
await otevri(page, 'ubrat=0&hodina=19.5', '#1.2'); await foto(page, 'bez WebGL2 s3 k2 19:30');
await otevri(page, 'ubrat=25', '#2.1'); await foto(page, 'bez WebGL2 s4 k1');
console.log('  poznamky (2d):', JSON.stringify(await poznamky(page), null, 1));
await page.close();

// 2) omezený pohyb, skutečné klávesy přes oba snímky tam a zpět
faze = 'omezeny pohyb'; console.log(faze);
page = await stranka({ redukce: true });
await otevri(page, '', '#1'); await foto(page, 'redukce s3 k0 (hned po vstupu)');
for (const l of ['s3 k1', 's3 k2', 's4 k0', 's4 k1', 's4 k2']) { await page.keyboard.press('Space'); await sleep(350); await foto(page, 'redukce Space -> ' + l); }
for (const l of ['s4 k1', 's4 k0', 's3 k2', 's3 k1']) { await page.keyboard.press('ArrowLeft'); await sleep(350); await foto(page, 'redukce zpet -> ' + l); }
await page.close();

// 3) poznámky v režimu rt
faze = 'poznamky rt'; console.log(faze);
page = await stranka();
await otevri(page, '', '#1');
console.log('  poznamky (rt):', JSON.stringify(await poznamky(page), null, 1));
await page.close();

const tw = 640, th = 360, cols = 4, rows = Math.ceil(dl.length / cols), comps = [];
for (let i = 0; i < dl.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(dl[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="24"><rect width="560" height="22" fill="#000" opacity=".65"/><text x="6" y="16" font-family="monospace" font-size="13" fill="#7fffd4">${dl[i].l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 86 }).toFile(path.join(OUT, `${pre}-zalohy.jpg`));
console.log(`arch -> out/test/ulice/${pre}-zalohy.jpg`);
console.log('problemy:', problemy.length ? '\n  ' + [...new Set(problemy)].join('\n  ') : 'zadne');
await browser.close();
