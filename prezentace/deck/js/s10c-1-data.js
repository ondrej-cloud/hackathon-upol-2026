/* 10c-1 · data finále posledního snímku (3D Olomouc). Bez DOM a bez GL: jen čísla, která potřebuje motor (s10c-2-mesto.js),
   vrstva světel (s10c-3-svetla.js) a režie (s10c-9-rezie.js).
   F.priprav(M) jednou spočte z window.MAPA: polohy 13 362 světel (přesně jako dnešní 2D finále v s10b-finale.js: rovnoměrně
   podél ulic třídy < 6, u kterých do 70 m stojí dům; světla jedné ulice jdou za sebou), vlnu od fakulty, rozpisy výkonu každé ulice
   z Pravidla.rozpisProvoz / rozpisPlan, budovy jako obdélníky a trasy aut po hlavních ulicích.
   Budovy: MAPA nese jen plochu a natočení; obdélník je čtverec o straně sqrt(plocha) natočený o -natočení (stejně jako 3D mapa
   snímku 5, mapa3d-src/src/scena.js maticeBudov: tam se otáčí kolem svislé osy o -natočení v osách three.js, což je v osách MAPA
   otočení po směru hodin), výška nejméně 2,5 m. */
(function () {
  'use strict';
  const F = window.Finale = window.Finale || {};
  F.CASY = { NAPIS: 1.2, VZLET: 2.4, PRILET0: 3.4, VLNA: 4.6, NABEH: 0.45, KONEC: 8.5 };

  /* jas výkonu v %: 100 -> 1, 75 -> 0,44, 50 -> 0,22, mezi tím lineárně. Ztlumení je na obraze schválně zvýrazněné (oko vnímá jas
     nelineárně, 75 % výkonu by z dálky skoro nebylo poznat); čísla v rohu se počítají z výkonu, ne z tohoto jasu.
     Ladění: ?finale_jas75=0.6&finale_jas50=0.34 vrátí původní stupně. */
  const JS = (() => { const l = n => (window.Svetlo && Svetlo.ladeni ? Svetlo.ladeni(n) : null), a = l('finale_jas75'), b = l('finale_jas50'); const ok = x => typeof x === 'number' && x > 0 && x <= 1; return [ok(a) ? a : 0.44, ok(b) ? b : 0.22]; })();
  F.jas = p => p >= 100 ? 1 : p >= 75 ? JS[0] + (p - 75) / 25 * (1 - JS[0]) : p >= 50 ? JS[1] + (p - 50) / 25 * (JS[0] - JS[1]) : Math.max(0, JS[1] * p / 50);

  const nahoda = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const DOMY = 70, MRIZ = 100;

  F.priprav = function (M) {
    if (F.data) return F.data;
    const useky = M.useky, nU = useky.length, prubeh = M.prubeh_dne, budovy = M.budovy || [], nB = budovy.length;
    const N = (window.DATA && DATA.fakta && DATA.fakta.plan && DATA.fakta.plan.svitidel) || 13362;

    /* ---- světla podél ulic (port priprav() z s10b-finale.js) ---- */
    /* stejná otázka jako v s10b-finale.js (je do 70 m od bodu střed nějakého domu?), jen rychleji: husté mřížky 100 m místo Map */
    let gx0 = 1e9, gy0 = 1e9, gx1 = -1e9, gy1 = -1e9;
    for (let i = 0; i < nB; i++) { const cx = Math.floor(budovy[i][0] / MRIZ), cy = Math.floor(budovy[i][1] / MRIZ); if (cx < gx0) gx0 = cx; if (cx > gx1) gx1 = cx; if (cy < gy0) gy0 = cy; if (cy > gy1) gy1 = cy; }
    const gw = nB ? gx1 - gx0 + 1 : 0, gh = nB ? gy1 - gy0 + 1 : 0, zac = new Int32Array(gw * gh + 1), bx = new Float64Array(nB), by = new Float64Array(nB);
    for (let i = 0; i < nB; i++) zac[(Math.floor(budovy[i][1] / MRIZ) - gy0) * gw + Math.floor(budovy[i][0] / MRIZ) - gx0 + 1]++;
    for (let c = 0; c < gw * gh; c++) zac[c + 1] += zac[c];
    { const kam = zac.slice(0, gw * gh); for (let i = 0; i < nB; i++) { const c = (Math.floor(budovy[i][1] / MRIZ) - gy0) * gw + Math.floor(budovy[i][0] / MRIZ) - gx0, p = kam[c]++; bx[p] = budovy[i][0]; by[p] = budovy[i][1]; } }
    const D2 = DOMY * DOMY;
    const uDomu = (x, y) => {
      if (!nB) return true;
      const cx = Math.floor(x / MRIZ) - gx0, cy = Math.floor(y / MRIZ) - gy0;
      for (let j = cy - 1; j <= cy + 1; j++) {
        if (j < 0 || j >= gh) continue;
        for (let i = cx - 1; i <= cx + 1; i++) {
          if (i < 0 || i >= gw) continue;
          const c = j * gw + i;
          for (let q = zac[c]; q < zac[c + 1]; q++) { const dx = bx[q] - x, dy = by[q] - y; if (dx * dx + dy * dy <= D2) return true; }
        }
      }
      return false;
    };
    const kusy = []; let delka = 0;
    for (let u = 0; u < nU; u++) {
      if (useky[u][0] >= 6) continue;
      const b = useky[u][6];
      for (let i = 2; i < b.length; i += 2) {
        const e = Math.hypot(b[i] - b[i - 2], b[i + 1] - b[i - 1]), n = Math.max(1, Math.ceil(e / 25));
        if (e <= 0) continue;
        for (let q = 0; q < n; q++) {
          const x0 = b[i - 2] + (b[i] - b[i - 2]) * q / n, y0 = b[i - 1] + (b[i + 1] - b[i - 1]) * q / n;
          const x1 = b[i - 2] + (b[i] - b[i - 2]) * (q + 1) / n, y1 = b[i - 1] + (b[i + 1] - b[i - 1]) * (q + 1) / n;
          if (uDomu((x0 + x1) / 2, (y0 + y1) / 2)) { kusy.push(x0, y0, x1, y1, u); delka += e / n; }
        }
      }
    }
    const krok = delka / N, lx = new Float32Array(N), ly = new Float32Array(N), lu = new Uint16Array(N);
    let k = 0, ujeto = 0;
    for (let j = 0; j < kusy.length && k < N; j += 5) {
      const e = Math.hypot(kusy[j + 2] - kusy[j], kusy[j + 3] - kusy[j + 1]);
      while (k < N && (k + 0.5) * krok <= ujeto + e) {
        const q = ((k + 0.5) * krok - ujeto) / e;
        lx[k] = kusy[j] + (kusy[j + 2] - kusy[j]) * q; ly[k] = kusy[j + 1] + (kusy[j + 3] - kusy[j + 1]) * q; lu[k] = kusy[j + 4]; k++;
      }
      ujeto += e;
    }
    for (const j = kusy.length - 5; k < N; k++) { lx[k] = kusy[j + 2]; ly[k] = kusy[j + 3]; lu[k] = kusy[j + 4]; }
    const od = new Int32Array(nU + 1);
    for (let u = 0, i = 0; u <= nU; u++) { od[u] = i; while (i < N && lu[i] === u) i++; }

    /* ---- vlna od fakulty (dnešní CAS) a čas příletu ---- */
    const fakulta = (M.mista && M.mista['Přírodovědecká fakulta UP']) || [0, 0];
    const C = F.CASY, vlna = new Float32Array(N), prilet = new Float32Array(N), nah = new Float32Array(N);
    let nejdal = 1;
    for (let i = 0; i < N; i++) nejdal = Math.max(nejdal, Math.hypot(lx[i] - fakulta[0], ly[i] - fakulta[1]));
    for (let i = 0; i < N; i++) {
      vlna[i] = Math.min(1, Math.pow(Math.hypot(lx[i] - fakulta[0], ly[i] - fakulta[1]) / nejdal, 2 / 3) + 0.022 * nahoda(i));
      prilet[i] = C.PRILET0 + vlna[i] * C.VLNA;
      nah[i] = nahoda(i * 7.31 + 1913.7);
    }

    /* ---- rozpisy ulic, posun, trasy aut ---- */
    const provoz = new Uint8Array(nU * 24), plan = new Uint8Array(nU * 24), posun = new Float32Array(nU), aut = new Float32Array(nU * 24);
    const trida = new Uint8Array(nU), pruhyA = new Uint8Array(nU);
    const hlavni = [], uzly = new Map(), klic = (x, y) => Math.round(x) + ',' + Math.round(y);
    for (let u = 0; u < nU; u++) {
      const [tr, pruhy, , jmeno, a, , b] = useky[u], druh = tr <= 2 ? 0 : tr === 3 ? 1 : 2;
      const hod = prubeh[druh].map(p => a * p);
      const rp = Pravidla.rozpisProvoz(hod, pruhy || 2), rl = Pravidla.rozpisPlan(hod, pruhy || 2);
      for (let h = 0; h < 24; h++) { provoz[u * 24 + h] = rp[h]; plan[u * 24 + h] = rl[h]; aut[u * 24 + h] = hod[h]; }
      posun[u] = (nahoda(jmeno > 0 ? 7000 + jmeno : u) - 0.5) * 0.6;
      trida[u] = tr; pruhyA[u] = pruhy || 0;
      if (tr >= 4 && b.length >= 4) {
        hlavni.push(u);
        [[b[0], b[1], 0], [b[b.length - 2], b[b.length - 1], 1]].forEach(([x, y, konec]) => { const kl = klic(x, y); if (!uzly.has(kl)) uzly.set(kl, []); uzly.get(kl).push([u, konec]); });
      }
    }
    const trasy = [];
    let semeno = 20261122; const los = () => { semeno = (semeno * 1664525 + 1013904223) >>> 0; return semeno / 4294967296; };
    for (let pokus = 0; pokus < 600 && trasy.length < 90 && hlavni.length; pokus++) {
      let u = hlavni[Math.floor(los() * hlavni.length)], obracene = los() < 0.5;
      const body = [], pouzite = new Set(); let celkem = 0;
      const cil = 1200 + 1800 * los();
      for (let kusu = 0; kusu < 60; kusu++) {
        const b = useky[u][6], m = b.length / 2; pouzite.add(u);
        for (let j = 0; j < m; j++) { const i = obracene ? m - 1 - j : j; if (body.length && j === 0) continue; body.push(b[2 * i], b[2 * i + 1]); }
        const n = body.length; celkem = 0;
        for (let i = 2; i < n; i += 2) celkem += Math.hypot(body[i] - body[i - 2], body[i + 1] - body[i - 1]);
        if (celkem >= cil) break;
        const dalsi = (uzly.get(klic(body[n - 2], body[n - 1])) || []).filter(([v]) => !pouzite.has(v));
        if (!dalsi.length) break;
        const [v, konec] = dalsi.reduce((nej, x) => useky[x[0]][4] > useky[nej[0]][4] ? x : nej);
        u = v; obracene = konec === 1;
      }
      if (celkem < 900) continue;
      const delky = new Float32Array(body.length / 2);
      for (let i = 1; i < delky.length; i++) delky[i] = delky[i - 1] + Math.hypot(body[2 * i] - body[2 * i - 2], body[2 * i + 1] - body[2 * i - 1]);
      trasy.push({ body: Float32Array.from(body), delky, celkem });
    }

    /* ---- budovy: x, y, půl délky, půl šířky, výška, natočení (rad, proti směru hodin od +x) ---- */
    const B = new Float32Array(nB * 6);
    for (let i = 0; i < nB; i++) {
      const b = budovy[i], pul = Math.sqrt(Math.max(4, b[2])) / 2;
      B[i * 6] = b[0]; B[i * 6 + 1] = b[1]; B[i * 6 + 2] = pul; B[i * 6 + 3] = pul;
      B[i * 6 + 4] = Math.max(2.5, b[3] || 0); B[i * 6 + 5] = -(b[4] || 0) * Math.PI / 180;
    }

    F.data = { N, nU, nB, lx, ly, lu, od, vlna, prilet, nah, provoz, plan, posun, aut, trida, pruhy: pruhyA, budovy: B, trasy,
      fakulta: [fakulta[0], fakulta[1]], stred: [700, -500], rozsah: 11264, prubeh };
    return F.data;
  };
})();
