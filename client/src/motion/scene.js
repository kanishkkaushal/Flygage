/* scene.js — a 3D stage that behaves like part of a web page. ES module; needs `three`. */
import * as THREE from 'three';

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const V = (a) => new THREE.Vector3(...a);

export async function createStage({
  canvas,
  track,
  shots,
  build,
  sway = [0.05, 0.03],
  exposure = 1,
  toneMapping = THREE.AgXToneMapping,
  maxDpr = 2,
  background = null,
  near = 0.02,
  far = 60,
}) {
  const root = document.documentElement;
  let renderer;
  try {
    if (navigator.connection && navigator.connection.saveData) throw 0;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !background, powerPreference: 'high-performance' });
  } catch {
    root.classList.add('no-3d');
    return null;
  }
  renderer.toneMapping = toneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  if (background) scene.background = new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(32, 1, near, far);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const s = { p: 0, target: 0, dt: 0, time: 0, pointer: new THREE.Vector2(), aim: new THREE.Vector2() };
  let dpr = Math.min(devicePixelRatio || 1, matchMedia('(max-width: 799px)').matches ? Math.min(maxDpr, 1.75) : maxDpr);
  let api = {}, visible = true, busy = false, again = false, awakeUntil = 0, raf = 0, last = 0, slow = 0, dead = false, W = 1, H = 1;
  const zone = track || canvas, anchors = [], picks = [], off = [], restored = [], near3d = [];
  if (getComputedStyle(canvas).position === 'static') { canvas.style.width = '100%'; canvas.style.height = '100%'; }
  canvas.style.display = 'block';
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };

  function size() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, canvas.clientWidth || r.width);
    H = Math.max(1, canvas.clientHeight || r.height);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    wake();
  }

  const pick = (sh) => (camera.aspect < 0.85 && sh.tall ? { ...sh, ...sh.tall } : sh);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), right = new THREE.Vector3();
  function frameCamera() {
    const list = shots.map(pick);
    let i = 0;
    while (i < list.length - 2 && s.p > list[i + 1].at) i++;
    const A = list[i], B = list[i + 1] || A;
    let t = B.at - A.at < 1e-6 ? 0 : THREE.MathUtils.clamp((s.p - A.at) / (B.at - A.at), 0, 1);
    t = calm.matches ? Math.round(t) : t * t * t * (t * (6 * t - 15) + 10);
    a.copy(V(A.pos)).lerp(V(B.pos), t);
    b.copy(V(A.look)).lerp(V(B.look), t);
    const dA = V(A.pos).distanceTo(V(A.look)), dB = V(B.pos).distanceTo(V(B.look));
    const want = THREE.MathUtils.lerp(dA, dB, t);
    const dir = a.clone().sub(b);
    a.copy(b).add(dir.setLength(want));
    camera.position.copy(a);
    camera.lookAt(b);
    camera.fov = THREE.MathUtils.lerp(A.fov || 32, B.fov || 32, t);
    right.setFromMatrixColumn(camera.matrix, 0);
    camera.position.addScaledVector(right, s.pointer.x * sway[0]);
    camera.position.y += s.pointer.y * sway[1];
    camera.lookAt(b);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  const v = new THREE.Vector3();
  function placeAnchors() {
    for (const n of anchors) {
      n.at(v);
      v.project(camera);
      const inside = v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98;
      n.el.style.transform = `translate3d(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px, 0)`;
      n.el.classList.toggle('is-out', !inside);
    }
  }

  function draw() { frameCamera(); api.update && api.update(s); placeAnchors(); renderer.render(scene, camera); }
  function loop(now) {
    raf = 0;
    if (dead || !visible || document.hidden) return;
    busy = true;
    const gap = last ? now - last : 16;
    last = now;
    s.dt = Math.min(gap / 1000, 0.05);
    s.time += s.dt;
    try {
      measure();
      s.p = calm.matches ? s.target : damp(s.p, s.target, 7, s.dt);
      s.pointer.x = damp(s.pointer.x, s.aim.x, 4, s.dt);
      s.pointer.y = damp(s.pointer.y, s.aim.y, 4, s.dt);
      draw();
      slow = gap > 40 && gap < 1500 ? slow + (gap > 150 ? 6 : 1) : Math.max(0, slow - 2);
      if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); slow = 0; size(); }
      const moving = Math.abs(s.p - s.target) > 1e-4 || s.pointer.distanceTo(s.aim) > 1e-3;
      if (moving || again || performance.now() < awakeUntil) raf = raf || requestAnimationFrame(loop);
      else last = 0;
    } finally {
      busy = again = false;
    }
  }

  function wake(ms = 0) {
    awakeUntil = Math.max(awakeUntil, performance.now() + ms);
    if (busy) again = true;
    else if (!raf && !dead) raf = requestAnimationFrame(loop);
  }

  function measure() {
    if (!track) return;
    const vh = (window.visualViewport && window.visualViewport.height) || innerHeight;
    const r = track.getBoundingClientRect(), len = r.height - vh;
    s.target = len > 0 ? THREE.MathUtils.clamp(-r.top / len, 0, 1) : 0;
  }

  function isNearViewport() {
    const el = track || canvas;
    const r = el.getBoundingClientRect();
    const vh = (window.visualViewport && window.visualViewport.height) || innerHeight;
    return r.bottom > -vh * 0.25 && r.top < vh * 1.25;
  }

  const ray = new THREE.Raycaster(), m = new THREE.Vector2();
  const aimAt = (e) => {
    const r = canvas.getBoundingClientRect();
    m.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(m, camera);
    return ray;
  };
  const hitAt = (e) => {
    aimAt(e);
    let best = null, near = Infinity;
    for (const k of picks) {
      if (k.enabled && !k.enabled()) continue;
      const h = ray.intersectObject(k.object, true)[0];
      if (h && h.distance < near) { near = h.distance; best = k; k.point = h.point; }
    }
    return best;
  };

  const stage = {
    THREE, scene, camera, renderer, state: s, wake,
    anchor(el, at) { anchors.push({ el, at: typeof at === 'function' ? at : (o) => at.getWorldPosition(o) }); wake(); },
    pick(object, h) { picks.push({ object, ...h }); canvas.style.touchAction = 'pan-y pinch-zoom'; },
    onPointer(fn) { near3d.push(fn); },
    snapshot(w = 1200) {
      draw();
      const c = document.createElement('canvas');
      c.width = w;
      c.height = Math.round((w * H) / W);
      c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
      return c;
    },
    jump(p) { if (p !== undefined) s.target = p; else measure(); s.p = s.target; draw(); },
    onRestore(f) { restored.push(f); },
    dispose() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      off.forEach((f) => f());
      scene.traverse((o) => {
        o.geometry && o.geometry.dispose();
        [].concat(o.material || []).forEach((x) => {
          Object.values(x).forEach((t) => t && t.isTexture && t.dispose());
          (x.textures || []).forEach((t) => t.dispose());
          x.dispose();
        });
      });
      if (scene.environment) scene.environment.dispose();
      api.dispose && api.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      root.classList.remove('has-3d', 'no-3d');
    },
  };

  const taken = (e) => e.target.closest && e.target.closest('a, button, input, select, textarea, label, summary, [role=button]');
  let held = null, hot = null, moved = 0, x0 = 0, y0 = 0;
  const look = (h, down) => {
    canvas.style.cursor = !h ? '' : h.free ? (down ? 'grabbing' : 'grab') : h.cursor || (h.drag ? 'ew-resize' : 'pointer');
    if (h && h.label && !down) zone.dataset.cursor = h.label;
    else delete zone.dataset.cursor;
  };

  on(canvas, 'touchstart', (e) => {
    if (e.touches.length === 1 && !taken(e)) {
      const h = hitAt(e.touches[0]);
      if (h && h.free) e.preventDefault();
    }
  }, { passive: false });
  on(canvas, 'pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || taken(e)) return;
    held = hitAt(e);
    moved = 0;
    x0 = e.clientX;
    y0 = e.clientY;
    if (!held) return;
    if (held.free || (held.drag && e.pointerType !== 'touch')) canvas.setPointerCapture(e.pointerId);
    if (held.free) { held.down(held.point.clone()); look(held, true); wake(400); }
  });
  on(canvas, 'mousedown', (e) => { if (held) e.preventDefault(); });
  const letGo = () => { if (held && held.free) { held.up(); look(null); hot = null; wake(900); } held = null; };
  on(canvas, 'pointermove', (e) => {
    if (held) {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = e.clientX;
      y0 = e.clientY;
      // On touch devices, let vertical gestures scroll the page cleanly without orbiting.
      if (e.pointerType === 'touch' && Math.abs(dy) >= Math.abs(dx)) {
        held = null;
        return;
      }
      moved += Math.abs(dx) + Math.abs(dy);
      if (held.free) { held.move(aimAt(e)); wake(400); }
      else if (held.drag && moved > 5) { held.drag(dx, dy); wake(400); }
      return;
    }
    if (!fine.matches) return;
    const h = taken(e) ? null : hitAt(e);
    if (h !== hot) {
      hot && hot.hover && hot.hover(false);
      hot = h;
      hot && hot.hover && hot.hover(true);
      look(h);
      wake(500);
    }
  });
  on(canvas, 'pointerup', () => { if (held && moved <= 5 && held.click) { held.click(); wake(900); } letGo(); });
  on(canvas, 'pointerleave', () => { if (hot && !held) { hot.hover && hot.hover(false); hot = null; look(null); wake(500); } });
  on(canvas, 'pointercancel', letGo);
  on(window, 'pointermove', (e) => {
    if (!fine.matches || calm.matches) return;
    if (visible && !held && near3d.length) { aimAt(e); near3d.forEach((f) => f(ray, e)); }
    s.aim.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    if (visible) wake();
  }, { passive: true });
  const wakeOnScroll = () => {
    visible = isNearViewport();
    if (visible) {
      measure();
      wake(260);
    }
  };
  on(window, 'scroll', wakeOnScroll, { passive: true });
  on(document, 'scroll', wakeOnScroll, { passive: true, capture: true });
  on(window, 'touchmove', wakeOnScroll, { passive: true });
  on(window, 'touchend', () => wakeOnScroll(), { passive: true });
  if (window.visualViewport) {
    on(window.visualViewport, 'resize', () => { size(); wakeOnScroll(); }, { passive: true });
    on(window.visualViewport, 'scroll', wakeOnScroll, { passive: true });
  }
  on(document, 'visibilitychange', () => { last = 0; wake(); });
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); root.classList.add('no-3d'); });
  on(canvas, 'webglcontextrestored', () => { root.classList.remove('no-3d'); restored.forEach((f) => f()); size(); });
  const io = new IntersectionObserver((list) => {
    const e = list[list.length - 1];
    visible = e.isIntersecting || isNearViewport();
    last = 0;
    if (visible) { measure(); wake(260); }
  }, { rootMargin: '25%' });
  io.observe(track || canvas);
  off.push(() => io.disconnect());
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  off.push(() => ro.disconnect());

  size();
  measure();
  s.p = s.target;
  try {
    api = (await build({ THREE, scene, camera, renderer, stage })) || {};
  } catch (err) {
    console.error(err);
    stage.dispose();
    root.classList.add('no-3d');
    return null;
  }
  if (dead) return null;
  if (renderer.compileAsync) { frameCamera(); await renderer.compileAsync(scene, camera).catch(() => {}); }
  if (dead) return null;
  draw();
  root.classList.add('has-3d');
  wake(300);
  return stage;
}

export function roomReflections(renderer, scene, position, hide = [], { step = 0.08, size = 128 } = {}) {
  const gen = new THREE.PMREMGenerator(renderer);
  let rt = null, last = Infinity, at = -1e9, seen = 0, prev = 0, still = 0, gap = 16;
  const reflect = (key = 0) => {
    const now = performance.now();
    if (Math.abs(key - last) < step) return true;
    gap += (Math.min(now - seen, 400) - gap) * 0.2;
    seen = now;
    if (key !== prev) { prev = key; still = now; }
    if (rt && (now - at < 125 || (gap > 34 && now - still < 250))) return false;
    const was = hide.map((o) => o.visible);
    hide.forEach((o) => { o.visible = false; });
    const next = gen.fromScene(scene, 0.01, 0.02, 30, { position, size });
    hide.forEach((o, i) => { o.visible = was[i]; });
    scene.environment = next.texture;
    rt && rt.dispose();
    rt = next;
    last = key;
    at = now;
    return true;
  };
  reflect.reset = () => { last = Infinity; at = -1e9; };
  reflect.dispose = () => { rt && rt.dispose(); gen.dispose(); };
  return reflect;
}
