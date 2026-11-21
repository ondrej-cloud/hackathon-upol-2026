// Skutečné promítání snímku 05 (mapa): klávesa Mezerník 5×, snímek každých 400 ms, kontrola textů a štítků po každém stisku.
//   node tools/mapa-prelet.mjs [--pref zaklad-] [--nahled nahled-05.html] [--fps] [--pauza 6000] [--q "&klid=1"]
// Výstup: out/test/mapa/kontrola/<pref>prelet-k0.jpg (příchod) a prelet-k1.jpg … prelet-k5.jpg (kontaktní archy s časy od stisku),
//         s --fps navíc druhý průchod bez snímkování s ?fps=1: <pref>fps.txt (průměr, nejhorší snímek, GPU, záseky).
// Kontroly po stisku: data-k sekce, viditelný nadpis (h1.je), .mp-pocet = 121, štítky „Přírodovědecká fakulta“ + „senzor“ (krok 4),
//   „Zimní stadion“ + „Andrův stadion“ (krok 5) do 6 s, a že další Mezerník nic nevyhodí.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/mapa/kontrola'); fs.mkdirSync(OUT, { recursive: true });
const PREF = String(arg('pref', '')), FPS = !!arg('fps', false), PAUZA = +arg('pauza', 6000), EXTRA = String(arg('q', '&klid=1'));
const BASE = pathToFileURL(path.join(DECK, String(arg('nahled', 'nahled-05.html')))).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const radky = [];
const log = s => { console.log(s); radky.push(s); };
const IGNORUJ = /GPU stall due to ReadPixels|Automatic fallback to software WebGL|swiftshader/i;
const NADPIS = ['Senzory měří.', 'Senzory měří.', 'Kde senzor není, dopočítá to model.', 'Každá ulice svůj rozpis.', 'Tady sedíte.', 'A když je hokej?'];
const STITKY = { 4: ['Přírodovědecká fakulta', 'senzor'], 5: ['Zimní stadion', 'Andrův stadion'] };

const browser = await launch({ w: 1920, h: 1080 });
async function otevri(q) {
  const page = await browser.newPage(), o = { page, errs: [], logy: [], sit: [] };
  page.on('console', m => { const t = m.text(), ty = m.type(); if (ty === 'error' || ty === 'warn' || ty === 'warning') { if (!IGNORUJ.test(t)) o.errs.push(`${ty}: ${t.slice(0, 240)}`); } else if (/^mapa:/.test(t)) o.logy.push(t); });
  page.on('pageerror', e => o.errs.push('výjimka: ' + String(e).slice(0, 400)));
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about|chrome):/.test(u)) o.sit.push(u.slice(0, 160)); });
  await page.goto(BASE + '?snimek=1' + q + EXTRA + '#1', { waitUntil: 'load' });
  await page.waitForFunction(() => { const s = document.getElementById('s-mapa'); return s && s.classList.contains('mp-hotovo') && s.querySelector('canvas.mp-platno'); }, { timeout: 40000 }).catch(() => {});
  return o;
}
const stav = page => page.evaluate(() => {
  const s = document.getElementById('s-mapa'), t = e => e.textContent.trim();
  return { aktivni: s.classList.contains('aktivni'), k: s.dataset.k, h1: [...s.querySelectorAll('h1.je')].map(t), pocet: (s.querySelector('.mp-pocet') || {}).textContent, stitky: [...s.querySelectorAll('.mp-stitek.je')].map(t), bez3d: s.classList.contains('mp-bez-3d') };
});
async function arch(jm, tiles) {
  const tw = 384, th = 216, cols = 5, rows = Math.ceil(tiles.length / cols), comps = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(tiles[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="150" height="20"><rect width="150" height="20" fill="#000" opacity=".65"/><text x="5" y="14" font-family="monospace" font-size="13" fill="#7fffd4">${tiles[i].t.toFixed(2)} s</text></svg>`), left: x, top: y });
  }
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 85 }).toFile(path.join(OUT, PREF + jm + '.jpg'));
}

/* ---------- průchod se snímky ---------- */
{
  let spatne = 0;
  const kontrola = (ok, text, detail = '') => { if (!ok) spatne++; log(`${ok ? 'PASS' : 'FAIL'}  ${text}${detail ? ' · ' + detail : ''}`); };
  /* k0: příchod ze tmy; snímky od chvíle, kdy je mapa hotová */
  const o2 = await otevri(''); const q = o2.page;
  const tilesK0 = [];
  { const t0 = Date.now(); for (let n = 0; ; n++) { const zb = n * 400 - (Date.now() - t0); if (zb > 0) await sleep(zb); const t = (Date.now() - t0) / 1000; if (t * 1000 > PAUZA) break; tilesK0.push({ buf: await q.screenshot({ type: 'jpeg', quality: 82 }), t }); } }
  await arch('prelet-k0', tilesK0);
  let s = await stav(q); kontrola(s.k === '0' && s.h1.join() === NADPIS[0] && +s.pocet === 121 && !s.bez3d, 'krok 0 (příchod): data-k=0, nadpis „Senzory měří.“, .mp-pocet 121', `data-k ${s.k}, nadpis [${s.h1}], počet ${s.pocet}`);
  for (let k = 1; k <= 5; k++) {
    const tiles = [], t0 = Date.now();
    await q.keyboard.press('Space');
    for (let n = 0; ; n++) {
      const zb = n * 400 - (Date.now() - t0); if (zb > 0) await sleep(zb);
      const t = (Date.now() - t0) / 1000; if (t * 1000 > PAUZA) break;
      tiles.push({ buf: await q.screenshot({ type: 'jpeg', quality: 82 }), t });
    }
    await arch(`prelet-k${k}`, tiles);
    s = await stav(q);
    const nadpisOk = s.h1.length === 1 && s.h1[0] === NADPIS[k] || (k === 1 && s.h1.includes(NADPIS[1]));
    /* štítky: až 6 s od stisku (snímkování mohlo trvat méně) */
    let stitkyOk = true, st = s.stitky;
    if (STITKY[k]) { const limit = Date.now() + Math.max(0, 6000 - (Date.now() - t0)); while (Date.now() < limit && !STITKY[k].every(x => st.includes(x))) { await sleep(150); st = (await stav(q)).stitky; } stitkyOk = STITKY[k].every(x => st.includes(x)); }
    const cekan = k === 1 ? '1' : String(k);
    kontrola(s.k === cekan && nadpisOk && +s.pocet === 121 && stitkyOk, `stisk ${k}: data-k=${cekan}, nadpis „${NADPIS[k]}“${STITKY[k] ? ', štítky ' + STITKY[k].join(' + ') : ''}, .mp-pocet 121`, `data-k ${s.k}, nadpis [${s.h1}], počet ${s.pocet}, štítky [${st}], ${tiles.length} snímků`);
  }
  /* šestý stisk: odchod ze snímku (v jednoslajdovém náhledu nesmí nic vyhodit) */
  const pochyb = o2.errs.length;
  await q.keyboard.press('Space'); await sleep(2500);
  kontrola(o2.errs.length === pochyb, 'šestý stisk (odchod ze snímku) nevyhodí chybu', `aktivní: ${(await stav(q)).aktivni}`);
  kontrola(o2.errs.length === 0 && o2.sit.length === 0, 'celý průchod bez chyb konzole a bez sítě mimo file:/data:/blob:', [...o2.errs, ...o2.sit].slice(0, 4).join(' | '));
  await q.close();
}

/* ---------- druhý průchod: měření ?fps=1 bez snímkování ---------- */
if (FPS) {
  const o = await otevri('&fps=1');
  const q = o.page, vysl = [];
  const zpracuj = (jm, radky2) => {
    const r = radky2.map(l => /snímek ([\d.]+) ms \(nejvíc ([\d.]+)\), JS\+volání GL ([\d.]+) ms, GPU ([\d.]+|neměřitelné) ?(ms)?/.exec(l)).filter(Boolean);
    const zas = radky2.filter(l => /zásek/.test(l));
    const a = f => r.length ? r.reduce((s, m) => s + f(m), 0) / r.length : NaN;
    const g = r.filter(m => m[4] !== 'neměřitelné');
    const vl = `${jm}: snímek ${a(m => +m[1]).toFixed(2)} ms průměr, nejhorší ${r.length ? Math.max(...r.map(m => +m[2])).toFixed(1) : '?'} ms, JS ${a(m => +m[3]).toFixed(2)} ms, GPU ${g.length ? (g.reduce((s, m) => s + +m[4], 0) / g.length).toFixed(2) + ' ms (max ' + Math.max(...g.map(m => +m[4])).toFixed(2) + ')' : 'neměřitelné'}, záseků ${zas.length}, vzorků ${r.length}`;
    vysl.push(vl); if (zas.length) vysl.push('   ' + zas.join('\n   '));
  };
  await sleep(PAUZA); zpracuj('k0 (příchod)', o.logy.splice(0));
  for (let k = 1; k <= 5; k++) { await q.keyboard.press('Space'); await sleep(PAUZA); zpracuj(`k${k}`, o.logy.splice(0)); }
  fs.writeFileSync(path.join(OUT, PREF + 'fps.txt'), vysl.join('\n') + '\n');
  log('\nfps (' + path.relative(ROOT, path.join(OUT, PREF + 'fps.txt')) + '):\n' + vysl.join('\n'));
  if (o.errs.length) log('POZOR chyby v průchodu fps: ' + o.errs.slice(0, 3).join(' | '));
  await q.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, PREF + 'prelet-zprava.txt'), radky.join('\n') + '\n');
process.exit(0);
