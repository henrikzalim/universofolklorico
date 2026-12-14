"""Cenário original da livraria, renderizado com Cycles (Blender como módulo Python).
Uso: python render_library.py <desktop|mobile> <bg|fg> <saida.png> [amostras] [escala%]
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector

variant, layer, out = sys.argv[1], sys.argv[2], sys.argv[3]
samples = int(sys.argv[4]) if len(sys.argv) > 4 else 64
scale = int(sys.argv[5]) if len(sys.argv) > 5 else 100
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
BG = bpy.data.collections.new("bg"); FG = bpy.data.collections.new("fg")
scene.collection.children.link(BG); scene.collection.children.link(FG)
current = BG

# ---------------- materiais ----------------
def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

def noisy(name, c1, c2, rough, scale_v, bump=0.0, coat=0.0, object_color=False, detail=6.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N["Principled BSDF"]
    tc = N.new("ShaderNodeNewGeometry")
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale_v
    L.new(tc.outputs["Position"], mp.inputs["Vector"])
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.0
    nz.inputs["Detail"].default_value = detail; nz.inputs["Roughness"].default_value = 0.65
    L.new(mp.outputs["Vector"], nz.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.34; ramp.color_ramp.elements[1].position = 0.68
    L.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    if object_color:
        oi = N.new("ShaderNodeObjectInfo")
        mix = N.new("ShaderNodeVectorMath"); mix.operation = "MULTIPLY"
        ramp.color_ramp.elements[0].color = (0.6, 0.6, 0.6, 1)
        ramp.color_ramp.elements[1].color = (1.25, 1.25, 1.25, 1)
        L.new(oi.outputs["Color"], mix.inputs[0]); L.new(ramp.outputs["Color"], mix.inputs[1])
        L.new(mix.outputs[0], b.inputs["Base Color"])
    else:
        ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
        L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.18
    if bump:
        bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.01
        L.new(nz.outputs["Fac"], bp.inputs["Height"]); L.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

WOOD_V = noisy("woodV", (0.028, 0.008, 0.0035), (0.15, 0.052, 0.018), 0.32, (22, 22, 1.6), 0.25, 0.25)
WOOD_H = noisy("woodH", (0.03, 0.009, 0.004), (0.17, 0.06, 0.02), 0.3, (2.0, 2.0, 30), 0.2, 0.3)
WOOD_D = noisy("woodD", (0.012, 0.004, 0.002), (0.045, 0.016, 0.007), 0.45, (14, 14, 2), 0.15)
FLOOR = noisy("floor", (0.035, 0.012, 0.005), (0.2, 0.075, 0.025), 0.2, (18, 1.2, 1), 0.08, 0.5)
LEATHER = noisy("leather", None, None, 0.42, (60, 60, 60), 0.35, object_color=True)
GOLD = noisy("gold", (0.55, 0.31, 0.07), (0.95, 0.66, 0.24), 0.28, (40, 40, 40), 0.1)
GOLD.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1.0
PAGES = noisy("pages", (0.42, 0.3, 0.16), (0.72, 0.56, 0.34), 0.8, (4, 4, 260), 0.1)
RUG = noisy("rug", (0.1, 0.003, 0.01), (0.25, 0.01, 0.018), 0.95, (55, 55, 55), 0.8)
VELVET = noisy("velvet", (0.11, 0.002, 0.008), (0.3, 0.008, 0.02), 0.8, (9, 9, 2), 0.3)
VELVET.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = 0.4
STONE = noisy("plaster", (0.03, 0.012, 0.01), (0.09, 0.035, 0.028), 0.85, (3, 3, 3), 0.5)
FLAME = mat("flame", emit=(1.0, 0.45, 0.12), strength=38)
GLOW = mat("glow", (0.8, 0.5, 0.2), emit=(1.0, 0.55, 0.2), strength=7)
WAX = mat("wax", (0.75, 0.6, 0.38), 0.55, emit=(1.0, 0.5, 0.2), strength=0.25)
GREENGLASS = mat("greenglass", (0.005, 0.12, 0.05), 0.12, emit=(0.01, 0.3, 0.1), strength=0.16)

def emissive(name, rgb, s):
    return mat(name, rgb, 0.2, emit=rgb, strength=s)

# ---------------- primitivas ----------------
def mesh_box(name, bevel=0.0, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, affect="EDGES", profile=0.6)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(None)
    return me

BOX = mesh_box("box")
SOFT = mesh_box("soft", 0.06)
BOOK = mesh_box("book", 0.11, 3)

def add(mesh, loc, dim, material, rot=(0, 0, 0), color=None, name="o"):
    o = bpy.data.objects.new(name, mesh)
    o.location = loc; o.scale = dim; o.rotation_euler = rot
    o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = material
    if color: o.color = (*color, 1)
    current.objects.link(o)
    return o

def box(loc, dim, material, rot=(0, 0, 0), soft=False):
    return add(SOFT if soft else BOX, loc, dim, material, rot)

def cylinder(loc, r, h, material, seg=32, r2=None, rot=(0, 0, 0), caps=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new("cyl"); bm.to_mesh(me); bm.free(); me.materials.append(None)
    return add(me, loc, (1, 1, 1), material, rot)

def sphere(loc, r, material, sc=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=r)
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new("sph"); bm.to_mesh(me); bm.free(); me.materials.append(None)
    return add(me, loc, sc, material)

def curve(points, radius, material, cyclic=False):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"
    cu.bevel_depth = radius; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); sp.points.add(len(points) - 1)
    for p, co in zip(sp.points, points): p.co = (*co, 1)
    sp.use_cyclic_u = cyclic
    o = bpy.data.objects.new("curve", cu); cu.materials.append(material); current.objects.link(o)
    return o

def light(kind, loc, energy, color, size=0.1, rot=(0, 0, 0)):
    l = bpy.data.lights.new("l", kind); l.energy = energy; l.color = color
    if kind == "AREA": l.size = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new("l", l); o.location = loc; o.rotation_euler = rot
    current.objects.link(o)
    return o

PALETTE = [(0.23, 0.008, 0.012), (0.12, 0.004, 0.01), (0.36, 0.02, 0.012), (0.09, 0.003, 0.012),
           (0.006, 0.07, 0.035), (0.004, 0.038, 0.022), (0.012, 0.11, 0.06), (0.42, 0.2, 0.02),
           (0.16, 0.075, 0.025), (0.06, 0.022, 0.009), (0.02, 0.015, 0.018), (0.5, 0.36, 0.19),
           (0.008, 0.018, 0.07), (0.2, 0.01, 0.015), (0.3, 0.012, 0.01)]

def book(loc, w, d, h, rot, color, bands=True):
    """w = espessura, d = profundidade, h = altura; lombada voltada para -Y local."""
    rz = rot[2]
    add(BOOK, loc, (w, d, h), LEATHER, rot, color)
    if bands and random.random() < 0.72:
        front = Vector((math.sin(rz), -math.cos(rz), 0)) * (d / 2 + 0.001)
        up = Vector((math.sin(rot[1]) * math.cos(rz), math.sin(rot[1]) * math.sin(rz), math.cos(rot[1])))
        style = random.choice([(0.38, -0.38), (0.36, 0.3, -0.36), (0.4, -0.3, -0.36), (0.3,)])
        for k in style:
            p = Vector(loc) + front + up * (k * h)
            add(BOX, p, (w * 0.82, 0.004, 0.007), GOLD, rot)
        if random.random() < 0.5:
            p = Vector(loc) + front + up * (0.1 * h)
            add(BOX, p, (w * 0.55, 0.003, h * 0.14), GOLD if random.random() < 0.4 else VELVET, rot)

def shelf_row(origin, along, rz, length, z, max_h, depth=0.26):
    """Preenche uma prateleira. origin = ponto inicial na face frontal."""
    back = Vector((-math.sin(rz), math.cos(rz), 0))
    u = 0.02
    while u < length - 0.05:
        r = random.random()
        if r < 0.035:  # vão
            u += random.uniform(0.08, 0.18); continue
        if r < 0.075 and u < length - 0.4:  # pilha deitada
            zz = z
            L = random.uniform(0.22, 0.3)
            for _ in range(random.randint(2, 4)):
                th = random.uniform(0.035, 0.065); l = L * random.uniform(0.85, 1.0)
                p = origin + along * (u + L / 2) + back * (depth / 2 + random.uniform(-0.02, 0.02))
                add(BOOK, (p.x, p.y, zz + th / 2), (l, depth * 0.85, th), LEATHER, (0, 0, rz), random.choice(PALETTE))
                zz += th
            u += L + 0.02; continue
        w = random.uniform(0.032, 0.085)
        h = max_h * random.uniform(0.62, 0.94)
        d = depth * random.uniform(0.75, 0.98)
        lean = 0.0
        if r > 0.965: lean = random.choice((-1, 1)) * random.uniform(0.1, 0.22); u += abs(lean) * h / 2
        p = origin + along * (u + w / 2) + back * (d / 2 + random.uniform(0.0, 0.035))
        book((p.x, p.y, z + h / 2 * math.cos(lean)), w, d, h, (0, lean, rz), random.choice(PALETTE))
        u += w + random.uniform(0.001, 0.006) + abs(lean) * h / 2

def bookcase(origin, rz, length, height, levels, depth=0.34, books=True):
    """origin = canto inferior esquerdo da face frontal (no chão)."""
    along = Vector((math.cos(rz), math.sin(rz), 0))
    back = Vector((-math.sin(rz), math.cos(rz), 0))
    o = Vector(origin)
    def P(u, d, z): return o + along * u + back * d + Vector((0, 0, z))
    box(P(length / 2, depth + 0.02, height / 2), (length, 0.04, height), WOOD_D, (0, 0, rz))
    base = 0.42
    box(P(length / 2, depth / 2 - 0.03, base / 2), (length, depth + 0.06, base), WOOD_V, (0, 0, rz), True)
    box(P(length / 2, -0.065, base * 0.5), (length - 0.22, 0.012, base * 0.55), WOOD_D, (0, 0, rz), True)
    step = (height - base - 0.28) / levels
    for i in range(levels + 1):
        z = base + i * step
        box(P(length / 2, depth / 2, z), (length, depth, 0.042), WOOD_H, (0, 0, rz), True)
        box(P(length / 2, -0.006, z), (length, 0.012, 0.012), GOLD, (0, 0, rz))
        if i < levels and books:
            shelf_row(P(0.05, 0.02, 0), along, rz, length - 0.1, z + 0.022, step - 0.05, depth - 0.07)
    for u in (0, length):
        box(P(u, depth / 2 - 0.03, height / 2), (0.11, depth + 0.07, height), WOOD_V, (0, 0, rz), True)
        for dz in (-0.022, 0.022):
            box(P(u + dz, -0.068, height / 2 + 0.1), (0.008, 0.008, height - 0.9), GOLD, (0, 0, rz))
        box(P(u, -0.05, height - 0.34), (0.16, 0.1, 0.09), GOLD, (0, 0, rz), True)
    box(P(length / 2, depth / 2 - 0.05, height - 0.11), (length + 0.14, depth + 0.1, 0.24), WOOD_V, (0, 0, rz), True)
    box(P(length / 2, depth / 2 - 0.1, height + 0.03), (length + 0.2, depth + 0.2, 0.06), WOOD_H, (0, 0, rz), True)
    box(P(length / 2, -0.095, height - 0.11), (length - 0.1, 0.012, 0.018), GOLD, (0, 0, rz))

def sconce(x, y, z, energy=14):
    sphere((x, y, z), 0.055, GLOW, (1, 1, 1.35))
    cylinder((x, y, z - 0.1), 0.022, 0.09, GOLD)
    cylinder((x, y, z + 0.1), 0.085, 0.05, GOLD, r2=0.02)
    light("POINT", (x, y, z + 0.0), energy, (1.0, 0.52, 0.2), 0.09)

def candle(x, y, z, h=0.16, r=0.022, energy=2.5):
    cylinder((x, y, z + h / 2), r, h, WAX, 20)
    sphere((x, y, z + h + 0.03), 0.011, FLAME, (1, 1, 2.3))
    light("POINT", (x, y, z + h + 0.06), energy, (1.0, 0.5, 0.18), 0.02)

mobile = variant == "mobile"
W = 2.35 if mobile else 3.7          # meia largura do salão
BACK = 11.5
H = 4.9

# ================= AMBIENTE =================
box((0, 6, -0.05), (12, 22, 0.1), FLOOR)
for i in range(-20, 21):  # juntas do assoalho
    box((i * 0.22, 6, 0.001), (0.006, 22, 0.002), WOOD_D)
box((0, 6.4, 0.008), (1.7 if mobile else 2.3, 11, 0.012), RUG)
for s in (-1, 1):
    for off, wd in ((0.74, 0.035), (0.66, 0.012)):
        box((s * off * (1 if mobile else 1.38), 6.4, 0.017), (wd, 11, 0.004), GOLD)
for yy in [2.2 + i * 1.3 for i in range(7)]:  # medalhões do tapete
    box((0, yy, 0.016), (0.3, 0.3, 0.003), GOLD, (0, 0, math.pi / 4))
    box((0, yy, 0.019), (0.22, 0.22, 0.003), RUG, (0, 0, math.pi / 4))

# paredes laterais com estantes
for s in (-1, 1):
    box((s * (W + 0.55), 6, H / 2), (0.3, 16, H + 1), STONE)
    rz = math.pi / 2 if s < 0 else -math.pi / 2
    for k in range(4):
        y0 = 1.9 + k * 2.4
        start = y0 if s < 0 else y0 + 2.16
        bookcase((s * W, start, 0), rz, 2.16, 4.1, 6)
    for k in range(5):
        y = 1.78 + k * 2.4
        box((s * (W - 0.02), y, H / 2), (0.2, 0.2, H), WOOD_V, soft=True)
        box((s * (W - 0.1), y, 4.28), (0.28, 0.28, 0.14), GOLD, soft=True)
        sconce(s * (W - 0.27), y, 2.45, 17)

# parede do fundo: arco central e duas estantes
AW = 1.05 if mobile else 1.35      # meia largura do arco
SPRING = 2.55
for s in (-1, 1):
    x0 = -W if s < 0 else AW + 0.24
    bookcase((x0, BACK, 0), 0, W - AW - 0.24, 4.1, 6)
    box((s * (AW + 0.12), BACK - 0.05, SPRING / 2), (0.22, 0.5, SPRING), WOOD_V, soft=True)
    box((s * (AW + 0.12), BACK - 0.08, SPRING), (0.34, 0.56, 0.14), GOLD, soft=True)
for r, rad, y, m in ((AW + 0.12, 0.11, BACK - 0.05, WOOD_H), (AW + 0.0, 0.022, BACK - 0.3, GOLD), (AW + 0.25, 0.018, BACK - 0.3, GOLD)):
    curve([(r * math.cos(math.pi * i / 48), y, SPRING + r * math.sin(math.pi * i / 48)) for i in range(49)], rad, m)
# tímpanos acima do arco
for i in range(60):
    x = -AW - 0.25 + (i + 0.5) * (2 * (AW + 0.25) / 60)
    zlow = SPRING + math.sqrt(max((AW + 0.12) ** 2 - x * x, 0))
    box((x, BACK + 0.15, (zlow + H + 0.5) / 2), (2 * (AW + 0.25) / 60 + 0.002, 0.2, H + 0.5 - zlow), STONE)
for s in (-1, 1):
    box((s * (W + AW + 0.25) / 2, BACK + 0.5, 4.8), (W - AW, 0.2, 1.4), STONE)

# sala além do arco
bookcase((-2.3, BACK + 3.2, 0), 0, 4.6, 4.2, 6)
for s in (-1, 1):
    box((s * 2.4, BACK + 1.8, 2.2), (0.2, 3.4, 4.6), STONE)
    candle(s * 0.95, BACK + 1.5, 0.95, 0.22, 0.03, 9)
    box((s * 0.95, BACK + 1.5, 0.47), (0.5, 0.5, 0.95), WOOD_V, soft=True)
light("AREA", (0, BACK + 1.6, 4.3), 130, (1.0, 0.55, 0.22), 1.6)
light("POINT", (0.0, BACK + 2.4, 2.1), 40, (1.0, 0.5, 0.18), 0.4)

# cortinas de veludo
def curtain(s):
    cols, rows = 60, 40
    verts, faces = [], []
    for j in range(rows + 1):
        t = j / rows; z = 0.02 + t * (SPRING + AW * 0.85)
        tie = math.exp(-((z - 1.15) / 0.55) ** 2)
        width = AW * (0.56 - 0.3 * tie) * (1 if z < SPRING else max(1 - (z - SPRING) / (AW * 1.1), 0.25))
        width += AW * 0.55 * max((z - SPRING) / AW, 0) ** 2
        for i in range(cols + 1):
            u = i / cols
            x = s * (AW + 0.05 - u * width)
            y = BACK + 0.06 + 0.085 * math.sin(u * math.pi * 11) * (1 - 0.5 * tie)
            zz = min(z, SPRING + math.sqrt(max((AW + 0.05) ** 2 - x * x, 0)))
            verts.append((x, y, zz))
    for j in range(rows):
        for i in range(cols):
            a = j * (cols + 1) + i
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
    me = bpy.data.meshes.new("curtain"); me.from_pydata(verts, [], faces)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(None)
    add(me, (0, 0, 0), (1, 1, 1), VELVET)
    sphere((s * (AW - AW * 0.24), BACK - 0.05, 1.15), 0.06, GOLD)
    curve([(s * (AW - AW * 0.24), BACK - 0.05, 1.15), (s * (AW + 0.05), BACK - 0.08, 1.22)], 0.018, GOLD)
curtain(-1); curtain(1)

# medalhão no fecho do arco
OZ = SPRING + AW + 0.12
def disc(r, y, m):
    cylinder((0, y, OZ), r, 0.03, m, 64, rot=(math.pi / 2, 0, 0))
disc(0.2, BACK - 0.34, GOLD)
disc(0.15, BACK - 0.37, emissive("vg", (0.004, 0.2, 0.07), 1.1))
add(BOX, (0, BACK - 0.4, OZ), (0.17, 0.015, 0.17), GOLD, (0, math.pi / 4, 0))
disc(0.055, BACK - 0.43, emissive("vr", (0.6, 0.008, 0.015), 2.5))

# vigas do teto
for k in range(7):
    y = 2.0 + k * 1.6
    box((0, y, H + 0.25), (2 * W + 1, 0.22, 0.3), WOOD_D, soft=True)
    box((0, y, H + 0.09), (2 * W + 1, 0.05, 0.02), GOLD)
box((0, 6, H + 0.55), (12, 18, 0.1), WOOD_D)

# lustres
def chandelier(x, y, z, r, e):
    curve([(x + r * math.cos(t / 48 * math.tau), y + r * math.sin(t / 48 * math.tau), z) for t in range(48)], 0.022, GOLD, True)
    for k in range(3):
        a = k * math.tau / 3
        curve([(x + r * math.cos(a), y + r * math.sin(a), z), (x, y, z + 0.65), (x, y, H + 0.2)], 0.007, GOLD)
    for k in range(8):
        a = k * math.tau / 8 + 0.2
        candle(x + r * math.cos(a), y + r * math.sin(a), z + 0.02, 0.11, 0.017, e)
for sx in (-1, 1):
    chandelier(sx * (1.3 if mobile else 2.05), 7.4, 3.75, 0.36, 3.0)

# escada
if not mobile:
    lx, ly = -W + 0.95, 6.9
    for dy in (-0.25, 0.25):
        curve([(lx, ly + dy, 0.0), (-W + 0.1, ly + dy, 3.5)], 0.028, WOOD_H)
    for i in range(1, 12):
        t = i / 12
        curve([(lx + t * (-W + 0.1 - lx), ly - 0.25, t * 3.5), (lx + t * (-W + 0.1 - lx), ly + 0.25, t * 3.5)], 0.018, WOOD_H)

# luzes gerais
light("AREA", (0, 4.0, 4.6), 70, (1.0, 0.66, 0.38), 2.5)
light("AREA", (0, 8.6, 4.6), 55, (1.0, 0.6, 0.3), 2.0)
light("AREA", (-2.0, -0.6, 3.0), 30, (1.0, 0.72, 0.5), 2.0, (math.radians(75), 0, math.radians(-25)))
light("AREA", (2.2, 0.4, 2.4), 12, (0.45, 0.65, 1.0), 1.5, (math.radians(80), 0, math.radians(35)))

# ================= PRIMEIRO PLANO =================
current = FG

def desk(cx, cy, top, w, d):
    box((cx, cy, top - 0.04), (w, d, 0.075), WOOD_H, soft=True)
    box((cx, cy - d / 2 - 0.002, top - 0.04), (w - 0.06, 0.008, 0.012), GOLD)
    box((cx, cy, (top - 0.08) / 2), (w - 0.14, d - 0.12, top - 0.08), WOOD_V, soft=True)

def pile(x, y, z, n, base_w=0.36):
    for i in range(n):
        th = random.uniform(0.045, 0.075); w = base_w * random.uniform(0.8, 1.05)
        a = random.uniform(-0.3, 0.3)
        col = random.choice(PALETTE[:8])
        # capas, miolo e lombada
        add(BOOK, (x, y, z + 0.006), (w, w * 0.7, 0.014), LEATHER, (0, 0, a), col)
        add(BOX, (x, y + 0.004, z + th / 2), (w * 0.95, w * 0.65, th - 0.016), PAGES, (0, 0, a))
        add(BOOK, (x, y, z + th - 0.006), (w, w * 0.7, 0.014), LEATHER, (0, 0, a), col)
        fx, fy = math.sin(a) * w * 0.34, -math.cos(a) * w * 0.34
        add(BOOK, (x + fx, y + fy, z + th / 2), (w, 0.025, th), LEATHER, (0, 0, a), col)
        for k in (-0.34, 0.34):
            add(BOX, (x + fx * 1.04 + math.cos(a) * w * k, y + fy * 1.04 + math.sin(a) * w * k, z + th / 2), (0.008, 0.028, th * 0.96), GOLD, (0, 0, a))
        z += th
    return z

def bankers_lamp(x, y, z):
    cylinder((x, y, z + 0.015), 0.11, 0.03, GOLD)
    cylinder((x, y, z + 0.19), 0.014, 0.34, GOLD)
    cylinder((x, y, z + 0.385), 0.095, 0.34, GREENGLASS, 40, rot=(0, math.pi / 2, 0))
    for s in (-1, 1):
        sphere((x + s * 0.175, y, z + 0.385), 0.022, GOLD)
    box((x, y - 0.085, z + 0.335), (0.34, 0.012, 0.012), GOLD)
    box((x, y - 0.02, z + 0.306), (0.28, 0.07, 0.008), GLOW)
    light("POINT", (x, y - 0.03, z + 0.26), 7, (1.0, 0.62, 0.28), 0.06)
    curve([(x + 0.12, y - 0.09, z + 0.33), (x + 0.12, y - 0.095, z + 0.21)], 0.002, GOLD)
    sphere((x + 0.12, y - 0.095, z + 0.2), 0.008, GOLD)

def open_book(x, y, z):
    for s in (-1, 1):
        box((x + s * 0.155, y, z + 0.008), (0.32, 0.4, 0.016), LEATHER, soft=True).color = (0.14, 0.004, 0.01, 1)
        for i in range(24):
            u = i / 23; px = x + s * (0.008 + u * 0.285)
            hgt = z + 0.02 + 0.035 * math.sin(min(u * 1.5, 1) * math.pi * 0.62)
            box((px, y, (z + 0.016 + hgt) / 2), (0.0135, 0.375, hgt - z - 0.014), PAGES)
            if 2 < i < 21:
                for j in range(3):
                    pass
    curve([(x, y - 0.19, z + 0.04), (x + 0.02, y - 0.24, z + 0.012), (x + 0.05, y - 0.27, z - 0.08)], 0.006, VELVET)

def globe(x, y, z):
    cylinder((x, y, z + 0.015), 0.11, 0.03, WOOD_V)
    cylinder((x, y, z + 0.08), 0.015, 0.12, GOLD)
    c = z + 0.3
    sea = noisy("sea", (0.008, 0.07, 0.045), (0.5, 0.33, 0.1), 0.35, (9, 9, 9), 0.2, 0.4, detail=9)
    r = sea.node_tree.nodes
    for n in r:
        if n.type == "VALTORGB":
            n.color_ramp.elements[0].position = 0.5; n.color_ramp.elements[1].position = 0.53
    sphere((x, y, c), 0.16, sea)
    curve([(x + 0.182 * math.sin(t / 32 * math.pi * 1.25 - 0.4), y, c - 0.182 * math.cos(t / 32 * math.pi * 1.25 - 0.4)) for t in range(33)], 0.009, GOLD)

cam_y = 0.0
if mobile:
    desk(-0.62, 3.05, 0.6, 0.85, 0.62)
    z = pile(-0.8, 3.05, 0.6, 4, 0.3)
    candle(-0.8, 3.02, z, 0.13, 0.022, 3)
    bankers_lamp(-0.42, 3.12, 0.6)
    desk(0.78, 3.25, 0.46, 0.7, 0.6)
    globe(0.74, 3.25, 0.46)
else:
    DT = 1.2
    desk(-1.72, 3.0, DT, 1.35, 0.8)
    bankers_lamp(-1.95, 3.1, DT)
    pile(-1.45, 2.92, DT, 3, 0.34)
    open_book(-2.05, 2.75, DT)
    z = pile(-1.22, 3.15, DT, 2, 0.26)
    candle(-1.22, 3.13, z, 0.14, 0.022, 3)
    desk(1.8, 3.1, DT - 0.04, 1.25, 0.75)
    globe(1.55, 3.05, (DT - 0.04))
    z = pile(2.05, 3.0, (DT - 0.04), 5, 0.36)
    candle(2.05, 3.0, z, 0.17, 0.028, 4)
    for dx, hh in ((0.0, 0.3), (0.09, 0.2)):
        candle(1.25 + dx, 2.98, (DT - 0.04), hh, 0.018, 1.6)

# ================= CÂMERA / RENDER =================
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); scene.collection.objects.link(co)
co.location = (0, cam_y, 1.75)
co.rotation_euler = (math.radians(90), 0, 0)
scene.camera = co
if mobile:
    cam.lens = 25; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
    cam.shift_y = 0.1
    res = (900, 1600)
else:
    cam.lens = 24.5; cam.sensor_width = 36
    cam.shift_y = 0.12
    res = (2240, 1280)
cam.dof.use_dof = True; cam.dof.focus_distance = 8.0; cam.dof.aperture_fstop = 1.8

world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.012, 0.004, 0.004, 1)

r = scene.render
r.engine = "CYCLES"; r.resolution_x, r.resolution_y = res; r.resolution_percentage = scale
c = scene.cycles
c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3
c.sample_clamp_indirect = 4.0
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.75

if layer == "bg":
    FG.hide_render = True
else:
    r.film_transparent = True
    for o in BG.objects:
        if o.type != "LIGHT": o.visible_camera = False

r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"
r.filepath = out
bpy.ops.render.render(write_still=True)
print("objetos", len(bpy.data.objects))
