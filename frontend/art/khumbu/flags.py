"""Model a string of prayer flags with Blender 4.5. The browser adds the wind.

blender --background --factory-startup --python art/khumbu/flags.py

The rope hangs from x = 0 to x = 1. The U coordinate holds each flag's number plus
the position across it, and V runs from the rope (0) to the hem (1). The rope has V = -1.
"""

import sys
from math import cosh, pi, cos, sin
from pathlib import Path

import bmesh
import bpy

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = Path(__file__).resolve().parents[2] / "public" / "khumbu"
if "--out" in args:
    out = Path(args[args.index("--out") + 1])
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

COUNT, WIDTH, DROP, SAG = 25, .031, .038, .115


def rope(x):
    """A catenary, lowest in the middle."""
    k = 2.6
    return SAG * (cosh(k * (x - .5)) - cosh(k / 2)) / (cosh(k / 2) - 1)


bm = bmesh.new()
uv = bm.loops.layers.uv.new("Flag")


def grid(columns, rows, place, mark):
    verts = [[bm.verts.new(place(i / columns, j / rows)) for i in range(columns + 1)] for j in range(rows + 1)]
    for j in range(rows):
        for i in range(columns):
            corners = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            face = bm.faces.new([verts[b][a] for a, b in corners])
            face.smooth = True
            for loop, (a, b) in zip(face.loops, corners):
                loop[uv].uv = mark(a / columns, b / rows)


for n in range(COUNT):
    left = (n + .5) / COUNT - WIDTH / 2
    grid(7, 7,
         lambda u, v: (left + u * WIDTH, 0, rope(left + u * WIDTH) - v * DROP),
         lambda u, v: (n + .02 + u * .96, v))
grid(90, 5,
     lambda u, v: (u, .0007 * cos(2 * pi * v), rope(u) + .0007 * sin(2 * pi * v)),
     lambda u, v: (u, -1))
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
mesh = bpy.data.meshes.new("Flags")
bm.to_mesh(mesh)
obj = bpy.data.objects.new("Flags", mesh)
bpy.context.scene.collection.objects.link(obj)
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
bpy.ops.export_scene.gltf(
    filepath=str(out / "flags.glb"), use_selection=True, export_format="GLB",
    export_materials="NONE", export_normals=False, export_animations=False,
)
