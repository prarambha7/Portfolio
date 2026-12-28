"""Build the Khumbu valley for the site's background with Blender 4.5.

blender --background --factory-startup --python art/khumbu/terrain.py
Add `-- --draft --out some/folder` for a quick, rough build elsewhere.

elevation.png holds 16 zoom-12 terrarium tiles from the public Terrain Tiles set
(x 3034-3037, y 1716-1719). Here that is SRTM data, courtesy of the U.S. Geological Survey.
One unit is a kilometre, x is east, y is north and the origin is Ama Dablam at sea level.
"""

import sys
from math import cos, radians, sin
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
draft = "--draft" in args
here = Path(__file__).resolve().parent
out = here.parents[1] / "public" / "khumbu"
if "--out" in args:
    out = Path(args[args.index("--out") + 1])
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = np.random.default_rng(7)

# Part of the tiles that the camera can see, in pixels, and where the summit is.
X0, X1, Y0, Y1 = 176, 1022, 2, 770
SUMMIT = (583, 437)
KM = 40075.017 * cos(radians(27.87)) / 4096 / 256
STRETCH = 1.3

image = bpy.data.images.load(str(here / "elevation.png"))
image.colorspace_settings.name = "Non-Color"
size = image.size[0]
raw = np.empty(size * size * 4, dtype=np.float32)
image.pixels.foreach_get(raw)
raw = np.rint(raw.reshape(size, size, 4)[::-1] * 255)
height = (raw[..., 0] * 256 + raw[..., 1] + raw[..., 2] / 256 - 32768) / 1000


def blur(a, reach):
    for axis in (0, 1):
        a = sum(np.roll(a, i, axis) for i in range(-reach, reach + 1)) / (2 * reach + 1)
    return a


def noise(shape, wavelength, slope=2.0):
    """Fractal noise with features up to `wavelength` pixels, from 0 to 1."""
    fy, fx = np.meshgrid(np.fft.fftfreq(shape[0]), np.fft.rfftfreq(shape[1]), indexing="ij")
    f = np.hypot(fx, fy)
    power = np.where(f > 1 / wavelength, 1 / np.maximum(f, 1e-6) ** slope, 0)
    n = np.fft.irfft2(np.fft.rfft2(rng.normal(size=shape)) * power, shape)
    return np.clip(n / n.std() / 5 + .5, 0, 1)


# The radar data has a few spikes and holes. Replace anything far from its surroundings.
window = np.stack([np.roll(height, (j, i), (0, 1)) for i in range(-4, 5, 2) for j in range(-4, 5, 2)])
median = np.median(window, axis=0)
broken = np.abs(height - median) > .33
# Radar also rounds off the great summits. Leave those alone and raise them to their surveyed heights.
yy, xx = np.mgrid[0:size, 0:size]
for x, y, metres in ((583, 437, 6812), (772, 17, 8849), (792, 107, 8516)):
    away = np.hypot(xx - x, yy - y)
    broken &= away > 14
    height += np.exp(-(away / 4) ** 1.4) * (metres / 1000 - height[y, x])
height = np.where(broken, median, height)[Y0:Y1, X0:X1]

# Radar rounds off ridges, so sharpen them and add broken rock on the steep ground.
height += np.clip(height - blur(height, 2), -.05, .08) * .9
gy, gx = np.gradient(blur(height, 1), KM)
steep = np.clip((np.hypot(gx, gy) - .35) / .9, 0, 1)
ridged = 1 - 2 * np.abs(noise(height.shape, 14, 1.9) - .5)
height += (ridged - .7) * steep * .16
gy, gx = np.gradient(height, KM)
slope = np.hypot(gx, gy)
rows, cols = height.shape
east = (np.arange(cols) + X0 - SUMMIT[0]) * KM
north = -(np.arange(rows) + Y0 - SUMMIT[1]) * KM


def ground(name, step):
    h = height[::step, ::step]
    n, m = h.shape
    x, y = np.meshgrid(east[::step], north[::step])
    index = np.arange(n * m).reshape(n, m)
    quads = np.stack([index[1:, :-1], index[1:, 1:], index[:-1, 1:], index[:-1, :-1]], -1).reshape(-1, 4)
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(n * m)
    mesh.vertices.foreach_set("co", np.stack([x, y, h * STRETCH], -1).astype(np.float32).ravel())
    mesh.loops.add(quads.size)
    mesh.loops.foreach_set("vertex_index", quads.ravel().astype(np.int32))
    mesh.polygons.add(len(quads))
    mesh.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    mesh.update(calc_edges=True)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    return obj, quads, (n, m)


def save(name, values, side):
    """Write a single-channel map. Lighting stays in separate files to avoid colour bleed."""
    img = bpy.data.images.new(name, width=values.shape[1], height=values.shape[0], alpha=False)
    img.colorspace_settings.name = "Non-Color"
    pixels = np.ones((*values.shape, 4), dtype=np.float32)
    pixels[..., :3] = np.clip(values, 0, 1)[..., None]
    img.pixels.foreach_set(pixels.ravel())
    if side != values.shape[1]:
        img.scale(side, side)
    img.filepath_raw = str(out / f"{name}.webp")
    img.file_format = "WEBP"
    scene.render.image_settings.quality = 74
    img.save()


# Light the detailed ground once from each direction, then bake down to flat maps.
solid, quads, (n, m) = ground("Detail", 2 if draft else 1)
uv = solid.data.uv_layers.new(name="Map")
gridv, gridu = np.meshgrid(1 - np.arange(n) / (n - 1), np.arange(m) / (m - 1), indexing="ij")
uv.data.foreach_set("uv", np.stack([gridu.ravel()[quads], gridv.ravel()[quads]], -1).astype(np.float32).ravel())
white = bpy.data.materials.new("White")
white.use_nodes = True
white.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (1, 1, 1, 1)
white.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0
solid.data.materials.append(white)
solid.data.shade_smooth()
scene.render.engine = "CYCLES"
scene.cycles.max_bounces = 0
scene.render.bake.margin = 2
SIDE = 1024 if draft else 2048
target = bpy.data.images.new("Target", width=SIDE, height=SIDE, float_buffer=True)
target.colorspace_settings.name = "Non-Color"
node = white.node_tree.nodes.new("ShaderNodeTexImage")
node.image = target
white.node_tree.nodes.active = node
solid.select_set(True)
bpy.context.view_layer.objects.active = solid


def bake(kind, samples, **options):
    scene.cycles.samples = samples
    bpy.ops.object.bake(type=kind, **options)
    pixels = np.empty(SIDE * SIDE * 4, dtype=np.float32)
    target.pixels.foreach_get(pixels)
    return pixels.reshape(SIDE, SIDE, 4)[..., 0]


def lamp(azimuth, elevation, softness):
    a, e = radians(azimuth), radians(elevation)
    data = bpy.data.lights.new("Lamp", "SUN")
    data.energy, data.angle = 3.14159, radians(softness)
    obj = bpy.data.objects.new("Lamp", data)
    obj.rotation_euler = Vector((sin(a) * cos(e), cos(a) * cos(e), sin(e))).to_track_quat("Z", "Y").to_euler()
    scene.collection.objects.link(obj)
    result = bake("DIFFUSE", 4 if draft else 16, pass_filter={"DIRECT"})
    bpy.data.objects.remove(obj)
    return result


# Keep these two directions in step with MOON and SUN in src/scene/khumbu.ts.
save("moon", lamp(196, 34, 1.5) ** .5, SIDE)
save("sun", lamp(118, 10, 2.5) ** .5, SIDE)
scene.world = bpy.data.worlds.new("Sky")
scene.world.light_settings.distance = 6
open_sky = bake("AO", 8 if draft else 32)
save("sky", blur(open_sky, 1), SIDE // 2)

# Snow settles high up and slides off anything too steep.
line = 5.05 + (noise(height.shape, 90) - .5) * 1.3
hollow = np.clip((blur(height, 5) - height) * 9, -.8, 1.1)
snow = np.clip((height - line) / .55, 0, 1) * np.clip((1.98 - slope + hollow + (noise(height.shape, 7) - .5) * .7) / .9, 0, 1)
save("snow", snow[::-1], SIDE // 2)
bpy.data.objects.remove(solid)

# A lighter mesh for the browser, keeping its triangles where the ground is rough.
light, *_ = ground("Khumbu", 3 if draft else 1)
mod = light.modifiers.new("Decimate", "DECIMATE")
mod.ratio = (190_000 / 2) / len(light.data.polygons)
bpy.context.view_layer.update()
final = bpy.data.meshes.new_from_object(light.evaluated_get(bpy.context.evaluated_depsgraph_get()))
light.modifiers.clear()
light.data = final
print("triangles", sum(len(p.vertices) - 2 for p in final.polygons))
print("bounds", [round(float(v), 4) for v in (east[0], east[-1], north[-1], north[0])])
bpy.ops.object.select_all(action="DESELECT")
light.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(out / "terrain.glb"), use_selection=True, export_format="GLB",
    export_materials="NONE", export_normals=False, export_texcoords=False, export_animations=False,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
    export_draco_position_quantization=14,
)
