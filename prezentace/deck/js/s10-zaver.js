/* 10 · závěr. Krok 0: graf světla v sále za celou prezentaci. Úrovně se berou z data-sal hlavních snímků (bez data-zaloha)
   až po tento snímek, chybějící = 50; popisek z data-kratce, jinak z data-nazev. Pás světla se vykreslí jednou do dvou vrstev (bez posledního bloku a celý), pak se jen
   odkrývá zleva doprava a poslední blok „teď“ se rozsvítí prolnutím. Krok 1: titulní lampa přes Svetlo.lampa, jas 0 → 50 → 100 %.
   Ladění: ?graf=1.2 zastaví kreslení grafu v čase 1,2 s, ?lampa=1.0 zastaví rozsvěcení lampy v čase 1,0 s. */
(function () {
  'use strict';
  const s = document.getElementById('s-zaver');
  if (!s || !window.Svetlo) return;
  const S = window.Svetlo;
  /* varianta prvního stavu (noc 22. 11.): a = tenhle graf, b = ulice lamp (kreslí js/s10-zaver0-b.js, graf se tu nekreslí) */
  const zAdresy = ((new URLSearchParams(location.search).get('var') || '').match(/(?:^|,)zaver0:([a-z])/i) || [])[1];
  const VAR0 = String((window.Varianty && Varianty.get('zaver0')) || zAdresy || 'a').toLowerCase();
  if (VAR0 === 'c') s.dataset.zaver0 = 'c';                     /* c = graf září místo plochy (css/s10-zaver0-c.css) */
  const X0 = 150, X1 = 1770, Y0 = 760, VYSKA = 400;            /* pás grafu: šířka, základna a výška pro 100 % */
  const g = s.querySelector('.za-platno').getContext('2d');
  const popisky = s.querySelector('.za-popisky'), cislo = s.querySelector('.za-cislo');
  const ladGraf = S.ladeni('graf'), ladLampa = S.ladeni('lampa');
  const ted = () => performance.now() / 1000;
  const y = l => Y0 - VYSKA * l;

  let urovne = null, w = 0, r = 0, TA = 0, cely = null, bez = null, stitky = [], lampa = false;
  let k = 0, tGraf = -1e3, tLampa = -1e3, jas = 0, minule = '';

  /* horní obrys pásu: rovné úseky po snímcích, měkké přechody mezi nimi, na krajích náběh od základny */
  function cesta(gc, ur) {
    const n = ur.length;
    gc.beginPath(); gc.moveTo(X0, Y0);
    gc.bezierCurveTo(X0 + r * 0.5, Y0, X0 + r * 0.5, y(ur[0]), X0 + r, y(ur[0]));
    for (let i = 0; i < n; i++) {
      const xb = X0 + (i + 1) * w;
      if (i < n - 1) { gc.lineTo(xb - r, y(ur[i])); gc.bezierCurveTo(xb, y(ur[i]), xb, y(ur[i + 1]), xb + r, y(ur[i + 1])); }
      else { gc.lineTo(X1 - r, y(ur[i])); gc.bezierCurveTo(X1 - r * 0.5, y(ur[i]), X1 - r * 0.5, Y0, X1, Y0); }
    }
  }
  /* úroveň obrysu v bodě x (pro čelo světla při odkrývání) */
  function urovenV(x, ur) {
    const i = Math.max(0, Math.min(ur.length - 1, Math.floor((x - X0) / w))), xa = X0 + i * w, xb = xa + w;
    if (x > xb - r && i < ur.length - 1) return S.mezi(ur[i], ur[i + 1], S.hladce((x - xb + r) / (2 * r)));
    if (x < xa + r && i > 0) return S.mezi(ur[i - 1], ur[i], S.hladce((x - xa + r) / (2 * r)));
    return ur[i];
  }
  /* jedna vrstva pásu: záře, výplň (čím výš, tím jasnější) a světelná hrana */
  /* varianta c: týž obrys kreslený září místo plochy. Čára světla (jasná, kde sál svítil víc), kolem ní rozptýlené světlo
     a pod ní jen slabý svit dolů; popisky větší (css/s10-zaver0-c.css). */
  function vrstvaC(ur) {
    const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080;
    const gc = cv.getContext('2d'), blur = typeof gc.filter === 'string';
    const svit = gc.createLinearGradient(0, Y0 - VYSKA, 0, Y0);
    svit.addColorStop(0, S.rgba(JADRO_C, 0.16)); svit.addColorStop(0.25, S.rgba(S.TEPLA, 0.07)); svit.addColorStop(1, S.rgba(S.TEPLA, 0));
    const hrana = gc.createLinearGradient(0, Y0 - VYSKA, 0, Y0);
    hrana.addColorStop(0, S.rgba(JADRO_C, 1)); hrana.addColorStop(0.5, S.rgba(S.TEPLA, 0.75)); hrana.addColorStop(1, S.rgba(S.TEPLA, 0.1));
    gc.globalCompositeOperation = 'lighter';
    if (blur) gc.filter = 'blur(30px)';
    cesta(gc, ur); gc.closePath(); gc.fillStyle = svit; gc.fill();                 /* slabý svit pod čarou */
    gc.strokeStyle = hrana; gc.lineJoin = 'round'; gc.lineCap = 'round';
    [[blur ? 'blur(28px)' : 'none', 30, 0.5], [blur ? 'blur(10px)' : 'none', 12, 0.65], [blur ? 'blur(3px)' : 'none', 6, 0.8], ['none', 3.2, 1]].forEach(([f, lw, al]) => {
      if (blur) gc.filter = f;
      cesta(gc, ur); gc.lineWidth = lw; gc.globalAlpha = al; gc.stroke();
    });
    if (blur) gc.filter = 'none';
    gc.globalAlpha = 1;
    return cv;
  }
  const JADRO_C = S.JADRO;

  function vrstva(ur) {
    if (VAR0 === 'c') return vrstvaC(ur);
    const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080;
    const gc = cv.getContext('2d');
    const vypln = gc.createLinearGradient(0, Y0 - VYSKA, 0, Y0);
    vypln.addColorStop(0, S.rgba(S.JADRO, 0.46)); vypln.addColorStop(0.3, S.rgba(S.TEPLA, 0.30)); vypln.addColorStop(1, S.rgba(S.TEPLA, 0.035));
    if (typeof gc.filter === 'string') {                         /* rozptýlené světlo kolem pásu */
      gc.filter = 'blur(36px)'; gc.globalAlpha = 0.75; cesta(gc, ur); gc.closePath(); gc.fillStyle = vypln; gc.fill();
      gc.filter = 'none'; gc.globalAlpha = 1;
    }
    gc.globalCompositeOperation = 'lighter';
    cesta(gc, ur); gc.closePath(); gc.fillStyle = vypln; gc.fill();
    const hrana = gc.createLinearGradient(0, Y0 - VYSKA, 0, Y0);
    hrana.addColorStop(0, S.rgba(S.JADRO, 1)); hrana.addColorStop(0.5, S.rgba(S.TEPLA, 0.7)); hrana.addColorStop(1, S.rgba(S.TEPLA, 0.12));
    cesta(gc, ur); gc.strokeStyle = hrana; gc.lineJoin = 'round'; gc.lineCap = 'round';
    [[28, 0.05], [10, 0.14], [3, 0.9]].forEach(([lw, al]) => { gc.lineWidth = lw; gc.globalAlpha = al; gc.stroke(); });
    return cv;
  }

  function sestav() {
    if (urovne) return;
    const vsechny = Array.from(document.querySelectorAll('.slajd:not([data-zaloha])'));
    let konec = vsechny.indexOf(s);
    if (konec < 0) konec = vsechny.length - 1;
    const hlavni = vsechny.slice(0, konec + 1);
    urovne = hlavni.map(e => { const v = parseFloat(e.dataset.sal); return (isFinite(v) ? Math.max(0, Math.min(100, v)) : 50) / 100; });
    const n = urovne.length;
    w = (X1 - X0) / n; r = Math.min(26, w * 0.2);
    TA = n > 1 ? Math.max(1.4, Math.min(2.8, 0.26 * (n - 1))) : 0;
    cely = vrstva(urovne);
    bez = n > 1 ? vrstva(urovne.slice(0, -1).concat([0])) : null;
    popisky.textContent = '';
    popisky.classList.toggle('husto', w < 100);
    stitky = hlavni.map((e, i) => {
      const p = document.createElement('span');
      p.className = 'za-popisek' + (e === s ? ' ted' : '');
      p.textContent = e === s ? 'teď' : (e.dataset.kratce || e.dataset.nazev || '');   /* data-kratce: kratší název jen pro tenhle graf */
      p.style.left = (X0 + i * w) + 'px'; p.style.width = w + 'px';
      popisky.appendChild(p);
      return p;
    });
  }

  function nakresliLampu() {
    if (lampa) return;
    lampa = true;
    const LX = 1580, ZEM = 930, V = 662, sk = V / 668;           /* stejné místo jako na titulu: svítidlo 1311 × 268 */
    S.lampa(s.querySelector('.za-svetlo').getContext('2d'), LX, ZEM, V, 1);
    const p = S.lampa(s.querySelector('.za-stozar').getContext('2d'), LX, ZEM, V, 1, { bezSvetla: true });
    const gc = s.querySelector('.za-cocka').getContext('2d');
    gc.lineCap = 'round'; gc.strokeStyle = S.rgba(S.TEPLA, 0.3); gc.lineWidth = 3 * sk;       /* hrana stožáru přivrácená ke světlu */
    gc.beginPath(); gc.moveTo(LX - 6 * sk, ZEM - 4 * sk); gc.lineTo(LX - 6 * sk, ZEM - 582 * sk);
    gc.bezierCurveTo(LX - 6 * sk, ZEM - 654 * sk, LX - 58 * sk, ZEM - 678 * sk, LX - 130 * sk, ZEM - 678 * sk);
    gc.lineTo(LX - 218 * sk, ZEM - 678 * sk); gc.stroke();
    gc.globalCompositeOperation = 'lighter';
    S.zar(gc, p.x, p.y, 0.4 * V, 0.42);                          /* široká záře kolem svítidla jako na titulu */
    S.zar(gc, p.x, p.y, 0.16 * V, 0.5);
    gc.fillStyle = S.rgba(S.JADRO, 1); gc.beginPath(); gc.ellipse(p.x, p.y, 36 * sk, 6 * sk, 0, 0, 6.2832); gc.fill();
  }

  /* vrstva odkrytá do x = rx s měkkým okrajem (PERO px): plný výřez a za ním úzký pruh přes malé plátno s přechodem do ztracena;
     kreslí se jen pás, kde graf je (PAS_Y až PAS_Y + PAS_V), aby se každý snímek animace kreslilo co nejmíň */
  const PERO = 130, PAS_Y = Y0 - VYSKA - 90, PAS_V = VYSKA + 180;
  let pero = null, peroGr = null;
  function vyrez(img, x0, x1, alfa) {
    x0 = Math.max(0, Math.round(x0)); x1 = Math.min(1920, Math.round(x1));
    if (x1 <= x0 || alfa <= 0.003) return;
    g.globalAlpha = alfa; g.drawImage(img, x0, PAS_Y, x1 - x0, PAS_V, x0, PAS_Y, x1 - x0, PAS_V);
  }
  function odkryj(img, rx, alfa) {
    const x0 = Math.round(rx - PERO);
    vyrez(img, 0, x0, alfa);
    if (!pero) {
      pero = document.createElement('canvas'); pero.width = PERO; pero.height = PAS_V;
      peroGr = pero.getContext('2d').createLinearGradient(0, 0, PERO, 0);
      peroGr.addColorStop(0, 'rgba(0,0,0,1)'); peroGr.addColorStop(1, 'rgba(0,0,0,0)');
    }
    const p = pero.getContext('2d'), sx = Math.max(0, x0), sw = Math.min(1920, x0 + PERO) - sx;
    p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, PERO, PAS_V);
    if (sw > 0) p.drawImage(img, sx, PAS_Y, sw, PAS_V, sx - x0, 0, sw, PAS_V);
    p.globalCompositeOperation = 'destination-in'; p.fillStyle = peroGr; p.fillRect(0, 0, PERO, PAS_V);
    g.globalAlpha = alfa; g.drawImage(pero, x0, PAS_Y); g.globalAlpha = 1;
  }

  function kresliGraf(tg) {
    const n = urovne.length, hranice = X0 + (n - 1) * w;
    const u = TA > 0 ? S.hladce(tg / TA) : 1, rx = X0 + u * (hranice + PERO - X0), cx = rx - 0.45 * PERO;
    const a = n > 1 ? S.hladce((tg - TA - 0.3) / 0.9) : S.hladce(tg / 0.9);
    stitky.forEach((p, i) => p.classList.toggle('je', i === n - 1 ? a > 0.35 : cx > X0 + (i + 0.35) * w || u >= 1));
    s.classList.toggle('hotovo', tg > TA + 1.5);
    const otisk = rx.toFixed(1) + '|' + a.toFixed(3);
    if (otisk === minule) return;
    minule = otisk;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1920, 1080);
    g.globalCompositeOperation = 'lighter';
    if (bez && a < 1) { if (u < 1) odkryj(bez, rx, 1 - a); else vyrez(bez, 0, 1920, 1 - a); }
    if (a > 0) vyrez(cely, 0, 1920, a);
    g.globalAlpha = 1;
    if (bez && u < 1) {                                          /* čelo světla, které pás kreslí; před posledním blokem se zastaví */
      const hx = Math.min(cx, hranice - 1.2 * r), l = urovenV(hx, urovne.slice(0, -1).concat([0]));
      S.zar(g, hx, y(l), 60 + 50 * l, (0.35 + 0.55 * l) * S.hladce(tg / 0.3) * (1 - S.hladce((u - 0.8) / 0.2)));
    }
    if (a > 0 && a < 1) S.zar(g, X0 + (n - 0.5) * w, y(urovne[n - 1]), 300, 0.45 * Math.sin(Math.PI * a));   /* „teď“ se rozsvítí */
  }

  function jasLampy(tl) {                                       /* až graf zmizí: nejdřív na 50 % jako na konci titulu, pak naplno */
    if (VAR0 === 'b') return 1;                                   /* b: lampa „teď“ přijde z ulice už naplno, žádné ztmavnutí na 50 % */
    if (tl < 0.5) return 0;
    if (tl < 1.3) return 0.5 * S.hladce((tl - 0.5) / 0.8);
    if (tl < 1.7) return 0.5;
    return 0.5 + 0.5 * S.hladce((tl - 1.7) / 1.2);
  }

  function snimek(dt) {
    if (VAR0 !== 'b') sestav();
    nakresliLampu();
    if (VAR0 !== 'b') kresliGraf(ladGraf !== null ? ladGraf : ted() - tGraf);
    const tl = ladLampa !== null ? ladLampa : ted() - tLampa;
    const zb = k >= 1 && s.zbJas ? s.zbJas(tl) : null;          /* jen varianta b (js/s10-zaver0-b.js): lampa vyjde ze světla rovnou naplno */
    jas = k >= 1 ? (zb !== null ? zb : jasLampy(tl)) : S.plynule(jas, 0, dt, 9);
    /* b: lampa „teď“ je pořád naplno a titulní lampa z jejího světla jen vychází, proto popisek hned 100 % (nepočítá 33, 50 …
       během 0,3 s náběhu pod zalitím; sloučení 2. kola, pojistka k opravě celku 1f5d441) */
    const j = jas.toFixed(4), c = zb !== null ? (jas > 0.001 ? '100' : '0') : String(Math.round(jas * 100));
    if (j !== s.style.getPropertyValue('--jas')) s.style.setProperty('--jas', j);   /* zapisovat jen změnu */
    if (c !== cislo.textContent) cislo.textContent = c;
    s.classList.toggle('naplno', k >= 1 && tl > 2.7);
  }

  s.addEventListener('krok', e => {
    const novy = e.detail.k, hned = e.detail.hned || S.REDUKCE;
    if (novy >= 1 && k < 1) tLampa = hned ? -1e3 : ted();
    s.classList.toggle('bez-prechodu', !!hned);
    k = novy; snimek(0);
  });
  s.addEventListener('vstup', e => {
    const anim = e.detail.dopredu && k === 0 && !S.REDUKCE;
    tGraf = anim ? ted() : -1e3;
    s.classList.toggle('bez-prechodu', !anim);
    minule = ''; snimek(0);
  });
  s.addEventListener('tisk', () => { k = 0; tGraf = -1e3; minule = ''; snimek(0); });
  if (VAR0 === 'c') addEventListener('load', () => {             /* c: vrstvy září předkreslit v klidu, ať vstup nezaškobrtne */
    const predem = () => { try { sestav(); } catch (e) { console.warn('zaver0:c předkreslení', e); } };
    if (window.requestIdleCallback) requestIdleCallback(predem, { timeout: 5000 }); else setTimeout(predem, 1500);
  });
  S.smycka(s, (t, dt) => snimek(dt));
})();
