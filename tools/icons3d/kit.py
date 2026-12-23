"""Shared parts for the site's realistic icons: materials, simple shapes, light, camera.
Flat things (cards, papers, phones) are drawn in x/y with z toward the viewer, then put upright with stand()."""
import bpy, math, os
from contextlib import contextmanager
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

R = math.radians
STACK = [Matrix.Identity(4)]
MATS = {}
FONT = {}
BLUE, NAVY, GOLD, RED = "#1257b8", "#123a80", "#ecb95a", "#d23b34"


def rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def mat(color, rough=.35, metal=0, coat=0, bump=None, glass=0, glow=0, vary=0):
    """bump=(scale, strength): leather / plaster grain. vary: small colour changes, for stone."""
    key = (color, rough, metal, coat, bump, glass, glow, vary)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new("m")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .08
    b.inputs["Transmission Weight"].default_value = glass
    if glow:
        b.inputs["Emission Color"].default_value = rgb(color)
        b.inputs["Emission Strength"].default_value = glow
    if bump or vary:
        tc = nt.nodes.new("ShaderNodeTexCoord")
    if bump:
        t = nt.nodes.new("ShaderNodeTexVoronoi" if bump[0] > 30 else "ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = bump[0]
        n = nt.nodes.new("ShaderNodeBump")
        n.inputs["Strength"].default_value = bump[1]
        n.inputs["Distance"].default_value = .02
        nt.links.new(tc.outputs["Object"], t.inputs["Vector"])
        nt.links.new(t.outputs[0], n.inputs["Height"])
        nt.links.new(n.outputs[0], b.inputs["Normal"])
    if vary:
        t = nt.nodes.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = 3
        t.inputs["Detail"].default_value = 8
        t.inputs["Distortion"].default_value = 1.5
        r = nt.nodes.new("ShaderNodeValToRGB")
        c = rgb(color)
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .6
        r.color_ramp.elements[0].color = tuple(x * (1 - vary) for x in c[:3]) + (1,)
        r.color_ramp.elements[1].color = c
        nt.links.new(tc.outputs["Object"], t.inputs["Vector"])
        nt.links.new(t.outputs[0], r.inputs[0])
        nt.links.new(r.outputs[0], b.inputs["Base Color"])
    MATS[key] = m
    return m


gold = lambda r=.2: mat(GOLD, r, 1)
steel = lambda r=.22: mat("#d5dae2", r, 1)
paper = lambda c="#f7f4ec": mat(c, .75)
gloss = lambda c, r=.25: mat(c, r, 0, .6)
leather = lambda c: mat(c, .45, 0, .15, (75, .28))
marble = lambda: mat("#f1eee8", .38, 0, .2, None, 0, 0, .13)
plaster = lambda: mat("#e9dfcc", .75, 0, 0, (14, .25))


@contextmanager
def at(loc=(0, 0, 0), rot=(0, 0, 0), s=1):
    m = Matrix.Translation(loc) @ Matrix.Rotation(R(rot[2]), 4, "Z") @ Matrix.Rotation(R(rot[1]), 4, "Y") @ Matrix.Rotation(R(rot[0]), 4, "X")
    STACK.append(STACK[-1] @ m @ Matrix.Scale(s, 4))
    yield
    STACK.pop()


def stand(loc=(0, 0, 0), yaw=0, tilt=0, roll=0):
    """Upright sheet: local x right, y up, z toward the viewer. tilt leans it back, roll turns it like a clock hand."""
    m = Matrix.Translation(loc) @ Matrix.Rotation(R(yaw), 4, "Z") @ Matrix.Rotation(R(90 - tilt), 4, "X") @ Matrix.Rotation(R(roll), 4, "Z")

    @contextmanager
    def f():
        STACK.append(STACK[-1] @ m)
        yield
        STACK.pop()
    return f()


def add(data, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    o = bpy.data.objects.new("o", data)
    bpy.context.collection.objects.link(o)
    if m:
        data.materials.append(m)
    e = Matrix.Rotation(R(rot[2]), 4, "Z") @ Matrix.Rotation(R(rot[1]), 4, "Y") @ Matrix.Rotation(R(rot[0]), 4, "X")
    o.matrix_world = STACK[-1] @ Matrix.Translation(loc) @ e @ Matrix.Diagonal((*scale, 1))
    return o


def mesh(verts, faces, m, bevel=0, smooth=False, seg=3, **k):
    d = bpy.data.meshes.new("d")
    d.from_pydata(verts, [], faces)
    d.validate()
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(d)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(d)
    bm.free()
    o = add(d, m, **k)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = bevel, seg, "ANGLE", R(35)
        d.shade_smooth()
        o.modifiers.new("w", "WEIGHTED_NORMAL").keep_sharp = True
    elif smooth:
        d.shade_smooth()
    return o


def box(x, y, z, m, loc=(0, 0, 0), bevel=.02, **k):
    """Centred on loc in x/y, standing on loc z."""
    a, b = x / 2, y / 2
    v = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, -b, z), (a, -b, z), (a, b, z), (-a, b, z)]
    f = [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh(v, f, m, bevel, loc=loc, **k)


def lathe(prof, m, n=72, flute=0, **k):
    """prof: (radius, height) from bottom to top, turned around z. flute>0: grooved like a Greek column."""
    v, f = [], []
    for r, z in prof:
        for i in range(n):
            a = 2 * math.pi * i / n
            q = r * (1 - flute * abs(math.sin(a * 10)) ** .7) if flute else r
            v.append((q * math.cos(a), q * math.sin(a), z))
    for j in range(len(prof) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            f.append((a, b, b + n, a + n))
    f.append(tuple(range(n)))
    f.append(tuple(range(len(v) - n, len(v))))
    o = mesh(v, f, m, 0, True, **k)
    o.data.set_sharp_from_angle(angle=R(38))
    return o


def cyl(r, h, m, loc=(0, 0, 0), bevel=.02, n=72, **k):
    e = min(bevel, h / 2.1, r / 2)
    p = [(r - e * (1 - math.sin(t)), e * (1 - math.cos(t))) for t in (0, .5, 1, math.pi / 2)] if e else [(r, 0)]
    q = [(a, h - b) for a, b in reversed(p)]
    return lathe(p + q, m, n, loc=loc, **k)


def ball(r, m, loc=(0, 0, 0), scale=(1, 1, 1), lo=-90, **k):
    n = 24
    p = [(max(r * math.cos(R(lo + (90 - lo) * i / n)), .0005), r * math.sin(R(lo + (90 - lo) * i / n))) for i in range(n + 1)]
    return lathe(p, m, 48, loc=loc, scale=scale, **k)


def shape(loops, m, depth=.06, bevel=.015, loc=(0, 0, 0), seg=3, **k):
    """Flat outline(s) in x/y given thickness toward z; an outline inside another is a hole."""
    c = bpy.data.curves.new("c", "CURVE")
    c.dimensions, c.fill_mode = "2D", "BOTH"
    bevel = min(bevel, depth / 2.02)
    c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = depth / 2 - bevel, bevel, seg, -bevel
    for pts in loops if isinstance(loops[0][0], (tuple, list)) else [loops]:
        s = c.splines.new("POLY")
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (q[0], q[1], 0, 1)
        s.use_cyclic_u, s.use_smooth = True, False
    return add(c, m, (loc[0], loc[1], loc[2] + depth / 2), **k)


def rr(w, h, r=.1, x=0, y=0, n=8):
    """Rounded rectangle centred on x, y."""
    out = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        out += [(x + cx + r * math.cos(R(a + 90 * i / n)), y + cy + r * math.sin(R(a + 90 * i / n))) for i in range(n + 1)]
    return out


def circ(r, x=0, y=0, n=64, a0=0, a1=360):
    e = n if a1 - a0 >= 360 else n + 1
    return [(x + r * math.cos(R(a0 + (a1 - a0) * i / n)), y + r * math.sin(R(a0 + (a1 - a0) * i / n))) for i in range(e)]


def tube(pts, r, m, cyclic=False, soft=True, **k):
    c = bpy.data.curves.new("t", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps, c.resolution_u = "3D", r, 6, True, 16
    if soft:
        s = c.splines.new("BEZIER")
        s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts):
            p.co, p.handle_left_type, p.handle_right_type = q, "AUTO", "AUTO"
    else:
        s = c.splines.new("POLY")
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
    s.use_cyclic_u = cyclic
    return add(c, m, **k)


def font(name):
    if name not in FONT:
        FONT[name] = bpy.data.fonts.load(os.path.join(os.environ.get("ICON_FONTS", "/usr/share/fonts/truetype/dejavu"), name))
    return FONT[name]


def text(s, size, m, loc=(0, 0, 0), depth=.01, serif=False, bold=True, align="CENTER", wide=1, **k):
    c = bpy.data.curves.new("x", "FONT")
    c.body, c.size, c.align_x, c.align_y, c.extrude, c.space_character = s, size, align, "CENTER", depth, wide
    c.font = font(("DejaVuSerif" if serif else "DejaVuSans") + ("-Bold" if bold else "") + ".ttf")
    if depth > .02:
        c.bevel_depth, c.offset = .008, -.004
    return add(c, m, loc, **k)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    FONT.clear()


def render(path, size, samples, yaw=22, pitch=17, pad=.05):
    """Camera looks from the front right, a little above; the lens is fitted to the object."""
    sc = bpy.context.scene
    objs = [o for o in sc.objects]
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in objs:
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        step = max(1, len(me.vertices) // 1500)
        pts += [e.matrix_world @ v.co for v in list(me.vertices)[::step]]
        e.to_mesh_clear()
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    c, d = (lo + hi) / 2, (hi - lo).length
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    v = Vector((math.sin(R(yaw)) * math.cos(R(pitch)), -math.cos(R(yaw)) * math.cos(R(pitch)), math.sin(R(pitch))))
    cam.location = c + v * d * 3.6
    cam.rotation_euler = (-v).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 100
    cam.data.clip_end = 500
    sc.render.resolution_x = sc.render.resolution_y = size
    bpy.context.view_layer.update()
    q = [world_to_camera_view(sc, cam, p) for p in pts]
    x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q)
    k = (1 - 2 * pad) / max(x1 - x0, y1 - y0)
    cam.data.lens *= k
    cam.data.shift_x, cam.data.shift_y = ((x0 + x1) / 2 - .5) * k, ((y0 + y1) / 2 - .5) * k
    # floor that only keeps the shadow
    a = d * 6
    fl = mesh([(-a, -a, lo.z), (a, -a, lo.z), (a, a, lo.z), (-a, a, lo.z)], [(0, 1, 2, 3)], None)
    fl.is_shadow_catcher = True
    # light: soft room + a large key light on the left, a cool rim behind so dark blue stays readable at night
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    tc, sp, rp = (nt.nodes.new("ShaderNode" + n) for n in ("TexCoord", "SeparateXYZ", "ValToRGB"))
    e = rp.color_ramp.elements
    e[0].position, e[0].color, e[1].position, e[1].color = .3, (.16, .15, .14, 1), 1, (1, 1, 1, 1)
    for pos, v2 in ((.5, .3), (.56, .85), (.72, .42), (.86, .75)):# bright and dark bands: what metal mirrors
        x = e.new(pos)
        x.color = (v2, v2, v2 * 1.02, 1)
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs[1].default_value = -1
    nt.links.new(tc.outputs["Generated"], sp.inputs[0])
    nt.links.new(sp.outputs[2], mr.inputs[0])
    nt.links.new(mr.outputs[0], rp.inputs[0])
    nt.links.new(rp.outputs[0], nt.nodes["Background"].inputs[0])
    nt.nodes["Background"].inputs[1].default_value = .75

    def lamp(p, power, sz, col=(1, 1, 1)):
        l = bpy.data.lights.new("l", "AREA")
        l.energy, l.size, l.color = power * d * d, sz * d, col
        o = bpy.data.objects.new("l", l)
        sc.collection.objects.link(o)
        o.location = c + Vector(p) * d
        o.rotation_euler = (c - o.location).to_track_quat("-Z", "Y").to_euler()
    lamp((-1.3, -1.5, 1.9), 46, 1.1, (1, .97, .92))
    lamp((1.7, -1.1, .7), 16, 1.3)
    lamp((.8, 1.6, 1.3), 34, .9, (.86, .93, 1))
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.samples, cy.use_denoising, cy.adaptive_threshold = samples, True, .02
    cy.max_bounces, cy.film_transparent_glass = 8, True
    cy.sample_clamp_indirect = 4
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

