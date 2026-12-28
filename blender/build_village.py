"""Models the village, bakes Cycles lighting and exports it for the web.

    python blender/build_village.py preview            quick stills into blender/out/
    python blender/build_village.py bake [name ...]    lightmaps + village.glb (all, or just the named objects)
    python blender/build_village.py stills             the sky still and the eight footer miniatures

Needs `pip install bpy pillow numpy` (Blender as a Python module). See blender/README.md.
"""
import json, math, os, random, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image
from kit import Kit, hexc
import layout as L
import buildings as B
from denoise import denoise

OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
MODE = sys.argv[1] if len(sys.argv) > 1 else 'preview'
ONLY = sys.argv[2:]
DRAFT = 'draft' in ONLY  # `bake draft`: quarter-cost bake for checking the site
ONLY = [n for n in ONLY if n != 'draft']
SIZE = {'terrain': 1536, 'hq': 1024, 'town': 1024} if DRAFT else {'terrain': 3072, 'hq': 2048, 'town': 2048}
SPP = 16 if DRAFT else 36
EXPOSURE = 1.0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 48
sc.cycles.max_bounces = 5
sc.cycles.sample_clamp_indirect = 4
sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'
coll = sc.collection


# ── materials ────────────────────────────────────────────────────
def mat(name, emit):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    at = nt.nodes.new('ShaderNodeVertexColor')
    at.layer_name = 'Col'
    if emit:
        sh = nt.nodes.new('ShaderNodeEmission')
    else:
        sh = nt.nodes.new('ShaderNodeBsdfDiffuse')
    nt.links.new(at.outputs['Color'], sh.inputs['Color'])
    nt.links.new(sh.outputs[0], out.inputs['Surface'])
    return m


MATS = [mat('paint', False), mat('glow', True)]


# ── terrain ──────────────────────────────────────────────────────
X0, X1, Y0, Y1 = -76, 76, -66, 86  # square, so the ground texture is not stretched


def ground_albedo(n):
    xs = np.linspace(X0, X1, n, endpoint=False) + (X1 - X0) / n / 2
    ys = np.linspace(Y0, Y1, n, endpoint=False) + (Y1 - Y0) / n / 2
    x, y = np.meshgrid(xs, ys)
    h = L.height(x, y)
    gy, gx = np.gradient(h, (Y1 - Y0) / n)
    slope = np.hypot(gx, gy)
    c = lambda s: np.array(hexc(s)[:3])
    mix = lambda a, b, k: a * (1 - k[..., None]) + b * k[..., None]
    n1, n2, n3 = L.fbm(x * .22, y * .22, 1), L.fbm(x * 1.6, y * 1.6, 5), L.vnoise(x * 9, y * 9, 7)
    a = mix(c('#5f8f3f') * np.ones(x.shape + (3,)), c('#8DBF5A'), L.smooth(.35, .62, n1))
    a = mix(a, c('#a9b85c'), L.smooth(.5, .7, n2) * .4)
    a = a * (.84 + .3 * n3[..., None])
    # flower meadows
    fl = (L.vnoise(x * 5, y * 5, 21) > .86) & (L.fbm(x * .15, y * .15, 31) > .5)
    a = mix(a, c('#f7a8cf'), fl * .75)
    a = mix(a, c('#e5cf9a') * (.9 + .15 * n3[..., None]), 1 - L.smooth(.6, 1.05, h + (n1 - .5) * .7))
    a = mix(a, c('#7f8076') * (.75 + .5 * n2[..., None]), L.smooth(.75, 1.15, slope + (n2 - .5) * .3))
    a = mix(a, c('#74766f') * (.7 + .6 * n2[..., None]), L.smooth(11, 14, h + n1 * 4) * .85)
    a = mix(a, c('#f4f8fa'), L.smooth(12.5, 14.5, h + (n1 - .5) * 6 - slope * 1.2))
    # cobbled paths
    pd = L.path_dist(x, y) + (n2 - .5) * .5
    gxid, gyid = np.floor(x / .55), np.floor(y / .42)
    off = np.where(gyid % 2 == 0, 0, .5)
    u, v = (x / .55 + off) % 1, y / .42 % 1
    tone = L.vnoise(np.floor(x / .55 + off) * 7.3, gyid * 3.1, 4)
    joint = np.minimum(np.minimum(u, 1 - u) * .55, np.minimum(v, 1 - v) * .42)
    cob = c('#d8c9a3') * (.72 + .4 * tone[..., None]) * (.62 + .38 * L.smooth(.015, .06, joint)[..., None])
    a = mix(a, cob, (1 - L.smooth(1.35, 1.6, pd)) * (h > .4))
    a = mix(a, c('#7f7a4d'), (L.smooth(1.4, 1.6, pd) - L.smooth(1.7, 2.3, pd)) * .5 * (h > .4))
    # working yard by the kiln, sand and brick dust
    kx, ky = L.PLACES['kiln'][:2]
    k = (1 - L.smooth(9, 14, np.hypot(x - kx, y - ky) + (n2 - .5) * 4)) * .85
    a = mix(a, c('#c98f62') * (.8 + .3 * n2[..., None]), k)
    lx, ly = L.PLACES['lodge'][:2]
    k = (1 - L.smooth(7, 15, np.hypot(x - lx, y - ly - 2) + (n1 - .5) * 9)) * .8 * L.smooth(1.4, 2.1, pd)
    a = mix(a, c('#eef4f5'), k)
    qx, qy, qr, ql = L.POND
    a = mix(a, c('#1f4a44'), (np.hypot(x - qx, y - qy) < qr + 2) * (1 - L.smooth(ql - .5, ql + .02, h)))
    a = mix(a, c('#2f6b6a'), 1 - L.smooth(-1.6, -.1, h))
    return a


def terrain():
    n = 200
    xs, ys = np.linspace(X0, X1, n + 1), np.linspace(Y0, Y1, n + 1)
    gx, gy = np.meshgrid(xs, ys)
    h = L.height(gx, gy)
    keep = np.zeros((n + 1, n + 1), bool)
    keep[:-1, :-1] = np.maximum.reduce([h[:-1, :-1], h[1:, :-1], h[:-1, 1:], h[1:, 1:]]) > -2.2
    idx = -np.ones((n + 1, n + 1), int)
    verts, faces = [], []

    def vi(j, i):
        if idx[j, i] < 0:
            idx[j, i] = len(verts)
            verts.append((xs[i], ys[j], h[j, i]))
        return int(idx[j, i])
    for j in range(n):
        for i in range(n):
            if keep[j, i]:
                faces.append((vi(j, i), vi(j, i + 1), vi(j + 1, i + 1), vi(j + 1, i)))
    me = bpy.data.meshes.new('terrain')
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name='LM')
    co = np.array([verts[l.vertex_index] for l in me.loops])
    uv.data.foreach_set('uv', np.stack([(co[:, 0] - X0) / (X1 - X0), (co[:, 1] - Y0) / (Y1 - Y0)], 1).ravel().astype(np.float32))
    hi = np.array([max(verts[v][2] for v in f) for f in faces])
    me.polygons.foreach_set('use_smooth', hi < 9)
    m = bpy.data.materials.new('ground')
    m.use_nodes = True
    nt = m.node_tree
    N = 3072 if MODE != 'preview' else 1536
    alb = ground_albedo(N)
    global GROUND_ALBEDO
    GROUND_ALBEDO = alb
    img = bpy.data.images.new('albedo', N, N, float_buffer=True, is_data=True)
    img.pixels.foreach_set(np.concatenate([alb, np.ones((N, N, 1))], 2).astype(np.float32).ravel())
    nt.nodes.clear()
    o, d, t = (nt.nodes.new(k) for k in ('ShaderNodeOutputMaterial', 'ShaderNodeBsdfDiffuse', 'ShaderNodeTexImage'))
    t.image = img
    nt.links.new(t.outputs['Color'], d.inputs['Color'])
    nt.links.new(d.outputs[0], o.inputs['Surface'])
    me.materials.append(m)
    ob = bpy.data.objects.new('terrain', me)
    coll.objects.link(ob)
    return ob


# ── trees, rocks, lamps, fences: coloured per vertex ─────────────
def flora():
    k = Kit('flora')
    rnd = random.Random(12)
    pts, lamps = [], []

    def free(x, y, r):
        if any(math.hypot(x - p[0], y - p[1]) < p[4] * .92 + r for p in L.PLACES.values()):
            return False
        if any(math.hypot(x - hx, y - hy) < 3.9 + r for hx, hy, *_ in L.HOUSES):
            return False
        # keep the view into each front door open
        for px, py, _, rot, pr in L.PLACES.values():
            fx, fy = math.sin(rot), -math.cos(rot)
            t = (x - px) * fx + (y - py) * fy
            if 0 < t < pr + 17 and abs((x - px) * fy - (y - py) * fx) < 7.5:
                return False
        if math.hypot(x - L.POND[0], y - L.POND[1]) < L.POND[2] + 1.6 + r:
            return False
        return float(L.path_dist(x, y)) > 1.9 + r and all(math.hypot(x - a, y - b) > 1.5 + r for a, b in pts)
    tries = 0
    while len(pts) < 330 and tries < 9000:
        tries += 1
        x, y = rnd.uniform(-60, 60), rnd.uniform(-50, 72)
        h = float(L.height(x, y))
        if not 1.15 < h < 13.5 or abs(float(L.height(x + .6, y)) - h) > .75:
            continue
        north = y > 24
        if float(L.fbm(x * .09, y * .09, 17)) < (.40 if north else .47) or not free(x, y, .9):
            continue
        pts.append((x, y))
        k.base = Matrix.Translation((x, y, h - .1)) @ Matrix.Rotation(rnd.uniform(0, 6.3), 4, 'Z')
        s = rnd.uniform(.8, 1.45)
        if north or rnd.random() < .22:
            cols = ['#2f5d3f', '#3b6e46', '#477c4a']
            k.cyl(0, 0, 0, .16 * s, .12 * s, .9 * s, B.WOODD, 5, smooth=False)
            for i in range(3):
                k.cyl(0, 0, (.7 + i * .95) * s, (1.35 - i * .34) * s, .04, 1.5 * s, B.SNOW if h > 8 and i == 2 else cols[i], 7, smooth=False, rot=i * .4)
        else:
            c = rnd.choice(['#6f9f45', '#86b552', '#5b8a3f', '#9dc266', '#d58ab0', '#e7b05a'] if rnd.random() < .8 else ['#F2a0c8'])
            k.cyl(0, 0, 0, .17 * s, .11 * s, 1.5 * s, B.WOODD, 5, smooth=False)
            k.ball(0, 0, 2.2 * s, 1.15 * s, c, 1, smooth=False, sz=1.05); k.ball(.62 * s, .2 * s, 1.75 * s, .7 * s, c, 1, smooth=False); k.ball(-.5 * s, -.32 * s, 1.85 * s, .74 * s, c, 1, smooth=False)
    for _ in range(150):
        x, y = rnd.uniform(-60, 60), rnd.uniform(-52, 72)
        h = float(L.height(x, y))
        if -.6 < h < 12 and free(x, y, .2):
            k.base = Matrix.Translation((x, y, h))
            r = rnd.uniform(.2, .7) * (1.5 if h < .8 else 1)
            k.ball(0, 0, 0, r, rnd.choice(['#8b8c82', '#77786f', '#9b9a8c']), 1, smooth=False, sz=.7)
    # stones and reeds around the koi pond
    qx, qy, qr, ql = L.POND
    for i in range(46):
        a = i * math.tau / 46 + rnd.uniform(-.05, .05)
        for rr in np.arange(qr - 2, qr + 3, .1):
            x, y = qx + rr * math.cos(a), qy + rr * math.sin(a)
            if float(L.height(x, y)) > ql - .05:
                break
        k.base = Matrix.Translation((x, y, ql - .05))
        k.ball(0, 0, 0, rnd.uniform(.28, .55), rnd.choice(['#a9aaa0', '#8b8c82', '#bdbcb0']), 1, smooth=False, sz=.65)
        if i % 5 == 0:
            for j in range(6):
                k.cyl(rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), 0, .03, .012, rnd.uniform(.7, 1.3), '#6f9c48', 4, smooth=False)
    # lamps, alternating sides of every path
    for line in L.PATHS:
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            d = math.hypot(bx - ax, by - ay)
            for i in range(max(1, int(d / 7.5))):
                t = (i + .5) / max(1, int(d / 7.5))
                s = 1 if (i + len(lamps)) % 2 else -1
                x, y = ax + (bx - ax) * t - (by - ay) / d * 1.95 * s, ay + (by - ay) * t + (bx - ax) / d * 1.95 * s
                if float(L.path_dist(x, y)) < 1.7 or any(math.hypot(x - q[0], y - q[1]) < 4 for q in lamps) or any(math.hypot(x - p[0], y - p[1]) < p[4] * .62 for p in L.PLACES.values()):
                    continue
                h = float(L.height(x, y))
                k.base = Matrix.Translation((x, y, h - .05))
                k.cyl(0, 0, 0, .13, .1, .3, B.CARB, 6, smooth=False); k.cyl(0, 0, .3, .05, .045, 2.3, B.CARB, 6)
                k.cyl(0, 0, 2.6, .12, .2, .36, '#ffdca0', 6, glow=5, smooth=False); k.cyl(0, 0, 2.96, .27, .03, .22, B.CARB, 6, smooth=False)
                lamps.append((x, y, h + 2.75))
    # picket fences beside the cottages
    for hx, hy, r, *_ in L.HOUSES:
        k.base = Matrix.Translation((hx, hy, float(L.height(hx, hy)) - .05)) @ Matrix.Rotation(math.radians(r), 4, 'Z')
        for s in (-1, 1):
            for i in range(7):
                k.box(s * 3.3, -2.6 + i * .7, 0, .08, .14, .75, B.CREAM, 0)
            k.box(s * 3.3, -.5, .5, .05, 4.4, .08, B.CREAM, 0); k.box(s * 3.3, -.5, .25, .05, 4.4, .08, B.CREAM, 0)
    return k, lamps


# ── assemble ─────────────────────────────────────────────────────
t0 = time.time()
objs = {}
objs['terrain'] = terrain()
places = {}
for name, fn in B.BUILD.items():
    x, y, z, rot, pad = L.PLACES[name]
    k = Kit(name, (x, y, z - .02), rot)
    fn(k)
    places[name] = dict(x=x, y=y, z=z, rot=rot, pad=pad)
    if name == 'hq':
        flower_z = k.flower_z
    objs[name] = k.build(MATS, coll)
objs['town'] = B.town().build(MATS, coll)
fk, lamps = flora()
objs['flora'] = fk.build(MATS, coll)
x, y, z, rot, _ = L.PLACES['hq']
fl = Kit('flower')
fl.petal_flower(0, 0, 0, 2.5, B.PHOS, '#CC0074', glow=1.0)
flower = fl.build(MATS, coll)
flower.matrix_world = Matrix.Translation((x, y + 1.2, z + flower_z)) @ Matrix.Rotation(.35, 4, 'Z')

wm = bpy.data.meshes.new('sea')
wm.from_pydata([(-600, -600, 0), (600, -600, 0), (600, 600, 0), (-600, 600, 0)], [], [(0, 1, 2, 3)])
sea = bpy.data.objects.new('sea', wm)
coll.objects.link(sea)
sm = bpy.data.materials.new('sea')
sm.use_nodes = True
bs = sm.node_tree.nodes['Principled BSDF']
bs.inputs['Base Color'].default_value = hexc('#1d5358')
bs.inputs['Roughness'].default_value = .16
wm.materials.append(sm)


def light(kind, loc, energy, col, **kw):
    d = bpy.data.lights.new(kind, kind)
    d.energy, d.color = energy, hexc(col)[:3]
    for a, b in kw.items():
        setattr(d, a, b)
    o = bpy.data.objects.new(kind, d)
    o.location = loc
    coll.objects.link(o)
    return o


sun = light('SUN', (0, 0, 50), 3.4, '#ffb877', angle=.035)
sun.rotation_euler = Vector((.72, .55, -.52)).to_track_quat('-Z', 'Y').to_euler()  # low, from the south-west
for lx, ly, lz in lamps:
    light('POINT', (lx, ly, lz + .55), 26, '#ffb765', shadow_soft_size=.2)
hx, hy, hz = L.PLACES['hq'][:3]
light('POINT', (hx, hy - 8, hz + 4), 120, '#F25AA8', shadow_soft_size=.8)
kx, ky, kz, kr, _ = L.PLACES['kiln']
light('POINT', (kx, ky, kz + 7), 60, '#ff8a3a', shadow_soft_size=1)

w = bpy.data.worlds.new('sky')
w.use_nodes = True
sc.world = w
nt = w.node_tree
bg = nt.nodes['Background']
tc, sep, ramp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], ramp.inputs[0])
nt.links.new(ramp.outputs[0], bg.inputs[0])
SKY = [(0, '#f7b98d'), (.1, '#e59aa5'), (.28, '#8f8fb5'), (.6, '#4b6d92'), (1, '#2f4f73')]
els = ramp.color_ramp.elements
els[0].position, els[0].color = SKY[0][0], hexc(SKY[0][1])
els[1].position, els[1].color = SKY[-1][0], hexc(SKY[-1][1])
for p, c in SKY[1:-1]:
    els.new(p).color = hexc(c)
bg.inputs[1].default_value = .85
tris = {n: sum(len(p.vertices) - 2 for p in o.data.polygons) for n, o in objs.items()}
print('built in %.1fs' % (time.time() - t0), tris, 'total', sum(tris.values()), 'lamps', len(lamps), flush=True)


def camera(loc, target, fov=38):
    c = bpy.data.objects.get('cam')
    if not c:
        c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
        coll.objects.link(c)
        sc.camera = c
    c.data.type = 'PERSP'
    c.data.angle = math.radians(fov)
    c.data.clip_end = 3000
    c.location = loc
    c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def tone(a):
    """Shared by the lightmaps and the stills so both match: gentle shoulder, then sRGB."""
    a = np.maximum(a * EXPOSURE, 0)
    k = .68
    curve = lambda v: np.where(v < k, v, k + (1 - k) * (1 - np.exp(-(v - k) / (1 - k) * .8)))
    m = a.max(-1, keepdims=True)
    a = curve(a) * .3 + a * (curve(m) / np.maximum(m, 1e-5)) * .7  # keep lamp light warm instead of clipping to yellow
    return np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.maximum(a, 1e-6), 1 / 2.4) - .055)


def render(path, w_, h_, samples=48, transparent=False):
    sc.render.resolution_x, sc.render.resolution_y = w_, h_
    sc.cycles.samples = samples
    sc.render.film_transparent = transparent
    tmp = os.path.join(OUT, '_r.exr')
    sc.render.image_settings.file_format = 'OPEN_EXR'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = tmp
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(tmp)
    a = np.array(im.pixels[:], np.float32).reshape(h_, w_, 4)[::-1]
    bpy.data.images.remove(im)
    os.remove(tmp)
    al = a[..., 3:4]
    rgb = tone(np.where(al > 0, a[..., :3] / np.maximum(al, 1e-4), 0)) if transparent else tone(a[..., :3])
    out = np.concatenate([rgb, al], 2) if transparent else rgb
    Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).save(path)


def front(name, dist, up, look=3.5, side=0.0):
    p = places[name]
    fx, fy = math.sin(p['rot']), -math.cos(p['rot'])
    return ((p['x'] + fx * dist - fy * side, p['y'] + fy * dist + fx * side, p['z'] + up), (p['x'], p['y'], p['z'] + look))


VIEW = {'hq': (30, 7, 8), 'exchange': (22, 6, 4.2), 'resume': (25, 7, 7), 'lodge': (22, 5, 4), 'toto': (21, 6, 3), 'kiln': (28, 9, 6), 'cinema': (24, 6, 4.5), 'lighthouse': (24, 5, 5.5)}
if MODE in ('preview', 'stills'):
    pk = Kit('pond')
    pk.cyl(L.POND[0], L.POND[1], L.POND[3] - .02, L.POND[2] + 1, L.POND[2] + 1, .02, '#1d5358', 40)
    pond = pk.build([sm, sm], coll)
    objs['pond'] = pond
if MODE == 'preview':
    which = ONLY or ['island'] + list(VIEW)
    for n in which:
        if n == 'south':
            camera((6, -78, 24), (8, -30, 0), 45)
        elif n == 'island':
            camera((14, -128, 74), (0, 6, 0), 42)
        else:
            camera(*front(n, *VIEW[n], side=5), 45)
        render(os.path.join(OUT, f'pv_{n}.png'), *((1280, 800) if n == 'island' else (800, 520)), samples=40)
        print(n, round(time.time() - t0), flush=True)

if MODE == 'stills':
    camera((14, -128, 74), (0, 6, 0), 42)
    render(os.path.join(OUT, 'poster.png'), 2000, 1250, 160)
    for n in VIEW:
        for o in list(objs.values()) + [sea, flower]:
            o.hide_render = not (o.name == n or (n == 'hq' and o is flower))
        p = places[n]
        pts = [objs[n].matrix_world @ v.co for v in objs[n].data.vertices] + ([flower.matrix_world @ v.co for v in flower.data.vertices] if n == 'hq' else [])
        zmin = p['z'] - .1
        pts = [q for q in pts if q.z > zmin]
        a = p['rot'] + .5
        d = Vector((math.sin(a), -math.cos(a), .42)).normalized()
        mid = sum(pts, Vector()) / len(pts)
        camera(mid + d * 200, mid, 20)
        cam = sc.camera
        bpy.context.view_layer.update()
        inv = cam.matrix_world.inverted()
        q = [inv @ v for v in pts]
        xs, ys = [v.x for v in q], [v.y for v in q]
        cam.data.type = 'ORTHO'
        ww, hh = max(xs) - min(xs), max(ys) - min(ys)
        cam.data.ortho_scale = max(ww, hh) * 1.04
        cam.location = cam.matrix_world @ Vector(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, 0))
        H = 420
        W = int(H * ww / hh)
        if W > 640:
            H, W = int(640 * hh / ww), 640
        render(os.path.join(OUT, f'mini_{n}.png'), W, H, 96, True)
        print('mini', n, W, H, flush=True)


# ── bake ─────────────────────────────────────────────────────────
def bake(name):
    ob = objs[name]
    t1 = time.time()
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    sc.cycles.use_denoising = False
    if name == 'flora':
        if 'Bake' not in ob.data.color_attributes:
            ob.data.color_attributes.new('Bake', 'FLOAT_COLOR', 'CORNER')
        ob.data.color_attributes.active_color = ob.data.color_attributes['Bake']
        sc.cycles.samples = SPP
        bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
        a = np.empty(len(ob.data.loops) * 4, np.float32)
        ob.data.color_attributes['Bake'].data.foreach_get('color', a)
        np.save(os.path.join(OUT, 'flora.npy'), a)
        print('baked flora', round(time.time() - t1), flush=True)
        return
    n = SIZE.get(name, 512 if DRAFT else 1024)
    img = bpy.data.images.new('lm_' + name, n, n, float_buffer=True, is_data=True)
    for m in ob.data.materials:
        tn = m.node_tree.nodes.new('ShaderNodeTexImage')
        tn.image = img
        for q in m.node_tree.nodes:
            q.select = False
        tn.select = True
        m.node_tree.nodes.active = tn
    sc.cycles.samples = SPP
    bpy.ops.object.bake(type='COMBINED', margin=6, margin_type='EXTEND')
    a = np.empty(n * n * 4, np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(n, n, 4)[::-1, :, :3]
    np.save(os.path.join(OUT, f'lm_{name}.npy'), a.astype(np.float16))
    print('baked', name, n, round(time.time() - t1), 's', flush=True)


STRIP = .97  # everything above this v is a palette for things that glow
CELL = 12


def unwrap(ob):
    """Painted faces get their own lightmap space; glowing ones share flat palette cells, so signs stay crisp."""
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    me = ob.data
    uvl = me.uv_layers.new(name='LM')
    n = SIZE.get(ob.name, 512 if DRAFT else 1024)
    mi = np.empty(len(me.polygons), np.int32)
    me.polygons.foreach_get('material_index', mi)
    me.polygons.foreach_set('select', mi == 0)
    bpy.context.tool_settings.mesh_select_mode = (False, False, True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=1.6 / n, margin_method='ADD', scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    uvl = me.uv_layers['LM']
    uv = np.empty(len(me.loops) * 2, np.float32)
    uvl.data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2)
    uv[:, 1] *= STRIP - 4 / n
    col = me.color_attributes['Col'].data
    pal = {}
    front = ob.data.polygons
    for f in front:
        if f.material_index != 1:
            continue
        c = tuple(round(v, 3) for v in col[f.loop_start].color[:3])
        i = pal.setdefault(c, len(pal))
        per = n // CELL
        for l in range(f.loop_start, f.loop_start + f.loop_total):
            uv[l] = ((i % per + .5) * CELL / n, 1 - (i // per + .5) * CELL / n)
    assert len(pal) <= (n // CELL) * int((1 - STRIP) * n // CELL), (ob.name, len(pal))
    uvl.data.foreach_set('uv', uv.ravel())
    PALETTE[ob.name] = list(pal)


PALETTE = {}


def cull(ob):
    """Delete faces buried inside other solids or under the ground, so the lightmap is spent on what shows."""
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    tree = BVHTree.FromBMesh(bm)
    gone = []
    for f in bm.faces:
        c = f.calc_center_median()
        pts = [c] + [c.lerp(v.co, k) for v in f.verts for k in (.5, .94)]
        n = f.normal
        buried = True
        for q in pts:
            if q.z < float(L.height(q.x, q.y)) - .02 and q.z > .1:
                continue
            hit = tree.ray_cast(q + n * .012, n + Vector((.031, .017, .023)))
            if hit[0] is None or hit[1].dot(n) < 0:
                buried = False
                break
        if buried:
            gone.append(f)
    a = sum(f.calc_area() for f in bm.faces)
    b = sum(f.calc_area() for f in gone)
    print(f'{ob.name}: culled {len(gone)} of {len(bm.faces)} faces, {b / a:.0%} of the area', flush=True)
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    bm.to_mesh(ob.data)
    bm.free()


if MODE in ('bake', 'export'):
    for n, o in objs.items():
        if n not in ('terrain', 'flora'):
            cull(o)
            unwrap(o)
    print('unwrapped', round(time.time() - t0), flush=True)
    if MODE == 'bake':
        for n in ONLY or list(objs):
            bake(n)
    for n in objs:
        f = os.path.join(OUT, f'lm_{n}.npy')
        if os.path.exists(f) and (not ONLY or n in ONLY):
            a = np.load(f).astype(np.float32)
            guide = None
            if n == 'terrain':
                q = (np.arange(len(a)) + .5) * len(GROUND_ALBEDO) / len(a)
                q = q.astype(int)
                guide = GROUND_ALBEDO[::-1][q][:, q]
            a = denoise(a, guide)
            for i, c in enumerate(PALETTE.get(n, [])):
                per = len(a) // CELL
                y0, x0 = i // per * CELL, i % per * CELL
                a[y0:y0 + CELL, x0:x0 + CELL] = c
            Image.fromarray((np.clip(tone(a), 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, f'lm_{n}.png'))
    fc = os.path.join(OUT, 'flora.npy')
    me = objs['flora'].data
    if os.path.exists(fc):
        a = tone(np.load(fc).reshape(-1, 4)[:, :3])
        a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)  # vertex colours are read as linear
        if 'Bake' not in me.color_attributes:
            me.color_attributes.new('Bake', 'FLOAT_COLOR', 'CORNER')
        me.color_attributes['Bake'].data.foreach_set('color', np.concatenate([a, np.ones((len(a), 1))], 1).astype(np.float32).ravel())
        me.color_attributes.remove(me.color_attributes['Col'])
        me.color_attributes.active_color = me.color_attributes['Bake']
    sea.hide_set(True)
    for o in bpy.context.selected_objects:
        o.select_set(False)
    one = bpy.data.materials.new('baked')
    for n, o in list(objs.items()) + [('flower', flower)]:
        o.select_set(True)
        if n not in ('flora', 'flower'):
            for c in list(o.data.color_attributes):
                o.data.color_attributes.remove(c)
        o.data.materials.clear()
        o.data.materials.append(one)
        o.data.polygons.foreach_set('material_index', np.zeros(len(o.data.polygons), np.int32))
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'village.glb'), use_selection=True, export_normals=False, export_materials='NONE',
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_yup=True)
    # walkable ground + footprints, in three.js axes (x, z = -y)
    m = 153
    gx, gy = np.meshgrid(np.linspace(X0, X1, m), np.linspace(Y0, Y1, m))
    g = L.height(gx, gy)
    json.dump(dict(
        ground=dict(x0=X0, y0=Y0, step=(X1 - X0) / (m - 1), n=m, h=[round(float(v) * 20) for v in g.ravel()]),
        places=places, lamps=[[round(v, 2) for v in l] for l in lamps], houses=[[h[0], h[1]] for h in L.HOUSES],
        paths=L.PATHS, pond=L.POND, bridge=B.BRIDGE, flower=[x, y + 1.2, round(z + flower_z, 2)]), open(os.path.join(OUT, 'village.json'), 'w'), separators=(',', ':'))
    print('exported', round(time.time() - t0), flush=True)
