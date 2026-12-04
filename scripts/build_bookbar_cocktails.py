"""One design source for the held GLB, counter display and menu product render."""
import bpy, math, json, os
from mathutils import Vector
ROOT=os.path.abspath('.')
DESIGNS=json.load(open(os.path.join(ROOT,'src/bookCocktailDesigns.json'),encoding='utf-8'))
def linear(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def material(name,hex_color,rough=.35,alpha=1,metal=0):
 rgb=tuple(linear(int(hex_color[i:i+2],16)/255) for i in (1,3,5))
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*rgb,alpha)
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=rough;p.inputs['Alpha'].default_value=alpha;p.inputs['Metallic'].default_value=metal
 if alpha<1:m.surface_render_method='DITHERED'
 return m
def lathe(name,profile,mat,wall=0):
 n=48;v=[];f=[]
 for r,y in profile:
  for i in range(n):a=i*math.tau/n;v.append((r*math.cos(a),r*math.sin(a),y))
 for j in range(len(profile)-1):
  for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
 for p in mesh.polygons:p.use_smooth=True
 if wall:mod=o.modifiers.new('Crystal wall thickness','SOLIDIFY');mod.thickness=wall
 return o
def path(name,pts,mat,r=.003):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for p,q in zip(s.points,pts):p.co=(q[0],-q[2],q[1],1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
def sphere(name,p,scale,mat):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,location=(p[0],-p[2],p[1]));o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(mat)
 for face in o.data.polygons:face.use_smooth=True
 return o
def wheel(name,p,r,skin,flesh):
 # A slim half-wheel sits on the far rim, away from the drinking contact.
 for radius,thick,mat in [(r,.009,skin),(r*.84,.010,flesh)]:
  bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=radius,depth=thick,location=(p[0],-p[2],p[1]),rotation=(math.pi/2,0,0));o=bpy.context.object;o.name=name;o.data.materials.append(mat)
 for i in range(7):
  a=i*math.tau/7;path('Citrus membrane',[(p[0],p[1],p[2]+.006),(p[0]+math.cos(a)*r*.78,p[1]+math.sin(a)*r*.78,p[2]+.006)],pith,.0009)

for d in DESIGNS:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 crystal=material('Fine clear crystal','#d6e5df',.12,.22)
 lip=material('Polished crystal lip','#dce9df',.17,.55)
 liquid=material('Liquid '+d['color'],d['color'],.24)
 leaf=material('Fresh herb','#607e44',.7);lemon=material('Lemon peel','#d4b45b',.63);orange=material('Orange peel','#ce8943',.7);pith=material('Citrus pith','#f3dfb2',.8)
 berry=material('Blueberry skin','#474566',.32);lavender=material('Lavender buds','#8f819f',.75);pink=material('Grapefruit flesh','#d79c91',.45)
 lathe('Glass '+d['glass'],d['profile'],crystal,.003)
 lathe('drink-liquid',d['liquid'],liquid)
 path('Rounded drinking rim',[(math.cos(i*math.tau/64)*d['rim'],d['height'],math.sin(i*math.tau/64)*d['rim']) for i in range(65)],lip,.0025)
 h=d['height'];g=d['garnish']
 if g=='lemon-twist':
  path('Fine lemon twist',[(.07+.037*math.cos(i*.16),h+.01+i*.0007,.065+.027*math.sin(i*.16)) for i in range(60)],lemon,.006)
 elif g=='orange-rosemary':
  wheel('Small dried orange',(.054,h+.012,.07),.047,orange,pith)
  path('Rosemary stem',[(-.06,h-.04,.06),(-.08,h+.075,.065)],leaf,.0018)
  for i in range(6):
   for side in [-1,1]:sphere('Rosemary needle',(-.063+side*.011,h-.01+i*.013,.065),(.013,.002,.003),leaf)
 elif g=='blueberry-lavender':
  for x in [-.025,.012,.045]:sphere('Blueberry garnish',(x,h-.018,.06),(.018,.018,.018),berry)
  path('Lavender stem',[(.065,h-.06,.04),(.08,h+.073,.05)],leaf,.0015)
  for i in range(7):sphere('Lavender bud',(.08+(i%2-.5)*.009,h+.012+i*.009,.05),(.006,.008,.006),lavender)
 elif g=='grapefruit-salt':
  wheel('Grapefruit half-wheel',(.045,h+.005,.07),.053,orange,pink)
  for i in range(12):
   a=.12+i*.09;sphere('Sparse salt crystal',(math.cos(a)*d['rim'],h,math.sin(a)*d['rim']),(.002,.002,.002),pith)
 elif g=='cucumber-mint':
  path('Cucumber ribbon',[(.052+.016*math.sin(i*.20),h-.16+i*.005,.035+.012*math.cos(i*.20)) for i in range(42)],leaf,.006)
  for x in [-.035,.0,.028]:sphere('Mint leaf',(x,h+.012,.047),(.025,.005,.013),leaf)
 else:
  wheel('Thin lemon wheel',(.058,h,.08),.041,lemon,pith)
  for i in range(3):sphere('Hibiscus petal',(-.025+i*.017,h-.025,.03),(.018,.003,.009),pink)
 if d['ice']:
  ice=material('Clear rounded ice','#dce7df',.12,.38)
  for i in range(3):
   bpy.ops.mesh.primitive_cube_add(size=.07,location=((i%2-.5)*.06,-.015+(i//2)*.035,h-.07-i*.055));o=bpy.context.object;o.name='Rounded ice cube';o.rotation_euler=(.1,i*.4,.2);o.data.materials.append(ice);m=o.modifiers.new('Ice softened corners','BEVEL');m.width=.008;m.segments=2
 # Bake curves and modifiers before export, retaining clear semantic part names.
 for o in list(bpy.context.scene.objects):
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  if o.type=='CURVE':bpy.ops.object.convert(target='MESH')
  for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 for directory in ['public/models/cocktails','public/menu/cocktails','assets/blender/cocktails']:os.makedirs(os.path.join(ROOT,directory),exist_ok=True)
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'assets/blender/cocktails',d['id']+'.blend'))
 bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'public/models/cocktails',d['id']+'.glb'),export_format='GLB',export_animations=False)
 # Render the same object, not a separately illustrated approximation.
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True;scene.cycles.device='CPU'
 scene.render.resolution_x=512;scene.render.resolution_y=512;scene.render.resolution_percentage=100
 scene.world=bpy.data.worlds.new('Cream studio world');scene.world.color=(.55,.52,.46);scene.view_settings.view_transform='AgX'
 ground=material('Warm cream studio','#f2e7d5',.85)
 bpy.ops.mesh.primitive_plane_add(size=200);bpy.context.object.data.materials.append(ground);bpy.context.object.location.z=-.003
 for p,power,size in [((-.6,-.7,1.3),55,.9),((.7,.1,.8),35,.7)]:
  bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.2))-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add(location=(.72,-1.15,.72));camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,.22))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=.67;scene.camera=camera
 scene.render.image_settings.file_format='PNG';scene.render.filepath=os.path.join(ROOT,'public/menu/cocktails',d['id']+'.png');bpy.ops.render.render(write_still=True)
 print('COCKTAIL_COMPLETE',d['id'],flush=True)
