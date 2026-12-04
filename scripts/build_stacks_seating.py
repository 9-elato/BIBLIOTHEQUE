"""Blender-authored library seating. Dimensions share the runtime collision data."""
import bpy, json, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
ROOT=os.path.abspath('.')
def material(name,color,rough=.8):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 return m
wood=material('Oiled walnut',(.20,.12,.065),.48)
fabric=material('Sage woven upholstery',(.22,.31,.24),.94)
linen=material('Warm linen',(.62,.53,.39),.96)
piping=material('Sewn piping',(.39,.43,.31),.9)
def box(name,p,s,mat,r=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(p[0],-p[2],p[1]));o=bpy.context.object;o.name=name;o.dimensions=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 mod=o.modifiers.new('Rounded miniature joinery','BEVEL');mod.width=min(r,min(s)*.48);mod.segments=4
 o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');return o
def line(name,points,mat,r=.007,closed=False):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=1
 sp=c.splines.new('POLY');sp.points.add(len(points)-1)
 for v,p in zip(sp.points,points):v.co=(p[0],-p[2],p[1],1)
 sp.use_cyclic_u=closed;o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
def seam(x,y,z,w,d):
 pts=[];r=min(.09,w/5,d/5)
 for cx,cz,a in [(w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)]:
  for j in range(7):
   t=math.radians(a+j*15);pts.append((x+cx+r*math.cos(t),y,z+cz+r*math.sin(t)))
 line('Continuous stitched welt',pts,piping,closed=True)
def cushion(name,p,s,mat=linen):
 o=box(name,p,s,mat,min(s)*.44)
 seam(p[0],p[1]+s[1]*.2,p[2],s[0]-.035,s[2]-.035)
 return o
def finish(name,before):
 objects=[o for o in bpy.context.scene.objects if o not in before];parent=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(parent)
 for o in objects:
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  if o.type=='CURVE':bpy.ops.object.convert(target='MESH')
  else:
   for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 # Batch by material while retaining a separate reusable furniture root.
 groups=[[o for o in objects if o.type=='MESH' and o.data.materials[0]==mat] for mat in [wood,fabric,linen,piping]]
 for meshes in groups:
  if not meshes:continue
  bpy.ops.object.select_all(action='DESELECT')
  for o in meshes:o.select_set(True)
  bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join();meshes[0].name=name+' '+meshes[0].data.materials[0].name;meshes[0].parent=parent
 bpy.ops.object.select_all(action='DESELECT')
for f in json.load(open(os.path.join(ROOT,'src/stackSeats.json'),encoding='utf-8')):
 before=set(bpy.context.scene.objects);w,d,h=f['w'],f['d'],f['height'];kind=f['kind']
 if kind in ['sofa','window']:
  for x in [-w/2+.16,w/2-.16]:
   for z in [-d/2+.16,d/2-.16]:box('Tapered walnut foot',(x,.13,z),(.12,.26,.12),wood,.025)
  box('Walnut seat frame',(0,h-.25,0),(w,.20,d),wood,.055)
  count=3
  for i in range(count):
   x=(i-1)*(w-.32)/count;cw=(w-.32)/count-.025
   cushion('Plump individual seat',(x,h-.10,.025),(cw,.20,d-.22),fabric)
   cushion('Soft back cushion',(x,h+.23,-d/2+.22),(cw,.57,.27),fabric)
  box('Curved-edge back frame',(0,h+.17,-d/2+.08),(w,.64,.15),wood,.06)
  for side in [-1,1]:
   box('Padded arm',(side*(w/2-.09),h+.10,0),(.18,.38,d-.05),fabric,.08)
   o=cushion('Loose linen lumbar cushion',(side*(w/2-.49),h+.22,-d/2+.45),(.45,.40,.23));o.rotation_euler[1]=side*.13
 elif kind=='floor':
  cushion('Layered floor cushion',(0,h/2,0),(w,h,d))
  box('Leather carry tab',(w/2-.015,h*.5,0),(.035,.035,.20),wood,.014)
 else:
  # A sewn pear-shaped beanbag; the seat centre matches the sitting anchor.
  bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20);o=bpy.context.object;o.name='Relaxed beanbag panels';o.data.materials.append(fabric)
  for v in o.data.vertices:
   x,y,z=v.co;v.co=(x*w*.48,y*d*.48,max(.025,h*.5+z*h*.5+(max(0,y)**2)*.52))
  for p in o.data.polygons:p.use_smooth=True
  for a in [0,math.pi/2,math.pi,3*math.pi/2]:
   pts=[]
   for j in range(25):
    t=-math.pi/2+j*math.pi/24;x=math.cos(t)*math.cos(a);z=math.cos(t)*math.sin(a)
    pts.append((x*w*.481,max(.025,h*.5+math.sin(t)*h*.5+max(0,-z)**2*.52),z*d*.481))
   line('Beanbag panel seam',pts,piping,.005)
 finish(f['id'],before)
before=set(bpy.context.scene.objects)
for x in [-.25,.25]:
 for z in [-.23,.23]:box('Chair walnut leg',(x,.21,z),(.07,.42,.07),wood,.017)
box('Chair seat frame',(0,.405,0),(.65,.07,.62),wood,.026)
cushion('Chair linen seat',(0,.49,0),(.62,.10,.59),fabric)
for x in [-.27,.27]:box('Bent back upright',(x,.72,.25),(.055,.58,.065),wood,.025)
cushion('Upholstered chair back',(0,.83,.245),(.58,.40,.12),fabric)
finish('desk-chair',before)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'assets/blender/stacks_seating.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'public/models/stacks_seating.glb'),export_format='GLB',export_animations=False)
