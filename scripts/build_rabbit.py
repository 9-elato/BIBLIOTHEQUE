"""Derive the rabbit librarian from the project's fox model and export code.

Run from any directory with Blender 4.3+:
  blender --background --factory-startup --disable-autoexec --python scripts/build_rabbit.py
  ... -- --preview                         # smaller, faster review renders
  ... -- --no-render                       # rebuild only the BLEND and GLB

The fox's animation node names and interaction scale are retained.
The reference revision has full cheeks, padded ears and short plush fibres.
White fibres use unlit materials to avoid dark stubble; the face has a mild pout.
Slim opaque black sunglasses sit low enough to reveal the narrowed upper eyes.
All outputs stay inside this repository; the source fox is read-only.
"""
import argparse
import bisect
import hashlib
import json
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

SCRIPT = Path(globals().get('__file__', '')).resolve()
ROOT = SCRIPT.parents[1] if SCRIPT.is_file() else Path(bpy.data.filepath).resolve().parents[2]
SOURCE = ROOT / 'public/models/fox_librarian.glb'
OUTPUT = ROOT / 'outputs/rabbit-librarian'
BLEND = ROOT / 'assets/blender/rabbit_librarian.blend'
GLB = ROOT / 'public/models/rabbit_librarian.glb'
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--preview', action='store_true')
args.add_argument('--no-render', action='store_true')
args.add_argument('--views', nargs='+', choices=['portrait', 'front', 'back'], default=['portrait', 'front', 'back'])
options = args.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
OUTPUT.mkdir(parents=True, exist_ok=True)
BLEND.parent.mkdir(parents=True, exist_ok=True)


def rgba(hx):
    c = [int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c) + (1,)


def material(name, color, roughness=.72, metal=0, nap=False):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgba(color)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    if nap:
        shader.inputs['Sheen Weight'].default_value = .48
        shader.inputs['Sheen Roughness'].default_value = .85
        shader.inputs['Specular IOR Level'].default_value = .22
        noise = mat.node_tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 115
        noise.inputs['Detail'].default_value = 3
        bump = mat.node_tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .10
        bump.inputs['Distance'].default_value = .009
        mat.node_tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        mat.node_tree.links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return mat


def unlit_fibres(name, color):
    """RGB-to-surface is Blender's glTF KHR_materials_unlit node pattern."""
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgba(color)
    mat.use_nodes = True
    mat.node_tree.nodes.clear()
    rgb = mat.node_tree.nodes.new('ShaderNodeRGB')
    rgb.name = 'Fibre color'
    rgb.outputs[0].default_value = mat.diffuse_color
    output = mat.node_tree.nodes.new('ShaderNodeOutputMaterial')
    mat.node_tree.links.new(rgb.outputs[0], output.inputs['Surface'])
    return mat


def smooth(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def sphere(name, location, scale, mat, parent=None, segments=40, rings=28):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    obj.parent = parent or rabbit
    return smooth(obj)


def curve(name, points, radius, mat, parent=None):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.resolution_u = 10
    data.bevel_depth = radius
    data.bevel_resolution = 3
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    for point, xyz in zip(spline.bezier_points, points):
        point.co = xyz
        point.handle_left_type = point.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent or rabbit
    return obj


def mesh(name, vertices, faces, mat, parent=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent or rabbit
    return smooth(obj)


def bounds(objects):
    bpy.context.view_layer.update()
    coords = [obj.matrix_world @ Vector(v) for obj in objects if obj.type == 'MESH' for v in obj.bound_box]
    return (Vector(tuple(min(v[k] for v in coords) for k in range(3))),
            Vector(tuple(max(v[k] for v in coords) for k in range(3))))


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SOURCE))
# The fox GLB contains a second, inactive default-cube scene. Only use its
# default character scene, exactly as Three.js GLTFLoader does.
source_scene = next(s for s in bpy.data.scenes if any(o.name == 'Pear body' for o in s.objects))
bpy.context.window.scene = source_scene
source_scene.name = 'Rabbit Librarian'
source_objects = [o for o in bpy.context.view_layer.objects if o.type == 'MESH' and o.name != 'Cube']
low, high = bounds(source_objects)
reference_height = high.z - low.z
for other_scene in list(bpy.data.scenes):
    if other_scene != source_scene:
        bpy.data.scenes.remove(other_scene)
for obj in source_objects:
    world = obj.matrix_world.copy()
    obj.parent = None
    obj.matrix_world = world
for obj in list(bpy.data.objects):
    if obj not in source_objects:
        bpy.data.objects.remove(obj, do_unlink=True)

rabbit = bpy.data.objects.new('RABBIT_ROOT', None)
source_scene.collection.objects.link(rabbit)
rabbit['avatarReferenceHeight'] = reference_height
rabbit['sourceModel'] = 'fox_librarian.glb'
rabbit['description'] = 'White plush rabbit with full cheeks, padded ears, a small tail and narrowed eyes peeking above slim black sunglasses.'
rabbit['designRevision'] = 'white-plush-sunglasses-v4'
rabbit['expression'] = 'mild pout'
rabbit['eyewear'] = 'slim opaque black sunglasses worn low to reveal the upper eyes'
for obj in source_objects:
    world = obj.matrix_world.copy()
    obj.parent = rabbit
    obj.matrix_world = world

fur = material('Rabbit / white fur', 'FFFFFF', .91, nap=True)
ivory = material('Rabbit / white tail', 'FFFFFF', .92, nap=True)
inner = material('Rabbit / rose inner ear', 'DDB4B1', .91, nap=True)
pink = material('Rabbit / rose nose', 'AE7975', .51)
mouth_mat = material('Rabbit / cocoa smile', '644C46', .7)
fibre_mat = unlit_fibres('Rabbit / white plush fibres', 'FFFFFF')
inner_fibre_mat = unlit_fibres('Rabbit / rose velvet fibres', 'E7C6C4')
for obj in source_objects:
    if obj.type != 'MESH':
        continue
    for i, old in enumerate(obj.data.materials):
        if old.name in {'Apricot coat', 'Chestnut tips'}:
            obj.data.materials[i] = fur
        elif old.name in {'Warm ivory', 'Pearl inner ear'}:
            obj.data.materials[i] = ivory

# Replace the triangular cheek outline, brush tail, pointed ears and muzzle.
for obj in list(rabbit.children_recursive):
    if obj.name.startswith(('Head ', 'Plume ', 'Sculpted ear ', 'Mouth ', 'Smile corner', 'Spectacle rim ', 'Temple ')) or obj.name in {'Nose', 'Bridge', 'Ivory bib'}:
        bpy.data.objects.remove(obj, do_unlink=True)

# A continuous rounded head: swell the lower sides into cheeks, with a subtle
# integrated muzzle instead of two separate white spheres on the face.
head = sphere('Head • cream cheek mask', (0, 0, 2.47), (1.10, .99, .96), fur, segments=64, rings=48)
for vert in head.data.vertices:
    p = vert.co
    x, y, z = p
    p.x *= 1 + .09 * math.exp(-((z + .27) / .55) ** 2)
    if y < 0:
        p.y *= 1 + .075 * math.exp(-((z + .25) / .40) ** 2) * abs(x)
        p.y -= .10 * math.exp(-(x / .50) ** 2 - ((z + .28) / .34) ** 2) * (-y) ** 3
    if z < -.55:
        p.z = -.55 + (z + .55) * .86
head.data.update()

body = bpy.data.objects['Pear body']
body.scale.x *= 1.22
body.scale.y *= 1.30
for side, label in [(-1, 'L'), (1, 'R')]:
    arm = bpy.data.objects['Relaxed forepaw ' + label]
    for vert in arm.data.vertices:
        vert.co.x = side * .79 + (vert.co.x - side * .6183) * 1.13
        vert.co.y = (vert.co.y + .10) * 1.14 - .17
    arm.data.update()
    foot = bpy.data.objects['Boot ' + label]
    for vert in foot.data.vertices:
        vert.co.x = side * .39 + (vert.co.x - side * .34) * 1.13
        vert.co.y = -.115 + (vert.co.y + .115) * 1.13
    foot.data.update()
    eye = bpy.data.objects['Eye ' + label]
    eye.location = (side * .45, -.955, 2.50)
    eye.scale = (.185, .120, .195)
    # A softly lowered inner upper lid suggests a small pout; retain the full
    # rounded lower eye instead of adding severe dark eyebrows.
    for vert in eye.data.vertices:
        ceiling = .63 + side * .14 * vert.co.x
        if vert.co.z > ceiling:
            vert.co.z = ceiling + (vert.co.z - ceiling) * .28
    eye.rotation_euler.y = -side * math.radians(3)
    eye.data.update()
nose = sphere('Nose', (0, -1.074, 2.265), (.09, .060, .064), pink)
# A soft inverted triangle, with rounded edges inherited from the sphere.
for vert in nose.data.vertices:
    vert.co.x *= .77 + .23 * vert.co.z
curve('Mouth • small smile', [(-.15, -1.025, 2.095), (-.08, -1.035, 2.126),
                            (0, -1.042, 2.14), (.08, -1.035, 2.126), (.15, -1.025, 2.095)], .009, mouth_mat)
curve('Rabbit philtrum', [(0, -1.102, 2.235), (0, -1.073, 2.18), (0, -1.042, 2.14)], .008, mouth_mat)


# Slim, softly squared sunglasses sit low on the nose. The opaque black
# lenses cover the lower eyes while the mildly narrowed upper eyes peek above.
frames = material('Rabbit / black frames', '050507', .44)
lenses = material('Rabbit / black sunglasses lenses', '050507', .32)
lens_shader = lenses.node_tree.nodes.get('Principled BSDF')
lens_shader.inputs['Specular IOR Level'].default_value = .18


def glasses_depth(x):
    return -1.155 + .075 * (abs(x) / .85) ** 2


for side, label in [(-1, 'L'), (1, 'R')]:
    contour = []
    for i in range(64):
        angle = math.tau * i / 64
        c, s = math.cos(angle), math.sin(angle)
        x = side * .45 + .325 * math.copysign(abs(c) ** .72, c)
        z = 2.43 + .10 * math.copysign(abs(s) ** .82, s)
        contour.append((x, glasses_depth(x), z))
    rim = curve('Rabbit sunglasses frame ' + label, contour[::4], .023, frames)
    rim.data.splines[0].use_cyclic_u = True
    rim.data.resolution_u = 3
    rim.data.bevel_resolution = 2
    center = (side * .45, glasses_depth(side * .45) + .006, 2.43)
    lens = mesh('Rabbit sunglasses lens ' + label, [center, *contour],
                [(0, i + 1, (i + 1) % len(contour) + 1) for i in range(len(contour))], lenses)
    lens['rabbitSunglassLens'] = True
    lens.visible_shadow = False
    temple = curve('Rabbit sunglasses temple ' + label,
                  [(side * .78, glasses_depth(.78), 2.46),
                   (side * .94, -.87, 2.50), (side * 1.07, -.43, 2.53),
                   (side * 1.04, -.12, 2.46)], .021, frames)
    for part in [rim, lens, temple]:
        part['rabbitEyewear'] = True
bridge = curve('Rabbit sunglasses bridge',
               [(-.12, -1.155, 2.46), (0, -1.19, 2.49), (.12, -1.155, 2.46)], .023, frames)
bridge['rabbitEyewear'] = True


def ear_shape(t, side):
    length = 1.64 if side < 0 else 1.56
    x = side * (.22 * t + .025 * math.sin(math.pi * t))
    y = -.11 * t ** 4 if side < 0 else -.19 * t ** 5
    return Vector((x, y, length * t)), .375 * math.sin(math.pi * t) ** .48, .25 * math.sin(math.pi * t) ** .50


def ear_front(x, t, width, depth):
    # The inner surface sits in a shallow dish inside a substantial padded rim.
    scoop = .065 * math.sin(math.pi * t) * math.exp(-(x / (width * .72)) ** 4)
    return -depth * math.sqrt(max(0, 1 - (x / width) ** 2)) + scoop


def make_ear(side, label):
    rows, sides = 56, 40
    vertices = [tuple(ear_shape(0, side)[0])]
    for j in range(1, rows):
        t = .5 - .5 * math.cos(math.pi * j / rows)
        center, width, depth = ear_shape(t, side)
        for i in range(sides):
            angle = 2 * math.pi * i / sides
            x = width * math.cos(angle)
            y = ear_front(x, t, width, depth) if math.sin(angle) < 0 else depth * math.sin(angle)
            vertices.append(tuple(center + Vector((x, y, 0))))
    end = len(vertices)
    vertices.append(tuple(ear_shape(1, side)[0]))
    faces = [(0, 1 + (i + 1) % sides, 1 + i) for i in range(sides)]
    for j in range(rows - 2):
        for i in range(sides):
            a = 1 + j * sides + i
            b = 1 + j * sides + (i + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.extend((end, end - sides + i, end - sides + (i + 1) % sides) for i in range(sides))
    ear = mesh('Sculpted ear ' + label, vertices, faces, fur)
    ear.location = (side * .56, .035, 3.02)
    # Conforming inset: no floating oval, and it follows the ear when animated.
    vertices, faces = [], []
    steps, across = 32, 12
    for j in range(steps + 1):
        t = .15 + .73 * j / steps
        center, width, depth = ear_shape(t, side)
        inset_width = .218 * max(.0001, math.sin(math.pi * j / steps)) ** .50
        for i in range(across + 1):
            x = inset_width * (2 * i / across - 1)
            y = ear_front(x, t, width, depth) - .004
            vertices.append(tuple(center + Vector((x, y, 0))))
            if j < steps and i < across:
                a = j * (across + 1) + i
                faces.append((a, a + 1, a + across + 2, a + across + 1))
    inset = mesh('Rabbit inner ear ' + label, vertices, faces, inner, parent=ear)
    inset.location = (0, 0, 0)


make_ear(-1, 'L')
make_ear(1, 'R')
tail = sphere('Rabbit tail', (0, .83, .74), (.305, .295, .305), ivory, segments=40, rings=28)
for vert in tail.data.vertices:
    p = vert.co
    # Very shallow lobes keep the cotton tail rounded in silhouette.
    p *= 1 + .018 * math.sin(9 * p.x + 2 * p.z) * math.sin(8 * p.y - p.z)


def add_plush(obj, count, length, seed, strand_material=None):
    """Two tapered mesh blades per fibre; exported to GLB and bound to its limb.

    No particle-only render trick: the same short coat is present in the site.
    Area sampling avoids pole clumps, and normals match the supporting skin.
    """
    rng = random.Random(seed)
    bpy.context.view_layer.update()
    transform = obj.matrix_world.copy()
    inverse = transform.inverted()
    normal_matrix = transform.to_3x3().inverted().transposed()
    obj.data.update()
    obj.data.calc_loop_triangles()
    triangles, cumulative = [], []
    area_sum = 0
    for triangle in obj.data.loop_triangles:
        indices = triangle.vertices
        points = [transform @ obj.data.vertices[i].co for i in indices]
        area = (points[1] - points[0]).cross(points[2] - points[0]).length * .5
        if area < 1e-10:
            continue
        normals = [(normal_matrix @ obj.data.vertices[i].normal).normalized() for i in indices]
        triangles.append((points, normals))
        area_sum += area
        cumulative.append(area_sum)
    vertices, faces, custom_normals = [], [], []
    for _ in range(count):
        points, normals = triangles[bisect.bisect_left(cumulative, rng.random() * area_sum)]
        u, v = math.sqrt(rng.random()), rng.random()
        weights = (1 - u, u * (1 - v), u * v)
        point = sum((p * w for p, w in zip(points, weights)), Vector())
        normal = sum((n * w for n, w in zip(normals, weights)), Vector()).normalized()
        if point.z < .095:
            continue
        if obj == head and point.y < -.65:
            if any(((point.x - x) / .222) ** 2 + ((point.z - 2.50) / .232) ** 2 < 1 for x in [-.45, .45]):
                continue
            if (point.x / .23) ** 2 + ((point.z - 2.20) / .18) ** 2 < 1:
                continue
        # Avoid growing ivory fibres across the pink inlay.
        if obj.name.startswith('Sculpted ear'):
            local = inverse @ point
            t = local.z / (1.64 if seed == 21 else 1.56)
            center, width, depth = ear_shape(max(.00001, min(.99999, t)), -1 if seed == 21 else 1)
            if .16 < t < .87 and local.y < center.y and abs(local.x - center.x) < .215 * math.sin(math.pi * (t - .15) / .73) ** .5:
                continue
        tangent = normal.cross(Vector((0, 0, 1)))
        if tangent.length < .01:
            tangent = normal.cross(Vector((0, 1, 0)))
        tangent.normalize()
        bitangent = normal.cross(tangent).normalized()
        angle = rng.random() * math.tau
        across = tangent * math.cos(angle) + bitangent * math.sin(angle)
        other = normal.cross(across).normalized()
        size = length * (.60 + .80 * rng.random())
        root_point = point - normal * .001
        # Lay short fibres along the coat instead of projecting like whiskers.
        groom = Vector((point.x * .7, 0, point.z - 2.25)) if obj == head else Vector((0, 0, -1))
        if obj.name.startswith('Sculpted ear'):
            groom = Vector((0, 0, 1))
        groom -= normal * groom.dot(normal)
        groom = groom.normalized() if groom.length > .01 else bitangent
        tip = point + normal * (size * .48) + groom * (size * .72)
        half_width = .0011 + rng.random() * .0008
        start = len(vertices)
        for p in [root_point - across * half_width, root_point + across * half_width,
                  root_point - other * half_width, root_point + other * half_width, tip]:
            vertices.append(tuple(inverse @ p))
            custom_normals.append(tuple((transform.to_3x3().transposed() @ normal).normalized()))
        faces.extend([(start, start + 1, start + 4), (start + 2, start + 3, start + 4)])
    coat = mesh('Plush fibres / ' + obj.name, vertices, faces, strand_material or fibre_mat, parent=obj)
    coat.data.normals_split_custom_set_from_vertices(custom_normals)
    # Tiny blade shadows read as dark stubble; the skin supplies the soft shadow.
    coat.visible_shadow = False
    coat.visible_diffuse = False
    coat.visible_glossy = False
    coat['rabbitFur'] = True
    coat['rabbitWhiteFur'] = strand_material is None
    coat['strandCount'] = len(faces) // 2
    return coat


add_plush(head, 30000, .027, 11)
add_plush(body, 12000, .028, 12)
for side, label, seed in [(-1, 'L', 21), (1, 'R', 22)]:
    add_plush(bpy.data.objects['Sculpted ear ' + label], 4800, .025, seed)
    add_plush(bpy.data.objects['Rabbit inner ear ' + label], 900, .010, seed + 40, inner_fibre_mat)
    add_plush(bpy.data.objects['Relaxed forepaw ' + label], 2000, .024, seed + 10)
    add_plush(bpy.data.objects['Boot ' + label], 1700, .021, seed + 20)
add_plush(tail, 1800, .031, 51)

# Mesh export follows scripts/export_fox.py: only character geometry, no stage.
# Convert smile curves so the same animation/accessory node exists in the GLB.
for obj in list(rabbit.children_recursive):
    if obj.type == 'CURVE':
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.convert(target='MESH')
bpy.ops.object.select_all(action='DESELECT')
for obj in [rabbit, *rabbit.children_recursive]:
    obj.select_set(True)
bpy.context.view_layer.objects.active = rabbit
bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True,
                          export_apply=True, export_animations=False, export_extras=True)

# The web renderer shows unlit white directly. AgX compresses scene-linear 1.0
# to gray, so compensate only the studio shader after exporting pure white.
# Fibres are excluded from diffuse/glossy rays; this adds no scene illumination.
fibre_mat.node_tree.nodes['Fibre color'].outputs[0].default_value = (3.2, 3.2, 3.2, 1)
inner_fibre_mat.node_tree.nodes['Fibre color'].outputs[0].default_value = tuple(v * 1.7 for v in rgba('E7C6C4')[:3]) + (1,)

# A simple studio makes the actual modeled silhouette and materials readable.
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24 if options.preview else 96
scene.cycles.use_denoising = True
scene.cycles.seed = 7
scene.render.resolution_x = 640 if options.preview else 1200
scene.render.resolution_y = 800 if options.preview else 1500
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'
scene.world = bpy.data.worlds.new('Rabbit / sage studio')
scene.world.use_nodes = True
background = scene.world.node_tree.nodes.get('Background')
background.inputs['Color'].default_value = (1, 1, 1, 1)
background.inputs['Strength'].default_value = 1.0
stage = material('Studio / muted sage', '91A9A0', .94)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, low.z - .005))
floor = bpy.context.object
floor.name = 'STUDIO / floor'
floor.data.materials.append(stage)


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def area(name, location, power, size, color, target=(0, 0, 2.1)):
    bpy.ops.object.light_add(type='AREA', location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.energy = power
    obj.data.shape = 'DISK'
    obj.data.size = size
    obj.data.color = rgba(color)[:3]
    aim(obj, target)


area('STUDIO / key softbox', (-4.5, -6, 8), 780, 5, 'FFFFFF')
area('STUDIO / soft fill', (4, -3, 5), 430, 4, 'FFFFFF')
area('STUDIO / rim', (1.5, 4, 6.5), 880, 3.5, 'FFFFFF')
bpy.ops.object.camera_add(location=(5.4, -12, 5.4))
camera = bpy.context.object
camera.name = 'CAMERA / rabbit portrait'
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 5.65
scene.camera = camera
target = (0, 0, 2.36)
view_config = {'portrait': ('rabbit_black_sunglasses', (5.4, -12, 5.4)),
               'front': ('rabbit_black_sunglasses_front', (0, -14, 4.6)),
               'back': ('rabbit_black_sunglasses_back', (7.8, 10, 5.8))}
views = [view_config[name] for name in options.views]
camera.location = views[0][1]
aim(camera, target)
scene.render.filepath = str(OUTPUT / (views[0][0] + '.png'))
# Keep the generator inside the editable project for reproducibility.
text = bpy.data.texts.new('build_rabbit.py')
text.write((ROOT / 'scripts/build_rabbit.py').read_text(encoding='utf-8'))
bpy.ops.object.select_all(action='DESELECT')
rabbit.select_set(True)
bpy.context.view_layer.objects.active = rabbit
for screen in bpy.data.screens:
    for space in screen.areas:
        if space.type == 'VIEW_3D':
            space.spaces.active.region_3d.view_perspective = 'CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
lo, hi = bounds(rabbit.children_recursive)
manifest = {
    'source': str(SOURCE.relative_to(ROOT)).replace('\\', '/'),
    'source_sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
    'revision': 'white-plush-sunglasses-v4',
    'expression': 'mild pout',
    'eyewear': 'opaque black sunglasses with slim lenses; upper eyes visible above the frame',
    'white_fibre_shading': 'unlit white; no dark procedural grain',
    'blend': str(BLEND.relative_to(ROOT)).replace('\\', '/'),
    'glb': str(GLB.relative_to(ROOT)).replace('\\', '/'),
    'reference_height': reference_height,
    'rabbit_height': hi.z - lo.z,
    'meshes': sum(o.type == 'MESH' for o in rabbit.children_recursive),
    'fur_strands': sum(o.get('strandCount', 0) for o in rabbit.children_recursive),
    'triangles': sum(len(p.vertices) - 2 for o in rabbit.children_recursive if o.type == 'MESH' for p in o.data.polygons),
    'renderer': 'Blender Cycles',
    'samples': scene.cycles.samples,
    'resolution': [scene.render.resolution_x, scene.render.resolution_y],
    'renders': [] if options.no_render else [name + '.png' for name, _ in views],
}
(OUTPUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
if not options.no_render:
    for name, location in views:
        camera.location = location
        aim(camera, target)
        scene.render.filepath = str(OUTPUT / (name + '.png'))
        bpy.ops.render.render(write_still=True)
print('RABBIT_OUTPUT ' + json.dumps(manifest))
