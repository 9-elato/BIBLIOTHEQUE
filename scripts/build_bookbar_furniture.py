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
# Raised pile has a shallow bound edge instead of a vertical trip edge.
spec=layout['rug'];left,right,back,front=spec['rect'];nx,nz=50,56;verts=[];faces=[]
for j in range(nz+1):
 z=back+(front-back)*j/nz
 for i in range(nx+1):
  x=left+(right-left)*i/nx;t=max(0,min(1,min(x-left,right-x,z-back,front-z)/spec['edge']))
  y=.002+(spec['height']-.002)*t*t*(3-2*t);verts.append((x,-z,y))
  if i<nx and j<nz:
   k=j*(nx+1)+i;faces.append((k,k+nx+1,k+nx+2,k+1))
mesh=bpy.data.meshes.new('Bound pile rug');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Deep pile rug',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(plush)
for face in mesh.polygons:face.use_smooth=True
solid=o.modifiers.new('Pile backing','SOLIDIFY');solid.thickness=.008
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
solid=o.modifiers.new('Quilt thickness','SOLIDIFY');solid.thickness=.075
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
box('Menu frame',(10.3,1.38,-5.375),(.65,.36,.06),black,.015)
# Bar tools, service details and lamps are authored here, not floating runtime boxes.
def cylinder(name,p,r,h,m,vertices=24):
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=h,location=(p[0],-p[2],p[1]));o=bpy.context.object;o.name=name;o.data.materials.append(m);mod=o.modifiers.new('Turned edge','BEVEL');mod.width=min(.008,h/5);mod.segments=2;return o
def turned(name,p,profile,m):
 n=32;v=[];f=[]
 for r,y in profile:
  for i in range(n):a=i*math.tau/n;v.append((p[0]+r*math.cos(a),-p[2]+r*math.sin(a),p[1]+y))
 for j in range(len(profile)-1):
  for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 for face in mesh.polygons:face.use_smooth=True
 return o
def tube(name,points,m,r=.008):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,q in zip(s.points,points):p.co=(q[0],-q[2],q[1],1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
steel=mat('Brushed bar steel',(.34,.37,.37),.27,.8)
leather=mat('Coaster leather',(.27,.18,.11),.85)
shade=mat('Warm lamp diffuser',(.78,.67,.46),.65)
shade.node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(.55,.28,.08,1)
shade.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.35
for x in [12.96,13.3]:
 turned('Ceramic cup',(x,1.28,-5.425),[(0,0),(.07,.0),(.08,.15),(.071,.15),(.06,.015),(0,.015)],cream)
 tube('Ceramic cup handle',[(x+.072+math.sin(i*math.pi/16)*.045,1.36+math.cos(i*math.pi/16)*.052,-5.425) for i in range(17)],cream,.009)
 cylinder('Coffee surface',(x,1.425,-5.425),.066,.008,wood)
for x in [12.96,13.3]:
 cylinder('Espresso control',(x,1.56,-5.47),.034,.025,gold)
 tube('Espresso spout',[(x,1.44,-5.45),(x,1.40,-5.39)],steel,.012)
box('Menu stand foot',(10.3,1.214,-5.46),(.42,.028,.28),wood,.015)
box('Game card tray',(11.65,1.222,-5.68),(.62,.044,.40),wood,.02)
for i in range(5):
 box('Game card',(11.65+(i-2)*.108,1.253+i*.002,-5.68),(.10,.012,.29),pages,.002)
 cylinder('Card brass emblem',(11.65+(i-2)*.108,1.263+i*.002,-5.68),.018,.003,gold)
box('Bar tool mat',(15.65,1.207,-5.68),(2.10,.014,.64),leather,.012)
turned('Two piece shaker',(15.0,1.215,-5.69),[(0,0),(.09,0),(.105,.30),(.078,.36),(.078,.39),(0,.39)],steel)
cylinder('Shaker cap',(15,1.63,-5.69),.05,.05,gold)
turned('Double jigger',(15.38,1.215,-5.69),[(.07,0),(.024,.11),(.055,.20),(.048,.20),(.019,.11),(.062,.006)],steel)
cylinder('Walnut muddler',(15.68,1.38,-5.80),.023,.33,wood)
box('Tool rest',(15.91,1.23,-5.56),(.50,.04,.17),wood,.015)
tube('Long twisted bar spoon',[(15.70+i*.009,1.26+.004*math.sin(i*2),-5.56) for i in range(40)],steel,.005)
turned('Spoon bowl',(16.06,1.26,-5.56),[(0,0),(.018,.005),(.025,.012)],steel)
cylinder('Strainer disc',(16.39,1.24,-5.70),.075,.012,steel)
tube('Strainer spring',[(16.39+.073*math.cos(i*.16),1.255+.004*math.sin(i*3),-5.70+.073*math.sin(i*.16)) for i in range(41)],steel,.003)
box('Strainer handle',(16.39,1.245,-5.53),(.025,.016,.22),steel,.006)
for i in range(4):box('Folded linen napkin',(14.25,1.22+i*.022,-5.65),(.35,.021,.31),pillow,.012)
for y in [2,2.95]:
 for i in range(6):
  x=8.85+i*.87;cylinder('Caddy lid',(x,y+.34,-6.085),.105,.025,gold)
  box('Caddy inset label',(x,y+.19,-5.982),(.115,.10,.008),pages,.002)
# Side coasters are anchored on the sofa. Their tops match bookBarCoaster().
for x,z,turn in [(layout['centerX'],-r,0),(layout['centerX'],r,math.pi),(layout['centerX']+r,0,-math.pi/2)]:
 cx=x+math.cos(turn)*(-.92)+math.sin(turn)*.10;cz=z-math.sin(turn)*(-.92)+math.cos(turn)*.10
 box('Sofa tray',(cx,.81,cz),(.35,.06,.36),wood,.025)
 cylinder('Leather glass coaster',(cx,.845,cz),.125,.01,leather)
 tube('Coaster stitched edge',[(cx+.115*math.cos(i*math.tau/32),.852,cz+.115*math.sin(i*math.tau/32)) for i in range(33)],gold,.0018)
for x,y,z in [(12.72,.56,0)]:
 cylinder('Reading lantern base',(x,y+.018,z),.12,.036,gold)
 cylinder('Reading lantern stem',(x,y+.12,z),.018,.20,gold)
 turned('Pleated lantern shade',(x,y,z),[(.11,.15),(.09,.39),(.086,.39),(.105,.15)],shade)
 cylinder('Lantern cap',(x,y+.40,z),.055,.018,gold)
box('Wall sconce bracket',(17.83,1.7,-1.9),(.10,.42,.23),gold,.018)
box('Wall sconce shade',(17.72,1.7,-1.9),(.12,.32,.20),shade,.04)
for z in [-2.1,2.1]:
 cylinder('Pendant canopy',(12.3,5.78,z),.09,.05,gold)
 cylinder('Pendant suspension',(12.3,5.10,z),.012,1.36,gold)
 turned('Pendant brass shade',(12.3,0,z),[(.33,4.2),(.17,4.44),(.16,4.44),(.32,4.2)],gold)
 cylinder('Pendant diffuser',(12.3,4.215,z),.25,.02,shade)
# A Blender-authored padded lap pattern; runtime fitting clears each avatar body.
nx,ny=28,22;folds=[];verts=[];faces=[]
for j in range(ny+1):
 for i in range(nx+1):
  u=i/nx;v=j/ny;fold=.012*(1+math.cos(u*math.pi*12))*(.3+.7*v)+.008*math.sin(v*math.pi*8)**2
  folds.append(fold);verts.append(((u-.5)*1.5,-fold,.78-v*.98))
  if i<nx and j<ny:
   k=j*(nx+1)+i;faces.append((k,k+1,k+nx+2,k+nx+1))
pattern=bpy.data.meshes.new('Padded lap pattern');pattern.from_pydata(verts,[],faces);pattern.update();lap=bpy.data.objects.new('Bookbar lap quilt pattern',pattern);bpy.context.collection.objects.link(lap);lap.data.materials.append(quilt)
with open(os.path.join(root,'src/generated/bookbarQuilt.json'),'w') as f:json.dump({'nx':nx,'ny':ny,'thickness':.045,'folds':folds},f)
bpy.ops.object.select_all(action='DESELECT');lap.select_set(True);bpy.context.view_layer.objects.active=lap
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'public/models/bookbar_lap_quilt.glb'),export_format='GLB',use_selection=True)
bpy.data.objects.remove(lap,do_unlink=True)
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
for material in [fabric,edge,wood,gold,pillow,cream,black,pages,plush,quilt,steel,leather,shade]:
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==material]
 if not objs:continue
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();objs[0].name='Book bar '+material.name;bpy.ops.object.select_all(action='DESELECT')
os.makedirs(os.path.join(root,'assets/blender'),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets/blender/bookbar_furniture.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'public/models/bookbar_furniture.glb'),export_format='GLB',export_animations=False)
