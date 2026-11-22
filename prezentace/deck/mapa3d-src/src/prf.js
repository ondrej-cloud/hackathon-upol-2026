/* Model budovy Přírodovědecké fakulty od Dana (modely/prf.glb), přibalený do bundle jako base64 (esbuild loader .glb),
   takže jede i z file:// bez jediného síťového požadavku. Dekóduje a parsuje se až při prvním vstupu na mapu (postav),
   ne při načtení stránky. Když se cokoli nepovede, tiše zůstanou krabice z mapy.
   Ladění: ?vypni=prf (bez modelu, krabice), ?prf=cesta.glb (přes http jiný soubor místo přibaleného).
   Model: glTF binárně, metry, osa Y nahoru, počátek na zemi u hlavního vchodu, bez komprese Draco.
   Doladění polohy jen konstantami PRF_* níže.
   Barevný prostor: scéna se kreslí v hodnotách kódovaných sRGB (jako zbytek mapy, bez tone mappingu); materiálům modelu
   se proto výstup přepíše na sRGBTransferOETF, ať zapisují totéž do plátna i do HDR cíle. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import PRF_B64 from '../../modely/prf.glb';

export const PRF_SOUBOR = 'modely/prf.glb';
export const PRF_POSUN_M = [3.1, 23.3];        /* posun počátku modelu od bodu M.mista['Přírodovědecká fakulta UP'] v metrech: [na východ, na sever] */
export const PRF_OTOCENI_ST = 5.67;          /* otočení kolem svislé osy ve stupních, kladně po směru hodinových ručiček při pohledu shora;
                                             0 = sever modelu (osa −Z v Blenderu po exportu) míří na sever */
export const PRF_MERITKO = 1;             /* 1 = model je v metrech */
export const PRF_SKRYT_KRABICE_M = 6;     /* krabice z mapy, jejichž střed leží v půdorysu modelu (+ tolik metrů), se schovají */

/* materiály, které jsou „okna se světlem“: rozsvěcují se v okamžiku „Tady sedíte.“ */
const OKNA = ['okno_sviti', 'okno_sviti_slabe', 'vstup_sklo', 'parter_sklo', 'svetlik'];
const VSTUP_M = [-9, -3.5];               /* střed vstupní dlažby v souřadnicích modelu [x, z] */
const KALUZ_R = 25;                       /* poloměr teplé louže světla u vchodu (m) */
const SKLO_ZAR = 0.09;                    /* slabá záře tmavých oken zevnitř (lineárně, ×TEPLA) po rozsvícení */

function dekoduj(b64) {
  const s = atob(b64), n = s.length, u = new Uint8Array(n);
  for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
}

const KALUZ_V = `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const KALUZ_F = `uniform vec3 uBarva; uniform float uSila; varying vec2 vP;
  void main(){ float r = length(vP) / ${KALUZ_R.toFixed(1)}; float a = exp(-r * r * 3.2) * smoothstep(1.0, 0.75, r);
    gl_FragColor = vec4(uBarva * a * uSila, 1.0); }`;


/* scena, budovy (InstancedMesh krabic v pořadí D.budovy), bod = [x, y] fakulty v datech,
   hotovo({ model, okna(v), ulice(v) }): okna 0..1 (rozsvícení oken a louže u vchodu), ulice 0..1 (světlo lamp na fasádě).
   o (nepovinné): { renderer, kamera } = shadery se přeloží na pozadí dřív, než model vstoupí do scény (bez záseku);
   o.mereni = vypisovat do konzole časy (?fps=1). */
export function nactiFakultu(scena, budovy, D, bod, hotovo, o) {
  if (!bod) return;
  o = o || {};
  const q = new URLSearchParams(location.search);
  if ((q.get('vypni') || '').split(',').includes('prf')) return;
  const mer = o.mereni ? (co, t0) => console.log(`mapa: fakulta ${co} ${(performance.now() - t0).toFixed(0)} ms`) : () => {};
  const TEPLA = (window.Svetlo && window.Svetlo.TEPLA) || [255, 190, 120];
  const tepla = new THREE.Color().setRGB(TEPLA[0] / 255, TEPLA[1] / 255, TEPLA[2] / 255, THREE.SRGBColorSpace);

  function postav(gltf) {
    const m = gltf.scene;
    m.scale.setScalar(PRF_MERITKO);
    m.rotation.y = -PRF_OTOCENI_ST * Math.PI / 180;
    m.position.set(bod[0] + PRF_POSUN_M[0], 0, -(bod[1] + PRF_POSUN_M[1]));
    m.updateMatrixWorld(true);

    /* materiály: výstup v sRGB hodnotách, okna řízená zvenku */
    const okna = [];
    const patch = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor = sRGBTransferOETF( gl_FragColor );'); };
    m.traverse(x => {
      if (!x.isMesh) return;
      (Array.isArray(x.material) ? x.material : [x.material]).forEach(mat => {
        mat.onBeforeCompile = patch;
        mat.customProgramCacheKey = () => 'prf-srgb';
        /* tmavá okenní skla dostanou slabé teplé světlo zevnitř: v okamžiku „Tady sedíte.“ ožije celá budova, ne jen pár oken */
        if (mat.name === 'sklo' && mat.emissive) { mat.emissive.setRGB(TEPLA[0] / 255, TEPLA[1] / 255, TEPLA[2] / 255, THREE.SRGBColorSpace); mat.emissiveIntensity = SKLO_ZAR; }
        if (OKNA.includes(mat.name) || mat.name === 'sklo') { okna.push({ mat, zaklad: mat.emissiveIntensity }); mat.emissiveIntensity = 0; }
        /* barvy jen z decku: zelené panely a corten ztlumit k neutrální tmavé (v noci by jinak svítily jako cizí barva) */
        if ((mat.name === 'zeleny_panel' || mat.name === 'corten') && mat.color) { const l = mat.color.r * 0.3 + mat.color.g * 0.55 + mat.color.b * 0.15; mat.color.lerp(new THREE.Color(l, l, l * 1.08), 0.8); }
        mat.needsUpdate = true;
      });
    });

    /* noční světlo: chladná obloha shora, teplá zem; lampy ulice 17. listopadu (z dat ulic, po 34 m, výška 9 m) svítí na fasádu do ulice */
    const svetla = new THREE.Group();
    const obloha = new THREE.HemisphereLight(0x8a9cc0, 0x2a1d10, 0.5);
    svetla.add(obloha);
    const lampy = [];
    const stred = new THREE.Vector3(); new THREE.Box3().setFromObject(m).getCenter(stred);
    const kandidati = [];
    (D.useky || []).forEach(u => {
      if (!u.body || !/^17\. listopadu/.test(u.jmeno || '')) return;
      const b = u.body;
      for (let i = 0; i + 3 < b.length; i += 2) {
        const ax = b[i], ay = b[i + 1], bx = b[i + 2], by = b[i + 3], L = Math.hypot(bx - ax, by - ay);
        for (let s = 0; s < L; s += 34) {
          const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L, d = Math.hypot(x - stred.x, -y - stred.z);
          if (d < 160) kandidati.push({ x, y, d });
        }
      }
    });
    kandidati.sort((a, b) => a.d - b.d).slice(0, 6).forEach(k => {
      const l = new THREE.PointLight(tepla, 0, 140, 2);
      l.position.set(k.x, 9, -k.y); svetla.add(l); lampy.push(l);
    });
    if (!lampy.length) {                                     /* ulice v datech nenalezena: aspoň měkké teplé světlo z boku */
      const d = new THREE.DirectionalLight(tepla, 0.6); d.position.set(stred.x - 200, 60, stred.z + 40); d.target.position.copy(stred);
      svetla.add(d, d.target);
    }

    /* teplá louže světla u vchodu: vlastní aditivní plocha těsně nad zemí, rozsvěcí se s okny.
       Je stále viditelná (při síle 0 nic nepřidá), aby se její shader přeložil předem a ne v okamžiku „Tady sedíte.“ */
    const kaluzMat = new THREE.ShaderMaterial({
      uniforms: { uBarva: { value: new THREE.Vector3(TEPLA[0] / 255, TEPLA[1] / 255, TEPLA[2] / 255) }, uSila: { value: 0 } },
      vertexShader: KALUZ_V, fragmentShader: KALUZ_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const kaluz = new THREE.Mesh(new THREE.PlaneGeometry(KALUZ_R * 2, KALUZ_R * 2).rotateX(-Math.PI / 2), kaluzMat);
    kaluz.position.set(VSTUP_M[0], 0.15, VSTUP_M[1]); kaluz.renderOrder = 1;
    m.add(kaluz);

    let posl = -1, poslU = -1, poslB = 1, dalekoTed = false;
    const schovane = [];                         /* [index krabice, její původní matice] pod půdorysem modelu */
    const ovladac = {
      model: m,
      okna(x) {
        x = Math.max(0, Math.min(1, x));
        if (Math.abs(x - posl) < 1e-4) return; posl = x;
        okna.forEach(w => { w.mat.emissiveIntensity = w.zaklad * x; });
        kaluzMat.uniforms.uSila.value = 0.32 * x;
      },
      ulice(x) {
        if (Math.abs(x - poslU) < 1e-4) return; poslU = x;
        lampy.forEach(l => { l.intensity = 1700 * x * poslB; });
      },
      /* blízkost kamery 0..1: z dálky (přehled města) model nesvítí vlastním světlem, splyne s tmavými krabicemi */
      blizko(x) {
        x = Math.max(0, Math.min(1, x));
        if (Math.abs(x - poslB) < 1e-4) return; poslB = x;
        obloha.intensity = 0.5 * (0.22 + 0.78 * x);   /* z dálky zbyde tolik, aby model nebyl černější než krabice okolo */
        lampy.forEach(l => { l.intensity = 1700 * Math.max(0, poslU) * x; });
      },
    };
    ovladac.ulice(1);

    function vloz() {
      const t1 = performance.now();
      scena.add(m);
      /* krabice z mapy pod modelem schovat */
      const obal = new THREE.Box3().setFromObject(m).expandByScalar(PRF_SKRYT_KRABICE_M);
      const nula = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3();
      D.budovy.forEach((b, i) => {
        v.set(b[0], 1, -b[1]);
        if (obal.containsPoint(v.setY(Math.min(obal.max.y, Math.max(obal.min.y, 1))))) { const mx = new THREE.Matrix4(); budovy.getMatrixAt(i, mx); schovane.push([i, mx]); budovy.setMatrixAt(i, nula); }
      });
      budovy.instanceMatrix.needsUpdate = true;
      /* noc 22. 11.: z dálky (přehled, půlka přeletu) model schovat a vrátit krabice; zblízka zase model (ovladac.daleko) */
      ovladac.daleko = d => {
        d = !!d; if (d === dalekoTed) return; dalekoTed = d;
        m.visible = !d;
        schovane.forEach(([i, mx]) => budovy.setMatrixAt(i, d ? mx : nula));
        budovy.instanceMatrix.needsUpdate = true;
      };
      mer('vložení do scény', t1);
      if (hotovo) hotovo(ovladac);
    }
    /* světla do scény hned (mění jen programy osvětlených materiálů, tedy jen modelu), model až po přeložení shaderů */
    scena.add(svetla);
    const t0 = performance.now();
    if (o.renderer && o.kamera && o.renderer.compileAsync) {
      /* Programy se přeloží pro obě cesty: do plátna i do HDR cíle (render target má v klíči programu jiný výstupní
         barevný prostor; bez toho by se při prvním snímku do HDR cíle shadery překládaly znovu a synchronně = zásek). */
      const r = o.renderer, pred = r.getRenderTarget(), ceka = [];
      let rt = null;
      try {
        rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
        r.setRenderTarget(rt); ceka.push(r.compileAsync(m, o.kamera, scena));
      } catch (e) { /* jen cesta do plátna */ }
      r.setRenderTarget(pred);
      ceka.push(r.compileAsync(m, o.kamera, scena));
      const hotovoKompilace = () => { if (rt) rt.dispose(); mer('shadery (na pozadí)', t0); vloz(); };
      Promise.all(ceka).then(hotovoKompilace, hotovoKompilace);
    } else vloz();
  }

  try {
    const loader = new GLTFLoader();
    const soubor = q.get('prf');
    if (soubor && soubor !== '1' && /^https?:$/.test(location.protocol)) { loader.load(soubor, g => { try { postav(g); } catch (e) { /* krabice */ } }, undefined, () => {}); return; }
    /* dekódování a parsování po kouscích, s odstupem od snímku, kde vzniká scéna (ať se záseky prvních snímků nesčítají) */
    setTimeout(() => {
      try {
        let t0 = performance.now();
        const buf = dekoduj(PRF_B64);
        mer('dekódování base64', t0);
        t0 = performance.now();
        loader.parse(buf, '', g => {
          mer('parsování glTF + textury', t0);
          setTimeout(() => { try { const t1 = performance.now(); postav(g); mer('příprava', t1); } catch (e) { /* zůstávají krabice */ } }, 0);
        }, () => { /* zůstávají krabice */ });
      } catch (e) { /* zůstávají krabice */ }
    }, 1200);
  } catch (e) { /* zůstávají krabice */ }
}
