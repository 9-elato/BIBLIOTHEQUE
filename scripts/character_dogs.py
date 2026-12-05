"""Shared designer-toy proportions and tailored Rado/Jindo clothing.

Called by build_character_cast.py; all authored limb pivots stay intact.
"""
import math
import bpy
import bmesh
from mathutils import Vector, Euler
from dog_sculpt import surface,join_head_regions,front_hit
from dog_clothing import textile_finish,tube_uv,tailor_torso,garment_roles,continuous_scarf,soft_ear_shading

_fox_eye=None


def build_dog(root,jindo,helpers):
    global _fox_eye
    material,sphere,box,curve,lettering,parent_world,remove,rgba=(helpers[k] for k in ['material','sphere','box','curve','lettering','parent_world','remove','rgba'])
    curve_source,letter_source=curve,lettering
    def curve(*values,**options):
        obj=curve_source(*values,**options)
        obj.data.resolution_u=4;obj.data.bevel_resolution=2
        return obj
    def lettering(*values,**options):
        obj=letter_source(*values,**options)
        obj.data.resolution_u=4;obj.data.bevel_depth=0;obj.data.extrude=.0015
        return obj
    source=helpers['SOURCE']
    body=bpy.data.objects['LabradorBody']
    root['designRevision']='designer-toys-v1-rounded-volume-and-draped-fabric'
    root['eyeShape']='same rounded mesh as fox Eye L'
    root['coatColor']='#FFFDF7' if jindo else '#F3DDBB'

    def fabric(old,name,color,roughness=.97):
        # Keep the subtle textile normal map, but remove the baked old tint.
        mat=bpy.data.materials[old].copy();mat.name=name;mat.diffuse_color=rgba(color)
        shader=mat.node_tree.nodes.get('Principled BSDF')
        for link in list(shader.inputs['Base Color'].links):mat.node_tree.links.remove(link)
        shader.inputs['Base Color'].default_value=rgba(color)
        shader.inputs['Roughness'].default_value=roughness
        shader.inputs['Specular IOR Level'].default_value=.06
        return mat

    fur=material('Jindo / ivory white coat' if jindo else 'Rado / cream beige coat','FFFDF7' if jindo else 'F3DDBB',.63,.27)
    ear_fur=fur
    jersey=fabric('Uniform / red fabric','Jindo / grey sweatshirt' if jindo else 'Rado / red jersey','93938F' if jindo else 'C92538',.86 if jindo else .80)
    white=fabric('Uniform / white details','Clothing / soft white fabric','FFF6E7',.96)
    knit=fabric('Scarf / red knit','Jindo / red terry wristband' if jindo else 'Rado / red scarf knit','C42330' if jindo else 'C92538',.91)
    knit_white=fabric('Scarf / cream knit','Rado / cream scarf knit','FFF3DD',.91)
    ink=material('Eyes / shared round onyx','12110F',.28,.38)
    nose_mat=material('Nose / espresso','211E18',.43,.27)
    smile=material('Smile / soft dark line','47372C',.70,.12)
    grey_dark=fabric('Uniform / red fabric','Jindo / ribbed cuffs','747570',.99)
    textile_finish(grey_dark,'rib')
    gold=material('Arsenal / warm gold embroidery','D8B56B',.88,.08)
    for mat,kind in [(jersey,'fleece' if jindo else 'jersey'),(white,'jersey'),(knit,'knit'),(knit_white,'knit')]:textile_finish(mat,kind)
    mapping={'Fur / warm cream':fur,'Fur / folded ear':ear_fur,'Uniform / red fabric':jersey,
        'Scarf / red knit':knit,'Scarf / cream knit':knit_white}
    for obj in root.children_recursive:
        if obj.type!='MESH':continue
        for i,mat in enumerate(obj.data.materials):
            if mat and mat.name in mapping:obj.data.materials[i]=mapping[mat.name]

    def mesh(name,vertices,faces,mats,parent=body):
        data=bpy.data.meshes.new(name);data.from_pydata(vertices,[],faces);data.update()
        obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
        for mat in mats:data.materials.append(mat)
        parent_world(obj,parent)
        for p in data.polygons:p.use_smooth=True
        return obj

    def tube(name,levels,mat,parent=body,sides=40):
        vertices,faces=[],[]
        if len(levels)==2:
            # A sewn band has a thin inner wall and turned edges, rather
            # than a filled polygon lid running through the paw.
            thickness=.018 if jindo else .012
            rings=levels+[(x,y,z,max(.01,rx-thickness),max(.01,ry-thickness)) for x,y,z,rx,ry in reversed(levels)]
            for x,y,z,rx,ry in rings:
                for i in range(sides):
                    a=math.tau*i/sides;vertices.append((x+rx*math.cos(a),y+ry*math.sin(a),z))
            for j in range(4):
                for i in range(sides):
                    n=(i+1)%sides;k=(j+1)%4
                    faces.append((j*sides+i,k*sides+i,k*sides+n,j*sides+n))
            obj=mesh(name,vertices,faces,[mat],parent)
            tube_uv(obj,4,sides)
            return obj
        for j,(x,y,z,rx,ry) in enumerate(levels):
            for i in range(sides):
                a=math.tau*i/sides;vertices.append((x+rx*math.cos(a),y+ry*math.sin(a),z))
                if j:
                    q=j*sides+i;n=j*sides+(i+1)%sides
                    faces.append((q,n,n-sides,q-sides))
        faces.append(tuple(range(sides)))
        faces.append(tuple(reversed([(len(levels)-1)*sides+i for i in range(sides)])))
        obj=mesh(name,vertices,faces,[mat],parent)
        tube_uv(obj,len(levels),sides)
        if len(levels)>3:
            soft=obj.modifiers.new('Soft cloth curvature','SUBSURF');soft.levels=1
        return obj

    def ribbed_band(name,side,mat,parent,wristband=False):
        # Turned, padded cuff edges and an actual hollow interior. The rib
        # relief fades out at the folds, keeping the wrist opening soft.
        section=[(1.18,.224,.202),(1.17,.232,.210),(1.145,.231,.209),(1.10,.221,.199),
            (1.08,.211,.189),(1.07,.204,.182),(1.08,.196,.174),(1.10,.204,.182),
            (1.145,.213,.191),(1.17,.215,.193)]
        vertices=[];faces=[];sides=48
        for row,(z,rx,ry) in enumerate(section):
            if row<6:
                padding=.004 if row in [0,5] else .007
                rx+=padding;ry+=padding
            if wristband:z=1.10+(z-1.125)*.60;rx+=.008;ry+=.008
            cx=side*(.85+(1.29-z)*.324);cy=-.18-(1.29-z)*.268
            for i in range(sides):
                a=math.tau*i/sides
                rib=.0015*math.cos(24*a)*math.sin(math.pi*row/(len(section)-1))**2
                vertices.append((cx+(rx+rib)*math.cos(a),cy+(ry+rib)*math.sin(a),z))
        for row in range(len(section)):
            next_row=(row+1)%len(section)
            for i in range(sides):
                n=(i+1)%sides
                faces.append((row*sides+i,next_row*sides+i,next_row*sides+n,row*sides+n))
        obj=mesh(name,vertices,faces,[mat],parent)
        bm=bmesh.new();bm.from_mesh(obj.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(obj.data);bm.free()
        tube_uv(obj,len(section),sides)
        obj['cuffFinish']='hollow turned edges with shallow soft ribbing'
        return obj

    def soft_tail(name,anchors,radii,parent):
        # A round, tapered sweep with parallel-transport frames and a rounded
        # cap. Anchors leave room inside the curl for a smooth inner surface.
        anchors=[Vector(p) for p in anchors];centers=[];widths=[]
        def sample(a,b,c,d,t):
            return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
        for i in range(len(anchors)-1):
            for step in range(10):
                t=step/10
                centers.append(sample(anchors[max(0,i-1)],anchors[i],anchors[i+1],anchors[min(len(anchors)-1,i+2)],t))
                widths.append(max(.01,sample(radii[max(0,i-1)],radii[i],radii[i+1],radii[min(len(radii)-1,i+2)],t)))
        centers.append(anchors[-1]);widths.append(radii[-1])
        tangent=(centers[-1]-centers[-2]).normalized()
        for step in range(1,7):
            angle=math.pi*.5*step/6
            centers.append(anchors[-1]+tangent*radii[-1]*math.sin(angle))
            widths.append(max(.0001,radii[-1]*math.cos(angle)))
        vertices=[];faces=[];previous=None;normal=None;sides=24
        for j,(center,radius) in enumerate(zip(centers,widths)):
            tangent=(centers[min(j+1,len(centers)-1)]-centers[max(0,j-1)]).normalized()
            if previous is None:normal=tangent.cross(Vector((0,0,1))).normalized()
            else:normal=previous.rotation_difference(tangent)@normal
            normal=(normal-tangent*normal.dot(tangent)).normalized();binormal=tangent.cross(normal)
            for i in range(sides):
                a=math.tau*i/sides;vertices.append(tuple(center+radius*(normal*math.cos(a)+binormal*math.sin(a))))
                if j:
                    q=j*sides+i;n=j*sides+(i+1)%sides;faces.append((q,q-sides,n-sides,n))
            previous=tangent
        faces.append(tuple(reversed(range(sides))))
        obj=mesh(name,vertices,faces,[fur],parent)
        uv=obj.data.uv_layers.new(name='Short coat UV')
        for polygon in obj.data.polygons:
            seam=any(obj.data.loops[i].vertex_index%sides==sides-1 for i in polygon.loop_indices)
            for loop in polygon.loop_indices:
                index=obj.data.loops[loop].vertex_index;u=(index%sides)/sides
                if seam and u==0:u=1
                uv.data[loop].uv=(u,(index//sides)/(len(centers)-1))
        return obj

    # Replace the old joined fur fragments with one quiet body volume. The
    # authored arm/leg containers and their pivots remain the runtime rig.
    remove(bpy.data.objects['Body_material_3'])
    belly=sphere('Dog belly',(0,.025,1.01),(.65,.51,.66),fur,body)
    remove(bpy.data.objects['Body_material_6'])
    levels=[(.55,.60,.44),(.58,.66,.49),(.69,.72,.54),(1.00,.76,.58),
        (1.28,.73,.56),(1.48,.65,.48),(1.64,.54,.39),(1.75,.41,.31),(1.80,.33,.26)]
    shirt=tube('Body_material_6',[(0,.015,z,rx*(.98 if jindo else 1.02),ry) for z,rx,ry in levels],jersey)
    bpy.context.view_layer.objects.active=shirt
    bpy.ops.object.modifier_apply(modifier=shirt.modifiers[0].name)
    bm=bmesh.new();bm.from_mesh(shirt.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(shirt.data);bm.free()
    for side,label in [(-1,'L'),(1,'R')]:
        arm=bpy.data.objects['LabradorArm'+label]
        leg=bpy.data.objects['LabradorLeg'+label]
        for node in [arm,leg]:
            for child in list(node.children):remove(child)
        hand=sphere('Arm'+label+'_material_0',(side*.85,-.18,1.29),(.24,.215,.385),fur,arm)
        for v in hand.data.vertices:
            x,y,z=v.co
            v.co.x=x*(.88+.12*math.exp(-((z+.36)/.50)**2))-side*.52*z
            v.co.y+=.45*z-.03*max(0,-z)
        foot=sphere('Leg'+label+'_material_0',(side*.35,-.045,.36),(.30 if jindo else .32,.34,.40),fur,leg)
        for v in foot.data.vertices:
            x,y,z=v.co
            v.co.x*=.78+.22*math.exp(-((z+.3)/.55)**2)
            if y<0:v.co.y-=.22*math.exp(-((z+.35)/.50)**2)*y*y
            v.co.z=max(-.80,z)
        hand['toySilhouette']='continuous shoulder-to-mitten volume'
        foot['toySilhouette']='short ankle, rounded forward toe, level sole'
    for name in ['LabradorEyeL','LabradorEyeR','Body_material_2','Body_material_4','Body_material_8','Body_material_10','Body_material_11','Body_material_14']+(['Body_material_5','Body_material_7'] if jindo else []):
        remove(bpy.data.objects.get(name))

    sx,sz=(1.00,.87) if jindo else (1.025,.89)
    sy,cz=.84,2.66
    cheek=.045 if jindo else .065
    cheek_spread=.43
    def muzzle(x,z):
        if jindo:
            cushions=sum(math.exp(-((x-side*.20)/.30)**2) for side in [-1,1])
            return (.045*cushions+.025*math.exp(-(x/.50)**2))*math.exp(-((z+.30)/.37)**2)
        # Two soft muzzle cushions blend into fuller cheeks, under a round crown.
        cushions=sum(math.exp(-((x-side*.24)/.37)**2) for side in [-1,1])
        return (.075*cushions+.035*math.exp(-(x/.65)**2))*math.exp(-((z+.30)/.35)**2)
    def head_width(z):
        lower=max(0,(-z-.05)/.95)
        return 1+cheek*math.exp(-((z+.20)/cheek_spread)**2)-.16*lower*lower
    head=sphere('Body_material_3',(0,.015,cz),(sx,sy,sz),fur,body)
    for v in head.data.vertices:
        x,y,z=v.co
        v.co.x*=head_width(z)
        if y<0:v.co.y-=muzzle(x,z)*(-y)**2
    head.data.update()
    def analytical_front(x,z):
        zn=(z-cz)/sz
        xn=x/(sx*head_width(zn))
        yn=-math.sqrt(max(.001,1-xn*xn-zn*zn))
        yn-=muzzle(xn,zn)*yn*yn
        return .015+sy*yn

    # Labrador: broad, short-haired pendulous ears. Jindo: triangular cones
    # with wide bases, a softly rounded point, and warm taupe inner ears.
    ears=[];ear_profiles=[]
    for side,label in [(-1,'L'),(1,'R')]:
        vertices,faces=[],[];rows,sides=48,40
        def shape(t,side=side):
            if jindo:
                center=Vector((side*(.64+.18*t+.04*math.sin(math.pi*t)),.12-.20*t,3.07+.88*t))
                # A single smooth taper avoids the former slope break near
                # the tip, which read as a lumpy cone from the side.
                w=.41*max(.000001,1-t)**.50
                d=.35*max(.000001,1-t)**.58
                # Bury the root inside the skull; a full-width open base made
                # a straight seam visible in the side and rear silhouettes.
                w*=.55+.45*min(1,t/.25)
                d*=.35+.65*min(1,t/.28)
            else:
                # A thin, folded pinna hangs from a buried upper attachment.
                # Its lower flap sits in front of the cheek with a free edge,
                # rather than swelling out of the entire side of the skull.
                center=Vector((side*(.76+.43*math.sin(t*math.pi/2)**.70-.06*t**3),
                    .04-.17*math.sin(t*math.pi/2)**.70+.035*t**4-.14*min(1,t/.28)**2,3.31-1.24*t))
                w=.38*max(.00001,math.sin(math.pi*t))**.58*(.78+.22*t)+.10*math.exp(-(t/.09)**2)
                d=.16*max(.00001,math.sin(math.pi*t))**.45+.11*math.exp(-(t/.16)**2)
            return center,w,d
        for j in range(rows+1):
            t=j/rows;center,w,d=shape(t)
            for i in range(sides):
                a=math.tau*i/sides
                sweep=0 if jindo else side*1.10*w*math.cos(a)
                vertices.append(tuple(center+Vector((w*math.cos(a),d*math.sin(a)+sweep,0))))
                if j<rows:
                    q=j*sides+i;n=j*sides+(i+1)%sides
                    faces.append((q,n,n+sides,q+sides) if jindo else (q,q+sides,n+sides,n))
        name=('Jindo upright ear ' if jindo else 'Rado floppy ear ')+label
        faces.append(tuple(reversed(range(sides))) if jindo else tuple(range(sides)))
        faces.append(tuple(rows*sides+i for i in range(sides)) if jindo else tuple(reversed([rows*sides+i for i in range(sides)])))
        ear=mesh(name,vertices,faces,[fur])
        if jindo:
            for v in ear.data.vertices:
                t=max(0,min(1,(v.co.z-3.07)/.88));center,w,d=shape(t)
                u=(v.co.x-center.x)/max(.001,w)
                if v.co.y<center.y:
                    v.co.y+=.14*max(0,1-u*u)*math.sin(math.pi*t)**2
        else:
            for v in ear.data.vertices:
                t=max(0,min(1,(3.31-v.co.z)/1.24));center,w,d=shape(t)
                u=side*(v.co.x-center.x)/max(.001,w)
                if v.co.y<center.y:
                    v.co.y+=.055*math.exp(-((u+.35)/.28)**2)*math.sin(math.pi*t)**1.5
                    v.co.y+=.045*math.exp(-((t-.22)/.15)**2-((u+.40)/.50)**2)
        ears.append(ear);ear_profiles.append((label,shape))
    sculpt_options={'voxel_size':.024,'smoothing':6,'ratio':.30} if jindo else {'voxel_size':.028,'smoothing':5,'ratio':.40}
    neck=sphere('Jindo short neck' if jindo else 'Rado covered neck',(0,.015,1.79),(.405 if jindo else .43,.33,.25),fur,body)
    regions,head_surface=join_head_regions([head,*ears,neck],fur,mesh,remove,**sculpt_options)
    head=regions[0]
    if not jindo:
        for ear,side,(_,profile) in zip(regions[1:],[-1,1],ear_profiles):soft_ear_shading(ear,fur,side,profile)
    def front(x,z):return front_hit(head_surface,x,z,analytical_front(x,z))
    if jindo:
        for label,shape in ear_profiles:
            inner=material('Jindo / ivory ear inset '+label,'DFDCD3',.70,.20)
            vertices,faces=[],[]
            for j in range(29):
                t=.32+.52*j/28;center,w,d=shape(t)
                iw=w*.52*max(.001,math.sin(math.pi*j/28))**.30
                for i in range(17):
                    x=center.x+iw*(2*i/16-1)
                    vertices.append((x,front(x,center.z)-.0015,center.z))
                    if j<28 and i<16:
                        q=j*17+i;faces.append((q,q+1,q+18,q+17))
            inset=mesh('Jindo upright ear '+label+' inset',vertices,faces,[inner])
            uv=inset.data.uv_layers.new(name='Soft inner-ear coat')
            for loop in inset.data.loops:
                index=loop.vertex_index;uv.data[loop.index].uv=((index%17)/16,(index//17)/28)
            colors=inset.data.color_attributes.new(name='EarBowl',type='FLOAT_COLOR',domain='POINT')
            white_color,shallow,deep=rgba('FFFDF7'),rgba('E2DFD6'),rgba('BFB9AC')
            for index,color in enumerate(colors.data):
                u=2*(index%17)/16-1;v=(index//17)/28
                edge=min(1,max(0,(1-u*u)*4))*min(1,math.sin(math.pi*v)*5)
                edge=edge*edge*(3-2*edge)
                shade=.60*math.exp(-((u+.22)/.62)**2)*math.sin(math.pi*v)**.45
                bowl=tuple(shallow[k]*(1-shade)+deep[k]*shade for k in range(3))
                color.color=tuple(white_color[k]*(1-edge)+bowl[k]*edge for k in range(3))+(1,)
            shader=inner.node_tree.nodes.get('Principled BSDF')
            gradient=inner.node_tree.nodes.new('ShaderNodeVertexColor');gradient.layer_name='EarBowl'
            inner.node_tree.links.new(gradient.outputs['Color'],shader.inputs['Base Color'])
            inset['earInsetFinish']='concave padded ear bowl; soft matte coat and fading white rim'

    # Reuse the exact rounded fox eye, inset slightly into the new sculpt.
    if _fox_eye is None:
        scene=bpy.context.scene;old_objects=set(bpy.data.objects);old_scenes=set(bpy.data.scenes)
        bpy.ops.import_scene.gltf(filepath=str(source/'fox_librarian.glb'))
        eye=next(o for o in bpy.data.objects if o not in old_objects and o.name=='Eye L')
        _fox_eye=([tuple(v.co) for v in eye.data.vertices],[tuple(p.vertices) for p in eye.data.polygons])
        bpy.context.window.scene=scene
        for obj in list(bpy.data.objects):
            if obj not in old_objects:bpy.data.objects.remove(obj,do_unlink=True)
        for other in list(bpy.data.scenes):
            if other not in old_scenes:bpy.data.scenes.remove(other)
    for side,label in [(-1,'L'),(1,'R')]:
        eye=mesh('LabradorEye'+label,*_fox_eye,[ink])
        eye_x=side*(.36 if jindo else .375);eye_z=2.68
        eye.location=(eye_x,front(eye_x,eye_z)+.015,eye_z)
        normal=head_surface.ray_cast(Vector((eye_x,-4,eye_z)),Vector((0,1,0)),8)[1]
        eye.rotation_mode='QUATERNION';eye.rotation_quaternion=Vector((0,-1,0)).rotation_difference(normal)
        eye.scale=(.10404,.050,.1377);eye['sharedEyeSource']='fox_librarian.glb / Eye L'
    if not jindo:
        frame=material('Rado / charcoal sunglasses frame','282922',.36,.30)
        lens=material('Rado / smoked sunglasses lens','38403B',.23,.35)
        rotation=Euler((math.radians(46),math.radians(8),math.radians(-8))).to_matrix()
        origin=Vector((.02,-.51,3.33))
        def mounting(x,y):return origin+rotation@Vector((x,y,0))
        # The glasses are pushed up from the eyes: their lenses still face
        # forward, tilted onto the forehead, and long temples reach the ears.
        support=[]
        for side in [-1,1]:
            for ix in range(-5,6):
                for iy in range(-4,5):
                    if (ix/5)**2+(iy/4)**2>1:continue
                    p=mounting(side*.39+.29*ix/5,.19*iy/4)
                    hit=head_surface.ray_cast(Vector((p.x,-4,p.z)),Vector((0,1,0)),8)[0]
                    if hit is not None:support.append(hit.y-p.y-.032)
        origin.y+=min(support)
        for side,label in [(-1,'L'),(1,'R')]:
            points=[tuple(mounting(side*.39+.29*math.cos(i*math.tau/48),.19*math.sin(i*math.tau/48))) for i in range(49)]
            rim=curve('Rado crown sunglass rim '+label,points,.022,frame,body);rim['avatarRemovable']=True
            rim.data.resolution_u=2
            vertices=[tuple(mounting(side*.39,0))]+[tuple(mounting(side*.39+.267*math.cos(i*math.tau/48),.167*math.sin(i*math.tau/48))) for i in range(48)]
            pane=mesh('Rado crown sunglass lens '+label,vertices,[(0,i+1,(i+1)%48+1) for i in range(48)],[lens]);pane['avatarRemovable']=True
            hinge=mounting(side*.665,.055)
            points=[tuple(hinge)]
            for y,z in [(-.30,3.39),(-.05,3.36),(.20,3.27),(.38,3.14),(.40,3.08)]:
                hit=head_surface.ray_cast(Vector((side*4,y,z)),Vector((-side,0,0)),8)[0]
                points.append(((hit.x if hit else side*.85)+side*.024,y,z))
            arm=curve('Rado crown sunglass temple '+label,points,.019,frame,body);arm['avatarRemovable']=True
            arm.data.resolution_u=6
        bridge=curve('Rado crown sunglass bridge',[tuple(mounting(x,0)) for x in [-.10,-.05,0,.05,.10]],.02,frame,body);bridge['avatarRemovable']=True
        root['crownEyewearFit']='pushed up from the eyes; forward-facing lenses and temples behind the ear roots'
    nose=sphere('Body_material_14',(0,front(0,2.42)-.022,2.42),(.147,.071 if jindo else .080,.107),nose_mat,body)
    for v in nose.data.vertices:v.co.x*=.87+.13*v.co.z
    mouth_points=[(-.18,2.27),(-.09,2.25),(0,2.27),(.09,2.25),(.18,2.27)] if jindo else [(-.20,2.285),(-.12,2.255),(0,2.29),(.12,2.255),(.20,2.285)]
    mouth=curve('Body_material_8',[(x,front(x,z)-.010,z) for x,z in mouth_points],.012,smile,body)
    mouth.data.resolution_u=10
    curve('Dog philtrum',[(0,front(0,z)-.013,z) for z in [2.32,2.29]],.011,smile,body)

    tailor_torso(shirt,jindo)
    shirt_surface=surface(shirt)
    def shirt_front(x,z):return front_hit(shirt_surface,x,z,-.54)
    def on_shirt(x,z,gap=.015):return (x,shirt_front(x,z)-gap,z)
    def fit_to_shirt(obj,plane_y,gap):
        if obj.type in ['FONT','CURVE']:
            bpy.ops.object.select_all(action='DESELECT');obj.select_set(True)
            bpy.context.view_layer.objects.active=obj;bpy.ops.object.convert(target='MESH')
        bpy.context.view_layer.update();world=obj.matrix_world.copy();inverse=world.inverted()
        for v in obj.data.vertices:
            p=world@v.co;p.y=shirt_front(p.x,p.z)+(p.y-plane_y)-gap;v.co=inverse@p
        obj.data.update();obj['fittedToGarment']=True

    # Sleeves and cuffs are centered on each actual upper arm, and follow its
    # rig. The wristband is a fabric tube around the wrist rather than a disc.
    for side,label in [(-1,'L'),(1,'R')]:
        arm=bpy.data.objects['LabradorArm'+label]
        shoulder=[(side*.46,-.025,1.72,.17,.16),(side*.61,-.075,1.65,.225,.19),(side*.74,-.12,1.55,.24,.21),(side*.82,-.155,1.39,.255,.22),(side*.856,-.185,1.27,.255,.21)]
        if jindo:
            shoulder=[(x,y,z,rx+.015,ry+.015) for x,y,z,rx,ry in shoulder]
            tube('Jindo sweatshirt sleeve '+label,shoulder+[(side*.88,-.204,1.20,.245,.212),(side*.905,-.226,1.12,.225,.21)],jersey,arm)
            ribbed_band('Jindo ribbed cuff '+label,side,grey_dark,arm)
        else:
            tube('Arsenal white sleeve '+label,shoulder,white,arm)
            tube('Arsenal red sleeve cuff '+label,[(side*.847,-.177,1.30,.270,.238),(side*.861,-.189,1.255,.262,.232)],jersey,arm)

    if not jindo:
        tail=bpy.data.objects['LabradorTail']
        for child in list(tail.children):remove(child)
        soft_tail('Rado tapered otter tail',[(0,.47,.76),(.08,.72,.82),(.18,.97,.90),(.28,1.12,.99),(.33,1.18,1.04)],[.19,.20,.17,.11,.035],tail)
        # Retain the unlettered red/cream scarf design as one continuous
        # padded ribbon, including the turn from the neck to the free end.
        remove(bpy.data.objects['Body_material_5']);remove(bpy.data.objects['Body_material_7'])
        continuous_scarf(mesh,curve,knit,knit_white,body,shirt_front,parent_world)
        # Small shield, gold cannon embroidery, and restrained shirt lettering.
        outline=[(.20,1.59),(.48,1.59),(.48,1.42),(.44,1.33),(.34,1.27),(.24,1.33),(.20,1.42)]
        mesh('Arsenal shield patch',[(x,-.748,z) for x,z in outline],[tuple(reversed(range(len(outline))))],[jersey])
        curve('Arsenal shield gold border',[(x,-.759,z) for x,z in outline],.009,gold,body,True)
        lettering('Arsenal shield lettering','ARSENAL',(.34,-.77,1.54),.049,white,body)
        curve('Arsenal embroidered cannon barrel',[(.25,-.77,1.435),(.44,-.77,1.435)],.010,gold,body)
        curve('Arsenal embroidered cannon wheel',[(.32+.033*math.cos(a),-.772,1.40+.033*math.sin(a)) for a in [math.tau*i/16 for i in range(16)]],.008,gold,body,True)
        lettering('Arsenal jersey sponsor','Emirates',(0,-.76,1.13),.128,white,body)
        lettering('Arsenal jersey sponsor detail','FLY BETTER',(0,-.765,1.015),.061,white,body)
        for obj in list(body.children):
            if obj.name=='Arsenal shield patch':fit_to_shirt(obj,-.748,.003)
            elif obj.name=='Arsenal shield gold border':fit_to_shirt(obj,-.759,.006)
            elif obj.name.startswith(('Arsenal shield lettering','Arsenal embroidered')):fit_to_shirt(obj,-.770,.008)
            elif obj.name.startswith('Arsenal jersey sponsor'):fit_to_shirt(obj,-.760,.010)
    else:
        tail=bpy.data.objects['LabradorTail']
        for child in list(tail.children):remove(child)
        soft_tail('Jindo curled tail',[(0,.47,.79),(.12,.88,1.04),(.24,1.04,1.32),(.18,1.10,1.58),(-.10,1.14,1.70),(-.35,1.15,1.57),(-.43,1.14,1.34),(-.32,1.12,1.23)],[.16,.17,.16,.15,.145,.135,.055,.025],tail)
        # A hollow, lowered fabric hood with an inner surface and folded rim.
        # Its center hangs down the upper back instead of forming a neck roll.
        hood_inner=fabric('Uniform / red fabric','Jindo / inner hood cotton','828580',.99)
        textile_finish(hood_inner,'fleece')
        vertices=[];faces=[];rings,sides=22,64
        def hood_point(r,a,inside=False):
            return (.68*r*math.cos(a)*(1+.045*math.sin(math.pi*r)),
                .61*(1-r**1.4)+(.10+.62*math.sin(a))*r+.018*math.sin(math.pi*r)*math.cos(2*a),
                1.17+.58*r**1.7+.15*math.sin(a)*r*r+.012*math.sin(3*a)*math.sin(math.pi*r)+(.010 if inside else 0))
        for j in range(rings+1):
            r=max(.0001,j/rings)
            for i in range(sides):vertices.append(hood_point(r,math.tau*i/sides))
        layer_size=(rings+1)*sides
        for j in range(rings):
            for i in range(sides):
                q=j*sides+i;n=j*sides+(i+1)%sides;faces.append((q,n,n+sides,q+sides))
        hood=mesh('Jindo lowered hood pouch',vertices,faces,[jersey,hood_inner])
        shell=hood.modifiers.new('Continuous padded hood lining','SOLIDIFY')
        shell.thickness=.038;shell.offset=-1;shell.material_offset=1;shell.use_even_offset=True
        uv=hood.data.uv_layers.new(name='Folded cotton UV')
        for polygon in hood.data.polygons:
            seam=any(hood.data.loops[i].vertex_index%sides==sides-1 for i in polygon.loop_indices)
            for loop in polygon.loop_indices:
                i=hood.data.loops[loop].vertex_index%layer_size;u=(i%sides)/sides
                uv.data[loop].uv=(1 if seam and u==0 else u,(i//sides)/rings)
        curve('Jindo hood rolled rim',[hood_point(1,math.tau*i/48,True) for i in range(48)],.018,jersey,body,True)
        curve('Jindo hood center seam',[hood_point(r,math.pi/2) for r in [.04,.25,.50,.75,1]],.006,grey_dark,body)
        # A fabric facing closes the old dark gap around the neck. Its outer
        # edge is sampled from the sweatshirt, not a floating ellipse.
        collar_vertices=[];collar_faces=[];collar_sides=64
        for ring in range(2):
            for i in range(collar_sides):
                a=math.tau*i/collar_sides;z=1.70+.045*math.sin(a)
                direction=Vector((math.cos(a),math.sin(a),0))
                hit=shirt_surface.ray_cast(direction*3+Vector((0,0,z)),-direction,6)[0]
                p=Vector((.39*math.cos(a),.015+.34*math.sin(a),1.77+.025*math.sin(a))) if ring else (hit+direction*.006 if hit else Vector((.48*math.cos(a),.42*math.sin(a),z)))
                collar_vertices.append(tuple(p))
        for i in range(collar_sides):
            n=(i+1)%collar_sides;collar_faces.append((i,n,n+collar_sides,i+collar_sides))
        collar=mesh('Jindo neckline facing',collar_vertices,collar_faces,[jersey])
        solid=collar.modifiers.new('Soft collar thickness','SOLIDIFY');solid.thickness=.018
        curve('Jindo neckline seam',collar_vertices[collar_sides:],.013,jersey,body,True)
        for side in [-1,1]:
            a=-math.acos(side*.22/.68);anchor=Vector(hood_point(1,a,True));anchor.y-=.014
            curve('Hood drawstring eyelet',[tuple(anchor+Vector((.022*math.cos(t),-.002,.022*math.sin(t)))) for t in [math.tau*i/16 for i in range(16)]],.006,grey_dark,body,True)
            end_z=1.29 if side<0 else 1.34
            points=[tuple(anchor),on_shirt(side*.23,1.54,.035),on_shirt(side*.215,1.42,.028),on_shirt(side*.24,end_z,.025)]
            curve('Hood drawstring',points,.012,white,body)
            curve('Hood drawstring aglet',[on_shirt(side*.24,z,.033) for z in [end_z+.015,end_z-.045]],.013,grey_dark,body)
        # Soft pouch with thin sewn edges and a little room in the center.
        vertices=[];faces=[];nx,nz=24,12
        for layer in range(2):
            for j in range(nz+1):
                t=j/nz;z=.87+.27*t;width=.31-.075*max(0,(t-.54)/.46)
                for i in range(nx+1):
                    u=i/nx;x=width*(2*u-1)
                    gap=.010+.024*math.sin(math.pi*u)*math.sin(math.pi*t)+layer*.009
                    vertices.append(on_shirt(x,z,gap))
        count=(nx+1)*(nz+1)
        for layer in range(2):
            for j in range(nz):
                for i in range(nx):
                    q=layer*count+j*(nx+1)+i;face=(q,q+1,q+nx+2,q+nx+1)
                    faces.append(face if layer else tuple(reversed(face)))
        edge=list(range(nx+1))+[j*(nx+1)+nx for j in range(1,nz+1)]+[nz*(nx+1)+i for i in range(nx-1,-1,-1)]+[j*(nx+1) for j in range(nz-1,0,-1)]
        for k,q in enumerate(edge):
            n=edge[(k+1)%len(edge)];faces.append((q,n,n+count,q+count))
        mesh('Jindo kangaroo pocket',vertices,faces,[jersey])
        for side in [-1,1]:curve('Jindo pocket opening',[on_shirt(side*x,z,.025) for x,z in [(.236,1.137),(.28,1.08),(.307,1.02)]],.004,grey_dark,body)
        curve('Jindo pocket bottom stitch',[on_shirt(x,z,.021) for x,z in [(-.27,.89),(0,.883),(.27,.89)]],.0035,jersey,body)
        patch=box('Jindo UFC red patch',(.36,-.742,1.47),(.33,.028,.19),knit,body,.018)
        lettering('Jindo UFC lettering','UFC',(.36,-.764,1.47),.128,white,body)
        # Discrete corner stitches make the patch sewn on, not a floating card.
        for x in [.22,.50]:
            for z in [1.40,1.54]:curve('UFC patch stitch',[(x-.015,-.764,z),(x+.015,-.764,z)],.004,white,body)
        for obj in list(body.children):
            if obj.name.startswith(('Jindo UFC','UFC patch stitch')):fit_to_shirt(obj,-.742,.016)
        ribbed_band('Jindo red wristband',-1,knit,bpy.data.objects['LabradorArmL'],wristband=True)
    # One hem seam continues around the back; hands and feet stay free of
    # anatomical toe marks so every view reads as the same sculpted toy.
    hem=[]
    for i in range(48):
        a=math.tau*i/48;direction=Vector((math.cos(a),math.sin(a),0));z=.645+.008*math.cos(2*a)
        hit=shirt_surface.ray_cast(direction*3+Vector((0,.015,z)),-direction,6)[0]
        if hit is not None:hem.append(tuple(hit+direction*.006))
    curve('Dog garment hem stitching',hem,.004,jersey,body,True)
    garment_roles(root,jindo)
