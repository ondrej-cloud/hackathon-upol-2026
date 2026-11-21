/* Které písmo aplikace opravdu kreslí: zapíše to na <html data-pismo="…">, aby styly mohly doladit prostrkání.
     sf         systémové SF na zařízeních Applu (prostrkání podle velikosti si dělá systém sám)
     sf-mistni  SF Pro nainstalované v počítači (Windows; nastroje/sf-pro-windows.ps1)
     inter      přibalený Inter (všude jinde)
   Pro zkoušení: adresa s ?pismo=inter vynutí Inter i tam, kde SF je (takhle aplikaci uvidí porota na Androidu a Windows).
   Do každého sestavení se vkládá sám (build.mjs, volba inject). Vlastník: dohled. */
(function () {
  if (typeof document === 'undefined') return;
  var koren = document.documentElement, vynutit = /[?&]pismo=inter\b/.test(location.search);
  var INTER = '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';
  if (vynutit) { koren.style.setProperty('--pismo', INTER); koren.style.setProperty('--pismo-velke', INTER); koren.dataset.pismo = 'inter'; return; }
  var je = false;
  try {
    var c = document.createElement('canvas').getContext('2d'), vzorek = 'Světlo na míru 13 362 gqfi';
    c.font = '72px monospace'; var bez = c.measureText(vzorek).width;
    c.font = '72px -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", monospace'; je = Math.abs(c.measureText(vzorek).width - bez) > 1;
  } catch (e) { /* bez plátna zůstane inter */ }
  var apple = /Mac|iPhone|iPad|iPod/.test(navigator.platform || '') || /Macintosh|iPhone|iPad/.test(navigator.userAgent || '');
  koren.dataset.pismo = je ? (apple ? 'sf' : 'sf-mistni') : 'inter';
})();
