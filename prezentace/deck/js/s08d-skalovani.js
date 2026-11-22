/* 08d · škálování: jedna lampa → celá Olomouc → Česko. Všechno běží samo po vstupu (asi 7 s), bez stisků.
   Olomouc: polohy lamp z posledního záběru úvodního videa (window.TITUL_SVETLA.body, desetiny px plochy 1920 × 1080).
   Česko: body měst podle zeměpisné polohy (orientační, jen pro obrázek); Olomouc je mezi nimi a do ní se město smrští.
   Při skoku na snímek, omezeném pohybu a tisku rovnou poslední stav. */
(function () {
  'use strict';
  const s = document.getElementById('s-skalovani'), S = window.Svetlo;
  if (!s || !S) return;
  const c = s.querySelector('.sk-platno'), g = c.getContext('2d');
  const stavy = Array.from(s.querySelectorAll('.sk-stav'));
  const { TEPLA, JADRO, rgba, zar } = S, hladce = S.hladce;
  const T = window.TITUL_SVETLA || { body: [], fakulta: [960, 540] };
  /* lampy v záběru úvodního videa, střed je místo, kde stojíme */
  const L = []; for (let i = 0; i + 1 < T.body.length; i += 2) { const x = T.body[i] / 10, y = T.body[i + 1] / 10; if (x >= 0 && x <= 1920 && y >= 0 && y <= 1080) L.push([x - T.fakulta[0], y - T.fakulta[1]]); }   /* jen lampy v záběru */
  /* města: [zeměpisná šířka, délka, velikost bodu] */
  const MESTA = [[50.08, 14.44, 3], [49.20, 16.61, 2.6], [49.82, 18.26, 2.4], [49.75, 13.38, 2.2], [50.77, 15.06, 1.8], [48.97, 14.47, 1.8], [50.21, 15.83, 1.8], [50.66, 14.03, 1.7],
    [50.04, 15.78, 1.7], [49.22, 17.66, 1.6], [49.78, 18.43, 1.5], [50.14, 14.10, 1.5], [50.50, 13.64, 1.4], [49.94, 17.90, 1.4], [49.68, 18.35, 1.4], [49.85, 18.54, 1.4], [49.40, 15.59, 1.4],
    [50.64, 13.82, 1.3], [50.78, 14.21, 1.3], [50.23, 12.87, 1.3], [50.46, 13.42, 1.3], [50.72, 15.17, 1.2], [50.41, 14.91, 1.2], [49.47, 17.11, 1.2], [49.46, 17.45, 1.2], [50.69, 14.54, 1.1],
    [49.21, 15.88, 1.1], [49.68, 18.67, 1.1], [49.41, 14.66, 1.1], [48.86, 16.05, 1.1], [49.69, 14.01, 1.1], [50.08, 12.37, 1.1], [50.03, 15.20, 1], [50.56, 15.91, 1], [49.31, 14.15, 1],
    [49.30, 17.39, 1], [49.97, 16.97, 1], [49.34, 18.00, 1], [49.07, 17.46, 1], [48.76, 16.88, 1], [48.85, 17.13, 1], [50.53, 14.13, 1], [49.59, 18.01, 1], [50.09, 17.70, 1],
    [49.26, 13.90, 1], [49.40, 13.29, 1], [50.18, 12.64, 1], [49.14, 15.00, 1], [49.56, 15.94, 1], [49.61, 15.58, 1], [49.95, 15.80, 1], [50.42, 16.16, 1], [49.76, 16.47, 1],
    [50.10, 13.73, 0.9], [49.96, 14.07, 0.9], [50.35, 14.47, 0.9], [49.78, 14.69, 0.9], [49.95, 15.27, 0.9], [49.28, 17.00, 0.9], [49.36, 16.64, 0.9], [49.99, 17.46, 0.9], [50.23, 17.20, 0.9],
    [49.44, 12.93, 0.9], [49.01, 14.00, 0.9], [48.81, 14.32, 0.9], [49.43, 15.22, 0.9], [50.60, 15.34, 0.9], [50.16, 16.27, 0.9], [49.97, 16.39, 0.9]];
  const CX = 1040, CY = 560, K = 290, KX = K * 0.645;
  const naMapu = (la, lo) => [CX + (lo - 15.5) * KX, CY - (la - 49.8) * K];
  const OL = naMapu(49.59, 17.25);
  /* časy [s]: lampa sama, rozlet do města, město drží, smrštění do mapy Česka */
  const T_A = 1.3, T_AB = 1.7, T_B = 1.5, T_BC = 1.9, KONEC = T_A + T_AB + T_B + T_BC + 1.2;
  let t = KONEC, minulyStav = -1;

  function kresli() {
    const ab = hladce((t - T_A) / T_AB), bc = hladce((t - T_A - T_AB - T_B) / T_BC);
    g.clearRect(0, 0, 1920, 1080); g.save(); g.globalCompositeOperation = 'lighter';
    /* město: měřítko 7 (jedna lampa) → 0,72 (celá Olomouc) → 0,03 (bod na mapě), střed se stěhuje do polohy Olomouce */
    const m = (7 + (0.72 - 7) * ab) * (1 + (0.03 / 0.72 - 1) * bc);
    const sx = 1040 + (OL[0] - 1040) * bc, sy = 560 + (OL[1] - 560) * bc;
    if (ab > 0.01 && bc < 0.8) {
      g.fillStyle = rgba(JADRO, 0.9 * ab * (1 - hladce(bc * 1.25)));   /* při smrštění do mapy lampy zhasnou, zbude bod města */
      const r = Math.max(1, 3 * Math.min(1, m * 1.5));
      for (let i = 0; i < L.length; i++) g.fillRect(sx + L[i][0] * m - r / 2, sy + L[i][1] * m - r / 2, r, r);
    }
    /* lampa, u které stojíme: nejdřív sama, pak splyne s městem */
    zar(g, sx, sy, 260 * (1 - 0.86 * ab) * (1 - 0.6 * bc), 0.95 * (1 - 0.55 * ab));
    g.fillStyle = rgba(JADRO, 1 - 0.5 * ab); g.beginPath(); g.arc(sx, sy, 9 * (1 - 0.6 * ab), 0, 6.2832); g.fill();
    /* Česko: body měst naskakují od Olomouce ven */
    if (bc > 0.01) {
      for (let i = 0; i < MESTA.length; i++) {
        const [x, y] = naMapu(MESTA[i][0], MESTA[i][1]), d = Math.hypot(x - OL[0], y - OL[1]) / 1100;
        const a = hladce((bc - 0.25 - 0.6 * d) / 0.3); if (a <= 0.01) continue;
        zar(g, x, y, 26 * MESTA[i][2], 0.5 * a);
        g.fillStyle = rgba(JADRO, 0.9 * a); g.beginPath(); g.arc(x, y, 2.2 * MESTA[i][2], 0, 6.2832); g.fill();
      }
      zar(g, OL[0], OL[1], 110, 0.7 * bc);
      g.fillStyle = rgba(JADRO, bc); g.beginPath(); g.arc(OL[0], OL[1], 6, 0, 6.2832); g.fill();
    }
    g.restore();
    if (bc > 0.5) {                                                   /* popisek, ať je jasné, který bod je Olomouc */
      g.save(); g.globalAlpha = hladce((bc - 0.5) / 0.4); g.fillStyle = rgba(JADRO, 1); g.font = '600 28px ' + (getComputedStyle(document.documentElement).getPropertyValue('--pismo') || 'sans-serif');
      g.textBaseline = 'middle'; g.fillText('Olomouc', OL[0] + 16, OL[1] - 28); g.restore();   /* nad bodem, vpravo od něj leží bod jiného města */
    }
    const stav = t < T_A + 0.5 * T_AB ? 0 : t < T_A + T_AB + T_B + 0.5 * T_BC ? 1 : 2;
    if (stav !== minulyStav) { minulyStav = stav; stavy.forEach((e, i) => e.classList.toggle('je', i === stav)); }
  }
  S.smycka(s, (_, dt) => { if (t < KONEC) { t = Math.min(KONEC, t + (dt || 0)); kresli(); } });
  s.addEventListener('vstup', e => { t = e.detail && e.detail.dopredu && !S.REDUKCE ? 0 : KONEC; minulyStav = -1; kresli(); });
  s.addEventListener('tisk', () => { t = KONEC; minulyStav = -1; kresli(); });
  kresli();
})();
