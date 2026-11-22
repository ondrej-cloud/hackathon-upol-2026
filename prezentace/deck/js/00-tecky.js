/* Bez teček na konci nadpisů a velkých vět na plátně (22. 11. 2026, přání týmu: „u prezentací se tečky na konci vět nedělají“).
   Texty ve slajdy/*.html se NEMĚNÍ (píše je Ondra); tečky odebere tenhle skript hned při načtení stránky.
   Pořadí: build.py dává js/00-varianty.js první a zbytek podle jména, takže tenhle soubor běží po přepínači variant
   (00-data, 00-pismo, 00-sazba, 00-svetlo, 00-tecky) a PŘED skripty snímků js/s*.js, které si texty čtou při načtení
   (titul rozkládá nadpis na písmena, přínos b předává jednotku „milionu korun ročně.“ komponentě čísla js/s08c-cislo-svetlo.js).
   Selektory míří na id sekcí včetně variant, takže fungují i v náhledu a při jiném pořadí (sekce navíc nevadí, chybějící se přeskočí).
   Co odebírá: jen tečku na KONCI ŘÁDKU vyjmenovaných prvků (konec prvku, konec řádku před <br>, konec vnořeného řádkového prvku,
   u .vy-veta i konec věty před drobným <small>). Tečka uvnitř řádku zůstává („Kdy? To řídí hodiny.“ → „Kdy? To řídí hodiny“).
   Co nechává: ? ! : … i tři tečky, číslovku s tečkou („17.“, „21. 11.“), zkratky („mil.“, „tzv.“ …), zdrojové řádky (.zdroj),
   poznámky řečníka (script.poznamky-data), atributy, appku, u záložních snímků s tabulkami a delším textem všechno kromě nadpisu.
   ?tecky=1 v adrese: nic se nemění (původní podoba s tečkami).
   window.BezTecek(text): stejné pravidlo pro řetězec, který skript vkládá až za běhu (s ?tecky=1 vrací text beze změny). */
(function () {
  'use strict';
  const VYPNUTO = /[?&]tecky=1(&|$)/.test(location.search);

  /* výslovný seznam: nadpisy, velké věty a podtitulky snímků (pred: prvek uvnitř, před kterým řádek věty končí) */
  const CILE = [
    '#s-titul .ti-veta',
    '#s-problem .p2-text h1', '#s-problem .p2-umi', '#s-problem .p2-kdy', '#s-problem .p2-konec',
    '#s-vsimli h1', '#s-vsimli .v3-veta', '#s-vsimli-b h1', '#s-vsimli-b .v4b-veta', '#s-vsimli-c h1', '#s-vsimli-c .v4c-veta',
    '#s-mapa .mp-nadpisy h1', '#s-mapa .mp-pod',
    '#s-rok h1', '#s-rok .ro-pod',
    '#s-rok-b h1', '#s-rok-b .rb-pod',
    '#s-rok-c h1', '#s-rok-c .pod',
    '#s-rok-d h1', '#s-rok-d .pod',
    '#s-rok-e h1', '#s-rok-e .re-pod',
    '#s-prinos .pn-texty h1', '#s-prinos .pn-pod2', '#s-prinos .pn-jednotka',
    '#s-prinos-b .pb-texty h1', '#s-prinos-b .pb-pod2', '#s-prinos-b .pb-jednotka',
    '#s-data-ai .da-nadpis', '#s-data-ai .da-veta', '#s-data-ai .da-nase', '#s-data-ai .da-hranice',
    '#s-data-ai-b .dab-nadpis', '#s-data-ai-b .dab-veta', '#s-data-ai-b .dab-nase',
    '#s-data-ai-c .dc-nadpis', '#s-data-ai-c .dc-veta',
    '#s-zaver .za-graf h1', '#s-zaver .za-veta', '#s-zaver .za-vize', '#s-zaver .za-ptejte', '#s-zaver .za-zkuste',
    /* záložní s obrazem: nadpis a velká věta */
    '#s-naslepo h1', '#s-vykyvy h1', { sel: '#s-vykyvy .vy-veta', pred: 'small' }, '#s-ulice .ul-h', '#s-dukaz .dk-nadpis',
    /* záložní s tabulkami a delším textem (90–95b): jen nadpis */
    'section.slajd[id^="s-z-"] > h1', 'section.slajd[id^="s-z-"] > h2',
  ];
  const NIKDY = 'script, style, .zdroj, .sz-zdroj, .poznamky-data, [data-tecky="nech"]';
  /* zkratky, za kterými tečka patří ke slovu (malými písmeny, bez tečky) */
  const ZKRATKY = new Set(['mil', 'mld', 'tis', 'tab', 'obr', 'str', 'kap', 'atd', 'apod', 'tzv', 'tj', 'resp', 'např', 'mj', 'popř',
    'příp', 'cca', 'č', 'čp', 'ul', 'nám', 'tř', 'sv', 'st', 'r', 's', 'h', 'min', 'hod', 'ing', 'mgr', 'bc', 'phdr', 'prof', 'doc', 'dr', 'p', 'o', 'z']);

  /* text končí odebratelnou tečkou? (vrací délku konce, který se má smazat, jinak 0) */
  function konec(text) {
    const m = text.match(/([^\s.]*)\.(\s*)$/);
    if (!m) return 0;
    if (/\.\.$/.test(text.replace(/\s+$/, ''))) return 0;                              /* tři tečky */
    const slovo = m[1];
    if (!slovo) return 0;                                                               /* osamělá tečka (patří k předchozímu prvku) */
    if (/^[(„"']*\d+$/.test(slovo)) return 0;                                           /* číslovka nebo datum: „17.“, „21. 11.“ (čas „22:00.“ tečku ztratí) */
    const holy = slovo.replace(/^[(„"'«»‚‘“]+/, '').toLowerCase();
    if (ZKRATKY.has(holy)) return 0;
    if (/^[a-zá-ž]$/i.test(holy)) return 0;                                             /* iniciála */
    return 1 + m[2].length;
  }
  function bezTecek(text) {
    if (VYPNUTO || typeof text !== 'string') return text;
    return text.split(/(\n|<br\s*\/?>)/i).map(cast => {
      if (/^(\n|<br\s*\/?>)$/i.test(cast)) return cast;
      const n = konec(cast); if (!n) return cast;
      const ws = cast.match(/\s*$/)[0];
      return cast.slice(0, cast.length - n) + ws;
    }).join('');
  }
  window.BezTecek = bezTecek;
  if (VYPNUTO) return;

  /* je za textovým uzlem t (uvnitř prvku e) konec řádku? */
  const prazdny = n => n.nodeType === 8 || (n.nodeType === 3 && !n.nodeValue.trim());
  function konciRadek(t, e, pred) {
    let n = t, vnoreny = false;
    for (;;) {
      let s = n.nextSibling;
      while (s && prazdny(s)) s = s.nextSibling;
      if (s) {
        if (s.nodeType === 1 && s.tagName === 'BR') return true;
        if (pred && s.nodeType === 1 && s.matches(pred)) return true;
        if (vnoreny && s.nodeType === 1) return true;          /* konec vnořeného řádku a za ním další prvek (řádky po krocích) */
        return false;
      }
      n = n.parentNode;
      if (!n || n === e) return true;                           /* konec prvku */
      vnoreny = true;
    }
  }
  const hotove = new Set();
  function uprav(e, pred) {
    if (e.closest(NIKDY) || hotove.has(e)) return;
    hotove.add(e);
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    const uzly = []; let t;
    while ((t = w.nextNode())) if (/\.\s*$/.test(t.nodeValue) && !t.parentElement.closest(NIKDY)) uzly.push(t);
    uzly.forEach(t => {
      if (!konciRadek(t, e, pred)) return;
      const n = konec(t.nodeValue); if (!n) return;
      const v = t.nodeValue, ws = v.match(/\s*$/)[0];
      t.nodeValue = v.slice(0, v.length - n) + ws;
    });
  }
  /* zlom nadpisu data-ai:c: „Sedm zdrojů dat. Jeden model.“ se láme sám (bez <br>) mezi větami, takže tečka na konci prvního
     řádku by zůstala (a h1 s text-wrap: balance by se bez koncové tečky zlomil jinak). Zlom se proto udělá pevný: tečka a mezera
     před „Jeden“ → \n a white-space: pre-line. Výsledek „Sedm zdrojů dat / Jeden model“, obě tečky pryč, zlom jako dřív.
     Styl se vloží, jen když text sedí; když ho Ondra změní, nic se neděje (pak stačí ve slajdu „dat.<br>Jeden&nbsp;model.“). */
  try {
    const nahrad = [];
    document.querySelectorAll('#s-data-ai-c h1.dc-nadpis').forEach(h => {
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let t;
      while ((t = w.nextNode())) if (/\.\s+(?=Jeden)/.test(t.nodeValue)) nahrad.push(t);
    });
    if (nahrad.length) {
      const st = document.createElement('style'); st.id = 'tecky-zlom';
      st.textContent = '#s-data-ai-c h1.dc-nadpis { white-space: pre-line; }';
      document.head.appendChild(st);
      nahrad.forEach(t => { t.nodeValue = t.nodeValue.replace(/\.\s+(?=Jeden)/, '\n'); });
    }
  } catch (e) { /* bez pevného zlomu zůstane tečka uvnitř nadpisu */ }
  try {
    CILE.forEach(c => {
      const sel = typeof c === 'string' ? c : c.sel, pred = typeof c === 'string' ? null : c.pred;
      document.querySelectorAll(sel).forEach(e => uprav(e, pred));
    });
  } catch (e) { console.warn('tečky: úprava nadpisů selhala, zůstávají tečky', e); }
})();
