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
 rod('Axle',(-.13,r,z),(.13,r,z),.045,steel)
 for i in range(12):
  a=math.tau*i/12;rod('Spoke',(0,r,z),(0,r+math.sin(a)*(r-width),z+math.cos(a)*(r-width)),.008,steel)
 centre=pos((0,r,z));parent.location=centre
 for child in parent.children:child.location-=centre
 parent=outer
def root(name):
 global parent
 parent=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(parent)
for kind in ['bicycle','motorcycle']:
 root(kind);motor=kind=='motorcycle';r=.29 if motor else .32;front=-.71;rear=.68
 wheel(front,r,.12 if motor else .055,kind);wheel(rear,r,.12 if motor else .055,kind)
 paint=copper if motor else green
 joints=[((0,r,rear),(0,.57,.08)),((0,r,rear),(0,.72,.25)),((0,.72,.25),(0,.57,.08)),((0,.72,.25),(0,.84,-.48)),((0,.57,.08),(0,.84,-.48)),((0,.84,-.48),(0,r,front))]
 for a,b in joints:rod('Frame tube',a,b,.045 if motor else .027,paint)
 box('Cushioned saddle',(0,.77,.18),(.42,.12,.54),leather,.05)
 rod('Handle stem',(0,.74,-.48),(0,.96,-.45),.035,steel)
 rod('Handlebar',(-.37,.96,-.45),(.37,.96,-.45),.027,steel)
 for x in [-.35,.35]:rod('Soft grip',(x-.08,.96,-.45),(x+.08,.96,-.45),.036,rubber)
 rod('Crank axle',(-.26,.30,.06),(.26,.30,.06),.022,steel)
 for x in [-.28,.28]:box('Foot rest',(x,.29,.06),(.17,.04,.23),rubber,.01)
 if motor:
  box('Fuel tank',(0,.66,-.16),(.40,.24,.47),paint,.09);box('Engine',(0,.40,-.04),(.34,.25,.30),steel,.045)
  for y in [.32,.36,.40,.44,.48]:box('Engine fin',(0,y,-.04),(.38,.012,.29),leather,.003)
  box('Headlamp',(0,.84,-.59),(.22,.16,.08),cream,.04)
  rod('Exhaust',(.24,.24,.04),(.24,.24,.72),.045,steel)
 else:
  box('Front book basket',(0,.66,-.73),(.43,.20,.26),cream,.025)
  for x in [-.22,.22]:rod('Basket rim',(x,.77,-.88),(x,.77,-.58),.012,steel)
 box('Rear reflector',(0,.59,.77),(.10,.06,.03),copper,.01)
 rod('Kickstand',(.09,.31,.18),(.25,.02,.30),.012,steel)
root('skateboard')
box('Maple longboard',(0,.115,0),(.64,.065,1.12),wood,.12)
box('Grip tape',(0,.151,0),(.55,.009,.90),rubber,.10)
for z in [-.38,.38]:
 rod('Truck',(-.36,.065,z),(.36,.065,z),.022,steel)
 for x in [-.34,.34]:
  rod('Board wheel',(x-.045,.065,z),(x+.045,.065,z),.065,cream)
root('station')
park=PLAN['parkingZ']
box('Flush paving base',(0,-.06,0),(PLAN['width'],.12,PLAN['depth']),cream,.015)
for x in [-3.15,3.15]:box('Canopy post',(x,1.4,park+1.25),(.16,2.8,.16),green)
box('Shelter roof',(0,2.86,park+.05),(6.8,.15,3.2),green,.05)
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
box('Shelf for helmets',(0,1.1,park+1.25),(2.3,.10,.32),wood)
for x in [-.7,0,.7]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.15,location=pos((x,1.28,park+1.25)));finish(bpy.context.object,'Spare helmet',cream)
box('Back rail',(0,.68,park+1.25),(6.3,.08,.08),green)
rod('Ghost wind chime cord',(-2.75,2.76,park-.6),(-2.75,2.24,park-.6),.008,steel)
bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.17,location=pos((-2.75,2.13,park-.6)));finish(bpy.context.object,'Ghost flight emblem',cream)
for x in [-2.81,-2.69]:box('Ghost eyes',(x,2.14,park-.76),(.025,.045,.02),rubber,.008)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/blender/library_transport.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/library_transport.glb'),export_format='GLB',export_yup=True,export_extras=True)
