/* 07 · zkouška naslepo: obraz (84 ulic ve 3D městě, vlna, paprsky, najetí myší) kreslí scéna mapa3d-src/src/sceny/07-naslepo.js
   ve společné kulise js/s05-mapa.js. Tady jen čisté HTML: konečný počet trefených ulic z DATA.test, ať je správně i bez WebGL a v tisku.
   Trefa = změřeno i odhad na stejné straně hranice 3 000 aut za den (bez křižovatek). */
(function () {
  'use strict';
  const s = document.getElementById('s-naslepo');
  if (!s || !window.DATA || !Array.isArray(DATA.test)) return;
  const ulice = DATA.test.filter(p => p.druh !== 'křižovatka');
  const trefy = ulice.filter(p => (p.zmereno >= 3000) === (p.odhad >= 3000)).length;
  const hodnota = s.querySelector('.ns-hodnota'), z = s.querySelector('.ns-z');
  if (z) z.textContent = 'z\u00a0' + ulice.length;
  if (hodnota) {
    /* šířka konečného čísla: při počítání od nuly je číslo zarovnané doprava a „z 84“ neposkakuje (rozměr bez měřítka plochy) */
    hodnota.textContent = trefy;
    const sirka = hodnota.offsetWidth;
    if (sirka) hodnota.style.minWidth = sirka + 'px';
  }
})();
