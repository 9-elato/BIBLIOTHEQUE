"""Fitted accessories and continuous coat markings for the approved cast."""
import math
import bpy
from mathutils import Vector
from dog_sculpt import surface, front_hit


def temple(name, hinge, label, points, radius, finish, metal, parent, helpers):
    """One mirrored sweep per side, from the rim through a pivot to a capped hook."""
    curve, box = helpers['curve'], helpers['box']
    arm = curve(name+label, points, radius, finish, parent)
    arm.data.resolution_u = 6
    arm.data.bevel_resolution = 2
    arm.data.use_fill_caps = True
    controls = arm.data.splines[0].bezier_points
    for i, point in enumerate(controls):
        point.radius = 1.22 if i < 2 else .90 if i < len(points)-3 else 1.04
    controls[-1].radius = .68
    # The metal sleeve is tangent to the arm, with the axis of the pin upright.
    pivot = Vector(points[1])
    direction = Vector(points[2])-Vector(points[0])
    sleeve = box(hinge+label, pivot, (radius*2.55, radius*4.8, radius*3), metal, parent, radius*.82)
    sleeve.rotation_euler.z = -math.atan2(direction.x, direction.y)
    pin = box(hinge+'screw '+label, pivot, (radius, radius, radius*3.35),
              finish, parent, radius*.45)
    for piece in (arm, sleeve, pin):
        piece['avatarRemovable'] = True


def fitted_fox_glasses(root, helpers):
    material, sphere, curve, remove = (helpers[k] for k in ['material', 'sphere', 'curve', 'remove'])
    for obj in list(root.children_recursive):
        if obj.name.startswith(('Bridge', 'Spectacle rim', 'Temple')):
            remove(obj)
    tree = surface(bpy.data.objects['Head • cream cheek mask'])
    walnut = material('Uyeo / walnut spectacle frames', '593927', .56, .22)
    brass = material('Uyeo / satin brass frame hinges', 'B89463', .48, .28)
    pad_material = material('Uyeo / soft nose pads', 'AB8763', .97, .03)

    def rim(side, angle):
        # A rigid level rim with a small horizontal wrap and forward tilt.
        # Both optical centres clear the front of the raised onyx eyes.
        u, v = .323*math.cos(angle), .325*math.sin(angle)
        return (side*(.425+u), -.949+.285*u+.223*v, 2.46+v)

    def wire(name, points, radius, mat=walnut, cyclic=False):
        obj = curve(name, points, radius, mat, root, cyclic=cyclic)
        obj.data.resolution_u = 2 if cyclic else 6
        obj.data.bevel_resolution = 3
        obj['avatarRemovable'] = True

    for side, label in [(-1, 'L'), (1, 'R')]:
        wire('Spectacle rim '+label, [rim(side,i*math.tau/64) for i in range(64)], .024, cyclic=True)
        # Clear the cheek, run horizontally under the ear, curl down behind it.
        points = [rim(side, math.pi/10)]
        points.extend((side*x,y,z) for x,y,z in [
            (.81,-.804,2.565),(.898,-.72,2.58),(1.008,-.535,2.608),
            (1.063,-.276,2.635),(1.081,-.008,2.648),(1.06,.19,2.636),
            (1.031,.301,2.583),(.991,.408,2.451)])
        temple('Temple ', 'Spectacle hinge ', label, points, .022, walnut, brass, root, helpers)
        x, z = side*.112, 2.422
        y = front_hit(tree,x,z,-.86)-.014
        pad = sphere('Spectacle nose pad '+label,(x,y,z),(.027,.022,.048),pad_material,root)
        pad['avatarRemovable'] = True
        wire('Spectacle pad support '+label, [rim(side,math.pi), (side*.085,-.978,2.432), (x,y,z)], .011, brass)
    a,b = rim(-1,math.pi),rim(1,math.pi)
    wire('Bridge',[a,(-.06,a[1]-.014,2.492),(0,a[1]-.019,2.503),(.06,a[1]-.014,2.492),b],.019)
    root['eyewear']='level round walnut frames, saddle pads, brass hinges and hooked temples'


def fitted_rado_glasses(root, body, head, mesh, helpers):
    material, curve = helpers['material'], helpers['curve']
    frame = material('Rado / charcoal sunglasses frame','242825',.36,.30)
    lens = material('Rado / smoked sunglasses lens','374643',.21,.38)
    metal = material('Rado / satin hinge','AC8958',.41,.31)
    tilt = math.radians(42)
    origin = Vector((0,0,3.323))

    def mount(x,v):
        return origin+Vector((x,.31*abs(x)+math.cos(tilt)*v,math.sin(tilt)*v))
    def ring(side, i, inset=0):
        a = i*math.tau/48
        return mount(side*(.415+(.332-inset)*math.cos(a)),(.211-inset)*math.sin(a))
    # Fit the two rigid lenses as one object to the finished crown. Use a
    # shared translation, so neither the bridge nor the temples can twist.
    samples = [ring(side,i,inset) for side in (-1,1) for i in range(48) for inset in (0,.09,.18)]
    samples.extend(mount(i*.02,0) for i in range(-4,5))
    origin.y = min(front_hit(head,p.x,p.z,0)-p.y for p in samples)-.045
    prefix = 'Rado crown sunglass '
    for side,label in [(-1,'L'),(1,'R')]:
        rim = curve(prefix+'rim '+label,[ring(side,i) for i in range(48)],.027,frame,body,cyclic=True)
        rim.data.resolution_u = 1
        rim.data.bevel_resolution = 2
        pane = mesh(prefix+'lens '+label,[mount(side*.415,0)]+[ring(side,i,.019) for i in range(48)],
                    [(0,i+1,(i+1)%48+1) if side>0 else (0,(i+1)%48+1,i+1) for i in range(48)], [lens])
        rim['avatarRemovable'] = pane['avatarRemovable'] = True
        joint = ring(side,2)
        points = [joint,(side*.796,joint.y+.055,joint.z-.004),(side*.851,joint.y+.158,3.346)]
        points.extend((side*x,y,z) for x,y,z in [
            (.883,-.06,3.331),(.883,.109,3.32),(.871,.242,3.285),
            (.849,.334,3.191),(.834,.393,3.098),(.823,.429,3.042)])
        temple(prefix+'temple ', prefix+'hinge ', label, points, .025, frame, metal, body, helpers)
    bridge = curve(prefix+'bridge',[ring(-1,24),mount(0,.008),ring(1,24)],.024,frame,body)
    bridge.data.resolution_u = 4
    bridge['avatarRemovable'] = True
    root['crownEyewearFit']='level smoked lenses with paired hinges and ear hooks over the folded pinnae'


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
