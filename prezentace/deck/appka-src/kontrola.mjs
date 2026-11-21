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
const { vytvorModel } = await import('./src/model.js');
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
over('ulice = jména úseků (bez prázdného jména)', MAPA.jmena.filter(j => j).length, model.ulice.length, undefined, model.ulice.length + ' ulic, ' + bezJmena + ' úseků beze jména');
over('každý pojmenovaný úsek patří do ulice svého jména', 0,
  model.useky.filter(u => (u.jmeno ? model.uliceUseku[u.i] < 0 || model.ulice[model.uliceUseku[u.i]].jmeno !== u.jmeno : model.uliceUseku[u.i] !== -1)).length, '0 chyb', undefined);
over('klíče ulic jsou jedinečné', model.ulice.length, model.ulicePodleKlice.size);

nadpis('Pravidlo');
let lisiP = 0, lisiV = 0, lisiT = 0, lisiVik = 0;
model.useky.forEach((u, i) => {
  const r = model.rozpisUseku(i, 'pracovni');
  if (!sedi(r.plan, PR.rozpisPlan(u.hod, u.pruhy))) lisiP++;
  if (!sedi(r.provoz, PR.rozpisProvoz(u.hod, u.pruhy))) lisiV++;
  if (r.trida !== PR.trida(u.hod, u.pruhy)) lisiT++;
  const v = model.rozpisUseku(i, 'vikend');
  if (!sedi(v.provoz, PR.rozpisProvoz(model.hodiny(i, 'vikend'), u.pruhy, PR.trida(u.hod, u.pruhy)))) lisiVik++;
});
over('pravidlo proti window.Pravidla, pracovní den, plán města', 0, lisiP, '0 rozdílů', `${lisiP} rozdílů na ${model.useky.length} úsecích`);
over('pravidlo proti window.Pravidla, pracovní den, podle provozu', 0, lisiV, '0 rozdílů', `${lisiV} rozdílů na ${model.useky.length} úsecích`);
over('pravidlo proti window.Pravidla, třída ulice', 0, lisiT, '0 rozdílů', `${lisiT} rozdílů`);
over('pravidlo proti window.Pravidla, víkend (třída z pracovního dne)', 0, lisiVik, '0 rozdílů', `${lisiVik} rozdílů`);
const pd = pripravData(MAPA, DATA, PR);
const tex = model.textura('pracovni');
let lisiTex = 0;
for (let k = 0; k < tex.length; k++) if (tex[k] !== pd.rozpis[k]) lisiTex++;
over('textura rozpisů = textura snímku 05 (pripravData s window.Pravidla)', 0, lisiTex, '0 bajtů jinak', `${lisiTex} bajtů jinak z ${tex.length}`);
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

/* ulice 17. listopadu tak, jak ji ukáže aplikace (všechny úseky jména, rozpis podle nejrušnějšího) */
const ulice17 = model.ulicePodleKlice.get('17listopadu');
if (ulice17) {
  const hl = model.useky[ulice17.hlavni], r = model.rozpisUlice(ulice17, 'pracovni'), e = model.energieRoku(ulice17);
  info('ulice „17. listopadu“ v aplikaci', `${ulice17.useky.length} úseků, ${t(ulice17.texty.cislo)} aut (${t(ulice17.texty.zdroj)}${ulice17.texty.podleUseku ? ', ' + ulice17.texty.podleUseku : ''}), nejrušnější úsek ${hl.i}, ${t(F.delka(Math.hypot(hl.cx - S550.x, hl.cy - S550.y)))} od senzoru u fakulty`);
  info('ulice „17. listopadu“: přepnutí', t(model.prepnutiText(r.provoz)));
  info('ulice „17. listopadu“: rok', t(e.textPresne));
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
over('tabulka: řádků (ulic)', model.ulice.length, radky.length);
const csv = model.csv(), csvRadky = csv.replace(/^﻿/, '').trimEnd().split('\r\n');
const pocty = new Set(csvRadky.map(r => r.split(';').length));
over('CSV: BOM, hlavička, 2 řádky na ulici, 34 sloupců', [true, 'ulice;den;druh;pruhy;aut_za_den;aut_pasmo_od;aut_pasmo_do;zdroj;intenzita;jistota;h00', 1 + 2 * model.ulice.length, [34]],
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
let lisiZpet = 0;
const tex2 = model.textura('pracovni');
for (let k = 0; k < tex2.length; k++) if (tex2[k] !== pd.rozpis[k]) lisiZpet++;
over('po návratu k výchozímu nastavení textura zase = snímek 05', 0, lisiZpet, '0 bajtů jinak', `${lisiZpet} bajtů jinak`);
over('model.vychozi po návratu', true, model.vychozi);
info('start modelu', tStart.toFixed(0) + ' ms');

console.log(`\n${spatne ? 'NESEDÍ' : 'VŠECHNO SEDÍ'}: ${ok} OK, ${spatne} rozdílů`);
process.exit(spatne ? 1 : 0);
