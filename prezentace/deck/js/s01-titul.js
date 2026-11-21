/* 01 · titul: číslo výkonu lampy jde spolu se světlem (0 → 100 → 50 %), stejně dlouho jako přechod --jas v css/s01-titul.css */
(function () {
  const s = document.getElementById('s-titul');
  if (!s) return;
  const cislo = s.querySelector('.ti-cislo'), CIL = [0, 100, 50], TRVANI = 1600;
  let ted = 0, raf = 0;
  s.addEventListener('krok', e => {
    const cil = CIL[e.detail.k] || 0;
    cancelAnimationFrame(raf);
    if (e.detail.hned || matchMedia('(prefers-reduced-motion: reduce)').matches) { ted = cil; cislo.textContent = cil; return; }
    const od = ted, t0 = performance.now();
    const tik = t => {
      const u = Math.min(1, (t - t0) / TRVANI), v = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      ted = od + (cil - od) * v; cislo.textContent = Math.round(ted);
      if (u < 1) raf = requestAnimationFrame(tik);
    };
    raf = requestAnimationFrame(tik);
  });
})();
