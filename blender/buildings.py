"""One function per landmark. Local frame: the front door faces -Y, ground at z=0."""
import math
import random
from kit import Kit
from layout import PLACES, HOUSES, GATE, height

PHOS, MAG, MOSS, GOLD, CARB, CARB2 = '#D6FFFD', '#F25AA8', '#8DBF5A', '#FFD66B', '#20221B', '#343a30'
WARM = '#ffbf6b'
BRIDGE = ((29.6, -30.4), (40.6, -39.7))
CREAM, STONE, WOOD, WOODD, SNOW = '#efe6d0', '#a9a698', '#9a6a43', '#5d3d28', '#eef4f5'


def planter(k, x, y, w, d, seed=1):
    rnd = random.Random(seed)
    k.box(x, y, 0, w, d, .5, '#6b6a5c')
    for _ in range(int(w * d * 3) + 2):
        k.ball(x + rnd.uniform(-w / 2 + .2, w / 2 - .2), y + rnd.uniform(-d / 2 + .15, d / 2 - .15), .62, rnd.uniform(.22, .38),
               rnd.choice(['#6f9c48', '#8DBF5A', '#557c3c']), 1)


def hq(k):
    k.cyl(0, -1, 0, 11.2, 11, .22, '#8f9184', 48)
    k.cyl(0, -1, .2, 10.2, 10.1, .16, '#b3b5a6', 48)
    k.cyl(0, -8.2, .35, 1.9, 1.9, .06, '#7d8074', 32)
    k.box(0, .5, .3, 13, 9, .5, CARB2)
    # podium
    k.box(0, 1, .8, 12, 7.6, 4.2, '#4a5145')
    for i in range(9):
        x = -4.8 + i * 1.2
        if abs(x) > 1.3:
            k.box(x, -2.86, 1.15, 1.02, .1, 3.3, PHOS, 0, glow=.42)
    for i in range(10):
        k.box(-5.4 + i * 1.2, -2.95, .8, .14, .26, 4.2, CARB, .02)
    for s in (-1, 1):
        for j in range(5):
            k.box(s * 6.02, -1.6 + j * 1.3, 1.15, .1, 1.05, 3.3, '#ffdf9f', 0, glow=.9)
    k.box(0, 1, 5, 12.8, 8.4, .35, CARB)
    # stacked glass volumes, each slightly turned
    z, vol = 5.35, [(8.6, 6.4, 5.2, 0, 4), (7, 5.6, 4.6, .13, 4), (5.4, 4.6, 3.8, -.08, 3)]
    for w, d, h, r, n in vol:
        k.box(0, 1.2, z, w, d, h, '#56736e', .05, rot=r)
        old = k.base.copy()
        from mathutils import Matrix
        k.base = old @ Matrix.Translation((0, 1.2, z)) @ Matrix.Rotation(r, 4, 'Z')
        cols = int(w / .95)
        for fl in range(n):
            fh = h / n
            for side in range(4):
                L, D = (w, d) if side % 2 == 0 else (d, w)
                b2 = k.base.copy()
                k.base = b2 @ Matrix.Rotation(side * math.pi / 2, 4, 'Z')
                m = int(L / .95)
                for c in range(m):
                    rnd = random.Random(hash((fl, side, c, int(z * 10))) & 0xffff)
                    q = rnd.random()
                    col, g = (WARM, 1.1) if q < .3 else ((PHOS, .5) if q < .5 else ('#7fb5b0', .07 if q < .85 else .2))
                    k.box(-L / 2 + (c + .5) * L / m, -D / 2 - .02, fl * fh + .22, L / m - .14, .06, fh - .4, col, 0, glow=g)
                k.box(0, -D / 2 - .05, fl * fh, L + .16, .18, .16, CARB, .02)
                k.base = b2
        k.box(0, 0, h, w + .5, d + .5, .3, CARB)
        for i in range(10):
            a = i * 2.4
            k.ball(math.copysign(w / 2 - .1, math.cos(a)) * abs(math.cos(a)) ** .3, math.copysign(d / 2 - .1, math.sin(a)) * abs(math.sin(a)) ** .3,
                   h + .42, .36, '#7fae4e' if i % 2 else '#5f8a3d', 1)
        k.base = old
        z += h + .3
    # crown that carries the turning flower (the flower itself is exported separately)
    k.cyl(0, 1.2, z, 1.5, 1.2, .5, CARB, 24)
    k.cyl(0, 1.2, z + .5, .22, .16, 1.3, '#d9d9cc', 10)
    k.flower_z = z + 4.1
    # entrance
    k.box(0, -3.6, 4.1, 5, 2.2, .3, MAG, .05)
    k.box(0, -4.72, 4.18, 4.8, .06, .12, '#ff9ccb', 0, glow=2.2)
    for s in (-1, 1):
        k.cyl(s * 2.1, -4.4, .3, .1, .1, 3.8, '#e8e8dc', 10)
    k.arch(0, -2.92, .8, 2.2, 3, .12, '#fff0cf', 1.8)
    k.box(0, -3.06, .8, .07, .06, 2.9, CARB, 0)
    k.box(0, -2.98, 5.02, 8, .24, 1.25, CARB, .03)
    k.text('asoterik', 0, -3.14, 5.68, 1.22, PHOS, 1.7)
    for i in range(3):
        k.box(0, -4.6 - i * .4, .3, 5.4 - i * .1, .5, .36 - i * .12, '#c9cabb', .03)
    # SHOSHO wing and the ASU lab
    k.box(-8, 1.6, .3, 4, 5.6, 3, '#e8e2cf')
    k.box(-8, 1.6, 3.3, 4.5, 6.1, .28, MAG)
    for i in range(3):
        k.window(-9.2 + i * 1.2, -1.2, 1, .85, 1.5, CARB, PHOS, 1.3)
    k.text('SHOSHO', -8, -1.4, 3.02, .55, MAG, 1.4)
    k.window(-10, .4, 1, 1, 1.5, CARB, WARM, 1.8, 'L'); k.window(-10, 2.6, 1, 1, 1.5, CARB, WARM, 1.8, 'L')
    k.cyl(8, 1.4, .3, 2.6, 2.6, 1.5, '#e8e2cf', 28)
    k.cyl(8, 1.4, 1.3, 2.64, 2.64, .22, MOSS, 28, glow=1.1)
    k.ball(8, 1.4, 1.8, 2.45, '#9fdcd6', 3, glow=.62)
    for a in range(6):
        k.box(8 + 2.5 * math.cos(a * math.pi / 3) * .72, 1.4 + 2.5 * math.sin(a * math.pi / 3) * .72, 3.35, .1, 1.1, .1, CARB, 0, rot=a * math.pi / 3 + math.pi / 2)
    k.cyl(8, 1.4, 4.2, .5, .3, .3, CARB, 16)
    k.cyl(8, 1.4, 4.5, .05, .05, 1.2, CARB, 6); k.ball(8, 1.4, 5.75, .16, MAG, 1, glow=3)
    k.box(8, -1.25, .3, 1.5, .5, 1.9, CARB); k.box(8, -1.52, .35, 1.1, .06, 1.6, '#ffe0a0', 0, glow=1.6)
    k.text('ASU', 8, -1.56, 2.42, .46, MOSS, 1.6)
    planter(k, -4.6, -5.6, 2.6, 1, 4); planter(k, 4.6, -5.6, 2.6, 1, 5)


def exchange(k):
    for i in range(4):
        k.box(0, -.3, i * .22, 12.4 - i * .7, 9.4 - i * .7, .24, '#cfc7b2', .03)
    z = .88
    k.box(0, .9, z, 9, 6, 4.6, '#e6dcc3')
    for i in range(6):
        x = -4.1 + i * 1.64
        k.cyl(x, -3.2, z, .42, .42, .22, CREAM, 16)
        k.cyl(x, -3.2, z + .2, .33, .27, 3.8, '#f7f0de', 16)
        k.box(x, -3.2, z + 4, .8, .8, .24, CREAM)
    k.box(0, -.3, z + 4.24, 10, 7.6, .8, CREAM)
    k.box(0, -4.14, z + 4.36, 9.4, .08, .56, '#0f1a2c', 0)
    k.text('RBP FINIVIS × MEGOFOREX', 0, -4.22, z + 4.64, .46, '#9cc9ff', 1.9)
    k.prism(0, -.3, z + 5.04, 10.4, 8, 1.9, '#d8ceb4', 'Y')
    k.cyl(0, -4.36, z + 5.72, .62, .62, .1, '#c48a2c', 24, axis='Y', glow=.8)
    k.text('$', 0, -4.48, z + 5.72, .7, '#fff0c0', 1.2)
    k.cyl(0, 1, z + 5.7, 2.1, 2.1, 1.5, '#efe6d0', 24)
    for i in range(8):
        a = i * math.pi / 4
        k.box(2.08 * math.cos(a), 1 + 2.08 * math.sin(a), z + 5.95, .1, .6, 1, '#8fc4ff', 0, rot=a, glow=1.5)
    k.ball(0, 1, z + 7.2, 2.15, '#4c7f96', 3, sz=.85)
    k.cyl(0, 1, z + 8.95, .25, .12, .9, GOLD, 10, glow=.9)
    k.arch(0, -2.12, z, 1.9, 3.1, .12, '#ffd79a', 1.8)
    k.box(0, -2.28, z, .07, .05, 3, WOODD, 0)
    for s in (-1, 1):
        for q in (1.9, 3.4):
            k.window(s * q, -2.1, z + 1, .8, 2, '#6d5a3a', WARM, 1.9)
        for j in range(3):
            k.window(s * 4.5, -.9 + j * 1.8, z + 1, .9, 2.1, '#6d5a3a', WARM, 1.9, 'R' if s > 0 else 'L')
    # ticker posts: the daily domain feed
    for s, t, c in ((-1, 'NAMEKART', '#8fc4ff'),):
        k.box(s * 6.9, -4, 0, .22, .22, 2.4, CARB)
        k.box(s * 6.9, -4, 2.2, 2.5, .26, 1, '#0d1626', .04)
        k.text(t, s * 6.9, -4.18, 2.7, .42, c, 2)
    # the market, standing in the garden: a candlestick chart taller than a person
    rnd, lvl = random.Random(5), 2.1
    k.box(8.4, -1.4, 0, 6.6, .6, .8, '#2a2f33')
    k.text('USD / INR', 8.4, -1.74, .4, .42, MOSS, 1.8)
    for i in range(11):
        step = rnd.uniform(-.55, .8)
        up, lo, hi = step > 0, min(lvl, lvl + step), max(lvl, lvl + step)
        c = '#46f08c' if up else '#ff4152'
        x = 5.6 + i * .56
        k.box(x, -1.4, max(lo - rnd.uniform(.2, .5), .8), .07, .07, hi - lo + 1, c, 0, glow=1.1)
        k.box(x, -1.4, max(lo, .9), .36, .3, max(hi - lo, .16), c, 0, glow=1.5)
        lvl = max(lvl + step, 1.3)
    # cold email: envelopes pour out of a rooftop slot and climb into the night
    from mathutils import Matrix
    root = k.base.copy()
    for i in range(15):
        t = i / 14
        k.base = root @ Matrix.Translation((-5.4 - 5.2 * t + math.sin(t * 7) * .7, -3.6 - 1.2 * math.cos(t * 5), 1.6 + 9.5 * t ** 1.25)) \
            @ Matrix.Rotation(-.5 + math.sin(i * 1.7) * .5, 4, 'Z') @ Matrix.Rotation(math.sin(i * 2.3) * .4, 4, 'Y')
        s = .62 + .5 * t
        k.box(0, 0, 0, 1.5 * s, .07, s, '#e9f3ff', .01, glow=.55)
        k.poly([(-.75 * s, -.05, s), (.75 * s, -.05, s), (0, -.05, .42 * s)], [(0, 1, 2)], '#5aa2ff', 1.1)
        k.cyl(0, -.07, .45 * s, .1 * s, .1 * s, .03, MAG, 10, axis='Y', glow=1.6)
    k.base = root
    k.box(-5.4, -4.6, 0, 1.5, 1.1, 1.5, '#27313c', .06); k.box(-5.4, -5.17, 1, 1.05, .05, .14, '#9cc9ff', 0, glow=1.8)
    k.text('@', -5.4, -5.2, .55, .7, '#9cc9ff', 1.6)
    for cx, cy, n in ((4.4, -5.9, 6), (3.4, -6.2, 3)):
        for i in range(n):
            k.cyl(cx + (i % 2) * .05, cy, i * .2, .5, .5, .17, '#e3b04b', 20)


def resume(k):
    k.box(0, 0, 0, 13, 8.8, .4, '#b7b09d')
    k.box(0, .6, .4, 11.6, 6, 4.6, '#b9604a')
    for x in (-5.6, -2.8, 2.8, 5.6):
        k.box(x, -2.46, .4, .4, .2, 4.6, CREAM, .03)
    k.box(0, .6, 4.9, 12.1, 6.5, .35, CREAM)
    k.prism(0, .6, 5.2, 11.6, 6, 2.6, '#b9604a')
    k.roof(0, .6, 5.2, 11.6, 6, 2.6, '#2f4d46', over=.45)
    for s in (-1, 1):
        for q in (2.75, 4.35):
            k.arch(s * q, -2.42, 1.3, 1.15, 2.8, .1, CREAM)
            k.arch(s * q, -2.52, 1.4, .92, 2.58, .06, WARM, 2)
            k.box(s * q, -2.6, 1.4, .06, .05, 2.5, CREAM, 0); k.box(s * q, -2.6, 2.7, .92, .05, .06, CREAM, 0)
        for j in range(3):
            k.window(s * 5.8, -1 + j * 1.7, 1.4, .9, 2.2, CREAM, WARM, 1.9, 'R' if s > 0 else 'L')
        for q in (2.9,):
            k.box(s * q, -1.7, 5.7, 1.3, 1.4, 1.2, CREAM); k.window(s * q, -2.38, 5.85, .7, .8, CREAM, WARM, 2)
            k.prism(s * q, -1.7, 6.9, 1.6, 1.8, .7, '#2f4d46', 'Y')
    # clock tower
    k.box(0, -1.8, .4, 3.4, 3.4, 9.4, '#c56a50')
    for s in (-1, 1):
        k.box(s * 1.62, -3.42, .4, .34, .34, 9.4, CREAM, .03)
    k.box(0, -1.8, 9.8, 4, 4, .4, CREAM)
    k.box(0, -1.8, 10.2, 3.1, 3.1, 2.2, '#e9dfc8')
    for r in range(4):
        old = k.base.copy()
        from mathutils import Matrix
        k.base = old @ Matrix.Translation((0, -1.8, 10.3)) @ Matrix.Rotation(r * math.pi / 2, 4, 'Z')
        k.arch(0, -1.54, .1, 1.3, 1.8, .06, '#ffcf83', 1.6)
        k.base = old
    k.box(0, -1.8, 12.4, 3.7, 3.7, .3, CREAM)
    k.pyramid(0, -1.8, 12.7, 3.6, 3.6, 3.4, '#2f4d46')
    k.cyl(0, -1.8, 15.9, .07, .04, 1.4, GOLD, 8); k.ball(0, -1.8, 17.3, .2, GOLD, 1, glow=1.2)
    k.cyl(0, -3.56, 8, 1.35, 1.35, .16, CREAM, 36, axis='Y')
    k.cyl(0, -3.66, 8, 1.18, 1.18, .1, '#fff6dc', 36, axis='Y', glow=1.05)
    for i in range(12):
        a = i * math.pi / 6
        k.box(math.sin(a) * 1, -3.73, 8 + math.cos(a) * 1 - .06, .07 if i % 3 else .12, .03, .12 if i % 3 else .2, CARB, 0)
    k.arch(0, -3.5, .4, 2, 3.3, .14, CREAM); k.arch(0, -3.66, .4, 1.6, 3, .06, '#ffdca0', 2)
    k.box(0, -3.74, .4, .07, .05, 2.9, WOODD, 0)
    k.box(0, -3.62, 4.5, 3.1, .16, .86, CARB, .03)
    k.text('RÉSUMÉ', 0, -3.76, 4.92, .66, PHOS, 1.7)
    for i in range(3):
        k.box(0, -4.3 - i * .35, 0, 3.6 + i * .3, .5, .4 - i * .13, '#d3ccb8', .03)
    # open ledger on a plinth
    k.box(3.9, -4.6, 0, 1.6, 1.1, .9, '#7d786b')
    for s in (-1, 1):
        k.box(3.9 + s * .52, -4.65, .95, 1.02, 1.35, .14, '#fff8e6', .02, tilt=.35)
    k.box(3.9, -4.62, .88, 2.3, 1.45, .08, '#8d3b46', .02, tilt=.35)
    planter(k, -4, -4.3, 3, .9, 8)
    for s in (-1, 1):
        k.cyl(s * 6, -4.6, 0, .07, .06, 6, '#d9d9cc', 8)
        k.poly([(s * 6, -4.6, 5.9), (s * 6 + 1.7, -4.6, 5.5), (s * 6, -4.6, 5)], [(0, 1, 2)], MAG if s < 0 else PHOS)


def lodge(k):
    def chalet(x, y, w, d, h, rh, sign, sc):
        k.box(x, y, 0, w + .5, d + .5, 1.2, '#8b8a82', .08)
        rnd = random.Random(int(w * 10))
        for _ in range(int(w * 5)):
            k.box(x + rnd.uniform(-w / 2, w / 2), y - d / 2 - .26, rnd.uniform(.05, .9), rnd.uniform(.3, .6), .1, rnd.uniform(.2, .3), rnd.choice(['#9d9b91', '#77766e', '#aaa79b']), .04)
        k.box(x, y, 1.2, w, d, h, '#8a5a36')
        for i in range(int(h / .34)):
            k.box(x, y - d / 2 - .02, 1.24 + i * .34, w + .06, .1, .27, '#9c6940' if i % 2 else '#8f5f3a', .03)
        k.prism(x, y, 1.2 + h, w, d, rh, '#7d5031', 'Y')
        k.roof(x, y, 1.2 + h, w, d, rh, '#5d4030', over=.95, axis='Y', t=.2)
        k.roof(x, y, 1.42 + h, w, d, rh, SNOW, over=.8, axis='Y', t=.3)
        k.arch(x, y - d / 2 - .08, 1.2, 1.1, 2.2, .08, '#ffce8a', 1.8)
        for s in (-1, 1):
            k.window(x + s * w * .32, y - d / 2 - .08, 1.9, w * .16, 1.2, WOODD, WARM, 2.2)
            k.window(x + s * w * .24, y - d / 2 - .06, 1.35 + h * .62, w * .14, 1.1, WOODD, WARM, 2.2)
            k.window(x + s * w / 2, y - d * .15, 2, 1, 1.2, WOODD, WARM, 2.2, 'R' if s > 0 else 'L')
            k.window(x + s * w / 2, y + d * .2, 2, 1, 1.2, WOODD, WARM, 2.2, 'R' if s > 0 else 'L')
        k.window(x, y - d / 2, 1.2 + h + .25, w * .16, rh * .34, WOODD, WARM, 2.2)
        # balcony
        zb = 1.2 + h * .6
        k.box(x, y - d / 2 - .62, zb - .1, w * .92, 1.2, .14, WOODD)
        k.box(x, y - d / 2 - 1.18, zb + .72, w * .92, .1, .1, WOODD, .02)
        for i in range(int(w * 3)):
            k.box(x - w * .45 + i * w * .9 / (int(w * 3) - 1), y - d / 2 - 1.18, zb, .1, .05, .74, '#b07b4c', 0)
        for s in (-1, 1):
            k.box(x + s * w * .44, y - d / 2 - 1.12, 0, .16, .16, zb, WOODD)
        k.box(x + w * .28, y + d * .15, 1.2 + h + rh * .3, .8, .8, rh * .75 + .5, '#8b8a82'); k.box(x + w * .28, y + d * .15, 1.7 + h + rh * 1.05, .95, .95, .22, SNOW)
        k.box(x, y - d / 2 - 1.26, zb + .06, w * .5, .08, .6, WOODD, .03)
        k.text(sign, x, y - d / 2 - 1.34, zb + .36, sc, GOLD, 1.8)
    chalet(-1.6, .6, 7.6, 6, 4.4, 3, 'AMARYS', .62)
    chalet(5.6, -.2, 4.4, 4.2, 3, 2.1, 'HYGGE', .42)
    for i in range(3):
        k.box(-1.6, -3.1 - i * .4, 0, 1.8, .5, 1.05 - i * .35, '#8b8a82', .03)
    # firepit and log stools
    for i in range(9):
        a = i * math.tau / 9
        k.ball(1.6 + .8 * math.cos(a), -6 + .8 * math.sin(a), .1, .24, '#77766e', 1)
    k.cyl(1.6, -6, .05, .5, .02, 1, '#ff8a3a', 7, glow=5, smooth=False)
    for i in range(5):
        a = i * math.tau / 5 + .4
        k.cyl(1.6 + 2 * math.cos(a), -6 + 2 * math.sin(a), 0, .3, .3, .45, WOOD, 10)
    # string lights
    for a, b in (((-5.4, -4.6, 3.4), (1.2, -4.8, 3.4)), ((1.2, -4.8, 3.4), (7.6, -4, 3.2))):
        for i in range(12):
            t = i / 11
            k.ball(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - .8 * math.sin(math.pi * t), .09, '#ffd98a', 1, glow=6)
        for p in (a, b):
            k.cyl(p[0], p[1], 0, .06, .06, p[2] + .1, WOODD, 6)
    k.box(-5.6, 0, 0, 1, 2.6, 1.3, '#8a5a36')
    for i in range(12):
        k.cyl(-6.1 - .01, -1.1 + (i % 6) * .42, .25 + (i // 6) * .42, .19, .19, .5, '#c79a68', 8, axis='X')


def toto(k):
    """A stilted Totopara house, a story hut and a book big enough to walk around."""
    def hut(x, y, w, d, zf, h, rh):
        for i in range(4):
            for j in range(3):
                k.cyl(x - w / 2 + .2 + i * (w - .4) / 3, y - d / 2 + .2 + j * (d - .4) / 2, 0, .13, .11, zf, WOODD, 8)
        k.box(x, y - .5, zf, w + .7, d + 1.7, .2, '#a87a4a')
        k.box(x, y, zf + .2, w, d, h, '#caa468')
        for i in range(int(w / .3)):
            k.cyl(x - w / 2 + .15 + i * .3, y - d / 2 - .04, zf + .2, .1, .1, h, '#d8b678' if i % 2 else '#bf9658', 6)
        for s in (-1, 1):
            k.window(x + s * w * .3, y - d / 2 - .12, zf + .95, .85, .95, WOODD, WARM, 2.2)
            k.window(x + s * w / 2, y, zf + .95, 1.1, .95, WOODD, WARM, 2.2, 'R' if s > 0 else 'L')
        k.box(x, y - d / 2 - .1, zf + .2, 1, .12, 1.8, '#ffcf8d', 0, glow=1.6)
        k.prism(x, y, zf + .2 + h, w, d, rh, '#a57f45')
        k.roof(x, y, zf + .1 + h, w, d, rh, '#c9a45a', over=1, t=.42)
        k.roof(x, y, zf + .42 + h, w * .97, d * .8, rh, '#b48c45', over=.7, t=.2)
        k.cyl(x, y, zf + h + rh + .72, .2, .2, w + 2, '#8f6b35', 8, axis='X')
        for i in range(int((w + .7) / .55) + 1):
            xx = x - (w + .7) / 2 + .1 + i * .55
            if abs(xx - x) > .7:
                k.cyl(xx, y - d / 2 - 1.25, zf + .2, .05, .05, .8, '#8f6b35', 6)
        for s in (-1, 1):
            k.cyl(x + s * ((w + .7) / 4 + .35), y - d / 2 - 1.25, zf + 1, .05, .05, (w + .7) / 2 - .7, '#8f6b35', 6, axis='X')
        n = 6
        for i in range(n):
            k.box(x, y - d / 2 - 1.5 - i * .34, 0, 1.2, .36, zf * (1 - i / n) + .1, '#a87a4a', .03)
    hut(-2.4, 1.4, 6, 4.4, 1.6, 2.4, 2.4)
    # story hut
    k.cyl(5.2, 2.6, 0, 1.9, 1.9, 2.1, '#d9b98a', 20)
    k.cyl(5.2, 2.6, 2, 2.9, .1, 2.6, '#c39c52', 20); k.cyl(5.2, 2.6, 2.9, 2, .1, 2.1, '#b48c45', 20)
    k.box(5.2, .72, .1, 1, .14, 1.7, '#ffcf8d', 0, glow=1.6)
    # the book
    old = k.base.copy()
    from mathutils import Matrix
    k.base = old @ Matrix.Translation((3.4, -4.2, 0)) @ Matrix.Rotation(-.12, 4, 'Z')
    k.box(0, .3, 0, 5, 2.2, .3, '#7c7a68')
    for s in (-1, 1):
        b2 = k.base.copy()
        k.base = b2 @ Matrix.Translation((0, 0, .3)) @ Matrix.Rotation(-s * .2, 4, 'Z')
        k.box(s * 1.2, .16, 0, 2.5, .16, 3.1, '#2d6fa3', .03)
        k.box(s * 1.14, .02, .14, 2.24, .22, 2.8, '#fff6df', .03)
        for i in range(5 if s > 0 else 2):
            k.box(s * 1.14, -.1, .5 + i * .42, 1.6 - (i % 2) * .4, .03, .1, '#8a93a0', 0)
        k.base = b2
    k.text('TOTO', -1.15, -.36, 2.35, .72, '#d8484f', .9, rot=.2)
    k.base = old
    for i, (c, ch) in enumerate((('#F25AA8', 'A'), ('#8DBF5A', 'B'), ('#4d91cc', 'C'))):
        x, y = -6 + i * 1.15 + (.0 if i < 2 else -1.6), -4 + (i % 2) * .3
        zz = 0 if i < 2 else .92
        k.box(x, y, zz, .9, .9, .9, c, .07, rot=.2 * i); k.text(ch, x, y - .5, zz + .45, .62, '#fffdf2', .8, rot=.2 * i, depth=.03)


def kiln(k):
    BR, BR2 = '#b5522f', '#9c4327'
    # oval trench kiln
    n = 28
    for i in range(n):
        a = i * math.tau / n
        x, y = 7.6 * math.cos(a), 1.8 + 4.6 * math.sin(a)
        t = math.atan2(4.6 * math.cos(a), -7.6 * math.sin(a))
        L = math.hypot(7.6 * math.sin(a), 4.6 * math.cos(a)) * math.tau / n + .12
        k.box(x, y, 0, L, 1.6, 2.5, BR if i % 2 else BR2, .05, rot=t)
        k.box(x, y, 2.5, L, 1.9, .22, '#d08a5c', .03, rot=t)
        ox, oy = math.cos(a) * 4.6, math.sin(a) * 7.6
        l = math.hypot(ox, oy)
        nx, ny = ox / l, oy / l
        old = k.base.copy()
        from mathutils import Matrix
        k.base = old @ Matrix.Translation((x + nx * .8, y + ny * .8, 0)) @ Matrix.Rotation(t + math.pi, 4, 'Z') @ Matrix.Rotation(math.pi, 4, 'Z')
        k.arch(0, 0, .12, .95, 1.7, .05, '#5a2415'); k.arch(0, -.06, .12, .72, 1.5, .03, '#ff7a2a', 1.5 if i % 3 else 3)
        k.base = old
    k.cyl(0, 1.8, 0, 5.6, 5.4, 2.2, '#8b5a3d', 28, smooth=False)
    # chimney
    k.box(0, 1.8, 2.1, 3.4, 3.4, 1.6, BR2)
    z, r = 3.7, 1.35
    for i in range(12):
        k.cyl(0, 1.8, z, r, r - .055, 1.1, BR if i % 2 else BR2, 18); z += 1.1; r -= .055
        if i in (3, 7, 10):
            k.cyl(0, 1.8, z - .1, r + .12, r + .12, .2, '#e9dcc0', 18)
    k.cyl(0, 1.8, z, r + .2, r + .14, .4, '#e9dcc0', 18); k.cyl(0, 1.8, z + .36, r - .2, r - .2, .06, '#ff8a3a', 14, glow=2)
    k.text('LAXMI', 0, 1.8 - 1.34, 9.4, .86, '#fff1d6', .9, vertical=True, depth=.32)
    # drying rows of green bricks
    rnd = random.Random(3)
    for row in range(4):
        for c in range(9):
            for lv in range(rnd.choice([2, 3, 4])):
                k.box(-8.6 + c * .62, -5 - row * 1.05, lv * .27, .52, .72, .25, rnd.choice(['#c4663b', '#b5522f', '#d37a4c', '#a94a2b']), .03, rot=rnd.uniform(-.06, .06))
    # office shed
    k.box(7.4, -5.2, 0, 4, 3, 2.5, '#d9b48a')
    k.prism(7.4, -5.2, 2.5, 4, 3, .9, '#d9b48a'); k.roof(7.4, -5.2, 2.5, 4, 3, .9, '#7d8a8c', over=.4, t=.12)
    k.box(6.4, -6.73, 0, .9, .08, 1.8, '#ffcf8d', 0, glow=1.5); k.window(8.1, -6.72, .9, 1.3, .9, WOODD, WARM, 2)
    k.box(7.4, -7.3, 2.35, 3.4, .1, .5, CARB, .02); k.text('15,000+ / DAY', 7.4, -7.38, 2.6, .3, GOLD, 1.8, depth=.03)
    # loaded truck
    tx, ty = .6, -6.6
    k.box(tx, ty, .55, 3.4, 1.7, .2, '#3a3f42'); k.box(tx + 2.4, ty, .45, 1.3, 1.7, 1.7, '#d98f2b', .12)
    k.box(tx + 3.06, ty, 1.3, .06, 1.4, .6, '#bfe5ea', 0); k.box(tx + 2.5, ty - .86, 1.3, .7, .05, .55, '#bfe5ea', 0)
    for i in range(6):
        for j in range(3):
            for l in range(3):
                k.box(tx - 1.4 + i * .54, ty - .54 + j * .54, .75 + l * .26, .5, .5, .24, rnd.choice(['#c4663b', '#b5522f', '#a94a2b']), .02)
    for x in (-1.1, .3, 2.4):
        for s in (-1, 1):
            k.cyl(tx + x, ty + s * .8, .42, .42, .42, .26, '#1c1c1a', 14, axis='Y')
    k.ball(tx + 3.08, ty - .6, .85, .13, '#fff0c0', 1, glow=4); k.ball(tx + 3.08, ty + .6, .85, .13, '#fff0c0', 1, glow=4)


def cinema(k):
    NAVY, RED = '#2b2f4e', '#b23a4a'
    k.box(-1.5, .5, 0, 12.4, 9, .35, '#9b988c')
    k.box(-1.5, 1.2, .3, 10.6, 6.6, 6, RED)
    k.box(-1.5, 1.2, 6.3, 11, 7, .4, CREAM)
    for i, (w, h) in enumerate(((7.6, 1.2), (5.4, 1), (3.2, .9))):
        k.box(-1.5, -1.9, 6.3 + [0, 1.2, 2.2][i], w, .9 - i * .14, h, [NAVY, '#3b4170', NAVY][i], .06)
        k.box(-1.5, -2.38 + i * .07, 6.3 + [0, 1.2, 2.2][i] + h - .2, w - .2, .06, .1, GOLD, 0, glow=2.6)
    k.cyl(-1.5, -2.42, 7.3, .75, .75, .16, CREAM, 24, axis='Y')
    for i in range(5):
        a = i * math.tau / 5 + math.pi / 2
        k.cyl(-1.5 + .43 * math.cos(a), -2.53, 7.3 + .43 * math.sin(a), .17, .17, .08, NAVY, 12, axis='Y')
    # marquee
    k.box(-1.5, -3.4, 3.4, 9, 2.6, 1.4, NAVY, .08)
    k.box(-1.5, -4.74, 3.56, 8.6, .06, 1.08, '#fff2d0', 0, glow=1.25)
    k.text('NOW SHOWING · TFPS IIT KGP', -1.5, -4.8, 4.12, .52, '#1c1420', .5, depth=.03)
    for i in range(24):
        for z in (3.42, 4.78):
            k.ball(-1.5 - 4.4 + i * 8.8 / 23, -4.76, z, .075, '#ffe2a0', 1, glow=5)
    for i in range(8):
        for j in range(3):
            k.cyl(-1.5 - 3.8 + i * 1.08, -4.2 + j * .8, 3.34, .12, .12, .06, '#ffe2a0', 8, glow=4)
    for i in range(4):
        k.box(-1.5 - 2.1 + i * 1.4, -2.16, .35, 1.15, .1, 2.5, GOLD, .02); k.box(-1.5 - 2.1 + i * 1.4, -2.24, .5, .92, .05, 2.2, '#ffd08a', 0, glow=1.7)
    for s in (-1, 1):
        k.box(-1.5 + s * 4, -2.2, .7, 1.3, .1, 2, GOLD, .02); k.box(-1.5 + s * 4, -2.28, .8, 1.1, .05, 1.8, ['#4d91cc', '', '#F25AA8'][s + 1], 0, glow=.8)
    # blade sign
    k.box(-7, -2.6, 3.2, .5, 1.5, 6.6, NAVY, .1)
    for i, ch in enumerate('TFPS'):
        k.text(ch, -7, -3.42, 9 - i * 1.45, 1.25, '#ffb14a', 2.2)
        k.text(ch, -7.32, -2.6, 9 - i * 1.45, 1.25, '#ffb14a', 2.2, rot=-math.pi / 2)
    for i in range(14):
        k.ball(-6.72, -3.36, 3.4 + i * .47, .07, '#ffe2a0', 1, glow=5)
    # open-air screen (the picture itself is placed at runtime)
    k.box(8.2, 1.2, 0, .35, .35, 6.6, CARB); k.box(8.2 + 0, 1.2, 1.7, 6.6, .3, 4.1, CARB, .06)
    k.box(5.2, 1.3, 0, .3, .3, 5.6, CARB); k.box(11.2, 1.3, 0, .3, .3, 5.6, CARB)
    k.box(8.2, 1.02, 1.86, 6.24, .06, 3.78, '#c7d8ff', 0, glow=.9)
    for r in range(3):
        for s in (-1, 1):
            k.box(8.2 + s * 1.5, -2 - r * 1.3, .42, 2.4, .42, .1, WOOD, .02); k.box(8.2 + s * 1.5, -2.2 - r * 1.3, .5, 2.4, .08, .55, WOOD, .02)
            for q in (-.9, .9):
                k.box(8.2 + s * 1.5 + q, -2 - r * 1.3, 0, .1, .4, .42, CARB, 0)
    # camera on a tripod
    cx, cy = 3.9, -6
    for i in range(3):
        a = i * math.tau / 3 + .5
        k.poly([(cx + .06, cy, 1.5), (cx - .06, cy, 1.5), (cx + .75 * math.cos(a) + .05, cy + .75 * math.sin(a), 0), (cx + .75 * math.cos(a) - .05, cy + .75 * math.sin(a) + .06, 0)], [(0, 1, 3, 2)], CARB)
    k.box(cx, cy, 1.5, .55, .95, .6, CARB, .05); k.cyl(cx, cy - .7, 1.8, .2, .26, .5, '#4b4f52', 14, axis='Y')
    k.cyl(cx, cy + .3, 2.35, .28, .28, .14, '#4b4f52', 16, axis='X'); k.cyl(cx, cy - .3, 2.35, .28, .28, .14, '#4b4f52', 16, axis='X')


def lighthouse(k):
    rnd = random.Random(8)
    for i in range(26):
        a, r = rnd.uniform(0, math.tau), rnd.uniform(6, 9)
        k.ball(r * math.cos(a), r * math.sin(a), rnd.uniform(-2.4, -.7), rnd.uniform(.6, 1.5), rnd.choice(['#7c7b72', '#6a6a63', '#8d8b7e']), 1, smooth=False, sz=.8)
    z, r = 0, 1.9
    k.cyl(0, 1.5, 0, 2.5, 2.4, .5, '#a9a698', 24)
    for i in range(6):
        k.cyl(0, 1.5, .5 + z, r, r - .14, 1.7, '#f6efe0' if i % 2 == 0 else MAG, 24); z += 1.7; r -= .14
    k.cyl(0, 1.5, .5 + z, 1.7, 1.75, .25, CARB, 24)
    for i in range(14):
        a = i * math.tau / 14
        k.cyl(1.62 * math.cos(a), 1.5 + 1.62 * math.sin(a), .7 + z, .035, .035, .75, CARB, 6)
    for i in range(20):
        a = i * math.tau / 20
        k.box(1.62 * math.cos(a), 1.5 + 1.62 * math.sin(a), 1.42 + z, .07, .53, .06, CARB, 0, rot=a)
    k.cyl(0, 1.5, .7 + z, .85, .85, 1.5, '#ffe9b0', 16, glow=2.6)
    for i in range(8):
        a = i * math.tau / 8
        k.box(.88 * math.cos(a), 1.5 + .88 * math.sin(a), .7 + z, .08, .08, 1.5, CARB, 0, rot=a)
    k.cyl(0, 1.5, 2.2 + z, 1.2, .1, 1, '#35566b', 20); k.ball(0, 1.5, 3.3 + z, .16, GOLD, 1, glow=1)
    k.arch(0, -.38, .4, .9, 1.9, .1, '#ffce8a', 1.8)
    k.box(0, -.35, 4.4, .55, .12, .8, '#ffce8a', 0, glow=1.8)
    # post office cottage
    k.box(4.2, -.6, 0, 4.2, 3.6, 2.6, '#efe6d0'); k.box(4.2, -.6, 0, 4.4, 3.8, .35, '#8b8a82')
    k.prism(4.2, -.6, 2.6, 4.2, 3.6, 1.7, '#efe6d0'); k.roof(4.2, -.6, 2.6, 4.2, 3.6, 1.7, '#35566b', over=.4)
    k.box(3.3, -2.43, .3, .95, .08, 1.8, MAG, .02); k.window(5.1, -2.4, 1, 1.1, 1, '#35566b', WARM, 2.1); k.window(6.3, -.6, 1, 1.1, 1, '#35566b', WARM, 2.1, 'R')
    k.box(4.2, -3, 2.35, 3.2, .1, .56, CARB, .02); k.text('SAY HELLO', 4.2, -3.08, 2.63, .38, PHOS, 1.8, depth=.03)
    # letterbox
    k.cyl(1.2, -3.2, 0, .34, .34, 1.35, '#c8343f', 16); k.cyl(1.2, -3.2, 1.35, .42, .3, .22, '#c8343f', 16); k.box(1.2, -3.56, .98, .4, .06, .08, CARB, 0)


def cottage(k, body, roofc, w, d, fl, seed):
    rnd = random.Random(seed)
    h = 2.5 * fl
    k.box(0, 0, 0, w + .25, d + .25, .35, '#8b8a82')
    k.box(0, 0, .3, w, d, h, body)
    k.prism(0, 0, .3 + h, w, d, 1.9, body); k.roof(0, 0, .3 + h, w, d, 1.9, roofc, over=.45)
    k.box(w * .25, d * .18, h + 1.1, .6, .6, 1.8, '#9c5a45'); k.box(w * .25, d * .18, h + 2.9, .75, .75, .15, CREAM)
    dx = rnd.choice([-1, 0, 1]) * w * .28
    k.box(dx, -d / 2 - .02, .3, 1, .12, 1.95, CREAM, .02); k.box(dx, -d / 2 - .08, .32, .8, .06, 1.8, rnd.choice(['#8d3b46', '#35566b', '#4d6b4a', '#a8573a']), .02)
    k.box(dx, -d / 2 - .45, 0, 1.3, .7, .2, '#a9a698')
    for q in (-.28, 0, .28):
        if abs(q * w - dx) > .3:
            k.window(q * w, -d / 2, 1.05, .8, 1, CREAM, WARM, 2.1)
            k.box(q * w, -d / 2 - .25, .8, 1, .25, .22, WOOD, .02)
            for j in range(3):
                k.ball(q * w - .32 + j * .32, -d / 2 - .27, 1.05, .14, rnd.choice([MAG, GOLD, '#ffffff', '#e8604c']), 1)
        if fl > 1:
            k.window(q * w, -d / 2, 3.45, .8, 1.1, CREAM, WARM, 2.1)
    for s in ('L', 'R'):
        k.window((-1 if s == 'L' else 1) * w / 2, 0, 1.05, .9, 1, CREAM, WARM if rnd.random() < .7 else '#51606b', 2 if rnd.random() < .9 else .3, s)
    k.window(0, d / 2, 1.05, .9, 1, CREAM, WARM, 2, 'B')


def town():
    k = Kit('town')
    from mathutils import Matrix
    for i, (x, y, r, b, rf, w, d, fl) in enumerate(HOUSES):
        k.base = Matrix.Translation((x, y, float(height(x, y)))) @ Matrix.Rotation(math.radians(r), 4, 'Z')
        cottage(k, b, rf, w, d, fl, i)
    # gate with the name on it
    gx, gy = GATE
    k.base = Matrix.Translation((gx, gy, float(height(gx, gy))))
    for s in (-1, 1):
        k.box(s * 4.6, 0, 0, 1.7, 1.7, .6, '#8b8a82'); k.box(s * 4.6, 0, .6, 1.3, 1.3, 5, '#4a5145'); k.box(s * 4.6, 0, 5.6, 1.6, 1.6, .3, CREAM)
        k.box(s * 4.6, 0, 5.9, .75, .75, .9, '#ffdf9f', .04, glow=2.4); k.pyramid(s * 4.6, 0, 6.8, 1.2, 1.2, .7, CARB)
    k.box(0, 0, 4.3, 8, .5, 1.3, CARB, .05)
    k.box(0, -.27, 4.34, 7.8, .05, .06, MAG, 0, glow=2.4); k.box(0, -.27, 5.5, 7.8, .05, .06, MAG, 0, glow=2.4)
    k.text('SHAURYA THAKUR', 0, -.32, 4.95, .82, PHOS, 1.7); k.text('COME BACK SOON', 0, .32, 4.95, .72, GOLD, 1.5, rot=math.pi)
    # pier and boat
    k.base = Matrix()
    for i in range(24):
        k.box(0, -51.5 - i * .52, .92, 3, .46, .14, '#a87a4a' if i % 2 else '#96693d', .02)
    for i in range(7):
        for s in (-1, 1):
            k.cyl(s * 1.55, -51.6 - i * 1.95, -3, .14, .14, 4.7, WOODD, 8)
    for s in (-1, 1):
        k.cyl(s * 1.4, -63.3, 1, .07, .07, 2, CARB, 8); k.ball(s * 1.4, -63.3, 3.1, .2, '#ffe2a0', 2, glow=6)
    # footbridge to the lighthouse
    a, b = BRIDGE
    ang, L_ = math.atan2(b[1] - a[1], b[0] - a[0]), math.hypot(b[0] - a[0], b[1] - a[1])
    k.base = Matrix.Translation((a[0], a[1], 0)) @ Matrix.Rotation(ang, 4, 'Z')
    n = int(L_ / .42)
    for i in range(n):
        t = i / (n - 1)
        if float(height(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) < 1.75 or .1 < t < .9:
            zz = 1.52 + (3.36 - 1.52) * t + .8 * math.sin(math.pi * t)
            k.box(i * .42, 0, zz, .38, 2.8, .13, '#a87a4a' if i % 2 else '#96693d', .02)
            if i % 4 == 0:
                for s in (-1, 1):
                    k.cyl(i * .42, s * 1.35, zz - .1, .07, .07, 1.05, WOODD, 6); k.cyl(i * .42, s * 1.2, -2.5, .13, .13, zz + 2.4, WOODD, 6)
                    k.box(i * .42 + .84, s * 1.35, zz + .85, 1.78, .07, .08, WOODD, 0)
    # plaza benches
    for a in (-2.45, -.7):
        x, y = 12.6 * math.cos(a), 8 + 12.6 * math.sin(a)
        k.base = Matrix.Translation((x, y, float(height(x, y)))) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z')
        k.box(0, 0, .45, 2.2, .55, .1, WOOD, .02); k.box(0, .28, .6, 2.2, .08, .5, WOOD, .02); k.box(-.8, 0, 0, .12, .5, .45, CARB, 0); k.box(.8, 0, 0, .12, .5, .45, CARB, 0)
    return k


BUILD = dict(hq=hq, exchange=exchange, resume=resume, lodge=lodge, toto=toto, kiln=kiln, cinema=cinema, lighthouse=lighthouse)
