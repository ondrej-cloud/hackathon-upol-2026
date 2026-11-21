// Zimní stadion: „Když hraje hokej, u stadionu se netlumí.“
// Světová část: teplá záře haly a jejího okolí + tenký kroužek vymezující okolí. Overlay: popisek ukotvený ke stadionu.
// Řídí p.stadium (0..1). Lampy a provoz v okolí drží naplno model (příznak akce v seedu ulice + uEvent).
export default {
  name: 'stadium',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const E = C.EVENT, group = new THREE.Group(); group.name = 'stadium'; ctx.scene.add(group);
    const B = await ctx.load('buildings');
    const st = B.find(b => b.n === 'Zimní stadion') || { c: [-447, -376] };
    const cx = st.c[0], cz = st.c[1];
    const U = { ...G, uOn: { value: 0 }, uCenter: { value: new THREE.Vector2(E.x, E.z) }, uRadius: { value: E.r }, uHall: { value: new THREE.Vector2(cx, cz) },
      uWarm: { value: new THREE.Color(...C.COL.light) }, uHot: { value: new THREE.Color(...C.COL.lightHot) } };

    // --- tenký přerušovaný kroužek na zemi (hranice okolí) – nenápadný, aby se nečetl jako silnice ---
    const ringGeo = new THREE.RingGeometry(E.r - 5, E.r + 5, 360, 1).rotateX(-Math.PI / 2).translate(E.x, 0.6, E.z);
    const ring = new THREE.Mesh(ringGeo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head} uniform float uOn; uniform vec2 uCenter; uniform float uRadius; uniform vec3 uHot; varying vec3 vW;
        void main(){ vec2 d = vW.xz - uCenter; float r = length(d), a = atan(d.y, d.x);
          float q = (r - uRadius) / 1.1; float line = exp(-q * q);
          float draw = step(fract(a / TAU + 0.25), uOn * 1.02);                       // kroužek se "nakreslí"
          float dash = step(0.42, fract(a / TAU * 150.0 - uTime * 0.02));              // jemné čárkování
          gl_FragColor = vec4(uHot * line * draw * dash * 0.85 * uOn * fogTransmit(vW), 1.0); }` }));
    ring.renderOrder = 12; ring.frustumCulled = false; group.add(ring);

    // --- teplá záře haly a předprostoru (večer s hokejem): měkký svit na zemi, žádné stožáry ---
    const glow = new THREE.Mesh(new THREE.CircleGeometry(210, 64).rotateX(-Math.PI / 2).translate(cx, 0.55, cz), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head} uniform float uOn; uniform vec2 uHall; uniform vec3 uWarm; varying vec3 vW;
        void main(){ float r = length(vW.xz - uHall) / 210.0; float f = pow(clamp(1.0 - r, 0.0, 1.0), 2.2);
          float breathe = 0.9 + 0.1 * sin(uTime * 1.7);
          gl_FragColor = vec4(uWarm * 0.6 * f * breathe * eventWindow(uSimHour) * revealMask(vW.xz) * (0.4 + 0.6 * uOn) * fogTransmit(vW), 1.0); }` }));
    glow.renderOrder = 6; glow.frustumCulled = false; group.add(glow);
    // svítící prosklené boky haly: nízký teplý "límec" kolem půdorysu budovy
    if (st.p) {
      const n = st.p.length / 2, hgt = Math.max(9, (st.h || 9) + 3), pos = [], uv = [], idx = [];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; const b = pos.length / 3; pos.push(st.p[2 * i], 0.5, st.p[2 * i + 1], st.p[2 * j], 0.5, st.p[2 * j + 1], st.p[2 * j], hgt, st.p[2 * j + 1], st.p[2 * i], hgt, st.p[2 * i + 1]); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cg.setIndex(idx);
      const collar = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: `varying vec3 vW; varying vec2 vUv; void main(){ vW = position; vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `${head} uniform float uOn; uniform vec3 uHot; varying vec3 vW; varying vec2 vUv;
          void main(){ float band = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.35, 0.95, vUv.y)); float mull = 0.75 + 0.25 * step(0.12, fract(vUv.x * 14.0));
            gl_FragColor = vec4(uHot * 1.5 * band * mull * eventWindow(uSimHour) * revealMask(vW.xz) * (0.35 + 0.65 * uOn) * fogTransmit(vW), 1.0); }` }));
      collar.renderOrder = 10; collar.frustumCulled = false; group.add(collar);
    }

    // --- popisek v overlay prostoru (ukotvený ke stadionu) ---
    const ov = new THREE.Group(); ov.name = 'stadium-label'; ctx.overlay.scene.add(ov);
    const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(1.2, 1.1, 0.95), transparent: true, depthTest: false });
    const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    const leader = new THREE.Line(lineGeo, lineMat); leader.frustumCulled = false; ov.add(leader);
    const dot = new THREE.Mesh(new THREE.RingGeometry(6, 8.5, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.2, 1.0), transparent: true, depthTest: false })); ov.add(dot);
    const plateTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g2 = c.getContext('2d'); const gr = g2.createRadialGradient(128, 128, 6, 128, 128, 128); gr.addColorStop(0, 'rgba(2,4,9,0.9)'); gr.addColorStop(0.45, 'rgba(2,4,9,0.72)'); gr.addColorStop(0.8, 'rgba(2,4,9,0.22)'); gr.addColorStop(1, 'rgba(2,4,9,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(940, 320), new THREE.MeshBasicMaterial({ map: plateTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    plate.renderOrder = -1; ov.add(plate);
    const label = (ctx.story && ctx.story.hud && ctx.story.hud.stadiumTitle) || 'ZIMNÍ STADION';
    const sub = (ctx.story && ctx.story.hud && ctx.story.hud.stadiumSub) || 'večer s hokejem · lampy svítí naplno';
    const t1 = ctx.text.textMesh(THREE, label, { font: 'Space Grotesk', weight: 600, size: 34, color: C.CSS.white, letterSpacing: 0.06, anchor: [0, 0], intensity: 1.25 });
    const t2 = ctx.text.textMesh(THREE, sub, { font: 'JetBrains Mono', weight: 500, size: 23, color: C.CSS.light, letterSpacing: 0.02, anchor: [0, 1], intensity: 1.25 });
    ov.add(t1, t2);
    const v = new THREE.Vector3();

    return { group, update(p) {
      const on = ctx.util.clamp(p.stadium ?? 0);
      U.uOn.value = on;
      ring.visible = on > 0.001;
      ov.visible = on > 0.001;
      if (!ov.visible) return;
      v.set(cx, 26, cz).project(ctx.camera);
      const ax = (v.x * 0.5 + 0.5) * 1920, ay = (v.y * 0.5 + 0.5) * 1080, behind = v.z > 1 || v.z < -1;
      const k1 = ctx.util.smooth(ctx.util.seg(on, 0.15, 0.55)), k2 = ctx.util.smooth(ctx.util.seg(on, 0.45, 1.0));
      // popisek vlevo nahoře od stadionu, mimo kroužek i hlavní tah; nikdy mimo bezpečný okraj
      const lx = Math.max(96, Math.min(ax - 700, 1920 - 96 - 560)), ly = Math.min(ay + 250, 1080 - 150);
      const ex = lx + 566, ey = ly - 4;
      const a = lineGeo.attributes.position.array; a.set([ax, ay, 0, ax + (ex - ax) * k1, ay + (ey - ay) * k1, 0, ax + (ex - ax) * k1 - 40 * k2, ay + (ey - ay) * k1, 0]); lineGeo.attributes.position.needsUpdate = true;
      const vis = behind ? 0 : 1;
      lineMat.opacity = 0.8 * k1 * vis; dot.position.set(ax, ay, 0); dot.material.opacity = k1 * vis;   // kotva mizí spolu s vodicí čarou (dřív zůstávala viset) dot.scale.setScalar(1 + 0.2 * Math.sin(p.t * 5));
      t1.position.set(lx, ly + 2, 0); t2.position.set(lx, ly - 6, 0);
      plate.position.set(lx + 270, ly, -1); plate.material.opacity = k2 * vis;
      t1.material.opacity = k2 * vis; t2.material.opacity = ctx.util.smooth(ctx.util.seg(on, 0.6, 1.0)) * vis;
    } };
  },
};
