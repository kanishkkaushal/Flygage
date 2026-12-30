# Imagery

Motion cannot rescue weak pictures. The gate for every image: **would you hang it as a poster?** If not, change the process, not the details.

## Choose one process, from the subject
One way of making pictures for the whole site beats five good unrelated ones.

| Subject | Process |
|---|---|
| Object, product, furniture | Baked 3D scene or rendered stills (`3d.md`) |
| Plants, food, fragrance, cosmetics | Sun print, pressed specimen, x-ray, macro texture |
| Engineering, hardware, architecture | Section drawing, exploded view, blueprint with true dimensions |
| Data, software, finance | The real interface, large and cropped; a field of real data |
| Culture, music, publishing | Type as image, halftone, print layers with misregistration |
| Place, travel, hospitality | Layered landscape with haze; light through the day |

If an image generator is available, use it for photographic needs, with one fixed description of lens, light, palette and surface so that the set matches. Without one, the processes above can all be made in code.

## Recipes in code
- **Photographic still**: Blender headless (`scripts/bake.py --preview` with more samples). Best quality available without a camera.
- **Specimen or sun print**: draw many tapered, branching strokes to a canvas in white, with blur in proportion to distance from the paper; put over a deep mottled blue or ochre; add paper fibre noise.
- **Section drawing**: SVG with three line weights only (outline 2, detail 1, hatch .5), true proportions, few dimension lines with real numbers.
- **Landscape with haze**: 5-7 ridge lines from summed sine noise, each paler and bluer than the one in front, one light source, fine grain.
- **Halftone**: sample any drawing on a rotated grid and draw dots sized by darkness; two inks at 15 and 75 degrees, offset by 1-2px.

## What makes it look made and not generated
- One light direction across the page. Shadows with colour in them, never pure black.
- Grain of 2-4% over large gradients; it also hides banding.
- Crop with nerve: let the subject leave the frame, use one very large and one very small.
- Leave a quiet area for text, and check contrast against the lightest part of the image behind it, on phones as well.
- Avoid: gradient blobs, glass cards, floating spheres, generic 3D shapes, icon rows standing in for pictures.

Tell the user which images are stand-ins and what a real photograph would add.
