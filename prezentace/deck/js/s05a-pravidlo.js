/* 05a · mapa, krok 3: příklad pravidla na 17. listopadu. Čísla z DATA.ulice (profil 550) a z window.Pravidla, nic natvrdo:
   auta za hodinu v 17:00, 19:00 a 22:00, výkon lampy podle provozu v těch hodinách a hranice ulice přepočtené na auta za hodinu
   (45 % a 15 % kapacity dělené rezervou 1,2). */
(function () {
  'use strict';
  const s = document.getElementById('s-mapa'), D = window.DATA, P = window.Pravidla;
  if (!s || !D || !P) return;
  const U = (D.ulice || []).find(u => u.profil_id === 550); if (!U) return;
  const cz = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const vykon = U.vykon_podle_provozu || P.rozpisProvoz(U.aut_za_hodinu, U.pruhu);
  s.querySelectorAll('.mpr-radky li').forEach(li => {
    const h = +li.dataset.h, v = vykon[h];
    li.querySelector('.mpr-aut b').textContent = cz(U.aut_za_hodinu[h]);
    li.querySelector('.mpr-vykon').textContent = v + '\u00a0%';
    li.querySelector('.mpr-svetlo').style.setProperty('--v', v / 100);
  });
  const hr = P.hranice(U.pruhu), h1 = s.querySelector('.mpr-h1'), h2 = s.querySelector('.mpr-h2');
  if (h1) h1.textContent = cz(hr.vysoka / P.REZERVA);
  if (h2) h2.textContent = cz(hr.nizka / P.REZERVA);
})();
