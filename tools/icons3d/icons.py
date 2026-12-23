"""The pictures themselves. One function per icon; build.sh renders them. Coordinates are free: the camera fits itself."""
from kit import *
import random

INK, SOFT = "#20304d", "#b9c0cc"


# ---------- parts used by several icons ----------
def line(w, x, y, z=0, c=SOFT, h=.045):
    shape(rr(w, h, h * .48, x, y, 4), mat(c, .6), .008, .002, (0, 0, z))


def lines(rows, x, y, gap=.12, z=0, c=SOFT, h=.045):
    for i, w in enumerate(rows):
        line(w, x + w / 2, y - i * gap, z, c, h)


def coin(s="€", r=.3, h=.075, c=GOLD):
    m = mat(c, .18, 1)
    shape([circ(r), circ(r * .84)], m, h, .012)
    cyl(r * .85, h * .7, mat(c, .42, 1), bevel=0, loc=(0, 0, h * .1))
    if s:
        text(s, r * 1.4, gold(.15) if c == GOLD else steel(.15), (0, 0, h * .85), .021)
        for i in range(24):
            ball(r * .028, m, (r * .74 * math.cos(R(i * 15)), r * .74 * math.sin(R(i * 15)), h * .8))


def stack(n, loc, r=.26, s="€", seed=1):
    q = random.Random(seed)
    for i in range(n):
        with at((loc[0] + q.uniform(-.02, .02), loc[1] + q.uniform(-.02, .02), loc[2] + i * .078), (0, 0, q.uniform(-25, 25)), r / .3):
            coin(s if i == n - 1 else None)


def tree(x, y, s=1, c="#5f8f4a"):
    with at((x, y, 0), s=s):
        cyl(.03, .25, mat("#7b5b3d", .8), bevel=0, n=12)
        for a, b, z, r in ((0, 0, .36, .16), (.08, .03, .3, .11), (-.08, -.04, .31, .11)):
            ball(r, mat(c, .85, 0, 0, (22, 1)), (a, b, z))


def villa(flowers=True):
    """White Aegean house with a blue dome."""
    w, b = plaster(), gloss(BLUE, .3)
    box(1.9, 1.3, .1, mat("#c9bb9f", .8), bevel=.03)
    with at((0, 0, .1)):
        box(1.0, .9, .85, w, (-.28, .08, 0), .07)
        box(.68, .8, .55, w, (.5, .02, 0), .06)
        box(.76, .86, .07, w, (.5, .02, .55), .03)
        lathe([(.33, 0), (.33, .12), (.36, .13), (.36, .17), (.33, .18)], w, loc=(-.28, .08, .85))
        ball(.33, b, (-.28, .08, 1.02), lo=0)
        ball(.035, gold(), (-.28, .08, 1.37))
        cyl(.012, .1, gold(), (-.28, .08, 1.37), 0, 16)
        with stand((-.44, -.375, 0)):# door with an arch
            arch = [(-.12, 0), (.12, 0)] + circ(.12, 0, .34, 20, 0, 180)
            shape(arch, b, .035, .01)
            ball(.018, gold(), (.075, .25, .045))
        for x, y, z, y0 in ((-.08, .5, 0, -.375), (.5, .3, 0, -.385)):# windows and shutters
            with stand((x, y0, y)):
                shape(rr(.17, .24, .01), mat("#9cc4e6", .08, 0, .5), .02, .004)
                for q in (-.13, .13):
                    shape(rr(.08, .26, .008, q, 0), b, .03, .006)
        for i in range(3):
            box(.36 - i * .02, .3 - i * .09, .055, w, (-.44, -.5 + i * .045, i * .055 - .1 + .1), .015)
        if flowers:
            q = random.Random(4)
            for i in range(46):# bougainvillea on the corner
                t = i / 46
                ball(q.uniform(.03, .055), mat(q.choice(["#d6337c", "#e2559a", "#b9246a", "#5e8c43"]), .7), (.2 + q.uniform(-.09, .1) + t * .12, -.43 + q.uniform(-.05, .02), .02 + t * .56))


def tower(w=.8, d=.7, n=6, c="#f3efe6"):
    """Athens flats: deep white balconies, glass, awnings."""
    core, gl, slab = mat("#d9c6a5", .7), mat("#2f6fae", .08, .1, .7), mat(c, .55)
    box(w, d, n * .28 + .1, core, bevel=.02)
    for i in range(n):
        z = .1 + i * .28
        for x in (-w * .24, w * .24):
            with stand((x, -d / 2, z + .13)):
                shape(rr(w * .36, .19, .01), gl, .02, .004)
        with stand((w / 2, 0, z + .13), 90):
            shape(rr(d * .6, .19, .01), gl, .02, .004)
        box(w + .2, d + .2, .035, slab, (.0, -.0, z - .03), .008)
        rail = mat("#bfe0f2", .05, 0, .5, None, .75)
        box(w + .18, .014, .1, rail, (0, -d / 2 - .09, z + .005), 0)
        box(.014, d + .18, .1, rail, (w / 2 + .09, 0, z + .005), 0)
        if i in (2, 4):
            box(w * .44, .15, .02, gloss(BLUE), (-w * .24, -d / 2 - .06, z + .225), .004, rot=(14, 0, 0))
    top = .1 + n * .28
    box(w + .2, d + .2, .05, slab, (0, 0, top - .03), .01)
    box(w * .5, d * .5, .16, slab, (0, 0, top), .015)


def scales(pans):
    g = gold()
    cyl(.42, .1, mat("#4a2a1c", .3, 0, .6), bevel=.03)
    lathe([(.36, .1), (.3, .14), (.12, .19), (.07, .3), (.05, .5), (.075, .55), (.045, .62), (.04, 1.6), (.075, 1.66), (.05, 1.72), (.02, 1.8)], g)
    ball(.06, g, (0, 0, 1.84))
    for s in (-1, 1):
        tube([(0, 0, 1.68), (s * .25, 0, 1.76), (s * .6, 0, 1.7), (s * .85, 0, 1.6)], .03, g)
        ball(.045, g, (s * .85, 0, 1.6))
        z = .72
        for a in (90, 210, 330):
            tube([(s * .85, 0, 1.58), (s * .85 + .36 * math.cos(R(a)), .36 * math.sin(R(a)), z + .04)], .007, g, soft=False)
        lathe([(.02, z - .1), (.2, z - .075), (.33, z), (.385, z + .05), (.37, z + .05), (.31, z + .012), (.18, z - .055), (.01, z - .07)], g, loc=(s * .85, 0, 0))
        if pans:
            with at((s * .85, 0, z - .04)):
                pans[0 if s < 0 else 1]()


def phone(back=True):
    shape(rr(1.16, 2.3, .17), steel(.25), .13, .035)
    shape(rr(1.08, 2.22, .14), mat("#0d1626", .15, 0, .8), .01, .002, (0, 0, .128))


def bubble(w, h, c, dots=3, tail=1, d=.13):
    q = rr(w, h, min(w, h) * .36)
    shape(q, gloss(c), d, .045)
    shape([(tail * w * .12, -h * .3), (tail * w * .4, -h * .3), (tail * w * .42, -h * .82)][::tail], gloss(c), d * .8, .02, (0, 0, d * .1))
    for i in range(dots):
        ball(h * .085, gloss("#ffffff"), ((i - 1) * w * .22, 0, d), (1, 1, .6))


def sheet(w=1.5, h=2, c="#fbf9f3"):
    shape(rr(w, h, .02), paper(c), .022, .004)


def pawn(c, s=1):
    lathe([(.3, 0), (.32, .05), (.3, .11), (.24, .2), (.2, .38), (.17, .6), (.13, .74), (.05, .8)], gloss(c, .2))
    ball(.22, gloss(c, .2), (0, 0, .96))


def book(c, w=1.4, h=1.95, d=.24):
    shape(rr(w, h, .05), leather(c), .045, .015, (0, 0, d))
    shape(rr(w, h, .05), leather(c), .045, .015)
    box(w - .07, h - .1, d - .03, mat("#efe8d6", .8, 0, 0, (60, .1)), (.0, 0, .04), .005)
    with at((-w / 2 + .03, 0, (d + .045) / 2), (90, 0, 0)):
        cyl((d + .045) / 2, h, leather(c), (0, 0, -h / 2), .015)


def meander(w, y, z, m, s=.05):
    """Greek key border, drawn as thin raised lines."""
    n = int(w / (s * 5))
    u = w / n / 5
    for i in range(n):
        x = -w / 2 + i * u * 5
        p = [(0, 0), (0, 4), (4, 4), (4, 1.300), (1.700, 1.300), (1.700, 2.700), (2.800, 2.700)]
        for a, b in zip(p, p[1:]):
            x0, x1, y0, y1 = min(a[0], b[0]), max(a[0], b[0]), min(a[1], b[1]), max(a[1], b[1])
            box((x1 - x0) * u + u * .5, (y1 - y0) * u + u * .5, .012, m, (x + (x0 + x1) / 2 * u + u / 2, y + (y0 + y1) / 2 * u, z), 0)


# ---------- icons ----------
def i_villa():
    villa()
    tree(.82, -.5, .8)
    tree(-.84, -.35, .95, "#6f9b55")


def i_building():
    box(2.5, 1.7, .08, mat("#d8d6d0", .8), bevel=.03)
    with at((-.45, .15, .08)):
        tower(.85, .75, 7)
    with at((.62, .2, .08)):
        tower(.68, .7, 4)
    for x, y in ((-1.05, -.6), (-.5, -.68), (.1, -.62), (.65, -.68), (1.1, -.5)):
        tree(x, y, .8)


def i_temple():
    m = marble()
    for i in range(3):
        box(2.9 - i * .16, 2.1 - i * .16, .1, m, (0, 0, i * .1), .012)
    prof = [(.125 - .025 * t - .006 * math.sin(math.pi * t) * -1, .06 + t * 1.12) for t in [i / 10 for i in range(11)]]
    spots = [(x, y) for x in [-1.12 + i * .448 for i in range(6)] for y in (-.74, .74)] + [(x, y) for x in (-1.12, 1.12) for y in (-.37, 0, .37)]
    for x, y in spots:
        with at((x, y, .3)):
            cyl(.15, .06, m, bevel=.015, n=40)
            lathe(prof, m, 80, .1)
            lathe([(.1, 1.18), (.16, 1.25), (.16, 1.26)], m, 40)
            box(.34, .34, .06, m, (0, 0, 1.25), .008)
    box(1.7, 1.05, 1.25, mat("#d9cfbd", .8), (0, .05, .3), .01)
    with stand((0, -.48, .3)):
        shape(rr(.42, .95, .01, 0, .475), gloss(NAVY), .03, .006)
    box(2.6, 1.84, .14, m, (0, 0, 1.61), .01)
    box(2.64, 1.88, .15, mat("#2b61b4", .5), (0, 0, 1.75), .005)
    for i in range(12):
        for y in (-.945, .945):
            box(.1, .02, .14, m, (-1.24 + i * 2.48 / 11, y, 1.755), .004)
    for i in range(8):
        for x in (-1.325, 1.325):
            box(.02, .1, .14, m, (x, -.84 + i * 1.68 / 7, 1.755), .004)
    box(2.8, 2.04, .06, m, (0, 0, 1.9), .012)
    with stand((0, .98, 1.96)):
        shape([(-1.36, 0), (1.36, 0), (0, .5)], m, 1.9, .01)
    with stand((0, -.92, 1.96)):
        shape([[(-1.4, 0), (1.4, 0), (0, .53)], [(-1.02, .07), (0, .43), (1.02, .07)]], m, .1, .012)
        with at((0, .2, .02)):
            coin(None, .13, .07)


def i_card():
    def one(c, front):
        shape(rr(2.1, 1.32, .1), mat(c, .3, 0, .7), .045, .015)
        with at((0, 0, .045)):
            if not front:
                shape(rr(.3, .24, .04, .7, .35), gold(.3), .01, .003)
                return
            shape(rr(2.02, .22, .06, 0, .51), gloss(NAVY), .008, .002)
            text("RESIDENCE PERMIT", .125, mat("#ffffff", .5), (.1, .51, .012), .003)
            shape([circ(.055, -.88, .51)], gold(), .014, .003)
            shape(rr(.52, .68, .04, -.68, -.02), mat("#d5e4f7", .5), .006, .002)
            shape(circ(.12, -.68, .1), mat("#3f6db0", .5), .012, .004)
            shape([(-.9, -.33), (-.46, -.33)] + circ(.22, -.68, -.27, 24, 0, 180), mat("#3f6db0", .5), .012, .004)
            lines([.7, .5, .62, .42], -.3, .24, .15, 0, "#3f6db0", .05)
            shape(rr(.3, .23, .04, .76, .14), gold(.3), .012, .003)
            for i in range(12):# ring of stars
                a = R(i * 30)
                star2(.034, .72 + .2 * math.cos(a), -.27 + .2 * math.sin(a))
            text("SAMPLE", .11, mat("#6d86ad", .6), (-.42, -.52, .003), .003, wide=1.3)
    with stand((.28, .3, .98), 4, 12, -14):
        one("#cfe0f5", False)
    with stand((-.1, 0, .74), 4, 12, 5):
        one("#e6effa", True)


def star2(r, x, y, m=None, z=0):
    shape([(x + (r if i % 2 == 0 else r * .42) * math.sin(math.pi * i / 5), y + (r if i % 2 == 0 else r * .42) * math.cos(math.pi * i / 5)) for i in range(10)], m or gold(.3), .01, .001, (0, 0, z))


def i_calc():
    with stand((0, 0, 1.15), 0, 13):
        shape(rr(1.6, 2.2, .18), gloss(NAVY, .3), .22, .06)
        shape(rr(1.44, 2.04, .13), gloss(BLUE, .35), .02, .008, (0, 0, .21))
        shape(rr(1.24, .42, .06, 0, .72), mat("#0d1626", .3), .02, .005, (0, 0, .225))
        shape(rr(1.16, .34, .04, 0, .72), mat("#cfe3d6", .25, 0, .5), .02, .003, (0, 0, .232))
        text("€250,000", .2, mat("#13233b", .5), (.54, .72, .254), .003, align="RIGHT")
        for r, row in enumerate(["789÷", "456×", "123−", "0.%="]):
            for c, ch in enumerate(row):
                x, y = -.465 + c * .31, .3 - r * .33
                k = GOLD if ch == "=" else ("#0b2a5b" if c == 3 else "#f6f4ee")
                shape(rr(.25, .26, .06, x, y), gloss(k, .3), .09, .03, (0, 0, .225))
                text(ch, .15, mat("#ffffff" if c == 3 and ch != "=" else INK, .5), (x, y, .317), .003)
    stack(4, (.85, -.42, 0), .24)
    stack(2, (.42, -.62, 0), .22, seed=5)


def i_scale():
    scales(None)


def i_compare():
    def a():
        with at(s=.36):
            villa(False)

    def b():
        with at(s=.27):
            tower(.8, .7, 6)
    scales([a, b])


def i_chat():
    with stand((0, 0, 1.2), 0, 8):
        phone()
        z = .138
        shape(rr(1.06, .3, .1, 0, .94), gloss(BLUE), .008, .002, (0, 0, z))
        shape(circ(.08, -.36, .94), gold(), .014, .004, (0, 0, z))
        line(.42, 0, .97, z + .008, "#ffffff", .05)
        for x, y, w, h, c in ((-.14, .56, .66, .3, "#f4f6fa"), (.16, .16, .62, .26, "#8fc0ff"), (-.12, -.24, .7, .34, "#f4f6fa"), (.2, -.62, .54, .24, "#8fc0ff")):
            shape(rr(w, h, .09, x, y), mat(c, .4), .02, .006, (0, 0, z))
            lines([w * .7, w * .45], x - w * .38, y + .045, .09, z + .018, "#8c9ab0" if c[1] == "f" else "#1b4f99", .035)
        shape(rr(.9, .16, .08, -.02, -.96), mat("#24324a", .4), .01, .003, (0, 0, z))
        with at((.62, .52, .3), (0, 0, 0)):
            bubble(.82, .52, GOLD, tail=-1)
        with at((-.62, -.5, .32)):
            bubble(.74, .48, BLUE, tail=1)


def i_ai():
    with stand((0, 0, 1.1), 0, 6):
        m = gloss(BLUE, .16)
        ball(1, m, (0, 0, 0), (1, .92, .5))
        shape([(-.62, -.45), (-.1, -.85), (-.85, -1.12)], m, .4, .1, (0, 0, -.2))
        with at((0, 0, -.02)):
            tube([(1.03 * math.cos(R(a)), .95 * math.sin(R(a)), 0) for a in range(0, 360, 15)], .05, gold(), True)

        def spark(r, x, y, z):
            n = 32
            v = [(x, y, z + r * .42), (x, y, z - .1)]
            for i in range(n):
                a = 2 * math.pi * i / n
                q = r * (1 / (abs(math.cos(a)) ** .62 + abs(math.sin(a)) ** .62) ** (1 / .62))
                v.append((x + q * math.cos(a), y + q * math.sin(a), z))
            f = [(0, 2 + i, 2 + (i + 1) % n) for i in range(n)] + [(1, 2 + (i + 1) % n, 2 + i) for i in range(n)]
            mesh(v, f, mat("#ffd883", .18, .85), 0, False)
        spark(.62, -.08, 0, .5)
        spark(.26, .5, .36, .43)
        spark(.18, .45, -.36, .43)


def i_guide():
    with stand((0, 0, .98), -8, 6):
        book("#143f8c")
        g, z = gold(.28), .287
        shape([rr(1.2, 1.74, .02, .04), rr(1.17, 1.71, .015, .04)], g, .008, .001, (0, 0, z))
        meander(1.0, .52, z, g)
        meander(1.0, -.72, z, g)
        text("GREECE", .19, g, (.04, .3, z), .006, True, wide=1.08)
        text("GUIDE", .12, g, (.04, .1, z), .005, True, wide=1.3)
        with at((.04, -.32, z)):# small temple
            for i in range(5):
                box(.055, .26, .014, g, (-.24 + i * .12, 0, 0), 0)
            box(.64, .035, .014, g, (0, .15, 0), 0)
            box(.68, .035, .014, g, (0, -.15, 0), 0)
            shape([[(-.35, .18), (.35, .18), (0, .33)], [(-.22, .2), (0, .295), (.22, .2)]], g, .014, .001)
        box(.1, .5, .015, mat(RED, .6), (.42, -1.1, .13), 0)


def key(m, seed=0):
    shape([circ(.36, 0, .0), circ(.17, 0, .1)], m, .1, .03)
    shape(rr(.16, 1.25, .03, 0, -.9), m, .1, .03)
    shape(rr(.24, .1, .04, 0, -.42), m, .13, .03, (0, 0, -.015))
    for y, w in ((-1.12, .2), (-1.28, .13), (-1.42, .22)):
        shape(rr(w, .11, .02, .06 + w / 2, y), m, .085, .02, (0, 0, .008))


def i_keys():
    with stand((0, 0, 1.7), 0, 6):
        tube([(.3 * math.cos(R(a)), .3 * math.sin(R(a)), .05) for a in range(0, 360, 20)], .032, steel(), True)
        with at((-.06, -.3, .02), (0, 0, -26)):
            key(gold())
        with at((.03, -.3, -.11), (0, 0, 4)):
            key(steel())
        tube([(.2, -.2, .06), (.42, -.42, .1), (.5, -.62, .08)], .018, gold())
        with at((.55, -1.04, .02), (0, 0, 8)):
            shape([[(-.34, -.34), (.34, -.34), (.34, .1), (0, .42), (-.34, .1)], circ(.05, 0, .28, 24)], gloss(BLUE), .16, .04)
            shape(rr(.17, .27, .02, 0, -.2), gloss("#fbfaf6"), .03, .008, (0, 0, .15))
            for x in (-.2, .2):
                shape(rr(.12, .12, .01, x, -.03), gloss("#fbfaf6"), .03, .008, (0, 0, .15))


def pen(L=1.7):
    n, g = gloss(NAVY, .15), gold()
    lathe([(.004, 0), (.02, .06), (.05, .22)], g)
    lathe([(.055, .22), (.075, .3), (.085, .6)], n)
    lathe([(.09, .6), (.09, .64)], g)
    lathe([(.1, .64), (.1, L - .1), (.07, L)], n)
    lathe([(.103, L - .16), (.103, L - .12)], g)
    box(.03, .02, .55, g, (0, -.115, L - .62), .008)


def i_contract():
    with stand((.1, .16, 1.0), 0, 7, -5):
        sheet(1.45, 1.95, "#eceae2")
    with stand((0, 0, 1.0), 0, 7):
        sheet(1.5, 2)
        text("CONTRACT", .16, mat(INK, .6), (0, .76, .022), .003, True, wide=1.1)
        box(.5, .012, .004, gold(), (0, .63, .022), 0)
        lines([1.16, 1.1, 1.16, .8], -.58, .46, .13, .022)
        lines([1.16, 1.05, .6], -.58, -.16, .13, .022)
        q = [(-.5, -.72), (-.42, -.6), (-.38, -.76), (-.28, -.58), (-.24, -.74), (-.12, -.64), (-.06, -.73), (.1, -.66)]
        tube([(x, y, .03) for x, y in q], .012, mat("#1b4fb5", .4))
        with at((.12, -.68, .05), (-78, 0, 0)):
            with at(rot=(0, 34, 0)):
                pen()


def seal(c="#1b4fb5", r=.24):
    m = gloss(c, .3)
    for a in (-16, 16):
        with at((0, 0, -.02), (0, 0, a)):
            shape([(-.09, 0), (.09, 0), (.09, -.58), (0, -.48), (-.09, -.58)], mat(c, .6), .015, .003)
    shape([(r * (1 + .06 * math.cos(i * math.pi)) * math.cos(2 * math.pi * i / 36), r * (1 + .06 * math.cos(i * math.pi)) * math.sin(2 * math.pi * i / 36)) for i in range(36)], m, .07, .025)
    shape([circ(r * .76), circ(r * .66)], m, .03, .01, (0, 0, .055))
    star2(r * .5, 0, 0, gold(), .068)


def i_deed():
    with stand((.13, .18, 1.02), 0, 7, -6):
        sheet(1.5, 2, "#e4ecf6")
    with stand((0, 0, 1.02), 0, 7):
        sheet(1.55, 2.04, "#fcf8ec")
        shape([rr(1.42, 1.9, .01), rr(1.38, 1.86, .01)], gold(.35), .008, .001, (0, 0, .021))
        text("TITLE DEED", .15, mat(NAVY, .6), (0, .68, .022), .003, True, wide=1.05)
        text("ΤΙΤΛΟΣ ΙΔΙΟΚΤΗΣΙΑΣ", .068, mat("#8a93a3", .6), (0, .53, .022), .002, True, False, wide=1.15)
        lines([1.1, 1.16, 1.0, 1.12, .7, .62], -.58, .34, .14, .022)
        with at((.42, -.52, .03)):
            seal()


def i_chart():
    with stand((-.15, .1, 1.05), 0, 9):
        shape(rr(1.6, 2.1, .08), mat("#6b4128", .5, 0, .3, (9, .15)), .07, .02)
        with at((0, -.04, .07)):
            shape(rr(1.42, 1.84, .02), paper(), .015, .003)
            lines([.8], -.6, .7, z=.015, c=INK, h=.07)
            lines([.5], -.6, .56, z=.015)
            for i, h in enumerate((.25, .38, .5, .68, .88)):
                shape(rr(.17, h, .02, -.5 + i * .25, -.55 + h / 2), gloss(GOLD if i == 4 else BLUE), .035, .008, (0, 0, .015))
            line(1.3, 0, -.58, .015, INK, .03)
            tube([(-.54, -.1, .07), (-.25, .05, .07), (0, .1, .07), (.28, .32, .07), (.5, .46, .07)], .018, mat("#1fa464", .3), soft=False)
            lines([.9, .6], -.6, -.7, .11, .015)
        shape(rr(.62, .2, .05, 0, 1.0), steel(), .13, .03, (0, 0, .03))
        shape([circ(.13, 0, 1.12), circ(.07, 0, 1.12)], steel(), .05, .015, (0, 0, .05))
    for i, (h, c) in enumerate(((.35, BLUE), (.56, "#4d8df0"), (.85, GOLD))):
        box(.2, .2, h, gloss(c), (.55 + i * .27, -.42, 0), .025)


def i_search():
    with at((-.1, .2, 0)):
        villa()
    with stand((.3, -.95, .85), 0, 4, 38):
        shape([circ(.62), circ(.53)], gold(), .1, .035)
        cyl(.535, .03, mat("#eaf5ff", .02, 0, 0, None, 1), (0, 0, .035), .005)
        shape(rr(.13, .2, .02, 0, -.7), gold(), .1, .03)
        with at((0, -.78, .05), (90, 0, 0)):
            lathe([(.075, 0), (.1, .06), (.1, .2), (.085, .5), (.105, .7), (.07, .76)], mat("#4a2a1c", .25, 0, .7))


def i_brief():
    m, g = leather("#7a3f1f"), gold(.25)
    box(2.1, .62, 1.35, m, bevel=.09)
    with stand((0, -.31, .66)):
        shape([(-1.03, -.02), (-.98, -.1), (-.12, -.24), (.12, -.24), (.98, -.1), (1.03, -.02), (1.03, .66), (-1.03, .66)], leather("#8a4a26"), .05, .02, (0, 0, -.01))
        for x in (-.62, .62):
            shape(rr(.18, 1.05, .03, x, .1), leather("#5e2f17"), .04, .012, (0, 0, .035))
            shape([rr(.28, .24, .04, x, -.24), rr(.17, .13, .02, x, -.24)], g, .05, .015, (0, 0, .06))
        shape(rr(.26, .2, .04, 0, -.18), g, .06, .015, (0, 0, .03))
        shape(circ(.035, 0, -.17), mat("#2a1a10", .6), .01, .002, (0, 0, .088))
    tube([(-.4, 0, 1.3), (-.4, 0, 1.52), (-.27, 0, 1.68), (.27, 0, 1.68), (.4, 0, 1.52), (.4, 0, 1.3)], .055, leather("#5e2f17"))
    for x in (-.4, .4):
        box(.16, .2, .07, g, (x, 0, 1.33), .02)


def i_coins():
    stack(8, (-.35, .15, 0), .36)
    stack(5, (.42, .1, 0), .36, seed=3)
    stack(3, (.05, -.55, 0), .36, seed=7)
    with stand((.72, -.62, .37), 14, 10):
        with at(s=1.25):
            coin()


def i_exchange():
    with stand((-.5, 0, 1.0), 8, 4):
        with at(s=2.1):
            coin("€", .3, .06)
    with stand((.62, -.3, .72), 0, 4):
        with at(s=1.9):
            coin("$", .3, .06, "#cdd5e0")
    with stand((.05, -.1, .9), 0, 4):
        for a0, a1, c in ((28, 128, BLUE), (208, 308, "#1fa464")):
            r0, r1, e = .98, 1.16, a1
            tip = [((r1 + .13) * math.cos(R(e)), (r1 + .13) * math.sin(R(e))), (1.07 * math.cos(R(e + 19)), 1.07 * math.sin(R(e + 19))), ((r0 - .13) * math.cos(R(e)), (r0 - .13) * math.sin(R(e)))]
            shape(circ(r1, n=30, a0=a0, a1=a1) + tip + circ(r0, n=30, a0=a0, a1=a1)[::-1], gloss(c), .1, .035)


def i_safe():
    m = gloss(NAVY, .35)
    box(1.7, 1.2, 1.7, m, (0, 0, .1), .09)
    for x in (-.65, .65):
        for y in (-.4, .4):
            cyl(.11, .12, steel(), (x, y, 0))
    with stand((0, -.6, .95)):
        shape(rr(1.42, 1.42, .1), gloss(BLUE, .35), .07, .025)
        shape([rr(1.26, 1.26, .07), rr(1.2, 1.2, .05)], gold(), .02, .005, (0, 0, .065))
        cyl(.36, .06, steel(), (.02, 0, .07))
        cyl(.13, .16, gold(), (.02, 0, .1), .03)
        for a in range(0, 360, 120):
            with at((.02, 0, .2), (0, 0, a + 20)):
                tube([(0, 0, 0), (0, .34, 0)], .03, gold(), soft=False)
                ball(.055, gold(), (0, .36, 0))
        for y in (-.45, .45):
            shape(rr(.09, .28, .03, -.74, y), steel(), .1, .02)
    g = gold(.25)
    for x, y, z in ((1.12, -.55, 0), (1.12, -.2, 0), (1.12, -.38, .19)):
        v = [(-.33, -.15, 0), (.33, -.15, 0), (.33, .15, 0), (-.33, .15, 0), (-.27, -.1, .18), (.27, -.1, .18), (.27, .1, .18), (-.27, .1, .18)]
        mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], g, .02, loc=(x, y, z))
    stack(4, (-.95, -.85, 0), .22)


def shieldpts(s):
    h = [(0, 1.05), (.3, .92), (.62, .82), (.84, .8), (.85, .35), (.78, -.1), (.58, -.52), (.3, -.85), (0, -1.05)]
    from mathutils.geometry import interpolate_bezier
    out = []
    for i in range(len(h) - 1):
        a, b = Vector(h[i]), Vector(h[i + 1])
        p = Vector(h[i - 1]) if i and i != 3 else a
        q = Vector(h[i + 2]) if i + 2 < len(h) and i != 2 else b
        out += [tuple(v)[:2] for v in interpolate_bezier(a, a + (b - p) / 6, b - (q - a) / 6, b, 8)][:-1]
    out.append(h[-1])
    out = [(x * s, y * s) for x, y in out]
    return out + [(-x, y) for x, y in out[-2:0:-1]]


def i_shield():
    with stand((0, 0, 1.06), -6, 5):
        shape(shieldpts(1), gold(), .2, .07)
        shape(shieldpts(.84), gloss(NAVY, .22), .08, .03, (0, 0, .16))
        shape(shieldpts(.74), gloss(BLUE, .22), .08, .05, (0, 0, .2))
        shape([(-.4, .02), (-.27, .15), (-.1, -.03), (.29, .37), (.42, .24), (-.1, -.3)], gloss("#ffffff", .2), .1, .04, (0, 0, .27))


def i_cap():
    n = mat("#173f85", .6, 0, .2, (90, .1))
    lathe([(.5, 0), (.53, .03), (.56, .42), (.5, .5)], n)
    lathe([(.545, .03), (.555, .12)], gold(.3))
    with at((0, 0, .5), (0, 0, 40)):
        box(1.75, 1.75, .07, n, bevel=.02)
        box(1.62, 1.62, .01, mat("#1d4f9f", .55), (0, 0, .068), 0)
    ball(.06, gold(), (0, 0, .59))
    tube([(0, 0, .6), (.3, -.35, .6), (.62, -.78, .59), (.72, -.92, .5), (.72, -.94, .2)], .02, gold(.3))
    with at((.72, -.94, -.12)):
        lathe([(.09, 0), (.07, .2), (.035, .3)], mat(GOLD, .4, .8, 0, (60, .5)))
        cyl(.05, .06, gold(), (0, 0, .28))


def i_pin():
    pal = [("#cfe6c8", 1), ("#dfeccf", -1), ("#cfe6c8", 1), ("#dfeccf", -1)]
    for i, (c, s) in enumerate(pal):
        x0 = -1.2 + i * .6
        z0, z1 = (0.02, .16) if s > 0 else (.16, .02)
        v = [(x0, -.75, z0), (x0 + .6, -.75, z1), (x0 + .6, .75, z1), (x0, .75, z0)]
        o = mesh(v + [(a, b, h + .02) for a, b, h in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], paper(c))
        f = lambda x: .045 + (z0 + (z1 - z0) * (x - x0) / .6)
        tube([(x0, -.3 + .1 * i, f(x0)), (x0 + .6, -.2 + .1 * i, f(x0 + .6))], .035, mat("#ffffff", .6), soft=False)
        if i > 1:# sea
            mesh([(x0, .25 - .1 * i, f(x0) - .022), (x0 + .6, .12 - .1 * i, f(x0 + .6) - .022), (x0 + .6, .75, f(x0 + .6) - .022), (x0, .75, f(x0) - .022)], [(0, 1, 2, 3)], mat("#7db9ee", .3))
    with stand((-.05, .02, .12), 0, 3):
        c = 1.12
        p = [(0, 0)] + [(.5 * math.cos(R(a)), c + .5 * math.sin(R(a))) for a in range(-28, 209, 8)]
        with at((0, 0, -.16)):
            shape([p, circ(.19, 0, c, 40)], gloss(BLUE, .18), .32, .1)
            shape([circ(.23, 0, c), circ(.18, 0, c)], gold(), .34, .02, (0, 0, -.01))


def i_headset():
    w, k = gloss("#f5f4f0", .2), mat("#16233c", .55)
    with at((0, 0, 1.0)):
        for r, rad, m, y in ((.92, .085, w, 0), (.84, .06, k, 0)):
            tube([(r * math.cos(R(a)), y, r * 1.02 * math.sin(R(a))) for a in range(-4, 185, 12)], rad, m)
        for s in (-1, 1):
            with at((s * .84, 0, -.2), (0, s * 90, 0)):
                cyl(.4, .2, w, (0, 0, .02), .07)
                cyl(.35, .22, k, (0, 0, -.18), .09)
                cyl(.24, .03, gold(), (0, 0, .21), .01)
        tube([(-1.02, -.1, -.5), (-.95, -.45, -.82), (-.6, -.75, -.95), (-.3, -.85, -.92)], .03, steel())
        ball(.1, k, (-.26, -.86, -.92), (1.5, 1, 1))


def i_bulb():
    prof = [(.2, .52), (.21, .6), (.3, .82), (.48, 1.1), (.58, 1.4), (.56, 1.68), (.44, 1.9), (.24, 2.04), (.002, 2.09)]
    lathe(smooth(prof), mat("#fff1c4", .03, 0, 0, None, .96))
    g = gold()
    p = [(.04, 0), (.12, .05), (.17, .1)]
    for i in range(5):
        z = .12 + i * .075
        p += [(.21, z), (.225, z + .025), (.21, z + .05), (.185, z + .06)]
    lathe(p + [(.22, .5), (.22, .56)], g)
    fil = mat("#ffb733", .4, 0, 0, None, 0, 3)
    for a in (0, 60, 120):
        c, s = math.cos(R(a)), math.sin(R(a))
        tube([(-.05 * c, -.05 * s, .9), (-.2 * c, -.2 * s, 1.45), (-.1 * c, -.1 * s, 1.62), (0, 0, 1.3), (.1 * c, .1 * s, 1.62), (.2 * c, .2 * s, 1.45), (.05 * c, .05 * s, .9)], .016, fil)
    cyl(.05, .4, mat("#ffffff", .1, 0, 0, None, .9), (0, 0, .55))


def smooth(p, n=6):
    from mathutils.geometry import interpolate_bezier
    out, q = [], [Vector((r, z)) for r, z in p]
    for i in range(len(q) - 1):
        a, b = q[i], q[i + 1]
        u = q[i - 1] if i else a
        v = q[i + 2] if i + 2 < len(q) else b
        out += [(max(x[0], .001), x[1]) for x in interpolate_bezier(a, a + (b - u) / 6, b - (v - a) / 6, b, n)][:-1]
    return out + [p[-1]]


def i_clock():
    with stand((0, 0, 1.05), -8, 5):
        shape([circ(.9), circ(.76)], gold(), .3, .06)
        cyl(.78, .2, mat("#fcfaf4", .4), (0, 0, .02), .01)
        for i in range(12):
            a = R(i * 30)
            with at((0, 0, .222), (0, 0, i * 30)):
                shape(rr(.05 if i % 3 == 0 else .025, .15 if i % 3 == 0 else .09, .008, 0, .64), mat(NAVY, .5), .012, .002)
        for a, L, w in ((60, .4, .075), (-55, .58, .05)):
            with at((0, 0, .24), (0, 0, a)):
                shape([(-w / 2, -.1), (w / 2, -.1), (w * .35, L), (0, L + .06), (-w * .35, L)], gloss(NAVY), .025, .006)
        with at((0, 0, .27), (0, 0, 170)):
            shape(rr(.018, .7, .004, 0, .25), mat(RED, .4), .012, .002)
        cyl(.05, .05, gold(), (0, 0, .26))
    for s in (-1, 1):
        tube([(s * .5, .0, .35), (s * .72, 0, .04)], .06, gold(), soft=False)
        with at((s * .5, .06, 1.86), (0, s * 32, 0)):
            ball(.27, gloss(BLUE), (0, 0, 0), lo=0)
            ball(.05, gold(), (0, 0, .28))


def i_call():
    with at((0, 0, .1)):
        with stand((0, 0, 1.0), 0, 8, 38):
            m = gloss(BLUE, .2)
            tube([(-.72, .1, 0), (-.6, .42, .02), (0, .58, .04), (.6, .42, .02), (.72, .1, 0)], .2, m)
            for s in (-1, 1):
                with at((s * .74, .02, .0), (90, 0, s * -10)):
                    lathe(smooth([(.24, 0), (.32, .05), (.33, .2), (.22, .36), (.1, .42)]), m)
                    lathe([(.29, -.03), (.29, .06)], gold())
                    cyl(.24, .03, mat("#16233c", .6), (0, 0, -.05))
        with stand((.55, -.1, 1.28), 0, 8, 38):
            for i, r in enumerate((.32, .56, .8)):
                tube([(r * math.cos(R(a)), r * math.sin(R(a)), .1) for a in range(-32, 33, 8)], .05, gold())


def i_calendar():
    with stand((0, 0, .98), -6, 10):
        shape(rr(1.9, 1.8, .13), gloss("#f7f5ef", .4), .2, .05)
        shape(rr(1.9, .5, .12, 0, .66), gloss(BLUE), .225, .05)
        line(.7, 0, .62, .22, "#ffffff", .1)
        for r in range(4):
            for c in range(5):
                hot = (r, c) == (2, 3)
                shape(rr(.24, .2, .04, -.66 + c * .33, .2 - r * .28), gloss(GOLD if hot else "#cfdcf0"), .03 if not hot else .06, .01, (0, 0, .195))
        for x in (-.55, .55):
            tube([(x, .78, .22), (x, .98, .32), (x, 1.12, .12), (x, 1.02, -.05), (x, .9, -.02)], .05, steel())


def i_tag():
    def one(c):
        shape([[(-.5, -.95), (.5, -.95), (.56, -.88), (.56, .55), (.25, .95), (-.25, .95), (-.56, .55), (-.56, -.88)], circ(.1, 0, .68, 32)], mat(c, .45, 0, .4), .09, .03)
        shape([circ(.17, 0, .68), circ(.1, 0, .68)], gold(), .12, .02, (0, 0, -.015))
    with stand((.3, .2, 1.03), 0, 7, -24):
        one("#f4f1ea")
    with stand((0, 0, 1.0), 0, 7, 8):
        one(BLUE)
        text("€", 1.05, gold(), (0, -.16, .09), .03)
        tube([(0, .68, -.05), (.03, .95, .1), (.2, 1.22, .12), (.06, 1.4, .02), (-.1, 1.2, .0), (-.02, .9, .13), (0, .68, .14)], .025, mat(RED, .6))


def i_trophy():
    box(1.0, .7, .2, gloss(NAVY), bevel=.03)
    box(.74, .52, .12, gold(), (0, 0, .2), .025)
    lathe([(.16, .32), (.07, .42), (.06, .62), (.05, .8), (.05, 1.3)], gold())
    with stand((0, .0, 1.62), 0, 0):
        n, v = 5, [(0, 0, .26), (0, 0, -.26)]
        for i in range(10):
            r = .92 if i % 2 == 0 else .4
            v.append((r * math.sin(math.pi * i / 5), r * math.cos(math.pi * i / 5), 0))
        mesh(v, [(0, 2 + i, 2 + (i + 1) % 10) for i in range(10)] + [(1, 2 + (i + 1) % 10, 2 + i) for i in range(10)], gold(.24), .018)


def i_tablet():
    """A home on a screen: viewings by video, 360 view."""
    with stand((0, 0, .85), -8, 12):
        shape(rr(2.5, 1.72, .14), steel(.28), .12, .035)
        shape(rr(2.4, 1.62, .1), mat("#0d1626", .15, 0, .8), .01, .002, (0, 0, .118))
        z = .128
        shape(rr(2.2, 1.42, .04), mat("#8cc6f4", .3), .008, .001, (0, 0, z))
        shape(rr(2.2, .5, .02, 0, -.2), mat("#2a7fd0", .25), .01, .001, (0, 0, z))
        shape(rr(2.2, .36, .02, 0, -.53), mat("#e9dcc0", .7), .013, .001, (0, 0, z))
        for x, y, w, h in ((-.45, -.18, .62, .62), (.05, -.27, .5, .44), (.5, -.2, .42, .6)):
            shape(rr(w, h, .02, x, y), mat("#ffffff", .7), .05, .01, (0, 0, z))
        shape(circ(.2, -.45, .13, 24, 0, 180), gloss(BLUE), .06, .02, (0, 0, z))
        shape(circ(.13, .5, .1, 24, 0, 180), gloss(BLUE), .06, .02, (0, 0, z))
        for x, y in ((-.55, -.35), (.05, -.38), (.5, -.35)):
            shape(rr(.13, .24, .03, x, y), gloss(BLUE), .055, .004, (0, 0, z))
        shape(circ(.1, .85, .48), mat("#ffd35c", .5), .012, .002, (0, 0, z))
        shape(circ(.36), gloss("#ffffff", .15), .09, .035, (0, 0, .2))
        shape([(-.1, -.17), (.2, 0), (-.1, .17)], gloss(BLUE), .05, .015, (0, 0, .28))


def i_target():
    with stand((0, 0, 1.1), 10, 6):
        for i, (r, c) in enumerate(((1, BLUE), (.8, "#f7f5ef"), (.6, BLUE), (.4, "#f7f5ef"), (.2, GOLD))):
            cyl(r, .16 + i * .018, gloss(c, .3), (0, 0, 0), .03)
        with at((0, 0, .2), (-28, 24, 0)):
            tube([(0, 0, 0), (0, 0, 1.15)], .035, gold(), soft=False)
            lathe([(.002, -.02), (.06, .16), (.03, .2)], steel())
            for a in (0, 120, 240):
                with at((0, 0, .85), (90, 0, a)):
                    shape([(.02, 0), (.2, .12), (.2, .4), (.02, .3)], gloss(RED), .02, .006)
    for s in (-1, 1):
        tube([(s * .4, .1, .5), (s * .6, .35, .02)], .05, mat("#7a4a2b", .5), soft=False)


def i_lock():
    tube([(-.42, 0, 1.0), (-.42, 0, 1.5), (-.3, 0, 1.82), (0, 0, 1.95), (.3, 0, 1.82), (.42, 0, 1.5), (.42, 0, 1.0)], .11, steel())
    box(1.45, .55, 1.2, gold(.24), bevel=.12)
    with stand((0, -.275, .6)):
        shape(rr(1.12, .88, .1), gloss(BLUE), .03, .012)
        shape(circ(.14, 0, .08), mat("#101a2c", .5), .02, .003, (0, 0, .025))
        shape([(-.06, .05), (.06, .05), (.1, -.26), (-.1, -.26)], mat("#101a2c", .5), .02, .003, (0, 0, .025))


def i_bell():
    with at((0, 0, .2), (0, 10, 0)):
        lathe(smooth([(.78, 0), (.8, .06), (.7, .16), (.58, .4), (.53, .8), (.46, 1.1), (.28, 1.32), (.02, 1.4)], 5), gold(.18))
        ball(.17, gloss(BLUE), (0, 0, -.04))
        tube([(-.12, 0, 1.38), (-.12, 0, 1.52), (0, 0, 1.6), (.12, 0, 1.52), (.12, 0, 1.38)], .04, gold())


def i_helmet():
    y = gloss("#f0b429", .22)
    with at((-.1, .3, 0), (0, 0, 12)):
        for i, (x, yy, L) in enumerate(((-.2, .55, 2.2), (.1, .9, 2.0))):
            with at((x - 1.0, yy, .15), (0, 90, 0)):
                shape([circ(.15), circ(.09)], paper("#dbe8fa"), L, .005)
                shape([circ(.158), circ(.09)], gloss(BLUE), .12, .005, (0, 0, L * .5))
    with at((0, -.1, 0)):
        ball(.82, y, (0, 0, .12), (1, 1.18, .95), lo=0)
        with at((0, -.06, .06)):
            shape([(1.0 * math.cos(R(a)) * .92, 1.22 * math.sin(R(a)) * (1.12 if math.sin(R(a)) < 0 else .92)) for a in range(0, 360, 5)], y, .08, .035)
        for x in (-.2, 0, .2):
            tube([(x, 1.0 * math.cos(R(a)) * math.sqrt(1 - (x / .82) ** 2) * .985, .12 + .8 * math.sin(R(a)) * math.sqrt(1 - (x / .82) ** 2)) for a in range(8, 173, 10)], .06, y)


def i_people():
    with at((-.62, .3, 0), s=.98):
        pawn("#f4f1ea")
    with at((.62, .3, 0), s=1.12):
        pawn(BLUE)
    with at((.02, -.32, 0), s=.78):
        pawn(GOLD)


def i_receipt():
    with stand((0, 0, 1.08), -4, 6):
        n = 9
        zig = [(-.62 + 1.24 * i / (2 * n), -1.05 + (.08 if i % 2 else 0)) for i in range(2 * n + 1)]
        shape(zig + [(.62, 1.05), (-.62, 1.05)], paper(), .025, .003)
        text("TAX & FEES", .13, mat(INK, .6), (0, .84, .025), .003)
        for i, w in enumerate((.45, .56, .38, .5)):
            lines([w], -.5, .58 - i * .19, z=.025)
            lines([.2], .28, .58 - i * .19, z=.025, c=INK)
        box(1.04, .02, .005, mat(INK, .6), (0, -.18, .025), 0)
        lines([.3], -.5, -.36, z=.025, c=BLUE, h=.09)
        lines([.34], .15, -.36, z=.025, c=BLUE, h=.09)
        for i in range(17):
            box(.02 + .015 * (i * 7 % 3), .2, .004, mat(INK, .6), (-.42 + i * .052, -.72, .025), 0)
    with stand((.68, -.35, .42), 12, 8):
        with at(s=1.4):
            coin("%")
    stack(3, (-.55, -.5, 0), .23)


ICONS = {k[2:]: v for k, v in globals().items() if k.startswith("i_")}
VIEW = {"villa": (24, 20), "building": (26, 20), "temple": (28, 14), "search": (14, 14), "coins": (15, 26), "pin": (12, 24), "cap": (10, 24), "helmet": (32, 18), "scale": (14, 14), "compare": (16, 14), "safe": (24, 18), "exchange": (10, 10), "ai": (14, 8), "headset": (28, 10), "people": (12, 16)}
