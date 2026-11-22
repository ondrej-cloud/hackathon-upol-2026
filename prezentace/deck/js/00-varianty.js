/* Přepínač variant snímků (noc 22. 11. 2026). Dnešní podoba snímku je varianta a, nové podoby b, c… jsou vlastní sekce.
   Pořadí: build.py dává tenhle soubor jako PRVNÍ skript (před 00-data.js, skripty snímků js/s*.js a spolecne/deck.js). Všechny
   značky <script> stojí až za sekcemi na konci <body>, takže při běhu tohohle souboru jsou v DOM všechny sekce a odstranění
   proběhne hned, synchronně: každý další skript už vidí jen vybrané sekce.

   Sekce varianty:  <section class="slajd" id="s-rok-b" data-varianta="rok:b" data-nazev=… data-kroky=… data-sal=…>
   Originál:        <section class="slajd" id="s-rok">  (bez data-varianta, platí za a)
   Výběr:           tabulka VYCHOZI níže, přepsání adresou ?var=rok:b,prinos:b,zaver0:c (neznámé jméno = a).
                    Vybráno a → zmizí všechny sekce data-varianta="rok:*". Vybráno b → zmizí originál #s-rok a ostatní písmena,
                    sekce b se postaví na místo originálu. Vybraná varianta, která v DOM není → zůstane originál, varování v konzoli.
   Rozhraní:        Varianty.get('rok') → 'a' | 'b' …   Varianty.vse() → { rok: 'a', … }   Varianty.vychozi → tabulka
                    Varianty.nabidka('rok') → ['a', 'b']   Varianty.nabidni('zaver0', ['a', 'b', 'c']) (varianty, které nejsou sekce)
                    <html data-var-rok="b"> pro styly (jen jména s písmenem jiným než a).
   Náhled jen ze souboru varianty (python build.py 08b-rok-b, originál v DOM není): varianta zůstane, nabídka je bez a.
   Jen s ?varianty=1: klávesa V přepne variantu právě zobrazeného snímku (na #s-zaver přepíná zaver0) na další písmeno,
                    přepíše var= v adrese a načte stránku znovu na stejném #N.K; vlevo dole na 2 s štítek „varianta B“.
                    Bez ?varianty=1 se nic nepřidává a klávesa V nic nedělá. */
(function () {
  'use strict';
  /* ráno: sem se zapíše, které varianty jsou výchozí (a = dnešní podoba) */
  const VYCHOZI = Object.freeze({ rok: 'e', prinos: 'b', 'data-ai': 'c', zaver0: 'b', hokej: 'a', sazba: 'b' });
  /* varianty, které nejsou sekce: id sekce → jméno, které na ní přepíná klávesa V; na mapě v kroku 5 (hokej, #5.5) přepíná V
     hokej (tým RH, varianta hokej:b čte scéna mapa3d-src/src/sceny/05-mapa.js), v ostatních krocích mapy dál sazbu */
  const NESEKCNI = { 's-zaver': 'zaver0', 's-mapa': 'sazba' };
  const NESEKCNI_KROK = { 's-mapa': { 4: 'rozpis', 5: 'hokej' } };   /* krok 4 (#5.4): rozpis:b, tým m53; krok 5: hokej */

  const dotaz = new URLSearchParams(location.search);
  const zadano = {};
  String(dotaz.get('var') || '').split(',').forEach(p => {
    const m = p.trim().match(/^([a-z0-9][a-z0-9-]*):([a-z])$/i);
    if (m) zadano[m[1].toLowerCase()] = m[2].toLowerCase();
  });
  /* sazba má i krátký přepínač ?sazba=1 | ?sazba=0 (js/00-sazba.js, má přednost před var=): ať Varianty.get('sazba') a štítek
     klávesy V říkají totéž, co je vidět, i když bude sazba: 'b' ve VYCHOZI */
  const sazbaKratce = { '1': 'b', '0': 'a' }[dotaz.get('sazba')];
  if (sazbaKratce) zadano.sazba = sazbaKratce;
  const vybrane = Object.assign({}, VYCHOZI, zadano);

  /* nabídka písmen podle sekcí v DOM (posbíraná před odstraněním) */
  const nabidka = {};
  const pridej = (jmeno, p) => { const n = nabidka[jmeno] || (nabidka[jmeno] = ['a']); if (!n.includes(p)) { n.push(p); n.sort(); } };
  const sekceVariant = Array.from(document.querySelectorAll('section[data-varianta]'));
  sekceVariant.forEach(s => {
    const m = String(s.dataset.varianta).match(/^([a-z0-9][a-z0-9-]*):([a-z])$/);
    if (m) { pridej(m[1], m[2]); s.dataset.variantaJmeno = m[1]; s.dataset.variantaPismeno = m[2]; }
    else console.warn(`varianty: neplatné data-varianta="${s.dataset.varianta}" na #${s.id} (má být jméno:písmeno)`);
  });

  Object.keys(nabidka).forEach(jmeno => {
    const chci = vybrane[jmeno] || 'a';
    const varianty = sekceVariant.filter(s => s.dataset.variantaJmeno === jmeno);
    const o = document.getElementById('s-' + jmeno), original = o && !o.hasAttribute('data-varianta') ? o : null;
    let cil = chci === 'a' ? null : varianty.find(s => s.dataset.variantaPismeno === chci);
    const chybi = chci !== 'a' && !cil;
    /* náhled jen ze souboru varianty (python build.py 08b-rok-b): originál v DOM není, varianta zůstane (vybraná, jinak první) */
    if (!original) { nabidka[jmeno] = nabidka[jmeno].filter(p => p !== 'a'); if (!cil) cil = varianty[0]; }
    if (chybi) console.warn(`varianty: ${jmeno}:${chci} v prezentaci není, zůstává ${original ? 'originál (a)' : cil.dataset.variantaPismeno}`);
    if (cil && original) { original.parentNode.insertBefore(cil, original); original.remove(); }
    varianty.forEach(s => { if (s !== cil) s.remove(); });
    vybrane[jmeno] = cil ? cil.dataset.variantaPismeno : 'a';
  });
  /* zadané jméno, které nemá sekce ani nabídku: písmeno platí (např. zaver0 čte skript závěru), jen se ověří při nabidni().
     Na <html> jen jména s jiným písmenem než a: výchozí prezentace nedostane žádný atribut navíc. */
  Object.keys(vybrane).forEach(j => { if (vybrane[j] !== 'a') document.documentElement.setAttribute('data-var-' + j, vybrane[j]); });

  window.Varianty = {
    get: jmeno => vybrane[jmeno] || 'a',
    vse: () => Object.assign({}, vybrane),
    vychozi: VYCHOZI,
    zadano: Object.freeze(Object.assign({}, zadano)),
    nabidka: jmeno => (nabidka[jmeno] || ['a']).slice(),
    nabidni(jmeno, pismena) {
      pridej(jmeno, 'a');
      (pismena || []).forEach(p => { if (/^[a-z]$/.test(p)) pridej(jmeno, p); });
      const ma = vybrane[jmeno] || 'a';
      if (!nabidka[jmeno].includes(ma)) console.warn(`varianty: ${jmeno}:${ma} neexistuje (nabídka ${nabidka[jmeno].join(', ')})`);
    }
  };

  if (dotaz.get('varianty') !== '1') return;

  /* ---------- režim výběru (?varianty=1) ---------- */
  /* bez náhradní nabídky: zaver0 se nabízí, jen když skript závěru zavolá Varianty.nabidni('zaver0', […]) (tým n9 to dělá
     v js/s10-zaver0-b.js), jinak V na závěru ukáže „bez variant“ a štítek nelže o podobě, která neexistuje */
  const pismena = j => nabidka[j] || ['a'];
  const jmenoSekce = s => {
    if (!s) return null;
    if (s.dataset.variantaJmeno) return s.dataset.variantaJmeno;
    const j = s.id.replace(/^s-/, '');
    if (nabidka[j] && nabidka[j].length > 1) return j;
    const nk = (NESEKCNI_KROK[s.id] || {})[s.dataset.k || 0];
    if (nk && pismena(nk).length > 1) return nk;
    const n = NESEKCNI[s.id];
    return n && pismena(n).length > 1 ? n : null;
  };
  const styl = document.createElement('style');
  styl.textContent = '.varianty-stitek { position: fixed; left: 22px; bottom: 16px; z-index: 2147483647; pointer-events: none;'
    + ' font: 500 13px/1 var(--pismo, -apple-system, "SF Pro Text", "Inter", sans-serif); letter-spacing: .02em; color: rgba(170, 170, 170, .78);'
    + ' opacity: 0; transition: opacity .35s ease; } .varianty-stitek.je { opacity: 1; } @media print { .varianty-stitek { display: none; } }';
  document.head.appendChild(styl);
  const stitek = document.createElement('div');
  stitek.className = 'varianty-stitek'; stitek.setAttribute('aria-hidden', 'true');
  document.body.appendChild(stitek);
  let casStitku = 0;
  const ukaz = text => { stitek.textContent = text; stitek.classList.add('je'); clearTimeout(casStitku); casStitku = setTimeout(() => stitek.classList.remove('je'), 2000); };
  const ukazPro = s => {
    const j = jmenoSekce(s);
    if (j) ukaz(`varianta ${Varianty.get(j).toUpperCase()}` + (j === 'zaver0' || j === 'hokej' ? ' · ' + j : ''));
  };

  addEventListener('keydown', e => {
    if (e.key !== 'v' && e.key !== 'V') return;
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
    const s = document.querySelector('.slajd.aktivni'), j = jmenoSekce(s);
    if (!j) { ukaz('bez variant'); return; }
    const n = pismena(j), dalsi = n[(n.indexOf(Varianty.get(j)) + 1) % n.length];
    if (n.length < 2 || dalsi === Varianty.get(j)) { ukaz('bez variant'); return; }
    const mapa = Object.assign({}, zadano, { [j]: dalsi });
    if (j === 'sazba') dotaz.delete('sazba');   /* krátký přepínač by nové písmeno přebil */
    dotaz.set('var', Object.keys(mapa).map(k => k + ':' + mapa[k]).join(','));
    const q = dotaz.toString().replace(/%3A/gi, ':').replace(/%2C/gi, ',');
    location.assign(location.pathname + '?' + q + location.hash);
  });

  /* štítek při příchodu na snímek s variantami, po přepnutí i po F5 */
  document.querySelectorAll('section.slajd').forEach(s => s.addEventListener('vstup', () => ukazPro(s)));
  console.info('varianty: ' + Object.keys(vybrane).map(k => k + ':' + vybrane[k]).join(', ')
    + ' · nabídka ' + Object.keys(nabidka).map(k => k + ' ' + pismena(k).join('')).join(', '));
})();
