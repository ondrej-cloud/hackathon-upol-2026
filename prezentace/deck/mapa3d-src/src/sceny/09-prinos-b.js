/* Scéna varianty prinos:b (sekce s-prinos-b, snímek 7 „přínos“ v nové podobě). Texty a kroky: slajdy/08c-prinos-b.html.
   Originál (09-prinos.js, sekce s-prinos) se nemění; tahle scéna je jeho kopie s jiným načasováním a popisky. Rozhraní scén: src/mapa.js.
   k0 · plán a rozpis: po příchodu svítí studeně plán města, noc běží od 17:00 a ve 22:00 uberou všechny ulice naráz (krátce cvaknou).
        Po PLAN_T se od fakulty přelije teplý rozpis podle provozu a noc jde znovu od 17:00 tempem, které jde sledovat (S_HOD0 s na hodinu);
        každá ulice, která právě ubere, krátce cvakne hranou světla (styl úseku: jas na okamžik výš, pak doběhne na novou úroveň).
        Rozpis proběhne JEDNOU a zastaví se v HODINA1 (23:00, stejná hodina jako krok 1, takže stisk na 7.1 neudělá skok času ani jasu);
        pak obraz stojí, jen kamera nepatrně krouží. Návrat z 7.1 šipkou a skok adresou #7 dají rovnou tenhle konečný stav.
        ?opakovani=1 vrátí dřívější smyčku (noc 17:00–7:00 dokola, DRZ0 s stojí v 7:00; návrat a skok začnou od 17:00).
        Velké studené hodiny vpravo nahoře, nad nimi režim (plán města / podle provozu).
   k1 · číslo: čas stojí ve 23:00; město se rozsvítí naplno (100 %, režim '') a po T_USPORA ztmavne přesně na rozpis podle provozu.
        To ztmavnutí je úspora; číslo stojí nad městem, ne nad černou.
   k2 · jedna ulice: přelet k fakultě a noc se rozběhne už během přeletu (19:00 asi 2,7 s po stisku, 22:00 asi 4,9 s); u řady lamp je
        štítek ukotvený nad hlavou druhé lampy (jméno ulice a teple úroveň výkonu 100 / 75 / 50 % z rozpisu úseku), velké hodiny
        vpravo nahoře. Noc proběhne jednou a stojí ve 2:00.
   Ladění: ?pn_pohled=x,y,vzd,azim,sklon,posun (pohled kroku 2), ?pn_pohled0=… (kroky 0 a 1), ?pn_hodina=21.5 (pevný čas v kroku 2). */
import { usekUBodu } from '../data.js';

const ULICE = '17. listopadu';
const ROZTEC = 34;            /* shader ulic kreslí lampy po 34 m (kaluž tam, kde fract(délka / 34) = 0,5) */
const OKNO = 155;             /* řada lamp ± tolik metrů od místa naproti hlavnímu vchodu fakulty */
const VYSKA = 9, RAMENO = 2.4, OD_OSY = 8.5, KALUZ = 14;   /* metry: výška svítidla, rameno nad vozovku, pata od osy ulice, poloměr kaluže */
const PLAN_T = 3.4;                                   /* k0: jak dlouho po příchodu svítí plán města */
const PLAN_START = 0.3, PLAN_S_HOD = 0.5, PLAN_DO = 22.25;   /* k0 plán: noc od 17:00 po 0,3 s, 0,5 s na hodinu, stojí ve 22:15 */
const VLNA_T = 2.2, VLNA_SIRKA = 900;                 /* přelití teplého rozpisu: doba a šířka čela (m) */
const S_HOD0 = 1.2, DRZ0 = 1.6;                       /* k0 rozpis: sekund na hodinu; DRZ0 jen se smyčkou ?opakovani=1: kolik s noc stojí v 7:00 */
const CVAK_T = 0.42, CVAK_SILA = 1.5;                 /* cvaknutí ulice, která ubere: doba doznění (s), o kolik jas na okamžik vyskočí */
const T_LAMPY = 1.0, T_LAMPA = 0.05;                  /* k2: kdy se při přeletu rozsvítí první lampa a o kolik později každá další (s) */
const T_NOC = 1.2, S_HOD = 0.73, KONEC_NOCI = 2;      /* k2: kdy se rozběhne noc, sekund na hodinu, kde noc zůstane stát */
const ZPOZDENI_LAMPY = 0.05;                          /* k2: lampy přepínají jedna po druhé od senzoru, 3 minuty na lampu */
const T_CAS1 = 0.9, T_USPORA = 2.3, HODINA1 = 23;     /* k1: kdy skočí čas (město už svítí naplno), kdy ztmavne na rozpis, v kolik */
const KONEC0 = HODINA1 < 17 ? HODINA1 + 24 : HODINA1;  /* k0: rozpis jde jednou od 17:00 do téže hodiny jako krok 1 (souvisle 17 … 31) a stojí */
const KOTVA = 1;                                      /* k2: štítek visí nad hlavou této lampy (0 = nejblíž senzoru) */
const JAS_MESTO = [1, 0.78, 0.2], JAS_ULICE = [1, 0.78, 1.2], NOC_ZEM = [1, 0.55, 0.55], SENZORY = [0, 0, 0];   /* po krocích */

/* pohledy jako v originále (x, y v metrech, x východ, y sever; azim 0 = kamera na jihu) */
const POHLED0 = { x: 420, y: 900, vzd: 7000, azim: -0.42, sklon: 0.84, posun: -300 };
const POHLED1 = { x: 900, y: -200, vzd: 6600, azim: -0.55, sklon: 0.8, posun: -620 };
const POHLED2 = { x: 955, y: -218, vzd: 340, azim: -1.62, sklon: 0.3, posun: -40 };
const PRELET = 4.2, POSUN1 = 3.2;
const ODLET_S = 3.8, ODLET_PLAN = 2.4;                 /* příchod z ulice: odlet nad město [s], o kolik později začne noc podle plánu [s] */

/* který snímek naposledy odešel (zachytávání 'odchod' na dokumentu, platí i bez js/00-prechody.js a ?prechody=0):
   plán → rozpis se přehraje jen při příchodu vpřed z předchozího snímku; skok adresou #7 (načtení stránky, odjinud) dá konečný stav */
let odesel = null;
if (typeof document !== 'undefined') document.addEventListener('odchod', e => { odesel = e.target; }, true);

let m = null;
export default {
  sekce: 's-prinos-b',
  vytvor(ctx) { m = postav(ctx); },
  krok(ctx, k, hned) { m.krok(k, hned); },
  vstup(ctx, o) { m.vstup(o); },
  snimek(ctx, dt) { m.snimek(dt); },
  odchod() { m.odchod(); },
  tisk() { m.krok(2, true); },
};

function postav(ctx) {
  const { THREE, U, D, P, Sv, rig, kamera, MISTA } = ctx;
  const REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const $ = q => s.querySelector(q);
  const FAK = MISTA.fakulta, SEN = MISTA.senzor;
  const adresa = new URLSearchParams(location.search);
  const cisla = n => { const v = adresa.get(n); const a = v ? v.split(',').map(Number) : null; return a && a.every(Number.isFinite) ? a : null; };
  const pohled = (a, z) => (a && a.length === 6 ? { x: a[0], y: a[1], vzd: a[2], azim: a[3], sklon: a[4], posun: a[5] } : z);
  const V0 = pohled(cisla('pn_pohled0'), POHLED0), V1 = POHLED1, V2 = pohled(cisla('pn_pohled'), POHLED2);
  const V0vys = { ...V0, vzd: V0.vzd * 1.3, sklon: V0.sklon + 0.12 };
  const ph = cisla('pn_hodina'), pevna = ph ? ph[0] : null;
  const SMYCKA0 = adresa.get('opakovani') === '1';   /* dřívější podoba kroku 0: rozpis dokola (stejný parametr jako opakování kláves v deck.js) */

  /* ---------- HTML: velké hodiny (k0 a k2 vpravo nahoře), štítek u lamp (k2) ---------- */
  const casEl = $('.pb-hodiny .pb-cas'), znacka = $('.pb-znacka'), vykonEl = $('.pb-znacka .pb-vykon');
  const CASY = []; for (let i = 0; i < 96; i++) CASY.push(Sv.cas(i / 4));   /* po čtvrthodinách, ať se ve smyčce nic nealokuje */
  const PROC = [0, 25, 50, 75, 100].reduce((o, v) => { o[v] = v + ' %'; return o; }, {});
  let minCas = -1, minVykon = -2;

  /* ---------- styl úseků: jas města a ulice, studená bílá ustupuje vlnou od fakulty, cvaknutí ulic ---------- */
  const N = D.N;
  const usek0 = usekUBodu(D.useky, ULICE, FAK[0], FAK[1]);
  const jm = usek0 ? usek0.jm : 0;
  const naUlici = new Uint8Array(N), vzdal = new Float32Array(N);
  let vzdMax = 0;
  D.useky.forEach(u => { naUlici[u.i] = jm > 0 && u.jm === jm ? 1 : 0; vzdal[u.i] = Math.hypot(u.cx - FAK[0], u.cy - FAK[1]); vzdMax = Math.max(vzdMax, vzdal[u.i]); });
  const VLNA_KONEC = vzdMax + VLNA_SIRKA + 10;
  const sty = { A: 1, B: 1, cA: 1, cB: 1, W: VLNA_KONEC, vlna: -1, zmena: true };   /* vlna: čas od začátku přelití, −1 = neběží */
  const o1 = { jas: 1, chlad: 0 };
  const hladce = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

  /* kdo kdy ubírá: plán přepíná přesně v celou, podle provozu má každý úsek v shaderu ulic vlastní zpoždění 0–0,45 h
     (fract(sin(i · 78,233) · 43758,5453) · 0,45, scena.js vykon()); tady stejný vzorec v přesnosti float32 */
  const fr = Math.fround;
  const zpozd = new Float32Array(N);
  for (let i = 0; i < N; i++) { const v = fr(fr(Math.sin(fr(fr(i) * fr(78.233)))) * fr(43758.5453)); zpozd[i] = (v - Math.floor(v)) * 0.45; }
  const ubira = r => { const L = []; for (let h = 0; h < 24; h++) L.push([]); D.useky.forEach(u => { const a = u[r]; if (!a) return; for (let h = 0; h < 24; h++) if (a[h] < a[(h + 23) % 24]) L[h].push(u.i); }); return L.map(x => Int32Array.from(x)); };
  const UBIRA = { plan: ubira('plan'), provoz: ubira('prov') };
  const cvak = new Float32Array(N);       /* 1 → 0: jak moc úsek právě cvaká */
  const cvakajici = [];

  const pis = i => {
    const c = cvak[i];
    o1.jas = (naUlici[i] ? sty.B : sty.A) * (1 + CVAK_SILA * c * c);
    o1.chlad = hladce((vzdal[i] - (sty.W - VLNA_SIRKA)) / VLNA_SIRKA);
    ctx.styl.nastav(i, o1);
  };
  function pisStyl() { for (let i = 0; i < N; i++) pis(i); }
  function zapniCvak(i) { if (cvak[i] <= 0) cvakajici.push(i); cvak[i] = 1; }
  function zrusCvaky() { for (const i of cvakajici) cvak[i] = 0; cvakajici.length = 0; }
  /* noc se posunula z hodiny a na b (souvisle, 17 … 31): cvaknou úseky, které v tom úseku času ubraly */
  function cvakni(a, b, r) {
    if (REDUKCE || !(b > a)) return;
    const L = UBIRA[r], plan = r === 'plan';
    for (let H = Math.floor(a - 0.5); H <= Math.floor(b); H++) {
      const seznam = L[((H % 24) + 24) % 24];
      for (let j = 0; j < seznam.length; j++) {
        const i = seznam[j], t = H + (plan ? 0 : zpozd[i]);
        if (t > a && t <= b) zapniCvak(i);
      }
    }
  }

  /* ---------- řada lamp před fakultou ---------- */
  const lampy = rozmisti();
  const NL = lampy.length;
  const gStoz = geometrieStozaru(THREE), gSvet = geometrieSvetla(THREE);
  const iGeo = (g) => { const ig = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); if (g.index) ig.setIndex(g.index); ig.instanceCount = NL; return ig; };
  const igStoz = iGeo(gStoz), igSvet = iGeo(gSvet);
  const aLampa = new THREE.InstancedBufferAttribute(new Float32Array(NL * 4), 4);
  const aJas = new THREE.InstancedBufferAttribute(new Float32Array(NL * 2), 2);
  aJas.setUsage(THREE.DynamicDrawUsage);
  lampy.forEach((l, i) => { aLampa.array.set([l.x, -l.y, Math.atan2(-l.ay, l.ax), 0], i * 4); });
  igStoz.setAttribute('aLampa', aLampa); igStoz.setAttribute('aJas', aJas);
  igSvet.setAttribute('aLampa', aLampa); igSvet.setAttribute('aJas', aJas);
  const c3 = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);
  const uni = {
    uMpp: U.uMpp, uTepla: { value: c3(Sv.TEPLA) }, uJadro: { value: c3(Sv.JADRO) },
    uTma: { value: c3(Sv.PLAN).multiplyScalar(0.075) },
  };
  const DEF = `const float VYSKA = ${VYSKA.toFixed(2)}; const float RAMENO = ${RAMENO.toFixed(2)}; const float KALUZ = ${KALUZ.toFixed(2)};\n`;
  const stozary = new THREE.Mesh(igStoz, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: DEF + STOZAR_V, fragmentShader: DEF + STOZAR_F }));
  const svetlo = new THREE.Mesh(igSvet, new THREE.ShaderMaterial({
    uniforms: uni, vertexShader: DEF + SVETLO_V, fragmentShader: SVETLO_F,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  stozary.frustumCulled = svetlo.frustumCulled = false;
  svetlo.renderOrder = 4;
  try { const zk = new THREE.Scene(); zk.add(stozary, svetlo); ctx.renderer.compile(zk, kamera); } catch (e) { /* přeloží se při prvním kreslení */ }
  stozary.visible = svetlo.visible = false;
  ctx.pridej(stozary); ctx.pridej(svetlo);
  const vykon = new Float32Array(NL).fill(1);    /* zobrazený výkon lampy 0–1 (dojíždí k rozpisu jako LED) */

  /* kotva štítku: hlava lampy KOTVA (svítidlo na konci ramene, ve výšce VYSKA) */
  const kotva = (() => {
    if (!NL) return [FAK[0], FAK[1]];
    const l = lampy[Math.min(KOTVA, NL - 1)];
    return [l.x + l.ax * (RAMENO - 0.3), l.y + l.ay * (RAMENO - 0.3)];
  })();
  const iK = Math.min(KOTVA, Math.max(0, NL - 1));

  /* ---------- stav ---------- */
  /* f0: fáze kroku 0 ('plan' / 'provoz'), t0 čas ve fázi, nh souvislá hodina noci (17 … 31) pro cvaknutí; t1 čas v kroku 1 */
  const st = { k: -1, tk: 0, f0: 'provoz', t0: 0, nh: 17, t1: 0, f1: 0, lampySila: 0, lampyCil: 0, hned2: false, px: -1e4, py: -1e4 };
  const C = ctx.cil;

  function lampyKonec() { stozary.visible = svetlo.visible = false; st.lampySila = 0; st.lampyCil = 0; }

  function krok(k, hned) {
    hned = hned || REDUKCE;
    const byl = st.k;
    st.k = k; st.tk = 0; st.hned2 = hned;
    zrusCvaky();
    sty.cA = JAS_MESTO[k]; sty.cB = JAS_ULICE[k];
    if (k >= 1 || hned) { sty.W = VLNA_KONEC; sty.vlna = -1; }
    if (hned) { sty.A = sty.cA; sty.B = sty.cB; }
    sty.zmena = true;
    C.noc = NOC_ZEM[k]; C.velikost = SENZORY[k];
    if (hned) { U.uNoc.value = C.noc; U.uVelikost.value = C.velikost; }

    /* režim a čas */
    if (k === 0) {
      /* návrat z 7.1 a skok adresou: rovnou konec, rozpis na konečné hodině (příchod dopředu to hned potom ve vstup přepíše
         na plán města → rozpis); se smyčkou ?opakovani=1 jako dřív od 17:00 */
      st.f0 = 'provoz';
      if (SMYCKA0) { st.t0 = 0; st.nh = 17; } else { st.t0 = (KONEC0 - 17) * S_HOD0; st.nh = KONEC0; }
      ctx.rezim('provoz'); ctx.nastavCas(st.nh % 24, true);
    } else if (k === 1) {
      st.t1 = 0; st.f1 = 0;
      ctx.rezim(REDUKCE ? 'provoz' : '');                 /* plný svit; po T_USPORA ztmavne na rozpis */
      ctx.nastavCas(REDUKCE ? HODINA1 : ctx.hodina(), true);
    } else {
      ctx.rezim('provoz');
      ctx.nastavCas(pevna !== null ? pevna : 17, true);
    }

    /* kamera: k0 celek, k1 pomalý posun nad fakultu, k2 sestup k ulici */
    const V = [V0, V1, V2][k];
    if (byl !== k || hned) ctx.letDo(V, hned ? 0 : k === 1 && byl === 0 ? POSUN1 : PRELET);
    rig.nastavUnos(k === 0 ? 0.003 : 0);

    /* lampy */
    st.lampyCil = k === 2 ? 1 : 0;
    if (k === 2) {
      stozary.visible = svetlo.visible = NL > 0;
      if (hned) st.lampySila = 1;
      const h = pevna !== null ? pevna : 17;
      for (let i = 0; i < NL; i++) vykon[i] = vykonLampy(i, h);
    } else if (hned) lampyKonec();
    s.classList.toggle('pb-ulice-je', false);
    minCas = -1; minVykon = -2; st.px = st.py = -1e4;
  }

  function vstup({ dopredu, hned, odkud }) {
    if (dopredu && st.k === 0 && !REDUKCE && odkud === 's-rok-f') {
      /* příchod z varianty rok:f (skutečná ulice ve 3D): kamera vystoupá jedním plynulým pohybem z pózy, ve které stál snímek 6,
         do celku kroku 0 (krok výše už let spustil, tady se jen zpomalí na ODLET_S); plán města se rozběhne, až je město vidět */
      st.f0 = 'plan'; st.t0 = -ODLET_PLAN; st.nh = 17;
      ctx.rezim('plan');
      sty.W = -VLNA_SIRKA; sty.vlna = -1; sty.zmena = true;
      ctx.nastavCas(17, true);
      ctx.letDo(V0, ODLET_S);
      return;
    }
    let pr = s.previousElementSibling;
    while (pr && !(pr.classList && pr.classList.contains('slajd'))) pr = pr.previousElementSibling;
    const zPredchoziho = SMYCKA0 || (!!pr && odesel === pr);   /* ?opakovani=1: jako dřív při každém příchodu vpřed */
    if (dopredu && st.k === 0 && !REDUKCE && zPredchoziho) {
      /* příchod dopředu: studeně plán města (všechny ulice uberou naráz ve 22:00), pak se přelije náš rozpis */
      /* příchod ze snímku s ulicí (365 nocí): kamera startuje nízko nad 17. listopadu a odletí nad město (jako konec úvodu);
         plán města se rozběhne, až je město skoro celé vidět. js/00-prechody.js si pamatuje, který snímek právě odešel. */
      const pred = window.__odesel, zUlice = !!(hned && pred && /^s-rok/.test(pred.id) && performance.now() - pred.t < 800);
      st.f0 = 'plan'; st.t0 = zUlice ? -ODLET_PLAN : 0; st.nh = 17;
      ctx.rezim('plan');
      sty.W = -VLNA_SIRKA; sty.vlna = -1; sty.zmena = true;
      ctx.nastavCas(17, true);
      if (zUlice) { ctx.letDo({ ...V0, x: 955, y: -218, vzd: 520, sklon: 0.5, posun: 0 }, 0); ctx.letDo(V0, ODLET_S); }
      else if (hned) { ctx.letDo(V0vys, 0); ctx.letDo(V0, 8); }   /* ze tmy kamera pomalu klesá; z jiného snímku města přeletí (krok) */
    }
  }

  function odchod() {
    st.k = -1;
    zrusCvaky();
    sty.A = sty.B = sty.cA = sty.cB = 1; sty.W = VLNA_KONEC; sty.vlna = -1; sty.zmena = false;   /* jádro styl vrátí samo */
    lampyKonec();
    s.classList.remove('pb-ulice-je');
  }

  function vykonLampy(i, h) {
    const hh = ((h - ZPOZDENI_LAMPY * i) % 24 + 24) % 24;
    return P.sviti(hh) ? lampy[i].prov[Math.floor(hh)] / 100 : 0;
  }

  /* noc kroku 0 na souvislou hodinu nh (17 … 31): cvaknutí ulic, které mezitím ubraly, a čas jádra */
  function nocNa(nh, r) {
    if (nh < st.nh) st.nh = nh;
    cvakni(st.nh, nh, r);
    st.nh = nh;
    ctx.nastavCas(nh % 24, true);
  }

  /* ---------- smyčka ---------- */
  function snimek(dt) {
    dt = Math.max(0, dt);
    st.tk += dt;
    const red = REDUKCE;

    /* k0: plán města (noc do 22:15, ve 22:00 všichni naráz) → náš rozpis (noc od 17:00 jednou do KONEC0, každá ulice svou hodinu;
       tam čas stojí). ?opakovani=1: rozpis dokola 17:00–7:00 jako dřív */
    if (st.k === 0) {
      st.t0 += dt;
      if (st.f0 === 'plan') {
        nocNa(Math.min(PLAN_DO, 17 + Math.max(0, st.t0 - PLAN_START) / PLAN_S_HOD), 'plan');
        if (st.t0 >= PLAN_T) { st.f0 = 'provoz'; st.t0 = 0; st.nh = 17; ctx.rezim('provoz'); sty.vlna = 0; ctx.nastavCas(17, true); }
      } else if (SMYCKA0) {
        const L = 14 * S_HOD0 + DRZ0;
        if (st.t0 >= L) { st.t0 -= L; st.nh = 17; }
        nocNa(st.t0 < 14 * S_HOD0 ? 17 + st.t0 / S_HOD0 : 31, 'provoz');
      } else if (st.nh < KONEC0) nocNa(Math.min(KONEC0, 17 + st.t0 / S_HOD0), 'provoz');
    }
    /* k1: plný svit, pak (čas už stojí ve 23:00) ztmavnutí přesně na rozpis podle provozu */
    if (st.k === 1 && !red) {
      st.t1 += dt;
      if (st.f1 === 0 && st.t1 >= T_CAS1) { st.f1 = 1; ctx.nastavCas(HODINA1, true); }
      if (st.f1 === 1 && st.t1 >= T_USPORA) { st.f1 = 2; ctx.rezim('provoz'); }
    }
    if (sty.vlna >= 0) {
      sty.vlna += dt;
      const u = Math.min(1, sty.vlna / VLNA_T);
      sty.W = -VLNA_SIRKA + (VLNA_KONEC + VLNA_SIRKA) * Math.pow(u, 1.7);
      sty.zmena = true;
      if (u >= 1) sty.vlna = -1;
    }
    /* jas města a ulice plynule */
    const f = red ? 1 : 1 - Math.exp(-2.4 * dt);
    if (sty.A !== sty.cA || sty.B !== sty.cB) {
      sty.A += (sty.cA - sty.A) * f; sty.B += (sty.cB - sty.B) * f;
      if (Math.abs(sty.A - sty.cA) < 2e-3) sty.A = sty.cA;
      if (Math.abs(sty.B - sty.cB) < 2e-3) sty.B = sty.cB;
      sty.zmena = true;
    }
    /* cvaknutí doznívají; styl se píše celý jen při změně vlny nebo jasu, jinak jen cvakající úseky */
    if (st.k >= 0) {
      if (sty.zmena) { pisStyl(); sty.zmena = false; }
      else for (let j = 0; j < cvakajici.length; j++) pis(cvakajici[j]);
    }
    if (cvakajici.length) {
      let w = 0;
      for (let j = 0; j < cvakajici.length; j++) {
        const i = cvakajici[j];
        cvak[i] = Math.max(0, cvak[i] - dt / CVAK_T);
        if (cvak[i] > 0) cvakajici[w++] = i; else if (st.k >= 0) pis(i);
      }
      cvakajici.length = w;
    }

    /* k2: noc se rozběhne už během přeletu a proběhne jednou: od 17:00 do KONEC_NOCI, tam stojí */
    if (st.k === 2 && pevna === null) {
      const t = st.hned2 ? st.tk : st.tk - T_NOC;
      if (t >= 0) {
        const h = 17 + Math.min(t, (KONEC_NOCI + 24 - 17) * S_HOD) / S_HOD;
        ctx.nastavCas(h >= 24 ? h - 24 : h, true);
      }
    }

    /* lampy */
    if (stozary.visible) {
      st.lampySila = red ? st.lampyCil : st.lampySila + (st.lampyCil - st.lampySila) * (1 - Math.exp(-(st.lampyCil > st.lampySila ? 3 : 4) * dt));
      if (st.lampyCil === 0 && st.lampySila < 0.003) lampyKonec();
      else {
        const h = ctx.hodina(), fv = red ? 1 : 1 - Math.exp(-5 * dt), a = aJas.array;
        for (let i = 0; i < NL; i++) {
          vykon[i] += (vykonLampy(i, h) - vykon[i]) * fv;
          const zap = st.hned2 || st.k !== 2 ? 1 : hladce((st.tk - T_LAMPY - T_LAMPA * i) / 0.5);
          const sila = zap * st.lampySila, v = vykon[i];
          a[i * 2] = sila * (v > 0 ? 0.45 + 0.55 * v * v : 0);
          a[i * 2 + 1] = sila * Math.pow(v, 1.6);
        }
        aJas.needsUpdate = true;
      }
    }

    /* hodiny (k0 a k2) po čtvrthodinách */
    const h = ctx.hodina();
    if (st.k === 0 || st.k === 2) {
      const i = Math.floor(h * 4 + 1e-6) % 96;
      if (i !== minCas) { minCas = i; casEl.textContent = CASY[i]; }
    }
    /* k2: štítek nad hlavou lampy KOTVA, s úrovní výkonu té lampy; vidět, jakmile lampa svítí a je na ploše (i během přeletu) */
    if (st.k === 2 && NL) {
      const p = ctx.naPlatno(kotva[0], kotva[1], VYSKA);
      const zap = st.hned2 ? 1 : hladce((st.tk - T_LAMPY - T_LAMPA * iK) / 0.5);
      const videt = p.videt && zap * st.lampySila > 0.5 && p.x > 60 && p.x < 1500 && p.y > 330 && p.y < 980;
      if (videt && (Math.abs(p.x - st.px) > 0.05 || Math.abs(p.y - st.py) > 0.05)) {
        st.px = p.x; st.py = p.y;
        znacka.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      }
      if (videt !== s.classList.contains('pb-ulice-je')) s.classList.toggle('pb-ulice-je', videt);
      const hh = ((h - ZPOZDENI_LAMPY * iK) % 24 + 24) % 24;
      const v = P.sviti(hh) ? lampy[iK].prov[Math.floor(hh)] : -1;
      if (v !== minVykon) {
        const zmena = minVykon >= 0 && v >= 0 && v < minVykon;
        minVykon = v; vykonEl.textContent = v >= 0 ? (PROC[v] || v + ' %') : '';
        if (zmena && !red && vykonEl.animate) vykonEl.animate([{ color: '#fff1d6', textShadow: '0 0 22px rgba(255,194,122,0.75)' }, { color: '#ffc27a', textShadow: '0 0 22px rgba(255,194,122,0)' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    }
  }

  /* ---------- rozmístění lamp: na úsecích ulice, kde shader kreslí lampy, na straně fakulty ---------- */
  function rozmisti() {
    if (!usek0) return [];
    /* místo na ulici naproti fakultě a směr k senzoru (odtud lampy přepínají) */
    let near = null, nd = Infinity;
    const b0 = usek0.body;
    for (let k = 2; k < b0.length; k += 2) {
      const x0 = b0[k - 2], y0 = b0[k - 1], dx = b0[k] - x0, dy = b0[k + 1] - y0, l2 = dx * dx + dy * dy;
      const f = l2 > 0 ? Math.max(0, Math.min(1, ((FAK[0] - x0) * dx + (FAK[1] - y0) * dy) / l2)) : 0;
      const x = x0 + f * dx, y = y0 + f * dy, d = Math.hypot(FAK[0] - x, FAK[1] - y);
      if (d < nd) { nd = d; near = [x, y]; }
    }
    const ks = Math.hypot(SEN[0] - near[0], SEN[1] - near[1]) || 1, sx = (SEN[0] - near[0]) / ks, sy = (SEN[1] - near[1]) / ks;
    const L = [];
    D.useky.forEach(u => {
      if (u.jm !== jm) return;
      const b = u.body;
      let ujeto = 0;
      for (let k = 2; k < b.length; k += 2) {
        const x0 = b[k - 2], y0 = b[k - 1], dx = b[k] - x0, dy = b[k + 1] - y0, l = Math.hypot(dx, dy);
        if (l <= 1e-3) continue;
        for (let d = Math.ceil((ujeto - ROZTEC / 2) / ROZTEC) * ROZTEC + ROZTEC / 2; d < ujeto + l; d += ROZTEC) {
          const x = x0 + dx * (d - ujeto) / l, y = y0 + dy * (d - ujeto) / l;
          if (Math.hypot(x - near[0], y - near[1]) > OKNO) continue;
          let nx = -dy / l, ny = dx / l;
          if ((FAK[0] - x) * nx + (FAK[1] - y) * ny < 0) { nx = -nx; ny = -ny; }
          L.push({ x: x + nx * OD_OSY, y: y + ny * OD_OSY, ax: -nx, ay: -ny, prov: u.prov, podel: (x - near[0]) * sx + (y - near[1]) * sy });
        }
        ujeto += l;
      }
    });
    return L.sort((a, b) => b.podel - a.podel);
  }

  return { krok, vstup, odchod, snimek };
}

/* ---------- geometrie ---------- */
/* stožár, rameno a hlava svítidla v místních souřadnicích lampy: pata v počátku, rameno míří po +x.
   aOsa = bod na ose válce (shader podle vzdálenosti rozšíří stožár, ať je vidět i z dálky), aTyp 0 stožár, 1 rameno, 2 hlava */
function geometrieStozaru(THREE) {
  const casti = [
    [new THREE.CylinderGeometry(1, 1, VYSKA, 8, 1, true).translate(0, VYSKA / 2, 0), 0],
    [new THREE.CylinderGeometry(1, 1, RAMENO, 6, 1, true).rotateZ(-Math.PI / 2).translate(RAMENO / 2, VYSKA, 0), 1],
    [new THREE.BoxGeometry(1.1, 0.24, 0.46).translate(RAMENO - 0.3, VYSKA - 0.06, 0), 2],
  ].map(([g, t]) => [g.toNonIndexed(), t]);
  let n = 0; casti.forEach(([g]) => { n += g.attributes.position.count; });
  const poz = new Float32Array(n * 3), nor = new Float32Array(n * 3), osa = new Float32Array(n * 3), typ = new Float32Array(n);
  let v = 0;
  casti.forEach(([g, t]) => {
    const p = g.attributes.position.array, q = g.attributes.normal.array, c = g.attributes.position.count;
    for (let i = 0; i < c; i++, v++) {
      for (let j = 0; j < 3; j++) { poz[v * 3 + j] = p[i * 3 + j]; nor[v * 3 + j] = q[i * 3 + j]; osa[v * 3 + j] = t < 2 ? p[i * 3 + j] - q[i * 3 + j] : p[i * 3 + j]; }
      typ[v] = t;
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(poz, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aOsa', new THREE.BufferAttribute(osa, 3));
  g.setAttribute('aTyp', new THREE.BufferAttribute(typ, 1));
  return g;
}

/* světlo jedné lampy: kaluž na zemi (čtverec), kužel od hlavy k zemi (24 trojúhelníků), záře hlavy (čtverec ke kameře).
   aCast 0 kaluž, 1 kužel, 2 hlava; aUv u čtverců −1…1, u kužele (obvod, 1 u hlavy … 0 u země) */
function geometrieSvetla(THREE) {
  const poz = [], nor = [], uv = [], cast = [], idx = [];
  const ctverec = c => { const z = poz.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { poz.push(0, 0, 0); nor.push(0, 1, 0); uv.push(a, b); cast.push(c); }); idx.push(z, z + 1, z + 2, z, z + 2, z + 3); };
  ctverec(0);
  const SEG = 24, H = VYSKA - 0.22, R = 6.5, POSUN = 1.2;
  for (let k = 0; k < SEG; k++) {
    const a0 = k / SEG * Math.PI * 2, a1 = (k + 1) / SEG * Math.PI * 2, am = (a0 + a1) / 2, z = poz.length / 3;
    const n = (a) => { const x = Math.cos(a), y = R / H, w = Math.sin(a), l = Math.hypot(x, y, w); return [x / l, y / l, w / l]; };
    poz.push(0, 0, 0); nor.push(...n(am)); uv.push(am / Math.PI / 2, 1); cast.push(1);
    poz.push(POSUN + R * Math.cos(a0), -H, R * Math.sin(a0)); nor.push(...n(a0)); uv.push(a0 / Math.PI / 2, 0); cast.push(1);
    poz.push(POSUN + R * Math.cos(a1), -H, R * Math.sin(a1)); nor.push(...n(a1)); uv.push(a1 / Math.PI / 2, 0); cast.push(1);
    idx.push(z, z + 1, z + 2);
  }
  ctverec(2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(poz), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('aCast', new THREE.BufferAttribute(new Float32Array(cast), 1));
  g.setIndex(idx);
  return g;
}

/* ---------- shadery ---------- */
const OTOC = /* glsl */`
attribute vec4 aLampa;                 /* pata x, z ve světě, úhel ramene, — */
attribute vec2 aJas;                   /* jas hlavy, jas kužele a kaluže (0–1, už podle výkonu) */
mat2 otoc() { float c = cos(aLampa.z), s = sin(aLampa.z); return mat2(c, s, -s, c); }
`;
const STOZAR_V = OTOC + /* glsl */`
attribute vec3 aOsa;
attribute float aTyp;
uniform float uMpp;
varying vec3 vN;
varying float vY, vTyp, vJ;
void main() {
  mat2 R = otoc();
  vec3 p = position, o = aOsa, n = normal;
  p.xz = R * p.xz; o.xz = R * o.xz; n.xz = R * n.xz;
  vec3 pata = vec3(aLampa.x, 0.0, aLampa.y), w;
  if (aTyp < 1.5) {
    vec3 osa = pata + o;
    float r = max(aTyp < 0.5 ? 0.16 : 0.09, (aTyp < 0.5 ? 0.7 : 0.45) * uMpp * distance(cameraPosition, osa));
    w = osa + n * r;
  } else w = pata + p;
  vN = n; vY = w.y; vTyp = aTyp; vJ = aJas.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const STOZAR_F = /* glsl */`
uniform vec3 uTepla, uJadro, uTma;
varying vec3 vN;
varying float vY, vTyp, vJ;
void main() {
  vec3 n = normalize(vN);
  vec3 c = uTma * (0.85 + 0.4 * max(0.0, n.y));
  float svetlo = exp(-max(0.0, VYSKA - vY) / 1.3) * 0.5 + exp(-vY / 1.2) * 0.4;   /* pod hlavou a u kaluže */
  c += uTepla * vJ * svetlo;
  if (vTyp > 1.5 && n.y < -0.5) c = mix(c, uJadro, 0.2 + 0.8 * vJ);              /* čočka svítidla */
  gl_FragColor = vec4(c, 1.0);
}`;
const SVETLO_V = OTOC + /* glsl */`
attribute vec2 aUv;
attribute float aCast;
uniform float uMpp;
varying vec2 vUv;
varying float vCast, vI;
void main() {
  mat2 R = otoc();
  vec2 hxz = aLampa.xy + R * vec2(RAMENO - 0.3, 0.0);
  vec3 hlava = vec3(hxz.x, VYSKA - 0.22, hxz.y);
  vUv = aUv; vCast = aCast;
  vec4 pv;
  if (aCast < 0.5) {                                   /* kaluž: na zemi pod hlavou, protažená podél ulice */
    vec2 k = aLampa.xy + R * vec2(RAMENO + 0.9 + aUv.x * KALUZ, aUv.y * KALUZ * 1.35);
    pv = viewMatrix * vec4(k.x, 0.25, k.y, 1.0);
    vI = aJas.y;
  } else if (aCast < 1.5) {                            /* kužel: světlo v ovzduší, nejsilnější tam, kde se díváme skrz */
    vec3 p = position, n = normal;
    p.xz = R * p.xz; n.xz = R * n.xz;
    vec3 w = hlava + p;
    float pohled = abs(dot(normalize(n), normalize(cameraPosition - w)));
    vI = aJas.y * pow(pohled, 1.3) * (0.15 + 0.85 * aUv.y);
    pv = viewMatrix * vec4(w, 1.0);
  } else {                                             /* hlava: čtverec ke kameře, kousek před svítidlem, nejméně 12 px */
    pv = viewMatrix * vec4(hlava, 1.0);
    pv.xy += aUv * max(3.2, 12.0 * uMpp * -pv.z);
    pv.z += 1.5;
    vI = aJas.x;
  }
  gl_Position = projectionMatrix * pv;
}`;
const SVETLO_F = /* glsl */`
uniform vec3 uTepla, uJadro;
varying vec2 vUv;
varying float vCast, vI;
void main() {
  vec3 c;
  if (vCast < 0.5) {
    float r2 = dot(vUv, vUv);
    float I = (exp(-r2 * 4.5) * 0.85 + exp(-r2 * 1.4) * 0.22) * (1.0 - smoothstep(0.8, 1.0, sqrt(r2)));
    c = mix(uTepla, uJadro, exp(-r2 * 10.0) * 0.6) * I;
  } else if (vCast < 1.5) {
    c = uTepla * 0.5;
  } else {
    float r = length(vUv);
    float I = (exp(-r * r * 110.0) * 2.2 + exp(-r * r * 16.0) * 0.5 + exp(-r * 4.0) * 0.2) * (1.0 - smoothstep(0.7, 1.0, r));
    c = mix(uTepla, uJadro, clamp(exp(-r * r * 30.0) * 1.4, 0.0, 1.0)) * I;
  }
  gl_FragColor = vec4(c * vI, 1.0);
}`;
