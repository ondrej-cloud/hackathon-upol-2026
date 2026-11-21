/* Kamera: cíl na zemi (x, y v datech), vzdálenost, azimut (0 = kamera na jihu, pohled k severu), sklon nad obzorem
   a posun obrazu do strany v px (cíl stojí vlevo od středu, vpravo je místo na odečet). Přelety mezi pohledy jsou pomalé
   s jemným oddálením uprostřed dlouhé cesty; myš mění cíl a kamera k němu plynule dojíždí. */
import * as THREE from 'three';

const KLICE = ['x', 'y', 'vzd', 'azim', 'sklon', 'posun'];
const plynuly = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export function kameraRig(kamera, redukce) {
  const ted = { x: 0, y: 0, vzd: 6000, azim: 0, sklon: 1, posun: 0 };
  const cil = { ...ted };
  let let_ = null, unos = 0, klid = 99;

  function pouzij() {
    const cp = Math.cos(ted.sklon), sp = Math.sin(ted.sklon);
    kamera.position.set(ted.x + ted.vzd * cp * Math.sin(ted.azim), ted.vzd * sp, -ted.y + ted.vzd * cp * Math.cos(ted.azim));
    kamera.lookAt(ted.x, 0, -ted.y);
    kamera.setViewOffset(1920, 1080, ted.posun, 0, 1920, 1080);
    kamera.updateMatrixWorld();
  }

  /* přelet: T sekund; T = 0 nebo omezený pohyb = skok */
  function letDo(k, T) {
    const kk = { ...ted, ...k };
    let da = kk.azim - ted.azim; da = Math.atan2(Math.sin(da), Math.cos(da)); kk.azim = ted.azim + da;
    if (redukce || !T) { Object.assign(ted, kk); Object.assign(cil, kk); let_ = null; pouzij(); return; }
    const presun = Math.hypot(kk.x - ted.x, kk.y - ted.y);
    const oddal = Math.min(0.7, Math.max(0, presun / Math.max(ted.vzd, kk.vzd) - 0.25) * 0.55);
    let_ = { od: { ...ted }, k: kk, t: 0, T, oddal };
    Object.assign(cil, kk);
  }

  function krok(dt) {
    klid += dt;
    if (let_) {
      let_.t += dt;
      const u = Math.min(1, let_.t / let_.T), e = plynuly(u), { od, k } = let_;
      ted.x = od.x + (k.x - od.x) * e; ted.y = od.y + (k.y - od.y) * e;
      ted.azim = od.azim + (k.azim - od.azim) * e; ted.sklon = od.sklon + (k.sklon - od.sklon) * e;
      ted.posun = od.posun + (k.posun - od.posun) * e;
      ted.vzd = Math.exp(Math.log(od.vzd) + (Math.log(k.vzd) - Math.log(od.vzd)) * e) * (1 + let_.oddal * Math.sin(Math.PI * u));
      if (u >= 1) { let_ = null; Object.assign(cil, ted); }
    } else {
      if (unos && klid > 5 && !redukce) cil.azim += unos * dt;                    /* pomalé kroužení, když nikdo nesahá na myš */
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
  function zasah() { if (let_) { Object.assign(cil, ted); let_ = null; } klid = 0; }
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
  };
}
