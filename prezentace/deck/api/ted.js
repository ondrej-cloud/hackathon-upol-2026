/* Živé číslo ze senzoru u přírodovědecké fakulty (17. listopadu, profil „Sever“): kolik aut projelo za poslední celou čtvrthodinu.
   Portál se senzory neposílá hlavičky pro prohlížeč a odpovídá pomalu, proto tahle funkce: zeptá se za prohlížeč a odpověď se
   na 5 minut uloží (další dotazy dostanou uloženou odpověď hned a nová se stáhne na pozadí). Bez přihlášení je limit asi 100 dotazů denně. */
const VIEW = 'https://iot.citiq.cloud/portal/api/v2/view/olomouc-traffic-history/';
module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const ted = new Date(), od = new Date(ted.getTime() - 50 * 60 * 1000), iso = d => d.toISOString().slice(0, 19) + 'Z';
    const r = await fetch(`${VIEW}?format=csv&start=${iso(od)}&stop=${iso(ted)}&window=15m&agg_func=diff`, { headers: { 'User-Agent': 'hackathon-research-client' } });
    if (!r.ok) throw new Error('portál odpověděl ' + r.status);
    const radky = (await r.text()).split('\n'), hlava = radky[0].split(','), ic = hlava.indexOf('timestamp'), io = hlava.indexOf('object_name'), ik = hlava.indexOf('measurement_key'), iv = hlava.indexOf('value');
    const okna = {};
    for (const radek of radky.slice(1)) {
      const b = radek.split(',');
      if (!b[io] || !b[io].includes('17.listopadu.Sever') || !/len\d_speed\d_cnt32/.test(b[ik] || '')) continue;
      const v = parseFloat(b[iv]); if (!(v >= 0 && v < 3000)) continue;
      const cas = b[ic].slice(0, 16); okna[cas] = (okna[cas] || 0) + v;
    }
    /* okna jsou označená svým koncem; bere se poslední celé (končí na :00, :15, :30 nebo :45) */
    const cela = Object.keys(okna).filter(c => +c.slice(14, 16) % 15 === 0).sort();
    if (!cela.length) throw new Error('žádná celá čtvrthodina v odpovědi');
    const konec = cela[cela.length - 1];
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    res.status(200).send(JSON.stringify({ aut: Math.round(okna[konec]), konec_utc: konec + ':00Z', okno_min: 15, senzor: '17. listopadu (Sever)', stazeno_utc: ted.toISOString() }));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).send(JSON.stringify({ chyba: String(e.message || e) }));
  }
};
