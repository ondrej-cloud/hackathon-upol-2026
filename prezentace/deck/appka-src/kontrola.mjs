// Kontrola správnosti čísel aplikace (oddíl 9 zadání prezentace/ZADANI-APPKA.md) a pár kontrol navíc.
// Spouští se ze složky appka-src: node kontrola.mjs. Data si načte sám (../data/mapa.js, ../js/00-data.js, ../js/00-svetlo.js),
// u každého řádku vypíše OK, nebo ROZDÍL s tím, co mělo vyjít a co vyšlo. Když něco nesedí, skončí s kódem 1.
// Řádky INFO nic nekontrolují, jen ukazují čísla, která je dobré vidět (např. ulice 17. listopadu tak, jak ji ukáže aplikace).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

/* moduly z mapa3d-src nemají v package.json "type": "module"; node je načte, jen o tom varuje. Varování schováme. */
const emit = process.emitWarning.bind(process);
process.emitWarning = (w, ...a) => { if (/Module type of|MODULE_TYPELESS/.test(String(w && w.message || w))) return; emit(w, ...a); };

const tady = dirname(fileURLToPath(import.meta.url)), deck = join(tady, '..');
const { vytvorModel, DALNICE_VETA } = await import('./src/model.js');
const F = await import('./src/format.js');
const { pripravData } = await import('../mapa3d-src/src/data.js');

/* ---------- data a window.Pravidla z prezentace ---------- */
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(deck, 'data', 'mapa.js'), 'utf8'), ctx);
vm.runInContext(readFileSync(join(deck, 'js', '00-data.js'), 'utf8'), ctx);
const MAPA = ctx.window.MAPA, DATA = ctx.window.DATA;
const ctxP = {
  window: {}, matchMedia: () => ({ matches: false }), URLSearchParams, performance,
  document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; } },
  location: { search: '' }, requestAnimationFrame() {}, cancelAnimationFrame() {},
};
vm.createContext(ctxP);
vm.runInContext(readFileSync(join(deck, 'js', '00-svetlo.js'), 'utf8'), ctxP);
const PR = ctxP.window.Pravidla;

/* ---------- výpis ---------- */
let ok = 0, spatne = 0;
const sedi = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const radek = (stav, co, text) => console.log((stav + '      ').slice(0, 7) + ' ' + co + (text ? ': ' + text : ''));
function over(co, ma, vyslo, popisMa = String(ma), popisVyslo = String(vyslo)) {
  if (sedi(ma, vyslo)) { ok++; radek('OK', co, popisVyslo); } else { spatne++; radek('ROZDÍL', co, 'má být ' + popisMa + ', vyšlo ' + popisVyslo); }
}
const info = (co, text) => radek('INFO', co, text);
const nadpis = t => console.log('\n' + t);
const t = s => String(s).replace(/ /g, ' ');

/* ---------- model ---------- */
const t0 = performance.now();
const model = vytvorModel(MAPA, DATA);
const tStart = performance.now() - t0;

nadpis('Data');
over('počet úseků, jmen, senzorů, plánovaných', [5477, 742, 121, 103], [model.useky.length, MAPA.jmena.length, MAPA.senzory.length, MAPA.planovane.length],
  '5 477 · 742 · 121 · 103', [model.useky.length, MAPA.jmena.length, MAPA.senzory.length, MAPA.planovane.length].map(n => t(F.cislo(n))).join(' · '));
const km = model.useky.reduce((a, u) => a + u.delka, 0) / 1000;
over('délka sítě', 492, Math.round(km), '492 km', t(F.cislo(km, 1)) + ' km');
const zdroje = [0, 1, 2, 3].map(z => model.useky.filter(u => u.zdroj === z).length);
over('úseky podle zdroje 0 / 1 / 2 / 3', [3493, 670, 216, 1098], zdroje, '3 493 / 670 / 216 / 1 098', zdroje.map(n => t(F.cislo(n))).join(' / '));
const bezJmena = model.useky.filter(u => !u.jmeno).length;
/* ulice = úseky stejného jména; zkratky „tř.“ a „nám.“ jsou totéž jméno (tř. Svobody = třída Svobody) */
const klicJmena = j => F.klic(j.replace(/(^|\s)tř\.\s*/gi, '$1třída ').replace(/(^|\s)nám\.\s*/gi, '$1náměstí '));
const skupinJmen = new Set(MAPA.jmena.filter(j => j).map(klicJmena)).size;
over('ulice = jména úseků (bez prázdného jména, zkratky sloučené)', skupinJmen, model.ulice.length, undefined,
  model.ulice.length + ' ulic z ' + MAPA.jmena.filter(j => j).length + ' jmen, ' + bezJmena + ' úseků beze jména');
over('každý pojmenovaný úsek patří do ulice svého jména', 0,
  model.useky.filter(u => (u.jmeno ? model.uliceUseku[u.i] < 0 || !model.ulice[model.uliceUseku[u.i]].nazvy.includes(u.jmeno) : model.uliceUseku[u.i] !== -1)).length, '0 chyb', undefined);
over('klíče ulic jsou jedinečné a vedou na svou ulici', model.ulice.length,
  new Set(model.ulice.map(u => u.klic)).size + model.ulice.filter(u => model.ulicePodleKlice.get(u.klic) !== u).length);
over('staré klíče (tř. Svobody, nám. Republiky) vedou na sloučenou ulici', ['třída Svobody', 'třída Svobody', 'náměstí Republiky'],
  ['trsvobody', 'tridasvobody', 'namrepubliky'].map(k => model.najdiUlici(k) && model.najdiUlici(k).jmeno));

nadpis('Pravidlo');
let lisiP = 0, lisiV = 0, lisiT = 0, lisiVik = 0;
model.useky.forEach((u, i) => {
  /* pravidlo se počítá pro všech 5 477 úseků (i dálnice, které pak nesvítí) */
  if (!sedi(u.plan, PR.rozpisPlan(u.hod, u.pruhy))) lisiP++;
  if (!sedi(u.prov, PR.rozpisProvoz(u.hod, u.pruhy))) lisiV++;
  if (u.trida !== PR.trida(u.hod, u.pruhy)) lisiT++;
  if (!sedi(u.provVikend, PR.rozpisProvoz(model.hodiny(i, 'vikend'), u.pruhy, PR.trida(u.hod, u.pruhy)))) lisiVik++;
});
over('pravidlo proti window.Pravidla, pracovní den, plán města', 0, lisiP, '0 rozdílů', `${lisiP} rozdílů na ${model.useky.length} úsecích`);
over('pravidlo proti window.Pravidla, pracovní den, podle provozu', 0, lisiV, '0 rozdílů', `${lisiV} rozdílů na ${model.useky.length} úsecích`);
over('pravidlo proti window.Pravidla, třída ulice', 0, lisiT, '0 rozdílů', `${lisiT} rozdílů`);
over('pravidlo proti window.Pravidla, víkend (třída z pracovního dne)', 0, lisiVik, '0 rozdílů', `${lisiVik} rozdílů`);
const pd = pripravData(MAPA, DATA, PR);
const tex = model.textura('pracovni');
const porovnejTex = (a, b) => {
  let jinak = 0, dalnice = 0;
  model.useky.forEach((u, i) => {
    for (let k = i * 96; k < i * 96 + 96; k++) {
      if (u.dalnice) { if ((k % 4 < 2 && a[k] !== 0) || (k % 4 === 3 && a[k] !== 255)) dalnice++; } else if (a[k] !== b[k]) jinak++;
    }
  });
  return [jinak, dalnice];
};
const [lisiTex, lisiDal] = porovnejTex(tex, pd.rozpis);
const nDal = model.useky.filter(u => u.dalnice).length;
over('textura rozpisů = textura snímku 05 (mimo dálnice)', 0, lisiTex, '0 bajtů jinak', `${lisiTex} bajtů jinak, ${model.useky.length - nDal} úseků`);
over('textura: dálnice nesvítí (výkon 0)', 0, lisiDal, '0', `${nDal} úseků dálnic na 0`);
over('hranice intenzity pro 1–4 pruhy', [1, 2, 3, 4].map(p => PR.hranice(p)), [1, 2, 3, 4].map(p => model.pravidlo.hranice(p)), 'jako window.Pravidla', 'stejné');

let lisiUl = 0, lisiInt = 0, lisiHr = 0;
DATA.ulice.forEach(u => {
  if (!sedi(model.pravidlo.rozpisPlan(u.aut_za_hodinu, u.pruhu), u.vykon_plan)) lisiUl++;
  if (!sedi(model.pravidlo.rozpisProvoz(u.aut_za_hodinu, u.pruhu), u.vykon_podle_provozu)) lisiUl++;
  if (F.INTENZITA[model.pravidlo.trida(u.aut_za_hodinu, u.pruhu)] !== u.intenzita) lisiInt++;
  const h = model.pravidlo.hranice(u.pruhu);
  if (Math.round(h.vysoka) !== u.hranice_vysoka || Math.round(h.nizka) !== u.hranice_nizka) lisiHr++;
});
over(`pravidlo proti DATA.ulice vykon_plan a vykon_podle_provozu (${DATA.ulice.length} ulic)`, 0, lisiUl, '0 rozdílů', `${lisiUl} rozdílů`);
over('pravidlo proti DATA.ulice intenzita a hranice', [0, 0], [lisiInt, lisiHr], '0 rozdílů', `${lisiInt + lisiHr} rozdílů`);

/* ---------- 17. listopadu, profil 550 ---------- */
nadpis('17. listopadu (profil 550)');
const U550 = DATA.ulice.find(u => u.profil_id === 550);
const S550 = MAPA.senzory.find(s => s.profil_id === 550);
const useky550 = model.useky.filter(u => u.profil && u.profil.ulice === U550);
const u550 = useky550.reduce((a, b) => (Math.hypot(b.cx - S550.x, b.cy - S550.y) < Math.hypot(a.cx - S550.x, a.cy - S550.y) ? b : a));
info('úsek u senzoru ' + S550.nazev, `úsek ${u550.i}, ${u550.jmeno}, ${t(F.delka(Math.hypot(u550.cx - S550.x, u550.cy - S550.y)))} od senzoru, aut ${u550.aut}, zdroj ${u550.zdroj}`);
over('aut za den (DATA.ulice, profil 550)', 13213, U550.aut_za_den, '13 213', t(F.cislo(U550.aut_za_den)));
over('aut za den, úsek u senzoru, zaokrouhleno jako v prezentaci', t(F.auta(DATA.fakta.fakulta.aut_den)), t(F.auta(u550.aut)), undefined, t(F.auta(u550.aut)) + ' (úsek ' + u550.aut + ', prezentace ' + DATA.fakta.fakulta.aut_den + ')');
const h550 = model.hodiny(u550.i, 'pracovni');
over('aut ve 3:00, 15:00, 19:00, 22:00 (model, úsek u senzoru)', [30, 1032, 550, 152], [3, 15, 19, 22].map(h => Math.round(h550[h])), '30 · 1 032 · 550 · 152',
  [3, 15, 19, 22].map(h => t(F.cislo(Math.round(h550[h])))).join(' · '));
over('aut ve 3:00, 15:00, 19:00, 22:00 (DATA.fakta.fakulta)', [30, 1032, 550, 152], [DATA.fakta.fakulta.ve_3, DATA.fakta.fakulta.v_15, DATA.fakta.fakulta.v_19, DATA.fakta.fakulta.ve_22]);

const ul550 = model.uliceZUseku(u550.i);
const e550 = model.energieRoku(ul550), S = DATA.rok.souhrn;
over('rok: hodin svícení', S.hodin_sviceni, Math.round(e550.hodin), t(F.hodin(S.hodin_sviceni)), t(F.hodin(e550.hodin)));
over('rok: plán města', '−' + S.plan.uspora_pct.toFixed(1).replace('.', ',') + ' %', t(F.uspora(e550.plan, 1)));
over('rok: podle provozu', '−' + S.provoz.uspora_pct.toFixed(1).replace('.', ',') + ' %', t(F.uspora(e550.provoz, 1)));
/* nezávisle: smyčka ze snímku 08b-rok přímo nad profilem 550 a window.Pravidla, hodiny po stupních proti DATA.rok.souhrn */
{
  const R = DATA.rok, plan = PR.rozpisPlan(U550.aut_za_hodinu, U550.pruhu, R.trida);
  const prov = [PR.rozpisProvoz(U550.aut_za_hodinu, U550.pruhu, R.trida), PR.rozpisProvoz(U550.aut_za_hodinu_vikend, U550.pruhu, R.trida)];
  const s = { plan: { 100: 0, 75: 0, 50: 0 }, provoz: { 100: 0, 75: 0, 50: 0 } };
  for (let i = 0; i < R.zap.length; i++) {
    const tv = R.typ[i], tr = i + 1 < R.zap.length ? R.typ[i + 1] : R.typ[i];
    for (let h = Math.floor(R.zap[i]); h < 24; h++) { const d = h + 1 - Math.max(h, R.zap[i]); s.plan[plan[h]] += d; s.provoz[prov[tv][h]] += d; }
    for (let h = 0; h < R.vyp[i]; h++) { const d = Math.min(h + 1, R.vyp[i]) - h; s.plan[plan[h]] += d; s.provoz[prov[tr][h]] += d; }
  }
  const vyslo = ['plan', 'provoz'].map(k => [100, 75, 50].map(v => Math.round(s[k][v])));
  /* Python (model/27_data_pro_prezentaci.py) jde po pěti minutách od západu, ne od celé hodiny, a krok přes hranici hodiny
     připíše celý té dřívější; proto se hodiny po stupních liší asi o 3 h za rok. Procenta i součet hodin sedí (výš). */
  info('rok: hodin na 100 / 75 / 50 %', `přesně po hodinách (jako snímek 08b a model) plán ${vyslo[0].join('/')}, provoz ${vyslo[1].join('/')}; `
    + `DATA.rok.souhrn (Python po 5 min) plán ${S.plan.hodin_100}/${S.plan.hodin_75}/${S.plan.hodin_50}, provoz ${S.provoz.hodin_100}/${S.provoz.hodin_75}/${S.provoz.hodin_50}`);
  info('rok: úspora přesně', `model plán ${e550.plan.toFixed(2)} %, provoz ${e550.provoz.toFixed(2)} %; souhrn ${S.plan.uspora_pct} % a ${S.provoz.uspora_pct} %`);
}
const r550 = model.rozpisUseku(u550.i, 'pracovni');
const prep = model.prepnuti(r550.provoz).slice(1, -1).map(p => [p.cas, p.vykon]);
over('pracovní den, podle provozu: přepnutí', [[19, 75], [22, 50], [5, 75], [7, 100]], prep,
  '75 % od 19:00, 50 % od 22:00, 75 % od 5:00, 100 % od 7:00', prep.map(([c, v]) => v + ' % od ' + F.cas(c)).join(', '));
info('časy přepnutí', t(model.prepnutiText(r550.provoz)));
info('věta', t(model.veta(ul550, 'pracovni')));
over('rozpis = DATA.ulice (profil 550) vykon_podle_provozu', U550.vykon_podle_provozu, r550.provoz, 'stejný', sedi(U550.vykon_podle_provozu, r550.provoz) ? 'stejný' : r550.provoz.join(','));

/* ---------- co uvidí porotce: QR z prezentace a předvolby ---------- */
nadpis('Co uvidí porotce');
const ulice17 = model.ulicePodleKlice.get('17listopadu');
{
  /* QR v prezentaci míří na #usek=3292&cas=19 */
  over('úsek u senzoru u fakulty je úsek 3292 (odkaz z QR)', 3292, u550.i);
  const v = model.vyber({ ulice: null, usek: 3292 }), r = v && model.rozpisUlice(v.ulice, 'pracovni'), e = v && model.energieRoku(v.ulice);
  over('QR #usek=3292: výběr úseku, celá ulice ke zvýraznění', [true, '17. listopadu', ulice17.useky.length], v && [v.jeUsek, v.nadpis, v.useky.length]);
  over('QR #usek=3292: aut za den, zdroj', ['13 200', 'měřeno městským senzorem'], v && [t(v.ulice.texty.cislo), v.ulice.texty.zdroj]);
  over('QR #usek=3292: aut v 19:00', 550, r && Math.round(r.hod[19]));
  over('QR #usek=3292: časy přepnutí', '16:15 rozsvítit 100 % · 19:00 → 75 % · 22:00 → 50 % · 5:00 → 75 % · 7:00 → 100 % · 7:15 zhasnout', r && t(model.prepnutiText(r.provoz)));
  over('QR #usek=3292: věta', 'Letošní provoz dovoluje ubrat od 19:00, plán města ubírá od 22:00.', v && t(model.veta(v.ulice, 'pracovni')));
  over('QR #usek=3292: energie za rok', 'plán města −24,0 %, podle provozu −39,4 % proti svícení naplno', e && t(e.textPresne));
  over('QR #usek=3292: řádek pod jménem není délka úseku', true, !!v && /^úsek u senzoru · .* · celá ulice /.test(t(v.popis)), 'úsek u senzoru · … · celá ulice …', v && t(v.popis));
  over('QR #usek=3292: poznámka o dvou senzorech', true, !!v && /dva senzory: tady 13 200 a o .* dál 14 700/.test(t(v.poznamka || '')), 'tady 13 200, o … dál 14 700', v && t(v.poznamka));
  const p19 = model.proc(v.ulice, 19, 'pracovni'), p22 = model.proc(v.ulice, 22, 'pracovni');
  over('QR #usek=3292: proč v 19:00', '19:00 · 550 aut × 1,2 = 660, to je mezi 270 a 810 (15–45 % kapacity) → střední intenzita. Ulice má ve špičce vysokou → o stupeň níž → 75 %.', t(p19.text));
  over('QR #usek=3292: proč ve 22:00', '22:00 · 152 aut × 1,2 = 182, to je pod 270 (15 % kapacity) → nízká intenzita. Ulice má ve špičce vysokou → o dva stupně níž → 50 %.', t(p22.text));
  info('proč: kapacita', t(p22.kapacita));

  /* předvolba „Ulice bez senzoru“: #usek=3680 */
  const w = model.vyber({ ulice: null, usek: 3680 });
  over('#usek=3680: odhad s pásmem, ne holé číslo', [true, 'Rooseveltova', true], w && [w.jeUsek, w.nadpis, w.ulice.odhad && /^asi \d.*, nejspíš .*–/.test(t(w.ulice.texty.aut))], undefined, w && t(w.ulice.texty.aut));
  over('#usek=3680: poznámka o sčítání ŘSD jinde na ulici', true, !!w && /odhad modelu.*sčítání ŘSD 2025: až 37 400/.test(t(w.poznamka || '')), 'odhad … ŘSD … 37 400', w && t(w.poznamka));
  over('#usek=3680: řádek pod jménem', true, !!w && /^úsek bez měření · .* · celá ulice /.test(t(w.popis)), 'úsek bez měření · … · celá ulice …', w && t(w.popis));

  /* ulice 17. listopadu celá (klik na mapě nebo hledání) */
  const c = model.vyber({ ulice: '17listopadu', usek: -1 }), ck = model.vyber({ ulice: '17listopadu', usek: 3292 });
  over('ulice 17. listopadu celá: podle nejrušnějšího úseku, dva senzory', ['14 700', 'podle nejrušnějšího úseku', true], c && [t(c.ulice.texty.cislo), c.ulice.texty.podleUseku, /dva senzory: 13 200 a 14 700/.test(t(c.poznamka || ''))], undefined, c && t(c.poznamka));
  over('ulice 17. listopadu + klik na úsek u fakulty: věta o vybraném úseku', true, !!ck && /^Vybraný úsek má 13 200 /.test(t(ck.poznamka || '')), undefined, ck && t(ck.poznamka));
  over('výběr: neznámý klíč, úsek mimo rozsah, nic → null', [null, null, null, null],
    [model.vyber({ ulice: 'neexistuje', usek: -1 }), model.vyber({ ulice: null, usek: 99999 }), model.vyber({ ulice: null, usek: -1 }), model.vyber(null)]);

  /* hledání tak, jak to lidé napíšou */
  const prvni = q => { const x = model.hledejVse(q, 5)[0]; return x ? x.typ + ':' + t(x.jmeno) : null; };
  over('hledání: 17 listopadu, rooseveltova, tr svobody, svobody, nam republiky, horni namesti, flora',
    ['ulice:17. listopadu', 'ulice:Rooseveltova', 'ulice:třída Svobody', 'ulice:třída Svobody', 'ulice:náměstí Republiky', 'misto:Horní náměstí', 'misto:Výstaviště Flora'],
    ['17 listopadu', 'rooseveltova', 'tr svobody', 'svobody', 'nam republiky', 'horni namesti', 'flora'].map(prvni));
  const s635 = model.hledejVse('6', 40);
  over('hledání: čísla silnic jako „silnice …“ až za ulicemi', true, s635.findIndex(x => /^silnice /.test(x.jmeno)) > s635.findIndex(x => x.typ === 'ulice' && !/^silnice |^D\d/.test(x.jmeno))
    && s635.filter(x => x.typ === 'ulice' && /^\d+[a-z]?( \d+)*$/i.test(x.jmeno)).length === 0, 'ano', undefined);
}

/* proč = rozpis: výkon z věty musí být výkon z rozpisu, pro všechny ulice, oba dny, všechny hodiny svícení, i večer zápasu */
const procProti = (zapas, popis) => {
  let chyb = 0, vet = 0, prvniChyba = null;
  model.ulice.forEach(u => {
    if (u.dalnice) return;
    for (const den of ['pracovni', 'vikend']) {
      const r = model.rozpisUlice(u, den, zapas);
      for (let h = 0; h < 24; h++) {
        const cas = h === 16 ? 16.5 : h === 7 ? 7.1 : h + 0.5;
        if (h > 7 && h < 16) continue;
        const p = model.proc(u, cas, den, zapas), m_ = /→ (\d+) %\.$/.exec(t(p.text));
        vet++;
        if (!m_ || +m_[1] !== r.provoz[h] || p.vykon !== r.provoz[h]) { chyb++; if (!prvniChyba) prvniChyba = u.jmeno + ' ' + h + ': ' + t(p.text) + ' / rozpis ' + r.provoz[h]; }
      }
    }
  });
  over('proč = rozpis ' + popis, 0, chyb, '0 rozdílů', chyb ? prvniChyba : `${vet} vět, všechny sedí`);
};
procProti(null, '(všechny ulice, oba dny, hodiny svícení)');
procProti({ sport: 'hokej', zacatek: 18 }, '(večer hokeje od 18:00)');
over('proč přes den: lampy nesvítí', true, /lampy nesvítí/.test(model.proc(ulice17, 12, 'pracovni').text));

/* dálnice: nesvítí a nejsou v souhrnech */
{
  const P = model.pocty, mm = model.mesto('pracovni'), rr = model.radkyTabulky('pracovni');
  over('dálnice: úseky a km (třída 6 a jméno D…)', [193, 56], [P.usekuDalnic, Math.round(P.kmDalnic)], '193 úseků, 56 km', `${P.usekuDalnic} úseků, ${t(F.km(P.kmDalnic))}`);
  over('dálnice: nejsou v tabulce, CSV ani v kde by pomohl senzor', [0, P.ulic, 0], [rr.filter(r => r.ulice.dalnice).length, rr.length,
    model.kdePomuzeSenzor().filter(x => x.ulice.dalnice).length]);
  const kmInt = mm.intenzitaKm.reduce((a, b) => a + b, 0), kmZdr = mm.zdrojKm.reduce((a, b) => a + b, 0);
  over('dálnice: souhrn města jen z ulic s rozpisem', [true, true], [Math.abs(kmInt - P.kmSRozpisem) < 1e-6, Math.abs(kmZdr - P.kmSRozpisem) < 1e-6], undefined, `${t(F.km(kmInt))} = ${t(F.km(P.kmSRozpisem))}`);
  const rz = model.rozdil(20, 'pracovni');
  over('dálnice: rozdíl jen z ulic s rozpisem', true, rz.km <= P.kmSRozpisem + 1e-9, undefined, t(rz.textObe));
  over('dálnice: výběr a věta', [DALNICE_VETA, null], [model.vyber({ ulice: 'd35' }).dalnice, model.energieRoku('d35')]);
  over('počty: km, km dálnic, ulic s rozpisem', ['v mapě 492 km silnic, z toho 56 km dálnic bez rozpisu', `${P.ulic} ulic s rozpisem`], [t(P.texty.km), t(P.texty.ulic)]);
}

/* slova: rozpis se nikdy nenazývá spolehlivý; věty nezní jako výčitka */
{
  const vse = [model.csv(), ...model.ulice.filter(u => u.odhad).map(u => model.jistotaText(u) || ''), ...Object.values(F.JISTOTA),
    ...model.ulice.map(u => model.veta(u, 'pracovni')), ...model.ulice.map(u => model.veta(u, 'vikend'))].join('\n');
  over('nikde „spolehlivý“, „zbytečně“, „až ve“', [false, false, false], [/spolehliv/i.test(vse), /zbytečn/i.test(vse), /až ve?\s/.test(vse)]);
  const tx = model.texty;
  over('texty: plán, co pravidlo nebere, pasport', [true, 4, true], [/43 z 247 rozvaděčů/.test(tx.plan), tx.nebere.length, /GIS/.test(tx.pasport)]);
}

/* AI vidět na mapě: co by model odhadl bez senzoru; zveřejněná předpověď pro plánované senzory */
{
  const s = model.senzor('P_550');
  over('senzor u fakulty: „kdyby tu senzor nebyl“ s pásmem', true, !!s && /^Kdyby tu senzor nebyl, model by odhadl asi .*, nejspíš .*–/.test(t(s.naslepo || '')), undefined, s && t(s.naslepo));
  const sen84 = MAPA.senzory.filter(x => DATA.test.some(p => p.nazev.split(',')[0] === x.nazev.split(',')[0] && p.druh !== 'křižovatka'));
  const trefy = sen84.map(x => model.senzor(x.id)).filter(x => x.naslepoTrefa === true).length;
  over('senzory ze zkoušky naslepo: zařazení sedí u 74', [84, 74], [sen84.length, trefy]);
  const pl = model.planovane(), cp = model.csvPlanovane().replace(/^﻿/, '').trimEnd().split('\r\n');
  over('plánované senzory: zveřejněný odhad a CSV', [103, true, 104], [pl.length, pl.every(p => /^Náš odhad zveřejněný 22\. 11\. 2026: asi /.test(t(p.veta))), cp.length]);
}

/* ---------- zkouška naslepo ---------- */
nadpis('Model');
const ns = model.naslepo();
over('zkouška naslepo', '74 z 84', ns.tref + ' z ' + ns.celkem);
over('zkouška naslepo = DATA.fakta.model.trefa_pod_nad_3000', DATA.fakta.model.trefa_pod_nad_3000, [ns.tref, ns.celkem]);
over('víkend dopočítán z měřených ulic', 80, DATA.ulice.length, '80', DATA.ulice.length + ' ulic, poměr ve 3:00 ' + t(F.cislo(model.pomerVikend[3], 2)) + ', v 8:00 ' + t(F.cislo(model.pomerVikend[8], 2)));
const vikendMer = model.useky.filter(u => !u.vikendDopocitan).length;
info('úseky se změřeným víkendem', vikendMer + ' (zdroj 1 a senzor s profilem na téže ulici do 700 m, jako pripravData)');

/* odhad nikdy jako přesné číslo */
const odhady = model.ulice.filter(u => u.odhad);
over('odhad (zdroj 0 a 2) vždy s pásmem a „asi“', 0, odhady.filter(u => !u.pasmo || !/^asi .*nejspíš .*–/.test(u.texty.aut) || !u.texty.cislo.includes('–')).length,
  '0 bez pásma', `${odhady.length} ulic s odhadem, všechny s pásmem`);
const kontrolaPasma = odhady.every(u => u.pasmo.od === u.aut * MAPA.pasmo[u.druh][1] && u.pasmo.do === u.aut * MAPA.pasmo[u.druh][2]);
over('pásmo = odhad × MAPA.pasmo[druh][1] až [2]', true, kontrolaPasma, 'ano', kontrolaPasma ? 'ano' : 'ne');
const jist = { spolehlivy: 0, nejisty: 0, null: 0 };
model.ulice.forEach(u => { jist[u.jistota]++; });
info('jistota rozpisu', `spolehlivý ${jist.spolehlivy}, nejistý ${jist.nejisty}, měřeno ${jist.null}; kde by pomohl senzor: ${model.kdePomuzeSenzor().length} ulic, z toho s plánovaným senzorem do 150 m ${model.kdePomuzeSenzor().filter(x => x.planovany).length}`);
const pres = model.presnost();
over('tabulka přesnosti', ['3–6 %', '5–14 %', '16 %', '34 %', '38 %', '25 %'], pres.map(r => t(r.chyba)));

/* ---------- město, zápas, stažení ---------- */
nadpis('Město, zápas, stažení');
const m = model.mesto('pracovni');
over('město: km v mapě', '492 km', t(m.kmText));
info('město, pracovní den', `tlumí se ${t(m.kmTlumiText)}, liší se od plánu ${t(m.kmLisiText)}; ${t(m.energie.text)} (rok, ${t(F.km(m.energie.km))})`);
info('město: intenzita km', m.intenzitaKm.map((k, i) => F.INTENZITA[i] + ' ' + t(F.km(k))).join(', ') + '; zdroj km ' + m.zdrojKm.map((k, i) => F.ZDROJ_KRATCE[i] + ' ' + t(F.km(k))).join(', '));
over('peníze = DATA.fakta.uspora.rocne_mil_kc_overeno', '2,5 milionu korun ročně', m.penize && t(m.penize.text));
over('Olomouc v číslech', [13362, 247, 43, 4166, 374.6], [m.olomouc.svitidel, m.olomouc.rozvadecu, m.olomouc.rozvadecuSRegulaci, m.olomouc.hodinSviceni, m.olomouc.modernizaceMilKc]);
const z = model.zapasInfo('hokej', 18);
over('hokej: hodinu před začátkem aut na vjezdu', [113, 22, 5], [z.predZacatkem.v_den_zapasu, z.predZacatkem.bezne, z.predZacatkem.nasobek], '113 místo 22, 5×');
over('hokej = DATA.fakta.akce', [DATA.fakta.akce.hokej_vjezd, DATA.fakta.akce.nasobek], [[z.predZacatkem.v_den_zapasu, z.predZacatkem.bezne], z.predZacatkem.nasobek]);
info('hokej v 18:00', `${z.useky.length} úseků do 520 m (${t(F.km(z.km))}), okno ${t(z.oknoText)}; rozdíl ve 20:00 ${t(model.rozdil(20, 'pracovni', { sport: 'hokej', zacatek: 18 }).text)}, ve 22:00 ${t(model.rozdil(22, 'pracovni', { sport: 'hokej', zacatek: 20 }).text)} (začátek 20:00)`);
info('rozdíl bez zápasu', `ve 20:00 ${t(model.rozdil(20, 'pracovni').text)}, ve 22:00 ${t(model.rozdil(22, 'pracovni').text)}, ve 3:00 ${t(model.rozdil(27, 'pracovni').text)}, v 15:00 ${t(model.rozdil(15, 'pracovni').text)}`);

const radky = model.radkyTabulky('pracovni');
over('tabulka: řádků (ulic s rozpisem)', model.pocty.ulic, radky.length);
const csv = model.csv(), csvRadky = csv.replace(/^﻿/, '').trimEnd().split('\r\n');
const pocty = new Set(csvRadky.map(r => r.split(';').length));
over('CSV: BOM, hlavička, 2 řádky na ulici, 34 sloupců', [true, 'ulice;den;druh;pruhy;aut_za_den;aut_pasmo_od;aut_pasmo_do;zdroj;intenzita;jistota;h00', 1 + 2 * model.pocty.ulic, [34]],
  [csv.startsWith('﻿'), csvRadky[0].split(';').slice(0, 11).join(';'), csvRadky.length, [...pocty]], undefined, `${csvRadky.length} řádků, sloupců ${[...pocty].join('/')}`);
const js = JSON.parse(model.json());
over('JSON: stejný obsah jako CSV', csvRadky.length - 1, js.radky.length, undefined, js.radky.length + ' řádků');
const c550 = model.csvUlice(ul550).replace(/^﻿/, '').trimEnd().split('\r\n');
info('CSV jedné ulice', t(c550[1]));

/* ---------- přepočet po změně pravidla ---------- */
nadpis('Přepočet');
const casy = [];
for (const n of [{ kapacita: 1200 }, { rezerva: 0 }, { norma: true }, { kapacita: 600, rezerva: 40 }, { kapacita: 900, rezerva: 20, norma: false }]) {
  const a = performance.now();
  model.nastav(n);
  model.textura('pracovni'); model.radkyTabulky('pracovni'); model.mesto('pracovni'); model.rozdil(22, 'pracovni'); model.kdePomuzeSenzor();
  casy.push(performance.now() - a);
}
over('přepočet po změně pravidla (textura, tabulka, město, rozdíl) do 200 ms', true, Math.max(...casy) < 200, 'do 200 ms', casy.map(c => c.toFixed(0) + ' ms').join(', '));
model.nastav({ kapacita: 1250, rezerva: 5, norma: true });
procProti(null, '(vlastní nastavení: 1 250 aut na pruh, rezerva 5 %, norma)');
over('vlastní nastavení: proč říká, že kapacita je vaše', true, /1 250 je vaše nastavení/.test(t(model.proc(ulice17, 22, 'pracovni').kapacita)), undefined, t(model.proc(ulice17, 22, 'pracovni').kapacita));
model.nastav({ kapacita: 900, rezerva: 20, norma: false });
const [lisiZpet] = porovnejTex(model.textura('pracovni'), pd.rozpis);
over('po návratu k výchozímu nastavení textura zase = snímek 05', 0, lisiZpet, '0 bajtů jinak', `${lisiZpet} bajtů jinak`);
over('model.vychozi po návratu', true, model.vychozi);
info('start modelu', tStart.toFixed(0) + ' ms');

console.log(`\n${spatne ? 'NESEDÍ' : 'VŠECHNO SEDÍ'}: ${ok} OK, ${spatne} rozdílů`);
process.exit(spatne ? 1 : 0);
