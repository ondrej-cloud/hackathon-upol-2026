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
    pocitadlo(hodnota, trefy);
  }

  /* kolo 4 (drobnosti): počítadlo kroku 1. Scéna píše do .dc-hodnota počet trefených ulic od nuly a s vlnou doběhla na 74 až
     asi za 5 s; velká „0 z 84“ stála na plátně skoro 2 s a četla se jako výsledek. Teď je číslo skryté, dokud scéna nehlásí
     první trefenou ulici (nejpozději KRAJ s po stisku), pak běží do cíle a na 74 je nejpozději CIL_T s po stisku. Ukazuje vždy
     víc z obou (scéna, vlastní běh), takže když se vlna ve scéně zrychlí, číslo ji jen sleduje. Skok #8.1, návrat zpět, F5,
     tisk, bez WebGL a omezený pohyb: rovnou cíl. Zápisy scény zachytí vlastní textContent prvku (scéna drží odkaz na prvek).
     ?dc_pocitadlo=0 vrátí dřívější chování (číslo píše jen scéna). */
  function pocitadlo(el, cil) {
    if (new URLSearchParams(location.search).get('dc_pocitadlo') === '0') return;
    const proto = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    if (!proto || !proto.set || !proto.get) return;
    const CIL_T = 3.0, KRAJ = 2.4, BEH_MIN = 0.5;
    const REDUKCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rezim = 'hotovo', t0 = 0, tStart = 0, scena = 0, ukazano = '', raf = 0;
    const pis = v => { const t = String(v); if (t !== ukazano || proto.get.call(el) !== t) { ukazano = t; proto.set.call(el, t); } };
    try {
      Object.defineProperty(el, 'textContent', {
        configurable: true,
        get() { return proto.get.call(el); },
        set(v) { scena = parseInt(v, 10) || 0; s.dcScena = scena; if (rezim === 'ceka' && scena >= 1) rozjed(); },
      });
    } catch (e) { return; }
    function rozjed() {
      rezim = 'bezi'; tStart = (performance.now() - t0) / 1000;
      pis(Math.max(1, Math.min(cil, scena)));
      s.classList.remove('dc-cekej');
    }
    function tik() {
      const t = (performance.now() - t0) / 1000;
      if (rezim === 'ceka' && t >= KRAJ) rozjed();
      if (rezim === 'bezi') {
        const u = Math.max(0, Math.min(1, (t - tStart) / Math.max(BEH_MIN, CIL_T - tStart))), e = 1 - (1 - u) * (1 - u);
        const v = Math.min(cil, Math.max(scena, Math.round(1 + (cil - 1) * e)));
        pis(v);
        if (v >= cil) { rezim = 'hotovo'; return; }
      }
      raf = requestAnimationFrame(tik);
    }
    function konec() { cancelAnimationFrame(raf); rezim = 'hotovo'; s.classList.remove('dc-cekej'); pis(cil); }
    s.addEventListener('krok', e => {
      const d = e.detail || {};
      cancelAnimationFrame(raf);
      const deju = d.k >= 1 && !d.hned && !REDUKCE && !s.classList.contains('mp-bez-3d') && !!window.__dataAiC;
      if (!deju) { konec(); return; }
      rezim = 'ceka'; scena = 0; t0 = performance.now();
      s.classList.add('dc-cekej');
      raf = requestAnimationFrame(tik);
    });
    s.addEventListener('odchod', konec);
    s.addEventListener('tisk', konec);
  }
})();
