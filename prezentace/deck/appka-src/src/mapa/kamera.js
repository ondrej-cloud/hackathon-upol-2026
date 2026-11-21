/* Kamera aplikace. Vychází z mapa3d-src/src/kamera.js, upraveno: okno libovolné velikosti, posun obrazu do stran i svisle
   (střed pohledu leží uprostřed volné plochy mezi panely), tažení posouvá a pravé tlačítko nebo Shift otáčí, dva prsty
   přibližují a otáčejí kolem místa mezi nimi a krok() hlásí, jestli se kamera ještě hýbe (jinak se nepřekresluje).
   Cíl na zemi (x, y v datech), vzdálenost, azimut (0 = kamera na jihu, pohled k severu), sklon nad obzorem. */
import * as THREE from 'three';

const KLICE = ['x', 'y', 'vzd', 'azim', 'sklon', 'posun', 'posunY'];
const plynuly = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const VZD_MIN = 220, VZD_MAX = 13000, SKLON_MIN = 0.36, SKLON_MAX = 1.45;
const mezi = (v, a, b) => Math.max(a, Math.min(b, v));

export function kameraRig(kamera, redukce) {
  const ted = { x: 0, y: 0, vzd: 6000, azim: 0, sklon: 1, posun: 0, posunY: 0 };
  const cil = { ...ted };
  let let_ = null, sirka = 1920, vyska = 1080;

  function pouzij() {
    const cp = Math.cos(ted.sklon), sp = Math.sin(ted.sklon);
    kamera.position.set(ted.x + ted.vzd * cp * Math.sin(ted.azim), ted.vzd * sp, -ted.y + ted.vzd * cp * Math.cos(ted.azim));
    kamera.lookAt(ted.x, 0, -ted.y);
    kamera.setViewOffset(sirka, vyska, ted.posun, ted.posunY, sirka, vyska);
    kamera.updateMatrixWorld();
  }
  function velikost(w, h) { sirka = Math.max(1, w); vyska = Math.max(1, h); pouzij(); }

  /* přelet: T sekund; T = 0 nebo omezený pohyb = skok */
  function letDo(k, T) {
    const kk = { ...cil, ...k };
    kk.vzd = mezi(kk.vzd, VZD_MIN, VZD_MAX); kk.sklon = mezi(kk.sklon, SKLON_MIN, SKLON_MAX);
    let da = kk.azim - ted.azim; da = Math.atan2(Math.sin(da), Math.cos(da)); kk.azim = ted.azim + da;
    if (redukce || !T) { Object.assign(ted, kk); Object.assign(cil, kk); let_ = null; pouzij(); return; }
    const presun = Math.hypot(kk.x - ted.x, kk.y - ted.y);
    const oddal = Math.min(0.7, Math.max(0, presun / Math.max(ted.vzd, kk.vzd) - 0.25) * 0.55);
    let_ = { od: { ...ted }, k: kk, t: 0, T, oddal };
    Object.assign(cil, kk);
  }

  /* jeden krok; vrací true, dokud se kamera hýbe */
  function krok(dt) {
    let hybe = false;
    if (let_) {
      let_.t += dt;
      const u = Math.min(1, let_.t / let_.T), e = plynuly(u), { od, k } = let_;
      ted.x = od.x + (k.x - od.x) * e; ted.y = od.y + (k.y - od.y) * e;
      ted.azim = od.azim + (k.azim - od.azim) * e; ted.sklon = od.sklon + (k.sklon - od.sklon) * e;
      ted.posun = od.posun + (k.posun - od.posun) * e; ted.posunY = od.posunY + (k.posunY - od.posunY) * e;
      ted.vzd = Math.exp(Math.log(od.vzd) + (Math.log(k.vzd) - Math.log(od.vzd)) * e) * (1 + let_.oddal * Math.sin(Math.PI * u));
      if (u >= 1) let_ = null;                                       /* co se během letu změnilo v cíli (posun kvůli panelu), dojede plynule */
      hybe = true;
    } else {
      const f = redukce ? 1 : 1 - Math.exp(-9 * dt);
      const blizko = Math.abs(cil.x - ted.x) + Math.abs(cil.y - ted.y) < ted.vzd * 2e-4 && Math.abs(Math.log(cil.vzd / ted.vzd)) < 2e-4
        && Math.abs(cil.azim - ted.azim) < 1e-4 && Math.abs(cil.sklon - ted.sklon) < 1e-4 && Math.abs(cil.posun - ted.posun) + Math.abs(cil.posunY - ted.posunY) < 0.3;
      if (blizko) { const stejne = KLICE.every(n => ted[n] === cil[n]); Object.assign(ted, cil); hybe = !stejne; }
      else { KLICE.forEach(n => { ted[n] += (cil[n] - ted[n]) * f; }); hybe = true; }
    }
    pouzij();
    return hybe;
  }

  /* ---- ukazatel ---- */
  const ray = new THREE.Raycaster(), rovina = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), bod = new THREE.Vector3(), v3 = new THREE.Vector3();
  /* bod na zemi pod pixelem okna; vrací { x, y } v datech nebo null (nad obzorem) */
  function naZemi(px, py) {
    ray.setFromCamera({ x: px / sirka * 2 - 1, y: 1 - py / vyska * 2 }, kamera);
    if (!ray.ray.intersectPlane(rovina, bod)) return null;
    return { x: bod.x, y: -bod.z };
  }
  /* pixel okna, kam se promítne bod (x, y v datech, výška nad zemí); vid = je před kamerou */
  function naObrazovku(x, y, vyskaNad) {
    v3.set(x, vyskaNad || 0, -y).project(kamera);
    return { x: (v3.x + 1) * sirka / 2, y: (1 - v3.y) * vyska / 2, vid: v3.z > -1 && v3.z < 1 };
  }
  function zasah() { if (let_) { Object.assign(cil, ted); let_ = null; } }
  /* rozběhnutý přelet rychle dokončit (uživatel sáhl jinam než do mapy): doletí k cíli nejvýš za T vteřin */
  function dolet(T) { if (let_ && let_.T - let_.t > T) letDo(let_.k, T); }
  function omez() { cil.x = mezi(cil.x, -7000, 7600); cil.y = mezi(cil.y, -9000, 6200); }
  function otoc(dx, dy) { zasah(); cil.azim -= dx * 0.0042; cil.sklon = mezi(cil.sklon + dy * 0.0032, SKLON_MIN, SKLON_MAX); }
  /* posun o rozdíl dvou bodů na zemi (a = kde byl prst, b = kde je); skok u obzoru se krotí */
  function posun(a, b) {
    zasah(); if (!a || !b) return;
    let dx = b.x - a.x, dy = b.y - a.y; const l = Math.hypot(dx, dy), nej = cil.vzd * 0.5;
    if (l > nej) { dx *= nej / l; dy *= nej / l; }
    cil.x -= dx; cil.y -= dy; omez();
  }
  function priblizKBodu(f, g) {
    zasah();
    const nv = mezi(cil.vzd * f, VZD_MIN, VZD_MAX), r = nv / cil.vzd;
    if (g) { cil.x = g.x + (cil.x - g.x) * r; cil.y = g.y + (cil.y - g.y) * r; }
    cil.vzd = nv; omez();
  }
  /* náklon (dva prsty svisle): tažení nahoru kameru položí k obzoru */
  function naklon(dy) { zasah(); cil.sklon = mezi(cil.sklon + dy * 0.004, SKLON_MIN, SKLON_MAX); }
  /* otočení o úhel kolem bodu na zemi (dva prsty): bod pod prsty zůstane na místě.
     da > 0 = prsty se točí po směru hodin; mapa jde s nimi, tedy kamera obíhá proti směru hodin (azimut roste) */
  function otocKolem(da, g) {
    zasah();
    if (g) { const c = Math.cos(da), s = Math.sin(da), rx = cil.x - g.x, ry = cil.y - g.y; cil.x = g.x + rx * c - ry * s; cil.y = g.y + rx * s + ry * c; }
    cil.azim += da; omez();
  }

  return {
    ted, cil, letDo, krok, velikost, naZemi, naObrazovku, otoc, posun, priblizKBodu, otocKolem, naklon, zasah, dolet,
    leti: () => !!let_,
    get sirka() { return sirka; }, get vyska() { return vyska; },
  };
}
