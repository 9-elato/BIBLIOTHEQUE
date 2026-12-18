"""Sculpt the figures and specimens. Run Blender in background, --python scripts/build_conservatory.py."""
import bpy
from pathlib import Path
from math import pi, sin, cos, exp
from mathutils import Vector, Matrix
from random import Random

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rand = Random(1806)
tau = 2*pi
up = Vector((0,1,0))
mat = bpy.data.materials.new('Limestone and mineral glazes')
mat.use_nodes = True
mat.use_backface_culling = False
bs = mat.node_tree.nodes['Principled BSDF']
bs.inputs['Roughness'].default_value = .79
pigment = mat.node_tree.nodes.new('ShaderNodeVertexColor')
pigment.layer_name = 'Pigment'
mat.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])

def begin():
    global verts, polys, colors, transform
    verts, polys, colors = [], [], []
    transform = Matrix.Identity(4)

def flush(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],polys)
    mesh.materials.append(mat)
    mesh.polygons.foreach_set('use_smooth',[True]*len(polys))
    col = mesh.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    col.data.foreach_set('color',[c for row in colors for c in row])
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    print(name,len(verts),'vertices')

def ring_mesh(rows,col):
    k = len(verts)
    n = len(rows[0])
    base = [(int(col[i:i+2],16)/255)**2.2 for i in (0,2,4)]
    for j,row in enumerate(rows):
        for i,v in enumerate(row):
            x,y,z = transform @ Vector(v)
            verts.append((x,-z,y))
            grain = (.85+.11*sin(15*x+4*sin(y*12)+3*z)+rand.uniform(-.055,.055))
            colors.append((*[min(1,c*grain) for c in base],1))
            if j:
                a=k+(j-1)*n+i
                b=k+(j-1)*n+(i+1)%n
                polys.append((a,a+n,b+n,b))
    k2 = k+(len(rows)-1)*n
    polys.extend([tuple(range(k,k+n)),tuple(reversed(range(k2,k2+n)))])

def ball(p,d,c,n=10):
    rows=[]
    for j in range(n//2+1):
        b=3.11*(j/(n//2)-.5)
        rows.append([(p[0]+d[0]*cos(b)*cos(i*tau/n),p[1]+d[1]*sin(b),p[2]+d[2]*cos(b)*sin(i*tau/n)) for i in range(n)])
    ring_mesh(rows,c)

def cord(points,radii,c,n=7):
    points=[Vector(p) for p in points]
    rows=[]
    prior=None
    for j,p in enumerate(points):
        v=(points[min(j+1,len(points)-1)]-points[max(0,j-1)]).normalized()
        a=(prior-v*prior.dot(v)).normalized() if prior is not None else v.orthogonal().normalized()
        b=a.cross(v)
        rows.append([p+(a*cos(tau*i/n)+b*sin(tau*i/n))*radii[j] for i in range(n)])
        prior=a
    ring_mesh(rows,c)

stone='e2d7bd'
shade='988b77'
moss='7d8950'
def vine(x,h,z,r):
    pts=[]
    for i in range(22):
        a=i*.52
        p=(x+cos(a)*r,h*i/21,z+sin(a)*r)
        pts.append(p)
        ball((p[0]+cos(a)*.03,p[1],p[2]+sin(a)*.04),(.059,.039,.06),rand.choice(['70884c','95a663','476a48']),6)
    cord(pts,[.012]*22,'686f47',5)

def face(kind):
    ball((0,.065,0),(.153,.205,.164),stone,22)
    ball((0,-.038,.025),(.116,.102,.12),stone,14)
    cord([(0,.086,.146),(0,.005,.186),(0,-.007,.172)],[.013,.025,.021],'d7cbb6',8)
    for side in [-1,1]:
        x=side*.066
        ball((x,.056,.145),(.04,.012,.013),'b2a68e',10)
        ball((side*.146,.034,0),(.022,.042,.032),stone)
        cord([(x-side*.04,.082,.161),(x,.106 if kind=='turn' else .09,.15),(x+side*.046,.077,.103)],[.006,.012,.005],stone)
    ball((0,-.055,.143),(.037,.016 if kind=='turn' else .006,.006),shade)
    for j in range(13):
        a=j*tau/13
        p=(.116*cos(a),.192+.028*sin(a*3),.11*sin(a)-.032)
        ball(p,(.067,.084,.068),'c6bca9',9)
        if kind=='gorgon':
            # Turn the serpents away from the lowered face.
            path=[Vector(p)+Vector((cos(a)*(.21*t+.071*sin(t*8)),.23*sin(4*t+j*.21)+.06, sin(a)*(.16*t+.05*sin(t*7)))) for t in (i/12 for i in range(13))]
            cord(path,[.028+.01*cos(k*.25) for k in range(13)],'c4c1a7',8)
            ball(path[-1],(.041,.035,.047),stone)
            ball(path[-1]+Vector((.025,.013,.028)),(.007,.007,.007),'7d8566',6)
        elif sin(a)<.3:
            ball((.12*cos(a),.063,.13*sin(a)-.05),(.058,.16,.071),'bfb39c',8)
    if kind=='walker':
        for i in range(13):
            ball((rand.uniform(-.105,.105),.266,rand.uniform(-.085,.073)),(.047,.019,.045),moss,7)

def body(kind):
    # Weight-bearing and free legs have separate knees under the pleats.
    stride=.235 if kind=='walker' else .075
    for s in (-1,1):
        foot=(s*.107,.088,s*stride)
        cord([(s*.092,.86,0),(s*.11,.41,s*stride*.44+.053),foot],[.102,.079,.049],stone,10)
        ball((foot[0],.061,foot[2]+.073),(.073,.057,.14),stone)
    rows=[]
    for y,w,d,t in [(.135,.295,.17,1),(.21,.289,.165,1),(.6,.242,.134,.51),(.9,.193,.148,.21),(1.06,.153,.108,.1),(1.16,.17,.139,0),(1.304,.239,.161,0),(1.395,.221,.115,0),(1.455,.088,.089,0)]:
        row=[]
        for i in range(64):
            a=tau*i/64
            fold=1+.069*sin(15*a+y*3)+.059*sin(8*a-y*2)
            row.append((w*cos(a)*fold,y+t*.049*sin(4*a),d*sin(a)*fold+stride*t*cos(a)))
        rows.append(row)
    ring_mesh(rows,'d7ccb5')
    cord([(0,1.37,0),(0,1.56,0)],[.104,.074],stone,12)
    for i in range(5):
        pts=[(.202-.41*t,1.394-.21*sin(t*2.38)-.023*i,.067+.104*sin(t*pi)) for t in (j/12 for j in range(13))]
        cord(pts,[.017]*13,'e6d9c0')
    arms={
      'walker':[(.32,1.09,-.13,.39,.83,-.13),(.28,1.12,.11,.22,.95,.29)],
      'reach':[(.29,1.12,.034,.21,.9,.138),(.42,1.25,.23,.51,1.4,.44)],
      'watch':[(.3,1.06,.09,.076,1.16,.32),(.3,1.06,.09,.076,1.16,.33)],
      'turn':[(.23,1.13,.14,.05,1.26,.24),(.43,1.16,-.07,.52,.97,.07)],
      'gorgon':[(.31,1.07,.02,.1,.94,.18),(.3,1.1,.05,.13,1.09,.2)]}
    for s,(ex,ey,ez,x,y,z) in zip((-1,1),arms[kind]):
        shoulder=(s*.206,1.326,0)
        ball(shoulder,(.093,.088,.105),stone)
        hand=(x*s,y,z)
        cord([shoulder,(s*ex,ey,ez),hand],[.081,.061,.036],stone,12)
        ball(hand,(.053,.042,.064),stone)
        for j in range(4):
            tip=(s*x-.03+j*.02,y-.017+j*.004,z+.099)
            cord([hand,(tip[0],y+.006,z+.063),tip],[.015,.011,.007],stone,6)
        if s==1 and kind=='reach':
            cord([hand,(x,y+.21,z+.046)],[.007,.005],moss)
            for i in range(6):
                ball((x+.036*cos(i),y+.21+.036*sin(i),z+.046),(.027,.025,.021),'f2a89a',7)
    vine(0,1.09,0,.24)
    for i in range(19):
        ball((rand.uniform(-.31,-.11),1.405+rand.uniform(-.013,.034),rand.uniform(-.056,.075)),(.057,.026,.041),moss,6)
    for i in range(3):
        cord([(-.107+.02*i+.013*sin(j*3),.31+.029*j+.12*i,.161-.002*j) for j in range(8)],[.004]*8,shade,5)

def skeleton():
    bone='e5cf9f'
    spine=[(-2.79,.97,-.18),(-1.82,1.21,.12),(-.77,1.55,.04),(0,1.61,0),(.84,1.52,0),(1.45,1.81,0),(1.91,2.24,0)]
    cord(spine,[.02,.052,.083,.095,.087,.067,.07],bone)
    for a,b in zip(spine,spine[1:]):
        for i in range(6):
            p=Vector(a).lerp(Vector(b),i/6)
            ball(p,(.072,.085,.085),bone,8)
            cord([p,p+Vector((-.03,.15,0))],[.036,.017],bone)
    for s in (-1,1):
        for i in range(11):
            x=-.63+.142*i
            cord([(x,1.56,0),(x-.06,1.49,s*.26),(x-.08,1.22,s*.32),(x-.14,1.03+.013*(i-5)**2,s*.1)],[.028,.025,.02,.012],bone)
        for x in (-.7,.78):
            y=.94 if x<0 else .72
            pts=[(x,1.47,s*.23),(x+.29*s,y,s*.32),(x-.24*s,.39,s*.32),(x,.16,s*.32)]
            cord(pts,[.092,.075,.059,.04],bone,10)
            for p in pts:ball(p,(.092,.091,.093),bone)
            for i in range(3):cord([pts[-1],(x+.29,.094,s*.32+(i-1)*.11)],[.039,.013],bone)
        ball((2.03,2.26,s*.17),(.09,.078,.035),'634a37')
    ball((2,2.23,0),(.273,.239,.19),bone,13)
    ball((2.24,2.16,0),(.279,.111,.14),bone)
    ball((2.19,2.001,0),(.301,.048,.121),bone)
    for i in range(6):cord([(2.14+i*.056,2.13,.094),(2.14+i*.056,2.028,.094)],[.03,.004],bone)

if __name__ == '__main__':
    for name in ('walker','watch','reach','gorgon','turn'):
        begin()
        body(name)
        if name=='walker':
            flush(name)
            begin()
            face(name)
            flush('listening')
        else:
            transform=Matrix.Translation((0,1.56,0))@Matrix.Rotation({'turn':-1.82,'gorgon':-.33,'reach':.61}.get(name,.04),4,'Y')@Matrix.Rotation(.18,4,'X')
            face(name)
            flush(name)
    begin()
    skeleton()
    flush('skeleton')
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/blender/conservatory.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(root/'public/models/conservatory.glb'),export_format='GLB',export_yup=True,export_attributes=True,export_vertex_color='ACTIVE',export_materials='EXPORT')
