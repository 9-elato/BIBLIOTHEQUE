"""Close textile/attachment views from the same editable Blender scenes."""
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'outputs/character-cast'
preferences=bpy.context.preferences.addons['cycles'].preferences
preferences.compute_device_type='OPTIX';preferences.refresh_devices()
gpu=any(device.type=='OPTIX' for device in preferences.devices)
for device in preferences.devices:device.use=gpu and device.type=='OPTIX'
for dog in ['labrador','jindo']:
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/blender/characters'/(dog+'.blend')))
    scene=bpy.context.scene;camera=scene.camera
    scene.render.resolution_x=900;scene.render.resolution_y=900
    scene.cycles.device='GPU' if gpu else 'CPU'
    scene.cycles.samples=48;camera.data.ortho_scale=2.65
    target=Vector((0,0,1.30))
    for name,direction in [('cloth-front',(.80,-4,.90)),('cloth-back',(1.4,4,1.0))]:
        camera.location=target+Vector(direction)
        camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(OUT/(dog+'-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
