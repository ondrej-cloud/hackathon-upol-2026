/* 06 · výkyvy: večer u parkoviště zimního stadionu vyprávěný světlem.
   Ulice z boku: tři lampy (Svetlo.lampa) a auta jen jako světlomety; příjezd jede vzadu doprava, odjezd vpředu doleva.
   Kolik aut za hodinu, tolik světlometů za vteřinu (krát NA_VTERINU); poměr mezi hodinami i mezi večery zůstává jako v datech
   (DATA.stadion.hokej, senzor U Letadla, hodiny zarovnané na začátek zápasu v 18:00).
   Pod ulicí časová osa 16:00–23:00: dva pruhy světla, jas pruhu = výkon lampy v tu chvíli.
   Výkon: běžný večer = Pravidla.rozpisProvoz pro Polskou (nejbližší hlavní ulice se senzorem); večer zápasu = náš návrh:
   od dvou hodin před začátkem do tří hodin po začátku naplno, pak zase podle rozpisu.
   Kroky 2 a 3: tytéž tři lampy zhasnou a rozsvítí se jedna po druhé, každá se svým popiskem. */
(function () {
  'use strict';
  const s = document.getElementById('s-vykyvy');
  if (!s || !window.Svetlo || !window.Pravidla || !window.DATA) return;
  const S = window.Svetlo, P = window.Pravidla, DATA = window.DATA, D = DATA.stadion.hokej;
  const c = s.querySelector('.vy-platno'), g = c.getContext('2d');
  const W = 1920, H = 1080;

  /* ---------- geometrie (sedí s css/s06-vykyvy.css) ---------- */
  const ZEM = 770, VYSKA = 410, SVITIDLA = [420, 960, 1500];            /* obzor = pata stožárů; x svítidel */
  const PATA = 269 * VYSKA / 668;                                        /* stožár stojí o tolik vpravo od svítidla */
  const PRUHY = [{ y: ZEM + 13, smer: 1, m: 0.8, a: 0.85 }, { y: ZEM + 40, smer: -1, m: 1, a: 1 }];  /* příjezd vzadu, odjezd vpředu */
  const OD = 16, DO = 23, X0 = 400, X1 = 1770, YB = 910, YZ = 948;       /* časová osa a výška obou pruhů */
  const xh = h => X0 + (h - OD) / (DO - OD) * (X1 - X0);
  const hx = x => Math.max(OD, Math.min(DO, OD + (x - X0) / (X1 - X0) * (DO - OD)));

  /* ---------- data a pravidla ---------- */
  const ZACATEK = 18;                                                    /* začátek zápasu */
  const ulice = DATA.ulice.find(u => u.profil_id === 443) || DATA.ulice.find(u => u.intenzita === 'vysoká');
  const ROZPIS = P.rozpisProvoz(ulice.aut_za_hodinu, ulice.pruhu);
  const AKCE_OD = ZACATEK - 2, AKCE_DO = ZACATEK + 3;                    /* náš návrh: kolem stadionu se v tu dobu netlumí */
  const vykon = (h, zapas) => !P.sviti(h % 24) ? 0 : (zapas && h >= AKCE_OD && h < AKCE_DO) ? 100 : ROZPIS[Math.min(23, Math.floor(h))];
  const H0 = D.hodina_vuci_zacatku[0], NH = D.hodina_vuci_zacatku.length;
  const index = h => Math.max(0, Math.min(NH - 1, Math.floor(h) - ZACATEK - H0));
  const aut = (h, zapas, pruh) => (pruh === 0 ? (zapas ? D.vjezd_v_den_zapasu : D.vjezd_bezne) : (zapas ? D.vyjezd_v_den_zapasu : D.vyjezd_bezne))[index(h)];
  const NA_VTERINU = 0.065;                                              /* světlometů za vteřinu na jedno auto za hodinu */
  /* vteřin na hodinu večera (16, 17, … 22 h) při přehrávání; u zápasu se čas zpomalí na příjezd a odjezd */
  const TEMPO = { bezny: [0.9, 1, 1, 1, 1, 1, 1], zapas: [1.1, 2.6, 0.9, 0.9, 2.6, 1.2, 1] };
  const tempo = (h, zapas) => { const t = TEMPO[zapas ? 'zapas' : 'bezny']; return t[Math.max(0, Math.min(t.length - 1, Math.floor(h) - OD))]; };

  /* ---------- stav ---------- */
  const LAD_VECER = S.ladeni('vecer'), LAD_STAV = S.ladeni('stav'), LAD_PREHRAJ = S.ladeni('prehraj') !== null;   /* ?prehraj=1: přehrát večer i bez klávesnice */
  let krok = 0, zapas = false, h = DO, prehrava = false, rucne = false, tKrok = 99, cekat = 0;
  let osvit = [DO, DO];                                                  /* kam až je pruh rozsvícený (běžný, zápas) */
  let jas = [0, 0, 0], autaJas = 1, osaJas = 1, zapasJas = 0, vykopJas = 0, sady = { vrstvy: 0, rizeni: 0 };
  let auta = [], zasoba = [0, 0], prah = [1, 1], mys = null, tahne = false;

  let semeno = 11;                                                       /* pevná náhoda: stejný obraz při každém načtení */
  const nahoda = () => { semeno = (semeno + 0x6D2B79F5) | 0; let t = semeno; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- předkreslené pozadí a světlomet ---------- */
  const pozadi = document.createElement('canvas'); pozadi.width = W; pozadi.height = H;
  (q => {
    const z = ZEM / H, gr = q.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#030509'); gr.addColorStop(z * 0.62, '#060a13'); gr.addColorStop(z - 0.001, '#0a101c'); gr.addColorStop(z, '#05070c'); gr.addColorStop(1, '#030509');
    q.fillStyle = gr; q.fillRect(0, 0, W, H);
  })(pozadi.getContext('2d'));

  function svetlomet(smer) {                                             /* světlomet z boku, svítí ve směru jízdy */
    const w = 640, v = 150, ox = smer > 0 ? 170 : w - 170, oy = 64, T = S.TEPLA, J = S.JADRO, rg = S.rgba;
    const k = document.createElement('canvas'); k.width = w; k.height = v;
    const q = k.getContext('2d'); q.globalCompositeOperation = 'lighter';
    const kruh = (x, y, r, sy, zast) => {
      q.save(); q.translate(x, y); q.scale(1, sy);
      const gr = q.createRadialGradient(0, 0, 0, 0, 0, r); zast.forEach(([p, b]) => gr.addColorStop(p, b));
      q.fillStyle = gr; q.beginPath(); q.arc(0, 0, r, 0, 6.2832); q.fill(); q.restore();
    };
    kruh(ox + smer * 150, oy + 12, 190, 0.07, [[0, rg(J, 0.22)], [0.4, rg(T, 0.08)], [1, rg(T, 0)]]);       /* světlo na silnici */
    kruh(ox + smer * 110, oy + 3, 170, 0.1, [[0, rg(J, 0.16)], [0.5, rg(T, 0.05)], [1, rg(T, 0)]]);         /* paprsek dopředu */
    kruh(ox, oy, 80, 0.05, [[0, rg(J, 0.45)], [1, rg(J, 0)]]);                                               /* vodorovný odlesk */
    kruh(ox, oy, 46, 1, [[0, rg(J, 0.9)], [0.14, rg(T, 0.4)], [0.5, rg(T, 0.07)], [1, rg(T, 0)]]);          /* záře */
    kruh(ox, oy, 8, 1, [[0, 'rgba(255,255,250,1)'], [0.6, rg(J, 0.95)], [1, rg(J, 0)]]);                    /* jádro */
    return { k, ox, oy, w, v };
  }
  const SV = [svetlomet(1), svetlomet(-1)];

  /* ---------- provoz: náhodné příjezdy podle počtu aut v dané hodině ---------- */
  function provoz(dt, pridavat) {
    if (pridavat) for (let i = 0; i < 2; i++) {
      zasoba[i] += aut(h, zapas, i) * NA_VTERINU * dt;
      while (zasoba[i] >= prah[i]) {
        zasoba[i] -= prah[i]; prah[i] = -Math.log(1 - nahoda());
        const p = PRUHY[i], v = p.smer * (580 + 100 * nahoda());
        auta.push({ pruh: i, x: (p.smer > 0 ? -240 : W + 240) + v * zasoba[i] / Math.max(1e-6, aut(h, zapas, i) * NA_VTERINU), v });
      }
    }
    for (const a of auta) a.x += a.v * dt;
    auta = auta.filter(a => a.x > -260 && a.x < W + 260);
  }
  function predehrej() { auta = []; zasoba = [0, 0]; for (let i = 0; i < 150; i++) provoz(1 / 30, true); }

  /* ---------- přehrávání večera ---------- */
  function spust() { h = OD; prehrava = !S.REDUKCE; cekat = 0.6; rucne = false; osvit = zapas ? [DO, OD] : [OD, DO]; if (S.REDUKCE) konec(); }
  function konec() { h = DO; prehrava = false; rucne = false; osvit = [DO, DO]; predehrej(); }
  function rucneNa(hod) { h = hod; prehrava = false; rucne = true; osvit = [DO, DO]; }

  function cileLamp() {
    if (krok <= 1) { const v = vykon(h, zapas) / 100; return [v, v, v]; }
    if (tKrok < 0.6) return [0, 0, 0];
    return SVITIDLA.map((_, i) => tKrok >= 0.6 + 0.55 * i ? 1 : 0);
  }
  const sada = () => krok >= 2 && tKrok >= 0.6 ? (krok === 2 ? 'vrstvy' : 'rizeni') : null;
  function okamzite() {
    jas = cileLamp(); autaJas = osaJas = krok <= 1 ? 1 : 0;
    zapasJas = krok >= 1 || zapas ? 1 : 0; vykopJas = zapas ? 1 : 0;
    const sd = sada(); sady = { vrstvy: sd === 'vrstvy' ? 1 : 0, rizeni: sd === 'rizeni' ? 1 : 0 };
  }

  /* ---------- kreslení ---------- */
  function kresli() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(pozadi, 0, 0);
    SVITIDLA.forEach((x, i) => S.lampa(g, x + PATA, ZEM, VYSKA, jas[i]));
    if (autaJas > 0.004) {
      g.globalCompositeOperation = 'lighter';
      for (const a of auta) {
        const p = PRUHY[a.pruh], sp = SV[a.pruh], m = p.m;
        g.globalAlpha = p.a * autaJas;
        g.drawImage(sp.k, a.x - sp.ox * m, p.y - sp.oy * m, sp.w * m, sp.v * m);
      }
      g.globalAlpha = 1;
    }
    if (osaJas > 0.004) kresliOsu();
  }

  function pruh(y, zap, doH, alfa) {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = alfa;
    g.fillStyle = 'rgba(255,255,255,0.06)';                              /* podklad: kde se nesvítí nebo čas teprve přijde */
    g.beginPath(); g.roundRect(X0, y - 5, X1 - X0, 10, 5); g.fill();
    g.globalCompositeOperation = 'lighter';
    let od = OD, v = vykon(OD, zap);
    const kus = (a, b, v) => {                                           /* úsek se stejným výkonem: světlo s měkkou září */
      if (v <= 0 || b <= a) return;
      g.globalAlpha = alfa * v / 100;
      g.shadowColor = S.rgba(S.TEPLA, 0.75); g.shadowBlur = 16;
      g.fillStyle = S.rgba(S.JADRO, 0.95); g.fillRect(xh(a), y - 5, xh(b) - xh(a), 10);
      g.shadowBlur = 0; g.shadowColor = 'transparent';
    };
    for (let n = 1; n <= (DO - OD) * 12; n++) {                          /* po pěti minutách */
      const t = OD + n / 12, vt = vykon(t, zap);
      if (vt !== v || t >= doH) { kus(od, Math.min(t, doH), v); od = t; v = vt; }
      if (t >= doH) break;
    }
    if (doH >= DO) kus(od, DO, v);
    g.globalAlpha = 1;
  }
  function kresliOsu() {
    pruh(YB, false, osvit[0], osaJas);
    if (zapasJas > 0.004) pruh(YZ, true, osvit[1], osaJas * zapasJas);
    g.globalCompositeOperation = 'lighter';
    if (vykopJas > 0.004) {                                              /* začátek zápasu */
      g.fillStyle = S.rgba(S.JADRO, 0.55 * vykopJas * osaJas * zapasJas); g.fillRect(xh(ZACATEK) - 1, YZ - 13, 2, 24);
    }
    if (mys !== null && !tahne && krok <= 1) {                           /* kam myš ukazuje */
      g.fillStyle = S.rgba(S.JADRO, 0.22 * osaJas); g.fillRect(xh(hx(mys)) - 1, YB - 22, 2, (YZ - YB) * zapasJas + 44);
    }
    const x = xh(h), ya = zapas ? YZ : YB;                               /* teď */
    g.fillStyle = S.rgba(S.JADRO, 0.7 * osaJas); g.fillRect(x - 1, YB - 22, 2, (YZ - YB) * zapasJas + 44);
    S.zar(g, x, ya, 34, 0.9 * osaJas);
  }

  /* ---------- písmo a třídy ---------- */
  const tituly = Array.from(s.querySelectorAll('.vy-t')), pet = s.querySelector('.vy-pet'), hint = s.querySelector('.vy-hint');
  const popisky = { vrstvy: Array.from(s.querySelectorAll('[data-sada="vrstvy"] .vy-pop')), rizeni: Array.from(s.querySelectorAll('[data-sada="rizeni"] .vy-pop')) };
  const pruhlednost = new Map();
  const tridy = (e, t, ano) => { if (e.classList.contains(t) !== ano) e.classList.toggle(t, ano); };
  function nadpis() {
    const t = krok >= 3 ? 'rizeni' : krok === 2 ? 'vrstvy' : zapas ? 'zapas' : 'bezny';
    tituly.forEach(e => tridy(e, 'je', e.dataset.t === t));
    hint.textContent = zapas ? 'klik: běžný večer' : 'klik: večer zápasu';
  }
  function pismo() {
    tridy(s, 'zapas', zapas && krok <= 1);
    tridy(s, 'ukaz-zapas', krok <= 1 && (krok >= 1 || zapas));
    tridy(pet, 'je', krok <= 1 && zapas && osvit[1] >= ZACATEK - 0.7);
    for (const k in popisky) popisky[k].forEach((e, i) => {
      const o = Math.round(sady[k] * jas[i] * 200) / 200;
      if (pruhlednost.get(e) !== o) { pruhlednost.set(e, o); e.style.opacity = o; }
    });
  }

  /* ---------- smyčka ---------- */
  S.smycka(s, (t, dt) => {
    tKrok += S.REDUKCE ? 99 : dt;
    if (prehrava && (cekat -= dt) < 0) {                                /* chvíli se počká v 16:00, ať je vidět rozsvícení */
      h += dt / tempo(h, zapas);
      if (h >= DO) { h = DO; prehrava = false; }
      osvit[zapas ? 1 : 0] = h;
    }
    if (!S.REDUKCE) provoz(dt, krok <= 1);
    const cil = cileLamp(), sd = sada();
    for (let i = 0; i < 3; i++) jas[i] = S.plynule(jas[i], cil[i], dt, krok <= 1 ? 3.2 : cil[i] > jas[i] ? 5 : 9);
    autaJas = S.plynule(autaJas, krok <= 1 ? 1 : 0, dt, 4);
    osaJas = S.plynule(osaJas, krok <= 1 ? 1 : 0, dt, 7);
    zapasJas = S.plynule(zapasJas, krok >= 1 || zapas ? 1 : 0, dt, 6);
    vykopJas = S.plynule(vykopJas, zapas ? 1 : 0, dt, 6);
    sady.vrstvy = S.plynule(sady.vrstvy, sd === 'vrstvy' ? 1 : 0, dt, 9);
    sady.rizeni = S.plynule(sady.rizeni, sd === 'rizeni' ? 1 : 0, dt, 9);
    if (autaJas < 0.004 && krok > 1) auta = [];
    kresli(); pismo();
  });

  /* ---------- kroky ---------- */
  function nastav(k, hned) {
    const pred = krok;
    const ihned = hned && !(LAD_PREHRAJ && k >= 2);                     /* ?prehraj=1 přehraje i rozsvícení lamp v krocích 2 a 3 */
    krok = k; tKrok = ihned || S.REDUKCE ? 99 : 0;
    if (k <= 1) {
      zapas = LAD_STAV === null ? k === 1 : LAD_STAV === 'zapas';
      if (LAD_VECER !== null) { rucneNa(Math.max(OD, Math.min(DO, LAD_VECER))); predehrej(); }
      else if (LAD_PREHRAJ) { spust(); predehrej(); }
      else if (hned || k < pred) konec();
      else spust();
    }
    if (ihned) okamzite();
    nadpis(); pismo(); kresli();
  }
  s.addEventListener('krok', e => nastav(e.detail.k, e.detail.hned));
  s.addEventListener('vstup', e => {                                     /* příchod dopředu: večer se přehraje od 16:00 */
    if (e.detail.dopredu && krok === 0 && LAD_VECER === null) { spust(); predehrej(); okamzite(); kresli(); pismo(); }
  });
  s.addEventListener('tisk', () => { krok = 1; zapas = true; tKrok = 99; rucneNa(20.5); predehrej(); okamzite(); nadpis(); kresli(); pismo(); });

  /* ---------- myš: klik na ulici přepne večer, tažení po ose posouvá čas, klik na řádek osy vybere večer ---------- */
  const zonaU = s.querySelector('.vy-zona-ulice'), zonaO = s.querySelector('.vy-zona-osa');
  const bod = e => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  function prepni(z) {
    if (z === zapas || krok > 1) return;
    zapas = z;
    if (rucne) osvit = [DO, DO]; else spust();
    nadpis(); pismo();
  }
  zonaU.addEventListener('click', () => prepni(!zapas));
  zonaO.addEventListener('pointerdown', e => {
    if (krok > 1) return;
    const p = bod(e);
    if (Math.abs(p.y - YB) < 19) prepni(false);
    else if (Math.abs(p.y - YZ) < 19) prepni(true);
    if (p.x < X0 - 12) return;                                           /* klik na popisek řádku čas nemění */
    tahne = true; zonaO.setPointerCapture(e.pointerId); zonaO.classList.add('tahne');
    rucneNa(hx(p.x)); pismo();
  });
  zonaO.addEventListener('pointermove', e => {
    const p = bod(e); mys = p.x;
    if (tahne) rucneNa(hx(p.x));
  });
  const pust = () => { tahne = false; zonaO.classList.remove('tahne'); };
  zonaO.addEventListener('pointerup', pust);
  zonaO.addEventListener('pointercancel', pust);
  zonaO.addEventListener('pointerleave', () => { if (!tahne) mys = null; });

  /* ---------- příprava ---------- */
  const osa = s.querySelector('.vy-osa');
  for (let hh = OD; hh <= DO; hh++) {
    const e = document.createElement('span'); e.className = 'vy-hod'; e.style.left = xh(hh) + 'px'; e.textContent = hh + ':00'; osa.appendChild(e);
  }
  s.querySelector('.vy-vykop').style.left = xh(ZACATEK) + 'px';
  for (const k in popisky) popisky[k].forEach((e, i) => { e.style.left = SVITIDLA[i] + 'px'; });
  if (DATA.fakta && DATA.fakta.akce && DATA.fakta.akce.nasobek) s.querySelector('.vy-pet-cislo').textContent = DATA.fakta.akce.nasobek + '×';
  konec(); okamzite(); nadpis(); kresli(); pismo();
})();
