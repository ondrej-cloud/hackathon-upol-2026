/* 02 · problém: noční ulice s řadou lamp v perspektivě (kamera 3 m nad silnicí, úběžník 880 × 670).
   Krok 0: lampy naplno · krok 1: předvedou tlumení 100 → 50 → 100 % · krok 2: hodiny plánu 19:00 → 5:00, lampy skočí naráz
   přesně na celou hodinu (Regulace 1 pro 17. listopadu přes Pravidla.rozpisPlan), kolem třetí projede jedno auto · krok 3: 2016.
   Trik: od vstupu celý snímek lineárně tmavne (černá vrstva 0 → 0,25 za 35 s), snímek 03 na stejnou hodnotu navazuje.
   Scénu i ztmavení sdílí se snímkem 03 přes window.S02.
   Ladění: ?ubrat=25 (pevné ztmavení v %), ?hodina=23.5 (stav kroku 2), ?vykon=50 (stav kroku 1). */
(function () {
  'use strict';
  const W = 1920, H = 1080;
  const CX = 880, CY = 670, F = 1100, OKO = 3;                        /* úběžník, ohnisko v px, výška kamery v m */
  const LX = 9.5, LV = 8, PRVNI = 13, ROZESTUP = 22, POCET = 7;      /* lampy vpravo 9,5 m od kamery, svítidlo 8 m nad zemí */
  const ZL = Array.from({ length: POCET }, (_, i) => PRVNI + i * ROZESTUP);
  const OBRUBA = [6.5, -8], STRED = -1;                              /* obrubníky a středová čára (m od kamery) */
  const AX = [-4.3, -2.8], AY = 0.65, AZ0 = 130, AZ1 = 4.5;           /* auto v protisměru: světlomety, dráha od 130 m ke kameře */
  const { TEPLA, JADRO, rgba } = Svetlo;
  const proj = (x, y, z) => [CX + F * x / z, CY + F * (OKO - y) / z];

  /* ---------- scéna ---------- */
  const platno = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  function pozadi(g) {
    const nebe = g.createLinearGradient(0, 0, 0, CY);
    nebe.addColorStop(0, '#030509'); nebe.addColorStop(0.72, '#060a13'); nebe.addColorStop(1, '#0a101c');
    g.fillStyle = nebe; g.fillRect(0, 0, W, CY);
    const zem = g.createLinearGradient(0, CY, 0, H);
    zem.addColorStop(0, '#070a11'); zem.addColorStop(0.35, '#05070c'); zem.addColorStop(1, '#030509');
    g.fillStyle = zem; g.fillRect(0, CY, W, H - CY);
  }
  function lampy(g, jas) {
    for (let i = ZL.length - 1; i >= 0; i--) {                          /* od nejvzdálenější */
      const s = F / ZL[i];
      Svetlo.lampa(g, CX + s * LX, CY + s * OKO, s * LV, jas, { sirka: s * LV, bezSvetla: jas === 0 });   /* užší kužel, v perspektivě nepřebije ulici */
    }
  }
  /* Světlo se sčítá ('lighter') a je úměrné výkonu, takže se kreslí jen jednou: základ = obloha a zhasnuté lampy,
     světlo = scéna při 100 % mínus zhasnutá scéna (rozdíl zachová stožáry, které zakrývají světlo vzdálenějších lamp).
     Snímek pak = základ + jas × světlo: dvě kopie plátna místo desítek přechodů, 60 snímků za vteřinu i na slabším notebooku. */
  let vrstvy = null;
  function pripravVrstvy() {
    const zaklad = platno(), svetlo = platno(), tma = platno();
    const gz = zaklad.getContext('2d'), gs = svetlo.getContext('2d'), gt = tma.getContext('2d');
    pozadi(gz); lampy(gz, 0);
    gs.fillStyle = '#000'; gs.fillRect(0, 0, W, H); cary(gs, 1); lampy(gs, 1);
    gt.fillStyle = '#000'; gt.fillRect(0, 0, W, H); lampy(gt, 0);
    gs.globalCompositeOperation = 'difference'; gs.drawImage(tma, 0, 0); gs.globalCompositeOperation = 'source-over';
    return { zaklad, svetlo };
  }

  /* kolik světla z lamp dopadá na silnici v hloubce z (0–1); obrubník a středová čára jsou vidět jen tam, kam lampa svítí */
  function osvit(z) {
    let s = 0;
    for (let i = 0; i < ZL.length; i++) { const d = (z - ZL[i]) / 9; s += Math.exp(-d * d); }
    return Math.min(1, s);
  }
  function cary(g, jas) {
    if (jas <= 0.002) return;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
    const KROK = 1.5;
    for (let z = 4; z < 180; z += KROK) {
      const l = osvit(z + KROK / 2) * jas * Math.min(1, 26 / z);
      if (l < 0.01) continue;
      OBRUBA.forEach((X, i) => {
        const [x1, y1] = proj(X, 0, z), [x2, y2] = proj(X, 0, z + KROK);
        g.strokeStyle = rgba(TEPLA, (i === 0 ? 0.34 : 0.14) * l); g.lineWidth = Math.max(1, F * 0.16 / z);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      });
      if ((z % 9) < 3) {                                               /* přerušovaná čára: 3 m čára, 6 m mezera */
        const [x1, y1] = proj(STRED, 0, z), [x2, y2] = proj(STRED, 0, z + KROK);
        g.strokeStyle = rgba(JADRO, 0.2 * l); g.lineWidth = Math.max(1, F * 0.12 / z);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      }
    }
  }

  function kruh(g, x, y, r, zastavky, sx, sy) {
    if (r <= 0) return;
    g.save(); g.translate(x, y); g.scale(sx || 1, sy || 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    zastavky.forEach(([p, b]) => gr.addColorStop(p, b));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); g.restore();
  }
  /* auto jen jako dvojice světlometů (stejně jako na snímku 00); p = 0 v dálce, 1 u kamery */
  function auto(g, p) {
    if (p === null || p <= 0 || p >= 1) return;
    const z = AZ0 + (AZ1 - AZ0) * p;
    const jas = Math.min(1, p / 0.08) * Math.min(1, Math.max(0.4, 1.3 - z / 90));
    const r = Math.max(1.5, 90 / z);
    g.globalCompositeOperation = 'lighter';
    const zp = z - 10;                                                 /* potkávací světla na silnici před autem */
    if (zp > 2.5) {
      const [px, py] = proj((AX[0] + AX[1]) / 2, 0, zp), rr = F * 3.4 / zp;
      kruh(g, px, py, rr, [[0, `rgba(255,236,206,${0.2 * jas})`], [0.5, `rgba(255,210,160,${0.07 * jas})`], [1, 'rgba(255,200,140,0)']], 1.3, 0.24);
    }
    AX.forEach(X => {
      const [x, y] = proj(X, AY, z), yz = proj(X, 0, z)[1];
      kruh(g, x, yz, r * 11, [[0, `rgba(255,214,160,${0.2 * jas})`], [1, 'rgba(255,214,160,0)']], 1.5, 0.2);
      kruh(g, x, y, r * 10, [[0, `rgba(255,240,214,${0.85 * jas})`], [0.1, `rgba(255,228,190,${0.42 * jas})`], [0.4, `rgba(255,206,150,${0.11 * jas})`], [1, 'rgba(255,200,140,0)']]);
      kruh(g, x, y, r * 40, [[0, `rgba(255,236,206,${0.45 * jas})`], [0.25, `rgba(255,220,180,${0.12 * jas})`], [1, 'rgba(255,214,170,0)']], 1, 0.03);
      kruh(g, x, y, r * 1.5, [[0, `rgba(255,255,250,${jas})`], [0.6, `rgba(255,248,232,${0.9 * jas})`], [1, 'rgba(255,240,214,0)']]);
    });
  }

  /* celá scéna: jas lamp 0–1 (1 = 100 % výkonu), poloha auta 0–1 nebo null */
  function kresli(g, jas, autoP) {
    const v = vrstvy || (vrstvy = pripravVrstvy());
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(v.zaklad, 0, 0);
    jas = Math.max(0, Math.min(1, jas));
    if (jas > 0.002) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = jas; g.drawImage(v.svetlo, 0, 0); g.globalAlpha = 1; }
    auto(g, autoP === undefined ? null : autoP);
    g.globalCompositeOperation = 'source-over';
  }

  /* ---------- ztmavení celého snímku (sdílené se snímkem 03) ---------- */
  const UBRAT = 0.25, POMALU = 35000;
  const vynuceno = Svetlo.ladeni('ubrat');
  const tma = { od: 0, cil: 0, t0: 0, trvani: 1, plynule: false, je: false };
  function tmaHodnota(ted) {
    if (typeof vynuceno === 'number') return Math.max(0, Math.min(1, vynuceno / 100));
    if (!tma.je) return 0;
    const u = Math.max(0, Math.min(1, ((ted === undefined ? performance.now() : ted) - tma.t0) / tma.trvani));
    return tma.od + (tma.cil - tma.od) * (tma.plynule ? Svetlo.hladce(u) : u);
  }
  /* od aktuální hodnoty (nebo od zadané) k cíli za trvani ms; plynule = měkký začátek i konec, jinak přísně lineárně */
  function tmaNastav(cil, trvani, plynule, od) {
    const ted = performance.now();
    tma.od = od === undefined ? tmaHodnota(ted) : od;
    tma.cil = cil; tma.t0 = ted; tma.trvani = Math.max(1, trvani); tma.plynule = !!plynule; tma.je = true;
  }

  window.S02 = { kresli, UBRAT, POMALU, tma: { hodnota: tmaHodnota, nastav: tmaNastav, get je() { return tma.je; } } };

  /* ---------- snímek 02 ---------- */
  const s = document.getElementById('s-problem');
  if (!s) return;
  const c = s.querySelector('.p2-platno'), g = c.getContext('2d');
  const vrstva = s.querySelector('.p2-tma'), casEl = s.querySelector('.p2-cas'), vykonEl = s.querySelector('.p2-vykon');
  const ulice = window.DATA && DATA.ulice && DATA.ulice.find(u => u.profil_id === 550);       /* 17. listopadu, vysoká intenzita */
  const ROZPIS = ulice ? Pravidla.rozpisPlan(ulice.aut_za_hodinu, ulice.pruhu) : Pravidla.rozpisPlan(new Array(24).fill(0), 2, 2);
  const vykonV = h => ROZPIS[((Math.floor(h) % 24) + 24) % 24] / 100;

  const H0 = 19, H1 = 29, S_HOD = 1.0, ZACATEK = 0.9, SKOK = 0.3;   /* 19:00 → 5:00, 1 s na hodinu, rozjezd po 0,9 s, skok trvá 0,3 h */
  const AUTO = [25.6, 27.7];                                          /* auto jede mezi 1:36 a 3:42 */
  const KLIC = [19, 22, 24, 28, 29];                                  /* bez pohybu: jen hodiny, kdy se něco mění */
  const hodLadeni = Svetlo.ladeni('hodina'), vykLadeni = Svetlo.ladeni('vykon');
  const normHod = h => (h < 12 ? h + 24 : h);

  function jasVHodine(h) {
    const hb = Math.floor(h), u = (h - hb) / SKOK;
    return (Svetlo.REDUKCE || u >= 1) ? vykonV(hb) : Svetlo.mezi(vykonV(hb - 1), vykonV(hb), Svetlo.hladce(u));
  }
  function jasUkazka(t) {                                             /* krok 1: 100 → 50 → 100 % */
    if (t < 0.4) return 1;
    if (t < 2.0) return Svetlo.mezi(1, 0.5, Svetlo.hladce((t - 0.4) / 1.6));
    if (t < 2.8) return 0.5;
    return Svetlo.mezi(0.5, 1, Svetlo.hladce((t - 2.8) / 1.6));
  }

  const PRECHOD = 0.6;                                                /* s, dojezd světla při předčasném mezerníku */
  let k = 0, tk = performance.now(), hned = true, jas = 1, jasOd = 1, minJas = -1, minAuto = -2, minCas = '', minVykon = -1, minTma = -1;

  function snimek() {
    const ted = performance.now(), t = (ted - tk) / 1000;
    const v = tmaHodnota(ted);
    if (Math.abs(v - minTma) > 0.00005) { vrstva.style.opacity = v.toFixed(4); minTma = v; }

    let autoP = null, h = null, cil = 1;
    if (k === 1) {
      cil = typeof vykLadeni === 'number' ? vykLadeni / 100 : (hned || Svetlo.REDUKCE) ? (Svetlo.REDUKCE && !hned && t < 3 ? 0.5 : 1) : jasUkazka(t);
    } else if (k === 2) {
      h = typeof hodLadeni === 'number' ? normHod(hodLadeni) : hned ? H1 : Math.min(H1, H0 + Math.max(0, t - ZACATEK) / S_HOD);
      if (Svetlo.REDUKCE) h = KLIC.filter(x => x <= h).pop();
      cil = jasVHodine(h);
      if (!Svetlo.REDUKCE) autoP = (h - AUTO[0]) / (AUTO[1] - AUTO[0]);
      if (autoP !== null && (autoP <= 0 || autoP >= 1)) autoP = null;
    }
    /* mezerník uprostřed animace: světlo do nového kroku doplyne, neskočí */
    jas = (hned || Svetlo.REDUKCE || t >= PRECHOD) ? cil : Svetlo.mezi(jasOd, cil, Svetlo.hladce(t / PRECHOD));

    if (Math.abs(jas - minJas) > 0.0004 || autoP !== minAuto) { kresli(g, jas, autoP); minJas = jas; minAuto = autoP; }
    if (h !== null) {
      const txt = Svetlo.cas(Math.floor(h * 6 + 1e-6) / 6), vyk = Math.round(vykonV(h) * 100);
      if (txt !== minCas) { casEl.textContent = txt; minCas = txt; }
      if (vyk !== minVykon) { vykonEl.textContent = vyk; minVykon = vyk; }
    }
  }

  s.addEventListener('krok', e => {
    const nove = e.detail.k;
    hned = !!e.detail.hned || nove < k;                                /* zpět = rovnou konečný stav kroku */
    k = nove; tk = performance.now(); jasOd = jas;
    snimek();
  });
  s.addEventListener('vstup', e => {
    if (e.detail.dopredu || !tma.je) tmaNastav(UBRAT, POMALU, false, 0);   /* vstup zepředu: ztmavení začíná od nuly */
    minTma = -1; snimek();
  });
  s.addEventListener('tisk', () => { vrstva.style.opacity = 0; kresli(g, 1, null); });
  Svetlo.smycka(s, snimek);
  kresli(g, 1, null);
})();
