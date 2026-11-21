// Atmosféra úvodu: 1) velmi lehká přízemní mlha kolem kamery, pomalu se převalující (čistá funkce uTime),
// v okolí lamp teple nasvícená (kužele samotné kreslí streetlights – tady jen široký měkký opar, aby se nezdvojily);
// 2) vysoké mlhové vrstvy nad městem pro záběr shora (vzdušná perspektiva: dálka se ztrácí do modré).
// Bez prachových částic a bez světelných sloupů. Vše aditivní, renderOrder 15, deterministické.
const ALTS = [35, 70, 120, 190, 280];
const MIST_H = [0.35, 0.8, 1.35, 2.1, 3.2, 4.8];   // výšky přízemních vrstev [m]
const MIST_R = 320;                                  // poloměr přízemní mlhy kolem kamery [m]
const NL = 32;                                       // počet nejbližších lamp, které mlhu nasvěcují

export default {
  name: 'atmosphere',
  async create(ctx) {
    const { THREE, G, C, glsl } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const group = new THREE.Group(); group.name = 'atmosphere'; ctx.scene.add(group);
    const common = { transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending };
    const uAtm = { value: 1 };
    const glow = `
      float atmGlobal(){ return smoothstep(0.0, 1500.0, uReveal); }
      float cityLamp(){ return uLampsOn * lampNight(uSimHour) * mix(1.0, 0.72, uDim); }
      float cityGlow(vec2 xz){ return exp(-length((xz - vec2(120.0, -60.0)) * vec2(1.0, 1.15)) / 1500.0); }
      float dayK(){ return smoothstep(0.22, 1.0, uDaylight); }
    `;

    // ---------- 1) vysoké mlhové vrstvy nad městem (záběr shora), 1 draw call ----------
    {
      const S = 8000, N = 6; const pos = [], alt = [], idx = [];
      ALTS.forEach((a) => {
        const b = pos.length / 3;
        for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { pos.push((i / N - 0.5) * S, 0, (j / N - 0.5) * S); alt.push(a); }
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = b + j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('aAlt', new THREE.Float32BufferAttribute(alt, 1));
      geo.setIndex(idx);
      const mat = new THREE.ShaderMaterial({ ...common, uniforms: { ...G, uAtm }, side: THREE.DoubleSide,
        vertexShader: `${head} attribute float aAlt; varying vec3 vW; varying float vAlt; varying float vEdge;
          void main(){ vec3 w = vec3(position.x + uCamPos.x, aAlt, position.z + uCamPos.z); vW = w; vAlt = aAlt;
            vEdge = 1.0 - smoothstep(0.55, 1.0, length(position.xz) / 4000.0);
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
        fragmentShader: `${head} ${glow} varying vec3 vW; varying float vAlt; varying float vEdge; uniform float uAtm;
          void main(){
            float g = atmGlobal() * uAtm; if (g < 0.001 || vEdge < 0.001) discard;
            // žádný viditelný průsečík roviny: zmizí, když je kamera blízko výšky vrstvy
            float camFade = smoothstep(4.0, 45.0 + vAlt * 0.25, abs(uCamPos.y - vAlt));
            vec3 v = vW - uCamPos; float cs = abs(v.y) / max(length(v), 1e-3);
            float graze = 0.45 + 0.55 * smoothstep(0.0, 0.25, cs);
            vec2 q = vW.xz / 950.0 + vec2(uTime * 0.004, uTime * 0.0025) * (0.6 + vAlt / 200.0) + vAlt * 0.071;
            float n = fbm(q + 0.45 * vec2(fbm(q * 2.1 - uTime * 0.006), fbm(q * 2.3 + 5.0)));
            float d = smoothstep(0.30, 0.85, n);
            float low = 1.0 - smoothstep(30.0, 320.0, vAlt) * 0.55;
            float lamp = cityLamp() * cityGlow(vW.xz) * (1.0 - dayK());
            vec3 blue = uFogColor * mix(1.4, 0.35, dayK());                       // opar = barva obzoru (modrá v noci)
            vec3 amber = vec3(1.0, 0.60, 0.28) * lamp * 0.010 * (0.4 + 0.6 * low);  // jen tlumený teplý nádech zespodu
            vec3 col = (blue + amber) * d * low * graze * 0.10;
            col *= vEdge * camFade * g * revealMask(vW.xz) * fogTransmit(vW);
            gl_FragColor = vec4(col, 1.0); }` });
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 15; m.name = 'atm-haze'; group.add(m);
    }

    // ---------- 2) přízemní mlha kolem kamery: 6 vodorovných vrstev, 1 draw call ----------
    // Lampy: pevný seznam z dat (okolí fakulty / celé město), každý snímek se vybere NL nejbližších ke kameře.
    // Váha lampy plynule klesá k nule u hranice výběru → při změně pořadí nic neproblikne.
    const lamps = await ctx.load('lamps');
    const LX = [], LY = [], LZ = [], LC = [], LS = [];
    for (const l of lamps) {
      const reach = l[7] === 2 ? 0 : (l[2] > 6 ? 1.95 : 0);
      LX.push(l[0] + l[3] * reach); LZ.push(l[1] + l[4] * reach); LY.push(l[2] - 0.05); LC.push(l[5]); LS.push(l[6]);
    }
    const nLamp = LX.length;
    const uLA = { value: Array.from({ length: NL }, () => new THREE.Vector4()) };   // x, y, z, cls
    const uLB = { value: Array.from({ length: NL }, () => new THREE.Vector4()) };   // seed, váha, -, -
    const uMist = { value: 1 };
    {
      const N = 32, pos = [], hh = [], idx = [];
      MIST_H.forEach((h) => {
        const b = pos.length / 3;
        for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { pos.push((i / N - 0.5) * 2, 0, (j / N - 0.5) * 2); hh.push(h); }
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = b + j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('aH', new THREE.Float32BufferAttribute(hh, 1));
      geo.setIndex(idx);
      const lc = C.COL.light, lh = C.COL.lightHot;
      const mat = new THREE.ShaderMaterial({ ...common, uniforms: { ...G, uAtm, uMist, uLA, uLB }, side: THREE.DoubleSide,
        vertexShader: `${head} attribute float aH; varying vec3 vW; varying float vH; varying float vR;
          void main(){
            // mřížka přichycená ke světu (krok R/16), aby se vrcholy nekoulely s kamerou
            vec2 snap = floor(uCamPos.xz / 20.0) * 20.0;
            vec3 w = vec3(snap.x + position.x * ${MIST_R.toFixed(1)}, aH, snap.y + position.z * ${MIST_R.toFixed(1)});
            vW = w; vH = aH; vR = length(w.xz - uCamPos.xz);
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
        fragmentShader: `${head} ${glow} varying vec3 vW; varying float vH; varying float vR; uniform float uAtm; uniform float uMist;
          uniform vec4 uLA[${NL}]; uniform vec4 uLB[${NL}];
          void main(){
            float g = atmGlobal() * uAtm * uMist;
            float edge = 1.0 - smoothstep(${(MIST_R * 0.55).toFixed(1)}, ${(MIST_R * 0.95).toFixed(1)}, vR);
            if (g < 0.001 || edge < 0.001) discard;
            vec3 v = vW - uCamPos; float dist = length(v);
            float cs = abs(v.y) / max(dist, 1e-3);
            float camFade = smoothstep(0.06, 0.45, abs(uCamPos.y - vH));   // vrstva ve výšce oka není vidět jako rovina
            float nearFade = smoothstep(2.5, 9.0, dist);                   // nic se nelepí na objektiv
            // pomalé převalování: dvě vrstvy šumu jedoucí různým směrem (vítr ~0,4 m/s)
            vec2 q = vW.xz * 0.045 + vec2(uTime * 0.018, -uTime * 0.011) + vH * 1.7;
            float n = fbm(q + 0.6 * vec2(vnoise(q * 0.7 + uTime * 0.03), vnoise(q * 0.6 - 4.0 - uTime * 0.025)));
            float dens = smoothstep(0.28, 0.80, n) * exp(-vH / 2.2);
            // optická tloušťka tenké vrstvy roste šikmým pohledem (omezeno → žádné pruhy u obzoru)
            float path = min(1.0 / max(cs, 0.04), 9.0);
            float amt = dens * path * camFade * nearFade * edge;

            // nasvícení lampami: široký měkký opar pod svítidlem (užší kužel kreslí streetlights)
            vec3 lit = vec3(0.0);
            for (int i = 0; i < ${NL}; i++){
              vec4 A = uLA[i]; vec4 B = uLB[i];
              if (B.y <= 0.0) continue;
              vec3 dl = vW - A.xyz;
              float below = max(A.y - vW.y, 0.0);
              float rh = length(dl.xz);
              float rad = 2.2 + 0.55 * below;                                 // poloměr kuželu roste dolů
              float cone = exp(-rh * rh / (2.0 * rad * rad)) * (0.35 + 0.65 * smoothstep(0.0, 3.0, below));
              float sk = 1.0 / (1.0 + dot(dl, dl) / 90.0);                    // širší slabý rozptyl
              lit += mix(vec3(${lc.join(',')}), vec3(${lh.join(',')}), 0.45) * lampBrightness(A.w, B.x) * B.y * (0.9 * cone + 0.35 * sk);
            }
            vec3 amb = uFogColor * mix(0.65, 0.08, dayK());   // v noci jemné zesvětlení do modré, ve dne skoro nic
            vec3 col = (amb + lit * 0.030) * amt * 0.11;
            col *= revealMask(vW.xz) * fogTransmit(vW);
            gl_FragColor = vec4(col, 1.0); }` });
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 15; m.name = 'atm-mist'; group.add(m);
      var mistMesh = m;
    }

    const dVal = new Float32Array(nLamp);
    const order = Array.from({ length: nLamp }, (_, i) => i);
    return {
      group,
      update(p, c) {
        group.visible = p.reveal > 0;
        const cam = c.camera.position;
        // přízemní mlha jen zblízka (do ~200 m výšky kamery)
        const mist = 1 - Math.min(1, Math.max(0, (cam.y - 30) / 120));
        uMist.value = mist; mistMesh.visible = mist > 0.001;
        if (!mistMesh.visible) return;
        // NL nejbližších lamp (deterministické: čistá funkce pozice kamery)
        const cx = cam.x, cz = cam.z;
        for (let i = 0; i < nLamp; i++) { const dx = LX[i] - cx, dz = LZ[i] - cz; dVal[i] = dx * dx + dz * dz; }
        order.sort((a, b) => dVal[a] - dVal[b] || a - b);
        const dK = Math.sqrt(dVal[order[Math.min(NL, nLamp - 1)]]);
        for (let k = 0; k < NL; k++) {
          const i = order[k], d = Math.sqrt(dVal[i]);
          const t = Math.min(1, Math.max(0, (d - 0.7 * dK) / Math.max(0.3 * dK, 1e-3)));
          const w = k < nLamp ? 1 - t * t * (3 - 2 * t) : 0;
          uLA.value[k].set(LX[i], LY[i], LZ[i], LC[i]); uLB.value[k].set(LS[i], w, 0, 0);
        }
      },
    };
  },
};
