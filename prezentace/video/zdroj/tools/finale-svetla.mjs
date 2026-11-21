// Samostatná zkouška vrstvy světel finále (js/s10c-3-svetla.js, ?finale_test=svetla) v náhledu nahled-10.html.
//   node tools/finale-svetla.mjs                 kontaktní arch + plné snímky t = 0.9 (i s DOM názvem), 4, 12 + měření snímků
//   node tools/finale-svetla.mjs --t 3,4 --jen   jen vybrané časy (plné snímky)
// Když ještě není js/s10c-1-data.js (Finale.priprav), vloží se dočasná náhrada (přenos priprav() ze s10b-finale.js) jen sem do nástroje.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/finale/svetla'); fs.mkdirSync(OUT, { recursive: true });
const wait = +arg('wait', 2600), extra = String(arg('q', ''));
const url = q => pathToFileURL(path.join(DECK, 'nahled-10.html')).href + '?finale_test=svetla&lampa=9' + (extra ? '&' + extra : '') + (q ? '&' + q : '') + '#1.1';

const NAHRADA = `(function () {
  window.__finaleTestPriprav = function (M) {
    const POCET = (window.DATA && DATA.fakta && DATA.fakta.plan && DATA.fakta.plan.svitidel) || 13362, DOMY = 70;
    const useky = M.useky, nU = useky.length;
    const nahoda = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const MRIZ = 100, mriz = new Map();
    (M.budovy || []).forEach(d => { const kl = Math.floor(d[0] / MRIZ) + ',' + Math.floor(d[1] / MRIZ), l = mriz.get(kl); if (l) l.push(d[0], d[1]); else mriz.set(kl, [d[0], d[1]]); });
    const uDomu = (x, y) => { const cx = Math.floor(x / MRIZ), cy = Math.floor(y / MRIZ);
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) { const l = mriz.get(i + ',' + j);
        if (l) for (let q = 0; q < l.length; q += 2) if ((l[q] - x) ** 2 + (l[q + 1] - y) ** 2 <= DOMY * DOMY) return true; }
      return false; };
    const kusy = []; let delka = 0;
    for (let u = 0; u < nU; u++) { if (useky[u][0] >= 6) continue; const b = useky[u][6];
      for (let i = 2; i < b.length; i += 2) { const e = Math.hypot(b[i] - b[i - 2], b[i + 1] - b[i - 1]), n = Math.max(1, Math.ceil(e / 25)); if (e <= 0) continue;
        for (let q = 0; q < n; q++) { const x0 = b[i - 2] + (b[i] - b[i - 2]) * q / n, y0 = b[i - 1] + (b[i + 1] - b[i - 1]) * q / n, x1 = b[i - 2] + (b[i] - b[i - 2]) * (q + 1) / n, y1 = b[i - 1] + (b[i + 1] - b[i - 1]) * (q + 1) / n;
          if (uDomu((x0 + x1) / 2, (y0 + y1) / 2)) { kusy.push(x0, y0, x1, y1, u); delka += e / n; } } } }
    const N = POCET, krok = delka / N, lx = new Float32Array(N), ly = new Float32Array(N), lu = new Uint16Array(N);
    let k = 0, ujeto = 0;
    for (let j = 0; j < kusy.length && k < N; j += 5) { const e = Math.hypot(kusy[j + 2] - kusy[j], kusy[j + 3] - kusy[j + 1]);
      while (k < N && (k + 0.5) * krok <= ujeto + e) { const q = ((k + 0.5) * krok - ujeto) / e; lx[k] = kusy[j] + (kusy[j + 2] - kusy[j]) * q; ly[k] = kusy[j + 1] + (kusy[j + 3] - kusy[j + 1]) * q; lu[k] = kusy[j + 4]; k++; }
      ujeto += e; }
    for (const j = kusy.length - 5; k < N; k++) { lx[k] = kusy[j + 2]; ly[k] = kusy[j + 3]; lu[k] = kusy[j + 4]; }
    const fa = (M.mista && M.mista['Přírodovědecká fakulta UP']) || [876, -257];
    let nejdal = 1; for (let i = 0; i < N; i++) nejdal = Math.max(nejdal, Math.hypot(lx[i] - fa[0], ly[i] - fa[1]));
    const vlna = new Float32Array(N), prilet = new Float32Array(N), nah = new Float32Array(N);
    for (let i = 0; i < N; i++) { vlna[i] = Math.min(1, Math.pow(Math.hypot(lx[i] - fa[0], ly[i] - fa[1]) / nejdal, 2 / 3) + 0.022 * nahoda(i)); prilet[i] = 3.4 + vlna[i] * 4.6; nah[i] = nahoda(i + 50000); }
    const hlavni = [], uzly = new Map(), klic = (x, y) => Math.round(x) + ',' + Math.round(y);
    for (let u = 0; u < nU; u++) { const b = useky[u][6]; if (useky[u][0] >= 4 && b.length >= 4) { hlavni.push(u);
      [[b[0], b[1], 0], [b[b.length - 2], b[b.length - 1], 1]].forEach(([x, y, konec]) => { const kl = klic(x, y); if (!uzly.has(kl)) uzly.set(kl, []); uzly.get(kl).push([u, konec]); }); } }
    const trasy = []; let semeno = 20261122; const los = () => { semeno = (semeno * 1664525 + 1013904223) >>> 0; return semeno / 4294967296; };
    for (let pokus = 0; pokus < 600 && trasy.length < 90 && hlavni.length; pokus++) {
      let u = hlavni[Math.floor(los() * hlavni.length)], obracene = los() < 0.5; const body = [], pouzite = new Set(); let celkem = 0; const cil = 1200 + 1800 * los();
      for (let kusu = 0; kusu < 60; kusu++) { const b = useky[u][6], m = b.length / 2; pouzite.add(u);
        for (let j = 0; j < m; j++) { const i = obracene ? m - 1 - j : j; if (body.length && j === 0) continue; body.push(b[2 * i], b[2 * i + 1]); }
        const n = body.length; celkem = 0; for (let i = 2; i < n; i += 2) celkem += Math.hypot(body[i] - body[i - 2], body[i + 1] - body[i - 1]);
        if (celkem >= cil) break;
        const dalsi = (uzly.get(klic(body[n - 2], body[n - 1])) || []).filter(([v]) => !pouzite.has(v)); if (!dalsi.length) break;
        const [v, konec] = dalsi.reduce((nej, x) => useky[x[0]][4] > useky[nej[0]][4] ? x : nej); u = v; obracene = konec === 1; }
      if (celkem < 900) continue;
      const delky = new Float32Array(body.length / 2); for (let i = 1; i < delky.length; i++) delky[i] = delky[i - 1] + Math.hypot(body[2 * i] - body[2 * i - 2], body[2 * i + 1] - body[2 * i - 1]);
      trasy.push({ body: Float32Array.from(body), delky, celkem }); }
    return { N, lx, ly, lu, prilet, vlna, nah, trasy, prubeh: M.prubeh_dne, fakulta: fa };
  };
})();`;

const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const errs = [], net = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text().slice(0, 400)); });
page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 600)));
page.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) net.push(u); });
await page.evaluateOnNewDocument(NAHRADA);
async function shot(q, soubor) {
  await page.goto(url(q), { waitUntil: 'load' });
  await page.waitForFunction('window.finaleSvetlaTest && window.finaleSvetlaTest.snimku > 3', { timeout: 20000 }).catch(() => errs.push('test nenaběhl: ' + q));
  await new Promise(r => setTimeout(r, 400));
  const buf = await page.screenshot();
  if (soubor) fs.writeFileSync(path.join(OUT, soubor), buf);
  return buf;
}
const tArg = arg('t', null);
if (tArg && arg('jen', false)) {
  for (const t of String(tArg).split(',')) { await shot('finale_t=' + t, 't' + String(t).replace('.', 'p') + '.png'); console.log('→ t' + t); }
} else {
  const CASY = [0.3, 0.9, 1.5, 2.2, 3, 4, 5, 6.5, 8, 12], tiles = [];
  for (const t of CASY) {
    const buf = await shot('finale_t=' + t, [0.9, 4, 12].includes(t) ? 't' + String(t).replace('.', 'p') + '.png' : null);
    tiles.push({ buf, t });
  }
  await shot('finale_t=0.9&finale_dom=1', 't0p9-dom.png');
  const tw = 960, th = 540, cols = 2, rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="24"><rect width="120" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="15" fill="#7fffd4">t=${tiles[i].t}</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(path.join(OUT, 'arch.png'));
  console.log('→ out/test/finale/svetla/arch.png, t0p9.png, t0p9-dom.png, t4.png, t12.png');
}
if (!arg('bez-mereni', false)) {
  await page.goto(url(''), { waitUntil: 'load' });
  await page.waitForFunction('window.finaleSvetlaTest && window.finaleSvetlaTest.snimku > 2', { timeout: 20000 }).catch(() => {});
  const n0 = await page.evaluate(() => window.finaleSvetlaTest ? window.finaleSvetlaTest.snimku : 0);
  await page.waitForFunction(n => window.finaleSvetlaTest.snimku >= n + 300, { timeout: 60000, polling: 200 }, n0).catch(() => {});
  const inf = await page.evaluate(() => Object.assign({}, window.finaleSvetlaTest, { modul: window.Finale && Finale.svetla && Finale.svetla.info() }));
  console.log('měření (běžící čas, 300+ snímků):', JSON.stringify(inf));
}
console.log('chyby:', errs.length ? errs : 'žádné');
console.log('síť:', net.length ? net : 'žádné požadavky mimo file://');
await browser.close();
