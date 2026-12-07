"""Small character-scale vehicles. Metres; forward is -Z in the exported GLB."""
import bpy, math, json
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
PLAN=json.loads((ROOT/'src/transportStation.json').read_text(encoding='utf-8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,rough=.6,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
cream=mat('Warm enamel',(.79,.73,.59),.35);green=mat('Sage enamel',(.12,.23,.18),.36);copper=mat('Terracotta enamel',(.43,.19,.11),.35)
rubber=mat('Matte rubber',(.025,.03,.028),.95);steel=mat('Brushed nickel',(.40,.42,.39),.34,.7);leather=mat('Saddle leather',(.10,.07,.045),.85);wood=mat('Maple deck',(.53,.33,.15),.7)
def pos(p):return Vector((p[0],-p[2],p[1]))
parent=None
def finish(o,name,m):
 o.name=name;o.parent=parent;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def box(name,p,size,m,bevel=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos(p));o=bpy.context.object;o.scale=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 b=o.modifiers.new('Soft edges','BEVEL');b.width=bevel;b.segments=3;bpy.ops.object.modifier_apply(modifier=b.name)
 o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');return finish(o,name,m)
def rod(name,a,b,r,m):
 a,b=pos(a),pos(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return finish(o,name,m)
def wheel(z,r,width,kind):
 global parent
 outer=parent;parent=bpy.data.objects.new('Wheel front' if z<0 else 'Wheel rear',None);bpy.context.collection.objects.link(parent);parent.parent=outer;parent['wheelRadius']=r
 # The axle is X; torus axis is initially Blender Z.
 bpy.ops.mesh.primitive_torus_add(major_radius=r-width/2,minor_radius=width/2,major_segments=32,minor_segments=8,location=pos((0,r,z)),rotation=(0,math.pi/2,0))
 finish(bpy.context.object,kind+' tire',rubber)
 # Fine sidewall bands and valve stems remain within the collision envelope.
 for side in [-1,1]:
  bpy.ops.mesh.primitive_torus_add(major_radius=r-width*.7,minor_radius=.006,major_segments=32,minor_segments=6,location=pos((side*width*.38,r,z)),rotation=(0,math.pi/2,0))
  finish(bpy.context.object,'Tire sidewall bead',steel)
 rod('Valve stem',(.02,r+.16,z),(.02,r+.20,z),.008,brass)
 rod('Axle',(-.13,r,z),(.13,r,z),.045,steel)
 for i in range(12):
  a=math.tau*i/12;rod('Spoke',(0,r,z),(0,r+math.sin(a)*(r-width),z+math.cos(a)*(r-width)),.008,steel)
 centre=pos((0,r,z));parent.location=centre
 for child in parent.children:child.location-=centre
 parent=outer
def root(name):
 global parent
 parent=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(parent)
SPECS=json.loads((ROOT/'src/transportSpecs.json').read_text(encoding='utf-8'))
def pivot(name,p,tag):
 global parent
 outer=parent;o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=outer;o['transportPart']=tag;parent=o
 return outer,o,pos(p)
def close_pivot(info):
 global parent
 outer,o,center=info;o.location=center
 for child in o.children:child.location-=center
 parent=outer
def ball(name,p,size,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1,location=pos(p));o=bpy.context.object;o.scale=(size[0],size[2],size[1]);return finish(o,name,m)
brass=mat('Aged brass',(.45,.31,.11),.38,.7);wicker=mat('Honey rattan',(.51,.34,.17),.85);red=mat('Rear red glass',(.38,.025,.02),.3)
for kind in ['bicycle','motorcycle']:
 root(kind);v=SPECS[kind];motor=kind=='motorcycle';r=v['wheel'];front=v['front'];rear=v['rear'];gx,gy,gz=v['grips'];paint=green if motor else cream
 wheel(rear,r,.17 if motor else .065,kind)
 steering=pivot('Steering assembly',(0,.90,front+.17),'steering')
 wheel(front,r,.17 if motor else .065,kind)
 for x in [-.13,.13]:rod('Front fork',(x,r,front),(x,.98,front+.17),.035 if motor else .022,steel)
 rod('Handle riser',(0,.9,front+.17),(0,gy,gz),.032,steel)
 rod('Swept handlebar',(-v['grips'][0],gy,gz),(v['grips'][0],gy,gz),.025,steel)
 for sign in [-1,1]:
  x=sign*v['grips'][0]
  rod('Brake lever',(x-sign*.06,gy-.035,gz-.045),(x+sign*.06,gy-.035,gz-.07),.009,steel)
  for j in range(5):rod('Grip stitching',(x-sign*.05+sign*j*.025,gy+.032,gz-.012),(x-sign*.05+sign*j*.025,gy+.032,gz+.012),.003,cream)
  rod('Leather grip',(x-sign*.075,gy,gz),(x+sign*.075,gy,gz),.038,leather)
 if motor:
  ball('Round headlamp',(0,1.0,front-.02),(.16,.16,.07),brass);ball('Headlamp lens',(0,1.0,front-.075),(.13,.13,.025),cream)
  for sign in [-1,1]:
   rod('Mirror stalk',(sign*.29,1.08,-.41),(sign*.49,1.31,-.39),.012,steel);ball('Oval mirror',(sign*.49,1.32,-.39),(.085,.06,.018),steel)
  box('Speedometer',(0,1.1,-.48),(.13,.08,.12),rubber,.035)
 else:
  ball('Brass bell',(.23,gy+.045,gz),(.065,.035,.065),brass)
  box('Basket base',(0,.76,front-.015),(.43,.025,.30),wicker,.018)
  for y in [.79,.84,.89,.94]:
   for x in [-.22,.22]:rod('Rattan weave',(x,y,front-.16),(x,y,front+.13),.012,wicker)
   for z in [front-.16,front+.13]:rod('Rattan weave',(-.22,y,z),(.22,y,z),.012,wicker)
  for i in range(7):
   x=-.21+i*.07
   for z in [front-.16,front+.13]:rod('Basket ribs',(x,.77,z),(x,.95,z),.009,wicker)
  box('Basket book',(0,.84,front),(.18,.13,.18),green,.012)
 close_pivot(steering)
 # Curved step-through frame, separate rear triangle and head tube.
 points=[(0,r,rear),(0,.40,.30),(0,.36,-.15),(0,.55,-.55),(0,.91,front+.17)]
 for i in range(len(points)-1):rod('Curved frame',points[i],points[i+1],.055 if motor else .029,paint)
 for a,b in [((0,r,rear),(0,v['saddle'][1]-.04,.2)),((0,v['saddle'][1]-.04,.2),(0,.37,.02)),((0,v['saddle'][1]-.04,.2),(0,.91,front+.17))]:rod('Frame tube',a,b,.043 if motor else .023,paint)
 box('Leather saddle',v['saddle'],(.43,.13,.5 if motor else .32),leather,.07)
 for sign in [-1,1]:
  rod('Saddle piping',(sign*.18,v['saddle'][1]+.045,.04),(sign*.18,v['saddle'][1]+.045,.27 if motor else .24),.006,copper)
 rod('Saddle post',(0,.4,.16),(0,v['saddle'][1],.16),.025,steel)
 box('Rear reflector',(0,.58,rear+.12),(.12,.07,.04),red,.018)
 if motor:
  ball('Rounded fuel tank',(0,.66,-.49),(.255,.16,.25),paint)
  for sign in [-1,1]:ball('Rabbit tank emblem',(sign*.247,.69,-.49),(.008,.045,.065),brass)
  ball('Fuel cap',(0,.81,-.49),(.065,.018,.065),brass)
  box('Engine block',(0,.46,-.03),(.44,.3,.38),steel,.055)
  for y in [.34,.39,.44,.49,.54,.59]:box('Engine cooling fin',(0,y,-.03),(.47,.014,.35),rubber,.003)
  for x in [-.27,.27]:rod('Exhaust header',(x,.52,-.18),(x,.25,.2),.04,steel);rod('Exhaust silencer',(x,.25,.2),(x,.25,.83),.055,steel)
  for x in [-v['footX'],v['footX']]:box('Foot peg',(x,v['crank'][1],v['crank'][2]),(.18,.05,.23),rubber,.012)
 else:
  _,cy,cz=v['crank'];radius=v['pedalRadius']
  crank=pivot('Pedal crank',(0,cy,cz),'crank')
  for sign in [-1,1]:
   x=sign*v['footX'];rod('Crank arm',(x,cy,cz),(x,cy,cz+sign*radius),.018,steel)
   pedal=pivot('Pedal '+str(sign),(x,cy,cz+sign*radius),'pedal')
   box('Pedal tread',(x,cy,cz+sign*radius),(.16,.035,.17),leather,.012);close_pivot(pedal)
  close_pivot(crank)
  for i in range(28):
   phase=i*math.tau/28;dy=r-cy;dz=rear-cz;length=math.hypot(dy,dz)
   y=(r+cy)/2+dy/2*math.cos(phase)+dz/length*.065*math.sin(phase)
   z=(rear+cz)/2+dz/2*math.cos(phase)-dy/length*.065*math.sin(phase)
   link=ball('Moving chain link',(.16,y,z),(.012,.014,.024),steel);link['transportPart']='chain';link['chainPhase']=phase

  for x in [-.16,.16]:rod('Rear rack',(x,.7,.46),(x,.7,.95),.014,brass)
  for z in [.48,.63,.78,.93]:rod('Rack crossbar',(-.16,.7,z),(.16,.7,z),.012,brass)
 stand=pivot('Parking stand',(.12,.38,.25),'stand');rod('Stand leg',(.12,.38,.25),(.43,.015,.42),.018,steel);close_pivot(stand)
root('skateboard');v=SPECS['skateboard']
box('Rounded maple deck',(0,.145,0),(.61,.075,1.24),wood,.13)
box('Matte cream grip',(0,.186,0),(.54,.009,1.12),cream,.12)
for z in [-.44,.44]:
 box('Truck base',(0,.105,z),(.27,.04,.15),steel,.012);rod('Truck axle',(-.34,.075,z),(.34,.075,z),.025,steel)
 for x in [-.34,.34]:
  info=pivot('Board wheel',(x,.075,z),'wheel');parent['wheelRadius']=.075
  rod('Urethane wheel',(x-.055,.075,z),(x+.055,.075,z),.075,copper);rod('Wheel bearing',(x-.06,.075,z),(x+.06,.075,z),.022,steel);close_pivot(info)
for x in [-.17,.17]:
 for z in [-.46,.46]:ball('Deck bolt',(x,.193,z),(.014,.005,.014),steel)
for side in [-1,1]:
 for y in [.121,.14,.16]:rod('Laminated deck edge',(side*.292,y,-.42),(side*.292,y,.42),.004,leather)
box('Dog graphic',(0,.104,0),(.20,.008,.35),green,.04)
root('station')
park=PLAN['parkingZ']
box('Flush paving base',(0,-.06,0),(PLAN['width'],.12,PLAN['depth']),cream,.015)
for x in [-3.15,3.15]:box('Canopy post',(x,1.4,park+1.8),(.16,2.8,.16),green)
box('Shelter roof',(0,2.86,park+.1),(6.8,.15,3.8),green,.05)
box('Fascia',(0,2.65,park-1.45),(6.5,.29,.08),cream,.015)
light=mat('Warm shelter lamp',(.95,.83,.57),.45)
light.node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(1,.72,.34,1)
light.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.7
box('Lamp housing',(0,2.75,park+.3),(1.1,.10,.24),green)
box('Lamp diffuser',(0,2.69,park+.3),(.94,.025,.18),light,.01)
for x in PLAN['bayOffsets']:
 box('Parking marker',(x,.008,park),(1.3,.012,2.4),cream,.005)
 for z in [-1.05,1.05]:box('Bay edge',(x,.017,park+z),(1.22,.008,.025),green,.002)
# Flat painted boundary, no curb across the turning apron.
for side in [-1,1]:
 box('Boarding side',(side*PLAN['boardingWidth']/2,.009,PLAN['boardingZ']),(.025,.012,PLAN['boardingDepth']),green,.002)
 box('Boarding end',(0,.009,PLAN['boardingZ']+side*PLAN['boardingDepth']/2),(PLAN['boardingWidth'],.012,.025),green,.002)
box('Shelf for helmets',(0,1.1,park+1.8),(2.3,.10,.32),wood)
for x in [-.7,0,.7]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.15,location=pos((x,1.28,park+1.8)));finish(bpy.context.object,'Spare helmet',cream)
box('Back rail',(0,.68,park+1.8),(6.3,.08,.08),green)
rod('Ghost wind chime cord',(-2.75,2.76,park-.6),(-2.75,2.24,park-.6),.008,steel)
bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.17,location=pos((-2.75,2.13,park-.6)));finish(bpy.context.object,'Ghost flight emblem',cream)
for x in [-2.81,-2.69]:box('Ghost eyes',(x,2.14,park-.76),(.025,.045,.02),rubber,.008)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/blender/library_transport.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/library_transport.glb'),export_format='GLB',export_yup=True,export_extras=True)
