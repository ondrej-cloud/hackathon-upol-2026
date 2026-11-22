/* 03 · všimli jste si, varianta b „Chybějící polovina“ (?var=vsimli:b, slajdy/03-vsimli-b.html, css/s03-vsimli-b.css).
   Stejná ulice jako na snímku 02 (window.S02.kresli), sdílený provoz a ztmavení (S02.provoz, S02.tma) jako v js/s03-vsimli.js:
   navázání ze snímku 02 i návrat na něj je prolnutí bez tmy a auta se nezdvojují (zrcadlo plátna).
   Úbytek světla jako TVAR:
     krok 0  jen otázka, ulice ztmavená o S02.UBRAT (dnes o polovinu, navazuje na 02).
     krok 1  0–1,2 s: ulice se plynule vrátí na plný jas (před minutou) a u každé lampy se tenkou studenou linkou obtáhne obrys
             jejího světla při 100 % (kužel pod lampou a stopa na vozovce), nahoře „100 %“.
             1,2–3,0 s: obraz ztmavne zpět o S02.UBRAT a světlo se uvnitř obrysů stáhne na šířku TED = 1 − UBRAT (dnes na
             polovinu, plocha tvaru je přesně polovina); mezi obrysem a světlem zůstane prázdná polovina. Číslice odpočítá
             100 → 50 % (je to přímo jas obrazu, cíl z UBRAT); značka u popisku „teď“ je kužel zúžený také na TED.
     krok 2  světlo se do obrysů vrátí lampu po lampě zleva doprava (celé plátno za 2,8 s na 100 %), pak obrysy zmizí.
             Lampy nereagují na auta. Jas se nikde nemění rychleji než za 1 s.
   Zpět a skok adresou dají konečný stav kroku (zpět plynule za asi 1 s). */
(function () {
  'use strict';
  const s = document.getElementById('s-vsimli-b');
  if (!s || !window.S02) return;
  const W = 1920;
  /* geometrie ulice ze snímku 02 (js/s02-problem.js a render media/ulice): svítidla na y ≈ 600, kužel končí u zábradlí,
     stopa světla na vozovce leží pod obrubníkem */
  const LAMPY = [178, 492, 806, 1120, 1434, 1748];
  const HLAVA = 607, KUZEL_HORE = 15, KUZEL_Y = 818, KUZEL_DOLE = 128;   /* kužel: polovina šířky nahoře a u zábradlí */
  const OBRUBNIK = 915, STOPA_RX = 140, STOPA_RY = 64;                   /* stopa na vozovce: dolní půlelipsa od obrubníku */
  const PRUH = 0.5;                                                      /* o kolik ztmavne ulice mimo světlo teď (krytí černé) */
  const PLAN = [198, 205, 217];                                          /* --plan, studená bílá jen pro obrys „před minutou“ */
  const ROZSVIT = 1200, ROZESTUP = 320, STAH = 1800, NAVRAT = 1200;      /* ms: krok 1 návrat na 100 %, stažení; krok 2 po lampách */

  const c = s.querySelector('.v4b-platno'), g = c.getContext('2d');
  const gp = s.querySelector('.v4b-pas').getContext('2d'), go = s.querySelector('.v4b-obrys').getContext('2d');
  const vrstva = s.querySelector('.v4b-tma'), cisloEl = s.querySelector('.v4b-cislo b');
  const tma = S02.tma, provoz = S02.provoz, UBRAT = S02.UBRAT;
  const TED = 1 - UBRAT;                                                  /* světlo teď: podíl šířky = podíl plochy (UBRAT 0,5 → polovina) */
  const hladce = Svetlo.hladce;
  /* značka u popisku „teď“: stejný kužel jako „před minutou“ (střed 16, polovina šířky nahoře 3, dole 14), zúžený na TED */
  const znacka = s.querySelector('.v4b-ted path');
  if (znacka) { const h = (3 * TED).toFixed(2), d = (14 * TED).toFixed(2); znacka.setAttribute('d', `M${16 - h} 1 L${16 - d} 25 L${16 + +d} 25 L${16 + +h} 1 Z`); }

  /* plynulý přechod jedné hodnoty: od → cil za ms, začíná v t0 (zpoždění = t0 v budoucnu) */
  const nova = v => ({ od: v, cil: v, t0: 0, ms: 1 });
  const hodnota = (p, t) => p.od + (p.cil - p.od) * hladce((t - p.t0) / p.ms);
  function jed(p, cil, ms, zpozdeni, t, od) { p.od = od === undefined ? hodnota(p, t) : od; p.cil = cil; p.t0 = t + (zpozdeni || 0); p.ms = Math.max(1, ms); }
  const hned = (p, v) => { p.od = p.cil = v; p.t0 = 0; p.ms = 1; };

  const obrys = nova(0);                                                 /* krytí obrysů 0–1 */
  const kresba = nova(1);                                                /* jak daleko je obrys dotažený od svítidla dolů, 0–1 */
  const pas = LAMPY.map(() => nova(0));                                  /* 0 = světlo vyplní obrys, 1 = staženo na TED */
  const zbyva = LAMPY.map(() => nova(0));                                /* krok 2: ztmavení u každé lampy zvlášť (místo S02.tma) */
  let k = 0, faze2 = 0, aktivni = false, minTma = -1, minKlic = '', minN = -1;
  let zrcadlo = null, zrcadloDo = 0;

  /* plocha světla jedné lampy jako jeden tvar: kužel v mlze, sloupec přes chodník a stopa na vozovce; sirka 1 = 100 %, TED = teď */
  function tvar(q, x, sirka) {
    q.moveTo(x - KUZEL_HORE * sirka, HLAVA); q.lineTo(x - KUZEL_DOLE * sirka, KUZEL_Y); q.lineTo(x - STOPA_RX * sirka, OBRUBNIK);
    q.ellipse(x, OBRUBNIK, STOPA_RX * sirka, STOPA_RY, 0, Math.PI, 0, true);
    q.lineTo(x + KUZEL_DOLE * sirka, KUZEL_Y); q.lineTo(x + KUZEL_HORE * sirka, HLAVA); q.closePath();
  }

  /* obrys při 100 % (bez horní hrany, ta by šla přes svítidlo) je jedna silueta bez vodorovných čar; kreslí se od svítidla
     dolů, na obě strany zároveň: bok kužele, chodník a půlka dolního oblouku stopy */
  const STOPA_CTVRT = Math.PI * (3 * (STOPA_RX + STOPA_RY) - Math.sqrt((3 * STOPA_RX + STOPA_RY) * (STOPA_RX + 3 * STOPA_RY))) / 4;
  const BOK = Math.hypot(KUZEL_DOLE - KUZEL_HORE, KUZEL_Y - HLAVA) + Math.hypot(STOPA_RX - KUZEL_DOLE, OBRUBNIK - KUZEL_Y) + STOPA_CTVRT;
  function obrysy(q, u) {
    q.beginPath();
    LAMPY.forEach(x => [-1, 1].forEach(d => {
      q.moveTo(x + d * KUZEL_HORE, HLAVA); q.lineTo(x + d * KUZEL_DOLE, KUZEL_Y); q.lineTo(x + d * STOPA_RX, OBRUBNIK);
      q.ellipse(x, OBRUBNIK, STOPA_RX, STOPA_RY, 0, d > 0 ? 0 : Math.PI, Math.PI / 2, d < 0);
    }));
    q.setLineDash(u >= 1 ? [] : [u * BOK, 2 * BOK]); q.stroke();
    q.setLineDash([]);
  }

  function kresliTvar(t) {
    const ob = hodnota(obrys, t), kr = hodnota(kresba, t), ps = pas.map(p => hodnota(p, t)), zb = zbyva.map(p => hodnota(p, t));
    const klic = [ob, kr, ...ps, ...zb].map(v => Math.round(v * 2000)).join(',');
    if (klic === minKlic) return;
    minKlic = klic;
    /* úbytek: v pásu každé lampy ztmavne všechno mimo světlo teď (pravidlo sudé–liché), tedy i chodník a vozovka za obrysem;
       chybějící část (1 − TED) mezi obrysem a světlem je stejně tmavá jako okolí. Měkký okraj dává CSS. */
    gp.clearRect(0, 0, W, 1080);
    LAMPY.forEach((x, i) => {
      if (ps[i] < 0.002) return;
      const uvnitr = 1 - (1 - TED) * ps[i];
      const l = i ? (LAMPY[i - 1] + x) / 2 : 0, r = i < LAMPY.length - 1 ? (x + LAMPY[i + 1]) / 2 : W;
      gp.beginPath(); gp.rect(l, HLAVA, r - l, 1080 - HLAVA); tvar(gp, x, uvnitr);
      gp.fillStyle = `rgba(0,0,0,${(PRUH * ps[i]).toFixed(4)})`; gp.fill('evenodd');
    });
    go.clearRect(0, 0, W, 1080);
    /* krok 2: světlo se vrací lampu po lampě; mezi lampami plynule */
    if (zb.some(v => v > 0.0005)) {
      const gr = go.createLinearGradient(0, 0, W, 0);
      LAMPY.forEach((x, i) => gr.addColorStop(x / W, `rgba(0,0,0,${Math.max(0, zb[i]).toFixed(4)})`));
      go.fillStyle = gr; go.fillRect(0, 0, W, 1080);
    }
    if (ob > 0.002 && kr > 0.002) {
      go.strokeStyle = `rgba(${PLAN.join(',')},${(0.5 * ob).toFixed(3)})`;
      go.lineWidth = 1.5; go.lineJoin = 'round'; go.lineCap = 'butt';
      obrysy(go, kr);
    }
  }

  function snimek(_, dt) {
    const t = performance.now();
    if (faze2 && t >= faze2) {                                           /* krok 1, druhá fáze: světlo se stáhne na TED */
      faze2 = 0;
      tma.nastav(UBRAT, STAH, true, 0);
      pas.forEach(p => jed(p, 1, STAH, 0, t));
    }
    const v = tma.hodnota(t);
    if (Math.abs(v - minTma) > 0.00005) { vrstva.style.opacity = v.toFixed(4); minTma = v; }
    provoz.tik(Svetlo.REDUKCE ? 0 : (dt || 0), S02.AUT_KONEC);
    S02.kresli(g, 1, null);
    /* prolnutí ze snímku 02: jeho plátno (stejná ulice) ještě doznívá pod tímto; dostává stejný obraz, aby se auta nezdvojovala */
    if (zrcadlo && t < zrcadloDo) { zrcadlo.globalCompositeOperation = 'source-over'; zrcadlo.globalAlpha = 1; zrcadlo.drawImage(c, 0, 0); }
    kresliTvar(t);
    if (k === 1) {                                                       /* číslice = jas obrazu; v první fázi „před minutou“ 100 */
      const n = faze2 ? 100 : Math.round(100 * (1 - v));
      if (n !== minN) { cisloEl.textContent = String(n); minN = n; }
    }
  }

  s.addEventListener('krok', e => {
    const nove = e.detail.k, zpet = nove < k, t = performance.now();
    const ihned = !!e.detail.hned || Svetlo.REDUKCE;
    faze2 = 0;
    s.classList.toggle('zpet', zpet && !ihned);                          /* zpět: popisky bez zpoždění (css) */
    if (nove === 0) {
      if (ihned) {
        hned(obrys, 0); pas.forEach(p => hned(p, 0)); zbyva.forEach(p => hned(p, 0));
        if (aktivni) tma.nastav(UBRAT, 1, false, UBRAT);                 /* skok adresou uvnitř snímku; při příchodu se tma nemění */
      } else {
        if (tma.hodnota(t) < UBRAT - 0.003) tma.nastav(UBRAT, 900, true);
        jed(obrys, 0, 600, 0, t); pas.forEach(p => jed(p, 0, 800, 0, t)); zbyva.forEach(p => jed(p, 0, 800, 0, t));
      }
    }
    if (nove === 1) {
      if (ihned) {
        tma.nastav(UBRAT, 1, false, UBRAT);
        hned(obrys, 1); hned(kresba, 1); pas.forEach(p => hned(p, 1)); zbyva.forEach(p => hned(p, 0));
      } else if (zpet) {                                                 /* zpět z kroku 2: rovnou konečný stav kroku 1, plynule */
        tma.nastav(UBRAT, 1000, true);
        hned(kresba, 1); jed(obrys, 1, 600, 0, t); pas.forEach(p => jed(p, 1, 1000, 0, t)); zbyva.forEach(p => jed(p, 0, 1000, 0, t));
      } else {                                                           /* vpřed: nejdřív plný jas a obrysy, pak stažení */
        tma.nastav(0, ROZSVIT, true);
        hned(obrys, 1); hned(kresba, 0); jed(kresba, 1, 1000, 150, t); pas.forEach(p => jed(p, 0, 600, 0, t)); zbyva.forEach(p => jed(p, 0, 600, 0, t));
        faze2 = t + ROZSVIT;
        cisloEl.textContent = '100'; minN = 100;
      }
    }
    if (nove === 2) {
      if (ihned) {
        tma.nastav(0, 1, false, 0);
        hned(obrys, 0); pas.forEach(p => hned(p, 0)); zbyva.forEach(p => hned(p, 0));
      } else {
        /* ztmavení přejde ze společné vrstvy do vrstvy po lampách (stejná hodnota, žádný skok) a vrací se zleva doprava */
        const d = tma.hodnota(t);
        tma.nastav(0, 1, false, 0);
        LAMPY.forEach((_, i) => {
          jed(zbyva[i], 0, NAVRAT, i * ROZESTUP, t, Math.max(d, hodnota(zbyva[i], t)));
          jed(pas[i], 0, NAVRAT, i * ROZESTUP, t);
        });
        if (hodnota(kresba, t) < 0.98) { hned(kresba, hodnota(kresba, t)); jed(obrys, 0, 600, 0, t); }   /* rychlý dvojí stisk: nedotažený obrys hned zhasne */
        else jed(obrys, 0, 700, (LAMPY.length - 1) * ROZESTUP + NAVRAT - 100, t);
      }
    }
    k = nove;
    snimek(0, 0);
  });
  s.addEventListener('vstup', e => {
    aktivni = true;
    if (!e.detail.dopredu && k === 0) tma.nastav(UBRAT, 1, false, UBRAT);   /* skok adresou na #4: rovnou ztmaveno o UBRAT */
    else if (!tma.je) tma.nastav(UBRAT, 1, false, UBRAT);               /* přímo na snímek: rovnou ztmaveno */
    if (!provoz.auta.length || Math.abs(provoz.aut - S02.AUT_KONEC) > 60) provoz.naplnit(S02.AUT_KONEC);
    zrcadloDo = 0; s.classList.remove('na-02');                         /* na-02 nastavuje tento skript při návratu na 02 */
    if (!Svetlo.REDUKCE) {
      const c2 = document.querySelector('#s-problem.odchazi .p2-platno'); /* jen když se přichází ze snímku 02 */
      if (c2) { zrcadlo = c2.getContext('2d'); zrcadloDo = performance.now() + 900; }
    }
    minTma = -1; minKlic = ''; snimek(0, 0);
  });
  s.addEventListener('odchod', () => {
    aktivni = false; zrcadloDo = 0;
    if (faze2) { faze2 = 0; tma.nastav(UBRAT, STAH, true); }            /* odchod uprostřed kroku 1: ztmavení doběhne samo */
  });
  /* návrat na snímek 02 (šipka zpět v kroku 0): prolnutí bez tmy, stejně jako v originálu (css/s02-problem.css z-03) */
  s.addEventListener('pred-predchozi', () => {
    const s2 = document.getElementById('s-problem');
    if (k !== 0 || Svetlo.REDUKCE || !s2 || s.previousElementSibling !== s2) return;
    s.classList.add('na-02'); s2.classList.add('z-03');
  });
  s.addEventListener('tisk', () => { provoz.naplnit(S02.AUT_KONEC); S02.kresli(g, 1, null); });

  /* cesta s path-tracovanou ulicí: data dorazí až po načtení skriptu; hotovou ulici překreslíme, i když smyčka zrovna neběží */
  const dokresli = () => { try { S02.kresli(g, 1, null); } catch (e) { /* ulice se překreslí v dalším snímku */ } };
  window.addEventListener('ulice-pripravena', dokresli);
  if (S02.pripraveno && typeof S02.pripraveno.then === 'function') S02.pripraveno.then(dokresli, () => {});

  Svetlo.smycka(s, snimek);
  S02.kresli(g, 1, null);
})();
