// Zapeče okolní okluzi (AO) země pro snímek 05 (mapa) SKUTEČNÝM RAY TRACINGEM proti krabicím budov ze scény.
//   node tools/mapa-ao-bake.mjs [--r 2048] [--n 64] [--d 120] [--q 86] [--test] [--nezapisuj] [--vlakna 10]
// Vstup: DECK/data/mapa.js (window.MAPA.budovy = [x, y, plocha, vyska, uhel]) — jen čte.
// Krabice přesně jako maticeBudov() ve scena.js: strana sqrt(max(4, plocha)), výška max(2.5, vyska), střed (x, y),
// ve světě pozice (x, 0, −y) a otočení setFromAxisAngle(Y, −uhel·π/180).
// Pro každý texel volné země: počátek 0,3 m nad zemí, N kosinově vážených stratifikovaných paprsků (rotace podle hashe texelu),
// test paprsek × natočený kvádr (slab test vč. střechy), mřížka budov 20 m s DDA průchodem, max. vzdálenost D;
// zásah ve vzdálenosti t přispěje (1 − t/D)²; AO = 1 − průměr. Texely v půdorysu se doplní z okolní volné země
// (postupná dilatace), pak lehké odšumění 3x3 jen přes volnou zemi. Výstup DECK/mapa3d-src/src/bake/ao.js (atomicky).
// --test: out/test/mapa/ao/ao-cele.png + výřezy 1:1 (fakulta, stadiony, Horní náměstí) a jejich překryvy s obrysy budov.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT_JS = path.join(DECK, 'mapa3d-src/src/bake/ao.js');
const TDIR = path.join(ROOT, 'out/test/mapa/ao');
fs.mkdirSync(TDIR, { recursive: true });
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };

const R = +arg('r', 2048), N = +arg('n', 64), MAXD = +arg('d', 120), Q = +arg('q', 86), S = 12000, OZ = 0.3;
const TEST = !!arg('test', false), NEZAPISUJ = !!arg('nezapisuj', false);
const NV = +arg('vlakna', Math.max(1, os.cpus().length - 2));
const t00 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t00) / 1000).toFixed(1)} s]`, ...a);

/* data */
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(DECK, 'data/mapa.js'), 'utf8'), ctx);
const BUD = ctx.window.MAPA.budovy;
const NB = BUD.length;
const boxes = new Float64Array(new SharedArrayBuffer(NB * 6 * 8));
let maxHall = 0;
for (let i = 0; i < NB; i++) {
  const b = BUD[i], th = -b[4] * Math.PI / 180;
  const pul = Math.sqrt(Math.max(4, b[2])) / 2, H = Math.max(2.5, b[3]);
  boxes.set([b[0], b[1], Math.cos(th), Math.sin(th), pul, H], i * 6);
  if (H > maxHall) maxHall = H;
}
log(`budov ${NB}, max. výška ${maxHall} m`);

/* mřížka 20 m přes čtverec + okraj (budovy mírně přesahují 12 km čtverec) */
const CS = 20, G0 = -6600, GN = Math.ceil(13200 / CS);
const NC = GN * GN;
const cnt = new Int32Array(NC), cellMaxH = new Float32Array(new SharedArrayBuffer(NC * 4));
const rozsah = (i) => {
  const b = i * 6, cx = boxes[b], cy = boxes[b + 1], co = Math.abs(boxes[b + 2]), si = Math.abs(boxes[b + 3]), h = boxes[b + 4];
  const ext = h * (co + si) + 0.01;
  return [Math.max(0, Math.floor((cx - ext - G0) / CS)), Math.min(GN - 1, Math.floor((cx + ext - G0) / CS)),
          Math.max(0, Math.floor((cy - ext - G0) / CS)), Math.min(GN - 1, Math.floor((cy + ext - G0) / CS))];
};
for (let i = 0; i < NB; i++) { const [x0, x1, y0, y1] = rozsah(i); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { cnt[y * GN + x]++; cellMaxH[y * GN + x] = Math.max(cellMaxH[y * GN + x], boxes[i * 6 + 5]); } }
const cellStart = new Int32Array(new SharedArrayBuffer((NC + 1) * 4));
for (let c = 0; c < NC; c++) cellStart[c + 1] = cellStart[c] + cnt[c];
const cellIdx = new Int32Array(new SharedArrayBuffer(cellStart[NC] * 4)), fill = cellStart.slice(0, NC);
for (let i = 0; i < NB; i++) { const [x0, x1, y0, y1] = rozsah(i); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cellIdx[fill[y * GN + x]++] = i; }
/* buňky, kde je do MAXD (+ úhlopříčka buňky) nějaká budova: jinde AO = 1 bez paprsků */
const cellNear = new Uint8Array(new SharedArrayBuffer(NC));
{
  const rr = Math.ceil(MAXD / CS) + 1, tmp = new Uint8Array(NC);
  for (let y = 0; y < GN; y++) { let last = -1e9; for (let x = 0; x < GN; x++) { if (cnt[y * GN + x]) last = x; if (x - last <= rr) tmp[y * GN + x] = 1; } last = 1e9; for (let x = GN - 1; x >= 0; x--) { if (cnt[y * GN + x]) last = x; if (last - x <= rr) tmp[y * GN + x] = 1; } }
  for (let x = 0; x < GN; x++) { let last = -1e9; for (let y = 0; y < GN; y++) { if (tmp[y * GN + x]) last = y; if (y - last <= rr) cellNear[y * GN + x] = 1; } last = 1e9; for (let y = GN - 1; y >= 0; y--) { if (tmp[y * GN + x]) last = y; if (last - y <= rr) cellNear[y * GN + x] = 1; } }
}
log(`mřížka ${GN}x${GN} po ${CS} m, odkazů ${cellStart[NC]}`);

/* ray tracing ve vláknech */
const outSab = new SharedArrayBuffer(R * R * 4), counter = new SharedArrayBuffer(4), stat = new SharedArrayBuffer(NV * 8);
const ao = new Float32Array(outSab);
const tR0 = Date.now();
await Promise.all(Array.from({ length: NV }, (_, id) => new Promise((res, rej) => {
  const w = new Worker(new URL('./mapa-ao-worker.mjs', import.meta.url), { workerData: {
    id, R, S, N, MAXD, OZ, G0, CS, GN, maxHall, boxes: boxes.buffer, cellStart: cellStart.buffer, cellIdx: cellIdx.buffer,
    cellMaxH: cellMaxH.buffer, cellNear: cellNear.buffer, out: outSab, counter, stat } });
  w.on('message', res); w.on('error', rej); w.on('exit', c => c ? rej(new Error('vlákno skončilo ' + c)) : res());
})));
const rays = new Float64Array(stat).reduce((a, b) => a + b, 0);
const tRay = (Date.now() - tR0) / 1000;
log(`ray tracing ${tRay.toFixed(1)} s, ${NV} vláken, ${(rays / 1e6).toFixed(0)} M paprsků (${(rays / tRay / 1e6).toFixed(1)} M/s)`);

/* odšumění 3x3 (Gauss 1-2-1) jen přes volnou zemi; texely bez budov v dosahu (AO = 1 přesně) zůstávají 1 */
const open = new Uint8Array(R * R);
for (let o = 0; o < R * R; o++) open[o] = ao[o] >= 0 ? 1 : 0;
const den = new Float32Array(R * R);
const K = [1, 2, 1];
for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
  const o = j * R + i;
  if (!open[o]) { den[o] = -1; continue; }
  if (ao[o] === 1) { den[o] = 1; continue; }
  let s = 0, w = 0;
  for (let b = -1; b <= 1; b++) { const jj = j + b; if (jj < 0 || jj >= R) continue; for (let a = -1; a <= 1; a++) { const ii = i + a; if (ii < 0 || ii >= R) continue; const q = jj * R + ii; if (!open[q]) continue; const ww = K[a + 1] * K[b + 1]; s += ww * ao[q]; w += ww; } }
  den[o] = s / w;
}
/* doplnění půdorysů z okolí: postupná dilatace (průměr hotových 8 sousedů), dokud něco zbývá */
let fronta = [];
for (let o = 0; o < R * R; o++) if (den[o] < 0) fronta.push(o);
const nPud = fronta.length;
let kola = 0;
while (fronta.length) {
  const nove = [], hodn = [], zbyva = [];
  for (const o of fronta) {
    const j = (o / R) | 0, i = o - j * R; let s = 0, w = 0;
    for (let b = -1; b <= 1; b++) { const jj = j + b; if (jj < 0 || jj >= R) continue; for (let a = -1; a <= 1; a++) { const ii = i + a; if (ii < 0 || ii >= R || (!a && !b)) continue; const v = den[jj * R + ii]; if (v >= 0) { const ww = a && b ? 0.7 : 1; s += v * ww; w += ww; } } }
    if (w > 0) { nove.push(o); hodn.push(s / w); } else zbyva.push(o);
  }
  if (!nove.length) { for (const o of zbyva) den[o] = 1; break; }
  for (let k = 0; k < nove.length; k++) den[nove[k]] = hodn[k];
  fronta = zbyva; kola++;
}
/* vyhlazení výplně: harmonické doplnění (Gauss–Seidel, okraj = volná země pevně) – bez kresby "X" uvnitř půdorysů,
   hladký přechod pro bilineární vzorkování u zdi a menší soubor */
{
  const vnitrek = new Int32Array(nPud); let q = 0;
  for (let o = 0; o < R * R; o++) if (!open[o]) vnitrek[q++] = o;
  const ITER = Math.round(kola * 2.5) + 10;
  for (let it = 0; it < ITER; it++) {
    for (let k = 0; k < q; k++) {
      const o = vnitrek[k], j = (o / R) | 0, i = o - j * R; let s = 0, w = 0;
      if (i > 0) { s += den[o - 1]; w++; } if (i < R - 1) { s += den[o + 1]; w++; }
      if (j > 0) { s += den[o - R]; w++; } if (j < R - 1) { s += den[o + R]; w++; }
      den[o] = s / w;
    }
  }
}
log(`půdorysných texelů ${nPud} (${(100 * nPud / R / R).toFixed(1)} %), doplněno v ${kola} kolech + harmonické vyhlazení`);

/* statistika přes zastavěné okolí (texely volné země, kde AO < 1) */
let mn = 1, sum = 0, n = 0, nNear = 0, sumNear = 0;
for (let o = 0; o < R * R; o++) { if (!open[o]) continue; const v = den[o]; if (v < 1) { n++; sum += v; if (v < mn) mn = v; } }
const g8 = new Uint8Array(R * R);
for (let o = 0; o < R * R; o++) g8[o] = Math.max(0, Math.min(255, Math.round(den[o] * 255)));
log(`AO volné země u budov: min ${mn.toFixed(3)}, průměr ${(sum / n).toFixed(3)} (${n} texelů)`);

/* kódování: nejmenší z WebP lossy / WebP lossless / PNG, který se vejde a nemá viditelné chyby */
const raw = { raw: { width: R, height: R, channels: 1 } };
/* pořadí od nejvěrnějšího: první, který se vejde do 1 MB (vč. base64 a hlavičky) a nemá viditelné chyby, vyhrává */
const LIMIT = 1_000_000;
const PORADI = [
  ['webp-lossless', 'image/webp', s => s.webp({ lossless: true, effort: 6 })],
  ['png', 'image/png', s => s.png({ compressionLevel: 9, palette: false }).toColourspace('b-w')],
  ['webp-nearlossless80', 'image/webp', s => s.webp({ nearLossless: true, quality: 80, effort: 6 })],
  ['webp-nearlossless60', 'image/webp', s => s.webp({ nearLossless: true, quality: 60, effort: 6 })],
  ...[98, 96, 95, 94, 92, 90, 86, 80].map(q => ['webp-q' + q, 'image/webp', s => s.webp({ quality: q, smartSubsample: false, effort: 5 })]),
];
let vyber = null;
for (const [jm, mime, fn] of PORADI) {
  const buf = await fn(sharp(Buffer.from(g8.buffer), raw)).toBuffer();
  const k = { jm, mime, buf, b64: Math.ceil(buf.length / 3) * 4 };
  if (k.b64 + 3000 > LIMIT) { log(`  ${jm}: ${(buf.length / 1024).toFixed(0)} kB (base64 ${(k.b64 / 1024).toFixed(0)} kB) – nevejde se`); continue; }
  const dec = await sharp(buf).extractChannel(0).raw().toBuffer();
  let maxe = 0, se = 0, otevrenaChyba = 0;
  for (let o = 0; o < R * R; o++) { const e = Math.abs(dec[o] - g8[o]); se += e * e; if (e > maxe) maxe = e; if (g8[o] === 255 && dec[o] < 253) otevrenaChyba++; }
  k.rmse = Math.sqrt(se / R / R); k.maxe = maxe; k.otevrena = otevrenaChyba; k.dec = dec;
  log(`  ${jm}: ${(buf.length / 1024).toFixed(0)} kB (base64 ${(k.b64 / 1024).toFixed(0)} kB), RMSE ${k.rmse.toFixed(2)}, max chyba ${maxe}, volná země <253: ${otevrenaChyba}`);
  if (k.rmse < 2 && otevrenaChyba < R * R * 5e-4) { vyber = k; break; }
}
fs.writeFileSync(path.join(TDIR, `ao-${R}-n${N}.png`), await sharp(Buffer.from(g8.buffer), raw).png().toBuffer());
if (!vyber) { log('ŽÁDNÉ kódování se nevejde do 1 MB, ao.js NEZAPISUJI'); process.exit(2); }
log(`vybráno ${vyber.jm}`);

const d0 = new Date(), p2 = v => String(v).padStart(2, '0');
const datum = `${d0.getFullYear()}-${p2(d0.getMonth() + 1)}-${p2(d0.getDate())} ${p2(d0.getHours())}:${p2(d0.getMinutes())}`;
const js = `/* Zapečená okolní okluze (AO) země Olomouce. VYGENEROVÁNO nástrojem tools/mapa-ao-bake.mjs, neupravovat ručně (${datum}).
   Skutečný ray tracing: pro každý texel volné země ${N} kosinově vážených stratifikovaných paprsků z výšky ${OZ} m proti přesným
   natočeným krabicím všech ${NB} budov scény (stejný vzorec jako maticeBudov() ve scena.js), test paprsek × kvádr včetně střech,
   mřížka ${CS} m s DDA průchodem, dosah ${MAXD} m, zásah ve vzdálenosti t přispěje (1 − t/${MAXD})². Půdorysy doplněny z okolní země,
   lehké odšumění 3x3 jen přes volnou zemi. Rozlišení ${R} x ${R} px na čtverci ${S} m (${(S / R).toFixed(2)} m/px), ${vyber.jm}.
   Obrázek je mapa sever nahoře: řádek 0 = sever (y = +AO_S/2), sloupec 0 = západ (x = −AO_S/2); 255 = volné nebe, 0 = plně zastíněno.
   Vzorkování: uv = (x / AO_S + 0.5, y / AO_S + 0.5), textura s flipY = true. Ray tracing trval ${tRay.toFixed(0)} s (${(rays / 1e6).toFixed(0)} M paprsků). */
export const AO_ZEM = 'data:${vyber.mime};base64,${vyber.buf.toString('base64')}';
export const AO_S = ${S};
export const AO_R = ${R};
export const AO_HOTOVO = true;
`;
fs.writeFileSync(path.join(TDIR, `ao-${R}-n${N}.js`), js);
if (!NEZAPISUJ) {
  const tmp = OUT_JS + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, js); fs.renameSync(tmp, OUT_JS);
  log(`zapsáno ${path.relative(ROOT, OUT_JS)} (${(js.length / 1024).toFixed(0)} kB)`);
} else log('--nezapisuj: jen ' + path.relative(ROOT, path.join(TDIR, `ao-${R}-n${N}.js`)));

/* testovací obrázky */
if (TEST) {
  const png = (buf) => sharp(buf, raw);
  await png(Buffer.from(vyber.dec)).resize(Math.min(R, 2048), Math.min(R, 2048), { kernel: 'lanczos3' }).png().toFile(path.join(TDIR, 'ao-cele.png'));
  const mista = [['fakulta', 876, -257], ['stadiony', -276, 692], ['namesti', 0, 0]];
  const W = 1024, mpp = S / R;
  for (const [jm, mx, my] of mista) {
    const cx = Math.round((mx + S / 2) / mpp), cy = Math.round((S / 2 - my) / mpp);
    const left = Math.max(0, Math.min(R - W, cx - W / 2)), top = Math.max(0, Math.min(R - W, cy - W / 2));
    const crop = await png(Buffer.from(vyber.dec)).extract({ left, top, width: W, height: W }).png().toBuffer();
    fs.writeFileSync(path.join(TDIR, `ao-${jm}.png`), crop);
    /* obrysy budov z téhož vzorce: rohy = střed + lx·ex + lz·ez, ex = (cos, sin), ez = (sin, −cos) v datech (x, y) */
    let pol = '';
    for (let i = 0; i < NB; i++) {
      const b = i * 6, X = boxes[b], Y = boxes[b + 1], co = boxes[b + 2], si = boxes[b + 3], h = boxes[b + 4];
      const pxc = (X + S / 2) / mpp - left, pyc = (S / 2 - Y) / mpp - top;
      if (pxc < -60 || pyc < -60 || pxc > W + 60 || pyc > W + 60) continue;
      const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => {
        const x = X + h * (a * co + c * si), y = Y + h * (a * si - c * co);
        return `${((x + S / 2) / mpp - left).toFixed(2)},${((S / 2 - y) / mpp - top).toFixed(2)}`;
      });
      pol += `<polygon points="${pts.join(' ')}"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><g fill="none" stroke="#ff2a6d" stroke-width="0.8" opacity="0.9">${pol}</g>`
      + `<circle cx="${cx - left}" cy="${cy - top}" r="6" fill="none" stroke="#00e5ff" stroke-width="1.5"/>`
      + `<text x="8" y="20" font-family="monospace" font-size="14" fill="#00e5ff">${jm} [${mx}, ${my}]  ${mpp.toFixed(2)} m/px  sever nahoře</text></svg>`;
    await sharp(crop).toColourspace('srgb').ensureAlpha().composite([{ input: Buffer.from(svg) }]).png().toFile(path.join(TDIR, `ao-${jm}-obrysy.png`));
  }
  log('testovací obrázky v ' + path.relative(ROOT, TDIR));
}
log('hotovo');
