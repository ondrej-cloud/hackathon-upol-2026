// TITLE — závěrečný titulní snímek (overlay 1920×1080, y nahoru), řízený p.title 0 → 1.
// Kopíruje typografii titulního slajdu prezentace (prezentace/deck/slajdy/01-titul.html + css/s01-titul.css):
// vlevo kicker → dvouřádkový název „Světlo / na míru“ → věta projektu; vlevo dole škola. Jedno písmo (FONTS.ui),
// barvy jen z ctx.C.CSS, žádné rámečky ani ozdoby. Čitelnost: velký měkký tmavý přechod zleva (bez viditelné hrany).
// Stavba: 0–0.45 teplé světlo stoupá z lamp v levé půlce města a usazuje se do písmen; 0.35–0.6 plný titul
// s jedním měkkým odleskem zleva doprava; 0.55–0.75 kicker; 0.7–0.9 věta; 0.85–1 škola. Při p.title = 1 je obraz
// dokonale klidný (žádná závislost na čase). Vše je čistá funkce p.title → libovolný seek i zpětný chod.

const N_PART = 8000;           // skromný počet částic
// Rozvržení podle CSS slajdu (top v CSS px → overlay y = 1080 − top). Blok textu: left 150, top 236.
const LEFT = 150;
const KICK_SIZE = 27, KICK_LH = 1.45;            // p.ti-nad: 27 px, řádek dědí 1.45 z body
const TIT_SIZE = 204, TIT_LH = 0.95;             // h1.ti-nazev: 204 px, line-height 0.95, margin-left −8 px, padding-bottom 0.08em
const TAG_SIZE = 48, TAG_LH = 1.2;               // p.ti-veta: 48 px, margin-top 30 px
const FOOT_SIZE = 25, FOOT_TOP = 966;            // p.ti-pod
const kickTop = 236, kickC = kickTop + KICK_SIZE * KICK_LH / 2;
const titTop = kickTop + KICK_SIZE * KICK_LH + 30;
const tit1C = titTop + TIT_SIZE * TIT_LH * 0.5, tit2C = titTop + TIT_SIZE * TIT_LH * 1.5;
const titBottom = titTop + TIT_SIZE * TIT_LH * 2 + 0.08 * TIT_SIZE;
const tagC = titBottom + 30 + TAG_SIZE * TAG_LH / 2;
const footC = FOOT_TOP + FOOT_SIZE * 1.45 / 2;
const Y = (top) => 1080 - top;

export default {
  name: 'title',
  async create(ctx) {
    const { THREE, G, util } = ctx;
    const S = ctx.story.title;
    const FONT = (ctx.text.FONTS && ctx.text.FONTS.ui) || 'Deck UI';
    const group = new THREE.Group(); group.name = 'title'; group.visible = false;
    ctx.overlay.scene.add(group);
    const head = `${ctx.glsl.GLSL_GLOBALS}${ctx.glsl.GLSL_COMMON}`;
    const PREMUL = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
    const base = { transparent: true, depthTest: false, depthWrite: false, toneMapped: false };
    const CS = ctx.C.CSS;
    const cssLin = (hex, k = 1) => { const c = new THREE.Color(); c.setStyle(hex); return [c.r * k, c.g * k, c.b * k]; };
    const mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

    // ---------- texty ze scénáře (velikost písmen jako na slajdu) ----------
    // název: sentence case; když je ve scénáři celý verzálkami, převede se („SVĚTLO NA MÍRU“ → „Světlo na míru“)
    let main = String(S.main || 'Světlo na míru').trim();
    if (main === main.toUpperCase()) main = main.charAt(0) + main.slice(1).toLowerCase();
    const sp = main.indexOf(' ');
    const mainTwo = sp > 0 ? main.slice(0, sp) + '\n' + main.slice(sp + 1) : main;
    // kicker jako na slajdu: jen „Hackathon Olomouckého kraje 2026“ (případný podtitul za „·“ se vynechá)
    const kickStr = String(S.kicker || '').split(' · ')[0].trim();

    // ---------- textová vrstva (sdílený shader: barva, krytí, měkký stín pod písmem) ----------
    const textVS = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
    // uShadow > 0: měkký tmavý stín těsně kolem písma (12 vzorků ve dvou kruzích) — žádný panel, jen čitelnost
    const textFS = /* glsl */`uniform sampler2D uMap; uniform vec3 uColor; uniform float uOpacity; uniform float uShadow; uniform vec2 uPx;
      varying vec2 vUv;
      void main(){
        float a = texture2D(uMap, vUv, -0.5).a * uOpacity;
        float sh = 0.0;
        if (uShadow > 0.0) {
          vec2 o = vec2(0.0, 1.5) * uPx; float s = 0.0;
          for (int i = 0; i < 12; i++) { float an = float(i) * 0.5236; float r = i < 6 ? 3.0 : 7.0;
            s += texture2D(uMap, vUv + o + vec2(cos(an), sin(an)) * r * uPx).a; }
          sh = clamp(s / 12.0 * 1.4, 0.0, 1.0) * uShadow * uOpacity; }
        float al = a + sh * (1.0 - a);
        if (al < 0.002) discard; gl_FragColor = vec4(uColor * a, al); }`;
    // levé zarovnání: inkoust začíná na x = left, střed prvního řádku na y = cy (overlay)
    function makeText(str, opts, left, cy, color, order, shadow = 0) {
      const o = { font: FONT, scale: 3, padding: 16, align: 'left', ...opts };
      const tt = ctx.text.textTexture(THREE, str, o);
      const lh = o.size * (o.lineHeight || 1.25);
      const geo = new THREE.PlaneGeometry(tt.w, tt.h);
      const mat = new THREE.ShaderMaterial({ ...base, ...PREMUL, uniforms: { uMap: { value: tt.texture }, uColor: { value: new THREE.Vector3(...color) }, uOpacity: { value: 0 }, uShadow: { value: shadow }, uPx: { value: new THREE.Vector2(1 / tt.w, 1 / tt.h) } }, vertexShader: textVS, fragmentShader: textFS });
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order;
      const x = left - tt.pad + tt.w / 2, y = cy + lh / 2 + tt.pad - tt.h / 2;
      m.position.set(x, y, 0);
      m.userData = { x, y };
      group.add(m); return m;
    }

    // ---------- 1) scrim: velký měkký tmavý přechod přes levých ~60 % obrazu ----------
    const scrim = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080).translate(960, 540, 0), new THREE.ShaderMaterial({ ...base,
      uniforms: { uA: { value: 0 } },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head} uniform float uA; varying vec2 vP;
        void main(){
          // vodorovně: ~72 % černé u levého okraje, plynule (C1) do nuly kolem x = 1250
          float h = 1.0 - smoothstep(260.0, 1280.0, vP.x); h = h * h * (3.0 - 2.0 * h) * 0.55 + h * 0.45;
          // svisle: o něco tmavší ke spodnímu okraji (patička), mírně i nahoře nad kickerem
          float b = 1.0 - smoothstep(0.0, 520.0, vP.y);
          float a = 0.74 * h + 0.16 * b * (0.35 + 0.65 * h);
          a += (hash12(vP + 17.0) - 0.5) / 255.0;            // dither proti pruhování
          gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(a, 0.0, 0.85) * uA); }` }));
    scrim.renderOrder = 300; scrim.frustumCulled = false; group.add(scrim);

    // ---------- 2) hlavní titul (dva řádky, 204 px, 700, −0.045em) ----------
    const TOPT = { font: FONT, weight: 700, size: TIT_SIZE, letterSpacing: -0.045, align: 'left', scale: 3, padding: 40, lineHeight: TIT_LH };
    const tc = ctx.text.textCanvas(mainTwo, TOPT);
    const titleTex = new THREE.CanvasTexture(tc.canvas);
    titleTex.colorSpace = THREE.SRGBColorSpace; titleTex.anisotropy = 8; titleTex.generateMipmaps = true;
    titleTex.minFilter = THREE.LinearMipmapLinearFilter; titleTex.magFilter = THREE.LinearFilter; titleTex.needsUpdate = true;
    const TW = tc.w, TH = tc.h, TP = tc.pad;
    const TLH = TIT_SIZE * TIT_LH;
    // margin-left −8 px jako na slajdu; střed prvního řádku na tit1C
    const TX = (LEFT - 8) - TP + TW / 2, TY = Y(tit1C) + TLH / 2 + TP - TH / 2;
    // skutečný inkoust (bbox písmen) pro odlesk a cíle částic
    const g2 = tc.canvas.getContext('2d');
    const img = g2.getImageData(0, 0, tc.canvas.width, tc.canvas.height).data;
    const CW = tc.canvas.width, CH = tc.canvas.height, SC = TOPT.scale;
    let bx0 = CW, bx1 = 0;
    for (let y = 0; y < CH; y += 2) for (let x = 0; x < CW; x += 2) if (img[(y * CW + x) * 4 + 3] > 128) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; }
    if (bx1 <= bx0) { bx0 = 0; bx1 = CW; }
    const ink = { u0: bx0 / CW, u1: bx1 / CW };

    const titleMat = new THREE.ShaderMaterial({ ...base, ...PREMUL,
      uniforms: { uMap: { value: titleTex }, uSweep: { value: -1 }, uShow: { value: 0 }, uFlash: { value: 0 }, uInk: { value: new THREE.Vector2(ink.u0, ink.u1) },
        uCol: { value: new THREE.Vector3(...cssLin(CS.title)) }, uHot: { value: new THREE.Vector3(...cssLin(CS.light)) } },
      vertexShader: textVS,
      // V klidu (uFlash = 0, uSweep > 1.3) je titul čistě plná barva C.CSS.title: žádný šum ani odlesk.
      fragmentShader: `uniform sampler2D uMap; uniform float uSweep, uShow, uFlash; uniform vec2 uInk; uniform vec3 uCol, uHot; varying vec2 vUv;
        void main(){
          float a = clamp((texture2D(uMap, vUv, -0.4).a - 0.02) / 0.98, 0.0, 1.0);
          float u = (vUv.x - uInk.x) / (uInk.y - uInk.x);           // 0..1 přes písmena
          float d = u - uSweep;
          float rev = 1.0 - smoothstep(-0.30, 0.04, d);              // za odleskem je titul plně
          float band = exp(-d * d / 0.006) * uFlash;                 // jeden měkký odlesk
          float al = a * rev * uShow;
          vec3 col = uCol * al + uHot * band * a * 0.55 * uShow;
          if (al + band * a < 0.002) discard;
          gl_FragColor = vec4(col, al); }` });
    const title = new THREE.Mesh(new THREE.PlaneGeometry(TW, TH), titleMat);
    title.position.set(TX, TY, 0); title.renderOrder = 305; title.frustumCulled = false; group.add(title);

    // ---------- 3) částice: z lamp v levé půlce města do písmen ----------
    // Starty = SKUTEČNÉ lampy ve spodní části obrazu v levé půlce (kamera titulu se zjistí z režie; v shaderu se lampa
    // promítá aktuální kamerou → částice se zvedá přesně z jejího světla). Záložně (solo test) pás dole vlevo.
    const lampPick = [];
    try {
      const dir = await import('../director.js');
      const lamps = await ctx.load('lamps');
      if (dir && dir.direct && lamps && lamps.length) {
        let tq = 36;
        for (let t = 20; t < (ctx.DURATION || 40); t += 0.05) { if ((dir.direct(t).title || 0) >= 0.08) { tq = t; break; } }
        const pc = dir.direct(tq).cam;
        const cam = new THREE.PerspectiveCamera(pc.fov, 16 / 9, 2, 60000);
        cam.position.set(...pc.pos); cam.up.set(0, 1, 0); cam.lookAt(...pc.target); if (pc.roll) cam.rotateZ(pc.roll);
        cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        const v = new THREE.Vector3();
        for (const L of lamps) {
          if (L[5] > 4) continue;                                     // jen lampy u silnic
          v.set(L[0], L[2], L[1]).project(cam);
          if (v.z > 1 || v.z < -1) continue;
          const X = (v.x * 0.5 + 0.5) * 1920, Yp = (v.y * 0.5 + 0.5) * 1080;
          if (X > 40 && X < 1150 && Yp > 20 && Yp < 360) lampPick.push(L[0], L[2], L[1]);
        }
      }
    } catch (e) { lampPick.length = 0; }
    const nLamp = lampPick.length / 3;
    const R = util.rng(20260417);
    const cand = [];
    for (let y = 0; y < CH; y += 2) for (let x = 0; x < CW; x += 2) if (img[(y * CW + x) * 4 + 3] >= 140) cand.push(x, y);
    const nC = Math.max(1, cand.length / 2);
    // Časování: příchod ta = A0 + AW·u (zleva doprava), let dur → start = ta − dur ≥ 0; vše dosedne do 0.45.
    const A0 = 0.20, AW = 0.20;
    const aT = new Float32Array(N_PART * 2), aS = new Float32Array(N_PART * 2), aW = new Float32Array(N_PART * 4), aP = new Float32Array(N_PART * 4);
    for (let i = 0; i < N_PART; i++) {
      const k = Math.floor(R() * nC) * 2;
      const px = (cand[k] || 0) + R() * 2, py = (cand[k + 1] || 0) + R() * 2;
      const tx = TX + (px / SC - TW / 2), ty = TY + (TH / 2 - py / SC);
      aT[i * 2] = tx; aT[i * 2 + 1] = ty;
      const r1 = R(), r2 = R();
      aS[i * 2] = 60 + 1050 * r1; aS[i * 2 + 1] = -20 + 300 * r2 * r2;
      if (nLamp > 40) { const j = Math.floor(R() * nLamp) * 3; aW[i * 4] = lampPick[j]; aW[i * 4 + 1] = lampPick[j + 1]; aW[i * 4 + 2] = lampPick[j + 2]; aW[i * 4 + 3] = 1; }
      const u = Math.min(1, Math.max(0, (px / CW - ink.u0) / (ink.u1 - ink.u0)));
      const dur = 0.17 + 0.08 * R();
      const ta = Math.min(0.45, A0 + AW * u + 0.03 * (R() - 0.5));
      aP[i * 4] = Math.max(0.005, ta - dur); aP[i * 4 + 1] = ta - Math.max(0.005, ta - dur); aP[i * 4 + 2] = 1.6 + 1.2 * R(); aP[i * 4 + 3] = R();
    }
    // u (pozice zleva) pro rozpuštění částic za odleskem
    const aU = new Float32Array(N_PART);
    for (let i = 0; i < N_PART; i++) aU[i] = Math.min(1, Math.max(0, ((aT[i * 2] - TX + TW / 2) / TW - ink.u0) / (ink.u1 - ink.u0)));
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N_PART * 3), 3));
    pg.setAttribute('aT', new THREE.BufferAttribute(aT, 2)); pg.setAttribute('aS', new THREE.BufferAttribute(aS, 2)); pg.setAttribute('aW', new THREE.BufferAttribute(aW, 4));
    pg.setAttribute('aP', new THREE.BufferAttribute(aP, 4)); pg.setAttribute('aU', new THREE.BufferAttribute(aU, 1));
    const uVP = { value: new THREE.Matrix4() };
    const partMat = new THREE.ShaderMaterial({ ...base, blending: THREE.AdditiveBlending,
      uniforms: { ...G, uVP, uP: { value: 0 }, uSweep: { value: -1 }, uCol: { value: new THREE.Vector3(...ctx.C.COL.light) }, uHot: { value: new THREE.Vector3(...cssLin(CS.title)) } },
      vertexShader: `${head} uniform mat4 uVP; uniform float uP, uSweep; uniform vec3 uCol, uHot; attribute vec2 aT, aS; attribute vec4 aW, aP; attribute float aU; varying vec3 vC;
        vec2 startPos(vec4 W, vec2 S){
          if (W.w < 0.5) return S;
          vec4 c = uVP * vec4(W.xyz, 1.0); if (c.w <= 0.0) return S;
          vec2 n = c.xy / c.w; return vec2((n.x * 0.5 + 0.5) * 1920.0, (n.y * 0.5 + 0.5) * 1080.0); }
        void main(){
          float delay = aP.x, dur = aP.y, sz = aP.z, sd = aP.w;
          float lp = clamp((uP - delay) / dur, 0.0, 1.0);
          float b = lp * lp * (3.0 - 2.0 * lp);
          vec2 S = startPos(aW, aS), T = aT;
          // klidný oblouk: kolmo vzhůru z lampy, pak zespodu do písmene (kubická Bézierova křivka, bez překmitu)
          vec2 P1 = S + vec2(0.0, 160.0 + 60.0 * sd), P2 = T + vec2(0.0, -130.0 - 40.0 * fract(sd * 7.3));
          float ib = 1.0 - b;
          vec2 pos = ib*ib*ib*S + 3.0*ib*ib*b*P1 + 3.0*ib*b*b*P2 + b*b*b*T;
          float fly = sin(PI * lp);
          float on = smoothstep(delay - 0.06, delay + 0.02, uP);
          float gone = smoothstep(aU - 0.05, aU + 0.10, uSweep);   // rozpustí se v plném písmenu za odleskem
          float vis = on * (1.0 - gone);
          float I = (0.7 + 0.9 * b) * (1.0 - 0.4 * fly);
          vC = mix(uCol, uHot, 0.2 + 0.6 * b) * I * vis;
          gl_PointSize = max(1.0, sz * uResolution.y / 1080.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(pos, 0.0, 1.0);
          if (vis < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d) * 4.0; if (r2 > 1.0) discard;
          gl_FragColor = vec4(vC * exp(-r2 * 3.5), 1.0); }` });
    const parts = new THREE.Points(pg, partMat); parts.frustumCulled = false; parts.renderOrder = 306; group.add(parts);

    // ---------- 4) kicker, věta, škola ----------
    const kicker = makeText(kickStr, { weight: 600, size: KICK_SIZE, letterSpacing: 0.06, uppercase: true, lineHeight: KICK_LH }, LEFT, Y(kickC), cssLin(CS.light), 304, 0.45);
    const tagline = makeText(S.tagline, { weight: 500, size: TAG_SIZE, letterSpacing: -0.012, lineHeight: TAG_LH }, LEFT, Y(tagC), cssLin(CS.white), 304, 0.5);
    const footer = makeText(S.footer, { weight: 500, size: FOOT_SIZE, letterSpacing: 0, lineHeight: 1.45 }, LEFT, Y(footC), mixc(cssLin(CS.dim), cssLin(CS.white), 0.3), 304, 0.5);

    const { sseg, clamp } = util;
    return {
      group,
      update(p) {
        const T = clamp(p.title ?? 0, 0, 1);
        group.visible = T > 0.0005;
        if (!group.visible) return;
        scrim.material.uniforms.uA.value = sseg(T, 0.02, 0.45);
        // aktuální kamera světa → starty částic sedí na skutečných lampách i když se kamera pohybuje
        ctx.camera.updateMatrixWorld();
        uVP.value.multiplyMatrices(ctx.camera.projectionMatrix, ctx.camera.matrixWorldInverse);
        // jeden měkký odlesk zleva doprava: u = −0.2 při 0.36 → 1.35 při 0.60 (pak je titul plný a klidný)
        const sweep = -0.2 + 1.55 * clamp((T - 0.36) / 0.24);
        partMat.uniforms.uP.value = T; partMat.uniforms.uSweep.value = T < 0.36 ? -1 : sweep;
        parts.visible = T < 0.62;
        titleMat.uniforms.uSweep.value = sweep;
        titleMat.uniforms.uShow.value = sseg(T, 0.35, 0.5);
        titleMat.uniforms.uFlash.value = sseg(T, 0.35, 0.42) * (1 - sseg(T, 0.52, 0.60));
        title.visible = T > 0.35;
        // kicker (krytí 85 % jako na slajdu)
        const kk = sseg(T, 0.55, 0.75);
        kicker.material.uniforms.uOpacity.value = 0.85 * kk; kicker.visible = kk > 0;
        // věta: jemně vyjede nahoru a rozsvítí se
        const tg = sseg(T, 0.70, 0.90);
        tagline.position.y = tagline.userData.y - 14 * (1 - tg);
        tagline.material.uniforms.uOpacity.value = tg; tagline.visible = tg > 0;
        // škola
        const ft = sseg(T, 0.85, 1.0);
        footer.material.uniforms.uOpacity.value = ft; footer.visible = ft > 0;
      },
    };
  },
};
