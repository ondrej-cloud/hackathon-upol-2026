/* Kamera: cíl na zemi (x, y v datech), vzdálenost, azimut (0 = kamera na jihu, pohled k severu), sklon nad obzorem
   a posun obrazu do strany v px (cíl stojí vlevo od středu, vpravo je místo na odečet).
   Přelety jako filmová jízda: dráha van Wijk & Nuij (plynulé oddálení – přesun – přiblížení se stálou vnímanou rychlostí,
   rho 1,4) v (x, y, log vzd); časování quintic smootherstep s delším dojezdem než rozjezdem; azimut, sklon a posun na stejném
   parametru (monotónně, kratší oblouk, bez překmitu). Kamera po přistání nikdy nestojí: pomalé kroužení se rozjíždí 2 s
   z nuly (spojitá rychlost) a v blízkých záběrech ještě doznívá jemné přiblížení. Myš mění cíl a kamera k němu plynule dojíždí. */
import * as THREE from 'three';

const KLICE = ['x', 'y', 'vzd', 'azim', 'sklon', 'posun'];
const RHO = 1.4, RHO2 = RHO * RHO;
const smootherstep = u => u * u * u * (u * (u * 6 - 15) + 10);
/* rozjezd ~40 % času, dojezd ~60 %: zrychlení i zpomalení začínají a končí s nulovou rychlostí i zrychlením */
const PROFILY = {
  film: u => smootherstep(Math.pow(u, 0.75)),
  ven: u => 1 - Math.pow(1 - u, 3),                     /* jen dojezd: kamera už jede, když se snímek objeví */
};
const hladky = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ROZJEZD_UNOSU = 2;              /* s: kroužení po přistání nabírá rychlost z nuly */
const DOJEZD_PODIL = 0.015;           /* doznívající přiblížení po přistání v blízkých záběrech: 1,5 % vzdálenosti */
const DOJEZD_TAU = 1.6;               /* s: časová konstanta; za 6 s je hotovo z ~90 % */
const BLIZKO = 3000;                  /* m: blízký záběr (fakulta, stadiony, vybraná ulice): po přistání doznívá přiblížení */
const PRELIV = 0.3;                   /* s: nový přelet za letu převezme rychlost starého; odchylka se nasytí za tuto dobu a vrátí se během letu */

/* dráha van Wijk & Nuij (2003) mezi (c0, w0) a (c1, w1); w = vzd. Vrací f(s01) -> { d, w }: d = podíl cesty 0..1, w = vzd */
function draha(c0, c1, w0, w1) {
  const u1 = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]);
  if (u1 < 1e-3 * Math.max(w0, w1)) {
    const k = Math.log(w1 / w0);
    return s => ({ d: s, w: w0 * Math.exp(k * s) });
  }
  const b = (w, znam) => (w1 * w1 - w0 * w0 + znam * RHO2 * RHO2 * u1 * u1) / (2 * w * RHO2 * u1);
  const r = bb => Math.log(-bb + Math.sqrt(bb * bb + 1));
  const r0 = r(b(w0, 1)), r1 = r(b(w1, -1)), S = (r1 - r0) / RHO;
  if (!isFinite(S) || S <= 0) {                                   /* numericky nesmyslné: obyčejná jízda v log vzd */
    const k = Math.log(w1 / w0);
    return s => ({ d: s, w: w0 * Math.exp(k * s) });
  }
  const ch0 = Math.cosh(r0), sh0 = Math.sinh(r0);
  return s => {
    const q = RHO * S * s + r0;
    return { d: Math.min(1, Math.max(0, (w0 / RHO2) * (ch0 * Math.tanh(q) - sh0) / u1)), w: w0 * ch0 / Math.cosh(q) };
  };
}

export function kameraRig(kamera, redukce) {
  const ted = { x: 0, y: 0, vzd: 6000, azim: 0, sklon: 1, posun: 0 };
  const cil = { ...ted };
  let let_ = null, unos = 0, klid = 99;
  let zmrazeno = null;                 /* ladění ?let=: pevný podíl přeletu */
  let bezPohybu = false;               /* ladění ?klid=1: žádné kroužení ani doznívání, snímky jsou deterministické */
  let rozjezd = 0;                     /* s od chvíle, kdy se kroužení smí rozjet */
  let dojezd = null;                   /* { t, p } doznívající přiblížení */
  let preliv = null;                   /* { let, t, pose } dozvuk předchozího přeletu */

  function pouzij() {
    const cp = Math.cos(ted.sklon), sp = Math.sin(ted.sklon);
    kamera.position.set(ted.x + ted.vzd * cp * Math.sin(ted.azim), ted.vzd * sp, -ted.y + ted.vzd * cp * Math.cos(ted.azim));
    kamera.lookAt(ted.x, 0, -ted.y);
    kamera.setViewOffset(1920, 1080, ted.posun, 0, 1920, 1080);
    kamera.updateMatrixWorld();
  }

  /* póza přeletu v podílu času u (0..1) */
  function poza(l, u, ven) {
    const e = l.profil(Math.min(1, Math.max(0, u))), { od, k } = l, p = l.draha(e);
    ven.x = od.x + (k.x - od.x) * p.d; ven.y = od.y + (k.y - od.y) * p.d; ven.vzd = p.w;
    ven.azim = od.azim + (k.azim - od.azim) * e; ven.sklon = od.sklon + (k.sklon - od.sklon) * e;
    ven.posun = od.posun + (k.posun - od.posun) * e;
    return ven;
  }

  /* přelet: T sekund; T = 0 nebo omezený pohyb = skok. o.profil: 'film' (výchozí) nebo 'ven' (jen dojezd) */
  function letDo(k, T, o) {
    const kk = { ...ted, ...k };
    let da = kk.azim - ted.azim; da = Math.atan2(Math.sin(da), Math.cos(da)); kk.azim = ted.azim + da;
    rozjezd = 0; dojezd = null;
    if (redukce || !T) { Object.assign(ted, kk); Object.assign(cil, kk); let_ = null; preliv = null; zmrazeno = null; pouzij(); return; }
    /* nový přelet za letu: start z aktuální pózy, rychlost starého přeletu se převezme a plynule dozní (bez trhnutí) */
    preliv = null;
    if (let_ && zmrazeno === null) {
      const u0 = Math.min(1, let_.t / let_.T), h = 1e-3, a = poza(let_, u0, {}), b = poza(let_, Math.min(1, u0 + h), {}), v = {};
      KLICE.forEach(n => { v[n] = n === 'vzd' ? Math.log(b.vzd / a.vzd) / (h * let_.T) : (b[n] - a[n]) / (h * let_.T); });
      preliv = { v, t: 0 };
    }
    let_ = {
      od: { ...ted }, k: kk, t: 0, T, profil: PROFILY[(o && o.profil) || 'film'] || PROFILY.film,
      draha: draha([ted.x, ted.y], [kk.x, kk.y], Math.max(1, ted.vzd), Math.max(1, kk.vzd)),
    };
    zmrazeno = null;
    Object.assign(cil, kk);
  }


  function krok(dt) {
    klid += dt;
    if (let_) {
      if (zmrazeno === null) let_.t += dt; else let_.t = zmrazeno * let_.T;
      const u = Math.min(1, let_.t / let_.T);
      poza(let_, u, ted);
      if (preliv) {
        /* dozvuk: odchylka s počáteční rychlostí starého přeletu, která se nasytí za ~PRELIV a během nového přeletu
           se plynule vrátí k nule (násobí ji 1 − průběh nového přeletu); jeden oblouk, žádné kmitání */
        if (zmrazeno === null) preliv.t += dt;
        const s = PRELIV * (1 - Math.exp(-preliv.t / PRELIV)) * (1 - let_.profil(u)), v = preliv.v;
        KLICE.forEach(n => { if (n === 'vzd') ted.vzd *= Math.exp(v.vzd * s); else ted[n] += v[n] * s; });
      }
      if (u >= 1 && zmrazeno === null) {
        let_ = null; preliv = null; Object.assign(cil, ted);
        rozjezd = 0;
        if (!bezPohybu && !redukce && ted.vzd < BLIZKO) dojezd = { t: 0, p: 0 };
      }
    } else {
      if (unos && klid > 5 && !redukce && !bezPohybu) {             /* pomalé kroužení, když nikdo nesahá na myš; rozjezd z nuly */
        rozjezd += dt;
        cil.azim += unos * hladky(rozjezd / ROZJEZD_UNOSU) * dt;
      }
      if (dojezd) {                                                  /* doznívající přiblížení: nulová počáteční rychlost, exponenciální útlum */
        dojezd.t += dt;
        const x = dojezd.t / DOJEZD_TAU, p = DOJEZD_PODIL * (1 - Math.exp(-x) * (1 + x));
        cil.vzd *= (1 - p) / (1 - dojezd.p); dojezd.p = p;
        if (dojezd.t > 9) dojezd = null;
      }
      const f = 1 - Math.exp(-7 * dt);
      KLICE.forEach(n => { ted[n] += (cil[n] - ted[n]) * f; });
    }
    pouzij();
  }

  /* ---- myš ---- */
  const ray = new THREE.Raycaster(), rovina = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), bod = new THREE.Vector3();
  /* bod na zemi pod pixelem plochy 1920 × 1080; vrací {x, y} v datech nebo null */
  function naZemi(px, py) {
    ray.setFromCamera({ x: px / 960 - 1, y: 1 - py / 540 }, kamera);
    if (!ray.ray.intersectPlane(rovina, bod)) return null;
    return { x: bod.x, y: -bod.z };
  }
  function zasah() { if (let_) { Object.assign(cil, ted); let_ = null; preliv = null; zmrazeno = null; } klid = 0; rozjezd = 0; dojezd = null; }
  function otoc(dx, dy) { zasah(); cil.azim -= dx * 0.0042; cil.sklon = Math.max(0.36, Math.min(1.45, cil.sklon + dy * 0.0032)); }
  function posun(a, b) { zasah(); if (!a || !b) return; cil.x -= b.x - a.x; cil.y -= b.y - a.y; omez(); }
  function priblizKBodu(f, g) {
    zasah();
    const nv = Math.max(160, Math.min(16000, cil.vzd * f)), r = nv / cil.vzd;
    if (g) { cil.x = g.x + (cil.x - g.x) * r; cil.y = g.y + (cil.y - g.y) * r; }
    cil.vzd = nv; omez();
  }
  function omez() { cil.x = Math.max(-7000, Math.min(7000, cil.x)); cil.y = Math.max(-8500, Math.min(6000, cil.y)); }

  return {
    ted, cil, letDo, krok, naZemi, otoc, posun, priblizKBodu,
    nastavUnos: r => { unos = r; },
    leti: () => !!let_,
    /* podíl času právě běžícího přeletu 0..1 (bez přeletu 1) a zbývající sekundy */
    postup: () => (let_ ? Math.min(1, let_.t / let_.T) : 1),
    zbyva: () => (let_ ? Math.max(0, let_.T - let_.t) : 0),
    /* ladění: zmraz(u) drží právě běžící přelet v podílu u; zmraz(null) ho pustí */
    zmraz: u => { zmrazeno = u === null || u === undefined ? null : Math.min(1, Math.max(0, u)); preliv = null; },
    nastavKlid: v => { bezPohybu = !!v; if (v) dojezd = null; },
  };
}
