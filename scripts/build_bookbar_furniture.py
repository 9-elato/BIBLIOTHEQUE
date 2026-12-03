import bpy, os, math, json
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.abspath('.')
with open(os.path.join(root,'src/bookBarFurniture.json')) as f: layout=json.load(f)
def mat(name,color,rough=.8,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
fabric=mat('Burgundy velvet',(.19,.035,.065),.96);edge=mat('Sewn piping',(.29,.075,.11));wood=mat('Oiled walnut',(.19,.105,.045),.55);gold=mat('Aged brass',(.4,.28,.1),.35,.65);pillow=mat('Warm linen',(.46,.36,.22))
def box(name,p,s,m,r=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(p[0],-p[2],p[1]));o=bpy.context.object;o.name=name;o.dimensions=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if r>.01:
  mod=o.modifiers.new('Soft finished edges','BEVEL');mod.width=r;mod.segments=3 if r>.06 else 1
  o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
 return o
def seam(x,y,z,w,d):
 curve=bpy.data.curves.new('Cushion welt','CURVE');curve.dimensions='3D';curve.bevel_depth=.008;curve.bevel_resolution=1
 spline=curve.splines.new('POLY');pts=[];r=.09
 for cx,cz,start in [(w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)]:
  for i in range(7):
   a=math.radians(start+i*15);pts.append((x+cx+r*math.cos(a),-(z+cz+r*math.sin(a)),y,1))
 spline.points.add(len(pts)-1)
 for p,v in zip(spline.points,pts):p.co=v
 spline.use_cyclic_u=True;o=bpy.data.objects.new('Tailored cushion seam',curve);bpy.context.collection.objects.link(o);o.data.materials.append(edge)

cream=mat('Cream stone',(.62,.50,.37),.65)
black=mat('Blackened bar',(.028,.025,.024),.55)
pages=mat('Book pages',(.62,.56,.44),.95)
for side in [-1,1]:
 z=side*layout['sofaZ']
 box('Sofa plinth',(10.5625,.23,z),(2.325,.44,1.1),wood)
 for x in [9.97,11.14]:
  box('Soft seat',(x,.56,z),(1.15,.44,1.1),fabric,.12);seam(x,.70,z,1.07,1.03)
  box('Loose pillow',(x,.98,side*(layout['sofaZ']+.15)),(.7,.65,.26),pillow,.10)
 box('Sofa back',(10.815,.91,side*layout['sofaBackZ']),(3.03,1,.5),fabric,.12)
box('East sofa base',(layout['eastSofaX'],.23,0),(1.05,.44,layout['sofaLength']),wood)
for z in [-2,-1,0,1,2]:
 box('East cushion',(layout['eastSofaX'],.56,z),(1.05,.44,.98),fabric,.12);seam(layout['eastSofaX'],.7,z,.98,.92)
box('East sofa back',(layout['eastBackX'],.91,0),(.50,1,layout['sofaLength']),fabric,.12)
box('Stone coffee table',(layout['tableX'],.5,0),(layout['tableWidth'],.12,layout['tableDepth']),cream,.05)
box('Table pedestal',(layout['tableX'],.24,0),(.6,.48,.4),wood)
# Wall shelves with solid books; user records remain separate live assets.
for east in [False,True]:
 w=9.2 if east else 6
 def point(x,y,z):return (14.6-z,y,x) if east else (11.2-x,y,4.6-z)
 def size(x,y,z):return (z,y,x) if east else (x,y,z)
 box('Shelf backing',point(0,1.6,-.24),size(w,3.2,.12),wood)
 for x in [-w/2+i*w/4 for i in range(5)]:box('Shelf stile',point(x,1.6,0),size(.09,3.2,.6),wood,.012)
 for y in [.18,.9,1.62,2.34,3.08]:
  box('Shelf board',point(0,y,0),size(w,.1,.62),wood,.012)
  if y<3:
   for i in range(int(w/.24)):
    x=-w/2+.15+i*.24;h=.44+(i%3)*.06
    box('Book cover',point(x,y+.28,.02),size(.17,h,.28),fabric if i%3==0 else wood,.006)
    box('Book page block',point(x,y+.28,.022),size(.13,h-.03,.285),pages,.003)
box('Bar cabinet',(11.2,.56,-4.425),(6,1.12,.95),black,.035)
box('Bar stone top',(11.2,1.15,-4.425),(6,.1,.95),cream,.025)
for x in [8.5,9.65,10.8,11.95,13.1,13.9]:box('Cabinet bead',(x,.63,-3.94),(.025,.86,.015),gold,.003)
for y in [2,2.95]:
 box('Bar shelf',(11.2,y,-4.77),(5.7,.09,.26),wood,.012)
 box('Brass shelf light',(11.2,y-.055,-4.7),(5.4,.015,.035),gold,.003)
 for i in range(6):
  box('Tea caddy',(8.85+i*.87,y+.19,-4.76),(.19,.27,.19),cream if i%2 else black,.035)
box('Coffee machine',(13.15,1.43,-4.4),(.65,.5,.48),black,.045)
box('Drip tray',(13.15,1.25,-4.08),(.62,.05,.23),gold,.015)
for x in [12.96,13.3]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.08,depth=.16,location=(x,4.10,1.36));o=bpy.context.object;o.name='Ceramic cup';o.data.materials.append(cream)
box('Menu frame',(10.3,1.38,-4.05),(.65,.36,.06),black,.015)
# Bake modifiers and join by material: detail without one draw call per seam/foot.
for o in list(bpy.context.scene.objects):
 bpy.context.view_layer.objects.active=o;o.select_set(True)
 if o.type=='CURVE':bpy.ops.object.convert(target='MESH')
 else:
  for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 o.select_set(False)
bounds=[]
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 corners=[o.matrix_world @ Vector(v) for v in o.bound_box]
 bounds.append({'name':o.name,'rect':[min(v.x for v in corners),max(v.x for v in corners),min(-v.y for v in corners),max(-v.y for v in corners)],'height':[min(v.z for v in corners),max(v.z for v in corners)]})
with open(os.path.join(root,'src/generated/bookbarBounds.json'),'w') as f:json.dump(bounds,f)
for material in [fabric,edge,wood,gold,pillow,cream,black,pages]:
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==material]
 if not objs:continue
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();objs[0].name='Book bar '+material.name;bpy.ops.object.select_all(action='DESELECT')
os.makedirs(os.path.join(root,'assets/blender'),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets/blender/bookbar_furniture.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'public/models/bookbar_furniture.glb'),export_format='GLB',export_animations=False)
