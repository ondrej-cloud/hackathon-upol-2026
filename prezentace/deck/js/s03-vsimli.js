/* 03 · všimli jste si: stejná ulice jako na snímku 02 (window.S02.kresli) v klidu: lampy 100 %, řídký provoz jako ve 22:00
   (sdílený S02.provoz, auta plynule pokračují ze snímku 02). Ztmavení plátna navazuje na snímek 02 (window.S02.tma).
   Krok 1: dělicí čára přejede zleva doprostřed; vlevo od ní je plný jas (před minutou), vpravo 75 % (teď). Čáru jde táhnout myší.
   Krok 2: celé plátno se plynule vrátí na 100 %. Ladění: ?ubrat=25 (pevné ztmavení v %), ?deleni=700 (poloha čáry v px).
   Text a popisky leží nad ztmavovací vrstvou (celé stejně jasné), šipky na čáře jen při tažení; ?s4=0 vrátí dřívější vzhled. */
(function () {
  'use strict';
  const s = document.getElementById('s-vsimli');
  if (!s || !window.S02) return;
  const W = 1920, STRED = 960, MIN = 420, MAX = 1560;
  if (Svetlo.ladeni('s4') !== 0) s.classList.add('s4-oprava');        /* text nad tmou, šipky jen při tažení (css/s03-vsimli.css); ?s4=0 vypne */
  const c = s.querySelector('.v3-platno'), g = c.getContext('2d');
  const vrstva = s.querySelector('.v3-tma'), deleni = s.querySelector('.v3-deleni');
  const pred = s.querySelector('.v3-pred'), ted = s.querySelector('.v3-ted');
  const tma = S02.tma, provoz = S02.provoz, delLadeni = Svetlo.ladeni('deleni');
  const meze = v => Math.max(MIN, Math.min(MAX, v));
  let k = 0, x = 0, cil = 0, tazeni = false, posun = 0, minX = -1, minTma = -1, casovac = 0;
  const ZPOZDENI = 300;                                              /* krok 2: čára zmizí za 0,3 s, teprve potom se vrací světlo */

  function poloz(v) {
    vrstva.style.clipPath = `inset(0 0 0 ${v.toFixed(1)}px)`;
    deleni.style.transform = `translateX(${v.toFixed(1)}px)`;
    pred.style.transform = `translateX(${(v - 40).toFixed(1)}px) translateX(-100%)`;
    ted.style.transform = `translateX(${(v + 40).toFixed(1)}px)`;
  }
  function snimek(_, dt) {
    const v = tma.hodnota();
    if (Math.abs(v - minTma) > 0.00005) { vrstva.style.opacity = v.toFixed(4); minTma = v; }
    if (!tazeni) { x = Svetlo.plynule(x, cil, dt || 0, 4); if (Math.abs(x - cil) < 0.3) x = cil; }
    if (Math.abs(x - minX) > 0.05) { poloz(x); minX = x; }
    provoz.tik(Svetlo.REDUKCE ? 0 : (dt || 0), S02.AUT_KONEC);
    S02.kresli(g, 1, null);
    /* prolnutí ze snímku 02: jeho plátno (stejná ulice) ještě doznívá pod tímto; dostává stejný obraz, aby se auta nezdvojovala */
    if (zrcadlo && performance.now() < zrcadloDo) { zrcadlo.globalCompositeOperation = 'source-over'; zrcadlo.globalAlpha = 1; zrcadlo.drawImage(c, 0, 0); }
  }
  let zrcadlo = null, zrcadloDo = 0;

  s.addEventListener('krok', e => {
    const nove = e.detail.k, zpet = nove < k, hned = !!e.detail.hned;
    if (nove === 0) { cil = 0; if (hned) x = 0; }
    if (nove === 1) {
      cil = typeof delLadeni === 'number' ? meze(delLadeni) : zpet && x > 0 ? x : STRED;
      if (hned) { x = cil; if (tma.hodnota() < S02.UBRAT - 0.003) tma.nastav(S02.UBRAT, 1, false, S02.UBRAT); }
      else {
        if (!zpet) x = 0;                                            /* čára vyjede od levého okraje */
        if (zpet || tma.hodnota() < S02.UBRAT - 0.003) tma.nastav(S02.UBRAT, zpet ? 900 : 1000, true);
      }
    }
    clearTimeout(casovac); casovac = 0;
    if (nove === 2) {
      if (hned || Svetlo.REDUKCE) tma.nastav(0, 1, false, 0);
      else { const od = tma.hodnota(); casovac = setTimeout(() => { casovac = 0; tma.nastav(0, 2800, true, od); }, ZPOZDENI); }
    }
    k = nove;
    snimek(0, 0);
  });
  s.addEventListener('vstup', () => {
    if (!tma.je) tma.nastav(S02.UBRAT, 1, false, S02.UBRAT);        /* přímo na snímek 03: rovnou ztmaveno */
    if (!provoz.auta.length || Math.abs(provoz.aut - S02.AUT_KONEC) > 60) provoz.naplnit(S02.AUT_KONEC);
    zrcadloDo = 0; s.classList.remove('na-02');                       /* na-02 nastavuje snímek 02 při návratu na něj */
    if (!Svetlo.REDUKCE) {
      const c2 = document.querySelector('#s-problem.odchazi .p2-platno');   /* jen když se přichází ze snímku 02 */
      if (c2) { zrcadlo = c2.getContext('2d'); zrcadloDo = performance.now() + 900; }
    }
    minTma = -1; snimek(0, 0);
  });
  s.addEventListener('odchod', () => { zrcadloDo = 0;                              /* odchod uprostřed čekání: světlo se vrátí hned, ať nezůstane napůl */
    if (casovac) { clearTimeout(casovac); casovac = 0; if (k === 2) tma.nastav(0, 2800, true); }
  });
  /* návrat na snímek 02 (šipka zpět v kroku 0): prolnutí bez tmy. Třídy musí být nastavené dřív, než deck.js spustí přechod:
     tento snímek zůstane pod snímkem 02 celý vidět (na-02, css/s03-vsimli.css), snímek 02 se přes něj rozsvítí (z-03, css/s02-problem.css). */
  s.addEventListener('pred-predchozi', () => {
    const s2 = document.getElementById('s-problem');
    if (k !== 0 || Svetlo.REDUKCE || !s2 || s.previousElementSibling !== s2) return;
    s.classList.add('na-02'); s2.classList.add('z-03');
  });
  s.addEventListener('tisk', () => { provoz.naplnit(S02.AUT_KONEC); S02.kresli(g, 1, null); });

  /* tažení dělicí čáry myší (jen v kroku 1) */
  const naX = e => { const r = s.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  deleni.addEventListener('pointerdown', e => {
    if (k !== 1) return;
    tazeni = true; posun = x - naX(e); deleni.classList.add('tahne');
    deleni.setPointerCapture(e.pointerId); e.preventDefault();
  });
  deleni.addEventListener('pointermove', e => { if (tazeni) x = cil = meze(naX(e) + posun); });
  const pust = () => { tazeni = false; deleni.classList.remove('tahne'); };
  deleni.addEventListener('pointerup', pust);
  deleni.addEventListener('pointercancel', pust);

  /* cesta s path-tracovanou ulicí: data dorazí až po načtení skriptu; hotovou ulici překreslíme, i když smyčka zrovna neběží */
  const dokresli = () => { try { S02.kresli(g, 1, null); } catch (e) { /* ulice se překreslí v dalším snímku */ } };
  window.addEventListener('ulice-pripravena', dokresli);
  if (S02.pripraveno && typeof S02.pripraveno.then === 'function') S02.pripraveno.then(dokresli, () => {});

  Svetlo.smycka(s, snimek);
  S02.kresli(g, 1, null);
  poloz(0);
})();
