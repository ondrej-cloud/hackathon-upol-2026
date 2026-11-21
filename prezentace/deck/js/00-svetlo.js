/* Světlo na míru · společné pomůcky pro snímky (načítá se před skripty snímků, popis v ZADANI.md).
   window.Pravidla = pravidla stmívání (jediné místo, kde jsou), window.Svetlo = kreslení světla, smyčka animace, ladění. */
(function () {
  'use strict';
  const REDUKCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- pravidla stmívání (stejná jako model/26_lampy_uspora.py) ----------
     Intenzita se posuzuje poměrem hodinového počtu aut ke kapacitě ulice (900 aut/h na pruh, nejméně 2 pruhy; kapacita je náš předpoklad):
     nad 45 % vysoká, 15–45 % střední, pod 15 % nízká. Třídu ulice určuje špičková hodina. Když v noci provoz klesne o stupeň,
     smí světlo o stupeň dolů: 100 → 75 → 50 %. Počítá se s rezervou 20 %. Ulice s nízkou intenzitou se podle provozu netlumí. */
  const KAP = 900, REZERVA = 1.2, VYSOKA = 0.45, NIZKA = 0.15, UROVEN = [100, 75, 50];
  const stupen = (q, pruhu) => { const r = q / (KAP * Math.max(2, pruhu || 2)); return r > VYSOKA ? 2 : r > NIZKA ? 1 : 0; };
  const trida = (hod, pruhu) => stupen(Math.max.apply(null, hod), pruhu);                 /* 0 nízká, 1 střední, 2 vysoká */
  const PLAN1 = h => (h >= 5 && h < 22) ? 100 : (h === 22 || h === 23 || h === 4) ? 75 : 50;   /* plán města, Regulace 1 (vysoká intenzita) */
  const PLAN2 = h => (h >= 5 && h < 23) ? 100 : 75;                                            /* plán města, Regulace 2 (střední intenzita) */
  window.Pravidla = {
    KAP, REZERVA, VYSOKA, NIZKA, stupen, trida,
    nazevTridy: n => ['nízká', 'střední', 'vysoká'][n],
    hranice: pruhu => ({ vysoka: VYSOKA * KAP * Math.max(2, pruhu || 2), nizka: NIZKA * KAP * Math.max(2, pruhu || 2) }),   /* aut za hodinu */
    /* výkon lampy v % pro každou hodinu dne (pole 24 čísel): podle plánu města a podle skutečného provozu */
    /* třetí parametr (nepovinný) je třída ulice 0–2, když ji neurčuje předaný den (např. víkendový průběh ulice, jejíž třídu dává pracovní den) */
    rozpisPlan: (hod, pruhu, n) => { n = n === undefined ? trida(hod, pruhu) : n; return hod.map((_, h) => n === 2 ? PLAN1(h) : n === 1 ? PLAN2(h) : 100); },
    rozpisProvoz: (hod, pruhu, n) => { n = n === undefined ? trida(hod, pruhu) : n; return hod.map(q => UROVEN[Math.max(0, Math.min(2, n - stupen(q * REZERVA, pruhu)))]); },
    /* svítí se od západu do východu slunce; pro konec listopadu v Olomouci zhruba 16:15–7:15 (h je desetinná hodina 0–24) */
    sviti: h => h >= 16.25 || h < 7.25,
    ZAPAD: 16.25, VYCHOD: 7.25,
  };

  /* ---------- kreslení světla do plátna (canvas 2D) ---------- */
  const TEPLA = [255, 194, 122], JADRO = [255, 241, 214], PLAN = [198, 205, 217];
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  /* měkká záře kolem bodu; před voláním nastavit g.globalCompositeOperation = 'lighter', aby se světla sčítala */
  function zar(g, x, y, r, sila, barva) {
    if (r <= 0 || sila <= 0.002) return;
    const c = barva || TEPLA, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(JADRO, 0.9 * sila)); gr.addColorStop(0.12, rgba(c, 0.5 * sila)); gr.addColorStop(0.45, rgba(c, 0.12 * sila)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  }
  /* kužel světla pod lampou při pohledu z boku: vrchol v (x, y), dole šířka sirka ve výšce vyska pod lampou */
  function kuzel(g, x, y, sirka, vyska, sila, barva) {
    if (sila <= 0.002) return;
    const c = barva || TEPLA, gr = g.createLinearGradient(0, y, 0, y + vyska);
    gr.addColorStop(0, rgba(c, 0.42 * sila)); gr.addColorStop(0.45, rgba(c, 0.16 * sila)); gr.addColorStop(1, rgba(c, 0.04 * sila));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x + sirka / 2, y + vyska); g.lineTo(x - sirka / 2, y + vyska); g.closePath(); g.fill();
  }

  /* pouliční lampa z boku, stejná jako na titulním snímku: pata stožáru v (x, yZem), svítidlo ve výšce vyska (px) nad zemí,
     jas 0–1 (1 = 100 % výkonu). o.smer: -1 rameno doleva (výchozí), 1 doprava; o.barva: jiná barva světla (např. Svetlo.PLAN);
     o.bezSvetla: jen stožár; o.sirka: šířka kužele na zemi (výchozí 1,3 × výška). Vrací polohu svítidla {x, y}. */
  function lampa(g, x, yZem, vyska, jas, o) {
    o = o || {}; const d = o.smer === 1 ? 1 : -1, s = vyska / 668, c = o.barva || TEPLA, lx = x + d * 269 * s, ly = yZem - vyska;
    jas = Math.max(0, Math.min(1, jas));
    g.save();
    if (!o.bezSvetla && jas > 0.002) {
      g.globalCompositeOperation = 'lighter';
      kuzel(g, lx, ly, o.sirka || 1.3 * vyska, vyska, jas, c);
      g.save(); g.translate(lx, yZem + 6 * s); g.scale(1, 0.13);                                /* kaluž světla na zemi */
      const kal = g.createRadialGradient(0, 0, 0, 0, 0, 0.82 * vyska);
      kal.addColorStop(0, rgba(JADRO, 0.6 * jas)); kal.addColorStop(0.46, rgba(c, 0.26 * jas)); kal.addColorStop(1, rgba(c, 0));
      g.fillStyle = kal; g.beginPath(); g.arc(0, 0, 0.82 * vyska, 0, 6.2832); g.fill(); g.restore();
    }
    g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#131a27'; g.lineWidth = Math.max(2, 14 * s);                               /* stožár s ramenem */
    g.beginPath(); g.moveTo(x, yZem); g.lineTo(x, yZem - 582 * s); g.bezierCurveTo(x, yZem - 658 * s, x + d * 56 * s, yZem - 684 * s, x + d * 130 * s, yZem - 684 * s); g.lineTo(x + d * 230 * s, yZem - 684 * s); g.stroke();
    if (!o.bezSvetla && jas > 0.002) {                                                          /* hrana stožáru přivrácená ke světlu */
      g.strokeStyle = rgba(c, 0.3 * jas); g.lineWidth = Math.max(1, 3 * s);
      g.beginPath(); g.moveTo(x + d * 6 * s, yZem - 4 * s); g.lineTo(x + d * 6 * s, yZem - 582 * s); g.bezierCurveTo(x + d * 6 * s, yZem - 654 * s, x + d * 58 * s, yZem - 678 * s, x + d * 130 * s, yZem - 678 * s); g.lineTo(x + d * 218 * s, yZem - 678 * s); g.stroke();
    }
    g.fillStyle = '#161d2b';
    const hx = Math.min(x + d * 220 * s, x + d * 318 * s), hy = yZem - 696 * s, hw = 98 * s, hh = 26 * s, hr = Math.min(12 * s, hh / 2);
    g.beginPath(); g.moveTo(hx + hr, hy); g.arcTo(hx + hw, hy, hx + hw, hy + hh, hr); g.arcTo(hx + hw, hy + hh, hx, hy + hh, hr); g.arcTo(hx, hy + hh, hx, hy, hr); g.arcTo(hx, hy, hx + hw, hy, hr); g.fill();
    g.fillStyle = '#161d2b'; g.fillRect(x - 18 * s, yZem - 10 * s, 36 * s, 12 * s);             /* pata */
    g.fillStyle = rgba(JADRO, o.bezSvetla ? 0.05 : 0.05 + 0.95 * jas);                          /* čočka */
    g.beginPath(); g.ellipse(lx, ly, 36 * s, Math.max(1.5, 6 * s), 0, 0, 6.2832); g.fill();
    if (!o.bezSvetla && jas > 0.002) { g.globalCompositeOperation = 'lighter'; zar(g, lx, ly, 0.39 * vyska, 0.6 * jas, c); }
    g.restore();
    return { x: lx, y: ly };
  }

  /* ---------- smyčka animace: kresli(t, dt) běží jen na aktivním snímku ---------- */
  function smycka(sekce, kresli) {
    let raf = 0, t0 = 0, minule = 0, bezi = false;
    const tik = now => { if (!bezi) return; kresli((now - t0) / 1000, Math.min(0.1, (now - minule) / 1000)); minule = now; raf = requestAnimationFrame(tik); };
    const start = () => { if (bezi) return; bezi = true; t0 = minule = performance.now(); raf = requestAnimationFrame(tik); };
    const stop = () => { bezi = false; cancelAnimationFrame(raf); };
    sekce.addEventListener('vstup', start); sekce.addEventListener('odchod', stop);
    return { start, stop, bezi: () => bezi };
  }
  /* plynulé dojetí hodnoty k cíli nezávisle na snímkové frekvenci (rychlost 1–12; 6 dojede asi za půl vteřiny) */
  const plynule = (ted, cil, dt, rychlost) => REDUKCE ? cil : cil + (ted - cil) * Math.exp(-(rychlost || 6) * dt);
  const mezi = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
  const hladce = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  /* ladění: ?nazev=hodnota v adrese (např. ?hodina=19.5) vrátí číslo, jinak null; hodí se pro snímky obrazovky určitého stavu */
  const ladeni = nazev => { const v = new URLSearchParams(location.search).get(nazev); return v === null ? null : (isNaN(parseFloat(v)) ? v : parseFloat(v)); };
  const cas = h => { const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

  /* celá síť Olomouce pro mapu (data/mapa.js, asi 0,9 MB): načte se až na vyžádání, jednou; vrací Promise s window.MAPA */
  let mapaP = null;
  const nactiMapu = () => mapaP || (mapaP = new Promise((ok, chyba) => {
    if (window.MAPA) return ok(window.MAPA);
    const el = document.createElement('script'); el.src = 'data/mapa.js';
    el.onload = () => ok(window.MAPA); el.onerror = () => chyba(new Error('data/mapa.js se nenačetl')); document.head.appendChild(el);
  }));

  window.Svetlo = { REDUKCE, TEPLA, JADRO, PLAN, rgba, zar, kuzel, lampa, smycka, plynule, mezi, hladce, ladeni, cas, nactiMapu };

  /* ---------- přechod „průjezd“: přes plátno přejedou zleva doprava světlomety auta ----------
     Stejný motiv jako v úvodu. Trvá 1,2 s; nový snímek se rozsvítí, až když ho světla minou (zpoždění je v css/00-tema.css). */
  const PRUJEZD_MS = 1200;
  function kresliPrujezd(g, u) {
    g.clearRect(0, 0, 1920, 1080);
    if (u <= 0 || u >= 1) return;
    const e = u * u * (3 - 2 * u), x = -520 + 2960 * e, y = 640, sila = Math.pow(Math.sin(Math.PI * u), 0.7);
    g.save(); g.globalCompositeOperation = 'lighter';
    const zavoj = g.createRadialGradient(x, y, 0, x, y, 1500);                                 /* světlo, které auto vrhá do scény */
    zavoj.addColorStop(0, rgba(JADRO, 0.42 * sila)); zavoj.addColorStop(0.3, rgba(TEPLA, 0.16 * sila)); zavoj.addColorStop(1, rgba(TEPLA, 0));
    g.fillStyle = zavoj; g.fillRect(0, 0, 1920, 1080);
    [-105, 105].forEach(dx => {
      g.save(); g.translate(x + dx, y); g.scale(1, 0.035);                                      /* vodorovný odlesk v objektivu */
      const pruh = g.createRadialGradient(0, 0, 0, 0, 0, 1700);
      pruh.addColorStop(0, rgba(JADRO, 0.55 * sila)); pruh.addColorStop(0.3, rgba(TEPLA, 0.16 * sila)); pruh.addColorStop(1, rgba(TEPLA, 0));
      g.fillStyle = pruh; g.beginPath(); g.arc(0, 0, 1700, 0, 6.2832); g.fill(); g.restore();
      zar(g, x + dx, y, 330, 0.95 * sila);
      g.fillStyle = rgba([255, 255, 250], sila); g.beginPath(); g.arc(x + dx, y, 34, 0, 6.2832); g.fill();
      g.save(); g.translate(x + dx, y + 150); g.scale(1.6, 0.16); zar(g, 0, 0, 520, 0.4 * sila); g.restore();   /* odlesk na silnici */
    });
    g.restore();
  }
  function platnoPrechodu(plocha) {
    let c = plocha.querySelector('canvas.prechod');
    if (!c) { c = document.createElement('canvas'); c.className = 'prechod'; c.width = 1920; c.height = 1080; plocha.appendChild(c); }
    return c;
  }
  function prujezd(plocha) {
    const c = platnoPrechodu(plocha), g = c.getContext('2d'), t0 = performance.now();
    const tik = now => { const u = (now - t0) / PRUJEZD_MS; kresliPrujezd(g, u); if (u < 1) requestAnimationFrame(tik); };
    requestAnimationFrame(tik);
    return c;
  }

  /* ---------- světlo v sále a ukazatel průběhu ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const plocha = document.querySelector('.plocha'), prubeh = document.getElementById('prubeh');
    const slajdy = Array.from(document.querySelectorAll('.slajd')), hlavni = slajdy.filter(s => !s.hasAttribute('data-zaloha'));
    if (prubeh) hlavni.forEach(() => prubeh.appendChild(document.createElement('i')));
    const zk = ladeni('prujezd_u');                                  /* ladění: ?prujezd_u=0.5 zastaví přechod v polovině */
    if (zk !== null) kresliPrujezd(platnoPrechodu(plocha).getContext('2d'), zk);
    slajdy.forEach(s => s.addEventListener('vstup', e => {
      if (s.dataset.prechod === 'prujezd' && e.detail && e.detail.dopredu && !REDUKCE && zk === null) prujezd(plocha);
      const sal = s.dataset.sal === undefined ? 50 : +s.dataset.sal;
      plocha.style.setProperty('--sal', sal / 100);
      plocha.dataset.sal = sal;
      const i = hlavni.indexOf(s);
      if (prubeh) Array.from(prubeh.children).forEach((e, n) => { e.classList.toggle('bylo', i >= 0 && n < i); e.classList.toggle('ted', n === i); });
    }));
  });
})();
