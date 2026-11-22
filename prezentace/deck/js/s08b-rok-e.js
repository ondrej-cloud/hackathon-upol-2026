/* 08b varianta E · Jedna noc, dva rozpisy. Žádný graf: stejná noční ulice jako na snímku 02 (window.S02.kresli, šest lamp
   skládaných ze spočítaných vrstev světla, takže 50 % je opravdu polovina světla) a velké hodiny, které proběhnou jednu noc
   17:00 → 7:00. Výkon lamp po hodinách je rozpis ulice 17. listopadu z dat (DATA.ulice, profil 550: vykon_plan a
   vykon_podle_provozu), auta na silnici houstnou a řídnou podle senzoru (aut_za_hodinu, mezi hodinami lineárně).
   Krok 0: celá ulice podle plánu města, noc za 6 s s měkkým rozjezdem a dojezdem; pak hodiny stojí v 7:00 a nastoupí studené
           číslo plánu (DATA.rok.souhrn.plan.uspora_pct) s popiskem „energie za rok“.
   Krok 1: zprava vjede dělicí čára doprostřed. Lampy vlevo od ní svítí podle plánu, vpravo podle provozu. Noc znovu od 17:00
           (7 s), po ní teplé číslo provozu (DATA.rok.souhrn.provoz.uspora_pct), číslo plánu zůstane vlevo menší.
           Pak noc běží dokola (8 s a 1 s pauza v 7:00), čísla stojí.
   Skok na snímek (hned), omezený pohyb a tisk: rovnou konečný stav kroku; v kroku 1 hodiny stojí ve 21:00, kdy je rozdíl
   nejlíp vidět (plán ještě 100 %, provoz už 75 %), v kroku 0 v 7:00 jako po doběhnutí noci. Návrat z kroku 1 do 0 taky.
   Ladění: ?roke_hodina=21.5 zastaví hodiny v dané hodině (v obou krocích). */
(function () {
  'use strict';
  const s = document.getElementById('s-rok-e');
  if (!s || !window.S02 || !window.DATA || !window.Svetlo) return;
  const U = (DATA.ulice || []).find(u => u.profil_id === 550), R = DATA.rok;
  if (!U || !R || !R.souhrn) return;

  /* ---------- data ---------- */
  const AUT = U.aut_za_hodinu;
  const PLAN = U.vykon_plan || Pravidla.rozpisPlan(AUT, U.pruhu, R.trida);
  const PROVOZ = U.vykon_podle_provozu || Pravidla.rozpisProvoz(AUT, U.pruhu, R.trida);
  const USPORA = { plan: Math.round(R.souhrn.plan.uspora_pct), provoz: Math.round(R.souhrn.provoz.uspora_pct) };

  /* ---------- čas ---------- */
  const OD = 17, DO = 31;                                           /* svítí se 17:00 → 7:00 (hodiny po půlnoci + 24) */
  const CEKANI0 = 0.9, NOC0 = 5, NOC1 = 5, NOC = 8, PAUZA = 1, CISLO_PO = 0.25;   /* s */
  const STOJI = 21;                                                 /* konečný stav kroku 1: vlevo 100 %, vpravo 75 % */
  const RAMPA = 0.16;                                               /* podíl noci na rozjezd a stejně na dojezd */
  const lad = (() => { const v = Svetlo.ladeni('roke_hodina'); if (typeof v !== 'number') return null; const h = v < 12 ? v + 24 : v; return Math.max(OD, Math.min(DO, h)); })();
  /* rozjezd, stálá rychlost, dojezd: u 0–1 → podíl noci 0–1 */
  function prubeh(u) {
    u = Math.max(0, Math.min(1, u)); const a = RAMPA, v = 1 / (1 - a);
    if (u < a) return v * u * u / (2 * a);
    if (u > 1 - a) return 1 - v * (1 - u) * (1 - u) / (2 * a);
    return v * (u - a / 2);
  }
  const noc = (t, delka) => OD + (DO - OD) * prubeh(t / delka);
  const noc0 = t => t < CEKANI0 ? OD : noc(t - CEKANI0, NOC0);
  function noc1(t) {
    if (t < NOC1) return noc(t, NOC1);
    const c = (t - NOC1 - PAUZA) % (NOC + PAUZA);                    /* po první noci pauza v 7:00, pak dokola */
    return t - NOC1 < PAUZA || c >= NOC ? DO : noc(c, NOC);
  }
  const index = h => Math.floor(Math.min(h, DO - 1e-6)) % 24;     /* v 7:00 platí ještě poslední hodina noci */
  const autV = h => { const a = Math.floor(h), u = h - a; return Svetlo.mezi(AUT[a % 24], AUT[(a + 1) % 24], u); };

  /* ---------- ulice ---------- */
  const g = s.querySelector('.re-platno').getContext('2d');
  const W = 1920, STRED = 960;
  const LAMPY_X = [178, 492, 806, 1120, 1434, 1748];                /* svítidla ulice (js/s02-problem.js: X0 178, ROZESTUP 314) */
  const provoz = S02.provoz;
  const lampy = LAMPY_X.map(() => 1);
  const cilLampy = (i, h) => (k === 1 && LAMPY_X[i] > x ? PROVOZ : PLAN)[index(h)] / 100;

  /* ---------- text ---------- */
  const el = sel => s.querySelector(sel);
  const casEl = el('.re-cas'), deleni = el('.re-deleni');
  const vykonPlan = el('.re-stitek-plan .re-vykon span'), vykonProvoz = el('.re-stitek-provoz .re-vykon span');
  el('.re-cislo-plan .re-hodnota').textContent = '−' + USPORA.plan;
  el('.re-cislo-provoz .re-hodnota').textContent = '−' + USPORA.provoz;

  /* ---------- stav ---------- */
  let k = 0, t = 0, h = DO, x = W + 80, stoji = true;
  const min = { cas: '', plan: '', provoz: '', x: -1e9 };
  const hodina = () => lad !== null ? lad : stoji ? (k === 1 ? STOJI : DO) : k === 1 ? noc1(t) : noc0(t);
  const planJe = () => k === 1 || stoji || t >= CEKANI0 + NOC0 + CISLO_PO;
  const provozJe = () => k === 1 && (stoji || t >= NOC1 + CISLO_PO);

  /* nový výkon u štítku: za běhu noci naskočí ze ztlumeného (css: re-zmena), při skoku rovnou */
  function zmena(span, txt, bylo) {
    span.textContent = txt;
    if (stoji || !bylo) return;
    span.classList.remove('re-zmena'); void span.offsetWidth; span.classList.add('re-zmena');
  }
  function text() {
    const c = Svetlo.cas(Math.floor(h * 4 + 1e-6) / 4);              /* po čtvrthodinách, ať se číslice nemíhají */
    if (c !== min.cas) { casEl.textContent = c; min.cas = c; }
    const p = PLAN[index(h)] + ' %', q = PROVOZ[index(h)] + ' %';
    if (p !== min.plan) { zmena(vykonPlan, p, min.plan); min.plan = p; }
    if (q !== min.provoz) { zmena(vykonProvoz, q, min.provoz); min.provoz = q; }
    if (Math.abs(x - min.x) > 0.05) { deleni.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; min.x = x; }
    s.classList.toggle('re-dve', k === 1);
    s.classList.toggle('re-cislo-plan-je', planJe());
    s.classList.toggle('re-cislo-provoz-je', provozJe());
  }
  /* změna stavu bez přechodů (skok, návrat na začátek noci): třídy se nastaví a styl se přepočítá dřív, než přechody chytnou */
  function hned() { s.classList.add('re-bez'); text(); s.getBoundingClientRect(); s.classList.remove('re-bez'); }
  const naplnit = () => { const a = autV(h); if (!provoz.auta.length || Math.abs(provoz.aut - a) > 60) provoz.naplnit(a); };
  const lampyHned = () => lampy.forEach((_, i) => { lampy[i] = cilLampy(i, h); });

  function snimek(_, dt) {
    dt = dt || 0;
    if (!stoji) t += dt;
    const pred = h;
    h = hodina();
    const rychlost = dt > 0 && h > pred ? Math.min(4, (h - pred) / dt) : 0;   /* hodin za sekundu, pro časosběr aut */
    if (k === 1) { x = Svetlo.plynule(x, STRED, dt, 4); if (Math.abs(x - STRED) < 0.3) x = STRED; }
    lampy.forEach((v, i) => { lampy[i] = Svetlo.plynule(v, cilLampy(i, h), dt, 12); });   /* změna stupně dojede za čtvrt vteřiny */
    provoz.tik(Svetlo.REDUKCE ? 0 : dt, autV(h), 1 + 0.5 * rychlost);
    S02.kresli(g, 1, lampy);
    text();
  }

  /* ---------- události decku ---------- */
  s.addEventListener('krok', e => {
    const nove = e.detail.k, zpet = nove < k, okamzite = !!e.detail.hned || Svetlo.REDUKCE;
    k = nove; t = 0;
    stoji = okamzite || zpet || lad !== null;                        /* zpět = konečný stav kroku */
    if (k === 1) x = okamzite ? STRED : zpet ? x : W + 80;            /* čára vjede zprava doprostřed */
    h = hodina();
    if (okamzite) { lampyHned(); naplnit(); }
    snimek(0, 0);
  });
  s.addEventListener('vstup', e => {
    if (e.detail && e.detail.dopredu && !Svetlo.REDUKCE && lad === null) {
      stoji = false; t = 0; h = hodina();                            /* příchod zepředu: noc začíná v 17:00, číslo ještě není */
      lampyHned(); provoz.naplnit(autV(h));
      hned();
    } else naplnit();
    snimek(0, 0);
  });
  s.addEventListener('tisk', () => {
    k = 1; stoji = true; t = 0; x = STRED; h = hodina();
    lampyHned(); provoz.naplnit(autV(h));
    S02.kresli(g, 1, lampy); hned();
  });

  /* ulice z renderu dorazí až po načtení: hotovou překreslit, i když smyčka zrovna neběží */
  const dokresli = () => { try { S02.kresli(g, 1, lampy); } catch (e) { /* překreslí se v dalším snímku */ } };
  window.addEventListener('ulice-pripravena', dokresli);
  Svetlo.smycka(s, snimek);
  h = hodina(); text();
})();
