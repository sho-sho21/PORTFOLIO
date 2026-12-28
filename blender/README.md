# The village, in Blender

The home page's 3D village is modelled in Blender by script and lit with Cycles. The light is baked
into textures, so phones only have to draw a finished picture. The browser adds what moves or has to
stay sharp up close: fog, rain, moonlight on water, the torch, and brick, timber and stone grain
(`src/js/village/atmosphere.js`).

| File | What it holds |
|---|---|
| `layout.py` | Where each building, path, cottage, peak and the koi pond stands |
| `buildings.py` | One function per landmark |
| `kit.py` | Modelling helpers (boxes, arches, roofs, windows, lettering, the six-petal flower) |
| `build_village.py` | Terrain, trees, lights, baking, export |

```bash
pip install bpy pillow numpy                    # Blender 5.3 as a Python module (Python 3.13)
python blender/build_village.py preview         # quick stills into blender/out/ (add names, e.g. `preview hq`)
python blender/build_village.py bake            # lightmaps and village.glb (about 45 minutes on 4 cores)
python blender/build_village.py export          # village.glb again from finished lightmaps
python blender/build_village.py stills          # poster and the footer miniatures
python blender/build_village.py shots           # cinematic stills for the case pages and footer (add "small" for quick previews, or names: hq lodge ...)
npm run village                                 # compress it all into public/village/
```

To move a building, edit `PLACES` in `layout.py`, then run bake, stills and `npm run village`.
The web camera follows on its own. Camera distance, colours and card text are in
`src/content/village-stops.js`.
