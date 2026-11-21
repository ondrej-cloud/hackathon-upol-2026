/* 09 · data a AI: zdroje dat jako body světla, v kroku 1 jejich světlo steče po esovitých drahách do bodu modelu.
   Dráhy jsou u modelu vodorovné, takže se před ním slijí do jednoho svazku; model sílí, jak světlo dorazí.
   Ladění: ?vstup=0.9 zastaví rozsvěcení zdrojů v čase 0,9 s, ?tok=0.8 zastaví tok světla (krok 1) v čase 0,8 s. */
(function () {
  'use strict';
  const s = document.getElementById('s-data-ai');
  if (!s || !window.Svetlo) return;
  const S = window.Svetlo;
  const c = s.querySelector('.da-platno'), g = c.getContext('2d');
  const stitek = s.querySelector('.da-model');
  const M = { x: +c.dataset.mx, y: +c.dataset.my };
  const ZAPNI = i => 0.25 + 0.17 * i, DOBA_ZAPNUTI = 0.7;     /* rozsvícení i-tého zdroje po vstupu na snímek (s) */
  const VYRAZ = i => 0.05 + 0.11 * i, DOBA_TOKU = 1.5;         /* odchod světla i-tého zdroje v kroku 1 (s) */
  const plynuly = u => { u = Math.max(0, Math.min(1, u)); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };

  const zdroje = Array.from(s.querySelectorAll('.da-zdroj')).map(el => {
    const x = +el.dataset.x, y = +el.dataset.y, sila = +(el.dataset.sila || 0.6), dx = M.x - x, body = [], delky = [0];
    el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
    for (let j = 0; j <= 80; j++) {                             /* kubická křivka: u zdroje i u modelu vodorovně */
      const u = j / 80, v = 1 - u;
      body.push([v * v * v * x + 3 * v * v * u * (x + 0.45 * dx) + 3 * v * u * u * (M.x - 0.5 * dx) + u * u * u * M.x,
                 v * v * v * y + 3 * v * v * u * y + 3 * v * u * u * M.y + u * u * u * M.y]);
      if (j) delky.push(delky[j - 1] + Math.hypot(body[j][0] - body[j - 1][0], body[j][1] - body[j - 1][1]));
    }
    return { el, x, y, sila, body, delky, a: 0, u: 0 };
  });
  const VAHA = zdroje.reduce((a, z) => a + z.sila, 0);

  const ladVstup = S.ladeni('vstup'), ladTok = S.ladeni('tok');
  const ted = () => performance.now() / 1000;
  let k = 0, tVstup = -1e3, tTok = -1e3, tok = 0, m = 0, minule = '';

  function stav() {
    const tv = ladVstup !== null ? ladVstup : ted() - tVstup, tt = ladTok !== null ? ladTok : ted() - tTok;
    zdroje.forEach((z, i) => {
      z.a = S.hladce((tv - ZAPNI(i)) / DOBA_ZAPNUTI);
      if (k >= 1) z.u = plynuly((tt - VYRAZ(i)) / DOBA_TOKU);
    });
    m = tok * zdroje.reduce((a, z) => a + z.sila * S.hladce((z.u - 0.8) / 0.2), 0) / VAHA;
  }

  /* jedna dráha světla od zdroje k čelu (z.u = kolik z cesty urazilo) */
  function draha(z) {
    const L = z.delky[z.delky.length - 1] * z.u;
    let j = 1;
    while (j < z.body.length - 1 && z.delky[j] < L) j++;
    const a = z.body[j - 1], b = z.body[j], d = (L - z.delky[j - 1]) / Math.max(1e-6, z.delky[j] - z.delky[j - 1]);
    const hx = a[0] + (b[0] - a[0]) * Math.min(1, d), hy = a[1] + (b[1] - a[1]) * Math.min(1, d);
    g.beginPath(); g.moveTo(z.x, z.y);
    for (let n = 1; n < j; n++) g.lineTo(z.body[n][0], z.body[n][1]);
    g.lineTo(hx, hy);
    const gr = g.createLinearGradient(z.x, 0, M.x, 0);
    gr.addColorStop(0, S.rgba(S.TEPLA, 0.55)); gr.addColorStop(1, S.rgba(S.JADRO, 1));
    g.strokeStyle = gr; g.lineCap = 'round'; g.lineJoin = 'round';
    [[9, 0.12], [2, 0.64]].forEach(([w, al]) => { g.lineWidth = w; g.globalAlpha = al * tok * (0.55 + 0.45 * z.sila); g.stroke(); });
    g.globalAlpha = 1;
    if (z.u < 1) S.zar(g, hx, hy, 50, 0.9 * tok * (1 - S.hladce((z.u - 0.82) / 0.18)));   /* čelo světla, u modelu splyne */
  }

  function tecka(x, y, r, al, gc) { gc = gc || g; gc.fillStyle = S.rgba(S.JADRO, al); gc.beginPath(); gc.arc(x, y, r, 0, 6.2832); gc.fill(); }
  function zdroj(gc, z, a) {                                    /* bod světla jednoho zdroje: záře a jasné jádro */
    gc.globalCompositeOperation = 'lighter';
    S.zar(gc, z.x, z.y, 36 + 78 * z.sila, (0.42 + 0.45 * z.sila) * a);
    tecka(z.x, z.y, 3 + 2.6 * z.sila, a, gc);
  }
  /* oblast, kam se kreslí: zdroje vlevo, model a jeho odlesk vpravo */
  const BOX = (() => {
    const x0 = Math.max(0, Math.min.apply(null, zdroje.map(z => z.x)) - 130), y0 = Math.max(0, Math.min.apply(null, zdroje.map(z => z.y)) - 130);
    const y1 = Math.min(1080, Math.max(M.y + 340, Math.max.apply(null, zdroje.map(z => z.y)) + 130));
    return [x0, y0, 1920 - x0, y1 - y0];
  })();
  let hvezdy = null;

  function kresli() {
    stav();
    const otisk = k + '|' + tok.toFixed(3) + '|' + zdroje.map(z => z.a.toFixed(3) + ',' + z.u.toFixed(3)).join(';');
    if (otisk === minule) return;                               /* nic se nezměnilo: nekreslit */
    minule = otisk;
    g.globalCompositeOperation = 'source-over'; g.clearRect(BOX[0], BOX[1], BOX[2], BOX[3]);
    g.globalCompositeOperation = 'lighter';
    if (tok > 0.002) zdroje.forEach(z => { if (z.u > 0.002) draha(z); });
    if (zdroje.every(z => z.a >= 1)) {                          /* všechny zdroje svítí naplno: jedna hotová vrstva místo sedmi září */
      if (!hvezdy) { hvezdy = document.createElement('canvas'); hvezdy.width = 1920; hvezdy.height = 1080; zdroje.forEach(z => zdroj(hvezdy.getContext('2d'), z, 1)); }
      g.drawImage(hvezdy, BOX[0], BOX[1], BOX[2], BOX[3], BOX[0], BOX[1], BOX[2], BOX[3]);
    } else zdroje.forEach(z => { if (z.a >= 0.002) zdroj(g, z, z.a); });
    if (m > 0.002) {                                            /* model: nejsilnější světlo snímku */
      S.zar(g, M.x, M.y, 80 + 250 * m, 0.3 + 0.7 * m);
      g.save(); g.translate(M.x, M.y); g.scale(1, 0.032);        /* tenký vodorovný odlesk */
      const r = 430 * m, gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, S.rgba(S.JADRO, 0.5 * m)); gr.addColorStop(0.3, S.rgba(S.TEPLA, 0.16 * m)); gr.addColorStop(1, S.rgba(S.TEPLA, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); g.restore();
      tecka(M.x, M.y, 5 + 6 * m, m);
    }
    zdroje.forEach(z => { z.el.style.opacity = z.a.toFixed(3); });
    stitek.style.opacity = S.hladce((m - 0.45) / 0.4).toFixed(3);
  }

  /* Krátká verze: snímek má jediný stisk. Vnější krok 0 = zdroje se rozsvítí a po AUTO_TOK vteřinách jejich světlo samo steče
     do modelu (vnitřní stavy 0 a 1), vnější krok 1 = využití AI (vnitřní stav 2). */
  const AUTO_TOK = 2.0;
  let vnejsi = 0;
  function spustTok(hned) { tTok = hned ? -1e3 : ted(); tok = 1; zdroje.forEach(z => { z.u = 0; }); }
  s.addEventListener('vstup', e => {
    if (e.detail.dopredu && vnejsi === 0 && !S.REDUKCE) {       /* příchod zepředu: zdroje se rozsvítí znovu a tok se spustí sám */
      k = 0; tok = 0; zdroje.forEach(z => { z.u = 0; }); tVstup = ted(); tTok = -1e3;
    } else { tVstup = -1e3; if (k < 1) { spustTok(true); k = 1; } }   /* skok z adresy nebo návrat: hotový stav */
    minule = ''; kresli();
  });
  s.addEventListener('krok', e => {
    const hned = e.detail.hned || S.REDUKCE; vnejsi = e.detail.k;
    const novy = vnejsi >= 1 ? 2 : (k >= 1 ? 1 : 0);
    if (novy >= 1 && k < 1) spustTok(hned);                     /* světlo vyrazí ke modelu */
    if (hned) tok = novy >= 1 ? 1 : 0;
    k = novy; minule = '';
  });
  s.addEventListener('tisk', () => { k = 2; tVstup = tTok = -1e3; tok = 1; minule = ''; kresli(); });

  S.smycka(s, (t, dt) => {
    if (vnejsi === 0 && k === 0 && tVstup > 0 && ted() - tVstup > AUTO_TOK) { spustTok(false); k = 1; minule = ''; }   /* tok bez stisku */
    tok = k >= 1 ? 1 : S.plynule(tok, 0, dt, 5);               /* zpět na krok 0: dráhy pohasnou */
    kresli();
  });
})();
