/* touch.js — a room that answers the hand. Use with scene.js.
     looseThings   things on a surface that people can pick up, carry and put down
     clothSway     a curtain that ripples when the pointer passes and can be tugged
     plantSway     a plant that leans away and settles
   All of them sleep when nothing moves, work by touch, and under reduced motion only do what the visitor directly asks for. */
import * as THREE from 'three';

const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = THREE.MathUtils.clamp;

/* const desk = looseThings({ stage, layer,
     surface: { y, min: [x, z], max: [x, z] },                 // where things may stand
     shelves: [{ x, z, w, d, turn, y }],                       // flat tops to stand on: books, trays. Half on is not allowed
     blocks: [{ x, z, r, core }],                              // what they may not overlap: a lamp base, a vase. core: solid all the way up
                                                               // (a stem), so things cannot be carried through it
     items: [{ meshes, name, r, at: [x, z], shadow: [rx, ry, rz], onMove(thing, dt, ax, az) }]   // r = footprint radius; shadow only if
                                                               // it is not round; onMove: tea that slops, beads that roll. Return true while busy
   });
   onGrab(thing): hide the hint here. onChange(moved): show or hide the tidy button.
   desk.shadows   pass to bakedMaterial({ shade: { items } }) of the surfaces below
   desk.update(dt) in update(); returns true while anything is moving     desk.tidy()  puts everything back
   layer: an element over the canvas; receives one focusable button per thing (arrow keys move it). */
export function looseThings({ stage, layer, surface, shelves = [], blocks = [], items, lift = 0.045, onChange, onGrab }) {
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0)), hit = new THREE.Vector3(), box = new THREE.Box3(), size = new THREE.Vector3();
  const local = (s, x, z) => { const c = Math.cos(s.turn || 0), n = Math.sin(s.turn || 0), dx = x - s.x, dz = z - s.z; return [dx * c - dz * n, dx * n + dz * c]; };
  const world = (s, u, v) => { const c = Math.cos(s.turn || 0), n = Math.sin(s.turn || 0); return [s.x + u * c + v * n, s.z - u * n + v * c]; };
  const things = items.map((o) => {
    box.makeEmpty(); o.meshes.forEach((m) => { m.updateWorldMatrix(true, false); box.expandByObject(m); }); box.getSize(size);
    const root = new THREE.Group(), body = new THREE.Group(); root.position.set((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2); if (o.centre) { root.position.x = o.centre[0]; root.position.z = o.centre[1]; }
    root.add(body); stage.scene.add(root); root.updateMatrixWorld(true); o.meshes.forEach((m) => body.attach(m));
    const [x, z] = o.at || [root.position.x, root.position.z];
    return { ...o, root, body, h: size.y, x, z, y: 0, vx: 0, vz: 0, vy: 0, tx: x, tz: z, home: [x, z], tilt: [0, 0], spin: [0, 0], held: false, air: false, shadow: { c: new THREE.Vector3(), r: o.shadow ? new THREE.Vector3(...o.shadow) : new THREE.Vector3(o.r, Math.max(size.y / 2, 0.006), o.r) } };
  });
  const keepIn = (t) => { t.tx = clamp(t.tx, surface.min[0] + t.r, surface.max[0] - t.r); t.tz = clamp(t.tz, surface.min[1] + t.r, surface.max[1] - t.r);
    blocks.forEach((b) => { if (!b.core) return; const dx = t.tx - b.x, dz = t.tz - b.z, l = Math.hypot(dx, dz) || 1e-4, m = b.core + t.r; if (l < m) { t.tx = b.x + (dx / l) * m; t.tz = b.z + (dz / l) * m; } }); };
  const inside = (s, t, x, z) => { const [u, v] = local(s, x, z); return Math.abs(u) < s.w / 2 - t.r * 0.62 && Math.abs(v) < s.d / 2 - t.r * 0.62; };
  const under = (t, x, z) => shelves.reduce((y, s) => (inside(s, t, x, z) ? Math.max(y, s.y) : y), surface.y);
  const over = (t, x, z) => shelves.reduce((y, s) => { const [u, v] = local(s, x, z); return Math.abs(u) < s.w / 2 + t.r && Math.abs(v) < s.d / 2 + t.r ? Math.max(y, s.y) : y; }, surface.y); // height to clear while carried
  // Find the nearest spot where the thing can really stand.
  function settle(t) {
    for (let k = 0; k < 24; k++) {
      let clean = true; keepIn(t); const level = under(t, t.tx, t.tz);
      const away = (x, z, d) => { let dx = t.tx - x, dz = t.tz - z, l = Math.hypot(dx, dz); if (l >= d - 1e-4) return; if (l < 1e-4) { dx = 0; dz = 1; l = 1; } t.tx = x + (dx / l) * (d + 0.002); t.tz = z + (dz / l) * (d + 0.002); clean = false; };
      if (level === surface.y) blocks.forEach((b) => away(b.x, b.z, b.r + t.r));
      things.forEach((o) => { if (o !== t && !o.held && Math.abs(under(o, o.tx, o.tz) - level) < 0.02) away(o.tx, o.tz, o.r + t.r); });
      shelves.forEach((s) => { if (inside(s, t, t.tx, t.tz) || s.soft) return; let [u, v] = local(s, t.tx, t.tz); const ou = s.w / 2 + t.r - Math.abs(u), ov = s.d / 2 + t.r - Math.abs(v); if (ou <= 1e-4 || ov <= 1e-4) return;
        const iu = Math.abs(u) - (s.w / 2 - t.r * 0.62), iv = Math.abs(v) - (s.d / 2 - t.r * 0.62), stepIn = Math.max(iu, 0) + Math.max(iv, 0), room = s.w / 2 > t.r * 0.7 && s.d / 2 > t.r * 0.7; // onto the shelf or off it, whichever is nearer
        if (room && stepIn < Math.min(ou, ov)) { u = clamp(u, -(s.w / 2 - t.r * 0.62) + 1e-3, s.w / 2 - t.r * 0.62 - 1e-3); v = clamp(v, -(s.d / 2 - t.r * 0.62) + 1e-3, s.d / 2 - t.r * 0.62 - 1e-3); } else if (ou < ov) u = Math.sign(u || 1) * (s.w / 2 + t.r + 1e-3); else v = Math.sign(v || 1) * (s.d / 2 + t.r + 1e-3);
        [t.tx, t.tz] = world(s, u, v); clean = false; });
      if (clean) break;
    }
  }
  let grab = [0, 0], changed = false;
  const mark = () => { const now = things.some((t) => Math.hypot(t.tx - t.home[0], t.tz - t.home[1]) > 0.012); if (now !== changed) { changed = now; onChange && onChange(now); } };
  const drop = (t) => { t.held = false; t.air = true; settle(t); mark(); };
  things.forEach((t) => {
    stage.pick(t.root, { free: true, label: t.label || 'Pick up',
      down(p) { t.held = true; onGrab && onGrab(t); plane.constant = -p.y; grab = [t.x - p.x, t.z - p.z]; },
      move(ray) { if (ray.ray.intersectPlane(plane, hit) && hit.distanceTo(ray.ray.origin) < 6) { t.tx = hit.x + grab[0]; t.tz = hit.z + grab[1]; keepIn(t); } },
      up() { drop(t); } });
    if (layer) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'm-thing'; b.setAttribute('aria-label', `${t.name}. Use the arrow keys to move it.`); layer.append(b);
      stage.anchor(b, (v) => v.set(t.x, t.root.position.y + t.h / 2, t.z));
      b.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); t.tx = t.x + d[0] * 0.035; t.tz = t.z + d[1] * 0.035; drop(t); stage.wake(700); });
    }
  });
  const place = (t) => { t.root.position.set(t.x, t.y, t.z); t.body.rotation.set(t.tilt[1], 0, -t.tilt[0]); t.shadow.c.set(t.x, t.y + t.shadow.r.y, t.z); };
  things.forEach((t) => { settle(t); t.home = [t.tx, t.tz]; t.x = t.tx; t.z = t.tz; t.y = under(t, t.x, t.z); place(t); });
  return {
    things, shadows: things.map((t) => t.shadow),
    tidy() { things.forEach((t) => { [t.tx, t.tz] = t.home; t.glide = Math.hypot(t.tx - t.x, t.tz - t.z) > 0.01; t.air = true; }); changed = false; onChange && onChange(false); stage.wake(1600); },
    update(dt) {
      let busy = false; dt = Math.min(dt || 0.016, 0.034);
      for (const t of things) {
        const ox = t.x, oz = t.z, k = 1 - Math.exp(-(t.held ? 16 : t.glide ? 5 : 14) * dt); t.x += (t.tx - t.x) * k; t.z += (t.tz - t.z) * k;
        const nvx = (t.x - ox) / dt, nvz = (t.z - oz) / dt, ax = clamp((nvx - t.vx) / dt, -30, 30), az = clamp((nvz - t.vz) / dt, -30, 30); t.vx = nvx; t.vz = nvz;
        const left = Math.hypot(t.tx - t.x, t.tz - t.z), floor = under(t, t.x, t.z), clear = over(t, t.x, t.z);
        if (t.glide && left < 0.012) t.glide = false;
        if (t.held || t.glide) { const want = Math.max(floor, clear) + (calm.matches ? 0.004 : lift); t.y += (want - t.y) * (1 - Math.exp(-14 * dt)); t.vy = 0; }
        else if (t.y > floor + 1e-4 || t.vy) { t.vy -= 7 * dt; t.y += t.vy * dt; if (left > 0.02 && t.y < clear) t.y = Math.max(t.y, Math.min(clear, t.y)); if (t.y <= floor) { t.y = floor; if (t.vy < -0.28 && !calm.matches) { t.vy *= -0.2; t.spin[0] += t.vx * 1.4 + 0.25; t.spin[1] += t.vz * 1.4; } else { t.vy = 0; t.air = false; } } }
        else { t.y = floor; t.air = false; }
        // leaning: carried things trail behind the hand, then rock and settle
        [[0, t.vx, 1], [1, t.vz, 1]].forEach(([i, v]) => { const want = t.held && !calm.matches ? clamp(-v * 0.16, -0.26, 0.26) : 0; t.spin[i] += ((want - t.tilt[i]) * 190 - t.spin[i] * (t.air || t.held ? 17 : 11)) * dt; t.tilt[i] += t.spin[i] * dt; });
        const more = t.onMove ? t.onMove(t, dt, ax, az) : false; place(t);
        if (more || t.held || t.air || left > 4e-4 || Math.abs(t.spin[0]) + Math.abs(t.spin[1]) > 4e-3 || Math.abs(t.tilt[0]) + Math.abs(t.tilt[1]) > 1e-3) busy = true; else { t.tilt = [0, 0]; t.spin = [0, 0]; t.x = t.tx; t.z = t.tz; place(t); }
      }
      if (busy) stage.wake(); return busy;
    },
  };
}

/* const cloth = clothSway({ stage, plane: { x: [x0, x1], y: [bottom, top], z }, reach })
   bakedMaterial({ ..., bend: cloth.bend })   The mesh's uv must run 0-1 across and down (v = 0 at the top), as a grid laid out by hand does.
   cloth.update(dt) in update(). stage.pick(mesh, cloth.pick) lets people tug it. */
export function clothSway({ stage, plane, reach = 0.17, strength = 1, back = 0.03 }) {
  const NX = 28, NY = 20, n = NX * NY, d = new Float32Array(n * 2), v = new Float32Array(n * 2), half = new Uint16Array(n * 4); // d: sideways, forward
  const tex = new THREE.DataTexture(half, NX, NY, THREE.RGBAFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const P = new THREE.Plane(new THREE.Vector3(0, 0, 1), -plane.z), at = new THREE.Vector3(), W = plane.x[1] - plane.x[0], H = plane.y[1] - plane.y[0];
  let last = null, awake = false, tug = null, t0 = 0;
  const push = (x, y, fx, fz) => { for (let j = 1; j < NY; j++) for (let i = 0; i < NX; i++) { const dx = plane.x[0] + (W * i) / (NX - 1) - x, dy = plane.y[1] - (H * j) / (NY - 1) - y, g = Math.exp(-(dx * dx + dy * dy * 0.45) / (reach * reach)), k = (j * NX + i) * 2; v[k] += fx * g; v[k + 1] += fz * g; } awake = true; };
  stage.onPointer((ray, e) => {
    if (calm.matches || !ray.ray.intersectPlane(P, at)) { last = null; return; }
    const now = e.timeStamp, x = at.x, y = at.y; if (last && now - t0 < 250) { const dt = Math.max((now - t0) / 1000, 0.004), mx = clamp(x - last[0], -0.15, 0.15), far = Math.min(Math.hypot(x - last[0], y - last[1]), 0.15), k = (0.35 + 0.65 * Math.min(far / dt, 2.5)) * strength; // by distance, so every mouse feels the same
      if (far > 1e-4 && x > plane.x[0] - reach * 1.5 && x < plane.x[1] + reach * 1.5) { push(x, y, mx * 4.2 * k, -far * 4.6 * k); stage.wake(300); } }
    last = [x, y]; t0 = now;
  });
  let sx = 0;
  return {
    pick: { drag(dx) { sx = clamp(sx + dx * 0.0011, -0.13, 0.13); tug = { x: sx, until: performance.now() + 160 }; awake = true; }, click() { push(plane.x[0] + W / 2, plane.y[0] + H * 0.55, 0.12, -0.35); }, cursor: 'grab' },
    bend: { uniforms: { cT: { value: tex, type: 'sampler2D' } }, glsl: `
      vec2 cU = vec2((uv.x * ${NX - 1}.0 + 0.5) / ${NX}.0, (uv.y * ${NY - 1}.0 + 0.5) / ${NY}.0); vec2 cD = texture2D(cT, cU).xy;
      vec2 cE = texture2D(cT, cU + vec2(1.2 / ${NX}.0, 0.0)).xy - texture2D(cT, cU - vec2(1.2 / ${NX}.0, 0.0)).xy;
      transformed.x += cD.x; transformed.z += cD.y; transformed.y += dot(cD, cD) * 0.8;
      bLit = clamp(1.0 - cE.y * 9.0 - cE.x * 4.0, 0.62, 1.45);` },
    update(dt) {
      if (!awake) return false; dt = Math.min(dt || 0.016, 0.034); const sub = 3, h = dt / sub; let e = 0;
      if (tug && performance.now() > tug.until) { tug = null; sx = 0; }
      for (let q = 0; q < sub; q++) {
        for (let j = 1; j < NY; j++) { const f = j / (NY - 1), hold = 70 * (1 - f) * (1 - f) + 13; for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 2;
          for (let c = 0; c < 2; c++) { const a = d[k + c], l = d[(j * NX + Math.max(i - 1, 0)) * 2 + c], r = d[(j * NX + Math.min(i + 1, NX - 1)) * 2 + c], u = d[k - NX * 2 + c], b = d[(Math.min(j + 1, NY - 1) * NX + i) * 2 + c]; let F = (l + r - 2 * a) * (c ? 260 : 700) + (u + b - 2 * a) * 520 - a * hold - v[k + c] * 2.3; if (tug && !c) F += (tug.x * f - a) * 160; v[k + c] += F * h; } } }
        for (let k = NX * 2; k < n * 2; k++) { d[k] += v[k] * h; if (k & 1 && d[k] < -back) { d[k] = -back; v[k] *= -0.2; } }
      }
      for (let k = 0; k < n; k++) { e = Math.max(e, Math.abs(d[k * 2]), Math.abs(d[k * 2 + 1]), Math.abs(v[k * 2]) * 0.1, Math.abs(v[k * 2 + 1]) * 0.1); half[k * 4] = THREE.DataUtils.toHalfFloat(d[k * 2]); half[k * 4 + 1] = THREE.DataUtils.toHalfFloat(d[k * 2 + 1]); }
      tex.needsUpdate = true; if (e < 4e-4 && !tug) { awake = false; d.fill(0); v.fill(0); half.fill(0); } else stage.wake(); return awake;
    },
    state: d, push,
  };
}

/* const plant = plantSway({ stage, base: Vector3 where the stems start, height })   → bend, update(dt) */
export function plantSway({ stage, base, height, strength = 1 }) {
  const P = new THREE.Plane(new THREE.Vector3(0, 0, 1), -base.z), at = new THREE.Vector3(), uB = { value: new THREE.Vector3(), type: 'vec3' }; let bx = 0, bz = 0, vx = 0, vz = 0, fl = 0, ph = 0, last = null, t0 = 0;
  stage.onPointer((ray, e) => { if (calm.matches || !ray.ray.intersectPlane(P, at)) { last = null; return; } const now = e.timeStamp;
    if (last && now - t0 < 250) { const m = clamp(at.x - last, -0.15, 0.15), s = m * (0.35 + 0.65 * Math.min(Math.abs(m) / Math.max((now - t0) / 1000, 0.004), 2.5)), near = Math.exp(-(((at.x - base.x) / (height * 0.55)) ** 2)) * (at.y > base.y - 0.05 && at.y < base.y + height * 1.2 ? 1 : 0); if (near > 0.05 && Math.abs(m) > 1e-4) { vx += s * 5 * near * strength; vz -= Math.abs(s) * 1.0 * near; fl = Math.min(1, fl + Math.abs(s) * 2.4 * near); stage.wake(300); } } last = at.x; t0 = now; });
  return {
    bend: { uniforms: { pB: uB }, glsl: `float pH = max(position.y - ${base.y.toFixed(4)}, 0.0) / ${height.toFixed(4)}; float pK = pH * pH * ${height.toFixed(4)};
      transformed.x += pB.x * pK + pB.z * 0.006 * sin(position.x * 61.0 + position.y * 43.0 + pB.z * 9.0) * pH; transformed.z += pB.y * pK + pB.z * 0.005 * sin(position.z * 57.0 - position.y * 37.0 + pB.z * 7.0) * pH; transformed.y -= (pB.x * pB.x + pB.y * pB.y) * pK * 0.4;` },
    update(dt) { if (Math.abs(bx) + Math.abs(bz) + Math.abs(vx) + Math.abs(vz) + fl < 1e-3) { if (bx) { bx = bz = vx = vz = fl = 0; uB.value.set(0, 0, 0); } return false; } dt = Math.min(dt || 0.016, 0.034); vx += (-bx * 42 - vx * 2.6) * dt; vz += (-bz * 42 - vz * 2.6) * dt; bx = clamp(bx + vx * dt, -0.45, 0.45); bz = clamp(bz + vz * dt, -0.3, 0.3); fl *= Math.exp(-1.7 * dt); ph += dt; uB.value.set(bx, bz, fl * Math.sin(ph * 13)); stage.wake(); return true; },
  };
}
