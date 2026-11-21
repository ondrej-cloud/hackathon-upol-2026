/* Odečet vpravo: jméno ulice, auta za den, odkud číslo je, křivka aut po hodinách (poledne až poledne) a pod ní dva rozpisy lamp:
   plán města (chladně) a podle provozu (teple). Svislá čára ukazuje právě nastavený čas. Odhad modelu má pásmo místo čísla
   a hodiny, kde si rozpis není jistý, jsou rozmazané. Žádné rámečky: text a světlo stojí přímo ve tmě. */

const W = 520, KRIVKA = [10, 116], PLAN_Y = 176, PROV_Y = 244, PASEK = 26, OSA_Y = 308;
const dx = h => ((h - 12 + 24) % 24) * W / 24;                       /* hodina → x (poledne vlevo) */
const NBSP = ' ';
const cz = (x, d) => (window.cisloCz ? window.cisloCz(x, d) : String(Math.round(x)));
export const zaokrouhli = n => (n >= 1000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : Math.round(n));
export const rozsah = (a, b) => cz(zaokrouhli(a)) + '–' + cz(zaokrouhli(b));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const krytiVykonu = v => (v >= 100 ? 1 : v >= 75 ? 0.5 : 0.22);

/* hladká křivka bodů (Catmull-Rom → Bézier) */
function cesta(body) {
  let d = `M${body[0][0].toFixed(1)},${body[0][1].toFixed(1)}`;
  for (let i = 0; i < body.length - 1; i++) {
    const p0 = body[Math.max(0, i - 1)], p1 = body[i], p2 = body[i + 1], p3 = body[Math.min(body.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
const poradi = Array.from({ length: 24 }, (_, i) => (i + 12) % 24);   /* 12, 13, … 23, 0, … 11 */

export function vytvorOdecet(el, P) {
  let aktualni = null, ref = null;

  function pasek(rozpis, y, trida, nejiste) {
    let s = '';
    for (let h = 0; h < 24; h++) {
      const d = (h - 12 + 24) % 24, a = Math.max(d, P.ZAPAD - 12), b = Math.min(d + 1, P.VYCHOD + 12);
      if (b <= a) continue;
      const x = a * W / 24 + 1, w = (b - a) * W / 24 - 2;
      if (w <= 0.5) continue;
      const k = krytiVykonu(rozpis[h]);
      /* nejistá hodina: měkký okraj ze dvou vrstev (bez filtru SVG, ten se kreslí pomalu) */
      if (nejiste && nejiste[h]) {
        s += `<rect class="${trida}" x="${(x - 3).toFixed(1)}" y="${y - 3}" width="${(w + 6).toFixed(1)}" height="${PASEK + 6}" rx="7" style="opacity:${(k * 0.22).toFixed(2)}"/>`;
        s += `<rect class="${trida}" x="${(x + 1.5).toFixed(1)}" y="${y + 1.5}" width="${Math.max(1, w - 3).toFixed(1)}" height="${PASEK - 3}" rx="4" style="opacity:${(k * 0.6).toFixed(2)}"/>`;
      } else s += `<rect class="${trida}" x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${PASEK}" rx="2" style="opacity:${k}"/>`;
    }
    return s;
  }

  function svgUlice(o) {
    const nahore = o.pasmo ? o.hod.map(q => q * o.pasmo[3]) : o.hod;
    const max = Math.max(1, ...nahore) * 1.06, [y0, y1] = KRIVKA;
    const Y = q => y1 - (q / max) * (y1 - y0);
    const body = k => poradi.map(h => [dx(h) + W / 48, Y(o.hod[h] * k)]);
    let s = `<svg class="mp-o-graf" viewBox="0 0 ${W} 318" width="${W}" height="318">`;
    if (o.pasmo) {
      const pas = (a, b) => { const h = body(b), d = body(a).reverse(); return cesta(h) + 'L' + cesta(d).slice(1) + 'Z'; };
      s += `<path class="mp-o-pasmo siroke" d="${pas(o.pasmo[0], o.pasmo[3])}"/><path class="mp-o-pasmo" d="${pas(o.pasmo[1], o.pasmo[2])}"/>`;
      s += `<path class="mp-o-krivka mekka siroka" d="${cesta(body(1))}"/><path class="mp-o-krivka mekka" d="${cesta(body(1))}"/>`;
    } else s += `<path class="mp-o-krivka" d="${cesta(body(1))}"/>`;
    s += `<text class="mp-o-popis plan" x="0" y="${PLAN_Y - 10}">plán města</text>`;
    s += pasek(o.plan, PLAN_Y, 'plan');
    s += `<text class="mp-o-popis provoz" x="0" y="${PROV_Y - 10}">podle provozu</text>`;
    s += pasek(o.prov, PROV_Y, 'provoz', o.nejiste);
    [[18, '18:00'], [0, '0:00'], [6, '6:00']].forEach(([h, t]) => { s += `<text class="mp-o-osa" x="${dx(h)}" y="${OSA_Y}" text-anchor="middle">${t}</text>`; });
    s += `<line class="mp-o-cara" x1="0" x2="0" y1="${y0 - 4}" y2="${PROV_Y + PASEK + 4}"/><circle class="mp-o-bod" r="5" cx="0" cy="0"/>`;
    s += `<text class="mp-o-hodnota" x="0" y="0"></text></svg>`;
    return { svg: s, Y };
  }

  function ukaz(o) {
    if (o === aktualni) return;
    aktualni = o;
    el.classList.remove('je');
    clearTimeout(ukaz.t);
    const vypln = () => {
      if (!o) { el.innerHTML = ''; ref = null; return; }
      let html = '';
      if (o.typ === 'akce') {
        html = `<p class="mp-o-jmeno">${esc(o.jmeno)}</p><p class="mp-o-cislo velke"><b>${esc(o.cislo)}</b></p>`
          + `<p class="mp-o-radek">${esc(o.radek)}</p><p class="mp-o-stitek">${esc(o.pod)}</p>`;
        ref = null;
      } else {
        const g = svgUlice(o);
        html = `<p class="mp-o-jmeno">${esc(o.jmeno)}</p><p class="mp-o-cislo${o.pasmo ? ' pasmo' : ''}"><b>${esc(o.cislo)}</b>${NBSP}aut za den</p>`
          + `<p class="mp-o-stitek ${o.mekke ? 'odhad' : 'mereno'}">${esc(o.stitek)}</p>` + g.svg;
        el.innerHTML = html;
        const svg = el.querySelector('svg');
        ref = { o, Y: g.Y, cara: svg.querySelector('.mp-o-cara'), bod: svg.querySelector('.mp-o-bod'), text: svg.querySelector('.mp-o-hodnota'), h: -1 };
        requestAnimationFrame(() => el.classList.add('je'));
        return;
      }
      el.innerHTML = html;
      requestAnimationFrame(() => el.classList.add('je'));
    };
    if (el.childElementCount) ukaz.t = setTimeout(vypln, 260); else vypln();
  }

  /* svislá čára v čase h; vedle ní auta za tu hodinu */
  function cas(h) {
    if (!ref) return;
    const x = dx(h), hh = Math.floor(h) % 24;
    ref.cara.setAttribute('transform', `translate(${x.toFixed(1)},0)`);
    const o = ref.o, q = o.hod[hh];
    /* bod na křivce přesně pod čarou: mezi středy sousedních hodin */
    const c = Math.max(0, Math.min(23, (h - 12 + 24) % 24 - 0.5)), i0 = Math.min(22, Math.floor(c)), f = c - i0;
    const y = ref.Y(o.hod[poradi[i0]] * (1 - f) + o.hod[poradi[i0 + 1]] * f);
    ref.bod.setAttribute('cx', x.toFixed(1)); ref.bod.setAttribute('cy', y.toFixed(1));
    if (hh !== ref.h) {
      ref.h = hh;
      ref.text.textContent = (o.pasmo ? rozsah(q * o.pasmo[1], q * o.pasmo[2]) : cz(zaokrouhli(q))) + NBSP + 'aut/h';
    }
    const vpravo = x < W - 190;
    ref.text.setAttribute('x', (x + (vpravo ? 14 : -14)).toFixed(1));
    ref.text.setAttribute('text-anchor', vpravo ? 'start' : 'end');
    ref.text.setAttribute('y', Math.max(30, y - 12).toFixed(1));
  }

  return { ukaz, cas, get aktualni() { return aktualni; } };
}
