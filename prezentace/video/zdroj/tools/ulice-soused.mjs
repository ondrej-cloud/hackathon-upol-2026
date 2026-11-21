// Snímek 4 a jeho soused (snímek 5, mapa): node tools/ulice-soused.mjs [--prefix Z]
// Postaví nahled-02-03-05.html (snímek 4 potřebuje skript snímku 3), na konci snímku 4 stiskne mezerník (odchod na mapu), pak šipku zpět (návrat na snímek 4, krok 2).
// Arch out/test/ulice/<prefix>-soused.jpg; vypíše chyby v konzoli (i cizí, s označením aktivního snímku).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? d); };
const pre = String(arg('prefix', 'Z'));
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck')), OUT = path.join(ROOT, 'out', 'test', 'ulice');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sb = spawnSync('python', ['build.py', '02', '03', '05'], { cwd: DECK, encoding: 'utf-8' });
if (sb.status !== 0) { console.log('build.py selhal:', sb.stdout, sb.stderr); process.exit(1); }
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const problemy = [];
const stav = () => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni'); return a ? `${a.id} k=${a.dataset.k}` : '?'; });
page.on('console', async m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') problemy.push(`${t}: ${m.text().slice(0, 300)}`); });
page.on('pageerror', e => problemy.push(`VYJIMKA: ${String(e.stack || e).slice(0, 500)}`));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problemy.push(`SIT: ${r.url()}`); });
await page.goto(pathToFileURL(path.join(DECK, 'nahled-02-03-05.html')).href + '#2.2', { waitUntil: 'load' });
await page.waitForFunction(() => !!document.documentElement.dataset.ulice, { timeout: 8000 }).catch(() => problemy.push('dataset.ulice se neobjevil'));
await sleep(1500);
const dl = [];
async function serie(jm, klavesa, casy) {
  const t0 = Date.now(); if (klavesa) await page.keyboard.press(klavesa);
  for (const t of casy) { const zb = t - (Date.now() - t0); if (zb > 0) await sleep(zb); dl.push({ buf: await page.screenshot({ type: 'jpeg', quality: 86 }), l: `${jm} +${Date.now() - t0} ms | ${await stav()}` }); }
}
await serie('snimek 4 krok 2', null, [0]);
await serie('Space -> mapa', 'Space', [150, 450, 900, 2500]);
await serie('ArrowLeft -> snimek 4', 'ArrowLeft', [150, 450, 900, 2000]);
await serie('ArrowLeft -> krok 1', 'ArrowLeft', [700]);
const tw = 640, th = 360, cols = 5, rows = Math.ceil(dl.length / cols), comps = [];
for (let i = 0; i < dl.length; i++) {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  comps.push({ input: await sharp(dl[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="24"><rect width="560" height="22" fill="#000" opacity=".65"/><text x="6" y="16" font-family="monospace" font-size="13" fill="#7fffd4">${dl[i].l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 86 }).toFile(path.join(OUT, `${pre}-soused.jpg`));
console.log(dl.map(d => d.l).join('\n'));
console.log(`arch -> out/test/ulice/${pre}-soused.jpg`);
console.log('problemy:', problemy.length ? '\n  ' + [...new Set(problemy)].join('\n  ') : 'zadne');
await browser.close();
