/* 03 · všimli jste si · varianta c „Křivka poslední minuty“ (?var=vsimli:c). Ulice, provoz a ztmavení jsou sdílené se snímkem 02
   (window.S02.kresli, S02.provoz, S02.tma) přesně jako v originálu js/s03-vsimli.js: navázání ze snímku 02 i návrat na něj bez skoku.
   Nad ulicí kreslí světlo křivku poslední minuty (plátno .v4c-krivka): vodorovně čas od „před minutou“ (x 380) po „teď“ (x 1400),
   svisle úroveň světla (100 % na y 96, měřítko 280 px na celé světlo, takže 50 % při S02.UBRAT = 0,5 leží na y 236, nad větou).
   Hloubka poklesu, číslo u bodu i duchové jdou z S02.UBRAT, délka poklesu z S02.POMALU (teď 10 s z té minuty, stejně jako
   ztmavení během snímku 02); pokles začíná 24 s před „teď“ (snímek 02 trvá asi 20 s, pak chvíle ticha na otázce).
   Krok 1: pero jede zleva; během rovné části se ulice vrátí na plný jas (1 s), s klesající částí ztmavne zpět o S02.UBRAT (1 s).
   Krok 2: obraz se za 2,8 s vrátí na 100 % a bod vystoupá s ním; pak čárkovaná budoucnost na 100 % a tři možné poklesy, které se
   jemně ukážou a zmizí. Ladění: ?krivka_u=0.5 (krok 1 zastavený v polovině kreslení), ?krivka_t=5000 (krok 2 zastavený v čase ms). */
(function () {
  'use strict';
  const s = document.getElementById('s-vsimli-c');
  if (!s || !window.S02 || !window.Svetlo) return;
  const { TEPLA, JADRO, PLAN, rgba, zar, hladce } = Svetlo;
  const c = s.querySelector('.v4c-ulice'), g = c.getContext('2d');
  const kc = s.querySelector('.v4c-krivka'), kg = kc.getContext('2d');
  const vrstva = s.querySelector('.v4c-tma');
  const elPred = s.querySelector('.v4c-pred'), elTed = s.querySelector('.v4c-ted');
  const el100 = s.querySelector('.v4c-c100'), elDole = s.querySelector('.v4c-cdole');
  const tma = S02.tma, provoz = S02.provoz, UBRAT = S02.UBRAT;
  const POMALU = typeof S02.POMALU === 'number' ? S02.POMALU : 10000;
  const ZBYVA = Math.round((1 - UBRAT) * 100);                          /* úroveň po ztmavení v % (teď 50) */
  const ladU = Svetlo.ladeni('krivka_u'), ladT = Svetlo.ladeni('krivka_t');

  /* ---------- rozvrh křivky ---------- */
  const XL = 380, XT = 1400, XF = 1790, Y100 = 96, MERITKO = 280;       /* MERITKO: px na celé světlo (100 % → 0 %) */
  const YDOLE = Y100 + UBRAT * MERITKO;                                  /* úroveň po ztmavení (50 % na y 236) */
  const PX_S = (XT - XL) / 60;                                           /* 17 px na vteřinu */
  const XA = XT - 24 * PX_S, XB = Math.min(XT - 1, XA + POMALU / 1000 * PX_S);   /* pokles od 24 s před „teď“, trvá S02.POMALU (10 s) */
  const DX = 2.8 * PX_S, XR = XT + DX;                                   /* krok 2: návrat na 100 % trvá 2,8 s */
  const yZ = L => Y100 + (1 - L) * MERITKO;
  /* rampa 0 → 1 se zaoblenými rohy (lineární pokles, jak obraz opravdu tmavl, jen bez ostrých zlomů) */
  const ROH = 0.1;
  const rampa = u => u <= -ROH ? 0 : u >= 1 + ROH ? 1 : u < ROH ? (u + ROH) * (u + ROH) / (4 * ROH)
    : u > 1 - ROH ? 1 - (1 + ROH - u) * (1 + ROH - u) / (4 * ROH) : u;
  const urovenX = x => 1 - UBRAT * rampa((x - XA) / (XB - XA));
  const BODY = [];
  for (let x = XL; x <= XT; x += 3) BODY.push([x, yZ(urovenX(x))]);

  /* časy pera v kroku 1 (ms): chvíle na větu, rovná část, pokles, dojezd k bodu */
  const ZAC = 300, TA = 1000, TB = 1000, TC = 420, KONEC = ZAC + TA + TB + TC;
  function peroX(t) {
    if (t <= ZAC) return XL;
    t -= ZAC; if (t < TA) return XL + (XA - XL) * (t / TA);
    t -= TA; if (t < TB) return XA + (XB - XA) * (t / TB);
    t -= TB; if (t < TC) { const u = t / TC; return XB + (XT - XB) * (1 - (1 - u) * (1 - u)); }
    return XT;
  }
  /* ztmavení ulice podle pera: nejdřív z d0 na plný jas (s rovnou částí), pak s klesající částí zpět o S02.UBRAT */
  function tmaPera(t, d0) {
    const sklon = 1 - urovenX(peroX(t));
    if (t <= ZAC) return Math.max(d0, sklon);
    if (t < ZAC + TA) return d0 * (1 - hladce((t - ZAC) / TA)) + sklon;
    return sklon;
  }
  /* krok 2 (ms od začátku kroku): vzestup bodu, čárkovaná budoucnost, tři duchové možných poklesů */
  const T_VZESTUP = 2800, T_BUD0 = 2900, T_BUD = 1100, T_DUCH0 = 4300, DUCH_TRVA = 2300;
  const DUCHOVE = [{ x: 1505, t: 0 }, { x: 1668, t: 1250 }, { x: 1585, t: 2500 }];
  const DUCH_SIRKA = 90;

  /* ---------- stav ---------- */
  let k = 0, t1 = null, d0 = UBRAT, ridi = false, t2 = null, minTma = -1, minTed = -1, minTedY = -1, bodY = YDOLE;

  /* číslo u bodu a popis plátna podle S02.UBRAT (HTML má výchozí 50 %), číslo svisle na úrovni bodu */
  elDole.firstChild.nodeValue = String(ZBYVA);
  elDole.style.top = (YDOLE - 44).toFixed(1) + 'px';
  kc.setAttribute('aria-label', `Křivka světla za poslední minutu: 100 procent, pak pokles na ${ZBYVA} procent`);
  const ted = () => performance.now();
  const trida = (el, jm, ano) => { if (el.classList.contains(jm) !== ano) el.classList.toggle(jm, ano); };

  function casKrok1(now) {
    if (k === 1 && typeof ladU === 'number') return Math.max(0, Math.min(1, ladU)) * KONEC;
    return t1 === null ? KONEC : now - t1;
  }
  function casKrok2(now) {
    if (k === 2 && typeof ladT === 'number') return ladT;
    return t2 === null ? 1e9 : now - t2;
  }
  function tmaTed(now) {
    if (k === 1 && typeof ladU === 'number') return tmaPera(casKrok1(now), UBRAT);
    if (k === 2 && typeof ladT === 'number') return UBRAT * (1 - hladce(ladT / T_VZESTUP));
    if (ridi && t1 !== null) return tmaPera(now - t1, d0);
    return tma.hodnota(now);
  }
  /* pero řídí jas jen v kroku 1 zepředu; po doběhu (nebo při přerušení) předá stav sdílenému S02.tma */
  function predejTma(now, cil, trvani) {
    if (!ridi) return;
    const d = t1 !== null ? tmaPera(now - t1, d0) : cil;
    ridi = false;
    tma.nastav(cil, trvani, trvani > 1, d);
  }

  /* ---------- kresba křivky ---------- */
  function cara(pts, sirky) {
    sirky.forEach(([w, barva]) => {
      kg.lineWidth = w; kg.strokeStyle = barva; kg.beginPath();
      pts.forEach(([x, y], i) => i ? kg.lineTo(x, y) : kg.moveTo(x, y));
      kg.stroke();
    });
  }
  /* budoucnost a duchové doprava měkce dohasínají (žádný ostrý konec ani hrana plochy) */
  function dohasni(barva, a) {
    const gr = kg.createLinearGradient(XR, 0, XF, 0);
    gr.addColorStop(0, rgba(barva, a)); gr.addColorStop(0.62, rgba(barva, a)); gr.addColorStop(1, rgba(barva, 0));
    return gr;
  }
  function bod(x, y, sila, r) {
    zar(kg, x, y, 34 + 40 * sila, 0.55 * sila);
    kg.fillStyle = rgba(JADRO, 0.96); kg.beginPath(); kg.arc(x, y, r, 0, 6.2832); kg.fill();
  }
  function kresliKrivku(now) {
    if (k === 0) return;                                                   /* krok 0: plátno jen dozní (CSS ho zhasne) */
    kg.clearRect(0, 0, 1920, 440);
    kg.save(); kg.globalCompositeOperation = 'lighter'; kg.lineCap = 'round'; kg.lineJoin = 'round';
    const pero = peroX(casKrok1(now));
    const pts = [];
    for (const p of BODY) { if (p[0] >= pero) break; pts.push(p); }
    pts.push([pero, yZ(urovenX(pero))]);

    /* krok 2: vzestup, bod jde s časem (2,8 s doprava) a s jasem ulice nahoru na 100 % */
    const vzestup = k === 2 && pero >= XT, t = casKrok2(now), rp = [];
    if (vzestup) {
      const v = Math.max(0, Math.min(1, t / T_VZESTUP));
      for (let i = 1; i <= 24; i++) { const u = v * i / 24; rp.push([XT + DX * u, yZ(1 - UBRAT + UBRAT * hladce(u))]); }
    }
    const cela = pts.concat(rp), kon = cela[cela.length - 1];

    /* ubrané světlo: plocha mezi úrovní 100 % a křivkou, jemně vyplněná světlem */
    if (kon[0] > XA - 30) {
      const pl = kg.createLinearGradient(0, Y100, 0, YDOLE);
      pl.addColorStop(0, rgba(TEPLA, 0.10)); pl.addColorStop(1, rgba(TEPLA, 0.34));
      kg.fillStyle = pl; kg.beginPath(); kg.moveTo(XA - 30, Y100);
      cela.forEach(([x, y]) => { if (x >= XA - 30) kg.lineTo(x, y); });
      kg.lineTo(kon[0], Y100); kg.closePath(); kg.fill();
      /* úroveň 100 % pokračuje tence čárkovaně studenou bílou až k bodu */
      kg.setLineDash([7, 11]); kg.lineDashOffset = 0;
      cara([[XA - 30, Y100], [kon[0], Y100]], [[2, rgba(PLAN, 0.8)]]);
      kg.setLineDash([]);
    }
    /* křivka: tenké jádro světla s úzkou září */
    cara(cela, [[15, rgba(TEPLA, 0.045)], [6, rgba(TEPLA, 0.17)], [3, rgba(JADRO, 0.95)]]);

    const bx = kon[0], by = kon[1], sila = pero >= XT ? 1 : 0.45, r = pero >= XT ? 7 : 4.5;
    if (vzestup) {
      /* budoucnost: lampa svítí naplno a neví, kdy ubrat (čárkovaně) */
      const f = hladce((t - T_BUD0) / T_BUD);
      if (f > 0) {
        kg.setLineDash([12, 13]);
        cara([[XR, Y100], [XR + (XF - XR) * f, Y100]], [[6, dohasni(TEPLA, 0.1)], [2.2, dohasni(JADRO, 0.62)]]);
        kg.setLineDash([]);
      }
      /* duchové: možné poklesy v různých časech, jeden po druhém se měkce ukážou a zmizí */
      DUCHOVE.forEach(d => {
        const td = t - T_DUCH0 - d.t;
        if (td <= 0 || td >= DUCH_TRVA) return;
        const a = hladce(td / 700) * (1 - hladce((td - 1300) / 1000));
        if (a <= 0.004) return;
        const dp = [];
        for (let x = d.x - 12; x <= XF; x += 3) dp.push([x, yZ(1 - UBRAT * rampa((x - d.x) / DUCH_SIRKA))]);
        kg.fillStyle = dohasni(TEPLA, 0.12 * a); kg.beginPath(); kg.moveTo(d.x - 12, Y100);
        dp.forEach(([x, y]) => kg.lineTo(x, y)); kg.lineTo(XF, Y100); kg.closePath(); kg.fill();
        cara(dp, [[8, dohasni(TEPLA, 0.12 * a)], [2.4, dohasni(JADRO, 0.76 * a)]]);
      });
    }
    bod(bx, by, sila, r);
    kg.restore();
    bodY = by;
    return bx;
  }

  /* ---------- popisky ---------- */
  function popisky(now, bx, by) {
    const t = casKrok1(now);
    const krok1 = k >= 1, dojel = t >= KONEC - 120;
    trida(elPred, 'je', krok1 && t >= ZAC - 200);
    trida(el100, 'je', krok1 && t >= ZAC - 200);
    trida(elTed, 'je', krok1 && dojel);
    trida(elDole, 'je', krok1 && dojel);
    trida(elDole, 'pryc', k === 2);
    /* „teď“ visí pod bodem a jde s ním (v kroku 2 doprava a nahoru na 100 %) */
    /* (při vzestupu uhne doprava od stoupající čáry, aby ji nekřížil) */
    const v = k === 2 && typeof bx === 'number' ? Math.max(0, Math.min(1, (bx - XT) / DX)) : 0;
    const x = (k === 2 && typeof bx === 'number' ? bx : XT) + 40 * hladce((v - 0.25) / 0.35), y = (k === 2 && typeof by === 'number' ? by : YDOLE) + 26;
    if (Math.abs(x - minTed) + Math.abs(y - minTedY) > 0.2) { elTed.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`; minTed = x; minTedY = y; }
  }

  /* ---------- smyčka ---------- */
  function snimek(_, dt) {
    const now = ted();
    if (ridi && t1 !== null && now - t1 >= KONEC) predejTma(now, UBRAT, 1);  /* pero dojelo: obraz stojí na 50 % (1 − UBRAT) */
    const v = tmaTed(now);
    if (Math.abs(v - minTma) > 0.00005) { vrstva.style.opacity = v.toFixed(4); minTma = v; }
    provoz.tik(Svetlo.REDUKCE ? 0 : (dt || 0), S02.AUT_KONEC);
    S02.kresli(g, 1, null);
    if (zrcadlo && now < zrcadloDo) { zrcadlo.globalCompositeOperation = 'source-over'; zrcadlo.globalAlpha = 1; zrcadlo.drawImage(c, 0, 0); }
    const bx = kresliKrivku(now);
    popisky(now, bx, bodY);
  }
  let zrcadlo = null, zrcadloDo = 0;

  s.addEventListener('krok', e => {
    const nove = e.detail.k, zpet = nove < k, hned = !!e.detail.hned || Svetlo.REDUKCE, now = ted();
    if (nove === 0) {
      t1 = null; t2 = null;
      if (ridi) predejTma(now, UBRAT, 1000);                             /* zpět uprostřed kreslení: plynule zpět na 50 % */
      else if (!hned && zpet && tma.hodnota(now) < UBRAT - 0.003) tma.nastav(UBRAT, 1000, true);
    }
    if (nove === 1) {
      t2 = null;
      if (hned) {
        predejTma(now, UBRAT, 1); t1 = null;
        if (tma.hodnota(now) < UBRAT - 0.003) tma.nastav(UBRAT, 1, false, UBRAT);
      } else if (zpet) {                                                  /* z kroku 2: křivka hned celá, obraz plynule zpět na 50 % */
        predejTma(now, UBRAT, 1000); t1 = null;
        tma.nastav(UBRAT, 1000, true);
      } else {                                                            /* zepředu: pero kreslí a řídí jas ulice */
        d0 = tma.hodnota(now); t1 = now; ridi = true;
      }
    }
    if (nove === 2) {
      if (hned) { predejTma(now, 0, 1); t1 = null; t2 = null; tma.nastav(0, 1, false, 0); }
      else {
        const od = ridi && t1 !== null ? tmaPera(now - t1, d0) : tma.hodnota(now);
        ridi = false;                                                     /* pero dokreslí, jas už vede návrat na 100 % */
        tma.nastav(0, T_VZESTUP, true, od);
        t2 = now;
      }
    }
    k = nove;
    snimek(0, 0);
  });
  s.addEventListener('vstup', () => {
    if (!tma.je) tma.nastav(UBRAT, 1, false, UBRAT);                    /* přímo na snímek: rovnou ztmaveno */
    if (!provoz.auta.length || Math.abs(provoz.aut - S02.AUT_KONEC) > 60) provoz.naplnit(S02.AUT_KONEC);
    zrcadloDo = 0; s.classList.remove('na-02');
    if (!Svetlo.REDUKCE) {
      const c2 = document.querySelector('#s-problem.odchazi .p2-platno');   /* jen když se přichází ze snímku 02 */
      if (c2) { zrcadlo = c2.getContext('2d'); zrcadloDo = performance.now() + 900; }
    }
    minTma = -1; snimek(0, 0);
  });
  s.addEventListener('odchod', () => {
    zrcadloDo = 0;
    if (ridi) predejTma(ted(), UBRAT, 1);                                /* odchod uprostřed kreslení: obraz zůstane na 50 % */
    t1 = null;
  });
  /* návrat na snímek 02 v kroku 0: prolnutí bez tmy jako u originálu (třídy na-02 a z-03, viz css/s03-vsimli-c.css a js/s02-problem.js) */
  s.addEventListener('pred-predchozi', () => {
    const s2 = document.getElementById('s-problem');
    if (k !== 0 || Svetlo.REDUKCE || !s2 || s.previousElementSibling !== s2) return;
    s.classList.add('na-02'); s2.classList.add('z-03');
  });
  s.addEventListener('tisk', () => { provoz.naplnit(S02.AUT_KONEC); S02.kresli(g, 1, null); });

  const dokresli = () => { try { S02.kresli(g, 1, null); } catch (e) { /* ulice se překreslí v dalším snímku */ } };
  window.addEventListener('ulice-pripravena', dokresli);
  if (S02.pripraveno && typeof S02.pripraveno.then === 'function') S02.pripraveno.then(dokresli, () => {});

  Svetlo.smycka(s, snimek);
  S02.kresli(g, 1, null);
})();
