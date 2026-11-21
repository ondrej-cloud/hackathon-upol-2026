// CAPTIONS – vypravěčská vrstva ve stylu prezentace týmu: jen typografie, žádné rámečky, lišty, kroužky ani podtržení.
// Overlay prostor 1920×1080 (y nahoru). Vše je čistou funkcí p.t (+ p.captions).
//
// Technika: každý řádek textu = vlastní canvas → textura → quad. Canvas kóduje kanály: R = pokrytí běžného
// textu, G = pokrytí zvýrazněné části (accent), B = rozmazaný stín glyfů (měkký tmavý stín pro čitelnost nad
// světly města). Textura je premultiplied a lineární (NoColorSpace) → barvy se míchají v shaderu správně.
// Čitelnost navíc zajišťuje jeden velký, velmi měkký tmavý přechod v levém dolním rohu (bez viditelné hrany).

const SCALE = 2;               // nadvzorkování canvasu
const ASC = 1.14, DESC = 0.34; // výška quadu nad/pod účařím v em (háčky nad velkými písmeny: Ž, Č, Ř…)

export default {
  name: 'captions',
  async create(ctx) {
    const { THREE, C, util, story } = ctx;
    const { clamp, seg, ease } = util;
    const FONT = (ctx.text && ctx.text.FONTS && ctx.text.FONTS.ui) || 'Deck UI';
    const root = new THREE.Group(); root.name = 'captions'; ctx.overlay.scene.add(root);
    const lin = (css) => new THREE.Color(css); // CSS (sRGB) → lineární pracovní prostor
    const v3 = (col, k) => new THREE.Vector3(col.r * k, col.g * k, col.b * k);

    // ---------------- materiály ----------------
    const VS = `varying vec2 vUv; varying vec2 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }`;
    const TEXT_FS = `
      uniform sampler2D uMap; uniform vec3 uColA; uniform vec3 uColB;
      uniform float uAlpha; uniform float uShadow;
      varying vec2 vUv;
      void main(){
        vec4 t = texture2D(uMap, vUv);
        float cov = clamp(t.r + t.g, 0.0, 1.0);
        vec3 col = t.r * uColA + t.g * uColB;              // premultiplied
        float sh = t.b * uShadow * (1.0 - cov);            // měkký tmavý stín jen kolem glyfů
        gl_FragColor = vec4(col * uAlpha, (cov + sh) * uAlpha);
      }`;
    // jeden velký tmavý přechod: obdélník přesahující levý a dolní okraj obrazu, horní/pravá hrana rozmazaná přes stovky px
    const SCRIM_FS = `
      uniform vec4 uBox; uniform float uFeather; uniform float uAlpha;
      varying vec2 vP;
      float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main(){
        vec2 c = 0.5 * (uBox.xy + uBox.zw), hs = 0.5 * (uBox.zw - uBox.xy);
        vec2 q = abs(vP - c) - hs;
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);    // SDF obdélníku (design px)
        float f = 1.0 - smoothstep(-0.45 * uFeather, uFeather, d);
        f = f * f;                                                   // ještě měkčí dojezd do nuly
        float a = uAlpha * f + (h12(gl_FragCoord.xy) - 0.5) * (1.5 / 255.0);  // dithering proti pruhům
        gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(a, 0.0, 1.0));
      }`;
    const premul = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
    const textMat = (tex, colA, colB, shadow) => new THREE.ShaderMaterial({ ...premul, vertexShader: VS, fragmentShader: TEXT_FS,
      uniforms: { uMap: { value: tex }, uColA: { value: colA }, uColB: { value: colB || colA }, uAlpha: { value: 1 }, uShadow: { value: shadow ?? 0.85 } } });
    const scrimMat = () => new THREE.ShaderMaterial({ ...premul, vertexShader: VS, fragmentShader: SCRIM_FS,
      uniforms: { uBox: { value: new THREE.Vector4() }, uFeather: { value: 420 }, uAlpha: { value: 0 } } });

    // ---------------- rasterizace textu ----------------
    const fontStr = (o) => `${o.weight} ${o.size * SCALE}px "${FONT}"`;
    const measureCanvas = document.createElement('canvas').getContext('2d');
    function measure(str, o) {
      const g = measureCanvas; g.font = fontStr(o); g.letterSpacing = (o.ls || 0) * o.size * SCALE + 'px';
      return g.measureText(str).width / SCALE;
    }
    /** runs: [{text, ch:'r'|'g'}] → { tex, w, h, x0, y0, width } (x0/y0 = levý/spodní okraj quadu vůči začátku textu/účaří) */
    function rasterLine(runs, o) {
      const padX = o.padX ?? 14, glowPad = o.glowPad || 0;
      const textW = runs.reduce((a, r) => a + measure(r.text, o), 0);
      const w = textW + 2 * (padX + glowPad), h = (ASC + DESC) * o.size + 2 * glowPad;
      const c = document.createElement('canvas'); c.width = Math.ceil(w * SCALE); c.height = Math.ceil(h * SCALE);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.NoColorSpace; tex.premultiplyAlpha = true; tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4;
      const g = c.getContext('2d');
      g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      g.font = fontStr(o); g.letterSpacing = (o.ls || 0) * o.size * SCALE + 'px';
      const by = (glowPad + ASC * o.size) * SCALE;
      g.globalCompositeOperation = 'lighter';     // kanály se sčítají nezávisle (R/G/B = masky)
      const pass = (shadow) => {
        let x = (padX + glowPad) * SCALE;
        for (const r of runs) {
          if (shadow) { // jen stín (glyf samotný je mimo canvas) → čistý rozmazaný stín v kanálu B
            const OFF = 100000; g.shadowColor = '#0000ff'; g.shadowBlur = o.glow * SCALE; g.shadowOffsetX = OFF; g.shadowOffsetY = 2 * SCALE; g.fillStyle = '#0000ff';
            g.fillText(r.text, x - OFF, by);
          } else { g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; g.shadowColor = 'transparent'; g.fillStyle = r.ch === 'g' ? '#00ff00' : '#ff0000'; g.fillText(r.text, x, by); }
          x += measure(r.text, o) * SCALE;
        }
      };
      if (o.glow) pass(true);
      pass(false);
      g.globalCompositeOperation = 'source-over';
      tex.needsUpdate = true;
      return { tex, w, h, x0: -(padX + glowPad), y0: -(DESC * o.size + glowPad), width: textW };
    }
    function lineMesh(L, mat, align = 'left') {
      const geo = new THREE.PlaneGeometry(L.w, L.h);
      const ax = align === 'center' ? -L.width / 2 : 0;
      geo.translate(L.x0 + L.w / 2 + ax, L.y0 + L.h / 2, 0);
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 42; return m;
    }

    // ---------------- barvy (jen paleta prezentace) ----------------
    const COL = { white: lin(C.CSS.white), title: lin(C.CSS.title), light: lin(C.CSS.light), dim: lin(C.CSS.dim) };

    // ---------------- typografie (deck: nadpisy 700 / −0.02em, doplňky 500 / −0.012em, kicker 600 / +0.06em verzálky) ----------------
    const OT = { weight: 700, size: 74, ls: -0.02, glow: 16, glowPad: 20 };
    const OK = { weight: 600, size: 27, ls: 0.06, glow: 10, glowPad: 12 };
    const OS = { weight: 500, size: 30, ls: -0.012, glow: 10, glowPad: 12 };
    const OSRC = { weight: 500, size: 20, ls: 0, glow: 8, glowPad: 10 };     // „zdroj: …“ = drobné písmo
    const OOPEN = { weight: 700, size: 110, ls: -0.03, glow: 0, glowPad: 0, padX: 24 };
    const LH = OT.size * 1.08;
    const X = 150, BOTTOM = 120;                    // levý okraj prezentace, spodek bloku
    const RISE = 18, IN_D = 0.5, STAG = 0.07, OUT_D = 0.32;

    // společná animace jednoho řádku: nájezd (fade + vyjetí o RISE px nahoru, ease-out), odchod = rychlé vyblednutí
    const lineIn = (t, cp, k) => ease.outCubic(seg(t - cp.t0, k * STAG, k * STAG + IN_D));
    const lineOut = (t, cp) => 1 - ease.inOutQuad(seg(t, cp.t1 - OUT_D, cp.t1));

    // úvodní karta „Olomouc, 3:00“: velký titul přesně uprostřed, bez linky
    function buildOpening(cp, g) {
      const title = String(cp.title || '').replace(/\n/g, ' ');
      const L = rasterLine([{ text: title, ch: 'r' }], OOPEN);
      const m = lineMesh(L, textMat(L.tex, v3(COL.title, 1.0), null, 0), 'center');
      // canvas letterSpacing přidává mezeru i za poslední znak → kompenzace pro opticky přesný střed
      const base = 540 - 0.36 * OOPEN.size;           // optický střed verzálek na y = 540
      m.position.set(960 + 0.5 * OOPEN.ls * OOPEN.size, base, 0); g.add(m);
      return { cp, g, open: { m, base } };
    }
    function updateOpening(c, t, master) {
      const { cp, g, open: O } = c;
      const vis = master > 0.001 && t >= cp.t0 && t <= cp.t1;
      g.visible = vis; if (!vis) return;
      const e = ease.outCubic(seg(t - cp.t0, 0, 0.8));
      const out = 1 - ease.inOutQuad(seg(t, cp.t1 - 0.5, cp.t1));
      O.m.material.uniforms.uAlpha.value = master * e * out;
      O.m.position.y = O.base - RISE * (1 - e);
    }

    const caps = (story.captions || []).map((cp, ci) => {
      const g = new THREE.Group(); g.name = 'caption-' + (cp.id || ci); g.visible = false; root.add(g);
      if (cp.pos === 'c' && !cp.kicker && !cp.sub && !String(cp.title || '').includes('\n')) return buildOpening(cp, g);
      const centre = cp.pos === 'c';
      const align = centre ? 'center' : 'left';
      const title = String(cp.title || '');
      const lines = title.split('\n');
      const acc = cp.accent ? title.indexOf(cp.accent) : -1;
      const accEnd = acc >= 0 ? acc + cp.accent.length : -1;

      // řádky titulku rozdělené na běhy normal / accent
      let off = 0;
      const titleL = lines.map((ln) => {
        const s = off, e = off + ln.length; off = e + 1;
        const runs = [];
        const a0 = clamp(acc - s, 0, ln.length), a1 = clamp(accEnd - s, 0, ln.length);
        if (acc < 0 || a1 <= a0) runs.push({ text: ln, ch: 'r' });
        else {
          if (a0 > 0) runs.push({ text: ln.slice(0, a0), ch: 'r' });
          runs.push({ text: ln.slice(a0, a1), ch: 'g' });
          if (a1 < ln.length) runs.push({ text: ln.slice(a1), ch: 'r' });
        }
        return rasterLine(runs, OT);
      });
      const kTxt = String(cp.kicker || '').trim();
      const kick = kTxt ? rasterLine([{ text: kTxt.toUpperCase(), ch: 'r' }], OK) : null;
      const isSrc = /^\s*zdroj\s*:/iu.test(String(cp.sub || ''));
      const SO = isSrc ? OSRC : OS;
      const sub = cp.sub ? rasterLine([{ text: String(cp.sub).trim(), ch: 'r' }], SO) : null;

      // ---- rozvržení (účaří, y nahoru); spodek bloku = BOTTOM (dolní dotahy nejnižšího řádku) ----
      const n = titleL.length;
      // volitelný řádek se zdrojem čísla (cp.src) úplně dole; věta cp.sub a titulek se posunou nad něj
      const srcTxt = String(cp.src || '').trim();
      const src = srcTxt ? rasterLine([{ text: srcTxt, ch: 'r' }], OSRC) : null;
      const srcBase = src ? BOTTOM + 0.22 * OSRC.size : 0;
      const B0 = src ? srcBase + OSRC.size * 0.72 + 24 : BOTTOM;
      const subBase = sub ? B0 + 0.22 * SO.size : 0;
      const lastBase = sub ? subBase + SO.size * 0.72 + (isSrc ? 34 : 40) + 0.22 * OT.size : B0 + (src ? 10 : 0) + 0.22 * OT.size;
      const bases = titleL.map((_, i) => lastBase + (n - 1 - i) * LH);
      const kickBase = bases[0] + OT.size * 0.74 + 30;
      const top = kick ? kickBase + OK.size * 0.75 : bases[0] + OT.size * 0.74;
      const blockW = Math.max(...titleL.map(L => L.width), kick ? kick.width : 0, sub ? sub.width : 0, src ? src.width * 0.8 : 0);
      const x = centre ? 960 : X;
      const yShift = centre ? 540 - 0.5 * (BOTTOM + top) : 0;   // (pro 'c' s více řádky: blok svisle na střed)

      // pořadí nájezdu: kicker → řádky titulku → podtitulek
      const items = [];
      if (kick) items.push({ m: lineMesh(kick, textMat(kick.tex, v3(COL.light, 1.05))), base: kickBase, a: 1 });
      titleL.forEach((L, i) => items.push({ m: lineMesh(L, textMat(L.tex, v3(COL.white, 1.0), v3(COL.light, 1.05)), align), base: bases[i], a: 1 }));
      if (sub) items.push({ m: lineMesh(sub, textMat(sub.tex, isSrc ? v3(COL.dim, 1.0) : v3(COL.white, 1.0), null, 0.9), align), base: subBase, a: isSrc ? 1 : 0.8 });
      if (src) items.push({ m: lineMesh(src, textMat(src.tex, v3(COL.dim, 1.0), null, 0.9), align), base: srcBase, a: 1 });
      for (const it of items) { it.base += yShift; it.m.position.set(x, it.base, 0); g.add(it.m); }

      // měkký tmavý přechod v rohu (pro 'c' kolem bloku)
      const scrim = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080).translate(960, 540, 0), scrimMat());
      scrim.renderOrder = 40; scrim.frustumCulled = false; g.add(scrim);
      const box = centre
        ? [x - blockW / 2 - 60, BOTTOM + yShift - 40, x + blockW / 2 + 60, top + yShift + 40]
        : [-800, -800, x + blockW * 0.82, top - 10];
      scrim.material.uniforms.uBox.value.set(...box);
      scrim.material.uniforms.uFeather.value = centre ? 320 : 460;
      return { cp, g, items, scrim };
    }).filter(Boolean);

    function updateCaption(c, t, master) {
      const { cp, g, items, scrim } = c;
      const vis = master > 0.001 && t >= cp.t0 && t <= cp.t1;
      g.visible = vis; if (!vis) return;
      const out = lineOut(t, cp);
      items.forEach((it, k) => {
        const e = lineIn(t, cp, k);
        it.m.material.uniforms.uAlpha.value = master * it.a * e * out;
        it.m.position.y = it.base - RISE * (1 - e);
      });
      const se = ease.inOutQuad(seg(t - cp.t0, 0, 0.6)) * out;
      scrim.material.uniforms.uAlpha.value = 0.7 * se * master;
    }

    return {
      group: root,
      update(p) {
        const t = p.t, master = clamp(p.captions ?? 1, 0, 1);
        for (const c of caps) (c.open ? updateOpening : updateCaption)(c, t, master);
        root.visible = master > 0.001;
      },
    };
  },
};
