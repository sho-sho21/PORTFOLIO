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
SIZE = {'terrain': 1024} if DRAFT else {'terrain': 2048, 'hq': 2048, 'town': 2048, 'resume': 1536, 'cinema': 1536, 'kiln': 1536}
SPP = 16 if DRAFT else 48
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
def paint():
    """Weathered paint. Vertex colour picks the hue; nodes add brick courses, plaster stains,
    rain streaks and dirt in the corners. All of it is baked, so it costs the browser nothing."""
    m = bpy.data.materials.new('paint')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()

    def N(kind, *ins, **props):
        n = nt.nodes.new('ShaderNode' + kind)
        for a, v in props.items():
            setattr(n, a, v)
        for i, v in enumerate(ins):
            if v is None:
                continue
            if isinstance(v, bpy.types.NodeSocket):
                nt.links.new(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n
    M = lambda op, *a: N('Math', *a, operation=op).outputs[0]
    V = lambda op, *a: N('VectorMath', *a, operation=op)
    ramp = lambda x, lo, hi: N('MapRange', x, lo, hi, 0., 1.).outputs[0]
    col = N('VertexColor', layer_name='Col').outputs['Color']
    geo = N('NewGeometry')
    P, G = geo.outputs['Position'], geo.outputs['True Normal']
    nz = N('SeparateXYZ', G).outputs[2]
    wall = ramp(M('ABSOLUTE', nz), .5, .3)
    # flat wall coordinates whatever way the wall faces
    side = V('NORMALIZE', V('CROSS_PRODUCT', G, (0, 0, 1)).outputs[0]).outputs[0]
    uv = N('CombineXYZ', V('DOT_PRODUCT', P, side).outputs['Value'], N('SeparateXYZ', P).outputs[2], 0.).outputs[0]
    rgb = N('SeparateColor', col)
    r, g = rgb.outputs[0], rgb.outputs[1]
    red = M('MULTIPLY', ramp(M('DIVIDE', r, M('ADD', g, .001)), 2.6, 3.4), M('MULTIPLY', wall, ramp(r, .12, .2)))
    bk = N('TexBrick', uv, (1, 1, 1, 1), (.55, .5, .5, 1), (.9, .85, .78, 1), 1.)
    bk.inputs['Mortar Size'].default_value = .022
    bk.inputs['Brick Width'].default_value, bk.inputs['Row Height'].default_value = .46, .17
    n1 = N('TexNoise', P); n1.inputs['Scale'].default_value = .55; n1.inputs['Detail'].default_value = 6
    n2 = N('TexNoise', P); n2.inputs['Scale'].default_value = 7; n2.inputs['Detail'].default_value = 5
    st = N('TexNoise', V('MULTIPLY', P, (1.3, 1.3, .12)).outputs[0]); st.inputs['Detail'].default_value = 5
    f = lambda n: n.outputs[0]
    hsv = N('HueSaturation', .5, .82, .8, 1., col).outputs[0]
    mul = lambda c, k, fac=1.: N('MixRGB', fac, c, k, blend_type='MULTIPLY').outputs[0]
    grey = lambda x: N('CombineColor', x, x, x).outputs[0]
    c = mul(hsv, bk.outputs[0], red)
    c = mul(c, grey(N('MapRange', f(n1), .3, .7, .55, 1.12).outputs[0]))
    c = mul(c, grey(N('MapRange', f(n2), .3, .7, .74, 1.12).outputs[0]))
    c = mul(c, grey(N('MapRange', f(st), .36, .64, .68, 1.06).outputs[0]), wall)
    ao = N('AmbientOcclusion', samples=6); ao.inputs['Distance'].default_value = .7
    c = N('MixRGB', N('MapRange', ao.outputs['AO'], .35, .95, .82, 0.).outputs[0], c, (.012, .013, .01, 1)).outputs[0]
    bump = N('Bump', .45, .05); bump.inputs['Height'].default_value = 0
    h = M('ADD', M('MULTIPLY', f(n2), .6), M('MULTIPLY', M('SUBTRACT', 1., bk.outputs[1]), M('MULTIPLY', red, 1.)))
    nt.links.new(h, bump.inputs['Height'])
    d = N('BsdfDiffuse', c)
    nt.links.new(bump.outputs[0], d.inputs['Normal'])
    nt.links.new(d.outputs[0], N('OutputMaterial').inputs['Surface'])
    return m


def glow():
    m = bpy.data.materials.new('glow')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out, at, sh = (nt.nodes.new(k) for k in ('ShaderNodeOutputMaterial', 'ShaderNodeVertexColor', 'ShaderNodeEmission'))
    at.layer_name = 'Col'
    nt.links.new(at.outputs['Color'], sh.inputs['Color'])
    nt.links.new(sh.outputs[0], out.inputs['Surface'])
    return m


MATS = [paint(), glow()]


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
    a = mix(a, c('#c06a8e'), fl * .4)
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
    # drain it: wet grass, dark earth, only the snow and the cobbles keep their light
    lum = a @ np.array([.3, .59, .11])
    a = lum[..., None] * .42 + a * .58
    mud = L.smooth(.44, .62, L.fbm(x * .5, y * .5, 51)) * (h > 1) * (h < 9)
    a = mix(a, c('#3a3127') * (.7 + .5 * n2[..., None]), mud * .6 * L.smooth(1.3, 1.8, pd))
    return a * .72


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
    N = 2048 if MODE != 'preview' else 1536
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
            cols = ['#1f3b2c', '#26442f', '#2c4a33']
            k.cyl(0, 0, 0, .16 * s, .12 * s, .9 * s, B.WOODD, 5, smooth=False)
            for i in range(3):
                k.cyl(0, 0, (.7 + i * .95) * s, (1.35 - i * .34) * s, .04, 1.5 * s, B.SNOW if h > 8 and i == 2 else cols[i], 7, smooth=False, rot=i * .4)
        else:
            root = k.base.copy()

            def branch(m, length, rad, depth):
                k.base = m
                k.cyl(0, 0, 0, rad, rad * .55, length, '#4a4038', 5 if depth else 6, smooth=False)
                if depth == 0:
                    return
                for q in range(3 if depth > 1 else 2):
                    at = length * rnd.uniform(.55, .97)
                    branch(m @ Matrix.Translation((0, 0, at)) @ Matrix.Rotation(q * 2.1 + rnd.uniform(-.5, .5), 4, 'Z') @ Matrix.Rotation(rnd.uniform(.45, .95), 4, 'X'),
                           length * rnd.uniform(.5, .72), rad * .52, depth - 1)
            branch(root @ Matrix.Rotation(rnd.uniform(-.1, .1), 4, 'X'), 2.3 * s, .17 * s, 2)
            if rnd.random() < .3:  # a few keep their last leaves
                lc = rnd.choice(['#8a3a2c', '#7c2f4e', '#8a5a2a'])
                for q in range(3):
                    k.base = root
                    k.ball(rnd.uniform(-.8, .8) * s, rnd.uniform(-.8, .8) * s, rnd.uniform(2.4, 3.4) * s, .55 * s, lc, 1, smooth=False)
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
bs.inputs['Base Color'].default_value = hexc('#0a1a20')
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


# moon: high behind the north-west peaks, so roofs get a cold rim and the fronts belong to the lamps
sun = light('SUN', (0, 0, 50), 1.15, '#9fc0ee', angle=.012)
MOON = Vector((-.58, .42, .62)).normalized()
sun.rotation_euler = (-MOON).to_track_quat('-Z', 'Y').to_euler()
for lx, ly, lz in lamps:
    light('POINT', (lx, ly, lz + .55), 62, '#ff9d4a', shadow_soft_size=.14)


def at(name, x, y, z, energy, col, size=.5):
    px, py, pz, r, _ = L.PLACES[name]
    light('POINT', (px + x * math.cos(r) - y * math.sin(r), py + x * math.sin(r) + y * math.cos(r), pz + z), energy, col, shadow_soft_size=size)


# every building is lit in its own colour
at('hq', 0, -7.5, 5.5, 420, '#ff3f9a'); at('hq', -7, -7, 2.5, 150, '#7ff5ef'); at('hq', 7.5, -5.5, 2.5, 130, '#8dff6a')
at('exchange', 0, -6.6, 2.6, 260, '#5aa2ff'); at('exchange', 6.6, -6.2, 2, 90, '#5dff9a'); at('exchange', 0, -7.4, 6.5, 120, '#6fb2ff')
at('resume', 0, -6.4, 3.4, 260, '#ffb861'); at('resume', -5, -6, 1.4, 90, '#ff9d4a'); at('resume', 5, -6, 1.4, 90, '#ff9d4a')
at('lodge', 1.6, -6, 1.3, 330, '#ff6a24', .3); at('lodge', -2, -5.6, 3.6, 70, '#ffb861')
at('toto', -2.4, -4.6, 2.6, 90, '#ffb861'); at('toto', 3.2, -7, 1.8, 170, '#a6ff7a'); at('toto', -6, -6, 1.6, 70, '#a6ff7a')
for i in range(6):
    q = i * math.tau / 6 + .5
    at('kiln', 9.6 * math.cos(q), 1.8 + 6.6 * math.sin(q), 1.1, 150, '#ff5a1c', .3)
at('kiln', 0, 1.8, 21.5, 120, '#ff5a1c')
at('cinema', -1.5, -6.6, 3, 330, '#ffae52'); at('cinema', 8.2, -2.6, 3.4, 170, '#8fb4ff', 1); at('cinema', -8.6, -5, 6, 120, '#ff3a4a')
at('lighthouse', 0, -3.4, 2, 90, '#ffb861'); at('lighthouse', 4.2, -5.2, 2, 130, '#7ff5ef')
gx, gy = L.GATE
light('POINT', (gx, gy - 4, 5), 260, '#ff5aa8', shadow_soft_size=.5)

w = bpy.data.worlds.new('sky')
w.use_nodes = True
sc.world = w
nt = w.node_tree
bg = nt.nodes['Background']
tc, sep, ramp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], ramp.inputs[0])
nt.links.new(ramp.outputs[0], bg.inputs[0])
SKY = [(0, '#2c4350'), (.1, '#223744'), (.28, '#182a38'), (.6, '#101c29'), (1, '#0a121c')]
els = ramp.color_ramp.elements
els[0].position, els[0].color = SKY[0][0], hexc(SKY[0][1])
els[1].position, els[1].color = SKY[-1][0], hexc(SKY[-1][1])
for p, c in SKY[1:-1]:
    els.new(p).color = hexc(c)
bg.inputs[1].default_value = 1.6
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
if MODE in ('preview', 'stills', 'shots'):
    pk = Kit('pond')
    pk.cyl(L.POND[0], L.POND[1], L.POND[3] - .02, L.POND[2] + 1, L.POND[2] + 1, .02, '#0a1a20', 40)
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
    key = light('SUN', (0, 0, 60), 1.6, '#cfe2ff', angle=.1)
    key.rotation_euler = Vector((-.35, .75, -.6)).to_track_quat('-Z', 'Y').to_euler()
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


# ── shots: the pictures on the case-study pages ──────────────────
# Same buildings, but with what a browser cannot afford: light scattering in mist, wet reflections, a real lens.
SHOTS = {  # eye and target in the building's own axes (x right, -y in front), height, field of view
    'hq': ((-3.6, -25.5, 1.5), (.4, 0, 7.6), 56),
    'exchange': ((-5, -21, 1.6), (1.4, -2, 4.6), 54),
    'lodge': ((-5, -18, 5.6), (2.4, -1, 3), 52),
    'kiln': ((-7, -25, 7.5), (1.2, 0, 6.6), 56),
    'toto': ((-4, -19.5, 1.8), (.3, -1, 3.1), 52),
    'cinema': ((-3.4, -21.5, 1.7), (.4, -2, 4.9), 58),
}


FILM = (8.2, .95, 3.75, 3.05, 1.83)  # centre and half size of the open-air screen


def gloss():
    """Everything has just been rained on."""
    for m in {m for o in objs.values() for m in o.data.materials} - {MATS[1], sm}:
        nt = m.node_tree
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        base = out.inputs['Surface'].links[0].from_socket
        new, ln = nt.nodes.new, nt.links.new
        geo, nz = new('ShaderNodeNewGeometry'), new('ShaderNodeSeparateXYZ')
        ln(geo.outputs['True Normal'], nz.inputs[0])
        up = new('ShaderNodeMapRange'); up.inputs['From Min'].default_value, up.inputs['From Max'].default_value = .8, .97
        ln(nz.outputs[2], up.inputs['Value'])
        no = new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value, no.inputs['Detail'].default_value = .42, 5
        ln(geo.outputs['Position'], no.inputs['Vector'])
        pud = new('ShaderNodeMapRange'); pud.inputs['From Min'].default_value, pud.inputs['From Max'].default_value = .47, .6
        ln(no.outputs[0], pud.inputs['Value'])
        wet = new('ShaderNodeMath'); wet.operation = 'MULTIPLY'
        ln(up.outputs[0], wet.inputs[0]); ln(pud.outputs[0], wet.inputs[1])
        fr = new('ShaderNodeLayerWeight'); fr.inputs['Blend'].default_value = .32
        rough = new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value, rough.inputs['To Max'].default_value = .38, .05
        ln(wet.outputs[0], rough.inputs['Value'])
        k = new('ShaderNodeMapRange'); k.inputs['To Min'].default_value, k.inputs['To Max'].default_value = .25, 1.
        ln(wet.outputs[0], k.inputs['Value'])
        fac = new('ShaderNodeMath'); fac.operation = 'MULTIPLY'
        ln(fr.outputs['Fresnel'], fac.inputs[0]); ln(k.outputs[0], fac.inputs[1])
        gl, mix = new('ShaderNodeBsdfGlossy'), new('ShaderNodeMixShader')
        ln(rough.outputs[0], gl.inputs['Roughness'])
        ln(fac.outputs[0], mix.inputs[0]); ln(base, mix.inputs[1]); ln(gl.outputs[0], mix.inputs[2])
        ln(mix.outputs[0], out.inputs['Surface'])
    # rooms behind the lit windows are not evenly bright
    nt = MATS[1].node_tree
    em = next(n for n in nt.nodes if n.type == 'EMISSION')
    geo, no, mr = nt.nodes.new('ShaderNodeNewGeometry'), nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeMapRange')
    no.inputs['Scale'].default_value, no.inputs['Detail'].default_value = 1.1, 3
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (4.5, 4.5, .55)  # curtains
    nt.links.new(geo.outputs['Position'], mp.inputs[0])
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = .3, .7
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .2, .82
    nt.links.new(mp.outputs[0], no.inputs['Vector'])
    nt.links.new(no.outputs[0], mr.inputs['Value'])
    nt.links.new(mr.outputs[0], em.inputs['Strength'])


def local(name, x, y, z):
    p = places[name]
    c, s_ = math.cos(p['rot']), math.sin(p['rot'])
    return Vector((p['x'] + x * c - y * s_, p['y'] + x * s_ + y * c, z))


def clear_view(eye, to):
    """Take trees out of the way, as a location scout would."""
    if 'whole' not in clear_view.__dict__:
        clear_view.whole = objs['flora'].data
    me = clear_view.whole.copy()
    bm = bmesh.new(); bm.from_mesh(me)
    a = (to - eye).to_2d(); D = a.length; a.normalize()
    gone = []
    for f in bm.faces:
        q = f.calc_center_median().to_2d() - eye.to_2d()
        t, u = q.dot(a), abs(q.x * a.y - q.y * a.x)
        if -6 < t < D + 4 and u < 5 + t * .55:
            gone.append(f)
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    bm.to_mesh(me); bm.free()
    objs['flora'].data = me


def rain(eye, to):
    rng = np.random.default_rng(5)
    a = (to - eye).normalized()
    side = a.cross(Vector((0, 0, 1))).normalized()
    vs, fs = [], []
    for _ in range(900):
        t = rng.uniform(3, 26)
        c = eye + a * t + side * rng.uniform(-.8, .8) * t + Vector((0, 0, rng.uniform(-.5, .6) * t))
        h, w = rng.uniform(.25, .6), .0022 + .00045 * t
        k = len(vs)
        vs += [c - side * w, c + side * w, c + side * (w + h * .09) + Vector((0, 0, h)), c + side * (h * .09 - w) + Vector((0, 0, h))]
        fs.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new('rain'); me.from_pydata(vs, [], fs)
    m = bpy.data.materials.get('rain')
    if not m:
        m = bpy.data.materials.new('rain'); m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        n = [nt.nodes.new(x) for x in ('ShaderNodeBsdfTransparent', 'ShaderNodeEmission', 'ShaderNodeMixShader', 'ShaderNodeOutputMaterial')]
        n[1].inputs['Color'].default_value = hexc('#bcd4e4'); n[1].inputs['Strength'].default_value = .55
        n[2].inputs[0].default_value = .2
        nt.links.new(n[0].outputs[0], n[2].inputs[1]); nt.links.new(n[1].outputs[0], n[2].inputs[2]); nt.links.new(n[2].outputs[0], n[3].inputs[0])
    me.materials.append(m)
    o = bpy.data.objects.get('rain') or bpy.data.objects.new('rain', me)
    o.data = me
    if o.name not in coll.objects:
        coll.objects.link(o)
    o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_volume_scatter = False


def clouds():
    nt = w.node_tree
    no, mr, mx = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeMapRange'), nt.nodes.new('ShaderNodeMath')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 5)
    nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], no.inputs['Vector'])
    no.inputs['Scale'].default_value, no.inputs['Detail'].default_value, no.inputs['Roughness'].default_value = 1.5, 9, .58
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = .36, .68
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .35, 3.2
    nt.links.new(no.outputs[0], mr.inputs['Value']); nt.links.new(mr.outputs[0], bg.inputs[1])


def grade(path):
    """Lens and film: bloom, contrast, cool shadows, falloff to the corners, grain."""
    from PIL import ImageFilter
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255
    h_, w_ = a.shape[:2]
    hi = np.clip((a - .6) / .4, 0, 1) * a
    bloom = sum(np.asarray(Image.fromarray((hi * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w_ * r))).astype(np.float32) / 255 for r in (.006, .022, .06))
    a = 1 - (1 - a) * (1 - np.clip(bloom * .3, 0, 1))
    a = a * 1.16
    a = np.clip(a + (a - .32) * .3 * np.clip(1.4 - a, 0, 1), 0, 1)
    l = a.mean(-1, keepdims=True)
    a = l + (a - l) * 1.16
    a += (1 - np.clip(l * 3, 0, 1)) * np.array([-.004, .004, .012], np.float32)
    y, x = np.mgrid[-1:1:h_ * 1j, -1:1:w_ * 1j]
    a *= (1 - .3 * np.clip(x * x * .7 + y * y * .7 - .25, 0, 1))[..., None]
    a += np.random.default_rng(1).normal(0, .009, (h_, w_, 1))
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(path)


def film_on_screen():
    me = bpy.data.meshes.new('film')
    x, y, z, a, b = FILM
    z += places['cinema']['z']
    me.from_pydata([local('cinema', *q) for q in ((x - a, y, z - b), (x + a, y, z - b), (x + a, y, z + b), (x - a, y, z + b))], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='uv')
    for i, q in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = q
    m = bpy.data.materials.new('film'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    im, em, out = nt.nodes.new('ShaderNodeTexImage'), nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeOutputMaterial')
    im.image = bpy.data.images.load(os.path.join(HERE, '..', 'media-src', 'film-afsanay.jpg'))
    em.inputs['Strength'].default_value = .8
    nt.links.new(im.outputs[0], em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
    me.materials.append(m)
    o = bpy.data.objects.new('film', me)
    coll.objects.link(o)


if MODE == 'shots':
    small = 'small' in ONLY
    gloss()
    clouds()
    film_on_screen()
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 11))
    mist = bpy.context.object
    mist.scale = (170, 170, 24)
    m = bpy.data.materials.new('mist'); m.use_nodes = True
    m.node_tree.nodes.clear()
    v, out = m.node_tree.nodes.new('ShaderNodeVolumeScatter'), m.node_tree.nodes.new('ShaderNodeOutputMaterial')
    v.inputs['Density'].default_value, v.inputs['Anisotropy'].default_value = .011, .55
    v.inputs['Color'].default_value = hexc('#c4d8e6')
    m.node_tree.links.new(v.outputs[0], out.inputs['Volume'])
    mist.data.materials.append(m)
    sc.cycles.volume_bounces = 1
    sc.cycles.max_bounces = 6
    for n in [n for n in [*SHOTS, 'village'] if n in ONLY] or [*SHOTS, 'village']:
        t1 = time.time()
        if n == 'village':  # the footer: the whole place, wide
            v.inputs['Density'].default_value = .0035
            objs['flora'].data = clear_view.whole if 'whole' in clear_view.__dict__ else objs['flora'].data
            if 'rain' in bpy.data.objects:
                bpy.data.objects['rain'].hide_render = True
            camera((10, -112, 40), (1, 0, 7), 50)
            sc.camera.data.dof.use_dof = False
            render(os.path.join(OUT, 'shot_village.png'), *((800, 320) if small else (2200, 880)), samples=40 if small else 110)
            grade(os.path.join(OUT, 'shot_village.png'))
            print('shot village', round(time.time() - t1), 's', flush=True)
            continue
        (ex, ey, eh), (tx, ty, th), fov = SHOTS[n]
        eye, to = local(n, ex, ey, 0), local(n, tx, ty, places[n]['z'] + th)
        eye.z = float(L.height(eye.x, eye.y)) + eh
        clear_view(eye, local(n, 0, 0, places[n]['z']))
        rain(eye, to)
        camera(eye, to, fov)
        dof = sc.camera.data.dof
        dof.use_dof, dof.focus_distance, dof.aperture_fstop = True, (eye - local(n, 0, -5, places[n]['z'] + 3)).length, .6
        render(os.path.join(OUT, f'shot_{n}.png'), *((560, 315) if small else (1600, 900)), samples=40 if small else 110)
        grade(os.path.join(OUT, f'shot_{n}.png'))
        print('shot', n, round(time.time() - t1), 's', flush=True)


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
        # a letter's face can come out of the font pointing inwards, so things that glow are tested both ways
        for n in (f.normal, -f.normal) if f.material_index == 1 else (f.normal,):
            buried = True
            for q in pts:
                if q.z < float(L.height(q.x, q.y)) - .02 and q.z > .1:
                    continue
                hit = tree.ray_cast(q + n * .012, n + Vector((.031, .017, .023)))
                if hit[0] is None or hit[1].dot(n) < 0:
                    buried = False
                    break
            if not buried:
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
        if n == 'terrain':
            for c in list(o.data.color_attributes):
                o.data.color_attributes.remove(c)
        elif n not in ('flora', 'flower'):
            mi = np.empty(len(o.data.polygons), np.int32)
            o.data.polygons.foreach_get('material_index', mi)
            ca = o.data.color_attributes['Col']
            v = np.empty(len(o.data.loops) * 4, np.float32)
            ca.data.foreach_get('color', v)
            v = np.clip(v.reshape(-1, 4), 0, 1)
            tot = np.empty(len(mi), np.int32)
            o.data.polygons.foreach_get('loop_total', tot)
            v[np.repeat(mi == 1, tot)] = (0, 0, 0, 1)  # things that glow ignore the torch
            ca.data.foreach_set('color', v.ravel())
            o.data.color_attributes.active_color = ca
            o.data.color_attributes.render_color_index = list(o.data.color_attributes).index(ca)  # the one glTF exports
        o.data.materials.clear()
        o.data.materials.append(one)
        o.data.polygons.foreach_set('material_index', np.zeros(len(o.data.polygons), np.int32))
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'village.glb'), use_selection=True, export_normals=False, export_materials='NONE',
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_yup=True)
    Image.fromarray((np.clip(GROUND_ALBEDO[::-1][::4, ::4] ** (1 / 2.2), 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'albedo.png'))
    # walkable ground + footprints, in three.js axes (x, z = -y)
    m = 153
    gx, gy = np.meshgrid(np.linspace(X0, X1, m), np.linspace(Y0, Y1, m))
    g = L.height(gx, gy)
    json.dump(dict(
        ground=dict(x0=X0, y0=Y0, step=(X1 - X0) / (m - 1), n=m, h=[round(float(v) * 20) for v in g.ravel()]),
        places=places, lamps=[[round(v, 2) for v in l] for l in lamps], houses=[[h[0], h[1]] for h in L.HOUSES],
        paths=L.PATHS, pond=L.POND, bridge=B.BRIDGE, flower=[x, y + 1.2, round(z + flower_z, 2)]), open(os.path.join(OUT, 'village.json'), 'w'), separators=(',', ':'))
    print('exported', round(time.time() - t0), flush=True)
