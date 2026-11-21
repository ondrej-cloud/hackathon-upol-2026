# Olomouc 3D intro — module contract (READ FULLY BEFORE WRITING CODE)

You are building ONE module of a cinematic 40-second 3D title animation (first slide of a hackathon pitch).
Renderer: three.js r170 (WebGL2), custom GLSL, rendered offline frame-by-frame in headless Chrome on an RTX 4050 → MP4 1080p60.
A director (not you) composes all modules, the camera and the timeline. Your module must be a drop-in piece that obeys this contract exactly.

## 0. The story (so your visuals serve it)

Project **„Světlo na míru“** (Hackathon Olomouckého kraje 2026). Message, in 3 beats everybody must instantly understand:

1. **PROBLEM** – Olomouc lights its streets with 13 362 lamps. They burn the same whether a thousand cars pass or none (night 01:30: empty streets, lamps at 100 %).
2. **HOW** – (1) the city's traffic **sensors count cars** (167 sensors, 15-min data) → (2) a **mathematical model predicts traffic in every street**, hour by hour, weeks ahead, even where no sensor exists → (3) **every street gets its own dimming schedule** (norm ČSN CEN/TR 13201-1: 100 % → 75 % → 50 % when traffic drops; only main + collector streets are dimmed, local streets never).
3. **RESULT** – full power when traffic flows, dimmed when streets are quiet → **−30 % energy** on main and collector streets, no new hardware.

Timeline (seconds; may be retimed by the director — never hard-code these, react only to the params in §5):
`0–3.2` intro (darkness → swarm of data particles → point cloud of Olomouc) · `3.2–10.6` PROBLEM (scan wave materialises the city, night 01:30) · `10.6–15.4` step 1 DATA (evening rush hour, sensors ping) · `15.4–21.4` step 2 MODEL (hologram above the city) · `21.4–26.4` step 3 SCHEDULE (model projects schedules down to streets) · `26.4–34` RESULT (night time-lapse 18:30→06:30, lamps follow traffic) · `34–40` TITLE (dawn).

Look: night-time "digital twin" of the REAL city (OpenStreetMap geometry), deep blue-black, warm amber street light, cyan data accents, cinematic post (bloom, DOF, anamorphic streaks, film grain, motion blur). Premium, restrained, physically plausible — never cartoonish, never rainbow.

## 1. Hard rules

- Write ONLY the file(s) assigned to you (path given in your brief). Never edit `src/main.js`, `src/core/*`, `src/director.js`, `src/story.js`, `src/modules.js`, `tools/*`, `data/*`, other modules. Never run `npm install` (packages are fixed, see §9). Never touch anything outside `c:\hackathon-research\olomouc-3d-intro\`. Never read or modify `c:\hackathon-research\` parent folder contents.
- Temporary test images go to `out/test/<your-module>/…` only.
- **Determinism:** everything you draw must be a *pure function of the params `p`* (and `p.t`). No `Math.random()` at runtime-per-frame, no `Date.now()`, no `performance.now()`-driven animation, no state accumulated between frames, no dt integration. The renderer seeks to arbitrary times and renders 4 sub-frames per frame. Use `ctx.util.rng(seed)` for build-time randomness and GLSL hashes at runtime.
- `update(p, ctx)` must be cheap (uniform updates, a few matrix ops). All heavy work (geometry building) happens once in `create()`. Use merged `BufferGeometry` / `InstancedMesh` / instanced attributes — never thousands of `Mesh` objects. Budget for the whole frame is ~16 M triangles and ~150 draw calls; stay well inside your share (stated in your brief).
- No console errors or warnings from your module (shader compile errors are fatal). `shot.mjs` prints them — a clean log is part of "done".
- Code style: ES modules, plain JS, no build step. Comment the non-obvious parts briefly. Keep everything in your single file unless your brief says otherwise.

## 2. Coordinates, units, data

- Units = metres. **X = east, Y = up, Z = south** (north is −Z). Origin = Horní náměstí (49.5938 N, 17.2509 E). Ground is the plane y = 0 (Olomouc is flat).
- City extent ≈ ±3 300 m. Historic core ≈ ellipse centre (190, −80), semi-axes 680 × 400 m, rotated −0.44 rad (`city.oldTown`).
- Landmarks (`city.landmarks[key]` = `{x, z, pts:[x,z,…] footprint, obb:{cx,cz,angle,len,wid}, name}`): `column` Sloup Nejsvětější Trojice (−33, −14) · `townhall` radnice (38, −3) · `moric` kostel sv. Mořice (32, −149) · `michal` kostel sv. Michala (247, −2) · `snezna` P. Marie Sněžné (398, −205) · `cathedral` katedrála sv. Václava (843, −438).
- Data is loaded with `await ctx.load(name)` (shared, cached; never fetch yourself):

| name | content |
|---|---|
| `city` | `{origin, bounds:{minX,maxX,minZ,maxZ}, oldTown:{cx,cz,a,b,rot}, stats:{buildings,roads,roadKm,lamps,lampsByClass[8],trees,routes,sensors}, landmarks:{…}, fountains:[{n,x,z}], sensors:[{id,name,kind:'krizovatka'|'scitac'|'profil',x,z,dx,dz (unit road direction),cls,w (road width),autDen?}] (126 REAL sensor sites of the city), pois:[{n,x,z,k}]}` |
| `buildings` | array (18 082) of `{id, p:[x0,z0,x1,z1,…] outer ring (CCW in x,z i.e. shoelace Σ(x_i·z_{i+1}−x_{i+1}·z_i) > 0, not closed), holes?:[[…]], h (roof height m), mh? (min height, floating parts), lv (levels), t (0 house,1 apartments,2 commercial/public,3 industrial,4 religious,5 garage/shed,6 other), c:[cx,cz] centroid, a (area m²), hc (1 = historic core), nr:[roadClass, roadSeed] nearest lit road (class −1 = none), s (seed 0..1), n? (name), rs? (roof:shape tag), lm? (landmark key → this building is REPLACED by a hero model; generic buildings module must skip it)}` |
| `roads` | `{roads:[{id, c (class 0..7, see below), w (width m), p:[x,z,…] polyline, s (seed 0..1), l (length m), ow (oneway 1/0/−1), br (bridge 1/0), tu (tunnel 1/0), n? (name)}], plazas:[{id, p:[…] ring, holes:[[…]], n, k}] (pedestrian squares incl. Horní/Dolní náměstí), rails:[{k:'tram'|'rail', p:[…], br, tu}]}` |
| `nature` | `{water:{polys:[{n,k,p,holes,a}] (river Morava, Mlýnský potok, ponds), lines:[{k:'river'|'stream'|'canal', n, w, p}]}, green:[{k (park/forest/grass/…), n, p, holes, a}], trees:[[x, z, height, crownRadius, seed, isForest], …] (43 724)}` |
| `lamps` | array (12 455) of `[x, z, poleHeight, dirX, dirZ (unit vector from pole toward road centre), roadClass, roadSeed, type (0 road luminaire on mast with arm, 1 historic lantern 4.6 m)]` |
| `routes` | `{step: 5, routes:[{c (dominant road class), s (seed), v (speed m/s), l (length m), p:[x,z,…] points resampled every 5 m, already offset into the right-hand driving lane}]}` (1 050 routes, 2 083 km) |
| `project` | REAL project data: `{facts:{svitidel:13362, senzoru:167, profilu:90, modelu:5, usporaDataPct:30, usporaPlanPct:18, …}, sensors:[…], weekProfile:[168 values 0..1] (real median weekly traffic profile from 42 Olomouc sensor sites, Mon 00:00 first), sample:{name:'Železniční x Chválkovická', history:[[168]×3] previous weeks hourly counts, actual:[168] last week measured, predicted:[168] model ("typical day") prediction, medianHourlyErrorPct:5, weekStart}, streets:[{name, druh:'vysoká'|'střední'|'nízká', autDen, spicka, usporaPlan (%), usporaData (%), ztlumitOd (hour or null), naplnoOd (hour), x, z}] (80 real streets with their dimming schedule)}` — also available synchronously as `ctx.project` |

Road classes `c`/`cls`: 0 motorway/trunk · 1 primary (hlavní) · 2 secondary (hlavní II/III) · 3 tertiary (sběrná) · 4 residential (místní) · 5 service · 6 pedestrian · 7 footway/path/cycleway.

## 3. Module interface

```js
// src/modules/<name>.js
export default {
  name: '<name>',
  async create(ctx) {
    // build everything once; add to ctx.scene (3D world) or ctx.overlay.scene (2D HUD space)
    return { update(p, ctx) { /* set uniforms / transforms from params p */ } };
  },
};
```

`ctx` = `{ THREE, renderer, scene, camera, W, H (render px), G (global uniforms), C (constants + palette, src/core/constants.js), model (src/core/model.js JS functions), glsl:{GLSL_GLOBALS, GLSL_COMMON, GLSL_MODEL}, util (src/core/util.js: clamp, lerp, seg, smooth, sseg, remap, ease.*, kf, rng, hash1, stagger), text (src/core/textkit.js), overlay:{scene, camera, W:1920, H:1080}, load(name), has(moduleName), modules (instances of already-created modules), story (src/story.js STORY: all texts/captions/equations), project (data/project.json), quality, DEFAULT_P, DURATION }`.

READ these small files before coding: `src/core/glsl.js`, `src/core/model.js`, `src/core/constants.js`, `src/core/util.js`, `src/core/textkit.js`, `src/story.js`, `src/director.js`, `src/main.js`, and `src/modules/_proxy.js` (a minimal working example of a module using the shared shader chunks).

## 4. Shaders: globals, shared chunks, HDR

Every `ShaderMaterial`: `uniforms: { ...ctx.G, uMine: {value: …} }` (spread keeps the shared `{value}` objects — the director updates them once per frame), and prepend `${GLSL_GLOBALS}${GLSL_COMMON}${GLSL_MODEL}` to BOTH shaders that use them. (For `onBeforeCompile` patches of built-in materials do `Object.assign(shader.uniforms, ctx.G)`.) Use GLSL1-style syntax (`attribute/varying/texture2D/gl_FragColor`) — three converts it.

Global uniforms (see `glsl.js`): `uTime` s · `uSimHour` hour-of-week (Mon 00:00 = 0; e.g. 25.5 = Tue 01:30) · `uDaylight` 0 night…1 day (this film only uses 0…~0.5: night, dusk, dawn) · `uSunDir` · `uReveal`, `uRevealOrigin`, `uRevealWidth` (scan wave) · `uDim` 0 = all lamps 100 %, 1 = "Světlo na míru" · `uLampsOn` · `uTraffic` · `uTrafficClock` (seconds of car motion; runs faster during time-lapse — use it, not uTime, for vehicle positions) · `uCamPos` · `uResolution` · `uFogColor`, `uFogDensity`, `uFogHeight` · `uWeekTex`.

Shared GLSL functions:
- `hash11/12/13/22/33`, `vnoise(vec2)`, `vnoise3(vec3)`, `fbm(vec2)`, `remap`, `sat`, `PI`, `TAU`.
- **Reveal (scan wave):** `revealMask(xz)` → 0 not yet materialised … 1 fully there; `revealFront(xz)` → 0..1 peak exactly on the wave front. **Every world-space module must respect it**: nothing of the city is visible where `revealMask = 0` (discard / scale to zero / zero intensity), and things should "switch on" attractively as the front passes (cyan `C.COL.data` edge glow × `revealFront`, growth, flicker…). Before the wave starts `uReveal < 0` → everything hidden. Steady state `uReveal = 1e6`.
- **Fog:** opaque surfaces end with `col = applyFog(col, worldPos)`; additive/emissive ones multiply by `fogTransmit(worldPos)`. Always pass world position. This keeps depth cueing identical across modules.
- **Model (`GLSL_MODEL`)** — the single source of truth, identical JS twins in `ctx.model`:
  `weekProfile(hw)` real traffic curve 0..1 · `trafficIntensity(cls, seed, hw)` 0..1 share of capacity on a road · `peakClass(cls, seed)` 2 high / 1 medium / 0 low · `lampLevelRoad(cls, seed, hw)` norm level 1.0 / 0.75 / 0.5 · `lampNight(hw)` · `lampLevelNow(cls, seed)` (respects `uDim`) · `lampVis(level)` perceptual encoding (1 → 1, 0.75 → 0.53, 0.5 → 0.22) · **`lampBrightness(cls, seed)`** = the ONE function for anything lit by street lamps (luminaire, halo, ground pool, facade wash) · `windowLitProb(hw)`.
  JS-only helpers: `ctx.model.lampLevel(cls, seed, hw, dim)`, `fixedPlanLevel`, `sunAt(hw)`, `daylightAt(hw)`, `clockText(hw)`, `getWeekProfile()`, `DAY_NAMES`.

**Colour pipeline:** you render into a linear HDR half-float target. Write LINEAR HDR radiance to `gl_FragColor`; do NOT include tonemapping/colorspace chunks, do NOT gamma-correct. Post does bloom (threshold ≈ 1.0), ACES tone mapping, grade, grain. Reference intensities: unlit night facades 0.01–0.04 · lit windows 1–3 · lamp luminaire core 8–25 · lamp ground pool peak 0.25–0.6 · headlights 6–14, taillights 3–6 · hologram lines 1.5–4 · HUD text 1.0–1.6. Palette = `ctx.C.COL` (linear RGB triples): `data` cyan (measurements, sensors, scan), `light` amber (lamps, energy), `lightHot`, `gold` (monument floodlight), `model` violet (prediction — sparingly), `save` green (only for the savings figure), `headlight`, `taillight`. CSS equivalents for canvas text: `ctx.C.CSS`.

**Blending/depth conventions (mandatory):**

| layer | y / offset | material | renderOrder |
|---|---|---|---|
| sky dome | — | depthTest:false, depthWrite:false | −100 |
| ground base | y=0 | opaque | 0 |
| green, water | y≈0.03 | opaque or transparent, `polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1` | 1 |
| roads, plazas | y≈0.06 | same, factor/units −2 | 2 |
| road markings, rails | y≈0.09 | factor/units −3 | 3 |
| lamp ground light pools | y≈0.12 | additive, depthWrite:false | 5 |
| opaque 3D (buildings, landmarks, trees, poles, vehicles bodies) | — | opaque, depthWrite:true | 0 |
| glows: lamps 10 · traffic/trams 11 · sensors 12 · point cloud 13 · scan fx 14 · atmosphere 15 · holograms 16–18 | — | `transparent:true, blending:AdditiveBlending, depthWrite:false, depthTest:true` | as listed |

Set `mesh.frustumCulled = false` for anything whose vertices move in the vertex shader (or give it a correct bounding sphere). Camera: near 2 m, far 60 km, fov 20–55°, altitudes 12 m … 2 600 m; closest pass to geometry ≈ 40 m.

## 5. Params `p` (what `update(p)` receives) — all envelopes are 0..1 unless noted, and may hold ANY value at ANY time

`p.t` time s · `p.simHour` hour-of-week · `p.daylight` · `p.reveal` (m), `p.revealOrigin [x,z]`, `p.revealWidth` · `p.sky` (sky visibility; 0 in the black intro) · `p.assemble` 0 = data particles swirl as a galaxy/swarm, 1 = they have converged into the point cloud of the city · `p.cloud` point-cloud opacity · `p.lampsOn` · `p.dim` · `p.traffic` · `p.trafficClock` · `p.trails` (0 = cars as cars, 1 = long-exposure light trails for the time-lapse) · `p.sensors` (sensor markers + pings appear, staggered) · `p.beams` (data streams sensors → model core) · `p.holo` (hologram build), `p.holoHarm` (prediction surface gains detail), `p.holoForecast` (forecast weeks extend), `p.holoProject` (schedule is projected down onto the streets) · `p.panels` (floating equation/graph panels) · `p.hud` (frame + tag), `p.hudClock`, `p.hudGauges`, `p.hudGraph`, `p.steps` (visibility of the 3-step indicator) + `p.step` (0..3 progress: 0.x = step 1 entering, 1 = step 1 done/step 2 starts, … 3 = all done), `p.callouts` (real-street schedule callouts), `p.hudResult` · `p.captions` (master opacity for captions, normally 1) · `p.title` (title card build 0..1) · camera `p.cam = {pos:[x,y,z], target:[x,y,z], fov, roll}` · post: `p.focusDist` (m), `p.aperture`, `p.exposure`, `p.bloom`, `p.flash`, `p.glitch`, `p.grain`, `p.ca`, `p.vignette`, `p.anamorphic`, `p.fade` (1 = visible, 0 = black), `p.letterbox` · `p.fogDensity`, `p.fogHeight`.

An element whose envelope is 0 must cost nothing visible (set `visible = false`). Envelopes go 0→1 for the entrance and may return 1→0 for the exit — design both directions to look intentional. Use `ctx.util.stagger(p, i, n)` for cascades.

## 6. Overlay / HUD space (only for hud, captions, title)

`ctx.overlay.scene` is rendered after depth-of-field with an orthographic camera: design space **1920 × 1080, origin bottom-left, +y up** (so "40 px from the top" = y 1040). It gets bloom, slight chromatic aberration and grain from post. Keep a safe margin of 64 px. Typography via `ctx.text` (`textMesh(THREE, 'text', {font, weight, size, color, letterSpacing, align, anchor:[ax,ay], intensity})` → Mesh sized in design px; see `textkit.js`). Fonts (Czech diacritics fully supported): **'Space Grotesk'** (headlines), **'Inter'** (body), **'JetBrains Mono'** (numbers, labels, HUD), 'Sora'. All visible text is CZECH; copy comes from `ctx.story` (never invent claims or numbers; never use the word „zhasnout“ — lamps are dimmed, „ztlumeny“). Regenerating a canvas texture is allowed when a displayed string changes (clock, counters) but must be a pure function of `p`.

## 7. Testing — mandatory before you finish

Render stills on the real GPU (takes ~5–10 s):

```
cd c:\hackathon-research\olomouc-3d-intro
node tools/shot.mjs --q "solo=<your-module>,_proxy&director=0&cam=-950,520,1350,120,30,-120,38&p=simHour:25.5" --t 3 --out out/test/<your-module>/a.png
node tools/shot.mjs --q "solo=<your-module>,_proxy&director=0&p=reveal:700" --t 1,2,3,4 --sheet --out out/test/<your-module>/sheet.png
```

- `solo=` comma list of modules to load (`_proxy` = cheap stand-in city: boxes, road lines, lamp dots; each of its parts disables itself when the real module `buildings` / `ground` / `streetlights` is loaded). You may add other real modules if their files already exist (they appear over time; if one errors, drop it from your list).
- `director=0` = static default params (steady city, Mon 18:30, everything revealed) + your `p=` overrides `key:value,key:value`. `cam=px,py,pz,tx,ty,tz,fov`. `--t` = time(s) in seconds, `--sheet` = one contact-sheet image, `--w/--h` (default 1280×720), `--sub 4` = 4 sub-frames (AA + motion blur), `--verbose`.
- Useful cameras: aerial `-950,520,1350,120,30,-120,38` · low over the square `-260,95,330,10,40,-10,40` · street level `-120,14,60,40,18,-10,50` · top-down `100,2600,200,100,0,0,40` · looking east (dawn) `-1500,380,300,400,60,-200,30` · hologram `-1700,700,1500,150,420,-80,35`.
- Useful times: `simHour:25.5` Tue 01:30 dead of night · `simHour:17` Mon 17:00 rush hour at dusk · `simHour:21` evening · `simHour:30.4` Tue 06:24 dawn. Test `dim:0` vs `dim:1`, `reveal:300/900/1e6`, and every envelope you consume at 0, 0.3, 0.7, 1.
- LOOK at the PNGs with the Read tool and iterate until it is genuinely beautiful and bug-free from near AND far. Check the shot log: zero page errors/warnings from your module, sane triangle/draw-call counts, frame time.

## 8. Definition of done

Your file exists at the assigned path, loads without errors, respects reveal + fog + HDR + layering conventions, reacts correctly to every param in your brief, is deterministic, and you have looked at stills from at least 3 cameras / param states. Your final answer (plain text, ≤ 25 lines): what you built, params consumed, exported extras (if any), tri/draw-call cost, known limitations, and the 2–3 best `shot.mjs` commands to see it.

## 9. Installed packages (import by bare name; nothing else is available)

Browser (importmap): `three` (r170; addons via `three/addons/...`; `THREE.ShapeUtils.triangulateShape` and `THREE.Earcut` are built in), `postprocessing` (pmndrs 6.36), `n8ao`, `earcut` (default export), `delaunator`, `simplex-noise`, `opentype.js`. Node only: `clipper-lib`, `mathjax-full` (Node only), `sharp` (Node only), `puppeteer-core` (Node only). Python 3.12 and ffmpeg are on PATH (for the audio task only).
