"""Rebuild every attic furnishing and the canvas connector in Blender.
Coordinates in this script are scene-local x/y-up/z; exports include exact bounds.
"""
import bpy, math, json, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.abspath('.')
with open('src/atticRenovation.json') as f: cfg=json.load(f)
objects={}; current=''
def material(name,color,rough=.8,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
wood=material('Oiled walnut',(.24,.14,.075),.6)
linen=material('Warm cream linen',(.75,.68,.54),.98)
plush=material('Warm cream fabric',(.65,.56,.42),1)
blue=material('Blue woven upholstery',(.20,.29,.36),.95)
leather=material('Cognac leather',(.34,.17,.075),.7)
quilt=material('Burgundy quilt',(.25,.08,.13),1)
gold=material('Aged brass',(.48,.32,.12),.32,.7)
dark=material('Charcoal fittings',(.045,.05,.055),.5)
ceramic=material('Ivory ceramic',(.82,.75,.62),.27)
pages=material('Paper',(.72,.66,.53),.94)
canvas=material('Tent cream linen',(.76,.68,.53),1)
def remember(o,name,m):
 o.name=name;o['zone']='tent' if current=='tent' else 'attic';o.data.materials.append(m);objects.setdefault(current,[]).append(o);return o
def box(name,p,s,m,r=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(p[0],-p[2],p[1]));o=remember(bpy.context.object,name,m);o.dimensions=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 bevel=o.modifiers.new('Soft finished edge','BEVEL');bevel.width=r;bevel.segments=3;o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL');return o
def orb(name,p,s,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=(p[0],-p[2],p[1]));o=remember(bpy.context.object,name,m);o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for f in o.data.polygons:f.use_smooth=True
 return o
def rod(name,a,b,r,m):
 a=Vector((a[0],-a[2],a[1]));b=Vector((b[0],-b[2],b[1]));d=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=d.length,location=(a+b)/2);o=remember(bpy.context.object,name,m);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
def line(name,pts,r,m,closed=False):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2
 s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for v,p in zip(s.points,pts):v.co=(p[0],-p[2],p[1],1)
 s.use_cyclic_u=closed;o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return remember(o,name,m)
def cloth(name,x,z,w,d,y,m,fold=.025):
 nx,nz=40,32;v=[];f=[]
 for j in range(nz+1):
  for i in range(nx+1):
   u=i/nx;t=j/nz;h=y+fold*math.sin(u*math.pi*10)*math.sin(t*math.pi)+fold*.3*math.sin(t*math.pi*8)
   v.append((x+(u-.5)*w,-z-(t-.5)*d,h))
   if i<nx and j<nz:
    k=j*(nx+1)+i;f.append((k,k+1,k+nx+2,k+nx+1))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],[tuple(reversed(face)) for face in f]);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);remember(o,name,m)
 for p in mesh.polygons:p.use_smooth=True
 mod=o.modifiers.new('Padded textile thickness','SOLIDIFY');mod.thickness=.05
 return o
def book(name,x,y,z,w=.22,h=.42,d=.28):
 box(name+' cover',(x,y+h/2,z),(w,h,d),blue,.008);box(name+' pages',(x,y+h/2,z+.006),(w-.025,h-.03,d-.012),pages,.004)
def lamp(x,y,z):
 rod('Lamp weighted base',(x,y,z),(x,y+.045,z),.16,gold)
 rod('Lamp stem',(x,y+.04,z),(x,y+.45,z),.023,gold)
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.23,radius2=.12,depth=.29,location=(x,-z,y+.50));remember(bpy.context.object,'Pleated lamp shade',linen)
 for i in range(24):
  a=i*math.tau/24;rod('Lamp shade seam',(x+math.cos(a)*.12,y+.645,z+math.sin(a)*.12),(x+math.cos(a)*.23,y+.355,z+math.sin(a)*.23),.004,linen)
def cup(x,y,z):
 # Hollow lathed ceramic vessel, rounded lip and attached loop handle.
 n=32;v=[];f=[]
 profile=[(.075,0),(.09,.025),(.095,.18),(.082,.18),(.077,.03),(0,.03)]
 for r,h in profile:
  for i in range(n):a=i*math.tau/n;v.append((x+r*math.cos(a),-z-r*math.sin(a),y+h))
 for row in range(len(profile)-1):
  for i in range(n):j=(i+1)%n;f.append((row*n+i,row*n+j,(row+1)*n+j,(row+1)*n+i))
 mesh=bpy.data.meshes.new('Hollow mug');mesh.from_pydata(v,[],f);mesh.update();o=bpy.data.objects.new('Hollow ceramic mug',mesh);bpy.context.collection.objects.link(o);remember(o,o.name,ceramic)
 line('Mug handle',[(x+.10+.055*math.cos(t*math.tau/32),y+.095+.065*math.sin(t*math.tau/32),z) for t in range(33)],.012,ceramic)

current='daybed'
box('Daybed carved walnut base',(-1.95,.43,0),(2.74,.43,3.02),wood,.10)
box('Daybed linen mattress',(-1.95,.80,0),(2.68,.35,2.93),linen,.15)
box('Daybed padded headboard',(-3.24,1.05,0),(.25,1.08,3.02),linen,.10)
for z in [-1.40,1.40]:box('Daybed end rail',(-1.95,.89,z),(2.68,.62,.22),wood,.09)
# Quilt contact plane stays at 1.20m to preserve measured avatar support profiles.
box('Daybed padded duvet',(-1.95,1.095,-.43),(2.63,.19,1.96),quilt,.09)
cloth('Daybed duvet stitching',-1.95,-.43,2.51,1.84,1.194,quilt,.003)
for x,z in [(-2.8,1.02),(-1.8,1.02)]:
 box('Indented linen cushion',(x,1.09,z),(.76,.26,.46),linen,.12)
 line('Cushion sewn welt',[(x+math.cos(i*math.tau/48)*.33,1.14,z+math.sin(i*math.tau/48)*.18) for i in range(49)],.007,linen)
current='attic-bedside'
box('Bedside pedestal',(-2.6,.39,-2.4),(.63,.78,.63),wood,.06)
box('Bedside rimmed tray',(-2.6,.80,-2.4),(.69,.06,.69),wood,.045)
cup(-2.72,.83,-2.47);lamp(-2.45,.83,-2.3)
for idx,(x,z,m) in enumerate([(.45,-3.35,blue),(2.7,-3.3,leather)]):
 current='attic-'+str(idx)
 orb('Sculpted lounge chair',(x,.28,z),(.73,.27,.62),m)
 orb('Soft seat pad',(x,.48,z+.06),(.59,.14,.46),m)
 orb('Chair curved back',(x,.69,z-.34),(.68,.46,.20),m)
 for a in [-1,1]:orb('Rounded chair arm',(x+a*.60,.49,z),(.14,.27,.56),m)
 line('Chair seam',[(x+math.cos(i*math.tau/48)*.61,.45,z+math.sin(i*math.tau/48)*.48) for i in range(49)],.008,linen)
current='attic-shelves'
box('Bookcase back',(-.3,1.35,-6.05),(3.05,2.7,.10),wood)
for x in [-1.82,1.22]:box('Bookcase stile',(x,1.35,-5.72),(.10,2.7,.72),wood)
for y in [.14,.76,1.38,2,2.66]:
 box('Bookcase shelf',(-.3,y,-5.72),(3.05,.09,.72),wood)
 if y<2.6:
  for i in range(10):book('Shelf volume',-1.60+i*.28,y+.05,-5.64,h=.40+(i%3)*.045)
current='attic-cabinet'
box('Archive cabinet',(2.72,.62,-5.4),(1.75,1.24,.80),wood,.055)
for x in [2.28,3.16]:
 box('Cabinet inset door',(x,.64,-4.987),(.78,1.02,.035),wood,.02)
 rod('Cabinet pull',(x,.68,-4.96),(x,.68,-4.90),.035,gold)
lamp(2.24,1.24,-5.47)
for i in range(3):book('Cabinet folio',2.72+i*.20,1.24,-5.55,w=.16,h=.35,d=.25)
cup(3.22,1.24,-5.12)
current='attic-telescope'
x,z=-1.65,4.55
for i in range(3):
 a=i*math.tau/3;rod('Telescope tripod',(x,1.25,z),(x+math.sin(a)*.48,.05,z+math.cos(a)*.48),.032,gold)
rod('Telescope mount',(x,1.20,z),(x,1.56,z),.09,dark)
rod('Telescope brass tube',(x-.33,1.90,z),(x+.25,1.45,z),.18,gold)
rod('Telescope objective rim',(x-.36,1.925,z),(x-.31,1.885,z),.195,dark)
rod('Telescope eyepiece',(x+.25,1.45,z),(x+.40,1.33,z),.05,dark)
current='attic-rugs'
box('Cream reading rug',(.40,.065,-1.3),(5.5,.09,5.9),plush,.12)
box('Telescope rug',(-2.3,.065,4.35),(2.5,.09,2.7),plush,.12)
current='attic-wall-fittings'
for x,z in [(3.87,4.15),(-3.87,-5.6)]:
 box('Wall sconce plate',(x,2.15,z),(.10,.38,.20),wood)
 orb('Wall sconce opal',(x+(-.13 if x>0 else .13),2.15,z),(.13,.19,.13),ceramic)
box('Chalkboard walnut surround',(-3.75,2.8,-3.7),(.15,2.23,3.02),wood,.025)
current='attic-projector'
projector=box('Projector body',(-.9,4.2,-.4),(.50,.22,.35),linen,.035)
projector.rotation_euler[1]=-math.atan2(2.2,3.1)
rod('Projector suspension',(-.9,4.34,-.4),(-.9,8.65,-.4),.017,gold)
rod('Projector lens',(-.70,4.342,-.4),(-.59,4.42,-.4),.055,dark)
current='attic-desk'
box('Slim writing console',(3.56,.60,.8),(.52,1.2,3.2),wood,.04)
box('Writing pad',(3.50,1.216,.8),(.38,.025,.64),pages,.01)
rod('Writing pen',(3.4,1.24,.64),(3.56,1.24,.96),.012,dark)
cup(3.52,1.2,1.50)
current='tent'
w=cfg['tentHalfWidth'];start=cfg['tentStart'];end=cfg['tentEnd'];eave=cfg['tentEave'];ridge=cfg['tentRidge']
for side in [-1,1]:
 # Side canvas encloses the connector; only the gathered end doors remain open.
 v=[];f=[];ny,nz=16,36
 for j in range(nz+1):
  t=j/nz
  for i in range(ny+1):
   u=i/ny;v.append((side*(w+.035*math.sin(math.pi*u)*math.sin(t*math.pi*6)),-start-(end-start)*t,.04+(eave-.04)*u))
   if i<ny and j<nz:
    k=j*(ny+1)+i;f.append((k,k+1,k+ny+2,k+ny+1))
 mesh=bpy.data.meshes.new('Canvas side');mesh.from_pydata(v,[],f);mesh.update();o=bpy.data.objects.new('Canvas side',mesh);bpy.context.collection.objects.link(o);remember(o,o.name,canvas)
 for p in mesh.polygons:p.use_smooth=True
 mod=o.modifiers.new('Sewn side thickness','SOLIDIFY');mod.thickness=.018
 # Gently sagging canvas panels, ridge above headroom, sides do not block the path.
 nx,nz=22,36;v=[];f=[]
 for j in range(nz+1):
  t=j/nz
  for i in range(nx+1):
   u=i/nx;h=ridge+(eave-ridge)*u-.10*math.sin(math.pi*u)*math.sin(math.pi*t)
   v.append((side*w*u,-start-(end-start)*t,h))
   if i<nx and j<nz:
    k=j*(nx+1)+i;f.append((k,k+1,k+nx+2,k+nx+1))
 mesh=bpy.data.meshes.new('Canvas roof');mesh.from_pydata(v,[],f);mesh.update();o=bpy.data.objects.new('Canvas roof',mesh);bpy.context.collection.objects.link(o);remember(o,o.name,canvas)
 for p in mesh.polygons:p.use_smooth=True
 mod=o.modifiers.new('Two sided sewn canvas','SOLIDIFY');mod.thickness=.018
 for z in [start,end]:
  rod('Tent edge pole',(side*w,.04,z),(side*w,eave,z),.035,wood)
  rod('Tent roof rib',(0,ridge,z),(side*w,eave,z),.025,wood)
  # Gathered door panels leave a 6m opening; sculpted folds rather than flat rectangles.
  for i in range(7):
   x=side*(w-.50+i*.075)
   orb('Tied canvas door fold',(x,eave*.50,z),(.062,eave*.49,.09+.025*math.sin(i)),canvas)
  line('Curtain tie',[(side*(w-.57),1.15,z+.10),(side*(w-.22),1.13,z+.15),(side*(w+.02),1.15,z+.08)],.018,gold)
 rod('Tent eave seam',(side*w,eave,start),(side*w,eave,end),.015,canvas)
rod('Tent ridge',(0,ridge,start),(0,ridge,end),.025,wood)

# Bake each object once, derive semantic collision bounds, batch per material.
for o in list(bpy.context.scene.objects):
 bpy.context.view_layer.objects.active=o;o.select_set(True)
 if o.type=='CURVE':bpy.ops.object.convert(target='MESH')
 for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 o.select_set(False)
# Generated curved surfaces need real UVs for the shared weave and wood materials.
for o in bpy.context.scene.objects:
 if o.type!='MESH' or len(o.data.uv_layers):continue
 uv=o.data.uv_layers.new(name='Surface weave')
 for face in o.data.polygons:
  axis=max(range(3),key=lambda i:abs(face.normal[i]));axes=[i for i in range(3) if i!=axis]
  for li in face.loop_indices:
   v=o.data.vertices[o.data.loops[li].vertex_index].co
   uv.data[li].uv=(v[axes[0]]*.5,v[axes[1]]*.5)
bounds=[]
for name,items in objects.items():
 pts=[o.matrix_world@Vector(v) for o in items for v in o.bound_box]
 bounds.append({'id':name,'rect':[min(v.x for v in pts),max(v.x for v in pts),min(-v.y for v in pts),max(-v.y for v in pts)],'height':[min(v.z for v in pts),max(v.z for v in pts)],'parts':len(items)})
with open('src/generated/atticFurnishingBounds.json','w') as f:json.dump(bounds,f)
for m in list(bpy.data.materials):
 for zone in ['attic','tent']:
  items=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('zone')==zone and o.data.materials[0]==m]
  if not items:continue
  for o in items:o.select_set(True)
  bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join();items[0].name=zone+' '+m.name;bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets/blender/attic_furnishings.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'public/models/attic_furnishings.glb'),export_format='GLB',export_animations=False)
