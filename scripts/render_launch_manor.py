"""Render the existing estate asset for the lightweight, pre-WebGL title shell."""
import bpy, os, math
from mathutils import Vector

root=os.path.abspath('.')
bpy.ops.wm.open_mainfile(filepath=os.path.join(root,'assets/blender/manor_estate.blend'))
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.use_denoising=True
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
if not scene.world: scene.world=bpy.data.worlds.new('Launch evening')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.19,.25,.32,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.5
for mat in bpy.data.materials:
 if 'glass' in mat.name.lower():
  mat.use_nodes=True
  bsdf=mat.node_tree.nodes.get('Principled BSDF')
  if bsdf:
   bsdf.inputs['Base Color'].default_value=(.54,.34,.12,1)
   bsdf.inputs['Emission Color'].default_value=(1,.49,.14,1)
   bsdf.inputs['Emission Strength'].default_value=.7
def area(name,location,power,color,size,target):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=color;data.shape='DISK';data.size=size
 obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj);obj.location=location
 obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
area('Evening sky',(-25,-30,45),65000,(.72,.8,1),45,(0,0,6))
area('Warm entrance',(5,-24,18),22000,(1,.71,.43),28,(0,0,4))
bpy.ops.mesh.primitive_plane_add(size=700,location=(0,0,-.12))
ground=bpy.context.object;ground.name='Title ground'
mat=bpy.data.materials.new('Title moss');mat.diffuse_color=(.11,.15,.12,1);ground.data.materials.append(mat)
camera=bpy.data.cameras.new('Title camera');obj=bpy.data.objects.new('Title camera',camera);scene.collection.objects.link(obj)
obj.location=(5,-84,24);target=Vector((0,1,8));obj.rotation_euler=(target-obj.location).to_track_quat('-Z','Y').to_euler();camera.lens=39;scene.camera=obj
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG'
scene.render.filepath=os.path.join(root,'outputs/launch-manor.png')
os.makedirs(os.path.dirname(scene.render.filepath),exist_ok=True)
bpy.ops.render.render(write_still=True)
