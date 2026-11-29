import bpy,math,os
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,rough=.8):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;return m
cream=mat('Warm cream fabric',(.86,.79,.65));ink=mat('Embroidered charcoal',(.025,.022,.017));orange=mat('Carrot',(.7,.23,.045));green=mat('Olive knit',(.25,.29,.14));wood=mat('Walnut',(.16,.075,.03));paper=mat('Old paper',(.78,.63,.40));book=mat('Embossed leather',(.24,.11,.04))
def sphere(name,p,s,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=p);o=bpy.context.object;o.name=name;o.scale=s;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def box(name,p,s,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=name;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);b=o.modifiers.new('Soft edges','BEVEL');b.width=.012;b.segments=2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=b.name);return o
def group(name,fn):
 before=set(bpy.context.scene.objects);fn();objects=set(bpy.context.scene.objects)-before;root=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(root)
 for o in objects:o.parent=root
 return root
def ghost():
 n=40;rows=20;v=[]
 for j in range(rows+1):
  t=j/rows;z=.08+t*.76;r=.32*math.sqrt(max(0,1-t*t))*(1+.12*math.cos(t*math.pi));
  for i in range(n):
   a=i*math.tau/n;rr=r*(1+.14*math.cos(a*7)*(1-t));v.append((rr*math.cos(a),rr*math.sin(a),z+.025*math.cos(a*7)*(1-t)**3))
 faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(rows) for i in range(n)];faces.append(tuple(reversed(range(n))))
 mesh=bpy.data.meshes.new('Draped ghost');mesh.from_pydata(v,[],faces);mesh.materials.append(cream);o=bpy.data.objects.new('Draped ghost',mesh);bpy.context.collection.objects.link(o)
 for p in mesh.polygons:p.use_smooth=True
 for x in [-.085,.085]:sphere('Oval eye',(x,-.225,.62),(.027,.018,.047),ink)
 sphere('Walnut base',(0,0,.035),(.41,.35,.055),wood)
 for x,a in [(-.12,-.18),(.12,.18)]:
  o=box('Leather book',(x,-.3,.32),(.24,.06,.29),book);o.rotation_euler[2]=a
  box('Pages',(x,-.335,.33),(.21,.018,.25),paper)
  sphere('Soft hand',(x*1.75,-.34,.3),(.067,.06,.10),cream)
def snowman():
 sphere('Body',(0,0,.27),(.28,.24,.27),cream);sphere('Head',(0,0,.59),(.21,.19,.18),cream)
 for x in [-.07,.07]:sphere('Eye',(x,-.178,.62),(.023,.017,.027),ink)
 sphere('Carrot',(0,-.24,.58),(.036,.11,.035),orange)
 bpy.ops.mesh.primitive_torus_add(major_radius=.19,minor_radius=.045,major_segments=28,minor_segments=8,location=(0,0,.45));bpy.context.object.data.materials.append(green)
 for x in [-.14,-.10,-.06]:
  box('Knitted scarf',(x,-.22,.31),(.035,.038,.25),green)
  for z in [.22,.26,.30,.34,.38]:sphere('Knit stitch',(x,-.244,z),(.015,.009,.02),green)
def melt():
 n=48;v=[(0,0,.035)]+[(.36*(1+.12*math.sin(i*math.tau/n*5))*math.cos(i*math.tau/n),.25*(1+.12*math.sin(i*math.tau/n*5))*math.sin(i*math.tau/n),.035) for i in range(n)];faces=[(0,i+1,(i+1)%n+1) for i in range(n)];m=bpy.data.meshes.new('Puddle');m.from_pydata(v,[],faces);m.materials.append(cream);o=bpy.data.objects.new('Melted puddle',m);bpy.context.collection.objects.link(o);mod=o.modifiers.new('Thickness','SOLIDIFY');mod.thickness=.04
 sphere('Head',(0,.09,.11),(.14,.12,.12),cream)
 for x in [-.05,.05]:sphere('Eye',(x,-.01,.16),(.015,.015,.018),ink)
 sphere('Carrot',(0,-.08,.14),(.025,.09,.025),orange)
 for y in [-.10,-.19]:sphere('Button',(0,y,.06),(.02,.02,.012),ink)
group('ReadingGhost',ghost);group('ScarfSnowman',snowman);group('MeltedMagnet',melt)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('assets/blender/cafe_reference_goods.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/models/cafe_reference_goods.glb'),export_format='GLB',export_yup=True)
