/* 08b varianta D · 365 nocí nad městem: kopie js/s08b-rok-c.js (varianta C, ta se nemění) zúžená na sekci s-rok-d. Sekce je snímek
   města (data-mesto): pod polem je ztlumená 3D kulisa (scéna mapa3d-src/src/sceny/08-rok-d.js) a místo 2D řady lamp svítí skutečné
   lampy na 17. listopadu. Jejich jas scéna bere odsud: s._rokd.jasLampy(px) (stejný výpočet jako u 2D lamp, podle x na plátně),
   s._rokd.hodina a s._rokd.kurK (čas a podíl kurzoru). Bez WebGL (mp-bez-3d) nebo bez scény kreslí 2D řadu jako varianta C.
   ?rokd_stin=0 vypne zastínění města (třída rd-bez-stinu).
   Původní popis varianty C: Stejná data jako js/s08b-rok.js (365 nocí na 17. listopadu, shora dolů čas od 15:30
   do 8:00, výkon lampy 100 / 75 / 50 %), ale kreslená světlem: každá noc je tenký svislý tah světla (rozteč 4 px: asi 2 px světla,
   2 px tmy) složený aditivně se září a jemným zrnem, celé pole vypadá jako fotografie jedné lampy exponovaná celý rok.
   Pod polem řada dvanácti lamp (jedna na měsíc, pracovní den nejblíž 15.).
   Krok 0: rok se natočí noc po noci zleva doprava (4 s), lampy se rozsvěcují s kreslením, datum běží až k „dnes“, plán studeně, −24 %.
   Pak po sloupci dneška sjíždí kurzor noci (17:00 → 7:00 za 14 s, pořád dokola) s tenkou vodorovnou linkou přes pole: každá lampa
   svítí přesně tak, jak její noc svítí v hodině linky (podle plánu ubere ve 22:00), vedle řady běží hodiny a úroveň.
   Krok 1: zleva přejde teplá vlna (2 s), co proti plánu ztmavlo, na chvíli teple zazáří a pohasne, studený obrys plánu zůstane
   jako tenká linka, −39 %. Kurzor začne znovu v 17:00 a lampy uberou podle provozu už v 19:00.
   Výběr varianty: ?var=rok:d (js/00-varianty.js). Bez přepínače si to skript ošetří sám: bez ?var=rok:d svou sekci odstraní.
   Ladění: ?rokd_anim=1 přehraje nástup (a v kroku 1 i vlnu) i při skoku z adresy; ?rokd_hodina=21.5 zastaví kurzor v dané hodině. */
(function () {
  'use strict';
  const s = document.getElementById('s-rok-d'); if (!s) return;
  if (!window.Varianty) {                                           /* pojistka, dokud v decku není přepínač variant */
    const v = new URLSearchParams(location.search).get('var') || '';
    if (/(^|,)rok:d(,|$)/.test(v)) { const o = document.getElementById('s-rok'); if (o) o.remove(); } else { s.remove(); return; }
  }
  if (!window.DATA || !window.Pravidla || !window.Svetlo) return;
  const R = DATA.rok, U = DATA.ulice.find(u => u.profil_id === 550);
  if (!R || !U) return;

  const platno = s.querySelector('.rd-platno'), g = platno.getContext('2d');
  const elHodnota = s.querySelector('.rd-hodnota');
  if (Svetlo.ladeni('rokd_stin') === 0) s.classList.add('rd-bez-stinu');

  /* ---------- geometrie: sloupec 4 px = jedna noc, hodina 25 px, osa od 15:30 do 8:00 (sazba: obsah od y 272, pás y 1000+ patří zdroji) ---------- */
  const N = R.zap.length, SL = 4, X0 = 270, Y0 = 338, PXH = 25, OD = 15.5, HODIN = 16.5;
  const W = N * SL, H = Math.round(HODIN * PXH), Y1 = Y0 + H;
  const yH = h => (h - OD) * PXH;                                   /* h: večer 15,5–24, ráno 24–32 */
  const M = 56;                                                     /* okraj pomocných pláten pro záři */
  const PAS = 5 * SL, NPAS = Math.ceil((W + 2 * M) / PAS);           /* pole se odkrývá po pásech pěti nocí */
  const KRESLENI = 4.0, VLNA = 2.0, NABEH = 0.28;                    /* s */
  const JAS = { 100: 0.52, 75: 0.35, 50: 0.2 };                      /* jas výkonu lampy ve špičce tahu (poměr jako originál); záře ho zhruba zdvojí */
  /* profil jednoho sloupce (4 px): asi 2 px světla a 2 px tmy, okraje tahu měkké, ať se při zmenšení na projektoru nedělá moaré */
  const TAH = [0.04, 0.9, 1, 0.16];
  const ROZDIL = 2.2;                                                /* zesílení záblesku ztmavnutí */
  /* číslo v kroku 1 doběhne −24 → −39 % za CISLO_BEH s, vlna jde dál 2 s (jako rok:c po prověrce celku: do 1,2 s žádná čísla mimo scénář) */
  const CISLO_BEH = 1.0;
  const ZEM = 984, VYSKA = 112;                                     /* řada lamp pod polem */
  const KUR_OD = 17, KUR_DO = 31, KUR_RYCHLOST = 1.0;                /* kurzor 17:00 → 7:00, hodina za vteřinu (14 s) */
  const KUR_PAUZA = 1.1, KUR_START = 0.9, KUR_PO_VLNE = 0.35;        /* s: pauza na konci noci, prodleva po kreslení a po vlně */

  /* ---------- rozpisy ---------- */
  const plan = Pravidla.rozpisPlan(U.aut_za_hodinu, U.pruhu, R.trida);
  const provoz = [Pravidla.rozpisProvoz(U.aut_za_hodinu, U.pruhu, R.trida), Pravidla.rozpisProvoz(U.aut_za_hodinu_vikend, U.pruhu, R.trida)];
  const typRano = i => i + 1 < N ? R.typ[i + 1] : R.typ[i];        /* po půlnoci platí typ dalšího dne */
  const uroven = (i, h, rezim) => {
    if (h < 24) { const k = Math.floor(h); return rezim ? provoz[R.typ[i]][k] : plan[k]; }
    const k = Math.min(23, Math.floor(h - 24)); return rezim ? provoz[typRano(i)][k] : plan[k];
  };
  const pokryti = (i, h) => Math.max(0, Math.min(1, h < 24 ? (h - R.zap[i]) * PXH + 0.5 : (R.vyp[i] - (h - 24)) * PXH + 0.5));
  const svitiV = (i, h) => h >= R.zap[i] && h < 24 + R.vyp[i];     /* lampa noci i svítí v hodině h */
  /* průměrný jas noci (pro lampy během kreslení), poměrně k plnému výkonu */
  const prumer = (i, rezim) => { let a = 0, n = 0; for (let y = 0; y < H; y++) { const h = OD + (y + 0.5) / PXH; if (pokryti(i, h) >= 0.5) { a += JAS[uroven(i, h, rezim)]; n++; } } return n ? a / n / JAS[100] : 0; };

  /* ---------- barvy ---------- */
  const css = getComputedStyle(s), promenna = n => css.getPropertyValue(n).trim();
  const PISMO = promenna('--pismo') || 'sans-serif', TEXT = promenna('--text') || '#f5f5f7', TEXT3 = promenna('--text3') || '#8e929c';
  const T = Svetlo.TEPLA, J = Svetlo.JADRO, P = Svetlo.PLAN;
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  /* 0 plán studeně, 1 provoz teple, 2 rozdíl (teplé jádro); jasná místa se přelijí do jádra světla, ať plný výkon září a není šedý */
  const BILA = [Math.min(255, P[0] + 40), Math.min(255, P[1] + 38), Math.min(255, P[2] + 34)];
  const barva = (druh, b) => {
    const jadro = Math.max(0, Math.min(1, (b - 0.22) / 0.36));
    const c = druh === 0 ? mix(P, BILA, 0.7 * jadro) : mix(T, J, druh === 2 ? 0.55 : 0.08 + 0.62 * jadro);
    return [c[0] * b, c[1] * b, c[2] * b];
  };
  const nahoda = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- pole jako expozice: pixel po pixelu, pak záře rozmazanými kopiemi ----------
     Předvýpočet je rozložený do malých úloh (asi 3–6 ms), běží po načtení na pozadí; když se na snímek vstoupí dřív, dopočítá se po
     snímcích animace a kreslení počká ve tmě. Žádná úloha nezdrží snímek o víc než pár milisekund. */
  const DAVKA = 40;                                                 /* nocí v jedné úloze */
  function ulohyPole(druh, hotovo) {
    let ostre, og, img, d; const sl = new Float32Array(H), u = [];
    u.push(() => { ostre = document.createElement('canvas'); ostre.width = W; ostre.height = H; og = ostre.getContext('2d'); img = og.createImageData(W, H); d = img.data; });
    for (let i0 = 0; i0 < N; i0 += DAVKA) u.push(() => {
      for (let i = i0; i < Math.min(N, i0 + DAVKA); i++) {
        const noc = 1 + 0.07 * Math.sin(i * 0.41 + 1.3) + 0.05 * Math.sin(i * 0.13) + 0.1 * (nahoda(i, 3.7) - 0.5);   /* každá noc trochu jiná (počasí, mlha) */
        for (let y = 0; y < H; y++) {
          const h = OD + (y + 0.5) / PXH, kr = pokryti(i, h);
          if (kr <= 0) { sl[y] = 0; continue; }
          const p = JAS[uroven(i, h, 0)], q = JAS[uroven(i, h, 1)];
          sl[y] = kr * (druh === 0 ? p : druh === 1 ? q : Math.max(0, p - q) * ROZDIL);
        }
        for (let px = 0; px < SL; px++) {
          const x = i * SL + px, vaha = TAH[px] * noc;
          for (let y = 0; y < H; y++) {
            const b0 = (sl[Math.max(0, y - 1)] + 2 * sl[y] + sl[Math.min(H - 1, y + 1)]) / 4;   /* měkký přechod mezi stupni */
            if (b0 <= 0) continue;
            const c = barva(druh, b0 * vaha * (1 + 0.09 * (nahoda(x, y) - 0.5))), o = (y * W + x) * 4;
            d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
          }
        }
      }
    });
    let c, cg;
    u.push(() => { og.putImageData(img, 0, 0); c = document.createElement('canvas'); c.width = W + 2 * M; c.height = H + 2 * M; cg = c.getContext('2d'); cg.drawImage(ostre, M, M); cg.globalCompositeOperation = 'lighter'; });
    [[4, 0.3], [14, 0.2], [44, 0.2]].forEach(([r, a]) => u.push(() => { cg.filter = 'blur(' + r + 'px)'; cg.globalAlpha = a; cg.drawImage(ostre, M, M); cg.filter = 'none'; cg.globalAlpha = 1; }));
    u.push(() => hotovo(c));
    return u;
  }
  /* studený obrys plánu: tenká linka na každé hraně stupně plánu (22:00, 0:00, ráno 4:00 a 5:00) */
  function vyrobObrys() {
    const c = document.createElement('canvas'); c.width = W + 2 * M; c.height = H + 2 * M;
    const cg = c.getContext('2d');
    for (let i = 0; i < N; i++) {
      for (let hb = Math.ceil(R.zap[i]); hb < 24 + R.vyp[i]; hb++) {
        if (plan[(hb + 23) % 24] === plan[hb % 24]) continue;
        cg.fillStyle = Svetlo.rgba(P, hb <= 24 ? 0.6 : 0.32);
        cg.fillRect(M + i * SL, M + yH(hb) - 0.75, SL, 1.5);
      }
    }
    return c;
  }
  let polePlan = null, poleProvoz = null, poleRozdil = null, obrys = null;
  const ulohy = [].concat(ulohyPole(0, c => { polePlan = c; }), ulohyPole(1, c => { poleProvoz = c; }), ulohyPole(2, c => { poleRozdil = c; }), [() => { obrys = vyrobObrys(); }]);
  const hotovo = () => !ulohy.length;
  const MER = Svetlo.ladeni('rokd_mer') === 1 ? (window.__rokdUlohy = []) : null;   /* ladění: délky úloh předvýpočtu v ms */
  const pracuj = ms => { const t0 = performance.now(); while (ulohy.length && performance.now() - t0 < ms) { const t1 = performance.now(); ulohy.shift()(); if (MER) MER.push(Math.round((performance.now() - t1) * 10) / 10); } };
  const priprav = () => { while (ulohy.length) ulohy.shift()(); };   /* jen pro tisk */
  const naPozadi = () => { if (!ulohy.length) return; pracuj(5); setTimeout(naPozadi, 24); };
  addEventListener('load', () => setTimeout(naPozadi, 400));

  /* ---------- kalendář, lampy, popisky ---------- */
  const PRVNI = new Date(R.prvni_den + 'T12:00:00');
  const denVRoce = (m, d) => Math.round((new Date(PRVNI.getFullYear(), m, d, 12) - PRVNI) / 864e5);
  const dnes = (() => { const z = Svetlo.ladeni('rokd_dnes'); if (typeof z === 'number') return z; const d = new Date(); return d.getFullYear() === PRVNI.getFullYear() ? denVRoce(d.getMonth(), d.getDate()) : -1; })();
  const KS = dnes >= 0 && dnes < N ? dnes : N - 1;                   /* sloupec, po kterém jede kurzor */
  const GEN = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
  const datum = i => { const d = new Date(PRVNI.getFullYear(), 0, 1 + i, 12); return d.getDate() + '. ' + GEN[d.getMonth()]; };
  const MESICE = [[0, 'leden'], [3, 'duben'], [6, 'červenec'], [9, 'říjen']];
  const vsedni = i => R.typ[i] === 0 && typRano(i) === 0;            /* večer i ráno pracovní den */
  const LAMPY = Array.from({ length: 12 }, (_, m) => {
    let i = Math.min(N - 1, denVRoce(m, 15));
    for (let k = 0; k < 4 && !vsedni(i); k++) i = vsedni(i + 1) ? i + 1 : vsedni(i - 1) ? i - 1 : i + 1;   /* nejbližší pracovní den */
    i = Math.max(0, Math.min(N - 1, i)); const x = X0 + i * SL + SL / 2;
    return { i, x, pata: x + 269 * VYSKA / 668, prumer: [prumer(i, 0), prumer(i, 1)], jas: 0 };
  });
  const LI = LAMPY[10].i;                                            /* listopadová lampa: podle ní hodiny u řady ukazují úroveň */
  const LETNI = (() => { for (let i = 1; i < N; i++) if (R.zap[i] - R.zap[i - 1] > 0.5) return i; return -1; })();
  const LETO = Math.min(N - 1, denVRoce(6, 1));                     /* kde stojí popisky západu a východu slunce */
  const stredPasu = (i, rezim, stupen) => {                         /* střed nejdelšího úseku daného stupně v noci i (všední den) */
    let nej = null, od = null, n = 0;
    for (let y = 0; y <= H; y++) {
      const h = OD + (y + 0.5) / PXH, ok = y < H && pokryti(i, h) >= 0.5 && (h < 24 ? (rezim ? provoz[0][Math.floor(h)] : plan[Math.floor(h)]) : (rezim ? provoz[0][Math.min(23, Math.floor(h - 24))] : plan[Math.min(23, Math.floor(h - 24))])) === stupen;
      if (ok && od === null) od = y;
      if (!ok && od !== null) { if (y - od > n) { n = y - od; nej = (od + y) / 2; } od = null; }
    }
    return nej;
  };
  /* stupně u pravého okraje pole, ve výšce pásů posledních nocí roku; jednotný styl, svítí ten, ve kterém je právě kurzor */
  const STUPNE = [100, 75, 50].map(v => ({ v, text: v + ' %', y: [stredPasu(N - 1, 0, v), stredPasu(N - 1, 1, v)], a: 0 }));

  /* ---------- stav ---------- */
  const anim = Svetlo.ladeni('rokd_anim') === 1, STOP = typeof Svetlo.ladeni('rokd_hodina') === 'number' ? Svetlo.ladeni('rokd_hodina') : Svetlo.REDUKCE ? 21.5 : null;   /* omezený pohyb: kurzor stojí v 21:30 */
  let tK = 1e3, tV = 1e3, cil = 0, odkud = 0, cas = 0, zobrazeno = '', dtTed = 0;
  /* kurzor: kurH hodina (17–31), kurA viditelnost linky, kurK podíl, kterým kurzor řídí lampy, kurCeka čeká na konec kreslení / vlny */
  let kurH = KUR_OD, kurA = 0, kurK = 0, kurPauza = 0, kurCeka = 'kresleni';
  const flare = tc => tc <= 0 ? 0 : tc < 0.12 ? 1.45 * tc / 0.12 : 1 + 0.45 * Math.exp(-(tc - 0.12) / 0.3);
  function stav(xc) {                                               /* xc: x v poli (0–W) → odkrytí e, podíl provozu u, záblesk f */
    const v = Math.max(0, Math.min(1, xc / W)), tw = tV - VLNA * v;
    const u = odkud + (cil - odkud) * Svetlo.hladce(tw / NABEH);
    const f = cil === 1 && odkud === 0 && tw > 0 ? Math.min(1, tw / 0.15) * Math.exp(-Math.max(0, tw - 0.15) / 0.45) : 0;
    return { e: flare(tK - KRESLENI * v), u, f };
  }
  const hlava = () => Math.max(0, Math.min(1, tK / KRESLENI));      /* kam dojelo kreslení (0–1) */

  function posunKurzor(dt) {
    if (kurCeka === 'kresleni' && tK >= KRESLENI + KUR_START) { kurCeka = ''; kurH = KUR_OD; kurPauza = 0; }
    if (kurCeka === 'vlna' && tV >= VLNA + NABEH + KUR_PO_VLNE) { kurCeka = ''; kurH = KUR_OD; kurPauza = 0; }
    if (kurCeka) { kurA = Math.max(0, kurA - dt / 0.35); kurK = Math.max(0, kurK - dt / 0.35); return; }   /* hodiny zhasnou s linkou, lampy přejdou na průměr noci */
    kurK = Math.min(1, kurK + dt / 0.8);
    if (typeof STOP === 'number') { kurH = STOP; kurA = Math.min(1, kurA + dt / 0.5); return; }   /* ladění: kurzor stojí */
    if (kurPauza > 0) {                                              /* konec noci: linka zhasne, pak začne znovu v 17:00 */
      kurPauza -= dt; kurA = Math.max(0, kurA - dt / 0.4);
      if (kurPauza <= 0) { kurH = KUR_OD; kurPauza = 0; }
      return;
    }
    kurA = Math.min(1, kurA + dt / 0.5);
    kurH += dt * KUR_RYCHLOST;
    if (kurH >= KUR_DO) { kurH = KUR_DO; kurPauza = KUR_PAUZA; }
  }
  /* jak svítí lampa noci i v hodině h při podílu provozu u (poměrně k plnému výkonu, stejné jasy jako pole) */
  const lampaV = (i, h, u) => svitiV(i, h) ? (JAS[uroven(i, h, 0)] * (1 - u) + JAS[uroven(i, h, 1)] * u) / JAS[100] : 0;

  function kresliPole() {
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = false;
    if (tK > KRESLENI + 2.5 && tV > VLNA + NABEH + 2.5) {           /* ustáleno: celé pole naráz, jemné dýchání expozice */
      const pole = cil ? poleProvoz : polePlan; if (!pole) return;
      g.globalAlpha = 1; g.drawImage(pole, X0 - M, Y0 - M);
      if (cil && obrys) g.drawImage(obrys, X0 - M, Y0 - M);
      g.globalAlpha = Svetlo.REDUKCE ? 0 : 0.04 * (0.5 - 0.5 * Math.cos(cas * 1.1)); if (g.globalAlpha > 0.002) g.drawImage(pole, X0 - M, Y0 - M);
      g.globalAlpha = 1; return;
    }
    const cast = (img, a, sx, sw) => { if (img && a > 0.003) { g.globalAlpha = Math.min(1, a); g.drawImage(img, sx, 0, sw, H + 2 * M, X0 - M + sx, Y0 - M, sw, H + 2 * M); } };
    for (let k = 0; k < NPAS; k++) {
      const sx = k * PAS, sw = Math.min(PAS, W + 2 * M - sx), st = stav(sx + sw / 2 - M);
      if (st.e <= 0.001) continue;
      const a = Math.min(1, st.e), nav = Math.max(0, st.e - 1);      /* nav: přeexponování v čele kreslení (lampa se rozsvítí) */
      cast(polePlan, a * (1 - st.u), sx, sw); cast(polePlan, nav * (1 - st.u), sx, sw);
      cast(poleProvoz, a * st.u, sx, sw); cast(poleProvoz, nav * st.u, sx, sw);
      cast(poleRozdil, st.f * a, sx, sw);
      cast(obrys, st.u * a, sx, sw);
    }
    g.globalAlpha = 1;
  }

  /* kurzor dnešní noci: tenká studená linka hodiny přes celé pole a na sloupci dneška krátký jasný tah (jas = výkon v té hodině) */
  function kresliKurzor() {
    if (kurA <= 0.01) return;
    const y = Math.round(Y0 + yH(kurH)), xd = X0 + KS * SL + SL / 2, u = stav(KS * SL).u;
    g.globalCompositeOperation = 'lighter';
    /* čárkovaně, ať se nesplete s plnými linkami plánu v kroku 1; 2 px, aby ji projektor neztratil */
    g.strokeStyle = Svetlo.rgba(P, 0.6 * kurA); g.lineWidth = 2; g.setLineDash([10, 8]);
    g.beginPath(); g.moveTo(X0, y); g.lineTo(X0 + W, y); g.stroke(); g.setLineDash([]);
    g.fillStyle = Svetlo.rgba(P, 0.7 * kurA); g.fillRect(X0 - 14, y - 1, 10, 2); g.fillRect(X0 + W + 4, y - 1, 10, 2);
    const v = lampaV(KS, kurH, u);
    Svetlo.zar(g, xd, y, 40, 0.6 * kurA * (0.35 + 0.65 * v), T);
    /* tmavý podklad pod bodem: v jasném pásu 100 % se jinak bílý bod ztratí mezi bílými tahy */
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(5,6,9,' + (0.75 * kurA).toFixed(3) + ')'; g.fillRect(xd - 14, y - 6, 28, 12);
    g.fillStyle = Svetlo.rgba(T, kurA * (0.75 + 0.25 * v)); g.fillRect(xd - 10, y - 2, 20, 4);
  }

  /* jas lampy na x plátna (pro 3D lampy scény 08-rok-d): stejné jako cilJas 2D lamp, podle listopadové lampy (pracovní den) */
  const PRUMER_LI = LAMPY[10].prumer;
  function jasLampy(px) {
    const st = stav(px - X0);
    if (st.e <= 0.001) return 0;
    const cela = tK < KRESLENI ? 0.35 * Math.exp(-(((px - X0 - hlava() * W) / 60) ** 2)) : 0;
    const prum = PRUMER_LI[0] * (1 - st.u) + PRUMER_LI[1] * st.u;
    return Math.min(1.3, st.e) * ((prum + cela) * (1 - kurK) + lampaV(LI, kurH, st.u) * kurK + 0.35 * st.f);
  }
  s._rokd = { jasLampy, get hodina() { return kurH; }, get kurK() { return kurK; } };
  const ve3D = () => s._rokd3d === true && !s.classList.contains('mp-bez-3d');

  function kresliLampy() {
    if (ve3D()) return;                                             /* svítí skutečné lampy kulisy */
    const klid = Math.max(0, Math.min(1, (tK - KRESLENI - 0.5) / 1.5));
    LAMPY.forEach((l, k) => {
      const st = stav(l.x - X0);
      if (st.e <= 0.001) { l.jas = 0; Svetlo.lampa(g, l.pata, ZEM, VYSKA, 0, { bezSvetla: true }); return; }
      const dych = Svetlo.REDUKCE ? 1 : 1 + 0.03 * klid * (1 - kurK) * Math.sin(cas * 1.25 - k * 0.42);
      const cela = tK < KRESLENI ? 0.35 * Math.exp(-(((l.x - X0 - hlava() * W) / 60) ** 2)) : 0;   /* lampa u čela kreslení naskočí s právě kreslenou nocí */
      const prum = l.prumer[0] * (1 - st.u) + l.prumer[1] * st.u;
      const cilJas = Math.min(1.3, st.e) * ((prum + cela) * (1 - kurK) + lampaV(l.i, kurH, st.u) * kurK + 0.35 * st.f) * dych;
      l.jas = kurK > 0 ? Svetlo.plynule(l.jas, cilJas, dtTed, 11) : cilJas;   /* změna stupně dojede za zlomek vteřiny, ne skokem */
      Svetlo.lampa(g, l.pata, ZEM, VYSKA, Math.min(1, l.jas), { barva: T });   /* lampa svítí vždy teple; plán a provoz u lamp nese jas */
    });
  }

  /* text s číslicemi stejně širokými (plátno neumí tabular-nums), zarovnaný vpravo k x */
  function tabulkove(text, x, y) {
    const w0 = g.measureText('0').width; let w = 0; const sirky = [...text].map(z => { const s = /\d/.test(z) ? w0 : g.measureText(z).width; w += s; return s; });
    g.textAlign = 'left'; let xx = x - w;
    [...text].forEach((z, k) => { g.fillText(z, xx + (/\d/.test(z) ? (w0 - g.measureText(z).width) / 2 : 0), y); xx += sirky[k]; });
  }

  function kresliPopisky() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineWidth = 1;
    const st0 = stav(0), e0 = Math.min(1, st0.e), xh = hlava() * W;
    /* čas vlevo: 22:00 studeně (plán), 19:00 teple (provoz), půlnoc a šest ráno šedě */
    g.font = '500 24px ' + PISMO; g.textAlign = 'right'; g.textBaseline = 'middle';
    const osa = (h, barvaTextu, a, tucne) => {
      if (a <= 0.01) return;
      const y = Y0 + yH(h);
      g.globalAlpha = a; g.fillStyle = barvaTextu; g.font = (tucne ? '700' : '500') + ' 24px ' + PISMO;
      g.fillText(Svetlo.cas(h), X0 - 24, y + 1); g.fillRect(X0 - 16, y - 1, 10, 2);
    };
    osa(24, TEXT3, e0); osa(30, TEXT3, e0);
    osa(22, Svetlo.rgba(P, 1), e0, true);
    osa(19, Svetlo.rgba(T, 1), e0 * st0.u, true);
    /* stupně u pravého okraje pole (jednotně 24 px, šedě; stupeň, ve kterém je kurzor, svítí teple) */
    const spr = stav(W), ap = Math.min(1, spr.e), ted = kurK > 0.01 ? uroven(LI, kurH, spr.u >= 0.5 ? 1 : 0) : -1;
    g.font = '600 24px ' + PISMO; g.textAlign = 'left'; g.textBaseline = 'middle';
    STUPNE.forEach(p => {
      if (p.y[0] === null) return; const y = Y0 + Svetlo.mezi(p.y[0], p.y[1] === null ? p.y[0] : p.y[1], spr.u);
      p.a = Svetlo.plynule(p.a, p.v === ted ? kurK : 0, dtTed, 8);
      const c = mix([142, 146, 156], T, p.a);
      g.globalAlpha = ap; g.fillStyle = Svetlo.rgba(c.map(Math.round), 1);
      g.fillText(p.text, X0 + W + 20, y + 1);
    });
    /* západ a východ slunce u hran, letní čas u schodu */
    const sl = stav(LETO * SL), al = Math.min(1, sl.e), xl = X0 + LETO * SL;
    g.font = '500 24px ' + PISMO; g.fillStyle = TEXT3; g.textAlign = 'center'; g.globalAlpha = al;
    g.textBaseline = 'alphabetic'; g.fillText('západ slunce', xl, Y0 + yH(R.zap[LETO]) - 18);
    g.textBaseline = 'top'; g.fillText('východ slunce', xl, Y0 + yH(24 + R.vyp[LETO]) + 16);
    if (LETNI > 0) {
      const sd = stav(LETNI * SL); g.globalAlpha = Math.min(1, sd.e) * 0.9; g.font = '500 24px ' + PISMO; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillText('letní čas', X0 + LETNI * SL + 10, Y0 + yH(R.zap[LETNI]) - 14);
    }
    /* měsíce: čárky a čtyři názvy se objeví, až je kreslení mine */
    g.strokeStyle = TEXT3; g.fillStyle = TEXT3; g.font = '500 24px ' + PISMO; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    for (let m = 0; m < 12; m++) {
      const x = denVRoce(m, 1) * SL; g.globalAlpha = 0.55 * Math.max(0, Math.min(1, (xh - x) / 30));
      if (g.globalAlpha > 0.01) { g.beginPath(); g.moveTo(X0 + x + 0.5, Y1 + 8); g.lineTo(X0 + x + 0.5, Y1 + 16); g.stroke(); }
    }
    MESICE.forEach(([m, nazev]) => { const x = denVRoce(m, 1) * SL; g.globalAlpha = Math.max(0, Math.min(1, (xh - x - 210) / 60)); if (g.globalAlpha > 0.01) g.fillText(nazev, X0 + x, Y1 + 44); });
    /* datum běží s kreslením, po průchodu dneškem zůstane „dnes“ s kurzorem dnešní noci */
    g.textAlign = 'center'; g.fillStyle = TEXT; g.strokeStyle = TEXT;
    const ih = Math.min(N - 1, Math.floor(hlava() * N));
    const naDnes = dnes >= 0 && dnes < N && ih >= dnes && tK > 0;
    if (tK > 0 && (naDnes || tK < KRESLENI)) {
      const i = naDnes ? dnes : ih, x = X0 + i * SL + SL / 2;
      g.globalAlpha = naDnes ? 1 : Math.min(1, tK / 0.25);
      g.font = '600 24px ' + PISMO; g.fillText(naDnes ? 'dnes' : datum(i), x, Y1 + 44);
      g.beginPath(); g.moveTo(x, Y1 + 6); g.lineTo(x, Y1 + 18); g.stroke();
      if (naDnes) {                                                 /* tenké čáry po stranách sloupce dneška */
        const ya = Y0 + yH(R.zap[dnes]) - 10, yb = Y0 + yH(24 + R.vyp[dnes]) + 10, xd = X0 + dnes * SL;
        g.globalAlpha = Svetlo.REDUKCE ? 0.6 : 0.42 + 0.18 * Math.sin(cas * 1.6);
        g.fillRect(xd - 2, ya, 1, yb - ya); g.fillRect(xd + SL + 1, ya, 1, yb - ya);
      }
    }
    /* hodiny u řady lamp: čas linky studeně, výkon lamp teple (zarovnané pod časy osy) */
    if (kurK > 0.01) {
      const u = stav(LAMPY[10].x - X0).u, v = uroven(LI, kurH, u >= 0.5 ? 1 : 0);
      const hh = Math.floor(kurH * 4 + 1e-6) / 4;                    /* po čtvrthodinách, ať se číslice nemíhají */
      g.globalAlpha = kurK; g.textBaseline = 'alphabetic';
      g.font = '600 30px ' + PISMO; g.fillStyle = Svetlo.rgba(P, 1); tabulkove(Svetlo.cas(hh), X0 - 24, ZEM - VYSKA + 14);
      g.font = '600 30px ' + PISMO; g.fillStyle = Svetlo.rgba(T, 1); tabulkove(v + ' %', X0 - 24, ZEM - VYSKA + 52);
    }
    g.globalAlpha = 1; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  }

  function hodnota() {
    const A = R.souhrn.plan.uspora_pct, B = R.souhrn.provoz.uspora_pct;
    const k = A, v =                                                /* krok 0: hned konečných −24 % (jako rok:c, dřív běželo −3, −16 … a řečník už říkal 24) */
       tV < 0 ? 0 : Math.max(0, Math.min(1, tV / CISLO_BEH));       /* krok 1: −24 → −39 % do 1 s (dřív s vlnou 2,3 s) */
    const x = cil === 1 && odkud === 0 ? k + (B - A) * Svetlo.hladce(v) : cil === 0 && odkud === 1 ? B + (k - B) * Svetlo.hladce(v) : cil ? B : k;
    const t = Math.round(x) < 1 ? '0' : '−' + Math.round(x);              /* na začátku 0, ne −0 */
    if (t !== zobrazeno) { elHodnota.textContent = t; zobrazeno = t; }
  }

  function kresli() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, 1920, 1080);
    kresliPole();
    kresliKurzor();
    kresliLampy();
    kresliPopisky();
    hodnota();
  }

  /* ---------- události decku ---------- */
  function nastav(k, hned) {
    const novy = k >= 1 ? 1 : 0;
    if (hned || Svetlo.REDUKCE) { cil = odkud = novy; tV = 1e3; }
    else if (novy !== cil) { odkud = cil; cil = novy; tV = 0; if (!kurCeka || kurCeka === 'vlna') kurCeka = 'vlna'; }
    s.classList.toggle('rd-teple', cil === 1);
  }
  s.addEventListener('krok', e => nastav(e.detail.k, e.detail.hned));
  s.addEventListener('vstup', e => {
    if ((e.detail && e.detail.dopredu || anim) && !Svetlo.REDUKCE) {
      tK = -0.35;                                                   /* krátká tma, než začne expozice */
      if (anim && cil === 1) { odkud = 0; tV = -(KRESLENI + 0.8); }
      kurCeka = 'kresleni'; kurK = 0; kurA = 0; kurH = KUR_OD;
      LAMPY.forEach(l => { l.jas = 0; });
    } else { tK = 1e3; kurCeka = ''; kurK = 1; kurA = 0; kurH = KUR_OD; kurPauza = 0; LAMPY.forEach(l => { l.jas = lampaV(l.i, kurH, cil); }); }
    STUPNE.forEach(p => { p.a = 0; });
    cas = 0; dtTed = 0; pracuj(4); kresli();
  });
  s.addEventListener('tisk', () => {
    priprav(); tK = 1e3; tV = 1e3; odkud = cil; kurCeka = ''; kurK = 1; kurA = 1; kurH = 21.5; kurPauza = 0; dtTed = 0;
    LAMPY.forEach(l => { l.jas = lampaV(l.i, kurH, cil); }); kresli();
  });
  Svetlo.smycka(s, (t, dt) => {
    const ceka = !hotovo() && tK < 0;                                /* předvýpočet ještě běží: dopočítat po kouscích, kreslení čeká ve tmě */
    if (!hotovo()) pracuj(6);
    if (!ceka) tK += dt;
    tV += dt; cas += dt; dtTed = dt;
    posunKurzor(dt);
    if (MER) { const t1 = performance.now(); kresli(); (window.__rokdSnimky = window.__rokdSnimky || []).push(Math.round((performance.now() - t1) * 10) / 10); } else kresli();
  });
})();
