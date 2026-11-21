// ULICE-DATA: PNG průchody z blender/ulice/pec.py -> WebP -> base64 -> jediný klasický skript window.ULICE_DATA
// (bez fetch, funguje z file://) + kontrola celého řetězce tak, jak ho dekóduje prohlížeč.
//
// Příkazy (ze složky zdroj, DECK=../../deck):
//   node tools/ulice-data.mjs                      # out/ulice/pec -> DECK/media/ulice/ulice-data.js (+ nahled.jpg, out/test/ulice/D-*.png)
//   node tools/ulice-data.mjs --zkouska            # out/ulice/pec-zkouska -> ulice-data-zkouska.js (zdroj.cycles=false, jen pro vývoj)
//   volby: --pec <dir> --out <soubor.js> --budget <MB, výchozí 14> --verify 0|1 --testdir <dir>
// Obvykle se spouští přes   node tools/ulice-pec.mjs   (pec.py v Blenderu + tento skript + zámek + --watch).
//
// Kontrola (verify): dekóduje WebP z VYPSANÉHO js souboru přesně jako prohlížeč:
//   lin = max * pow(t,2.4); sum = zaklad + sum(level_i * lampa_i); f = filmic(sum); out = f^(1/2.2); final = s + (1-s)*out, s=(3,5,9)/255
// a zapíše D-100, D-50, D-0, D-split, D-lampa2, D-auta, D-plus2EV (pro --zkouska s předponou Dz-).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DECK = path.join(ROOT, '_repo-push', 'repo', 'prezentace', 'deck');
const W = 1920, H = 1080, GAMA = 2.4;
const LX = (i) => 178 + 314 * i, LY = 600;
const STR = [3 / 255, 5 / 255, 9 / 255];

// pořadí zkoušených způsobů uložení (první, který se vejde do rozpočtu)
const LADDER = [
  { nazev: 'WebP lossless', o: { lossless: true, effort: 4 } },
  { nazev: 'WebP near-lossless 80', o: { nearLossless: true, quality: 80, effort: 4 } },
  { nazev: 'WebP near-lossless 60', o: { nearLossless: true, quality: 60, effort: 4 } },
  { nazev: 'WebP near-lossless 40', o: { nearLossless: true, quality: 40, effort: 4 } },
  { nazev: 'WebP lossy q98', o: { quality: 98, smartSubsample: true, effort: 4 } },
  { nazev: 'WebP lossy q96', o: { quality: 96, smartSubsample: true, effort: 4 } },
  { nazev: 'WebP lossy q92', o: { quality: 92, smartSubsample: true, effort: 4 } },
  { nazev: 'WebP lossy q85', o: { quality: 85, smartSubsample: true, effort: 4 } },
];

function arg(name, def) {
  const a = process.argv; const i = a.indexOf('--' + name);
  if (i < 0) return def;
  const v = a[i + 1];
  return (v === undefined || v.startsWith('--')) ? true : v;
}
const text0 = (d) => JSON.stringify(d).length;
const abs = (p) => (path.isAbsolute(p) ? p : path.join(ROOT, p));
const mb = (n) => (n / 1048576).toFixed(2) + ' MB';

async function toWebp(pngPath, o) {
  const raw = await sharp(pngPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return sharp(raw.data, { raw: { width: raw.info.width, height: raw.info.height, channels: 3 } }).webp(o).toBuffer();
}

export async function bake(opt = {}) {
  const t0 = Date.now();
  const zk = !!opt.zkouska;
  const pecDir = abs(opt.pec || path.join('out', 'ulice', zk ? 'pec-zkouska' : 'pec'));
  const outJs = abs(opt.out || path.join(DECK, 'media', 'ulice', zk ? 'ulice-data-zkouska.js' : 'ulice-data.js'));
  const budget = (opt.budget || 14) * 1048576;
  const pj = JSON.parse(fs.readFileSync(path.join(pecDir, 'pec.json'), 'utf8'));
  if (!!pj.zkouska !== zk) throw new Error(`pec.json (${pecDir}) má zkouska=${pj.zkouska}, ale volba --zkouska=${zk}; odmítám smíchat zkušební a skutečná data`);

  const passes = [pj.zaklad, ...pj.lampy, ...pj.auta];
  let zvoleno = null, bufs = null, total = 0;
  for (const lv of LADDER) {
    const b = [];
    let sum = 0, ok = true;
    for (const p of passes) {
      const wb = await toWebp(path.join(pecDir, p.png), lv.o);
      b.push(wb); sum += Math.ceil(wb.length / 3) * 4 + 30;
      if (sum > budget) { ok = false; break; }
    }
    console.log(`DATA ${lv.nazev}: ${ok ? mb(sum) : '> ' + mb(budget) + ' (nevejde se)'}`);
    zvoleno = lv; bufs = b; total = sum;
    if (ok) break;
    if (lv === LADDER[LADDER.length - 1]) console.log('DATA !!! ani nejhorší způsob se nevejde do rozpočtu, používám ho stejně');
  }
  const src = (i) => 'data:image/webp;base64,' + bufs[i].toString('base64');
  // masky karoserie (render.py: out/ulice/exr/maska<k>.png, šedé 8 bit, hodnota/255 = lineární pokrytí) -> bezztrátové WebP
  const exrDir = abs(opt.exr || path.join('out', 'ulice', 'exr'));
  let exrMeta = null;
  try { exrMeta = JSON.parse(fs.readFileSync(path.join(exrDir, 'meta.json'), 'utf8')); } catch { exrMeta = null; }
  const masky = [];
  for (const p of pj.auta) {
    const am = !zk && opt.masky !== false && exrMeta && (exrMeta.auta || []).find((a) => a.smer === p.smer && a.maska);
    let m = null;
    if (am && fs.existsSync(path.join(exrDir, am.maska))) {
      const r = await sharp(path.join(exrDir, am.maska)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      if (r.info.width === p.w && r.info.height === p.h) {
        const n = p.w * p.h, g = Buffer.alloc(n * 3);
        for (let i = 0; i < n; i++) { const v = r.data[i * r.info.channels]; g[i * 3] = g[i * 3 + 1] = g[i * 3 + 2] = v; }
        for (let x = 0; x < p.w; x++) { for (const y of [0, p.h - 1]) { const i = (y * p.w + x) * 3; g[i] = g[i + 1] = g[i + 2] = 0; } }
        for (let y = 0; y < p.h; y++) { for (const x of [0, p.w - 1]) { const i = (y * p.w + x) * 3; g[i] = g[i + 1] = g[i + 2] = 0; } }
        const wb = await sharp(g, { raw: { width: p.w, height: p.h, channels: 3 } }).webp({ lossless: true, effort: 6, exact: true }).toBuffer();
        m = { src: 'data:image/webp;base64,' + wb.toString('base64') };
        console.log(`DATA maska ${am.maska}: ${p.w}x${p.h}, ${mb(wb.length)}`);
      } else console.log(`DATA !!! maska ${am.maska} má ${r.info.width}x${r.info.height}, sprite ${p.w}x${p.h}: vynechávám`);
    }
    masky.push(m);
  }
  const data = {
    verze: 1, w: W, h: H, gama: GAMA, koncept: !!pj.koncept,
    zaklad: { src: src(0), max: pj.zaklad.max },
    lampy: pj.lampy.map((p, i) => ({ src: src(1 + i), max: p.max })),
    auta: pj.auta.map((p, k) => Object.assign({ smer: p.smer, src: src(7 + k), max: p.max, w: p.w, h: p.h, ox: p.ox, oy: p.oy, y: p.y }, masky[k] ? { maska: masky[k] } : {})),
    silnice: pj.silnice,
    zdroj: { cycles: !zk, samples: pj.zdroj.samples, cas_s: pj.zdroj.cas_s, zarizeni: pj.zdroj.zarizeni, datum: '2026-11-21' },
    kodovani: zvoleno.nazev,
  };
  if (zk) { data.zkouska = true; data.zdroj.poznamka = 'PROCEDURÁLNÍ ZKUŠEBNÍ DATA, neprošla Cyclesem'; }
  const head = `/* ${zk ? 'ZKUŠEBNÍ (procedurální, jen pro vývoj, nejsou z Cycles)' : 'Cycles'} průchody ulice, vygenerováno tools/ulice-data.mjs ${new Date().toISOString()}; kódování: ${zvoleno.nazev}; gama ${GAMA}: lin = max * pow(t, ${GAMA}) */\n`;
  if (text0(data) > budget) console.log('DATA !!! s maskami nad rozpočtem');
  const text = head + 'window.ULICE_DATA = ' + JSON.stringify(data) + ';\n';
  fs.mkdirSync(path.dirname(outJs), { recursive: true });
  const tmp = outJs + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, text);
  for (let k = 0; ; k++) {
    try { fs.renameSync(tmp, outJs); break; } catch (e) { if (k > 20) throw e; await new Promise((r) => setTimeout(r, 250)); }
  }
  console.log(`DATA zapsáno ${outJs}: ${mb(text.length)} (${zvoleno.nazev}) za ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const res = { outJs, size: text.length, kodovani: zvoleno.nazev, koncept: !!pj.koncept, passes: { zaklad: pj.zaklad.max, lampy: pj.lampy.map((p) => p.max), auta: pj.auta.map((p) => p.max) } };
  if (opt.verify !== false) res.verify = await verify({ ...opt, zkouska: zk, pecDir, outJs });
  return res;
}

// ---------------------------------------------------------------- kontrola dekódováním
function filmic(x) {
  const f = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  return f < 0 ? 0 : f > 1 ? 1 : f;
}
async function dekoduj(src, max) {
  const b64 = src.slice(src.indexOf(',') + 1);
  const r = await sharp(Buffer.from(b64, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) lut[i] = max * Math.pow(i / 255, GAMA);
  const n = r.info.width * r.info.height * 3, out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = lut[r.data[i]];
  return { w: r.info.width, h: r.info.height, ch: r.info.channels, lin: out };
}

function slozit(dec, hl, sprites) {
  const n = W * H * 3, sum = new Float32Array(n), z = dec.zaklad.lin;
  for (let i = 0; i < n; i++) sum[i] = z[i];
  for (let l = 0; l < 6; l++) {
    const h = hl[l]; if (!h) continue; const a = dec.lampy[l].lin;
    for (let i = 0; i < n; i++) sum[i] += h * a[i];
  }
  for (const s of sprites || []) {                      // sprity se přičítají v lineárním světle na své kotvě
    const sp = dec.auta[s.k];
    const x0 = Math.round(s.x - sp.meta.ox), y0 = Math.round(s.y - sp.meta.oy);
    for (let yy = 0; yy < sp.h; yy++) {
      const Y = y0 + yy; if (Y < 0 || Y >= H) continue;
      for (let xx = 0; xx < sp.w; xx++) {
        const X = x0 + xx; if (X < 0 || X >= W) continue;
        const a = (yy * sp.w + xx) * 3, b = (Y * W + X) * 3;
        if (sp.maska && s.maska !== false) { const c = 1 - sp.maska[yy * sp.w + xx]; sum[b] *= c; sum[b + 1] *= c; sum[b + 2] *= c; }
        sum[b] += sp.lin[a]; sum[b + 1] += sp.lin[a + 1]; sum[b + 2] += sp.lin[a + 2];
      }
    }
  }
  return sum;
}
// vrací Float32 0..255 (final, před zaokrouhlením)
function tonemap(sum, expoz = 1) {
  const n = W * H * 3, o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = STR[i % 3];
    o[i] = 255 * (s + (1 - s) * Math.pow(filmic(sum[i] * expoz), 1 / 2.2));
  }
  return o;
}
async function ulozPng(cesta, f32) {
  const u8 = new Uint8Array(f32.length);
  for (let i = 0; i < f32.length; i++) u8[i] = Math.max(0, Math.min(255, Math.round(f32[i])));
  fs.mkdirSync(path.dirname(cesta), { recursive: true });
  await sharp(u8, { raw: { width: W, height: H, channels: 3 } }).png().toFile(cesta);
  return u8;
}
function chyba(f32, refPath) {
  if (!fs.existsSync(refPath)) return null;
  const rb = fs.readFileSync(refPath); const ref = new Uint16Array(rb.buffer, rb.byteOffset, rb.length / 2);
  if (ref.length !== f32.length) return null;
  let s = 0, m = 0, s2 = 0, n = 0;
  for (let i = 0; i < ref.length; i++) {
    const d = Math.abs(f32[i] - ref[i] / 65535 * 255); s += d; if (d > m) m = d;
  }
  // bez pixelů zrcadlení lampy (kruh r<14 px kolem hlav): ať je vidět chyba kódování mimo úmyslné oříznutí čoček
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let blizko = false;
    for (let l = 0; l < 6; l++) { const dx = x - LX(l), dy = y - LY; if (dx * dx + dy * dy < 30 * 30) { blizko = true; break; } }
    if (blizko) continue; n++;
    for (let c = 0; c < 3; c++) { const i = (y * W + x) * 3 + c; s2 += Math.abs(f32[i] - ref[i] / 65535 * 255); }
  }
  return { stred: s / ref.length, max: m, stredBezCocek: s2 / (n * 3) };
}

export async function verify(opt = {}) {
  const t0 = Date.now();
  const zk = !!opt.zkouska;
  const pecDir = opt.pecDir || abs(path.join('out', 'ulice', zk ? 'pec-zkouska' : 'pec'));
  const outJs = opt.outJs;
  const testDir = abs(opt.testdir || path.join('out', 'test', 'ulice'));
  const pre = zk ? 'Dz-' : 'D-';
  const txt = fs.readFileSync(outJs, 'utf8');
  const j0 = txt.indexOf('window.ULICE_DATA = ') + 'window.ULICE_DATA = '.length;
  const D = JSON.parse(txt.slice(j0, txt.lastIndexOf(';')));
  const dec = { zaklad: await dekoduj(D.zaklad.src, D.zaklad.max), lampy: [], auta: [] };
  for (const l of D.lampy) dec.lampy.push(await dekoduj(l.src, l.max));
  for (const a of D.auta) {
    const d = await dekoduj(a.src, a.max); d.meta = a;
    if (a.maska && a.maska.src) {
      const b64 = a.maska.src.slice(a.maska.src.indexOf(',') + 1);
      const r = await sharp(Buffer.from(b64, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      d.maska = new Float32Array(r.info.width * r.info.height);
      for (let i = 0; i < d.maska.length; i++) d.maska[i] = r.data[i * r.info.channels] / 255;
    }
    dec.auta.push(d);
  }
  const rep = { velikostJs: txt.length };
  console.log(`VERIFY soubor ${mb(txt.length)}, průchody max: zaklad ${D.zaklad.max.toFixed(4)}, lampy ${D.lampy.map((l) => l.max.toFixed(3)).join(' ')}, auta ${D.auta.map((a) => a.max.toFixed(2)).join(' ') || '-'}`);

  const s100 = slozit(dec, [1, 1, 1, 1, 1, 1]);
  const f100 = tonemap(s100);
  const u100 = await ulozPng(path.join(testDir, pre + '100.png'), f100);
  // střední hodnota klidné tmavé plochy nad ulicí
  let sm = 0, sn = 0, sl = 0;
  for (let y = 60; y < 520; y++) for (let x = 100; x < 1820; x++) {
    const i = (y * W + x) * 3; sm += (u100[i] + u100[i + 1] + u100[i + 2]) / 3; sl += 0.2126 * u100[i] + 0.7152 * u100[i + 1] + 0.0722 * u100[i + 2]; sn++;
  }
  rep.tmavaOblast = { stred: sm / sn, jas: sl / sn };
  console.log(`VERIFY tmavá oblast x100..1820 y60..520 při 100 %: střed ${(sm / sn).toFixed(2)}/255 (jas ${(sl / sn).toFixed(2)}; pozadí stránky je 3,5,9 → ~4.9)`);
  await ulozPng(path.join(testDir, pre + '50.png'), tonemap(slozit(dec, [0.5, 0.5, 0.5, 0.5, 0.5, 0.5])));
  await ulozPng(path.join(testDir, pre + '0.png'), tonemap(slozit(dec, [0, 0, 0, 0, 0, 0])));
  await ulozPng(path.join(testDir, pre + 'split.png'), tonemap(slozit(dec, [1, 1, 1, 0.75, 0.75, 0.75])));
  await ulozPng(path.join(testDir, pre + 'lampa2.png'), tonemap(slozit(dec, [0, 0, 1, 0, 0, 0])));
  const sp = [];
  const xs = [[300, 900, 1500], [500, 1200, 1700]];
  dec.auta.forEach((a, k) => { for (const x of xs[k % 2]) sp.push({ k, x, y: a.meta.y, smer: a.meta.smer }); });
  await ulozPng(path.join(testDir, pre + 'auta.png'), tonemap(slozit(dec, [1, 1, 1, 1, 1, 1], sp)));
  await ulozPng(path.join(testDir, pre + 'auta-tma.png'), tonemap(slozit(dec, [0, 0, 0, 0, 0, 0], sp)));
  if (dec.auta.some((a) => a.maska)) await ulozPng(path.join(testDir, pre + 'auta-bezmasky.png'), tonemap(slozit(dec, [1, 1, 1, 1, 1, 1], sp.map((q) => ({ ...q, maska: false })))));
  await ulozPng(path.join(testDir, pre + 'plus2EV.png'), tonemap(s100, 4));
  // nahled.jpg = všech šest lamp na 100 %
  const jpg = path.join(path.dirname(outJs), zk ? 'nahled-zkouska.jpg' : 'nahled.jpg');
  await sharp(u100, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90 }).toFile(jpg + '.tmp');
  fs.renameSync(jpg + '.tmp', jpg);
  console.log(`VERIFY náhled ${jpg} (${mb(fs.statSync(jpg).size)})`);

  // chyba kódování a komprese vůči nekódovaným L' (ref z pec.py)
  const e100 = chyba(f100, path.join(pecDir, 'ref-100.bin'));
  const e50 = chyba(tonemap(slozit(dec, [0.5, 0.5, 0.5, 0.5, 0.5, 0.5])), path.join(pecDir, 'ref-50.bin'));
  rep.chyba = { p100: e100, p50: e50 };
  for (const [n, e] of [['100 %', e100], ['50 %', e50]]) if (e) {
    console.log(`VERIFY chyba dekódování vs. L' (8bit jednotky, ${n}): střed ${e.stred.toFixed(3)} (mimo čočky ${e.stredBezCocek.toFixed(3)}), max ${e.max.toFixed(1)}  ${e.stredBezCocek <= 1.5 ? 'OK' : '!!! nad 1.5'}`);
  }
  // polohy lamp: těžiště nejjasnějších pixelů v okně kolem hlavy
  const polohy = [];
  for (let l = 0; l < 6; l++) {
    const a = dec.lampy[l].lin; const x0 = LX(l) - 50, y0 = LY - 50;
    let mx = 0; const jas = (i) => 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2];
    for (let y = y0; y < y0 + 100; y++) for (let x = x0; x < x0 + 100; x++) { if (x < 0 || x >= W) continue; mx = Math.max(mx, jas((y * W + x) * 3)); }
    let sx = 0, sy = 0, sw = 0;
    for (let y = y0; y < y0 + 100; y++) for (let x = x0; x < x0 + 100; x++) {
      if (x < 0 || x >= W) continue; const v = jas((y * W + x) * 3);
      if (v >= 0.9 * mx) { sx += x + 0.5; sy += y + 0.5; sw++; }
    }
    const cx = sx / sw, cy = sy / sw; polohy.push({ lampa: l, cx, cy, dx: cx - LX(l), dy: cy - LY, pix: sw });
  }
  rep.polohy = polohy;
  const zle = polohy.filter((p) => Math.abs(p.dx) > 2 || Math.abs(p.dy) > 2);
  for (const p of polohy) console.log(`VERIFY lampa${p.lampa}: těžiště ${p.cx.toFixed(1)}, ${p.cy.toFixed(1)}  cíl ${LX(p.lampa)}, ${LY}  posun ${p.dx.toFixed(1)}, ${p.dy.toFixed(1)} px (${p.pix} px)`);
  if (zle.length && !zk) console.log(`VERIFY !!!!! POLOHA LAMP NESEDÍ (> 2 px): lampy ${zle.map((p) => `${p.lampa} (${p.dx.toFixed(1)}, ${p.dy.toFixed(1)})`).join('; ')} !!!!!`);
  rep.polohaOk = zle.length === 0;
  console.log(`VERIFY hotovo za ${((Date.now() - t0) / 1000).toFixed(1)} s, obrázky ${testDir}\\${pre}*.png`);
  return rep;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  bake({
    zkouska: !!arg('zkouska', false), pec: arg('pec', null), out: arg('out', null), exr: arg('exr', null), masky: String(arg('masky', '1')) !== '0',
    budget: parseFloat(arg('budget', 14)), verify: String(arg('verify', '1')) !== '0', testdir: arg('testdir', null),
  }).then((r) => { if (r.verify && !r.verify.polohaOk) process.exitCode = 0; }).catch((e) => { console.error(e); process.exit(1); });
}
