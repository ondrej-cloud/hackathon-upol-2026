/* 02 · problém: noční ulice z boku přes celou šířku plátna. Šest lamp (Svetlo.lampa) na jedné linii země, pod nimi pás
   mokrého asfaltu s odlesky lamp a auta jen jako dvojice světel (přední s krátkým kuželem, zadní tlumené).
   Krok 0: lampy se při příchodu rozsvítí jedna po druhé · krok 1: předvedou tlumení 100 → 50 → 100 % (asi 1,4 s)
   · krok 2: hodiny běží 17:00 → 22:00 (asi 4 s) a stojí. Aut za hodinu ubývá podle senzoru na 17. listopadu
   (DATA.ulice, pracovní den, mezi hodinami lineárně), auta na silnici řídnou, lampy zůstávají na 100 %:
   plán (Pravidla.rozpisPlan) ubírá až v hodině, kde hodiny zastaví.
   Trik: od vstupu celý snímek lineárně tmavne (černá vrstva 0 → 0,25 za 35 s), snímek 03 na stejnou hodnotu navazuje.
   Scénu, provoz a ztmavení sdílí se snímkem 03 přes window.S02.
   Ladění: ?ubrat=25 (pevné ztmavení v %), ?hodina=19.5 (stav kroku 2), ?vykon=50 (stav kroku 1). */
(function () {
  'use strict';
  const W = 1920, H = 1080;
  const { TEPLA, JADRO, rgba } = Svetlo;
  const omez = v => Math.max(0, Math.min(1, v));

  /* ---------- geometrie (sedí s css/s02-problem.css: text končí nad y = 560, svítidla jsou na y = 600) ---------- */
  const ZEM = 896, VYSKA = 296, X0 = 178, ROZESTUP = 314, LAMP = 6;      /* pata stožárů, výška svítidla, x prvního svítidla */
  const PATA = 269 * VYSKA / 668;                                         /* stožár stojí o tolik vpravo od svítidla */
  const SVITIDLA = Array.from({ length: LAMP }, (_, i) => X0 + i * ROZESTUP);
  const LY = ZEM - VYSKA;
  const SILNICE = [ZEM + 14, 1006], STREDOVA = 951;                       /* pás asfaltu a přerušovaná čára mezi pruhy */
  /* dva pruhy: vzadu jede doprava, vpředu doleva; y = výška světel, m = měřítko, a = jas, v = rychlost v px/s */
  const PRUHY = [{ y: 930, smer: 1, m: 0.8, a: 0.82, v: 640 }, { y: 976, smer: -1, m: 1, a: 1, v: 780 }];
  const PAS = [LY - 200, SILNICE[1] + 4 - (LY - 200)];                    /* jen v tomto pásu je nějaké světlo lamp (y, výška): kreslí se jen on */

  const platno = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  function kruh(g, x, y, r, zastavky, sx, sy) {
    if (r <= 0) return;
    g.save(); g.translate(x, y); g.scale(sx || 1, sy || 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    zastavky.forEach(([p, b]) => gr.addColorStop(p, b));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); g.restore();
  }
  /* kolik světla z lamp dopadá na zem v místě x (0–1): obrubník a středová čára jsou vidět jen pod lampou */
  const osvit = x => { let s = 0; for (const l of SVITIDLA) { const d = (x - l) / 165; s += Math.exp(-d * d); } return Math.min(1, s); };

  /* ---------- scéna ---------- */
  function pozadi(g) {
    const nebe = g.createLinearGradient(0, 0, 0, ZEM);
    nebe.addColorStop(0, '#030509'); nebe.addColorStop(0.55, '#05080f'); nebe.addColorStop(1, '#0a0f1b');
    g.fillStyle = nebe; g.fillRect(0, 0, W, ZEM);
    g.fillStyle = '#080b13'; g.fillRect(0, ZEM, W, SILNICE[0] - ZEM);                   /* chodník pod lampami */
    const asfalt = g.createLinearGradient(0, SILNICE[0], 0, SILNICE[1]);
    asfalt.addColorStop(0, '#05070d'); asfalt.addColorStop(1, '#04060a');
    g.fillStyle = asfalt; g.fillRect(0, SILNICE[0], W, SILNICE[1] - SILNICE[0]);
    g.fillStyle = '#030509'; g.fillRect(0, SILNICE[1], W, H - SILNICE[1]);              /* bližší chodník */
  }
  /* stožáry a hlavy lamp bez světla (stejná lampa jako na titulu); světlo kreslí svetloLamp měkčeji než Svetlo.lampa */
  function stozary(g) { SVITIDLA.forEach(x => Svetlo.lampa(g, x + PATA, ZEM, VYSKA, 0, { bezSvetla: true })); }
  /* světlo, které lampy vrhají do vzduchu a na ulici (jen ve vrstvě světla, takže je úměrné výkonu) */
  function svetloUlice(g) {
    g.globalCompositeOperation = 'lighter';
    SVITIDLA.forEach(x => kruh(g, x, LY + 150, 430, [[0, rgba(TEPLA, 0.07)], [0.45, rgba(TEPLA, 0.026)], [1, rgba(TEPLA, 0)]], 1, 0.72));   /* opar */
    /* kužely: lichoběžník od svítidla k zemi, rozmazaný, aby se sousední měkce slily */
    const k = platno(), q = k.getContext('2d');
    q.globalCompositeOperation = 'lighter';
    SVITIDLA.forEach(x => {
      const gr = q.createLinearGradient(0, LY, 0, ZEM);
      gr.addColorStop(0, rgba(JADRO, 0.5)); gr.addColorStop(0.16, rgba(TEPLA, 0.27)); gr.addColorStop(0.6, rgba(TEPLA, 0.12)); gr.addColorStop(1, rgba(TEPLA, 0.075));
      q.fillStyle = gr; q.beginPath();
      q.moveTo(x - 12, LY); q.lineTo(x + 12, LY); q.lineTo(x + 0.64 * VYSKA, ZEM); q.lineTo(x - 0.64 * VYSKA, ZEM); q.closePath(); q.fill();
    });
    g.save(); g.filter = 'blur(11px)'; g.drawImage(k, 0, 0); g.restore();
    SVITIDLA.forEach(x => {                                                                 /* kaluž světla na chodníku a na kraji silnice */
      kruh(g, x, ZEM + 6, 0.95 * VYSKA, [[0, rgba(JADRO, 0.55)], [0.4, rgba(TEPLA, 0.24)], [1, rgba(TEPLA, 0)]], 1, 0.12);
    });
    const pas = g.createLinearGradient(0, 0, W, 0);
    for (let x = 0; x <= W; x += 24) pas.addColorStop(x / W, rgba(JADRO, osvit(x)));
    g.fillStyle = pas;
    g.globalAlpha = 0.24; g.fillRect(0, SILNICE[0] - 2, W, 2);                            /* hrana obrubníku */
    g.globalAlpha = 0.16; for (let x = -40; x < W; x += 150) g.fillRect(x, STREDOVA, 76, 3);  /* přerušovaná čára */
    g.globalAlpha = 0.05; g.fillRect(0, SILNICE[1], W, 2);                                /* bližší obrubník */
    g.globalAlpha = 1;
    g.save(); g.beginPath(); g.rect(0, SILNICE[0], W, SILNICE[1] - SILNICE[0]); g.clip();   /* mokrý asfalt: svislý odlesk pod každým svítidlem */
    SVITIDLA.forEach(x => {
      kruh(g, x, SILNICE[0] - 6, 104, [[0, rgba(JADRO, 0.55)], [0.3, rgba(TEPLA, 0.22)], [1, rgba(TEPLA, 0)]], 0.075, 1);
      kruh(g, x, SILNICE[0], 110, [[0, rgba(TEPLA, 0.16)], [0.5, rgba(TEPLA, 0.05)], [1, rgba(TEPLA, 0)]], 0.4, 1);
      kruh(g, x, SILNICE[0], 260, [[0, rgba(TEPLA, 0.1)], [0.5, rgba(TEPLA, 0.03)], [1, rgba(TEPLA, 0)]], 0.8, 0.36);
    });
    g.restore();
  }
  /* čočka, záře kolem svítidla a hrana stožáru přivrácená ke světlu: kreslí se přes stožáry */
  function svetloLamp(g) {
    const s = VYSKA / 668;
    g.globalCompositeOperation = 'lighter';
    SVITIDLA.forEach(lx => {
      const x = lx + PATA;
      g.strokeStyle = rgba(TEPLA, 0.3); g.lineWidth = Math.max(1, 3 * s); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - 6 * s, ZEM - 4 * s); g.lineTo(x - 6 * s, ZEM - 582 * s);
      g.bezierCurveTo(x - 6 * s, ZEM - 654 * s, x - 58 * s, ZEM - 678 * s, x - 130 * s, ZEM - 678 * s); g.lineTo(x - 218 * s, ZEM - 678 * s); g.stroke();
      g.fillStyle = rgba(JADRO, 0.95); g.beginPath(); g.ellipse(lx, LY, 36 * s, Math.max(1.5, 6 * s), 0, 0, 6.2832); g.fill();
      Svetlo.zar(g, lx, LY, 0.42 * VYSKA, 0.62);
    });
  }

  /* Světlo se sčítá ('lighter') a je úměrné výkonu, takže se kreslí jen jednou: základ = obloha a zhasnuté lampy,
     světlo = scéna při 100 % mínus zhasnutá scéna (rozdíl zachová stožáry, které zakrývají světlo sousedních lamp).
     Snímek pak = základ + jas × světlo + auta: dvě kopie plátna a pár obrázků aut, 60 snímků za vteřinu i na slabším notebooku. */
  let vrstvy = null;
  function pripravVrstvy() {
    const zaklad = platno(), svetlo = platno(), tma = platno(), maska = platno();
    const gz = zaklad.getContext('2d'), gs = svetlo.getContext('2d'), gt = tma.getContext('2d');
    pozadi(gz); stozary(gz);
    gs.fillStyle = '#000'; gs.fillRect(0, 0, W, H); svetloUlice(gs); gs.globalCompositeOperation = 'source-over'; stozary(gs); svetloLamp(gs);
    gt.fillStyle = '#000'; gt.fillRect(0, 0, W, H); stozary(gt);
    gs.globalCompositeOperation = 'difference'; gs.drawImage(tma, 0, 0); gs.globalCompositeOperation = 'source-over';
    return { zaklad, svetlo, maska, gm: maska.getContext('2d'), auta: [svetlomet(1), svetlomet(-1)] };
  }

  /* auto z boku jen jako světla: přední s krátkým kuželem na silnici, zadní tlumené, pod oběma odlesk na mokrém asfaltu */
  function svetlomet(smer) {
    const w = 860, v = 170, ox = smer > 0 ? 580 : 280, oy = 62, ZAD = 150, zx = ox - smer * ZAD;
    const k = document.createElement('canvas'); k.width = w; k.height = v;
    const q = k.getContext('2d'); q.globalCompositeOperation = 'lighter';
    const kg = q.createLinearGradient(ox, 0, ox + smer * 230, 0);                         /* krátký kužel potkávacího světla dopředu a dolů */
    kg.addColorStop(0, rgba(JADRO, 0.62)); kg.addColorStop(0.35, rgba(TEPLA, 0.26)); kg.addColorStop(1, rgba(TEPLA, 0));
    q.filter = 'blur(4px)'; q.fillStyle = kg;
    q.beginPath(); q.moveTo(ox, oy - 4); q.lineTo(ox + smer * 230, oy + 6); q.lineTo(ox + smer * 230, oy + 30); q.lineTo(ox, oy + 5); q.closePath(); q.fill();
    q.filter = 'none';
    kruh(q, ox + smer * 160, oy + 30, 170, [[0, rgba(JADRO, 0.24)], [0.5, rgba(TEPLA, 0.07)], [1, rgba(TEPLA, 0)]], 1, 0.07);   /* světlo na silnici */
    kruh(q, ox, oy, 90, [[0, rgba(JADRO, 0.4)], [1, rgba(JADRO, 0)]], 1, 0.035);          /* vodorovný odlesk */
    kruh(q, ox, oy, 46, [[0, rgba(JADRO, 0.9)], [0.14, rgba(TEPLA, 0.4)], [0.5, rgba(TEPLA, 0.07)], [1, rgba(TEPLA, 0)]]);
    kruh(q, ox, oy, 8, [[0, rgba(JADRO, 1)], [0.6, rgba(JADRO, 0.95)], [1, rgba(JADRO, 0)]]);
    kruh(q, ox, oy + 34, 64, [[0, rgba(JADRO, 0.26)], [0.4, rgba(TEPLA, 0.08)], [1, rgba(TEPLA, 0)]], 0.16, 1);   /* odlesk na asfaltu */
    kruh(q, zx, oy + 2, 26, [[0, rgba(TEPLA, 0.55)], [0.35, rgba(TEPLA, 0.13)], [1, rgba(TEPLA, 0)]]);           /* zadní světlo */
    kruh(q, zx, oy + 2, 5, [[0, rgba(JADRO, 0.85)], [1, rgba(TEPLA, 0)]]);
    kruh(q, zx, oy + 32, 40, [[0, rgba(TEPLA, 0.12)], [1, rgba(TEPLA, 0)]], 0.16, 1);
    return { k, ox, oy, w, v };
  }

  /* ---------- provoz: kolik aut za hodinu, tolik aut za vteřinu (krát NA_VTERINU), sdílený se snímkem 03 ---------- */
  const NA_VTERINU = 0.0032;
  let semeno = 7;                                                         /* pevná náhoda: stejný obraz při každém načtení */
  const nahoda = () => { semeno = (semeno + 0x6D2B79F5) | 0; let t = semeno; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const provoz = {
    auta: [], zasoba: [0.4, 0.9], prah: [1, 1], aut: 0,
    /* posun o dt sekund při intenzitě aut za hodinu; mezery mezi auty kolísají jen málo, aby hustota odpovídala datům.
       zrychleni (nepovinné, ≥ 1) = časosběr: auta jedou rychleji a přijíždějí častěji, hustota na silnici zůstává podle dat */
    tik(dt, aut, zrychleni) {
      this.aut = aut;
      if (dt <= 0) return;
      const f = zrychleni || 1;
      for (let i = 0; i < 2; i++) {
        const p = PRUHY[i], r = aut * NA_VTERINU / 2 * f;
        this.zasoba[i] += r * dt;
        while (this.zasoba[i] >= this.prah[i]) {
          this.zasoba[i] -= this.prah[i]; this.prah[i] = 0.55 + 0.9 * nahoda();
          const v = p.smer * p.v * (0.92 + 0.16 * nahoda());
          this.auta.push({ pruh: i, x: (p.smer > 0 ? -300 : W + 300) + v * f * this.zasoba[i] / Math.max(1e-6, r), v });
        }
      }
      for (const a of this.auta) a.x += a.v * f * dt;
      this.auta = this.auta.filter(a => a.x > -320 && a.x < W + 320);
    },
    /* ustálený provoz pro danou intenzitu (bez čekání, než auta dojedou do obrazu) */
    naplnit(aut) { this.auta = []; for (let i = 0; i < 150; i++) this.tik(1 / 30, aut); }
  };
  function kresliAuta(g, v) {
    if (!provoz.auta.length) return;
    g.save(); g.beginPath(); g.rect(0, 0, W, SILNICE[1] + 2); g.clip();     /* světlo aut zůstane na silnici */
    g.globalCompositeOperation = 'lighter';
    for (const a of provoz.auta) {
      const p = PRUHY[a.pruh], sp = v.auta[a.pruh], m = p.m;
      g.globalAlpha = p.a;
      g.drawImage(sp.k, a.x - sp.ox * m, p.y - sp.oy * m, sp.w * m, sp.v * m);
    }
    g.restore();
  }

  /* celá scéna: jas lamp 0–1 (1 = 100 % výkonu); svitidla = nepovinný jas každé lampy zvlášť (rozsvěcení při příchodu) */
  function kresli(g, jas, svitidla) {
    const v = vrstvy || (vrstvy = pripravVrstvy());
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(v.zaklad, 0, 0);
    jas = omez(jas);
    const [y0, vy] = PAS;
    if (svitidla && jas > 0.002) {                                        /* světlo projde maskou: mezi lampami se jas mění plynule */
      const m = v.gm;
      m.globalCompositeOperation = 'copy'; m.drawImage(v.svetlo, 0, y0, W, vy, 0, y0, W, vy);
      m.globalCompositeOperation = 'destination-in';
      const gr = m.createLinearGradient(0, 0, W, 0);
      SVITIDLA.forEach((x, i) => gr.addColorStop(x / W, 'rgba(0,0,0,' + omez(svitidla[i]).toFixed(3) + ')'));
      m.fillStyle = gr; m.fillRect(0, y0, W, vy);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = jas; g.drawImage(v.maska, 0, y0, W, vy, 0, y0, W, vy);
    } else if (jas > 0.002) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = jas; g.drawImage(v.svetlo, 0, y0, W, vy, 0, y0, W, vy); }
    g.globalAlpha = 1;
    kresliAuta(g, v);
    g.globalCompositeOperation = 'source-over';
  }

  /* ---------- data: 17. listopadu (vysoká intenzita), typický pracovní den ---------- */
  const ulice = window.DATA && DATA.ulice && DATA.ulice.find(u => u.profil_id === 550);
  const AUT = ulice ? ulice.aut_za_hodinu : new Array(24).fill(0);
  const ROZPIS = ulice ? Pravidla.rozpisPlan(AUT, ulice.pruhu) : Pravidla.rozpisPlan(AUT, 2, 2);
  const H0 = 17;                                                          /* hodiny začínají v pět odpoledne */
  let H1 = 22;                                                            /* a stojí v hodině, kdy plán poprvé ubere */
  for (let h = H0; h < 24; h++) if (ROZPIS[h] < 100) { H1 = h; break; }
  const autV = h => { const a = Math.floor(h), u = h - a; return Svetlo.mezi(AUT[((a % 24) + 24) % 24], AUT[(((a + 1) % 24) + 24) % 24], u); };
  const AUT_KONEC = Math.round(autV(H1));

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

  /* kresli(g, jas, svitidla): scéna s auty ze sdíleného provozu; provoz.tik(dt, aut) posune auta, provoz.naplnit(aut) ustálí;
     AUT_KONEC = aut za hodinu tam, kde hodiny stojí (klidový stav snímku 03) */
  window.S02 = { kresli, provoz, AUT_KONEC, UBRAT, POMALU, tma: { hodnota: tmaHodnota, nastav: tmaNastav, get je() { return tma.je; } } };

  /* ---------- snímek 02 ---------- */
  const s = document.getElementById('s-problem');
  if (!s) return;
  const c = s.querySelector('.p2-platno'), g = c.getContext('2d');
  const vrstva = s.querySelector('.p2-tma'), casEl = s.querySelector('.p2-cas'), autEl = s.querySelector('.p2-aut');
  const konecEl = s.querySelector('.p2-konec'), umiEl = s.querySelector('.p2-umi span');

  const ROZSVIT = [0.6, 0.13, 0.55];                                      /* příchod: první lampa po 0,6 s, další o 0,13 s později, náběh 0,55 s */
  const UKAZKA = [0.3, 0.5, 0.3, 0.6];                                    /* krok 1: čekání, dolů na 50 %, chvíle na 50 %, zpět na 100 % (1,4 s) */
  const CEKAT = 0.55, BEH = 4.0, VETA = 0.3;                              /* krok 2: hodiny chvíli stojí, pak běží H0 → H1, věta naskočí po zastavení */
  const PRECHOD = 0.6;                                                    /* s, dojezd světla při předčasném mezerníku */
  const hodLadeni = Svetlo.ladeni('hodina'), vykLadeni = Svetlo.ladeni('vykon');
  const normHod = h => Math.max(H0, Math.min(H1, h < 12 ? h + 24 : h));

  function jasUkazka(t) {                                                 /* 100 → 50 → 100 % */
    const [a, b, c2, d] = UKAZKA;
    if (t < a) return 1;
    if (t < a + b) return Svetlo.mezi(1, 0.5, Svetlo.hladce((t - a) / b));
    if (t < a + b + c2) return 0.5;
    return Svetlo.mezi(0.5, 1, Svetlo.hladce((t - a - b - c2) / d));
  }
  function hodina(t) {
    if (typeof hodLadeni === 'number') return normHod(hodLadeni);
    if (hned || Svetlo.REDUKCE) return H1;
    return H0 + (H1 - H0) * Svetlo.hladce((t - CEKAT) / BEH);
  }
  /* časosběr provozu: auta zrychlí s hodinami (hodin za vteřinu × 0,8), aby silnice řídla současně s počitadlem */
  function zrychleni(t) {
    if (hned || Svetlo.REDUKCE || typeof hodLadeni === 'number') return 1;
    const u = (t - CEKAT) / BEH;
    return u <= 0 || u >= 1 ? 1 : 1 + 0.8 * (H1 - H0) / BEH * 6 * u * (1 - u);
  }

  let k = 0, tk = performance.now(), hned = true, jas = 1, jasOd = 1, prichod = null;
  let minTma = -1, minCas = '', minAut = '', minUmi = -1, minKonec = null;

  function snimek(_, dt) {
    const ted = performance.now(), t = (ted - tk) / 1000;
    const v = tmaHodnota(ted);
    if (Math.abs(v - minTma) > 0.00005) { vrstva.style.opacity = v.toFixed(4); minTma = v; }

    let cil = 1, h = null, aut = AUT[H0], f = 1;
    if (k === 1) cil = typeof vykLadeni === 'number' ? vykLadeni / 100 : hned ? 1 : Svetlo.REDUKCE ? (t < 1.4 ? 0.5 : 1) : jasUkazka(t);
    else if (k === 2) { h = hodina(t); aut = autV(h); f = zrychleni(t); }
    /* mezerník uprostřed animace: světlo do nového kroku doplyne, neskočí */
    jas = (hned || Svetlo.REDUKCE || t >= PRECHOD) ? cil : Svetlo.mezi(jasOd, cil, Svetlo.hladce(t / PRECHOD));

    let svitidla = null;                                                   /* příchod: lampy se rozsvítí jedna po druhé */
    if (prichod !== null) {
      const tp = (ted - prichod) / 1000;
      svitidla = SVITIDLA.map((_, i) => { const u = omez((tp - ROZSVIT[0] - i * ROZSVIT[1]) / ROZSVIT[2]); return 1 - Math.pow(1 - u, 3); });
      if (svitidla[LAMP - 1] >= 1) { prichod = null; svitidla = null; }
    }
    provoz.tik(Svetlo.REDUKCE ? 0 : (dt || 0), aut, f);
    kresli(g, jas, svitidla);

    const umi = Math.round((0.4 + 0.6 * jas) * 100) / 100;                 /* „Umí tlumit.“ ztlumí s lampami */
    if (umi !== minUmi) { umiEl.style.opacity = umi; minUmi = umi; }
    if (h !== null) {
      const krok5 = Math.floor(h * 12 + 1e-6) / 12;                        /* hodiny a počitadlo skáčou po pěti minutách */
      const txt = Svetlo.cas(krok5), a = String(Math.round(autV(krok5)));
      if (txt !== minCas) { casEl.textContent = txt; minCas = txt; }
      if (a !== minAut) { autEl.textContent = a; minAut = a; }
    }
    const konec = k === 2 && h >= H1 - 1e-6 && (hned || Svetlo.REDUKCE || typeof hodLadeni === 'number' || t >= CEKAT + BEH + VETA);
    if (konec !== minKonec) { konecEl.classList.toggle('ukaz', konec); minKonec = konec; }
  }

  s.addEventListener('krok', e => {
    const nove = e.detail.k;
    hned = !!e.detail.hned || nove < k;                                  /* zpět = rovnou konečný stav kroku */
    if (e.detail.hned || Svetlo.REDUKCE) {                                /* skok adresou, návrat ze snímku 03 nebo bez pohybu: provoz rovnou odpovídá kroku */
      const cil = nove === 2 ? AUT_KONEC : AUT[H0];
      if (!provoz.auta.length || Math.abs(provoz.aut - cil) > 60) provoz.naplnit(cil);
    }
    k = nove; tk = performance.now(); jasOd = jas;
    snimek(0, 0);
  });
  s.addEventListener('vstup', e => {
    if (e.detail.dopredu) { prichod = Svetlo.REDUKCE ? null : performance.now(); provoz.naplnit(AUT[H0]); }
    if (e.detail.dopredu || !tma.je) tmaNastav(UBRAT, POMALU, false, 0);   /* vstup zepředu: ztmavení začíná od nuly */
    minTma = -1; snimek(0, 0);
  });
  s.addEventListener('tisk', () => { vrstva.style.opacity = 0; kresli(g, 1, null); });
  Svetlo.smycka(s, snimek);
  provoz.naplnit(AUT[H0]);
  kresli(g, 1, null);
})();
