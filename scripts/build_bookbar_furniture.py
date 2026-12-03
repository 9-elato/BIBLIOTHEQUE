import bpy, os, math, json, bmesh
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
# Continuous C-shaped sofa, open toward the gallery; rounded, upholstered sectors.
def arc(name,rin,rout,a,b,low,high,m):
 n=max(4,round((b-a)*1.2));verts=[];faces=[]
 for y in [low,high]:
  for r in [rin,rout]:
   for i in range(n+1):
    t=math.radians(a+(b-a)*i/n);verts.append((layout['centerX']+r*math.cos(t),-r*math.sin(t),y))
 row=n+1
 for i in range(n):
  faces.extend([(i,i+1,row+i+1,row+i),(2*row+i,3*row+i,3*row+i+1,2*row+i+1),(i,2*row+i,2*row+i+1,i+1),(row+i,row+i+1,3*row+i+1,3*row+i)])
 faces.extend([(0,row,3*row,2*row),(n,2*row+n,3*row+n,row+n)])
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 bevel=o.modifiers.new('Rounded upholstery','BEVEL');bevel.width=.045;bevel.segments=3;o.modifiers.new('Soft normals','WEIGHTED_NORMAL')
 return o
r=layout['radius']
arc('Curved walnut plinth',r-.52,r+.60,-110,110,.12,.37,wood)
arc('Continuous curved back',r+.36,r+.65,-110,110,.50,1.32,fabric)
for i in range(11):
 a=-110+i*20;b=a+20
 arc('Curved cushion %02d'%i,r-.55,r+.38,a+.4,b-.4,.37,.78,fabric)
 arc('Curved inner seam %02d'%i,r-.50,r-.49,a+.65,b-.65,.766,.781,edge)
 arc('Curved outer seam %02d'%i,r+.31,r+.32,a+.65,b-.65,.766,.781,edge)
# A thick raised pile rug and a matching blanket spread underneath the low table.
plush=mat('Burgundy plush rug',(.19,.035,.065),1)
quilt=mat('Burgundy quilt blanket',(.19,.035,.065),1)
box('Deep pile rug',(12.1,.075,0),(7.5,.13,8.5),plush,.16)
# Smooth folded cloth: high under the tabletop, slopes down to soft hems on the rug.
nx,nz=64,56;verts=[];faces=[]
for j in range(nz+1):
 z=-1.7+3.4*j/nz
 for i in range(nx+1):
  x=-1.85+3.7*i/nx;t=max(abs(x)/.84,abs(z)/.50)
  drop=max(0,min(1,(t-1)/1.9));ease=drop*drop*(3-2*drop)
  y=.49*(1-ease)+.18*ease+.018*math.sin(x*15+z*3)*drop+.01*math.sin(z*19)*drop
  verts.append((layout['tableX']+x,-z,y))
  if i<nx and j<nz:
   k=j*(nx+1)+i;faces.append((k,k+1,k+nx+2,k+nx+1))
mesh=bpy.data.meshes.new('Kotatsu blanket folds');mesh.from_pydata(verts,[],[tuple(reversed(face)) for face in faces]);mesh.update();o=bpy.data.objects.new('Kotatsu blanket',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(quilt)
for p in mesh.polygons:p.use_smooth=True
solid=o.modifiers.new('Quilt thickness','SOLIDIFY');solid.thickness=.045
box('Kotatsu walnut top',(layout['tableX'],.52,0),(layout['tableWidth'],.08,layout['tableDepth']),wood,.05)
box('Table pedestal',(layout['tableX'],.24,0),(.6,.48,.4),wood)
# Wall shelves with solid books; user records remain separate live assets.
for east in [False,True]:
 w=11.2 if east else 9
 def point(x,y,z):return (layout['shelfX']-z,y,x) if east else (12.7-x,y,layout['shelfZ']-z)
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
box('Bar cabinet',(12.7,.56,-5.75),(9,1.12,.95),black,.035)
box('Bar stone top',(12.7,1.15,-5.75),(9,.1,.95),cream,.025)
for x in [8.5,9.65,10.8,11.95,13.1,13.9]:box('Cabinet bead',(x,.63,-5.265),(.025,.86,.015),gold,.003)
for y in [2,2.95]:
 box('Bar shelf',(12.7,y,-6.095),(8.7,.09,.26),wood,.012)
 box('Brass shelf light',(12.7,y-.055,-6.025),(8.4,.015,.035),gold,.003)
 for i in range(6):
  box('Tea caddy',(8.85+i*.87,y+.19,-6.085),(.19,.27,.19),cream if i%2 else black,.035)
box('Coffee machine',(13.15,1.43,-5.725),(.65,.5,.48),black,.045)
box('Drip tray',(13.15,1.25,-5.405),(.62,.05,.23),gold,.015)
for x in [12.96,13.3]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.08,depth=.16,location=(x,5.425,1.36));o=bpy.context.object;o.name='Ceramic cup';o.data.materials.append(cream)
box('Menu frame',(10.3,1.38,-5.375),(.65,.36,.06),black,.015)
# Bake modifiers and join by material: detail without one draw call per seam/foot.
for o in list(bpy.context.scene.objects):
 bpy.context.view_layer.objects.active=o;o.select_set(True)
 if o.type=='CURVE':bpy.ops.object.convert(target='MESH')
 else:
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
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 corners=[o.matrix_world @ Vector(v) for v in o.bound_box]
 bounds.append({'name':o.name,'rect':[min(v.x for v in corners),max(v.x for v in corners),min(-v.y for v in corners),max(-v.y for v in corners)],'height':[min(v.z for v in corners),max(v.z for v in corners)]})
with open(os.path.join(root,'src/generated/bookbarBounds.json'),'w') as f:json.dump(bounds,f)
for material in [fabric,edge,wood,gold,pillow,cream,black,pages,plush,quilt]:
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==material]
 if not objs:continue
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();objs[0].name='Book bar '+material.name;bpy.ops.object.select_all(action='DESELECT')
os.makedirs(os.path.join(root,'assets/blender'),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets/blender/bookbar_furniture.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'public/models/bookbar_furniture.glb'),export_format='GLB',export_animations=False)
