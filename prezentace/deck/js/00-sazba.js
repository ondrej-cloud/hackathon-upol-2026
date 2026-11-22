// Jednotná sazba snímků 5–9 (css/zz-sazba.css): adresa ?sazba=0 ji vypne a vrátí dnešní podobu.
(function () {
  try { if (new URLSearchParams(location.search).get('sazba') === '0') document.documentElement.classList.add('sazba-0'); } catch (e) {}
})();
