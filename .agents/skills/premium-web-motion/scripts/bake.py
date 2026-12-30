#!/usr/bin/env python3
"""Bake a Blender scene, built in Python, into textures and a model for assets/scene.js.

  python bake.py scene.py --out public/room --preview      stills only, about a minute each
  python bake.py scene.py --out public/room                everything; 2-4 minutes per map on a small CPU
  blender -b --python bake.py -- scene.py --out ...        the same, inside an installed Blender

scene.py provides:
  build()            makes the scene (metres, Z up). Every mesh object gets obj['g'] = group name; 'live' = export only, do not bake, but
                     it still shades the room. 'loose' = things visitors can move: exported, and left out of the baked light,
                     so that they leave no shadow behind.
  LIGHTS = [...]     names, one per source to mix in the browser, e.g. ['dusk', 'lamp']
  light(name)        switches the scene to that source alone
  SIZES = {'desk': 2048}          optional: colour texture size per group (default 1024)
  KEEP_UV = ['curtain']           optional: groups whose UVMap you laid out yourself. Do this for folded cloth: automatic
                                  unwrapping cuts folds into hundreds of pieces and the seams sparkle
  PREVIEWS = [(pos, look, lens)]  optional: cameras for --preview

Writes room.glb (one mesh per group, plus live objects), <group>_c.webp, <group>_<light>.webp and lights.json (range per map).
Needs: pip install bpy (or an installed Blender). Better results with: opencv-python-headless pillow, and oidn for cleaner light.
Metal has no diffuse colour and bakes black: keep metal objects in the 'live' group.
Noisy result? A light that mostly reaches the room by bouncing off something small (the inside of a shade) is hard to sample.
Give that surface its own emission instead of raising --samples."""
import argparse, importlib.util, json, math, pathlib, sys, time
ap = argparse.ArgumentParser(); ap.add_argument('scene'); ap.add_argument('--out', default='room'); ap.add_argument('--preview', action='store_true')
ap.add_argument('--only', nargs='*', help='re-bake just these groups; the model and other files are kept in step')
ap.add_argument('--lights', nargs='*', help='re-bake just these lights')
ap.add_argument('--samples', type=int, default=64); ap.add_argument('--light-size', type=int, default=1024)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None)
try: import bpy
except ImportError: sys.exit('Blender not found. Either: pip install bpy (needs the exact Python version it is built for)\nor install Blender and run: blender -b --python bake.py -- ' + ' '.join(sys.argv[1:]))
import numpy as np
try: import cv2
except ImportError: cv2 = None
try: from PIL import Image
except ImportError: Image = None
from mathutils import Vector
sp = importlib.util.spec_from_file_location('user_scene', a.scene); U = importlib.util.module_from_spec(sp); sp.loader.exec_module(U)
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); U.build(); S = bpy.context.scene; S.render.engine = 'CYCLES'

if a.preview:
    S.render.resolution_x, S.render.resolution_y = 800, 450; S.cycles.samples = 40; S.cycles.use_denoising = True
    for i, (pos, look, lens) in enumerate(getattr(U, 'PREVIEWS', [((0, -3, 1.5), (0, 0, 1), 40)])):
        c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = pos; o.rotation_euler = (Vector(look) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o); S.camera = o
        for l in U.LIGHTS: U.light(l); S.render.filepath = str((out / f'preview-{i}-{l}.png').resolve()); bpy.ops.render.render(write_still=True)
    print('previews in', out); sys.exit()

groups = {}; bpy.context.view_layer.update()
for o in list(S.objects):  # curves and text become meshes; shared data is made unique; everything has a material
    if o.type in ('CURVE', 'FONT', 'SURFACE', 'META'):
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n = bpy.data.objects.new(o.name, me); n.matrix_world = o.matrix_world; n['g'] = o.get('g', 'room'); S.collection.objects.link(n); bpy.data.objects.remove(o); o = n
    if o.type != 'MESH': continue
    if o.data.users > 1: o.data = o.data.copy()
    if not [m for m in o.data.materials if m]:
        m = bpy.data.materials.new('default'); m.use_nodes = True; o.data.materials.clear(); o.data.materials.append(m)
for o in list(S.objects):
    if o.type == 'MESH': groups.setdefault(o.get('g', 'room'), []).append(o)
joined = {}; bpy.context.view_layer.update()
for g, obs in groups.items():
    if g in ('live', 'loose'):
        for o in obs: o.hide_render = g == 'loose'
        continue
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = g; joined[g] = o; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if g in getattr(U, 'KEEP_UV', []): continue   # the scene made its own layout
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.003, area_weight=.6); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in S.objects if o.type == 'MESH']
bpy.ops.export_scene.gltf(filepath=str((out / 'room.glb').resolve()), export_format='GLB', use_selection=True, export_materials='NONE', export_apply=True, export_yup=True, export_animations=False)

def bake(g, name, size, what, samples):
    o = joined[g]; img = bpy.data.images.new(f'{g}_{name}', size, size, float_buffer=True, alpha=True); img.colorspace_settings.name = 'Non-Color'
    for m in o.data.materials:
        n = m.node_tree.nodes; t = n.get('BAKE') or n.new('ShaderNodeTexImage'); t.name = 'BAKE'; t.image = img; n.active = t; t.select = True
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = samples; t0 = time.time()
    bpy.ops.object.bake(type='DIFFUSE', pass_filter=what, margin=8); px = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(px)
    print(f'baked {g} {name} in {time.time() - t0:.0f}s', flush=True); return px.reshape(size, size, 4)[..., :3]

def soften(x, r):  # three box blurs make a gaussian; used when OpenCV is not installed
    for _ in range(3):
        for ax in (0, 1):
            w = [(0, 0)] * x.ndim; w[ax] = (r + 1, r); c = np.cumsum(np.pad(x, w, mode='edge'), axis=ax, dtype=np.float64)
            n = x.shape[ax]; x = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), axis=ax) - np.take(c, range(0, n), axis=ax)) / (2 * r + 1)).astype(np.float32)
    return x

def calm(x):  # brightness stays sharp, colour is averaged widely: noise otherwise leaves green and pink patches on walls
    lum = x.mean(-1, keepdims=True) + 1e-7; big = (cv2.GaussianBlur(x, (0, 0), 9) if cv2 else soften(x, 9)) + 1e-7; tint = big / big.mean(-1, keepdims=True)
    return (lum * tint).astype(np.float32)

def denoise(x):
    x = np.ascontiguousarray(x.astype(np.float32))
    try:
        import oidn
        d = oidn.NewDevice(); oidn.CommitDevice(d); r = np.zeros_like(x); f = oidn.NewFilter(d, 'RTLightmap'); h, w = x.shape[:2]
        oidn.SetSharedFilterImage(f, 'color', x, oidn.FORMAT_FLOAT3, w, h); oidn.SetSharedFilterImage(f, 'output', r, oidn.FORMAT_FLOAT3, w, h); oidn.CommitFilter(f); oidn.ExecuteFilter(f)
        if r.any(): return calm(r)
    except (ImportError, OSError, AttributeError): pass
    if not cv2: return calm(soften(x, 1))
    return calm(np.maximum(np.expm1(cv2.bilateralFilter(np.log1p(x), 7, .12, 3)), 0))  # edges kept, grain gone

def save(name, x, q):
    x = np.clip(x, 0, 1); s = np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
    s = (s * 255 + .5).clip(0, 255).astype(np.uint8)[::-1]
    if not Image:  # Blender can write WebP itself
        h, w = s.shape[:2]; im = bpy.data.images.new(name, w, h, alpha=False); px = np.ones((h, w, 4), np.float32); px[..., :3] = s[::-1] / 255.; im.pixels.foreach_set(px.ravel())
        im.file_format = 'WEBP'; im.filepath_raw = str((out / f'{name}.webp').resolve()); im.save(quality=q); bpy.data.images.remove(im); return
    Image.fromarray(s).save(out / f'{name}.webp', quality=q, method=6, use_sharp_yuv=True)  # low quality turns smooth light into coloured blocks

todo = [g for g in joined if not a.only or g in a.only]
ranges = json.loads((out / 'lights.json').read_text()) if (a.only or a.lights) and (out / 'lights.json').exists() else {}
for g in [] if a.lights else todo: save(f'{g}_c', bake(g, 'c', getattr(U, 'SIZES', {}).get(g, 1024), {'COLOR'}, 4), 88)
for l in a.lights or U.LIGHTS:
    U.light(l)
    for g in todo:
        x = denoise(bake(g, l, a.light_size, {'DIRECT', 'INDIRECT'}, a.samples)); peak = x.max(-1); k = float(np.percentile(peak[peak > 1e-5], 99.95)) if (peak > 1e-5).any() else 1.
        ranges[f'{g}_{l}'] = k; (out / 'lights.json').write_text(json.dumps(ranges, indent=1)); save(f'{g}_{l}', np.sqrt(x / np.maximum(peak[..., None], k)), 95)  # square root keeps detail in the dark; the shader squares it back. Dividing by the peak keeps the hue where light clips
(out / 'lights.json').write_text(json.dumps(ranges, indent=1)); print('done:', out)
