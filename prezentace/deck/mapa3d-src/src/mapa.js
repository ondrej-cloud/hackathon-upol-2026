/* Světlo na míru · noční 3D Olomouc jako společná kulisa snímků města. Vstup bundle js/s05-mapa.js (esbuild, IIFE, jede z file://).
   Sestavení: cd mapa3d-src && npm run build. Data přijdou přes Svetlo.nactiMapu() (data/mapa.js), pravidla jen z window.Pravidla.

   ===================================================== JAK TO FUNGUJE =====================================================
   Plátno WebGL žije v trvalé vrstvě <div class="kulisa"> (první dítě .plocha, pod snímky). Snímek města = sekce s atributem
   data-mesto; má průhledné pozadí (zajišťuje css/s05-mapa.css), takže je pod jeho textem vidět město.
   - Mezi dvěma snímky města kulisa nezhasne: text starého snímku zhasne, nového se rozsvítí a kamera přeletí (když to scéna udělá).
   - Příchod ze snímku bez města: kulisa se rozsvítí ze tmy. Odchod na snímek bez města: zhasne a přestane se kreslit.
   - Jeden kontext WebGL, vzniká při prvním vstupu na snímek města; data se chystají už na snímku před ním.
   - Bez WebGL dostanou všechny sekce města třídu mp-bez-3d a ukážou jen svůj HTML obsah (scény se nevolají).
   - Ladění: ?mesto=s-vykyvy,s-naslepo přidá těm sekcím data-mesto za běhu. ?fps=1 měří dobu snímku.
     ?klid=1 kamera nepluje (opakovatelné snímky), ?vypni=post,bloom,mlha,ao,kaluze,prf vypíná části obrazu (viz slajdy/05-mapa.html).
     V konzoli window.__mapa.snimku (počet vykreslených snímků) a window.__mapa.bezi (smyčka běží).

   ====================================================== SCÉNA ==========================================================
   Soubor mapa3d-src/src/sceny/NN-jmeno.js, zaregistrovaný v poli SCENY níže. Exportuje (default) objekt:
     export default {
       sekce: 's-vykyvy',                    // id sekce snímku (povinné)
       vytvor(ctx) {},                       // jednou po postavení 3D (při prvním vstupu na kterýkoli snímek města); jen se připravit,
                                             //   NEměnit společný stav (kamera, čas, režim): ten patří scéně, která je právě aktivní
       vstup(ctx, { dopredu, hned, odkud }) {},
                                             // dopredu: přišlo se mezerníkem dopředu (jinak zpět nebo skokem z adresy)
                                             // hned: město před tím nebylo vidět (příchod ze snímku bez města, první zobrazení):
                                             //   skoč rovnou do stavu, kamera letDo(p, 0); jinak (false) přeleť, letDo(p, 3.6)
                                             // odkud: id sekce předchozího snímku města, nebo null
       krok(ctx, k, hned) {},                // krok snímku (data-kroky). Při vstupu se volá PŘED vstup s hned jako ve vstup;
                                             //   při mezerníku hned = false, při skoku z adresy true
       snimek(ctx, dt, t) {},                // každý snímek animace, dt a t (od vstupu) v sekundách; po posunu kamery, před kreslením
       odchod(ctx) {},                       // odchod ze snímku; potom jádro samo schová objekty scény a vrátí styl úseků
       tisk(ctx) {},                         // tisk do PDF: nastav konečný stav
     };
   Funkce se volají s this = objekt scény (vlastní stav si scéna může dát do this nebo do proměnných modulu).
   Volá se jen scéna právě aktivní sekce. Každé volání je v try/catch: chyba se vypíše do konzole se jménem scény
   (po chybě ve snimek se snimek té scény už nevolá) a ostatní scény ani jádro neshodí.

   ======================================================= ctx ===========================================================
   Každá scéna má svůj ctx (sdílí jádro, liší se sekce, pridej/odeber a rezim).
     THREE                 three.js 0.170 (stejná instance jako jádro; neimportovat znovu)
     renderer, scena       THREE.WebGLRenderer a THREE.Scene města. Svět: x = východ, z = jih (z = −y dat), y nahoru, metry.
     kamera                THREE.PerspectiveCamera (fov 30), řídí ji rig
     rig                   kameraRig (kamera.js): rig.ted / rig.cil {x, y, vzd, azim, sklon, posun}, rig.leti(), rig.naZemi(px, py) → {x, y} | null,
                           rig.nastavUnos(rad/s) pomalé kroužení (při vstupu jádro nastaví 0,004)
     U                     uniformy ulic a města (scena.js), např. U.uUdSila, U.uSenzorVyber, U.uVyber; jádro je každý snímek posouvá k ctx.cil
     cil                   cíle, ke kterým jádro plynule dojíždí (při vstupu do scény se vrátí na výchozí):
                           { noc: 1 jas zemí a budov 0–1, velikost: 18 px senzoru, senzorLM: 0 záře senzorů na zemi 0–1,
                             ud: 0 okolí obou stadionů svítí naplno 0–1, plan/provoz: nastavuje rezim() }
     D                     data: D.useky[i] = { i, jmeno, t (třída), zdroj (0 odhad, 1 měřeno, 2 obojí, 3 ŘSD), aut, hod[24], plan[24], prov[24],
                           body [x0, y0, x1, y1, …], cx, cy, delka, intenzita }, D.senzory [{x, y, profil_id, …}], D.budovy, D.N (počet úseků)
     M                     window.MAPA (M.mista {'Zimní stadion': [x, y], …}, M.pasmo, M.jmena …)
     DATA, P, Sv           window.DATA, window.Pravidla, window.Svetlo
     sekce                 prvek <section> této scény (sem patří HTML popisky)
     POHLEDY               pohledy kamery {x, y, vzd, azim, sklon, posun}: uvod, k0, k1, k2, noc, fakulta, bez (může být null), stadion, celek, celek0
     MISTA                 { fakulta, senzor (17. listopadu), zimniStadion, andruvStadion } jako [x, y] v metrech (x východ, y sever)
     letDo(pohled, s, o)   přelet kamery na pohled (jméno z POHLEDY nebo objekt s částí klíčů) za s sekund; 0 = skok.
                           Přelet je filmová jízda (kamera.js: rozjezd, oblouk s oddálením, dojezd); o = { profil: 'ven' } je jen dojezd.
                           rig.postup() 0–1 a rig.zbyva() v sekundách říkají, kde přelet je (např. popisky ukázat od 90 %).
     fakulta()             ovladač modelu fakulty (modely/prf.glb, přibalený v bundle) nebo null, dokud se nenačte:
                           fakulta().okna(0–1) rozsvítí okna; mimo scénu 05 jsou zhasnutá
     budovy                THREE.InstancedMesh krabic budov (scena.js), instance i = D.budovy[i]. Scéna smí krabici schovat
                           (budovy.setMatrixAt(i, nulová matice), instanceMatrix.needsUpdate = true), nejpozději v odchod ji musí
                           vrátit (getMatrixAt předem): krabice sdílejí všechny snímky města. Vzor: prf.js, hala.js
     nastavCas(h, hned)    hodina 0–24 (číslo; hned = bez přeletu času) nebo 'beh' = noc 17:00–7:00 běží dokola (7 s)
     hodina()              právě zobrazená hodina (desetinná)
     rezim(r)              '' všechno 100 %, 'plan' rozpis plánu města, 'provoz' náš rozpis; píše i sekce.dataset.rezim
     ulice(mereno, odhad, hned)  ukáže nebo schová měřené a odhadnuté ulice (při vstupu jsou obě vidět); světlo se šíří od senzorů
     naPlatno(x, y, vyskaM) → { x, y, videt }   bod města (metry, vyska nad zemí) v px plochy 1920 × 1080; videt = před kamerou a na ploše.
                           Volat ve snimek (kamera je posunutá) a psát do style.transform popisku v sekci.
     pridej(obj) / odeber(obj)   objekt THREE do skupiny scény; skupina je vidět jen při aktivní scéně
     styl                  jas a barva jednotlivých úseků (textura N × 1, čte ji shader ulic i světelná mapa zemí a budov):
                           styl.nastav(i nebo [i, …], { jas, chlad }) jas násobí světlo úseku (1 výchozí, 0 tma, 2 dvojnásob),
                           chlad 0 teplá … 1 studená bílá (--plan); styl.vse({ jas, chlad }); styl.obnov() vrátí 1 a 0 všem;
                           styl.jas(i), styl.chlad(i) přečtou. Při odchodu ze scény se styl vrátí sám.
     ladeni(n)             Svetlo.ladeni: hodnota ?n= z adresy, jinak null

   Příklad (sceny/06-hokej.js):
     export default {
       sekce: 's-vykyvy',
       vytvor(ctx) { this.el = ctx.sekce.appendChild(Object.assign(document.createElement('div'), { className: 'vy-stitek', textContent: 'Zimní stadion' })); },
       vstup(ctx, { hned }) { ctx.letDo('stadion', hned ? 0 : 3.6); ctx.rezim('provoz'); ctx.cil.ud = 1; },
       krok(ctx, k, hned) { ctx.nastavCas(k ? 19 : 18, hned); ctx.styl.vse({ jas: k ? 1 : 0.6 }); },
       snimek(ctx) { const [x, y] = ctx.MISTA.zimniStadion, p = ctx.naPlatno(x, y, 20);
         this.el.style.transform = `translate(${p.x}px, ${p.y}px)`; this.el.style.opacity = p.videt ? 1 : 0; },
     };
   ========================================================================================================================= */
import * as THREE from 'three';
import { pripravData, vyberBezSenzoru } from './data.js';
import { vytvorScenu, pripravGeometrii, kontextWebGL } from './scena.js';
import { kameraRig } from './kamera.js';
import { nactiFakultu } from './prf.js';
import { SEKUND_NA_HODINU, noc, zNoci } from './cas.js';
import s05 from './sceny/05-mapa.js';
import s06 from './sceny/06-hokej.js';
import s07 from './sceny/07-naslepo.js';
import s09 from './sceny/09-prinos.js';
import s09b from './sceny/09-prinos-b.js';
import s09dac from './sceny/09-data-ai-c.js';   /* varianta data-ai:c (sekce s-data-ai-c) */
import s08rd from './sceny/08-rok-d.js';       /* varianta rok:d (sekce s-rok-d) */
import s08rf from './sceny/08-rok-f.js';       /* varianta rok:f (sekce s-rok-f) */

const SCENY = [['05-mapa', s05], ['06-hokej', s06], ['07-naslepo', s07], ['09-prinos', s09], ['09-prinos-b', s09b], ['09-data-ai-c', s09dac], ['08-rok-d', s08rd], ['08-rok-f', s08rf]];
const VYCHOZI = { noc: 1, velikost: 18, senzorLM: 0, ud: 0 };
const NOC_PRF = new URLSearchParams(location.search).get('mapa_noc') !== '0';   /* noc 22. 11.: model fakulty z dálky jako krabice */
const PRF_DALEKO = 2100;                                                         /* m od kamery k cíli, od kdy je model „daleko“ */

(function () {
  const Sv = window.Svetlo, P = window.Pravidla, plocha = document.querySelector('.plocha');
  if (!Sv || !P || !plocha) return;
  const REDUKCE = Sv.REDUKCE, ladeni = n => Sv.ladeni(n);

  /* ladění: ?mesto=s-vykyvy,s-naslepo udělá z těch sekcí snímky města */
  const navic = new URLSearchParams(location.search).get('mesto');
  if (navic) navic.split(',').forEach(id => { const e = document.getElementById(id.trim()); if (e) e.setAttribute('data-mesto', ''); });

  const zaznamy = new Map();
  document.querySelectorAll('.slajd[data-mesto]').forEach(s => {
    const reg = SCENY.find(([, d]) => d && d.sekce === s.id);
    zaznamy.set(s, { sekce: s, jmeno: reg ? reg[0] : s.id, def: reg ? reg[1] : {}, ctx: null, skupina: null, t: 0, dopredu: false, hned: true, odkud: null, rozbite: {} });
  });
  if (!zaznamy.size) return;

  const kulisa = document.createElement('div');
  kulisa.className = 'kulisa'; kulisa.setAttribute('aria-hidden', 'true');
  plocha.insertBefore(kulisa, plocha.firstChild);

  let J = null, priprava = null, stavim = false, nejde = false;
  let aktivni = null, posledni = null, videt = false;

  function volej(z, fn, ...args) {
    const f = z.def[fn];
    if (typeof f !== 'function' || z.rozbite[fn] || !z.ctx) return;
    try { f.apply(z.def, args); } catch (e) {
      console.error(`mapa: scéna ${z.jmeno}, ${fn}():`, e);
      if (fn === 'snimek') z.rozbite.snimek = true;
    }
  }

  /* ---------- příprava dat (v procesoru, bez WebGL) a líné postavení ---------- */
  const chvile = () => new Promise(ok => setTimeout(ok, 0));
  function priprav() {
    return priprava || (priprava = Sv.nactiMapu().then(async M => {
      await chvile(); const D = pripravData(M, window.DATA || {}, P); D.budovy = M.budovy; D.senzory = M.senzory;
      await chvile(); const G = pripravGeometrii(D);
      return { M, D, G };
    }));
  }
  function bez3d() {
    nejde = true; zhasni();
    zaznamy.forEach(z => z.sekce.classList.add('mp-bez-3d'));
  }
  function spust() {
    if (J || stavim || nejde) return;
    stavim = true;
    priprav().then(pr => {
      J = postav(pr);
      if (!J) { bez3d(); return; }
      zaznamy.forEach(z => volej(z, 'vytvor', z.ctx));
      if (aktivni) {
        const z = aktivni;
        z.hned = true; z.odkud = null;
        pripravVstup(z);
        volej(z, 'krok', z.ctx, +(z.sekce.dataset.k || 0), true);
        volej(z, 'vstup', z.ctx, { dopredu: z.dopredu, hned: true, odkud: null });
        kulisa.classList.add('hotovo');
      }
      if (videt) J.start();
    }).catch(e => { if (e && !/mapa\.js/.test(String(e.message))) console.warn('mapa: 3D nejde postavit', e); bez3d(); });
  }

  /* data o snímek dřív */
  zaznamy.forEach(z => {
    let pred = z.sekce.previousElementSibling;
    while (pred && !pred.classList.contains('slajd')) pred = pred.previousElementSibling;
    if (pred) pred.addEventListener('vstup', () => setTimeout(() => priprav().catch(() => {}), 1200));
  });

  /* ---------- kulisa: rozsvítit, zhasnout ---------- */
  function ukaz() { videt = true; kulisa.classList.add('je'); if (J) J.start(); }
  function zhasni() { videt = false; kulisa.classList.remove('je'); if (J) J.stop(); }

  /* ---------- vstup a odchod scény ---------- */
  function pripravVstup(z) {
    Object.assign(J.cil, VYCHOZI);
    J.ulice(true, true, z.hned);
    if (z.hned) { const U = J.U; U.uNoc.value = J.cil.noc; U.uVelikost.value = J.cil.velikost; U.uSenzorLM.value = J.cil.senzorLM; U.uUdSila.value = J.cil.ud; }
    J.rig.nastavUnos(0.004);
    z.skupina.visible = true;
    z.t = 0;
  }
  function vejdi(z) {
    z.hned = !videt;
    z.odkud = videt && posledni ? posledni.sekce.id : null;
    aktivni = z;
    ukaz();
    if (J) pripravVstup(z);
  }
  function odejdi(z) {
    if (J) {
      volej(z, 'odchod', z.ctx);
      z.skupina.visible = false;
      J.styl.obnov();
      const U = J.U; U.uVyber.value.set(-1, -1, 0, 0); U.uNajeti.value.set(-1, -1, 0, 0); U.uSenzorVyber.value = -1;
    }
    posledni = z; aktivni = null;
  }

  document.querySelectorAll('.slajd').forEach(s => s.addEventListener('vstup', () => { if (!zaznamy.has(s)) zhasni(); }));
  zaznamy.forEach(z => {
    const s = z.sekce;
    s.addEventListener('krok', e => {
      const k = e.detail.k;
      if (aktivni !== z) { vejdi(z); if (J) volej(z, 'krok', z.ctx, k, z.hned); }
      else if (J) volej(z, 'krok', z.ctx, k, !!e.detail.hned);
    });
    s.addEventListener('vstup', e => {
      if (aktivni !== z) vejdi(z);
      z.dopredu = !!(e.detail && e.detail.dopredu);
      if (J) { volej(z, 'vstup', z.ctx, { dopredu: z.dopredu, hned: z.hned, odkud: z.odkud }); kulisa.classList.add('hotovo'); }
      else spust();
    });
    s.addEventListener('odchod', () => { if (aktivni === z) odejdi(z); });
    s.addEventListener('tisk', () => {
      if (!J || s !== zaznamy.keys().next().value) return;
      (s.querySelector('.mp-scena') || s).appendChild(J.platno);       /* v tisku je plátno u prvního snímku města */
      volej(z, 'tisk', z.ctx); J.snimek(0);
      /* tisk spuštěný z jiného snímku: scéna není aktivní, J.snimek by její štítky, hodiny a posuvník nepřepočítal */
      if (aktivni !== z) volej(z, 'snimek', z.ctx, 0, z.t);
    });
  });
  addEventListener('afterprint', () => { if (J) kulisa.appendChild(J.platno); });

  /* ================================================================================================ */
  function postav({ M, D, G }) {
    const DATA = window.DATA || {};
    const barvy = {
      tepla: Sv.TEPLA, jadro: Sv.JADRO, plan: Sv.PLAN,
      noc: [4, 7, 13], zem: [7, 11, 20], budova: [11, 15, 25],
      zachovat: ladeni('snimek') !== null, pomer: ladeni('pomer') || 1,
    };
    const platno = document.createElement('canvas');
    platno.width = 1920; platno.height = 1080; platno.className = 'mp-platno';
    const gl = kontextWebGL(platno, barvy.zachovat);
    if (!gl) return null;
    let S;
    try { S = vytvorScenu(platno, gl, D, G, barvy); } catch (e) { return null; }
    kulisa.appendChild(platno);
    const { U, kamera } = S;
    const rig = kameraRig(kamera, REDUKCE);
    if (ladeni('klid')) rig.nastavKlid(true);   /* ?klid=1: bez kroužení a doznívání po přistání (snímky jsou přesně opakovatelné) */
    let fakulta = null;                         /* ovladač modelu fakulty z prf.js (když se model načte): okna(0–1), ulice(0–1) */
    const mereni = ladeni('fps') !== null ? { n: 0, sum: 0, js: 0, gpu: 0, gn: 0, max: 0, t0: performance.now(), posl: performance.now(), dotazy: [] } : null;
    if (mereni) { mereni.gl = S.renderer.getContext(); mereni.ext = mereni.gl.getExtension('EXT_disjoint_timer_query_webgl2'); }

    /* ---------- místa a pohledy ---------- */
    const mista = M.mista || {};
    const FAK = mista['Přírodovědecká fakulta UP'] || [876, -257];
    const SEN = mista['Senzor 17. listopadu'] || [992, -27];
    const ZS = mista['Zimní stadion'] || [-408, 418], AS = mista['Andrův stadion'] || [-119, 705];   /* Zimní stadion = střed haly (OSM way 52954596) */
    const MISTA = { fakulta: FAK, senzor: SEN, zimniStadion: ZS, andruvStadion: AS };
    const usekBez = vyberBezSenzoru(D.useky);
    const smerBez = (() => {                 /* kamera k ulici šikmo, ať je vidět její délka */
      if (!usekBez) return -0.3;
      const b = usekBez.body, n = b.length;
      const phi = Math.atan2(b[n - 1] - b[1], b[n - 2] - b[0]);
      let a = phi - Math.PI / 4;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
      return a;
    })();
    const POHLEDY = {
      uvod: { x: 60, y: -120, vzd: 12500, azim: -0.42, sklon: 1.32, posun: 0 },
      k0: { x: 60, y: -120, vzd: 7600, azim: -0.2, sklon: 1.02, posun: 0 },
      k1: { x: 80, y: -160, vzd: 6900, azim: -0.12, sklon: 0.92, posun: 0 },
      k2: { x: 100, y: -180, vzd: 6500, azim: -0.04, sklon: 0.86, posun: 0 },
      noc: { x: 120, y: -60, vzd: 5600, azim: 0.08, sklon: 0.74, posun: 0 },
      /* filmový záběr: nízko a blízko, ulice 17. listopadu běží šikmo do hloubky k senzoru, fakulta ve tříčtvrtečním pohledu
         vlevo od středu, osvětlená fasáda k ulici (dříve vzd 1250, sklon 0,62, azim −0,55) */
      fakulta: { x: FAK[0], y: FAK[1] + 40, vzd: 640, azim: -1.2, sklon: 0.44, posun: 330 },
      bez: usekBez ? { x: usekBez.cx, y: usekBez.cy, vzd: 1050, azim: smerBez, sklon: 0.64, posun: 330 } : null,
      /* nižší úhel než dřív (vzd 2700, sklon 0,78, azim 0,32): hlavní silnice obtéká oba stadiony obloukem */
      stadion: { x: (ZS[0] + AS[0]) / 2 - 60, y: (ZS[1] + AS[1]) / 2 - 60, vzd: 2300, azim: -0.4, sklon: 0.62, posun: 330 },
      celek: { x: 100, y: -120, vzd: 6200, azim: 0.22, sklon: 0.9, posun: 0 },
    };
    POHLEDY.celek0 = POHLEDY.k0;

    /* ---------- společný stav: čas, režim, odhalení ulic ---------- */
    const st = { cas: { n: noc(17), bezi: false, drz: 0, let: null }, hodina: 17, front: [-1e5, -1e5], rychlost: [0, 0] };
    const cil = { plan: 0, provoz: 0, noc: 0.3, a1: 0, a2: 0, velikost: 44, ud: 0, senzorLM: 1 };
    U.uUd1.value.set(ZS[0], -ZS[1], 520); U.uUd2.value.set(AS[0], -AS[1], 520);

    function nastavCas(h, hned) {
      if (typeof h === 'number') {
        const n = noc(h);
        st.cas.bezi = false; st.cas.drz = 0;
        if (hned || REDUKCE) { st.cas.n = n; st.cas.let = null; } else st.cas.let = { od: st.cas.n, k: n, t: 0, T: 1.8 };
      } else if (h === 'beh') { st.cas.bezi = true; st.cas.drz = 0; st.cas.let = null; }
    }
    function rezim(r, sekce) { cil.plan = r === 'plan' ? 1 : 0; cil.provoz = r === 'provoz' ? 1 : 0; if (sekce) sekce.dataset.rezim = r || ''; }
    /* odhalení ulic: měřené (0) a odhadnuté (1); světlo se šíří od senzorů */
    function ulice(mereno, odhad, hned) {
      hned = hned || REDUKCE;
      [[mereno, 0, 'a1'], [odhad, 1, 'a2']].forEach(([ma, i, a]) => {
        if (ma && (st.front[i] < 0 || cil[a] === 0)) {
          if (hned) { st.front[i] = 1e5; st.rychlost[i] = 0; } else { st.front[i] = 0; st.rychlost[i] = 1; }
        }
        cil[a] = ma ? 1 : 0;
        if (hned) U.uOdhal.value[a === 'a1' ? 'z' : 'w'] = cil[a];
      });
    }
    function letDo(p, T, o) { const k = typeof p === 'string' ? POHLEDY[p] : p; if (k) rig.letDo(k, T || 0, o); }
    const v3 = new THREE.Vector3();
    function naPlatno(x, y, vyska) {
      v3.set(x, vyska || 0, -y).project(kamera);
      const px = (v3.x + 1) * 960, py = (1 - v3.y) * 540;
      return { x: px, y: py, videt: v3.z < 1 && v3.z > -1 && px >= 0 && px <= 1920 && py >= 0 && py <= 1080 };
    }

    /* ---------- styl úseků ---------- */
    const sd = S.styl.data, N = D.N;
    let stylZmena = false;
    const zapis = (j, o) => { if (j >= 0 && j < N) { if (o.jas !== undefined) sd[j * 4] = Math.max(0, o.jas); if (o.chlad !== undefined) sd[j * 4 + 1] = Math.max(0, Math.min(1, o.chlad)); } };
    const styl = {
      nastav(i, o) { o = o || {}; if (Array.isArray(i)) i.forEach(j => zapis(j, o)); else zapis(i, o); stylZmena = true; },
      vse(o) { o = o || {}; for (let j = 0; j < N; j++) zapis(j, o); stylZmena = true; },
      obnov() { for (let j = 0; j < N; j++) { sd[j * 4] = 1; sd[j * 4 + 1] = 0; } stylZmena = true; },
      jas: i => sd[i * 4], chlad: i => sd[i * 4 + 1],
    };

    /* ---------- ctx pro každou scénu ---------- */
    zaznamy.forEach(z => {
      z.skupina = new THREE.Group(); z.skupina.visible = false; z.skupina.name = 'scena-' + z.jmeno; S.scena.add(z.skupina);
      z.ctx = {
        THREE, renderer: S.renderer, scena: S.scena, kamera, rig, U, cil, D, M, DATA, P, Sv,
        sekce: z.sekce, POHLEDY, MISTA, styl, ladeni, fakulta: () => fakulta, budovy: S.budovy,
        letDo, nastavCas, hodina: () => st.hodina, rezim: r => rezim(r, z.sekce), ulice, naPlatno,
        pridej: o => { z.skupina.add(o); return o; }, odeber: o => { z.skupina.remove(o); },
      };
    });

    /* ---------- smyčka ---------- */
    const plyn = (a, b, dt, r) => (REDUKCE ? b : b + (a - b) * Math.exp(-r * dt));
    function snimek(dt) {
      const t0 = performance.now();
      const c = st.cas;
      if (c.let) {
        c.let.t += dt; const u = Math.min(1, c.let.t / c.let.T), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        c.n = c.let.od + (c.let.k - c.let.od) * e;
        if (u >= 1) c.let = null;
      } else if (c.bezi) {
        if (c.drz > 0) { c.drz -= dt; if (c.drz <= 0) c.n = noc(17); }
        else { c.n += dt / SEKUND_NA_HODINU; if (c.n >= noc(7)) { c.n = noc(7); c.drz = 1.8; } }
      }
      st.hodina = zNoci(c.n);
      U.uHodina.value = st.hodina;
      U.uZapnuto.value = plyn(U.uZapnuto.value, P.sviti(st.hodina) ? 1 : 0, dt, 5);
      U.uPlan.value = plyn(U.uPlan.value, cil.plan, dt, 3);
      U.uProvoz.value = plyn(U.uProvoz.value, cil.provoz, dt, 3);
      U.uNoc.value = plyn(U.uNoc.value, cil.noc, dt, cil.noc > U.uNoc.value ? 0.9 : 3);
      U.uVelikost.value = plyn(U.uVelikost.value, cil.velikost, dt, 2);
      U.uSenzorLM.value = plyn(U.uSenzorLM.value, cil.senzorLM, dt, 1.5);
      U.uObjev.value += dt;
      /* odhalení: čelo světla jde od senzorů, nejdřív pomalu, pak rychleji */
      for (let i = 0; i < 2; i++) {
        if (st.rychlost[i]) { st.rychlost[i] = Math.min(1700, st.rychlost[i] + dt * 850); st.front[i] += st.rychlost[i] * dt; if (st.front[i] > 2e4) { st.front[i] = 1e5; st.rychlost[i] = 0; } }
      }
      U.uOdhal.value.x = st.front[0]; U.uOdhal.value.y = st.front[1];
      U.uOdhal.value.z = plyn(U.uOdhal.value.z, cil.a1, dt, 4); U.uOdhal.value.w = plyn(U.uOdhal.value.w, cil.a2, dt, 4);
      U.uUdSila.value = plyn(U.uUdSila.value, cil.ud, dt, 1.6);
      if (fakulta) {
        fakulta.ulice(U.uZapnuto.value);   /* světlo lamp na fasádě modelu fakulty jde s hodinou */
        /* z dálky (přehled města) model nesvítí vlastním světlem a splyne s tmavými krabicemi okolo */
        if (fakulta.blizko) { const bz = Math.max(0, Math.min(1, (3500 - rig.ted.vzd) / 2000)); fakulta.blizko(bz * bz * (3 - 2 * bz)); }
        /* noc 22. 11. (vypne ?mapa_noc=0): z dálky je model černý zubatý tvar, proto tam místo něj krabice jako okolo */
        /* jen na snímku mapy (s-mapa); jinde (přínos, záložní snímky) zůstává model vždy jako dřív */
        if (NOC_PRF && fakulta.daleko) {
          const vzd = rig.ted.vzd, naMape = !!(aktivni && aktivni.sekce && aktivni.sekce.id === 's-mapa');
          if (!naMape) fakulta.daleko(false); else if (vzd > PRF_DALEKO + 150) fakulta.daleko(true); else if (vzd < PRF_DALEKO - 150) fakulta.daleko(false);
        }
      }
      /* kamera, vinětace kolem cíle */
      rig.krok(dt);
      const r = rig.ted;
      U.uOhnisko.value.set(r.x, -r.y, r.vzd * 0.8 + 700, r.vzd * 1.7 + 1800);
      if (aktivni) { aktivni.t += dt; volej(aktivni, 'snimek', aktivni.ctx, dt, aktivni.t); }
      if (stylZmena) { S.styl.tex.needsUpdate = true; stylZmena = false; }
      if (mereni && mereni.ext) { const g = mereni.gl, q = g.createQuery(); g.beginQuery(mereni.ext.TIME_ELAPSED_EXT, q); S.kresli(); g.endQuery(mereni.ext.TIME_ELAPSED_EXT); mereni.dotazy.push(q); }
      else S.kresli();
      if (mereni) zmer(t0);
    }
    function zmer(t0) {
      if (mereni.ext) {
        const g = mereni.gl;
        while (mereni.dotazy.length && g.getQueryParameter(mereni.dotazy[0], g.QUERY_RESULT_AVAILABLE)) {
          const q = mereni.dotazy.shift();
          if (!g.getParameter(mereni.ext.GPU_DISJOINT_EXT)) { mereni.gpu += g.getQueryParameter(q, g.QUERY_RESULT) / 1e6; mereni.gn++; }
          g.deleteQuery(q);
        }
      }
      const ted = performance.now(), kde = aktivni ? `${aktivni.jmeno} k=${aktivni.sekce.dataset.k || 0}` : '-';
      if (ted - mereni.posl > 60 && mereni.n) console.log(`mapa: zásek ${(ted - mereni.posl).toFixed(0)} ms (${kde})`);
      mereni.n++; mereni.sum += ted - mereni.posl; mereni.max = Math.max(mereni.max, ted - mereni.posl); mereni.js += ted - t0; mereni.posl = ted;
      if (ted - mereni.t0 > 3000) {
        console.log(`mapa: snímek ${(mereni.sum / mereni.n).toFixed(1)} ms (nejvíc ${mereni.max.toFixed(1)}), JS+volání GL ${(mereni.js / mereni.n).toFixed(2)} ms, GPU ${mereni.ext ? (mereni.gpu / Math.max(1, mereni.gn)).toFixed(2) + ' ms' : 'neměřitelné'}, ${S.renderer.info.render.triangles} trojúhelníků`);
        mereni.n = mereni.sum = mereni.js = mereni.gpu = mereni.gn = mereni.max = 0; mereni.t0 = ted;
      }
    }
    let raf = 0, minule = 0, bezi = false;
    const tik = now => { if (!bezi) return; snimek(Math.min(0.1, (now - minule) / 1000)); minule = now; raf = requestAnimationFrame(tik); };
    const start = () => { if (bezi) return; bezi = true; minule = performance.now(); if (mereni) mereni.posl = minule; raf = requestAnimationFrame(tik); };
    const stop = () => { bezi = false; cancelAnimationFrame(raf); };

    /* model fakulty: přibalený v bundle, dekóduje se teď (první vstup na snímek města). Okna jsou zhasnutá, rozsvěcí je scéna
       05-mapa při dosednutí kamery u fakulty (ctx.fakulta().okna); světlo ulice na fasádě řídí smyčka výš. */
    nactiFakultu(S.scena, S.budovy, D, FAK, f => { fakulta = f; f.okna(0); f.ulice(U.uZapnuto.value); },
      { renderer: S.renderer, kamera, mereni: !!mereni });
    /* Three.js si značí verzi do window.__THREE__; jiný bundle by hlásil „Multiple instances“ */
    try { delete window.__THREE__; } catch (e) { /* nevadí */ }
    rig.letDo(POHLEDY.k0, 0);
    rig.krok(0);
    /* ladění: počet vykreslených snímků (kontrola, že bez města se nekreslí) */
    window.__mapa = { get snimku() { return pocet; }, get bezi() { return bezi; } };
    let pocet = 0;
    const kresli0 = S.kresli; S.kresli = () => { pocet++; kresli0(); };

    return { platno, U, rig, cil, ulice, styl, snimek, start, stop };
  }
})();
