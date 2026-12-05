"""Render the actual exported Three.js pose meshes as a comparison sheet."""
import bpy,json,sys,math
from pathlib import Path
from mathutils import Vector,Matrix

args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0]);output=Path(args[1]).resolve()
manifest=json.loads((folder/'manifest.json').read_text(encoding='utf-8'))
characters=list(dict.fromkeys(row['character'] for row in manifest['results']))
actions=list(dict.fromkeys(row['action'] for row in manifest['results']))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
if '--gpu' in args:
    preferences=bpy.context.preferences.addons['cycles'].preferences
    preferences.compute_device_type='OPTIX';preferences.refresh_devices()
    gpu=any(device.type=='OPTIX' for device in preferences.devices)
    for device in preferences.devices:device.use=gpu and device.type=='OPTIX'
    scene.cycles.device='GPU' if gpu else 'CPU'
scene.render.resolution_x=360*len(actions);scene.render.resolution_y=400*len(characters);scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Audit world');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.78,.8,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.75
nodes=scene.world.node_tree.nodes;links=scene.world.node_tree.links
camera_bg=nodes.new('ShaderNodeBackground');camera_bg.inputs[0].default_value=(.045,.058,.078,1)
light_path=nodes.new('ShaderNodeLightPath');mix=nodes.new('ShaderNodeMixShader')
links.new(light_path.outputs['Is Camera Ray'],mix.inputs[0]);links.new(nodes['Background'].outputs[0],mix.inputs[1]);links.new(camera_bg.outputs[0],mix.inputs[2]);links.new(mix.outputs[0],nodes['World Output'].inputs[0])
materials={}
def material(values):
    opacity=values.get('opacity',1);specular=values.get('specularIntensity',1)
    key=tuple(values['color'])+(values['roughness'],values['metalness'],opacity,specular,bool(values.get('vertexColors')))
    if key not in materials:
        mat=bpy.data.materials.new('Audit material');mat.diffuse_color=(*values['color'],1);mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF');shader.inputs['Base Color'].default_value=mat.diffuse_color
        shader.inputs['Roughness'].default_value=values['roughness'];shader.inputs['Metallic'].default_value=values['metalness'];shader.inputs['Specular IOR Level'].default_value=.5*specular
        if values.get('vertexColors'):
            color=mat.node_tree.nodes.new('ShaderNodeVertexColor');color.layer_name='Audit color'
            multiply=mat.node_tree.nodes.new('ShaderNodeMixRGB');multiply.blend_type='MULTIPLY';multiply.inputs[0].default_value=1;multiply.inputs[1].default_value=mat.diffuse_color
            mat.node_tree.links.new(color.outputs['Color'],multiply.inputs[2]);mat.node_tree.links.new(multiply.outputs['Color'],shader.inputs['Base Color'])
        if opacity<1:
            transparent=mat.node_tree.nodes.new('ShaderNodeBsdfTransparent');mix=mat.node_tree.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=opacity
            mat.node_tree.links.new(transparent.outputs[0],mix.inputs[1]);mat.node_tree.links.new(shader.outputs[0],mix.inputs[2]);mat.node_tree.links.new(mix.outputs[0],mat.node_tree.nodes['Material Output'].inputs[0])
        materials[key]=mat
    return materials[key]
fontpath=Path('C:/Windows/Fonts/malgun.ttf');font=bpy.data.fonts.load(str(fontpath)) if fontpath.exists() else None
ink=material({'color':[.85,.9,.96],'roughness':1,'metalness':0})
def label(text,x,z,size=.15):
    curve=bpy.data.curves.new('Label','FONT');curve.body=text;curve.size=size;curve.align_x='CENTER';curve.align_y='CENTER'
    if font:curve.font=font
    obj=bpy.data.objects.new(text,curve);scene.collection.objects.link(obj);obj.location=(x,-1.6,z);obj.rotation_euler=(math.pi/2,0,0);obj.data.materials.append(ink)
action_labels={'standing':'서기','sitting':'앉기','lying':'눕기','leaning':'기대기','popcorn':'왼손 팝콘','cola':'오른손 콜라','leaning-cola':'기대어 콜라','carry':'양손 책 들기'}
char_labels={'ghost':'유령','fox':'여우','labrador':'래브라도','rabbit':'토끼','jindo':'진도'}
view=Matrix.Rotation(math.radians(10),4,'X')@Matrix.Rotation(math.radians(-24),4,'Z')
for row in manifest['results']:
    data=json.loads((folder/row['file']).read_text(encoding='utf-8'))
    actor=[];allpoints=[]
    for item in data['meshes']:
        a=item['matrixWorld'];transform=Matrix([[a[c*4+r] for c in range(4)] for r in range(4)])
        vertices=[]
        for k in range(0,len(item['position']),3):
            v=transform@Vector(item['position'][k:k+3]);v=view@Vector((v.x,-v.z,v.y));vertices.append(tuple(v))
        allpoints.extend(vertices);indices=item['index'] or list(range(len(vertices)))
        mesh=bpy.data.meshes.new(item['name']);mesh.from_pydata(vertices,[],[indices[k:k+3] for k in range(0,len(indices),3)]);mesh.update()
        obj=bpy.data.objects.new(item['name'],mesh);scene.collection.objects.link(obj);obj.data.materials.append(material(item['material']));actor.append(obj)
        if item.get('color'):
            colors=mesh.color_attributes.new(name='Audit color',type='FLOAT_COLOR',domain='POINT');stride=len(item['color'])//len(vertices)
            for i in range(len(vertices)):
                values=item['color'][i*stride:(i+1)*stride];colors.data[i].color=(*values[:3],values[3] if stride==4 else 1)
        for poly in mesh.polygons:poly.use_smooth=True
        if item.get('normal'):
            nm=transform.to_3x3().inverted().transposed();normals=[]
            for k in range(0,len(item['normal']),3):
                n=(nm@Vector(item['normal'][k:k+3])).normalized();n=view.to_3x3()@Vector((n.x,-n.z,n.y));normals.append(tuple(n.normalized()))
            mesh.normals_split_custom_set_from_vertices(normals)
    lo=Vector(tuple(min(p[k] for p in allpoints) for k in range(3)));hi=Vector(tuple(max(p[k] for p in allpoints) for k in range(3)))
    col=actions.index(row['action']);r=characters.index(row['character']);x=(col-(len(actions)-1)/2)*2.55;z=((len(characters)-1)/2-r)*2.65
    for obj in actor:obj.location=(x-(lo.x+hi.x)/2,0,z-lo.z-.95)
    if col==0:label(char_labels[row['character']],x-1.2,z,.18)
for i,action in enumerate(actions):label(action_labels.get(action,action),(i-(len(actions)-1)/2)*2.55,len(characters)*1.325-.25,.20)
label('실제 사이트 모델과 동작 코드 · 의상 변형 점검 · 가구·재질 맵 제외',0,-len(characters)*1.325-.15,.16)
bpy.ops.object.light_add(type='AREA',location=(-8,-10,13));bpy.context.object.data.energy=1800;bpy.context.object.data.size=12
bpy.ops.object.light_add(type='AREA',location=(8,-8,6));bpy.context.object.data.energy=1000;bpy.context.object.data.size=12
bpy.ops.object.camera_add(location=(0,-40,0));camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,0))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=2.55*len(actions)+1.95;scene.camera=camera
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(output);output.parent.mkdir(parents=True,exist_ok=True);bpy.ops.render.render(write_still=True)
