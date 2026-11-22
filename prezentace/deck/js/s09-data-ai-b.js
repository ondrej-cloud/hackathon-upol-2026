/* 09 · data a AI, varianta b (malá): sedm lamp v řadě, každá u svého zdroje; jejich světlo steče po pravoúhlém vedení
   (jako vedení v plánu) do jednoho řádku „model provozu“. Na společném vedení se světlo sčítá, takže sílí, jak se přidávají zdroje.
   Jas lampy = na kolika místech zdroj měří provoz (data-mist ukazuje do DATA.fakta), zdroje bez měření svítí slabě (KONTEXT).
   Žádné záře letící po drahách, žádný bod modelu: vedení jen vyrůstá a řádek modelu se rozjasní.
   Ladění: ?vstup=0.9 zastaví rozsvěcení lamp v čase 0,9 s, ?tok=0.8 zastaví tok světla v čase 0,8 s. */
(function () {
  'use strict';
  const s = document.getElementById('s-data-ai-b'); if (!s) return;
  /* Bez přepínače variant (js/00-varianty.js) rozhodne adresa: ?var=data-ai:b ukáže tuhle variantu místo dnešní, jinak zůstane dnešní. */
  if (!window.Varianty) {
    const v = (new URLSearchParams(location.search).get('var') || '').split(',').indexOf('data-ai:b') >= 0;
    const pryc = v ? document.getElementById('s-data-ai') : s;
    if (pryc) pryc.remove();
    if (!v) return;
  }
  if (!window.Svetlo) return;
  const S = window.Svetlo;
  const c = s.querySelector('.dab-platno'), g = c.getContext('2d');
  const stitek = s.querySelector('.dab-model');

  /* čísla z DATA.fakta (v HTML jsou jen jako záloha) */
  const fakt = cesta => cesta.split('.').reduce((o, k) => (o == null ? o : o[k]), window.DATA && window.DATA.fakta);
  const cz = n => (window.cisloCz ? window.cisloCz(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));   /* 13 362 */
  s.querySelectorAll('[data-fakt]').forEach(el => { const n = fakt(el.dataset.fakt); if (typeof n === 'number') el.textContent = cz(n); });

  /* geometrie: řádky po 84 px, lampy ve sloupci LX, řádek modelu YM (prostřední řádek), vedení končí v XE */
  const Y0 = 300, DY = 84, LX = 790, XE = 1436, R = 18, XS = 1150 + 46 + R;   /* XS: první soutok na řádku modelu */
  const radky = Array.from(s.querySelectorAll('.dab-zdroj'));
  const STRED = (radky.length - 1) / 2, YM = Y0 + DY * STRED;
  s.style.setProperty('--ym', YM + 'px');
  const mista = radky.map(el => { const n = el.dataset.mist ? fakt(el.dataset.mist) : null; return typeof n === 'number' ? n : 0; });
  const MAX = Math.max(1, Math.max.apply(null, mista));
  const KONTEXT = 0.26;                                          /* jas zdroje, který provoz neměří */

  /* vedení: vodorovně od lampy, zatáčka (poloměr R) do svislé ve sloupci tx, zatáčka zpět do vodorovné v řádku modelu.
     Vnější řádky zatáčí dál vpravo, takže se vedení nekříží a na společném úseku se přidávají postupně. */
  const zdroje = radky.map((el, i) => {
    const y = Y0 + DY * i, d = i - STRED, body = [[LX, y]];
    el.style.setProperty('--y', y + 'px');
    if (Math.abs(d) < 0.01) body.push([XE, y]);
    else {
      const sm = d < 0 ? 1 : -1, tx = 1150 + 46 * Math.abs(d), q = sm * Math.PI / 2;   /* sm: nahoře dolů (1), dole nahoru (-1) */
      body.push([tx - R, y]);
      for (let j = 1; j <= 8; j++) { const a = -q + q * j / 8; body.push([tx - R + R * Math.cos(a), y + sm * R + R * Math.sin(a)]); }
      body.push([tx, YM - sm * R]);
      for (let j = 1; j <= 8; j++) { const a = Math.PI - q * j / 8; body.push([tx + R + R * Math.cos(a), YM - sm * R + R * Math.sin(a)]); }
      body.push([XE, YM]);
    }
    const delky = [0];
    for (let j = 1; j < body.length; j++) delky.push(delky[j - 1] + Math.hypot(body[j][0] - body[j - 1][0], body[j][1] - body[j - 1][1]));
    const sila = mista[i] ? Math.sqrt(mista[i] / MAX) : KONTEXT;
    return { el, y, sila, body, delky, a: 0, u: 0 };
  });
  const VAHA = zdroje.reduce((a, z) => a + z.sila, 0);

  const ZAPNI = i => 0.3 + 0.18 * i, DOBA_ZAPNUTI = 0.5;      /* rozsvícení i-té lampy po vstupu na snímek (s) */
  const VYRAZ = i => 0.07 * i, DOBA_TOKU = 1.35;              /* odchod světla i-tého zdroje (s) */
  const plynuly = u => { u = Math.max(0, Math.min(1, u)); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const ladVstup = S.ladeni('vstup'), ladTok = S.ladeni('tok');
  const ted = () => performance.now() / 1000;
  let k = 0, tVstup = -1e3, tTok = -1e3, tok = 0, m = 0, minule = '';

  function stav() {
    const tv = ladVstup !== null ? ladVstup : ted() - tVstup, tt = ladTok !== null ? ladTok : ted() - tTok;
    zdroje.forEach((z, i) => {
      z.a = S.hladce((tv - ZAPNI(i)) / DOBA_ZAPNUTI);
      if (k >= 1 || ladTok !== null) z.u = plynuly((tt - VYRAZ(i)) / DOBA_TOKU);
    });
    const t = ladTok !== null ? 1 : tok;
    m = t * zdroje.reduce((a, z) => a + z.sila * S.hladce((z.u - 0.86) / 0.14), 0) / VAHA;
  }

  /* jedno vedení od lampy po čelo světla (z.u = kolik z cesty urazilo); jen vyrůstá, bez zářícího čela */
  function vedeni(z, t) {
    const L = z.delky[z.delky.length - 1] * z.u;
    let j = 1;
    while (j < z.body.length - 1 && z.delky[j] < L) j++;
    const a = z.body[j - 1], b = z.body[j], d = Math.min(1, (L - z.delky[j - 1]) / Math.max(1e-6, z.delky[j] - z.delky[j - 1]));
    g.beginPath(); g.moveTo(z.body[0][0], z.body[0][1]);
    for (let n = 1; n < j; n++) g.lineTo(z.body[n][0], z.body[n][1]);
    g.lineTo(a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d);
    g.strokeStyle = S.rgba(S.TEPLA, 1); g.lineCap = 'round'; g.lineJoin = 'round';
    [[7, 0.07], [2.5, 0.42]].forEach(([w, al]) => { g.lineWidth = w; g.globalAlpha = al * t * (0.55 + 0.45 * z.sila); g.stroke(); });
    g.globalAlpha = 1;
  }

  function lampa(z, a) {                                        /* lampa zdroje: malá záře a jasné jádro, velikost i jas podle z.sila */
    S.zar(g, LX, z.y, 12 + 30 * z.sila, (0.22 + 0.7 * z.sila) * a);
    g.fillStyle = S.rgba(S.JADRO, a * (0.45 + 0.55 * z.sila)); g.beginPath(); g.arc(LX, z.y, 3.2 + 2.6 * z.sila, 0, 6.2832); g.fill();
  }

  function kresli() {
    stav();
    const t = ladTok !== null ? 1 : tok;
    const otisk = k + '|' + t.toFixed(3) + '|' + zdroje.map(z => z.a.toFixed(3) + ',' + z.u.toFixed(3)).join(';');
    if (otisk === minule) return;                               /* nic se nezměnilo: nekreslit */
    minule = otisk;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1920, 1080);
    g.globalCompositeOperation = 'lighter';                     /* na společném vedení se světlo sčítá */
    if (t > 0.002) zdroje.forEach(z => { if (z.u > 0.002) vedeni(z, t); });
    if (m > 0.002) {                                            /* řádek modelu: co doteklo, se slije do jednoho širšího pruhu světla */
      g.beginPath(); g.moveTo(XS, YM); g.lineTo(XE, YM); g.strokeStyle = S.rgba(S.TEPLA, 1); g.lineCap = 'round';
      [[12, 0.06], [4, 0.22]].forEach(([w, al]) => { g.lineWidth = w; g.globalAlpha = al * m; g.stroke(); });
      g.globalAlpha = 1;
    }
    zdroje.forEach(z => { if (z.a >= 0.002) lampa(z, z.a); });
    g.globalCompositeOperation = 'source-over';
    zdroje.forEach(z => { z.el.style.opacity = (z.a * (0.55 + 0.45 * Math.max(z.sila, 0.5))).toFixed(3); });
    stitek.style.opacity = Math.pow(Math.max(0, m), 0.8).toFixed(3);
  }

  /* Snímek má jediný stisk. Vnější krok 0 = lampy se rozsvítí a po AUTO_TOK vteřinách jejich světlo samo steče do modelu
     (vnitřní stavy 0 a 1), vnější krok 1 = vedení zhasne a je vidět výsledek (vnitřní stav 2). */
  const AUTO_TOK = 1.95;
  let vnejsi = 0;
  function spustTok(hned) { tTok = hned ? -1e3 : ted(); tok = 1; zdroje.forEach(z => { z.u = 0; }); }
  s.addEventListener('vstup', e => {
    if (e.detail.dopredu && vnejsi === 0 && !S.REDUKCE) {
      k = 0; tok = 0; zdroje.forEach(z => { z.u = 0; }); tVstup = ted(); tTok = -1e3;
    } else { tVstup = -1e3; if (k < 1) { spustTok(true); k = 1; } }   /* skok z adresy nebo návrat: hotový stav */
    minule = ''; kresli();
  });
  s.addEventListener('krok', e => {
    const hned = e.detail.hned || S.REDUKCE; vnejsi = e.detail.k;
    const novy = vnejsi >= 1 ? 2 : (k >= 1 ? 1 : 0);
    if (novy >= 1 && k < 1) spustTok(hned);
    if (hned) tok = novy >= 1 ? 1 : 0;
    k = novy; minule = '';
  });
  s.addEventListener('tisk', () => { k = 2; tVstup = tTok = -1e3; tok = 1; minule = ''; kresli(); });

  S.smycka(s, (t, dt) => {
    if (vnejsi === 0 && k === 0 && tVstup > 0 && ted() - tVstup > AUTO_TOK) { spustTok(false); k = 1; minule = ''; }
    tok = k >= 1 ? 1 : S.plynule(tok, 0, dt, 5);
    kresli();
  });
})();
