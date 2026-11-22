// BÍLÁ DATA V OBRAZE (barva dat = bílá, ne světlo lampy):
//  • KRUH NA ASFALTU (krok 4): v místě, kudy projelo auto, se po vozovce rozběhne měkký bílý kruh – znázornění „senzor ho napočítal“.
//      p.ring 0→1 = rozběhnutí (asi 2,3 s), p.ringMark 0..1 = trvalá klidná stopa (kroužek), která na asfaltu zůstane.
//  • „TADY STOJÍME“ (krok 7): při pohledu shora na město měkký bílý bod s kroužkem na místě, odkud kamera vystoupala. p.here 0..1.
export default {
  name: 'ring',
  async create(ctx) {
    const { THREE, G, glsl } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}`;
    const FA = [750, 340], FD = [0.502, -0.865], FR = [0.865, 0.502];
    const u0 = 80.5, v0 = -2.2;                                    // docs/ZABERY.json → kruh
    const cx = FA[0] + FD[0] * u0 + FR[0] * v0, cz = FA[1] + FD[1] * u0 + FR[1] * v0;
    const RMAX = 1.5;                                             // kruh zůstane celý před kamerou (ta stojí 5,5 m od středu)
    const U = { ...G, uRing: { value: 0 }, uMark: { value: 0 }, uC: { value: new THREE.Vector2(cx, cz) } };
    const geo = new THREE.PlaneGeometry(2 * RMAX + 4, 2 * RMAX + 4).rotateX(-Math.PI / 2);      // střed v počátku, na místo ji posouvá mesh.position (p.ringPos)
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,   /* kruh je vidět i zespodu (kamera v řezu vozovky) */ polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16,
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${head} uniform float uRing; uniform float uMark; uniform vec2 uC; varying vec3 vW;
        void main(){
          float r = length(vW.xz - uC); const float RMAXF = ${RMAX.toFixed(2)};
          float e = 1.0 - (1.0 - uRing) * (1.0 - uRing);            // rozběh se zpomaluje
          float R = ${RMAX.toFixed(1)} * e;
          float w = mix(0.07, 0.20, e);                             // S1: jeden měkký prstenec, cestou se rozšiřuje, měkne a slábne
          float q = (r - R) / w;
          float live = smoothstep(0.0, 0.08, uRing) * (1.0 - smoothstep(0.25, 0.95, uRing));
          float ring = exp(-q * q) * live;
          float fill = (1.0 - smoothstep(0.0, R + 0.02, r)) * 0.025 * (1.0 - uRing) * step(0.001, uRing);   // krátké prosvětlení uvnitř
          float qm = (r - 1.9) / 0.075;                              // trvalá stopa: klidný tenký kroužek
          float dot0 = exp(-r * r / 0.05);                          // a malý střed
          float mark = (exp(-qm * qm) * 0.5 + dot0 * 0.45) * uMark;
          float a = (ring * mix(0.42, 0.12, e) * (1.0 - 0.5 * uDaylight) + fill + mark) * (1.0 - smoothstep(RMAXF + 0.3, RMAXF + 0.9, r));
          if (a < 0.003) discard;
          gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * a * fogTransmit(vW) * (gl_FrontFacing ? 1.0 : 0.22), 1.0);     // bílá = data; zespodu (z řezu) jen slabě
        }` });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.name = 'ring'; mesh.position.set(cx, 0.10, cz); ctx.scene.add(mesh);

    // „tady stojíme“: bod s kroužkem, velikost roste s výškou kamery, aby byl z jakékoli výšky zhruba stejně velký na plátně
    const UH = { ...G, uHere: { value: 0 }, uC: { value: new THREE.Vector2(cx, cz) }, uSize: { value: 30 } };
    const hgeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    const hmat = new THREE.ShaderMaterial({ uniforms: UH, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform vec2 uC; uniform float uSize; varying vec2 vQ; void main(){ vQ = position.xz; vec3 w = vec3(uC.x + position.x * uSize, 26.0, uC.y + position.z * uSize); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `uniform float uHere; varying vec2 vQ;
        void main(){ float r = length(vQ); float q = (r - 0.62) / 0.055; float ring = exp(-q * q); float core = exp(-r * r / 0.035);
          float a = (ring * 0.9 + core * 1.6) * uHere; if (a < 0.003) discard; gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * a, 1.0); }` });
    const here = new THREE.Mesh(hgeo, hmat); here.frustumCulled = false; here.renderOrder = 30; here.name = 'here'; ctx.scene.add(here);

    return { mesh, here, update(p) {
      const r = ctx.util.clamp(p.ring ?? 0), m = ctx.util.clamp(p.ringMark ?? 0), h = ctx.util.clamp(p.here ?? 0);
      const rx = p.ringPos ? p.ringPos[0] : cx, rz = p.ringPos ? p.ringPos[1] : cz;                 // kruh se stěhuje k senzoru (zadání 2, část C)
      mesh.position.set(rx, 0.10, rz); mesh.updateMatrixWorld(); U.uC.value.set(rx, rz); UH.uC.value.set(rx, rz);
      mesh.visible = r > 0.001 || m > 0.001; U.uRing.value = r; U.uMark.value = m;
      here.visible = h > 0.001; UH.uHere.value = h;
      const cp = p.cam && p.cam.pos; const d = cp ? Math.hypot(cp[0] - rx, cp[1], cp[2] - rz) : 1000;
      UH.uSize.value = Math.max(10, d * 0.016);
    } };
  },
};
