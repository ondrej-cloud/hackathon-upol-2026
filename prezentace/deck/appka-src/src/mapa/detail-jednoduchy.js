/* Jednoduchý detail ulice: jméno, kolik aut a odkud číslo je, graf dne a dva pruhy rozpisu (plán města, podle provozu).
   Zástup, dokud okno nemá plný detail z části „detail“ (src/detail.js); má stejné rozhraní pripojDetail(kontejner, app).
   Všechna čísla a texty dává model. Kreslí jen, když je vybraná ulice nebo úsek. */
import { hodinaDne } from '../stav.js';
import { zapasZeStavu, vyberZeStavu } from './zdroj.js';
import * as F from '../format.js';
import { el, IKONY } from './ikony.js';

const W = 344, H = 112, OD = 12;                                   /* graf i pruhy začínají ve 12:00, aby noc byla v jednom kuse */
const poradi = Array.from({ length: 24 }, (_, i) => (i + OD) % 24);
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (z, a) => { const e = document.createElementNS(NS, z); Object.entries(a || {}).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
/* hladká křivka bodů (Catmull-Rom → Bézier), stejně jako odečet ve snímku 05 */
function cesta(b) {
  let d = `M${b[0][0].toFixed(1)},${b[0][1].toFixed(1)}`;
  for (let i = 0; i < b.length - 1; i++) {
    const p0 = b[Math.max(0, i - 1)], p1 = b[i], p2 = b[i + 1], p3 = b[Math.min(b.length - 1, i + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export function pripojJednoduchyDetail(kontejner, app) {
  const { model, stav, nastav, pri } = app;
  const sviti = h => model.pravidlo.sviti(h);
  let ulice = null, klic = '', cara = null;

  function pruh(rozpis, studene) {
    const p = el('div', { class: 'ap-rozpis-pruh' + (studene ? ' ap-studene' : '') });
    poradi.forEach(h => p.append(el('i', { style: `--v:${sviti(h) || sviti(h + 0.99) ? rozpis[h] / 100 : 0}` })));
    return p;
  }
  function graf(r, odhad) {
    const max = Math.max(1, ...r.hod, ...(r.hodPracovni || [])) * 1.08, Y = q => H - 4 - (q / max) * (H - 12);
    const body = hod => poradi.map((h, i) => [(i + 0.5) * W / 24, Y(hod[h])]);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ma-dj-graf', role: 'img', 'aria-label': 'Auta za hodinu během dne' });
    const hr = model.hranice(ulice);
    [[hr.vysoka, 'vysoká'], [hr.nizka, 'nízká']].forEach(([q, n]) => {
      if (q > max) return;
      svg.append(svgEl('line', { class: 'ma-dj-hranice', x1: 0, x2: W, y1: Y(q).toFixed(1), y2: Y(q).toFixed(1) }));
      const t = svgEl('text', { class: 'ma-dj-osa', x: W, y: (Y(q) - 4).toFixed(1), 'text-anchor': 'end' }); t.textContent = n + ' intenzita'; svg.append(t);
    });
    if (stav.den === 'vikend' && r.hodPracovni) svg.append(svgEl('path', { class: 'ma-dj-pracovni', d: cesta(body(r.hodPracovni)) }));
    const d = cesta(body(r.hod));
    svg.append(svgEl('path', { class: 'ma-dj-plocha', d: d + `L${W},${H}L0,${H}Z` }), svgEl('path', { class: 'ma-dj-krivka' + (odhad ? ' ma-dj-odhad' : ''), d }));
    return svg;
  }
  function kresli() {
    const v = vyberZeStavu(model, stav);
    ulice = v && v.ulice;
    kontejner.textContent = ''; cara = null;
    if (!ulice) return;
    const r = model.rozpisUlice(ulice, stav.den, zapasZeStavu(stav)), t = ulice.texty;
    const zavrit = el('button', { class: 'ap-ikona ap-kulata', type: 'button', 'aria-label': 'Zavřít detail ulice', title: 'Zavřít (Esc)', html: IKONY.krizek, onclick: () => nastav({ ulice: null, usek: -1 }) });
    const hlava = el('div', { class: 'ap-panel-hlava' }, el('div', {}, el('h2', { class: 'ap-nadpis ap-velky', tabindex: '-1', text: v.nadpis || ulice.jmeno }), el('p', { class: 'ap-podnadpis', text: v.popis || t.popis })), zavrit);
    const [cislo, pasmo] = t.aut.split(', ');
    const kolik = el('div', { class: 'ap-sekce' },
      el('p', { class: 'ap-cislo' + (ulice.odhad ? ' ap-odhad' : ''), text: cislo }),
      pasmo ? el('p', { class: 'ma-dj-pasmo', text: pasmo }) : null,
      el('p', { class: 'ma-dj-jednotka', text: 'aut za pracovní den' }),
      el('p', { class: 'ap-popisek ma-dj-zdroj' }, el('i', { class: 'ap-cara' + (ulice.odhad ? ' ap-prerusovana' : '') }), ' ' + t.zdroj + (t.podleUseku ? ' · ' + t.podleUseku : '')));
    cara = el('i', { class: 'ma-dj-cas' });
    const osa = el('div', { class: 'ma-dj-osy', 'aria-hidden': 'true' }, ...[12, 18, 0, 6].map(h => el('span', { text: F.cas(h), style: `left:${((h - OD + 24) % 24) / 24 * 100}%` })));
    const grafy = el('div', { class: 'ma-dj-grafy' }, graf(r, ulice.odhad),
      el('p', { class: 'ap-popisek ap-studene', text: 'plán města' }), pruh(r.plan, true),
      el('p', { class: 'ap-popisek ap-teple', text: 'podle provozu' }), pruh(r.provoz, false), osa, cara);
    const veta = model.veta(ulice, stav.den, zapasZeStavu(stav));
    kontejner.append(hlava, el('div', { class: 'ap-panel-telo' }, kolik,
      el('div', { class: 'ap-sekce' }, el('h3', { class: 'ap-sekce-nadpis', text: stav.den === 'vikend' ? 'Víkend po hodinách' : 'Den po hodinách' }), grafy,
        veta ? el('p', { class: 'ma-dj-veta', text: veta }) : null, r.vikendText ? el('p', { class: 'ap-popisek', text: r.vikendText }) : null, r.zapasText ? el('p', { class: 'ap-popisek', text: r.zapasText }) : null)));
    cas();
  }
  function cas() { if (cara) cara.style.left = (((hodinaDne(stav.cas) - OD + 24) % 24) / 24 * 100).toFixed(2) + '%'; }

  pri((s, z) => {
    const k = [s.ulice, s.usek, s.den, s.sport, s.zacatek, model.verze].join('|');
    if (k !== klic) { klic = k; kresli(); } else if (z.has('cas')) cas();
  });
  klic = [stav.ulice, stav.usek, stav.den, stav.sport, stav.zacatek, model.verze].join('|');
  kresli();
  return { obnov: kresli };
}
