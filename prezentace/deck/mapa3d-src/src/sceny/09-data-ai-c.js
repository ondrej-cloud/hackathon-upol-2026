/* Scéna snímku 09, varianta C (s-data-ai-c): zdroje dat jako vrstvy skutečné Olomouce, pak zkouška naslepo na téže mapě.
   Kamera jednou přejede na celé město (stejný záběr jako záložní Zkouška naslepo) a stojí, jen nepatrně pluje.
   Krok 0, bez stisku (asi 5,5 s, kolo 5 tempo; dřív 8 s): město zhasne do slabé sítě ulic a jedna po druhé se rozsvítí vrstvy tam, kde opravdu jsou:
     OpenStreetMap = síť všech ulic, slabě a všude stejně (jen geometrie, bez dat);
     sčítání ŘSD 2025 = úseky se zdrojem 3 (hlavní tahy), jas podle sečteného provozu;
     senzory města = 84 bodů (M.senzory typ senzor) a jejich měřené ulice (zdroj 1);
     semafory = 37 křižovatek s detektory (M.senzory typ křižovatka);
     plán osvětlení, mikrozóny UP a data operátora nemají v mapě geometrii: rozsvítí se jen jejich jméno ve sloupci vlevo.
   Nakonec se vrstvy slijí do jedné sítě: každý úsek svítí podle odhadu provozu modelem (M.useky aut), body dozní.
   Krok 1: síť ztmavne, nad 84 ulicemi testu (DATA.test bez křižovatek) se objeví tlumené teplé kroužky a od středu jde vlna:
     trefil = ulice se rozsvítí a vyroste paprsek (výška podle změřeného provozu), spletl se = tma a kroužek zůstane tlumený.
   Body i paprsky jsou dvě instancované sítě (každá jedno kreslení, aditivně, bez zápisu do hloubky), vrstvy ulic jsou styl úseků.
   Shadery se překládají při stavbě 3D (vytvor), ne při vstupu. Výběr ulic testu je převzatý ze sceny 07-naslepo.js (beze změny logiky).
   Ladění: ?daic=0.5 (krok 0 zastavený v podílu děje 0–1), ?daic1=0.5 (vlna kroku 1 zastavená v podílu 0–1).
   Rozhraní scén a ctx popisuje hlavička src/mapa.js. */

const HRANICE = 3000;                 /* rušná ulice = přes 3 000 aut za den */
const DOSAH = 350;                    /* úseky téže ulice do 350 m od senzoru */
const POHLED = { x: 420, y: -800, vzd: 9400, azim: 0.55, sklon: 0.7, posun: -425 }, UNOS = -0.0025, LET = 3.0;
const NOC = 0.55;                     /* jas zemí a budov: město tmavší, ať vyniknou vrstvy */

/* krok 0: začátky vrstev v s od vstupu (vlna od středu trvá u každé vrstvy VLNA0 s, náběh jednoho úseku NABEH s);
   kolo 4: první vrstva (síť ulic OSM) začne hned po vstupu, ne až po doletu kamery (dřív 1,5 s): rozsvícené ulice města
   přejdou rovnou do slabé sítě, která se rozlévá od středu během letu kamery, a plátno v 0,8–2 s není prázdné a tmavé.
   kolo 5 (tempo): řečník tu řekne jen „Sedm zdrojů dat, jeden model.“ (asi 3 s) a stiskne. Dřív se zdroje rozsvěcely do
   5,5 s, model v 5,9 s a děj končil v 8,2 s (dřív V rsd 2.5, senzory 3.4, semafory 4.2, plan 4.9, mikro 5.2, operator 5.5,
   model 5.9; VLNA0 rsd 0.6, senzory 0.5, semafory 0.4, model 1.2; NABEH rsd 0.7, senzory 0.6, model 0.9; dozvuk bodů 1,4 s
   od model + 0,3; rezerva konce 0,2). Teď je všech sedm zdrojů v seznamu do 3,55 s (na mapě do 2,9 s), model ve 4,2 s
   a slitá síť hotová v 5,4 s (konec děje 5,5 s). Pořadí a začátek sítě ulic (0,2 s, vlna OSM) beze změny, rozestup vrstev
   aspoň 0,45 s; vlny ostatních vrstev jsou kratší, aby každá doběhla, než začne další. */
const V = { osm: 0.2, rsd: 1.05, senzory: 1.65, semafory: 2.2, plan: 2.65, mikro: 3.1, operator: 3.55, model: 4.2 };
const SEN_TLUM = 0.55;                /* když přibývají semafory, body senzorů na chvíli ustoupí, ať je nová vrstva poznat */
const VLNA0 = { osm: 0.7, rsd: 0.5, senzory: 0.4, semafory: 0.35, model: 0.7 }, NABEH = { osm: 0.8, rsd: 0.55, senzory: 0.5, model: 0.5 };
const DOZVUK = [0.2, 1.0];            /* body senzorů a semaforů dozní od model + 0,2 s během 1,0 s (spolu se slitím) */
const TMA = 0.8, KONEC0 = V.model + VLNA0.model + NABEH.model + 0.1;
const OSM_JAS = 0.17;                 /* síť všech ulic: stejný slabý jas (násobek nuly třídy viz zaklad) */
const BODY_DOZNI = 0.32;              /* body senzorů a semaforů po slití do sítě */
const PORADI = ['osm', 'rsd', 'senzory', 'semafory', 'plan', 'mikro', 'operator', 'model'];

/* krok 1: ztlumení sítě, objevení kroužků, vlna (start, přechod přes město), růst jednoho paprsku.
   kolo 4: vlna zrychlená (dřív TLUM [0, 1], ZNACKY [0.6, 1], VLNA 1.6, PRECHOD 3.0, RUST 0.9, poslední paprsek dorostl
   v 5,5 s): poslední paprsek dorůstá v VLNA + PRECHOD + RUST = 3,1 s po stisku, scéna hlásí 74 trefených asi v 2,6 s.
   Číslo .dc-hodnota (js/s09-data-ai-c.js) ukazuje víc ze scény a vlastního běhu do 3,0 s, takže se s vlnou srovná samo. */
const TLUM = [0.0, 0.7], ZNACKY = [0.3, 0.6], VLNA = 0.8, PRECHOD = 1.7, RUST = 0.6;
const KONEC1 = VLNA + PRECHOD + RUST + 0.2;
const SIT = 0.1, SKRYTA = 0.0, TREFA = 1.9;
const KAPSA = [45, 120], ODSTUP = 130, POSUN_MAX = 170;
const NAVRAT = 1.1;                   /* krok 1 → 0: konečný stav kroku 0 se jen prolne */

const klic = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cisteJmeno = n => n.split(',')[0].replace(/^\d+\./, '').replace(/\.(IN|OUT)$/, '')
  .replace(/([^\s.]+)\.(?=\S)/g, (m, w) => (/^\d+$/.test(w) || w.length <= 3 ? w + '. ' : w + ' '))
  .replace(/(\p{L})\d+(?=\s|$)/gu, '$1').trim();
const hladce = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const vyjdi = u => { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u) * (1 - u); };
const zaklad = t => (t < 2.5 ? 0.36 + 0.03 * t : t < 3.5 ? 0.68 : 0.95);   /* základní jas ulice podle třídy (jako shader ulic) */
const mix = (a, b, u) => a + (b - a) * u;

/* ---------- 84 ulic testu: stejný výběr jako sceny/07-naslepo.js ---------- */
const b0 = { x: 0, y: 0 };
function kCare(b, x, y) {
  let d = Infinity;
  if (b.length === 2) { b0.x = b[0]; b0.y = b[1]; return Math.hypot(b[0] - x, b[1] - y); }
  for (let k = 2; k < b.length; k += 2) {
    const x1 = b[k - 2], y1 = b[k - 1], dx = b[k] - x1, dy = b[k + 1] - y1, l2 = dx * dx + dy * dy;
    const f = l2 > 0 ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l2)) : 0;
    const e = Math.hypot(x - x1 - f * dx, y - y1 - f * dy);
    if (e < d) { d = e; b0.x = x1 + f * dx; b0.y = y1 + f * dy; }
  }
  return d;
}
const shoda = (k, kand) => k.length >= 3 && kand.some(c => c === k || (k.length >= 5 && c.startsWith(k)) || (c.length >= 5 && k.startsWith(c)));
function pripravUlice(D, M, DATA) {
  const test = (DATA.test || []).filter(p => p.druh !== 'křižovatka');
  const najdi = (pole, n) => pole.find(x => x.nazev === n) || pole.find(x => x.nazev && (x.nazev.startsWith(n) || n.startsWith(x.nazev)));
  const ul = [];
  test.forEach(p => {
    const sz = najdi(M.senzory || [], p.nazev);
    if (!sz) return;
    const du = najdi(DATA.ulice || [], p.nazev);
    const kand = [du && klic(du.ulice), klic(cisteJmeno(p.nazev))].filter(k => k && k.length >= 3);
    ul.push({ zmereno: p.zmereno, odhad: p.odhad, trefa: (p.zmereno >= HRANICE) === (p.odhad >= HRANICE), sx: sz.x, sy: sz.y, x: sz.x, y: sz.y, kand, useky: [], vahy: [], nej: null, nejD: Infinity });
  });
  const vlastnik = new Int32Array(D.N).fill(-1), vzd = new Float32Array(D.N).fill(Infinity);
  D.useky.forEach(u => {
    const k = klic(u.jmeno);
    for (let i = 0; i < ul.length; i++) {
      const q = ul[i];
      if (Math.hypot(u.cx - q.sx, u.cy - q.sy) - u.delka / 2 > DOSAH) continue;
      const d = kCare(u.body, q.sx, q.sy);
      if (d < q.nejD) { q.nejD = d; q.nej = u; }
      if (d <= DOSAH && d < vzd[u.i] && shoda(k, q.kand)) { vzd[u.i] = d; vlastnik[u.i] = i; }
    }
  });
  D.useky.forEach(u => { const i = vlastnik[u.i]; if (i >= 0) ul[i].useky.push(u.i); });
  ul.forEach((q, i) => {
    if (!q.useky.length && q.nej) {
      q.useky.push(q.nej.i); vlastnik[q.nej.i] = i; vzd[q.nej.i] = q.nejD;
      if (q.nej.jmeno) D.useky.forEach(u => {
        if (vlastnik[u.i] >= 0 || u.jmeno !== q.nej.jmeno) return;
        const d = kCare(u.body, q.sx, q.sy);
        if (d <= DOSAH) { q.useky.push(u.i); vlastnik[u.i] = i; vzd[u.i] = d; }
      });
    }
    let nd = Infinity, nu = null;
    q.useky.forEach(j => { if (vzd[j] < nd) { nd = vzd[j]; nu = D.useky[j]; } });
    if (nu) { kCare(nu.body, q.sx, q.sy); q.x = b0.x; q.y = b0.y; }
    q.vahy = q.useky.map(j => 1 - hladce((vzd[j] - DOSAH * 0.4) / (DOSAH * 0.6)));
  });
  const trefene = ul.filter(q => q.trefa);
  const odTref = (x, y) => trefene.reduce((d, h) => Math.min(d, Math.hypot(h.x - x, h.y - y)), Infinity);
  ul.forEach(q => {
    if (q.trefa || odTref(q.x, q.y) >= ODSTUP) return;
    let nej = Math.min(ODSTUP, odTref(q.x, q.y)) - 0.3 * Math.hypot(q.x - q.sx, q.y - q.sy);
    q.useky.forEach(j => {
      const b = D.useky[j].body;
      for (let k = 2; k < b.length; k += 2) {
        const x1 = b[k - 2], y1 = b[k - 1], dx = b[k] - x1, dy = b[k + 1] - y1, kroku = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12));
        for (let c = 0; c <= kroku; c++) {
          const x = x1 + dx * c / kroku, y = y1 + dy * c / kroku, ds = Math.hypot(x - q.sx, y - q.sy);
          if (ds > POSUN_MAX) continue;
          const sk = Math.min(ODSTUP, odTref(x, y)) - 0.3 * ds;
          if (sk > nej) { nej = sk; q.x = x; q.y = y; }
        }
      }
    });
  });
  const chyby = ul.filter(q => !q.trefa);
  ul.forEach(q => {
    if (!q.trefa) return;
    q.vahy = q.vahy.map((w, k) => {
      const b = D.useky[q.useky[k]].body;
      let d = Infinity;
      chyby.forEach(c => { d = Math.min(d, kCare(b, c.x, c.y)); });
      return w * hladce((d - KAPSA[0]) / (KAPSA[1] - KAPSA[0]));
    });
  });
  return ul;
}

let m = null;
export default {
  sekce: 's-data-ai-c',
  vytvor(ctx) { m = postav(ctx); },
  krok(ctx, k, hned) { m.krok(k, hned); },
  vstup(ctx, o) { m.vstup(o); },
  snimek(ctx, dt) { m.snimek(dt); },
  odchod() { m.odchod(); },
  tisk() { m.krok(1, true); m.vstup({ dopredu: true, hned: true }); m.snimek(0); },
};

function postav(ctx) {
  const { THREE, D, M, U, Sv, kamera } = ctx;
  const DATA = ctx.DATA || {}, REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const $ = q => s.querySelector(q);
  const hodnotaEl = $('.dc-hodnota');
  const polozky = {};
  s.querySelectorAll('.dc-zdroj').forEach(e => { polozky[e.dataset.vrstva] = e; });
  const N = D.N;

  /* ---------- úseky: vlna od středu, cílové jasy vrstev ---------- */
  const rMax = Math.max(1, ...D.useky.map(u => Math.hypot(u.cx, u.cy)));
  const dal = new Float32Array(N), osm = new Float32Array(N), model = new Float32Array(N), vrstva = new Uint8Array(N), od = new Float32Array(N);
  D.useky.forEach(u => {
    const z = zaklad(u.t), j = u.i;
    dal[j] = Math.min(1, Math.hypot(u.cx, u.cy) / Math.min(rMax, 4500));
    osm[j] = OSM_JAS / z;
    model[j] = (0.2 + 1.25 * Math.sqrt(Math.min(1, u.aut / 20000))) / z;   /* jas = odhad provozu (odmocnina: rozdíly vidět, nepřebije se) */
    vrstva[j] = u.zdroj === 3 ? 1 : u.zdroj === 1 ? 2 : 0;                 /* 1 sčítání ŘSD, 2 měřeno senzorem města */
  });

  /* ---------- body: senzory města a semafory (jedna instancovaná síť) ---------- */
  const body = (M.senzory || []).map(b => ({ x: b.x, y: b.y, druh: b.typ === 'křižovatka' ? 1 : 0 }));
  const nb = body.length;
  const bMax = Math.max(1, ...body.map(b => Math.hypot(b.x, b.y)));
  const gb = new THREE.InstancedBufferGeometry();
  gb.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  gb.setIndex([0, 1, 2, 0, 2, 3]);
  const aBod = new Float32Array(nb * 4);
  body.forEach((b, i) => aBod.set([b.x, -b.y, b.druh, Math.hypot(b.x, b.y) / bMax], i * 4));
  gb.setAttribute('aBod', new THREE.InstancedBufferAttribute(aBod, 4));
  gb.instanceCount = nb;
  const uniB = {
    uSen: { value: -99 }, uSem: { value: -99 }, uDozni: { value: 1 }, uSila: { value: 1 }, uSenTlum: { value: 1 }, uPomer: { value: ctx.renderer.getPixelRatio() },
    uVlnaSen: { value: VLNA0.senzory }, uVlnaSem: { value: VLNA0.semafory }, uTepla: U.uTepla, uJadro: U.uJadro,
  };
  const matB = new THREE.ShaderMaterial({
    uniforms: uniB, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec4 aBod;                   /* x, z, druh (0 senzor města, 1 semafor), vzdálenost od středu 0–1 */
      uniform float uSen, uSem, uDozni, uSila, uVlnaSen, uVlnaSem, uSenTlum;
      varying vec2 vUv;
      varying float vA, vZ;
      void main() {
        float u = aBod.z < 0.5 ? uSen - aBod.w * uVlnaSen : uSem - aBod.w * uVlnaSem;   /* s od rozsvícení tohoto bodu */
        float a = smoothstep(0.0, 0.35, u);
        float z = exp(-pow((u - 0.14) / 0.14, 2.0));                  /* krátké cvaknutí při rozsvícení */
        vA = a * uDozni * uSila * (aBod.z < 0.5 ? uSenTlum : 0.8);
        vZ = z * uSila;
        float r = (aBod.z < 0.5 ? 18.0 : 15.0) * (1.0 + 0.4 * z);      /* poloměr čtverce v px */
        vec4 c = projectionMatrix * viewMatrix * vec4(aBod.x, 2.0, aBod.y, 1.0);
        c.xy += position.xy * r / vec2(960.0, 540.0) * c.w;
        vUv = position.xy * r;
        gl_Position = c;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTepla, uJadro;
      uniform float uPomer;
      varying vec2 vUv;
      varying float vA, vZ;
      void main() {
        float d = length(vUv);                                         /* px od středu bodu */
        float maska = smoothstep(640.0, 790.0, gl_FragCoord.x / uPomer);
        float jadro = exp(-d * d / 7.0);                               /* ostrý bod asi 5 px */
        float zar = exp(-d / 3.4) * 0.55 * (1.0 - smoothstep(9.0, 17.0, d));   /* krátká záře, žádný bokeh */
        float I = (jadro * 2.4 + zar) * vA + (jadro + zar * 1.6) * vZ * 1.2;
        gl_FragColor = vec4(mix(uTepla, uJadro, jadro * 0.8) * I * maska, 1.0);
      }`,
  });
  const sitB = new THREE.Mesh(gb, matB);
  sitB.frustumCulled = false; sitB.renderOrder = 5; sitB.name = 'data-ai-c-body';
  ctx.pridej(sitB);

  /* ---------- zkouška naslepo: paprsky, záře u paty, kroužky (jedna instancovaná síť) ---------- */
  const ul = pripravUlice(D, M, DATA);
  const n = ul.length;
  const uMax = Math.max(1, ...ul.map(q => Math.hypot(q.x, q.y)));
  const poradi = ul.map((q, i) => i).sort((a, b) => Math.hypot(ul[a].x, ul[a].y) - Math.hypot(ul[b].x, ul[b].y));
  poradi.forEach((i, r) => { ul[i].prichod = PRECHOD * (0.35 * Math.hypot(ul[i].x, ul[i].y) / uMax + 0.65 * r / Math.max(1, n - 1)); });
  ul.forEach(q => {
    q.v = Math.sqrt(Math.min(1, q.zmereno / 17500));
    q.vyska = 120 + 760 * q.v;
    q.jasTrefa = q.useky.map(j => TREFA * (0.8 + 0.4 * q.v) / zaklad(D.useky[j].t));
  });
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0,
    -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1,
    -1, -1, 2, 1, -1, 2, 1, 1, 2, -1, 1, 2,
  ]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]);
  const aMisto = new Float32Array(n * 4), aCas = new Float32Array(n * 4);
  ul.forEach((q, i) => { aMisto.set([q.x, -q.y, q.vyska, q.trefa ? 1 : 0], i * 4); aCas.set([q.prichod, q.v, i, 0], i * 4); });
  geo.setAttribute('aMisto', new THREE.InstancedBufferAttribute(aMisto, 4));
  geo.setAttribute('aCas', new THREE.InstancedBufferAttribute(aCas, 4));
  geo.instanceCount = n;
  const uni = {
    uCas: { value: -99 }, uZnacky: { value: 0 }, uSila: { value: 0 }, uPomer: { value: ctx.renderer.getPixelRatio() },
    uMpp: U.uMpp, uTepla: U.uTepla, uJadro: U.uJadro,
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec4 aMisto;                 /* x, z, výška paprsku (m), trefa 0/1 */
      attribute vec4 aCas;                   /* příchod vlny (s), provoz 0–1, pořadí */
      uniform float uCas, uZnacky, uSila, uMpp;
      varying vec2 vUv;
      varying float vDruh, vPx, vA;
      void main() {
        float druh = position.z;
        vec3 pata = vec3(aMisto.x, 0.0, aMisto.y);
        float mpp = uMpp * distance(cameraPosition, pata);
        float u = uCas - aCas.x;
        float g = clamp(u / ${RUST.toFixed(2)}, 0.0, 1.0);
        float rust = (1.0 - (1.0 - g) * (1.0 - g) * (1.0 - g)) * aMisto.w;
        float odpoved = smoothstep(0.0, 0.4, u);
        vec3 kam = normalize(cameraPosition - pata);
        vec3 bok = normalize(cross(vec3(0.0, 1.0, 0.0), kam));
        vec3 p;
        vUv = position.xy;
        float zablesk = exp(-pow((u - 0.12) / 0.16, 2.0));
        if (druh < 0.5) {
          float pol = max(20.0, 16.0 * mpp);
          vPx = pol / mpp;
          p = pata + bok * position.x * pol + vec3(0.0, position.y * aMisto.z * rust, 0.0);
          vA = rust * (0.72 + 0.28 * aCas.y);
        } else if (druh < 1.5) {
          float r = max(40.0, (20.0 + 10.0 * aCas.y) * mpp) * (1.0 + 0.6 * zablesk * aMisto.w);
          vPx = r / mpp;
          vec3 nahoru = normalize(cross(kam, bok));
          p = pata + vec3(0.0, 2.0, 0.0) + (bok * position.x + nahoru * position.y) * r;
          vA = rust * (0.75 + 0.25 * aCas.y) + 0.9 * zablesk * aMisto.w;
        } else {
          float z = uZnacky;
          float chyba = 1.0 - aMisto.w;
          float r = max(40.0, 18.0 * mpp) * (1.0 + 0.6 * (1.0 - z) * (1.0 - z) + 0.3 * zablesk * chyba);
          vPx = r / mpp;
          p = pata + vec3(position.x * r, 1.5, position.y * r);
          float pred = 0.5 * z;
          /* trefa: kroužek zmizí pod paprskem; chyba: kroužek zůstane, tlumeně teplý (ne studený) */
          vA = aMisto.w > 0.5 ? pred * (1.0 - smoothstep(0.0, 0.5, rust)) : mix(pred, 0.62, odpoved) + 0.35 * zablesk;
        }
        vA *= uSila;
        vDruh = druh;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTepla, uJadro;
      uniform float uPomer;
      varying vec2 vUv;
      varying float vDruh, vPx, vA;
      void main() {
        vec3 c;
        float maska = smoothstep(640.0, 790.0, gl_FragCoord.x / uPomer);
        if (vDruh < 0.5) {
          float d = abs(vUv.x) * vPx, v = vUv.y;
          float osa = exp(-d * d / 4.0);
          float zar = exp(-d / 4.0) * 0.5 + exp(-d * d / 70.0) * 0.2 + exp(-d * d / 190.0) * 0.12 * (1.0 - smoothstep(0.75, 1.0, abs(vUv.x)));
          float podel = pow(1.0 - v, 1.35) * (0.45 + 0.55 * exp(-v * 5.0));
          float I = (osa + zar) * podel * vA * 1.1;
          c = mix(uTepla, uJadro, clamp(osa * (1.2 - v), 0.0, 1.0)) * I;
        } else if (vDruh < 1.5) {
          float r = length(vUv), d = r * vPx;
          float I = (exp(-d / 4.5) * 0.85 + exp(-d * d / 6.0) * 0.9) * (1.0 - smoothstep(0.7, 1.0, r)) * vA;
          c = mix(uTepla, uJadro, exp(-d * d / 12.0)) * I;
        } else {
          float r = length(vUv), d = abs(r - 0.6) * vPx;
          float I = (exp(-d * d / 2.2) * 0.9 + exp(-d / 3.0) * 0.2) * (1.0 - smoothstep(0.85, 1.0, r)) * vA;
          c = uTepla * 0.62 * I;                                       /* tlumené teplé světlo */
        }
        gl_FragColor = vec4(c * maska, 1.0);
      }`,
  });
  const sit = new THREE.Mesh(geo, mat);
  sit.frustumCulled = false; sit.renderOrder = 6; sit.name = 'data-ai-c-naslepo';
  ctx.pridej(sit);

  /* shadery přeložit hned při stavbě 3D, ať příchod na snímek nezasekne první snímek přeletu */
  const skupina = sit.parent, bylaVidet = skupina.visible;
  skupina.visible = true;
  try { ctx.renderer.compile(skupina, kamera, ctx.scena); } catch (e) { /* přeloží se při prvním kreslení */ }
  skupina.visible = bylaVidet;

  /* ---------- stav ---------- */
  const st = { k: 0, kHned: true, faze: 0, T: 0, hotovo: true, pocet: -1, rostou: 0, plne: 0, sloupec: '', navrat: false,
    pevne0: Sv.ladeni('daic'), pevne1: Sv.ladeni('daic1') };
  const o = { jas: 1 };
  const CISLA = Array.from({ length: n + 1 }, (_, i) => String(i));
  const konecTrefa = ul.filter(q => q.trefa).length;

  function sloupec(T, vse) {
    /* .je = jméno vidět, .ted = vrstva právě přibyla (do další vrstvy); vse = konečný stav */
    let klic = '';
    PORADI.forEach((p, i) => { const je = vse || T >= V[p], dal = PORADI[i + 1]; const ted = je && (p === 'model' || (!vse && !(T >= V[dal]))); klic += (je ? 1 : 0) + '' + (ted ? 1 : 0); });
    if (klic === st.sloupec) return;
    st.sloupec = klic;
    PORADI.forEach((p, i) => { const e = polozky[p]; if (!e) return; e.classList.toggle('je', klic[i * 2] === '1'); e.classList.toggle('ted', klic[i * 2 + 1] === '1'); });
  }
  function bezPrechodu() { s.classList.add('dc-hned'); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove('dc-hned'))); }

  /* krok 0 v čase T (s od vstupu); bez alokací */
  function stav0(T) {
    const e = hladce(T / TMA);
    /* když přibývají body (senzory, semafory), čáry o něco ustoupí, ať nese obraz nová vrstva; slití je zase vrátí */
    const ustup = 1 - 0.42 * hladce((T - V.senzory + 0.2) / 0.5) * (1 - hladce((T - V.model) / 0.8));
    for (let j = 0; j < N; j++) {
      const d = dal[j];
      let L = osm[j] * hladce((T - V.osm - VLNA0.osm * d) / NABEH.osm);
      if (vrstva[j] === 1) L = mix(L, model[j], hladce((T - V.rsd - VLNA0.rsd * d) / NABEH.rsd));
      L *= ustup;
      if (vrstva[j] === 2) L = mix(L, model[j] * 0.6, hladce((T - V.senzory - VLNA0.senzory * d) / NABEH.senzory));
      L = mix(L, model[j], hladce((T - V.model - VLNA0.model * d) / NABEH.model));
      o.jas = mix(1, L, e);
      ctx.styl.nastav(j, o);
    }
    uniB.uSen.value = T - V.senzory; uniB.uSem.value = T - V.semafory;
    uniB.uDozni.value = mix(1, BODY_DOZNI, hladce((T - V.model - DOZVUK[0]) / DOZVUK[1]));
    uniB.uSenTlum.value = 1 - SEN_TLUM * hladce((T - V.semafory) / 0.3) * (1 - hladce((T - V.model) / 0.8));
    uniB.uSila.value = 1;
    uni.uSila.value = 0;
    sloupec(T, false);
    if (T >= KONEC0) st.hotovo = true;
  }
  /* návrat z kroku 1: konečný stav kroku 0 se prolne z toho, co svítilo */
  function prolni0(T) {
    const e = hladce(T / NAVRAT);
    for (let j = 0; j < N; j++) { o.jas = mix(od[j], model[j], e); ctx.styl.nastav(j, o); }
    uniB.uSen.value = uniB.uSem.value = 99; uniB.uDozni.value = BODY_DOZNI; uniB.uSenTlum.value = 1; uniB.uSila.value = e;
    uni.uSila.value = 1 - e;
    sloupec(0, true);
    if (T >= NAVRAT) st.hotovo = true;
  }
  /* krok 1 v čase T (s od stisku) */
  function stav1(T, rovnou) {
    const e = rovnou ? 1 : hladce((T - TLUM[0]) / TLUM[1]), z = rovnou ? 1 : hladce((T - ZNACKY[0]) / ZNACKY[1]), w = rovnou ? 99 : T - VLNA;
    uni.uZnacky.value = z; uni.uCas.value = w; uni.uSila.value = 1;
    uniB.uSila.value = 1 - e;
    for (let j = 0; j < N; j++) { o.jas = mix(od[j], SIT, e); ctx.styl.nastav(j, o); }
    let pocet = 0, rostou = 0, plne = 0;
    for (let i = 0; i < n; i++) {
      const q = ul[i];
      const g = q.trefa ? vyjdi((w - q.prichod) / RUST) : 0;
      if (q.trefa && g >= 0.5) pocet++;
      if (q.trefa && w > q.prichod) { rostou++; if (g >= 1) plne++; }   /* jen pro měření (window.__dataAiC.paprsky) */
      const skryta = mix(SIT, SKRYTA, e);
      for (let k = 0; k < q.useky.length; k++) {
        const v = q.vahy[k], j = q.useky[k];
        const tma = mix(od[j], SIT, e) + (skryta - mix(od[j], SIT, e)) * v;
        o.jas = tma + (q.jasTrefa[k] - tma) * g * v;
        ctx.styl.nastav(j, o);
      }
    }
    st.rostou = rostou; st.plne = plne;
    if (pocet !== st.pocet) { st.pocet = pocet; if (hodnotaEl) hodnotaEl.textContent = CISLA[pocet]; }
    if (rovnou || T >= KONEC1) st.hotovo = true;
  }
  function zachyt() { for (let j = 0; j < N; j++) od[j] = ctx.styl.jas(j); }

  function spust(k, hned, dopredu) {
    /* k: krok; hned: rovnou konečný stav; dopredu: celý děj (jinak jen prolnutí do konečného stavu) */
    st.k = k; st.T = 0; st.hotovo = false; st.navrat = false;
    const pevne = k === 0 ? st.pevne0 : st.pevne1;
    if (k === 0) {
      if (hned) { st.faze = 0; st.T = KONEC0; for (let j = 0; j < N; j++) od[j] = model[j]; bezPrechodu(); stav0(KONEC0); st.hotovo = true; }
      else if (dopredu) { st.faze = 0; }
      else { zachyt(); st.faze = 2; }
      if (typeof pevne === 'number') { st.faze = 0; st.T = pevne * KONEC0; stav0(st.T); st.hotovo = true; }
    } else {
      if (hned) { for (let j = 0; j < N; j++) od[j] = model[j]; st.faze = 1; stav1(0, true); }
      else { zachyt(); st.faze = 1; }
      if (typeof pevne === 'number') { for (let j = 0; j < N; j++) od[j] = model[j]; st.T = VLNA + pevne * (PRECHOD + RUST); stav1(st.T, false); st.hotovo = true; }
    }
  }

  function krok(k, hned) {
    /* při vstupu přijde krok PŘED vstup: jen si zapamatovat, děj spustí vstup */
    if (!st.aktivni) { st.k = k; st.kHned = hned; return; }
    spust(k, hned || REDUKCE, k === 1);
  }
  function vstup({ dopredu, hned }) {
    hned = hned || REDUKCE;
    st.aktivni = true;
    ctx.letDo(POHLED, hned ? 0 : LET);
    ctx.rezim('');                          /* všechny lampy 100 %: jas tu nese data vrstvy, ne rozpis */
    ctx.nastavCas(21, true);
    ctx.cil.noc = NOC; ctx.cil.velikost = 0;          /* body senzorů jádra zmizí, místo nich body vrstev */
    if (hned) { U.uNoc.value = NOC; U.uVelikost.value = 0; U.uSila.value = 0; }
    ctx.rig.nastavUnos(UNOS);
    st.sloupec = '';
    if (st.k === 0) spust(0, hned || !dopredu, dopredu);
    else spust(1, true, false);
  }
  function odchod() { st.aktivni = false; st.hotovo = true; U.uSila.value = 1; }

  function snimek(dt) {
    U.uSila.value = Math.min(1, U.uVelikost.value / 8);   /* senzory jádra dozní; odchod vrátí 1 */
    if (st.hotovo) return;
    st.T += dt;
    if (st.faze === 0) stav0(st.T); else if (st.faze === 1) stav1(st.T, false); else prolni0(st.T);
  }

  /* jen pro měření (tools/noc-k5tempo-mer.mjs), počítá se až při čtení: podíl úseků a bodů, které už ve vrstvě plně naběhly
     (podle hodin scény, stejné výrazy jako stav0; body ze skutečných uniform), průměrný skutečný jas úseků podle druhu
     a největší odchylka jasu úseku od konečné sítě modelu */
  function vrstvy() {
    const T = st.T, h = (a, b) => hladce(a / b) >= 0.999;
    let o = 0, r = 0, rN = 0, z = 0, zN = 0, mo = 0, jo = 0, jr = 0, jz = 0, od0 = 0;
    for (let j = 0; j < N; j++) {
      const d = dal[j], L = ctx.styl.jas(j);
      if (h(T - V.osm - VLNA0.osm * d, NABEH.osm)) o++;
      if (vrstva[j] === 1) { rN++; jr += L; if (h(T - V.rsd - VLNA0.rsd * d, NABEH.rsd)) r++; }
      else if (vrstva[j] === 2) { zN++; jz += L; if (h(T - V.senzory - VLNA0.senzory * d, NABEH.senzory)) z++; }
      else jo += L;
      if (h(T - V.model - VLNA0.model * d, NABEH.model)) mo++;
      od0 = Math.max(od0, Math.abs(L - model[j]) / model[j]);
    }
    let sen = 0, senN = 0, sem = 0, semN = 0;
    for (let i = 0; i < nb; i++) {
      const w = aBod[i * 4 + 3], k = aBod[i * 4 + 2] < 0.5;
      const u = k ? uniB.uSen.value - w * uniB.uVlnaSen.value : uniB.uSem.value - w * uniB.uVlnaSem.value;
      if (k) { senN++; if (u >= 0.35) sen++; } else { semN++; if (u >= 0.35) sem++; }
    }
    const p = (a, b) => +(a / Math.max(1, b)).toFixed(3);
    return { osm: p(o, N), rsd: p(r, rN), senzoryUlice: p(z, zN), senzory: p(sen, senN), semafory: p(sem, semN), model: p(mo, N),
      jasOsm: p(jo, N - rN - zN), jasRsd: p(jr, rN), jasSen: p(jz, zN), odchylka: +od0.toFixed(4), dozniHotovo: uniB.uDozni.value <= BODY_DOZNI + 1e-4 };
  }
  window.__dataAiC = { ulic: n, trefy: konecTrefa, bodu: nb, get cislo() { return hodnotaEl && hodnotaEl.textContent; }, get stav() { return { ...st }; },
    get paprsky() { return { rostou: st.rostou, plne: st.plne }; }, get vrstvy() { return vrstvy(); } };
  return { krok, vstup, odchod, snimek };
}
