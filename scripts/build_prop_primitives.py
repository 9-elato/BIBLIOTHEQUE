import bpy,json,os,math
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.abspath('.')
bpy.ops.mesh.primitive_cube_add(size=1);bpy.context.object.name='box'
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=1);bpy.context.object.name='sphere'
bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=1,depth=1);bpy.context.object.name='cylinder'
bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,major_radius=1,minor_radius=.25);bpy.context.object.name='torus'
bpy.ops.mesh.primitive_plane_add(size=1);bpy.context.object.name='plane'
bpy.ops.mesh.primitive_circle_add(vertices=24,radius=1,fill_type='TRIFAN');bpy.context.object.name='circle'
verts=[(r*math.cos(i*math.tau/24),r*math.sin(i*math.tau/24),0) for r in [.5,1] for i in range(24)]
faces=[(i,24+i,24+(i+1)%24,(i+1)%24) for i in range(24)]
m=bpy.data.meshes.new('ring');m.from_pydata(verts,[],faces);o=bpy.data.objects.new('ring',m);bpy.context.collection.objects.link(o)

def custom(name,vertices,faces):
 m=bpy.data.meshes.new(name);m.from_pydata([(x,-z,y) for x,y,z in vertices],[],faces);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 for face in m.polygons:face.use_smooth=True
for name,profile in [('turned_foot',[(.10,0),(.14,.04),(.11,.09),(.075,.17),(.12,.23),(.1,.29)]),('stone_basin',[(.06,0),(.29,.03),(.43,.19),(.44,.27),(.40,.29),(.36,.19),(.23,.09),(.06,.07)])]:
 n=24;vertices=[(r*math.sin(i*math.tau/n),y,r*math.cos(i*math.tau/n)) for r,y in profile for i in range(n)]
 faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)];custom(name,vertices,faces)
for name in ['cafe_throw','lounge_blanket','lap_blanket']:
 nx,ny=(14,18) if name=='cafe_throw' else (20,22);vertices=[]
 for j in range(ny+1):
  for i in range(nx+1):
   if name=='cafe_throw':
    u=i/nx;v=.425-j/ny*.85;t=max(0,(u-.45)/.55);p=(.22+min(u,.68)*.75,.94-.62*t*t+.018*math.sin(v*24+u*3),v+.08+.018*math.sin(u*15))
   else:
    x=-.675+i/nx*1.35;y=.75-j/ny*1.5
    if name=='lap_blanket':
     v=(.75-y)/1.5;t=max(0,(v-.48)/.52);edge=(abs(x)/.675)**4;z=-.12-v/.48*.56 if v<.48 else -.68-.14*math.sin(t*math.pi/2);height=.58-.1*(v/.48) if v<.48 else .48-.92*t;p=(x,height-.19*edge+.018*math.sin(x*22+v*4),z+.025*math.sin(x*19)*t)
    else:p=(x,y,.055*math.sin(x*15+y*5)+.035*math.cos(y*20)+.12*math.sin(y*3+x*4))
   vertices.append(p)
 faces=[(j*(nx+1)+i,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1,j*(nx+1)+i+1) for j in range(ny) for i in range(nx)];custom(name,vertices,faces)

for name,segments,rings in [('sphere_low',8,6),('sphere_mid',16,8)]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings,radius=1);bpy.context.object.name=name
bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=1,depth=1);bpy.context.object.name='cylinder_low'
custom_input=os.path.join(root,'outputs/custom-input.json')
custom_data=json.load(open(custom_input)) if os.path.exists(custom_input) else {}
if custom_data:
 for name,data in custom_data.items():
  coords=data['position'];vertices=[coords[i:i+3] for i in range(0,len(coords),3)];custom(name,vertices,[(i,i+1,i+2) for i in range(0,len(vertices),3)])
result={}
for o in bpy.context.scene.objects:
 mesh=o.data;mesh.calc_loop_triangles();position=[];normal=[];uv=[];angles=[]
 for tri in mesh.loop_triangles:
  points=[]
  for lid in tri.loops:
   v=mesh.vertices[mesh.loops[lid].vertex_index].co;n=mesh.polygons[tri.polygon_index].normal
   if o.name not in ['plane','circle','ring','torus'] or o.name in ['sphere','cylinder','box','turned_foot','stone_basin','cafe_throw','lounge_blanket','lap_blanket']:p=(v.x,v.z,-v.y);nn=(n.x,n.z,-n.y)
   else:p=tuple(v);nn=tuple(n)
   angle=(math.atan2(p[0],p[2]) if o.name.startswith('cylinder') else math.atan2(p[2],-p[0]) if o.name.startswith('sphere') else math.atan2(p[1],p[0]))%math.tau
   points.append((p,nn,angle,lid))
  unwrap=max(q[2] for q in points)-min(q[2] for q in points)>math.pi
  for p,n,a,lid in points:
   position.extend(p);normal.extend(custom_data[o.name]['normal'][lid*3:lid*3+3] if o.name in custom_data else n);angles.append(a+math.tau if unwrap and a<math.pi else a)
   if o.name in custom_data and custom_data[o.name]['uv']:uv.extend(custom_data[o.name]['uv'][lid*2:lid*2+2])
   elif mesh.uv_layers.active:uv.extend(mesh.uv_layers.active.data[lid].uv)
   else:uv.extend([p[0]*.5+.5,p[1]*.5+.5])
 # Quantize and index identical corners, retaining UV seams and hard normals.
 packed={'position':[],'normal':[],'uv':[],'angle':[],'index':[]};seen={}
 for i in range(len(angles)):
  a=angles[i] if o.name in ['sphere','sphere_low','sphere_mid','cylinder','cylinder_low','torus','ring','circle'] else 0
  key=tuple(round(v,5) for v in position[i*3:i*3+3]+normal[i*3:i*3+3]+uv[i*2:i*2+2]+[a])
  if key not in seen:
   seen[key]=len(seen);packed['position'].extend(key[:3]);packed['normal'].extend(key[3:6]);packed['uv'].extend(key[6:8]);packed['angle'].append(key[8])
  packed['index'].append(seen[key])
 result[o.name]=packed
with open(os.path.join(root,'src/generated/propPrimitives.json'),'w') as f:json.dump(result,f,separators=(',',':'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets/blender/prop_primitives.blend'))
