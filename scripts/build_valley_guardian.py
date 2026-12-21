"""Build the indigo guardian. Run Blender --background --python scripts/build_valley_guardian.py.

Model space follows the valley (+Y up, +Z forward). Each mesh is local to its
pivot. Paired limbs, eyes and wings share their right-hand mesh in the GLB.
"""
import sys
from math import sin, cos, pi
from pathlib import Path
from mathutils import Vector, Matrix
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_conservatory as sculpt
from build_conservatory import bpy, ball, begin, cord, flush, ring_mesh, root, tau

sculpt.mat.name = 'Midnight enamel'
sculpt.bs.inputs['Roughness'].default_value = .48
sculpt.bs.inputs['Metallic'].default_value = .12
skin, shadow, ridge, breast = '233151','121A34','435D87','518599'
pearl, brass, glow = 'FFF1CA','CF955C','ACF3EF'


def part(name, p=(0,0,0), parent=None, pair=False):
    flush(name+'R' if pair else name)
    obj = bpy.data.objects[name+'R' if pair else name]
    obj.parent = parent
    obj.location = (p[0], -p[2], p[1])
    if pair:
        other = obj.copy()
        other.name = name+'L'
        other.location.x *= -1
        other.scale.x = -1
        bpy.context.collection.objects.link(other)
    return obj


def smooth(rows, steps=4):
    out = []
    for i in range(len(rows)-1):
        a,b,c,d = (rows[max(0,min(i+k,len(rows)-1))] for k in (-1,0,1,2))
        for j in range(steps):
            t = j/steps
            out.append(tuple(y+.5*t*(z-x+t*(2*x-5*y+4*z-w+t*(3*y-3*z+w-x)))
                             for x,y,z,w in zip(a,b,c,d)))
    return out+[rows[-1]]


def taper(rows, color, n=9, steps=4):
    samples = smooth(rows,steps)
    cord([r[:3] for r in samples],[max(.001,r[3]) for r in samples],color,n)


def tint(index, color, amount):
    old = sculpt.colors[index]
    rgb = [(int(color[b:b+2],16)/255)**2.2 for b in (0,2,4)]
    sculpt.colors[index] = tuple(u*(1-amount)+v*amount for u,v in zip(old,rgb))+(1,)


def form(rows, coat=skin, belly=breast, n=28):
    # Spine stations: distance forward, centre height, half-width and depth.
    start = len(sculpt.verts)
    sections = smooth(rows)
    ring_mesh([[(w*sin(tau*i/n),y+h*cos(tau*i/n),z) for i in range(n)]
               for z,y,w,h in sections],coat)
    for j in range(len(sections)):
        for i in range(n):
            v = cos(tau*i/n)
            tint(start+j*n+i,belly if v<0 else ridge,
                 min(.92,max(0,-v-.32)*1.7) if v<0 else .42*v*v)


def quill(p, scale, color):
    x,y,z = p
    taper([(x,y-.025,z,scale*.34),(x,y+scale*.33,z-.025,scale*.39),
           (x,y+scale*.78,z-scale*.38,scale*.19),(x,y+scale,z-scale*.75,.002)],color)


begin()
form([(-1.09,.64,.098,.093),(-.89,.677,.396,.342),(-.51,.71,.576,.494),
      (-.16,.76,.575,.548),(.28,.806,.54,.568),(.57,.829,.45,.493),
      (.774,.845,.302,.35),(.886,.81,.056,.087)])
for i in range(6):
    quill((0,1.35-.028*i-.012*i*i,.213-.21*i),.246-.023*i,brass if i==0 else ridge)
for side in (-1,1):
    # A pale bib lies flush with the chest and narrows to a point.
    for i,(x,back,y) in enumerate(sculpt.verts):
        if side*x<0 or back>-.4:
            continue
        width=.2+.17*(y-.53)
        edge=max(0,min(1,(width-abs(x))/.08))
        band=max(0,min(1,(y-.48-abs(x)*.67)*10))
        tint(i,breast,edge*band*(.78+.12*cos(37*(y-abs(x)*.45))))
body = part('Guardian')

# Bent haunches, hocks, toes, and curved horn claws.
for fore in (True,False):
    begin()
    if fore:
        taper([(0,0,0,.159),(.042,-.205,-.058,.181),(.02,-.401,.009,.126),
               (.006,-.57,.118,.103),(.008,-.626,.14,.118)],skin,16)
    else:
        ball((.002,-.144,.048),(.253,.334,.34),skin,22)
        taper([(.019,-.226,.062,.17),(.065,-.394,-.119,.137),
               (.038,-.516,-.06,.113),(.01,-.595,.106,.122)],skin,14)
    y = -.638 if fore else -.604
    ball((.008,y+.011,.167),(.175,.103,.224),skin,18)
    for i in (-1,0,1):
        x = .009+.109*i
        z = .318-.037*abs(i)
        ball((x,y,z),(.076,.083,.124),ridge,12)
        taper([(x,y+.002,z+.07,.043),(x+.006*i,y-.013,z+.117,.034),
               (x+.017*i,y-.066,z+.168,.003)],pearl,8)
    part('Fore' if fore else 'Hind',(.389,.743,.413) if fore else (.438,.712,-.532),body,True)

begin()
taper([(0,-.16,-.087,.339),(0,.082,.059,.355),(0,.348,.222,.309),
       (0,.551,.35,.296),(0,.69,.409,.22)],skin,26)
for i,(x,back,y) in enumerate(sculpt.verts):
    if -back>.562*y+.12:
        t=max(0,min(1,(.24-abs(x))/.089))
        tint(i,'6BA5AF',t*(.77+.17*cos(41*(y-abs(x)*.4))))
for j in range(4):
    quill((0,.189+j*.116,-.192+j*.077),.132,ridge)
neck = part('Neck',(0,.93,.409),body)

# The guardian carries a compass mark above its brow and a pair of
# swept crescent horns with copper root collars and ivory tips.
begin()
form([(-.51,.025,.034,.023),(-.42,.026,.31,.261),(-.216,.027,.47,.413),
      (.054,.032,.526,.441),(.274,.018,.458,.346),(.415,-.047,.349,.223),
      (.572,-.086,.281,.161),(.69,-.088,.236,.135),(.742,-.094,.104,.082),
      (.75,-.098,.012,.013)],skin,breast,36)
for s in (-1,1):
    def point(x,y,z):
        return (s*x,y,z)
    # Side fins swept back like the barbs of a feather.
    for i in range(3):
        h=.105-.118*i
        taper([(*point(.351,h,.075),.113),(*point(.477,h-.023,.021),.099),
               (*point(.614-.04*i,h-.051,-.113),.052),
               (*point(.707-.061*i,h+.025,-.328+.024*i),.002)],
              (ridge,'376884','478798')[i],12)
    # Nostril, smile and luminous freckle markings.
    ball(point(.121,-.015,.692),(.045,.026,.041),shadow,14)
    ball(point(.124,-.01,.698),(.026,.019,.034),'080D1C',10)
    taper([(*point(0,-.132,.749),.009),(*point(.115,-.148,.737),.012),
           (*point(.219,-.155,.689),.012),(*point(.275,-.141,.565),.01),
           (*point(.336,-.119,.426),.003)],'091323',8)
    for i in range(4):
        r=.017-.002*i
        ball(point(.403+.031*i,-.072-.009*i,.325-.06*i),(r,r,r),glow,8)
    taper([(*point(.142,.221,.374),.015),(*point(.269,.263,.311),.041),
           (*point(.403,.244,.191),.046),(*point(.52,.224,.002),.004)],ridge,10)
# Raised four-point enamel inlay following the slope of the forehead.
for s in (-1,1):
    taper([(0,.265,.349,.046),(s*.069,.265,.339,.022),(s*.137,.265,.322,.001)],brass)
taper([(0,.147,.438,.001),(0,.266,.355,.05),(0,.337,.293,.024),(0,.414,.206,.001)],pearl)
head = part('Crown',(0,.638,.399),neck)

begin()
taper([(0,-.035,0,.121),(.073,.077,-.103,.112),(.164,.165,-.284,.089),
       (.195,.282,-.423,.053),(.149,.414,-.521,.028),(.053,.52,-.568,.001)],pearl,16,8)
for i in range(len(sculpt.verts)):
    row=i//16
    if row<9 or row in (12,13):
        tint(i,brass if row<9 else '9D7254',.98)
part('Crescent',(.268,.309,-.153),head,True)

begin()
sculpt.transform=Matrix.Rotation(.606,4,'Y')@Matrix.Rotation(.13,4,'Z')
# One continuous convex eye. Nested spheres fighting for the same depth
# cause noisy iris edges when the valley camera is in motion.
layers=[(-.099,.063,.061,shadow),(-.043,.149,.146,shadow),
        (-.013,.161,.157,shadow),(.021,.151,.152,'141A2B'),
        (.031,.143,.146,'B7955C'),(.036,.137,.14,'B7955C'),
        (.04,.135,.137,'237684'),(.063,.119,.129,'50C4CA'),
        (.078,.098,.117,'9CF4DD'),(.085,.082,.106,'A9EDD7'),
        (.086,.079,.103,'071023'),(.098,.055,.071,'08132B'),
        (.105,.003,.003,'0B1628')]
ring_mesh([[(w*sin(tau*i/32),h*cos(tau*i/32),z) for i in range(32)]
           for z,w,h,c in layers],shadow)
for i in range(len(sculpt.verts)):
    tint(i,layers[i//32][3],1)
ball((-.042,.055,.097),(.03,.031,.013),'FFFCEC',12)
ball((.042,-.052,.097),(.011,.011,.008),glow,10)
part('Eye',(.331,.088,.317),head,True)

begin()
form([(-.067,.021,.063,.05),(.056,.018,.252,.081),(.251,.027,.272,.079),
      (.39,.036,.235,.068),(.438,.042,.151,.049),(.463,.056,.029,.022)],
     breast,'8ABBB9',20)
part('Chin',(0,-.245,.266),head)

# A fan of five curved spars tensions a continuous, scalloped sail.
begin()
wrist = Vector((.932,.85,.039))
tips = [Vector(p) for p in [(0,0,0),(.327,-.24,-1.035),(1.073,-.12,-1.54),
                           (1.954,.227,-1.412),(2.52,.592,-.827)]]


def rib(i, t):
    return wrist.lerp(tips[i],t)+Vector((.051,.144,.13))*sin(pi*t)


def sail(i, u, t):
    # The fall-off at both ends keeps adjacent panels on the very same rib.
    p = rib(i,t).lerp(rib(i+1,t),u)
    return p+sin(pi*u)*(Vector((-.088,.132,.18))*t**4-Vector((0,.065,0))*sin(pi*t))


for j in range(4):
    for a in range(15):
        t = max(.001,a/14)
        for b in range(11):
            u = b/10
            x,y,z = sail(j,u,t)
            sculpt.verts.append((x,-z,y))
            sculpt.colors.append((.012,.023,.082,1))
            v = len(sculpt.verts)-1
            tint(v,'49729E',(.14+.7*sin(pi*t)**2)*sin(pi*u)**.7)
            tint(v,'6EDAD5',.68*t**9)
            if a and b:
                sculpt.polys.append((v-12,v-11,v,v-1))
    cord([sail(j,k/20,1) for k in range(21)],[.011]*21,'7DCFC5',7)
    # A chain of pearl stars within each bay, following the relief on both sides.
    stars = [sail(j,u,t) for u,t in ((.24,.53),(.46,.68),(.65,.585),(.81,.74))]
    for k,p in enumerate(stars):
        r = .026 if k==1 else .014
        ball(p,(r,r,r),pearl,8)
    for dy in (-.009,.009):
        cord([p+Vector((0,dy,0)) for p in stars],[.004]*4,'B1DBDB',5)
for i in range(5):
    radius = .083 if i in (0,4) else .031
    cord([rib(i,j/18) for j in range(19)],
         [radius*(1-.92*j/18) if i else .086+.016*j/18 for j in range(19)],skin,10)
taper([(.855,.815,.028,.093),(.946,.894,.046,.087),
       (1.018,.982,.068,.036),(1.125,1.019,.025,.001)],pearl,12)
part('Sail',(.392,1.011,-.011),body,True)

# Flexible tail in two sections, ending in a fan of three comet feathers.
begin()
taper([(0,0,0,.358),(.027,-.081,-.237,.281),(.109,-.214,-.52,.205),
       (.216,-.294,-.83,.147),(.244,-.327,-1.017,.124)],skin,20)
for i in range(4):
    quill((.015+.067*i,.23-.144*i,-.22-.221*i),.147-.015*i,ridge)
tail = part('Tail',(0,.659,-.682),body)
begin()
taper([(0,0,0,.122),(-.034,-.04,-.295,.096),(-.147,.002,-.6,.072),
       (-.258,.088,-.89,.057),(-.381,.225,-1.181,.002)],skin,15)
for s in (-1,0,1):
    taper([(-.15,.014,-.654,.054),(-.254+.105*s,.068,-.872,.096),
           (-.336+.23*s,.173,-1.092,.067),(-.44+.29*s,.312,-1.529+.267*abs(s),.001)],
          '71C4C1' if s else brass,10)
part('Plume',(.244,-.327,-1.017),tail)

bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/blender/valley_guardian.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/valley_guardian.glb'),export_format='GLB',
                          export_yup=True,export_attributes=True,export_vertex_color='ACTIVE')
