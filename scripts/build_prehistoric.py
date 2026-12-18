"""Blender --background --python scripts/build_prehistoric.py
The local joint origins correspond to Wildlife.jsx. Export indexed colour meshes.
"""
import sys
from pathlib import Path
from math import sin, cos, pi, sqrt
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_conservatory as sculpt
from build_conservatory import bpy, ball, begin, cord, flush, ring_mesh, root, tau

# Each transverse section specifies x, centre height and two different radii.
# Shade the underside, contour stripes and freckled flanks in vertex colours.
def form(profile, base, underside, stripe, n=18, bands=0):
    start = len(sculpt.verts)
    rows = []
    for j,(x,y,h,w) in enumerate(profile):
        row = []
        for i in range(n):
            a = tau*i/n
            row.append((x, y+h*cos(a), w*sin(a)))
        rows.append(row)
    ring_mesh(rows, base)
    for j,(x,y,h,w) in enumerate(profile):
        for i in range(n):
            v = cos(tau*i/n)
            k = start+j*n+i
            c = sculpt.colors[k][:3]
            accent = underside if v < 0 else stripe
            t = min(1,max(0,(-v-.24)*1.8)) if v<0 else min(1,v*v*.78)
            if v>=0 and bands:
                t = min(1,t+max(0,sin(x*bands+v*3.3)-.24)*.74*(.38+v))
            tint = [(int(accent[b:b+2],16)/255)**2.2 for b in (0,2,4)]
            sculpt.colors[k] = (*[u*(1-t)+a*t for u,a in zip(c,tint)],1)

def tapered(a,b,t,r,c):
    # Curved tapered feather, horn, or claw
    mid = [(a[i]+b[i])*.5 for i in range(3)]
    cord([a,mid,b,t],[r*.45,r,r*.58,r*.032],c,7)

def part(label,p=(0,0,0),angle=0,parent=None):
    flush(species+'_'+label)
    obj = bpy.data.objects[species+'_'+label]
    obj.parent = parent
    obj.location = (p[0],-p[2],p[1])
    obj.rotation_euler.y = -angle
    return obj

def anatomy():
    begin()
    h = .365 if runner else .503
    w = .33 if runner else .43
    profile=[]
    for j in range(27):
        a=3.08*(j/26-.5)
        profile.append((.855*sin(a),-.048*sin(a),h*cos(a),w*cos(a)*(1-.13*sin(a))))
    form(profile,skin,cream,dorsal,26,19)
    for i in range(15):
        x=(i-7)*.092
        y=h*sqrt(1-(x/.855)**2)-.06*x
        if runner:
            tapered((x,y-.04,0),(x-.09,y+.062,0),(x-.18,y+.1,0),.052,crest if i%4==0 else dorsal)
        else:
            tapered((x,y-.043,0),(x-.039,y+.059,0),(x-.079,y+.08+.046*sin(i*.7),0),.052,dorsal)
        for side in (-1,1):
            for k in range(2):
                v=.15+.29*k
                r=w*sqrt(1-(x/.855)**2)*sqrt(1-v*v)*(1-.13*x/.855)
                t=.011+.015*(.5+.5*sin(i*1.69+k))
                ball((x,y*v-.048*x,side*(r-.004)),(t*1.42,t,.012),crest if k else cream,6)
    if runner:
        for side in (-1,1):
            z=.22*side
            cord([(.32,.023,z),(.48,.015,z*1.23),(.45,-.157,z*1.37),(.69,-.216,z*1.42)],[.115,.081,.057,.042],skin,10)
            for j in range(6):
                x=.61-.045*j
                tapered((x,-.171,z*1.36),(x-.167,-.22-j*.009,z*1.53),(x-.256,-.217-j*.018,z*1.58),.036,crest if j%3==0 else dorsal)
            for j in (-1,0,1):
                tapered((.664,-.21,z*1.42),(.73,-.248,z*1.42+j*.037),(.729,-.307,z*1.42+j*.049),.016,claw)
    torso=part('body',(0,.82 if runner else .88,row))
    begin()
    profile=[]
    for j in range(25):
        t=j/24
        r=.015+(.218 if runner else .318)*(1-t)**1.37
        profile.append((-1.71*t,.31*t+.092*sin(4*t),r,r*.86))
    form(profile,skin,cream,dorsal,16,21)
    if runner:
        for j in range(-4,5):
            z=j*.074
            tapered((-1.14,.256,0),(-1.795+.052*abs(j),.341,z),(-2.14+.083*abs(j),.48-.03*abs(j),z*1.16),.065,crest if abs(j)%3==0 else dorsal)
    else:
        for j in range(12):
            x=.12*j
            y=profile[j*2][1]+profile[j*2][2]
            tapered((-x,y-.038,0),(-x-.045,y+.033,0),(-x-.108,y+.069,0),.043,dorsal)
    part('tail',(-.55,.08,0),parent=torso)
    for fore in ([False] if runner else [False,True]):
        begin()
        if runner:
            cord([(0,.104,0),(.076,-.088,0),(.18,-.315,0),(-.109,-.541,0),(-.058,-.707,0)],[.145,.165,.093,.062,.04],skin,12)
            ball((.032,-.086,0),(.195,.241,.135),skin,14)
        else:
            width=.142 if fore else .181
            cord([(0,.134,0),(.02,-.078,0),(.049 if not fore else -.073,-.34,0),(-.061,-.57,0),(-.027,-.745,0)],[width,width*1.21,width*.95,width*.74,width*.79],skin,16)
            for j in range(3):
                ball((-.048,-.584-.051*j,0),(width*.86,.043,width*.79),skin,12)
        floor=-.763 if runner else -.823
        ball((.003,floor+.081,0),(.136 if runner else .184,.085,.087 if runner else .15),skin,14)
        for j in (-1,0,1):
            z=j*(.052 if runner else .088)
            x=.202-.044*abs(j)
            ball((x-.09,floor+.053,z),(.124,.053,.031 if runner else .055),skin,10)
            tapered((x-.029,floor+.054,z),(x+.044,floor+.054,z),(x+.092,floor+.004,z*1.26),.027 if runner else .04,claw)
        leg = part('front' if fore else 'hind',(.46 if fore else -.31,-.05,.289),parent=torso)
        other = leg.copy()
        bpy.context.collection.objects.link(other)
        other.location.y = .289
    length = .72 if runner else 1.16 if drink else 2.14
    begin()
    prof=[]
    for j in range(23):
        u=j/22
        r=(.234 if runner else .29)-.151*u+.046*cos(5.92*u)
        prof.append((length*u,.049*sin(u*tau),r,r*.92))
    form(prof,skin,cream,dorsal,18,22)
    for j in range(2,21,2):
        x,y,r,w=prof[j]
        for side in (-1,1):
            ball((x,y+.058,side*w*.947),(.036,.024,.016),crest,7)
        if not runner: ball((x,y+r,0),(.056,.056,.034),dorsal,8)
    angle=.67 if runner else .49 if drink else 1.16
    neck=part('neck',(.48,.14,0),angle,torso)
    begin()
    form([(-.296,.028,.067,.054),(-.235,.045,.18,.178),(-.134,.054,.224,.242),(-.026,.053,.228,.251),
          (.107,.049,.203,.237),(.18,.012,.167,.194),(.23,-.013,.116,.157),(.361,-.028,.106,.159),
          (.465,-.025,.097,.193 if drink else .15),(.517,-.041,.069,.177 if drink else .108),(.53,-.047,.042,.077)],
         skin,cream,dorsal,26)
    if drink:
        cord([(.21,.079,0),(.084,.177,0),(-.099,.324,0),(-.345,.446,0),(-.582,.491,0),(-.693,.473,0)],[.044,.093,.098,.082,.067,.019],crest,16)
        cord([(-.037,.199,0),(-.284,.326,0),(-.51,.419,0),(-.644,.447,0)],[.097,.067,.048,.026],dorsal,12)
        ball((.438,-.069,0),(.145,.066,.213),'d6a862',16)
    elif runner:
        for j in range(-3,4):
            z=.045*j
            tapered((.066,.17,z),(-.232,.354-.026*abs(j),z*1.31),(-.414+.044*abs(j),.387-.042*abs(j),z*1.43),.057,crest if j%2 else dorsal)
    for k in (-1,1):
        def point(x,y,z):return (x,y,k*z)
        r=.085 if runner else .071
        ball(point(.086,.077,.218),(.128,.11,.047),dorsal,14)
        ball(point(.093,.081,.252),(r,r,.032),'e8a647',18)
        ball(point(.108,.079,.273),(r*.71,r*.83,.021),'171b1b',16)
        ball(point(.132,.105,.293),(.017,.017,.006),'fffceb',8)
        cord([point(-.054,.147,.189),point(.065,.182,.21),point(.144,.155,.206),point(.195,.112,.181)],[.032,.039,.031,.01],skin,10)
        cord([point(-.184,-.017,.195),point(-.076,-.055,.244),point(.02,-.065,.237),point(.116,-.056,.208)],[.014,.029,.017,.002],crest,9)
        ball(point(.437,.032,.115),(.034,.023,.02),dorsal,10)
        ball(point(.443,.038,.127),(.023,.014,.01),'2a221e',10)
        for j in range(5):
            ball(point(.241+.038*j,-.051+.017*sin(2.4*j),.161),(.011,.011,.007),cream,6)
    ball((.309,-.124,0),(.233,.022,.153),'452b29',14)
    head=part('head',(length,0,0),-angle,neck)
    begin()
    form([(-.06,-.081,.04,.156),(.04,-.125,.079,.186),(.163,-.147,.071,.165),(.29,-.155,.05,.133),
          (.436,-.151,.039,.146),(.523,-.145,.018,.091)],cream,cream,cream,18)
    ball((.321,-.122,0),(.176,.026,.128),'ab5c50',12)
    part('jaw',parent=head)

claw='d5bf93'
for row,(species,skin,dorsal,cream,crest) in enumerate([
    ('giant','68948a','274d49','dfd099','e5b263'),
    ('drink','b78352','714133','ffe4ad','ff9550'),
    ('runners','629596','20435a','f9dea2','ef8457'),
    ('twin','bf704a','6a3431','ffdb99','ffbf61')]):
    row*=2
    runner=species in ('runners','twin')
    drink=species=='drink'
    anatomy()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/blender/prehistoric.blend'), compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/prehistoric.glb'), export_format='GLB', export_yup=True,
                          export_attributes=True, export_vertex_color='ACTIVE', export_materials='EXPORT')
