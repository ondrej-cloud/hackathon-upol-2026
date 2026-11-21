// Kontrola vedoucího: (1) čísla z rohu proti nezávislému přepočtu z MAPA + Pravidla, (2) stojící stav je pixelově stejný po 100 ms,
// (3) kontrast textů. node tools/finale-lead.mjs [--jen cisla|klid]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const URL0 = pathToFileURL(path.join(DECK, 'nahled-10.html')).href;
const OUT = path.join(ROOT, 'out/test/finale/lead'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const jen = process.argv.includes('--jen') ? process.argv[process.argv.indexOf('--jen') + 1] : '';
const browser = await launch({ w: 1920, h: 1080 });
const errs = [];
const nova = async url => {
  const page = await browser.newPage();
  page.on('console', m => { if (/error|warn/.test(m.type()) && !/GPU stall/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await page.goto(url, { waitUntil: 'load' });
  return page;
};
if (!jen || jen === 'cisla') {
  const HOD = [17, 17.5, 18, 19.5, 20, 21, 22, 22.5, 23, 23.5, 24, 25, 27, 28, 29.5, 30, 30.9];
  let spatne = 0;
  for (const H of HOD) {
    const page = await nova(URL0 + '?finale=1&finale_hodina=' + (H >= 24 ? H - 24 : H) + '#1.1');
    await sleep(2200);
    const r = await page.evaluate((H) => {
      const M = window.MAPA, d = window.Finale.data, N = d.N;
      const poc = new Int32Array(M.useky.length); for (let i = 0; i < N; i++) poc[d.lu[i]]++;
      const sumMy = new Float64Array(24), sumPl = new Float64Array(24), zt = new Int32Array(24), pl = new Int32Array(24);
      for (let u = 0; u < M.useky.length; u++) {
        if (!poc[u]) continue;
        const [tr, pruhy, , , a] = M.useky[u], druh = tr <= 2 ? 0 : tr === 3 ? 1 : 2, hod = M.prubeh_dne[druh].map(p => a * p);
        const rp = Pravidla.rozpisProvoz(hod, pruhy || 2), rl = Pravidla.rozpisPlan(hod, pruhy || 2);
        for (let h = 0; h < 24; h++) { sumMy[h] += poc[u] * rp[h]; sumPl[h] += poc[u] * rl[h]; if (rp[h] < 100) zt[h] += poc[u]; if (rl[h] < 100) pl[h] += poc[u]; }
      }
      let my = 0, p = 0; for (let h = 17; h < H; h++) { const w = Math.min(H, h + 1) - h; my += sumMy[h % 24] * w; p += sumPl[h % 24] * w; }
      const hh = Math.floor(H) % 24, fi = window.finaleInfo();
      const el = [...document.querySelectorAll('.fi-cas, .fi-cteni')].map(e => e.textContent).join(' | ');
      return { N, pocet: window.DATA.fakta.plan.svitidel, cekam: { zt: zt[hh], pl: pl[hh], us: p > 0 ? 100 * (1 - my / p) : 0, prumMy: sumMy[hh] / N, prumPl: sumPl[hh] / N }, fi: { zt: fi.ztlumeno, pl: fi.plan, us: fi.uspora, T: fi.T, rezim: fi.rezim }, el };
    }, H);
    const ok = r.cekam.zt === r.fi.zt && r.cekam.pl === r.fi.pl && Math.abs(r.cekam.us - r.fi.us) <= 0.1 && r.cekam.us >= -1e-9 && r.N === r.pocet;
    if (!ok) spatne++;
    console.log(`${ok ? 'OK ' : 'ŠPATNĚ'} H=${H} čekám zt ${r.cekam.zt} plán ${r.cekam.pl} úspora ${r.cekam.us.toFixed(2)} (výkon my ${r.cekam.prumMy.toFixed(1)} % plán ${r.cekam.prumPl.toFixed(1)} %) | finaleInfo ${JSON.stringify(r.fi)} | ${r.el}`);
    await page.close();
  }
  console.log('čísla:', spatne ? spatne + ' neshod' : 'vše sedí');
}
if (!jen || jen === 'klid') {
  const page = await nova(URL0 + '?finale=1&finale_hodina=21#1.1');
  await sleep(3500);
  const a = await page.screenshot(); await sleep(100); const b = await page.screenshot(); await sleep(700); const c = await page.screenshot();
  const ra = await sharp(a).raw().toBuffer(), rb = await sharp(b).raw().toBuffer(), rc = await sharp(c).raw().toBuffer();
  let d1 = 0, d2 = 0; for (let i = 0; i < ra.length; i++) { if (ra[i] !== rb[i]) d1++; if (ra[i] !== rc[i]) d2++; }
  console.log('stojící stav: rozdílných bajtů po 100 ms', d1, ', po 800 ms', d2);
  fs.writeFileSync(path.join(OUT, 'klid-21.png'), a);
  /* kontrast textů: nejsvětlejší pixel textu proti průměru okolí */
  const boxy = await page.evaluate(() => [...document.querySelectorAll('.fi-k-tym, .fi-k-nazev, .za-ptejte, .fi-cas, .fi-cteni, .za-adresa, .fi-radek')].map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { t: e.className + ' "' + e.textContent.slice(0, 30) + '"', x: r.x, y: r.y, w: r.width, h: r.height, fs: c.fontSize, barva: c.color, op: c.opacity }; }));
  const lum = (r, g, b) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  for (const bx of boxy) {
    const x0 = Math.max(0, Math.floor(bx.x)), y0 = Math.max(0, Math.floor(bx.y)), w = Math.min(1920 - x0, Math.ceil(bx.w)), h = Math.min(1080 - y0, Math.ceil(bx.h));
    if (w < 2 || h < 2) { console.log('  (mimo)', bx.t); continue; }
    let max = 0, pozadi = [];
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * 1920 + x) * 4, l = lum(ra[i], ra[i + 1], ra[i + 2]); if (l > max) max = l; pozadi.push(l); }
    pozadi.sort((p, q) => p - q); const med = pozadi[Math.floor(pozadi.length * 0.5)], p90 = pozadi[Math.floor(pozadi.length * 0.25)];
    console.log(`  ${bx.fs.padStart(6)} y=${Math.round(bx.y)} kontrast ${((max + 0.05) / (p90 + 0.05)).toFixed(1)}:1 (pozadí medián ${med.toFixed(3)})  ${bx.barva}  ${bx.t}`);
  }
  await page.close();
}
console.log('chyby:', errs.length ? [...new Set(errs)] : 'žádné');
await browser.close();
