// HUD – jen prosté hodiny vpravo nahoře (styl prezentace: žádné rámečky, jedno písmo, jen typografie).
// Obálka p.hudClock (0..1): prolnutí + výjezd o 10 px. Ostatní obálky HUD (p.hud, p.hudGauges, p.hudGraph,
// p.steps, p.step) se záměrně ignorují – modul nekreslí nic jiného.
// Dva řádky zarovnané vpravo: den v týdnu (řez 500, ~30 px, tlumená šedá) a čas „H:MM“ (řez 700, ~96 px).
// Číslice mají pevné sloty (šířka nejširší číslice) → čas při časosběru „neposkakuje“.
// Čitelnost: jen měkký rozmazaný tmavý přechod bez viditelného okraje + jemný stín písma.
// Canvas se překreslí jen při změně zobrazené minuty nebo dne (čistá funkce p.simHour).

const S = 2;                       // nadvzorkování canvasu
const RIGHT = 1770, TOP = 1080 - 96;
const CW = 760, CH = 380;          // canvas v design px (velkorysý kvůli měkkému podkladu)
const BX = 590, BY = 120;          // pravý horní roh obsahu uvnitř canvasu
const DAY_SIZE = 30, TIME_SIZE = 96;
const DAY_BASE = 25;               // účaří dne (od horního okraje obsahu)
const TIME_BASE = DAY_BASE + 20 + Math.round(TIME_SIZE * 0.72);   // účaří času

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;
// míchání dvou #rrggbb barev
function mixHex(a, b, f) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - f) + ((pb >> s) & 255) * f);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export default {
  name: 'hud',
  async create(ctx) {
    const { THREE, model, C } = ctx;
    const CSS = C.CSS;
    const FONT = (ctx.text && ctx.text.FONTS && ctx.text.FONTS.ui) || 'Deck UI';
    const DAYS = model.DAY_NAMES_LONG || ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
    const dayCol = mixHex(CSS.dim, CSS.white, 0.4);     // tlumená šedá, o kousek světlejší (čitelnost nad městem)

    const group = new THREE.Group(); group.name = 'hud'; ctx.overlay.scene.add(group);

    const cv = document.createElement('canvas'); cv.width = CW * S; cv.height = CH * S;
    const g = cv.getContext('2d');
    const setFont = (size, weight, ls) => {
      g.font = `${weight} ${size}px "${FONT}"`;
      if ('letterSpacing' in g) g.letterSpacing = (ls * size).toFixed(2) + 'px';
    };

    // pevné sloty: šířka nejširší číslice; dvojtečka má vlastní užší slot. Prostrkání −0.02em se přičítá ke slotu.
    setFont(TIME_SIZE, 700, 0);
    const LS = -0.02 * TIME_SIZE;
    let digitW = 0;
    for (let d = 0; d <= 9; d++) digitW = Math.max(digitW, g.measureText(String(d)).width);
    const DIGIT = digitW + LS;
    const COLON = g.measureText(':').width + LS + TIME_SIZE * 0.04;

    // měkký tmavý podklad: eliptický radiální přechod s plynulým (gaussovským) doběhem do nulové alfy uvnitř canvasu
    function scrim(cx, cy, rx, ry, a) {
      g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      for (let i = 0; i <= 16; i++) {
        const r = i / 16;
        const v = a * Math.exp(-3.2 * r * r) * (1 - r * r) * (1 - r * r);
        gr.addColorStop(r, `rgba(3,5,9,${v.toFixed(4)})`);
      }
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function draw(dayIndex, hh, mm) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(S, 0, 0, S, 0, 0);
      const chars = `${hh}:${String(mm).padStart(2, '0')}`.split('');
      const widths = chars.map((c) => (c === ':' ? COLON : DIGIT));
      const total = widths.reduce((s, w) => s + w, 0);
      // podklad – střed za číslicemi, sahá i za den
      scrim(BX - total * 0.5 - 10, BY + TIME_BASE - 62, total * 0.5 + 250, 175, 0.72);

      g.textBaseline = 'alphabetic';
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 14 * S; g.shadowOffsetY = 2 * S;
      // den v týdnu
      setFont(DAY_SIZE, 500, -0.012);
      g.textAlign = 'right'; g.fillStyle = dayCol;
      // letterSpacing přidává mezeru i za poslední znak → u zarovnání vpravo kompenzovat
      g.fillText(DAYS[dayIndex], BX - 0.012 * DAY_SIZE, BY + DAY_BASE);
      // čas: každý znak vystředěný ve svém slotu
      setFont(TIME_SIZE, 700, 0);
      g.textAlign = 'center'; g.fillStyle = CSS.title;
      let x = BX - total;
      chars.forEach((c, i) => { g.fillText(c, x + widths[i] / 2, BY + TIME_BASE); x += widths[i]; });
      g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0; g.shadowOffsetY = 0;
      tex.needsUpdate = true;
    }

    // textura s premultiplikovanou alfou; shader: přesný převod sRGB → lineární HDR (tmavý podklad tak funguje jako "over")
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.NoColorSpace; tex.premultiplyAlpha = true;
    tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex }, uK: { value: 1.15 }, uO: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uK, uO; varying vec2 vUv;
        vec3 s2l(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
        void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < 0.002) discard;
          vec3 c = s2l(clamp(t.rgb / t.a, 0.0, 1.0)) * t.a;
          gl_FragColor = vec4(c * uK * uO, t.a * uO); }`,
      transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    const geo = new THREE.PlaneGeometry(CW, CH);
    // pravý horní roh obsahu (BX, BY v canvasu, y dolů) → (RIGHT, TOP) v overlay prostoru (y nahoru)
    geo.translate(RIGHT - BX + CW / 2, TOP + BY - CH / 2, 0);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 50; mesh.visible = false;
    group.add(mesh);

    let key = null;
    function update(p) {
      const e = clamp(p.hudClock ?? 0);
      mesh.visible = e > 0.001;
      if (!mesh.visible) return;
      const f = sm(e);
      mat.uniforms.uO.value = f;
      mesh.position.y = -10 * (1 - f);
      // zobrazený den a minuta (clockText zaokrouhluje dolů na minutu)
      const h = mod(p.simHour ?? 0, 168);
      const ct = model.clockText(h);
      const k = `${ct.dayIndex}|${ct.hh}|${ct.mm}`;
      if (k !== key) { key = k; draw(ct.dayIndex, ct.hh, ct.mm); }
    }

    return { group, update };
  },
};
