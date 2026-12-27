"""Siru, a white village puppy. Coordinates are in avatar bind space, +Y up, +Z forward.
Run Blender with build_character_cast.py -- --only jindo (the persistent save ID).
"""
from math import pi, tau, sin, cos, exp, sqrt, atan2, hypot
import bpy
import numpy as np
from mathutils import Vector
from dog_sculpt import join_head_regions, front_hit, surface as collider
from rado_retriever import (xyz, sat, ramp, blend, bell, softpath, empty, raw, mount,
                            paint, loft, form, sweep, textile, surface, shape, down)

SIDES=[(-1,'L'),(1,'R')]


def folded_head(parent,fur,fluff,remove,col):
    milk,crown,cheek,snout,tip,inside=map(col,['F4F2EC','FAF9F5','EEE9E0','F8F6F1','EFE4D2','DDBAB0'])
    # Stop, orbital depressions, cheek and lip pads share a continuous loft.
    # Each level has independent front, occiput and muzzle projections.
    stations=[(1.855,.056,.243,-.191,.02),(1.886,.288,.435,.106,.117),
              (1.95,.492,.558,.371,.273),(2.045,.670,.632,.535,.342),
              (2.134,.781,.674,.644,.344),(2.26,.875,.71,.737,.350),
              (2.397,.917,.749,.803,.306),(2.518,.927,.761,.841,.169),
              (2.646,.918,.783,.86,.046),(2.778,.894,.804,.861,.015),
              (2.928,.855,.792,.843,0),(3.095,.791,.743,.785,0),
              (3.27,.680,.639,.663,0),(3.407,.532,.502,.517,0),
              (3.502,.349,.330,.322,0),(3.552,.170,.151,.148,0),
              (3.567,.03,.023,.026,0)]
    def contour(row,a):
        y,w,f,b,m=row
        x=w*sin(a);c=cos(a);u=abs(x)
        z=(f-b)*.5+c*(f+b)*.5
        if c>0:
            orbit=bell(y-2.697+.055*(u-.35),.120)*bell(u-.355,.142)
            brow=bell(y-2.84+.087*(u-.355),.093)*bell(u-.356,.201)
            pad=bell(u-.169,.139)*bell(y-2.247,.123)
            lip=bell(y-2.133+.019*bell(u-.16,.086),.039)*bell(u,.282)
            z+=c**.58*(m*exp(-(u/.482)**2.55)+.081*pad+.044*brow-.045*orbit
                       + .046*bell(u-.527,.213)*bell(y-2.44,.17)-.031*lip)
        return x,y,z
    parts=[loft('Body_material_3',parent,fur,softpath(stations,5),104,contour)]
    for s,side in SIDES:
        # A curved cross section rises from a broad ear root. It turns over
        # through the crest, then travels forward and down on the free lip.
        path=[(.529,3.061,.122,.151,.099),(.594,3.205,.124,.218,.134),
              (.656,3.338,.133,.232,.125),(.706,3.478,.158,.221,.105),
              (.751,3.506,.177,.215,.090),(.776,3.52,.242,.209,.083),
              (.805,3.496,.307,.191,.081),(.825,3.438,.371,.166,.072),
              (.838,3.367,.406,.129,.058),(.846,3.321,.417,.077,.039),
              (.847,3.303,.419,.022,.018)]
        path=list(softpath(path,4))
        def pinna(i,a):
            x,y,z,w,d=path[i]
            u=sin(a);v=cos(a);f=i/(len(path)-1)
            dy,dz=[path[min(len(path)-1,i+1)][k]-path[max(0,i-1)][k] for k in (1,2)]
            length=hypot(dy,dz)
            recess=.121*bell(f-.296,.132)*bell(u+.10,.612)*max(v,0)
            depth=d*v-recess+.018*sin(u*pi)*bell(f-.54,.23)
            fold=ramp(.32,.90,f)
            return (s*(x+u*w+.016*s*fold),y-depth*dz/length-.047*u+.029*s*fold,
                    z+depth*dy/length-.028*u-.018*s*fold)
        parts.append(loft('Siru folded ear '+side,parent,fur,range(len(path)),36,pinna,reverse=s<0))
    pieces,tree=join_head_regions(parts,fur,raw,remove,voxel_size=.018,smoothing=4,ratio=.196)
    seam={tuple(v.co) for v in pieces[0].data.vertices}
    for i,obj in enumerate(pieces):
        values=[]
        for v in obj.data.vertices:
            x,nz,y=v.co;z=-nz;u=abs(x)
            tint=blend(milk,crown,ramp(2.56,3.50,y))
            tint=blend(tint,cheek,.76*ramp(2.67,2.21,y))
            tint=blend(tint,snout,bell(u,.47)*ramp(2.75,2.37,y)*ramp(.30,.78,z))
            pinna=ramp(.509,.707,u)*ramp(3.12,3.31,y)
            tint=blend(tint,tip,pinna*ramp(.14,.45,z)*.88)
            hollow=bell(u-.689,.149)*bell(y-3.348,.136)*bell(z-.202,.147)
            tint=blend(tint,inside,sat(1.7*hollow))
            ao=.65*bell(y-2.695,.110)*bell(u-.355,.149)*ramp(.42,.62,z)
            ao+=.23*bell(y-2.582,.077)*bell(u-.339,.129)*ramp(.48,.69,z)
            ao+=.30*bell(y-2.248,.081)*bell(x,.177)*ramp(.89,.99,z)
            ao+=.282*bell(y-2.21,.102)*bell(u,.043)*ramp(.87,.98,z)
            ao+=.43*bell(y-2.095,.074)*bell(x,.33)*ramp(.65,.86,z)
            ao+=.24*bell(y-1.88,.107)+.55*hollow
            ao+=.276*bell(y-3.252,.109)*bell(u-.816,.179)*ramp(.24,.43,z)
            ao+=.33*bell(u-.404,.095)*bell(y-2.282,.172)*ramp(.60,.86,z)
            for j in range(3):
                ao+=.098*bell(u-.195-.063*j,.018)*bell(y-2.238-.036*(j%2),.021)*ramp(.92,1.02,z)
            values.append(tint*(1-min(.69,ao)))
        paint(obj,values)
        # Comb from muzzle to cheek, out over brow, then down the nape.
        layer=obj.data.uv_layers.active
        for poly in obj.data.polygons:
            coords=[]
            for k in poly.loop_indices:
                x,nz,y=obj.data.vertices[obj.data.loops[k].vertex_index].co
                u=atan2(x,-nz)/tau
                spread=ramp(.2,.82,-nz)*bell(y-2.515,.48)
                coords.append((u/(1+.40*spread),2.42*y+.26*spread*abs(x)))
            seam_uv=max(u for u,v in coords)-min(u for u,v in coords)>.5
            for k,(u,v) in zip(poly.loop_indices,coords):
                layer.data[k].uv=(6*(u+int(seam_uv and u<0)),v)
        if i:
            fixed={v.index for v in obj.data.vertices if tuple(v.co) in seam}
            for _ in range(2):
                fixed.update({idx for e in obj.data.edges if set(e.vertices)&fixed for idx in e.vertices})
            obj.shape_key_add(name='Basis')
            flap=obj.shape_key_add(name='Fold');flap.value=0
            for v in obj.data.vertices:
                if v.index in fixed:continue
                w=ramp(.204,.495,-v.co.y)*ramp(3.18,3.36,v.co.z)
                flap.data[v.index].co+=xyz(((2*i-3)*.021*w,.084*w,.019*w))
        mount(obj,parent)
        down(obj,parent,fluff,392 if i else 2360,'skull',971+i)
    return lambda x,y:-front_hit(tree,x,y,-.71)


def expression(parent,front,fur,eye,nose,lip,col):
    for s,label in SIDES:
        x=.355*s;y=2.692;z=front(x,y)
        def socket(t,a):
            dx=.102*sin(t)*sin(a)
            return (x+dx,y+.098*cos(t)-.012*s*dx,z-.009+.069*sin(t)*cos(a)-s*.487*dx)
        def iris(X,Y,Z):
            d=hypot(X-x,Y-y-.003)/.102
            fade=ramp(.65,.83,d)*ramp(1,.85,d)
            return blend(col('110F10'),col('593D30'),fade*(.71-.32*(Y-y)/.102))
        ball=loft('LabradorEye'+label,parent,eye,[pi*(1-(i+.06)/18.12) for i in range(19)],32,
                  socket,center=(x,y,z-.007),tint=iris)
        ball['eyeSocket']=True
        for top in [True,False]:
            def arch(t):
                X=x+s*.108*cos(t)
                Y=y+(.092 if top else -.089)*sin(t)-.004*cos(t)
                return (X,Y,front(X,Y)-.006)
            rim=sweep(('Upper' if top else 'Lower')+' eyelid '+label,parent,fur,
                [arch(pi*i/24) for i in range(25)],lambda t:(.015 if top else .010)*(.28+.72*sin(pi*t)),
                tint=lambda x,y,z:col('957B6E' if top else '847062'))
            bpy.context.view_layer.update()
            shape(rim,'Close',lambda X,Y,Z:(0,(-.112 if top else .069)*max(0,1-((X-x)/.109)**2)**.55,.011))
    def nostril(x,y):
        return bell(abs(x)-.091,.037)*bell(y-2.328-.245*(abs(x)-.091),.032)
    def leather(r,a):
        y,w,d,z=r
        x=w*sin(a);c=cos(a);z+=d*c
        if c>0:z-=c**.36*(.052*nostril(x,y)+.009*bell(x,.014)*ramp(2.37,2.239,y))
        return x,y,z
    nose_profile=[(2.235,.019,.012,1.047),(2.248,.069,.056,1.051),(2.289,.131,.092,1.06),
                  (2.337,.162,.109,1.059),(2.391,.158,.095,1.052),(2.432,.121,.065,1.045),(2.449,.031,.024,1.047)]
    loft('Body_material_14',parent,nose,softpath(nose_profile,4),48,leather,uv=(6,2),
         tint=lambda x,y,z:blend(col('2C2626'),col('080707'),sat(1.95*nostril(x,y)+.32*ramp(2.37,2.24,y))))
    line=[]
    for j in range(45):
        x=(j-22)*.012;y=2.136-.017*bell(abs(x)-.16,.093)+.016*ramp(.183,.27,abs(x))
        line.append((x,y,front(x,y)+.003))
    sweep('Body_material_8',parent,lip,line,lambda t:.011*(.13+.87*sin(t*pi)**.5))
    sweep('Dog philtrum',parent,lip,[(0,y,front(0,y)+.003) for y in np.linspace(2.126,2.266,16)],.0065)


def torso(body,fur,cotton,rib,lining,rope,red,tag,col,lettering):
    neck=[(1.38,.379,.354,0,.013),(1.68,.44,.42,0,.012),
          (1.836,.477,.442,0,.009),(1.974,.456,.373,0,.012),(2.056,.349,.312,0,.013),(2.123,.17,.135,0,.024)]
    scruff=form('Siru scruff',body,fur,neck,36,uv=(3,1.2),tint=lambda x,y,z:col('EEE9E0')*(.42+.29*bell(y-1.827,.083)))
    bpy.context.view_layer.update()
    shape(scruff,'Lean',lambda x,y,z:(-.147*ramp(1.78,2.06,y),.159*x*ramp(1.86,2.09,y),0))
    belly=[(.497,.262,.207,0,0),(.548,.475,.382,0,0),(.704,.607,.519,0,0),
           (.953,.634,.556,0,.028),(1.196,.596,.522,0,.028),(1.53,.533,.42,0,0),(1.73,.284,.283,0,0)]
    form('Dog belly',body,fur,belly,32,uv=(4,2),tint=lambda x,y,z:col('F4F2EC')*(.87+.12*ramp(.60,1.21,y)))
    def fabric(r,a):
        y,w,d,z=r
        folds=.011*sin(12*a+2*y)*bell(y-.768,.088)+.010*sin(14*a-y)*bell(y-1.44,.18)
        folds+=.014*sin(24*y-5*a)*bell(y-1.112,.32)*sin(a)**4
        return ((w+folds)*sin(a),y-.017*bell(y-.62,.12)*cos(a),(d+folds)*cos(a)+z)
    pattern=[(.574,.48,.41,0),(.62,.638,.537,.002),(.712,.651,.564,.011),(.740,.707,.627,.014),
             (.842,.729,.647,.019),(1.04,.705,.618,.036),(1.285,.654,.577,.032),
             (1.517,.624,.53,.017),(1.627,.584,.509,.009),(1.721,.54,.463,0),(1.786,.303,.321,0)]
    def shade(x,y,z):
        ao=.26*bell(abs(x)-.589,.14)*bell(y-1.20,.362)+.29*ramp(1.38,1.685,y)
        ao+=.17*bell(y-.693,.039)+.19*bell(y-.754,.042)*bell(x,.426)*ramp(.40,.51,z)
        ao+=.26*bell(y-.802,.202)*bell(x,.22)*ramp(-.33,-.57,z)
        ao+=.23*bell(y-1.39,.22)*ramp(-.25,-.47,z)
        return col('827B77')*(1-ao)
    shirt=tag(loft('Body_material_6',body,cotton,softpath(pattern),52,fabric,uv=(14,4.8),tint=shade))
    hem=[(.554,.559,.474,0,.006),(.566,.656,.564,0,.006),(.615,.677,.592,0,.006),
         (.661,.695,.614,0,.007),(.714,.697,.626,0,.007),(.729,.682,.605,0,.007)]
    tag(form('Jindo ribbed hem',body,rib,hem,56,uv=(16,.33)))
    mesh=collider(shirt)
    def on(x,y,d=.015):return x,y,-front_hit(mesh,x,y,-.45)+d
    # Front pouch has a stitched bottom and rounded, reinforced hand openings.
    def pouch(t,a):
        u=sin(a)
        return on((.411-.13*ramp(.31,1,t))*u,.786+.318*t,.014+(.011+.032*sin(pi*t))*(1+cos(a))*.50)
    tag(loft('Jindo kangaroo pocket',body,cotton,np.linspace(0,1,14),40,pouch,uv=(5,1.1),
             tint=lambda x,y,z:col('86807C')*(.84+.16*bell(x,.34))))
    for s,label in SIDES:
        tag(sweep('Jindo pocket opening '+label,body,rib,[pouch(t,s*pi/2) for t in np.linspace(.27,1,14)],.013))
    tag(sweep('Jindo pocket bottom stitch',body,rib,[on(x,.795,.032) for x in np.linspace(-.39,.39,28)],.007,6))
    # Preserve the existing UFC patch and the original Blender lettering, bent
    # around the chest. There was no raster artwork in the old asset.
    def badge(t,a):
        # Tessellate the front face too, so it never cuts through the convex chest.
        x=.36+.153*sin(a)*(1-.056*bell(abs(t-.5)-.5,.065))
        return on(x,1.3235+.185*t,.020+.013*cos(a))
    tag(loft('Jindo UFC red patch',body,red,np.linspace(0,1,9),28,badge))
    letters=lettering('Jindo UFC lettering','UFC',(.36,-.764,1.416),.122,rope,body)
    letters.data.resolution_u=4;letters.data.bevel_resolution=1
    bpy.ops.object.select_all(action='DESELECT');letters.select_set(True)
    bpy.context.view_layer.objects.active=letters
    bpy.ops.object.convert(target='MESH');letters=bpy.context.object
    for obj in [letters]:
        bpy.context.view_layer.update()
        tr=obj.matrix_world.copy();inverse=tr.inverted()
        for v in obj.data.vertices:
            x,nz,y=tr@v.co
            v.co=inverse@xyz(on(x,y,-nz-.742+.019))
        obj.data.update()
        tag(obj)
    for x in [.243,.477]:
        for y in [1.349,1.483]:
            tag(sweep('UFC patch stitch',body,rope,[on(x+q,y,.036) for q in [-.018,.018]],.004,5))
    # Open, double-walled hood. The thick lip slopes forward to a V, the lining
    # recedes into the folded pouch and the bottom forms a soft point on the back.
    def hood(r,a):
        radius,height,depth,drop=r
        c=cos(a);back=max(0,-c);front=max(0,c)
        pleat=back*(.019*sin(4*a+2*height)+.021*cos(9*a))
        y=height-.144*front**5-drop*back**2+.018*sin(2*a)
        return ((radius+pleat)*sin(a),y,(depth+pleat+(.132+drop*.125)*back)*c+.019*front)
    profile=[(.421,1.607,.376,.10),(.542,1.639,.469,.262),(.605,1.708,.525,.418),
             (.639,1.769,.562,.471),(.671,1.829,.58,.371),(.64,1.897,.544,.176),
             (.586,1.913,.497,.136),(.533,1.891,.463,.142),(.476,1.78,.421,.209),
             (.429,1.68,.377,.124)]
    outer=loft('Jindo lowered hood pouch',body,cotton,softpath(profile,2),56,hood,uv=(13,3),
               tint=lambda x,y,z:col('867F7A')*(.75+.25*ramp(1.29,1.76,y)),cap=False)
    outer.data.materials.append(lining)
    for f in outer.data.polygons:
        if f.index>=12*56:f.material_index=1
    tag(outer,'hood')
    def edge(a):return hood((.595,1.891,.514,.157),a)
    tag(sweep('Jindo hood rolled rim',body,rib,[edge(a) for a in np.arange(84)*tau/84],.047,10,True,uv=(1,13)),'hood')
    tag(sweep('Jindo hood back seam',body,rib,[(x,y,z-.004) for x,y,z in [hood(r,pi) for r in softpath(profile[2:7])]],.009,6),'hood')
    for s,label in SIDES:
        X,Y,Z=edge(s*.292)
        anchor=(X,Y-.024,Z+.047)
        tag(sweep('Hood drawstring eyelet '+label,body,lining,[(X+.028*sin(a),Y-.024+.028*cos(a),Z+.048) for a in np.arange(14)*tau/14],.009,6,True),'hood')
        end=1.285+s*.019
        points=[anchor,(X,1.631,Z+.074),on(.169*s,1.507,.066),on(.155*s,1.373,.052),on(.166*s,end,.045)]
        tag(sweep('Hood drawstring '+label,body,rope,softpath(points,4),.016,8),'cord')
        _,y,z=points[-1]
        tag(form('Hood drawstring knot '+label,body,rope,[(y+h,r,r,.166*s,z) for h,r in [(-.052,.011),(-.041,.018),(-.022,.019),(-.011,.033),(.009,.031),(.022,.014)]],12),'cord')


def limbs(root,body,fur,cotton,rib,red,pads,col,tag):
    for s,label in SIDES:
        arm=empty('LabradorArm'+label,body,(s*.577,1.557,.012))
        def section(r,a):
            y,x,z,w,d,slope=r
            groove=sum(bell(sin(a)-q,.097) for q in [-.34,.34])*ramp(.4,.85,cos(a))*bell(y-.789,.075)
            roll=.008*sin(24*y-3*a)*bell(y-1.221,.091)
            return (s*(x+(w+roll)*sin(a)),y+slope*sin(a)+.009*groove,z+(d+roll)*cos(a)-.013*groove)
        hand=[(.717,.827,.146,.026,.032,.002),(.75,.84,.142,.117,.12,.016),
              (.842,.855,.119,.176,.169,.04),(.977,.837,.09,.188,.18,.055),
              (1.118,.789,.048,.179,.162,.063),(1.265,.721,.013,.159,.157,.056),
              (1.461,.628,.017,.173,.16,.037),(1.58,.525,.01,.089,.11,0)]
        loft('Arm'+label+'_material_0',arm,fur,softpath(hand),32,section,
             tint=lambda x,y,z:col('F4F2EC')*(.815+.143*bell(y-.841,.121)-.182*bell(y-1.04,.059)),reverse=s<0,uv=(2.5,2))
        sleeve=[(1.07,.807,.059,.188,.179,.066),(1.081,.801,.058,.218,.209,.071),
                (1.132,.789,.052,.242,.228,.072),(1.217,.758,.043,.25,.232,.079),
                (1.36,.705,.031,.242,.234,.071),(1.501,.635,0,.218,.212,.052),
                (1.592,.566,-.009,.188,.181,.03),(1.661,.481,-.017,.119,.113,.009),
                (1.688,.419,-.012,.071,.063,0)]
        trim=[(.987,.837,.075,.181,.169,.059),(.993,.835,.075,.204,.188,.063),
              (1.018,.829,.074,.216,.195,.066),(1.09,.803,.058,.221,.210,.071),
              (1.128,.792,.053,.209,.203,.068)]
        band=[(.996,.836,.076,.208,.191,.064),(1.002,.835,.076,.22,.203,.067),
              (1.04,.826,.069,.225,.211,.070),(1.05,.823,.068,.218,.2,.069)]
        for name,mat,spec,role in [('Jindo sweatshirt sleeve '+label,cotton,sleeve,'sleeve'),
                                    ('Jindo ribbed cuff '+label,rib,trim,'cuff'),
                                    ('Jindo red wristband'+('' if s<0 else ' R'),red,band,'cuff')]:
            tint=(lambda x,y,z:col('827B77')*(.96-.32*ramp(.782,.519,abs(x))-.15*ramp(1.527,1.675,y))) if mat==cotton else None
            tag(loft(name,arm,mat,softpath(spec,2),32,section,uv=(4.4,1.92 if role=='sleeve' else .36),reverse=s<0,tint=tint),role,label)
        # The toe fan is wider than the load-bearing ankle and turns out gently.
        leg=empty('LabradorLeg'+label,root,(s*.331,.587,0))
        foot=[(0,.215,.244,.350,.10),(.009,.267,.31,.352,.12),(.065,.311,.351,.351,.122),
              (.135,.322,.358,.349,.117),(.219,.306,.337,.348,.097),(.291,.276,.275,.343,.049),
              (.376,.271,.264,.336,.015),(.495,.286,.28,.327,.002),(.623,.305,.308,.312,0),
              (.742,.258,.258,.282,0)]
        def paw(r,a):
            y,w,d,x,z=r;u=sin(a);v=cos(a)
            grooves=sum(bell(u-q,.064) for q in [-.51,0,.51])*ramp(.34,.81,v)*bell(y-.162,.127)
            return (s*x+w*u+s*.111*d*v,max(0,y-.024*grooves*ramp(.085,.286,y)),z+d*v-.036*grooves)
        def ankle(x,y,z):
            shade=.31*ramp(.37,.592,y)+.18*ramp(.111,0,y)
            shade+=.193*sum(bell(abs(x)-q,.022) for q in [.214,.386,.544])*ramp(.334,.43,z)
            return col('F4F2EC')*(1-shade)
        haunch=loft('Leg'+label+'_material_0',leg,fur,softpath(foot),44,paw,uv=(3.5,1.5),tint=ankle)
        haunch['siruFoot']=True
        bpy.context.view_layer.update()
        shape(haunch,'Hip',lambda x,y,z:(0,0,-.465*ramp(.227,.71,y)))
        shape(haunch,'Tuck',lambda x,y,z:(0,-.255*ramp(.311,.734,y),0))
        beans=[]
        for j,(x,z,w,d) in enumerate([(0,.036,.137,.124),(-.163,.221,.055,.072),(-.058,.277,.048,.07),(.058,.277,.048,.07),(.163,.221,.055,.072)]):
            beans.append(form('Toe '+str(j),leg,pads,[(h,w*k,d*k,s*(.35+z*.06)+x,z) for h,k in [(-.004,.46),(-.002,.91),(.01,1)]],12))
        bpy.ops.object.select_all(action='DESELECT')
        for ob in beans:ob.select_set(True)
        bpy.context.view_layer.objects.active=beans[0];bpy.ops.object.join()
        beans[0].name='Paw pads '+label


def curled_tail(body,fur,wisp,col):
    joint=empty('LabradorTail',body,(0,.774,-.50))
    path=list(softpath([(0,.77,-.409,.126),(.016,.778,-.573,.176),
              (.067,.788,-.753,.204),(.195,.84,-.921,.232),(.278,.957,-1.067,.235),
              (.277,1.122,-1.172,.226),(.203,1.264,-1.207,.210),(.077,1.34,-1.179,.181),
              (-.075,1.361,-1.134,.157),(-.206,1.316,-1.019,.128),
              (-.293,1.247,-.945,.073),(-.309,1.219,-.93,.019)],3))
    # Transport the radial frame through the hook to avoid a twist at the bend.
    normal=Vector((0,1,0));frames=[]
    for i,p in enumerate(path):
        axis=(Vector(path[min(i+1,len(path)-1)][:3])-Vector(path[max(0,i-1)][:3])).normalized()
        normal=(normal-normal.dot(axis)*axis).normalized()
        frames.append((Vector(p[:3]),normal.cross(axis),normal,p[3]))
    def outline(row,a):
        p,u,v,r=row
        return p+(u*sin(a)+v*cos(a))*r*(1+.025*sin(5*a+p.y*8))
    curl=loft('Jindo curled tail',joint,fur,frames,32,outline,uv=(2,2),reverse=True,
              tint=lambda x,y,z:col('F4F2EC')*(.68+.32*ramp(.58,.905,-z)-.104*bell(y-1.247,.118)*ramp(-1.16,-.86,z)))
    bpy.context.view_layer.update()
    shape(curl,'Wave',lambda x,y,z:(.188*ramp(.55,1.249,-z),.036*ramp(.684,1.246,-z),0))
    shape(curl,'Tip',lambda x,y,z:(.103*ramp(1.04,1.368,y),.072*ramp(.17,-.244,x)*ramp(.923,1.212,y),-.026*ramp(.18,-.25,x)))
    down(curl,joint,wisp,831,'tail',946)


def build_siru(root,material,remove,rgba,lettering):
    for child in list(root.children):remove(child)
    root['designRevision']='siru-fold-v1'
    root['coatFinish']='milk-white brushed fleece'
    root['coatColor']='#F4F2EC'
    root['expression']='curious head tilt'
    body=empty('LabradorBody',root)
    pivot=empty('Siru neck pivot',body,(0,2.005,.016))
    pile,rib,knit=map(textile,['pile','rib','jersey'])
    for image in [pile,rib,knit]:image.name=image.name.replace('Rado','Siru')
    def col(h):return Vector(rgba(h)[:3])
    def mat(name,color,rough,**kw):return surface('Siru / '+name,color,rough,material,**kw)
    def tag(ob,role='torso',side=None):
        ob['dogGarmentRole']=role;ob['dogFabric']='fleece'
        if side:ob['dogGarmentSide']=side
        return ob
    fur=mat('milk undercoat','FFFFFF',.908,grain=pile,strength=.34,shaded=True)
    fluff=mat('soft down','FFFFFF',.97,shaded=True)
    eye=mat('brown iris','FFFFFF',.212,shaded=True)
    lip=mat('lip line','68534C',.84)
    nose=mat('wet leather','FFFFFF',.393,grain=knit,strength=.096,shaded=True)
    cotton=mat('sweatshirt','FFFFFF',.892,grain=knit,strength=.294,shaded=True)
    cuff=mat('ribbing','736C69',.92,grain=rib,strength=.26)
    lining=mat('inner hood','534B49',.97,grain=knit,strength=.25)
    rope=mat('cotton drawstrings','FFF0DE',.92)
    red=mat('red trim','BD2631',.86)
    pads=mat('suede pads','674842',.871)
    front=folded_head(pivot,fur,fluff,remove,col)
    expression(pivot,front,fur,eye,nose,lip,col)
    torso(body,fur,cotton,cuff,lining,rope,red,tag,col,lettering)
    limbs(root,body,fur,cotton,cuff,red,pads,col,tag)
    curled_tail(body,fur,fluff,col)
