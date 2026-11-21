/* Scéna snímku 07 (s-naslepo): zkouška naslepo nad celým městem. 84 ulic z DATA.test (bez křižovatek) stojí tam, kde mají senzor.
   Děj po vstupu (bez kroků): kamera přiletí na celé město, síť se ztlumí skoro do tmy, nad každou z 84 ulic se objeví studeně bílý
   kroužek (místo, které model neviděl). Od Horního náměstí jde vlna; kam dojde, tam přijde odpověď modelu: trefil = úsek se rozsvítí
   teple a vyroste nad ním teplý paprsek (výška podle změřeného provozu), spletl se = úsek zůstane tmavý a kroužek studený.
   Číslo v textu doběhne s vlnou. Trefa = změřeno i odhad na stejné straně hranice 3 000 aut za den.
   Paprsky, záře u paty a kroužky jsou jedna instancovaná síť (jedno kreslení, aditivně, bez zápisu do hloubky).
   Najetí myší na paprsek nebo kroužek ukáže ulici, změřeno a odhad.
   Ladění: ?naslepo=0.5 (pevný průběh vlny 0–1, kamera stojí), ?nspohled=x,y,vzd,azim,sklon,posun (jiný pohled kamery).
   Rozhraní scén a ctx popisuje hlavička src/mapa.js. */

const HRANICE = 3000;                 /* rušná ulice = přes 3 000 aut za den */
const DOSAH = 350;                    /* úseky téže ulice do 350 m od senzoru */
/* časování v s od vstupu: ztlumení sítě, objevení kroužků, vlna (start, přechod přes město), růst jednoho paprsku */
const TLUM = [0.2, 1.4], ZNACKY = [1.3, 1.1], VLNA = 3.6, PRECHOD = 3.0, RUST = 0.9;
const KONEC = VLNA + PRECHOD + RUST + 0.2;
const SIT = 0.1, SKRYTA = 0.0, TREFA = 1.9;   /* jas ztlumené sítě, schované ulice a rozsvícené ulice (násobek základního jasu třídy) */
const NOC = 0.62;                      /* jas zemí a budov: město tmavší, ať vyniknou ulice testu */
/* celé město vpravo od textu: všech 84 míst i s vrcholy paprsků v pásu x 800–1870 px, y 115–975 px (kamera.js: posun < 0 = obraz doprava);
   kroužení proti směru hodin drží město v pásu aspoň 30 s */
const POHLED = { x: 420, y: -800, vzd: 9400, azim: 0.55, sklon: 0.7, posun: -425 }, UNOS = -0.004;
const KAPSA = [45, 120];               /* kolem místa, kde se model spletl, zůstane tma (m): světlo křižující ulice tu dozní */
const ODSTUP = 130, POSUN_MAX = 170;  /* kroužek chyby aspoň 130 m od paprsku trefy; po vlastní ulici se posune nejvýš 170 m od senzoru */
const NBSP = '\u00a0';

const klic = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
/* čitelné jméno z názvu měřicího místa (např. „446.Lazecká.2“ → „Lazecká 2“) */
const cisteJmeno = n => n.split(',')[0].replace(/^\d+\./, '').replace(/\.(IN|OUT)$/, '')
  .replace(/([^\s.]+)\.(?=\S)/g, (m, w) => (/^\d+$/.test(w) || w.length <= 3 ? w + '. ' : w + ' '))
  .replace(/(\p{L})\d+(?=\s|$)/gu, '$1').trim();
const hladce = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const vyjdi = u => { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u) * (1 - u); };
const zaklad = t => (t < 2.5 ? 0.36 + 0.03 * t : t < 3.5 ? 0.68 : 0.95);   /* základní jas ulice podle třídy (jako shader ulic) */

/* vzdálenost bodu od lomené čáry; nejbližší bod do b0 */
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
/* jméno úseku odpovídá ulici: stejný klíč, nebo jeden začíná druhým (Kafkova levá ~ Kafkova, Na Střelnici 2 ~ Na střelnici) */
const shoda = (k, kand) => k.length >= 3 && kand.some(c => c === k || (k.length >= 5 && c.startsWith(k)) || (c.length >= 5 && k.startsWith(c)));

/* ---------- 84 ulic: poloha (senzor), úseky sítě, odpověď modelu ---------- */
function pripravUlice(D, M, DATA) {
  const test = (DATA.test || []).filter(p => p.druh !== 'křižovatka');
  const najdi = (pole, n) => pole.find(x => x.nazev === n) || pole.find(x => x.nazev && (x.nazev.startsWith(n) || n.startsWith(x.nazev)));
  const ul = [];
  let bezMista = 0;
  test.forEach(p => {
    const sz = najdi(M.senzory || [], p.nazev);
    if (!sz) { bezMista++; return; }
    const du = najdi(DATA.ulice || [], p.nazev);
    const kand = [du && klic(du.ulice), klic(cisteJmeno(p.nazev))].filter(k => k && k.length >= 3);
    ul.push({
      nazev: p.nazev, druh: p.druh, zmereno: p.zmereno, odhad: p.odhad, trefa: (p.zmereno >= HRANICE) === (p.odhad >= HRANICE),
      sx: sz.x, sy: sz.y, x: sz.x, y: sz.y, kand, jmeno: (du && du.ulice) || cisteJmeno(p.nazev),
      useky: [], vahy: [], nej: null, nejD: Infinity, podleJmena: false,
    });
  });

  /* úsek patří nejbližší ulici testu se stejným jménem do DOSAH; zároveň nejbližší úsek vůbec (záloha) */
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
    q.podleJmena = q.useky.length > 0;
    if (!q.podleJmena && q.nej) {
      /* záloha: nejbližší úsek a jeho ulice do DOSAH (jen úseky, které nemá jiná ulice testu) */
      q.useky.push(q.nej.i); vlastnik[q.nej.i] = i; vzd[q.nej.i] = q.nejD;
      if (q.nej.jmeno) D.useky.forEach(u => {
        if (vlastnik[u.i] >= 0 || u.jmeno !== q.nej.jmeno) return;
        const d = kCare(u.body, q.sx, q.sy);
        if (d <= DOSAH) { q.useky.push(u.i); vlastnik[u.i] = i; vzd[u.i] = d; }
      });
    }
    /* paprsek stojí na ulici: nejbližší bod nejbližšího vlastního úseku */
    let nd = Infinity, nu = null;
    q.useky.forEach(j => { if (vzd[j] < nd) { nd = vzd[j]; nu = D.useky[j]; } });
    if (nu) { kCare(nu.body, q.sx, q.sy); q.x = b0.x; q.y = b0.y; if (nu.jmeno) q.jmeno = nu.jmeno; }
    /* světlo plné do 40 % dosahu, ke kraji měkce dozní */
    q.vahy = q.useky.map(j => 1 - hladce((vzd[j] - DOSAH * 0.4) / (DOSAH * 0.6)));
  });
  /* chyba těsně vedle trefy (senzory na téže křižovatce, 25–90 m) by splynula s paprskem: kroužek se posune po vlastní ulici
     tam, kde je od paprsků trefených ulic nejdál (a co nejblíž senzoru) */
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
          if (sk > nej) { nej = sk; q.x = x; q.y = y; q.posunuto = Math.round(ds); }
        }
      }
    });
  });
  /* u chybného místa nesmí svítit ani úsek jiné, trefené ulice: kolem kroužku zůstane tma */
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
  return { ul, bezMista };
}

let m = null;
export default {
  sekce: 's-naslepo',
  vytvor(ctx) { m = postav(ctx); },
  vstup(ctx, o) { m.vstup(o); },
  snimek(ctx, dt) { m.snimek(dt); },
  odchod() { m.odchod(); },
  tisk() { m.vstup({ dopredu: true, hned: true }); m.snimek(0); },
};

function postav(ctx) {
  const { THREE, D, M, U, Sv, kamera } = ctx;
  const DATA = ctx.DATA || {}, REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const $ = q => s.querySelector(q);
  const hodnotaEl = $('.ns-hodnota'), mysEl = $('.ns-mys'), najetiEl = $('.ns-najeti');
  const { ul, bezMista } = pripravUlice(D, M, DATA);
  const n = ul.length, trefy = ul.filter(q => q.trefa).length;
  const cz = x => (window.cisloCz ? window.cisloCz(x) : String(Math.round(x))).replace(/\s/g, NBSP);
  const CISLA = Array.from({ length: n + 1 }, (_, i) => String(i));
  const zEl = $('.ns-z'); if (zEl) zEl.textContent = 'z' + NBSP + n;
  if (bezMista) console.warn(`naslepo: ${bezMista} ulic testu bez polohy`);

  /* vlna od Horního náměstí: pořadí podle vzdálenosti; čas příchodu napůl podle vzdálenosti a napůl podle pořadí,
     ať číslo roste rovnoměrně (většina ulic je do 2 km od středu, jen pár daleko) */
  const rMax = Math.max(1, ...ul.map(q => Math.hypot(q.x, q.y)));
  const poradi = ul.map((q, i) => i).sort((a, b) => Math.hypot(ul[a].x, ul[a].y) - Math.hypot(ul[b].x, ul[b].y));
  poradi.forEach((i, r) => { ul[i].prichod = PRECHOD * (0.35 * Math.hypot(ul[i].x, ul[i].y) / rMax + 0.65 * r / Math.max(1, n - 1)); });
  ul.forEach((q, i) => {
    q.i = i;
    q.v = Math.sqrt(Math.min(1, q.zmereno / 17500));                  /* provoz 0–1 (odmocnina: rozdíly vidět, ale nepřebije se) */
    q.vyska = 120 + 860 * q.v;                                         /* paprsek v metrech */
    q.jasTrefa = q.useky.map(j => TREFA * (0.8 + 0.4 * q.v) / zaklad(D.useky[j].t));
  });

  /* ---------- paprsky, záře u paty, kroužky: jedna instancovaná síť ---------- */
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0,          /* paprsek: x napříč (−1…1), y podél (0 pata, 1 vrchol) */
    -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1,         /* záře u paty, natočená ke kameře */
    -1, -1, 2, 1, -1, 2, 1, 1, 2, -1, 1, 2,         /* kroužek ležící na zemi */
  ]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11]);
  const aMisto = new Float32Array(n * 4), aCas = new Float32Array(n * 4);
  ul.forEach((q, i) => {
    aMisto.set([q.x, -q.y, q.vyska, q.trefa ? 1 : 0], i * 4);
    aCas.set([q.prichod, q.v, i, 0], i * 4);
  });
  geo.setAttribute('aMisto', new THREE.InstancedBufferAttribute(aMisto, 4));
  geo.setAttribute('aCas', new THREE.InstancedBufferAttribute(aCas, 4));
  geo.instanceCount = n;

  const uni = {
    uCas: { value: -99 }, uZnacky: { value: 0 }, uSila: { value: 1 }, uNajety: { value: -1 }, uPomer: { value: ctx.renderer.getPixelRatio() },
    uMpp: U.uMpp, uTepla: U.uTepla, uJadro: U.uJadro, uStudena: U.uStudena,
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec4 aMisto;                 /* x, z, výška paprsku (m), trefa 0/1 */
      attribute vec4 aCas;                   /* příchod vlny (s), provoz 0–1, pořadí */
      uniform float uCas, uZnacky, uSila, uNajety, uMpp;
      varying vec2 vUv;
      varying float vDruh, vPx, vA;
      void main() {
        float druh = position.z;
        vec3 pata = vec3(aMisto.x, 0.0, aMisto.y);
        float mpp = uMpp * distance(cameraPosition, pata);           /* metrů na pixel u paty */
        float u = uCas - aCas.x;                                      /* s od příchodu odpovědi */
        float g = clamp(u / ${RUST.toFixed(2)}, 0.0, 1.0);
        float rust = (1.0 - (1.0 - g) * (1.0 - g) * (1.0 - g)) * aMisto.w;
        float odpoved = smoothstep(0.0, 0.4, u);
        float naj = 1.0 - step(0.5, abs(aCas.z - uNajety));
        vec3 kam = normalize(cameraPosition - pata);
        vec3 bok = normalize(cross(vec3(0.0, 1.0, 0.0), kam));
        vec3 p;
        vUv = position.xy;
        float zablesk = exp(-pow((u - 0.12) / 0.16, 2.0));            /* krátký záblesk v okamžiku odpovědi */
        if (druh < 0.5) {
          float pol = max(20.0, 18.0 * mpp);                          /* polovina šířky záře paprsku: aspoň 18 px */
          vPx = pol / mpp;
          p = pata + bok * position.x * pol + vec3(0.0, position.y * aMisto.z * rust, 0.0);
          vA = rust * (0.72 + 0.28 * aCas.y) * (1.0 + 0.7 * naj);
        } else if (druh < 1.5) {
          float r = max(40.0, (22.0 + 12.0 * aCas.y) * mpp) * (1.0 + 0.6 * zablesk * aMisto.w);   /* záře u paty, 22–34 px */
          vPx = r / mpp;
          vec3 nahoru = normalize(cross(kam, bok));
          p = pata + vec3(0.0, 2.0, 0.0) + (bok * position.x + nahoru * position.y) * r;
          vA = (rust * (0.75 + 0.25 * aCas.y) + 0.9 * zablesk * aMisto.w) * (1.0 + 0.5 * naj);
        } else {
          float z = uZnacky;
          float chyba = 1.0 - aMisto.w;
          float r = max(40.0, 18.0 * mpp) * (1.0 + 0.6 * (1.0 - z) * (1.0 - z) + 0.35 * zablesk * chyba);   /* kroužek asi 11 px, při objevení dosedne */
          vPx = r / mpp;
          p = pata + vec3(position.x * r, 1.5, position.y * r);
          float pred = 0.5 * z;
          vA = (aMisto.w > 0.5 ? pred * (1.0 - smoothstep(0.0, 0.5, rust)) : mix(pred, 1.0, odpoved) + 0.6 * zablesk) * (1.0 + 0.6 * naj);
        }
        vA *= uSila;
        vDruh = druh;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTepla, uJadro, uStudena;
      uniform float uPomer;
      varying vec2 vUv;
      varying float vDruh, vPx, vA;
      void main() {
        vec3 c;
        float maska = smoothstep(640.0, 790.0, gl_FragCoord.x / uPomer);   /* sloupec s textem vlevo zůstane čistý i při přeletu */
        if (vDruh < 0.5) {
          float d = abs(vUv.x) * vPx, v = vUv.y;                      /* px od osy, 0 pata … 1 vrchol */
          float osa = exp(-d * d / 4.0);
          float zar = exp(-d / 4.0) * 0.5 + exp(-d * d / 70.0) * 0.2 + exp(-d * d / 190.0) * 0.12 * (1.0 - smoothstep(0.75, 1.0, abs(vUv.x)));   /* jádro, záře, měkký opar */
          float podel = pow(1.0 - v, 1.35) * (0.45 + 0.55 * exp(-v * 5.0));
          float I = (osa + zar) * podel * vA * 1.15;
          c = mix(uTepla, uJadro, clamp(osa * (1.2 - v), 0.0, 1.0)) * I;
        } else if (vDruh < 1.5) {
          float r = length(vUv), d = r * vPx;
          float I = (exp(-d / 4.5) * 0.85 + exp(-d * d / 6.0) * 0.9) * (1.0 - smoothstep(0.7, 1.0, r)) * vA;
          c = mix(uTepla, uJadro, exp(-d * d / 12.0)) * I;
        } else {
          float r = length(vUv), d = abs(r - 0.6) * vPx;              /* px od kružnice */
          float I = (exp(-d * d / 2.2) * 0.9 + exp(-d / 3.0) * 0.2) * (1.0 - smoothstep(0.85, 1.0, r)) * vA;
          c = uStudena * I;
        }
        gl_FragColor = vec4(c * maska, 1.0);
      }`,
  });
  const sit = new THREE.Mesh(geo, mat);
  sit.frustumCulled = false; sit.renderOrder = 5; sit.name = 'naslepo';
  ctx.pridej(sit);
  /* shader přeložit hned při stavbě 3D, ať příchod na snímek nezasekne první snímek přeletu */
  const skupina = sit.parent, bylaVidet = skupina.visible;
  skupina.visible = true;
  try { ctx.renderer.compile(skupina, kamera, ctx.scena); } catch (e) { /* přeloží se při prvním kreslení */ }
  skupina.visible = bylaVidet;

  /* ---------- stav ---------- */
  const st = { T: 0, rovnou: false, hotovo: false, pocet: -1, najety: -1, pevne: Sv.ladeni('naslepo') };
  const jinyPohled = (new URLSearchParams(location.search).get('nspohled') || '').split(',').map(Number);
  const pohled = jinyPohled.length === 6 && jinyPohled.every(Number.isFinite)
    ? { x: jinyPohled[0], y: jinyPohled[1], vzd: jinyPohled[2], azim: jinyPohled[3], sklon: jinyPohled[4], posun: jinyPohled[5] } : POHLED;
  const oSit = { jas: 1 }, oUsek = { jas: 1 };
  const projekce = new THREE.Vector3(), bod = { x: 0, y: 0, videt: false };
  function promitni(x, y, h) {
    projekce.set(x, h, -y).project(kamera);
    bod.x = (projekce.x + 1) * 960; bod.y = (1 - projekce.y) * 540; bod.videt = projekce.z > -1 && projekce.z < 1;
    return bod;
  }

  /* dopředu: celý děj; hned (město předtím nebylo vidět), omezený pohyb nebo tisk: rovnou konečný stav;
     zpět z jiného snímku města: konečný stav se jen prolne (bez vlny) */
  function vstup({ dopredu, hned }) {
    const pevne = typeof st.pevne === 'number';
    hned = hned || REDUKCE;
    ctx.letDo(pohled, hned ? 0 : 3.6);
    ctx.rezim('');                       /* všechny lampy 100 %: světlo tu nese odpověď modelu, ne rozpis */
    ctx.nastavCas(21, true);
    ctx.cil.noc = NOC; ctx.cil.velikost = 0;          /* senzory města zmizí, místo nich kroužky testu */
    if (hned) { U.uNoc.value = NOC; U.uVelikost.value = 0; U.uSila.value = 0; }
    ctx.rig.nastavUnos(pevne ? 0 : UNOS);
    st.T = hned ? 99 : 0; st.rovnou = !hned && !dopredu; st.hotovo = false; st.pocet = -1;
    if (pevne) { st.T = VLNA + st.pevne * (PRECHOD + RUST); st.rovnou = false; }
    skryjNajeti();
    stav(st.T);
  }
  function odchod() { skryjNajeti(); st.hotovo = true; U.uSila.value = 1; }

  /* stav světla v čase T (s od vstupu); bez alokací */
  function stav(T) {
    let e, z, w, sila = 1;
    if (st.rovnou) { e = z = sila = hladce(T / 1.2); w = 99; }
    else { e = hladce((T - TLUM[0]) / TLUM[1]); z = hladce((T - ZNACKY[0]) / ZNACKY[1]); w = T - VLNA; }
    uni.uZnacky.value = z;
    uni.uCas.value = w;
    uni.uSila.value = sila;
    /* síť města: z plného jasu do tmy */
    oSit.jas = 1 + (SIT - 1) * e;
    ctx.styl.vse(oSit);
    let pocet = 0;
    for (let i = 0; i < n; i++) {
      const q = ul[i];
      const g = q.trefa ? vyjdi((w - q.prichod) / RUST) * sila : 0;
      if (q.trefa && (st.rovnou || g >= 0.5)) pocet++;          /* při návratu je číslo hned konečné */
      const skryta = 1 + (SKRYTA - 1) * e;
      for (let k = 0; k < q.useky.length; k++) {
        const v = q.vahy[k];
        const tma = oSit.jas + (skryta - oSit.jas) * v;
        oUsek.jas = tma + (q.jasTrefa[k] - tma) * g * v;
        ctx.styl.nastav(q.useky[k], oUsek);
      }
    }
    if (pocet !== st.pocet) { st.pocet = pocet; if (hodnotaEl) hodnotaEl.textContent = CISLA[pocet]; }
    if (T >= (st.rovnou ? 1.2 : KONEC)) st.hotovo = true;
  }

  function snimek(dt) {
    U.uSila.value = Math.min(1, U.uVelikost.value / 8);   /* senzory města dozní (při velikosti 0 by zbyl bod 1 px); odchod vrátí 1 */
    if (!st.hotovo && typeof st.pevne !== 'number') { st.T += dt; stav(st.T); }
    if (st.najety >= 0) poziceNajeti();
  }

  /* ---------- najetí myší: ulice, změřeno a odhad ---------- */
  const zde = () => s.classList.contains('aktivni') && !s.classList.contains('mp-bez-3d');
  const naPlochu = e => { const rc = s.getBoundingClientRect(); return { x: (e.clientX - rc.left) * 1920 / rc.width, y: (e.clientY - rc.top) * 1080 / rc.height }; };
  const odpovezeno = q => uni.uCas.value - q.prichod > 0.3;
  function kUsecce(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const f = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    return Math.hypot(px - ax - f * dx, py - ay - f * dy);
  }
  function hledej(p) {
    let nej = -1, nd = 24;
    for (let i = 0; i < n; i++) {
      const q = ul[i];
      if (!odpovezeno(q)) continue;
      const a = promitni(q.x, q.y, 0);
      if (!a.videt) continue;
      const ax = a.x, ay = a.y;
      let d;
      if (q.trefa) { const b = promitni(q.x, q.y, q.vyska); d = kUsecce(p.x, p.y, ax, ay, b.x, b.y); } else d = Math.hypot(p.x - ax, p.y - ay);
      if (d < nd) { nd = d; nej = i; }
    }
    return nej;
  }
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function ukazNajeti(i) {
    if (i === st.najety) return;
    st.najety = i; uni.uNajety.value = i;
    mysEl.classList.toggle('nad', i >= 0);
    if (i < 0) { najetiEl.classList.remove('je'); return; }
    const q = ul[i];
    najetiEl.innerHTML = `<b>${esc(q.jmeno)}</b> <span class="slabe">·${NBSP}${esc(q.druh)}</span><br>změřeno ${cz(q.zmereno)} · odhad ${cz(q.odhad)}${NBSP}aut za den <span class="slabe">·${NBSP}${q.trefa ? 'trefil' : 'spletl se'}</span>`;
    najetiEl.classList.toggle('chyba', !q.trefa);
    poziceNajeti();
    najetiEl.classList.add('je');
  }
  function poziceNajeti() {
    const q = ul[st.najety];
    const p = promitni(q.x, q.y, q.trefa ? q.vyska * 0.55 : 0);
    const vlevo = p.x > 1360;
    najetiEl.style.transform = `translate(${(p.x + (vlevo ? -26 : 26)).toFixed(0)}px, ${p.y.toFixed(0)}px) translate(${vlevo ? '-100%' : '0'}, -50%)`;
  }
  function skryjNajeti() { st.najety = -1; uni.uNajety.value = -1; najetiEl.classList.remove('je'); mysEl.classList.remove('nad'); }
  /* posluchač na celé sekci: přechod mezi jejími prvky (text, vrstva myši) najetí neruší, schová ho až odchod ze snímku */
  let ceka = 0;
  s.addEventListener('pointermove', e => {
    if (!zde() || ceka) return;
    const p = naPlochu(e);
    ceka = requestAnimationFrame(() => { ceka = 0; ukazNajeti(hledej(p)); });
  });
  s.addEventListener('pointerleave', skryjNajeti);

  /* kontrola: kolik ulic svítí, kolik úseků a jak se umístily (do konzole jen s ?naslepo) */
  window.__naslepo = { ulic: n, trefy, podleJmena: ul.filter(q => q.podleJmena).length, useku: ul.reduce((a, q) => a + q.useky.length, 0),
    posunute: ul.filter(q => q.posunuto).map(q => `${q.jmeno} ${q.posunuto} m`),
    odstup: ul.filter(q => !q.trefa).map(q => Math.round(ul.reduce((d, h) => (h.trefa ? Math.min(d, Math.hypot(h.x - q.x, h.y - q.y)) : d), Infinity))),
    get svitiUlic() { return ul.filter(q => q.trefa && vyjdi((uni.uCas.value - q.prichod) / RUST) >= 0.5).length; }, get cislo() { return hodnotaEl && hodnotaEl.textContent; } };

  return { vstup, odchod, snimek };
}
