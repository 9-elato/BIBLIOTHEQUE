"""Continuous head/ear sculpt, split into named regions with shared normals."""
import math
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def surface(obj):
    bpy.context.view_layer.update()
    vertices=[obj.matrix_world@v.co for v in obj.data.vertices]
    return BVHTree.FromPolygons(vertices,[tuple(p.vertices) for p in obj.data.polygons])


def join_head_regions(parts,fur,make_mesh,remove,voxel_size=.032,smoothing=3,ratio=.52):
    names=[obj.name for obj in parts]
    originals=[surface(obj) for obj in parts]
    vertices=[];faces=[]
    for obj in parts:
        offset=len(vertices)
        vertices.extend(tuple(obj.matrix_world@v.co) for v in obj.data.vertices)
        faces.extend(tuple(offset+i for i in p.vertices) for p in obj.data.polygons)
    sculpt=make_mesh('Dog continuous head sculpt',vertices,faces,[fur])
    bpy.ops.object.select_all(action='DESELECT');sculpt.select_set(True)
    bpy.context.view_layer.objects.active=sculpt
    remesh=sculpt.modifiers.new('Joined ear roots','REMESH')
    remesh.mode='VOXEL';remesh.voxel_size=voxel_size;remesh.use_smooth_shade=True
    bpy.ops.object.modifier_apply(modifier=remesh.name)
    soften=sculpt.modifiers.new('Soft anatomical transitions','SMOOTH')
    soften.factor=.45;soften.iterations=smoothing
    bpy.ops.object.modifier_apply(modifier=soften.name)
    reduction=sculpt.modifiers.new('Web sculpt resolution','DECIMATE')
    reduction.ratio=ratio;reduction.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=reduction.name)
    sculpt.data.update()
    vertices=[v.co.copy() for v in sculpt.data.vertices]
    normals=[v.normal.copy() for v in sculpt.data.vertices]
    polygons=[tuple(p.vertices) for p in sculpt.data.polygons]
    full_surface=BVHTree.FromPolygons(vertices,polygons)
    regions=[[] for _ in parts]
    for polygon in sculpt.data.polygons:
        nearest=min(range(len(parts)),key=lambda i: originals[i].find_nearest(polygon.center)[3])
        regions[nearest].append(tuple(polygon.vertices))
    for obj in parts:remove(obj)
    result=[]
    for name,polygons in zip(names,regions):
        used=sorted({i for face in polygons for i in face});remap={old:i for i,old in enumerate(used)}
        obj=make_mesh(name,[vertices[i] for i in used],[tuple(remap[i] for i in face) for face in polygons],[fur])
        uv=obj.data.uv_layers.new(name='Continuous short coat')
        for polygon in obj.data.polygons:
            values=[]
            for loop in polygon.loop_indices:
                v=obj.data.vertices[obj.data.loops[loop].vertex_index].co
                values.append(((math.atan2(v.y-.015,v.x)+math.pi)/math.tau,(v.z-1.7)/2.25))
            seam=max(u for u,v in values)-min(u for u,v in values)>.5
            for loop,(u,v) in zip(polygon.loop_indices,values):uv.data[loop].uv=(u+1 if seam and u<.5 else u,v)
        # Shared border vertices retain the same normal after splitting. The
        # runtime can keep its named head and ears without a visible seam.
        obj.data.normals_split_custom_set_from_vertices([normals[i] for i in used])
        obj['continuousHeadSurface']=True
        result.append(obj)
    remove(sculpt)
    return result,full_surface


def front_hit(tree,x,z,fallback):
    location,normal,index,distance=tree.ray_cast(Vector((x,-4,z)),Vector((0,1,0)),8)
    return location.y if location is not None else fallback
