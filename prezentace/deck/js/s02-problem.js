/* 02 · problém: noční ulice z boku přes celou šířku plátna. Šest lamp (Svetlo.lampa) na jedné linii země, pod nimi pás
   mokrého asfaltu s odlesky lamp a auta (v režimu rt světla a silueta auta z renderu, ve 2D jen dvojice světel).
   Krok 0: lampy se při příchodu rozsvítí jedna po druhé · krok 1: předvedou tlumení 100 → 50 → 100 % (asi 3 s, na 50 % drží 1,2 s)
   · krok 2: hodiny běží 17:00 → 22:00 (asi 4 s) a stojí. Aut za hodinu ubývá podle senzoru na 17. listopadu
   (DATA.ulice, pracovní den, mezi hodinami lineárně), auta na silnici řídnou, lampy zůstávají na 100 %:
   plán (Pravidla.rozpisPlan) ubírá až v hodině, kde hodiny zastaví.
   Trik: od vstupu celý snímek lineárně tmavne (černá vrstva 0 → 0,25 za 10 s; scénář dává snímku asi 20 s, takže na
   „Všimli jste si?“ je ztmaveno o celou čtvrtinu), snímek 03 na stejnou hodnotu navazuje.
   Krok 2: hodiny studeně a největší, aut za hodinu teple (skutečný provoz), lampy 100 % menší a studeně (výkon podle plánu),
   pointa „Plán ubere až teď.“ velká; vypnutí ?s3=0 (dřívější sazba, třída s3-hier se nepřidá).
   Scénu, provoz a ztmavení sdílí se snímkem 03 přes window.S02.
   Režim „rt“: když je k dispozici media/ulice/ulice-data.js (window.ULICE_DATA, zdroj.cycles === true), je ulice jedna scéna
   spočítaná sledováním paprsků v Blenderu (Cycles) a rozložená na vrstvy světla: noc bez lamp, každá lampa zvlášť, světla
   jednoho auta v každém pruhu. Prohlížeč je ve WebGL2 skládá v lineárním světle: lin = noc + Σ výkon_i × lampa_i + auta,
   pak jedna filmová křivka. 50 % výkonu je tedy opravdu polovina fotonů. Bez WebGL2 nebo bez dat zůstává režim „2d“ (kreslení níže).
   S02.rezim ('rt' | '2d'), S02.pripraveno (Promise s režimem), událost window 'ulice-pripravena' {detail: {rezim}}, <html data-ulice>.
   Ladění: ?ubrat=25 (pevné ztmavení v %), ?hodina=19.5 (stav kroku 2), ?vykon=50 (stav kroku 1),
   ?ulice=2d|rt|zkouska|gen (vynutí režim; rt = data bez ohledu na zdroj, zkouska = media/ulice/ulice-data-zkouska.js,
   gen = zkušební vrstvy vyrobené ze 2D kresby), ?lampy=1,0.5,0,1,1,1 (pevný výkon každé lampy), ?prichod=1.0 (příchod
   zastavený tolik sekund po vstupu), ?auta=0 (bez aut), ?aut=851 (pevná hustota aut za hodinu), ?expozice=1.3,
   ?maska=0 (auta bez siluety, jen světla), ?maska=0.7 (síla siluety 0–1, výchozí 1), ?maska=zk (zkušební silueta
   nakreslená v JS místo masky z dat).
   Silueta auta (jen rt s cílem 16F): když má ULICE_DATA.auta[k].maska = {src} (šedá WebP, stejný rozměr jako světlo auta,
   hodnota/255 = lineární krytí), před přičtením světla auta se scéna za autem násobí (1 − krytí): tmavá karoserie
   s poloprůhlednými okny. Nejdřív celý zadní pruh, pak přední, takže bližší auto zakryje světlo vzdálenějšího.
   Bez masky (nebo když se nenačte) je skládání přesně jako dřív. S02._rt.maska = true, když se používá maska z dat. */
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
  const ODSTUP = 262;                                                     /* px mezi předky aut v jednom pruhu (auto 169 px + asi 2,4 m) */
  let OKRAJ = 320;                                                  /* auto zmizí tak daleko za okrajem; širší světla v režimu rt okraj zvětší */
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
          this.auta.push({ pruh: i, x: (p.smer > 0 ? 20 - OKRAJ : W + OKRAJ - 20) + v * f * this.zasoba[i] / Math.max(1e-6, r), v });
        }
      }
      for (const a of this.auta) a.x += a.v * f * dt;
      /* auta mají karoserii: rychlejší auto nesmí projet autem před sebou. V pruhu (pole má auta od nejstaršího, tedy
         od toho nejdál vpředu) se každé auto drží aspoň ODSTUP za tím před sebou a převezme jeho rychlost. */
      for (let i = 0; i < 2; i++) {
        const smer = PRUHY[i].smer; let vpredu = null;
        for (const a of this.auta) {
          if (a.pruh !== i) continue;
          if (vpredu) { const mez = vpredu.x - smer * ODSTUP; if ((a.x - mez) * smer > 0) { a.x = mez; a.v = vpredu.v; } }
          vpredu = a;
        }
      }
      this.auta = this.auta.filter(a => a.v > 0 ? a.x < W + OKRAJ : a.x > -OKRAJ);   /* zmizí až za okrajem, kam jede */
    },
    /* ustálený provoz pro danou intenzitu (bez čekání, než auta dojedou do obrazu) */
    naplnit(aut) {
      this.auta = []; for (let i = 0; i < 150; i++) this.tik(1 / 30, aut);
      /* řídký provoz: stojící obraz (omezený pohyb, tisk, skok adresou) nemá začínat prázdnou silnicí */
      for (let i = 0; i < 900 && aut > 0 && !this.auta.some(a => a.x > 240 && a.x < W - 240); i++) this.tik(1 / 30, aut);
    }
  };
  const bezAut = Svetlo.ladeni('auta') === 0;
  function kresliAuta(g, v) {
    if (!provoz.auta.length || bezAut) return;
    g.save(); g.beginPath(); g.rect(0, 0, W, SILNICE[1] + 2); g.clip();     /* světlo aut zůstane na silnici */
    g.globalCompositeOperation = 'lighter';
    for (const a of provoz.auta) {
      const p = PRUHY[a.pruh], sp = v.auta[a.pruh], m = p.m;
      g.globalAlpha = p.a;
      g.drawImage(sp.k, a.x - sp.ox * m, p.y - sp.oy * m, sp.w * m, sp.v * m);
    }
    g.restore();
  }

  /* celá scéna: jas lamp 0–1 (1 = 100 % výkonu); svitidla = nepovinný jas každé lampy zvlášť (rozsvěcení při příchodu).
     V režimu rt ji složí kresliRT ze spočítaných vrstev; když to nejde, kreslí se jako dřív (kresli2D). */
  function kresli(g, jas, svitidla) {
    if (rt.rezim === 'rt' && kresliRT(g, jas, svitidla)) return;
    kresli2D(g, jas, svitidla);
  }
  function kresli2D(g, jas, svitidla) {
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

  /* ---------- režim rt: živé přesvícení scény spočítané sledováním paprsků ----------
     Data (window.ULICE_DATA z media/ulice/ulice-data.js): obrázky 1920 × 1080, 8 bitů, lineární světlo = max × texel^gama
     (1,0 = referenční bílá). Vrstva lampy i obsahuje všechno, co lampa i do scény přidá (svítidlo, kužel v mlze, kaluž,
     odlesky na mokrém asfaltu). Světlo se sčítá lineárně, takže každý výkon lamp je správné přesvícení téže scény.
     Průchod 1 (do RGBA16F): lin = noc + Σ úroveň_i × lampa_i. Průchod 2: auta jako sčítané obdélníky (ONE, ONE) ve stejném
     lineárním světle. Průchod 3: filmová křivka, kódování sRGB, prolnutí s barvou stránky, pevný (nehybný) dither.
     Programy, cíl 16F i textury vznikají jednou; za snímek jen pár uniform a 3 + počet aut kreslení. */
  const parametry = new URLSearchParams(location.search);
  const parUlice = (parametry.get('ulice') || '').toLowerCase();
  const expLadeni = Svetlo.ladeni('expozice');
  const DATA_JS = 'media/ulice/ulice-data.js', ZKOUSKA_JS = 'media/ulice/ulice-data-zkouska.js';
  const rt = { rezim: '2d', data: null, obrazy: null, gl: null, platno: null, chyba: '', urovne: new Float32Array(6) };
  let pripraveno = null, sprity2D = null;
  /* ?maska=0 vypne siluety, ?maska=0.7 = síla, ?maska=zk = zkušební silueta z JS (seznam/řetězec čte URLSearchParams přímo) */
  const parMaska = (parametry.get('maska') || '').trim().toLowerCase();
  const MASKA_ZK = parMaska === 'zk';
  const MASKA_SILA = (() => { if (!parMaska || MASKA_ZK) return 1; const v = parseFloat(parMaska); return Number.isFinite(v) ? omez(v) : 1; })();

  /* zkušební silueta auta (jen pro vývoj, ?maska=zk) do plátna stejného rozměru jako světlo auta. Stejná projekce jako render:
     x = 39,374 × X, y = −37 × Z − 13,467 × Y (kamera 20° shora). Auto 4,4 × 1,8 m, světla ve výšce 0,65 m v rozích:
     přední v (ox, oy) uprostřed šířky, zadní 173 px proti směru jízdy. Bok bližší strany (Y = −0,9) + střecha a kapota
     viditelné shora (horní hrana posunutá o šířku auta, 24 px), kola jen na bližší straně, boční okna s krytím 0,55. */
  function maskaZkouska(a) {
    const w = Math.round(+a.w), h = Math.round(+a.h), c = document.createElement('canvas'); c.width = w; c.height = h;
    const q = c.getContext('2d'), SX = 39.374, SZ = 37, BOK = 13.467 * 0.9, SIRKA = 13.467 * 1.8;
    const P = (X, Z, nahoru) => [X * SX, BOK - SZ * (Z - 0.65) - (nahoru ? SIRKA : 0)];
    const mnohouhelnik = (body, nahoru) => { q.beginPath(); body.forEach(([X, Z], i) => { const [x, y] = P(X, Z, nahoru); if (i) q.lineTo(x, y); else q.moveTo(x, y); }); q.closePath(); q.fill(); };
    q.fillStyle = '#000'; q.fillRect(0, 0, w, h);
    q.save(); q.translate(+a.ox, +a.oy); q.scale(+a.smer < 0 ? -1 : 1, 1);   /* dopředu = +X, přední světla v X = 0 */
    q.fillStyle = '#fff';
    /* horní obrys bokem (zepředu dozadu), posunutý nahoru o šířku auta, pak spodní obrys bližšího boku zpět dopředu */
    const HORNI = [[0.06, 0.62], [0.03, 0.86], [-0.3, 0.98], [-1.3, 1.03], [-1.98, 1.42], [-3.2, 1.43], [-3.78, 1.06], [-4.36, 1.0], [-4.41, 0.84]];
    const SPODNI = [[-4.42, 0.36], [-4.3, 0.24], [0.0, 0.24], [0.07, 0.36]];
    q.beginPath();
    HORNI.forEach(([X, Z], i) => { const [x, y] = P(X, Z, true); if (i) q.lineTo(x, y); else q.moveTo(x, y); });
    SPODNI.forEach(([X, Z]) => { const [x, y] = P(X, Z, false); q.lineTo(x, y); });
    q.closePath(); q.fill();
    mnohouhelnik(HORNI.concat(SPODNI), false);                            /* bližší bok celý (vyplní záhyby mezi oběma obrysy) */
    [-0.86, -3.55].forEach(X => { const [x, y] = P(X, 0.32, false); q.beginPath(); q.arc(x, y, 0.32 * SZ, 0, 6.2832); q.fill(); });   /* kola */
    q.fillStyle = 'rgb(140,140,140)';                                     /* boční okna: 140/255 ≈ 0,55 */
    mnohouhelnik([[-1.42, 1.06], [-1.98, 1.37], [-2.56, 1.37], [-2.56, 1.06]], false);
    mnohouhelnik([[-2.66, 1.06], [-2.66, 1.37], [-3.16, 1.37], [-3.66, 1.06]], false);
    q.restore();
    return c;
  }
  /* obdélník, kde je maska nenulová (+2 px), aby se silueta kreslila jen tam; null = maska je prázdná */
  function obrysMasky(zdroj, w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(zdroj, 0, 0);
    const d = q.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) if (d[j] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    return [Math.max(0, x0 - 2), Math.max(0, y0 - 2), Math.min(w, x1 + 3), Math.min(h, y1 + 3)];
  }
  /* masky aut ke každému autu z dat (stejné pořadí jako d.auta): {obr, bb, zk} nebo null; chybná maska = null, bez chyby */
  async function nactiMasky(d) {
    const da = Array.isArray(d.auta) ? d.auta : [];
    if (MASKA_SILA <= 0) return da.map(() => null);
    return Promise.all(da.map(async a => {
      try {
        if (!a || !(+a.w > 0) || !(+a.h > 0)) return null;
        const w = Math.round(+a.w), h = Math.round(+a.h);
        let obr;
        if (MASKA_ZK) obr = maskaZkouska(a);
        else {
          const src = a.maska && a.maska.src;
          if (typeof src !== 'string' || !/^data:image\//.test(src)) return null;
          obr = await obrazek(src);
          if (obr.naturalWidth !== w || obr.naturalHeight !== h) return null;
        }
        const bb = obrysMasky(obr, w, h);
        return bb ? { obr, bb, zk: MASKA_ZK } : null;
      } catch (e) { return null; }
    }));
  }

  function nactiSkript(src) {
    return new Promise(ok => {
      const el = document.createElement('script'); el.src = src;
      el.onload = () => ok(window.ULICE_DATA || null); el.onerror = () => ok(null);
      document.head.appendChild(el);
    });
  }
  const platnaData = d => d && d.w === W && d.h === H && d.zaklad && d.zaklad.src && Array.isArray(d.lampy) && d.lampy.length === LAMP
    && d.lampy.every(l => l && l.src && l.max > 0) && d.zaklad.max >= 0;
  async function obrazek(src) {
    if (typeof src !== 'string') return src;                              /* plátno ze zkušebního generátoru */
    const im = new Image(); im.src = src; await im.decode(); return im;
  }

  /* zkušební data bez renderu (?ulice=gen nebo když chybí zkušební soubor): vrstvy ze 2D kresby, světlo rozdělené mezi
     lampy lineárními váhami podle x (součet vah = 1), gama 2,2; slouží jen k vývoji skladače, zdroj.cycles = false */
  function genData() {
    const v = vrstvy || (vrstvy = pripravVrstvy()), G = 2.2;
    const sd = v.svetlo.getContext('2d').getImageData(0, 0, W, H).data;
    const lampy = SVITIDLA.map((_, i) => {
      const c = platno(), q = c.getContext('2d'), im = q.createImageData(W, H), d = im.data, vaha = new Float32Array(W);
      for (let x = 0; x < W; x++) { const t = Math.max(0, Math.min(LAMP - 1, (x - X0) / ROZESTUP)); vaha[x] = Math.pow(Math.max(0, 1 - Math.abs(t - i)), 1 / G); }
      for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j += 4) {
        const w = vaha[x]; d[j] = sd[j] * w; d[j + 1] = sd[j + 1] * w; d[j + 2] = sd[j + 2] * w; d[j + 3] = 255;
      }
      q.putImageData(im, 0, 0); return { src: c, max: 1 };
    });
    const auta = PRUHY.map(p => {
      const sp = svetlomet(p.smer), c = document.createElement('canvas'); c.width = sp.w; c.height = sp.v;
      const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, sp.w, sp.v); q.drawImage(sp.k, 0, 0);
      return { smer: p.smer, src: c, max: 1, w: sp.w, h: sp.v, ox: sp.ox, oy: sp.oy, y: p.y, m: p.m, a: p.a };
    });
    return { verze: 1, w: W, h: H, gama: G, koncept: true, zaklad: { src: v.zaklad, max: 1 }, lampy, auta, silnice: SILNICE.slice(), zdroj: { cycles: false } };
  }

  const VS_PLNY = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const TON = `
uniform float u_exp;
vec3 ton(vec3 c) {
  vec3 x = max(c, 0.0) * u_exp;
  vec3 f = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  vec3 s = vec3(3.0, 5.0, 9.0) / 255.0;
  /* kódování pro displej sRGB (v polotónech prakticky gama 2,2; u nuly lineární úsek, takže noc nad ulicí zůstane barvou stránky) */
  vec3 e = mix(12.92 * f, 1.055 * pow(f, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), f));
  vec3 o = s + (1.0 - s) * e;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  return o + (n - 0.5) / 255.0;
}`;
  const FS_SOUCET = ton => `#version 300 es
precision highp float;
uniform sampler2D u_t0, u_t1, u_t2, u_t3, u_t4, u_t5, u_t6;
uniform float u_ur[6];
uniform float u_max[7];
uniform float u_gama;
out vec4 o;
${ton ? TON : ''}
vec3 vr(sampler2D t, float m, ivec2 p) { return m * pow(texelFetch(t, p, 0).rgb, vec3(u_gama)); }
void main() {
  ivec2 p = ivec2(int(gl_FragCoord.x), ${H - 1} - int(gl_FragCoord.y));
  vec3 c = vr(u_t0, u_max[0], p);
  if (u_ur[0] > 0.0) c += u_ur[0] * vr(u_t1, u_max[1], p);
  if (u_ur[1] > 0.0) c += u_ur[1] * vr(u_t2, u_max[2], p);
  if (u_ur[2] > 0.0) c += u_ur[2] * vr(u_t3, u_max[3], p);
  if (u_ur[3] > 0.0) c += u_ur[3] * vr(u_t4, u_max[4], p);
  if (u_ur[4] > 0.0) c += u_ur[4] * vr(u_t5, u_max[5], p);
  if (u_ur[5] > 0.0) c += u_ur[5] * vr(u_t6, u_max[6], p);
  o = vec4(${ton ? 'ton(c)' : 'c'}, 1.0);
}`;
  const FS_TON = `#version 300 es
precision highp float;
uniform sampler2D u_lin;
out vec4 o;
${TON}
void main() { o = vec4(ton(texelFetch(u_lin, ivec2(gl_FragCoord.xy), 0).rgb), 1.0); }`;
  const VS_AUTO = `#version 300 es
uniform vec4 u_obd;
out vec2 v_uv;
void main() {
  vec2 a = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  v_uv = a;
  vec2 px = u_obd.xy + a * u_obd.zw;
  gl_Position = vec4(px.x / ${W / 2}.0 - 1.0, 1.0 - px.y / ${H / 2}.0, 0.0, 1.0);
}`;
  const FS_AUTO = `#version 300 es
precision highp float;
uniform sampler2D u_t;
uniform float u_k, u_gama;
uniform vec4 u_obd;
in vec2 v_uv;
out vec4 o;
void main() {
  vec2 e = min(v_uv, 1.0 - v_uv) * u_obd.zw;                 /* pojistka: okraj obdélníku vždy doběhne do nuly */
  float f = smoothstep(0.0, 6.0, min(e.x, e.y));
  o = vec4(u_k * f * pow(texture(u_t, v_uv).rgb, vec3(u_gama)), 1.0);
}`;
  /* silueta auta: kreslí se jen obdélník, kde je maska nenulová (u_obd v px, u_uv výřez masky), pojistka na okraji
     se počítá od okraje celého obdélníku světla (u_vel), stejně jako u světla. Míchání ZERO, ONE_MINUS_SRC_COLOR: cíl × (1 − krytí). */
  const VS_MASKA = `#version 300 es
uniform vec4 u_obd, u_uv;
out vec2 v_uv;
void main() {
  vec2 a = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  v_uv = mix(u_uv.xy, u_uv.zw, a);
  vec2 px = u_obd.xy + a * u_obd.zw;
  gl_Position = vec4(px.x / ${W / 2}.0 - 1.0, 1.0 - px.y / ${H / 2}.0, 0.0, 1.0);
}`;
  const FS_MASKA = `#version 300 es
precision highp float;
uniform sampler2D u_t;
uniform float u_k;
uniform vec2 u_vel;
in vec2 v_uv;
out vec4 o;
void main() {
  vec2 e = min(v_uv, 1.0 - v_uv) * u_vel;
  float f = smoothstep(0.0, 6.0, min(e.x, e.y));
  float m = clamp(u_k * f * texture(u_t, v_uv).r, 0.0, 1.0);
  o = vec4(vec3(m), m);
}`;

  function program(gl, vs, fs) {
    const sh = (typ, zdroj) => {
      const s = gl.createShader(typ); gl.shaderSource(s, zdroj); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader: ' + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('program: ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), jm = a.name.replace(/\[0\]$/, ''); u[jm] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  function textura(gl, zdroj, jednotka) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + jednotka); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, zdroj);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* vše pro GL jednou: kontext (jen při prvním volání), programy, cíl 16F, textury. Vrací false, když to nejde. */
  function pripravGL() {
    if (!rt.platno) {
      rt.platno = document.createElement('canvas'); rt.platno.width = W; rt.platno.height = H;
      rt.platno.addEventListener('webglcontextlost', e => { e.preventDefault(); if (rt.rezim === 'rt') { rt.rezim = '2d'; oznam('2d'); } });
      rt.platno.addEventListener('webglcontextrestored', () => { if (pripravGL()) { rt.rezim = 'rt'; oznam('rt'); } });
      rt.gl = rt.platno.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (rt.gl && parametry.has('ztrata')) rt.ztrata = rt.gl.getExtension('WEBGL_lose_context');   /* jen pro test obnovy kontextu */
    }
    const gl = rt.gl, d = rt.data;
    if (!gl || gl.isContextLost()) return false;
    try {
      if (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 10) throw new Error('málo texturovacích jednotek');
      /* cíl RGBA16F pro lineární součet; bez rozšíření se sčítá a tónuje v jednom průchodu */
      rt.fb = null;
      if (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, W, H);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) rt.fb = fb;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      rt.pSoucet = program(gl, VS_PLNY, FS_SOUCET(!rt.fb));
      rt.pTon = rt.fb ? program(gl, VS_PLNY, FS_TON) : null;
      const vrstvyTex = [d.zaklad].concat(d.lampy);
      vrstvyTex.forEach((v, i) => textura(gl, rt.obrazy[i], i));
      gl.useProgram(rt.pSoucet.p);
      for (let i = 0; i < 7; i++) gl.uniform1i(rt.pSoucet.u['u_t' + i], i);
      gl.uniform1fv(rt.pSoucet.u.u_max, vrstvyTex.map(v => +v.max));
      gl.uniform1f(rt.pSoucet.u.u_gama, +d.gama || 2.4);
      if (rt.pTon) { gl.useProgram(rt.pTon.p); gl.uniform1i(rt.pTon.u.u_lin, 7); }
      /* auta: jedno světlo na pruh; pruh 0 jede doprava (smer 1), pruh 1 doleva */
      rt.auta = null;
      const da = Array.isArray(d.auta) ? d.auta : [];
      if (rt.fb && da.length) {
        rt.pAuto = program(gl, VS_AUTO, FS_AUTO);
        gl.useProgram(rt.pAuto.p); gl.uniform1f(rt.pAuto.u.u_gama, +d.gama || 2.4);
        rt.auta = PRUHY.map((p, i) => {
          const j = da.findIndex(a => a && a.smer === p.smer);
          if (j < 0) return null;
          const a = da[j], m = +a.m || 1;
          return { j, m, jednotka: 8 + i, tex: textura(gl, rt.obrazy[7 + j], 8 + i), ox: +a.ox * m, oy: +a.oy * m, w: +a.w * m, h: +a.h * m, y: +a.y, k: (+a.max) * (a.a === undefined ? 1 : +a.a) };
        });
        if (!rt.auta.some(Boolean)) rt.auta = null;
        else OKRAJ = Math.max(320, ...rt.auta.filter(Boolean).map(a => Math.max(a.ox, a.w - a.ox) + 24));
      }
      /* siluety aut (jednotky 10, 11): jen s cílem 16F, se světly aut a když jsou masky načtené */
      rt.pMaska = null; rt.maska = false; rt.maskaZk = false;
      if (rt.auta && rt.masky && gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) >= 12) {
        rt.auta.forEach((s, i) => {
          if (!s) return;
          const mo = rt.masky[s.j], sw = s.w / s.m, sh = s.h / s.m;
          if (!mo) return;
          const [bx0, by0, bx1, by1] = mo.bb;
          s.maska = { jednotka: 10 + i, tex: textura(gl, mo.obr, 10 + i), dx: bx0 * s.m, dy: by0 * s.m, w: (bx1 - bx0) * s.m, h: (by1 - by0) * s.m, uv: [bx0 / sw, by0 / sh, bx1 / sw, by1 / sh] };
        });
        if (rt.auta.some(s => s && s.maska)) {
          rt.pMaska = program(gl, VS_MASKA, FS_MASKA);
          gl.useProgram(rt.pMaska.p); gl.uniform1f(rt.pMaska.u.u_k, MASKA_SILA);
          rt.maskaZk = MASKA_ZK; rt.maska = !MASKA_ZK;
        }
      }
      rt.orez = !(d.zdroj && d.zdroj.cycles === true);                     /* zkušební auta jen na silnici, jako 2D */
      rt.vao = gl.createVertexArray(); gl.bindVertexArray(rt.vao);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.DITHER);
      rt.exp = typeof expLadeni === 'number' ? expLadeni : (+d.expozice || 1);
      for (const pr of [rt.pSoucet, rt.pTon]) if (pr && pr.u.u_exp) { gl.useProgram(pr.p); gl.uniform1f(pr.u.u_exp, rt.exp); }
      return !gl.isContextLost();
    } catch (e) { rt.chyba = String(e && e.message || e); return false; }
  }

  function kresliRT(g, jas, svitidla) {
    const gl = rt.gl;
    if (!gl || gl.isContextLost()) return false;
    jas = omez(jas);
    for (let i = 0; i < LAMP; i++) rt.urovne[i] = jas * omez(svitidla ? svitidla[i] : 1);
    gl.viewport(0, 0, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.fb);
    gl.disable(gl.BLEND);
    gl.useProgram(rt.pSoucet.p); gl.uniform1fv(rt.pSoucet.u.u_ur, rt.urovne);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (rt.auta && provoz.auta.length && !bezAut) {                       /* auta v lineárním světle, sčítaná */
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.blendEquation(gl.FUNC_ADD);
      if (rt.orez) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, H - (SILNICE[1] + 2), W, SILNICE[1] + 2); }
      const u = rt.pAuto.u;
      if (!rt.pMaska) {                                                   /* bez siluet: přesně jako dřív */
        gl.useProgram(rt.pAuto.p);
        for (const a of provoz.auta) {
          const s = rt.auta[a.pruh];
          if (!s) continue;
          const x0 = a.x - s.ox;
          if (x0 > W || x0 + s.w < 0) continue;
          gl.uniform1i(u.u_t, s.jednotka); gl.uniform1f(u.u_k, s.k);
          gl.uniform4f(u.u_obd, x0, s.y - s.oy, s.w, s.h);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      } else {
        /* se siluetami po pruzích, zadní (0) první, takže bližší pruh zakryje i světlo vzdálenějšího. V pruhu od auta, které
           jede poslední (pole má nejstarší, tedy nejdál vpředu, na začátku), ke kterému jede první: každé auto nejdřív
           karoserií ztmaví, co je za ním (cíl × (1 − krytí)), pak přičte své světlo; auto vpředu tak zakryje kužel
           světlometů auta za sebou. Uniformy textury se nastaví jednou na pruh (jednotky se mezi programy nemění). */
        const um = rt.pMaska.u, au = provoz.auta;
        for (let pr = 0; pr < PRUHY.length; pr++) {
          const s = rt.auta[pr];
          if (!s) continue;
          const sm = s.maska, y0 = s.y - s.oy;
          if (sm) { gl.useProgram(rt.pMaska.p); gl.uniform1i(um.u_t, sm.jednotka); gl.uniform2f(um.u_vel, s.w, s.h); gl.uniform4fv(um.u_uv, sm.uv); }
          gl.useProgram(rt.pAuto.p); gl.uniform1i(u.u_t, s.jednotka); gl.uniform1f(u.u_k, s.k);
          for (let i = au.length - 1; i >= 0; i--) {
            const a = au[i];
            if (a.pruh !== pr) continue;
            const x0 = a.x - s.ox;
            if (x0 > W || x0 + s.w < 0) continue;
            if (sm && x0 + sm.dx <= W && x0 + sm.dx + sm.w >= 0) {
              gl.useProgram(rt.pMaska.p); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
              gl.uniform4f(um.u_obd, x0 + sm.dx, y0 + sm.dy, sm.w, sm.h);
              gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
              gl.useProgram(rt.pAuto.p);
            }
            gl.blendFunc(gl.ONE, gl.ONE);
            gl.uniform4f(u.u_obd, x0, y0, s.w, s.h);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
        }
      }
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
    }
    if (rt.fb) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(rt.pTon.p); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(rt.platno, 0, 0);
    if (!rt.auta) kresliAuta(g, sprity2D || (sprity2D = { auta: [svetlomet(1), svetlomet(-1)] }));   /* data bez aut: auta jako dřív */
    g.globalCompositeOperation = 'source-over';
    return true;
  }

  /* lineární hodnota v cíli 16F (ladění a test linearity): x, y v px snímku; vrací [r, g, b] nebo null */
  function ctiLin(x, y) {
    const gl = rt.gl;
    if (!gl || !rt.fb || rt.rezim !== 'rt') return null;
    const o = new Float32Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rt.fb);
    gl.readPixels(Math.round(x), H - 1 - Math.round(y), 1, 1, gl.RGBA, gl.FLOAT, o);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return [o[0], o[1], o[2]];
  }

  let poHotovu = null;                                                    /* snímek 02 se po přepnutí jednou překreslí */
  function oznam(rezim) {
    document.documentElement.dataset.ulice = rezim;
    rt.hotovoMs = Math.round(performance.now());
    upravPoznamky(rezim);
    if (poHotovu) poHotovu();
    window.dispatchEvent(new CustomEvent('ulice-pripravena', { detail: { rezim } }));
  }
  /* poznámky řečníka říkají o obrazu jen to, co platí: render jen v režimu rt s daty z Cycles */
  let poznamkyPuvodni = null;                                             /* vždy se upravuje původní text z HTML */
  function upravPoznamky(rezim) {
    const el = document.querySelector('#s-problem script.poznamky-data');
    if (!el) return;
    if (poznamkyPuvodni === null) poznamkyPuvodni = el.textContent;
    let p; try { p = JSON.parse(poznamkyPuvodni); } catch (e) { return; }
    const d = rt.data, z = d && d.zdroj, cycles = rezim === 'rt' && z && z.cycles === true;
    const DOTAZ = 'Na dotaz, jak je ulice udělaná', OBRAZ = ' Obraz ulice: ';
    const AUTA = ' Auta jsou živě posouvaná světla a silueta jednoho auta z téže scény.', PUL = ': opravdu polovina světla, ne ztmavený obrázek.';
    p = p.map(r => {
      if (r.startsWith(DOTAZ) && !cycles) return DOTAZ + ': ' + (rezim === 'rt' ? 'zkušební vrstvy, ne render (ladicí režim).' : 'tento prohlížeč ukazuje záložní kreslenou ulici (2D), render se nenačetl.');
      if (r.startsWith(DOTAZ) && !rt.auta) return r.replace(AUTA, ' Auta jsou kreslená světla.');
      if (r.startsWith(DOTAZ) && !rt.maska) return r.replace(AUTA, ' Auta jsou živě posouvaná světla jednoho auta z téže scény.');
      if (rezim !== 'rt' && r.indexOf(PUL) >= 0) return r.replace(PUL, '.');
      if (r.startsWith('Zdroje:') && r.indexOf(OBRAZ) >= 0) {
        const zaklad = r.slice(0, r.indexOf(OBRAZ));
        if (!cycles) return zaklad;
        const o = ['Blender Cycles (sledování paprsků), jedna vrstva světla na lampu, skládá se živě'];
        if (z.samples) o.push('lampy ' + z.samples + ' vzorků na pixel');   /* auta se renderovala zvlášť s menším počtem vzorků */
        if (z.zarizeni) o.push(String(z.zarizeni));
        if (z.cas_s) o.push('render ' + Math.round(z.cas_s) + ' s');
        if (z.datum) o.push(String(z.datum));
        return zaklad + OBRAZ + o.join(', ') + '.';
      }
      return r;
    });
    el.textContent = JSON.stringify(p);
  }

  function spustRT() {
    if (pripraveno) return pripraveno;
    const hotovo = rezim => { rt.rezim = rezim; oznam(rezim); return rezim; };
    pripraveno = (async () => {
      await new Promise(r => setTimeout(r, 0));                         /* až po načtení skriptů snímků 02 a 03 */
      if (parUlice === '2d') return hotovo('2d');
      let d = null;
      if (parUlice === 'gen') d = genData();
      else {
        d = window.ULICE_DATA && platnaData(window.ULICE_DATA) && !parUlice ? window.ULICE_DATA : await nactiSkript(parUlice === 'zkouska' ? ZKOUSKA_JS : DATA_JS);
        if (!platnaData(d) && parUlice === 'zkouska') d = genData();
      }
      if (!platnaData(d)) return hotovo('2d');
      if (!parUlice && !(d.zdroj && d.zdroj.cycles === true)) return hotovo('2d');   /* bez vynucení jen skutečný render */
      rt.data = d;
      rt.obrazy = await Promise.all([d.zaklad].concat(d.lampy, Array.isArray(d.auta) ? d.auta : []).map(v => obrazek(v.src)));
      rt.masky = await nactiMasky(d).catch(() => null);                 /* nepovinné: bez masek auta jako dřív */
      if (!pripravGL()) return hotovo('2d');
      return hotovo('rt');
    })().catch(e => { rt.chyba = String(e && e.message || e); return hotovo('2d'); });
    return pripraveno;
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
  const UBRAT = 0.5, POMALU = 10000;   /* 22. 11.: plátno klesne na 50 % jasu (dřív o čtvrtinu) */                                    /* 10 s (22. 11., přání týmu; dřív 16 s): doběhne s rezervou, než snímek 3 skončí */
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
  window.S02 = {
    kresli, provoz, AUT_KONEC, UBRAT, POMALU, tma: { hodnota: tmaHodnota, nastav: tmaNastav, get je() { return tma.je; } },
    get rezim() { return rt.rezim; },                                     /* 'rt' = skládané vrstvy renderu, '2d' = kreslená ulice */
    pripraveno: spustRT(),                                                /* Promise s režimem, až je pokus o rt hotový */
    _rt: { ctiLin, ztrata: () => rt.ztrata || null, get chyba() { return rt.chyba; }, get hotovoMs() { return rt.hotovoMs; }, get exp() { return rt.exp; }, get fb16() { return !!rt.fb; }, get autaGL() { return !!rt.auta; }, get maska() { return !!rt.maska; }, get maskaZk() { return !!rt.maskaZk; } },
  };

  /* ---------- snímek 02 ---------- */
  const s = document.getElementById('s-problem');
  if (!s) return;
  const c = s.querySelector('.p2-platno'), g = c.getContext('2d');
  const vrstva = s.querySelector('.p2-tma'), casEl = s.querySelector('.p2-cas'), autEl = s.querySelector('.p2-aut');
  const konecEl = s.querySelector('.p2-konec'), umiEl = s.querySelector('.p2-umi span');
  if (Svetlo.ladeni('s3') !== 0) s.classList.add('s3-hier');              /* krok 2: nová hierarchie (css/s02-problem.css), ?s3=0 vypne */

  const ROZSVIT = [0.6, 0.13, 0.55];                                      /* příchod: první lampa po 0,6 s, další o 0,13 s později, náběh 0,55 s */
  /* krok 1: čekání, dolů na 50 %, držet 50 %, zpět na 100 % (3,1 s). Text „Umí tlumit.“ nastoupí za 0,48 s, lampy jsou
     na polovině od 1,1 s a drží ji 1,2 s, aby si divák ztlumení stihl všimnout (dřív 0,3 / 0,5 / 0,3 / 0,6 = 1,4 s). */
  const UKAZKA = [0.4, 0.7, 1.2, 0.8];
  const UKAZKA_DOBA = UKAZKA[0] + UKAZKA[1] + UKAZKA[2];                 /* bez pohybu: tak dlouho 50 %, pak hned 100 % */
  const CEKAT = 0.55, BEH = 4.0, VETA = 0.3;                              /* krok 2: hodiny chvíli stojí, pak běží H0 → H1, věta naskočí po zastavení */
  const PRECHOD = 0.6;                                                    /* s, dojezd světla při předčasném mezerníku */
  const hodLadeni = Svetlo.ladeni('hodina'), vykLadeni = Svetlo.ladeni('vykon');
  const prichodLadeni = Svetlo.ladeni('prichod'), autLadeni = Svetlo.ladeni('aut');
  const lampyLadeni = (() => {                                            /* ?lampy=1,0.5,0,1,1,1 (seznam: Svetlo.ladeni by vzal jen první číslo) */
    const v = parametry.get('lampy'); if (v === null) return null;
    const a = v.split(',').map(Number); return a.length === LAMP && a.every(Number.isFinite) ? a.map(omez) : null;
  })();
  const autStart = () => typeof autLadeni === 'number' ? autLadeni : AUT[H0];
  const rozsvit = tp => SVITIDLA.map((_, i) => { const u = omez((tp - ROZSVIT[0] - i * ROZSVIT[1]) / ROZSVIT[2]); return 1 - Math.pow(1 - u, 3); });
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
  let minTma = -1, minCas = '', minAut = '', minUmi = -1, minKonec = null, posledni = null;
  let zrcadlo = null, zrcadloDo = 0;                                      /* plátno snímku 03 při návratu z něj (viz snimek) */

  function snimek(_, dt) {
    const ted = performance.now(), t = (ted - tk) / 1000;
    const v = tmaHodnota(ted);
    if (Math.abs(v - minTma) > 0.00005) { vrstva.style.opacity = v.toFixed(4); minTma = v; }

    let cil = 1, h = null, aut = autStart(), f = 1;
    if (k === 1) cil = typeof vykLadeni === 'number' ? vykLadeni / 100 : hned ? 1 : Svetlo.REDUKCE ? (t < UKAZKA_DOBA ? 0.5 : 1) : jasUkazka(t);
    else if (k === 2) { h = hodina(t); aut = typeof autLadeni === 'number' ? autLadeni : autV(h); f = zrychleni(t); }
    /* mezerník uprostřed animace: světlo do nového kroku doplyne, neskočí */
    jas = (hned || Svetlo.REDUKCE || t >= PRECHOD) ? cil : Svetlo.mezi(jasOd, cil, Svetlo.hladce(t / PRECHOD));

    let svitidla = null;                                                   /* příchod: lampy se rozsvítí jedna po druhé */
    if (prichod !== null) {
      svitidla = rozsvit((ted - prichod) / 1000);
      if (svitidla[LAMP - 1] >= 1) { prichod = null; svitidla = null; }
    }
    if (k === 0 && typeof prichodLadeni === 'number') svitidla = rozsvit(prichodLadeni);
    if (lampyLadeni) svitidla = lampyLadeni;
    provoz.tik(Svetlo.REDUKCE ? 0 : (dt || 0), aut, f);
    kresli(g, jas, svitidla);
    posledni = svitidla;
    /* návrat ze snímku 03: jeho plátno (stejná ulice) ještě chvíli doznívá pod tímto; dostává stejný obraz, aby auta nezdvojovala */
    if (zrcadlo && ted < zrcadloDo) { zrcadlo.globalCompositeOperation = 'source-over'; zrcadlo.globalAlpha = 1; zrcadlo.drawImage(c, 0, 0); }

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
      const cil = typeof autLadeni === 'number' ? autLadeni : nove === 2 ? (typeof hodLadeni === 'number' ? autV(normHod(hodLadeni)) : AUT_KONEC) : AUT[H0];
      if (!provoz.auta.length || Math.abs(provoz.aut - cil) > 60) provoz.naplnit(cil);
    }
    k = nove; tk = performance.now(); jasOd = jas;
    snimek(0, 0);
  });
  s.addEventListener('vstup', e => {
    if (e.detail.dopredu) { prichod = Svetlo.REDUKCE ? null : performance.now(); provoz.naplnit(autStart()); }
    /* skryté ztmavení má smysl jen s navazujícím snímkem „Všimli jste si?“; ten je teď záložní (data-zaloha), takže se nespouští */
    const vsimli = document.querySelector('#s-vsimli, section[data-varianta^="vsimli:"]'), trik = !!vsimli && !vsimli.hasAttribute('data-zaloha');
    if (trik && (e.detail.dopredu || !tma.je)) tmaNastav(UBRAT, POMALU, false, 0);   /* vstup zepředu: ztmavení začíná od nuly */
    /* návrat ze snímku 03 (stejná ulice): prolnutí bez tmy jako cestou tam. Třídy na-02 a z-03 nastavuje js/s03-vsimli.js
       těsně před přechodem: snímek 03 zůstane pod tímto celý vidět, tento se přes něj rozsvítí a obě plátna ukazují stejný obraz. */
    zrcadloDo = 0;
    const s3 = document.querySelector('#s-vsimli.odchazi.na-02, section[data-varianta^="vsimli:"].odchazi.na-02');   /* i varianta (03-vsimli-b) */
    if (s3 && !e.detail.dopredu && !Svetlo.REDUKCE) {
      const c3 = s3.querySelector('.v3-platno, canvas');
      zrcadlo = zrcadlo || (c3 && c3.getContext('2d')); zrcadloDo = performance.now() + 900;
    } else s.classList.remove('z-03');
    minTma = -1; snimek(0, 0);
  });
  s.addEventListener('odchod', () => { zrcadloDo = 0; s.classList.remove('z-03'); });
  s.addEventListener('tisk', () => { vrstva.style.opacity = 0; kresli(g, 1, null); });
  Svetlo.smycka(s, snimek);
  provoz.naplnit(autStart());
  kresli(g, 1, null);
  /* po přepnutí režimu (rt připraven, ztráta nebo obnova kontextu) se plátno jednou překreslí, i když smyčka stojí */
  poHotovu = () => kresli(g, jas, posledni);
})();
