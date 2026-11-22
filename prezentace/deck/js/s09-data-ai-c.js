/* 09 · data a AI, varianta C: obraz (vrstvy zdrojů v 3D městě, zkouška naslepo) kreslí scéna mapa3d-src/src/sceny/09-data-ai-c.js
   ve společné kulise js/s05-mapa.js. Tady jen čisté HTML: čísla zdrojů z DATA.fakta a konečný počet trefených ulic z DATA.test,
   ať je text správně i bez WebGL a v tisku. Trefa = změřeno i odhad na stejné straně hranice 3 000 aut za den (bez křižovatek). */
(function () {
  'use strict';
  const s = document.getElementById('s-data-ai-c'); if (!s) return;
  const D = window.DATA || {}, F = (D.fakta && D.fakta.senzory) || null;
  const pis = (q, v) => { const e = s.querySelector(q); if (e && v !== undefined && v !== null) e.textContent = window.cisloCz ? window.cisloCz(v) : String(v); };
  if (F) { pis('.dc-senzoru', F.senzoru); pis('.dc-profilu', F.profilu); pis('.dc-krizovatek', F.krizovatek); }
  if (!Array.isArray(D.test)) return;
  const ulice = D.test.filter(p => p.druh !== 'křižovatka');
  const trefy = ulice.filter(p => (p.zmereno >= 3000) === (p.odhad >= 3000)).length;
  const hodnota = s.querySelector('.dc-hodnota'), z = s.querySelector('.dc-z');
  if (z) z.textContent = 'z ' + ulice.length;
  if (hodnota) {
    /* šířka konečného čísla: při počítání od nuly je číslo zarovnané doprava a „z 84“ neposkakuje */
    hodnota.textContent = trefy;
    const sirka = hodnota.offsetWidth;
    if (sirka) hodnota.style.minWidth = sirka + 'px';
  }
})();
