"""Render side/back views from the exact editable dog scenes for visual review."""
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'outputs/character-cast'
for dog in ['labrador','jindo']:
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/blender/characters'/(dog+'.blend')))
    scene=bpy.context.scene;camera=scene.camera
    root=bpy.data.objects['CHARACTER_ROOT']
    corners=[obj.matrix_world@Vector(corner) for obj in root.children_recursive if obj.type=='MESH' for corner in obj.bound_box]
    bottom=min(v.z for v in corners);top=max(v.z for v in corners);height=top-bottom
    target=Vector((0,0,(top+bottom)/2))
    scene.render.resolution_x=600;scene.render.resolution_y=700;scene.cycles.samples=40
    for name,direction in [('front',(0,-3.2,0)),('side',(3.2,0,0)),('back',(0,3.2,0))]:
        camera.location=target+Vector(direction)*height
        camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(OUT/(dog+'-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
