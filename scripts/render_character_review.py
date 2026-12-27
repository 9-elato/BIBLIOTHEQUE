"""Render read-only review views from the current eight editable Blender scenes.

No scene or web model is saved by this script. All studio changes are temporary.
"""
import argparse
import hashlib
import json
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',default='outputs/character-review/2026-12-04')
parser.add_argument('--fit-details',action='store_true',help='Close-ups of glasses supports, ears and continuous belly surfaces')
parser.add_argument('--only',nargs='+')
parser.add_argument('--shot',nargs='+')
parser.add_argument('--inspect',action='store_true')
parser.add_argument('--preview',action='store_true')
parser.add_argument('--resume',action='store_true')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
OUT=ROOT/args.output
OUT.mkdir(parents=True,exist_ok=True)
CAST=[('ghost','여백'),('noa','누아'),('fox','우여'),('saha','사하'),('labrador','라도'),('jindo','시루'),('rabbit','오레'),('oat','오트')]
cycles_preferences=bpy.context.preferences.addons['cycles'].preferences
cycles_preferences.compute_device_type='OPTIX'
cycles_preferences.refresh_devices()
use_gpu=any(d.type=='OPTIX' for d in cycles_preferences.devices)
for device in cycles_preferences.devices:device.use=use_gpu and device.type=='OPTIX'
print('REVIEW_DEVICE '+('OPTIX' if use_gpu else 'CPU'),flush=True)

def bounds(objects):
    bpy.context.view_layer.update()
    corners=[obj.matrix_world@Vector(c) for obj in objects if obj.type=='MESH' for c in obj.bound_box]
    return [min(v[i] for v in corners) for i in range(3)],[max(v[i] for v in corners) for i in range(3)]

def aim(camera,target):
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()

records=[]
for number,(id,name) in enumerate(CAST,1):
    if args.only and id not in args.only:continue
    source=ROOT/'assets/blender/characters'/(id+'.blend')
    bpy.ops.wm.open_mainfile(filepath=str(source))
    scene=bpy.context.scene;root=bpy.data.objects['CHARACTER_ROOT']
    objects=list(root.children_recursive)
    low,high=bounds(objects)
    record={'id':id,'name':name,'number':number,'blend':str(source.relative_to(ROOT)),
            'blendSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'bounds':[low,high],
            'objects':{o.name:bounds([o]) for o in objects if o.type=='MESH'}}
    records.append(record)
    if args.inspect:continue

    # Equal framing height is for shape inspection, not a game-height comparison.
    factor=3.2/(high[2]-low[2]);root.scale*=factor
    root.location.x-=(low[0]+high[0])*.5*factor
    root.location.z-=low[2]*factor
    bpy.context.view_layer.update()
    low,high=bounds(objects);height=high[2]-low[2]
    for obj in list(scene.objects):
        if obj.type in {'LIGHT','CAMERA'}:bpy.data.objects.remove(obj,do_unlink=True)
    scene.world=bpy.data.worlds.new('Review neutral studio')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(1,1,1,1)
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.65
    for label,location,energy,size in [('key',(-4,-5,6),550,4),('fill',(4,-4,3.5),300,4),('rim',(1,4,5),450,3)]:
        bpy.ops.object.light_add(type='AREA',location=location)
        light=bpy.context.object;light.name='REVIEW '+label
        light.data.energy=energy;light.data.shape='DISK';light.data.size=size;aim(light,(0,0,1.6))
    bpy.ops.object.camera_add()
    camera=bpy.context.object;camera.data.type='ORTHO';scene.camera=camera
    scene.render.engine='CYCLES';scene.cycles.samples=20 if args.preview else 48
    scene.cycles.device='GPU' if use_gpu else 'CPU'
    scene.cycles.use_denoising=True;scene.cycles.seed=17
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=0;scene.view_settings.gamma=1

    # Shot definitions are completed after the inspect pass so framing follows
    # actual mesh bounds rather than assumed proportions.
    full_target=(0,(low[1]+high[1])*.5,height*.5)
    shots=[('01-front','정면',full_target,(0,-10,0),height*1.12),
           ('02-side','측면',full_target,(10,0,0),height*1.12),
           ('03-back','후면',full_target,(0,10,0),height*1.12)]
    if id in ['ghost','noa']:
        shots += [('04-face','얼굴 확대',(0,-.15,height*.72),(.6,-10,.3),height*.62),
                  ('05-feature','밑단·천 확대',(0,0,height*.20),(2.5,-10,.8),height*.90),
                  ('06-rear-detail','밑단 안쪽·두께',(0,.10,height*.16),(2,8,-3),height*.95)]
    else:
        head_name='Body_material_3' if id in ['labrador','jindo'] else 'Head • cream cheek mask'
        head=bpy.data.objects.get(head_name)
        if not head:head=bpy.data.objects.get('Pear body')
        hlo,hhi=bounds([head]);head_center=tuple((hlo[i]+hhi[i])*.5 for i in range(3))
        face_target=(head_center[0],hlo[1],head_center[2])
        face_scale=max(hhi[0]-hlo[0],hhi[2]-hlo[2])*1.25
        shots.append(('04-face','얼굴 확대',face_target,(.65,-10,.25),face_scale))
        if id in ['fox','rabbit','oat']:
            eye_objects=[o for o in objects if o.name.startswith(('Eye ','Spectacle rim','Rabbit sunglasses lens'))]
            elo,ehi=bounds(eye_objects)
            target=((elo[0]+ehi[0])*.5,elo[1],(elo[2]+ehi[2])*.5)
            shots.append(('05-feature','안경·눈 확대',target,(.7,-10,.15),max(ehi[0]-elo[0],.65)*1.25))
        elif id=='saha':
            camera_obj=bpy.data.objects['Saha neck camera'];clo,chi=bounds([camera_obj,*camera_obj.children_recursive])
            target=tuple((clo[i]+chi[i])*.5 for i in range(3))
            shots.append(('05-feature','카메라·끈 확대',target,(1,-10,.8),max(chi[0]-clo[0],chi[2]-clo[2])*2.10))
        else:
            torso=bpy.data.objects['Body_material_6'];tlo,thi=bounds([torso])
            target=(0,tlo[1],(tlo[2]+thi[2])*.5)
            shots.append(('05-feature','의상·소품 확대',target,(-1.4,-10,.7),(thi[2]-tlo[2])*1.75))
        if id in ['saha','rabbit','oat']:
            ear_objects=[o for o in objects if o.name.startswith('Sculpted ear')]
            elo,ehi=bounds(ear_objects)
            target=tuple((elo[i]+ehi[i])*.5 for i in range(3))
            shots.append(('06-rear-detail','귀 두께·연결 확대',target,(4,-10,.4),max(ehi[0]-elo[0],(ehi[2]-elo[2])*1.2)*1.27))
        else:
            shots.append(('06-rear-detail','꼬리·뒷면 확대',(0,.20,height*.37),(4,10,.5),height*.74))

    if args.fit_details and id not in ['ghost','noa','saha']:
        if id=='fox':
            target=(0,-.25,2.53*factor)
            shots[4]=('05-feature','안경 · 코받침',target,(5,-10,.2),1.9*factor)
            shots[5]=('06-rear-detail','안경 다리 · 귀 연결',(.65*factor,-.20*factor,2.64*factor),(10,-3,.6),1.65*factor)
        elif id in ['labrador','jindo']:
            ears=[o for o in objects if o.name.startswith(('Siru folded ear','Jindo upright ear','Rado floppy ear'))]
            elo,ehi=bounds(ears)
            target=tuple((elo[i]+ehi[i])*.5 for i in range(3))
            shots[4]=('05-feature','귀 · 머리 연결',target,(3,-10,.5),max(ehi[0]-elo[0],ehi[2]-elo[2])*1.15)
            shots[5]=('06-rear-detail','귀 측면 · 뒷면',target,(10,4,.3),max(ehi[0]-elo[0],ehi[2]-elo[2])*1.0)
        else:
            blo,bhi=bounds([bpy.data.objects['Pear body']])
            target=(0,blo[1]*.65,(blo[2]+bhi[2])*.5)
            shots[4]=('05-feature','몸통 · 배색 밀착',target,(4,-10,.3),(bhi[2]-blo[2])*1.45)
            shots[5]=('06-rear-detail','배 측면 · 연결',target,(10,-2,.1),(bhi[2]-blo[2])*1.45)

    record['shots']=[]
    for shot,label,target,direction,scale in shots:
        if args.shot and shot not in args.shot:continue
        portrait=shot.startswith(('01','02','03'))
        scene.render.resolution_x=(500 if args.preview else 900) if portrait else (600 if args.preview else 1200)
        scene.render.resolution_y=(620 if args.preview else 1120) if portrait else (500 if args.preview else 1000)
        camera.location=Vector(target)+Vector(direction)
        camera.data.ortho_scale=scale;aim(camera,target)
        filename=f'{number:02d}-{id}-{shot}.png'
        scene.render.filepath=str(OUT/filename)
        complete=False
        if args.resume and (OUT/filename).exists():
            data=(OUT/filename).read_bytes()
            complete=(int.from_bytes(data[16:20],'big')==scene.render.resolution_x and
                      int.from_bytes(data[20:24],'big')==scene.render.resolution_y and
                      data[-12:]==bytes.fromhex('0000000049454e44ae426082'))
        if not complete:bpy.ops.render.render(write_still=True)
        record['shots'].append({'shot':shot,'label':label,'file':filename,'camera':list(camera.location),'target':target,'orthoScale':scale})
        print(('REVIEW_REUSED ' if complete else 'REVIEW_SHOT ')+filename,flush=True)

destination=OUT/('inspection.json' if args.inspect else 'render-manifest.json')
if destination.exists() and (args.only or args.shot) and not args.inspect:
    previous=json.loads(destination.read_text(encoding='utf-8'))
    previous_by_id={r['id']:r for r in previous}
    if args.shot:
        for record in records:
            old=previous_by_id.get(record['id'])
            if not old:continue
            shots={s['shot']:s for s in old['shots']}
            shots.update({s['shot']:s for s in record['shots']})
            record['shots']=[shots[k] for k in sorted(shots)]
    updated={r['id'] for r in records}
    records=[r for r in previous if r['id'] not in updated]+records
records.sort(key=lambda r:r['number'])
destination.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
