/* Příprava dat mapy: rozpis lamp pro každý úsek (jen přes window.Pravidla), měřené průběhy dne ze senzorů,
   výběr ukázkové ulice bez senzoru, mřížka pro hledání ulice pod myší. Souřadnice v metrech od Horního náměstí (x východ, y sever). */

export const druhTridy = t => (t <= 2 ? 0 : t === 3 ? 1 : 2);            /* 0 místní, 1 sběrná, 2 hlavní */
const klic = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

function vzdalenostKBodu(body, x, y) {
  let d = Infinity;
  for (let k = 0; k < body.length; k += 2) d = Math.min(d, Math.hypot(body[k] - x, body[k + 1] - y));
  return d;
}

export function pripravData(M, DATA, P) {
  const ulice = (DATA && DATA.ulice) || [];

  /* měřený tvar dne: senzory s profilem v DATA.ulice (typický pracovní den po hodinách) */
  const profily = [];
  M.senzory.forEach(s => {
    if (s.profil_id == null) return;
    const u = ulice.find(v => v.profil_id === s.profil_id);
    if (!u) return;
    const soucet = u.aut_za_hodinu.reduce((a, b) => a + b, 0);
    if (soucet > 0) profily.push({ x: s.x, y: s.y, klic: klic(u.ulice), tvar: u.aut_za_hodinu.map(q => q / soucet), ulice: u });
  });

  const useky = M.useky.map((u, i) => {
    const [t, pruhyMapa, jedn, jm, aut, zdroj, body] = u;
    const druh = druhTridy(t), jmeno = M.jmena[jm] || '';
    let delka = 0;
    for (let k = 2; k < body.length; k += 2) delka += Math.hypot(body[k] - body[k - 2], body[k + 1] - body[k - 1]);
    /* střed úseku po délce */
    let cx = body[0], cy = body[1], ujeto = 0;
    for (let k = 2; k < body.length; k += 2) {
      const l = Math.hypot(body[k] - body[k - 2], body[k + 1] - body[k - 1]);
      if (ujeto + l >= delka / 2 && l > 0) { const f = (delka / 2 - ujeto) / l; cx = body[k - 2] + f * (body[k] - body[k - 2]); cy = body[k - 1] + f * (body[k + 1] - body[k - 1]); break; }
      ujeto += l;
    }
    /* měřená ulice: tvar dne ze senzoru na téže ulici, jinak typický tvar podle druhu ulice */
    let tvar = M.prubeh_dne[druh], profil = null;
    if (zdroj === 1 && jmeno) {
      const k = klic(jmeno); let nej = 700;
      profily.forEach(p => { if (p.klic !== k) return; const d = vzdalenostKBodu(body, p.x, p.y); if (d < nej) { nej = d; profil = p; } });
      if (profil) tvar = profil.tvar;
    }
    const pruhy = pruhyMapa || 2;
    const hod = tvar.map(s => aut * s);
    return {
      i, t, druh, pruhy, jedn, jm, jmeno, aut, zdroj, body, delka, cx, cy, tvar, profil, hod,
      plan: P.rozpisPlan(hod, pruhy), prov: P.rozpisProvoz(hod, pruhy), intenzita: P.trida(hod, pruhy),
    };
  });

  /* rozpis do textury: řádek = úsek, sloupec = hodina; R plán, G podle provozu (výkon v % × 2,55) */
  const N = useky.length, rozpis = new Uint8Array(24 * N * 4);
  useky.forEach((u, i) => {
    for (let h = 0; h < 24; h++) {
      const o = (i * 24 + h) * 4;
      rozpis[o] = Math.round(u.plan[h] * 2.55); rozpis[o + 1] = Math.round(u.prov[h] * 2.55); rozpis[o + 2] = 0; rozpis[o + 3] = 255;
    }
  });

  return { useky, rozpis, profily, N };
}

/* ukázková ulice bez senzoru: odhad modelu (zdroj 0), sběrná nebo hlavní, pár tisíc aut denně, blízko středu,
   s rozpisem, který tlumí; vyhrává pojmenovaná ulice s nejdelším takovým úsekem sítě */
export function vyberBezSenzoru(useky) {
  const pojmenovana = s => s && !/^\d/.test(s);
  for (const R of [1600, 2500]) {
    const skupiny = new Map();
    useky.forEach(u => {
      if (u.zdroj !== 0 || u.t < 3 || u.aut < 2000 || u.aut > 8000 || u.intenzita < 1 || !pojmenovana(u.jmeno)) return;
      if (Math.hypot(u.cx, u.cy) > R) return;
      const g = skupiny.get(u.jmeno) || { delka: 0, useky: [] };
      g.delka += u.delka; g.useky.push(u); skupiny.set(u.jmeno, g);
    });
    let nej = null;
    skupiny.forEach(g => { if (!nej || g.delka > nej.delka) nej = g; });
    if (nej) return nej.useky.reduce((a, b) => (b.delka > a.delka ? b : a));
  }
  return null;
}

/* úsek dané ulice nejblíž bodu */
export function usekUBodu(useky, jmeno, x, y, zdroj) {
  let nej = null, nd = Infinity;
  useky.forEach(u => {
    if (u.jmeno !== jmeno || (zdroj !== undefined && u.zdroj !== zdroj)) return;
    const d = vzdalenostKBodu(u.body, x, y);
    if (d < nd) { nd = d; nej = u; }
  });
  return nej;
}

/* mřížka kousků úseků pro hledání pod myší */
export function mrizka(useky, BUNKA = 60) {
  const m = new Map();
  const vloz = (cx, cy, v) => { const k = cx + ',' + cy; let a = m.get(k); if (!a) m.set(k, a = []); a.push(v); };
  useky.forEach(u => {
    const b = u.body;
    for (let k = 2; k < b.length; k += 2) {
      const x1 = b[k - 2], y1 = b[k - 1], x2 = b[k], y2 = b[k + 1];
      const c0 = Math.floor(Math.min(x1, x2) / BUNKA), c1 = Math.floor(Math.max(x1, x2) / BUNKA);
      const r0 = Math.floor(Math.min(y1, y2) / BUNKA), r1 = Math.floor(Math.max(y1, y2) / BUNKA);
      for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) vloz(c, r, [u.i, x1, y1, x2, y2]);
    }
  });
  /* nejbližší úsek k bodu do vzdálenosti r (m); povolen(i) filtruje neviditelné */
  return function najdi(x, y, r, povolen) {
    const c0 = Math.floor((x - r) / BUNKA), c1 = Math.floor((x + r) / BUNKA), r0 = Math.floor((y - r) / BUNKA), r1 = Math.floor((y + r) / BUNKA);
    let nej = -1, nd = r;
    for (let c = c0; c <= c1; c++) for (let rr = r0; rr <= r1; rr++) {
      const a = m.get(c + ',' + rr); if (!a) continue;
      for (const [i, x1, y1, x2, y2] of a) {
        if (povolen && !povolen(i)) continue;
        const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
        const f = l2 > 0 ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l2)) : 0;
        const d = Math.hypot(x - x1 - f * dx, y - y1 - f * dy);
        if (d < nd) { nd = d; nej = i; }
      }
    }
    return nej;
  };
}
