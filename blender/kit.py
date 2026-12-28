"""Small modelling kit on top of bmesh: coloured, bevelled primitives in a local frame."""
import math, bpy, bmesh
from mathutils import Matrix, Vector


def hexc(h):
    h = h.lstrip('#')
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


PAINT, GLOW = 0, 1


class Kit:
    def __init__(self, name, loc=(0, 0, 0), rot=0.0):
        self.name = name
        self.bm = bmesh.new()
        self.col = self.bm.loops.layers.float_color.new('Col')
        self.base = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z')

    def _finish(self, faces, col, glow=0.0, smooth=False):
        c = hexc(col) if isinstance(col, str) else col
        if glow:
            c = (c[0] * glow, c[1] * glow, c[2] * glow, 1)
        for f in faces:
            f.material_index = GLOW if glow else PAINT
            f.smooth = smooth
            for l in f.loops:
                l[self.col] = c

    def _add(self, tmp, m, col, glow, smooth):
        tmp.transform(self.base @ m)
        vm = {v: self.bm.verts.new(v.co) for v in tmp.verts}
        faces = [self.bm.faces.new([vm[v] for v in f.verts]) for f in tmp.faces]
        tmp.free()
        self._finish(faces, col, glow, smooth)

    def box(self, x, y, z, sx, sy, sz, col, bevel=.04, rot=0.0, tilt=0.0, glow=0.0):
        """Box centred on x,y with its underside at z."""
        t = bmesh.new()
        bmesh.ops.create_cube(t, size=1)
        bmesh.ops.scale(t, vec=(sx, sy, sz), verts=t.verts)
        b = min(bevel, sx * .3, sy * .3, sz * .3)
        if b > .012:
            bmesh.ops.bevel(t, geom=t.edges[:], offset=b, segments=1, affect='EDGES')
        m = Matrix.Translation((x, y, z + sz / 2)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X')
        self._add(t, m, col, glow, False)

    def cyl(self, x, y, z, r1, r2, h, col, n=16, glow=0.0, axis='Z', smooth=True, rot=0.0):
        t = bmesh.new()
        bmesh.ops.create_cone(t, cap_ends=True, segments=n, radius1=r1, radius2=max(r2, .001), depth=h)
        bmesh.ops.remove_doubles(t, verts=t.verts, dist=.002)
        m = Matrix.Translation((x, y, z + h / 2)) if axis == 'Z' else Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X' if axis == 'Y' else 'Y')
        self._add(t, m @ Matrix.Rotation(rot, 4, 'Z'), col, glow, False)
        if smooth:
            self.bm.faces.ensure_lookup_table()
            for f in self.bm.faces[-(n + 2):]:
                f.smooth = len(f.verts) <= 4

    def ball(self, x, y, z, r, col, sub=2, glow=0.0, sz=1.0, smooth=True):
        t = bmesh.new()
        bmesh.ops.create_icosphere(t, subdivisions=sub, radius=r)
        self._add(t, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((1, 1, sz, 1)), col, glow, smooth)

    def poly(self, pts, faces, col, glow=0.0, m=None):
        t = bmesh.new()
        vs = [t.verts.new(p) for p in pts]
        for f in faces:
            t.faces.new([vs[i] for i in f])
        bmesh.ops.recalc_face_normals(t, faces=t.faces)
        self._add(t, m or Matrix(), col, glow, False)

    def prism(self, x, y, z, w, d, h, col, axis='X', glow=0.0):
        """Solid gable (triangular prism). Ridge runs along `axis`."""
        a, b = (w / 2, d / 2)
        if axis == 'X':
            p = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, 0, h), (a, 0, h)]
            f = [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)]
        else:
            p = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (0, -b, h), (0, b, h)]
            f = [(0, 1, 4), (2, 3, 5), (1, 2, 5, 4), (3, 0, 4, 5), (0, 3, 2, 1)]
        self.poly([(px + x, py + y, pz + z) for px, py, pz in p], f, col, glow)

    def roof(self, x, y, z, w, d, h, col, t=.22, over=.5, axis='X', glow=0.0):
        """Two pitched slabs with an overhang."""
        half = (d if axis == 'X' else w) / 2
        run = (w if axis == 'X' else d) + over * 2
        ang = math.atan2(h, half)
        L = math.hypot(half, h) + over
        for s in (-1, 1):
            t_ = bmesh.new()
            bmesh.ops.create_cube(t_, size=1)
            bmesh.ops.scale(t_, vec=(run, L, t), verts=t_.verts)
            bmesh.ops.bevel(t_, geom=t_.edges[:], offset=.04, segments=1, affect='EDGES')
            m = (Matrix.Translation((x, y, z + h + t * .4)) @ Matrix.Rotation(0 if axis == 'X' else math.pi / 2, 4, 'Z')
                 @ Matrix.Rotation(s * -ang if s > 0 else ang, 4, 'X') @ Matrix.Translation((0, s * L / 2, 0)))
            self._add(t_, m, col, glow, False)

    def pyramid(self, x, y, z, w, d, h, col, glow=0.0):
        a, b = w / 2, d / 2
        self.poly([(x - a, y - b, z), (x + a, y - b, z), (x + a, y + b, z), (x - a, y + b, z), (x, y, z + h)],
                  [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)], col, glow)

    def arch(self, x, y, z, w, h, d, col, glow=0.0, n=8):
        """Flat arched panel on a front (-Y) wall, d thick."""
        r = w / 2
        out = [(-r, 0), (r, 0)] + [(r * math.cos(a), h - r + r * math.sin(a)) for a in [math.pi * i / n for i in range(n + 1)]]
        N = len(out)
        p = [(x + a, y - d, z + b) for a, b in out] + [(x + a, y, z + b) for a, b in out]
        f = [tuple(range(N))] + [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)]
        self.poly(p, f, col, glow)

    def window(self, x, y, z, w, h, frame='#2b2620', light='#ffc777', glow=2.2, side='F', cross=True):
        """Lit window with a frame. side: F(-Y) B(+Y) L(-X) R(+X)."""
        rot = {'F': 0, 'B': math.pi, 'L': -math.pi / 2, 'R': math.pi / 2}[side]
        old = self.base
        self.base = old @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
        self.box(0, -.03, 0, w + .2, .12, h + .2, frame, .02)
        self.box(0, -.1, .1, w, .04, h, light, 0, glow=glow)
        if cross:
            self.box(0, -.13, .1, .06, .05, h, frame, 0)
            self.box(0, -.13, .1 + h * .5, w, .05, .06, frame, 0)
        self.box(0, -.16, -.06, w + .34, .26, .09, frame, .02)
        self.base = old

    def text(self, s, x, y, z, size, col, glow=0.0, depth=.06, rot=0.0, vertical=False):
        cu = bpy.data.curves.new('t', 'FONT')
        cu.body = '\n'.join(s) if vertical else s
        cu.font = FONT()
        cu.size, cu.extrude = size, depth
        cu.align_x, cu.align_y = 'CENTER', 'CENTER'
        cu.resolution_u = 3
        if vertical:
            cu.space_line = .92
        ob = bpy.data.objects.new('t', cu)
        me = ob.to_mesh()
        t = bmesh.new()
        t.from_mesh(me)
        ob.to_mesh_clear()
        bpy.data.objects.remove(ob)
        m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
        self._add(t, m, col, glow, False)

    def petal_flower(self, x, y, z, R, col, core, glow=1.0, depth=.12):
        """The Asoterik six-petal mark, upright and facing -Y."""
        def bez(p0, p1, p2, p3, n=7):
            return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
                          for a, b, c, d in zip(p0, p1, p2, p3)) for t in [i / n for i in range(n)]]
        o = bez((0, -14), (11, -22), (15, -39), (0, -55)) + bez((0, -55), (-15, -39), (-11, -22), (0, -14))
        s = R / 55
        for k in range(6):
            a = k * math.pi / 3
            pts = [((px * math.cos(a) - py * math.sin(a)) * s, (px * math.sin(a) + py * math.cos(a)) * s) for px, py in o]
            N = len(pts)
            p = [(x + u, y - depth, z + v) for u, v in pts] + [(x + u, y + depth, z + v) for u, v in pts]
            f = [tuple(range(N)), tuple(range(2 * N - 1, N - 1, -1))] + [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)]
            self.poly(p, f, col, glow)
        self.cyl(x, y, z, 8.8 * s, 8.8 * s, depth * 3, core, 20, glow=glow * 1.3, axis='Y')

    def build(self, mats, coll):
        me = bpy.data.meshes.new(self.name)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(self.name, me)
        coll.objects.link(ob)
        return ob


_font = None


def FONT():
    global _font
    if _font is None:
        import os
        _font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'geist-bold.ttf'))
    return _font
