"""Material-scale tailoring shared by the editable dogs and their web rigs."""
import math
import bpy
import bmesh
from mathutils import Vector
import heapq


def soft_ear_shading(obj, fur, side, profile):
    """Very soft beige occlusion on the folded lobe, faded at the head seam."""
    mat=fur.copy();mat.name='Rado / softly shaded ear'
    shader=mat.node_tree.nodes.get('Principled BSDF')
    color=mat.node_tree.nodes.new('ShaderNodeVertexColor');color.layer_name='EarSoftness'
    mat.node_tree.links.new(color.outputs['Color'],shader.inputs['Base Color'])
    obj.data.materials.clear();obj.data.materials.append(mat)
    neighbors=[[] for _ in obj.data.vertices];edge_uses={}
    for polygon in obj.data.polygons:
        ids=list(polygon.vertices)
        for a,b in zip(ids,ids[1:]+ids[:1]):
            edge=tuple(sorted((a,b)));edge_uses[edge]=edge_uses.get(edge,0)+1
    for a,b in edge_uses:
        length=(obj.data.vertices[a].co-obj.data.vertices[b].co).length
        neighbors[a].append((b,length));neighbors[b].append((a,length))
    boundary={v for edge,count in edge_uses.items() if count==1 for v in edge}
    distance=[float('inf')]*len(neighbors);queue=[]
    for i in boundary:distance[i]=0;heapq.heappush(queue,(0,i))
    while queue:
        d,i=heapq.heappop(queue)
        if d!=distance[i] or d>.16:continue
        for j,length in neighbors[i]:
            if d+length<distance[j]:distance[j]=d+length;heapq.heappush(queue,(d+length,j))
    colors=obj.data.color_attributes.new(name='EarSoftness',type='FLOAT_COLOR',domain='POINT')
    base=fur.diffuse_color
    for i,vertex in enumerate(obj.data.vertices):
        p=obj.matrix_world@vertex.co;t=max(0,min(1,(3.31-p.z)/1.24))
        center,width,depth=profile(t)
        u=side*(p.x-center.x)/max(.02,width)
        front=max(0,min(1,(center.y+1.24*width*u-p.y)/.20))
        fade=min(1,distance[i]/.12);fade=fade*fade*(3-2*fade)
        shade=1-.22*math.exp(-((u-.10)/.68)**2)*math.sin(math.pi*t)**.7*front*fade
        warmth=fade*(.06+.21*t)
        colors.data[i].color=(base[0]*shade,base[1]*shade*(1-warmth),base[2]*shade*(1-1.53*warmth),1)


def continuous_scarf(mesh,curve,red,cream,body,shirt_front,parent_world):
    centers=[];axes=[]
    for i in range(73):
        t=i/72;a=-1.05-6.27*t
        overlap=max(0,min(1,(t-.84)/.16));overlap=overlap*overlap*(3-2*overlap)
        drape=max(0,-math.sin(a))**1.6
        centers.append(Vector(((.64+.035*overlap)*math.cos(a),(.52+.035*overlap)*math.sin(a),
            1.79-.16*drape+.010*math.cos(2*a)+.018*math.sin(3*a))))
        axes.append(Vector((.22*math.cos(a),.22*math.sin(a),1)))
    start=centers[-1]
    control1=Vector((.20,-.69,1.43))
    control2=Vector((.33,shirt_front(.33,1.11)-.049,1.11))
    end=Vector((.31,shirt_front(.31,.76)-.045,.76))
    for i in range(1,37):
        t=i/36
        centers.append((1-t)**3*start+3*(1-t)**2*t*control1+3*(1-t)*t*t*control2+t**3*end)
        blend=min(1,t/.40);blend=blend*blend*(3-2*blend)
        axes.append(Vector((-blend,0,1-blend)))
    # Rounded rectangular cross-section: identical padded thickness around
    # the neck, over the fold and through the hanging end.
    section=[];half_width=.145;half_depth=.035;corner=.025
    for x,y,a in [(half_width-corner,half_depth-corner,0),(-half_width+corner,half_depth-corner,math.pi/2),(-half_width+corner,-half_depth+corner,math.pi),(half_width-corner,-half_depth+corner,3*math.pi/2)]:
        for i in range(4):
            angle=a+math.pi*.5*i/3
            section.append((x+corner*math.cos(angle),y+corner*math.sin(angle)))
    vertices=[];faces=[];distances=[0];width_axes=[]
    for j,center in enumerate(centers):
        tangent=(centers[min(j+1,len(centers)-1)]-centers[max(j-1,0)]).normalized()
        width=(axes[j]-tangent*axes[j].dot(tangent)).normalized();normal=tangent.cross(width).normalized()
        width_axes.append(width)
        if j:distances.append(distances[-1]+(center-centers[j-1]).length)
        for w,d in section:vertices.append(tuple(center+width*w+normal*d))
        if j:
            for i in range(len(section)):
                q=j*len(section)+i;n=j*len(section)+(i+1)%len(section)
                faces.append((q,n,n-len(section),q-len(section)))
    faces.append(tuple(reversed(range(len(section)))))
    faces.append(tuple((len(centers)-1)*len(section)+i for i in range(len(section))))
    scarf=mesh('Arsenal original knitted scarf',vertices,faces,[red,cream])
    bm=bmesh.new();bm.from_mesh(scarf.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(scarf.data);bm.free()
    uv=scarf.data.uv_layers.new(name='Continuous scarf knit')
    for polygon in scarf.data.polygons:
        row=sum(scarf.data.loops[i].vertex_index//len(section) for i in polygon.loop_indices)/len(polygon.loop_indices)
        polygon.material_index=int(distances[min(int(row),len(distances)-1)]/.245)%2
        seam=any(scarf.data.loops[i].vertex_index%len(section)==len(section)-1 for i in polygon.loop_indices)
        for loop in polygon.loop_indices:
            index=scarf.data.loops[loop].vertex_index;u=(index%len(section))/len(section)
            if len(polygon.vertices)>4:
                w,d=section[index%len(section)];uv.data[loop].uv=(.5+w/(2*half_width),.5+d/(2*half_depth))
            else:uv.data[loop].uv=(1 if seam and u==0 else u,distances[index//len(section)]*.65)
    scarf['continuousThickness']=.070
    scarf['fabricConstruction']='flat knitted ribbon with a soft overlapping turn and gravity-led hanging end'
    fringe=bpy.data.objects.new('Arsenal original scarf fringe',None);bpy.context.collection.objects.link(fringe);parent_world(fringe,body)
    for i in range(5):
        p=end+width_axes[-1]*((i-2)*.058)
        curve('Scarf soft fringe '+str(i),[tuple(p),tuple(p+Vector((0,-.005,-.050))),tuple(p+Vector((.008,-.008,-.10)))],.009,cream,fringe)


def textile_finish(mat, kind):
    # Fine, low-contrast relief: woven jersey, brushed cotton and looped knit
    # remain different without looking like shiny grooves at portrait scale.
    strength, repeat = {'jersey':(.10,10), 'fleece':(.13,7), 'knit':(.20,4), 'rib':(.16,5)}[kind]
    for node in mat.node_tree.nodes:
        if node.type == 'NORMAL_MAP': node.inputs['Strength'].default_value = strength
        if node.type == 'MAPPING': node.inputs['Scale'].default_value = (repeat,repeat,repeat)
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Specular IOR Level'].default_value=.14
    mat['fabricType']=kind


def tube_uv(obj, rows, sides):
    uv=obj.data.uv_layers.new(name='Tailored cloth UV')
    for polygon in obj.data.polygons:
        seam=any(obj.data.loops[i].vertex_index%sides==sides-1 for i in polygon.loop_indices)
        for loop in polygon.loop_indices:
            index=obj.data.loops[loop].vertex_index;u=(index%sides)/sides
            if len(polygon.vertices)>4:
                # Filled shoulder caps need planar coordinates; a constant
                # V generated degenerate tangents and dark triangular wedges.
                angle=math.tau*(index%sides)/sides
                uv.data[loop].uv=(.5+.5*math.cos(angle),.5+.5*math.sin(angle))
            else:uv.data[loop].uv=(1 if seam and u==0 else u, (index//sides)/max(1,rows-1))


def tailor_torso(shirt, jindo):
    world=shirt.matrix_world.copy();inverse=world.inverted()
    for vertex in shirt.data.vertices:
        p=world@vertex.co
        waist=math.exp(-((p.z-.92)/.40)**2)
        p.x*=1-(.022 if jindo else .045)*waist
        p.y*=1-(.018 if jindo else .035)*waist
        # Soft fabric gathering above the hem; the thin jersey lies flatter.
        angle=math.atan2(p.y/.65,p.x/.80)
        if jindo:
            padding=.028*math.sin(math.pi*max(0,min(1,(p.z-.58)/1.14)))
            p.x+=padding*math.cos(angle);p.y+=padding*math.sin(angle)
        fold=(.006 if jindo else .003)*math.sin(angle*10+.4)*math.exp(-((p.z-.70)/.14)**2)
        p.x+=fold*math.cos(angle);p.y+=fold*math.sin(angle)
        vertex.co=inverse@p
    shirt.data.update()


def garment_roles(root, jindo):
    for obj in root.children_recursive:
        name=obj.name
        role=None
        if name.startswith(('Arsenal white sleeve','Jindo sweatshirt sleeve')):role='sleeve'
        elif name.startswith(('Arsenal red sleeve cuff','Jindo ribbed cuff','Jindo red wristband')):role='cuff'
        elif name.startswith('Arsenal original'):role='scarf'
        elif name.startswith(('Jindo lowered hood','Jindo hood rolled','Jindo hood center')):role='hood'
        elif name=='Body_material_6' or name.startswith(('Arsenal shield','Arsenal embroidered','Arsenal jersey','Jindo neckline','Hood drawstring','Jindo kangaroo','Jindo pocket','Jindo UFC','UFC patch','Dog garment','Jindo ribbed hem')):role='torso'
        if not role:continue
        obj['dogGarmentRole']=role
        obj['dogFabric']='knit' if role=='scarf' else ('fleece' if jindo else 'jersey')
        if role in ['sleeve','cuff']:
            obj['dogGarmentSide']='L' if name.endswith('L') or 'wristband' in name else 'R'
    root['clothingRevision']='continuous wrapped scarf, roomy hood, attached cords and soft pouch v5'


def ensure_cloth_uv(obj):
    if obj.type!='MESH' or not obj.get('dogGarmentRole') or obj.data.uv_layers:return
    uv=obj.data.uv_layers.new(name='Sewn detail UV')
    for loop in obj.data.loops:
        point=obj.matrix_world@obj.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv=(point.x,point.z)
