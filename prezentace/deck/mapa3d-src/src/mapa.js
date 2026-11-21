/* Světlo na míru · snímek 05: noční 3D mapa Olomouce. Vstup bundle js/s05-mapa.js (esbuild, IIFE, jede z file://).
   Data přijdou přes Svetlo.nactiMapu() (data/mapa.js), pravidla stmívání jen z window.Pravidla, barvy z window.Svetlo.
   Kroky viz slajdy/05-mapa.html. Smyčka kreslí jen na aktivním snímku (Svetlo.smycka). */
import * as THREE from 'three';
import { pripravData, vyberBezSenzoru, usekUBodu, mrizka } from './data.js';
import { vytvorScenu, pripravGeometrii, kontextWebGL } from './scena.js';
import { kameraRig } from './kamera.js';
import { vytvorOdecet, zaokrouhli, rozsah } from './odecet.js';
import { nactiFakultu } from './prf.js';

const SEKUND_NA_HODINU = 0.5;           /* noc 17:00–7:00 trvá 7 s (bylo 21 s, na prezentaci moc pomalé) */
const NOC_OD = 16;                      /* osa času a posuvník: 16:00 až 8:00 */
const NOC_DELKA = 16;
const noc = h => (((h - NOC_OD) % 24) + 24) % 24;
const zNoci = n => (n + NOC_OD) % 24;
const NBSP = ' ';
const cz = x => (window.cisloCz ? window.cisloCz(x) : String(Math.round(x)));

(function () {
  const s = document.getElementById('s-mapa');
  if (!s || !window.Svetlo || !window.Pravidla) return;
  const Sv = window.Svetlo, P = window.Pravidla, REDUKCE = Sv.REDUKCE;
  const $ = q => s.querySelector(q);
  const host = $('.mp-scena'), vrstvaStitku = $('.mp-stitky'), najetiEl = $('.mp-najeti');
  const casEl = $('.mp-cas'), osaEl = $('.mp-osa'), znackaEl = $('.mp-znacka'), hodinyEl = $('.mp-hodiny');
  const odecet = vytvorOdecet($('.mp-odecet'), P);
  const ladeni = n => Sv.ladeni(n);

  /* Dvě fáze: data a geometrie se spočítají v procesoru už na předchozím snímku (bez WebGL);
     kontext WebGL a scéna vzniknou až při prvním vstupu na mapu. Bez WebGL zůstane na snímku jen tichý řádek. */
  let mapa = null, priprava = null, stavim = false, nejde = false;
  const chvile = () => new Promise(ok => setTimeout(ok, 0));
  function priprav() {
    return priprava || (priprava = Sv.nactiMapu().then(async M => {
      await chvile(); const D = pripravData(M, window.DATA || {}, P); D.budovy = M.budovy; D.senzory = M.senzory;
      await chvile(); const G = pripravGeometrii(D);
      return { M, D, G };
    }));
  }
  function spust() {
    if (mapa || stavim || nejde) return;
    stavim = true;
    priprav().then(pr => {
      mapa = postav(pr);
      if (!mapa) { nejde = true; s.classList.add('mp-bez-3d'); return; }
      mapa.krok(+(s.dataset.k || 0), true);
      if (s.classList.contains('aktivni')) mapa.vstup(prislo);
    }).catch(() => { nejde = true; s.classList.add('mp-bez-3d'); });
  }
  let pred = s.previousElementSibling;
  while (pred && !pred.classList.contains('slajd')) pred = pred.previousElementSibling;
  if (pred) pred.addEventListener('vstup', () => setTimeout(() => priprav().catch(() => {}), 1200));
  let prislo = false;
  s.addEventListener('vstup', e => { prislo = !!(e.detail && e.detail.dopredu); if (mapa) mapa.vstup(prislo); else spust(); });
  s.addEventListener('krok', e => { if (mapa) mapa.krok(e.detail.k, e.detail.hned); });
  s.addEventListener('odchod', () => { if (mapa) mapa.odchod(); });
  s.addEventListener('tisk', () => { if (mapa) { mapa.krok(8, true); mapa.snimek(0); } });
  Sv.smycka(s, (t, dt) => { if (mapa) mapa.snimek(dt); });

  /* ================================================================================================ */
  function postav({ M, D, G }) {
    const DATA = window.DATA || {};
    const pocet = $('.mp-pocet'); if (pocet) pocet.textContent = M.senzory.length;

    /* barvy z decku (00-svetlo.js); noc je tmavě modrá jako obloha titulu */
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
    host.appendChild(platno);
    const { U, kamera } = S;
    const mereni = ladeni('fps') !== null ? { n: 0, sum: 0, js: 0, gpu: 0, gn: 0, max: 0, t0: performance.now(), posl: performance.now(), dotazy: [] } : null;
    const rig = kameraRig(kamera, REDUKCE);
    if (mereni) { mereni.gl = S.renderer.getContext(); mereni.ext = mereni.gl.getExtension('EXT_disjoint_timer_query_webgl2'); }
    const najdi = mrizka(D.useky);

    /* ---------- místa a ukázky ---------- */
    const mista = M.mista || {};
    const FAK = mista['Přírodovědecká fakulta UP'] || [876, -257];
    const SEN = mista['Senzor 17. listopadu'] || [992, -27];
    const ZS = mista['Zimní stadion'] || [-434, 680], AS = mista['Andrův stadion'] || [-119, 705];
    const usekFakulta = usekUBodu(D.useky, '17. listopadu', SEN[0], SEN[1]);
    const senzorFakulta = M.senzory.reduce((n, x, i) => (Math.hypot(x.x - SEN[0], x.y - SEN[1]) < Math.hypot(M.senzory[n].x - SEN[0], M.senzory[n].y - SEN[1]) ? i : n), 0);
    const usekBez = vyberBezSenzoru(D.useky);
    const F = (DATA.fakta && DATA.fakta.fakulta) || null;
    const ul550 = (DATA.ulice || []).find(u => u.profil_id === (F ? F.profil_id : 550));
    const AKCE = (DATA.fakta && DATA.fakta.akce) || null, HOKEJ = DATA.stadion && DATA.stadion.hokej;

    function odecetUseku(u) {
      const pas = u.zdroj === 0 ? M.pasmo[u.druh] || M.pasmo[String(u.druh)] : null;
      let nejiste = null;
      if (pas) {
        const lo = P.rozpisProvoz(u.hod.map(q => q * pas[1]), u.pruhy), hi = P.rozpisProvoz(u.hod.map(q => q * pas[2]), u.pruhy);
        nejiste = u.prov.map((v, h) => v !== lo[h] || v !== hi[h]);
      }
      return {
        typ: 'ulice', jmeno: u.jmeno || 'ulice bez jména', stitek: ['odhad modelu', 'měřeno', 'měření a odhad', 'sčítání ŘSD 2025'][u.zdroj],
        cislo: pas ? rozsah(u.aut * pas[1], u.aut * pas[2]) : cz(zaokrouhli(u.aut)), mekke: u.zdroj === 0 || u.zdroj === 2,
        hod: u.hod, pasmo: pas, plan: u.plan, prov: u.prov, nejiste,
      };
    }
    const ODECET = {
      fakulta: ul550 ? {
        typ: 'ulice', jmeno: '17. listopadu', stitek: 'měřeno', cislo: cz(zaokrouhli(F ? F.aut_den : ul550.aut_za_den)),
        hod: ul550.aut_za_hodinu, plan: P.rozpisPlan(ul550.aut_za_hodinu, ul550.pruhu || 2), prov: P.rozpisProvoz(ul550.aut_za_hodinu, ul550.pruhu || 2),
      } : usekFakulta && odecetUseku(usekFakulta),
      bez: usekBez && odecetUseku(usekBez),
      stadion: AKCE ? {
        typ: 'akce', jmeno: 'Hodinu před hokejem', cislo: AKCE.nasobek + '×', radek: 'víc aut',
        pod: `${AKCE.hokej_vjezd[0]} aut místo ${AKCE.hokej_vjezd[1]}` + (HOKEJ ? `, průměr ${HOKEJ.zapasu} zápasů` : ''),
      } : null,
    };

    /* ---------- pohledy kamery ---------- */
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
      fakulta: { x: (FAK[0] + SEN[0]) / 2, y: (FAK[1] + SEN[1]) / 2, vzd: 1250, azim: -0.55, sklon: 0.62, posun: 330 },
      bez: usekBez ? { x: usekBez.cx, y: usekBez.cy, vzd: 1050, azim: smerBez, sklon: 0.64, posun: 330 } : null,
      stadion: { x: (ZS[0] + AS[0]) / 2 - 60, y: (ZS[1] + AS[1]) / 2 - 60, vzd: 2700, azim: 0.32, sklon: 0.78, posun: 330 },
      celek: { x: 100, y: -120, vzd: 6200, azim: 0.22, sklon: 0.9, posun: 0 },
    };
    POHLEDY.celek0 = POHLEDY.k0;

    /* ---------- štítky v mapě ---------- */
    const STITKY = [
      { text: 'Přírodovědecká fakulta', b: FAK, kroky: [5] },
      { text: 'senzor', b: SEN, kroky: [5] },
      { text: 'Zimní stadion', b: ZS, kroky: [7], dole: true },
      { text: 'Andrův stadion', b: AS, kroky: [7] },
    ].map(st => { const e = document.createElement('div'); e.className = 'mp-stitek' + (st.dole ? ' dole' : ''); e.textContent = st.text; vrstvaStitku.appendChild(e); return { ...st, e, vid: false }; });

    /* ---------- posuvník času ---------- */
    for (let n = 0; n <= NOC_DELKA; n++) {
      const h = zNoci(n), t = document.createElement('i');
      t.className = 'mp-ryska' + (n % 2 === 0 ? ' velka' : '');
      t.style.left = (n / NOC_DELKA * 100) + '%';
      if (n % 2 === 0 && n > 0 && n < NOC_DELKA) { const p = document.createElement('span'); p.textContent = h + ':00'; t.appendChild(p); }
      osaEl.appendChild(t);
    }
    osaEl.style.setProperty('--sviti-od', (noc(P.ZAPAD) / NOC_DELKA * 100) + '%');
    osaEl.style.setProperty('--sviti-do', (noc(P.VYCHOD) / NOC_DELKA * 100) + '%');

    /* ---------- stav ---------- */
    const st = {
      k: 0, cas: { n: noc(17), bezi: false, drz: 0, let: null }, hodina: 17,
      cil: { plan: 0, provoz: 0, noc: 0.3, a1: 0, a2: 0, velikost: 44, ud: 0, senzorLM: 1 },
      front: [-1e5, -1e5], rychlost: [0, 0], vybrany: -1, vybranyKlik: false, najety: -1, udZpozdeni: 0,
      pevnaHodina: ladeni('hodina'),
    };
    U.uUd1.value.set(ZS[0], -ZS[1], 520); U.uUd2.value.set(AS[0], -AS[1], 520);

    function nastavCas(cil, hned) {
      if (typeof cil === 'number') {
        const n = noc(cil);
        st.cas.bezi = false; st.cas.drz = 0;
        if (hned || REDUKCE) { st.cas.n = n; st.cas.let = null; } else st.cas.let = { od: st.cas.n, k: n, t: 0, T: 1.8 };
      } else if (cil === 'beh') { st.cas.bezi = true; st.cas.drz = 0; st.cas.let = null; }
    }
    function blikniZnacku() { znackaEl.classList.add('skok'); setTimeout(() => znackaEl.classList.remove('skok'), 60); }
    function rezim(r) { st.cil.plan = r === 'plan' ? 1 : 0; st.cil.provoz = r === 'provoz' ? 1 : 0; s.dataset.rezim = r || ''; }
    const zvyrazneni = (v, i) => { const u = D.useky[i]; if (u) v.set(i, u.jm, u.cx, -u.cy); else v.set(-1, -1, 0, 0); };
    function vyber(i, klik) {
      st.vybrany = i; st.vybranyKlik = !!klik;
      zvyrazneni(U.uVyber.value, i);
    }

    /* ---------- kroky ---------- */
    /* krátká verze pro pětiminutovou prezentaci: z původních devíti stavů (0–8) se mezerníkem prochází jen šest.
       Vynechané (noc podle plánu města, ulice bez senzoru, návrat na přehled) zůstávají v kódu; vrátí je úprava KROKY a data-kroky ve slajdy/05-mapa.html. */
    const KROKY = [0, 1, 2, 4, 5, 7];
    function krok(krokSnimku, hned) {
      const k = KROKY[krokSnimku] !== undefined ? KROKY[krokSnimku] : krokSnimku;
      const byl = st.k; st.k = k;
      hned = hned || REDUKCE;
      /* odhalení ulic: měřené od kroku 1, odhad od kroku 2; světlo se šíří od senzorů */
      [[1, 0, 'a1'], [2, 1, 'a2']].forEach(([od, i, a]) => {
        const ma = k >= od;
        if (ma && (st.front[i] < 0 || st.cil[a] === 0)) {
          if (hned) { st.front[i] = 1e5; st.rychlost[i] = 0; } else { st.front[i] = 0; st.rychlost[i] = 1; }
        }
        st.cil[a] = ma ? 1 : 0;
        if (hned) U.uOdhal.value[a === 'a1' ? 'z' : 'w'] = st.cil[a];
      });
      st.cil.noc = k === 0 ? 0.3 : 1;
      st.cil.velikost = k === 0 ? 46 : k <= 2 ? 24 : 18;
      st.cil.senzorLM = k === 0 ? 1 : 0;
      st.cil.ud = 0; st.udZpozdeni = 0;
      vyber(-1);
      U.uSenzorVyber.value = k === 5 ? senzorFakulta : -1;
      let pohled = 'k' + Math.min(k, 2), odc = null;
      if (k <= 2) { rezim(''); nastavCas(17, hned); }
      else if (k === 3) { rezim('plan'); nastavCas(17, true); nastavCas('beh'); pohled = 'noc'; }
      else if (k === 4) { rezim('provoz'); if (!hned) blikniZnacku(); nastavCas(17, true); nastavCas('beh'); pohled = 'noc'; }
      else if (k === 5) { rezim('provoz'); nastavCas(19.5, hned); pohled = 'fakulta'; odc = ODECET.fakulta; if (usekFakulta) vyber(usekFakulta.i); }
      else if (k === 6) { rezim('provoz'); nastavCas(20.5, hned); pohled = POHLEDY.bez ? 'bez' : 'celek'; odc = ODECET.bez; if (usekBez) vyber(usekBez.i); }
      else if (k === 7) { rezim('provoz'); nastavCas(19, hned); pohled = 'stadion'; st.udZpozdeni = hned ? 0.01 : 2.4; }   /* bez čísla: 5× ukáže až další snímek (hokej) */
      else { rezim('provoz'); nastavCas('beh'); pohled = 'celek'; }
      if (st.pevnaHodina !== null) { nastavCas(st.pevnaHodina, true); }
      if (ladeni('rezim')) rezim(ladeni('rezim'));
      const lp = ladeni('pohled'); if (lp && POHLEDY[lp]) pohled = lp;
      const lv = ladeni('vyber'); if (lv !== null && D.useky[lv]) { vyber(lv, true); odc = odecetUseku(D.useky[lv]); }
      if (hned) { U.uPlan.value = st.cil.plan; U.uProvoz.value = st.cil.provoz; U.uNoc.value = st.cil.noc; U.uVelikost.value = st.cil.velikost; U.uSenzorLM.value = st.cil.senzorLM; }
      /* kamera: v přehledu se jen pomalu posouvá, k místům přelétá */
      const daleko = ['fakulta', 'bez', 'stadion'].includes(pohled) || ['fakulta', 'bez', 'stadion'].includes(st.pohled);
      if (pohled !== st.pohled || hned) rig.letDo(POHLEDY[pohled], hned ? 0 : daleko ? 3.6 : 4.5);
      st.pohled = pohled;
      rig.nastavUnos(['fakulta', 'bez', 'stadion'].includes(pohled) ? 0.004 : 0.012);
      odecet.ukaz(odc || null);
      s.classList.toggle('mp-odecet-je', !!odc);
      s.classList.toggle('mp-hodiny-je', k >= 3);
      s.classList.toggle('mp-legenda1', k >= 1); s.classList.toggle('mp-legenda2', k >= 2);
      if (byl !== k) skryjNajeti();
    }

    function vstup(dopredu) {
      if (dopredu && st.k === 0 && !REDUKCE) {
        /* příchod ze tmy: senzory se rozsvítí od středu, kamera pomalu klesá */
        U.uObjev.value = -0.6; U.uNoc.value = 0.05;
        rig.letDo(POHLEDY.uvod, 0); rig.letDo(POHLEDY.k0, 9);
      } else U.uObjev.value = 99;
      s.classList.add('mp-hotovo');
    }
    function odchod() { skryjNajeti(); }

    /* ---------- smyčka ---------- */
    const plyn = (a, b, dt, r) => (REDUKCE ? b : b + (a - b) * Math.exp(-r * dt));
    const v2 = new THREE.Vector3();
    let posledniMinuta = -1;

    function snimek(dt) {
      const t0 = performance.now();
      /* čas */
      const c = st.cas;
      if (c.let) {
        c.let.t += dt; const u = Math.min(1, c.let.t / c.let.T), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        c.n = c.let.od + (c.let.k - c.let.od) * e;
        if (u >= 1) c.let = null;
      } else if (c.bezi) {
        if (c.drz > 0) { c.drz -= dt; if (c.drz <= 0) { c.n = noc(17); blikniZnacku(); } }
        else { c.n += dt / SEKUND_NA_HODINU; if (c.n >= noc(7)) { c.n = noc(7); c.drz = 1.8; } }
      }
      st.hodina = zNoci(c.n);
      U.uHodina.value = st.hodina;
      U.uZapnuto.value = plyn(U.uZapnuto.value, P.sviti(st.hodina) ? 1 : 0, dt, 5);
      U.uPlan.value = plyn(U.uPlan.value, st.cil.plan, dt, 3);
      U.uProvoz.value = plyn(U.uProvoz.value, st.cil.provoz, dt, 3);
      U.uNoc.value = plyn(U.uNoc.value, st.cil.noc, dt, st.cil.noc > U.uNoc.value ? 0.9 : 3);
      U.uVelikost.value = plyn(U.uVelikost.value, st.cil.velikost, dt, 2);
      U.uSenzorLM.value = plyn(U.uSenzorLM.value, st.cil.senzorLM, dt, 1.5);
      U.uObjev.value += dt;
      /* odhalení: čelo světla jde od senzorů, nejdřív pomalu, pak rychleji */
      for (let i = 0; i < 2; i++) {
        if (st.rychlost[i]) { st.rychlost[i] = Math.min(1700, st.rychlost[i] + dt * 850); st.front[i] += st.rychlost[i] * dt; if (st.front[i] > 2e4) { st.front[i] = 1e5; st.rychlost[i] = 0; } }
      }
      U.uOdhal.value.x = st.front[0]; U.uOdhal.value.y = st.front[1];
      U.uOdhal.value.z = plyn(U.uOdhal.value.z, st.cil.a1, dt, 4); U.uOdhal.value.w = plyn(U.uOdhal.value.w, st.cil.a2, dt, 4);
      /* večer zápasu: okolí stadionů se po příletu rozsvítí naplno */
      if (st.udZpozdeni > 0) { st.udZpozdeni -= dt; if (st.udZpozdeni <= 0) st.cil.ud = 1; }
      U.uUdSila.value = plyn(U.uUdSila.value, st.cil.ud, dt, 1.6);
      /* kamera, vinětace kolem cíle */
      rig.krok(dt);
      const r = rig.ted;
      U.uOhnisko.value.set(r.x, -r.y, r.vzd * 0.8 + 700, r.vzd * 1.7 + 1800);
      zvyrazneni(U.uNajeti.value, st.najety);
      if (mereni && mereni.ext) { const gl = mereni.gl, q = gl.createQuery(); gl.beginQuery(mereni.ext.TIME_ELAPSED_EXT, q); S.kresli(); gl.endQuery(mereni.ext.TIME_ELAPSED_EXT); mereni.dotazy.push(q); }
      else S.kresli();
      if (mereni && mereni.ext) {
        const gl = mereni.gl;
        while (mereni.dotazy.length && gl.getQueryParameter(mereni.dotazy[0], gl.QUERY_RESULT_AVAILABLE)) {
          const q = mereni.dotazy.shift();
          if (!gl.getParameter(mereni.ext.GPU_DISJOINT_EXT)) { mereni.gpu += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; mereni.gn++; }
          gl.deleteQuery(q);
        }
      }
      /* HTML nad plátnem */
      stitky();
      posuvnik();
      odecet.cas(st.hodina);
      if (mereni) {
        const ted = performance.now(); if (ted - mereni.posl > 60 && mereni.n) console.log(`mapa: zásek ${(ted - mereni.posl).toFixed(0)} ms v kroku ${st.k}`); mereni.n++; mereni.sum += ted - mereni.posl; mereni.max = Math.max(mereni.max, ted - mereni.posl); mereni.js += ted - t0; mereni.posl = ted;
        if (ted - mereni.t0 > 3000) {
          console.log(`mapa: snímek ${(mereni.sum / mereni.n).toFixed(1)} ms (nejvíc ${mereni.max.toFixed(1)}), JS+volání GL ${(mereni.js / mereni.n).toFixed(2)} ms, GPU ${mereni.ext ? (mereni.gpu / Math.max(1, mereni.gn)).toFixed(2) + ' ms' : 'neměřitelné'}, ${S.renderer.info.render.triangles} trojúhelníků`);
          mereni.n = mereni.sum = mereni.js = mereni.gpu = mereni.gn = mereni.max = 0; mereni.t0 = ted;
        }
      }
    }

    function promitni(b) {
      v2.set(b[0], 0, -b[1]).project(kamera);
      return { x: (v2.x + 1) * 960, y: (1 - v2.y) * 540, vid: v2.z < 1 && v2.z > -1 };
    }
    function stitky() {
      STITKY.forEach(t => {
        let vid = t.kroky.includes(st.k) && !rig.leti();
        if (vid || t.vid) {
          const p = promitni(t.b);
          vid = vid && p.vid && p.x > 40 && p.x < 1880 && p.y > 120 && p.y < 900;
          t.e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, ${t.dole ? '22px' : 'calc(-100% - 22px)'})`;
        }
        if (vid !== t.vid) { t.vid = vid; t.e.classList.toggle('je', vid); }
      });
    }
    function posuvnik() {
      const n = Math.max(0, Math.min(NOC_DELKA, noc(st.hodina)));
      znackaEl.style.transform = `translateX(${(n / NOC_DELKA * 1620).toFixed(1)}px)`;
      const minuta = Math.round(st.hodina * 60) % 1440;
      if (minuta !== posledniMinuta) { posledniMinuta = minuta; hodinyEl.textContent = Sv.cas(st.hodina); s.classList.toggle('mp-den', !P.sviti(st.hodina)); }
    }

    /* ---------- myš ---------- */
    const naPlochu = e => { const rc = platno.getBoundingClientRect(); return { x: (e.clientX - rc.left) * 1920 / rc.width, y: (e.clientY - rc.top) * 1080 / rc.height }; };
    const povolen = i => { const z = D.useky[i].zdroj; return (z === 1 || z === 3) ? st.k >= 1 : st.k >= 2; };
    function hledej(p) {
      if (st.k < 1) return -1;
      const g = rig.naZemi(p.x, p.y);
      if (!g) return -1;
      const mpp = 2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) / 1080 * kamera.position.distanceTo(new THREE.Vector3(g.x, 0, -g.y));
      return najdi(g.x, g.y, Math.max(5, 9 * mpp), povolen);
    }
    function ukazNajeti(i, p) {
      st.najety = i;
      host.classList.toggle('nad-ulici', i >= 0);
      if (i < 0) { najetiEl.classList.remove('je'); return; }
      const u = D.useky[i];
      const pas = u.zdroj === 0 ? M.pasmo[u.druh] : null;
      najetiEl.innerHTML = `<b>${(u.jmeno || 'ulice bez jména').replace(/</g, '&lt;')}</b><span>${pas ? rozsah(u.aut * pas[1], u.aut * pas[2]) : cz(zaokrouhli(u.aut))}${NBSP}aut za den · ${['odhad', 'měřeno', 'měření a odhad', 'sčítání ŘSD'][u.zdroj]}</span>`;
      const vlevo = p.x > 1400;
      najetiEl.style.transform = `translate(${(p.x + (vlevo ? -22 : 22)).toFixed(0)}px, ${(p.y - 18).toFixed(0)}px) translate(${vlevo ? '-100%' : '0'}, -100%)`;
      najetiEl.classList.add('je');
    }
    function skryjNajeti() { st.najety = -1; najetiEl.classList.remove('je'); host.classList.remove('nad-ulici'); }

    let tah = null, cekaHover = null;
    host.addEventListener('contextmenu', e => e.preventDefault());
    host.addEventListener('pointerdown', e => {
      const p = naPlochu(e);
      tah = { id: e.pointerId, p, start: p, rezim: e.button === 2 || e.shiftKey ? 'posun' : 'otoc', ujeto: 0, t: performance.now() };
      host.setPointerCapture(e.pointerId); host.classList.add('tahne'); skryjNajeti();
    });
    host.addEventListener('pointermove', e => {
      const p = naPlochu(e);
      if (tah && tah.id === e.pointerId) {
        const dx = p.x - tah.p.x, dy = p.y - tah.p.y;
        tah.ujeto += Math.abs(dx) + Math.abs(dy);
        if (tah.ujeto > 4) {
          if (tah.rezim === 'posun') rig.posun(rig.naZemi(tah.p.x, tah.p.y), rig.naZemi(p.x, p.y)); else rig.otoc(dx, dy);
        }
        tah.p = p;
        return;
      }
      if (cekaHover) return;
      cekaHover = requestAnimationFrame(() => { cekaHover = null; ukazNajeti(hledej(p), p); });
    });
    const pust = e => {
      if (!tah || tah.id !== e.pointerId) return;
      const klik = tah.ujeto <= 4 && e.type === 'pointerup';
      host.classList.remove('tahne'); tah = null;
      if (!klik) return;
      const i = hledej(naPlochu(e));
      if (i >= 0) {
        vyber(i, true); odecet.ukaz(odecetUseku(D.useky[i])); s.classList.add('mp-odecet-je');
        const u = D.useky[i];   /* ulice se posune vlevo od odečtu, aby ho nepřekřížila */
        rig.letDo({ x: u.cx, y: u.cy, vzd: Math.min(rig.cil.vzd, 3200), posun: 330 }, 1.6);
      }
      else if (st.vybranyKlik) { vyber(-1); krokOdecet(); }
    };
    host.addEventListener('pointerup', pust); host.addEventListener('pointercancel', pust);
    host.addEventListener('pointerleave', () => { if (!tah) skryjNajeti(); });
    host.addEventListener('wheel', e => {
      e.preventDefault();
      const p = naPlochu(e), d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      rig.priblizKBodu(Math.exp(d * (e.ctrlKey ? 0.01 : 0.0015)), rig.naZemi(p.x, p.y));
    }, { passive: false });
    /* odečet patřící ke kroku (po zrušení výběru kliknutím do prázdna) */
    function krokOdecet() {
      const o = st.k === 5 ? ODECET.fakulta : st.k === 6 ? ODECET.bez : null;
      if (st.k === 5 && usekFakulta) vyber(usekFakulta.i); else if (st.k === 6 && usekBez) vyber(usekBez.i);
      odecet.ukaz(o || null); s.classList.toggle('mp-odecet-je', !!o);
    }

    /* tažení času */
    let tahCasu = null;
    const casZ = e => { const rc = osaEl.getBoundingClientRect(); return zNoci(Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)) * NOC_DELKA); };
    casEl.addEventListener('pointerdown', e => { tahCasu = e.pointerId; casEl.setPointerCapture(e.pointerId); casEl.classList.add('tahne'); nastavCas(casZ(e), true); });
    casEl.addEventListener('pointermove', e => { if (tahCasu === e.pointerId) nastavCas(casZ(e), true); });
    const pustCas = e => { if (tahCasu === e.pointerId) { tahCasu = null; casEl.classList.remove('tahne'); } };
    casEl.addEventListener('pointerup', pustCas); casEl.addEventListener('pointercancel', pustCas);

    /* model fakulty, když existuje (jen přes http) */
    nactiFakultu(S.scena, S.budovy, D, FAK);

    /* Three.js si značí verzi do window.__THREE__; jiný bundle by hlásil „Multiple instances“ */
    try { delete window.__THREE__; } catch (e) { /* nevadí */ }

    krok(+(s.dataset.k || 0), true);
    rig.krok(0);
    /* ladění: ?dalsi=2 po načtení dvakrát stiskne mezerník (po 1,5 s), ať jde vyfotit i přechod */
    const dalsi = ladeni('dalsi');
    for (let n = 0; n < (dalsi || 0); n++) setTimeout(() => window.deck && window.deck.dalsi(), 600 + n * 1500);
    return { krok, vstup, odchod, snimek };
  }
})();
