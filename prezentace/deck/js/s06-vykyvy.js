/* 06 · hokej u stadionů: obraz (sloupy světla ve městě) kreslí scéna mapa3d-src/src/sceny/06-hokej.js ve společné kulise města.
   Tady jen čísla do HTML z dat, aby seděla i bez WebGL: násobek z DATA.fakta.akce, špičky příjezdu a odjezdu ve večer zápasu
   proti běžnému večeru z DATA.stadion.hokej (hodiny zarovnané na začátek zápasu v 18:00). */
(function () {
  'use strict';
  const s = document.getElementById('s-vykyvy'), DATA = window.DATA;
  if (!s || !DATA || !DATA.stadion || !DATA.stadion.hokej) return;
  const H = DATA.stadion.hokej, ZACATEK = 18;
  const nasobek = DATA.fakta && DATA.fakta.akce && DATA.fakta.akce.nasobek;
  if (nasobek) s.querySelectorAll('.vy-nasobek').forEach(e => { e.textContent = nasobek + '×'; });
  /* špička večera zápasu v hodinách 16:00–22:00 a běžný večer ve stejnou hodinu */
  function spicka(zapas, bezne, el, slovo) {
    let n = -1;
    H.hodina_vuci_zacatku.forEach((r, i) => { const h = ZACATEK + r; if (h >= 16 && h <= 22 && (n < 0 || zapas[i] > zapas[n])) n = i; });
    if (n < 0) return;
    const p = s.querySelector(el), h = ZACATEK + H.hodina_vuci_zacatku[n];
    if (!p) return;
    p.querySelector('.vy-bez-z').textContent = zapas[n] + ' místo ';
    p.querySelector('.vy-bez-n').textContent = bezne[n];
    p.querySelector('.vy-bez-co').textContent = slovo + (h >= 20 ? ' ve' : ' v') + '\u00a0' + h + ':00';
  }
  spicka(H.vjezd_v_den_zapasu, H.vjezd_bezne, '.vy-bez-prijezd', 'příjezd');
  spicka(H.vyjezd_v_den_zapasu, H.vyjezd_bezne, '.vy-bez-odjezd', 'odjezd');
})();
