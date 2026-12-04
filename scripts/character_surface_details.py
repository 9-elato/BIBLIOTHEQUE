"""Fitted accessories and continuous coat markings for the approved cast."""
import math
import bpy
from mathutils import Vector
from dog_sculpt import surface, front_hit


def fitted_fox_glasses(root, helpers):
    material, sphere, curve, remove = (helpers[k] for k in ['material', 'sphere', 'curve', 'remove'])
    for obj in list(root.children_recursive):
        if obj.name.startswith(('Bridge', 'Spectacle rim', 'Temple')):
            remove(obj)
    head = bpy.data.objects['Head • cream cheek mask']
    tree = surface(head)
    walnut = material('Uyeo / walnut spectacle frames', '63432F', .80, .12)
    brass = material('Uyeo / satin brass frame hinges', 'B89463', .68, .15)
    pad_material = material('Uyeo / soft nose pads', 'AB8763', .97, .03)
    tilt = math.radians(4.5)

    def face(x, z):
        return front_hit(tree, x, z, -.82)

    def rim_point(side, angle):
        x = side*.425 + .323*math.cos(angle)
        z = 2.475 + .327*math.sin(angle) - x*math.tan(tilt)
        return (x, face(x, z)-.044, z)

    def wire(name, points, radius, mat=walnut, cyclic=False):
        obj = curve(name, points, radius, mat, root, cyclic=cyclic)
        # The rims already have 64 controls; reserve extra subdivisions for
        # the sparsely controlled temple bends visible in the close-ups.
        obj.data.resolution_u = 4 if name.startswith('Spectacle rim') else 10
        obj.data.bevel_resolution = 3
        obj['avatarRemovable'] = True
        return obj

    for side, label in [(-1, 'L'), (1, 'R')]:
        wire('Spectacle rim '+label,
             [rim_point(side, i*math.tau/64) for i in range(64)], .022, cyclic=True)
        angle=math.radians(35)
        hinge = Vector(rim_point(side, math.pi-angle if side < 0 else angle))
        # Follow the head's side, then gently hook behind the ear root.
        points = [tuple(hinge), tuple(hinge+Vector((side*.045,.07,.012)))]
        ear_height=2.85-side*.025
        for y, fraction in [(-.50,.32),(-.25,.67),(.02,1.0),(.17,.86),(.24,.30)]:
            z=hinge.z+(ear_height-hinge.z)*fraction
            hit = tree.ray_cast(Vector((side*4, y, z)), Vector((-side, 0, 0)), 8)[0]
            x = hit.x if hit else side*1.02
            points.append((x+side*.021, y, z))
        wire('Temple '+label, points, .020)
        tip=sphere('Temple rounded tip '+label,points[-1],(.020,.020,.020),walnut,root)
        tip['avatarRemovable']=True
        pin = sphere('Spectacle hinge '+label, hinge, (.033, .026, .045), brass, root)
        pin['avatarRemovable'] = True
        screw = sphere('Spectacle hinge screw '+label, hinge+Vector((0,-.024,0)), (.010,.008,.010), walnut, root)
        screw['avatarRemovable'] = True
        # A small pad actually meets the muzzle; the support connects it to
        # the inside of the frame instead of leaving the bridge suspended.
        x=side*.112; z=2.430-x*math.tan(tilt)
        pad=sphere('Spectacle nose pad '+label,(x,face(x,z)-.011,z),(.025,.017,.043),pad_material,root)
        pad['avatarRemovable']=True
        wire('Spectacle pad support '+label,
             [(x,face(x,z)-.024,z),(side*.104,face(side*.104,2.48)-.044,2.48-side*.008)],.009,brass)
    bridge=[]
    for i in range(9):
        x=-.102+.204*i/8
        z=2.475+.042*math.sin(math.pi*i/8)-x*math.tan(tilt)
        bridge.append((x,face(x,z)-.044,z))
    wire('Bridge',bridge,.018)
    root['eyewear']='fitted round walnut glasses; gentle 4.5 degree tilt, nose pads and hooked temples'


def continuous_rabbit_belly(root, beige, fur, cream, helpers):
    # The white source already has one continuous torso. Remove any legacy
    # bib before applying the same continuous-surface rule to both rabbits.
    for name in ['Ivory bib', 'Oat cream tummy']:
        helpers['remove'](bpy.data.objects.get(name))
    body=bpy.data.objects['Pear body']
    body['bellySurface']='continuous torso; no separate plate'
    root['bellySurface']=body['bellySurface']
    if not beige:
        return
    # Bake a continuous oval onto the existing torso UVs. Sampling the field
    # per texel keeps its feathered edge round even on the low-poly web mesh.
    mat=fur.copy();mat.name='Oat / continuous cream belly coat'
    body.data.materials.clear();body.data.materials.append(mat)
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    shader=nodes.get('Principled BSDF');output=nodes.get('Material Output')
    position=nodes.new('ShaderNodeNewGeometry')
    split=nodes.new('ShaderNodeSeparateXYZ');links.new(position.outputs['Position'],split.inputs[0])
    def calc(operation,a,b):
        node=nodes.new('ShaderNodeMath');node.operation=operation
        for index,value in enumerate([a,b]):
            if isinstance(value,(int,float)):node.inputs[index].default_value=value
            else:links.new(value,node.inputs[index])
        return node.outputs[0]
    x=calc('DIVIDE',split.outputs['X'],.56)
    z=calc('DIVIDE',calc('SUBTRACT',split.outputs['Z'],1.04),.69)
    radius=calc('SQRT',calc('ADD',calc('MULTIPLY',x,x),calc('MULTIPLY',z,z)),0)
    ramp=nodes.new('ShaderNodeMapRange');ramp.interpolation_type='SMOOTHERSTEP';ramp.clamp=True
    links.new(radius,ramp.inputs['Value'])
    ramp.inputs['From Min'].default_value=.94;ramp.inputs['From Max'].default_value=1.04
    ramp.inputs['To Min'].default_value=1;ramp.inputs['To Max'].default_value=0
    mask=calc('MULTIPLY',ramp.outputs[0],calc('LESS_THAN',split.outputs['Y'],-.10))
    mix=nodes.new('ShaderNodeMixRGB');links.new(mask,mix.inputs[0])
    mix.inputs[1].default_value=fur.diffuse_color;mix.inputs[2].default_value=cream.diffuse_color
    emission=nodes.new('ShaderNodeEmission');links.new(mix.outputs[0],emission.inputs[0])
    links.new(emission.outputs[0],output.inputs['Surface'])
    image=bpy.data.images.new('Oat continuous belly color',width=1024,height=1024,alpha=False)
    texture=nodes.new('ShaderNodeTexImage');texture.image=image;nodes.active=texture
    bpy.ops.object.select_all(action='DESELECT');body.select_set(True);bpy.context.view_layer.objects.active=body
    scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=1
    scene.render.bake.margin=12;bpy.ops.object.bake(type='EMIT')
    image.pack()
    for node in list(nodes):
        if node not in [shader,output,texture]:nodes.remove(node)
    shader.inputs['Base Color'].default_value=(1,1,1,1)
    links.new(texture.outputs['Color'],shader.inputs['Base Color'])
    links.new(shader.outputs[0],output.inputs['Surface'])
