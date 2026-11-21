/* 01 · titul: světla města napíšou název. Jedna částice = jedna lampa Olomouce (DATA.fakta.plan.svitidel, 13 362).
   Krok 0 (sám po vstupu): lampy z posledního snímku úvodu se od fakulty zvednou z mapy a slijí do kroužícího hejna.
   Krok 1: hejno steče do nápisu (body vzorkované z písma skutečného nadpisu), písmena se rozsvítí zleva doprava.
   Krok 2: každé písmeno = jedna ulice ve 21:00, ztlumí se na svůj výkon podle provozu (100, 75, 50 %).
   Odchod dopředu: světlo steče do šesti lamp snímku 02 (plátno se na ty dvě vteřiny přesune nad všechny snímky).
   Pohyb je čistá funkce (stav, čas od stisku) ve vertex shaderu; stavy se řetězí (až 4 úrovně), každý začíná z polohy předchozího.
   Ladění: ?titul=K&titult=T (K = 0, 1, 2 nebo x = odchod; T s od stisku, bez T konečný stav), ?titulf=F (s hejna před krokem 1). */
(function () {
  'use strict';
  const s = document.getElementById('s-titul');
  if (!s) return;
  const W = 1920, H = 1080, CX = 960, CY = 540;
  const REDUKCE = Svetlo.REDUKCE;
  const D = window.TITUL_SVETLA || { body: [], jas: [], lamp: 0, fakulta: [1067, 501] };
  const N = (window.DATA && DATA.fakta && DATA.fakta.plan && +DATA.fakta.plan.svitidel) || 13362;
  const FAK = D.fakulta;

  /* snímek 02: šest svítidel a jejich rozsvícení (hodnoty ze js/s02-problem.js: X0, ROZESTUP, LAMP, LY = ZEM − VYSKA, ROZSVIT) */
  const X0 = 178, ROZESTUP = 314, LAMP = 6, LY = 896 - 296, ROZSVIT = [0.6, 0.13, 0.55];
  const ODCHOD = 2.5;                                               /* s, jak dlouho po odchodu ještě kreslit nad snímkem 02 */

  const mapa = s.querySelector('.ti-mapa'), zachyt = s.querySelector('.ti-zachyt'), gl0 = s.querySelector('.ti-gl');
  const hodiny = s.querySelector('.ti-hodiny'), nad = s.querySelector('.ti-nad'), h1 = s.querySelector('.ti-nazev');
  const urovne = s.querySelector('.ti-urovne'), veta = s.querySelector('.ti-veta'), pod = s.querySelector('.ti-pod');

  /* ---------- pomůcky ---------- */
  const cl = v => Math.max(0, Math.min(1, v));
  const sm = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
  let semeno = 20261121;
  const nahoda = () => { semeno |= 0; semeno = semeno + 0x6D2B79F5 | 0; let t = Math.imul(semeno ^ semeno >>> 15, 1 | semeno); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => { const u = Math.max(1e-6, nahoda()), v = nahoda(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };

  /* ---------- dvanáct ulic ve 21:00: písmeno = ulice, jas = výkon podle provozu ---------- */
  const VZOR = [100, 75, 100, 50, 75, 100, 50, 75, 50, 100, 75, 50];   /* pořadí úrovní pod písmeny S v ě t l o n a m í r u */
  const ULICE = (function () {
    const ul = (window.DATA && DATA.ulice) || [];
    for (const h of [21, 20, 22, 23]) {
      const sk = { 100: [], 75: [], 50: [] }, jmena = new Set();
      ul.slice().sort((a, b) => b.aut_za_den - a.aut_za_den).forEach(u => {
        const v = u.vykon_podle_provozu && u.vykon_podle_provozu[h];
        if (sk[v] && sk[v].length < 4 && !jmena.has(u.ulice || u.nazev)) { sk[v].push(u); jmena.add(u.ulice || u.nazev); }
      });
      if (sk[100].length === 4 && sk[75].length === 4 && sk[50].length === 4) {
        const ber = { 100: 0, 75: 0, 50: 0 };
        return { hodina: h, ulice: VZOR.map(v => ({ v, nazev: sk[v][ber[v]++].nazev })) };
      }
    }
    return { hodina: 21, ulice: VZOR.map(v => ({ v, nazev: '' })) };
  })();
  const UROVNE = ULICE.ulice.map(u => u.v);
  const JAS_CASTIC = { 100: 1, 75: 0.5, 50: 0.22 };      /* světlo částic (po filmové křivce vypadá 75 % a 50 % jako zřetelně menší výkon) */
  const JAS_PISMA = { 100: 1, 75: 0.64, 50: 0.36 };      /* průhlednost písmene */

  /* ---------- nadpis: písmena do spanů, velikost na šířku 1 590 px, čísla úrovní pod písmeny ---------- */
  const TEXT = h1.textContent.trim();
  h1.setAttribute('aria-label', TEXT);
  h1.textContent = '';
  const pismena = [];
  for (const ch of TEXT) {
    const sp = document.createElement('span'); sp.className = 'ti-p'; sp.textContent = ch; sp.setAttribute('aria-hidden', 'true');
    h1.appendChild(sp); if (ch.trim()) pismena.push(sp);
  }
  const zaklad = document.createElement('i'); zaklad.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;';
  h1.appendChild(zaklad);
  const cisla = pismena.map((_, i) => { const e = document.createElement('span'); e.textContent = UROVNE[i] + ' %'; urovne.appendChild(e); return e; });

  let geom = null;                                                   /* polohy písmen v ploše 1920 × 1080 */
  function rozvrh() {
    h1.style.fontSize = '250px';
    const w0 = h1.offsetWidth || 1;
    const fs = Math.round(250 * 1590 / w0 * 10) / 10;
    h1.style.fontSize = fs + 'px';
    const left = h1.offsetLeft, top = h1.offsetTop, base = top + zaklad.offsetTop;
    const p = pismena.map(sp => ({ x: left + sp.offsetLeft, w: sp.offsetWidth, ch: sp.textContent }));
    const cs = getComputedStyle(h1);
    geom = { fs, base, left, width: h1.offsetWidth, p, font: `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}` };
    /* Čísla úrovní stojí v JEDNÉ lince pod písmeny, každé pod středem svého písmene. Kde by se sousední čísla dotýkala (úzká
       písmena vedle sebe), rozestoupí se do stran jen o tolik, kolik je nutné: hledá se rozmístění s nejmenším součtem čtverců
       posunů při zachování mezery mezi čísly (izotonická regrese, sloučení sousedních porušení). */
    const stredy = p.map(q => q.x + q.w / 2), sirky = cisla.map(e => e.offsetWidth || 64), MEZERA = 12;
    const odstup = [0]; for (let i = 1; i < stredy.length; i++) odstup[i] = odstup[i - 1] + (sirky[i - 1] + sirky[i]) / 2 + MEZERA;
    const bloky = [];                                                /* [součet cílů, počet] */
    stredy.forEach((c, i) => {
      bloky.push([c - odstup[i], 1]);
      while (bloky.length > 1 && bloky[bloky.length - 2][0] / bloky[bloky.length - 2][1] > bloky[bloky.length - 1][0] / bloky[bloky.length - 1][1]) {
        const b = bloky.pop(); bloky[bloky.length - 1][0] += b[0]; bloky[bloky.length - 1][1] += b[1];
      }
    });
    const xs = []; bloky.forEach(b => { for (let q = 0; q < b[1]; q++) xs.push(b[0] / b[1]); });
    cisla.forEach((e, i) => { e.style.left = (xs[i] + odstup[i]).toFixed(1) + 'px'; e.style.top = (base + 0.13 * fs + 26) + 'px'; });
    geom.cisla = xs.map((v, i) => Math.round((v + odstup[i] - stredy[i]) * 10) / 10);   /* o kolik px stojí číslo vedle středu písmene (ladění: titulInfo.geom().cisla) */
  }

  /* body nápisu: písmena se nakreslí na skryté plátno stejným písmem na stejná místa, rovnoměrná síť bodů uvnitř tvarů */
  function vzorkuj() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.font = geom.font; g.textBaseline = 'alphabetic';
    geom.p.forEach(p => g.fillText(p.ch, p.x, geom.base));
    const x0 = Math.max(0, geom.left - 40), x1 = Math.min(W, geom.left + geom.width + 40);
    const y0 = Math.max(0, Math.round(geom.base - 1.05 * geom.fs)), y1 = Math.min(H, Math.round(geom.base + 0.3 * geom.fs));
    const img = g.getImageData(x0, y0, x1 - x0, y1 - y0), d = img.data, iw = x1 - x0;
    const uvnitr = (x, y) => { const xi = x | 0, yi = y | 0; return xi >= 0 && yi >= 0 && xi < iw && yi < (y1 - y0) && d[(yi * iw + xi) * 4 + 3] > 140; };
    let plocha = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 140) plocha++;
    let krok = Math.sqrt(plocha / N), body = [];
    for (let pokus = 0; pokus < 8; pokus++) {
      body = []; semeno = 777;
      for (let y = krok / 2; y < y1 - y0; y += krok * 0.866) {
        const rad = Math.round(y / (krok * 0.866)) % 2 ? krok / 2 : 0;
        for (let x = rad; x < iw; x += krok) {
          const jx = x + (nahoda() - 0.5) * krok * 0.5, jy = y + (nahoda() - 0.5) * krok * 0.5;
          if (uvnitr(jx, jy)) body.push([jx + x0, jy + y0]);
        }
      }
      if (body.length >= N && body.length < N * 1.08) break;
      krok *= Math.sqrt(body.length / (N * 1.03));
    }
    while (body.length < N) body.push(body[(nahoda() * body.length) | 0].slice());
    semeno = 4242;                                                   /* přebytek ubrat rovnoměrně */
    for (let i = body.length - 1; i > 0; i--) { const j = (nahoda() * (i + 1)) | 0; const t = body[i]; body[i] = body[j]; body[j] = t; }
    body.length = N;
    return body.map(([x, y]) => {
      let L = 0; for (let i = 0; i < geom.p.length; i++) if (x >= geom.p[i].x - 2) L = i;
      return [x, y, L];
    });
  }

  /* ---------- částice: mapa, hejno ---------- */
  const A_MAP = new Float32Array(N * 2), A_INF = new Float32Array(N * 4), A_GAL = new Float32Array(N * 4);
  const A_TXT = new Float32Array(N * 4), A_LMP = new Float32Array(N * 2);
  (function castice() {
    semeno = 1611;
    const zaOkraj = (dx, dy, kolik) => {                            /* poloha těsně za okrajem plochy ve směru (dx, dy) */
      const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      const hrana = Math.min(Math.abs(ux) > 1e-4 ? (CX + 30) / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-4 ? (CY + 30) / Math.abs(uy) : 1e9);
      return [CX + ux * hrana * kolik, CY + uy * hrana * kolik];
    };
    for (let i = 0; i < N; i++) {
      let x, y, jas = 0, v = 0;
      if (i < D.lamp) {
        x = D.body[2 * i] / 10; y = D.body[2 * i + 1] / 10; jas = (D.jas[i] || 0) / 255;
        v = x >= 0 && x < W && y >= 0 && y < H ? 1 : 0;
        if (!v) {
          if (D.body[2 * i] === -9999) { const a = nahoda() * 6.2832; [x, y] = zaOkraj(Math.cos(a), Math.sin(a), 1.1 + 0.5 * nahoda()); }
          else { const dx = x - CX, dy = y - CY, l = Math.hypot(dx, dy); [x, y] = zaOkraj(dx, dy, 1.04 + 0.55 * (1 - Math.exp(-l / 4000))); }
        }
      } else { const a = nahoda() * 6.2832; [x, y] = zaOkraj(Math.cos(a), Math.sin(a), 1.08 + 0.5 * nahoda()); }
      A_MAP[2 * i] = x; A_MAP[2 * i + 1] = y;
      A_INF[4 * i] = jas; A_INF[4 * i + 1] = v; A_INF[4 * i + 2] = nahoda(); A_INF[4 * i + 3] = nahoda();
      /* hejno: protáhlý disk se dvěma rameny, hustší střed, tenká vrstva; pár světel blízko kamery (rozostřená) */
      const r = nahoda() < 0.07 ? 1 + 0.3 * nahoda() : 0.04 + 0.96 * Math.pow(nahoda(), 1.2);
      const rameno = nahoda() < 0.72;
      const th = rameno ? (nahoda() < 0.5 ? 0 : Math.PI) + 2.6 * r + gauss() * (0.22 + 0.25 * (1 - r)) : nahoda() * 6.2832;
      const tl = gauss() * (0.025 + 0.09 * (1 - r) * (1 - r));
      const blizko = nahoda() < 0.018 ? 380 + 420 * nahoda() : 0;
      A_GAL[4 * i] = r; A_GAL[4 * i + 1] = th; A_GAL[4 * i + 2] = tl; A_GAL[4 * i + 3] = blizko;
    }
  })();
  /* hejno v čase t: stejný vzorec jako gal() v shaderu (z něj se jen počítá, kdo poletí do kterého písmene) */
  function hejnoX(i, t) {
    const r = A_GAL[4 * i], om = 0.05 + 0.035 / (0.12 + r), a = A_GAL[4 * i + 1] + om * t;
    const rr = r * (1 + 0.025 * Math.sin(0.42 * t + 3 * r)), yd = rr * Math.sin(a);
    const x = CX + rr * Math.cos(a) * 800, y = CY + yd * 200 + A_GAL[4 * i + 2] * 170, z = yd * 330 + A_GAL[4 * i + 3];
    const k = 1400 / (1400 - Math.min(1150, z));
    return [CX + (x - CX) * k, CY + (y - CY) * k];
  }

  /* přiřazení částic k bodům nápisu: obě množiny seřazené podle x, po svislých pruzích podle y (proudy, ne náhodný chaos) */
  let BODY = null, xmin = 0, xmax = 1;
  function prirad(tHejna) {
    if (!BODY) return;
    const zdroj = new Array(N);
    for (let i = 0; i < N; i++) { const p = hejnoX(i, tHejna); zdroj[i] = [p[0], p[1], i]; }
    zdroj.sort((a, b) => a[0] - b[0]);
    const cil = BODY.map((b, j) => [b[0], b[1], j]).sort((a, b) => a[0] - b[0]);
    const PRUH = 160;
    for (let o = 0; o < N; o += PRUH) {
      const zs = zdroj.slice(o, o + PRUH).sort((a, b) => a[1] - b[1]), cs = cil.slice(o, o + PRUH).sort((a, b) => a[1] - b[1]);
      for (let q = 0; q < zs.length; q++) {
        const i = zs[q][2], b = BODY[cs[q][2]], tx = b[0], ty = b[1];
        A_TXT[4 * i] = tx; A_TXT[4 * i + 1] = ty; A_TXT[4 * i + 2] = b[2]; A_TXT[4 * i + 3] = (tx - xmin) / (xmax - xmin);
        const li = Math.max(0, Math.min(LAMP - 1, Math.round((tx - X0) / ROZESTUP)));
        A_LMP[2 * i] = li; A_LMP[2 * i + 1] = cl(Math.abs(tx - (X0 + li * ROZESTUP)) / 200) * 0.75 + 0.25 * A_INF[4 * i + 3];
      }
    }
    if (G) nahrajText();
  }
  let ZAP = [];                                                      /* kdy se rozsvítí písmeno (s od kroku 1) */

  /* ---------- WebGL ---------- */
  let G = null, gl = null, VER = 1, P = {}, FB = {}, enc = 1, bTxt = null, bLmp = null;
  const VS = `
precision highp float;
attribute vec2 aMap; attribute vec4 aInf; attribute vec4 aGal; attribute vec4 aTxt; attribute vec2 aLmp;
uniform vec4 uS; uniform vec4 uT; uniform vec2 uFak; uniform float uLev[12]; uniform float uZap[12]; uniform float uPx; uniform float uK;
varying float vB; varying float vDef;
float gSz;
const float PI = 3.14159265;
float sm(float a, float b, float x) { float u = clamp((x - a) / (b - a), 0.0, 1.0); return u * u * u * (u * (u * 6.0 - 15.0) + 10.0); }
float sh(float t) { return 0.93 + 0.07 * sin(0.55 * t + 6.2832 * aInf.z); }                 /* velmi pomalé chvění, žádné blikání */
vec3 gal(float t) {
  float r = aGal.x; float om = 0.05 + 0.035 / (0.12 + r); float a = aGal.y + om * t;
  float rr = r * (1.0 + 0.025 * sin(0.42 * t + 3.0 * r)); float yd = rr * sin(a);
  return vec3(960.0 + rr * cos(a) * 800.0, 540.0 + yd * 200.0 + aGal.z * 170.0, yd * 330.0 + aGal.w);
}
float bGal(float t) { return (0.42 + 1.1 * aInf.w * aInf.w * aInf.w) * sh(t); }
float lev(float L) { for (int i = 0; i < 12; i++) { if (float(i) == L) return uLev[i]; } return 1.0; }
float zap(float L) { for (int i = 0; i < 12; i++) { if (float(i) == L) return uZap[i]; } return 2.0; }
float bTxt(float t) { return 2.1 * sh(t); }
/* krok 0: mapa -> vlna od fakulty -> hejno */
vec4 st0(float t) {
  vec3 m = vec3(aMap, 0.0);
  float vid = aInf.y;
  float fade = vid > 0.5 ? sm(0.0, 0.5, t) : 1.0;
  float d = min(length(aMap - uFak) / 1300.0, 1.45);
  float ta = 0.5 + 1.2 * d + 0.12 * aInf.z;
  float w = sm(ta, ta + 2.5, t);
  vec3 p = mix(m, gal(t), w);
  p.z += sin(PI * w) * (150.0 + 170.0 * aInf.w);
  float nadech = 1.0 + 0.9 * sm(0.0, 0.6, t) * (1.0 - sm(0.7, 1.7, t));
  float bm = (vid > 0.5 ? 0.12 + 0.88 * aInf.x : 0.6) * fade * nadech;
  return vec4(p, mix(bm, bGal(t), w));
}
/* krok 1: proudy do písmen, zapálení zleva doprava */
vec4 st1(float t, vec4 z) {
  float d = 0.1 + 1.15 * aTxt.w + 0.16 * aInf.z;
  float w = sm(d, d + 1.0, t);
  vec3 T = vec3(aTxt.xy, 0.0);
  vec3 p = mix(z.xyz, T, w);
  p.z += sin(PI * w) * (220.0 + 180.0 * aInf.w);
  p.y += sin(PI * w) * (aInf.w - 0.5) * 70.0;
  float ig = zap(aTxt.z);
  float zablesk = 1.0 + 1.1 * exp(-pow((t - ig) / 0.25, 2.0));
  return vec4(p, mix(z.w, bTxt(t), w) * mix(1.0, zablesk, w));
}
/* krok 2: písmena na úrovně ulic */
vec4 st2(float t, vec4 z) {
  float L = aTxt.z;
  vec3 p = mix(z.xyz, vec3(aTxt.xy, 0.0), sm(0.0, 1.2, t));
  float u = sm(0.06 * L, 0.06 * L + 1.1, t);
  return vec4(p, mix(z.w, bTxt(t) * lev(L), u));
}
/* zpět do kroku 1: plný jas */
vec4 st4(float t, vec4 z) { return vec4(mix(z.xyz, vec3(aTxt.xy, 0.0), sm(0.0, 1.0, t)), mix(z.w, bTxt(t), sm(0.0, 1.0, t))); }
/* zpět do kroku 0: rozplynout do hejna */
vec4 st5(float t, vec4 z) { float w = sm(0.0, 2.2, t); vec3 g = gal(t + 30.0); vec3 p = mix(z.xyz, g, w); p.z += sin(PI * w) * 200.0; return vec4(p, mix(z.w, bGal(t), w)); }
/* odchod: světlo steče do šesti lamp snímku 02 a rozplyne se v jejich záři */
vec4 st3(float t, vec4 z) {
  float i = aLmp.x;
  float ta = ${ROZSVIT[0].toFixed(2)} + ${ROZSVIT[1].toFixed(2)} * i + 0.30 * aLmp.y;
  float dur = min(0.62 + 0.28 * aInf.z, ta - 0.04);
  float u = clamp((t - (ta - dur)) / dur, 0.0, 1.0);
  float e = u * u * (3.0 - 2.0 * u);
  vec2 L = vec2(${X0.toFixed(1)} + ${ROZESTUP.toFixed(1)} * i, ${LY.toFixed(1)});
  vec2 S = z.xy;
  vec2 C = vec2(mix(S.x, L.x, 0.7), min(S.y, L.y) - 200.0 - 120.0 * aInf.w);
  vec2 q = (1.0 - e) * (1.0 - e) * S + 2.0 * (1.0 - e) * e * C + e * e * L;
  gSz *= mix(1.0, 0.55, e);
  float b = mix(z.w, 0.75, e) * (1.0 + 0.8 * e) * (1.0 - sm(ta, ta + 0.32, t));
  return vec4(q, mix(z.z, 0.0, e), b);
}
vec4 krok(float k, float t, vec4 z) {
  if (k < 0.5) return st0(t);
  if (k < 1.5) return st1(t, z);
  if (k < 2.5) return st2(t, z);
  if (k < 3.5) return st3(t, z);
  if (k < 4.5) return st4(t, z);
  return st5(t, z);
}
void main() {
  gSz = 1.0;
  vec4 z = vec4(aMap, 0.0, 0.0);
  if (uS.x >= 0.0) z = krok(uS.x, uT.x, z);
  if (uS.y >= 0.0) z = krok(uS.y, uT.y, z);
  if (uS.z >= 0.0) z = krok(uS.z, uT.z, z);
  if (uS.w >= 0.0) z = krok(uS.w, uT.w, z);
  float zz = clamp(z.z, -1100.0, 1180.0);
  float k = 1400.0 / (1400.0 - zz);
  vec2 sp = vec2(960.0, 540.0) + (z.xy - vec2(960.0, 540.0)) * k;
  float zaklad = (2.3 + 1.7 * aInf.w * aInf.w) * gSz;
  float coc = 30.0 * max(0.0, abs(zz) - 210.0) / 400.0;
  float vel = zaklad * k + coc;
  float energie = (zaklad * k) * (zaklad * k) / (vel * vel);
  vDef = clamp(coc / max(vel, 1.0) * 1.4, 0.0, 1.0);
  float b = max(z.w, 0.0) * mix(energie, 1.0, 0.18) * uK;
  vB = b;
  gl_PointSize = max(vel * uPx, 1.0);
  gl_Position = vec4(sp.x / 960.0 - 1.0, 1.0 - sp.y / 540.0, 0.0, 1.0);
  if (b < 0.002) gl_Position = vec4(9.0, 9.0, 0.0, 1.0);
}`;
  const FS_BOD = `
precision mediump float;
varying float vB; varying float vDef;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0; float r2 = dot(d, d);
  if (r2 > 1.0) discard;
  float g = exp(-r2 * 6.0);
  float r = sqrt(r2);
  float disk = (1.0 - smoothstep(0.72, 1.0, r)) * (0.8 + 0.25 * r2) * 0.5;
  vec3 c = mix(vec3(1.0, 0.761, 0.478), vec3(1.0, 0.945, 0.839), g * g * (1.0 - vDef) * 0.85);   /* teplé světlo, jádro bodu teple bílé */
  gl_FragColor = vec4(c * vB * mix(g, disk, vDef), 1.0);
}`;
  const VS_QUAD = `attribute vec2 aP; varying vec2 vU; void main() { vU = aP * 0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }`;
  const FS_BLUR = `
precision mediump float; varying vec2 vU; uniform sampler2D uTex; uniform vec2 uD;
void main() {
  vec4 c = texture2D(uTex, vU) * 0.227027;
  c += (texture2D(uTex, vU + uD * 1.3846154) + texture2D(uTex, vU - uD * 1.3846154)) * 0.3162162;
  c += (texture2D(uTex, vU + uD * 3.2307692) + texture2D(uTex, vU - uD * 3.2307692)) * 0.0702703;
  gl_FragColor = c;
}`;
  const FS_SLOZ = `
precision mediump float; varying vec2 vU;
uniform sampler2D uA; uniform sampler2D uB1; uniform sampler2D uB2; uniform sampler2D uB3; uniform float uZar; uniform float uExp;
void main() {
  vec3 c = texture2D(uA, vU).rgb + uZar * (0.5 * texture2D(uB1, vU).rgb + 0.6 * texture2D(uB2, vU).rgb + 0.45 * texture2D(uB3, vU).rgb);
  c *= uExp;
  float L = max(max(c.r, c.g), c.b);
  float Lm = 1.0 - exp(-1.3 * L);                                              /* filmová křivka na jasu: odstín zůstane teplý */
  vec3 m = L > 1e-5 ? c / L * Lm : vec3(0.0);
  m = mix(m, vec3(1.0, 0.945, 0.839) * Lm, 0.75 * smoothstep(1.0, 3.5, L));   /* jen nejjasnější jádra se blíží teplé bílé */
  gl_FragColor = vec4(m, 1.0);
}`;

  function shader(typ, src) {
    const sh = G.createShader(typ); G.shaderSource(sh, src); G.compileShader(sh);
    if (!G.getShaderParameter(sh, G.COMPILE_STATUS)) throw new Error(G.getShaderInfoLog(sh));
    return sh;
  }
  function program(vs, fs, attrs) {
    const p = G.createProgram(); G.attachShader(p, shader(G.VERTEX_SHADER, vs)); G.attachShader(p, shader(G.FRAGMENT_SHADER, fs));
    attrs.forEach((a, i) => G.bindAttribLocation(p, i, a));
    G.linkProgram(p);
    if (!G.getProgramParameter(p, G.LINK_STATUS)) throw new Error(G.getProgramInfoLog(p));
    const u = {}; const n = G.getProgramParameter(p, G.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = G.getActiveUniform(p, i), jm = info.name.replace(/\[0\]$/, ''); u[jm] = G.getUniformLocation(p, info.name); }
    return { p, u };
  }
  function cil(w, h) {
    const t = G.createTexture(); G.bindTexture(G.TEXTURE_2D, t);
    G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.LINEAR);
    G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE); G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE);
    if (FB.typ === 'f2') G.texImage2D(G.TEXTURE_2D, 0, G.RGBA16F, w, h, 0, G.RGBA, G.HALF_FLOAT, null);
    else if (FB.typ === 'f1') G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, w, h, 0, G.RGBA, FB.half.HALF_FLOAT_OES, null);
    else G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, w, h, 0, G.RGBA, G.UNSIGNED_BYTE, null);
    const f = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, f);
    G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, t, 0);
    const ok = G.checkFramebufferStatus(G.FRAMEBUFFER) === G.FRAMEBUFFER_COMPLETE;
    G.bindFramebuffer(G.FRAMEBUFFER, null);
    return ok ? { t, f, w, h } : null;
  }
  function pripravCile() {
    const zkus = () => {
      const a = cil(W, H), b1 = cil(W / 2, H / 2), c1 = cil(W / 2, H / 2), b2 = cil(W / 4, H / 4), c2 = cil(W / 4, H / 4), b3 = cil(W / 8, H / 8), c3 = cil(W / 8, H / 8);
      return a && b1 && c1 && b2 && c2 && b3 && c3 ? { a, b1, c1, b2, c2, b3, c3 } : null;
    };
    let r = null;
    if (VER === 2 && G.getExtension('EXT_color_buffer_float')) { FB.typ = 'f2'; r = zkus(); }
    if (!r && VER === 1) { FB.half = G.getExtension('OES_texture_half_float'); if (FB.half && G.getExtension('OES_texture_half_float_linear') && G.getExtension('EXT_color_buffer_half_float')) { FB.typ = 'f1'; r = zkus(); } }
    if (!r) { FB.typ = 'u8'; r = zkus(); enc = 0.3; }
    Object.assign(FB, r);
    return !!r;
  }
  function nahrajText() {
    G.bindBuffer(G.ARRAY_BUFFER, bTxt); G.bufferData(G.ARRAY_BUFFER, A_TXT, G.DYNAMIC_DRAW);
    G.bindBuffer(G.ARRAY_BUFFER, bLmp); G.bufferData(G.ARRAY_BUFFER, A_LMP, G.DYNAMIC_DRAW);
  }
  let bufs = [], bQuad = null;
  function initGL() {
    if (REDUKCE) return false;
    try {
      const o = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
      G = gl0.getContext('webgl2', o); VER = 2;
      if (!G) { G = gl0.getContext('webgl', o) || gl0.getContext('experimental-webgl', o); VER = 1; }
      if (!G) return false;
      P.bod = program(VS, FS_BOD, ['aMap', 'aInf', 'aGal', 'aTxt', 'aLmp']);
      P.blur = program(VS_QUAD, FS_BLUR, ['aP']);
      P.sloz = program(VS_QUAD, FS_SLOZ, ['aP']);
      if (!pripravCile()) return false;
      const buf = (data, n, loc, usage) => { const b = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, b); G.bufferData(G.ARRAY_BUFFER, data, usage || G.STATIC_DRAW); bufs[loc] = { b, n }; return b; };
      buf(A_MAP, 2, 0); buf(A_INF, 4, 1); buf(A_GAL, 4, 2); bTxt = buf(A_TXT, 4, 3, G.DYNAMIC_DRAW); bLmp = buf(A_LMP, 2, 4, G.DYNAMIC_DRAW);
      bQuad = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, bQuad); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), G.STATIC_DRAW);
      gl0.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; staticky(); }, false);
      return true;
    } catch (e) { console.warn('titul: WebGL nejde, statická verze', e); G = null; return false; }
  }
  function quad(prog) {
    for (let i = 0; i < 5; i++) G.disableVertexAttribArray(i);
    G.useProgram(prog.p); G.bindBuffer(G.ARRAY_BUFFER, bQuad); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 2, G.FLOAT, false, 0, 0);
  }
  function blur(zdroj, mezi, ven) {
    quad(P.blur);
    G.uniform1i(P.blur.u.uTex, 0); G.activeTexture(G.TEXTURE0);
    G.bindFramebuffer(G.FRAMEBUFFER, mezi.f); G.viewport(0, 0, mezi.w, mezi.h);
    G.bindTexture(G.TEXTURE_2D, zdroj.t); G.uniform2f(P.blur.u.uD, 1 / zdroj.w * (zdroj.w / mezi.w), 0); G.drawArrays(G.TRIANGLE_STRIP, 0, 4);
    G.bindFramebuffer(G.FRAMEBUFFER, ven.f);
    G.bindTexture(G.TEXTURE_2D, mezi.t); G.uniform2f(P.blur.u.uD, 0, 1 / mezi.h); G.drawArrays(G.TRIANGLE_STRIP, 0, 4);
  }
  const LEV = new Float32Array(12), ZAPF = new Float32Array(12);
  function kresliGL(retez, zar, exp) {
    if (!G) return;
    /* částice do plovoucího cíle, sčítání světla */
    G.bindFramebuffer(G.FRAMEBUFFER, FB.a.f); G.viewport(0, 0, W, H);
    G.clearColor(0, 0, 0, 1); G.clear(G.COLOR_BUFFER_BIT);
    G.enable(G.BLEND); G.blendFunc(G.ONE, G.ONE);
    G.useProgram(P.bod.p);
    for (let i = 0; i < 5; i++) { const b = bufs[i]; G.bindBuffer(G.ARRAY_BUFFER, b.b); G.enableVertexAttribArray(i); G.vertexAttribPointer(i, b.n, G.FLOAT, false, 0, 0); }
    const S = [-1, -1, -1, -1], T = [0, 0, 0, 0], o = 4 - retez.length;
    retez.forEach((r, j) => { S[o + j] = r.k; T[o + j] = r.t; });
    const u = P.bod.u;
    G.uniform4fv(u.uS, S); G.uniform4fv(u.uT, T); G.uniform2f(u.uFak, FAK[0], FAK[1]);
    UROVNE.forEach((v, i) => { LEV[i] = JAS_CASTIC[v]; ZAPF[i] = ZAP[i] || 2; });
    G.uniform1fv(u.uLev, LEV); G.uniform1fv(u.uZap, ZAPF); G.uniform1f(u.uPx, gl0.width / W); G.uniform1f(u.uK, 1.3 * enc);
    G.drawArrays(G.POINTS, 0, N);
    G.disable(G.BLEND);
    /* záře: tři úrovně rozmazání */
    blur(FB.a, FB.c1, FB.b1); blur(FB.b1, FB.c2, FB.b2); blur(FB.b2, FB.c3, FB.b3);
    G.bindFramebuffer(G.FRAMEBUFFER, null); G.viewport(0, 0, gl0.width, gl0.height);
    quad(P.sloz);
    [FB.a, FB.b1, FB.b2, FB.b3].forEach((c, i) => { G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, c.t); });
    G.uniform1i(P.sloz.u.uA, 0); G.uniform1i(P.sloz.u.uB1, 1); G.uniform1i(P.sloz.u.uB2, 2); G.uniform1i(P.sloz.u.uB3, 3);
    G.uniform1f(P.sloz.u.uZar, zar); G.uniform1f(P.sloz.u.uExp, exp / enc);
    G.drawArrays(G.TRIANGLE_STRIP, 0, 4);
    G.activeTexture(G.TEXTURE0);
  }

  /* ---------- texty a síla záře: stejný řetěz stavů jako částice (skaláry v JS) ---------- */
  const POSL = () => ZAP.length ? Math.max.apply(null, ZAP) : 2.1;
  function textStav(k, t, z) {
    const n = { nad: 0, h: 0, cisla: 0, veta: 0, pod: 0, zar: 1, exp: 1, p: new Array(12).fill(1) };
    if (k === 0) { n.zar = 0.9; n.exp = 1.0; }
    else if (k === 1 || k === 4) {
      const ig = POSL(), u = k === 1 ? sm(ig - 0.25, ig + 1.3, t) : sm(0, 1, t);
      const a = k === 1 ? 0 : 1;
      n.h = Math.max(z.h * (1 - u), u); n.nad = n.pod = Math.max(z.nad * (1 - u), u * 0.85);
      n.zar = Svetlo.mezi(z.zar, 1.8, k === 1 ? sm(ig - 0.4, ig + 1.3, t) : u); n.exp = Svetlo.mezi(z.exp, 1.15, k === 1 ? sm(ig - 0.4, ig + 1.3, t) : u);
      n.cisla = z.cisla * (1 - sm(0, 0.5, t)); n.veta = z.veta * (1 - sm(0, 0.5, t));
      n.p = z.p.map(v => Svetlo.mezi(a ? v : 1, 1, u));
    } else if (k === 2) {
      const u = sm(0, 0.6, t);
      n.h = Svetlo.mezi(z.h, 1, u); n.nad = n.pod = Svetlo.mezi(z.nad, 0.85, u);
      n.zar = Svetlo.mezi(z.zar, 1.5, sm(0, 1.4, t)); n.exp = Svetlo.mezi(z.exp, 1.1, sm(0, 1.4, t));
      n.p = UROVNE.map((v, i) => Svetlo.mezi(z.p[i], JAS_PISMA[v], sm(0.06 * i, 0.06 * i + 1.1, t)));
      n.cisla = sm(0.5, 1.3, t); n.veta = sm(0.9, 1.7, t);
    } else if (k === 3) {
      const u = 1 - sm(0, 0.2, t);
      n.h = z.h * u; n.nad = z.nad * u; n.pod = z.pod * u; n.cisla = z.cisla * u; n.veta = z.veta * u; n.p = z.p.slice();
      n.zar = Svetlo.mezi(z.zar, 1.3, sm(0, 0.8, t)); n.exp = z.exp;
    } else if (k === 5) {
      const u = 1 - sm(0, 0.5, t);
      n.h = z.h * u; n.nad = z.nad * u; n.pod = z.pod * u; n.cisla = z.cisla * u; n.veta = z.veta * u;
      n.zar = Svetlo.mezi(z.zar, 0.9, sm(0, 2, t)); n.exp = Svetlo.mezi(z.exp, 1, sm(0, 2, t));
    }
    return n;
  }
  const PRAZDNY = { nad: 0, h: 0, cisla: 0, veta: 0, pod: 0, zar: 0.9, exp: 1, p: new Array(12).fill(1) };
  let minule = {};
  const nastavO = (el, klic, v) => { v = Math.round(cl(v) * 1000) / 1000; if (minule[klic] !== v) { el.style.opacity = v; minule[klic] = v; } };
  function texty(n) {
    nastavO(nad, 'nad', n.nad); nastavO(pod, 'pod', n.pod); nastavO(veta, 'veta', n.veta);
    pismena.forEach((sp, i) => nastavO(sp, 'p' + i, n.h * n.p[i]));
    const tlum = n.cisla > 0.02;                                     /* ztlumené písmeno svítí teple, ne šedě */
    if (minule.tlum !== tlum) { pismena.forEach((sp, i) => sp.classList.toggle('ti-tlum', tlum && UROVNE[i] < 100)); minule.tlum = tlum; }
    cisla.forEach((e, i) => nastavO(e, 'c' + i, n.cisla));
  }

  /* ---------- šev s úvodem: první obraz = poslední snímek videa ---------- */
  const konecImg = new Image(); let konecOk = false;
  konecImg.onload = () => { konecOk = true; if (sev && sev.cekaJpg) { mapa.getContext('2d').drawImage(konecImg, 0, 0, W, H); sev.cekaJpg = false; if (LK !== null && G) snimek(); } }; konecImg.src = 'media/uvod-konec.jpg';
  let sev = null;                                                    /* { mapa: true, prolnout: bool, hodiny: opacity } */
  function zachytUvod() {
    const v = document.querySelector('#s-uvod .uv-video'), gm = mapa.getContext('2d'), gz = zachyt.getContext('2d');
    gm.fillStyle = '#000'; gm.fillRect(0, 0, W, H);
    let mam = false, presne = false;
    if (v && !v.hidden && v.readyState >= 2) {
      try { gz.clearRect(0, 0, W, H); gz.drawImage(v, 0, 0, W, H); mam = true; presne = v.currentTime >= (v.duration || 81.5) - 5.7;   /* kamera úvodu stojí v konečné poloze posledních 5,8 s videa (konec odletu + dojezd) */ } catch (e) { mam = false; }
    }
    /* přesný poslední snímek videa: zůstane jako mapa; jinak se zachycený snímek během 0,4 s prolne do uloženého posledního snímku */
    if (mam && presne) gm.drawImage(zachyt, 0, 0);
    else if (konecOk) gm.drawImage(konecImg, 0, 0, W, H);
    else if (mam) gm.drawImage(zachyt, 0, 0);
    sev = { prolnout: mam && !presne ? 1 : 0, cekaJpg: !(mam && presne) && !konecOk };
    /* hodiny úvodu: kopie na stejném místě, během vteřiny zhasne */
    const ho = document.querySelector('#s-uvod .uv-hodiny');
    sev.hodiny = 0;
    if (ho) {
      const o = +getComputedStyle(ho).opacity || 0;
      if (o > 0.01) {
        const cs = getComputedStyle(ho);
        hodiny.textContent = ho.textContent;
        hodiny.style.cssText = `left:${ho.offsetLeft}px;top:${ho.offsetTop}px;width:${ho.offsetWidth}px;font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-size:${cs.fontSize};font-family:${cs.fontFamily};letter-spacing:${cs.letterSpacing};color:${cs.color};` +
          `font-variant-numeric:${cs.fontVariantNumeric};font-feature-settings:${cs.fontFeatureSettings};text-align:${cs.textAlign};min-width:${cs.minWidth};line-height:${cs.lineHeight};`;
        sev.hodiny = o;
      }
    }
  }
  function sevSnimek(t) {
    if (!sev) { mapa.style.opacity = 0; zachyt.style.opacity = 0; hodiny.style.opacity = 0; return; }
    const a = t < 0.5 ? 1 : Svetlo.mezi(1, 0.22, sm(0.5, 1.9, t)) * (1 - sm(1.9, 3.4, t));
    const m = 1 - 0.035 * sm(0.5, 3.4, t);
    mapa.style.opacity = a.toFixed(3); mapa.style.transform = `scale(${m.toFixed(4)})`;
    zachyt.style.opacity = sev.prolnout ? (1 - sm(0, 0.4, t)).toFixed(3) : 0; zachyt.style.transform = mapa.style.transform;
    hodiny.style.opacity = (sev.hodiny * (1 - sm(0.15, 0.85, t))).toFixed(3);
  }

  /* ---------- stavy a čas ---------- */
  const LK = Svetlo.ladeni('titul'), LT = Svetlo.ladeni('titult'), LF = Svetlo.ladeni('titulf');
  const HEJNO = typeof LF === 'number' ? LF : 8;                     /* výchozí doba hejna pro ladění a skoky */
  let retez = [];                                                    /* [{k, start}] nejstarší první, nejvýš 4 */
  let aktivni = false, odchazi = 0, raf = 0, vstupT = -1, krokDeck = 0;
  const ted = () => performance.now() / 1000;
  const pridej = (k, start) => { retez.push({ k, start }); if (retez.length > 4) retez.shift(); };
  function casHejna(t) {                                             /* čas hejna v posledním stavu 0 (pro přiřazení k nápisu) */
    for (let i = retez.length - 1; i >= 0; i--) { if (retez[i].k === 0) return t - retez[i].start; if (retez[i].k === 5) return t - retez[i].start + 30; }
    return HEJNO;
  }
  function konecny(k) {                                              /* hotový stav kroku bez animace */
    const t = ted();
    if (k === 0) { retez = [{ k: 0, start: t - 60 }]; }
    else { prirad(HEJNO); retez = [{ k: 0, start: t - 100 }, { k: 1, start: t - 50 }]; if (k === 2) retez.push({ k: 2, start: t - 30 }); }
    sev = null;
  }
  function ladeniRetez() {                                           /* ?titul=K&titult=T: zmrazený čas */
    const T = typeof LT === 'number' ? LT : 60, n = 1000;
    if (LK === 0) return [{ k: 0, start: n - T }];
    prirad(HEJNO);
    if (LK === 1) return [{ k: 0, start: n - HEJNO - T }, { k: 1, start: n - T }];
    if (LK === 2) return [{ k: 0, start: n - HEJNO - 40 - T }, { k: 1, start: n - 40 - T }, { k: 2, start: n - T }];
    return [{ k: 0, start: n - HEJNO - 60 - T }, { k: 1, start: n - 60 - T }, { k: 2, start: n - 20 - T }, { k: 3, start: n - T }];
  }

  function snimek() {
    const LAD = LK !== null;
    const t = LAD ? 1000 : ted();
    const rz = LAD ? ladeniRetez.cache || (ladeniRetez.cache = ladeniRetez()) : retez;
    let z = PRAZDNY;
    const sez = rz.map(r => ({ k: r.k, t: t - r.start }));
    sez.forEach(r => { z = textStav(r.k, r.t, z); });
    texty(z);
    if (LAD) { if (LK === 0 && vstupT >= 0) sevSnimek(typeof LT === 'number' ? LT : 60); else sevSnimek(99); }
    else sevSnimek(vstupT >= 0 ? t - vstupT : 99);
    if (G) kresliGL(sez, z.zar, z.exp);
  }
  function smycka() {
    raf = 0;
    if (!aktivni && !odchazi) return;
    snimek();
    if (odchazi && ted() - odchazi > ODCHOD) { vratPlatno(); return; }
    raf = requestAnimationFrame(smycka);
  }
  const spust = () => { if (!raf) raf = requestAnimationFrame(smycka); };

  /* odchod dopředu: plátno nad všemi snímky, režim screen na černé */
  let mistoPlatna = null;
  function nadVsim() {
    const pl = s.closest('.plocha'); if (!pl || !G) return false;
    mistoPlatna = gl0.nextSibling; gl0.classList.add('ti-nad-vsim'); pl.appendChild(gl0); return true;
  }
  function vratPlatno() {
    odchazi = 0;
    if (gl0.parentNode !== s) { gl0.classList.remove('ti-nad-vsim'); s.insertBefore(gl0, mistoPlatna && mistoPlatna.parentNode === s ? mistoPlatna : null); }
    if (G && !aktivni) { G.bindFramebuffer(G.FRAMEBUFFER, null); G.clearColor(0, 0, 0, 1); G.clear(G.COLOR_BUFFER_BIT); }
  }

  /* bez WebGL nebo bez pohybu: hotový stav kroku jen textem */
  function staticky() {
    const k = krokDeck;
    let z = PRAZDNY;
    if (k >= 1) z = textStav(1, 99, z);
    if (k >= 2) z = textStav(2, 99, z);
    texty(z); sevSnimek(99);
    gl0.style.display = 'none';
    if (k === 0) {                                                   /* krok 0 bez pohybu: město z posledního snímku úvodu */
      sev = { prolnout: 0, hodiny: 0, cekaJpg: !konecOk };
      if (konecOk) mapa.getContext('2d').drawImage(konecImg, 0, 0, W, H);
      mapa.style.opacity = 1; mapa.style.transform = '';
    }
  }

  /* ---------- příprava ---------- */
  rozvrh();
  BODY = vzorkuj();
  xmin = Math.min.apply(null, BODY.map(b => b[0])); xmax = Math.max.apply(null, BODY.map(b => b[0]));
  ZAP = geom.p.map(p => 0.1 + 1.15 * cl((p.x + p.w * 0.6 - xmin) / (xmax - xmin)) + 0.08 + 0.85);
  prirad(HEJNO);
  const maGL = initGL();
  if (maGL) nahrajText();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    const f = geom.font, w = geom.width; rozvrh();
    if (f !== geom.font || w !== geom.width) {                       /* písmo se načetlo jinak: body nápisu znovu */ BODY = vzorkuj(); xmin = Math.min.apply(null, BODY.map(b => b[0])); xmax = Math.max.apply(null, BODY.map(b => b[0])); prirad(casHejna(ted())); if (G) nahrajText(); }
  });

  /* ---------- události decku ---------- */
  s.addEventListener('krok', e => {
    const k = e.detail.k, t = ted(), pred = krokDeck;
    krokDeck = k;
    if (!G) { staticky(); return; }
    if (LK !== null) return;
    if (e.detail.hned) { konecny(k); }
    else if (k === pred + 1) { if (k === 1) { prirad(casHejna(t)); nahrajText(); } pridej(k, t); }
    else if (k === pred - 1) pridej(k === 1 ? 4 : 5, t);
    else konecny(k);
    snimek();
  });
  s.addEventListener('vstup', e => {
    aktivni = true;
    if (odchazi) vratPlatno();
    if (!G) { staticky(); return; }
    gl0.style.display = '';
    const zUvodu = e.detail.dopredu && document.querySelector('#s-uvod') && document.querySelector('#s-uvod').classList.contains('odchazi');
    if (e.detail.dopredu && LK === null) {
      if (zUvodu) { zachytUvod(); vstupT = ted(); retez = [{ k: 0, start: vstupT }]; }
      else { konecny(0); vstupT = -1; }                              /* skok adresou (#2) nebo jiný předchozí snímek: hotové hejno */
    } else if (LK !== null) {
      if (LK === 0) { zachytUvod(); sev.prolnout = 0; sev.hodiny = 0; vstupT = 0; }
    } else { vstupT = -1; sev = null; }
    snimek(); spust();
  });
  let dopreduVen = false;
  s.addEventListener('pred-dalsi', () => { dopreduVen = krokDeck >= 2; });
  s.addEventListener('pred-predchozi', () => { dopreduVen = false; });
  s.addEventListener('odchod', () => {
    aktivni = false;
    if (dopreduVen && G && LK === null && !REDUKCE) {
      dopreduVen = false;
      const t = ted(); pridej(3, t);
      sev = null; vstupT = -1;
      if (nadVsim()) { odchazi = t; snimek(); spust(); return; }
    }
    dopreduVen = false;
    cancelAnimationFrame(raf); raf = 0;
  });
  s.addEventListener('tisk', () => { krokDeck = 2; const g = G; G = null; staticky(); G = g; });
  window.titulInfo = { N, hodina: ULICE.hodina, ulice: ULICE.ulice, geom: () => geom, gl: () => (G ? 'webgl' + VER + ' ' + FB.typ : 'zadne') };
})();
