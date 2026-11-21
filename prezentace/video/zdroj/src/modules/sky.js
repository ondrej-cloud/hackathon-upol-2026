// Obloha pro úvod „Světlo na míru“: noc = tmavě modrá (nikdy černá ani fialová), pár měkkých hvězd,
// slabá teplá záře města u obzoru; soumrak/úsvit = klidná modrá hodinka s úzkým teplým pásem;
// den = světlé klidné zatažené nebe (nejsvětlejší obraz filmu, nikdy čistě bílé ani sytě modré).
// Jedna kamerou vystředěná koule, jeden draw call. Vše čistá funkce uniformů (žádný stav, žádné blikání).
//
// POZOR (pro režiséra): update() tohoto modulu po applyGlobals() přepíše G.uFogColor barvou obzoru
// z téže palety, aby mlha, odrazy v autech/oknech a obloha měly jednu a tutéž modrou. Sky je první modul
// v pořadí, takže to platí pro celý snímek. Je to čistá funkce p.daylight + p.simHour (deterministické).

// Paleta (lineární HDR před expozicí; post dělá /0.6 + ACES).
//   [zenit, obzor]
const PAL = {
  night: [[0.0030, 0.0062, 0.0190], [0.0085, 0.0160, 0.0400]],
  blue:  [[0.0100, 0.0190, 0.0500], [0.0350, 0.0510, 0.0880]],   // modrá hodinka (dl ≈ 0.3)
  day:   [[0.205, 0.240, 0.290], [0.300, 0.318, 0.340]],          // světlé zatažené nebe
};
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// míchání v logaritmu jasu → změna jasu je vnímaná jako rovnoměrná (žádný skok na konci svítání)
const mix3 = (a, b, t) => [0, 1, 2].map(i => Math.exp(Math.log(a[i]) + (Math.log(b[i]) - Math.log(a[i])) * t));
/** barva [zenit, obzor] pro denní světlo dl (0 noc … 1 den) a výšku slunce sinEl – sdílí JS i GLSL (stejné konstanty) */
function palette(dl, sinEl) {
  const a = sstep(0.0, 0.32, dl), b = sstep(0.22, 1.0, dl);
  let z = mix3(PAL.night[0], PAL.blue[0], a), h = mix3(PAL.night[1], PAL.blue[1], a);
  z = mix3(z, PAL.day[0], b); h = mix3(h, PAL.day[1], b);
  const k = 0.86 + 0.14 * sstep(0.0, 0.33, sinEl) * b + (1 - b) * 0.14;   // slunce jen jemně zesvětlí den
  return [z.map(v => v * k), h.map(v => v * k)];
}
/** Denní světlo pro oblohu: když p.daylight není vnucené režisérem, rozprostře se přechod noc→den
 *  přes výšku slunce −18°…+12° (≈ 3,5 h místo 2 h) → při časosběru 12 h / 8 s žádná změna jasu rychlejší než ~1 s. */
function skyDaylight(p, model) {
  const auto = model.daylightAt(p.simHour);
  if (Math.abs((p.daylight ?? auto) - auto) > 1e-4) return Math.min(1, Math.max(0, p.daylight));
  return sstep(-18, 12, model.sunAt(p.simHour).elevation);
}
const glv = (c) => `vec3(${c.map(v => v.toFixed(5)).join(', ')})`;

export default {
  name: 'sky',
  async create(ctx) {
    const { THREE, G, glsl } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const R = 20000;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...G, uSky: { value: 1 }, uSkyDl: { value: 0 } },
      side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: false,
      vertexShader: `${head}
        varying vec3 vDir;
        void main(){ vDir = position; vec4 wp = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `${head}
        varying vec3 vDir;
        uniform float uSky;
        uniform float uSkyDl;   // denní světlo oblohy (širší přechod než uDaylight, viz skyDaylight v JS)

        vec3 lmix(vec3 x, vec3 y, float t){ return exp(mix(log(x), log(y), t)); }   // shodné s mix3() v JS
        // Hvězdy: 3D buňky na jednotkové kouli, jen několik jasnějších, měkké gaussovky, žádné třpytění.
        vec3 starLayer(vec3 d, float K, float prob, float pw){
          vec3 p = d * K; vec3 id = floor(p); vec3 h = hash33(id + 7.31);
          if (hash13(id + 3.7) > prob) return vec3(0.0);
          vec3 sp = id + 0.2 + 0.6 * h;
          float dist = length(p - sp);
          float sig = clamp(0.9 * pw * K, 0.035, 0.09);            // min. ~1.5 px → žádné subpixelové blikání
          float mag = hash13(id + 11.9);
          float b = 0.05 + 0.9 * pow(mag, 6.0);
          float s = exp(-dist * dist / (2.0 * sig * sig)) * (1.0 - smoothstep(0.2, 0.3, dist));
          return mix(vec3(0.80, 0.88, 1.0), vec3(1.0, 0.93, 0.84), h.z) * b * s;
        }

        void main(){
          vec3 d = normalize(vDir);
          float e = d.y, ec = max(e, 0.0);
          float dl = uSkyDl;
          float sinEl = uSunDir.y;
          float a = smoothstep(0.0, 0.32, dl), b = smoothstep(0.22, 1.0, dl);
          vec3 zen = lmix(lmix(${glv(PAL.night[0])}, ${glv(PAL.blue[0])}, a), ${glv(PAL.day[0])}, b);
          vec3 hor = lmix(lmix(${glv(PAL.night[1])}, ${glv(PAL.blue[1])}, a), ${glv(PAL.day[1])}, b);
          float k = 0.86 + 0.14 * smoothstep(0.0, 0.33, sinEl) * b + (1.0 - b) * 0.14;
          zen *= k; hor *= k;

          // --- gradient obzor → zenit (obzor == G.uFogColor, nastavuje update níže) ---
          float g = pow(ec, 0.45);
          vec3 col = mix(hor, zen, smoothstep(0.0, 1.0, g));
          if (e < 0.0) col = hor * (1.0 - 0.25 * smoothstep(0.0, -0.3, e));   // pod obzorem (zřídka vidět)

          // --- slunce za mraky: přes den jen široké jemné zesvětlení na jeho straně ---
          vec2 sh = normalize(uSunDir.xz + 1e-5), dh = normalize(d.xz + 1e-5);
          float ca = dot(dh, sh);
          float side = pow(max(0.5 + 0.5 * ca, 0.0), 2.0);
          float sunDisc = pow(max(dot(d, normalize(uSunDir)), 0.0), 6.0);
          col += vec3(0.060, 0.055, 0.046) * (0.5 * side * exp(-ec / 0.35) + sunDisc) * b * smoothstep(-0.02, 0.15, sinEl);

          // --- modrá hodinka: úzký zdrženlivý teplý pás u obzoru na straně slunce (žádná růžová/fialová) ---
          float twi = smoothstep(0.03, 0.25, dl) * (1.0 - smoothstep(0.55, 0.9, dl));
          float band = exp(-ec / 0.055) * (0.25 + 0.75 * side);
          vec3 warmB = vec3(0.115, 0.068, 0.030);
          col = mix(col, col * 0.4 + warmB, clamp(band * twi * 0.75, 0.0, 1.0));

          // --- teplá záře města u obzoru (noc): mícháno, ne sčítáno → nedá fialovou ---
          float lp = uLampsOn * lampNight(uSimHour) * smoothstep(0.0, 1500.0, uReveal) * (1.0 - b);
          float az = atan(d.z, d.x);
          float patch_ = 0.75 + 0.5 * fbm(vec2(az * 2.5, 1.7));
          float glow = lp * patch_ * (0.55 * exp(-ec / 0.035) + 0.18 * exp(-ec / 0.12));
          col = mix(col, vec3(0.034, 0.026, 0.020), clamp(glow * 0.55, 0.0, 0.7));

          // --- jemné vysoké mraky: noc = o chlup světlejší modrošedé (nasvícené městem), den = měkká struktura zatažení ---
          vec2 cu = d.xz / (ec + 0.12) * 0.9 + vec2(uTime * 0.0025, uTime * 0.0010);
          float cn = fbm(cu * vec2(1.0, 1.8) + 3.0);
          float cl = smoothstep(0.45, 0.80, cn) * smoothstep(0.02, 0.18, e) * (1.0 - smoothstep(0.55, 0.95, e));
          vec3 cloudN = hor * 0.55 + vec3(0.004, 0.0045, 0.006) + vec3(0.010, 0.0075, 0.005) * lp;
          col = mix(col, max(col, cloudN), cl * 0.6 * (1.0 - b));
          col *= 1.0 + (cn - 0.5) * 0.12 * b * smoothstep(0.0, 0.2, e);   // den: velmi jemné kresby oblačnosti

          // --- hvězdy (jen v noci, pár měkkých) ---
          float pw = length(fwidth(d));
          vec3 st = starLayer(d, 55.0, 0.06, pw);
          float sFade = smoothstep(0.06, 0.30, e) * (1.0 - smoothstep(0.03, 0.22, dl)) * (1.0 - 0.8 * cl);
          col += st * 0.11 * sFade;

          // --- dither proti pruhování v tmavém gradientu ---
          float nz = hash12(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0) + hash12(gl_FragCoord.yx * 1.37 + 5.1) - 1.0;
          col += nz * col * 0.03;
          gl_FragColor = vec4(max(col, 0.0) * uSky, 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 48), mat);
    mesh.frustumCulled = false; mesh.renderOrder = -100; mesh.name = 'sky';
    ctx.scene.add(mesh);
    return {
      mesh,
      update(p, c) {
        const s = p.sky === undefined ? 1 : p.sky;
        mesh.visible = s > 0.001;
        mat.uniforms.uSky.value = s;
        mesh.position.copy(c.camera.position);
        // mlha = obzor oblohy (jedna modrá pro celý obraz) – viz poznámka nahoře
        const dl = skyDaylight(p, c.model);
        mat.uniforms.uSkyDl.value = dl;
        const hor = palette(dl, G.uSunDir.value.y)[1];
        G.uFogColor.value.setRGB(hor[0], hor[1], hor[2]);
      },
    };
  },
};
