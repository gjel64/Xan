"""Dessine la police du site (capitales basques, accents français) et l’écrit en woff2.
   pip install fonttools brotli shapely ; python vendor-src/police.py lib/fonts/ernaiart.woff2"""
import math, sys
from shapely.geometry import Polygon, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as af
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

EM, CAP, PETITE = 1000, 700, 590      # corps, hauteur des capitales, hauteur des « minuscules » (petites capitales)
F, B = 124, 232                       # largeur d'un fût au milieu, au bout

def bez(p, n=26):                     # points d'une courbe de Bézier (2 à 4 points)
    out = []
    for i in range(n + 1):
        t = i / n; q = list(p)
        while len(q) > 1: q = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(q, q[1:])]
        out.append(q[0])
    return out
def chaine(*ps):                      # plusieurs courbes bout à bout
    out = []
    for p in ps: out += bez(p)[1 if out else 0:]
    return out
def trait(pts, w):                    # un trait le long de pts ; w(t) : largeur
    L = [0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
    g, d = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(i - 1, 0)], pts[min(i + 1, len(pts) - 1)]; k = math.dist(a, b) or 1; nx, ny = -(b[1] - a[1]) / k, (b[0] - a[0]) / k; h = w(L[i] / L[-1]) / 2
        g.append((x + nx * h, y + ny * h)); d.append((x - nx * h, y - ny * h))
    return Polygon(g + d[::-1]).buffer(0)
def evase(m, a, b=None, p=2.6):       # mince au milieu, large aux bouts
    b = a if b is None else b
    return lambda t: m + ((a if t < .5 else b) - m) * abs(2 * t - 1) ** p
def plein(e, m): return lambda t: e + (m - e) * math.sin(math.pi * t) ** 1.3   # l'inverse, pour les panses

def plate(x0, x1, y, sens, w, n=26):  # barre au bord droit à la hauteur y ; sens : -1 vers le bas, 1 vers le haut
    xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; return Polygon([(x, y) for x in xs] + [(x, y + sens * w(i / n)) for i, x in list(enumerate(xs))[::-1]]).buffer(0)

def lettres(H):
    k = H / CAP; f, b = F * (.5 + .5 * k), B * (.45 + .55 * k); G = {}
    droit = lambda x, y0=0, y1=H, m=f, a=b, c=None: trait(bez([(x, y0), (x, y1)]), evase(m, a, c))
    bras = lambda x0, x1, y, m=f * .68, a=f * .7, c=b * .92: trait(bez([(x0, y), (x1, y)]), lambda t: m + (a - m) * max(1 - 2 * t, 0) ** 2 + (c - m) * max(2 * t - 1, 0) ** 2.2)
    aile = lambda m=f * .66, c=b * .9: (lambda t: m + (c - m) * max(1.7 * t - .7, 0) ** 2)   # épaisseur d'un bras : il s'ouvre au bout
    bande = lambda g: g.intersection(box(-900, 0, 1900, H))
    diag = lambda x0, y0, x1, y1, m=f, a=b, c=None: trait(bez([(x0, y0), (x1, y1)]), evase(m, a, c))
    creux = lambda g, *ps: g.difference(unary_union([af.scale(Point(x, y).buffer(1, 32), w / 2, 13 * k) for x, y, w in ps]))   # le pied des fûts est un peu creusé
    def G_(n, larg, g, *c): G[n] = (creux(g, *c) if c else g, larg)
    s = b / 2 + 6                      # axe du premier fût
    h = H
    def U(*a): return unary_union([x for x in a])
    # A : la barre du dessus, signature des lettres basques, et la traverse qui plonge
    W = 640 * k + 10; m = W / 2
    G_('A', W, bande(U(diag(m - 40 * k, h + 10, 78 * k, -20, f * .86, b * .62, b), diag(m + 40 * k, h + 10, W - 78 * k, -20, f * .98, b * .7, b * 1.06), plate(m - 262 * k, m + 216 * k, h, -1, evase(74 * k, 124 * k, 112 * k)), trait(bez([(150 * k, 232 * k), (m, 130 * k), (W - 150 * k, 232 * k)]), lambda t: 62 * k))), (82 * k, 0, b * .8), (W - 82 * k, 0, b * .8))
    G_('B', 560 * k, bande(U(droit(s), plate(s, 230 * k, h, -1, lambda t: 76 * k), plate(s, 230 * k, 0, 1, lambda t: 76 * k), trait(chaine([(s, h - 40 * k), (470 * k, h - 26 * k), (510 * k, h * .56), (s, h * .545)]), plein(74 * k, f * 1.08)), trait(chaine([(s, h * .545), (560 * k, h * .57), (590 * k, 24 * k), (s, 40 * k)]), plein(74 * k, f * 1.16)))))
    G_('C', 570 * k, U(trait(chaine([(520 * k, h - 150 * k), (430 * k, h + 10 * k), (62 * k, h + 30 * k), (62 * k, h / 2)], [(62 * k, h / 2), (62 * k, -30 * k), (430 * k, -10 * k), (528 * k, 158 * k)]), lambda t: 66 * k + (f * 1.12 - 66 * k) * math.sin(math.pi * t) ** 1.2 + 74 * k * abs(2 * t - 1) ** 9)))
    G_('D', 620 * k, bande(U(droit(s), plate(s, 250 * k, h, -1, lambda t: 76 * k), plate(s, 250 * k, 0, 1, lambda t: 76 * k), trait(chaine([(s, h - 38 * k), (420 * k, h - 10 * k), (552 * k, h * .78), (552 * k, h / 2)], [(552 * k, h / 2), (552 * k, h * .22), (420 * k, 10 * k), (s, 38 * k)]), plein(76 * k, f * 1.14)))))
    G_('E', 520 * k, U(droit(s), plate(s, 486 * k, h, -1, aile()), bras(s, 428 * k, h * .515, c=b * .86), plate(s, 500 * k, 0, 1, aile())).intersection(box(-90, 0, 1900, H)))
    G_('F', 490 * k, U(droit(s), plate(s, 476 * k, h, -1, aile()), bras(s, 416 * k, h * .49, c=b * .86)).intersection(box(-90, 0, 1900, H)), (s, 0, b * .8))
    G_('G', 620 * k, U(trait(chaine([(530 * k, h - 146 * k), (430 * k, h + 10 * k), (62 * k, h + 30 * k), (62 * k, h / 2)], [(62 * k, h / 2), (62 * k, -30 * k), (380 * k, -14 * k), (506 * k, 74 * k)]), lambda t: 70 * k + (f * 1.12 - 70 * k) * math.sin(math.pi * t) ** 1.2 + 70 * k * max(1 - 2 * t, 0) ** 9), droit(508 * k, 30 * k, h * .47, f * .94, f * 1.1, b * 1.04)))
    G_('H', 640 * k, U(droit(s), droit(640 * k - s), trait(bez([(s, h * .5), (320 * k, h * .5), (640 * k - s, h * .5)]), evase(66 * k, 100 * k))), (s, 0, b * .8), (640 * k - s, 0, b * .8), (s, h, b * .8), (640 * k - s, h, b * .8))
    G_('I', b + 12, droit(s), (s, 0, b * .8), (s, h, b * .8))
    G_('J', 400 * k, trait(chaine([(292 * k, h), (292 * k, h * .5)], [(292 * k, h * .5), (296 * k, 10 * k), (170 * k, -8 * k), (44 * k, 96 * k)]), lambda t: f * (1 if t > .3 else 1) + (b - f) * max(1 - 3.2 * t, 0) ** 1.6 - (f - 66 * k) * max(t * 2 - 1, 0) ** 2 + 80 * k * max(t * 6 - 5, 0) ** 2), (292 * k, h, b * .8))
    G_('K', 620 * k, bande(U(droit(s), diag(170 * k, h * .4, 520 * k, h + 24 * k, f * .8, f * .7, b * .96), trait(bez([(262 * k, h * .5), (400 * k, h * .4), (430 * k, 60 * k), (590 * k, -16 * k)]), evase(f * 1.04, f * .9, b * .98)))), (s, 0, b * .8), (s, h, b * .8))
    G_('L', 490 * k, U(droit(s), plate(s, 474 * k, 0, 1, aile())).intersection(box(-90, 0, 1900, H)), (s, h, b * .8))
    W = 790 * k
    G_('M', W, bande(U(diag(150 * k, h + 6, 92 * k, -6, f * .9, b * .78, b * .94), diag(W - 150 * k, h + 6, W - 92 * k, -6, f, b * .84, b), diag(140 * k, h + 14 * k, W / 2 + 6 * k, 96 * k, f * .92, b * .8, f * .62), diag(W - 140 * k, h + 14 * k, W / 2 - 6 * k, 96 * k, f * .7, b * .7, f * .56))), (92 * k, 0, b * .76), (W - 92 * k, 0, b * .8))
    G_('N', 660 * k, bande(U(droit(s, m=f * .86, a=b * .94), droit(660 * k - s, m=f * .86, a=b * .94), diag(s - 6 * k, h + 30 * k, 660 * k - s + 6 * k, -30 * k, f * 1.0, b * .84))).intersection(box(s - b / 2 + 1, 0, 660 * k - s + b / 2 - 1, H)), (s, 0, b * .76), (660 * k - s, h, b * .76))
    rond = lambda W, e: U(*[trait(bez(p, 40), plein(66 * k, e)) for p in ([(W / 2 + 6, h - 24 * k), (-70 * k, h - 10 * k), (-70 * k, 10 * k), (W / 2 + 6, 24 * k)], [(W / 2 - 6, h - 24 * k), (W + 70 * k, h - 10 * k), (W + 70 * k, 10 * k), (W / 2 - 6, 24 * k)])])
    G_('O', 640 * k, rond(640 * k, f * 1.2))
    G_('P', 530 * k, bande(U(droit(s), plate(s, 250 * k, h, -1, lambda t: 76 * k), trait(chaine([(s, h - 40 * k), (560 * k, h - 10 * k), (590 * k, h * .36), (s, h * .4)]), plein(74 * k, f * 1.14)))), (s, 0, b * .8))
    G_('Q', 640 * k, U(rond(640 * k, f * 1.2), trait(bez([(330 * k, 190 * k), (440 * k, 150 * k), (470 * k, -50 * k), (640 * k, -60 * k)]), evase(70 * k, 50 * k, 120 * k))))
    G_('R', 610 * k, U(droit(s), plate(s, 250 * k, h, -1, lambda t: 76 * k), trait(chaine([(s, h - 40 * k), (540 * k, h - 10 * k), (560 * k, h * .4), (s, h * .43)]), plein(74 * k, f * 1.1)).intersection(box(-90, 0, 1900, H)), bande(trait(bez([(270 * k, h * .44), (430 * k, h * .4), (400 * k, 30 * k), (596 * k, 4 * k)]), evase(f, f * .8, b * .84)))), (s, 0, b * .8))
    G_('S', 520 * k, trait(chaine([(466 * k, h - 138 * k), (400 * k, h + 14 * k), (56 * k, h + 26 * k), (76 * k, h * .7)], [(76 * k, h * .7), (92 * k, h * .5), (440 * k, h * .53), (446 * k, h * .29)], [(446 * k, h * .29), (458 * k, -34 * k), (100 * k, -16 * k), (44 * k, 148 * k)]), lambda t: 70 * k + (f * 1.1 - 70 * k) * math.exp(-((t - .5) / .2) ** 2) + 66 * k * abs(2 * t - 1) ** 9 + 16 * k))
    G_('T', 580 * k, U(droit(290 * k), plate(20 * k, 560 * k, h, -1, evase(74 * k, 168 * k, 156 * k))).intersection(box(-90, 0, 1900, H)), (290 * k, 0, b * .8))
    G_('U', 630 * k, U(trait(chaine([(s, h), (s, h * .42)], [(s, h * .42), (s, -14 * k), (300 * k, -4 * k), (490 * k, 92 * k)]), lambda t: f * 1.04 + (b - f) * max(1 - 3.4 * t, 0) ** 1.7 - (f - 72 * k) * max(t * 1.8 - .8, 0) ** 1.4), droit(630 * k - s, m=f * .94)), (s, h, b * .8), (630 * k - s, h, b * .8), (630 * k - s, 0, b * .8))
    G_('V', 620 * k, bande(U(diag(84 * k, h + 14, 304 * k, -30 * k, f, b, b * .6), diag(536 * k, h + 14, 322 * k, -30 * k, f * .8, b * .92, b * .5))), (92 * k, h, b * .8), (528 * k, h, b * .76))
    G_('W', 900 * k, bande(U(diag(84 * k, h + 14, 262 * k, -30 * k, f, b, b * .56), diag(450 * k, h * .96, 280 * k, -30 * k, f * .76, f * .8, b * .5), diag(446 * k, h * .96, 624 * k, -30 * k, f, f * .9, b * .56), diag(816 * k, h + 14, 642 * k, -30 * k, f * .78, b * .92, b * .5))), (92 * k, h, b * .8), (808 * k, h, b * .76))
    G_('X', 630 * k, bande(U(diag(88 * k, h + 14, 542 * k, -14, f * 1.04, b * 1.04), diag(536 * k, h + 14, 94 * k, -14, f * .78, b * .92))), (96 * k, h, b * .8), (534 * k, 0, b * .8), (528 * k, h, b * .72), (102 * k, 0, b * .72))
    G_('Y', 610 * k, bande(U(droit(306 * k, -4, h * .5, f, b, f), diag(82 * k, h + 14, 312 * k, h * .38, f * .98, b, f * .8), diag(530 * k, h + 14, 300 * k, h * .38, f * .8, b * .92, f * .7))), (306 * k, 0, b * .8), (92 * k, h, b * .78), (520 * k, h, b * .72))
    G_('Z', 560 * k, bande(U(plate(52 * k, 510 * k, h, -1, evase(78 * k, 160 * k, 90 * k)), diag(476 * k, h, 86 * k, 0, f, f * 1.1), plate(46 * k, 514 * k, 0, 1, evase(78 * k, 90 * k, 164 * k)))))
    return G, k, f, b

def chiffres(h=640):
    k, f, b = h / CAP, F, B * .9; D = {}; W = 540
    droit = lambda x, y0, y1, m=f, a=b, c=None: trait(bez([(x, y0), (x, y1)]), evase(m, a, c)); U = lambda *a: unary_union(a)
    D['0'] = U(*[trait(bez(p, 40), plein(62, f * 1.16)) for p in ([(276, h - 26), (-40, h - 10), (-40, 10), (276, 26)], [(264, h - 26), (580, h - 10), (580, 10), (264, 26)])])
    D['1'] = U(droit(300, 0, h), trait(bez([(110, h - 150), (200, h - 120), (290, h - 60)]), evase(64, 104, 70)))
    D['2'] = U(trait(chaine([(70, h - 170), (110, h + 20), (450, h + 24), (440, h * .66)], [(440, h * .66), (430, h * .42), (200, h * .3), (110, 60)]), lambda t: 70 + 46 * math.exp(-((t - .5) / .22) ** 2) + 56 * (1 - t) ** 12), plate(66, 494, 0, 1, evase(84, 90, 156))).intersection(box(-90, 0, 900, h + 40))
    D['3'] = U(trait(chaine([(80, h - 128), (150, h + 10), (430, h + 10), (430, h * .75)], [(430, h * .75), (430, h * .58), (320, h * .54), (200, h * .535)]), lambda t: 70 + 40 * math.sin(math.pi * t) ** 2 + 50 * (1 - t) ** 10), trait(chaine([(200, h * .535), (380, h * .54), (470, h * .44), (464, h * .29)], [(464, h * .29), (456, -20), (150, -20), (58, 150)]), lambda t: 70 + 48 * math.sin(math.pi * t) ** 2 + 56 * t ** 12))
    D['4'] = U(droit(376, 0, h, f, b * .98, f), trait(bez([(360, h - 16), (230, h * .6), (66, h * .3)]), lambda t: 72), trait(bez([(50, h * .27), (260, h * .25), (506, h * .28)]), evase(78, 84, 130))).intersection(box(-90, 0, 900, h))
    D['5'] = U(plate(98, 474, h, -1, evase(84, 86, 146)), trait(bez([(140, h - 4), (128, h * .5)]), lambda t: 84), trait(chaine([(120, h * .53), (240, h * .66), (480, h * .62), (468, h * .32)], [(468, h * .32), (452, -30), (140, -16), (58, 140)]), lambda t: 66 + 56 * math.sin(math.pi * t) ** 1.6 + 60 * t ** 12)).intersection(box(-90, -40, 900, h))
    six = U(trait(chaine([(448, h - 96), (330, h + 30), (62, h + 0), (62, h * .36)], [(62, h * .36), (62, -20), (478, -30), (478, h * .32)], [(478, h * .32), (478, h * .66), (180, h * .66), (96, h * .4)]), lambda t: 76 + 34 * math.sin(math.pi * min(t * 1.6, 1)) ** 2 + 50 * (1 - t) ** 14))
    D['6'] = six; D['9'] = af.rotate(six, 180, origin=(W / 2, h / 2))
    D['7'] = U(plate(50, 500, h, -1, evase(84, 156, 90)), trait(bez([(452, h - 30), (330, h * .5), (216, -8)]), lambda t: 80 + 90 * t ** 2.4)).intersection(box(-90, 0, 900, h))
    D['8'] = U(*[trait(bez(p, 30), plein(66, e)) for p, e in (([(274, h - 26), (30, h - 16), (30, h * .53), (274, h * .54)], 100), ([(266, h - 26), (510, h - 16), (510, h * .53), (266, h * .54)], 100), ([(274, h * .54), (-46, h * .56), (-46, 10), (274, 26)], 116), ([(266, h * .54), (586, h * .56), (586, 10), (266, 26)], 116))])
    return {c: (g, W) for c, g in D.items()}

aigu = lambda k: trait(bez([(-46 * k, 34 * k), (74 * k, 176 * k)]), lambda t: (56 + 66 * t) * k)
grave = lambda k: af.scale(aigu(k), -1, 1, origin=(0, 0))
circ = lambda k: unary_union([trait(bez([(-120 * k, 36 * k), (6 * k, 160 * k)]), lambda t: (92 - 16 * t) * k), trait(bez([(120 * k, 36 * k), (-6 * k, 160 * k)]), lambda t: (92 - 16 * t) * k)]).intersection(box(-500, 0, 500, 164 * k))
trema = lambda k: unary_union([Point(-86 * k, 96 * k).buffer(56 * k), Point(86 * k, 96 * k).buffer(56 * k)])
cedille = lambda k: trait(bez([(10 * k, 40 * k), (20 * k, -40 * k), (130 * k, -110 * k), (-60 * k, -170 * k)]), lambda t: (74 - 20 * t) * k)

def doux(g, r=7):                     # angles adoucis, comme au ciseau puis au papier de verre
    g = g.buffer(-r, quad_segs=5).buffer(2 * r, quad_segs=5).buffer(-r, quad_segs=5).simplify(.45)
    return [p for p in (g.geoms if isinstance(g, MultiPolygon) else [g]) if p.area > 60]

def fabrique():
    out = {}                           # nom : (formes, chasse), codes
    AP = 31                            # approche de chaque côté
    def ajoute(nom, g, W, codes, ap=AP):
        x0, _, x1, _ = g.bounds; out[nom] = (doux(af.translate(g, ap - x0, 0)), round(x1 - x0 + 2 * ap), codes)
    serre = {'A': 4, 'T': 8, 'V': 6, 'Y': 6, 'O': 20, 'C': 20, 'G': 20, 'Q': 20, 'J': 14, 'S': 20, 'X': 14, 'W': 8}
    marques = {'aigu': (aigu, 'E', 'Éé'), 'grave': (grave, 'AEU', 'ÀàÈèÙù'), 'circ': (circ, 'AEIOU', 'ÂâÊêÎîÔôÛû'), 'trema': (trema, 'EIU', 'ËëÏïÜü')}
    for H, bas in ((CAP, False), (PETITE, True)):
        G, k, f, b = lettres(H)
        for c, (g, W) in G.items():
            n = c.lower() + '.pc' if bas else c; ajoute(n, g, W, [ord(c.lower() if bas else c)], serre.get(c, AP))
            for m, (fn, qui, codes) in marques.items():
                if c not in qui: continue
                x0, _, x1, _ = g.bounds; code = codes[qui.index(c) * 2 + bas]
                ajoute(n + m, unary_union([g, af.translate(fn(k), (x0 + x1) / 2, H + 22 * k)]), W, [ord(code)], serre.get(c, AP))
            if c == 'C': ajoute(n + 'ced', unary_union([g, af.translate(cedille(k), 310 * k, 0)]), W, [ord('ç' if bas else 'Ç')], serre['C'])
            if c == 'N':                # Ñ, qui sert en basque
                x0, _, x1, _ = g.bounds; t = trait(bez([(-120 * k, 60 * k), (-40 * k, 190 * k), (40 * k, 0), (120 * k, 130 * k)]), lambda t: 62 * k); ajoute(n + 'til', unary_union([g, af.translate(t, (x0 + x1) / 2, H + 22 * k)]), W, [ord('ñ' if bas else 'Ñ')])
        o, e = G['O'][0], G['E'][0]; ox = o.bounds[2]; ajoute('oe.pc' if bas else 'OE', unary_union([o, af.translate(e, ox - e.bounds[0] - 84 * k, 0)]), 0, [ord('œ' if bas else 'Œ')], 20)
    for c, (g, W) in chiffres().items():
        x0, _, x1, _ = g.bounds; W = 420 if c == '1' else 556; out['n' + c] = (doux(af.translate(g, (W - x0 - x1) / 2, 0)), W, [ord(c)])   # le 1, plus étroit, sinon il bâille
    virg = lambda x, y: unary_union([Point(x, y).buffer(72), trait(bez([(x + 34, y + 10), (x + 40, y - 90), (x - 50, y - 150)]), lambda t: 72 - 40 * t)])
    pt = lambda x, y, r=74: Point(x, y).buffer(r)
    ajoute('point', pt(0, 72), 0, [ord('.')]); ajoute('virgule', virg(0, 72), 0, [ord(',')]); ajoute('deuxpoints', unary_union([pt(0, 72), pt(0, 380)]), 0, [ord(':')]); ajoute('pointmedian', pt(0, 300, 62), 0, [ord('·')], 60)
    ajoute('apostrophe', virg(0, 610), 0, [ord('’'), ord("'")], 14); ajoute('trait', trait(bez([(0, 292), (120, 292), (240, 292)]), evase(74, 112)), 0, [ord('-'), 0x2010, 0x2011], 30); ajoute('tiret', trait(bez([(0, 292), (400, 292)]), evase(70, 104)), 0, [ord('–')], 40)
    ajoute('fois', unary_union([trait(bez([(0, 130), (320, 450)]), evase(70, 96)), trait(bez([(320, 130), (0, 450)]), evase(70, 96))]), 0, [ord('×')], 36)
    ajoute('barre', trait(bez([(0, -60), (260, 740)]), evase(70, 100)), 0, [ord('/')], 20)
    ajoute('exclam', unary_union([pt(0, 72), trait(bez([(0, 210), (0, 700)]), lambda t: 74 + 100 * t ** 1.6)]), 0, [ord('!')])
    ajoute('question', unary_union([pt(200, 72), trait(chaine([(20, 540), (60, 730), (400, 730), (390, 510)], [(390, 510), (380, 380), (200, 380), (200, 210)]), lambda t: 104 - 20 * t)]), 0, [ord('?')])
    h = 640; euro = trait(chaine([(520, h - 130), (430, h + 20), (110, h + 20), (110, h / 2)], [(110, h / 2), (110, -20), (430, -20), (524, 134)]), lambda t: 72 + 46 * math.sin(math.pi * t) ** 1.3 + 50 * abs(2 * t - 1) ** 9)
    ajoute('euro', unary_union([euro, trait(bez([(6, 384), (400, 384)]), lambda t: 62), trait(bez([(6, 262), (370, 262)]), lambda t: 62)]), 0, [ord('€')], 20)
    et = unary_union([trait(chaine([(560, 10), (360, 160), (150, 420), (160, 560)], [(160, 560), (170, 700), (400, 700), (390, 550)], [(390, 550), (380, 400), (60, 380), (70, 190)], [(70, 190), (80, -40), (440, -20), (520, 330)]), lambda t: 88)]); ajoute('et', et.intersection(box(-90, 0, 900, 720)), 0, [ord('&')])
    return out

def ecrire(sortie):
    gl = fabrique(); ordre = ['.notdef', 'space', 'fine'] + list(gl); fb = FontBuilder(EM, isTTF=True); fb.setupGlyphOrder(ordre)
    cmap = {32: 'space', 0xA0: 'space', 0x202F: 'fine'}; glyf, met = {}, {'space': (250, 0), 'fine': (130, 0), '.notdef': (500, 0)}
    for n in ('.notdef', 'space', 'fine'): glyf[n] = TTGlyphPen(None).glyph()
    for n, (ps, W, codes) in gl.items():
        pen = TTGlyphPen(None)
        for p in ps:
            for i, r in enumerate([p.exterior, *p.interiors]):
                c = [(round(x), round(y)) for x, y in r.coords[:-1]]; c = [q for j, q in enumerate(c) if q != c[j - 1]]
                aire = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(c, c[1:] + c[:1]))
                if (aire > 0) == (i == 0): c.reverse()   # TrueType : dehors dans le sens des aiguilles, dedans à l'envers
                pen.moveTo(c[0]); [pen.lineTo(q) for q in c[1:]]; pen.closePath()
        glyf[n] = pen.glyph(); met[n] = (W, 0)
        for c in codes: cmap[c] = n
    fb.setupCharacterMap(cmap); fb.setupGlyf(glyf); fb.setupHorizontalMetrics({n: (w, glyf[n].xMin if hasattr(glyf[n], 'xMin') else 0) for n, (w, _) in met.items()})
    fb.setupHorizontalHeader(ascent=930, descent=-250); fb.setupNameTable({'familyName': 'Ernaiart', 'styleName': 'Regular', 'copyright': 'Dessinée pour le site ERNAIART, 2026'}); fb.setupOS2(sTypoAscender=930, sTypoDescender=-250, sTypoLineGap=0, usWinAscent=930, usWinDescent=250, sCapHeight=CAP, sxHeight=PETITE, usWeightClass=700, fsType=0); fb.setupPost()
    # crénage des paires qui bâillent
    pc = lambda c: c.lower() + '.pc'; paires = {}
    for g, d, v in [('A', 'T', -40), ('T', 'A', -40), ('A', 'V', -54), ('V', 'A', -54), ('A', 'Y', -44), ('Y', 'A', -50), ('L', 'T', -50), ('L', 'V', -50), ('L', 'Y', -50), ('P', 'A', -60), ('F', 'A', -50), ('T', 'O', -20), ('O', 'T', -16), ('R', 'T', -14), ('T', 'E', 0), ('L', 'A', 6)]:
        for a in (g, pc(g)): paires[a, pc(d)] = v
        paires[g, d] = v
    fea = 'languagesystem DFLT dflt; languagesystem latn dflt; feature kern {\n' + ''.join(f'pos {a} {b} {v};\n' for (a, b), v in paires.items() if v and a in glyf and b in glyf) + '} kern;'
    fb.addOpenTypeFeatures(fea); fb.font.flavor = 'woff2'; fb.save(sortie); return len(gl)

if __name__ == '__main__': print(ecrire(sys.argv[1]), 'signes')
