"""Material-scale tailoring shared by the editable dogs and their web rigs."""
import math
import bpy


def textile_finish(mat, kind):
    # Fine, low-contrast relief: woven jersey, brushed cotton and looped knit
    # remain different without looking like shiny grooves at portrait scale.
    strength, repeat = {'jersey':(.16,10), 'fleece':(.20,7), 'knit':(.30,4), 'rib':(.24,5)}[kind]
    for node in mat.node_tree.nodes:
        if node.type == 'NORMAL_MAP': node.inputs['Strength'].default_value = strength
        if node.type == 'MAPPING': node.inputs['Scale'].default_value = (repeat,repeat,repeat)
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Specular IOR Level'].default_value=.035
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
    root['clothingRevision']='tailored material thickness, anchored shoulders and pose-aware drape v4'


def ensure_cloth_uv(obj):
    if obj.type!='MESH' or not obj.get('dogGarmentRole') or obj.data.uv_layers:return
    uv=obj.data.uv_layers.new(name='Sewn detail UV')
    for loop in obj.data.loops:
        point=obj.matrix_world@obj.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv=(point.x,point.z)
