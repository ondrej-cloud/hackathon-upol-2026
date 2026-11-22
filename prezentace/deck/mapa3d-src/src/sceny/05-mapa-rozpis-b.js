/* Varianta rozpis:b (ráno 22. 11., tým m53; ?var=rozpis:b, výchozí a = dnešní krok beze změny). Jen krok mapy #5.3
   „Každá ulice svůj rozpis.“ (vnitřní stav 4). Volá ji scéna 05-mapa.js, jen když Varianty.get('rozpis') === 'b'.
   Co dělá:
   - kamera z přehledu (5.2) přeletí 3,8 s k jihovýchodní čtvrti kolem třídy Kosmonautů (pohled POZA níž, ?rozpis_poza=x,y,vzd,azim,sklon,posun);
   - hodiny stojí na 17:00, dokud kamera nedosedne, pak JEDNOU proběhnou 17:00 → 21:00 (8 s, rozjezd a dojezd) a zůstanou stát;
   - u sedmi ulic stojí rozpis: jméno, pod ním proužek 17–24 h kreslený světlem (100 % plně, 75 a 50 % slaběji jako na mapě: jas = výkon²),
     po proužku jede studená ryska času s hodinami; tenká linka vede k ulici. Když ryska přejde první snížení (z rozpisu P.rozpisProvoz
     té ulice, D.useky[i].prov), objeví se „ubírá v HH:00“ a ulice na mapě měkce zableskne a ztmavne. Kdo ve 21:00 svítí naplno,
     dostane na konci „naplno“;
   - shader ulic přepíná podle provozu s malým zpožděním každého úseku (0–27 min, scena.js vykon()); u vybraných ulic se to zpoždění
     vyrovná stylem úseku (jas = (bez zpoždění / se zpožděním)²), aby ztmavnutí na mapě sedělo přesně na rysku a na čas v rozpisu;
   - skok adresou nebo omezený pohyb: rovnou konečný stav (21:00, rozpisy s časy).
   Výběr ulic (z dat, rozbor tools/noc-m53-data.mjs): pojmenované úseky v záběru, dvě uberou v 18:00 (Tovární, Wittgensteinova),
   třída 17. listopadu v 19:00, rušná třída Kosmonautů ve 20:00, tři klidné ulice svítí do půlnoci naplno (Nezvalova, Štursova, Kavaleristů).
   Ladění: ?rozpis_od=17&rozpis_do=21&rozpis_beh=8 (hodiny a délka běhu v s). */
const ROZPIS_OD = 17, ROZPIS_DO = 21, ROZPIS_BEH = 8, PAUZA = 0.5, PAUZA_HNED = 0;
const POZA = { x: 1140, y: -680, vzd: 2350, azim: 0.05, sklon: 0.66, posun: 0 };
const CVAK_T = 1.0, CVAK_SILA = 2.6;   /* záblesk ulice při ubrání: doba doznění (s), o kolik jas na okamžik vyskočí (jako 09-prinos-b, silněji) */
/* vyrovnání lamp (oprava m53): vybrané ulice se v tomhle kroku kreslí se základním jasem hlavní silnice (scena.js zaklad()), aby jas
   ukazoval jen podíl výkonu z rozpisu (100/75/50 %), ne slabší lampy místních ulic; nejvýš ×VYR_MAX. Vypnout ?rozpis_vyrovnej=0. */
const VYR_MAX = 4, VYR_T = 0.8;
const zakladJas = t => (t < 2.5 ? 0.14 + 0.02 * t : t < 3.5 ? 0.68 : 0.95);
const PRUH_W = 240, PRUH_H0 = 17, PRUH_H1 = 24;
/* ulice: jméno, bod v metrech (kotva linky = nejbližší úsek s tím jménem), umístění rozpisu vůči kotvě v px plochy */
const ULICE = [
  { jmeno: '17. listopadu', bod: [480, -425], dx: -40, dy: 120, vlevo: true },
  { jmeno: 'Wittgensteinova', bod: [700, -640], dx: -60, dy: -120, vlevo: true },
  { jmeno: 'Tovární', bod: [1250, -930], dx: -70, dy: 70, vlevo: true },
  { jmeno: 'tř. Kosmonautů', bod: [1330, -520], dx: -40, dy: 80, vlevo: true },
  { jmeno: 'Nezvalova', bod: [1413, -381], dx: 80, dy: -110 },
  { jmeno: 'Štursova', bod: [1521, -698], dx: 90, dy: 50 },
  { jmeno: 'Kavaleristů', bod: [1237, -332], dx: -70, dy: -110, vlevo: true },
];
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const hladce = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const cas = h => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

export function postavRozpisB(ctx) {
  const { D, U, P, rig, ladeni } = ctx, s = ctx.sekce, REDUKCE = ctx.Sv.REDUKCE;
  const OD = num(ladeni('rozpis_od'), ROZPIS_OD), DO = num(ladeni('rozpis_do'), ROZPIS_DO), BEH = Math.max(0.5, num(ladeni('rozpis_beh'), ROZPIS_BEH));
  const pz = String(new URLSearchParams(location.search).get('rozpis_poza') || '').split(',').map(Number);
  const vyrovnej = new URLSearchParams(location.search).get('rozpis_vyrovnej') !== '0';
  const poza = pz.length === 6 && pz.every(isFinite) ? { x: pz[0], y: pz[1], vzd: pz[2], azim: pz[3], sklon: pz[4], posun: pz[5] } : POZA;

  /* zpoždění úseků v shaderu (stejný vzorec jako scena.js vykon() a 09-prinos-b.js, v přesnosti float32) */
  const fr = Math.fround;
  const zpozd = i => { const v = fr(fr(Math.sin(fr(fr(i) * fr(78.233)))) * fr(43758.5453)); return (v - Math.floor(v)) * 0.45; };
  const prov = (u, h, z) => {   /* výkon 0–1 podle provozu v hodině h se zpožděním z (h) jako v shaderu */
    const tp = h - z, g0 = Math.floor(tp), a = u.prov[((g0 - 1) % 24 + 24) % 24] / 100, b = u.prov[((g0 % 24) + 24) % 24] / 100;
    const e = Math.max(0, Math.min(1, (tp - g0) / 0.06)); return a + (b - a) * e * e * (3 - 2 * e);
  };

  /* ---------- výběr úseků z dat ---------- */
  const rozpisy = [];
  ULICE.forEach(o => {
    let kotva = null, nej = 1e9;
    D.useky.forEach(u => { if (u.jmeno !== o.jmeno) return; const d = Math.hypot(u.cx - o.bod[0], u.cy - o.bod[1]); if (d < nej) { nej = d; kotva = u; } });
    if (!kotva || nej > 250) { console.warn('rozpis:b: ulice nenalezena', o.jmeno); return; }
    const klic = kotva.prov.join(',');
    /* celá ulice: úseky téhož jména se stejným rozpisem do 1,6 km od kotvy (záblesk a ztmavnutí jde po celé ulici) */
    const useky = D.useky.filter(u => u.jm === kotva.jm && u.prov.join(',') === klic && Math.hypot(u.cx - kotva.cx, u.cy - kotva.cy) < 1600);
    let prvni = null;
    for (let h = PRUH_H0; h < PRUH_H1; h++) if (kotva.prov[h] < kotva.prov[h - 1]) { prvni = h; break; }
    rozpisy.push({ ...o, kotva, useky, z: useky.map(u => zpozd(u.i)), k: useky.map(u => (vyrovnej ? Math.min(VYR_MAX, 0.95 / zakladJas(u.t)) : 1)), prvni, cvak: 0, ubral: false, e: null, ryska: null, casEl: null, cara: null, vid: 0 });
  });

  /* ---------- HTML: vrstva rozpisů a linek nad městem ---------- */
  const vrstva = document.createElement('div');
  vrstva.className = 'mp-rozpisy bez-vstupu'; vrstva.setAttribute('aria-hidden', 'true');
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'mp-rb-cary'); svg.setAttribute('viewBox', '0 0 1920 1080'); svg.setAttribute('width', '1920'); svg.setAttribute('height', '1080');
  vrstva.appendChild(svg);
  const sirka = h => ((h - PRUH_H0) / (PRUH_H1 - PRUH_H0)) * PRUH_W;
  rozpisy.forEach(r => {
    const e = document.createElement('div'); e.className = 'mp-rb' + (r.vlevo ? ' vlevo' : '');
    const j = document.createElement('b'); j.className = 'mp-rb-jmeno'; j.textContent = r.jmeno; e.appendChild(j);
    const pr = document.createElement('span'); pr.className = 'mp-rb-pruh';
    /* úseky proužku po hodinách se stejným výkonem: 100 % plně, 75 a 50 % slaběji (0,6 a 0,32: o něco čitelnější než výkon² na mapě) */
    for (let h = PRUH_H0; h < PRUH_H1;) {
      let k = h + 1; while (k < PRUH_H1 && r.kotva.prov[k] === r.kotva.prov[h]) k++;
      const v = r.kotva.prov[h] / 100, i = document.createElement('i');
      i.style.left = sirka(h).toFixed(1) + 'px'; i.style.width = (sirka(k) - sirka(h)).toFixed(1) + 'px';
      i.style.opacity = (v >= 1 ? 1 : v >= 0.75 ? 0.6 : 0.32).toFixed(2); if (v >= 1) i.className = 'plne';
      pr.appendChild(i); h = k;
    }
    const ry = document.createElement('em'); ry.className = 'mp-rb-ryska'; pr.appendChild(ry);
    e.appendChild(pr);
    const c = document.createElement('span'); c.className = 'mp-rb-cas';
    c.textContent = r.prvni !== null ? `ubírá ${r.prvni >= 20 ? 've' : 'v'} ${r.prvni}:00` : 'naplno';
    if (r.prvni === null) c.classList.add('naplno');
    e.appendChild(c);
    vrstva.appendChild(e);
    const l = document.createElementNS(NS, 'line'); l.setAttribute('class', 'mp-rb-cara'); svg.appendChild(l);
    r.e = e; r.ryska = ry; r.casEl = c; r.cara = l;
  });
  const pred = s.querySelector('.mp-nadpisy');
  s.insertBefore(vrstva, pred || null);

  /* ---------- stav ---------- */
  const st = { aktivni: false, ceka: false, pauza: 0, t: 0, bezi: false, hotovo: false, ukazane: false, hodina: OD, vyr: 0 };

  function obnovStyl() { rozpisy.forEach(r => { r.cvak = 0; ctx.styl.nastav(r.useky.map(u => u.i), { jas: 1 }); }); }
  function ukaz(ano, hned) {
    st.ukazane = ano; if (hned) st.vyr = ano ? 1 : 0;
    vrstva.classList.toggle('je', ano);
    vrstva.classList.toggle('hned', !!hned);
    rozpisy.forEach((r, n) => { r.e.style.transitionDelay = ano && !hned ? (n * 90) + 'ms' : '0ms'; });
  }
  function nastavCasy(h, hned) {
    rozpisy.forEach(r => {
      const ubral = r.prvni !== null && h >= r.prvni;
      const naplno = r.prvni === null && st.hotovo;
      if (ubral && !r.ubral && !hned && !REDUKCE) r.cvak = 1;
      r.ubral = ubral;
      r.casEl.classList.toggle('je', ubral || naplno);
    });
  }

  /* krok mapy: k = vnitřní stav (4 = „Každá ulice svůj rozpis.“) */
  function krok(k, hned) {
    hned = hned || REDUKCE;
    const byl = st.aktivni;
    st.aktivni = k === 4;
    s.classList.toggle('mp-rozpis-b', st.aktivni);
    st.t = 0; st.bezi = false;
    if (!st.aktivni) {
      st.ceka = false; st.hotovo = false; ukaz(false, true);
      rozpisy.forEach(r => { r.ubral = false; r.casEl.classList.remove('je'); });
      if (byl) obnovStyl();
      return;
    }
    if (hned) {
      st.ceka = false; st.hotovo = true; st.hodina = DO;
      ctx.nastavCas(DO, true);
      rozpisy.forEach(r => { r.cvak = 0; });
      nastavCasy(DO, true); ukaz(true, true);
    } else {
      st.ceka = true; st.hotovo = false; st.pauza = PAUZA; st.hodina = OD;
      rozpisy.forEach(r => { r.ubral = false; r.cvak = 0; r.casEl.classList.remove('je'); });
      ukaz(false, true);
    }
  }
  function odchod() {
    if (!st.aktivni) return;
    st.aktivni = false; st.ceka = false; st.bezi = false; st.hotovo = false;
    s.classList.remove('mp-rozpis-b'); ukaz(false, true);
    rozpisy.forEach(r => { r.ubral = false; r.casEl.classList.remove('je'); });
    obnovStyl();
  }

  /* každý snímek (po posunu kamery, před kreslením) */
  function snimek(dt) {
    if (!st.aktivni) return;
    /* rozpisy najedou ke konci přeletu, hodiny se rozběhnou po dosednutí */
    if (st.ceka && !st.ukazane && (!rig.leti() || rig.postup() >= 0.9)) ukaz(true, false);
    if (st.ceka && !rig.leti()) {
      if (st.pauza > 0) st.pauza -= dt;
      else { st.ceka = false; st.bezi = true; }
    }
    if (st.bezi) {
      st.t = Math.min(BEH, st.t + dt);
      const u = st.t / BEH;
      st.hodina = OD + (DO - OD) * hladce(u);
      ctx.nastavCas(st.hodina, true);
      if (u >= 1) { st.bezi = false; st.hotovo = true; }
    }
    /* hodina, kterou teď kreslí shader i hodiny (jádro ji posunulo na začátku snímku) */
    const h = ctx.hodina();
    nastavCasy(h, false);
    const up = U.uProvoz.value;
    st.vyr = Math.max(0, Math.min(1, st.vyr + (st.ukazane ? dt : -dt) / VYR_T));
    const vy = hladce(st.vyr);
    rozpisy.forEach(r => {
      r.ryska.style.transform = `translateX(${Math.max(0, Math.min(PRUH_W, sirka(h))).toFixed(1)}px)`;
      /* styl úseků: vyrovnání zpoždění shaderu + záblesk při ubrání */
      if (r.cvak > 0) r.cvak = Math.max(0, r.cvak - dt / CVAK_T);
      const zab = 1 + CVAK_SILA * r.cvak * r.cvak;
      r.useky.forEach((us, n) => {
        const ps = 1 + up * (prov(us, h, r.z[n]) - 1), pw = 1 + up * (prov(us, h, 0) - 1);
        const q = pw / Math.max(0.05, ps);
        ctx.styl.nastav(us.i, { jas: q * q * zab * (1 + (r.k[n] - 1) * vy) });
      });
      /* rozpis u kotvy, linka od rozpisu k ulici */
      const p = ctx.naPlatno(r.kotva.cx, r.kotva.cy, 0);
      const x = p.x + r.dx, y = p.y + r.dy;
      r.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${r.vlevo ? '-100%' : '0'}, -50%)`;
      const lx = x + (r.vlevo ? 10 : -10), ly = y + 8;
      const dl = Math.hypot(lx - p.x, ly - p.y) || 1, kx = p.x + (lx - p.x) * 6 / dl, ky = p.y + (ly - p.y) * 6 / dl;
      r.cara.setAttribute('x1', lx.toFixed(1)); r.cara.setAttribute('y1', ly.toFixed(1));
      r.cara.setAttribute('x2', kx.toFixed(1)); r.cara.setAttribute('y2', ky.toFixed(1));
      /* linka při ubrání krátce zesílí spolu se zábleskem ulice */
      r.cara.style.opacity = (0.7 + 0.3 * r.cvak).toFixed(3); r.cara.style.strokeWidth = (2 + 1.5 * r.cvak).toFixed(2);
    });
  }

  /* měření (tools/noc-m53-*.mjs): kde leží rozpisy, kdy ubírají, jas úseků */
  s.__rozpisB = () => ({
    hodina: ctx.hodina(), bezi: st.bezi, hotovo: st.hotovo, ukazane: st.ukazane,
    ulice: rozpisy.map(r => {
      const b = r.e.getBoundingClientRect();
      return { jmeno: r.jmeno, prvni: r.prvni, v21: r.kotva.prov[21], prov: r.kotva.prov.slice(17, 24), useku: r.useky.length, ubral: r.ubral,
        jas: +ctx.styl.jas(r.kotva.i).toFixed(3), box: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] };
    }),
  });

  return { poza, krok, odchod, snimek };
}
