/* 08c · přínos: obraz kreslí společná 3D kulisa města (scéna mapa3d-src/src/sceny/09-prinos.js, sestavená do js/s05-mapa.js).
   Tady jen čisté HTML: ověřená částka z DATA.fakta.uspora.rocne_mil_kc_overeno, česky s desetinnou čárkou. Snímek nic nepočítá. */
(function () {
  'use strict';
  const s = document.getElementById('s-prinos');
  const u = window.DATA && window.DATA.fakta && window.DATA.fakta.uspora;
  const el = s && s.querySelector('.pn-hodnota');
  if (!el || !u || typeof u.rocne_mil_kc_overeno !== 'number') return;
  const x = u.rocne_mil_kc_overeno;
  el.textContent = Number.isInteger(x) ? String(x) : x.toFixed(1).replace('.', ',');
})();
