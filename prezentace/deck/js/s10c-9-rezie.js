/* 10c-9 · režie 3D finále posledního snímku (#s-zaver). Drží jediný stav finále a každý snímek ho předá motoru:
   stav = { t (s od začátku finále), cas (hodiny kamery, s), dt, T (hodina města 17–31,25), amp[N] (jas každé lampy 0–1),
   zjev (0–1, jak moc je město vidět), auta (0–1, hustota aut), hned (motor má v tomto snímku dorovnat mapu světla) }.
   Motor (s10c-2-mesto.js) a vrstva světel (s10c-3-svetla.js) z něj jen kreslí; data dává s10c-1-data.js.
   Průběh: lampa naplno (třída .naplno od s10-zaver.js) -> nápis se rozpadne do 13 362 světel, ta odletí ke svým lampám, město se
   rozsvítí vlnou od fakulty -> noc 17:00 až 7:15 pořád dokola (každá ulice podle Pravidla.rozpisProvoz), k ránu zhasne vlnou,
   2,5 s tma, soumrak od fakulty, další noc. Čísla v rohu jsou přesná hodinová pravidla (bez kosmetického posunu ulic).
   Když 3D nejde (chybí WebGL2, plovoucí cíle, chyba shaderu, ztráta kontextu, ?finale_2d=1), aktivni() vrátí false
   a běží dnešní 2D finále v s10b-finale.js.
   Ladění: ?finale=1 spustí finále hned (s úvodem), ?finale_t=S zastaví úvod v čase S, ?finale_hodina=H stojící noc v hodinu H,
   ?finale_od=H první noc začne v hodinu H, ?finale_kam=S hodiny kamery (zastavené stavy 0), ?finale_2d=1 staré 2D finále,
   ?finale_test=… režie nedělá nic (samostatné zkoušky modulů). window.finaleInfo() vrátí stav pro měření. */
(function () {
  'use strict';
  const F = window.Finale = window.Finale || {};
  const s = document.getElementById('s-zaver');
  let chyba = !s || !window.Svetlo || !window.Pravidla || !F.priprav || !F.mesto;
  const S = window.Svetlo || {};
  const lad = n => (S.ladeni ? S.ladeni(n) : null);
  const cislo = n => typeof n === 'number' ? n : null;
  const ladStart = lad('finale') !== null, ladT = cislo(lad('finale_t')), ladH = cislo(lad('finale_hodina')), ladOd = cislo(lad('finale_od'));
  const ladKam = cislo(lad('finale_kam')), lad2d = lad('finale_2d') !== null, ladTest = lad('finale_test') !== null;
  if (lad2d) chyba = true;
  let stavNac = 'ne';                                              /* ne -> nacita -> hotovo; chyba = 3D nejde, běží 2D */

  F.rezie = { aktivni: () => ladTest || (!chyba && stavNac !== 'ne') };
  if (!s || ladTest) return;

  const C = F.CASY || { NAPIS: 1.2, VZLET: 2.4, PRILET0: 3.4, VLNA: 4.6, NABEH: 0.45, KONEC: 8.5 };
  const ZACATEK = 17, KONEC_NOCI = 31.25, SVITANI = 30.5, TMA = 2.5, SOUMRAK = 3.6;
  const CIL_PTEJTE = 250;                                          /* kam vyjede „Ptejte se.“ (y v ploše 1920 × 1080) */
  const hl = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const titul = s.querySelector('.za-titul'), zaText = s.querySelector('.za-text'), zaPtejte = s.querySelector('.za-ptejte');
  const zaNazev = s.querySelector('.za-nazev'), zaTym = s.querySelector('.za-tym');

  /* ---------- stav ---------- */
  const stav = { t: 0, cas: 0, dt: 0, T: ZACATEK, amp: null, zjev: 0, auta: 0, hned: false };
  let d = null, N = 0, nU = 0, jasU = null, platno = null, maxAuta = 1;
  const JASP = new Float32Array(101);
  const sumMy = new Float64Array(24), sumPlan = new Float64Array(24), ztlH = new Int32Array(24), planH = new Int32Array(24);
  let faze = 'nic', tf = 0, T = ZACATEK, cas = 0, t = 0, bezi = false, prvniNoc = true, uzBezelo = false, pristeHned = false;
  let posledniHned = false, odlozeno = 0, tridy = false, odCteni = 1, odStatickeho = 0, statickyCas = 0;
  let cteni = null;
  const mereni = new Float32Array(120); let mereniI = 0, mereniN = 0, minulyCas = 0;

  /* ---------- načtení: mapa, řeka, data, motor ---------- */
  function selhal(e) {
    if (chyba) return;
    chyba = true; bezi = false;
    if (e && window.console) console.info('Finale.rezie: 3D finále nejde, běží 2D (' + (e.message || e) + ')');
    sundejTridy(true);
    if (platno) { platno.remove(); platno = null; }
  }
  function nactiSkript(src) {
    return new Promise(ok => {
      const el = document.createElement('script'); el.src = src;
      el.onload = () => ok(true); el.onerror = () => ok(false); document.head.appendChild(el);
    });
  }
  function nacti() {
    if (chyba || stavNac !== 'ne') return;
    stavNac = 'nacita';
    const reka = window.FINALE_REKA ? Promise.resolve(true) : nactiSkript('media/finale/reka.js');
    Promise.all([S.nactiMapu(), reka]).then(([M]) => {
      const udelej = () => { try { priprav(M); } catch (e) { selhal(e); } };
      if (F.klid) F.klid(udelej);                                  /* kolo 5: jen zaver0:b (plánovač v js/s10-zaver0-b.js); dnešní podoba ho nemá */
      else if (window.requestIdleCallback) requestIdleCallback(udelej, { timeout: 1200 }); else setTimeout(udelej, 60);
    }).catch(selhal);
  }
  function priprav(M) {
    if (chyba) return;
    d = F.priprav(M); N = d.N; nU = d.nU;
    stav.amp = new Float32Array(N); jasU = new Float32Array(nU);
    for (let p = 0; p <= 100; p++) JASP[p] = F.jas(p);
    /* přesná hodinová čísla pro rohy: kolik lamp je ztlumeno (naše pravidla / plán města) a příkon vážený počtem lamp */
    for (let u = 0; u < nU; u++) {
      const n = d.od[u + 1] - d.od[u];
      if (!n) continue;
      for (let h = 0; h < 24; h++) {
        const a = d.provoz[u * 24 + h], b = d.plan[u * 24 + h];
        sumMy[h] += n * a / 100; sumPlan[h] += n * b / 100;
        if (a < 100) ztlH[h] += n;
        if (b < 100) planH[h] += n;
      }
    }
    maxAuta = Math.max.apply(null, d.prubeh[2]) || 1;
    platno = document.createElement('canvas');
    platno.className = 'fi-gl bez-vstupu'; platno.width = 1920; platno.height = 1080; platno.setAttribute('aria-hidden', 'true');
    titul.insertBefore(platno, titul.firstChild);
    let r;
    try { r = F.mesto.vytvor(platno, d, window.FINALE_REKA || null); } catch (e) { selhal(e); return; }
    const hotovo = ok => {
      if (ok === false || ok === null) { selhal(new Error('Finale.mesto.vytvor vrátil false')); return; }
      if (F.mesto.zije && !F.mesto.zije()) { selhal(new Error('motor nežije')); return; }
      postavCteni(); stavNac = 'hotovo';
    };
    if (r && typeof r.then === 'function') r.then(hotovo, selhal); else hotovo(r);
  }

  /* ---------- klidný text: vlevo nahoře tým, název, „Ptejte se.“; vpravo hodiny a tři řádky čísel ---------- */
  const el = (tag, trida, rodic, text) => { const e = document.createElement(tag); if (trida) e.className = trida; if (text !== undefined) e.textContent = text; if (rodic) rodic.appendChild(e); return e; };
  function postavCteni() {
    if (cteni) return;
    const POCET = window.cisloCz ? window.cisloCz(N) : String(N);
    const vlevo = el('div', 'fi-k fi-k-vlevo bez-vstupu', null); vlevo.setAttribute('aria-hidden', 'true');
    const tym = el('p', 'fi-k-tym', vlevo), nazev = el('p', 'fi-k-nazev', vlevo);
    const vpravo = el('div', 'fi-k fi-k-vpravo bez-vstupu', null);
    const hodiny = el('p', 'fi-cas', vpravo, '17:00');
    const c1 = el('p', 'fi-cteni fi-c1', vpravo, 'ztlumeno '), b1 = el('b', '', c1, '0'); c1.appendChild(document.createTextNode(' z ' + POCET + ' lamp'));
    const c2 = el('p', 'fi-cteni fi-c2', vpravo, 'plán města: '), b2 = el('b', '', c2, '0');
    const c3 = el('p', 'fi-cteni fi-c3', vpravo, 'od 17:00 o '), b3 = el('b', '', c3, '0,0 %'); c3.appendChild(document.createTextNode(' méně energie než plán'));
    s.appendChild(vlevo); s.appendChild(vpravo);
    /* tma pod adresou a zdrojovým řádkem vlevo dole: město tam ztmavne, aby se text dal číst (žádný rámeček, jen noc) */
    const pod = el('div', 'fi-k fi-k-pod bez-vstupu', null); pod.setAttribute('aria-hidden', 'true');
    s.insertBefore(pod, s.querySelector('.za-adresa') || null);
    cteni = { tym, nazev, hodiny, b1, b2, b3, c3, text: { h: '', a: '', b: '', c: '', je: null } };
  }
  /* texty se berou z prvků snímku 10 (tým může doplnit kolega), nic natvrdo */
  function opisTexty() {
    if (!cteni) return;
    if (zaTym) cteni.tym.textContent = zaTym.textContent.trim();
    if (zaNazev) {
      let x = '';
      zaNazev.childNodes.forEach(n => { x += n.nodeName === 'BR' ? ' ' : n.textContent; });
      cteni.nazev.textContent = x.replace(/\s+/g, ' ').trim();
    }
  }
  const uspora = T => {
    let my = 0, pl = 0;
    for (let h = ZACATEK; h < T; h++) { const w = Math.min(T, h + 1) - h, k = h % 24; my += sumMy[k] * w; pl += sumPlan[k] * w; }
    return pl > 0 ? Math.max(0, 100 * (1 - my / pl)) : 0;
  };
  /* Řádek „od 17:00 o X % méně energie než plán“ se ukáže až od 22:00. Podíl od 17:00 je pravdivý v každé chvíli, ale do 22:00
     plán města netlumí nic, takže večer roste jen pomalu (17:30 0,6 %, 19:00 1,3 %, 21:00 3,9 %) a hned po startu finále se
     četl jako přiznání nulové úspory. Večer rozdíl ukazují řádky „ztlumeno N z 13 362 lamp“ / „plán města: 0“. Ve 22:00 je
     za sebou celá večerní špička i nástup plánu: 5,1 %, nejvíc 5,6 % ve 23:00, za celou noc do 7:15 3,8 % (měřeno z F.data,
     tools/noc-nx-panel.mjs). Ladění: ?finale_uspora=17.5 dřívější chování (od 17:30), ?finale_uspora=H od hodiny H,
     ?finale_uspora=0 řádek vůbec. */
  const ladUsp = cislo(lad('finale_uspora'));
  const USPORA_OD = ladUsp === null ? 22 : ladUsp <= 0 ? Infinity : ladUsp < 12 ? ladUsp + 24 : ladUsp;
  const hodinaDne = T => ((Math.floor(T) % 24) + 24) % 24;
  function ukazCteni(Tc, Tdisp) {
    if (!cteni) return;
    const z = cteni.text, cz = window.cisloCz || (x => String(Math.round(x)));
    const h = S.cas(Math.floor(Tdisp * 6 + 1e-6) / 6), hh = hodinaDne(Tc);
    const a = cz(ztlH[hh]), b = cz(planH[hh]), us = uspora(Tc), c = cz(us, 1) + ' %', je = faze !== 'soumrak' && Tc >= USPORA_OD;
    if (h !== z.h) { z.h = h; cteni.hodiny.textContent = h; }
    if (a !== z.a) { z.a = a; cteni.b1.textContent = a; }
    if (b !== z.b) { z.b = b; cteni.b2.textContent = b; }
    if (c !== z.c) { z.c = c; cteni.b3.textContent = c; }
    if (je !== z.je) { z.je = je; cteni.c3.classList.toggle('je', je); }
    vypis.ztlumeno = ztlH[hh]; vypis.plan = planH[hh]; vypis.uspora = Math.round(us * 100) / 100;
  }
  const vypis = { ztlumeno: 0, plan: 0, uspora: 0 };

  /* ---------- třídy a proměnné na sekci ---------- */
  const promenne = { n: '', l: '', v: '' };
  function nastavTridy() {
    tridy = true;
    s.classList.add('fi-3d');
    s.classList.toggle('fi-rozpad', t >= 0.2);
    s.classList.toggle('fi-mesto', t >= 1.5);
    s.classList.toggle('fi-klid', t >= C.KONEC);
    if (t > 3.6 && promenne.v === '1.000') return;               /* po úvodu se proměnné už nemění */
    const n = (1 - hl((t - 0.2) / 1.0)).toFixed(3), l = (1 - hl((t - 1.5) / 2)).toFixed(3), v = hl((t - 1.5) / 2).toFixed(3);
    if (n !== promenne.n) { promenne.n = n; s.style.setProperty('--fi-nazev', n); }
    if (l !== promenne.l) { promenne.l = l; s.style.setProperty('--fi-titul', l); }
    if (v !== promenne.v) { promenne.v = v; s.style.setProperty('--fi-vzhuru', v); }
  }
  function sundejTridy(hned) {
    if (!tridy) { clearTimeout(odlozeno); odlozeno = 0; return; }
    if (!hned && odlozeno) return;                                 /* odložené sundání už čeká */
    clearTimeout(odlozeno); odlozeno = 0;
    s.classList.remove('fi-3d', 'fi-klid');
    const zbytek = () => { odlozeno = 0; s.classList.remove('fi-rozpad', 'fi-mesto'); ['--fi-nazev', '--fi-titul', '--fi-vzhuru', '--fi-dy'].forEach(p => s.style.removeProperty(p)); promenne.n = promenne.l = promenne.v = ''; tridy = false; };
    /* lampa a velký název se vrátí, až lampa snímku 10 zhasne (jinak by na půl vteřiny probleskly přes mizející město) */
    if (hned) zbytek(); else odlozeno = setTimeout(zbytek, 520);
  }
  function zmerPtejte() {
    if (!zaPtejte || !zaText) return;
    const dy = CIL_PTEJTE - (zaText.offsetTop + zaPtejte.offsetTop);
    s.style.setProperty('--fi-dy', Math.round(dy) + 'px');
  }

  /* ---------- čas města ---------- */
  const normH = H => { H = H < 12 ? H + 24 : H; return Math.max(ZACATEK, Math.min(KONEC_NOCI, H)); };
  const rychlost = T => 0.13 + 0.17 * hl((T - 22.75) / 0.5) - 0.15 * hl((T - 27.75) / 0.5);   /* hodin města za sekundu */
  function zacatekNoci() { const h = prvniNoc && ladOd !== null ? normH(ladOd) : ZACATEK; prvniNoc = false; return h; }

  /* jas ulic v hodinu T: každá ulice o svůj kosmetický posun dřív nebo později, změna plynule v poslední pětině hodiny (jako 2D finále) */
  function jasUlic(T) {
    const P = d.provoz, pos = d.posun;
    for (let u = 0; u < nU; u++) {
      const x = T - pos[u], h0 = Math.floor(x), a = JASP[P[u * 24 + ((h0 % 24) + 24) % 24]], b = JASP[P[u * 24 + (((h0 + 1) % 24) + 24) % 24]];
      jasU[u] = a === b ? a : a + (b - a) * hl((x - h0 - 0.8) / 0.2);
    }
  }
  function spoctiAmp() {
    const amp = stav.amp, lu = d.lu, NB = C.NABEH;
    if (faze === 'uvod') {
      jasUlic(ZACATEK);
      const pr = d.prilet;
      for (let i = 0; i < N; i++) amp[i] = hl((t - pr[i]) / NB) * jasU[lu[i]];
    } else if (faze === 'noc') {
      jasUlic(T);
      if (T > SVITANI) { const vl = d.vlna; for (let i = 0; i < N; i++) amp[i] = jasU[lu[i]] * (1 - hl((T - SVITANI - (1 - vl[i]) * 0.6) / 0.15)); }
      else for (let i = 0; i < N; i++) amp[i] = jasU[lu[i]];
    } else if (faze === 'tma') amp.fill(0);
    else if (faze === 'soumrak') {
      jasUlic(ZACATEK);
      const vl = d.vlna;
      for (let i = 0; i < N; i++) amp[i] = hl((tf - vl[i] * (SOUMRAK - NB)) / NB) * jasU[lu[i]];
    }
  }
  function sestavStav(dt) {
    stav.t = t; stav.cas = cas; stav.dt = dt;
    stav.T = faze === 'noc' || faze === 'tma' ? T : ZACATEK;
    stav.zjev = faze === 'uvod' ? hl((t - 2.2) / 2.3) : 1;
    const Tn = faze === 'noc' ? T : ZACATEK, h = Math.floor(Tn), q = Tn - h, ph = d.prubeh[2];
    const hustota = (ph[h % 24] * (1 - q) + ph[(h + 1) % 24] * q) / maxAuta;
    const noc = faze === 'uvod' ? hl((t - 5.5) / 2.5) : faze === 'noc' ? 1 - hl((T - SVITANI) / (KONEC_NOCI - SVITANI)) : faze === 'soumrak' ? hl(tf / SOUMRAK) : 0;
    stav.auta = hustota * noc;
    spoctiAmp();
  }
  const casHodin = () => faze === 'soumrak' ? ZACATEK - 0.75 + 0.75 * Math.min(1, tf / SOUMRAK) : faze === 'noc' || faze === 'tma' ? Math.min(T, KONEC_NOCI) : ZACATEK;

  /* ---------- spuštění a zastavení ---------- */
  const staticky = () => ladT !== null || ladH !== null || S.REDUKCE;
  function spust() {
    bezi = true; clearTimeout(odlozeno); odlozeno = 0;
    zmerPtejte(); opisTexty();
    if (ladT !== null) { faze = 'uvod'; t = ladT; T = ZACATEK; cas = ladKam !== null ? ladKam : 0; }
    else if (ladH !== null || S.REDUKCE) { faze = 'noc'; t = C.KONEC + 2; T = normH(ladH !== null ? ladH : 21); cas = ladKam !== null ? ladKam : 0; }
    else if (posledniHned && !(ladStart && !uzBezelo)) {
      /* návrat ze záložního snímku nebo odkaz #N.1: klidné město hned, čas města a kamery pokračuje */
      t = C.KONEC + 2;
      if (faze === 'nic' || faze === 'uvod') { faze = 'noc'; T = zacatekNoci(); }
    } else {
      faze = 'uvod'; t = 0; T = ZACATEK; cas = ladKam !== null ? ladKam : 0; prvniNoc = true;
      stav.amp.fill(0);
      try { F.mesto.smaz(); } catch (e) { selhal(e); return; }
    }
    uzBezelo = true; pristeHned = true; odCteni = 1; odStatickeho = 0; statickyCas = 0;
  }
  function zastav() { bezi = false; }

  function krok(dt) {
    if (faze === 'uvod') {
      t += dt;
      if (t >= C.KONEC) { faze = 'noc'; T = zacatekNoci(); }
    } else {
      t += dt;
      if (faze === 'noc') { T += rychlost(T) * dt; if (T >= KONEC_NOCI) { T = KONEC_NOCI; faze = 'tma'; tf = 0; } }
      else if (faze === 'tma') { tf += dt; if (tf >= TMA) { faze = 'soumrak'; tf = 0; T = ZACATEK; try { F.mesto.smaz(); } catch (e) { /* motor si poradí sám */ } } }
      else if (faze === 'soumrak') { tf += dt; if (tf >= SOUMRAK) { faze = 'noc'; T = ZACATEK; } }
    }
    cas += dt;
  }

  function snimek(dt) {
    const ted = performance.now();
    if (minulyCas) { mereni[mereniI] = ted - minulyCas; mereniI = (mereniI + 1) % 120; if (mereniN < 120) mereniN++; }
    minulyCas = ted;
    if (chyba) return;
    if (stavNac === 'ne') nacti();
    if (stavNac !== 'hotovo') return;
    if (F.mesto.zije && !F.mesto.zije()) { selhal(new Error('motor přestal kreslit (ztráta kontextu?)')); return; }
    const ma = (s.dataset.k === '1' && s.classList.contains('naplno')) || ladStart;
    if (!ma) { if (bezi) zastav(); if (tridy) sundejTridy(false); return; }
    if (!bezi) { spust(); if (!bezi) return; }

    if (staticky()) {
      /* stojící obraz: kreslí se první vteřinu a půl každý snímek (motor se dorovná), potom dvakrát za vteřinu */
      statickyCas += dt; odStatickeho += dt;
      if (statickyCas > 1.5 && odStatickeho < 0.5) return;
      odStatickeho = 0;
      sestavStav(0); stav.hned = true;
    } else {
      if (!pristeHned) krok(dt);
      sestavStav(dt); stav.hned = pristeHned;
    }
    pristeHned = false;
    nastavTridy();
    F.mesto.kresli(stav);
    if (F.mesto.zije && !F.mesto.zije()) { selhal(new Error('motor spadl při kreslení')); return; }
    odCteni += dt;
    if (odCteni >= 0.5 || stav.hned) { odCteni = 0; ukazCteni(stav.T, casHodin()); }
  }

  s.addEventListener('krok', e => { posledniHned = !!(e.detail && e.detail.hned); });
  s.addEventListener('vstup', nacti);
  F.rezie.nacti = nacti;                                           /* kolo 4: zaver0:b (js/s10-zaver0-b.js) to volá předem v klidu; dnešní podoba ne */
  s.addEventListener('odchod', () => { zastav(); if (odlozeno) sundejTridy(true); });   /* třídy zůstanou, město zmizí spolu se snímkem */
  s.addEventListener('tisk', () => { zastav(); sundejTridy(true); });
  if (S.smycka) S.smycka(s, (_, dt) => snimek(dt));

  window.finaleInfo = () => {
    let sum = 0, max = 0;
    for (let i = 0; i < mereniN; i++) { sum += mereni[i]; if (mereni[i] > max) max = mereni[i]; }
    const motor = F.mesto && F.mesto.info && !chyba ? F.mesto.info() : {};
    return Object.assign({}, motor, {
      rezim: F.rezie.aktivni() ? '3d' : '2d', nacteno: stavNac, faze, bezi, T: Math.round(stav.T * 1000) / 1000, t: Math.round(t * 1000) / 1000,
      cas: Math.round(cas * 100) / 100, ztlumeno: vypis.ztlumeno, plan: vypis.plan, uspora: vypis.uspora,
      fps: mereniN && sum ? Math.round(mereniN * 1000 / sum * 10) / 10 : 0, ms: Math.round(max * 10) / 10, msMotor: motor.ms,
    });
  };
})();
