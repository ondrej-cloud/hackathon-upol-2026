/* 04 · jedna ulice za 24 hodin. Nahoře 17. listopadu v daném čase dne: obloha podle hodiny, dvě řady lamp (vzdálenější vždy
   podle plánu města, bližší od kroku 2 podle provozu) a auta jen jako světla. Dole celý den: křivka aut za hodinu a dva pásy
   světla s výkonem lamp. Čas řídí kroky (17:00 → 19:00 → 22:00 → teď), tažení po ose a ladění v adrese (?hodina=19.5, ?ted=195). */
(function () {
  'use strict';
  const s = document.getElementById('s-ulice');
  if (!s || !window.DATA || !window.Pravidla || !window.Svetlo) return;
  const S = window.Svetlo, P = window.Pravidla, REDUKCE = S.REDUKCE;
  const u = window.DATA.ulice.find(x => x.profil_id === 550);
  if (!u) return;
  const AUT = u.aut_za_hodinu, VIKEND = u.aut_za_hodinu_vikend;
  const PLAN = P.rozpisPlan(AUT, u.pruhu), PROVOZ = P.rozpisProvoz(AUT, u.pruhu);
  const MAXA = Math.max.apply(null, AUT);
  const c = s.querySelector('.ul-platno'), g = c.getContext('2d');
  const W = 1920;

  /* barvy jen z tématu (css/00-tema.css) a ze Svetlo.* */
  const css = getComputedStyle(document.documentElement);
  const tok = jm => { const m = /^#([0-9a-f]{6})$/i.exec(css.getPropertyValue(jm).trim()); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : [0, 0, 0]; };
  const NOC = tok('--noc'), NOC2 = tok('--noc2'), STRANKA = tok('--stranka'), LINKA = tok('--linka'), LINKA2 = tok('--linka2');
  const mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
  const rgb = b => 'rgb(' + b[0] + ',' + b[1] + ',' + b[2] + ')';
  const cz = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const hm = d => d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');

  /* náhoda se semínkem: ulice vypadá při každém otevření stejně */
  let sem = 550;
  const nahoda = () => { sem = (sem + 0x6D2B79F5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

  /* auta za hodinu v libovolném čase: hodnota z dat platí v celou hodinu, mezi hodinami monotónní kubická interpolace */
  const BODY = AUT.concat([AUT[0]]), SM = [], M = [];
  for (let i = 0; i < 24; i++) SM.push(BODY[i + 1] - BODY[i]);
  for (let i = 0; i <= 24; i++) M[i] = i === 0 ? SM[0] : i === 24 ? SM[23] : (SM[i - 1] * SM[i] <= 0 ? 0 : (SM[i - 1] + SM[i]) / 2);
  for (let i = 0; i < 24; i++) {
    if (SM[i] === 0) { M[i] = M[i + 1] = 0; continue; }
    const a = M[i] / SM[i], b = M[i + 1] / SM[i], t = a * a + b * b;
    if (t > 9) { const q = 3 / Math.sqrt(t); M[i] = q * a * SM[i]; M[i + 1] = q * b * SM[i]; }
  }
  const aut = h => {
    h = Math.max(0, Math.min(24, h)); const i = Math.min(23, Math.floor(h)), t = h - i, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * BODY[i] + (t3 - 2 * t2 + t) * M[i] + (-2 * t3 + 3 * t2) * BODY[i + 1] + (t3 - t2) * M[i + 1];
  };
  const den24 = h => ((h % 24) + 24) % 24;
  /* výkon lampy 0–1 v čase h podle rozpisu; přes den se nesvítí */
  const vykon = (rozpis, h) => { h = den24(h); return P.sviti(h) ? rozpis[Math.floor(h) % 24] / 100 : 0; };

  /* ---------- geometrie (px v ploše 1920 × 1080) ----------
     scéna: obloha a domy do 502, vzdálený chodník 502–516, silnice 516–620, bližší chodník 620–644 */
  /* obě řady skoro stejně velké, ať jde jas plánu a provozu poctivě porovnat */
  const DAL = { zem: 514, vys: 206, hlavy: [200, 640, 1080, 1520, 1960] };
  const BLIZ = { zem: 642, vys: 226, hlavy: [-20, 420, 860, 1300, 1740] };
  const PRUHY = [{ y: 551, smer: -1, mer: 0.78, v: 380 }, { y: 598, smer: 1, mer: 1, v: 480 }];
  /* časová osa (musí sedět s css/s04-ulice.css) */
  const O = { x0: 380, x1: 1600, dno: 872, vys: 150, strop: 1100, yPlan: 906, yProvoz: 944, horni: 700 };
  const OSA = { l: 360, w: 1260 };
  const X = h => O.x0 + h / 24 * (O.x1 - O.x0);
  const Yk = v => O.dno - v / O.strop * O.vys;

  /* obloha: noc, svítání, den (tlumená modrošedá z tématu), soumrak */
  const denni = h => S.hladce((h - 6.4) / 1.7) * (1 - S.hladce((h - 15.5) / 2.7));
  const soumrak = h => Math.exp(-Math.pow((h - 7.3) / 0.8, 2)) + Math.exp(-Math.pow((h - 16.6) / 1.1, 2));

  /* domy za vzdáleným chodníkem a jejich okna (podíl rozsvícených podle hodiny) */
  const DOMY = [], OKNA = [];
  for (let x = -30; x < W + 30;) {
    const w = 150 + nahoda() * 250, top = 356 + nahoda() * 86;
    DOMY.push([x, top, w]);
    for (let oy = top + 24; oy < 476; oy += 30) for (let ox = x + 18; ox < x + w - 28; ox += 34) OKNA.push([ox, oy, nahoda()]);
    x += w;
  }
  const OKNA_H = [[0, 0.06], [5, 0.05], [6.5, 0.22], [8, 0.1], [16, 0.22], [19, 0.3], [22, 0.18], [24, 0.06]];
  const podilOken = h => { for (let i = 1; i < OKNA_H.length; i++) if (h <= OKNA_H[i][0]) { const [h0, a] = OKNA_H[i - 1], [h1, b] = OKNA_H[i]; return a + (b - a) * (h - h0) / (h1 - h0); } return 0.06; };

  /* auto = jen světlomet: předkreslený do malého plátna pro každý pruh (záře, odlesk, světlo na silnici před autem) */
  function sprite(mer, smer) {
    const sw = Math.ceil(440 * mer), sh = Math.ceil(110 * mer), cx = Math.round(smer > 0 ? 0.3 * sw : 0.7 * sw), cy = Math.round(sh / 2);
    const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh;
    const q = cv.getContext('2d'); q.globalCompositeOperation = 'lighter';
    const elipsa = (x, y, rx, ry, zast) => {
      q.save(); q.translate(x, y); q.scale(rx, ry);
      const gr = q.createRadialGradient(0, 0, 0, 0, 0, 1); zast.forEach(z => gr.addColorStop(z[0], z[1]));
      q.fillStyle = gr; q.beginPath(); q.arc(0, 0, 1, 0, 6.2832); q.fill(); q.restore();
    };
    elipsa(cx + smer * 96 * mer, cy + 9 * mer, 150 * mer, 13 * mer, [[0, S.rgba(S.JADRO, 0.26)], [0.45, S.rgba(S.TEPLA, 0.09)], [1, S.rgba(S.TEPLA, 0)]]);
    elipsa(cx, cy, 80 * mer, 4.5 * mer, [[0, S.rgba(S.JADRO, 0.45)], [1, S.rgba(S.JADRO, 0)]]);
    S.zar(q, cx, cy, 38 * mer, 0.9, S.JADRO);
    q.fillStyle = S.rgba(S.JADRO, 1); q.beginPath(); q.arc(cx, cy, 3.4 * mer, 0, 6.2832); q.fill();
    return { cv, cx, cy };
  }
  /* sloty aut: každý jede dokola; v každém kole podle náhody a hustoty provozu buď svítí, nebo ne (hustota 1 = 1 032 aut/h) */
  const SLOTU = 9, OKRAJ = 340, DELKA = W + 2 * OKRAJ, AUTA = [];
  PRUHY.forEach((p, pi) => {
    p.sprite = sprite(p.mer, p.smer);
    for (let i = 0; i < SLOTU; i++) AUTA.push({ p, faze: (i + 0.7 * nahoda()) / SLOTU * DELKA, rych: 0.9 + 0.2 * nahoda(), seed: pi * 101 + i * 7 + 3, a: 0, kolo: null });
  });

  /* přechody pro kaluže světla a pásy: počítají se jednou, velikost a jas se nastaví měřítkem a průhledností */
  const kaluzGrad = (jadro, b) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, S.rgba(jadro, 0.4)); gr.addColorStop(0.35, S.rgba(b, 0.18)); gr.addColorStop(1, S.rgba(b, 0)); return gr; };
  const KAL_T = kaluzGrad(S.JADRO, S.TEPLA), KAL_P = kaluzGrad(S.PLAN, S.PLAN);
  const pasGrad = b => { const gr = g.createLinearGradient(0, -1, 0, 1); gr.addColorStop(0, S.rgba(b, 0)); gr.addColorStop(0.5, S.rgba(b, 0.3)); gr.addColorStop(1, S.rgba(b, 0)); return gr; };
  const PAS_T = pasGrad(S.TEPLA), PAS_P = pasGrad(S.PLAN);
  const PLNI = g.createLinearGradient(0, O.dno - O.vys, 0, O.dno);
  PLNI.addColorStop(0, S.rgba(S.TEPLA, 0.36)); PLNI.addColorStop(0.55, S.rgba(S.TEPLA, 0.1)); PLNI.addColorStop(1, S.rgba(S.TEPLA, 0.02));

  /* křivka aut a plocha pod ní */
  const KRIVKA = new Path2D(), PLOCHA = new Path2D();
  for (let i = 0; i <= 480; i++) {
    const h = i / 20, x = X(h), y = Yk(aut(h));
    if (i) { KRIVKA.lineTo(x, y); PLOCHA.lineTo(x, y); } else { KRIVKA.moveTo(x, y); PLOCHA.moveTo(x, O.dno); PLOCHA.lineTo(x, y); }
  }
  PLOCHA.lineTo(X(24), O.dno); PLOCHA.closePath();

  /* pásy světla: úseky po čtvrthodinách se stejným výkonem (0 = nesvítí) */
  const behy = rozpis => {
    const ven = []; let akt = null;
    for (let q = 0; q < 96; q++) {
      const lv = vykon(rozpis, q / 4 + 0.125);
      if (akt && akt[2] === lv) akt[1] = (q + 1) / 4; else { akt = [q / 4, (q + 1) / 4, lv]; ven.push(akt); }
    }
    return ven;
  };
  const BEH_PLAN = behy(PLAN), BEH_PROVOZ = behy(PROVOZ);

  /* ---------- stav ---------- */
  const CIL = [17, 19, 22];
  let k = 0, hod = 17, tween = null, odhal = 24, kresleni = null, skok = true;
  let jasDal = 1, jasBliz = 1, chladBliz = 1, pasA = 0, mezeraA = 0, znackyA = 1, hlavaA = 1;
  let najeti = null, tahne = false, tazenoTed = false, tAut = 0, tedOd = 0;

  /* ---------- kreslení ---------- */
  function obloha(h) {
    const den = denni(h), sou = soumrak(h), gr = g.createLinearGradient(0, 0, 0, 516);
    gr.addColorStop(0, rgb(mix(NOC, LINKA, den))); gr.addColorStop(1, rgb(mix(NOC2, LINKA2, den)));
    g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.fillRect(0, 0, W, 516);
    if (sou > 0.01) {
      const z = g.createLinearGradient(0, 180, 0, 470);                                   /* soumrak: teplý pruh nad střechami */
      z.addColorStop(0, S.rgba(S.TEPLA, 0)); z.addColorStop(1, S.rgba(S.TEPLA, 0.16 * Math.min(1, sou)));
      g.fillStyle = z; g.fillRect(0, 180, W, 336);
    }
    return den;
  }
  function domy(h, den) {
    g.fillStyle = rgb(mix(mix(STRANKA, NOC2, 0.3), mix(NOC2, LINKA, 0.45), den));
    g.beginPath(); for (const d of DOMY) g.rect(d[0], d[1], d[2], 503 - d[1]); g.fill();
    const podil = podilOken(h) * (1 - 0.9 * den);
    if (podil > 0.005) {
      g.fillStyle = S.rgba(S.TEPLA, 0.11); g.beginPath();
      for (const o of OKNA) if (o[2] < podil) g.rect(o[0], o[1], 8, 11);
      g.fill();
    }
  }
  function ulice(den) {
    const chodnik = rgb(mix(mix(STRANKA, NOC2, 0.7), LINKA, den)), silnice = rgb(mix(mix(STRANKA, NOC2, 0.3), mix(NOC2, LINKA, 0.55), den));
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = chodnik; g.fillRect(0, 502, W, 14); g.fillRect(0, 620, W, 24);
    g.fillStyle = silnice; g.fillRect(0, 516, W, 104);
    g.fillStyle = S.rgba(LINKA2, 0.9); g.fillRect(0, 515, W, 1.5); g.fillRect(0, 619, W, 1.5);
    g.fillStyle = S.rgba(S.PLAN, 0.05 + 0.06 * den);                                      /* přerušovaná čára uprostřed */
    for (let x = -40; x < W; x += 96) g.fillRect(x, 573, 44, 2);
    const f = g.createLinearGradient(0, 644, 0, 704); f.addColorStop(0, chodnik); f.addColorStop(1, rgb(STRANKA));
    g.fillStyle = f; g.fillRect(0, 644, W, 60);
    g.fillStyle = rgb(STRANKA); g.fillRect(0, 704, W, 1080 - 704);                         /* pod ulicí tma, osa se kreslí znovu */
  }
  function kaluze(r, y, rx, ry, jas, chlad) {
    if (jas <= 0.002) return;
    g.globalCompositeOperation = 'lighter';
    for (const hx of r.hlavy) {
      g.save(); g.translate(hx, y); g.scale(rx, ry);
      if (chlad < 0.999) { g.globalAlpha = jas * (1 - chlad); g.fillStyle = KAL_T; g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill(); }
      if (chlad > 0.001) { g.globalAlpha = jas * chlad; g.fillStyle = KAL_P; g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill(); }
      g.restore();
    }
    g.globalAlpha = 1;
  }
  function rada(r, jas, barva) {
    const sc = r.vys / 668;
    for (const hx of r.hlavy) S.lampa(g, hx + 269 * sc, r.zem, r.vys, jas, { barva, sirka: 1.15 * r.vys });
  }
  function auta(pruh, hustota, sila, dt) {
    g.globalCompositeOperation = 'lighter';
    const sp = pruh.sprite;
    for (const a of AUTA) {
      if (a.p !== pruh) continue;
      const d = a.faze + pruh.v * a.rych * tAut, kolo = Math.floor(d / DELKA), poz = d - kolo * DELKA - OKRAJ;
      const x = pruh.smer > 0 ? poz : W - poz, cil = hash(a.seed, kolo) < hustota ? 1 : 0;
      if (kolo !== a.kolo || skok) { a.kolo = kolo; a.a = cil; } else a.a = S.plynule(a.a, cil, dt, 5);
      if (a.a > 0.01) { g.globalAlpha = a.a * sila; g.drawImage(sp.cv, x - sp.cx, pruh.y - sp.cy); }
    }
    g.globalAlpha = 1;
  }
  function pas(beh, y, barva, grad, a) {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = a;
    g.fillStyle = rgb(LINKA2); g.fillRect(X(0), y - 1, X(24) - X(0), 2);                 /* nesvítí: tmavá stopa */
    g.globalCompositeOperation = 'lighter';
    for (const b of beh) {
      const lv = b[2]; if (!lv) continue;
      const x0 = X(b[0]), w = X(b[1]) - x0, v = 1.5 + 3.5 * lv;
      g.globalAlpha = a * lv;                                                               /* jas pásu = výkon lampy */
      g.save(); g.translate(0, y); g.scale(1, 22 * lv); g.fillStyle = grad; g.fillRect(x0, -1, w, 2); g.restore();
      g.fillStyle = S.rgba(barva, 1); g.fillRect(x0, y - v, w, 2 * v);
    }
    g.globalAlpha = 1;
  }
  function casovaOsa() {
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = rgb(LINKA); g.fillRect(X(0), O.dno, X(24) - X(0), 1);
    if (mezeraA > 0.01) {                                                                   /* 19:00–22:00: plán svítí naplno, provoz by stačil na 75 % */
      const x0 = X(19), x1 = X(22), y0 = O.horni - 30, y1 = O.yProvoz + 24, gr = g.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, S.rgba(S.PLAN, 0)); gr.addColorStop(0.3, S.rgba(S.PLAN, 0.07 * mezeraA)); gr.addColorStop(1, S.rgba(S.PLAN, 0.09 * mezeraA));
      g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    if (najeti !== null && !tahne) {
      const hh = Math.floor(najeti);
      g.fillStyle = S.rgba(S.PLAN, 0.06); g.fillRect(X(hh), O.horni - 10, X(hh + 1) - X(hh), O.yProvoz + 22 - O.horni + 10);
    }
    if (odhal > 0.01) {                                                                     /* křivka aut: teplé světlo, kreslí se zleva */
      g.save(); g.beginPath(); g.rect(X(0) - 12, O.horni - 80, X(odhal) - X(0) + 12, 300); g.clip();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = PLNI; g.fill(PLOCHA);
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = S.rgba(S.TEPLA, 0.07); g.lineWidth = 16; g.stroke(KRIVKA);
      g.strokeStyle = S.rgba(S.TEPLA, 0.22); g.lineWidth = 6; g.stroke(KRIVKA);
      g.strokeStyle = S.rgba(S.JADRO, 0.95); g.lineWidth = 2.5; g.stroke(KRIVKA);
      g.restore();
      if (kresleni !== null && odhal < 24) { g.globalCompositeOperation = 'lighter'; S.zar(g, X(odhal), Yk(aut(odhal)), 40, 0.9, S.TEPLA); }
    }
    if (znackyA > 0.01) {                                                                   /* tiché značky z úvodu: 3:00 a 15:00 */
      g.globalCompositeOperation = 'lighter';
      for (const hh of [3, 15]) {
        const a = znackyA * S.hladce((odhal - hh) / 0.4); if (a <= 0.01) continue;
        g.globalAlpha = a; S.zar(g, X(hh), Yk(AUT[hh]), 22, 0.8, S.TEPLA);
        g.fillStyle = S.rgba(S.JADRO, 1); g.beginPath(); g.arc(X(hh), Yk(AUT[hh]), 3.5, 0, 6.2832); g.fill();
      }
      g.globalAlpha = 1;
    }
    if (pasA > 0.01) { pas(BEH_PLAN, O.yPlan, S.PLAN, PAS_P, pasA); pas(BEH_PROVOZ, O.yProvoz, S.TEPLA, PAS_T, pasA); }
    if (hlavaA > 0.01) {                                                                    /* ukazatel času: studená svislice, teplý bod na křivce */
      const x = X(hod), y = Yk(aut(hod));
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = hlavaA;
      g.fillStyle = S.rgba(S.PLAN, 0.42); g.fillRect(x - 1, O.horni - 6, 2, O.yProvoz + 16 - O.horni + 6);
      g.globalCompositeOperation = 'lighter';
      S.zar(g, x, y, 46, 0.95, S.TEPLA);
      g.fillStyle = S.rgba(S.JADRO, 1); g.beginPath(); g.arc(x, y, 5.5, 0, 6.2832); g.fill();
      g.globalAlpha = 1;
    }
  }

  function kresli(dt) {
    const den = obloha(hod);
    domy(den24(hod), den);
    ulice(den);
    kaluze(DAL, 534, 150, 12, 0.7 * jasDal, 1);
    kaluze(BLIZ, 596, 200, 22, 0.85 * jasBliz, chladBliz);
    rada(DAL, jasDal, S.PLAN);
    const hustota = (k === 3 && !tazenoTed ? 4 * tedStav().n : aut(hod)) / MAXA, sila = 1 - 0.35 * den;
    auta(PRUHY[0], hustota, sila, dt);
    auta(PRUHY[1], hustota, sila, dt);
    rada(BLIZ, jasBliz, mix(S.TEPLA, S.PLAN, chladBliz));
    casovaOsa();
    vypis();
  }

  /* ---------- text a popisky (zapisuje se jen při změně) ---------- */
  const el = sel => s.querySelector(sel);
  const elN = el('.ul-n'), elKurzor = el('.ul-kurzor'), elNaj = el('.ul-najeti'), elVPlan = el('.ul-v-plan'), elVProvoz = el('.ul-v-provoz');
  const elNadTed = el('.ul-nad-ted'), elNTed = el('.ul-n-ted'), osa = el('.ul-osa');
  const vzd = window.DATA.fakta && window.DATA.fakta.fakulta && window.DATA.fakta.fakulta.vzdalenost_slovy;
  if (vzd) el('.ul-vzdalenost').textContent = vzd;
  [[el('.ul-z3'), 3], [el('.ul-z15'), 15]].forEach(([e, hh]) => { e.style.left = X(hh) + 'px'; e.style.top = (Yk(AUT[hh]) - 46) + 'px'; });
  const POPISY = [[0, 0], [6, 0], [12, 0], [18, 0], [24, 0], [19, 1], [22, 1]].map(([hh, mez]) => {
    const e = document.createElement('span');
    e.className = 'ul-hod' + (mez ? ' mez skryt' : ''); e.textContent = hh + ':00'; e.style.left = (X(hh) - OSA.l) + 'px';
    osa.insertBefore(e, elKurzor);
    return { hh, mez, e, skryt: !!mez };
  });
  const posl = {};
  const nastav = (klic, e, text, html) => { if (posl[klic] === text) return; posl[klic] = text; if (html) e.innerHTML = text; else e.textContent = text; };

  function vypis() {
    nastav('n', elN, cz(aut(hod)));
    nastav('kurzor', elKurzor, S.cas(hod));
    elKurzor.style.transform = 'translateX(' + (X(hod) - OSA.l).toFixed(1) + 'px)';
    elKurzor.style.opacity = hlavaA.toFixed(2);
    if (posl.aria !== Math.floor(hod)) { posl.aria = Math.floor(hod); osa.setAttribute('aria-valuenow', posl.aria); }
    for (const p of POPISY) {
      let vid = p.mez ? k === 2 : !(k === 2 && p.hh === 18);
      if (Math.abs(X(p.hh) - X(hod)) < 64) vid = false;                                  /* uvolní místo pro čas ukazatele */
      if (vid === p.skryt) { p.skryt = !vid; p.e.classList.toggle('skryt', !vid); }
    }
    const hv = najeti !== null && !tahne ? Math.floor(najeti) + 0.5 : hod;
    const vyk = r => { const v = vykon(r, hv); return v ? Math.round(v * 100) + ' %' : 'nesvítí'; };
    nastav('vp', elVPlan, vyk(PLAN)); nastav('vb', elVProvoz, vyk(PROVOZ));
    if (najeti !== null && !tahne) {
      const hh = Math.floor(najeti);
      elNaj.style.transform = 'translateX(' + (X(hh + 0.5) - OSA.l).toFixed(1) + 'px)';
      nastav('naj', elNaj, '<b>' + hh + ':00</b> · <i>' + cz(AUT[hh]) + '</i> aut za hodinu', true);
      elNaj.classList.add('je-videt');
    } else elNaj.classList.remove('je-videt');
    if (k === 3) {
      const st = tedStav(), uu = tedOd ? Math.max(0, Math.min(1, (performance.now() - tedOd) / 1300)) : 1;
      s.classList.toggle('ul-zive', st.zive);
      nastav('nadTed', elNadTed, st.zive ? 'Právě teď · ' + hm(st.od) + '–' + hm(st.do) : 'Obvykle v tuto dobu');
      nastav('nTed', elNTed, cz(st.n * (1 - Math.pow(1 - uu, 3))));
    }
  }

  /* ---------- právě teď: živé číslo ze senzoru (api/ted jen na webu), jinak obvyklá hodnota pro tuto hodinu ---------- */
  let zive = null, dotazBezi = false, dotazCas = 0, pokusu = 0;
  const tedHodina = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  function tedStav() {
    const ted = new Date();
    if (zive) {
      const stari = ted - zive.konec;
      if (stari < 60 * 60e3 && stari > -15 * 60e3) return { n: zive.aut, zive: true, od: new Date(zive.konec.getTime() - 15 * 60e3), do: zive.konec };
    }
    const l = S.ladeni('hodina'), hh = typeof l === 'number' && isFinite(l) ? Math.floor(den24(l)) : ted.getHours();
    const vikend = ted.getDay() === 0 || ted.getDay() === 6;
    return { n: Math.round((vikend ? VIKEND : AUT)[hh] / 4), zive: false };
  }
  function nactiTed() {
    const l = S.ladeni('ted');
    if (typeof l === 'number' && isFinite(l)) {                                           /* ladění: ?ted=195, okno končí v ?hodina= nebo teď */
      const lh = S.ladeni('hodina'), d = new Date();
      if (typeof lh === 'number' && isFinite(lh)) d.setHours(0, Math.round(den24(lh) * 60), 0, 0);
      zive = { aut: Math.round(l), konec: new Date(Math.floor(d.getTime() / 9e5) * 9e5) }; return;
    }
    if (location.protocol === 'file:' || !window.fetch || dotazBezi) return;
    if (zive && Date.now() - dotazCas < 5 * 60e3 && Date.now() - zive.konec < 45 * 60e3) return;
    dotazBezi = true; dotazCas = Date.now();
    const ac = window.AbortController ? new AbortController() : null;
    const limit = setTimeout(() => { if (ac) ac.abort(); }, 15000);                         /* studený start funkce trvá až asi 12 s */
    fetch('api/ted', { cache: 'no-store', signal: ac ? ac.signal : undefined })
      .then(r => r.ok ? r.json() : Promise.reject(new Error('api/ted ' + r.status)))
      .then(j => {
        const n = Number(j.aut), konec = new Date(j.konec_utc);
        if (!(n >= 0 && n < 5000) || isNaN(konec.getTime())) return;
        zive = { aut: Math.round(n), konec };
        if (k === 3) tedOd = performance.now();
        /* uložená odpověď může být stará (mezipaměť na serveru se obnovuje na pozadí): zkusit znovu za chvíli */
        if (Date.now() - konec.getTime() > 45 * 60e3 && pokusu++ < 3) setTimeout(() => { dotazCas = 0; nactiTed(); }, 9000);
      })
      .catch(() => {})
      .then(() => { clearTimeout(limit); dotazBezi = false; });
  }

  /* ---------- kroky, vstup, myš ---------- */
  function cilKroku(n) {
    const l = S.ladeni('hodina');
    if (typeof l === 'number' && isFinite(l)) return den24(l);
    return n >= 3 ? tedHodina() : CIL[n];
  }
  s.addEventListener('krok', e => {
    const n = e.detail.k, cil = cilKroku(n), hned = e.detail.hned || REDUKCE;
    if (hned) { hod = cil; tween = null; skok = true; kresleni = null; odhal = 24; }
    else {
      const zpet = n < k;
      /* krok 2: nejdřív se změní světlo (bližší lampy zteplají a ztlumí se), pak čas běží do 22:00 */
      tween = { od: hod, do: cil, t0: performance.now() + (!zpet && n === 2 ? 1500 : 0), ms: zpet ? 1100 : [1200, 2300, 4600, 1500][n] };
    }
    if (n === 3) { tedOd = hned ? 0 : performance.now() + 700; tazenoTed = false; nactiTed(); }
    k = n;
  });
  s.addEventListener('vstup', e => {
    nactiTed();
    if (e.detail.dopredu && !REDUKCE) { kresleni = performance.now(); odhal = 0; }      /* křivka dne se nakreslí zleva */
  });
  s.addEventListener('tisk', () => { k = 2; hod = 19.5; tween = null; kresleni = null; odhal = 24; skok = true; pohyb(0); kresli(0); });

  function pohyb(dt) {
    const ted = performance.now();
    if (tween && ted >= tween.t0) {
      const uu = Math.min(1, (ted - tween.t0) / tween.ms), e = uu < 0.5 ? 4 * uu * uu * uu : 1 - Math.pow(-2 * uu + 2, 3) / 2;
      hod = tween.od + (tween.do - tween.od) * e;
      if (uu >= 1) tween = null;
    }
    if (kresleni !== null) { const uu = Math.min(1, (ted - kresleni) / 1800); odhal = 24 * (1 - Math.pow(1 - uu, 3)); if (uu >= 1) kresleni = null; }
    const cDal = vykon(PLAN, hod), cBliz = vykon(k >= 2 ? PROVOZ : PLAN, hod);
    const cChlad = k >= 2 ? 0 : 1, cPas = k >= 2 ? 1 : 0, cMez = k === 2 ? 1 : 0, cZn = k <= 1 ? 1 : 0, cHlava = S.hladce((odhal - hod) / 0.6);
    if (skok) { jasDal = cDal; jasBliz = cBliz; chladBliz = cChlad; pasA = cPas; mezeraA = cMez; znackyA = cZn; hlavaA = cHlava; }
    else {
      jasDal = S.plynule(jasDal, cDal, dt, 4); jasBliz = S.plynule(jasBliz, cBliz, dt, k >= 2 ? 2.2 : 4);
      chladBliz = S.plynule(chladBliz, cChlad, dt, 2.4); pasA = S.plynule(pasA, cPas, dt, 3); mezeraA = S.plynule(mezeraA, cMez, dt, 2.5);
      znackyA = S.plynule(znackyA, cZn, dt, 5); hlavaA = S.plynule(hlavaA, cHlava, dt, 8);
    }
    if (!REDUKCE) tAut += dt;
  }

  const hZ = e => {
    const r = osa.getBoundingClientRect(), x = OSA.l + (e.clientX - r.left) * OSA.w / r.width;
    return Math.max(0, Math.min(23.99, (x - O.x0) / (O.x1 - O.x0) * 24));
  };
  osa.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    tahne = true; tween = null; kresleni = null; odhal = 24; hod = hZ(e); najeti = hod;
    if (k === 3) tazenoTed = true;
    osa.classList.add('tahne');
    try { osa.setPointerCapture(e.pointerId); } catch (_) { /* bez zachycení se táhne jen nad osou */ }
    e.preventDefault();
  });
  osa.addEventListener('pointermove', e => { const h = hZ(e); najeti = h; if (tahne) hod = h; });
  const pust = () => { tahne = false; osa.classList.remove('tahne'); };
  osa.addEventListener('pointerup', pust);
  osa.addEventListener('pointercancel', pust);
  osa.addEventListener('pointerleave', () => { if (!tahne) najeti = null; });

  S.smycka(s, (t, dt) => { pohyb(dt); kresli(dt); skok = false; });
  nactiTed();                                                                                /* živé číslo se začne stahovat hned po načtení */
  pohyb(0); kresli(0); skok = true;
})();
