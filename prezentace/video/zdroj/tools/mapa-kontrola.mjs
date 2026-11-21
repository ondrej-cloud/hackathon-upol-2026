// Kontrola smlouvy snímku 05 (mapa): PASS/FAIL po bodech a) až j), zpráva do out/test/mapa/kontrola/<pref>zprava.txt
//   node tools/mapa-kontrola.mjs [--pref zaklad-] [--jen a,b,f] [--nahled nahled-05.html] [--q "&klid=1"] [--bez-rychlosti]
// Bez --pref píše zprava.txt. Otevírá z file://. Nic nepřepisuje kromě výstupů v out/test/mapa/kontrola/.
//   a) text a atributy sekce beze změny proti _puvodni-05-mapa.html, poznámky jsou JSON pole, spoken věty zachované
//   b) žádné chyby/varování konzole a žádná síť mimo file:/data:/blob: ve 13 stavech (a obraz není černý)
//   c) prefers-reduced-motion: kroky 0, 3, 4, 5 statický celý obraz bez chyb
//   d) bez WebGL: třída mp-bez-3d, text „Mapa potřebuje WebGL.“ viditelný, bez chyb
//   e) ?vypni=post ve všech stavech bez chyb
//   f) poctivost dat: svítivost plátna ve kroku 3 v hodinách 17 > 19,5 > 22,5 > 3 a 7,5 (lampy zhasnuté) je nejtmavší
//   g) myš: najetí ukáže .mp-najeti.je, klik .mp-odecet.je, kolečko mění pohled, tažení osy času mění .mp-hodiny
//   h) tisk: window.deck.tisk() a page.pdf bez chyb
//   i) výkon z ?fps=1 ve stavech k3-2230, k4-fakulta, k5-stadion: snímek <= 17 ms, GPU <= 6 ms
//   j) velikost bundlu a žádný nový soubor v DECK/js oproti js-pred.txt
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/mapa/kontrola'); fs.mkdirSync(OUT, { recursive: true });
const PREF = String(arg('pref', '')), JEN = arg('jen', null) ? String(arg('jen')).split(',') : null, EXTRA = String(arg('q', '&klid=1'));
const NAHLED = String(arg('nahled', 'nahled-05.html'));
const BASE = pathToFileURL(path.join(DECK, NAHLED)).href;
const chce = k => !JEN || JEN.includes(k);
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* jméno, hash kroku, parametry, čekání v ms (stejné stavy jako tools/mapa-shot.mjs) */
const STAVY = [
  ['k0-senzory', '1', '', 3500], ['k1-merene', '1.1', '', 3500], ['k2-model', '1.2', '', 3500],
  ['k3-1700', '1.3', '&hodina=17', 3000], ['k3-1930', '1.3', '&hodina=19.5', 3000], ['k3-2230', '1.3', '&hodina=22.5', 3000],
  ['k3-0300', '1.3', '&hodina=3', 3000], ['k3-0730', '1.3', '&hodina=7.5', 3000],
  ['k4-fakulta', '1.4', '', 3500], ['k5-stadion', '1.5', '', 4500],
  ['k3-vyber', '1.3', '&hodina=20&vyber=150', 3000], ['pohled-bez', '1.4', '&pohled=bez', 3000], ['pohled-celek', '1.3', '&pohled=celek&hodina=21', 3000],
];
/* hlášky konzole, které nejsou chybou stránky, ale ovladače/headless prostředí (vypisují se zvlášť jako POZNÁMKA) */
const IGNORUJ = /GPU stall due to ReadPixels|Automatic fallback to software WebGL|swiftshader/i;

const radky = [], vysledky = [];
const log = s => { console.log(s); radky.push(s); };
function vys(klic, ok, nazev, detail = '') { vysledky.push({ klic, ok }); log(`${ok === null ? 'INFO' : ok ? 'PASS' : 'FAIL'}  ${klic}) ${nazev}${detail ? ' · ' + detail : ''}`); }
const kratce = a => a.length ? a.slice(0, 3).join(' | ') + (a.length > 3 ? ` (+${a.length - 3})` : '') : '';

const browser = await launch({ w: 1920, h: 1080 });

/* otevře stránku s lapáním chyb a sítě */
async function novaStranka(pred) {
  const page = await browser.newPage();
  const o = { errs: [], poznamky: [], sit: [], logy: [] };
  page.on('console', m => {
    const t = m.text(), ty = m.type();
    if (ty === 'error' || ty === 'warn' || ty === 'warning') { if (IGNORUJ.test(t)) o.poznamky.push(t.slice(0, 160)); else o.errs.push(`${ty}: ${t.slice(0, 260)}`); }
    else if (/^mapa:/.test(t)) o.logy.push(t);
  });
  page.on('pageerror', e => o.errs.push('výjimka: ' + String(e).slice(0, 400)));
  page.on('requestfailed', r => { if (!/^(data|blob):/.test(r.url())) o.errs.push('požadavek selhal: ' + r.url().slice(0, 160)); });
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about|chrome):/.test(u)) o.sit.push(u.slice(0, 160)); });
  if (pred) await pred(page);
  o.page = page; return o;
}
const url = (q, hash) => BASE + '?snimek=1' + q + EXTRA + '#' + hash;
async function jdi(o, q, hash, ms) { await o.page.goto('about:blank'); await o.page.goto(url(q, hash), { waitUntil: 'load' }); await sleep(ms); }
async function svitivost(buf, oblast) {       /* průměrná svítivost 0–255 (volitelně jen výřez {left,top,width,height}) */
  let im = sharp(buf).removeAlpha(); if (oblast) im = im.extract(oblast);
  const { data } = await im.raw().toBuffer({ resolveWithObject: true });
  let s = 0; const n = data.length / 3;
  for (let i = 0; i < n; i++) s += 0.2126 * data[i * 3] + 0.7152 * data[i * 3 + 1] + 0.0722 * data[i * 3 + 2];
  return s / n;
}
const STRED = { left: 300, top: 300, width: 1300, height: 500 };      /* střed plátna: mimo nadpis, odečet a posuvník času */
const stavy = {};            /* výsledky b): { jm: {lum, strLum, errs} } */

/* ============================================================ a) text a atributy ============================================================ */
if (chce('a')) {
  const nova = fs.readFileSync(path.join(DECK, 'slajdy/05-mapa.html'), 'utf8').replace(/\r\n/g, '\n');
  const puv = fs.readFileSync(path.join(ROOT, 'out/test/mapa/_puvodni-05-mapa.html'), 'utf8').replace(/\r\n/g, '\n');
  const sekce = h => { const m = /<section[\s\S]*<\/section>/.exec(h); return m ? m[0] : ''; };
  const bezSkriptu = h => sekce(h).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const text = h => bezSkriptu(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const znacky = h => bezSkriptu(h).replace(/\s+/g, ' ').trim();
  vys('a', text(nova) === text(puv) && text(nova).length > 100, 'text sekce shodný s _puvodni-05-mapa.html', `${text(nova).length} znaků`);
  vys('a', znacky(nova) === znacky(puv), 'značky, třídy a atributy sekce shodné (bez skriptu a komentářů)');
  const hl = /<section[^>]*>/.exec(nova); const h = hl ? hl[0] : '';
  vys('a', /id="s-mapa"/.test(h) && /data-kroky="5"/.test(h) && /data-sal="0"/.test(h), 'id=s-mapa, data-kroky=5, data-sal=0', h.slice(0, 120));
  const sk = /<script type="application\/json" class="poznamky-data">([\s\S]*?)<\/script>/.exec(nova), skp = /<script type="application\/json" class="poznamky-data">([\s\S]*?)<\/script>/.exec(puv);
  let N = null, P = null;
  try { N = JSON.parse(sk[1]); P = JSON.parse(skp[1]); } catch (e) { /* níže */ }
  vys('a', Array.isArray(N) && N.every(x => typeof x === 'string'), 'poznámky = JSON pole řetězců', N ? `${N.length} řádků` : 'nejde JSON.parse');
  vys('a', !!N && N.some(x => /^\[sál\] 0 %/.test(x)), 'poznámky obsahují řádek „[sál] 0 %“');
  if (N && P) {
    const veta = a => a.map(x => (x.match(/„[^“]*“/g) || []).join(' ')).join('\n');
    vys('a', veta(N) === veta(P), 'všechny mluvené věty („…“) v poznámkách zachované beze změny a ve stejném pořadí');
    const pred = a => a.map(x => /^\[[^\]]+\]/.test(x) ? x.match(/^\[[^\]]+\]/)[0] : x.split(' ')[0]);
    vys('a', N.length === P.length && pred(N).join('|') === pred(P).join('|'), 'stejný počet a pořadí řádků poznámek (značky [sál], [mezerník], Myš, Zdroje)', `${P.length} → ${N.length}`);
    vys('a', N[0] === P[0] && N[N.length - 1] === P[P.length - 1], 'první (čas) a poslední (zdroje) řádek poznámek beze změny');
    const zm = N.map((x, i) => x === P[i] ? null : i).filter(i => i !== null);
    log(`      změněné řádky poznámek: ${zm.length ? zm.join(', ') : 'žádné'}`);
  }
  const css = fs.readFileSync(path.join(DECK, 'css/s05-mapa.css'), 'utf8').replace(/\r\n/g, '\n'), cssP = fs.readFileSync(path.join(ROOT, 'out/test/mapa/_puvodni-s05-mapa.css'), 'utf8').replace(/\r\n/g, '\n');
  vys('a', null, 'css/s05-mapa.css', css === cssP ? 'beze změny proti originálu' : 'LIŠÍ SE od originálu (zkontrolovat, zda změna byla nutná)');
}

/* ============================================================ b) konzole a síť ve 13 stavech ============================================================ */
if (chce('b') || chce('f')) {
  const o = await novaStranka();
  const dir = path.join(OUT, PREF + 'stavy'); fs.mkdirSync(dir, { recursive: true });
  for (const [jm, hash, q, ms] of STAVY) {
    o.errs.length = 0; o.sit.length = 0;
    await jdi(o, q, hash, ms);
    const buf = await o.page.screenshot(); fs.writeFileSync(path.join(dir, jm + '.png'), buf);
    stavy[jm] = { lum: await svitivost(buf), strLum: await svitivost(buf, STRED), errs: [...o.errs], sit: [...o.sit] };
  }
  if (o.poznamky.length) log(`POZNÁMKA  ovladač hlásí (ignorováno): ${[...new Set(o.poznamky)].slice(0, 2).join(' | ')}`);
  await o.page.close();
  if (chce('b')) {
    const spatne = Object.entries(stavy).filter(([, s]) => s.errs.length || s.sit.length);
    vys('b', spatne.length === 0, 'žádné chyby ani varování konzole a žádná síť mimo file:/data:/blob: ve 13 stavech', spatne.map(([jm, s]) => `${jm}: ${kratce([...s.errs, ...s.sit.map(u => 'síť ' + u)])}`).join(' ;; '));
    const cerne = Object.entries(stavy).filter(([, s]) => s.lum < 3);
    vys('b', cerne.length === 0, 'žádný stav není černý (svítivost obrazu >= 3)', Object.entries(stavy).map(([jm, s]) => `${jm}=${s.lum.toFixed(1)}`).join(' '));
  }
}

/* ============================================================ c) prefers-reduced-motion ============================================================ */
if (chce('c')) {
  const o = await novaStranka(async p => { await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); });
  const kroky = [['red-k0', '1', 0], ['red-k3', '1.3', 3], ['red-k4', '1.4', 4], ['red-k5', '1.5', 5]];
  const popisy = [];
  for (const [jm, hash, k] of kroky) {
    o.errs.length = 0; o.sit.length = 0;
    await jdi(o, '', hash, 3500);
    const buf = await o.page.screenshot(); fs.writeFileSync(path.join(OUT, PREF + jm + '.png'), buf);
    const lum = await svitivost(buf), lumSt = await svitivost(buf, STRED);
    const dopl = await o.page.evaluate(() => {
      const s = document.getElementById('s-mapa');
      const je = [...s.querySelectorAll('.mp-stitek.je')].map(e => e.textContent);
      return { k: s.dataset.k, hotovo: s.classList.contains('mp-hotovo'), bez3d: s.classList.contains('mp-bez-3d'), je, platno: !!s.querySelector('canvas.mp-platno') };
    });
    const chybi = k === 4 ? ['Přírodovědecká fakulta', 'senzor'].filter(t => !dopl.je.includes(t)) : k === 5 ? ['Zimní stadion', 'Andrův stadion'].filter(t => !dopl.je.includes(t)) : [];
    const ok = !o.errs.length && !o.sit.length && lum > 3 && dopl.platno && dopl.hotovo && !dopl.bez3d && !chybi.length;
    vys('c', ok, `reduced-motion krok ${k}: kompletní statický obraz`, `lum ${lum.toFixed(1)} střed ${lumSt.toFixed(1)} štítky [${dopl.je.join(', ')}]${chybi.length ? ' CHYBÍ ' + chybi.join(',') : ''} ${kratce(o.errs)}`);
    popisy.push({ jm, buf });
  }
  await o.page.close();
  /* kontaktní arch */
  const tw = 960, th = 540, comps = [];
  for (let i = 0; i < popisy.length; i++) {
    comps.push({ input: await sharp(popisy[i].buf).resize(tw, th).toBuffer(), left: (i % 2) * tw, top: Math.floor(i / 2) * th });
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="24"><rect width="260" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">${popisy[i].jm}</text></svg>`), left: (i % 2) * tw, top: Math.floor(i / 2) * th });
  }
  await sharp({ create: { width: tw * 2, height: th * 2, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(OUT, PREF + 'reduced-motion.jpg'));
}

/* ============================================================ d) bez WebGL ============================================================ */
if (chce('d')) {
  const o = await novaStranka(async p => {
    await p.evaluateOnNewDocument(() => {
      const g = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(String(t))) return null; return g.call(this, t, ...a); };
    });
  });
  await jdi(o, '', '1', 3500);
  const r = await o.page.evaluate(() => {
    const s = document.getElementById('s-mapa'), sc = s.querySelector('.mp-scena');
    const ps = getComputedStyle(sc, '::after');
    return { trida: s.classList.contains('mp-bez-3d'), obsah: ps.content, opac: getComputedStyle(sc).opacity, platno: !!s.querySelector('canvas.mp-platno'), h1: [...s.querySelectorAll('h1.je')].map(e => e.textContent) };
  });
  fs.writeFileSync(path.join(OUT, PREF + 'bez-webgl.png'), await o.page.screenshot());
  vys('d', r.trida && /Mapa potřebuje WebGL\./.test(r.obsah) && r.opac === '1' && !r.platno && !o.errs.length && !o.sit.length, 'bez WebGL: třída mp-bez-3d, text „Mapa potřebuje WebGL.“ viditelný, bez chyb', `třída ${r.trida}, obsah ${r.obsah}, opacity ${r.opac}, plátno ${r.platno}, nadpis [${r.h1}] ${kratce(o.errs)}`);
  await o.page.close();
}

/* ============================================================ e) ?vypni=post ============================================================ */
if (chce('e')) {
  const o = await novaStranka();
  const spatne = [], lumy = [];
  for (const [jm, hash, q, ms] of STAVY) {
    o.errs.length = 0; o.sit.length = 0;
    await jdi(o, q + '&vypni=post', hash, Math.min(ms, 3000));
    const buf = await o.page.screenshot(); const lum = await svitivost(buf); lumy.push(`${jm}=${lum.toFixed(1)}`);
    if (jm === 'k4-fakulta' || jm === 'k5-stadion') fs.writeFileSync(path.join(OUT, PREF + 'vypni-post-' + jm + '.png'), buf);
    if (o.errs.length || o.sit.length || lum < 3) spatne.push(`${jm}: ${kratce([...o.errs, ...o.sit])}${lum < 3 ? ' ČERNÝ' : ''}`);
  }
  vys('e', spatne.length === 0, '?vypni=post ve všech 13 stavech bez chyb a ne černý (stará přímá cesta)', spatne.join(' ;; ') || lumy.join(' '));
  await o.page.close();
}

/* ============================================================ f) poctivost dat ============================================================ */
if (chce('f')) {
  const L = h => stavy['k3-' + h].strLum;
  const [a, b, c, d, e] = ['1700', '1930', '2230', '0300', '0730'].map(L);
  const ok = a > b && b > c && c > d && e < Math.min(a, b, c, d);
  vys('f', ok, 'krok 3: svítivost středu 17:00 > 19:30 > 22:30 > 3:00 a 7:30 (lampy zhasnuté) je nejtmavší', `17=${a.toFixed(2)} 19,5=${b.toFixed(2)} 22,5=${c.toFixed(2)} 3=${d.toFixed(2)} 7,5=${e.toFixed(2)}`);
}

/* ============================================================ g) myš ============================================================ */
if (chce('g')) {
  const o = await novaStranka();
  await jdi(o, '', '1.2', 6500);        /* po dojezdu přeletu */
  const p = o.page;
  let zasah = null;
  for (let y = 330; y <= 820 && !zasah; y += 28) for (let x = 300; x <= 1500 && !zasah; x += 30) {
    await p.mouse.move(x, y); await sleep(45);
    if (await p.evaluate(() => document.querySelector('.mp-najeti').classList.contains('je'))) zasah = { x, y };
  }
  const najeti = zasah ? await p.evaluate(() => document.querySelector('.mp-najeti').textContent) : '';
  vys('g', !!zasah, 'najetí na ulici v kroku 2 ukáže .mp-najeti.je', zasah ? `(${zasah.x},${zasah.y}) „${najeti.slice(0, 60)}“` : 'žádná ulice nenalezena v mřížce');
  if (zasah) {
    await p.mouse.click(zasah.x, zasah.y); await sleep(900);
    const od = await p.evaluate(() => ({ el: document.querySelector('.mp-odecet').classList.contains('je'), sekce: document.getElementById('s-mapa').classList.contains('mp-odecet-je'), text: document.querySelector('.mp-odecet').textContent.slice(0, 60) }));
    vys('g', od.el && od.sekce, 'klik na ulici ukáže .mp-odecet.je', `„${od.text}“`);
    await sleep(1800);
    fs.writeFileSync(path.join(OUT, PREF + 'mys-klik.png'), await p.screenshot());
  }
  /* kolečko: porovnání rozdílu snímků s kontrolním (pohyb bez kolečka) */
  await jdi(o, '', '1.2', 7000);        /* nejdřív dojet přelet kroku (4,5 s), ať kontrola neměří jeho dojezd */
  const male = async X => sharp(X).removeAlpha().resize(64, 36, { kernel: 'cubic' }).greyscale().raw().toBuffer();     /* hrubý obraz: pomalé plynutí kamery se vyruší, přiblížení ne */
  const rozd = async (A, B) => { const a = await male(A), b = await male(B); let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
  const A = await p.screenshot(); await sleep(300); const B = await p.screenshot();
  await p.mouse.move(960, 560); await p.mouse.wheel({ deltaY: -700 }); await sleep(700); const C = await p.screenshot();
  const kontrola = await rozd(A, B), kolecko = await rozd(B, C);
  vys('g', kolecko > Math.max(3, kontrola * 2.5), 'kolečko mění pohled (rozdíl snímků výrazně větší než bez kolečka)', `kontrola ${kontrola.toFixed(2)}, po kolečku ${kolecko.toFixed(2)}`);
  fs.writeFileSync(path.join(OUT, PREF + 'mys-kolecko.png'), C);
  /* táhnutí osy času v kroku 3 */
  await jdi(o, '', '1.3', 2500);
  const rc = await p.evaluate(() => { const r = document.querySelector('.mp-osa').getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, w: r.width }; });
  const t0 = await p.evaluate(() => document.querySelector('.mp-hodiny').textContent);
  await p.mouse.move(rc.x + rc.w * 0.1, rc.y); await p.mouse.down(); await p.mouse.move(rc.x + rc.w * 0.2, rc.y, { steps: 4 }); await p.mouse.move(rc.x + rc.w * 0.3, rc.y, { steps: 4 }); await p.mouse.up();
  await sleep(300);
  const t1 = await p.evaluate(() => document.querySelector('.mp-hodiny').textContent); await sleep(900);
  const t2 = await p.evaluate(() => document.querySelector('.mp-hodiny').textContent);
  const m = /(\d+)\D(\d+)/.exec(t1), min = m ? +m[1] * 60 + +m[2] : -1, cil = 20 * 60 + 48;
  vys('g', t1 !== t0 && t1 === t2 && Math.abs(min - cil) <= 8, 'tažení osy času změní .mp-hodiny a hodina zůstane stát (cíl cca 20:48)', `před „${t0}“, po tažení „${t1}“, o 0,9 s později „${t2}“`);
  fs.writeFileSync(path.join(OUT, PREF + 'mys-osa.png'), await p.screenshot());
  vys('g', !o.errs.length && !o.sit.length, 'myš: bez chyb konzole', kratce(o.errs));
  await p.close();
}

/* ============================================================ h) tisk ============================================================ */
if (chce('h')) {
  const o = await novaStranka();
  await jdi(o, '', '1.5', 3500);
  let tiskOk = false, zprava = '';
  try { tiskOk = await o.page.evaluate(() => { if (!window.deck || !window.deck.tisk) return false; window.deck.tisk(); return true; }); zprava = tiskOk ? 'window.deck.tisk() zavoláno' : 'window.deck.tisk neexistuje'; } catch (e) { zprava = 'výjimka ' + e; }
  await sleep(1200);
  fs.writeFileSync(path.join(OUT, PREF + 'tisk.png'), await o.page.screenshot());
  let pdfOk = false;
  try { const pdf = await o.page.pdf({ width: '1920px', height: '1080px', printBackground: true, timeout: 60000 }); fs.writeFileSync(path.join(OUT, PREF + 'tisk.pdf'), pdf); pdfOk = pdf.length > 1000; zprava += `, PDF ${(pdf.length / 1024).toFixed(0)} kB`; } catch (e) { zprava += ', page.pdf selhalo: ' + String(e).slice(0, 120); }
  vys('h', tiskOk && !o.errs.length && !o.sit.length, 'tisk: window.deck.tisk() bez chyb', `${zprava} ${kratce(o.errs)}`);
  vys('h', pdfOk, 'tisk: page.pdf vytvoří PDF');
  await o.page.close();
}

/* ============================================================ i) výkon ============================================================ */
if (chce('i') && !arg('bez-rychlosti', false)) {
  const o = await novaStranka();
  const tab = [];
  for (const jm of ['k3-2230', 'k4-fakulta', 'k5-stadion']) {
    const [, hash, q] = STAVY.find(s => s[0] === jm);
    o.logy.length = 0; o.errs.length = 0;
    await o.page.goto('about:blank'); await o.page.goto(BASE + '?snimek=1&fps=1' + q + EXTRA + '#' + hash, { waitUntil: 'load' });
    await sleep(12500);
    const r = o.logy.map(l => /snímek ([\d.]+) ms \(nejvíc ([\d.]+)\), JS\+volání GL ([\d.]+) ms, GPU ([\d.]+|neměřitelné)/.exec(l)).filter(Boolean).slice(1);   /* první řádek je rozběh */
    const zas = o.logy.filter(l => /zásek/.test(l)).length;
    const prum = f => r.length ? r.reduce((s, m) => s + f(m), 0) / r.length : NaN;
    const sn = prum(m => +m[1]), max = Math.max(...r.map(m => +m[2])), js = prum(m => +m[3]);
    const gp = r.filter(m => m[4] !== 'neměřitelné'), gpu = gp.length ? gp.reduce((s, m) => s + +m[4], 0) / gp.length : NaN, gpuMax = gp.length ? Math.max(...gp.map(m => +m[4])) : NaN;
    tab.push({ jm, sn, max, js, gpu, gpuMax, zas, n: r.length });
    vys('i', r.length >= 1 && sn <= 17.05 && (isNaN(gpu) || gpu <= 6), `výkon ${jm}: snímek <= 17 ms a GPU <= 6 ms`, `snímek ${sn.toFixed(1)} ms (nejhorší ${max.toFixed(1)}), JS ${js.toFixed(2)} ms, GPU ${isNaN(gpu) ? 'neměřitelné' : gpu.toFixed(2) + ' ms (max ' + gpuMax.toFixed(2) + ')'}, záseků ${zas}, ${r.length} vzorků`);
  }
  await o.page.close();
  fs.writeFileSync(path.join(OUT, PREF + 'kontrola-fps.txt'), tab.map(t => `${t.jm}: snímek ${t.sn.toFixed(2)} ms, nejhorší ${t.max.toFixed(1)} ms, JS ${t.js.toFixed(2)} ms, GPU ${t.gpu.toFixed(2)} ms (max ${t.gpuMax.toFixed(2)}), záseků ${t.zas}, vzorků ${t.n}`).join('\n') + '\n');
}

/* ============================================================ j) bundle a soubory ============================================================ */
if (chce('j')) {
  const f = path.join(DECK, 'js/s05-mapa.js'), kB = fs.statSync(f).size / 1024;
  vys('j', kB < 12 * 1024, 'velikost js/s05-mapa.js do 12 MB (čekáno cca 6 MB)', `${(kB / 1024).toFixed(2)} MB`);
  const pred = fs.readFileSync(path.join(OUT, 'js-pred.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const ted = fs.readdirSync(path.join(DECK, 'js'));
  const nove = ted.filter(x => !pred.includes(x)), chybi = pred.filter(x => !ted.includes(x));
  vys('j', !nove.length && !chybi.length, 'v DECK/js není nový ani chybějící soubor oproti js-pred.txt', `${ted.length} souborů${nove.length ? ', nové: ' + nove.join(',') : ''}${chybi.length ? ', chybí: ' + chybi.join(',') : ''}`);
}

await browser.close();
const fail = vysledky.filter(v => v.ok === false), pass = vysledky.filter(v => v.ok === true);
log(`\nSOUHRN: ${pass.length} PASS, ${fail.length} FAIL${fail.length ? ' (' + [...new Set(fail.map(v => v.klic))].join(',') + ')' : ''} · bundle ${(fs.statSync(path.join(DECK, 'js/s05-mapa.js')).size / 1024 / 1024).toFixed(2)} MB · ${new Date().toTimeString().slice(0, 8)}`);
fs.writeFileSync(path.join(OUT, PREF + 'zprava.txt'), radky.join('\n') + '\n');
process.exit(0);
