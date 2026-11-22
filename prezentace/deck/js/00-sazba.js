// Jednotná sazba snímků 5–9 (css/zz-sazba.css) je nesekční varianta sazba:b; bez výběru platí dnešní podoba (a).
// Zapnutí: ?var=sazba:b (přepínač js/00-varianty.js, pokud je v decku; tenhle skript totéž přečte i bez něj) nebo ?sazba=1.
// Vypnutí i při výchozím b (ráno sazba: 'b' ve VYCHOZI): ?var=sazba:a nebo ?sazba=0.
(function () {
  try {
    const q = new URLSearchParams(location.search), h = document.documentElement;
    const m = String(q.get('var') || '').match(/(?:^|,)\s*sazba:([a-z])\s*(?=,|$)/i);
    let b = m ? m[1].toLowerCase() === 'b' : h.getAttribute('data-var-sazba') === 'b';
    if (q.get('sazba') === '1') b = true;
    if (q.get('sazba') === '0') b = false;
    if (b) h.setAttribute('data-var-sazba', 'b'); else h.removeAttribute('data-var-sazba');
    if (window.Varianty && typeof window.Varianty.nabidni === 'function') window.Varianty.nabidni('sazba', ['a', 'b']);
  } catch (e) {}
})();
