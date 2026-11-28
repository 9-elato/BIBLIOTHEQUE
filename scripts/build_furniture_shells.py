import bpy,json,os
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.abspath('.')
# Blender-authored reusable furniture shells. Objects retain nominal unit bounds.
for name,radius in [('wood_shell',.035),('soft_cushion',.22)]:
 bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=name
 mod=o.modifiers.new('Rounded furniture edges','BEVEL');mod.width=radius;mod.segments=3
 bpy.ops.object.modifier_apply(modifier=mod.name)
 for poly in o.data.polygons:poly.use_smooth=True
 mod=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL');bpy.ops.object.modifier_apply(modifier=mod.name)
# Export indexed Blender mesh data for synchronous reusable geometry, with no network or Suspense cost.
result={}
for o in bpy.context.scene.objects:
 mesh=o.data;mesh.calc_loop_triangles();vertices=[];normals=[];uv=[]
 for tri in mesh.loop_triangles:
  for loop_id in tri.loops:
   v=mesh.vertices[mesh.loops[loop_id].vertex_index].co;n=mesh.corner_normals[loop_id].vector
   vertices.extend([v.x,v.z,-v.y]);normals.extend([n.x,n.z,-n.y])
   p=mesh.uv_layers.active.data[loop_id].uv if mesh.uv_layers.active else (0,0);uv.extend(p)
 result[o.name]={'position':vertices,'normal':normals,'uv':uv}
os.makedirs(os.path.join(root,'src/generated'),exist_ok=True)
with open(os.path.join(root,'src/generated/furnitureShells.json'),'w') as f:json.dump(result,f,separators=(',',':'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets/blender/furniture_shells.blend'))
