"""Build the pearl valley dragon. Run Blender --background --python scripts/build_valley_guardian.py.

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

sculpt.mat.name = 'Pearl satin'
sculpt.bs.inputs['Roughness'].default_value = .48
sculpt.bs.inputs['Metallic'].default_value = .025
skin, shadow, ridge, breast = 'F8F5F6','595469','E9E4F1','D3DDF2'
pearl, glow = 'FFFDF8','D6FCFF'


def part(name, p=(0,0,0), parent=None, pair=False):
    # Smooth the stone grain from the shared sculpt brushes on pearl scales.
    for i,rgba in enumerate(sculpt.colors):
        if min(rgba[:3]) > .47 and name not in ('Sail','Eye'):
            normal=.965/max(rgba[:3])
            sculpt.colors[i]=tuple(c*(.19+.81*normal) for c in rgba[:3])+(1,)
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


begin()
form([(-1.09,.64,.098,.093),(-.89,.677,.396,.342),(-.51,.71,.576,.494),
      (-.16,.76,.575,.548),(.28,.806,.486,.506),(.57,.829,.422,.458),
      (.774,.845,.302,.35),(.886,.81,.056,.087)])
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
        taper([(-.049,.149,0,.059),(-.02,.06,0,.148),(0,0,0,.159),(.025,-.205,-.058,.166),(.02,-.401,.009,.126),
               (.006,-.57,.118,.103),(.008,-.626,.14,.118)],skin,16)
    else:
        ball((.002,-.144,.048),(.232,.325,.316),skin,22)
        taper([(.019,-.226,.062,.17),(.065,-.394,-.119,.137),
               (.038,-.516,-.06,.113),(.01,-.595,.106,.122)],skin,14)
    y = -.638 if fore else -.604
    ball((.008,y+.011,.167),(.175,.103,.224),skin,18)
    for i in (-1,0,1):
        x = .009+.109*i
        z = .318-.037*abs(i)
        ball((x,y,z),(.076,.083,.124),ridge,12)
        taper([(x,y+.002,z+.07,.043),(x+.006*i,y-.013,z+.117,.034),
               (x+.017*i,y-.066,z+.168,.003)],shadow,8)
    part('Fore' if fore else 'Hind',(.362,.743,.413) if fore else (.414,.712,-.532),body,True)

begin()
taper([(0,-.16,-.087,.339),(0,.082,.059,.355),(0,.348,.222,.309),
       (0,.551,.35,.296),(0,.69,.409,.22)],skin,26)
for i,(x,back,y) in enumerate(sculpt.verts):
    if -back>.562*y+.12:
        t=max(0,min(1,(.24-abs(x))/.089))
        tint(i,breast,t*(.77+.17*cos(41*(y-abs(x)*.4))))
neck = part('Neck',(0,.93,.409),body)

# Low rounded brow, short muzzle and a shallow crease following the jaw.
begin()
form([(-.47,.027,.04,.035),(-.375,.046,.365,.31),(-.2,.05,.514,.422),
      (.035,.031,.58,.449),(.227,.012,.552,.386),(.38,-.023,.474,.302),
      (.493,-.055,.337,.212),(.569,-.075,.203,.154),(.606,-.085,.095,.09),
      (.614,-.088,.012,.012)],skin,'EEE8F5',44)
for s in (-1,1):
    def point(x,y,z):
        return (s*x,y,z)
    # Small, soft-tipped cheek fins, flush with the head.
    taper([(*point(.432,.07,.04),.104),(*point(.534,.055,-.044),.085),
           (*point(.609,.092,-.17),.066),(*point(.625,.13,-.228),.041),
           (*point(.624,.144,-.248),.003)],skin,16)
    ball(point(.085,-.014,.586),(.021,.01,.013),'B196A2',12)
    taper([(*point(0,-.136,.61),.006),(*point(.105,-.15,.593),.008),
           (*point(.212,-.163,.549),.008),(*point(.312,-.157,.488),.007),
           (*point(.409,-.125,.412),.002)],'B696A1',8)
head = part('Crown',(0,.686,.399),neck)
head.scale=(1.075,1,.90)

begin()
taper([(0,-.068,0,.123),(.015,.023,-.06,.124),(.042,.117,-.19,.103),
       (.049,.154,-.254,.071),(.052,.17,-.29,.045),(.052,.175,-.308,.002)],skin,22,5)
part('Crescent',(.246,.341,-.118),head,True)

begin()
sculpt.transform=Matrix.Rotation(.58,4,'Y')@Matrix.Rotation(-.34,4,'X')@Matrix.Rotation(.12,4,'Z')
# One continuous convex eye. Nested spheres fighting for the same depth
# cause noisy iris edges when the valley camera is in motion.
layers=[(-.103,.06,.061,skin),(-.037,.164,.139,skin),
        (-.009,.178,.151,'C4BFDD'),(.014,.166,.145,'8889A3'),
        (.022,.162,.141,'ECF6FF'),(.034,.146,.139,'D4F2FF'),
        (.04,.131,.138,'397398'),(.057,.126,.132,'55CEF7'),
        (.073,.106,.12,'93E8FF'),(.078,.076,.105,'7DDEFF'),
        (.08,.071,.101,'141931'),(.094,.048,.07,'091021'),
        (.101,.003,.003,'0B1628')]
ring_mesh([[(w*sin(tau*i/32)-max(0,z-.021)*.48,h*cos(tau*i/32),z*.73) for i in range(32)]
           for z,w,h,c in layers],shadow)
for i in range(len(sculpt.verts)):
    tint(i,layers[i//32][3],1)
ball((-.059,.044,.071),(.021,.024,.009),'FFFCEC',12)
ball((.002,-.052,.071),(.011,.011,.008),glow,10)
part('Eye',(.298,.056,.428),head,True)

begin()
form([(-.065,.02,.09,.06),(.046,.024,.306,.097),(.164,.036,.296,.091),
      (.269,.043,.209,.067),(.31,.06,.109,.058),(.337,.067,.038,.021)],
     'F3EDF3',breast,24)
part('Chin',(0,-.239,.246),head)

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
            sculpt.colors.append((.87,.825,.90,1))
            v = len(sculpt.verts)-1
            tint(v,'FFFBF8',(.14+.7*sin(pi*t)**2)*sin(pi*u)**.7)
            tint(v,'C4CCE7',.68*t**9)
            if a and b:
                sculpt.polys.append((v-12,v-11,v,v-1))
    cord([sail(j,k/20,1) for k in range(21)],[.011]*21,ridge,7)
for i in range(5):
    radius = .083 if i in (0,4) else .031
    cord([rib(i,j/18) for j in range(19)],
         [radius*(1-.92*j/18) if i else .086+.016*j/18 for j in range(19)],skin,10)
part('Sail',(.392,1.011,-.011),body,True)

# Ribbon-like paired stabilisers at the hips and on the flexible tail tip.
def fins(origin, length, span, rise):
    x,y,z=origin
    for side in (-1,1):
        for j in range(3):
            start=len(sculpt.verts)
            for i in range(13):
                t=i/12
                r=sin(pi*t)**.68
                for b in range(6):
                    u=b/5
                    s=(j+u)/3
                    dx=span*side*(s*(.68*t+.39*r)+.10*t)
                    dy=rise*t*t+span*(.09*sin(pi*s)+.055*sin(pi*u))*r
                    dz=length*t*(1-.13*s+.14*sin(pi*s)) + .04*sin(pi*u)*r
                    sculpt.verts.append((x+dx,-z+dz,y+dy))
                    sculpt.colors.append((.85,.81,.91,1))
                    v=len(sculpt.verts)-1
                    tint(v,'B9C4E8',t*.85)
                    tint(v,pearl,.68*(1-sin(pi*u)))
                    if b and i:
                        face=(v-7,v-6,v,v-1)
                        sculpt.polys.append(face if side==1 else face[::-1])

begin()
taper([(0,0,0,.358),(.027,-.081,-.237,.281),(.109,-.214,-.52,.205),
       (.216,-.294,-.83,.147),(.244,-.327,-1.017,.124)],skin,20)
fins((.061,-.08,-.201),.82,.64,.16)
tail = part('Tail',(0,.659,-.682),body)
begin()
taper([(0,0,0,.122),(-.034,-.04,-.295,.096),(-.147,.002,-.6,.072),
       (-.188,.088,-.96,.052),(-.18,.325,-1.49,.003)],skin,16)
fins((-.147,.012,-.6),.95,.51,.318)
part('Plume',(.244,-.327,-1.017),tail)

bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/blender/valley_guardian.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/valley_guardian.glb'),export_format='GLB',
                          export_yup=True,export_attributes=True,export_vertex_color='ACTIVE')
