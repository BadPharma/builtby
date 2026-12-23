"""Builds the Spindle record shop in Blender and exports model/shop.glb.
Run: blender --background --python make_shop.py -- <output.glb>
Z is up here; the glTF exporter turns that into Y up. The shop runs along +Y from the door (y=0) to the back wall (y=22)."""
import bpy, bmesh, math, random, sys
from mathutils import Matrix, Vector

random.seed(7)
out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)

PAL = {"paper": "#ece8dc", "ink": "#0b0b14", "blue": "#1637ff", "pink": "#ff3d8b", "wood": "#b07a4a", "cream": "#f6f1e3", "steel": "#9aa0ab", "yellow": "#ffd23f", "green": "#2f7d5b"}
def srgb(h): return [((int(h[i:i+2], 16) / 255) ** 2.2) for i in (1, 3, 5)] + [1]
mats = {}
def mat(name, emit=0):
    if name in mats: return mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(PAL[name]); b.inputs["Roughness"].default_value = 0.85
    if emit:
        b.inputs["Emission Color"].default_value = srgb(PAL[name]); b.inputs["Emission Strength"].default_value = emit
    mats[name] = m; return m
EMIT = {"yellow", "pink_glow"}
PAL["pink_glow"] = PAL["pink"]; PAL["bulb"] = "#fff2b0"

bms = {}
def bm(name):
    if name not in bms: bms[name] = bmesh.new()
    return bms[name]

def box(name, c, s, rz=0, tilt=0):
    """Axis box at centre c, size s (x, y, z), turned rz about Z and tilted about X."""
    m = Matrix.Translation(c) @ Matrix.Rotation(rz, 4, "Z") @ Matrix.Rotation(tilt, 4, "X") @ Matrix.Diagonal((s[0], s[1], s[2], 1))
    bmesh.ops.create_cube(bm(name), size=1.0, matrix=m)

def cyl(name, c, r, h, seg=24, rx=0):
    m = Matrix.Translation(c) @ Matrix.Rotation(rx, 4, "X")
    bmesh.ops.create_cone(bm(name), cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h, matrix=m)

W, L, H = 8.0, 22.0, 3.4
# floor: checker of ink and paper tiles
for i in range(int(W)):
    for j in range(int(L)):
        box("floor_a" if (i + j) % 2 else "floor_b", (-W / 2 + i + .5, j + .5, -.05), (1, 1, .1))
# walls, ceiling, a blue stripe round the room
box("paper", (-W / 2 - .1, L / 2, H / 2), (.2, L, H)); box("paper", (W / 2 + .1, L / 2, H / 2), (.2, L, H))
box("paper", (0, L + .1, H / 2), (W, .2, H)); box("ink", (0, L / 2, H + .1), (W + .4, L, .2))
box("paper", (-2.9, -.1, H / 2), (2.2, .2, H)); box("paper", (2.9, -.1, H / 2), (2.2, .2, H)); box("paper", (0, -.1, 2.7), (3.6, .2, .7))
for x in (-W / 2 + .02, W / 2 - .02): box("blue", (x, L / 2, 1.1), (.05, L, .35))
box("blue", (0, L - .02, 1.1), (W, .05, .35))
# columns every 5m with pink bands
for y in (5, 8.6, 14, 17.6):
    for x in (-3.2, 3.2): box("ink", (x, y, H / 2), (.35, .35, H)); box("pink", (x, y, 1.2), (.4, .4, .25))

SLEEVE = ["blue", "pink", "paper", "ink", "yellow", "green", "cream"]
def sleeves(x0, y0, z, along, n, rz=0, pitch=.045, size=.31, tilt_max=.22):
    """A row of record sleeves standing in a bin. 'along' is the direction vector of the row."""
    for k in range(n):
        p = Vector((x0, y0, z)) + Vector(along) * (k * pitch)
        box(random.choice(SLEEVE), p, (.006 if along[1] else size, size if along[1] else .006, size), rz=rz, tilt=0)

def bin_unit(x, y, rz=0, w=1.7, d=.62):
    box("wood", (x, y, .22), (w, d, .44), rz=rz); box("ink", (x, y, .46), (w + .04, d + .04, .04), rz=rz)
    for lx in (-1, 1):
        for ly in (-1, 1):
            c = Matrix.Rotation(rz, 3, "Z") @ Vector((lx * (w / 2 - .06), ly * (d / 2 - .06), 0))
            box("ink", (x + c.x, y + c.y, -.0 + .02), (.06, .06, .04), rz=rz)
    # sleeves: a row of 30, leaning, with a few pulled forward
    for k in range(30):
        off = Matrix.Rotation(rz, 3, "Z") @ Vector((-w / 2 + .1 + k * (w - .2) / 29, 0, 0))
        lift = .06 if k in (5, 13, 22) else 0
        box(random.choice(SLEEVE), (x + off.x, y + off.y, .62 + lift), (.04 if w > d else .31, .31 if w > d else .04, .30), rz=rz)

# zone 1 (y 2-9): central island of bins and two side runs
for k, y in enumerate((2.4, 4.3, 6.2, 8.1)):  # bins are 1.7 long: spaced wider than that or they overlap and flicker
    bin_unit(0, y, rz=math.pi / 2, w=1.7, d=.62)
    bin_unit(-2.3, y, rz=math.pi / 2); bin_unit(2.3, y, rz=math.pi / 2)
# a sign pole in the middle for the walk
box("ink", (0, 1.4, 1.5), (.08, .08, 3)); box("pink", (0, 1.4, 2.6), (1.3, .14, .55))  # thicker than the pole, or their faces are coplanar and flicker

# zone 2 (y 9-14): wall shelf of sleeves on the left, listening booth on the right
for r, z in enumerate((.9, 1.4, 1.9, 2.4)):
    box("wood", (-W / 2 + .2, 11.5, z - .17), (.4, 5, .05))
    for k in range(70):
        y = 9.1 + k * 0.068
        box(random.choice(SLEEVE), (-W / 2 + .2, y, z), (.30, .02, .30), tilt=0)
box("ink", (3.85, 11.5, 1.1), (.1, 2.4, 2.2)); box("ink", (3.0, 10.35, 1.1), (1.8, .1, 2.2)); box("ink", (3.0, 12.65, 1.1), (1.8, .1, 2.2)); box("ink", (3.0, 11.5, 2.25), (1.9, 2.5, .1))
box("pink", (3.78, 11.5, 1.5), (.04, 1.6, 1.4)); box("yellow", (3.74, 11.5, 1.55), (.03, .5, .5))
box("pink", (2.0, 11.5, 2.35), (.15, 2.4, .3))
box("wood", (3.2, 11.5, .6), (1.0, .9, .1)); cyl("steel", (3.2, 11.5, .7), .28, .04); cyl("ink", (3.2, 11.5, .73), .25, .01)
cyl("steel", (3.55, 11.2, 1.45), .18, .03, rx=math.pi / 2); box("pink", (3.55, 11.8, 1.6), (.04, .3, .26))
box("yellow", (3.2, 10.3, 2.0), (.05, .05, .5))

# zone 3 (y 14-17): the buying and selling counter
box("pink", (0, 15.0, .55), (4.4, .9, 1.1)); box("ink", (0, 15.0, 1.12), (4.6, 1.0, .08))
box("steel", (1.2, 15.0, 1.45), (.45, .4, .55)); box("blue", (-1.0, 15.0, 1.35), (.9, .35, .35))
for k in range(8): box(random.choice(SLEEVE), (-1.9, 14.62 + k * .05, 1.32), (.31, .02, .30))  # stacked along y, each in its own plane  # clear of the till box, no overlaps
box("ink", (0, 17.6, 1.9), (5.6, .08, 2.6)); box("pink", (0, 17.53, 2.9), (4.2, .02, .5))
for r, z in enumerate((1.0, 1.6, 2.2)):
    for k in range(60): box(random.choice(SLEEVE), (-2.7 + k * .09, 17.45, z), (.07, .02, .30))

# zone 4 (y 18-22): cafe counter, stools, round tables, pendant bulbs
box("wood", (0, 21.0, .55), (5.0, .7, 1.1)); box("cream", (0, 21.0, 1.12), (5.2, .8, .06))
box("steel", (-1.2, 21.1, 1.55), (.9, .45, .8)); box("ink", (-1.2, 20.86, 1.45), (.7, .05, .3)); box("blue", (1.0, 21.0, 1.35), (.4, .4, .5))
for x in (-1.8, -.6, .6, 1.8): cyl("pink", (x, 20.2, .5), .2, .06); cyl("ink", (x, 20.2, .25), .04, .5, seg=8)
for x, y in ((-2.7, 18.8), (2.7, 19.1)):
    cyl("cream", (x, y, .75), .55, .05, 32); cyl("ink", (x, y, .37), .05, .75, seg=8)
    for a in (0, 2.1, 4.2): cyl("blue", (x + math.cos(a) * .85, y + math.sin(a) * .85, .25), .22, .5, seg=12)
for x in (-2.6, 0, 2.6): cyl("steel", (x, 19.6, 3.0), .02, .8, seg=6); cyl("bulb", (x, 19.6, 2.55), .16, .3, 16)
PAL["bulb"] = "#fff2b0"

# the neon back wall: a large pink ring and blue slab
box("blue", (0, L - .08, 2.2), (3.2, .05, 1.2))

# convert accumulated meshes to objects, one per material
for name, b in bms.items():
    base = name.replace("floor_a", "ink").replace("floor_b", "paper")
    me = bpy.data.meshes.new(name); b.to_mesh(me); b.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    me.materials.append(mat("bulb" if base == "bulb" else base, emit=6 if base == "bulb" else 0))

# separate spinning pieces: a mobile of discs over the aisle and one big disc on the wall
def disc(name, c, r, rx):
    me = bpy.data.meshes.new(name); b = bmesh.new()
    bmesh.ops.create_cone(b, cap_ends=True, segments=48, radius1=r, radius2=r, depth=.02, matrix=Matrix.Translation(c) @ Matrix.Rotation(rx, 4, "X"))
    b.to_mesh(me); b.free(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); me.materials.append(mat("ink"))
    lab = bpy.data.meshes.new(name + "_label"); b = bmesh.new()
    bmesh.ops.create_cone(b, cap_ends=True, segments=32, radius1=r * .35, radius2=r * .35, depth=.04, matrix=Matrix.Translation(c) @ Matrix.Rotation(rx, 4, "X"))
    b.to_mesh(lab); b.free(); lo = bpy.data.objects.new(name + "_label", lab); bpy.context.collection.objects.link(lo); lab.materials.append(mat("pink" if "wall" not in name else "yellow"))
    lo.parent = ob
for i, (x, y, z) in enumerate(((-1.4, 4.0, 2.7), (1.3, 6.0, 2.5), (-.3, 8.4, 2.8), (1.4, 2.2, 2.6))):
    disc(f"spin_{i}", (x, y, z), .35, math.pi / 2 + .5)
disc("spin_wall", (0, L - .12, 2.2), .55, math.pi / 2)

bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_yup=True, export_lights=False, export_cameras=False)
print("exported", out, len(bpy.data.objects), "objects")
