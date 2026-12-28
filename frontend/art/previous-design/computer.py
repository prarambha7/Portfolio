"""Build the portfolio computer with Blender 4.5 in a fresh background scene.

blender --background --factory-startup --python art/computer.py
Add `-- --draft --out some/folder` for a quick, noisy bake that leaves the site alone.

Parts are baked together, then split so they can move. The GLB has two clips:
"Insert" slides the floppy into the drive, and "Open" takes the computer apart.
The curved display stays separate so Three.js can redraw its pixels.
"""

import sys
from math import cos, sin, pi, radians
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
draft = "--draft" in args
out = Path(__file__).resolve().parents[1] / "public" / "computer"
if "--out" in args:
    out = Path(args[args.index("--out") + 1])
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def plastic(name, color):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*color, 1)
    return mat


shell = plastic("Porcelain", (.70, .68, .61))
back = plastic("Putty", (.54, .52, .46))
base = plastic("Foot", (.37, .36, .34))
ivory = plastic("Ivory", (.85, .83, .77))
shadow = plastic("Seams", (.08, .075, .072))
black = plastic("Graphite", (.017, .019, .025))
blue = plastic("Ultramarine", (.008, .07, .93))
glass = plastic("Screen", (.01, .06, .8))
steel = plastic("Steel", (.42, .43, .45))
copper = plastic("Copper", (.62, .23, .07))
circuit = plastic("Solder mask", (.018, .24, .125))
trace = plastic("Traces", (.09, .43, .24))
gold = plastic("Contacts", (.78, .52, .13))
amber = plastic("Floppy", (.90, .43, .055))

# Every object belongs to the part that was current when it was made.
current = ""


def part(name):
    global current
    current = name


def finish(obj, mat, bevel=0, segments=3):
    obj["part"] = current
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Moulded edges", "BEVEL")
        mod.width, mod.segments, mod.harden_normals = bevel, segments, True
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def add(name, bm, xyz):
    # Building meshes directly avoids a full scene update for every operator.
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = xyz
    scene.collection.objects.link(obj)
    return obj


def box(name, xyz, size, mat, bevel=.012, segments=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1)))
    return finish(add(name, bm, xyz), mat, bevel, segments)


def tube(name, xyz, radius, length, axis, mat, bevel=.01, sides=24):
    bm = bmesh.new()
    turn = {"X": Matrix.Rotation(pi / 2, 4, "Y"), "Y": Matrix.Rotation(pi / 2, 4, "X"), "Z": Matrix()}[axis]
    bmesh.ops.create_cone(bm, cap_ends=True, segments=sides, radius1=radius, radius2=radius,
                          depth=length, matrix=turn)
    obj = add(name, bm, xyz)
    for f in obj.data.polygons:
        f.use_smooth = len(f.vertices) == 4
    return finish(obj, mat, bevel, 2)


def wire(points, mat=black, thickness=.033):
    curve = bpy.data.curves.new("Cord", "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", thickness, 2
    curve.resolution_u = 8
    path = curve.splines.new("BEZIER")
    path.bezier_points.add(len(points) - 1)
    for p, co in zip(path.bezier_points, points):
        p.co = co
        p.handle_left_type = p.handle_right_type = "AUTO"
    obj = bpy.data.objects.new("Cable", curve)
    scene.collection.objects.link(obj)
    finish(obj, mat)


def rounded(width, height, r, steps=8):
    for k in range(4):
        x = (width / 2 - r) * (1 if k in (0, 3) else -1)
        z = (height / 2 - r) * (1 if k < 2 else -1)
        for j in range(steps + 1):
            a = pi / 2 * (k + j / steps)
            yield x + r * cos(a), z + r * sin(a)


def frame(name, rows, mat):
    # Successive profiles form a continuous lip around the CRT opening.
    vertices, faces = [], []
    for width, height, radius, y, center in rows:
        start = len(vertices)
        for x, z in rounded(width, height, radius):
            vertices.append((x, y, center + z))
        n = len(vertices) - start
        if start:
            for i in range(n):
                a, b = start + i, start + (i + 1) % n
                faces.append((a - n, b - n, b, a))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    for f in mesh.polygons:
        f.use_smooth = True
    finish(obj, mat)
    return obj


# Split front and rear casings, inset bezel, stepped pedestal.
part("Shell")
shell_box = box("Enclosure", (0, .29, .72), (3.34, 2.15, 3.46), back, .205, 6)
part("Front")
box("Rear seam", (0, -.731, .72), (3.32, .19, 3.43), shadow, .091)
box("Fascia", (0, -.963, .72), (3.39, .410, 3.51), shell, .138, 6)
part("Base")
box("Recess", (0, -.01, -1.015), (3.05, 2.17, .18), shadow, .065)
box("Plinth", (0, -.03, -1.165), (3.14, 2.29, .25), back, .085)
box("Rubber", (0, -.01, -1.30), (2.92, 2.1, .085), black, .04)
part("Front")
frame("Bezel", [
    (3.183, 3.30, .12, -1.16, .72),
    (3.152, 3.27, .113, -1.212, .72),
    (3.112, 3.23, .105, -1.233, .72),
    (3.05, 2.56, .28, -1.242, .974),
    (3.00, 2.51, .27, -1.238, .974),
    (2.94, 2.45, .26, -1.219, .974),
], shell)
frame("Liner", [
    (2.94, 2.45, .26, -1.219, .974),
    (2.82, 2.30, .235, -1.19, .974),
], shadow)
frame("Gasket", [
    (2.82, 2.30, .235, -1.19, .974),
    (2.76, 2.24, .25, -1.204, .974),
    (2.67, 2.14, .28, -1.207, .974),
    (2.66, 2.13, .28, -1.199, .974),
], black)
display = frame("Display", [
    (2.66 * s, 2.13 * s, .28 * s, -1.199 - .139 * (1 - s * s), .974)
    for s in (1, .94, .83, .68, .5, .32, .12, 0)
], glass)

# Drive, eject key, vents, enamel badge and power lamp.
box("Drive surround", (.79, -1.245, -.596), (1.31, .054, .161), back, .026)
box("Floppy drive", (.79, -1.277, -.596), (1.22, .031, .088), black, .015)
box("Eject", (1.335, -1.253, -.792), (.185, .069, .060), base, .019)
box("Lamp", (.215, -1.251, -.79), (.141, .04, .048), blue, .017)
box("Badge", (-1.273, -1.243, -.635), (.327, .064, .327), back, .028)
box("Badge inset", (-1.273, -1.28, -.635), (.257, .025, .257), blue, .012)
for i in range(3):
    box("Slash", (-1.344 + .071 * i, -1.299, -.635), (.039, .015, .132), ivory, .004).rotation_euler.y = .32
for i in range(7):
    box("Speaker", (-.88 + .078 * i, -1.25, -.63), (.028, .025, .226), shadow, .011, 2)
part("Shell")
for side in (-1, 1):
    for i in range(13):
        box("Side grille", (side * 1.67, -.394 + i * .112, -.51),
            (.025, .053, .531), shadow, .011, 2)
        box("Top grille", (side * 1.11, -.394 + i * .112, 2.451),
            (.52, .053, .015), shadow, .006, 2)
    for i in range(3):
        box("Rear vents", (side * 1.67, .496, 1.84 - .105 * i), (.018, 1, .043), shadow, .008)
for i in range(17):
    box("Rear grille", (-1.13 + i * .14, 1.365, 1.69), (.061, .016, .88), shadow, .007, 2)
part("Base")
box("Rear panel", (0, 1.36, -.445), (2.74, .069, .72), base, .034)
for i in range(3):
    box("Port", (-.86 + .76 * i, 1.403, -.445), (.49, .035, .214), black)

# Compact staggered keyboard. Widths are in units of a single key.
box("Keyboard base", (0, -2.292, -1.27), (3.77, 1.38, .208), back, .083, 5)
box("Keyboard lip", (0, -2.292, -1.20), (3.785, 1.393, .147), shell, .070)
box("Key bed", (0, -2.292, -1.129), (3.565, 1.189, .029), shadow)
rows = [
    [1] * 13 + [2],
    [1.5] + [1] * 12 + [1.5],
    [1.8] + [1] * 11 + [2.2],
    [2.3] + [1] * 10 + [1.7, 1],
    [1.5, 1.25, 1.25, 6, 1, 1, 1, 1, 1],
]
legends = [" 1234567890-=", " QWERTYUIOP[]", " ASDFGHJKL;'", " ZXCVBNM,./", ""]
labels = []
keys = 0
for j, row in enumerate(rows):
    x = -7.5
    for i, width in enumerate(row):
        mat = back if width > 1 or j == 4 else ivory
        if (j, i) in [(0, 0), (2, 12), (4, 3)]:
            mat = blue
        cx, cy = (x + width / 2) * .233, -1.83 - .232 * j
        part("Keys")
        cap = box("Key", (cx, cy, -1.048), (width * .233 - .013, .217, .174), mat, .026, 2)
        for v in cap.data.vertices:
            if v.co.z > 0:
                v.co.x *= 1 - .214 / width
                v.co.y *= .79
        cap["key"] = keys
        if i < len(legends[j]) and legends[j][i] != " ":
            labels.append((cx, cy, legends[j][i], keys))
        keys += 1
        x += width

# Two-button wired mouse.
part("Base")
box("Mouse", (2.355, -2.003, -1.186), (.65, 1.032, .395), shell, .19, 6)
box("Middle groove", (2.355, -1.796, -.997), (.019, .328, .032), shadow)
box("Wheel", (2.355, -1.842, -.992), (.084, .218, .105), black, .04)
box("Button seam", (2.355, -1.965, -.996), (.403, .019, .027), shadow)
wire([(2.355, -1.61, -1.17), (2.49, -1.13, -1.16), (2.88, -.72, -1.04),
      (2.88, -.03, -.84), (2.29, .64, -.89), (1.51, 1.63, -.82), (.66, 1.38, -.49)])
wire([(-1.367, -1.69, -1.22), (-1.88, -1.3, -1.15), (-2.02, -.84, -.94),
      (-1.97, .56, -.93), (-1.364, 1.64, -.79), (-.83, 1.38, -.49)])

# The hardware inside the case. Chassis and power supply stay put.
part("Chassis")
box("Tray", (0, .28, -.895), (2.84, 1.76, .06), steel, .02)
box("Power supply", (-.83, .52, -.56), (.98, 1.02, .60), steel, .045)
box("Warning label", (-.83, .0, -.52), (.46, .016, .25), amber, .004)
for i in range(6):
    box("Vent", (-1.13 + .12 * i, .5, -.258), (.05, .7, .014), shadow, .005, 2)
tube("Transformer", (-.12, .74, -.62), .23, .46, "Z", copper, .02)
tube("Transformer cap", (-.12, .74, -.36), .25, .06, "Z", black, .015)

part("Tube")
funnel = [(2.60, 2.10, .26, -.60), (2.62, 2.12, .28, -.52), (2.56, 2.06, .30, -.36)]
frame("Front glass", [(2.6 * s, 2.1 * s, .26 * s, -.60 - .08 * (1 - s * s), .974)
                      for s in (1, .85, .6, .3, 0)], black)
frame("Glass", [(*row, .974) for row in reversed(funnel)], back)
frame("Funnel", [(w, h, r, y, .974) for w, h, r, y in [
    (.68, .68, .339, .33), (1.02, .94, .42, .22), (1.62, 1.36, .44, .04), (2.2, 1.78, .38, -.17), funnel[-1],
]], shadow)
frame("Clamp", [(w, h, .3, y, .974) for w, h, y in [
    (2.58, 2.08, -.40), (2.71, 2.21, -.40), (2.71, 2.21, -.47), (2.60, 2.10, -.47)]], steel)
tube("Yoke", (0, .44, .974), .42, .26, "Y", copper, .06)
tube("Yoke collar", (0, .30, .974), .47, .06, "Y", ivory, .02)
tube("Yoke collar", (0, .59, .974), .36, .05, "Y", ivory, .02)
tube("Neck", (0, .80, .974), .145, .5, "Y", back)
tube("Socket", (0, 1.06, .974), .22, .10, "Y", black)
tube("Anode", (.42, -.06, 1.46), .13, .09, "Z", black, .03)

# The board stands on edge, chips facing out.
part("Board")
bx = 1.335
box("PCB", (bx, .34, .86), (.05, 1.62, 2.30), circuit, .012)


def chip(y, z, w, h, mat=black, depth=.075, pins=True):
    if pins:
        n = max(3, int(h / .075))
        for i in range(n):
            box("Pins", (bx + .038, y, z - h / 2 + h * (i + .5) / n), (.03, w + .075, .026), steel, 0)
    box("Chip", (bx + .025 + depth / 2, y, z), (depth, w, h), mat, .012, 2)


for i in range(9):
    box("Trace", (bx + .026, -.33 + .037 * i, .45 + .035 * i), (.006, .013, 1.0 - .05 * i), trace, 0)
    box("Trace", (bx + .026, .52, 1.13 + .034 * i), (.006, 1.0 - .05 * i, .013), trace, 0)
chip(.62, .42, .52, .52)
box("Mark", (bx + .103, .62, .42), (.006, .28, .28), blue, .002)
for i in range(4):
    chip(-.23 + .23 * i, 1.78, .13, .33)
for i in range(3):
    chip(-.27, 1.27 - .36 * i, .15, .27)
for i in range(5):
    box("Memory", (bx + .12, .13 + .066 * i, 1.33), (.19, .024, .37), circuit if i % 2 else blue, .004)
for y, z in ((.95, 1.02), (.95, 1.21), (.76, 1.02), (-.28, .02)):
    tube("Capacitor", (bx + .115, y, z), .067, .18, "X", blue, .014, 16)
    tube("Capacitor top", (bx + .207, y, z), .057, .01, "X", steel, .003, 16)
for i in range(14):
    box("Contact", (bx + .027, .06 + .062 * i, -.235), (.008, .036, .10), gold, 0)
box("Fan frame", (bx + .07, .14, .42), (.10, .47, .47), steel, .03)
tube("Fan well", (bx + .118, .14, .42), .205, .012, "X", black, .002, 32)

part("Fan")
tube("Hub", (bx + .16, .14, .42), .065, .08, "X", ivory, .015)
for i in range(7):
    a = 2 * pi * i / 7
    blade = box("Blade", (bx + .15, .14 + .125 * cos(a), .42 + .125 * sin(a)), (.012, .14, .085), ivory, .004, 2)
    blade.rotation_euler = (a, 0, 0)
    blade.rotation_euler.rotate_axis("Y", .5)

part("Drive")
box("Drive body", (.79, .02, -.56), (1.24, 1.20, .40), steel, .03)
box("Drive face", (.79, -.60, -.56), (1.26, .06, .42), black, .02)
box("Drive slot", (.79, -.634, -.596), (1.12, .01, .07), shadow, .004)
box("Drive latch", (1.20, -.64, -.44), (.2, .04, .06), blue, .012)
box("Drive lid", (.79, .06, -.355), (.92, .82, .014), back, .006)
tube("Spindle", (.79, .1, -.34), .17, .03, "Z", shadow, .008)

part("Floppy")
box("Disk", (.79, .0, -.596), (1.05, 1.08, .054), amber, .012)
box("Label", (.79, .19, -.568), (.80, .58, .006), ivory, .002)
for i in range(3):
    box("Label line", (.79 - .07 * (i == 2), .34 - .13 * i, -.564), (.62 - .14 * (i == 2), .022, .004), blue, 0)
box("Shutter", (.86, -.38, -.596), (.44, .30, .062), steel, .006)
box("Window", (.77, -.38, -.564), (.10, .20, .004), shadow, 0)

for i, (x, z) in enumerate([(-1.33, 2.13), (1.33, 2.13), (-1.33, -.72), (1.33, -.72)]):
    part(f"Screw{i}")
    tube("Head", (x, -.60, z), .075, .05, "Y", steel, .012, 20)
    box("Slot", (x, -.628, z), (.11, .012, .02), shadow, 0)
    tube("Thread", (x, -.46, z), .034, .26, "Y", gold, .004, 12)


def clear(mesh):
    while mesh.uv_layers:
        mesh.uv_layers.remove(mesh.uv_layers[0])


def mark(mesh, key):
    """Store a key number in U so the browser can press keys individually."""
    layer = mesh.uv_layers.new(name="Key")
    layer.data.foreach_set("uv", [key, 0] * len(mesh.loops))


def replace(obj, mesh):
    """Swap a curve, text or modified mesh for its finished geometry."""
    new = bpy.data.objects.new(obj.name, mesh)
    new.matrix_world = obj.matrix_world
    scene.collection.objects.link(new)
    bpy.data.objects.remove(obj)
    return new


def join(objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return bpy.context.object


def tidy(objects):
    """Apply modifiers and join, remembering which part and key each face came from."""
    bpy.context.view_layer.update()
    # Evaluate everything first: adding objects would invalidate the graph.
    graph = bpy.context.evaluated_depsgraph_get()
    done = [(o, bpy.data.meshes.new_from_object(o.evaluated_get(graph))) for o in objects]
    copies = []
    for obj, mesh in done:
        clear(mesh)
        mesh.uv_layers.new(name="Bake")
        mark(mesh, obj.get("key", 0))
        ids = mesh.attributes.new("part", "INT", "FACE")
        ids.data.foreach_set("value", [names.index(obj["part"])] * len(mesh.polygons))
        mesh.uv_layers.active_index = 0
        copies.append(replace(obj, mesh))
    obj = join(copies)
    obj.data.uv_layers.active_index = 0
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=radians(66), island_margin=.0024, area_weight=.8)
    bpy.ops.object.mode_set(mode="OBJECT")
    return obj


# Hollow the enclosure out and open its front and underside.
bpy.context.view_layer.update()
graph = bpy.context.evaluated_depsgraph_get()
shell_box.data = bpy.data.meshes.new_from_object(shell_box.evaluated_get(graph))
shell_box.modifiers.clear()
bm = bmesh.new()
bm.from_mesh(shell_box.data)
bm.normal_update()
opening = [f for f in bm.faces if f.normal.y < -.99 or f.normal.z < -.99
           or (f.normal.y < -.01 and f.normal.z < -.01)]
bmesh.ops.delete(bm, geom=opening, context="FACES")
bm.to_mesh(shell_box.data)
bm.free()
solid = shell_box.modifiers.new("Wall", "SOLIDIFY")
solid.thickness, solid.offset = .07, -1

inside = {"Chassis", "Tube", "Board", "Fan", "Drive", "Floppy", *(f"Screw{i}" for i in range(4))}
pieces = [o for o in scene.objects if o.type in ("MESH", "CURVE") and o != display]
names = sorted({o["part"] for o in pieces})
outer = tidy([o for o in pieces if o["part"] not in inside])
inner = tidy([o for o in scene.objects if o.type == "MESH" and o not in (display, outer)])

# Bake the lighting once so the computer can rotate without runtime shadow maps.
scene.world = bpy.data.worlds.new("Studio")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs[0].default_value = (.56, .59, .67, 1)


def softbox(position, power, size):
    bpy.ops.object.light_add(type="AREA", location=position)
    light = bpy.context.object
    light.data.energy, light.data.shape, light.data.size = power, "DISK", size
    light.rotation_euler = (-Vector(position)).to_track_quat("-Z", "Y").to_euler()


softbox((-4.8, -5, 7), 625, 5.5)
softbox((3.5, 4.5, 6), 400, 4)
scene.render.engine = "CYCLES"
scene.cycles.samples = 3 if draft else 40
scene.cycles.max_bounces = 2
scene.render.bake.margin = 4
scene.render.bake.use_pass_indirect = False
scene.render.image_settings.quality = 94


def shift(target, moves, sign):
    """Slide parts of a joined mesh apart, or back with sign -1."""
    mesh = target.data
    values = [0] * len(mesh.polygons)
    mesh.attributes["part"].data.foreach_get("value", values)
    owner = {v: values[f.index] for f in mesh.polygons for v in f.vertices}
    for v in mesh.vertices:
        move = moves.get(names[owner[v.index]]) if v.index in owner else None
        if move:
            v.co += Vector(move) * sign
    mesh.update()


def bake(target, hidden, size):
    for obj in hidden:
        obj.hide_render = True
    image = bpy.data.images.new("Bake", width=size, height=size, alpha=False)
    for mat in target.data.materials:
        node = mat.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        mat.node_tree.nodes.active = node
    bpy.ops.object.select_all(action="DESELECT")
    target.select_set(True)
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"COLOR", "DIRECT"})
    for obj in hidden:
        obj.hide_render = False
    pixels = np.empty(size * size * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    return image, pixels.reshape(-1, 4)


def smooth(pixels, reach=2):
    """Average out bake noise. Only used on hidden surfaces, which are plain."""
    grid = pixels.reshape(image.size[1], image.size[0], 4)
    steps = range(-reach, reach + 1)
    total = sum(np.roll(grid, (y, x), (0, 1)) for y in steps for x in steps)
    return (total / len(steps) ** 2).reshape(-1, 4)


def save(image, pixels, name):
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = str(out / f"{name}.webp")
    image.file_format = "WEBP"
    image.save()


# Bake the case closed, then again opened up. Surfaces that were sealed away in
# the first pass are black, so take those from the second.
size = 1024 if draft else 2048
opened = {"Front": (0, -9, 0), "Shell": (0, 0, 9)}
image, closed = bake(outer, [inner], size)
shift(outer, opened, 1)
_, spread = bake(outer, [inner, display], size)
shift(outer, opened, -1)
sealed = np.clip(1 - smooth(closed)[:, :3].max(axis=1, keepdims=True) / .12, 0, 1)
closed[:, :3] += (smooth(spread)[:, :3] - closed[:, :3]) * sealed
save(image, closed, "studio")

# The contents are only seen once they have moved apart, so light them that way.
opened = {"Floppy": (0, -5, 1), "Board": (2, 0, 0), "Fan": (2, 0, 0), "Drive": (.4, 0, .1), "Tube": (0, 0, .4),
          **{f"Screw{i}": (0, -1.5, 0) for i in range(4)}}
shift(inner, opened, 1)
image, inside_pixels = bake(inner, [outer, display], size // 2)
shift(inner, opened, -1)
save(image, inside_pixels, "inside")
for baked in (outer, inner):
    baked.data.materials.clear()

# Split the baked meshes back into moving parts.
parts = {"Display": display}
for baked in (outer, inner):
    values = [0] * len(baked.data.polygons)
    baked.data.attributes["part"].data.foreach_get("value", values)
    for index in sorted(set(values)):
        mesh = baked.data.copy()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        layer = bm.faces.layers.int["part"]
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[layer] != index], context="FACES")
        bm.to_mesh(mesh)
        bm.free()
        mesh.attributes.remove(mesh.attributes["part"])
        if names[index] != "Keys":
            mesh.uv_layers.remove(mesh.uv_layers["Key"])
        obj = bpy.data.objects.new(names[index], mesh)
        scene.collection.objects.link(obj)
        parts[names[index]] = obj
    bpy.data.objects.remove(baked)


def pivot(name, x, y, z):
    """Move an origin without moving the part, so it turns about its own middle."""
    parts[name].data.transform(Matrix.Translation((-x, -y, -z)))
    parts[name].location = (x, y, z)


pivot("Shell", 0, .29, .72)
pivot("Tube", 0, .2, .974)
pivot("Board", bx, .34, .86)
pivot("Fan", bx + .15, .14, .42)
pivot("Drive", .79, .02, -.56)
pivot("Floppy", .79, 0, -.596)
for i, (x, z) in enumerate([(-1.33, 2.13), (1.33, 2.13), (-1.33, -.72), (1.33, -.72)]):
    pivot(f"Screw{i}", x, -.5, z)
bpy.context.view_layer.update()
# The display's shader draws in local coordinates, so the front keeps its origin.
for child, parent in (("Display", "Front"), ("Fan", "Board")):
    parts[child].parent = parts[parent]
    parts[child].matrix_parent_inverse = parts[parent].matrix_world.inverted()

# Keep the key legends crisp without reserving a large area of the UV map.
letters = []
for x, y, glyph, key in labels:
    text = bpy.data.curves.new("Legend", "FONT")
    text.body, text.size, text.resolution_u = glyph, .097, 3
    text.align_x, text.align_y = "CENTER", "CENTER"
    letter = bpy.data.objects.new("Legend", text)
    letter.location = (x, y, -.959)
    scene.collection.objects.link(letter)
    letters.append((letter, key))
bpy.context.view_layer.update()
graph = bpy.context.evaluated_depsgraph_get()
outlines = [bpy.data.meshes.new_from_object(o.evaluated_get(graph)) for o, _ in letters]
for mesh, (_, key) in zip(outlines, letters):
    clear(mesh)
    mark(mesh, key)
parts["Legends"] = join([replace(o, mesh) for mesh, (o, _) in zip(outlines, letters)])
parts["Legends"].name = "Legends"


def animate(clip, name, *poses):
    """Key offsets from the resting pose as (frame, move, turn, scale)."""
    obj = parts[name]
    rest = obj.location.copy()
    obj.rotation_mode = "XYZ"
    for frame_number, move, turn, *scale in poses:
        obj.location = rest + Vector(move)
        obj.rotation_euler = turn
        obj.scale = scale * 3 if scale else (1, 1, 1)
        for channel in ("location", "rotation_euler", "scale"):
            obj.keyframe_insert(channel, frame=frame_number)
    action = obj.animation_data.action
    action.name = f"{clip} {name}"
    strip_track = obj.animation_data.nla_tracks.new()
    strip_track.name = clip
    strip_track.strips.new(clip, int(poses[0][0]), action)
    obj.animation_data.action = None
    obj.location, obj.rotation_euler, obj.scale = rest, (0, 0, 0), (1, 1, 1)


still = (0, 0, 0)
animate("Insert", "Floppy",
        (0, (1.6, -6.4, 3.4), (1.5, -.9, 2.6), .01),
        (5, (1.45, -6.0, 3.3), (1.3, -.7, 2.2), 1),
        (20, (.1, -3.2, .5), (.12, .05, .1), 1),
        (27, (0, -2.05, .012), still, 1),
        (35, (0, -1.72, 0), still, 1),
        (41, (0, .03, 0), still, 1),
        (44, still, still, 1))

# The front leads, the cover lifts clear, then the insides spread out.
animate("Open", "Front", (0, still, still), (30, (0, -2.1, .34), still), (60, (0, -2.25, .36), still))
animate("Open", "Shell", (0, still, still), (6, still, still), (18, (0, .1, 1.0), (.03, 0, 0)),
        (42, (0, 1.15, 2.35), (.16, 0, 0)), (60, (0, 1.2, 2.42), (.17, 0, 0)))
animate("Open", "Tube", (0, still, still), (20, still, still), (48, (-.1, -.1, .42), still), (60, (-.1, -.12, .45), still))
animate("Open", "Board", (0, still, still), (22, still, still), (52, (1.5, .34, .20), (0, 0, -.12)), (60, (1.56, .36, .22), (0, 0, -.13)))
animate("Open", "Drive", (0, still, still), (24, still, still), (54, (.42, -.2, .05), still), (60, (.44, -.22, .05), still))
animate("Open", "Floppy", (0, still, still), (24, still, still), (40, (.42, -1.45, .06), still), (56, (1.10, -1.75, .72), (.62, -.10, .22)), (60, (1.14, -1.78, .76), (.65, -.10, .24)))
for i in range(4):
    side = -1 if i % 2 == 0 else 1
    up = 1 if i < 2 else -.2
    animate("Open", f"Screw{i}", (0, still, still), (8 + i * 2, still, still),
            (40 + i * 3, (side * .05, -.72, .12 * up), (0, 12, 0)), (60, (side * .06, -.8, .14 * up), (0, 14, 0)))
scene.frame_start, scene.frame_end = 0, 60

bpy.ops.object.select_all(action="DESELECT")
for obj in parts.values():
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(out / "computer.glb"), use_selection=True, export_format="GLB",
    export_materials="NONE", export_normals=False, export_animations=True,
    export_animation_mode="NLA_TRACKS", export_force_sampling=True,
)
