/* 03 · všimli jste si: stejná ulice jako na snímku 02 (window.S02.kresli) v klidu: lampy 100 %, řídký provoz jako ve 22:00
   (sdílený S02.provoz, auta plynule pokračují ze snímku 02). Ztmavení plátna navazuje na snímek 02 (window.S02.tma).
   Krok 1: dělicí čára přejede zleva doprostřed; vlevo od ní je plný jas (před minutou), vpravo 75 % (teď). Čáru jde táhnout myší.
   Krok 2: celé plátno se plynule vrátí na 100 %. Ladění: ?ubrat=25 (pevné ztmavení v %), ?deleni=700 (poloha čáry v px). */
(function () {
  'use strict';
  const s = document.getElementById('s-vsimli');
  if (!s || !window.S02) return;
  const W = 1920, STRED = 960, MIN = 420, MAX = 1560;
  const c = s.querySelector('.v3-platno'), g = c.getContext('2d');
  const vrstva = s.querySelector('.v3-tma'), deleni = s.querySelector('.v3-deleni');
  const pred = s.querySelector('.v3-pred'), ted = s.querySelector('.v3-ted');
  const tma = S02.tma, provoz = S02.provoz, delLadeni = Svetlo.ladeni('deleni');
  const meze = v => Math.max(MIN, Math.min(MAX, v));
  let k = 0, x = 0, cil = 0, tazeni = false, posun = 0, minX = -1, minTma = -1;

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
  }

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
    if (nove === 2) { if (hned) tma.nastav(0, 1, false, 0); else tma.nastav(0, 2800, true); }
    k = nove;
    snimek(0, 0);
  });
  s.addEventListener('vstup', () => {
    if (!tma.je) tma.nastav(S02.UBRAT, 1, false, S02.UBRAT);        /* přímo na snímek 03: rovnou ztmaveno */
    if (!provoz.auta.length || Math.abs(provoz.aut - S02.AUT_KONEC) > 60) provoz.naplnit(S02.AUT_KONEC);
    minTma = -1; snimek(0, 0);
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

  Svetlo.smycka(s, snimek);
  S02.kresli(g, 1, null);
  poloz(0);
})();
