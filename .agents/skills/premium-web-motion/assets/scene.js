/* scene.js — a 3D stage that behaves like part of a web page. ES module; needs `three`.

   const stage = await createStage({
     canvas, track,                    // track: the tall element whose scroll drives the camera (0..1)
     shots: [{ at: 0, pos: [x,y,z], look: [x,y,z], fov: 32, tall: { pos, look, fov } }, ...],   // `tall` = portrait screens
     sway: [0.05, 0.03],               // metres the camera leans with the pointer
     build: async ({ THREE, scene, stage }) => ({ update(state) {} }),   // state: { p, dt, time, pointer }
   });
   Returns null when 3D cannot run: keep a poster image in the HTML and style html.no-3d.

   It renders only when something changes, stops off screen and in hidden tabs, lowers resolution if frames
   run long, cuts between shots instead of flying under reduced motion, and never touches scrolling. */
import * as THREE from 'three';

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const V = (a) => new THREE.Vector3(...a);

export async function createStage({ canvas, track, shots, build, sway = [0.05, 0.03], exposure = 1, toneMapping = THREE.AgXToneMapping, maxDpr = 2, background = null, near = 0.02, far = 60 }) {
  const root = document.documentElement;
  let renderer;
  try {
    if (navigator.connection && navigator.connection.saveData) throw 0;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !background, powerPreference: 'high-performance' });
  } catch { root.classList.add('no-3d'); return null; }
  renderer.toneMapping = toneMapping; renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene(); if (background) scene.background = new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(35, 1, near, far);
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
  const s = { p: 0, target: 0, dt: 0, time: 0, pointer: new THREE.Vector2(), aim: new THREE.Vector2() };
  let dpr = Math.min(devicePixelRatio || 1, matchMedia('(max-width: 799px)').matches ? Math.min(maxDpr, 1.75) : maxDpr);
  let api = {}, visible = true, busy = false, again = false, awakeUntil = 0, raf = 0, last = 0, slow = 0, dead = false, W = 1, H = 1;
  const zone = track || canvas, anchors = [], picks = [], off = [], restored = [], near3d = [];
  // without a CSS size a canvas grows with its own pixels, for ever
  if (getComputedStyle(canvas).position === 'static') { canvas.style.width = '100%'; canvas.style.height = '100%'; } canvas.style.display = 'block';
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };

  function size() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, canvas.clientWidth || r.width); H = Math.max(1, canvas.clientHeight || r.height);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; wake();
  }
  // Camera path: smooth through the shots, easing in and out of each so every shot has a moment of rest.
  const pick = (sh) => (camera.aspect < 0.85 && sh.tall ? { ...sh, ...sh.tall } : sh);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), right = new THREE.Vector3();
  function frameCamera() {
    const list = shots.map(pick); let i = 0; while (i < list.length - 2 && s.p > list[i + 1].at) i++;
    const A = list[i], B = list[i + 1] || A; let t = B.at - A.at < 1e-6 ? 0 : THREE.MathUtils.clamp((s.p - A.at) / (B.at - A.at), 0, 1);
    t = calm.matches ? Math.round(t) : t * t * t * (t * (6 * t - 15) + 10);
    a.copy(V(A.pos)).lerp(V(B.pos), t); b.copy(V(A.look)).lerp(V(B.look), t);
    // straight lines cut corners: bow the path so the camera keeps its distance from what it looks at
    const dA = V(A.pos).distanceTo(V(A.look)), dB = V(B.pos).distanceTo(V(B.look)), want = THREE.MathUtils.lerp(dA, dB, t), dir = a.clone().sub(b);
    a.copy(b).add(dir.setLength(want));
    camera.position.copy(a); camera.lookAt(b); camera.fov = THREE.MathUtils.lerp(A.fov || 35, B.fov || 35, t);
    right.setFromMatrixColumn(camera.matrix, 0); camera.position.addScaledVector(right, s.pointer.x * sway[0]); camera.position.y += s.pointer.y * sway[1];
    camera.lookAt(b); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const v = new THREE.Vector3();
  function placeAnchors() {
    for (const n of anchors) {
      n.at(v); v.project(camera); const inside = v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98;
      n.el.style.transform = `translate3d(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px, 0)`;
      n.el.classList.toggle('is-out', !inside);
    }
  }
  function draw() { frameCamera(); api.update && api.update(s); placeAnchors(); renderer.render(scene, camera); }
  function loop(now) {
    raf = 0; if (dead || !visible || document.hidden) return;
    busy = true; const gap = last ? now - last : 16; last = now; s.dt = Math.min(gap / 1000, 0.05); s.time += s.dt;
    try {
    measure(); s.p = calm.matches ? s.target : damp(s.p, s.target, 7, s.dt);
    s.pointer.x = damp(s.pointer.x, s.aim.x, 4, s.dt); s.pointer.y = damp(s.pointer.y, s.aim.y, 4, s.dt);
    draw();
    // Sustained slow frames: trade sharpness for smoothness, in steps, never below 1x.
    slow = gap > 40 && gap < 1500 ? slow + (gap > 150 ? 6 : 1) : Math.max(0, slow - 2);
    if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); slow = 0; size(); }
    const moving = Math.abs(s.p - s.target) > 1e-4 || s.pointer.distanceTo(s.aim) > 1e-3;
    if (moving || again || performance.now() < awakeUntil) raf = raf || requestAnimationFrame(loop); else last = 0;
    } finally { busy = again = false; } // an error in update() must not leave the stage asleep for good
  }
  function wake(ms = 0) { awakeUntil = Math.max(awakeUntil, performance.now() + ms); if (busy) again = true; else if (!raf && !dead) raf = requestAnimationFrame(loop); } // from inside a frame, only extend: never start a second loop
  function measure() { if (!track) return; const r = track.getBoundingClientRect(), len = r.height - innerHeight; s.target = len > 0 ? THREE.MathUtils.clamp(-r.top / len, 0, 1) : 0; }

  const ray = new THREE.Raycaster(), m = new THREE.Vector2();
  const aimAt = (e) => { const r = canvas.getBoundingClientRect(); m.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); ray.setFromCamera(m, camera); return ray; };
  const hitAt = (e) => { aimAt(e); let best = null, near = Infinity; for (const k of picks) { if (k.enabled && !k.enabled()) continue; const h = ray.intersectObject(k.object, true)[0]; if (h && h.distance < near) { near = h.distance; best = k; k.point = h.point; } } return best; };

  const stage = {
    THREE, scene, camera, renderer, state: s, wake,
    /* Keep a DOM element pinned to a point in the scene. `at`: Object3D or (vec) => void. */
    anchor(el, at) { anchors.push({ el, at: typeof at === 'function' ? at : (o) => at.getWorldPosition(o) }); wake(); },
    /* Pointer interaction with an object: { click(), drag(dx, dy), hover(bool) }. Always offer the same action as a DOM control too.
       Horizontal drags are ours, vertical ones still scroll the page (touch-action: pan-y).
       For things carried in any direction use { free: true, down(point), move(ray), up() } instead of drag.
       label: words for the cursor companion ("Pick up"); cursor: any CSS cursor. */
    pick(object, h) { picks.push({ object, ...h }); zone.style.touchAction = 'pan-y pinch-zoom'; },
    /* fn(ray, event) for every mouse move over the page while the stage is on screen: air, light and cloth react to passing. */
    onPointer(fn) { near3d.push(fn); },
    snapshot(w = 1200) { draw(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round((w * H) / W); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c; },
    jump(p) { if (p !== undefined) s.target = p; else measure(); s.p = s.target; draw(); },
    /* Run when the graphics card comes back after being lost, e.g. onRestore(reflect.reset). */
    onRestore(f) { restored.push(f); },
    dispose() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); off.forEach((f) => f());
      scene.traverse((o) => { o.geometry && o.geometry.dispose(); [].concat(o.material || []).forEach((x) => { Object.values(x).forEach((t) => t && t.isTexture && t.dispose()); (x.textures || []).forEach((t) => t.dispose()); x.dispose(); }); });
      if (scene.environment) scene.environment.dispose(); api.dispose && api.dispose(); renderer.dispose(); renderer.forceContextLoss(); root.classList.remove('has-3d', 'no-3d');
    },
  };
  // Copy in front of the scene must not block it: the whole track listens, and only real controls keep their own clicks.
  const taken = (e) => e.target.closest && e.target.closest('a, button, input, select, textarea, label, summary, [role=button]');
  let held = null, hot = null, moved = 0, x0 = 0, y0 = 0;
  const look = (h, down) => { zone.style.cursor = !h ? '' : h.free ? (down ? 'grabbing' : 'grab') : h.cursor || (h.drag ? 'ew-resize' : 'pointer'); if (h && h.label && !down) zone.dataset.cursor = h.label; else delete zone.dataset.cursor; };
  // A finger on a thing that can be carried carries it; anywhere else it scrolls the page.
  on(zone, 'touchstart', (e) => { if (e.touches.length === 1 && !taken(e)) { const h = hitAt(e.touches[0]); if (h && h.free) e.preventDefault(); } }, { passive: false });
  on(zone, 'pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || taken(e)) return; held = hitAt(e); moved = 0; x0 = e.clientX; y0 = e.clientY; if (!held) return;
    if (held.free || (held.drag && e.pointerType !== 'touch')) zone.setPointerCapture(e.pointerId);
    if (held.free) { held.down(held.point.clone()); look(held, true); wake(400); }
  });
  on(zone, 'mousedown', (e) => { if (held) e.preventDefault(); }); // no text selection while holding something
  const letGo = () => { if (held && held.free) { held.up(); look(null); hot = null; wake(900); } held = null; };
  on(zone, 'pointermove', (e) => {
    if (held) { const dx = e.clientX - x0, dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (held.free) { held.move(aimAt(e)); wake(400); } else if (held.drag && moved > 5) { held.drag(dx, dy); wake(400); } return; }
    if (!fine.matches) return; const h = taken(e) ? null : hitAt(e); if (h !== hot) { hot && hot.hover && hot.hover(false); hot = h; hot && hot.hover && hot.hover(true); look(h); wake(500); }
  });
  on(zone, 'pointerup', () => { if (held && moved <= 5 && held.click) { held.click(); wake(900); } letGo(); });
  on(zone, 'pointerleave', () => { if (hot && !held) { hot.hover && hot.hover(false); hot = null; look(null); wake(500); } });
  on(zone, 'pointercancel', letGo);
  on(window, 'pointermove', (e) => { if (!fine.matches || calm.matches) return; if (visible && !held && near3d.length) { aimAt(e); near3d.forEach((f) => f(ray, e)); } s.aim.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); if (visible) wake(); }, { passive: true });
  on(window, 'scroll', () => visible && wake(), { passive: true });
  on(document, 'visibilitychange', () => { last = 0; wake(); });
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); root.classList.add('no-3d'); });
  on(canvas, 'webglcontextrestored', () => { root.classList.remove('no-3d'); restored.forEach((f) => f()); size(); });
  const io = new IntersectionObserver((list) => { const e = list[list.length - 1]; visible = e.isIntersecting; last = 0; if (visible) wake(); }, { rootMargin: '10%' }); io.observe(canvas); off.push(() => io.disconnect());
  const ro = new ResizeObserver(size); ro.observe(canvas); off.push(() => ro.disconnect());

  size(); measure(); s.p = s.target;
  try { api = (await build({ THREE, scene, camera, renderer, stage })) || {}; } catch (err) { console.error(err); stage.dispose(); root.classList.add('no-3d'); return null; }
  if (dead) return null; // disposed while loading
  if (renderer.compileAsync) { frameCamera(); await renderer.compileAsync(scene, camera).catch(() => {}); }
  if (dead) return null;
  draw(); root.classList.add('has-3d'); wake(300);
  return stage;
}

// Shadows without shadow maps: each thing is an ellipsoid between the point and a round light. Penumbras widen with distance, as they do in life.
const SHADE = (n, l) => `
uniform vec3 sC[${n}], sR[${n}], sL[${l}]; uniform float sS[${l}];
float thrown(vec3 L, float size) {
  float lit = 1.0;
  for (int i = 0; i < ${n}; i++) {
    vec3 p = (vP - sC[i]) / sR[i], d = normalize((L - sC[i]) / sR[i] - p); float along = dot(-p, d); if (along <= 0.0) continue;
    float miss = sqrt(max(dot(p, p) - along * along, 0.0)), far = distance(vP, sC[i]), soft = size * far / max(distance(L, vP) - far, 0.02) / ((sR[i].x + sR[i].y) * 0.5);
    lit *= mix(1.0, smoothstep(1.0 - soft - 0.12, 1.0 + soft, miss), smoothstep(0.0, 0.35, along));
  } return lit; }
float contact() {
  float lit = 1.0;
  for (int i = 0; i < ${n}; i++) { vec3 q = vP - (sC[i] - vec3(0.0, sR[i].y, 0.0)); float high = max(-q.y, 0.0); 
    lit *= 1.0 - 0.62 * exp(-high * 38.0) * (1.0 - smoothstep(0.82, 1.32 + high * 12.0, length(q.xz / sR[i].xz))) * step(-0.004, sC[i].y - sR[i].y - vP.y + 0.003); }
  return lit; }`;

/* Baked light you can still mix. Light adds up, so bake each source on its own ("dusk", "lamp"), then blend live:
     const m = bakedMaterial({ color, lights: [dusk, lamp], range: [2, 6], roughness: .5 });
     m.weights[1].setScalar(0.7)            // a THREE.Color per light: brightness and tint
   color and lights are textures (sRGB, flipY = false) that share the mesh's uv. Light maps are stored as the square root of light / range, as bake.py writes them.
   Reflections (envMap) and highlights from real lights still work on top.
   shade: { items, from: [{ at: Vector3, size }, ...] }   soft shadows of movable things on baked surfaces, one source per light.
       items = [{ c: Vector3 centre, r: Vector3 half sizes }, ...] and may be changed every frame. size = radius of the source in metres.
   bend: { uniforms, glsl }   moves vertices: glsl may change `transformed` and set `float bLit` (1 = unchanged brightness). See touch.js. */
export function bakedMaterial({ color, lights, range, shade = null, bend = null, roughness = 0.6, envMapIntensity = 1, side = THREE.FrontSide }) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness, metalness: 0, envMapIntensity, side, dithering: true });
  const weights = lights.map(() => new THREE.Color(1, 1, 1));
  mat.weights = weights; mat.textures = [color, ...lights];
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.bC = { value: color }; sh.uniforms.bW = { value: weights }; lights.forEach((t, i) => { sh.uniforms['bL' + i] = { value: t }; });
    const N = shade ? shade.items.length : 0;
    if (shade) { sh.uniforms.sC = { value: shade.items.map((i) => i.c) }; sh.uniforms.sR = { value: shade.items.map((i) => i.r) }; sh.uniforms.sL = { value: shade.from.map((f) => f.at) }; sh.uniforms.sS = { value: shade.from.map((f) => f.size) }; }
    if (bend) Object.assign(sh.uniforms, bend.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vB; varying vec3 vP; varying float vLit;\n${bend ? Object.entries(bend.uniforms).map(([k, u]) => `uniform ${u.type} ${k};`).join('\n') : ''}`)
      .replace('#include <begin_vertex>', `vB = uv; float bLit = 1.0;\n#include <begin_vertex>\n${bend ? bend.glsl : ''}\nvLit = bLit; vP = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vB; varying vec3 vP; varying float vLit; ${N ? SHADE(N, lights.length) : ''} uniform sampler2D bC; uniform vec3 bW[${lights.length}];\n${lights.map((_, i) => `uniform sampler2D bL${i};`).join('\n')}`)
      .replace('#include <emissivemap_fragment>', `vec3 bSum = vec3(0.0);\n${lights.map((_, i) => `{ vec3 q = texture2D(bL${i}, vB).rgb; bSum += q * q * ${range[i].toFixed(4)} * bW[${i}]${N ? ` * thrown(sL[${i}], sS[${i}])` : ''}; }`).join('\n')}\ntotalEmissiveRadiance += texture2D(bC, vB).rgb * bSum * vLit${N ? ' * contact()' : ''};`);
  };
  mat.customProgramCacheKey = () => 'baked' + range.join() + (shade ? 's' + shade.items.length : '') + (bend ? bend.glsl : '');
  return mat;
}

/* Where along the track each block of copy sits at its best reading height: use these as the shots' `at`, so words and camera
   arrive together. Returns null while the track is hidden. rest: 0.5 = middle of the screen; on phones, where copy sits below the subject, about 0.75. Call again on resize. */
export function chapterMarks(track, blocks, rest = innerWidth < 800 ? 0.75 : 0.5) {
  if (!track.offsetHeight) return null; // hidden: nothing to measure, keep the old marks
  const top = track.getBoundingClientRect().top, len = Math.max(1, track.offsetHeight - innerHeight);
  return blocks.map((el, i) => { const r = el.getBoundingClientRect(); return i === 0 ? 0 : i === blocks.length - 1 ? 1 : THREE.MathUtils.clamp((r.top - top + r.height / 2 - innerHeight * rest) / len, 0, 1); });
}

/* Reflections that match the room: photograph the scene from a point and use it as the environment.
     const reflect = roomReflections(renderer, scene, new THREE.Vector3(0, 1, 0), [hero]);   // hero is hidden while photographing
     reflect(key)     // call every frame with a number describing the light; it re-photographs only when that number has moved,
                      // at most 8 times a second, reusing one generator and one target at a time */
export function roomReflections(renderer, scene, position, hide = [], { step = 0.08, size = 128 } = {}) {
  const gen = new THREE.PMREMGenerator(renderer); let rt = null, last = Infinity, at = -1e9, seen = 0, prev = 0, still = 0, gap = 16;
  const reflect = (key = 0) => {
    const now = performance.now(); if (Math.abs(key - last) < step) return true;
    gap += (Math.min(now - seen, 400) - gap) * 0.2; seen = now; if (key !== prev) { prev = key; still = now; }
    // false: still owed an update, keep drawing. Slow devices wait until the light has settled.
    if (rt && (now - at < 125 || (gap > 34 && now - still < 250))) return false;
    const was = hide.map((o) => o.visible); hide.forEach((o) => { o.visible = false; });
    const next = gen.fromScene(scene, 0.01, 0.02, 30, { position, size }); hide.forEach((o, i) => { o.visible = was[i]; });
    scene.environment = next.texture; rt && rt.dispose(); rt = next; last = key; at = now; return true;
  };
  reflect.reset = () => { last = Infinity; at = -1e9; };
  reflect.dispose = () => { rt && rt.dispose(); gen.dispose(); };
  return reflect;
}
