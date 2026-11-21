// Zkouška snímků 3 a 4 (ulice) ve zmrazených stavech: node tools/ulice-test.mjs [--prefix X] [--q 'ulice=2d']
// Postaví nahled-02-03.html, otevře ho z file://, uloží 1920x1080 PNG + jeden kontaktní arch (JPEG, dlaždice 960x540) do out/test/ulice/
// a vypíše: chyby v konzoli, výjimky, požadavky mimo file:/data:/blob:, S02.rezim a měření snímku #1.1?vykon=100
// (těžiště nejjasnějšího místa u každé hlavy lampy, průměrný jas tmy nad lampami, barva pixelu 20,20).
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

const sb = spawnSync('python', ['build.py', '02', '03'], { cwd: DECK, encoding: 'utf-8' });
if (sb.status !== 0) { console.log('build.py selhal:', sb.stdout, sb.stderr); process.exit(1); }
const URL0 = pathToFileURL(path.join(DECK, 'nahled-02-03.html')).href;
const s02src = fs.readFileSync(path.join(DECK, 'js', 's02-problem.js'), 'utf-8');
const maData = fs.existsSync(path.join(DECK, 'media', 'ulice', 'ulice-data.js')) && !/ulice=2d/.test(extra);
const maPrichod = /ladeni\(\s*['"]prichod['"]\s*\)/.test(s02src);

const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const problemy = [];
let faze = '';
page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') problemy.push(`[${faze}] ${t}: ${m.text().slice(0, 400)}`); });
page.on('pageerror', e => problemy.push(`[${faze}] VYJIMKA: ${String(e.stack || e).slice(0, 700)}`));
page.on('requestfailed', r => problemy.push(`[${faze}] selhal pozadavek: ${r.url().slice(0, 200)}`));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problemy.push(`[${faze}] SIT: ${r.url()}`); });

async function otevri(q, hash, { cekej = 900 } = {}) {
  const dotaz = [q, extra].filter(Boolean).join('&');
  await page.goto('about:blank');
  await page.goto(URL0 + (dotaz ? '?' + dotaz : '') + hash, { waitUntil: 'load' });
  // hotová ulice (path-tracovaná data) hlásí document.documentElement.dataset.ulice; stará kresba ho nenastaví
  if (maData) await page.waitForFunction(() => !!document.documentElement.dataset.ulice, { timeout: 8000 }).catch(() => { problemy.push(`[${faze}] dataset.ulice se do 8 s neobjevil`); });
  await sleep(cekej);
}
const rezim = () => page.evaluate(() => (window.S02 && window.S02.rezim) || '(S02.rezim neexistuje)');

const stavy = [];                         // { n, q, h, cekej, cteni }
for (const t of [0.4, 0.75, 1.0, 1.4, 2.0]) stavy.push({ n: `s3-prichod-${String(t).replace('.', '_')}`, q: maPrichod ? `prichod=${t}` : '', h: '#1', real: maPrichod ? 0 : t * 1000, pozn: maPrichod ? '' : ' (skutecny cas)' });
stavy.push({ n: 's3-k0-ubrat0', q: 'ubrat=0', h: '#1' });
stavy.push({ n: 's3-k1-vykon100', q: 'ubrat=0&vykon=100', h: '#1.1', mer: true });
stavy.push({ n: 's3-k1-vykon75', q: 'ubrat=0&vykon=75', h: '#1.1' });
stavy.push({ n: 's3-k1-vykon50', q: 'ubrat=0&vykon=50', h: '#1.1' });
stavy.push({ n: 's3-k2-h17', q: 'ubrat=0&hodina=17', h: '#1.2' });
stavy.push({ n: 's3-k2-h19_5', q: 'ubrat=0&hodina=19.5', h: '#1.2' });
stavy.push({ n: 's3-k2-konec-ubrat25', q: 'ubrat=25', h: '#1.2' });
stavy.push({ n: 's4-k0-ubrat25', q: 'ubrat=25', h: '#2' });
stavy.push({ n: 's4-k1-ubrat25', q: 'ubrat=25', h: '#2.1' });
stavy.push({ n: 's4-k1-deleni600', q: 'ubrat=25&deleni=600', h: '#2.1' });
stavy.push({ n: 's4-k1-deleni1400', q: 'ubrat=25&deleni=1400', h: '#2.1' });
stavy.push({ n: 's4-k1-deleni420', q: 'ubrat=25&deleni=420', h: '#2.1' });
stavy.push({ n: 's4-k1-deleni1560', q: 'ubrat=25&deleni=1560', h: '#2.1' });
stavy.push({ n: 's4-k2-ubrat0', q: 'ubrat=0', h: '#2.2' });

const dlazdice = [];
async function sejmi(n, buf) { fs.writeFileSync(path.join(OUT, `${pre}-${n}.png`), buf); dlazdice.push({ buf, l: n }); }

// měření: těžiště nejjasnějšího místa u hlav lamp, průměrný jas tmy, barva rohu
async function mer(buf) {
  const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, ch = info.channels;
  const Y = (x, y) => { const o = (y * W + x) * ch; return 0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2]; };
  const vys = { lampy: [] };
  for (let i = 0; i < 6; i++) {
    const cx = 178 + 314 * i, cy = 600;
    let mx = 0;
    for (let y = cy - 40; y <= cy + 40; y++) for (let x = cx - 40; x <= cx + 40; x++) mx = Math.max(mx, Y(x, y));
    let sw = 0, sx = 0, sy = 0;
    for (let y = cy - 40; y <= cy + 40; y++) for (let x = cx - 40; x <= cx + 40; x++) { const v = Y(x, y); if (v >= 0.9 * mx) { sw += v; sx += v * x; sy += v * y; } }
    const tx = sx / sw, ty = sy / sw;
    vys.lampy.push({ i, max: +mx.toFixed(1), x: +tx.toFixed(1), y: +ty.toFixed(1), dx: +(tx - cx).toFixed(1), dy: +(ty - cy).toFixed(1) });
  }
  let s = 0, n = 0;
  for (let y = 60; y < 520; y++) for (let x = 100; x < 1820; x++) { s += Y(x, y); n++; }
  vys.tma = +(s / n).toFixed(3);
  const o = (20 * W + 20) * ch; vys.roh = '#' + [data[o], data[o + 1], data[o + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
  vys.rohOK = [data[o] - 3, data[o + 1] - 5, data[o + 2] - 9].every(d => Math.abs(d) <= 2);
  return vys;
}

faze = 'start';
let rez = null;
for (const st of stavy) {
  faze = st.n;
  await otevri(st.q, st.h, { cekej: st.real || 900 });
  if (rez === null) { rez = await rezim(); console.log('S02.rezim =', rez, '| ?prichod podporovano:', maPrichod, extra ? '| extra dotaz: ' + extra : ''); }
  const buf = await page.screenshot();
  await sejmi(st.n, buf);
  if (st.mer) { const m = await mer(buf); console.log(`\nMERENI ${st.n}:`); console.table(m.lampy); console.log('prumerny jas oblasti x100..1820, y60..520 (0-255):', m.tma, '| pixel(20,20):', m.roh, m.rohOK ? '(OK, #030509 +-2)' : '(MIMO #030509 +-2)'); }
}

// stejné dva klíčové snímky s emulovaným prefers-reduced-motion a jeden s ?tisk
faze = 'redukce';
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
for (const [n, q, h] of [['s3-redukce-k2', '', '#1.2'], ['s4-redukce-k1', 'ubrat=25', '#2.1']]) { await otevri(q, h, { cekej: 900 }); await sejmi(n, await page.screenshot()); }
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
faze = 'tisk';
await otevri('tisk=1', '#2', { cekej: 900 }); await sejmi('s4-tisk', await page.screenshot());
await page.emulateMediaType('print'); await sleep(200); await sejmi('s4-tisk-media-print', await page.screenshot()); await page.emulateMediaType('screen');

// kontaktní arch
const tw = 960, th = 540, cols = 3, rows = Math.ceil(dlazdice.length / cols), comps = [];
for (let i = 0; i < dlazdice.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(dlazdice[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="26"><rect width="360" height="24" fill="#000" opacity=".65"/><text x="6" y="17" font-family="monospace" font-size="15" fill="#7fffd4">${dlazdice[i].l}</text></svg>`), left: x, top: y });
}
const archFile = path.join(OUT, `${pre}-arch.jpg`);
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 84 }).toFile(archFile);
console.log('\narch ->', path.relative(ROOT, archFile), `(${dlazdice.length} snimku)`);
console.log('problemy:', problemy.length ? '\n  ' + [...new Set(problemy)].join('\n  ') : 'zadne');
await browser.close();
