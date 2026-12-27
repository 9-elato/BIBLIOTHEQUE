"""Build the eight approved companions from the original Blender-exported rigs.

blender --background --python scripts/build_character_cast.py -- --preview
The frozen source GLBs make rebuilds idempotent. No generated raster is used as
geometry, and the portraits are rendered from the same meshes exported for web.
"""
import argparse
import hashlib
import json
import math
import shutil
import sys
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector, Matrix

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
SOURCE = ROOT / 'assets/blender/character_sources'
BLENDS = ROOT / 'assets/blender/characters'
OUTPUT = ROOT / 'outputs/character-cast'
PORTRAITS = ROOT / 'public/characters'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--preview', action='store_true')
parser.add_argument('--no-render', action='store_true')
parser.add_argument('--gpu', action='store_true', help='Use an available OptiX device for studio renders')
parser.add_argument('--only', nargs='+')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
for folder in [SOURCE, BLENDS, OUTPUT, PORTRAITS]:
    folder.mkdir(parents=True, exist_ok=True)

CAST = [
    ('ghost', 'Yeobaek', 'ghost_avatar', 'ghost_avatar'),
    ('noa', 'Noa', 'ghost_avatar', 'noa_ghost'),
    ('fox', 'Uyeo', 'fox_librarian', 'fox_librarian'),
    ('saha', 'Saha', 'fox_librarian', 'saha_fennec'),
    ('labrador', 'Rado', 'labrador_arsenal', 'labrador_arsenal'),
    ('jindo', 'Siru', 'labrador_arsenal', 'jindo_ufc'),
    ('rabbit', 'Ore', 'rabbit_librarian', 'rabbit_librarian'),
    ('oat', 'Oat', 'rabbit_librarian', 'oat_rabbit'),
]
for stem in {row[2] for row in CAST}:
    path = SOURCE / (stem + '.glb')
    if not path.exists():
        shutil.copy2(ROOT / 'public/models' / path.name, path)


def rgba(hx):
    values = [int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in values) + (1,)


def material(name, color, roughness=.94, spec=.08):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgba(color)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Specular IOR Level'].default_value = spec
    return mat


def smooth(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def parent_world(obj, parent):
    bpy.context.view_layer.update()
    world = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_world = world
    return obj


def sphere(name, location, scale, mat, parent):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    parent_world(obj, parent)
    return smooth(obj)


def box(name, location, scale, mat, parent, bevel=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    mod = obj.modifiers.new('Soft sewn edges', 'BEVEL')
    mod.width = bevel
    mod.segments = 4
    bpy.ops.object.modifier_apply(modifier=mod.name)
    parent_world(obj, parent)
    return smooth(obj)


def curve(name, points, radius, mat, parent, cyclic=False):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.resolution_u = 10
    data.bevel_depth = radius
    data.bevel_resolution = 4
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    for point, xyz in zip(spline.bezier_points, points):
        point.co = xyz
        point.handle_left_type = point.handle_right_type = 'AUTO'
    spline.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    parent_world(obj, parent)
    return obj


def lettering(name, text, location, size, mat, parent):
    data = bpy.data.curves.new(name, 'FONT')
    data.body = text
    data.align_x = 'CENTER'
    data.align_y = 'CENTER'
    data.size = size
    data.extrude = .003
    data.bevel_depth = .0015
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (math.pi / 2, 0, 0)
    obj.data.materials.append(mat)
    parent_world(obj, parent)
    return obj


def remove(obj):
    if obj:
        for child in list(obj.children_recursive):
            bpy.data.objects.remove(child, do_unlink=True)
        bpy.data.objects.remove(obj, do_unlink=True)


def bounds(objects):
    bpy.context.view_layer.update()
    coords = [obj.matrix_world @ Vector(v) for obj in objects if obj.type == 'MESH' for v in obj.bound_box]
    return (Vector(tuple(min(v[k] for v in coords) for k in range(3))),
            Vector(tuple(max(v[k] for v in coords) for k in range(3))))


def deform_world(obj, transform):
    bpy.context.view_layer.update()
    world, inverse = obj.matrix_world.copy(), obj.matrix_world.inverted()
    for vertex in obj.data.vertices:
        vertex.co = inverse @ transform(world @ vertex.co)
    obj.data.update()


def replace_materials(mapping):
    for obj in list(bpy.context.scene.objects):
        if obj.type != 'MESH':
            continue
        for i, mat in enumerate(obj.data.materials):
            if mat and mat.name in mapping:
                obj.data.materials[i] = mapping[mat.name]


def load_source(stem, label, char):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.import_scene.gltf(filepath=str(SOURCE / (stem + '.glb')))
    scene = next((s for s in bpy.data.scenes if any(o.name == 'Pear body' for o in s.objects)), bpy.context.scene)
    bpy.context.window.scene = scene
    scene.name = label + ' / approved character'
    for other in list(bpy.data.scenes):
        if other != scene:
            bpy.data.scenes.remove(other)
    for obj in list(bpy.data.objects):
        if obj.name == 'Cube' or obj.name not in scene.objects:
            bpy.data.objects.remove(obj, do_unlink=True)
    objects = list(scene.objects)
    low, high = bounds(objects)
    root = bpy.data.objects.new('CHARACTER_ROOT', None)
    scene.collection.objects.link(root)
    root['characterId'] = char
    root['displayName'] = label
    root['designRevision'] = 'eight-companions-v1'
    root['avatarReferenceHeight'] = (3.8635792658 if char in ['rabbit', 'oat', 'fox', 'saha'] else high.z-low.z)
    root['coatFinish'] = 'matte, continuous surface; no individual hair fibres'
    for obj in objects:
        if obj.parent is None:
            parent_world(obj, root)
    return root


def make_ghost(root, black=False):
    sheet = bpy.data.objects['GHOST_OnePiece_Sheet']
    sheet.data.materials.clear()
    sheet.data.materials.append(material('Noa / charcoal cotton' if black else 'Yeobaek / white cotton', '24252B' if black else 'FFFFFF', 1, .04))
    eye_mat = material('Noa / warm ivory eyes' if black else 'Yeobaek / dark eyes', 'FFF2DB' if black else '252121', .9, .1)
    for name in ['GHOST_Eye_L', 'GHOST_Eye_R']:
        eye = bpy.data.objects[name]
        eye.data.materials.clear()
        eye.data.materials.append(eye_mat)


def make_fox(root, fennec=False):
    fur = material('Saha / sand coat' if fennec else 'Uyeo / apricot coat', 'DEC398' if fennec else 'DE873D', .97)
    ivory = material('Saha / cream cheeks' if fennec else 'Uyeo / ivory cheeks', 'F4E8D3' if fennec else 'FFF1D9', .98)
    tips = material('Saha / sand tips' if fennec else 'Uyeo / warm paws', 'C8A77C' if fennec else 'A85B30', .98)
    inner = material('Saha / warm ear inset' if fennec else 'Uyeo / ear inset', 'D1A990' if fennec else 'F2D5B6', .98)
    replace_materials({'Apricot coat':fur, 'Warm ivory':ivory, 'Chestnut tips':tips, 'Pearl inner ear':inner})
    if not fennec:
        from character_surface_details import fitted_fox_glasses
        fitted_fox_glasses(root, globals())
        return
    for obj in list(root.children_recursive):
        if obj.name.startswith(('Bridge', 'Spectacle rim', 'Temple')):
            remove(obj)
    for side, label in [(-1, 'L'), (1, 'R')]:
        ear = bpy.data.objects['Sculpted ear ' + label]
        base = Vector((side * .62, .05, 2.78))
        deform_world(ear, lambda p: base + Vector(((p.x-base.x)*1.28, (p.y-base.y)*1.10, (p.z-base.z)*1.48)))
    # Compact camera and the strap are an attached accessory, with free paws.
    leather = material('Saha / camera leather', '69503B', .94)
    silver = material('Saha / camera brushed silver', 'BFB7A9', .48, .25)
    glass = material('Saha / camera lens', '1C2728', .3, .3)
    accessory = bpy.data.objects.new('Saha neck camera', None)
    bpy.context.collection.objects.link(accessory)
    parent_world(accessory, root)
    for side in [-1, 1]:
        curve('Camera neck strap', [(side*.38, -.24, 1.83), (side*.39, -.54, 1.54), (side*.27, -.76, 1.31)], .035, leather, accessory)
    box('Camera silver housing', (0, -.76, 1.16), (.66, .22, .43), silver, accessory)
    box('Camera leather panel', (0, -.885, 1.14), (.57, .026, .29), leather, accessory, .025)
    sphere('Camera lens rim', (.045, -.935, 1.16), (.18, .075, .18), silver, accessory)
    sphere('Camera lens glass', (.045, -.997, 1.16), (.135, .03, .135), glass, accessory)
    box('Camera viewfinder', (.19, -.89, 1.32), (.13, .03, .065), glass, accessory, .008)
    box('Camera shutter', (-.20, -.75, 1.40), (.10, .11, .045), silver, accessory, .01)
    for obj in [accessory, *accessory.children_recursive]:
        obj['avatarRemovable'] = True


def strip_dog(root):
    remove(bpy.data.objects.get('LabradorFootball'))
    for name in ['Body_material_0', 'Body_material_1', 'Body_material_9', 'Body_material_15']:
        remove(bpy.data.objects.get(name))
    # Only cap lettering lies above the neck. Preserve the jersey's sponsor.
    obj = bpy.data.objects.get('Body_material_2')
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if (obj.matrix_world @ v.co).z > 2.30], context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    # Both empty hands rest naturally; mirror the already relaxed arm.
    left, right = bpy.data.objects['LabradorArmL'], bpy.data.objects['LabradorArmR']
    for child in list(left.children):
        remove(child)
    bpy.context.view_layer.update()
    for child in list(right.children):
        if child.type != 'MESH':
            continue
        clone = child.copy()
        clone.data = child.data.copy()
        clone.name = child.name.replace('ArmR', 'ArmL')
        bpy.context.collection.objects.link(clone)
        clone.parent = left
        clone.matrix_world = Matrix.Identity(4)
        transform = Matrix.Diagonal((-1, 1, 1, 1)) @ child.matrix_world
        clone.data.transform(transform)
        # Reflection changes winding; keep the exterior facing out.
        bm = bmesh.new(); bm.from_mesh(clone.data)
        bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
        bm.to_mesh(clone.data); bm.free()
    root['avatarReferenceDepth'] = 2.513


def make_dog(root, jindo=False):
    strip_dog(root)
    from character_dogs import build_dog
    build_dog(root, jindo, globals())


def make_rabbit(root, beige=False):
    fur=material('Oat / beige matte coat' if beige else 'Ore / white matte coat','CEAC85' if beige else 'FFFFFF',.99,.035)
    cream=material('Oat / cream belly and tail' if beige else 'Ore / white tail','F1E4D1' if beige else 'FFFFFF',.99,.035)
    inner=material('Rabbit / soft rose ear inset','D6ADAB',.99,.03)
    replace_materials({'Rabbit / matte white coat':fur,'Rabbit / matte white tail':cream,'Rabbit / matte rose inner ear':inner})
    eyes=material('Rabbit / quiet black eyes','151311',.84,.09)
    for label in ['L','R']:
        eye=bpy.data.objects['Eye '+label]
        eye.data.materials.clear();eye.data.materials.append(eyes)
    for obj in root.children_recursive:
        if obj.get('rabbitCoat'):
            obj['rabbitWhiteCoat']=not beige and any(mat in {fur,cream} for mat in obj.data.materials)
        if obj.get('rabbitEyewear'):
            obj['avatarRemovable']=True
    from character_surface_details import continuous_rabbit_belly
    continuous_rabbit_belly(root, beige, fur, cream, globals())
    if beige:
        ear=bpy.data.objects['Sculpted ear R']
        # Bend the upper third forward, including the conforming pink inset.
        def bend(p):
            z=max(0,p.z-3.65)
            if not z:return p
            t=(p.z-3.02)/1.56
            original_center=.56+.22*t+.025*math.sin(math.pi*t)
            t0=(3.65-3.02)/1.56
            center0=.56+.22*t0+.025*math.sin(math.pi*t0)
            dx=p.x-original_center
            curvature=2.50
            a=z*curvature
            return Vector((center0+(1-math.cos(a))/curvature+dx*math.cos(a),
                p.y-.07*z,3.65+math.sin(a)/curvature-dx*math.sin(a)))
        for obj in [ear,*ear.children_recursive]:
            if obj.type=='MESH':deform_world(obj,bend)
        root['expression']='mild pout'
        bpy.data.objects['RABBIT_ROOT']['expression']='mild pout'
        return
    remove(bpy.data.objects.get('Mouth • small smile'))
    remove(bpy.data.objects.get('Rabbit philtrum'))
    mouth=material('Ore / quiet mouth','69544E',.95,.02)
    curve('Mouth • small smile',[(-.105,-1.043,2.118),(0,-1.054,2.123),(.105,-1.043,2.118)],.009,mouth,root)
    curve('Rabbit philtrum',[(0,-1.102,2.235),(0,-1.075,2.17),(0,-1.054,2.123)],.007,mouth,root)
    for label in ['L','R']:
        eye=bpy.data.objects['Eye '+label]
        eye.rotation_euler.y=0
    root['expression']='quiet, stoic; small level mouth'
    bpy.data.objects['RABBIT_ROOT']['expression']=root['expression']


def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()


def studio(root,label):
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    if args.gpu:
        preferences=bpy.context.preferences.addons['cycles'].preferences
        preferences.compute_device_type='OPTIX';preferences.refresh_devices()
        available=any(d.type=='OPTIX' for d in preferences.devices)
        for device in preferences.devices:device.use=available and device.type=='OPTIX'
        scene.cycles.device='GPU' if available else 'CPU'
    scene.cycles.samples=24 if args.preview else 64
    scene.cycles.use_denoising=True
    scene.cycles.seed=11
    scene.render.resolution_x=560 if args.preview else 900
    scene.render.resolution_y=640 if args.preview else 1040
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.view_settings.view_transform='AgX'
    scene.world=bpy.data.worlds.new('Neutral soft studio')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(1,1,1,1)
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.8
    low,high=bounds(root.children_recursive)
    height=high.z-low.z
    target=((low.x+high.x)/2,0,(low.z+high.z)/2)
    for name,location,power,size in [('key',(-4,-6,7),600,5),('fill',(4,-3,5),350,4),('rim',(1,4,6),500,4)]:
        bpy.ops.object.light_add(type='AREA',location=location)
        light=bpy.context.object;light.name='STUDIO / '+name
        light.data.energy=power;light.data.shape='DISK';light.data.size=size;aim(light,target)
    bpy.ops.object.camera_add(location=(height*.62,-height*3.2,height*.83))
    camera=bpy.context.object;camera.name='CAMERA / '+label
    camera.data.type='ORTHO';camera.data.ortho_scale=max(height*1.25,(high.x-low.x)*1.30*scene.render.resolution_y/scene.render.resolution_x)
    aim(camera,target);scene.camera=camera
    scene.render.film_transparent=True
    return scene


manifest=[]
for char,label,source,output in CAST:
    if args.only and char not in args.only:continue
    root=load_source(source,label,char)
    if char in ['ghost','noa']:make_ghost(root,char=='noa')
    elif char in ['fox','saha']:make_fox(root,char=='saha')
    elif char=='labrador':
        from rado_retriever import build_retriever
        build_retriever(root,material,remove,rgba)
    elif char=='jindo':
        from siru_puppy import build_siru
        build_siru(root,material,remove,rgba,lettering)
    else:make_rabbit(root,char=='oat')
    for obj in list(root.children_recursive):
        if obj.type in ['CURVE','FONT']:
            bpy.ops.object.select_all(action='DESELECT');obj.select_set(True)
            bpy.context.view_layer.objects.active=obj;bpy.ops.object.convert(target='MESH')
        if char in ['labrador','jindo']:
            from dog_clothing import ensure_cloth_uv
            ensure_cloth_uv(obj)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [root,*root.children_recursive]:obj.select_set(True)
    bpy.context.view_layer.objects.active=root
    glb=ROOT/'public/models'/(output+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,
        export_apply=True,export_animations=False,export_extras=True)
    exported_bytes=glb.read_bytes()
    exported=json.loads(exported_bytes[20:20+int.from_bytes(exported_bytes[12:16],'little')])
    exported_triangles=sum(exported['accessors'][primitive.get('indices',primitive['attributes']['POSITION'])]['count']//3
        for node in exported['nodes'] if 'mesh' in node for primitive in exported['meshes'][node['mesh']]['primitives'])
    scene=studio(root,label)
    scene.render.filepath=str(OUTPUT/(char+'.png'))
    text=bpy.data.texts.new('build_character_cast.py');text.write(Path(__file__).read_text(encoding='utf-8'))
    if char=='labrador':
        for script in ['rado_retriever.py','dog_sculpt.py']:
            text=bpy.data.texts.new(script);text.write((ROOT/'scripts'/script).read_text(encoding='utf-8'))
    if char in ['fox','rabbit','oat']:
        text=bpy.data.texts.new('character_surface_details.py');text.write((ROOT/'scripts/character_surface_details.py').read_text(encoding='utf-8'))
    if char=='jindo':
        for script in ['siru_puppy.py','rado_retriever.py','dog_sculpt.py','dog_clothing.py']:
            text=bpy.data.texts.new(script);text.write((ROOT/'scripts'/script).read_text(encoding='utf-8'))
    bpy.ops.wm.save_as_mainfile(filepath=str(BLENDS/(char+'.blend')))
    lo,hi=bounds(root.children_recursive)
    manifest.append({'id':char,'label':label,'source':str((SOURCE/(source+'.glb')).relative_to(ROOT)),
        'sourceSha256':hashlib.sha256((SOURCE/(source+'.glb')).read_bytes()).hexdigest(),
        'model':str(glb.relative_to(ROOT)),'modelSha256':hashlib.sha256(glb.read_bytes()).hexdigest(),
        'blend':str((BLENDS/(char+'.blend')).relative_to(ROOT)),
        'referenceHeight':root['avatarReferenceHeight'],'height':hi.z-lo.z,
        'triangles':exported_triangles,
        'renderer':'Blender Cycles','expression':root.get('expression','neutral')})
    if not args.no_render:
        bpy.ops.render.render(write_still=True)
        image=bpy.data.images.load(str(OUTPUT/(char+'.png')),check_existing=False)
        image.scale(280,320)
        image.filepath_raw=str(PORTRAITS/(char+'.png'));image.file_format='PNG';image.save()
    print('CHARACTER_DONE '+char,flush=True)
manifest_path=OUTPUT/'manifest.json'
if args.only and manifest_path.exists():
    old=json.loads(manifest_path.read_text(encoding='utf-8'))
    manifest=[v for v in old if v['id'] not in args.only]+manifest
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
