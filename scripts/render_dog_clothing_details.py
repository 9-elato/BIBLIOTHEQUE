"""Close textile/attachment views from the same editable Blender scenes."""
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'outputs/character-cast'
for dog in ['labrador','jindo']:
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/blender/characters'/(dog+'.blend')))
    scene=bpy.context.scene;camera=scene.camera
    scene.render.resolution_x=760;scene.render.resolution_y=760
    scene.cycles.samples=64;camera.data.ortho_scale=1.86
    target=Vector((0,0,1.24))
    for name,direction in [('cloth-front',(.50,-4,.65)),('cloth-back',(1.4,4,.80))]:
        camera.location=target+Vector(direction)
        camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(OUT/(dog+'-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
