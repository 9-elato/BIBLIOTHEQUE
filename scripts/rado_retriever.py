"""Rado's puppy sculpt. Run build_character_cast.py -- --only labrador.
Surface coordinates here use Three's X,Y (height),Z (toward the nose).
The untouched source rig provides the display scale, not the final anatomy.
"""
import math
from math import pi, tau, sin, cos, exp, sqrt, atan2
import bpy
import numpy as np
from mathutils import Matrix, Vector
from dog_sculpt import join_head_regions, front_hit


def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def sat(v):
    return max(0, min(1, v))


def ramp(a,b,v):
    k=sat((v-a)/(b-a))
    return k*k*(3-2*k)


def bell(x,w):
    return exp(-(x/w)**2)


def blend(a,b,t):
    return a*(1-t)+b*t


def softpath(knots,steps=3):
    """Centripetal-looking section transitions with clamped end tangents."""
    for i in range(len(knots)-1):
        for j in range(steps):
            t=j/steps
            yield tuple(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-3*c+d-a)))
                        for a,b,c,d in zip(knots[max(0,i-1)],knots[i],knots[i+1],knots[min(i+2,len(knots)-1)]))
    yield knots[-1]


def empty(name,parent,p=(0,0,0)):
    obj=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(obj)
    obj.parent=parent
    obj.location=xyz(p)
    bpy.context.view_layer.update()
    return obj


def raw(name,verts,faces,mats):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    for m in mats:data.materials.append(m)
    for poly in data.polygons:poly.use_smooth=True
    o=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(o)
    return o


def mount(o,parent,center=None):
    # All bind transforms are translations. Keep the vertices local to the joint.
    offset=xyz(center) if center else parent.matrix_world.translation
    o.data.transform(Matrix.Translation(-offset),shape_keys=True)
    o.parent=parent
    o.location=offset-parent.matrix_world.translation
    return o


def paint(mesh,colors):
    attr=mesh.data.color_attributes.new(name='Coat',type='FLOAT_COLOR',domain='POINT')
    for v,c in zip(attr.data,colors):v.color=(*c,1)
    mesh.data.color_attributes.active_color=attr


def loft(name,parent,mat,rows,n,section,*,cap=True,closed=False,center=None,uv=(1,1),tint=None,reverse=False):
    """Custom radial sections. UVs wrap over the back seam and close on planar caps."""
    rows=list(rows)
    count=len(rows)
    vs=[];fs=[];coords=[];colors=[]
    for j,row in enumerate(rows):
        for i in range(n):
            a=tau*(i/n-.5)
            p=section(row,a)
            vs.append(xyz(p))
            if tint:colors.append(tint(*p))
            if j>0 or closed:
                lower=(j-1)%count*n
                b=(i+1)%n
                fs.append((lower+i,lower+b,j*n+b,j*n+i))
                u=i/n;v=j/(count if closed else count-1);dv=1/(count if closed else count-1)
                coords.append([(u,v-dv),(u+1/n,v-dv),(u+1/n,v),(u,v)])
    if cap and not closed:
        for offset,rev in [(0,True),((count-1)*n,False)]:
            order=list(range(n))
            if rev:order.reverse()
            fs.append(tuple(offset+i for i in order))
            coords.append([(.5+.45*sin(tau*i/n),.5+.45*cos(tau*i/n)) for i in order])
    if reverse:fs=[f[::-1] for f in fs];coords=[uvs[::-1] for uvs in coords]
    ob=raw(name,vs,fs,[mat])
    layer=ob.data.uv_layers.new(name='Grain')
    for poly,points in zip(ob.data.polygons,coords):
        for ix,(u,v) in zip(poly.loop_indices,points):layer.data[ix].uv=(u*uv[0],v*uv[1])
    if tint:paint(ob,colors)
    return mount(ob,parent,center)


def form(name,parent,mat,profile,n=32,**opts):
    # Each station carries a width, depth and an independently swept centre.
    return loft(name,parent,mat,softpath(profile),n,
                lambda r,a:(r[3]+r[1]*sin(a),r[0],r[4]+r[2]*cos(a)),**opts)


def sweep(name,parent,mat,points,radius,n=8,loop=False,**opts):
    """Parallel-transport frame along a jewellery wire or a seam."""
    pts=list(map(Vector,points));basis=None;frames=[]
    for i,p in enumerate(pts):
        tangent=(pts[(i+1)%len(pts) if loop else min(i+1,len(pts)-1)]-pts[i-1 if i or loop else 0]).normalized()
        if basis is None:basis=Vector((0,0,1)) if abs(tangent.z)<.95 else Vector((1,0,0))
        basis=(basis-tangent*basis.dot(tangent)).normalized()
        r=radius(i/(len(pts)-1)) if callable(radius) else radius
        frames.append((p,basis*r,basis.cross(tangent)*r))
    return loft(name,parent,mat,frames,n,lambda f,a:f[0]+sin(a)*f[1]+cos(a)*f[2],closed=loop,**opts)


def textile(kind):
    """Periodic tangent-space relief. No hair particle systems or alpha cards."""
    n=256 if kind=='pile' else 128
    y,x=np.mgrid[:n,:n]/n
    if kind=='pile':
        rng=np.random.default_rng(910)
        wind=.005*np.sin(tau*(3*x+2*y))+.002*np.sin(tau*(11*x-y))
        h=sum(np.cos(tau*((x+wind)*rng.integers(18,118)+y*rng.integers(-9,10)+rng.random())) for _ in range(48))
        h+=1.4*rng.normal(size=x.shape)
    else:
        cols=7 if kind=='rib' else 10
        u=x*cols;v=y*(6 if kind=='rib' else 9)
        h=.72*np.cos(tau*(v+.36*np.cos(pi*2*u)))+.55*np.cos(tau*2*u)+.45*np.cos(tau*u)
        h+=.17*np.sin(tau*(u*4+v))
    dx,dy=(np.roll(h,1,axis=i)-np.roll(h,-1,axis=i) for i in [1,0])
    k=.58/np.std(dx)
    normal=np.stack((dx*k,dy*k,np.ones_like(x)),axis=2)
    normal/=np.linalg.norm(normal,axis=2,keepdims=True)
    pixels=np.concatenate((.5+.5*normal,np.ones((n,n,1))),axis=2).astype('float32')
    image=bpy.data.images.new('Rado '+kind+' relief',width=n,height=n,alpha=False)
    image.colorspace_settings.name='Non-Color'
    image.pixels.foreach_set(pixels.ravel())
    image.pack()
    return image


def surface(name,color,roughness,material,*,grain=None,strength=.22,shaded=False,metal=0,spec=.32):
    mat=material(name,color,roughness,spec)
    tree=mat.node_tree;shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Metallic'].default_value=metal
    if shaded:
        node=tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Coat'
        tree.links.new(node.outputs['Color'],shader.inputs['Base Color'])
    if grain:
        normal=tree.nodes.new('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value=strength
        texture=tree.nodes.new('ShaderNodeTexImage');texture.image=grain
        tree.links.new(texture.outputs['Color'],normal.inputs['Color'])
        tree.links.new(normal.outputs['Normal'],shader.inputs['Normal'])
    return mat


def shape(ob,name,offset):
    if not ob.data.shape_keys:ob.shape_key_add(name='Basis')
    key=ob.shape_key_add(name=name,from_mix=False)
    key.value=0
    for v,point in zip(ob.data.vertices,key.data):
        p=ob.matrix_world@v.co
        point.co+=xyz(offset(p.x,p.z,-p.y))


def down(ob,parent,material,count,kind,seed):
    """Few short combed guard hairs on silhouette regions, never camera-aligned.
    Reuse the coat normal and the attachment's morph displacements at the root.
    """
    from random import Random
    rng=Random(seed)
    mesh=ob.data
    bpy.context.view_layer.update()
    colors=mesh.color_attributes['Coat'].data
    vs=[];fs=[];ns=[];rgb=[];pins=[]
    candidates=[]
    for v in mesh.vertices:
        p=ob.matrix_world@v.co
        if kind=='skull' and ((-p.y>.42 and abs(p.x)<.56) or p.z<1.99):continue
        if kind=='ear' and (p.z>3.10 or abs(p.x)<.71):continue
        if kind=='tail' and p.y<.74:continue
        candidates.append(v)
    for _ in range(count):
        root=rng.choice(candidates)
        p=ob.matrix_world@root.co;n=root.normal
        v=Vector((p.x*.64,.17,-.96))
        if kind=='skull' and p.z>2.9:v=Vector((p.x*.35,.9,-p.y))
        if kind=='tail':v=Vector((-.56,1,.39))
        v+=Vector(tuple(rng.uniform(-.24,.24) for _ in range(3)))
        v=(v-v.dot(n)*n).normalized()
        w=v.cross(n).normalized()
        size=rng.uniform(.018,.048)*(.66 if kind=='skull' else 1)
        base=p+v*rng.uniform(-.015,.015)-n*.002
        tip=base+size*(v+n*rng.uniform(.22,.52))
        width=w*rng.uniform(.002,.006)
        j=len(vs);vs.extend([base-width,base+width,tip])
        fs.append((j,j+1,j+2));ns.extend([n]*3);pins.append(root.index)
        color=Vector(colors[root.index].color[:3])*rng.uniform(.95,1.065)
        rgb.extend([color,color,color*1.04])
    tuft=raw('Down '+ob.name,vs,fs,[material])
    paint(tuft,rgb)
    tuft.data.normals_split_custom_set_from_vertices(ns)
    if mesh.shape_keys:
        tuft.shape_key_add(name='Basis')
        for source in list(mesh.shape_keys.key_blocks)[1:]:
            target=tuft.shape_key_add(name=source.name,from_mix=False);target.value=0
            for j,idx in enumerate(pins):
                delta=source.data[idx].co-mesh.vertices[idx].co
                for k in range(3):target.data[j*3+k].co+=delta
    mount(tuft,parent)


def soften_socket(u,y,z,eye_x,eye_y):
    # Keep the cheeks from stretching the lower inside corner into a point
    # when viewed in profile. Blend the eye seat into the cheek and forehead.
    dx,dy=u-eye_x,y-eye_y
    seat=.755-.46*dx-.17*dy-.45*dx*dx
    return blend(seat,z,ramp(.123,.305,math.hypot(dx,dy)))


def puppy_expression(parent,front,fur,eye,nose,lip,col,*,eye_x,eye_y,radius,lid_color,
                     nose_y,nose_z,nose_width,mouth_y):
    """Round inlaid eyes with a single painted glint, and a soft felt muzzle."""
    # Concentrate the first few rings on the highlight. It moves and closes
    # with the eye in both Blender and Three, without another mesh or texture.
    rings=[.001,.115,.143,.18,.31,.44,.58,.71,.82,.91,.96,.99,1.,.97,.84,.61,.32,.002]
    ink,glint=col('100F12'),col('FFF9EF')
    for sign,label in [(-1,'L'),(1,'R')]:
        x=sign*eye_x
        def socket(i,a):
            r=rings[i]
            bias=min(1,(1-r)/.78) if i<12 else 0
            u=r*sin(a)-.32*bias
            v=r*cos(a)+.37*bias
            X=x+radius*u
            Y=eye_y+radius*1.02*v
            dome=sqrt(max(0,1-u*u-v*v))
            return X,Y,front(X,Y)-.005+(.061 if i<12 else -.052)*dome
        def color(X,Y,Z):
            dx=(X-x)/radius+.32
            dy=(Y-eye_y)/(1.02*radius)-.37
            dot=ramp(.18,.115,math.hypot(dx,dy)) if Z>front(X,Y) else 0
            return blend(ink,glint,dot)
        ball=loft('LabradorEye'+label,parent,eye,range(len(rings)),32,socket,
                  center=(x,eye_y,front(x,eye_y)-.005),tint=color)
        ball['eyeSocket']=True
        for top in [True,False]:
            def arch(t):
                X=x+sign*radius*cos(t)
                Y=eye_y+(1 if top else -1)*radius*1.02*sin(t)
                return X,Y,front(X,Y)-.008
            points=[arch(pi*i/24) for i in range(25)]
            rim=sweep(('Upper' if top else 'Lower')+' eyelid '+label,parent,fur,
                points,lambda t:.011*(.28+.72*sin(pi*t)),
                tint=lambda X,Y,Z:col(lid_color))
            rim.shape_key_add(name='Basis')
            close=rim.shape_key_add(name='Close')
            # Shift each complete cross-section, retaining the rounded edge.
            for i,(X,Y,Z) in enumerate(points):
                w=sin(pi*i/24)
                y=eye_y-.027*w
                shift=xyz((0,y-Y,front(X,y)-front(X,Y)+.014*w))
                for k in range(8):close.data[8*i+k].co+=shift

    # A gently flattened, rounded triangle. Keep the lower edge embedded
    # in the snout and let its silhouette describe the nose.
    profile=[(-.090,.14,.016),(-.076,.50,.047),(-.036,.86,.078),
             (.012,1,.089),(.058,.92,.076),(.084,.63,.051),(.091,.22,.026)]
    form('Body_material_14',parent,nose,
         [(nose_y+y,nose_width*w,d,0,nose_z) for y,w,d in profile],40)
    line=[]
    for i in range(-20,21):
        x=i*.011
        u=abs(x)/.22
        y=mouth_y-.022*sin(pi*u)+.021*u**3
        line.append((x,y,front(x,y)+.004))
    sweep('Body_material_8',parent,lip,line,lambda t:.011*(.26+.74*sin(t*pi)**.45))
    sweep('Dog philtrum',parent,lip,[(0,y,front(0,y)+.003)
          for y in np.linspace(mouth_y-.005,nose_y-.055,14)],.008)


def build_retriever(root,material,remove,rgba):
    for child in list(root.children):remove(child)
    root['designRevision']='rado-retriever-v2'
    root['coatFinish']='combed short golden pile, vertex occlusion, directional relief'
    root['coatColor']='#EAB573'
    root['expression']='quiet curiosity'
    root['avatarReferenceDepth']=2.2186747845*root['avatarReferenceHeight']/3.8635792658*1.25
    body=empty('LabradorBody',root)
    head_joint=empty('Rado neck pivot',body,(0,1.89,-.035))
    pile,rib,knit=map(textile,['pile','rib','jersey'])
    def fabric(name,color,roughness,**kw):return surface('Rado / '+name,color,roughness,material,**kw)
    fur=fabric('honey undercoat','FFFFFF',.89,grain=pile,shaded=True,strength=.23)
    wisp=fabric('soft down','FFFFFF',.95,shaded=True)
    red=fabric('red jersey','FFFFFF',.84,grain=knit,strength=.29,shaded=True)
    cream=fabric('soft white fabric','FFFFFF',.93,grain=knit,shaded=True)
    wrap=fabric('red scarf knit','FFFFFF',.94,grain=rib,strength=.29,shaded=True)
    ivory=fabric('cream scarf knit','FFFFFF',.94,grain=rib,strength=.29,shaded=True)
    gold=fabric('brushed gold','E9B95D',.34,metal=.70)
    dark=fabric('lip','55342A',.81)
    ink=fabric('rolled black frame','272324',.37)
    shade=fabric('olive glass','303329',.19)
    pads=fabric('suede paw pads','7A4D3D',.80)
    eye=fabric('black iris','FFFFFF',.58,shaded=True,spec=.025)
    nose=fabric('felt nose','292427',.80,spec=.045)
    def col(hex):return Vector(rgba(hex)[:3])
    base,crown,muzzle,caramel,paw=map(col,['EAB573','F1C58B','F5D6A5','D69855','EFC38C'])
    def shoes(x,y,z):return blend(base,paw,.9-.26*ramp(0,.68,y))*(.82+.18*ramp(.0,.10,y))
    def dress(ob,role='torso',side=None):
        ob['dogGarmentRole']=role;ob['dogFabric']='knit' if role=='scarf' else 'jersey'
        if side:ob['dogGarmentSide']=side
        # The textile colours live on the stitch side of a stripe seam. A
        # corner attribute lets contiguous red and ivory panels share normals.
        dye={red:col('AB2334'),cream:col('FDEBD5'),wrap:col('AF1F2E'),ivory:col('FFF0D7')}
        if ob.data.materials[0] not in dye:return ob
        attr=ob.data.color_attributes.new(name='Coat',type='FLOAT_COLOR',domain='CORNER')
        bpy.context.view_layer.update()
        for f in ob.data.polygons:
            color=dye[ob.data.materials[f.material_index]]
            for k in f.loop_indices:
                x,nz,y=ob.matrix_world@ob.data.vertices[ob.data.loops[k].vertex_index].co
                shade=.0
                if role=='torso':
                    shade=.22*bell(abs(x)-.587,.17)*bell(y-1.13,.44)
                    shade+=.31*ramp(1.29,1.68,y)+.28*bell(x-.373,.206)*ramp(.59,.87,y)*ramp(.27,.42,-nz)
                    shade+=.23*bell(y-.59,.055)
                elif role=='scarf':
                    shade=.41*ramp(1.827,1.952,y)+.18*bell(y-1.625,.039)
                else:
                    shade=.29*ramp(.747,.437,abs(x))+.2*ramp(1.485,1.625,y)
                attr.data[k].color=(*(color*(1-shade)),1)
        ob.data.color_attributes.active_color=attr
        return ob
    def removable(o):
        o['avatarRemovable']=True
        return o


    # The forehead, stop, cheek pads and chin share one continuous contour.
    # The snout station controls projection independently of the cranial vault.
    eye_x,eye_y=.347,2.667
    def skull(r,a):
        y,w,f,b,m=r
        x=w*sin(a);c=cos(a);u=abs(x)
        z=(f-b)*.5+c*(f+b)*.5
        if c>0:
            below=bell(y-2.43,.20)
            stop=bell(y-2.70,.115)*bell(u-.347,.139)
            brow=bell(y-2.83+.06*u,.10)*bell(u-.363,.218)
            cheeks=.068*below*bell(u-.485,.23)
            pads=.079*bell(y-2.232,.136)*bell(u-.158,.126)
            groove=.035*bell(y-(2.12-.025*bell(u-.134,.085)),.037)*bell(u,.262)
            z+=c**.58*(m*exp(-(u/.490)**2.7)+cheeks+.78*pads-.023*stop+.022*brow-.52*groove)
            z=soften_socket(u,y,z,eye_x,eye_y)
        return (x,y,z)
    stations=[(1.87,.036,.251,-.207,.01),(1.898,.276,.46,.080,.150),
              (1.966,.482,.552,.364,.299),(2.054,.635,.616,.54,.350),
              (2.124,.712,.643,.608,.396),(2.255,.80,.665,.694,.423),
              (2.375,.854,.691,.759,.369),(2.51,.876,.728,.805,.242),
              (2.645,.876,.764,.841,.075),(2.772,.871,.791,.850,.019),
              (2.928,.843,.783,.83,0),(3.108,.774,.716,.752,0),
              (3.285,.651,.59,.621,0),(3.428,.502,.451,.463,0),
              (3.537,.327,.288,.284,0),(3.591,.158,.140,.131,0),
              (3.605,.026,.01,.012,0)]
    plain=loft('Body_material_3',root,fur,softpath(stations,5),104,skull)
    flaps=[]
    sides=[(-1,'L'),(1,'R')]
    for sign,label in sides:
        def pinna(r,a):
            y,x,z,w,d=r
            u=sin(a);v=cos(a)
            # The front lip rolls into the cheek, the outside bows away.
            curl=.056*bell(u-.76,.195)*ramp(3.20,2.88,y)
            fold=.024*sin(7*u+2*y)*ramp(3.16,2.72,y)
            return (sign*(x-.367*w*u+d*v+fold-curl),y,z+w*u+.38*d*v-.55*curl)
        ears=[(1.995,.824,.459,.021,.018),(2.022,.838,.454,.080,.042),
              (2.117,.875,.416,.198,.083),(2.278,.918,.305,.341,.135),
              (2.486,.913,.211,.433,.157),(2.69,.894,.151,.414,.167),
              (2.91,.849,.122,.362,.146),(3.09,.732,.105,.307,.12),
              (3.212,.601,.112,.202,.068),(3.243,.500,.121,.04,.019)]
        flaps.append(loft('Rado floppy ear '+label,root,fur,softpath(ears,4),40,pinna,reverse=sign>0))
    pieces,tree=join_head_regions([plain,*flaps],fur,raw,remove,voxel_size=.021,smoothing=4,ratio=.245)
    def front(x,y):return -front_hit(tree,x,y,-.68)
    # The bind boundary is fixed for BOTH morphs. Adjacent vertices on either
    # side also stay still so the shared normals meet when the ears swing.
    def key(v):return tuple(round(c,5) for c in v.co)
    seam=set(key(v) for v in pieces[0].data.vertices)
    for i,obj in enumerate(pieces):
        colors=[]
        for v in obj.data.vertices:
            x,negz,y=v.co;z=-negz;u=abs(x)
            tint=blend(base,crown,ramp(2.45,3.48,y))
            light=bell(u,.48)*ramp(2.76,2.30,y)*ramp(.31,.76,z)
            tint=blend(tint,muzzle,light)
            tint=blend(tint,caramel,ramp(.67,.974,u)*ramp(3.31,2.90,y))
            tint=blend(tint,crown,.8*bell(y-2.83,.10)*bell(u-.34,.16)*ramp(.36,.63,z))
            # Soft local occlusion under the eyewear, on the lower jaw, at
            # the free ear edge, inside the stop and below the leather.
            occ=.62*bell(y-2.713,.101)*bell(u-.347,.127)*ramp(.42,.62,z)
            occ+=.31*bell(y-2.266,.081)*bell(x,.185)*ramp(.88,.98,z)
            occ+=.16*bell(y-2.31,.147)*bell(u-.365,.105)*ramp(.63,.8,z)
            occ+=.085*bell(y-2.19,.096)*bell(u,.029)*ramp(.74,.98,z)
            occ+=.29*bell(u-.674,.119)*bell(y-2.43,.45)*ramp(.23,.51,z)
            occ+=.26*bell(y-1.88,.11)+.19*bell(y-3.402,.106)*bell(u-.329,.301)*ramp(0,.3,z)
            occ+=.20*bell(y-2.104,.048)*bell(x,.24)*ramp(.65,.90,z)
            occ+=.35*bell(u-.69,.079)*ramp(3.04,2.71,y)*ramp(.35,.61,z)
            tint=blend(tint,caramel,.79*ramp(3.11,2.24,y)*ramp(.637,.819,u))
            occ+=.10*bell(y-2.1,.105)*bell(u,.225)*ramp(.74,.99,z)
            tint=Vector((tint.x*.974,tint.y*.838,tint.z*.735))
            colors.append(tint*(1-min(.65,occ)*.42))
        paint(obj,colors)
        # Comb from the stop outward, over the top of the skull to the nape.
        # Each triangle crosses at most one seam of the cylindrical ear chart.
        layer=obj.data.uv_layers.active
        for poly in obj.data.polygons:
            values=[]
            for k in poly.loop_indices:
                x,negz,y=obj.data.vertices[obj.data.loops[k].vertex_index].co;z=-negz
                if i:
                    u=atan2(z-.222,abs(x)-.898)/tau
                    values.append((u,1.28*y))
                else:
                    u=atan2(x,z)/tau
                    values.append((u/(1+.19*ramp(2.86,2.19,y)*ramp(0,.5,z)),2.12*y))
            wrapuv=max(u for u,v in values)-min(u for u,v in values)>.5
            for k,(u,v) in zip(poly.loop_indices,values):
                layer.data[k].uv=((u+int(wrapuv and u<0))*(2 if i else 6),v)
        if i:
            fixed={v.index for v in obj.data.vertices if key(v) in seam}
            for _ in range(2):
                fixed.update({idx for e in obj.data.edges if set(e.vertices)&fixed for idx in e.vertices})
            obj.shape_key_add(name='Basis')
            flap=obj.shape_key_add(name='Fold')
            flap.value=0
            for v in obj.data.vertices:
                if v.index in fixed:continue
                weight=ramp(2.89,2.02,v.co.z)**1.4
                flap.data[v.index].co+=xyz(((2*i-3)*.068*weight,.038*weight,-.102*weight))
        mount(obj,head_joint)
        down(obj,head_joint,wisp,830 if i else 2310,'ear' if i else 'skull',12+i)
    puppy_expression(head_joint,front,fur,eye,nose,dark,col,
                     eye_x=eye_x,eye_y=eye_y,radius=.134,lid_color='835132',
                     nose_y=2.330,nose_z=1.083,nose_width=.143,mouth_y=2.153)


    # Wrap the rims around the actual exported crown. Project each sample onto
    # the front-upper meridian instead of floating a planar frame above a dome.
    def scalp(x,t,gap):
        normal=Vector((0,-sin(t),cos(t)))
        hit=tree.ray_cast(Vector((x,0,2.725))+normal*2,-normal)[0]
        assert hit is not None,(x,t)
        v=hit+normal*gap
        return Vector((v.x,v.z,-v.y))
    for sign,label in sides:
        # Chart in the tangent plane of each lens. This avoids a pointed
        # outer corner where a latitude/longitude chart pinches at the crown.
        centre=scalp(sign*.347,.50,.0)
        normal=Vector((sign*.38,.79,.47)).normalized()
        def glass(a,d=1,gap=.033):
            p=centre+Vector((sign*.257,-.030,-.143))*(d*cos(a))+Vector((-.038*sign,.143,-.207))*(d*sin(a))
            return p+normal*(gap-.036*d*d)
        name='Rado crown sunglass '
        removable(loft(name+'lens '+label,head_joint,shade,[.001,.24,.51,.77,1],40,
            lambda d,a:glass(a,d,.028+.011*(1-d*d)),cap=False,reverse=sign>0))
        removable(sweep(name+'rim '+label,head_joint,ink,[glass(tau*i/48) for i in range(48)],.024,9,loop=True))
        # Short temples turn down into the fold above each ear.
        pivot=glass(0)
        path=[glass(0,.966),pivot,scalp(sign*.670,.373,.032),
              scalp(sign*.733,.341,.032),scalp(sign*.785,.294,.017),scalp(sign*.818,.226,-.035)]
        removable(sweep(name+'temple '+label,head_joint,ink,softpath(path,4),.017))
        removable(sweep(name+'hinge '+label,head_joint,gold,softpath(path[:3],4),.029,10))
        p=path[1]
        removable(sweep(name+'hinge screw '+label,head_joint,gold,
                  [p,p+Vector((sign*.013,.027,.013))],.016,10))
    edge=glass(pi)
    removable(sweep('Rado crown sunglass bridge',head_joint,ink,
                    [(x,edge.y+.035*bell(x,.062),edge.z+.008) for x in np.linspace(-edge.x,edge.x,12)],.018))

    # A rounded belly lies under the clothing, including when the jersey is
    # removed in the spa. Sleeves stay on the original IK shoulder channels.
    neck=[(1.44,.345,.286,0,0),(1.57,.428,.344,0,0),(1.76,.446,.33,0,-.02),
          (1.927,.435,.379,0,0),(2.06,.495,.425,0,0)]
    form('Rado covered neck',body,fur,neck,32,tint=lambda x,y,z:base*.73)
    belly=[(.48,.133,.091,0,-.013),(.525,.416,.38,0,-.006),(.65,.587,.491,0,0),
           (.91,.628,.564,0,.024),(1.16,.605,.531,0,.026),(1.49,.524,.433,0,.003),
           (1.63,.463,.380,0,0),(1.73,.225,.174,0,0)]
    form('Dog belly',body,fur,belly,30,tint=lambda x,y,z:blend(base,paw,.93*ramp(-.17,.40,z)))
    tunic=[(.534,.507,.45,0,0),(.546,.646,.551,0,.001),(.582,.682,.573,0,.004),
           (.683,.698,.59,0,.009),(.92,.712,.621,0,.027),(1.101,.674,.606,0,.036),
           (1.335,.61,.541,0,.029),(1.523,.573,.483,0,.009),(1.623,.54,.454,0,.002),
           (1.71,.44,.389,0,0),(1.745,.317,.311,0,0)]
    def jacket(r,a):
        y,w,d,_,z=r;fold=.009*sin(12*a+2*y)*bell(y-.694,.126)+.009*sin(14*a-y)*bell(y-1.49,.154)
        return ((w+fold)*sin(a),y-.015*bell(y-.6,.10)*cos(a),(d+fold)*cos(a)+z)
    dress(loft('Body_material_6',body,red,softpath(tunic),52,jacket,uv=(14,4.8)))
    dress(sweep('Dog garment hem stitching',body,red,[(.692*sin(a),.613-.014*cos(a),.589*cos(a)+.008) for a in np.arange(64)*tau/64],.012,6,loop=True))
    # Keep the Arsenal gold cannon pin legible below the collar without
    # printing lettering through the hanging scarf.
    def chest(x,y):
        rider=list(softpath(tunic,12))
        j=min(range(1,len(rider)),key=lambda i:abs(rider[i][0]-y))
        if rider[j][0]<y:j+=1
        a,b=rider[j-1],rider[j]
        u=(y-a[0])/(b[0]-a[0])
        r=[blend(v,w,u) for v,w in zip(a,b)]
        return jacket(r,math.asin(x/r[1]))[2]+.014
    def embroidery(name,points,width,loop=False):
        dress(sweep(name,body,gold,[(x,y,chest(x,y)) for x,y in points],width,7,loop))
    embroidery('Arsenal shield patch',softpath([(-.054,1.325),(.034,1.346),(.122,1.325),(.108,1.228),(.034,1.185),(-.035,1.228)],4),.009,True)
    embroidery('Arsenal embroidered cannon wheel',[(.018+.029*sin(a),1.264+.029*cos(a)) for a in np.arange(18)*tau/18],.007,True)
    embroidery('Arsenal embroidered cannon barrel',[(-.022,1.29),(.093,1.29)],.011)
    for s,label in sides:
        arm=empty('LabradorArm'+label,body,(s*.558,1.566,.015))
        def section(r,a):
            y,x,z,w,d,slope=r
            return (s*(x+w*sin(a)+.044*ramp(1.52,1.01,y)),y+slope*sin(a),z+d*cos(a))
        arm_path=[(.701,.792,.14,.032,.03,.002),(.737,.804,.138,.113,.115,.018),
                  (.824,.825,.12,.173,.167,.03),(.98,.83,.091,.192,.172,.049),
                  (1.146,.787,.043,.179,.167,.053),(1.30,.706,.024,.173,.154,.051),
                  (1.485,.60,.017,.178,.16,.038),(1.572,.525,.012,.092,.115,0)]
        loft('Arm'+label+'_material_0',arm,fur,softpath(arm_path),28,section,tint=lambda x,y,z:paw*(.84+.15*bell(y-.87,.14)-.20*bell(y-1.099,.038)),reverse=s<0,uv=(2,2))
        sleeve=[(1.075,.791,.064,.187,.175,.057),(1.079,.791,.064,.209,.194,.061),
                (1.102,.785,.062,.223,.207,.063),(1.17,.767,.049,.228,.206,.07),
                (1.32,.696,.026,.226,.21,.068),(1.49,.628,.002,.214,.202,.048),
                (1.602,.552,-.009,.177,.172,.024),(1.657,.483,-.02,.121,.115,.012),
                (1.69,.394,-.02,.067,.06,0)]
        trim=[(1.132,.78,.057,.220,.207,.069),(1.14,.777,.057,.231,.215,.069),
              (1.18,.763,.052,.232,.216,.069),(1.186,.76,.051,.226,.211,.069)]
        for name,mat,spec,role in [('white sleeve ',cream,sleeve,'sleeve'),('red sleeve cuff ',red,trim,'cuff')]:
            dress(loft('Arsenal '+name+label,arm,mat,softpath(spec,2),28,section,uv=(3,1.4 if role=='sleeve' else .18),reverse=s<0),role,label)
        # Foot, ankle and haunch are one mesh. The forward pad spreads at
        # contact, with three small fur grooves fading into the instep.
        leg=empty('LabradorLeg'+label,root,(s*.333,.583,0))
        foot=[(0,.201,.242,s*.35,.10),(.008,.264,.309,s*.35,.119),
              (.05,.307,.355,s*.349,.122),(.136,.322,.366,s*.35,.12),
              (.223,.303,.339,s*.35,.10),(.285,.282,.280,s*.344,.054),
              (.368,.278,.261,s*.342,.018),(.486,.297,.286,s*.337,.003),
              (.606,.309,.309,s*.313,0),(.734,.251,.248,s*.29,0)]
        def paw_section(r,a):
            y,w,d,x,z=r
            u=sin(a)
            toes=sum(bell(u-q,.066) for q in [-.52,0,.52])*ramp(.26,.82,cos(a))*bell(y-.156,.125)
            return (x+w*u,max(0,y-.021*toes*ramp(.10,.27,y)),z+d*cos(a)-.037*toes)
        haunch=loft('Leg'+label+'_material_0',leg,fur,softpath(foot,3),44,paw_section,
            tint=lambda x,y,z:shoes(x,y,z)*(1-.30*ramp(.36,.57,y)-.26*sum(bell(abs(x)-q,.022)
                                         for q in [.182,.35,.515])*ramp(.322,.443,z)),uv=(3.5,1.5))
        # Offset the upper thigh toward the pelvis when the sole is planted.
        # Keep the toe pads and ankle free of the corrective deformation.
        bpy.context.view_layer.update()
        shape(haunch,'Hip',lambda x,y,z:(0,0,-.43*ramp(.23,.691,y)))
        shape(haunch,'Tuck',lambda x,y,z:(0,-.25*ramp(.31,.732,y),0))
        pad_objects=[]
        for j,(x,z,w,d) in enumerate([(0,.036,.137,.124),(-.163,.221,.055,.072),(-.058,.281,.048,.07),(.058,.281,.048,.07),(.163,.221,.055,.072)]):
            pad_objects.append(form('Paw pad '+label+str(j),leg,pads,[(h,w*k,d*k,s*.35+x,z) for h,k in [(-.004,.47),(-.002,.89),(.009,1)]],12))
        bpy.ops.object.select_all(action='DESELECT')
        for item in pad_objects:item.select_set(True)
        bpy.context.view_layer.objects.active=pad_objects[0]
        bpy.ops.object.join()
        pad_objects[0].name='Paw pads '+label


    # Rounded knit, compressed in front under the chin and gathered at one
    # shoulder. Stripes are actual face bands and follow the warped cloth.
    def stripe(obj,indices):
        obj.data.materials.append(ivory)
        for f in obj.data.polygons:f.material_index=int(indices(f))
        return dress(obj,'scarf')
    def smoothbox(x):
        return math.copysign(abs(x)**.71,x)
    def collar(t,a):
        front=cos(t);drop=.019*front+.014*sin(t*2)+.012*sin(t*3+1)
        d=.109*smoothbox(cos(a))+.007*sin(3*a+2*t)+.009*cos(4*t+a)
        return ((.528+d)*sin(t),1.806-drop-(.167-.023*front)*smoothbox(sin(a)),(.487+d)*front+.012)
    scarf=loft('Arsenal original knitted scarf',body,wrap,[tau*(i-2)/112 for i in range(112)],18,collar,closed=True,uv=(3.5,12))
    stripe(scarf,lambda f:f.index//(18*7)%2)
    scarf['continuousThickness']=.072
    def loose(t,a):
        x=.328+.058*(1-t)+.016*sin(4*t)
        y=.836+.931*t-.081*(1-t)**2
        w=.161+.011*cos(6*t)
        v=smoothbox(sin(a));u=smoothbox(cos(a))
        edge=1-.14*bell(t,.024)
        X=x+w*v*edge
        # Keep the hanging strip slightly squarer than the round chest.
        z=blend(chest(X,min(1.58,y)),chest(x,min(1.58,y))+.045,.44)
        return (X,y+.015*v,z+.061+.036*u*edge+.028*bell(t-.88,.12)+.009*cos(v*4))
    tab=loft('Arsenal scarf end',body,wrap,np.linspace(0,1,33),20,loose,uv=(2.3,5.4))
    stripe(tab,lambda f:(f.index//160)%2==0)
    dress(sweep('Arsenal original scarf fringe',body,ivory,[loose(.005,a) for a in np.arange(24)*tau/24],.012,6,loop=True),'scarf')
    # A swept plume with a rounded end. Two deformation waves let the tip
    # follow the root. The shirt opening follows the haunch, not the plume.
    tail=empty('LabradorTail',body,(0,.796,-.478))
    ring=[(.212*sin(a),.797+.204*cos(a),-.599+.040*sin(a)**2) for a in np.arange(36)*tau/36]
    dress(sweep('Arsenal tail welt',body,red,ring,.021,7,loop=True))
    shape_path=[(0,.797,-.411,.114),(-.01,.787,-.55,.175),(-.037,.778,-.709,.218),
                (-.152,.796,-.883,.223),(-.286,.852,-1.018,.199),(-.399,.936,-1.132,.155),
                (-.472,1.038,-1.22,.105),(-.54,1.111,-1.241,.056),(-.566,1.132,-1.246,.016)]
    path=list(softpath(shape_path,3))
    def plume(i,a):
        x,y,z,r=path[i]
        direction=(Vector(path[min(i+1,len(path)-1)][:3])-Vector(path[max(0,i-1)][:3])).normalized()
        up=Vector((1,0,0)).cross(direction).normalized()
        return Vector((x,y,z))+r*(up.cross(direction)*sin(a)+up*cos(a)*1.04)*(1+.021*sin(a*5+i*.22))
    brush=loft('Rado feathered tail',tail,fur,range(len(path)),28,plume,uv=(2,1.1),reverse=True,
               tint=lambda x,y,z:blend(base,crown,ramp(.65,1.33,-z))*(.72+.28*ramp(.52,.723,-z)))
    bpy.context.view_layer.update()
    shape(brush,'Wave',lambda x,y,z:(.231*ramp(.59,1.36,-z),.049*ramp(.56,1.3,-z),-.071*ramp(.64,1.28,-z)))
    shape(brush,'Tip',lambda x,y,z:(.124*ramp(.9,1.31,-z),.053*ramp(.88,1.32,-z),-.033*ramp(.96,1.3,-z)))
    down(brush,tail,wisp,630,'tail',233)
