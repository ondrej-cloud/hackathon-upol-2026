/* Světelné přechody mezi hlavními snímky (22. 11.). Místo krátké tmy mezi snímky přejde přes plátno světlo, pokaždé jiné
   podle toho, co na sebe navazuje. Kreslí se do společného plátna přechodu (canvas.prechod nad snímky, css/00-tema.css),
   jen při cestě vpřed z předchozího hlavního snímku. Časování snímků se nemění: odcházející zhasne za 380 ms, nový se
   rozsvěcí od 260 ms, světlo má vrchol mezi tím.
     4 → 5  svetlomety  ulice → mapa: světlomety auta přejedou po silnici zleva doprava
     5 → 6  lampy       mapa → ulice: šest lamp ulice se rozsvítí jedna po druhé přesně tam, kde pak stojí
     6 → 7  (bez kresby) ulice → město: kamera 3D města odletí od 17. listopadu nad město (mapa3d-src/src/sceny/09-prinos-b.js
                        čte window.__odesel, který se tu nastavuje)
     8 → 9  stopa       město → závěrečná ulice: světelná stopa se rozběhne po silnici od středu na obě strany
   Vypnutí: ?prechody=0. Ladění: ?prechod=lampy&prechod_u=0.4 nakreslí stojící snímek přechodu přes právě otevřený snímek.
   Při omezeném pohybu se nekreslí nic. */
(function () {
  'use strict';
  /* window.Svetlo (js/00-svetlo.js) se načítá až po tomhle souboru, proto se bere až při startu stránky */
  let S, TEPLA, JADRO, rgba, zar, kuzel;
  const dotaz = new URLSearchParams(location.search);
  if (dotaz.get('prechody') === '0') return;
  const sevri = x => Math.max(0, Math.min(1, x)), hladce = x => { x = sevri(x); return x * x * (3 - 2 * x); };
  /* obálka: rychlý náběh do n, pak pomalejší doznění */
  const obalka = (u, n) => (u <= 0 || u >= 1 ? 0 : u < n ? hladce(u / n) : 1 - hladce((u - n) / (1 - n)));
  const LAMPY_X = [178, 492, 806, 1120, 1434, 1748], LAMPY_Y = 600;        /* svítidla ulice ze snímků 3, 4 a 6 (js/s02-problem.js) */

  /* vodorovný odlesk světla v objektivu */
  function odlesk(g, x, y, delka, sila) {
    g.save(); g.translate(x, y); g.scale(1, 0.035);
    const p = g.createRadialGradient(0, 0, 0, 0, 0, delka);
    p.addColorStop(0, rgba(JADRO, 0.55 * sila)); p.addColorStop(0.3, rgba(TEPLA, 0.16 * sila)); p.addColorStop(1, rgba(TEPLA, 0));
    g.fillStyle = p; g.beginPath(); g.arc(0, 0, delka, 0, 6.2832); g.fill(); g.restore();
  }
  const KRESBY = {
    /* 4 → 5: auto odjede po silnici, za ním zůstane noční město */
    svetlomety(g, u) {
      const e = hladce(u), x = -520 + 2960 * e, y = 905, sila = Math.pow(Math.sin(Math.PI * sevri(u)), 0.7);
      const zavoj = g.createRadialGradient(x, y, 0, x, y, 1500);
      zavoj.addColorStop(0, rgba(JADRO, 0.4 * sila)); zavoj.addColorStop(0.3, rgba(TEPLA, 0.15 * sila)); zavoj.addColorStop(1, rgba(TEPLA, 0));
      g.fillStyle = zavoj; g.fillRect(0, 0, 1920, 1080);
      [-95, 95].forEach(dx => {
        odlesk(g, x + dx, y, 1700, sila);
        zar(g, x + dx, y, 300, 0.9 * sila);
        g.fillStyle = rgba([255, 255, 250], sila); g.beginPath(); g.arc(x + dx, y, 30, 0, 6.2832); g.fill();
        g.save(); g.translate(x + dx, y + 96); g.scale(1.6, 0.14); zar(g, 0, 0, 480, 0.4 * sila); g.restore();   /* odlesk na mokré silnici */
      });
    },
    /* 5 → 6: lampy ulice naskočí jedna po druhé, zleva doprava, a předají světlo skutečným lampám snímku */
    lampy(g, u) {
      LAMPY_X.forEach((x, i) => {
        const v = (u - i * 0.075) / 0.6, b = obalka(v, 0.3);
        if (b <= 0.002) return;
        kuzel(g, x, LAMPY_Y, 420, 300, 0.95 * b);
        zar(g, x, LAMPY_Y, 190 + 60 * b, 0.8 * b);
        g.save(); g.translate(x, LAMPY_Y + 292); g.scale(1, 0.16); zar(g, 0, 0, 330, 0.55 * b); g.restore();    /* kaluž světla na chodníku */
        g.fillStyle = rgba([255, 255, 250], b); g.beginPath(); g.ellipse(x, LAMPY_Y, 30, 6, 0, 0, 6.2832); g.fill();
      });
    },
    /* 8 → 9: po silnici závěrečné ulice se od středu na obě strany rozběhne světelná stopa */
    stopa(g, u) {
      const e = hladce(u), a = obalka(u, 0.32), y = 742;
      const pruh = g.createLinearGradient(960 - 1150 * e, 0, 960 + 1150 * e, 0);
      pruh.addColorStop(0, rgba(TEPLA, 0)); pruh.addColorStop(0.08, rgba(JADRO, 0.5 * a)); pruh.addColorStop(0.5, rgba(TEPLA, 0.2 * a)); pruh.addColorStop(0.92, rgba(JADRO, 0.5 * a)); pruh.addColorStop(1, rgba(TEPLA, 0));
      g.fillStyle = pruh; g.fillRect(960 - 1150 * e, y - 3, 2300 * e, 6);
      g.save(); g.translate(960, y); g.scale(1, 0.1); zar(g, 0, 0, 200 + 1000 * e, 0.36 * a); g.restore();        /* měkké světlo nad silnicí */
      [-1, 1].forEach(d => {
        const x = 960 + d * 1100 * e;
        odlesk(g, x, y, 1300, a);
        zar(g, x, y, 240, 0.8 * a);
        g.fillStyle = rgba([255, 255, 250], a); g.beginPath(); g.arc(x, y, 20, 0, 6.2832); g.fill();
      });
    },
  };
  /* příchozí snímek, odcházející snímek, kresba, trvání v ms */
  const PRECHODY = [
    [/^s-mapa$/, /^s-vsimli(-[a-z])?$/, 'svetlomety', 1200],          /* i varianty snímku 4 (s-vsimli-b) */
    [/^s-rok(?!-f$)/, /^s-mapa$/, 'lampy', 1250],   /* rok:f (s-rok-f) má místo kresby přelet 3D kamery */
    [/^s-zaver$/, /^s-data-ai/, 'stopa', 1150],
  ];

  document.addEventListener('DOMContentLoaded', () => {
    S = window.Svetlo; const plocha = document.querySelector('.plocha'); if (!S || !plocha) return;
    ({ TEPLA, JADRO, rgba, zar, kuzel } = S);
    const platno = () => {
      let c = plocha.querySelector('canvas.prechod');
      if (!c) { c = document.createElement('canvas'); c.className = 'prechod'; c.width = 1920; c.height = 1080; plocha.appendChild(c); }
      return c;
    };
    const nakresli = (jmeno, u) => {
      const g = platno().getContext('2d');
      g.clearRect(0, 0, 1920, 1080);
      if (u <= 0 || u >= 1) return;
      g.save(); g.globalCompositeOperation = 'lighter'; KRESBY[jmeno](g, u); g.restore();
    };
    const zk = dotaz.get('prechod'), zkU = parseFloat(dotaz.get('prechod_u'));
    if (zk && KRESBY[zk] && isFinite(zkU)) { nakresli(zk, zkU); return; }          /* ladění: stojící snímek přechodu */
    if (S.REDUKCE) return;

    let odesel = null, beh = 0;
    document.querySelectorAll('.slajd').forEach(s => {
      s.addEventListener('odchod', () => { odesel = window.__odesel = { id: s.id, t: performance.now() }; });
      s.addEventListener('vstup', e => {
        if (!(e.detail && e.detail.dopredu) || !odesel || performance.now() - odesel.t > 500) return;
        const p = PRECHODY.find(([kam, odkud]) => kam.test(s.id) && odkud.test(odesel.id));
        if (!p) return;
        const ja = ++beh, t0 = performance.now(), jmeno = p[2], ms = p[3];
        const tik = now => {
          if (ja !== beh) return;                                              /* mezitím začal jiný přechod */
          const u = (now - t0) / ms; nakresli(jmeno, u);
          if (u < 1) requestAnimationFrame(tik);
        };
        requestAnimationFrame(tik);
      });
    });
    window.addEventListener('beforeprint', () => { beh++; platno().getContext('2d').clearRect(0, 0, 1920, 1080); });
  });
})();
