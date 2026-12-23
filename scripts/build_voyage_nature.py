"""Regenerate the voyage nursery with Blender 5.3 --background --python scripts/build_voyage_nature.py.
Parts are sculpted in Y-up game coordinates. The separated objects in the
editable .blend share local origins with the instances in VoyageNature.jsx.
"""
import sys
from pathlib import Path
from random import Random
from math import sin, cos, pi, exp

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_conservatory as mesh
from build_conservatory import begin, ball, cord, flush, ring_mesh, root, tau, bpy, Vector

rng = Random(171)
uniform = rng.uniform
def axis(angle):
    return Vector((cos(angle),0,sin(angle)))

up = Vector((0,1,0))

def leaflet(start, end, width, curve, hue, count=5, tilt=0):
    # A folded blade with a thin keel and a distinct, asymmetrical point.
    start, end = Vector(start), Vector(end)
    across = (end-start).cross(up).normalized()+up*tilt
    rows = []
    for j in range(count):
        t = j/(count-1)
        bend = sin(t*pi)
        centre = start.lerp(end,t)+up*bend*curve
        w = width*(.016+bend**.8)*(1.2-.39*t)
        rows.append([centre+across*w,centre+up*w*.23,centre-across*w,centre-up*w*.09])
    ring_mesh(rows,hue)

def palm():
    begin()
    def stalk(t):
        return Vector((.48*t*t+.23*sin(3*t),4.64*t,.29*t*t))
    cord([stalk(i/27) for i in range(28)],[.203-.106*i/27 for i in range(28)],'805433',11)
    for i in range(24):
        t=(i+1)/25
        r=.224-.12*t
        cord([stalk(t-.013),stalk(t),stalk(t+.005)],[r*.91,r,r*.82],rng.choice(['ae8054','9a6c3e','6e462f']),10)
    base=stalk(1)
    for i in range(13):
        a=i*2.399
        d,side=axis(a),axis(a+pi/2)
        spread=uniform(2.15,3.13)
        rise=(i%4)*.46-.91
        def rib(t):
            return base+d*spread*t+up*(rise*t+3.7*t*(1-t))
        cord([rib(k/9) for k in range(10)],[.065-.0058*k for k in range(10)],'697236',5)
        for k in range(1,14):
            for sign in [-1,1]:
                t=(k+uniform(-.2,.2))/15
                length=(.26+.48*sin(pi*t))*uniform(.78,1.08)
                tip=rib(t)+side*sign*length*.73-up*length*.76+d*.36
                leaflet(rib(t),tip,.091,uniform(.06,.14),rng.choice(['3c6b39','66833b','849442','527430']),4,.25*sign)
    for k in range(7):
        ball(base+axis(2.4*k)*.285-up*uniform(.04,.3),(.128,.19,.137),'907046',8)
    flush('CoconutPalm')

def fir():
    begin()
    cord([(0,0,0),(.016,1,0),(-.008,3.3,.017),(0,5.1,0)],[.172,.112,.057,.012],'674538',8)
    for j in range(8):
        height=1.28+j*.505
        width=1.08-.112*j
        phase=j*2.41
        # Scalloped eaves with green tips exposed beneath a snowy upper surface.
        for snow in [False, True]:
            sections=[]
            for spread,dy in [(1,-.12),(1,0),(.71,.29),(.32,.65),(.035,1.06)]:
                section=[]
                for k in range(22):
                    a=tau*k/22+phase
                    v=(1+.13*sin(3*a+j)+.07*cos(7*a)+.08*(-1)**k)
                    radius=spread*width*v*(.84 if snow else 1)
                    y=height+dy*(1-j*.041)+(.137 if snow else 0)+spread*(.084*sin(a*6)+.046*cos(7*a)-.15*width)
                    section.append(axis(a)*radius+up*y)
                sections.append(section)
            ring_mesh(sections,'eff7ff' if snow else ('285052' if j%2 else '274c41'))
        for k in range(9-j//2):
            a=tau*k/(9-j//2)+phase
            p=up*height+axis(a)*width*.53
            tip=p+axis(a)*width*.67-up*.26
            leaflet(p,tip,.15*width,.012,'335955',4)
            leaflet(p+up*.087,tip+up*.09,.158*width,.051,'dce9f5',4)
    flush('SnowFir')

def herb():
    begin()
    for i in range(6):
        d=axis(i*2.4)
        tip=up*uniform(.29,.44)+d*.149
        cord([(0,0,0),tip*.67,tip],[.012,.008,.004],'658644',5)
        for k in range(3):
            leaf=tip*(.56+.17*k)
            direction=axis(i*2.4+1.33*(-1)**k)
            leaflet(leaf,leaf+direction*.174+up*.015,.068,.065,rng.choice(['6d983f','42804c','8aaa49']))
        if i%2:
            for j in range(5):
                p=tip+axis(j*tau/5)*.022
                ball(p,(.018,.014,.02),'fff5ed',6)
            ball(tip+up*.01,(.015,.019,.015),'f7bc32',6)
    flush('PotatoBloom')
    begin()
    for i in range(17):
        d=axis(i*2.4)
        length=.32-i*.016
        leaflet(d*.035,d*length+up*(.11+i*.014),.119,.079,rng.choice(['8cbc47','639940','a5c656']),7,.32*sin(i))
    flush('LeafLettuce')

def fronds():
    begin()
    for i in range(7):
        a=i*2.4
        d,s=axis(a),axis(a+pi/2)
        span=uniform(.36,.8)
        def rib(t):
            return d*span*t+up*(t*(1.03+.22*sin(a))-.84*t*t)
        cord([rib(j/7) for j in range(8)],[.014-j*.0017 for j in range(8)],'74943b',4)
        for j in range(1,9):
            t=j*.112
            for sign in [-1,1]:
                leaflet(rib(t),rib(t)+d*.112+s*sign*(.17-.14*t)+up*.03,.039,.025,
                        rng.choice(['4c7640','639443','739b48']),4)
    flush('BankFern')
    begin()
    for i in range(7):
        base=Vector(((i-3)*.157,.12,0))
        length=uniform(.23,.66)
        stem=[base+Vector((.055*sin(.8*j+i),-length*j/8,.081+.043*sin(j))) for j in range(9)]
        cord(stem,[.014]*9,'465c36',4)
        for k,p in enumerate(stem):
            leaflet(p,p+Vector((.081*(-1)**k,-.087,.081)),.069,.04,
                    rng.choice(['3b623c','657839','406d53']),5,.28)
        if i%2:
            for k in range(5):
                ball(base+axis(k*tau/5)*.047+up*.056,(.038,.05,.036),'b34044',6)
    flush('BalconyIvy')

def cloud(name,high):
    # Fuse lobes in Blender and smooth the resulting continuous silhouette.
    begin()
    ball((0,0,0),(3,.61,1.14),'ffffff',14)
    for i in range(21):
        x=uniform(-2.86,2.86)
        r=(.41+uniform(.0,.46))*(1.25-.17*abs(x))
        y=r*.38+exp(-x*x*.66)*uniform(.1,1.88 if high else .87)
        ball((x,y,uniform(-.76,.76)),(r*1.51,r,r*1.21),'ffffff',10)
    flush(name)
    ob=bpy.data.objects[name]
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    ob.data.remesh_voxel_size=.191
    bpy.ops.object.voxel_remesh()
    soften=ob.modifiers.new('Wind','SMOOTH')
    soften.iterations=4
    soften.factor=.67
    bpy.ops.object.modifier_apply(modifier=soften.name)
    dec=ob.modifiers.new('Mobile','DECIMATE')
    dec.ratio=.31
    bpy.ops.object.modifier_apply(modifier=dec.name)
    geo=ob.data
    geo.polygons.foreach_set('use_smooth',[True]*len(geo.polygons))
    for old in list(geo.color_attributes):
        geo.color_attributes.remove(old)
    c=geo.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    for v in geo.vertices:
        light=min(1,max(0,.45+.32*v.co.z+.18*v.normal.z+.06*sin(4*v.co.x)))
        c.data[v.index].color=(.53+.47*light,.61+.38*light,.74+.24*light,1)
    ob.select_set(False)

def orchard():
    begin()
    tips=[]
    cord([(0,0,0),(-.06,.72,.03),(.055,1.45,.068),(-.14,2.34,-.05),(.03,3.15,.11)],
         [.217,.155,.127,.08,.012],'684835',10)
    for i in range(8):
        d=axis(i*2.4)
        origin=up*(1.24+.146*i)
        fork=origin+d*.51+up*.42
        tip=fork+d*(.44-.031*i)+up*uniform(.37,.66)
        cord([origin,fork,tip],[.094,.064,.017],'775039',7)
        for k in [-1,1]:
            point=fork+axis(2.4*i+k)*uniform(.46,.73)+up*.47
            cord([fork,point],[.056,.007],'715138',5)
            tips.append(point)
        tips.append(tip)
    tips.append(Vector((.03,3.12,.11)))
    flush('OrchardBark')
    begin()
    for i,p in enumerate(tips):
        d=uniform(.33,.49)
        ball(p,(d,.92*d,d),rng.choice(['e9f4df','cadac6','d6e6cd']),8)
        for j in range(11):
            along=axis(2.4*j+i)
            origin=p+along*d*.66+up*uniform(-.27,.27)
            leaflet(origin,origin+along*.31-up*uniform(-.18,.15),.102,.056,
                    rng.choice(['fbf8cb','e8f1db','d9ebc1']),4,uniform(-.5,.5))
    flush('OrchardLeaves')
    begin()
    for p in tips:
        for j in range(2):
            pos=p+axis(j*3.2+p.y)*.31-up*.27
            cord([pos+up*.19,pos],[.012,.008],'705232',4)
            ball(pos,(.071,.085,.076),'fff1d9',8)
    flush('Fruit')
    begin()
    flowers=[]
    for j in range(5):
        tip=axis(j*2.4)*.176+up*(.34+.11*sin(j*4.7))
        cord([(0,0,0),tip*.46,tip],[.014,.01,.007],'507a3c',5)
        for k in [-1,1]:
            leaflet(tip*.42,tip*.53+axis(j*2.4+k*.98)*.141,.052,.062,'769447',4)
        ball(tip+up*.04,(.036,.041,.036),'efb43d',7)
        flowers.append(tip)
    flush('PlanterHerbs')
    begin()
    for tip in flowers:
        for k in range(7):
            leaflet(tip,tip+axis(k*tau/7)*.119+up*.06,.051,.008,'fff8ee',4)
    flush('PlanterPetals')

orchard()
palm()
fir()
herb()
fronds()
cloud('TradeWind',False)
cloud('Cumulus',True)
for k,ob in enumerate(bpy.context.scene.objects):
    ob.location=((k%4)*9,(k//4)*9,0)
    print(ob.name,len(ob.data.vertices),'finished')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/blender/voyage_nature.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/voyage_nature.glb'),export_format='GLB',
                          export_yup=True,export_attributes=True,export_vertex_color='ACTIVE',export_materials='EXPORT')
