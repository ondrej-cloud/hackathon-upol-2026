/* 08b varianta F · Jedna ulice ve městě (sekce s-rok-f, snímek města data-mesto). Vychází z js/s08b-rok-d.js (ta se nemění):
   rok jako dlouhá expozice (365 nocí, každá noc tenký svislý tah světla, jas = výkon lampy) nad skutečnou ulicí 17. listopadu
   ve 3D kulise (scéna mapa3d-src/src/sceny/08-rok-f.js). Průběh, texty a čísla jako rok:e (js/s08b-rok-e.js):
   Krok 0: po dosednutí kamery jedna noc 17:00 → 7:00 (NOC0 s). Hodiny vpravo nahoře, lampy i štítek podle plánu města, rok plánu
           se kreslí zleva doprava s nocí (studeně bíle). Po doběhu studené −24 % (DATA.rok.souhrn). Pak obraz stojí v 7:00.
   Krok 1: svislá čára na x 960. Vlevo vše dál podle plánu (lampy x < 960, rok plánu, −24 %), vpravo podle provozu: noc znovu
           od 17:00 (NOC1 s), lampy vpravo uberou v 19:00, vlevo ve 22:00, pravá půlka roku se přelije do teplého (tmavšího) roku
           podle provozu se studeným obrysem plánu. Asi 5 s po stisku teplé −39 %. Po doběhu hodiny přejdou na 21:00 (vlevo 100 %,
           vpravo 75 %) a obraz stojí. Nic neběží dokola.
   Skok z adresy, krok zpět, omezený pohyb a tisk: rovnou konečný stav kroku (k0 7:00, k1 21:00).
   Lampy: 3D lampy scény berou jas z s._rokf.jasLampy(px); bez WebGL (mp-bez-3d) kreslí skript šest 2D lamp jako rok:e.
   Ladění: ?rokf_hodina=21.5 zastaví hodiny. */
(function () {
  'use strict';
  const s = document.getElementById('s-rok-f'); if (!s) return;
  if (!window.Varianty) {                                           /* pojistka bez přepínače variant */
    const v = new URLSearchParams(location.search).get('var') || '';
    if (!/(^|,)rok:f(,|$)/.test(v)) { s.remove(); return; }
  }
  if (!window.DATA || !window.Pravidla || !window.Svetlo) return;
  const R = DATA.rok, U = (DATA.ulice || []).find(u => u.profil_id === 550);
  if (!R || !U || !R.souhrn) return;

  const platno = s.querySelector('.rf-platno'), g = platno.getContext('2d');

  /* ---------- data ---------- */
  const PLAN_H = U.vykon_plan || Pravidla.rozpisPlan(U.aut_za_hodinu, U.pruhu, R.trida);              /* výkon po hodinách (17. listopadu) */
  const PROVOZ_H = U.vykon_podle_provozu || Pravidla.rozpisProvoz(U.aut_za_hodinu, U.pruhu, R.trida);
  const USPORA = { plan: Math.round(R.souhrn.plan.uspora_pct), provoz: Math.round(R.souhrn.provoz.uspora_pct) };

  /* ---------- čas ---------- */
  const OD_N = 17, DO_N = 31, STOJI = 21;                           /* noc 17:00 → 7:00, konečný stav kroku 1 ve 21:00 */
  const NOC0 = 4.5, NOC1 = 6.5, START = 0.1, CISLO_PO = 0.3, PROVOZ_PO = 5, PAUZA1 = 0.9;   /* s */
  const RAMPA = 0.16;
  const lad = (() => { const v = Svetlo.ladeni('rokf_hodina'); if (typeof v !== 'number') return null; const h = v < 12 ? v + 24 : v; return Math.max(OD_N, Math.min(DO_N, h)); })();
  function prubeh(u) {                                              /* rozjezd, stálá rychlost, dojezd (jako rok:e) */
    u = Math.max(0, Math.min(1, u)); const a = RAMPA, v = 1 / (1 - a);
    if (u < a) return v * u * u / (2 * a);
    if (u > 1 - a) return 1 - v * (1 - u) * (1 - u) / (2 * a);
    return v * (u - a / 2);
  }
  const index = h => Math.floor(Math.min(h, DO_N - 1e-6)) % 24;     /* v 7:00 platí ještě poslední hodina noci */

  /* ---------- geometrie roku: sloupec 4 px = jedna noc, osa od 15:30 do 8:00 ---------- */
  const N = R.zap.length, SL = 4, X0 = 270, Y0 = 268, PXH = 17, OD = 15.5, HODIN = 16.5;
  const W = N * SL, H = Math.round(HODIN * PXH), Y1 = Y0 + H;
  const yH = h => (h - OD) * PXH;
  const M = 56, PAS = 5 * SL, NPAS = Math.ceil((W + 2 * M) / PAS);
  const STRED = 960, XS = STRED - X0;                               /* dělicí čára na plátně a v poli */
  const JAS = { 100: 0.52, 75: 0.35, 50: 0.2 };
  const TAH = [0.04, 0.9, 1, 0.16];

  const plan = Pravidla.rozpisPlan(U.aut_za_hodinu, U.pruhu, R.trida);
  const provoz = [Pravidla.rozpisProvoz(U.aut_za_hodinu, U.pruhu, R.trida), Pravidla.rozpisProvoz(U.aut_za_hodinu_vikend, U.pruhu, R.trida)];
  const typRano = i => i + 1 < N ? R.typ[i + 1] : R.typ[i];
  const uroven = (i, h, rezim) => {
    if (h < 24) { const k = Math.floor(h); return rezim ? provoz[R.typ[i]][k] : plan[k]; }
    const k = Math.min(23, Math.floor(h - 24)); return rezim ? provoz[typRano(i)][k] : plan[k];
  };
  const pokryti = (i, h) => Math.max(0, Math.min(1, h < 24 ? (h - R.zap[i]) * PXH + 0.5 : (R.vyp[i] - (h - 24)) * PXH + 0.5));

  /* ---------- barvy ---------- */
  const css = getComputedStyle(s), promenna = n => css.getPropertyValue(n).trim();
  const PISMO = promenna('--pismo') || 'sans-serif', TEXT3 = promenna('--text3') || '#8e929c';
  const T = Svetlo.TEPLA, J = Svetlo.JADRO, P = Svetlo.PLAN;
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const BILA = [Math.min(255, P[0] + 40), Math.min(255, P[1] + 38), Math.min(255, P[2] + 34)];
  const barva = (druh, b) => {
    const jadro = Math.max(0, Math.min(1, (b - 0.22) / 0.36));
    const c = druh === 0 ? mix(P, BILA, 0.7 * jadro) : mix(T, J, 0.08 + 0.62 * jadro);
    return [c[0] * b, c[1] * b, c[2] * b];
  };
  const nahoda = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- předvýpočet pole po malých úlohách (jako rok:d) ---------- */
  const DAVKA = 40;
  function ulohyPole(druh, hotovo) {
    let ostre, og, img, d; const sl = new Float32Array(H), u = [];
    u.push(() => { ostre = document.createElement('canvas'); ostre.width = W; ostre.height = H; og = ostre.getContext('2d'); img = og.createImageData(W, H); d = img.data; });
    for (let i0 = 0; i0 < N; i0 += DAVKA) u.push(() => {
      for (let i = i0; i < Math.min(N, i0 + DAVKA); i++) {
        const noc = 1 + 0.07 * Math.sin(i * 0.41 + 1.3) + 0.05 * Math.sin(i * 0.13) + 0.1 * (nahoda(i, 3.7) - 0.5);
        for (let y = 0; y < H; y++) {
          const h = OD + (y + 0.5) / PXH, kr = pokryti(i, h);
          sl[y] = kr <= 0 ? 0 : kr * JAS[uroven(i, h, druh)];
        }
        for (let px = 0; px < SL; px++) {
          const x = i * SL + px, vaha = TAH[px] * noc;
          for (let y = 0; y < H; y++) {
            const b0 = (sl[Math.max(0, y - 1)] + 2 * sl[y] + sl[Math.min(H - 1, y + 1)]) / 4;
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
  function vyrobObrys() {                                           /* studený obrys plánu na teplé půlce: hrany stupňů plánu */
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
  let polePlan = null, poleProvoz = null, obrys = null;
  const ulohy = [].concat(ulohyPole(0, c => { polePlan = c; }), ulohyPole(1, c => { poleProvoz = c; }), [() => { obrys = vyrobObrys(); }]);
  const hotovo = () => !ulohy.length;
  const pracuj = ms => { const t0 = performance.now(); while (ulohy.length && performance.now() - t0 < ms) ulohy.shift()(); };
  const naPozadi = () => { if (!ulohy.length) return; pracuj(5); setTimeout(naPozadi, 24); };
  addEventListener('load', () => setTimeout(naPozadi, 300));

  const PRVNI = new Date(R.prvni_den + 'T12:00:00');
  const denVRoce = (m, d) => Math.round((new Date(PRVNI.getFullYear(), m, d, 12) - PRVNI) / 864e5);
  const MESICE = [[0, 'leden'], [3, 'duben'], [6, 'červenec'], [9, 'říjen']];
  const LETO = Math.min(N - 1, denVRoce(6, 1));

  /* ---------- text ---------- */
  const el = sel => s.querySelector(sel);
  const casEl = el('.rf-cas'), deleni = el('.rf-deleni');
  const vykonPlan = el('.rf-stitek-plan .rf-vykon span'), vykonProvoz = el('.rf-stitek-provoz .rf-vykon span');
  el('.rf-cislo-plan .rf-hodnota').textContent = '−' + USPORA.plan;
  el('.rf-cislo-provoz .rf-hodnota').textContent = '−' + USPORA.provoz;

  /* ---------- stav ---------- */
  /* k krok, t čas v kroku (záporný = noc ještě nezačala), ceka: kamera ještě letí (noc začne po dosednutí), stoji: konečný stav */
  let k = 0, t = 0, ceka = false, tc = 0, stoji = true, h = DO_N, kurA = 0;
  const min = { cas: '', plan: '', provoz: '' };
  const ve3D = () => s._rokf3d === true && !s.classList.contains('mp-bez-3d');
  function hodina() {
    if (lad !== null) return lad;
    if (stoji) return k === 1 ? STOJI : DO_N;
    if (ceka || t < 0) return OD_N;
    if (k === 0) return OD_N + (DO_N - OD_N) * prubeh(t / NOC0);
    if (t < NOC1) return OD_N + (DO_N - OD_N) * prubeh(t / NOC1);
    return t < NOC1 + PAUZA1 ? DO_N : STOJI;                         /* po noci krátce 7:00, pak hodiny přejdou na 21:00 */
  }
  const skokHodin = () => k === 1 && !stoji && lad === null && t > NOC1 + PAUZA1 - 0.4 && t < NOC1 + PAUZA1 + 0.05;
  const planJe = () => k === 1 || stoji || (!ceka && t >= NOC0 + CISLO_PO);
  const provozJe = () => k === 1 && (stoji || t >= PROVOZ_PO);
  const flare = tc => tc <= 0 ? 0 : tc < 0.12 ? 1.45 * tc / 0.12 : 1 + 0.45 * Math.exp(-(tc - 0.12) / 0.3);
  /* odkrytí roku plánu (krok 0) a roku provozu (krok 1, jen vpravo od čáry) v místě xc pole */
  const ePlan = xc => (k === 1 || stoji) ? 1 : ceka ? 0 : flare(t - NOC0 * Math.max(0, Math.min(1, xc / W)));
  const eProvoz = xc => k !== 1 ? 0 : stoji ? 1 : ceka ? 0 : flare(t - NOC1 * Math.max(0, Math.min(1, (xc - XS) / (W - XS))));
  const vykonV = (px, hh) => (k === 1 && px >= STRED ? PROVOZ_H : PLAN_H)[index(hh)];
  /* jas 3D lampy na x plátna (stejné měřítko jako pole: 100 % → 1, 75 % → 0,67, 50 % → 0,38) */
  const jasLampy = px => Math.pow(vykonV(px, h) / 100, 1.4);
  s._rokf = { jasLampy, get hodina() { return h; } };

  function zmena(span, txt, bylo) {
    span.textContent = txt;
    if (stoji || !bylo) return;
    span.classList.remove('rf-zmena'); void span.offsetWidth; span.classList.add('rf-zmena');
  }
  function text() {
    const c = Svetlo.cas(Math.floor(h * 4 + 1e-6) / 4);
    if (c !== min.cas) { casEl.textContent = c; min.cas = c; }
    const p = PLAN_H[index(h)] + ' %', q = PROVOZ_H[index(h)] + ' %';
    if (p !== min.plan) { zmena(vykonPlan, p, min.plan); min.plan = p; }
    if (q !== min.provoz) { zmena(vykonProvoz, q, min.provoz); min.provoz = q; }
    s.classList.toggle('rf-dve', k === 1);
    s.classList.toggle('rf-noc', !ceka || stoji);
    s.classList.toggle('rf-cas-skok', skokHodin());
    s.classList.toggle('rf-cislo-plan-je', planJe());
    s.classList.toggle('rf-cislo-provoz-je', provozJe());
  }
  function hned() { s.classList.add('rf-bez'); text(); s.getBoundingClientRect(); s.classList.remove('rf-bez'); }

  /* ---------- kreslení ---------- */
  function cast(img, a, sx, sw) { if (img && a > 0.003) { g.globalAlpha = Math.min(1, a); g.drawImage(img, sx, 0, sw, H + 2 * M, X0 - M + sx, Y0 - M, sw, H + 2 * M); } }
  function kresliPole() {
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = false;
    const dve = k === 1;
    if (dve) { g.save(); g.beginPath(); g.rect(0, 0, STRED, 1080); g.clip(); cast(polePlan, 1, 0, W + 2 * M); g.restore(); g.save(); g.beginPath(); g.rect(STRED, 0, 1920 - STRED, 1080); g.clip(); }
    for (let kk = 0; kk < NPAS; kk++) {
      const sx = kk * PAS, sw = Math.min(PAS, W + 2 * M - sx), xc = sx + sw / 2 - M;
      if (dve && X0 - M + sx + sw < STRED) continue;
      const e0 = ePlan(xc), e1 = eProvoz(xc), u = dve ? Math.min(1, e1) : 0;
      cast(polePlan, Math.min(1, e0) * (1 - u), sx, sw); if (!dve) cast(polePlan, Math.max(0, e0 - 1), sx, sw);
      if (dve) { cast(poleProvoz, Math.min(1, e1), sx, sw); cast(poleProvoz, Math.max(0, e1 - 1), sx, sw); cast(obrys, u, sx, sw); }
    }
    if (dve) g.restore();
    g.globalAlpha = 1;
  }
  function kresliKurzor(dt) {                                       /* tenká čárkovaná linka hodiny přes rok */
    const cil = skokHodin() ? 0 : (stoji ? (k === 1 || lad !== null ? 1 : 0) : ceka || t < 0 ? 0 : (k === 0 && t > NOC0 + 0.2 ? 0 : 1));
    kurA = dt > 0 ? Svetlo.plynule(kurA, cil, dt, skokHodin() ? 20 : 6) : cil;
    if (kurA <= 0.01) return;
    const y = Math.round(Y0 + yH(Math.min(h, OD + HODIN - 0.05)));
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1;
    g.strokeStyle = Svetlo.rgba(P, 0.55 * kurA); g.lineWidth = 2; g.setLineDash([10, 8]);
    g.beginPath(); g.moveTo(X0, y); g.lineTo(X0 + W, y); g.stroke(); g.setLineDash([]);
  }
  function kresliPopisky() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const a = Math.min(1, ePlan(0));
    const osa = (hh, barvaTextu, aa, tucne, vpravo) => {
      if (aa <= 0.01) return;
      const y = Y0 + yH(hh);
      g.globalAlpha = aa; g.fillStyle = barvaTextu; g.font = (tucne ? '700' : '500') + ' 24px ' + PISMO; g.textBaseline = 'middle';
      if (vpravo) { g.textAlign = 'left'; g.fillText(Svetlo.cas(hh), X0 + W + 24, y + 1); g.fillRect(X0 + W + 6, y - 1, 10, 2); }
      else { g.textAlign = 'right'; g.fillText(Svetlo.cas(hh), X0 - 24, y + 1); g.fillRect(X0 - 16, y - 1, 10, 2); }
    };
    osa(24, TEXT3, a); osa(30, TEXT3, a);
    osa(22, Svetlo.rgba(P, 1), a, true);
    if (k === 1) osa(19, Svetlo.rgba(T, 1), Math.min(1, eProvoz(W)), true, true);
    /* západ a východ slunce v létě, měsíce pod polem (objeví se, až je kreslení mine) */
    const al = Math.min(1, ePlan(LETO * SL)), xl = X0 + LETO * SL;
    g.font = '500 24px ' + PISMO; g.fillStyle = TEXT3; g.textAlign = 'center'; g.globalAlpha = al;
    g.textBaseline = 'alphabetic'; g.fillText('západ slunce', xl, Y0 + yH(R.zap[LETO]) - 14);
    g.textBaseline = 'top'; g.fillText('východ slunce', xl, Y0 + yH(24 + R.vyp[LETO]) + 12);
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    MESICE.forEach(([m, nazev]) => { const x = denVRoce(m, 1) * SL; g.globalAlpha = Math.min(1, ePlan(x + 60)); if (g.globalAlpha > 0.01) g.fillText(nazev, X0 + x, Y1 + 36); });
    g.globalAlpha = 1;
  }
  /* bez WebGL: šest 2D lamp jako rok:e (svítidla na x 178 … 1748) tam, kde jinak stojí 3D řada (pata y 790), jas podle stejného
     rozpisu; pata stožáru je vpravo od svítidla jako v rok:d (269 / 668 výšky) */
  const LAMPY_X = [178, 492, 806, 1120, 1434, 1748], lampy2d = LAMPY_X.map(() => 1), ZEM2D = 790, VYSKA2D = 140;
  function kresliLampy(dt) {
    if (ve3D()) return;
    g.globalCompositeOperation = 'source-over';
    LAMPY_X.forEach((x, i) => {
      const cil = jasLampy(x);
      lampy2d[i] = dt > 0 ? Svetlo.plynule(lampy2d[i], cil, dt, 11) : cil;
      Svetlo.lampa(g, x + 269 * VYSKA2D / 668, ZEM2D, VYSKA2D, Math.min(1, lampy2d[i]), { barva: T });
    });
  }
  function kresli(dt) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, 1920, 1080);
    kresliPole(); kresliKurzor(dt); kresliLampy(dt);   /* popisky roku (osy, měsíce, slunce) vypnuté: kresliPopisky() */
  }

  function snimek(_, dt) {
    dt = dt || 0;
    if (!hotovo()) pracuj(6);
    if (ceka) {                                                     /* noc začne, až kamera dosedne (a pole je spočítané) */
      tc += dt;
      const leti = ve3D() && typeof s._rokfLeti === 'function' && s._rokfLeti();
      if (tc > 0.4 && !leti && hotovo()) { ceka = false; t = -START; }
      if (tc > 4.5 || !ve3D() && tc > 0.4) s.classList.remove('rf-let');   /* pojistka: bez scény nadpis nečeká */
    } else if (!stoji) {
      t += dt;
      if (k === 1 && t > NOC1 + PAUZA1 + 1.2) stoji = true;
      if (k === 0 && t > NOC0 + 2) stoji = true;
    }
    h = hodina();
    kresli(dt);
    text();
  }

  /* ---------- události decku ---------- */
  s.addEventListener('krok', e => {
    const nove = e.detail.k, zpet = nove < k, okamzite = !!e.detail.hned || Svetlo.REDUKCE;
    k = nove; t = 0; ceka = false;
    stoji = okamzite || zpet || lad !== null;
    h = hodina();
    if (stoji) hned(); else text();
  });
  /* noc běží jen při příchodu stiskem z předchozího snímku (mapa); skok adresou (#6) nebo z jiného snímku = konečný stav */
  let odesel = null;
  document.querySelectorAll('.slajd').forEach(x => x.addEventListener('odchod', () => { odesel = x; }));
  const zPredchoziho = () => { const v = Array.from(document.querySelectorAll('.slajd')), i = v.indexOf(s); return i > 0 && odesel === v[i - 1]; };
  s.addEventListener('vstup', e => {
    const zMapy = zPredchoziho(); odesel = null;
    if (e.detail && e.detail.dopredu && zMapy && !Svetlo.REDUKCE && lad === null) {
      stoji = false; ceka = true; tc = 0; t = 0; kurA = 0;
      s.classList.add('rf-let');                                     /* nadpis až kolem 88 % přeletu (třídu sundá scéna 08-rok-f) */
    } else { stoji = true; ceka = false; s.classList.remove('rf-let'); }
    h = hodina(); min.plan = min.provoz = '';
    pracuj(4); kresli(0); hned();
  });
  s.addEventListener('tisk', () => {
    while (ulohy.length) ulohy.shift()();
    k = 1; stoji = true; ceka = false; t = 0; h = hodina(); kurA = 1; kresli(0); hned();
  });
  Svetlo.smycka(s, snimek);
  h = hodina(); text();
})();
