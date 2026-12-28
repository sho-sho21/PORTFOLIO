# The village, in Blender

The home page's 3D village is modelled in Blender by script and lit with Cycles. The light is baked
into textures, so phones only have to draw a finished picture.

| File | What it holds |
|---|---|
| `layout.py` | Where each building, path, cottage, peak and the koi pond stands |
| `buildings.py` | One function per landmark |
| `kit.py` | Modelling helpers (boxes, arches, roofs, windows, lettering, the six-petal flower) |
| `build_village.py` | Terrain, trees, lights, baking, export |

```bash
pip install bpy pillow numpy                    # Blender 5.3 as a Python module (Python 3.13)
python blender/build_village.py preview         # quick stills into blender/out/ (add names, e.g. `preview hq`)
python blender/build_village.py bake            # lightmaps and village.glb (about 20 minutes on 4 cores)
python blender/build_village.py stills          # poster and the footer miniatures
npm run village                                 # compress it all into public/village/
```

To move a building, edit `PLACES` in `layout.py`, then run bake, stills and `npm run village`.
The web camera follows on its own. Camera distance, colours and card text are in
`src/content/village-stops.js`.
