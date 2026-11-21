/* Model budovy Přírodovědecké fakulty od Dana (modely/prf.glb). Načte se jen přes http(s); z file:// prohlížeč soubor
   načíst nedovolí, tak se tiše přeskočí a fakultu zastupují krabice z mapy. Zkouška: v prezentace/deck spustit
   `python3 -m http.server 8000` a otevřít http://localhost:8000/nahled-05.html?pohled=fakulta#1.5
   Model: glTF binárně, metry, osa Y nahoru, počátek na zemi u hlavního vchodu, bez komprese Draco.
   Doladění polohy jen konstantami PRF_* níže. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const PRF_SOUBOR = 'modely/prf.glb';
export const PRF_POSUN_M = [3.1, 23.3];        /* posun počátku modelu od bodu M.mista['Přírodovědecká fakulta UP'] v metrech: [na východ, na sever] */
export const PRF_OTOCENI_ST = 5.67;          /* otočení kolem svislé osy ve stupních, kladně po směru hodinových ručiček při pohledu shora;
                                             0 = sever modelu (osa −Z v Blenderu po exportu) míří na sever */
export const PRF_MERITKO = 1;             /* 1 = model je v metrech */
export const PRF_SKRYT_KRABICE_M = 6;     /* krabice z mapy, jejichž střed leží v půdorysu modelu (+ tolik metrů), se schovají */

export function nactiFakultu(scena, budovy, D, bod, hotovo) {
  if (!/^https?:$/.test(location.protocol) || !bod) return;
  const soubor = new URLSearchParams(location.search).get('prf') || PRF_SOUBOR;   /* ladění: ?prf=kontrola/zkusebni.glb */
  new GLTFLoader().load(soubor, gltf => {
    const m = gltf.scene;
    m.scale.setScalar(PRF_MERITKO);
    m.rotation.y = -PRF_OTOCENI_ST * Math.PI / 180;
    m.position.set(bod[0] + PRF_POSUN_M[0], 0, -(bod[1] + PRF_POSUN_M[1]));
    m.updateMatrixWorld(true);
    /* noční vzhled: vlastní materiály modelu nechat (okna se svítícími materiály svítí), jen jemné světlo noci a ulice */
    if (!scena.userData.prfSvetla) {
      scena.add(new THREE.HemisphereLight(0x6f7f9f, 0x1a140c, 0.5));
      const ulice = new THREE.DirectionalLight(0xffc27a, 0.9); ulice.position.set(bod[0] + 200, 60, -(bod[1]) + 120); scena.add(ulice); scena.add(ulice.target);
      ulice.target.position.set(bod[0], 0, -bod[1]);
      scena.userData.prfSvetla = true;
    }
    scena.add(m);
    /* krabice z mapy pod modelem schovat */
    const obal = new THREE.Box3().setFromObject(m).expandByScalar(PRF_SKRYT_KRABICE_M);
    const nula = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3();
    D.budovy.forEach((b, i) => { v.set(b[0], 1, -b[1]); if (obal.containsPoint(v.setY(Math.min(obal.max.y, Math.max(obal.min.y, 1))))) budovy.setMatrixAt(i, nula); });
    budovy.instanceMatrix.needsUpdate = true;
    if (hotovo) hotovo(m);
  }, undefined, () => { /* model zatím není: zůstávají krabice */ });
}
