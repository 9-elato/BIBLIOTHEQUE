"""Build the editable onsen kit and the web mesh. Run from the repository:
blender --background --factory-startup --python-exit-code 1 --python scripts/build_spa_retreat.py
"""
import bpy
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi, atan2, hypot, ceil
from random import Random
import subprocess
import json

ROOT = Path(__file__).resolve().parents[1]
read_plan = """
import {GARDEN_BATHS as baths,SPA_ROOMS as rooms} from './src/forestSpaLayout.js'
import {groves,gardenPaths} from './src/spaGardenPlan.js'
console.log(JSON.stringify({baths,rooms,groves,gardenPaths}))
"""
plan = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', read_plan], cwd=ROOT))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rand = Random(1920)
u = rand.uniform
TAU = 2*pi
up = Vector((0,1,0))

data = {}
layer = 'Garden'
offset_x = 0
def group(key):
    global layer
    layer = key

def rgb(hex_color, gain=1):
    if isinstance(hex_color,str):
        hex_color = hex_color.lstrip('#')
        hex_color = [(int(hex_color[i:i+2],16)/255)**2.2 for i in (0,2,4)]
    return tuple(min(1,c*gain) for c in hex_color[:3])

def add(vertices, faces, colors, smooth=False):
    v,f,c,s = data.setdefault(layer,([],[],[],[]))
    k=len(v)
    v.extend((x+offset_x,-z,y) for x,y,z in vertices)
    f.extend(tuple(k+i for i in face) for face in faces)
    c.extend((*a,1) for a in colors)
    s.extend([smooth]*len(faces))

def rings(rows, colors, smooth=True):
    n=len(rows[0])
    faces=[]
    for i in range(len(rows)-1):
        for j in range(n):
            a=i*n+j
            b=i*n+(j+1)%n
            faces.append((a,a+n,b+n,b))
    k=(len(rows)-1)*n
    faces.extend([tuple(range(n)),tuple(range(k+n-1,k-1,-1))])
    add([p for row in rows for p in row],faces,colors,smooth)

def slab(x,y,z,w,h,d,col,r=.03,turn=0):
    # Chamfer all twelve edges. Lower faces carry a little contact shade.
    hx,hz=w/2,d/2
    r=min(r,hx*.6,hz*.6)
    shape=[(-hx+r,-hz),(hx-r,-hz),(hx,-hz+r),(hx,hz-r),(hx-r,hz),(-hx+r,hz),(-hx,hz-r),(-hx,-hz+r)]
    edge=min(h*.22,r*.54)
    rows=[];colors=[]
    for delta,bevel,t in [(-h/2,edge,.6),(-h/2+edge,0,.76),(h/2-edge,0,1),(h/2,edge,1.09)]:
        row=[]
        for a,b in shape:
            a*=1-bevel/hx
            b*=1-bevel/hz
            row.append((x+a*cos(turn)-b*sin(turn),y+delta,z+b*cos(turn)+a*sin(turn)))
            colors.append(rgb(col,t))
        rows.append(row)
    rings(rows,colors,False)

def branch(a,b,r,s,col,n=8):
    # Tapered roundwood, turned legs, brass rails and pipework.
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    t=axis.orthogonal().normalized()
    v=t.cross(axis)
    sides=[t*cos(i*TAU/n)+v*sin(i*TAU/n) for i in range(n)]
    colors=[rgb(col,u(.74,1)) for i in sides]
    rings([[p+k*d for d in sides] for p,k in [(a,r),(b,s)]],colors+[rgb(c,1.18) for c in colors])

def stone(x,y,z,w,h,d,color,n=9,turn=0,soft=False):
    # Unequal silhouettes, strata and sloping shoulders, including small river pebbles.
    a=[(turn+(i+u(-.15,.15))*TAU/n,u(.84,1.13)) for i in range(n)]
    lean=u(-.22,.22)
    rows=[];colors=[]
    profile=[(-.97,.47,.4),(-.42,.96,.74),(.31,1,1),(.81,.67,1.17),(.96,.36,1.22)]
    if soft: profile=[(-.89,.46,.55),(-.07,1,.88),(.71,.74,1.11),(.99,.27,1.27)]
    if n<=6: profile=[(-.87,.53,.52),(.1,1,.92),(.86,.49,1.24)]
    for height,scale,t in profile:
        row=[]
        for angle,r in a:
            k=r*scale*u(.93,1.04)
            row.append((x+w*(cos(angle)*k+lean*height),y+h*(height+u(-.06,.06)),z+d*sin(angle)*k))
            colors.append(rgb(color,t*u(.83,1.11)))
        rows.append(row)
    rings(rows,colors)

def pine_lamp(x,z,height=.91):
    group('Lanterns')
    stone(x,.07,z,.32,.14,.33,'696657')
    for y,w,c in [(.19,.44,'615744'),(.25,.36,'95896f'),(height-.26,.45,'766951'),(height+.11,.54,'47473a'),(height+.17,.38,'585845'),(height+.22,.22,'746f54')]:
        slab(x,y,z,w,.072,w,c)
    slab(x,height*.48,z,.22,height-.39,.22,'817967')
    for a in (-.157,.157):
        for b in (-.157,.157):
            slab(x+a,height-.07,z+b,.032,.36,.032,'664731')
    stone(x,height+.3,z,.072,.085,.072,'524231',6)
    group('LampGlass')
    slab(x,height-.073,z,.29,.32,.29,'ffe4ac')

def grass(x,y,z,size,n=12):
    # Folded, arched blades. Individual veins catch side light.
    group('Understory')
    for j in range(n):
        a=j*2.4
        r=Vector((cos(a),0,sin(a)))
        across=Vector((-sin(a),0,cos(a)))
        p=Vector((x,y,z))
        h=u(.55,1.12)*size
        mid=p+r*h*.32+up*h*.68
        verts=[p,mid-across*h*.13,mid+up*h*.055,mid+across*h*.13,p+r*h*.88+up*h*u(.42,1.02)]
        c=rgb(rand.choice(['829452','60733e','587446','829761','49715a']))
        add(verts,[(0,1,2),(0,2,3),(1,4,2),(2,4,3)],[rgb(c,t) for t in (.49,1,1.39,.89,1.49)])

def bed(x,z,size,i):
    group('Boulders')
    stone(x,.17,z,size*.99,size*.35,size*.82,'646255',10)
    for j in range(6):
        a=j*2.4;r=u(.52,.84)*size
        xx=x+cos(a)*r;zz=z+sin(a)*r
        w=u(.24,.51)*size
        group('Boulders')
        stone(xx,.12,zz,w,w*u(.64,1.59),w*.95,rand.choice(['857d6f','777366','989381','6a7162']),8)
        group('Moss')
        stone(xx,.18+w*.58,zz,w*.77,w*.36,w*.8,'bfc49f',7)
        grass(xx,.23,zz,u(.31,.74))
    tree(x,z,size,i)
    if i%3:
        for j in range(8):
            a=j*2.398
            group('Flowers')
            stone(x+size*.8*cos(a),.54+u(0,.14),z+size*.8*sin(a),.084,.08,.087,'fff2e1',5)

def tree(x,z,size,i):
    h=(3.35+size*u(1.2,2.8))
    dx=u(-.46,.42)
    trunk=lambda t:Vector((x+dx*t+.12*sin(t*6),h*t,z+.19*t))
    bark=rand.choice(['5b493a','564034','77614c','775b47'])
    group('Woodland')
    for j in range(5):
        branch(trunk(j*.18),trunk((j+1)*.18),size*(.239-.039*j),size*(.197-.038*j),bark)
    for j in range(5):
        a=j*2.4
        branch(trunk(.13),(x+.74*size*cos(a),.23,z+.72*size*sin(a)),.13,.038,bark,6)
    for j in range(7):
        group('Woodland')
        a=j*2.4+i
        t=.37+j*.075
        p=trunk(t)
        q=p+Vector((cos(a),u(.12,.65),sin(a)))*size*.85
        r=q+Vector((cos(a)*.54,u(.52,1.19),sin(a)*.54))*size
        branch(p,q,.09,.059,bark,6)
        branch(q,r,.067,.017,bark,6)
        branch(q,r+Vector((-.48,.25,.4)),.042,.008,bark,5)
        crown=['Maple','Birch','Evergreen'][i%3]
        group(crown)
        for k in range(3):
            tx,ty,tz=r+Vector((u(-.57,.57),u(-.23,.4),u(-.55,.55)))*size
            stone(tx,ty,tz,size*u(.53,1.03),size*u(.38,.74),size*.82,'e5e4d3',7,soft=True)
        # Loose sprays of leaves at the silhouette, tinted by the in-game season.
        if i%3!=2:
            group(crown+'Spray')
            seed=Random(i*731+j)
            for k in range(15):
                theta=k*2.4
                along=Vector((cos(theta),-.36,sin(theta)))
                across=Vector((-sin(theta),0,cos(theta)))
                tip=r+along*size*seed.uniform(.7,1.32)+up*seed.uniform(-.39,.29)
                w=seed.uniform(.074,.147)
                add([tip-along*w*2,tip+across*w,tip+along*w*2,tip-across*w],
                    [(0,1,2),(2,3,0)],[rgb('ece6cf',t) for t in (.53,.86,1.34,1.12)])
            group(crown)
    stone(*trunk(1.02),size*1.12,size*.87,size*1.11,'f3efd9',9,soft=True)

def rock_pool(pool):
    key=pool['id'];x,z=pool['x'],pool['z']
    pts=pool['outline']
    tone=pool['stone']
    # A contiguous retaining wall under the uneven stones keeps the water sealed.
    group('Pool_'+key)
    rows=[];colors=[]
    for k,y,shade in [(1,-.99,.46),(1,.126,.82),(1.02,.153,1),(1.16,.095,.85),(1.18,-.048,.69)]:
        rows.append([(x+a*k,y,z+b*k) for a,b in pts])
        colors.extend(rgb(tone,shade) for p in pts)
    # Open at the waterline. The visible basin bottom is the first cap.
    rings(rows,colors)
    data[layer][1].pop()
    data[layer][3].pop()
    # The dry step and submerged bench align with the character root animation.
    near=z-pool['rz']
    slab(x,.133,near-.17,1.42,.19,.58,tone,.14)
    slab(x,pool['seat']['height']-.1,near+1.02,1.58,.2,.93,tone,.18)
    for j,(a,b) in enumerate(pts):
        if j%2:continue
        xx=x+a*1.107;zz=z+b*1.107
        if abs(xx-x)<.8 and zz<z:continue
        w=u(.29,.52)
        ht=u(.18,.44)
        if zz<z-.45:ht*=.63
        if key=='brook' and zz>z+.84:ht*=2.34
        group('Pool_'+key)
        stone(xx,.09,zz,w,ht,w*u(.84,1.2),rgb(tone,u(.61,1.18)),8)
        if j%6==0:
            group('Moss')
            stone(xx,.094+ht*.84,zz,w*.71,ht*.22,w*.67,'e6e6cc',6)
            grass(x+1.23*a,.115,z+1.24*b,u(.27,.59),8)
        group('Gravel')
        for k in range(3):
            size=u(.055,.17)
            stone(xx+u(-.36,.36),.057,zz+u(-.28,.28),size,size*.65,size,'968a77',5)
    if key=='brook':
        group('Cascade')
        for j in range(4):
            slab(x,.25+j*.36,z+2.04+j*.16,1.7-j*.16,.46,.89,'686957',.19)
        for side in (-1,1):
            stone(x+side*.94,.47,z+2.52,.73,1.26,.81,'656859')
            grass(x+side*.97,1.52,z+2.41,.64)
    # A small plaque on a boulder beside the approach, away from the view axis.
    group('Markers')
    xx=x-1.37;zz=near-.66
    stone(xx,.09,zz,.61,.32,.41,tone,10)
    slab(xx,.539,zz,1.12,.357,.08,'4c4639',.053)
    pine_lamp(x+1.33,near-.68,.71)
    pine_lamp(x-.86,z+pool['rz']+.54,1.03)

def paving(points):
    group('Footpath')
    for (x,z),(tx,tz) in zip(points,points[1:]):
        length=hypot(tx-x,tz-z)
        n=ceil(length/1.03)
        a=atan2(tz-z,tx-x)
        for i in range(n):
            p=(i+.5)/n
            t=i%2
            xx=x+(tx-x)*p
            zz=z+(tz-z)*p
            for side in (-1,1):
                width=.69+side*(.12 if t else -.12)
                delta=side*(.73-width/2)
                slab(xx-delta*sin(a),-.019+u(0,.006),zz+delta*cos(a),length/n-.042,.093,width,
                     rand.choice(['bdb099','ccbfa5','b5af9e','c5b79e','b2a893']),.12,a+u(-.034,.034))
                for k in range(3):
                    w=u(.04,.135);d=side*u(.78,1.07)
                    stone(xx-d*sin(a)+u(-.2,.2),.023,zz+d*cos(a)+u(-.2,.2),w,w*.26,w*.8,'888776',5)

def garden():
    for pool in plan['baths']:rock_pool(pool)
    for i,(x,z,r) in enumerate(plan['groves']):bed(x,z,r,i)
    for j in range(21):
        x=2.9+j*1.41
        # Leave the bend to the lower garden clear, preserving the remaining seeded beds.
        if 24 < x < 29:
            x = 22.2 if x < 26 else 30.5
        z=45.43+u(-.18,.9)
        group('Boulders')
        stone(x,.39,z,1.33,u(.7,1.64),1.12,'656854')
        if j%2==0:tree(x,z+1.19,u(1.06,1.65),j+2)
        group('Moss')
        stone(x,.29,z-.74,1.18,u(.35,1.31),.62,'acb98c',7)
    for j in range(10):
        tree(3.05+u(-.7,.48),28.9+j*1.72,u(1.03,1.64),j)
    # Enclose the banks behind the west falls and the low eastern sunset glade.
    for side in (-1,1):
        for j in range(16):
            x=(4.58 if side<0 else 28.56)+side*u(-.11,.39)
            z=27.95+j*1.16
            group('Boulders')
            stone(x,.17,z,.93,u(.45,1.45),1.14,'68695a',8)
            group('Moss')
            stone(x+side*.43,.72,z+.5,1.03,u(.42,1.08),1.25,'a2be91',7)
            grass(x-side*.38,.51,z,.62)
    for j in range(35):
        x=5.3+j*.655
        if 17.45<x<20.5:continue
        group('Boulders')
        stone(x,.19,27.21,.5,.42,.39,'807e69',7)
        grass(x,.2,27.26,.58,8)
    for path in plan['gardenPaths']:
        paving(path)
def rooms():
    global offset_x
    extension = 2.2-plan['rooms'][0]['bounds'][0]
    # Framed portals, inset panels and warm brass-and-rice-paper sconces.
    for room in plan['rooms']:
        left,right,n,s=room['bounds']
        c=room['door']
        group('Passage')
        for side in (-1,1):
            slab(right+.065,1.51,c+side*1.095,.21,3.02,.135,'775033')
            slab(right+.18,1.48,c+side*1.102,.035,2.88,.022,'c4a171')
            slab(right+.09,.135,c+side*1.1,.25,.27,.196,'5f4435')
        slab(right+.07,3.02,c,.24,.19,2.52,'6c4d37')
        slab(right+.13,3.15,c,.27,.083,2.68,'916b42')
        slab(right+.156,2.87,c,.11,.48,1.76,'543d2e')
        for y in (3.63,3.83):
            slab((right+12.85)/2,y,c,3.82,.11,.16,'78583f')
        for i in range(10):
            slab(9.28+i*.36,3.93,c,.11,.085,s-n-.03,'896e4e')
        for i in range(4):
            for j in range(4):
                slab(9.487+j*.954,-.035,n+(s-n)*(i+.5)/4,.934,.087,(s-n)/4-.019,
                     ['b8b09a','c6b8a0','bbae96','c4b8a6'][(j+3*i)%4])
        for z in (c-1.46,c+1.46):
            slab(9.09,1.86,z,.16,.82,.27,'563e2b')
            for y in (1.54,2.19):slab(9.245,y,z,.32,.053,.29,'b58c55')
            group('LampGlass')
            slab(9.23,1.866,z,.257,.586,.226,'f9db94')
            group('Passage')
            for k in (-.095,.095):slab(9.374,1.866,z+k,.024,.586,.017,'8e673f')
    group('Cypress')
    offset_x = -extension
    # Solid cypress walls with alternating grain, a two-tier bench and stove guard.
    for i in range(35+round(extension/.184)):
        x=2.37+i*.184
        for z in (8.647,12.155):
            slab(x,1.98,z,.179,3.84,.09,rand.choice(['b5865d','c4986d','b78b64','cda57d']))
    for i in range(19):slab(2.37,1.98,8.73+i*.185,.104,3.84,.18,'be9267')
    for y in (.15,3.56,3.79):
        for z in (8.756,12.07):slab(5.59+extension/2,y,z,6.39+extension,.12,.13,'785533')
    for i in range(7):
        slab(2.49+i*.165,.515,10.39,.153,.105,2.82,'bd8e5a')
        slab(2.497,.773+i*.147,10.39,.092,.128,2.84,'b88857')
    for z in (9.18,10.41,11.57):
        for x in (2.62,3.43):slab(x,.233,z,.105,.46,.107,'6c4629')
        slab(2.99,.407,z,1.1,.106,.096,'946440')
    for i in range(4):slab(4.94,.973,11.595+i*.162,2.97,.101,.148,'af7948')
    for x in (3.61,4.94,6.28):
        for z in (11.65,12):slab(x,.489,z,.11,.93,.106,'815338')
    for z in (11.63,12):slab(4.94,.822,z,2.98,.2,.119,'996e42')
    for y in (1.29,1.47,1.65):slab(4.94,y,12.01,2.98,.146,.1,'ba8754')
    offset_x = 0
    group('Stove')
    branch((7.63,.04,9.25),(7.63,.83,9.25),.413,.439,'343332',18)
    for y in (.12,.21,.69,.83):
        branch((7.63,y,9.25),(7.63,y+.035,9.25),.459,.459,'bb9258',18)
    for i in range(24):
        a=i*2.4;r=.37*(i/24)**.5
        stone(7.63+r*cos(a),.93-r*.18,9.25+r*sin(a),.123,.143,.133,rand.choice(['504d45','706962','524744']),7)
    for i in range(10):
        slab(7.083+.123*i,.402,9.73,.067,.8,.069,'956b41')
    for y in (.77,.144):slab(7.63,y,9.73,1.24,.076,.097,'b47d51')
    group('SteamBath')
    offset_x = -extension
    for i in range(13+int(extension/.492)):
        for j in range(7):
            slab(2.6+i*.492,.278+j*.51,15.84,.486,.502,.084,rand.choice(['a8b2a1','abb8b1','b6c6bf','bdcbc1']))
    slab(2.99,.48,14.15,1.16,.164,2.89,'b9bdac',.079)
    slab(2.96,.21,14.15,.97,.44,2.75,'8a978f')
    slab(2.472,1.01,14.15,.148,.92,2.89,'b7c4b8')
    for j in range(12):slab(2.61,1.02,12.853+j*.235,.073,.81,.21,'90a295')
    for z in (12.671,15.69):
        branch((2.52,.71,z),(2.52,2.62,z),.026,.026,'af946d')
    offset_x = 0
    for x in (4.78,6,7.22):
        branch((x,1.52,15.71),(x,1.87,15.71),.18,.25,'92704a',14)
        for j in range(4):branch((x-.22,1.57+j*.079,15.71),(x+.22,1.57+j*.079,15.71),.041,.041,'bb915f')
    group('Terracotta')
    offset_x = -extension/2
    for z in (16.224,19.626):
        for i in range(18):
            a=pi*(i+.5)/18
            slab(4.53+1.42*cos(a),1.94+1.42*sin(a),z,.245,.275,.175,
                 rand.choice(['9a5435','b97150','c1865f']),.016,a)
        for i in range(8):
            for x in (3.11,5.95):slab(x,.12+i*.24,z,.273,.23,.178,'aa6749')
    for i in range(18):
        slab(4.53,.047,16.64+i*.149,1.89,.044,.145,'b18b60')
    for z in (16.66,19.13):
        for j in range(3):
            group('Terracotta')
            branch((2.68,.05,z+j*.22),(2.68,.273,z+j*.22),.092,.086,'d09854')
            group('LampGlass')
            stone(2.68,.32,z+j*.22,.036,.099,.034,'ffdf8c',6)

    offset_x = 0

def furniture():
    # Carved fireplace surround and log basket, turned door handles, pool edging and pavilion.
    group('Library')
    for z in (.44,3.76):
        for i in range(8):
            slab(8.24,.129+i*.261,z,.28,.247,.482,rand.choice(['ae987d','bbab8f','9e8669']),.027)
        for y in (.1,1.97):slab(8.27,y,z,.32,.17,.62,'c8b596')
    for i in range(13):
        slab(8.23,1.801,.879+i*.204,.24,.367,.197,'ad9577')
    for y,d in [(2.02,4.19),(2.13,4.31),(2.455,4.06),(2.54,4.39)]:
        slab(8.023,y,2.1,.914,.104,d,'67513b')
    for i in range(5):
        y=.27+.14*i
        branch((8.225,y,1.04+i*.13),(8.234,y,3.11-i*.13),.109,.083,'553d29')
    for i in range(3):
        if i==1:continue  # moving locker door has trim parented in the scene
        z=-5.45+i*.78
        for a in (-.255,.255):
            slab(16.898,1,z+a,.045,1.69,.034,'9c7445')
        for y in (.16,1.86):slab(16.898,y,z,.045,.033,.54,'977046')
    # Recessed panels finish the end of the passage and its solid east return.
    group('Passage')
    for j in range(15):
        slab(9.115+j*.237,1.94,19.793,.229,3.81,.088,'8b7153')
    for a,b in [(6.86,8.6),(11.6,19.784)]:
        n=ceil((b-a)/.233)
        for j in range(n):
            slab(12.789,1.946,a+(j+.5)*(b-a)/n,.089,3.86,(b-a)/n-.007,'897556')
        for y in (.138,1.066,3.637):
            slab(12.711,y,(a+b)/2,.082,.119,b-a,'664d31')
    group('Poolside')
    for z in (1.295,15.905):
        for i in range(13):
            slab(19.788+i*.385,.104,z,.378,.11,.297,'d1c6ae')
    for x in (19.56,24.64):
        for i in range(39):
            slab(x,.108,1.671+i*.364,.265,.115,.354,rand.choice(['c5c2af','c7bfaa','cfc8b2']))
    # Library deck folding furniture and pavilion battens.
    for x,z in [(16.7,14),(24.5,24)]:
        for s in (-1,1):
            branch((x+s*.55,.12,z-1.08),(x+s*.55,.354,z+1.08),.033,.044,'a97941')
            branch((x+s*.55,.33,z-1.08),(x+s*.55,.09,z+1.08),.034,.041,'86613d')
            branch((x+s*.6,.226,z),(x+s*.528,.226,z),.057,.057,'d8b669')
    for i in range(18):
        slab(12.041+i*.166,2.579,23.32,.113,.13,2.356,'9d7750')
    for x in (12.45,14.45):
        for y in (.167,2.453):slab(x,y,23.9,.236,.204,.226,'60442f')
        branch((x,1.867,23.9),(x,2.64,22.95),.069,.069,'806546')

garden()
rooms()
furniture()
mat=bpy.data.materials.new('Spa | mineral pigment')
mat.use_nodes=True
mat.use_backface_culling=False
bsdf=mat.node_tree.nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value=.88
attr=mat.node_tree.nodes.new('ShaderNodeVertexColor')
attr.layer_name='Pigment'
mat.node_tree.links.new(attr.outputs['Color'],bsdf.inputs['Base Color'])
total=0
for name,(verts,faces,colors,smooth) in data.items():
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat)
    mesh.polygons.foreach_set('use_smooth',smooth)
    color=mesh.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    mesh.color_attributes.active_color=color
    color.data.foreach_set('color',[v for c in colors for v in c])
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    total+=sum(len(p)-2 for p in faces)
print('Spa geometry:',len(data),'batches,',total,'triangles')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_location=(16,-31,0)
        area.spaces.active.region_3d.view_distance=32
        area.spaces.active.shading.color_type='VERTEX'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/blender/spa_retreat.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/spa_retreat.glb'),export_format='GLB',
                           export_yup=True,export_animations=False,export_texcoords=False,
                           export_materials='EXPORT',export_normals=True)
