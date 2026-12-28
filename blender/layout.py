"""Where everything stands. Shared by the modelling, baking and export steps. Units: metres, +Y is north."""
import math
import numpy as np

R = math.radians
# id: x, y, ground height, facing (0 = faces south), pad radius
PLACES = {
    'hq':         (0, 9, 1.8, R(0), 13),
    'exchange':   (-27, -14, 1.7, R(27), 10),
    'resume':     (-34, 13, 2.2, R(66), 10),
    'lodge':      (-21, 38, 7.0, R(24), 11),
    'toto':       (21, 37, 3.4, R(-24), 10),
    'kiln':       (36, 13, 1.8, R(-62), 13),
    'cinema':     (27, -15, 1.7, R(-24), 11),
    'lighthouse': (45, -38, 3.4, R(-22), 7),
}
GATE = (0, -36)
PATHS = [
    [(0, -52), (0, -36), (0, -22), (0, -9), (0, 0)],
    [(0, -20), (-9, -20), (-19, -21)],
    [(0, -20), (9, -20), (19, -22)],
    [(0, -6), (-12, -4), (-19, 2), (-24, 7)],
    [(0, -6), (12, -4), (20, 2), (26, 7)],
    [(-19, 2), (-15, 14), (-15, 24), (-17, 30)],
    [(20, 2), (15, 14), (14, 22), (17, 29)],
    [(-17, 27), (-6, 27), (6, 26), (14, 24)],
    [(19, -22), (28, -29), (36, -36), (42, -41)],
    [(-19, -21), (-22, -8), (-19, 2)],
    [(19, -22), (22, -8), (20, 2)],
    [(0, -29), (-6, -30)],
]
POND = (-13.5, -31, 6.2, 1.22)  # x, y, radius, water level
HOUSES = [  # x, y, facing, body colour, roof colour, w, d, floors
    (9, -29, -90, '#cfe0d3', '#3f5f4b', 5, 4.4, 1),
    (-9.5, -11, 60, '#f0c9a0', '#8d3b46', 4.6, 4.2, 2), (9.5, -11, -60, '#b9d4dc', '#35566b', 4.6, 4.2, 2),
    
    (-41, -2, 90, '#e7d5b5', '#4d6b4a', 5, 4.2, 1), (41, -3, -90, '#e2b8a0', '#6d3a4a', 4.8, 4.2, 1),
    (-7, 32, 10, '#dfe6d6', '#8a4a35', 4.6, 4.2, 1), (5, 33, -10, '#ead0ae', '#3d5a66', 4.6, 4.2, 1),
    (-38, -14, 100, '#c9d8c4', '#a8573a', 4.4, 4, 1),
]


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def vnoise(x, y, seed=0):
    xi, yi = np.floor(x), np.floor(y)
    fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)

    def h(a, b):
        v = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
        return v - np.floor(v)
    return (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy


def fbm(x, y, seed=0, o=4):
    s, a = 0, .5
    for i in range(o):
        s = s + a * vnoise(x * 2 ** i, y * 2 ** i, seed + i)
        a *= .5
    return s


def path_dist(x, y):
    d = np.full(np.shape(x), 1e9)
    for line in PATHS:
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            vx, vy = bx - ax, by - ay
            t = np.clip(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1)
            d = np.minimum(d, np.hypot(x - ax - t * vx, y - ay - t * vy))
    return d


def coast(x, y):
    """>0 inside the island, metres-ish to the shore."""
    ang = np.arctan2(y - 10, x)
    wob = 5 * np.sin(ang * 3 + .6) + 3 * np.sin(ang * 5 + 2) + 2 * np.sin(ang * 9)
    e = 57 + wob - np.hypot(x / .98, (y - 10) / 1.12)
    return np.maximum(e, 11 - np.hypot(x - 45, y + 38))


PEAKS = [(-41, 60, 24, 17), (-17, 68, 38, 22), (10, 67, 28, 19), (31, 60, 19, 15), (-49, 44, 13, 12)]


def height(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    c = coast(x, y)
    land = -5 + 6.6 * smooth(-9, 5, c)
    h = land + (fbm(x * .06, y * .06, 3) - .45) * 2.4 * smooth(3, 14, c)
    h = h + 6 * np.exp(-((x + 21) ** 2 + (y - 41) ** 2) / 330) + 2 * np.exp(-((x - 21) ** 2 + (y - 40) ** 2) / 240)
    for px, py, ph, pr in PEAKS:
        d = np.hypot(x - px, y - py) / pr
        ridge = np.abs(fbm(x * .16, y * .16, 9) * 2 - 1)
        h = h + ph * np.clip(1 - d, 0, 1) ** 1.25 * (.72 + .6 * ridge) * smooth(-6, 6, c)
    pd = path_dist(x, y)
    flat = 1.6 + 6 * np.exp(-((x + 21) ** 2 + (y - 41) ** 2) / 330) + 2 * np.exp(-((x - 21) ** 2 + (y - 40) ** 2) / 240)
    k = (1 - smooth(1.8, 5, pd)) * smooth(-1, 4, c)
    h = h * (1 - k) + flat * k
    for x0, y0, z0, _, r in PLACES.values():
        k = 1 - smooth(r * .72, r * 1.25, np.hypot(x - x0, y - y0))
        h = h * (1 - k) + z0 * k
    for hx, hy, *_ in HOUSES:
        k = 1 - smooth(3, 5, np.hypot(x - hx, y - hy))
        h = h * (1 - k) + float(1.75 + (.5 if hy > 25 else 0)) * k
    qx, qy, qr, _ = POND
    d = np.hypot(x - qx, y - qy) + (vnoise(x * .5, y * .5, 40) - .5) * 1.6
    k = 1 - smooth(qr + .5, qr + 5, d)
    h = h * (1 - k) + 1.62 * k
    h = h - 1.5 * (1 - smooth(qr - 2, qr + .4, d))
    return h
